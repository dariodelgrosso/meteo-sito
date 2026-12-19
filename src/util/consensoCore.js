// Nucleo puro consenso multi-modello: usato da app e script
// GitHub Actions (nessuna dipendenza browser/React).

export const MODELLI_CONSENSO = [
  { id: "ecmwf_ifs025", label: "IFS", pesi: [3, 3, 3] },
  { id: "italia_meteo_arpae_icon_2i", label: "ICON-2I", pesi: [3, 1.5, 0] },
  { id: "icon_eu", label: "ICON-EU", pesi: [2.5, 2, 0] },
  { id: "meteofrance_arpege_europe", label: "ARPEGE", pesi: [1.5, 2, 0] },
  { id: "ukmo_seamless", label: "UKMO", pesi: [1.5, 2, 1.5] },
  { id: "gfs_seamless", label: "GFS", pesi: [1, 1.5, 2] },
  { id: "gem_seamless", label: "GEM", pesi: [1, 1, 1.5] },
  { id: "ecmwf_aifs025_single", label: "AIFS (IA)", pesi: [0.7, 0.7, 1] },
];

// Fascia di orizzonte per i pesi: 0 = 0-48h, 1 = 2-5 giorni, 2 = oltre.
const fasciaOrizzonte = (oreDaOra) =>
  oreDaOra <= 48 ? 0 : oreDaOra <= 120 ? 1 : 2;

const pesoModello = (modello, oreDaOra) =>
  modello.pesi[fasciaOrizzonte(oreDaOra)];

// Calibrazione locale opzionale (src/util/affidabilita.js): bucket
// lead day1 (<=36h) / day2 (>36h, dettaglio max 72h). Moltiplicatore
// di peso e correzione bias temperatura gia' clampati a monte.
const metricaCalibrazione = (calibrazione, modelloId, oreDaOra) => {
  if (!calibrazione || !calibrazione.metriche) return null;
  const bucket = oreDaOra <= 36 ? 0 : 1;
  const metriche = calibrazione.metriche[modelloId];
  return metriche ? metriche[bucket] : null;
};

const pesoModelloCalibrato = (modello, oreDaOra, calibrazione) => {
  const metrica = metricaCalibrazione(calibrazione, modello.id, oreDaOra);
  return pesoModello(modello, oreDaOra) *
    (metrica && metrica.moltiplicatorePeso ? metrica.moltiplicatorePeso : 1);
};

// Mediana pesata: robusta rispetto a un modello fuori dal coro.
export const medianaPesata = (valori) => {
  const validi = valori
    .filter((v) => v.valore != null && Number.isFinite(v.valore) && v.peso > 0)
    .sort((a, b) => a.valore - b.valore);
  if (!validi.length) return null;
  const totale = validi.reduce((s, v) => s + v.peso, 0);
  let accumulo = 0;
  for (const v of validi) {
    accumulo += v.peso;
    if (accumulo >= totale / 2) return v.valore;
  }
  return validi[validi.length - 1].valore;
};

const direzioneVento = (deg) =>
  ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSW", "SW",
   "WSW", "W", "WNW", "NW", "NNW"][Math.round(((deg % 360) / 22.5)) % 16];

// Icone: tipo per le icone SVG animate originali (IconaMeteo),
// scelto in base alla condizione derivata dal consenso (mai
// mediando i weather_code). code/icon restano per compatibilita'.
const ICONE = {
  sereno: [1000, 113], pocoNuvoloso: [1003, 116], nuvoloso: [1006, 119],
  coperto: [1009, 122], nebbia: [1135, 248], pioviggine: [1153, 266],
  pioggiaDebole: [1183, 296], pioggiaModerata: [1189, 302],
  pioggiaForte: [1195, 308], temporale: [1276, 386],
  neveDebole: [1213, 326], neveModerata: [1219, 332], neveForte: [1225, 338],
};
export const condizioneDaChiave = (chiave, testo, isDay) => {
  const [code, icona] = ICONE[chiave] || ICONE.nuvoloso;
  return {
    code,
    text: testo,
    tipo: chiave,
    isDay: isDay ? 1 : 0,
    icon: `//cdn.weatherapi.com/weather/64x64/${isDay ? "day" : "night"}/${icona}.png`,
  };
};

