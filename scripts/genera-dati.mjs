// Genera dati.json: CONSENSO 8 modelli precalcolato per 110
// province, 7 giorni orari, capoluoghi/lista inclusi.
// GitHub Actions lo esegue MAX 8 volte/giorno (dopo i run
// 00/06/12/18): UNA richiesta Open-Meteo multi-localita' x
// 8 modelli dall'IP GitHub, in due richieste da 55 province. Telefono: zero chiamate Open-Meteo,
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
} from '../src/util/consensoCore.js';

const args = process.argv.slice(2);
const output = args.find((a) => !a.startsWith('--')) || 'public/dati.json';
const mock = args.includes('--mock');
const fixtureIdx = args.indexOf('--fixture');
const ids = Object.keys(PROVINCE);
const modelli = MODELLI_CONSENSO.map((m) => m.id).join(',');

const urlPer = (gruppo) => 'https://api.open-meteo.com/v1/forecast' +
  `?latitude=${gruppo.map((id) => PROVINCE[id].lat).join(',')}` +
  `&longitude=${gruppo.map((id) => PROVINCE[id].lon).join(',')}` +
  `&hourly=${VARIABILI_ORARIE}&models=${modelli}` +
  '&forecast_days=7&timezone=Europe%2FRome';
// Otto gruppi da ~14 province: 14 x 10 variabili x 8 modelli
// / 10 = ~112 chiamate pesate ciascuno (misurato 29/12: 7
// province = cost 56, risposta 0,9s da IP non condiviso).
// Gruppi piccoli = piu' probabilita' di rientrare nella quota
// residua dell'IP condiviso GitHub e, se un gruppo fallisce,
// si perdono solo ~14 province invece di tutto (vedi sotto:
// province mancanti riusate dallo snapshot precedente,
// dichiarate in province_non_aggiornate, mai inventate).
// Pausa 20s tra i gruppi (max ~336 pesate/minuto, limite 600);
// il workflow attende altri 65s prima degli Spaghi (~131,6).
const GRUPPI = [];
for (let i = 0; i < ids.length; i += 14) GRUPPI.push(ids.slice(i, i + 14));
const attesa = (ms) => new Promise((r) => setTimeout(r, ms));

// Fetch con timeout e retry su 429/5xx E su errori di rete:
// il 29/12 run #36 e' morto su timeout connessione
// api.open-meteo.com e il vecchio retry NON lo copriva (fetch
// che lancia non veniva catturato: zero retry reali).
// Backoff 30s/60s/120s, max 4 tentativi, Retry-After rispettato.
const fetchConRetry = async (url, etichetta) => {
  let ultimoErrore;
  for (let tentativo = 1; tentativo <= 4; tentativo++) {
    try {
      const risposta = await fetch(url,
        { signal: AbortSignal.timeout(60000) });
      if (risposta.ok) return risposta;
      const corpo = (await risposta.text()).slice(0, 300);
      ultimoErrore = new Error(
        `Open-Meteo HTTP ${risposta.status} (${etichetta}): ${corpo}`);
      console.log(`Tentativo ${tentativo}/4 ${etichetta}: ` +
        `HTTP ${risposta.status} ${corpo}`);
      if (risposta.status !== 429 && risposta.status < 500) break;
      const retryAfter = Number(risposta.headers.get('retry-after'));
      if (tentativo < 4) {
        await attesa(Number.isFinite(retryAfter) && retryAfter > 0
          ? Math.min(retryAfter, 180) * 1000
          : tentativo * 30000);
      }
    } catch (e) {
      ultimoErrore = new Error(
        `Open-Meteo rete (${etichetta}): ${e.cause?.code || e.name} ${e.message}`);
      console.log(`Tentativo ${tentativo}/4 ${etichetta}: ${ultimoErrore.message}`);
      if (tentativo < 4) await attesa(tentativo * 30000);
    }
  }
  throw ultimoErrore;
};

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
  json = new Array(ids.length).fill(null);
  let gruppiOk = 0;
  for (let g = 0; g < GRUPPI.length; g++) {
    if (g > 0) await attesa(20000);
    try {
      const risposta = await fetchConRetry(
        urlPer(GRUPPI[g]), `gruppo ${g + 1}/${GRUPPI.length}`);
      console.log(`Open-Meteo gruppo ${g + 1}/${GRUPPI.length} ` +
        `X-RateLimit-Cost: ${risposta.headers.get('x-ratelimit-cost') || 'n.d.'}`);
      const parte = await risposta.json();
      const righe = Array.isArray(parte) ? parte : [parte];
      if (righe.length !== GRUPPI[g].length) {
        throw new Error(`gruppo ${g + 1}: ${righe.length}/${GRUPPI[g].length} localita'`);
      }
      righe.forEach((r, i) => { json[g * 14 + i] = r; });
      gruppiOk++;
    } catch (e) {
      // Gruppo perso: si continua, le sue province vengono
      // riusate dallo snapshot precedente (dichiarato sotto).
      console.log(`::warning::${e.message} - gruppo saltato`);
    }
  }
  if (gruppiOk === 0) throw new Error('Nessun gruppo consenso riuscito');
  console.log(`Gruppi consenso riusciti: ${gruppiOk}/${GRUPPI.length}`);
}
const lista = Array.isArray(json) ? json : [json];
if (lista.length !== ids.length ||
    lista.every((v) => !v || !v.hourly || !v.hourly.time)) {
  throw new Error(`Risposta non allineata: ${lista.length}/${ids.length}`);
}
const hourlyTime = lista.find((v) => v && v.hourly && v.hourly.time).hourly.time;
// Snapshot precedente per riusare le province dei gruppi falliti
// (dati veri ma piu' vecchi, dichiarati; mai inventati).
let precedente = null;
try { precedente = JSON.parse(await readFile(output, 'utf8')); } catch {}
const provinceNonAggiornate = [];
if (hourlyTime.length < 7 * 24) {
  throw new Error(`Hourly incompleto: ${hourlyTime.length} ore`);
}

