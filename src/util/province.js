// Tabella canonica delle province italiane: id del path SVG <-> nome
// visualizzato <-> coordinate per le chiamate API. Sincronizzazione
// verificata con audit automatico (110/110): ogni path provincia della
// mappa ha nome, coordinate e icona; nessun mismatch residuo.
//
// Note sui casi speciali:
// - Liguria: nell'SVG originale era un unico path (LA_SPEZIA per tutta
//   la regione); e' divisa in Imperia/Savona/Genova/La Spezia con i
//   confini ISTAT (CC-BY, geojson-italy) proiettati sul perimetro
//   originale, vedi src/util/liguriaPaths.js.
// - Milano: id SVG "MILAN"; L'Aquila: id SVG "AQUILA"; Reggio Emilia:
//   id "REGGIO_NELLEMILIA", Reggio Calabria: id "REGGIO_DI_CALABRIA".
// - Medio Campidano, Carbonia-Iglesias, Olbia-Tempio, Savona e
//   Imperia: coordinate aggiunte (mancavano nella tabella originale).

export const PROVINCE = {
  "CHIETI": { nome: "Chieti", lat: 42.3483, lon: 14.1649, regione: "ABRUZZO" },
  "AQUILA": { nome: "L'Aquila", lat: 42.3505, lon: 13.3995, regione: "ABRUZZO" },
  "PESCARA": { nome: "Pescara", lat: 42.4584, lon: 14.2028, regione: "ABRUZZO" },
  "TERAMO": { nome: "Teramo", lat: 42.6612, lon: 13.699, regione: "ABRUZZO" },
  "MATERA": { nome: "Matera", lat: 40.666, lon: 16.6046, regione: "BASILICATA" },
  "POTENZA": { nome: "Potenza", lat: 40.6418, lon: 15.8079, regione: "BASILICATA" },
  "CATANZARO": { nome: "Catanzaro", lat: 38.8825, lon: 16.6009, regione: "CALABRIA" },
  "COSENZA": { nome: "Cosenza", lat: 39.2989, lon: 16.2531, regione: "CALABRIA" },
  "CROTONE": { nome: "Crotone", lat: 39.0808, lon: 17.1276, regione: "CALABRIA" },
  "REGGIO_DI_CALABRIA": { nome: "Reggio Calabria", lat: 38.1105, lon: 15.6613, regione: "CALABRIA" },
  "VIBO_VALENTIA": { nome: "Vibo Valentia", lat: 38.6762, lon: 16.1009, regione: "CALABRIA" },
  "AVELLINO": { nome: "Avellino", lat: 40.9149, lon: 14.791, regione: "CAMPANIA" },
  "BENEVENTO": { nome: "Benevento", lat: 41.1307, lon: 14.7782, regione: "CAMPANIA" },
  "CASERTA": { nome: "Caserta", lat: 41.0726, lon: 14.3323, regione: "CAMPANIA" },
  "NAPOLI": { nome: "Napoli", lat: 40.8522, lon: 14.2681, regione: "CAMPANIA" },
  "SALERNO": { nome: "Salerno", lat: 40.6754, lon: 14.7933, regione: "CAMPANIA" },
  "BOLOGNA": { nome: "Bologna", lat: 44.4938, lon: 11.3387, regione: "EMILIA-ROMAGNA" },
  "FERRARA": { nome: "Ferrara", lat: 44.838, lon: 11.6206, regione: "EMILIA-ROMAGNA" },
  "FORLICESENA": { nome: "Forlì-Cesena", lat: 44.2218, lon: 12.0414, regione: "EMILIA-ROMAGNA" },
  "MODENA": { nome: "Modena", lat: 44.6478, lon: 10.9254, regione: "EMILIA-ROMAGNA" },
  "PARMA": { nome: "Parma", lat: 44.7993, lon: 10.3262, regione: "EMILIA-ROMAGNA" },
  "PIACENZA": { nome: "Piacenza", lat: 45.0524, lon: 9.6934, regione: "EMILIA-ROMAGNA" },
  "RAVENNA": { nome: "Ravenna", lat: 44.4134, lon: 12.2012, regione: "EMILIA-ROMAGNA" },
  "REGGIO_NELLEMILIA": { nome: "Reggio Emilia", lat: 44.6983, lon: 10.6312, regione: "EMILIA-ROMAGNA" },
  "RIMINI": { nome: "Rimini", lat: 44.0575, lon: 12.5653, regione: "EMILIA-ROMAGNA" },
  "GORIZIA": { nome: "Gorizia", lat: 45.9409, lon: 13.6217, regione: "FRIULI" },
  "PORDENONE": { nome: "Pordenone", lat: 45.9569, lon: 12.6605, regione: "FRIULI" },
  "TRIESTE": { nome: "Trieste", lat: 45.6495, lon: 13.7768, regione: "FRIULI" },
  "UDINE": { nome: "Udine", lat: 46.0693, lon: 13.2371, regione: "FRIULI" },
  "FROSINONE": { nome: "Frosinone", lat: 41.6398, lon: 13.3411, regione: "LAZIO" },
  "LATINA": { nome: "Latina", lat: 41.4661, lon: 12.9043, regione: "LAZIO" },
  "RIETI": { nome: "Rieti", lat: 42.4048, lon: 12.8574, regione: "LAZIO" },
  "ROMA": { nome: "Roma", lat: 41.8919, lon: 12.5113, regione: "LAZIO" },
  "VITERBO": { nome: "Viterbo", lat: 42.4194, lon: 12.1056, regione: "LAZIO" },
  "GENOVA": { nome: "Genova", lat: 44.4056, lon: 8.9463, regione: "LIGURIA" },
  "IMPERIA": { nome: "Imperia", lat: 43.889, lon: 8.04, regione: "LIGURIA" },
  "LA_SPEZIA": { nome: "La Spezia", lat: 44.103, lon: 9.8238, regione: "LIGURIA" },
  "SAVONA": { nome: "Savona", lat: 44.309, lon: 8.477, regione: "LIGURIA" },
  "BERGAMO": { nome: "Bergamo", lat: 45.696, lon: 9.6672, regione: "LOMBARDIA" },
  "BRESCIA": { nome: "Brescia", lat: 45.5356, lon: 10.2147, regione: "LOMBARDIA" },
  "COMO": { nome: "Como", lat: 45.8082, lon: 9.0832, regione: "LOMBARDIA" },
  "CREMONA": { nome: "Cremona", lat: 45.1332, lon: 10.0213, regione: "LOMBARDIA" },
  "LECCO": { nome: "Lecco", lat: 45.8559, lon: 9.397, regione: "LOMBARDIA" },
  "LODI": { nome: "Lodi", lat: 45.3099, lon: 9.5008, regione: "LOMBARDIA" },
  "MANTOVA": { nome: "Mantova", lat: 45.1603, lon: 10.7978, regione: "LOMBARDIA" },
  "MILAN": { nome: "Milano", lat: 45.4643, lon: 9.1895, regione: "LOMBARDIA" },
  "MONZA_E_DELLA_BRIANZA": { nome: "Monza e della Brianza", lat: 45.58, lon: 9.2725, regione: "LOMBARDIA" },
  "PAVIA": { nome: "Pavia", lat: 45.1921, lon: 9.1592, regione: "LOMBARDIA" },
  "SONDRIO": { nome: "Sondrio", lat: 46.1685, lon: 9.8713, regione: "LOMBARDIA" },
  "VARESE": { nome: "Varese", lat: 45.8206, lon: 8.8251, regione: "LOMBARDIA" },
  "ANCONA": { nome: "Ancona", lat: 43.6072, lon: 13.5103, regione: "MARCHE" },
  "ASCOLI_PICENO": { nome: "Ascoli Piceno", lat: 42.8535, lon: 13.5739, regione: "MARCHE" },
  "FERMO": { nome: "Fermo", lat: 43.163, lon: 13.7227, regione: "MARCHE" },
  "MACERATA": { nome: "Macerata", lat: 43.2979, lon: 13.4529, regione: "MARCHE" },
  "PESARO_E_URBINO": { nome: "Pesaro e Urbino", lat: 43.9092, lon: 12.9164, regione: "MARCHE" },
  "CAMPOBASSO": { nome: "Campobasso", lat: 41.5595, lon: 14.6674, regione: "MOLISE" },
  "ISERNIA": { nome: "Isernia", lat: 41.596, lon: 14.234, regione: "MOLISE" },
  "ALESSANDRIA": { nome: "Alessandria", lat: 44.9092, lon: 8.6101, regione: "PIEMONTE" },
  "ASTI": { nome: "Asti", lat: 44.9016, lon: 8.2075, regione: "PIEMONTE" },
  "BIELLA": { nome: "Biella", lat: 45.563, lon: 8.058, regione: "PIEMONTE" },
  "CUNEO": { nome: "Cuneo", lat: 44.3907, lon: 7.5483, regione: "PIEMONTE" },
  "NOVARA": { nome: "Novara", lat: 45.4469, lon: 8.6212, regione: "PIEMONTE" },
  "TORINO": { nome: "Torino", lat: 45.0705, lon: 7.6868, regione: "PIEMONTE" },
  "VERBANOCUSIOOSSOLA": { nome: "Verbano-Cusio-Ossola", lat: 45.9214, lon: 8.5518, regione: "PIEMONTE" },
  "VERCELLI": { nome: "Vercelli", lat: 45.3216, lon: 8.4199, regione: "PIEMONTE" },
  "BARI": { nome: "Bari", lat: 41.1207, lon: 16.8698, regione: "PUGLIA" },
  "BARLETTAANDRIATRANI": { nome: "Barletta-Andria-Trani", lat: 41.3143, lon: 16.2816, regione: "PUGLIA" },
  "BRINDISI": { nome: "Brindisi", lat: 40.6322, lon: 17.9361, regione: "PUGLIA" },
  "FOGGIA": { nome: "Foggia", lat: 41.4584, lon: 15.5519, regione: "PUGLIA" },
  "LECCE": { nome: "Lecce", lat: 40.3548, lon: 18.1724, regione: "PUGLIA" },
  "TARANTO": { nome: "Taranto", lat: 40.4644, lon: 17.2471, regione: "PUGLIA" },
  "CAGLIARI": { nome: "Cagliari", lat: 39.2305, lon: 9.1192, regione: "SARDEGNA" },
  "CARBONIA-IGLESIAS": { nome: "Carbonia-Iglesias", lat: 39.1647, lon: 8.5213, regione: "SARDEGNA" },
  "MEDIO-CAMPIDANO": { nome: "Medio Campidano", lat: 39.5618, lon: 8.8997, regione: "SARDEGNA" },
  "NUORO": { nome: "Nuoro", lat: 40.3199, lon: 9.3257, regione: "SARDEGNA" },
  "OGLIASTRA": { nome: "Ogliastra", lat: 39.8793, lon: 9.5402, regione: "SARDEGNA" },
  "OLBIA-TEMPIO": { nome: "Olbia-Tempio", lat: 40.9234, lon: 9.498, regione: "SARDEGNA" },
  "ORISTANO": { nome: "Oristano", lat: 39.9036, lon: 8.5926, regione: "SARDEGNA" },
  "SASSARI": { nome: "Sassari", lat: 40.7259, lon: 8.5555, regione: "SARDEGNA" },
  "AGRIGENTO": { nome: "Agrigento", lat: 37.3107, lon: 13.5766, regione: "SICILIA" },
  "CALTANISSETTA": { nome: "Caltanissetta", lat: 37.4903, lon: 14.0622, regione: "SICILIA" },
  "CATANIA": { nome: "Catania", lat: 37.4922, lon: 15.0704, regione: "SICILIA" },
  "ENNA": { nome: "Enna", lat: 37.5655, lon: 14.2743, regione: "SICILIA" },
  "MESSINA": { nome: "Messina", lat: 38.1939, lon: 15.5526, regione: "SICILIA" },
  "PALERMO": { nome: "Palermo", lat: 38.1166, lon: 13.3636, regione: "SICILIA" },
  "RAGUSA": { nome: "Ragusa", lat: 36.9257, lon: 14.7244, regione: "SICILIA" },
  "SIRACUSA": { nome: "Siracusa", lat: 37.0754, lon: 15.2866, regione: "SICILIA" },
  "TRAPANI": { nome: "Trapani", lat: 38.0176, lon: 12.5362, regione: "SICILIA" },
  "AREZZO": { nome: "Arezzo", lat: 43.4628, lon: 11.8807, regione: "TOSCANA" },
  "FIRENZE": { nome: "Firenze", lat: 43.7792, lon: 11.2463, regione: "TOSCANA" },
  "GROSSETO": { nome: "Grosseto", lat: 42.763, lon: 11.1094, regione: "TOSCANA" },
  "LIVORNO": { nome: "Livorno", lat: 43.5443, lon: 10.3262, regione: "TOSCANA" },
  "LUCCA": { nome: "Lucca", lat: 43.8437, lon: 10.5045, regione: "TOSCANA" },
  "MASSACARRARA": { nome: "Massa-Carrara", lat: 44.0354, lon: 10.1393, regione: "TOSCANA" },
  "PISA": { nome: "Pisa", lat: 43.7085, lon: 10.4036, regione: "TOSCANA" },
  "PISTOIA": { nome: "Pistoia", lat: 43.9306, lon: 10.9237, regione: "TOSCANA" },
  "PRATO": { nome: "Prato", lat: 43.8805, lon: 11.097, regione: "TOSCANA" },
  "SIENA": { nome: "Siena", lat: 43.3182, lon: 11.3306, regione: "TOSCANA" },
  "BOLZANO": { nome: "Bolzano", lat: 46.4907, lon: 11.3398, regione: "TRENTINOALTOADIGE" },
  "TRENTO": { nome: "Trento", lat: 46.0679, lon: 11.1211, regione: "TRENTINOALTOADIGE" },
  "PERUGIA": { nome: "Perugia", lat: 43.1122, lon: 12.3888, regione: "UMBRIA" },
  "TERNI": { nome: "Terni", lat: 42.5633, lon: 12.6433, regione: "UMBRIA" },
  "BELLUNO": { nome: "Belluno", lat: 46.1426, lon: 12.2156, regione: "VENETO" },
  "PADOVA": { nome: "Padova", lat: 45.408, lon: 11.8859, regione: "VENETO" },
  "ROVIGO": { nome: "Rovigo", lat: 45.0698, lon: 11.7902, regione: "VENETO" },
  "TREVISO": { nome: "Treviso", lat: 45.6667, lon: 12.2416, regione: "VENETO" },
  "VENEZIA": { nome: "Venezia", lat: 45.4371, lon: 12.3326, regione: "VENETO" },
  "VERONA": { nome: "Verona", lat: 45.4385, lon: 10.9938, regione: "VENETO" },
  "VICENZA": { nome: "Vicenza", lat: 45.5467, lon: 11.5475, regione: "VENETO" },
  "aosta": { nome: "Aosta", lat: 45.7376, lon: 7.3172, regione: "valle-d-aosta" },
};

