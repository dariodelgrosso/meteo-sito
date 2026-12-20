// Genera dati.json: CONSENSO 8 modelli precalcolato per 110
// province, 7 giorni orari, capoluoghi/lista inclusi.
// GitHub Actions lo esegue MAX 4 volte/giorno (dopo i run
// 00/06/12/18): UNA richiesta Open-Meteo multi-localita' x
// 8 modelli dall'IP GitHub. Telefono: zero chiamate Open-Meteo,
// legge solo questo file statico.
// Fallback: se per una provincia/ora restano <2 modelli ma IFS
// c'e', si usa IFS dichiarato (modelliTotali=1); se manca anche
// IFS l'ora viene saltata (null) e la provincia resta valida
// solo se ha l'ora corrente.
// Hourly compatto, hourly_time condiviso. Riga ora:
// [temp, precipMm, umidita, ventoKmh, isDay, neveCm,
//  probPioggia, nuvolosita, affidabilita(0 Bassa/1 Media/2 Alta),
//  modelliAccordo, modelliTotali, quotaTemporale%]
// Uso: node scripts/genera-dati.mjs [output]
//      node scripts/genera-dati.mjs [output] --mock   (test, no rete)
//      node scripts/genera-dati.mjs [output] --fixture risposta.json
import { writeFile, mkdir, readFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { PROVINCE, CAPOLUOGHI } from '../src/util/province.js';
import {
  MODELLI_CONSENSO, VARIABILI_ORARIE, consensoOra, valoriModelliOra,
  condizioneConsenso,
} from '../src/util/consensoCore.js';

const args = process.argv.slice(2);
const output = args.find((a) => !a.startsWith('--')) || 'public/dati.json';
const mock = args.includes('--mock');
const fixtureIdx = args.indexOf('--fixture');
const ids = Object.keys(PROVINCE);
const modelli = MODELLI_CONSENSO.map((m) => m.id).join(',');

const url = 'https://api.open-meteo.com/v1/forecast' +
  `?latitude=${ids.map((id) => PROVINCE[id].lat).join(',')}` +
  `&longitude=${ids.map((id) => PROVINCE[id].lon).join(',')}` +
  `&hourly=${VARIABILI_ORARIE}&models=${modelli}` +
  '&forecast_days=7&timezone=Europe%2FRome';

// Fixture sintetica deterministica per test senza bruciare API:
// stessa forma della risposta multi-localita' x multi-modello.
const rispostaMock = () => {
  const inizio = new Date(); inizio.setMinutes(0, 0, 0);
  const tempi = Array.from({ length: 168 }, (_, i) =>
    new Date(inizio.getTime() + i * 3600000).toISOString().slice(0, 16));
  return ids.map((id, p) => {
    const hourly = { time: tempi };
    MODELLI_CONSENSO.forEach((m, mi) => {
      const base = 8 + (p % 10) + mi * 0.4;
      const serie = (f) => tempi.map((_, i) => f(i));
      hourly[`temperature_2m_${m.id}`] = serie((i) =>
        Math.round((base + 4 * Math.sin(i / 4)) * 10) / 10);
      hourly[`relative_humidity_2m_${m.id}`] = serie(() => 70);
      hourly[`weather_code_${m.id}`] = serie((i) => (i % 24 < 6 ? 61 : 2));
      hourly[`precipitation_${m.id}`] = serie((i) => (i % 24 < 6 ? 0.6 : 0));
      hourly[`snowfall_${m.id}`] = serie(() => 0);
      hourly[`cloud_cover_${m.id}`] = serie(() => 60);
      hourly[`pressure_msl_${m.id}`] = serie(() => 1015);
      hourly[`wind_speed_10m_${m.id}`] = serie(() => 12);
      hourly[`wind_direction_10m_${m.id}`] = serie(() => 180);
      hourly[`is_day_${m.id}`] = serie((i) => (i % 24 >= 7 && i % 24 <= 18 ? 1 : 0));
    });
    return { hourly };
  });
};

let json;
if (mock) {
  json = rispostaMock();
} else if (fixtureIdx >= 0) {
  json = JSON.parse(await readFile(args[fixtureIdx + 1], 'utf8'));
} else {
  const risposta = await fetch(url);
  if (!risposta.ok) throw new Error(`Open-Meteo HTTP ${risposta.status}`);
  json = await risposta.json();
}
const lista = Array.isArray(json) ? json : [json];
if (lista.length !== ids.length ||
    lista.some((v) => !v || !v.hourly || !v.hourly.time)) {
  throw new Error(`Risposta non allineata: ${lista.length}/${ids.length}`);
}
const hourlyTime = lista[0].hourly.time;
if (hourlyTime.length < 7 * 24) {
  throw new Error(`Hourly incompleto: ${hourlyTime.length} ore`);
}

const r1 = (v) => Math.round((v || 0) * 10) / 10;
const r2 = (v) => Math.round((v || 0) * 100) / 100;
const AFFID = { Bassa: 0, Media: 1, Alta: 2 };
// Ora corrente in Europe/Rome, NON nel fuso del runner (GitHub
// Actions e' UTC: il riassunto usciva indietro di 1-2 ore rispetto
// a hourly_time locale, es. generato 12:07 Roma con riassunto
// 11:00). hourly_time e' locale senza offset: confronto testuale
// con l'ora Roma corrente formattata allo stesso modo.
const oraRoma = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Europe/Rome', year: 'numeric', month: '2-digit',
  day: '2-digit', hour: '2-digit', hourCycle: 'h23',
}).format(new Date()).replace(' ', 'T') + ':00';
const oraCorrente = new Date(oraRoma + ':00Z');
let idxCorrente = hourlyTime.findIndex((t) => t >= oraRoma);
if (idxCorrente < 0) idxCorrente = hourlyTime.length - 1;