const r1 = (v) => Math.round((v || 0) * 10) / 10;
const r2 = (v) => Math.round((v || 0) * 100) / 100;
const AFFID = { Bassa: 0, Media: 1, Alta: 2 };
const oraCorrente = new Date(); oraCorrente.setMinutes(0, 0, 0);
let idxCorrente = hourlyTime.findIndex((t) => new Date(t) >= oraCorrente);
if (idxCorrente < 0) idxCorrente = 0;

const province = {};
let fallbackIfs = 0;
ids.forEach((id, p) => {
  if (!lista[p] || !lista[p].hourly || !lista[p].hourly.time) {
    const vecchia = precedente && precedente.province && precedente.province[id];
    if (!vecchia) throw new Error(`Nessun dato ne' snapshot precedente per ${id}`);
    // Righe vecchie riallineate per timestamp sulle nuove ore
    // (null dove lo snapshot vecchio non arriva): mai spostare
    // un valore su un'ora diversa.
    const perOra = new Map((precedente.hourly_time || [])
      .map((t, i) => [t, vecchia.hourly[i] || null]));
    province[id] = { ...vecchia,
      hourly: hourlyTime.map((t) => perOra.get(t) || null) };
    provinceNonAggiornate.push(id);
    return;
  }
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
  // Condizione corrente dal consenso (tipo+code), non weather_code.
  const valoriCorrenti = valoriModelliOra(hourly, idxCorrente);
  const cCorrente = consensoOra(valoriCorrenti, 0);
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
  ...(provinceNonAggiornate.length
    ? { province_non_aggiornate: provinceNonAggiornate,
        snapshot_precedente_at: precedente.generated_at }
    : {}),
};
if (provinceNonAggiornate.length > ids.length / 2) {
  throw new Error(`Troppo parziale: ${provinceNonAggiornate.length}/${ids.length} ` +
    'province non aggiornate, tengo snapshot precedente intero');
}
await mkdir(dirname(output), { recursive: true });
await writeFile(output, `${JSON.stringify(snapshot)}\n`);
console.log(`dati.json consenso: ${ids.length} province, ` +
  `${CAPOLUOGHI.length} capoluoghi, ${hourlyTime.length} ore, ` +
  `fallback IFS ore=${fallbackIfs}, non aggiornate=${provinceNonAggiornate.length} -> ${output}`);
