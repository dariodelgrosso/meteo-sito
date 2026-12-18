// Genera dati.json per meteo-sito: UNA richiesta Open-Meteo
// multi-localita', solo ECMWF IFS current + hourly 7 giorni,
// 110 province (20 capoluoghi sottoinsieme), dettaglio provincia
// incluso: hourly_time condiviso + array compatti per provincia
// [temp, code, precip, umidita', vento, is_day, neve].
// Coordinate canoniche copiate da
// src/util/province.js del repo sorgente (tabella 110/110).
// Eseguito da GitHub Actions ogni 30 minuti: l'app legge il file
// statico, zero chiamate Open-Meteo dal telefono degli utenti.
import { writeFile } from 'node:fs/promises';

const COORDINATE = {"CHIETI":[42.3483,14.1649],"AQUILA":[42.3505,13.3995],"PESCARA":[42.4584,14.2028],"TERAMO":[42.6612,13.699],"MATERA":[40.666,16.6046],"POTENZA":[40.6418,15.8079],"CATANZARO":[38.8825,16.6009],"COSENZA":[39.2989,16.2531],"CROTONE":[39.0808,17.1276],"REGGIO_DI_CALABRIA":[38.1105,15.6613],"VIBO_VALENTIA":[38.6762,16.1009],"AVELLINO":[40.9149,14.791],"BENEVENTO":[41.1307,14.7782],"CASERTA":[41.0726,14.3323],"NAPOLI":[40.8522,14.2681],"SALERNO":[40.6754,14.7933],"BOLOGNA":[44.4938,11.3387],"FERRARA":[44.838,11.6206],"FORLICESENA":[44.2218,12.0414],"MODENA":[44.6478,10.9254],"PARMA":[44.7993,10.3262],"PIACENZA":[45.0524,9.6934],"RAVENNA":[44.4134,12.2012],"REGGIO_NELLEMILIA":[44.6983,10.6312],"RIMINI":[44.0575,12.5653],"GORIZIA":[45.9409,13.6217],"PORDENONE":[45.9569,12.6605],"TRIESTE":[45.6495,13.7768],"UDINE":[46.0693,13.2371],"FROSINONE":[41.6398,13.3411],"LATINA":[41.4661,12.9043],"RIETI":[42.4048,12.8574],"ROMA":[41.8919,12.5113],"VITERBO":[42.4194,12.1056],"GENOVA":[44.4056,8.9463],"IMPERIA":[43.889,8.04],"LA_SPEZIA":[44.103,9.8238],"SAVONA":[44.309,8.477],"BERGAMO":[45.696,9.6672],"BRESCIA":[45.5356,10.2147],"COMO":[45.8082,9.0832],"CREMONA":[45.1332,10.0213],"LECCO":[45.8559,9.397],"LODI":[45.3099,9.5008],"MANTOVA":[45.1603,10.7978],"MILAN":[45.4643,9.1895],"MONZA_E_DELLA_BRIANZA":[45.58,9.2725],"PAVIA":[45.1921,9.1592],"SONDRIO":[46.1685,9.8713],"VARESE":[45.8206,8.8251],"ANCONA":[43.6072,13.5103],"ASCOLI_PICENO":[42.8535,13.5739],"FERMO":[43.163,13.7227],"MACERATA":[43.2979,13.4529],"PESARO_E_URBINO":[43.9092,12.9164],"CAMPOBASSO":[41.5595,14.6674],"ISERNIA":[41.596,14.234],"ALESSANDRIA":[44.9092,8.6101],"ASTI":[44.9016,8.2075],"BIELLA":[45.563,8.058],"CUNEO":[44.3907,7.5483],"NOVARA":[45.4469,8.6212],"TORINO":[45.0705,7.6868],"VERBANOCUSIOOSSOLA":[45.9214,8.5518],"VERCELLI":[45.3216,8.4199],"BARI":[41.1207,16.8698],"BARLETTAANDRIATRANI":[41.3143,16.2816],"BRINDISI":[40.6322,17.9361],"FOGGIA":[41.4584,15.5519],"LECCE":[40.3548,18.1724],"TARANTO":[40.4644,17.2471],"CAGLIARI":[39.2305,9.1192],"CARBONIA-IGLESIAS":[39.1647,8.5213],"MEDIO-CAMPIDANO":[39.5618,8.8997],"NUORO":[40.3199,9.3257],"OGLIASTRA":[39.8793,9.5402],"OLBIA-TEMPIO":[40.9234,9.498],"ORISTANO":[39.9036,8.5926],"SASSARI":[40.7259,8.5555],"AGRIGENTO":[37.3107,13.5766],"CALTANISSETTA":[37.4903,14.0622],"CATANIA":[37.4922,15.0704],"ENNA":[37.5655,14.2743],"MESSINA":[38.1939,15.5526],"PALERMO":[38.1166,13.3636],"RAGUSA":[36.9257,14.7244],"SIRACUSA":[37.0754,15.2866],"TRAPANI":[38.0176,12.5362],"AREZZO":[43.4628,11.8807],"FIRENZE":[43.7792,11.2463],"GROSSETO":[42.763,11.1094],"LIVORNO":[43.5443,10.3262],"LUCCA":[43.8437,10.5045],"MASSACARRARA":[44.0354,10.1393],"PISA":[43.7085,10.4036],"PISTOIA":[43.9306,10.9237],"PRATO":[43.8805,11.097],"SIENA":[43.3182,11.3306],"BOLZANO":[46.4907,11.3398],"TRENTO":[46.0679,11.1211],"PERUGIA":[43.1122,12.3888],"TERNI":[42.5633,12.6433],"BELLUNO":[46.1426,12.2156],"PADOVA":[45.408,11.8859],"ROVIGO":[45.0698,11.7902],"TREVISO":[45.6667,12.2416],"VENEZIA":[45.4371,12.3326],"VERONA":[45.4385,10.9938],"VICENZA":[45.5467,11.5475],"aosta":[45.7376,7.3172]};
const CAPOLUOGHI = ["TORINO","aosta","MILAN","TRENTO","VENEZIA","TRIESTE","GENOVA","BOLOGNA","FIRENZE","PERUGIA","ANCONA","ROMA","AQUILA","CAMPOBASSO","NAPOLI","BARI","POTENZA","CATANZARO","PALERMO","CAGLIARI"];
const output = process.argv[2] || 'dati.json';
const ids = Object.keys(COORDINATE);
const url = 'https://api.open-meteo.com/v1/forecast' +
  '?latitude=' + ids.map((id) => COORDINATE[id][0]).join(',') +
  '&longitude=' + ids.map((id) => COORDINATE[id][1]).join(',') +
  '&current=temperature_2m,weather_code,is_day' +
  '&hourly=temperature_2m,weather_code,precipitation,' +
  'relative_humidity_2m,wind_speed_10m,is_day,snowfall' +
  '&models=ecmwf_ifs025&forecast_days=7&timezone=Europe%2FRome';