const province = {};
let fallbackIfs = 0;
ids.forEach((id, p) => {
  const hourly = lista[p].hourly;
  const righe = hourlyTime.map((t, i) => {
    const oreDaOra = (new Date(t) - oraCorrente) / 3600000;
    const valori = valoriModelliOra(hourly, i);
    let c = consensoOra(valori, oreDaOra);
    if (!c || c.modelliTotali < 2) {
      // Fallback dichiarato IFS singolo, se presente.
      const soloIfs = { ecmwf_ifs025: valori.ecmwf_ifs025 };
      const cIfs = valori.ecmwf_ifs025 && valori.ecmwf_ifs025.temp != null
        ? consensoOra(soloIfs, oreDaOra) : null;
      if (cIfs) { c = cIfs; fallbackIfs++; }
      else if (!c) return null;
    }
    return [
      r1(c.temp), r2(c.mmPioggia), Math.round(c.umidita ?? 0),
      Math.round(c.ventoKmh || 0), c.isDay ? 1 : 0, r2(c.cmNeve),
      Math.round(c.probPioggia), Math.round(c.nuvolosita ?? 50),
      AFFID[c.affidabilita] ?? 1, c.modelliAccordo, c.modelliTotali,
      Math.round((c.quotaTemporale || 0) * 100),
    ];
  });
  const corrente = righe[idxCorrente] || righe.find(Boolean);
  if (!corrente) throw new Error(`Nessun dato consenso per ${id}`);
  // Condizione riassunto dalla STESSA riga hourly arrotondata che
  // legge il client (stesse soglie/valori): riassunto e dettaglio
  // non possono divergere per arrotondamento.
  const cCorrente = { condition: condizioneConsenso({
    probPioggia: corrente[6], mmPioggia: corrente[1],
    cmNeve: corrente[5], nuvolosita: corrente[7], temp: corrente[0],
    umidita: corrente[2], ventoKmh: corrente[3],
    quotaTemporale: (corrente[11] || 0) / 100, isDay: corrente[4],
  }) };
  province[id] = {
    temp: corrente[0],
    code: cCorrente ? cCorrente.condition.code : 1006,
    tipo: cCorrente ? cCorrente.condition.tipo : 'nuvoloso',
    is_day: corrente[4],
    prob: corrente[6],
    affidabilita: corrente[8],
    modelliAccordo: corrente[9],
    modelliTotali: corrente[10],
    hourly: righe,
  };
});
const capoluoghi = {};
CAPOLUOGHI.forEach((id) => {
  const { temp, code, tipo, is_day, prob, affidabilita,
    modelliAccordo, modelliTotali } = province[id];
  capoluoghi[id] = { temp, code, tipo, is_day, prob, affidabilita,
    modelliAccordo, modelliTotali };
});
const snapshot = {
  generated_at: new Date().toISOString(),
  source: 'Open-Meteo',
  tipo: 'consenso',
  modelli: MODELLI_CONSENSO.map((m) => m.label),
  hourly_time: hourlyTime,
  capoluoghi,
  province,
};
await mkdir(dirname(output), { recursive: true });
await writeFile(output, `${JSON.stringify(snapshot)}\n`);
console.log(`dati.json consenso: ${ids.length} province, ` +
  `${CAPOLUOGHI.length} capoluoghi, ${hourlyTime.length} ore, ` +
  `fallback IFS ore=${fallbackIfs} -> ${output}`);