// Condizione coerente dal consenso: probabilita'/quantita' pioggia,
// nuvolosita', temperatura (neve), quota temporali, umidita'/vento
// (nebbia).
export const condizioneConsenso = ({
  probPioggia, mmPioggia, cmNeve, nuvolosita, temp, umidita, ventoKmh,
  quotaTemporale, isDay,
}) => {
  const bagnato = probPioggia >= 30;
  if (quotaTemporale >= 0.3 && bagnato)
    return condizioneDaChiave("temporale", "Temporale", isDay);
  if (bagnato && temp <= 1 && (cmNeve > 0 || mmPioggia > 0)) {
    const forte = cmNeve >= 1 || mmPioggia >= 2.5;
    const moderata = cmNeve >= 0.3 || mmPioggia >= 0.8;
    return condizioneDaChiave(
      forte ? "neveForte" : moderata ? "neveModerata" : "neveDebole",
      forte ? "Neve forte" : moderata ? "Neve moderata" : "Neve debole",
      isDay);
  }
  if (probPioggia >= 60) {
    if (mmPioggia >= 2.5) return condizioneDaChiave("pioggiaForte", "Pioggia forte", isDay);
    if (mmPioggia >= 0.8) return condizioneDaChiave("pioggiaModerata", "Pioggia moderata", isDay);
    if (mmPioggia >= 0.2) return condizioneDaChiave("pioggiaDebole", "Pioggia debole", isDay);
    return condizioneDaChiave("pioviggine", "Pioviggine", isDay);
  }
  if (probPioggia >= 30) {
    return mmPioggia >= 0.8
      ? condizioneDaChiave("pioggiaDebole", "Pioggia probabile", isDay)
      : condizioneDaChiave("pioviggine", "Pioggia debole probabile", isDay);
  }
  if (probPioggia >= 15)
    return condizioneDaChiave("pioviggine", "Possibile pioggia debole", isDay);
  if (umidita >= 97 && ventoKmh <= 8 && nuvolosita >= 80)
    return condizioneDaChiave("nebbia", "Nebbia", isDay);
  if (nuvolosita >= 85) return condizioneDaChiave("coperto", "Coperto", isDay);
  if (nuvolosita >= 55) return condizioneDaChiave("nuvoloso", "Nuvoloso", isDay);
  if (nuvolosita >= 25)
    return condizioneDaChiave("pocoNuvoloso", "Parzialmente nuvoloso", isDay);
  if (nuvolosita >= 10)
    return condizioneDaChiave("pocoNuvoloso", "Prevalentemente sereno", isDay);
  return condizioneDaChiave("sereno", isDay ? "Soleggiato" : "Sereno", isDay);
};

// Condizione dal solo weather_code WMO: home capoluoghi e lista
// province chiedono solo current temperature/code/is_day a ECMWF
// IFS (peso minimo), niente consenso 8 modelli fuori dal dettaglio.
export const condizioneDaWeatherCode = (code, isDay) => {
  const mappa = {
    0: ["sereno", isDay ? "Soleggiato" : "Sereno"],
    1: ["pocoNuvoloso", "Prevalentemente sereno"],
    2: ["pocoNuvoloso", "Parzialmente nuvoloso"],
    3: ["coperto", "Coperto"],
    45: ["nebbia", "Nebbia"], 48: ["nebbia", "Nebbia"],
    51: ["pioviggine", "Pioviggine"], 53: ["pioviggine", "Pioviggine"],
    55: ["pioviggine", "Pioviggine"], 56: ["pioviggine", "Pioviggine"],
    57: ["pioviggine", "Pioviggine"],
    61: ["pioggiaDebole", "Pioggia debole"],
    63: ["pioggiaModerata", "Pioggia moderata"],
    65: ["pioggiaForte", "Pioggia forte"],
    66: ["pioggiaModerata", "Pioggia moderata"],
    67: ["pioggiaForte", "Pioggia forte"],
    71: ["neveDebole", "Neve debole"],
    73: ["neveModerata", "Neve moderata"],
    75: ["neveForte", "Neve forte"], 77: ["neveDebole", "Neve debole"],
    80: ["pioggiaDebole", "Pioggia debole"],
    81: ["pioggiaModerata", "Pioggia moderata"],
    82: ["pioggiaForte", "Pioggia forte"],
    85: ["neveDebole", "Neve debole"], 86: ["neveForte", "Neve forte"],
    95: ["temporale", "Temporale"], 96: ["temporale", "Temporale"],
    99: ["temporale", "Temporale"],
  };
  const [chiave, testo] = mappa[code] || ["nuvoloso", "Nuvoloso"];
  return condizioneDaChiave(chiave, testo, isDay);
};