const risposta = await fetch(url);
if (!risposta.ok) throw new Error('Open-Meteo HTTP ' + risposta.status);
const json = await risposta.json();
const lista = Array.isArray(json) ? json : [json];
if (lista.length !== ids.length ||
    lista.some((v) => !v || !v.current || !v.hourly || !v.hourly.time)) {
  throw new Error('Risposta non allineata: ' + lista.length + '/' + ids.length);
}
const hourlyTime = lista[0].hourly.time;
if (hourlyTime.length < 7 * 24) {
  throw new Error('Hourly incompleto: ' + hourlyTime.length + ' ore');
}
const arrotonda = (v, decimali) => {
  const fattore = 10 ** decimali;
  return Math.round((v || 0) * fattore) / fattore;
};
const province = {};
ids.forEach((id, i) => {
  const c = lista[i].current;
  const h = lista[i].hourly;
  if (!Number.isFinite(c.temperature_2m) || !Number.isFinite(c.weather_code) ||
      h.time.length !== hourlyTime.length) {
    throw new Error('Dati mancanti per ' + id);
  }
  province[id] = {
    temp: arrotonda(c.temperature_2m, 1),
    code: c.weather_code,
    is_day: c.is_day ? 1 : 0,
    hourly: hourlyTime.map((_, ora) => [
      arrotonda(h.temperature_2m[ora], 1),
      h.weather_code[ora] ?? 3,
      arrotonda(h.precipitation[ora], 2),
      Math.round(h.relative_humidity_2m[ora] || 0),
      Math.round(h.wind_speed_10m[ora] || 0),
      h.is_day[ora] ? 1 : 0,
      arrotonda(h.snowfall[ora], 2),
    ]),
  };
});
const capoluoghi = {};
CAPOLUOGHI.forEach((id) => {
  const v = province[id];
  capoluoghi[id] = { temp: v.temp, code: v.code, is_day: v.is_day };
});
const snapshot = {
  generated_at: new Date().toISOString(),
  source: 'Open-Meteo',
  model: 'ecmwf_ifs025',
  hourly_time: hourlyTime,
  capoluoghi,
  province,
};
await writeFile(output, JSON.stringify(snapshot) + '\n');
console.log('dati.json: ' + ids.length + ' province, ' +
  CAPOLUOGHI.length + ' capoluoghi, ' + hourlyTime.length +
  ' ore hourly -> ' + output);