export const CAPOLUOGHI = [
  "TORINO", "aosta", "MILAN", "TRENTO", "VENEZIA", "TRIESTE", "GENOVA",
  "BOLOGNA", "FIRENZE", "PERUGIA", "ANCONA", "ROMA", "AQUILA",
  "CAMPOBASSO", "NAPOLI", "BARI", "POTENZA", "CATANZARO", "PALERMO",
  "CAGLIARI",
];

export const REGIONI_PROVINCE = {
  "LAZIO": ["LATINA", "FROSINONE", "ROMA", "RIETI", "VITERBO"],
  "UMBRIA": ["TERNI", "PERUGIA"],
  "EMILIA-ROMAGNA": ["RIMINI", "FORLICESENA", "RAVENNA", "BOLOGNA", "FERRARA", "MODENA", "REGGIO_NELLEMILIA", "PARMA", "PIACENZA"],
  "VENETO": ["BELLUNO", "TREVISO", "VENEZIA", "VICENZA", "PADOVA", "ROVIGO", "VERONA"],
  "LOMBARDIA": ["MANTOVA", "CREMONA", "BRESCIA", "SONDRIO", "BERGAMO", "MONZA_E_DELLA_BRIANZA", "LECCO", "COMO", "LODI", "PAVIA", "MILAN", "VARESE"],
  "LIGURIA": ["IMPERIA", "SAVONA", "GENOVA", "LA_SPEZIA"],
  "PIEMONTE": ["CUNEO", "ASTI", "ALESSANDRIA", "NOVARA", "VERBANOCUSIOOSSOLA", "VERCELLI", "BIELLA", "TORINO"],
  "valle-d-aosta": ["aosta"],
  "TRENTINOALTOADIGE": ["TRENTO", "BOLZANO"],
  "FRIULI": ["UDINE", "PORDENONE", "GORIZIA", "TRIESTE"],
  "MARCHE": ["ASCOLI_PICENO", "FERMO", "MACERATA", "PESARO_E_URBINO", "ANCONA"],
  "TOSCANA": ["SIENA", "LIVORNO", "GROSSETO", "AREZZO", "FIRENZE", "PRATO", "MASSACARRARA", "LUCCA", "PISTOIA", "PISA"],
  "CAMPANIA": ["NAPOLI", "AVELLINO", "BENEVENTO", "CASERTA", "SALERNO"],
  "ABRUZZO": ["CHIETI", "AQUILA", "TERAMO", "PESCARA"],
  "PUGLIA": ["BRINDISI", "BARI", "BARLETTAANDRIATRANI", "FOGGIA", "TARANTO", "LECCE"],
  "BASILICATA": ["POTENZA", "MATERA"],
  "SICILIA": ["AGRIGENTO", "PALERMO", "ENNA", "SIRACUSA", "CATANIA", "TRAPANI", "MESSINA", "CALTANISSETTA", "RAGUSA"],
  "MOLISE": ["CAMPOBASSO", "ISERNIA"],
  "CALABRIA": ["VIBO_VALENTIA", "COSENZA", "CATANZARO", "REGGIO_DI_CALABRIA", "CROTONE"],
  "SARDEGNA": ["SASSARI", "NUORO", "MEDIO-CAMPIDANO", "CARBONIA-IGLESIAS", "CAGLIARI", "ORISTANO", "OLBIA-TEMPIO", "OGLIASTRA"],
};


