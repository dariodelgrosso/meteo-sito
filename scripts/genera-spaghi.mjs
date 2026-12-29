// Genera spaghi-benevento.json: TUTTI gli ensemble (307 membri)
// per Benevento, parametri T850/T2m/pressione + pioggia, 15 giorni
// orari. GitHub Actions MAX 8 volte/giorno, UNA richiesta ensemble
// dall'IP GitHub. App: legge il file statico, zero API di default.
// Compatto: valori interi scalati (temp/pressione/pioggia x10),
// tempi condivisi una volta, membri per famiglia in ordine.
// Capoluoghi: NON precalcolati (20 file x ~1-2 MB con churn 8x/giorno
// nel repo); ricerca localita' con cache bucket 6h lato app.
// Uso: node scripts/genera-spaghi.mjs [output] [--mock|--fixture f]
import { writeFile, mkdir, readFile } from 'node:fs/promises';
import { dirname } from 'node:path';

// controllo: serie senza suffisso _memberNN = run ufficiale
// (membro 00), salvata per prima e dichiarata con flag
// "controllo" per famiglia. WeatherNext 2: 64 membri equivalenti,
// nessun ufficiale. Stessa unica richiesta, nessuna chiamata extra.
const MODELLI = [
  { id: 'ecmwf_ifs025_ensemble', controllo: true },
  { id: 'ecmwf_aifs025_ensemble', controllo: true },
  { id: 'google_weathernext2_ensemble', controllo: false },
  { id: 'icon_seamless_eps', controllo: true },
  { id: 'ncep_gefs05', controllo: true },
  { id: 'ncep_aigefs025', controllo: true },
  { id: 'gem_global_ensemble', controllo: true },
  { id: 'ukmo_global_ensemble_20km', controllo: true },
];
const VARIABILI = ['temperature_850hPa', 'temperature_2m',
  'pressure_msl', 'precipitation'];
const BENEVENTO = { nome: 'Benevento', lat: 41.1307, lon: 14.7782 };

const args = process.argv.slice(2);
const output = args.find((a) => !a.startsWith('--')) ||
  'public/spaghi-benevento.json';
const mock = args.includes('--mock');
const fixtureIdx = args.indexOf('--fixture');

const url = 'https://ensemble-api.open-meteo.com/v1/ensemble' +
  `?latitude=${BENEVENTO.lat}&longitude=${BENEVENTO.lon}` +
  `&hourly=${VARIABILI.join(',')}&models=${MODELLI.map((m) => m.id).join(',')}` +
  '&forecast_days=15&timezone=Europe%2FRome';

const MEMBRI_MOCK = [51, 51, 64, 40, 31, 31, 21, 18];
const rispostaMock = () => {
  const inizio = new Date(); inizio.setMinutes(0, 0, 0);
  const tempi = Array.from({ length: 360 }, (_, i) =>
    new Date(inizio.getTime() + i * 3600000).toISOString().slice(0, 16));
  const hourly = { time: tempi };
  MODELLI.forEach(({ id: modello, controllo }, mi) => {
    for (let membro = 0; membro < MEMBRI_MOCK[mi]; membro++) {
      // Senza controllo (WeatherNext): membri 01..64, nessuno ufficiale.
      const numero = controllo ? membro : membro + 1;
      const suffisso = numero === 0 ? '' :
        `_member${String(numero).padStart(2, '0')}`;
      const scarto = Math.sin(membro * 1.7 + mi) * 2;
      const serie = (base, amp) => tempi.map((_, i) =>
        Math.round((base + scarto + amp * Math.sin(i / 5 + membro)) * 10) / 10);
      // ICON/UKMO senza T850, come dal vivo.
      if (!['icon_seamless_eps', 'ukmo_global_ensemble_20km'].includes(modello)) {
        hourly[`temperature_850hPa${suffisso}_${modello}`] = serie(4, 3);
      }
      hourly[`temperature_2m${suffisso}_${modello}`] = serie(11, 4);
      hourly[`pressure_msl${suffisso}_${modello}`] = serie(1015, 6);
      hourly[`precipitation${suffisso}_${modello}`] =
        tempi.map((_, i) => (i % 30 < 4 ? 0.4 : 0));
    }
  });
  return { hourly };
};

let json;
if (mock) json = rispostaMock();
else if (fixtureIdx >= 0) {
  json = JSON.parse(await readFile(args[fixtureIdx + 1], 'utf8'));
} else {
  // Retry limitato su 429/5xx (IP GitHub condiviso), come dati.
  let risposta;
  for (let tentativo = 1; tentativo <= 4; tentativo++) {
    try {
      risposta = await fetch(url, { signal: AbortSignal.timeout(60000) });
    } catch (e) {
      // Errori di rete/timeout: prima non ritentati (29/12).
      console.log(`Tentativo ${tentativo}/4 spaghi: rete ${e.cause?.code || e.name}`);
      if (tentativo === 4) throw e;
      await new Promise((r) => setTimeout(r, tentativo * 30000));
      continue;
    }
    if (risposta.ok) break;
    const corpo = (await risposta.text()).slice(0, 300);
    console.log(`Tentativo ${tentativo}/4 spaghi: ` +
      `HTTP ${risposta.status} ${corpo}`);
    if ((risposta.status !== 429 && risposta.status < 500) ||
        tentativo === 4) {
      throw new Error(`Ensemble HTTP ${risposta.status}: ${corpo}`);
    }
    await new Promise((r) => setTimeout(r, tentativo * 30000));
  }
  console.log(`Open-Meteo X-RateLimit-Cost: ${risposta.headers.get('x-ratelimit-cost') || 'n.d.'}`);
  json = await risposta.json();
}
if (!json.hourly || !json.hourly.time) throw new Error('Ensemble vuoto');
const tempi = json.hourly.time;

const serieMembri = (variabile, modello) => {
  const serie = [];
  // Prima serie = run ufficiale se il modello ne ha uno.
  const controllo = json.hourly[`${variabile}_${modello}`];
  if (controllo && controllo.some((v) => v != null)) serie.push(controllo);
  Object.keys(json.hourly)
    .filter((k) => k.startsWith(`${variabile}_member`) &&
      k.endsWith(`_${modello}`))
    .sort()
    .forEach((k) => {
      if (json.hourly[k].some((v) => v != null)) serie.push(json.hourly[k]);
    });
  // Interi x10: JSON piu' corto e gzip migliore, precisione 0,1.
  return serie.map((s) => s.map((v) => (v == null ? null : Math.round(v * 10))));
};

let totaleMembri = 0;
const famiglie = MODELLI.map(({ id: modello, controllo }) => {
  const dati = {};
  VARIABILI.forEach((v) => { dati[v] = serieMembri(v, modello); });
  totaleMembri += Math.max(...VARIABILI.map((v) => dati[v].length));
  // Flag compatibile: i client vecchi lo ignorano, i nuovi sanno
  // che la prima serie di ogni variabile e' il run ufficiale.
  return { id: modello, controllo, dati };
});
if (totaleMembri < 100) {
  throw new Error(`Membri ensemble insufficienti: ${totaleMembri}`);
}
const snapshot = {
  generated_at: new Date().toISOString(),
  source: 'Open-Meteo Ensemble',
  localita: BENEVENTO,
  scala: 10,
  tempi,
  famiglie,
  totaleMembri,
};
await mkdir(dirname(output), { recursive: true });
await writeFile(output, `${JSON.stringify(snapshot)}\n`);
console.log(`spaghi-benevento.json: ${totaleMembri} membri, ` +
  `${tempi.length} ore, ${VARIABILI.length} variabili -> ${output}`);
