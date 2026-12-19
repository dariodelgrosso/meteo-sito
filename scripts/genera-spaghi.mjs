// Genera spaghi-benevento.json: TUTTI gli ensemble (307 membri)
// per Benevento, parametri T850/T2m/pressione + pioggia, 15 giorni
// orari. GitHub Actions MAX 4 volte/giorno, UNA richiesta ensemble
// dall'IP GitHub. App: legge il file statico, zero API di default.
// Compatto: valori interi scalati (temp/pressione/pioggia x10),
// tempi condivisi una volta, membri per famiglia in ordine.
// Capoluoghi: NON precalcolati (20 file x ~1-2 MB con churn 4x/giorno
// nel repo); ricerca localita' con cache bucket 6h lato app.
// Uso: node scripts/genera-spaghi.mjs [output] [--mock|--fixture f]
import { writeFile, mkdir, readFile } from 'node:fs/promises';
import { dirname } from 'node:path';

const MODELLI = [
  'ecmwf_ifs025_ensemble', 'ecmwf_aifs025_ensemble',
  'google_weathernext2_ensemble', 'icon_seamless_eps',
  'ncep_gefs05', 'ncep_aigefs025', 'gem_global_ensemble',
  'ukmo_global_ensemble_20km',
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
  `&hourly=${VARIABILI.join(',')}&models=${MODELLI.join(',')}` +
  '&forecast_days=15&timezone=Europe%2FRome';

const MEMBRI_MOCK = [51, 51, 64, 40, 31, 31, 21, 18];
const rispostaMock = () => {
  const inizio = new Date(); inizio.setMinutes(0, 0, 0);
  const tempi = Array.from({ length: 360 }, (_, i) =>
    new Date(inizio.getTime() + i * 3600000).toISOString().slice(0, 16));
  const hourly = { time: tempi };
  MODELLI.forEach((modello, mi) => {
    for (let membro = 0; membro < MEMBRI_MOCK[mi]; membro++) {
      const suffisso = membro === 0 ? '' :
        `_member${String(membro).padStart(2, '0')}`;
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
  const risposta = await fetch(url);
  if (!risposta.ok) throw new Error(`Ensemble HTTP ${risposta.status}`);
  json = await risposta.json();
}
if (!json.hourly || !json.hourly.time) throw new Error('Ensemble vuoto');
const tempi = json.hourly.time;

const serieMembri = (variabile, modello) => {
  const serie = [];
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
const famiglie = MODELLI.map((modello) => {
  const dati = {};
  VARIABILI.forEach((v) => { dati[v] = serieMembri(v, modello); });
  totaleMembri += Math.max(...VARIABILI.map((v) => dati[v].length));
  return { id: modello, dati };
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