// Normalizzazione per il confronto dei nomi: minuscole, niente accenti,
// apostrofi/trattini/spazi/underscore rimossi. Cosi' "Forli-Cesena",
// "FORLICESENA" e "forli cesena" coincidono.
export const normalizzaNome = (s) =>
  String(s || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");

// Alias espliciti: forme che la normalizzazione da sola non allinea.
const ALIAS = {
  milano: "MILAN",
  milan: "MILAN",
  laquila: "AQUILA",
  aquila: "AQUILA",
  reggionellemilia: "REGGIO_NELLEMILIA",
  reggioemilia: "REGGIO_NELLEMILIA",
  reggiodicalabria: "REGGIO_DI_CALABRIA",
  reggiocalabria: "REGGIO_DI_CALABRIA",
  aosta: "aosta",
  valledaosta: "aosta",
};

const INDICE_NOMI = (() => {
  const idx = {};
  Object.entries(PROVINCE).forEach(([id, p]) => {
    idx[normalizzaNome(id)] = id;
    idx[normalizzaNome(p.nome)] = id;
  });
  Object.entries(ALIAS).forEach(([alias, id]) => { idx[alias] = id; });
  return idx;
})();

// Da id path SVG, nome visualizzato o nome API all'id canonico.
export const risolviProvinciaId = (nomeOId) =>
  INDICE_NOMI[normalizzaNome(nomeOId)] || null;

export const nomeProvincia = (id) =>
  (PROVINCE[id] && PROVINCE[id].nome) || id;

// Audit di sincronizzazione: conteggi per regione e mismatch.
// Usato nei test e disponibile per controlli futuri.
export const auditProvince = (idsPathSvg) => {
  const perRegione = {};
  Object.entries(REGIONI_PROVINCE).forEach(([regione, ids]) => {
    perRegione[regione] = {
      totale: ids.length,
      conCoordinate: ids.filter((id) => PROVINCE[id]).length,
    };
  });
  const senzaCoordinate = (idsPathSvg || Object.keys(PROVINCE))
    .filter((id) => !PROVINCE[id]);
  const senzaPath = Object.keys(PROVINCE)
    .filter((id) => idsPathSvg && !idsPathSvg.includes(id));
  return {
    totaleProvince: Object.keys(PROVINCE).length,
    perRegione,
    senzaCoordinate,
    senzaPath,
    mismatch: senzaCoordinate.length + senzaPath.length,
  };
};