// Consenso per una singola ora dai valori dei modelli.
// valori: { modelloId: {temp, umidita, vento, dirVento, nuvolosita,
// pressione, pioggia, neve, weatherCode, isDay} }
export const consensoOra = (valori, oreDaOra, calibrazione = null) => {
  const presenti = MODELLI_CONSENSO.filter(
    (m) => valori[m.id] && valori[m.id].temp != null && pesoModelloCalibrato(m, oreDaOra, calibrazione) > 0);
  if (!presenti.length) return null;
  const conPeso = (estrai) =>
    presenti.map((m) => ({ valore: estrai(valori[m.id]), peso: pesoModelloCalibrato(m, oreDaOra, calibrazione) }));
  const tempCorretta = (modello) => {
    const metrica = metricaCalibrazione(calibrazione, modello.id, oreDaOra);
    return valori[modello.id].temp +
      (metrica && metrica.correzioneTemp ? metrica.correzioneTemp : 0);
  };
  const temp = medianaPesata(presenti.map((m) => ({
    valore: tempCorretta(m),
    peso: pesoModelloCalibrato(m, oreDaOra, calibrazione),
  })));
  const umidita = medianaPesata(conPeso((v) => v.umidita));
  const ventoKmh = medianaPesata(conPeso((v) => v.vento)) || 0;
  const nuvolosita = medianaPesata(conPeso((v) => v.nuvolosita)) ?? 50;
  const pressione = medianaPesata(conPeso((v) => v.pressione));
  const dirVento = medianaPesata(conPeso((v) => v.dirVento)) || 0;
  const isDay = presenti.some((m) => valori[m.id].isDay) ? 1 : 0;

  const pesoTotale = presenti.reduce((s, m) => s + pesoModelloCalibrato(m, oreDaOra, calibrazione), 0);
  const bagnati = presenti.filter((m) => (valori[m.id].pioggia || 0) >= 0.1);
  const probPioggia = Math.round(
    (bagnati.reduce((s, m) => s + pesoModelloCalibrato(m, oreDaOra, calibrazione), 0) / pesoTotale) * 100);
  const mmPioggia = bagnati.length
    ? medianaPesata(bagnati.map((m) => ({
        valore: valori[m.id].pioggia || 0, peso: pesoModelloCalibrato(m, oreDaOra, calibrazione) })))
    : 0;
  const cmNeve = medianaPesata(conPeso((v) => v.neve || 0)) || 0;
  const quotaTemporale =
    presenti.filter((m) => [95, 96, 99].includes(valori[m.id].weatherCode))
      .reduce((s, m) => s + pesoModelloCalibrato(m, oreDaOra, calibrazione), 0) / pesoTotale;

  // Accordo tra modelli: stessa "famiglia" di esito (asciutto/bagnato)
  // della maggioranza e temperatura entro 2 gradi dalla mediana.
  const maggioranzaBagnata = probPioggia >= 50;
  const accordo = presenti.filter((m) => {
    const v = valori[m.id];
    const bagnato = (v.pioggia || 0) >= 0.1;
    return bagnato === maggioranzaBagnata && Math.abs(tempCorretta(m) - temp) <= 2;
  }).length;
  const quotaAccordo = accordo / presenti.length;
  const affidabilita =
    quotaAccordo >= 0.75 ? "Alta" : quotaAccordo >= 0.5 ? "Media" : "Bassa";

  return {
    temp, umidita, ventoKmh, nuvolosita, pressione, isDay,
    probPioggia, mmPioggia, cmNeve, quotaTemporale,
    probNeve: temp <= 1 && probPioggia >= 30 ? probPioggia : 0,
    windDir: direzioneVento(dirVento),
    condition: condizioneConsenso({
      probPioggia, mmPioggia, cmNeve, nuvolosita, temp,
      umidita: umidita ?? 0, ventoKmh, quotaTemporale, isDay,
    }),
    affidabilita,
    modelliAccordo: accordo,
    modelliTotali: presenti.length,
  };
};

export const VARIABILI_ORARIE =
  "temperature_2m,relative_humidity_2m,weather_code,precipitation," +
  "snowfall,cloud_cover,pressure_msl,wind_speed_10m,wind_direction_10m,is_day";

export const valoriModelliOra = (hourly, i) => {
  const valori = {};
  MODELLI_CONSENSO.forEach((m) => {
    const get = (nome) => {
      const serie = hourly[`${nome}_${m.id}`];
      return serie ? serie[i] : null;
    };
    valori[m.id] = {
      temp: get("temperature_2m"),
      umidita: get("relative_humidity_2m"),
      weatherCode: get("weather_code"),
      pioggia: get("precipitation"),
      neve: get("snowfall"),
      nuvolosita: get("cloud_cover"),
      pressione: get("pressure_msl"),
      vento: get("wind_speed_10m"),
      dirVento: get("wind_direction_10m"),
      isDay: get("is_day"),
    };
  });
  return valori;
};

