// Copia di Mirion Fit (Piatto, public/guida.js), per la card «Allenamento» di Mirion sul computer: le due vanno tenute uguali.
// La guida animata di un esercizio (Marco, 26-11-2026: «fammi un'animazione specifica per un allenamento di un esercizio stile
// app»). Una figura vista di lato fa il movimento al ritmo giusto, conta le ripetizioni, segna le serie e fa partire il recupero
// con il conto alla rovescia. A fine esercizio le serie fatte tornano nel foglio, pronte da segnare.
// Premium (Marco, 26-11-2026 sera: «miglioriamo le animazioni più premium», scelta «la nostra figura, resa premium»): il corpo ha
// volume (arti affusolati con la luce), il lato lontano è più scuro (profondità), il muscolo che lavora si accende mentre spinge,
// una scia leggera segue il movimento, l'ombra a terra si sposta con il peso; ogni esercizio ha il suo attrezzo (bilanciere, manubri,
// kettlebell, panca, sbarra) e le sue frasi. Tutto disegnato qui (SVG), niente immagini di altri: nessuna licenza da rispettare.
// Le pose dicono dove stanno le anche, l'angolo del busto, i piedi e le mani: ginocchia e gomiti li trova la cinematica inversa,
// così le ossa restano della stessa lunghezza e i piedi restano a terra.

const rad = (g) => (g * Math.PI) / 180;
const lerp = (a, b, t) => a + (b - a) * t;
const morbido = (t) => 0.5 - Math.cos(Math.PI * Math.min(1, Math.max(0, t))) / 2;
const NS_ID = 'g2'; // i gradienti della figura (uguali in ogni svg della pagina)

// le ossa (le stesse per tutti gli esercizi)
const L = { coscia: 48, stinco: 46, busto: 58, braccio: 28, avambraccio: 25, collo: 23 };
const verso = (p, ang, lung) => ({ x: p.x + lung * Math.sin(rad(ang)), y: p.y - lung * Math.cos(rad(ang)) });

// —— Gli esercizi ——
// Una posa: anca [x, y]; busto in gradi (0 = in su, 90 = in avanti: la figura guarda a destra); piedi [vicino, lontano] (caviglie);
// mani: [x, y], { b: [lungo il busto, in avanti] } dalla spalla, o { ang: gradi } col braccio teso. a = la posa di partenza, b = l'altra.
// lati: da che parte si piegano ginocchia e gomiti (-1 o 1). ritmo: [fase, secondi, frase]; la «spinta» è la fase che fa fatica.
const PIEDI = [[100, 193]];
const RITMO_SCENDI = (giu, fermo, su, respira) => [['va', 2, giu], ['fermo-la', 0.4, fermo], ['torna', 1, su], ['fermo-qui', 0.6, respira]];
const RITMO_TIRA = (va, fermo, torna, respira) => [['va', 1, va], ['fermo-la', 0.4, fermo], ['torna', 2, torna], ['fermo-qui', 0.6, respira]];
const accosciata = (anca, busto, mani, attrezzo, extra = {}) => ({
  a: { anca: [96, 101], busto: 4, piedi: PIEDI, mani }, b: { anca, busto, piedi: PIEDI, mani }, attrezzo, parallelo: true,
  ritmo: RITMO_SCENDI('Scendi piano', 'Cosce parallele', 'Spingi su', 'Respira'), spinta: 'torna', lavora: ['coscia', 'glutei'], ...extra,
});

export const MOVIMENTI = {
  'es:squat': { ...accosciata([72, 147], 45, { b: [-3, -9] }, 'bilanciere', { lati: { braccio: -1 } }), muscoli: 'Lavorano quadricipiti e glutei' },
  'es:front-squat': { ...accosciata([78, 149], 22, { b: [-2, 9] }, 'bilanciere', { lati: { braccio: -1 } }), muscoli: 'Lavorano soprattutto i quadricipiti' },
  'es:goblet-squat': { ...accosciata([76, 149], 28, { b: [-15, 13] }, 'goblet', { lati: { braccio: 1 } }), muscoli: 'Lavorano quadricipiti e glutei' },
  'es:affondi': {
    a: { anca: [88, 106], busto: 3, piedi: [[122, 193], [52, 190]], mani: { b: [-50, 2] } }, b: { anca: [86, 143], busto: 3, piedi: [[122, 193], [52, 190]], mani: { b: [-50, 2] } },
    attrezzo: 'manubri', ritmo: RITMO_SCENDI('Scendi dritto', 'Ginocchio vicino a terra', 'Spingi col tallone', 'Respira'), spinta: 'torna', lavora: ['coscia', 'glutei'], muscoli: 'Lavorano quadricipiti e glutei della gamba davanti',
  },
  'es:bulgaro': {
    a: { anca: [98, 108], busto: 8, piedi: [[130, 193], [44, 144]], mani: { b: [-50, 2] } }, b: { anca: [92, 142], busto: 14, piedi: [[130, 193], [44, 144]], mani: { b: [-50, 2] } },
    attrezzo: 'manubri', panca: 'bassa', piedeDietro: true, ritmo: RITMO_SCENDI('Scendi piano', 'Coscia parallela', 'Spingi su', 'Respira'), spinta: 'torna', lavora: ['coscia', 'glutei'], muscoli: 'Lavorano quadricipiti e glutei della gamba davanti',
  },
  'es:stacco': {
    a: { anca: [58, 160], busto: 60, piedi: PIEDI, mani: [106, 184] }, b: { anca: [94, 103], busto: 0, piedi: PIEDI, mani: [99, 97] },
    attrezzo: 'bilanciere', ritmo: [['va', 1.2, 'Spingi il pavimento'], ['fermo-la', 0.6, 'Stringi i glutei'], ['torna', 1.6, 'Giù controllato'], ['fermo-qui', 0.6, 'Schiena dritta']], spinta: 'va', lavora: ['glutei', 'coscia', 'busto'], muscoli: 'Lavorano glutei, femorali e schiena',
  },
  'es:stacco-rumeno': {
    a: { anca: [94, 103], busto: 0, piedi: PIEDI, mani: [99, 97] }, b: { anca: [80, 106], busto: 75, piedi: PIEDI, mani: [112, 137] },
    attrezzo: 'bilanciere', ritmo: RITMO_SCENDI('Anche indietro', 'Senti i femorali', 'Spingi le anche avanti', 'Respira'), spinta: 'torna', lavora: ['glutei', 'coscia'], muscoli: 'Lavorano femorali e glutei',
  },
  'es:hip-thrust': {
    a: { anca: [88, 178], busto: 300, piedi: [[130, 193]], mani: { b: [-10, 4] } }, b: { anca: [95, 139], busto: 260, piedi: [[130, 193]], mani: { b: [-10, 4] } },
    attrezzo: 'bilanciere-anche', panca: 'dietro', ritmo: RITMO_TIRA('Spingi le anche su', 'Stringi i glutei', 'Giù piano', 'Respira'), spinta: 'va', lavora: ['glutei'], lati: { braccio: 1 }, muscoli: 'Lavorano i glutei',
  },
  'es:panca': {
    a: { anca: [70, 144], busto: 90, piedi: [[50, 193]], mani: [126, 92] }, b: { anca: [70, 144], busto: 90, piedi: [[50, 193]], mani: [121, 126] },
    attrezzo: 'bilanciere', panca: 'piana', ritmo: RITMO_SCENDI('Giù al petto', 'Tocca', 'Spingi', 'Braccia tese'), spinta: 'torna', lavora: ['alto', 'braccio'], lati: { gamba: 1, braccio: -1 }, muscoli: 'Lavorano petto, spalle e tricipiti',
  },
  'es:piegamenti': {
    a: { anca: [111, 161], busto: 72, piedi: [[22, 190]], mani: [166, 196] }, b: { anca: [116, 183], busto: 86, piedi: [[22, 190]], mani: [166, 196] },
    ritmo: RITMO_SCENDI('Giù tutto insieme', 'Petto vicino a terra', 'Spingi', 'Corpo dritto'), spinta: 'torna', lavora: ['alto', 'braccio'], lati: { braccio: 1 }, muscoli: 'Lavorano petto e tricipiti',
  },
  'es:military': {
    a: { anca: [98, 101], busto: 2, piedi: PIEDI, mani: { b: [-2, 11] } }, b: { anca: [98, 101], busto: -3, piedi: PIEDI, mani: [98, -9] }, mezzo: { anca: [98, 101], busto: -1, piedi: PIEDI, mani: [117, 14] },
    attrezzo: 'bilanciere', ritmo: RITMO_TIRA('Spingi su', 'Braccia tese', 'Giù piano', 'Addome stretto'), spinta: 'va', lavora: ['braccio', 'alto'], lati: { braccio: 1 }, muscoli: 'Lavorano spalle e tricipiti',
  },
  'es:curl': {
    a: { anca: [98, 101], busto: 0, piedi: PIEDI, mani: { g: [98, 71], ang: 172 } }, b: { anca: [98, 101], busto: 0, piedi: PIEDI, mani: { g: [98, 71], ang: 20 } },
    attrezzo: 'manubri', ritmo: RITMO_TIRA('Piega', 'Stringi', 'Scendi piano', 'Gomiti fermi'), spinta: 'va', lavora: ['braccio'], lati: { braccio: 1 }, muscoli: 'Lavorano i bicipiti',
  },
  'es:rematore-bilanciere': {
    a: { anca: [78, 110], busto: 70, piedi: PIEDI, mani: [128, 142] }, b: { anca: [78, 110], busto: 70, piedi: PIEDI, mani: [106, 118] },
    attrezzo: 'bilanciere', ritmo: RITMO_TIRA('Tira alla pancia', 'Scapole strette', 'Giù piano', 'Schiena dritta'), spinta: 'va', lavora: ['busto', 'braccio'], lati: { braccio: 1 }, muscoli: 'Lavorano dorsali e bicipiti',
  },
  'es:trazioni': {
    a: { anca: [96, 131], busto: -4, piedi: [[90, 212], [86, 210]], mani: [100, 20], gomiti: [[99, 46]] }, b: { anca: [90, 93], busto: -10, piedi: [[84, 174], [80, 172]], mani: [100, 20], gomiti: [[86, 54]] },
    sbarra: true, ritmo: RITMO_TIRA('Tira su', 'Mento sopra la sbarra', 'Scendi piano', 'Braccia tese'), spinta: 'va', lavora: ['busto', 'braccio'], lati: { braccio: 1, gamba: -1 }, muscoli: 'Lavorano dorsali e bicipiti',
  },
  'es:kettlebell-swing': {
    a: { anca: [74, 120], busto: 72, piedi: PIEDI, mani: { ang: 200 } }, b: { anca: [96, 101], busto: -2, piedi: PIEDI, mani: { ang: 92 } },
    attrezzo: 'kettlebell', ritmo: [['va', 0.6, 'Anche avanti!'], ['fermo-la', 0.3, 'Su all’altezza del petto'], ['torna', 0.7, 'Lascia scendere'], ['fermo-qui', 0.2, 'Carica']], spinta: 'va', lavora: ['glutei', 'coscia'], muscoli: 'Lavorano glutei e femorali',
  },
  'es:calf': {
    a: { anca: [98, 101], busto: 0, piedi: PIEDI, mani: { b: [-50, 2] } }, b: { anca: [98, 92], busto: 0, piedi: [[100, 184]], mani: { b: [-50, 2] } },
    attrezzo: 'manubri', punte: true, ritmo: RITMO_TIRA('Sulle punte', 'Tieni', 'Scendi piano', 'Tallone giù'), spinta: 'va', lavora: ['stinco'], muscoli: 'Lavorano i polpacci',
  },
  'es:crunch': {
    a: { anca: [90, 190], busto: 268, piedi: [[140, 193]], mani: { b: [8, 7] } }, b: { anca: [90, 190], busto: 302, piedi: [[140, 193]], mani: { b: [8, 7] } },
    ritmo: RITMO_TIRA('Arrotola su', 'Stringi l’addome', 'Giù piano', 'Respira'), spinta: 'va', lavora: ['busto'], lati: { braccio: 1 }, muscoli: 'Lavora l’addome',
  },
};
MOVIMENTI['es:front-squat'].ritmo = MOVIMENTI['es:squat'].ritmo;
MOVIMENTI['es:curl-martello'] = { ...MOVIMENTI['es:curl'], muscoli: 'Lavorano bicipiti e avambracci' };
MOVIMENTI['es:curl-bilanciere'] = { ...MOVIMENTI['es:curl'], attrezzo: 'bilanciere' };
MOVIMENTI['es:panca-manubri'] = { ...MOVIMENTI['es:panca'], attrezzo: 'manubri' };
MOVIMENTI['es:trap-bar'] = { ...MOVIMENTI['es:stacco'], muscoli: 'Lavorano quadricipiti, glutei e schiena' };
// —— Tutti gli esercizi della libreria (Marco, 27-11-2026: «ora fai tutte le animazioni per gli esercizi di Mirion Fit») ——
// Le macchine, i cavi, le panche inclinate e il corpo a terra. Il disegno della scena: m.scena è una lista di pezzi fissi
// (['piano', x, y, largo, alto] il piano imbottito, ['gamba', x, y, largo, alto] i sostegni, ['linea', x1, y1, x2, y2, spessore]
// i telai e gli schienali inclinati); m.cavo è la carrucola [x, y] (il cavo va dalla mano a lì); m.rullo il cuscino alla caviglia;
// m.maniglie le maniglie in mano; m.pedana l'angolo della pedana sotto i piedi (leg press); m.sopra: i piedi non stanno a terra.
const SEDUTO = (x, y, schiena = true) => [['piano', x - 26, y, 52, 8], ['gamba', x - 3, y + 8, 6, 199 - y - 8], ...(schiena ? [['linea', x - 24, y + 2, x - 30, y - 62, 7]] : [])];
Object.assign(MOVIMENTI, {
  'es:leg-press': {
    a: { anca: [70, 156], busto: -52, piedi: [[146, 104]], mani: [72, 166] }, b: { anca: [70, 156], busto: -52, piedi: [[112, 126]], mani: [72, 166] },
    scena: [['linea', 52, 176, 16, 124, 8], ['piano', 44, 162, 52, 8], ['gamba', 64, 170, 6, 29]], pedana: 56, lati: { gamba: -1, braccio: -1 }, sopra: true,
    ritmo: RITMO_SCENDI('Piega piano', 'Ginocchia verso il petto', 'Spingi coi talloni', 'Non bloccare le ginocchia'), spinta: 'torna', lavora: ['coscia', 'glutei'], muscoli: 'Lavorano quadricipiti e glutei',
  },
  'es:alzate': {
    a: { anca: [98, 101], busto: 0, piedi: PIEDI, mani: { b: [-48, 8], lung: 1 } }, b: { anca: [98, 101], busto: 0, piedi: PIEDI, mani: { b: [-2, 26], lung: 1 } },
    attrezzo: 'manubri', ritmo: RITMO_TIRA('Su di lato, gomiti morbidi', 'All’altezza delle spalle', 'Giù piano', 'Spalle basse'), spinta: 'va', lavora: ['alto', 'braccio'], muscoli: 'Lavorano le spalle (il deltoide laterale)',
  },
  'es:lat': {
    a: { anca: [92, 140], busto: -8, piedi: [[134, 193]], mani: [94, 32], gomiti: [[95, 57]] }, b: { anca: [92, 140], busto: -12, piedi: [[134, 193]], mani: [96, 88], gomiti: [[84, 110]] },
    scena: [['piano', 66, 146, 52, 8], ['gamba', 89, 154, 6, 45], ['piano', 116, 120, 22, 8]], cavo: [94, -26], maniglie: true, lati: { gamba: -1, braccio: 1 },
    ritmo: RITMO_TIRA('Tira la barra al petto', 'Petto in fuori, scapole giù', 'Su piano', 'Braccia tese'), spinta: 'va', lavora: ['busto', 'braccio'], muscoli: 'Lavorano dorsali e bicipiti',
  },
  'es:rematore': {
    a: { anca: [78, 108], busto: 78, piedi: [[104, 193], [60, 193]], mani: [128, 150] }, b: { anca: [78, 108], busto: 78, piedi: [[104, 193], [60, 193]], mani: [104, 120] },
    attrezzo: 'manubri', scena: [['piano', 118, 150, 60, 8], ['gamba', 124, 158, 5, 41], ['gamba', 168, 158, 5, 41]], lati: { braccio: 1 },
    ritmo: RITMO_TIRA('Tira il gomito in alto', 'Stringi la scapola', 'Giù piano', 'Schiena piatta'), spinta: 'va', lavora: ['busto', 'braccio'], muscoli: 'Lavorano dorsali e bicipiti',
  },
  'es:pulley': {
    a: { anca: [70, 168], busto: 18, piedi: [[142, 182]], mani: [138, 128] }, b: { anca: [70, 168], busto: -4, piedi: [[142, 182]], mani: [92, 140] },
    scena: [['piano', 38, 174, 66, 8], ['gamba', 66, 182, 6, 17], ['linea', 152, 199, 156, 168, 6]], cavo: [176, 176], maniglie: true, lati: { gamba: -1, braccio: 1 },
    ritmo: RITMO_TIRA('Tira alla pancia', 'Petto in fuori, scapole strette', 'Allunga piano', 'Schiena dritta'), spinta: 'va', lavora: ['busto', 'braccio'], muscoli: 'Lavorano dorsali e schiena alta',
  },
  'es:tricipiti': {
    a: { anca: [96, 101], busto: 8, piedi: [[104, 193], [84, 193]], mani: { g: [103, 72], ang: 40 } }, b: { anca: [96, 101], busto: 8, piedi: [[104, 193], [84, 193]], mani: { g: [103, 72], ang: 172 } },
    cavo: [132, -6], maniglie: true, lati: { braccio: 1 },
    ritmo: RITMO_TIRA('Spingi giù', 'Braccia tese', 'Su piano', 'Gomiti fermi ai fianchi'), spinta: 'va', lavora: ['braccio'], muscoli: 'Lavorano i tricipiti',
  },
  'es:dip': {
    a: { anca: [98, 56], busto: 4, piedi: [[86, 146]], mani: [104, 52] }, b: { anca: [94, 84], busto: 18, piedi: [[76, 172]], mani: [104, 52] },
    scena: [['linea', 84, 54, 136, 54, 4], ['linea', 128, 54, 128, 199, 4]], lati: { gamba: -1, braccio: 1 }, sopra: true,
    ritmo: RITMO_SCENDI('Scendi piano', 'Spalle all’altezza dei gomiti', 'Spingi su', 'Braccia tese'), spinta: 'torna', lavora: ['alto', 'braccio'], muscoli: 'Lavorano petto e tricipiti',
  },
  'es:plank': {
    a: { anca: [86, 170], busto: 80, piedi: [[-4, 193]], mani: [168, 193] }, b: { anca: [86, 167], busto: 79, piedi: [[-4, 193]], mani: [168, 193] },
    lati: { braccio: -1 },
    ritmo: [['va', 1.5, 'Corpo dritto come una tavola'], ['fermo-la', 2.5, 'Addome stretto'], ['torna', 1.5, 'Respira piano'], ['fermo-qui', 2.5, 'Non alzare il sedere']], spinta: 'va', lavora: ['busto', 'glutei'], muscoli: 'Lavorano addominali e schiena',
  },
  'es:dead-bug': {
    a: { anca: [112, 186], busto: 270, piedi: [[134, 146]], mani: { ang: 2 } }, b: { anca: [112, 186], busto: 270, piedi: [[196, 182]], mani: { ang: -72 } },
    lati: { gamba: -1, braccio: 1 }, sopra: true,
    ritmo: RITMO_SCENDI('Allunga braccio e gamba', 'Schiena giù', 'Torna su', 'Respira'), spinta: 'torna', lavora: ['busto'], muscoli: 'Lavora l’addome, la schiena resta a terra',
  },
  'es:russian-twist': {
    a: { anca: [96, 186], busto: -42, piedi: [[150, 166]], mani: { b: [-30, 34] } }, b: { anca: [96, 186], busto: -36, piedi: [[150, 166]], mani: { b: [-46, 22] } },
    attrezzo: 'goblet', lati: { gamba: -1, braccio: 1 }, sopra: true,
    ritmo: [['va', 0.7, 'Gira da una parte'], ['fermo-la', 0.2, 'Tocca'], ['torna', 0.7, 'Gira dall’altra'], ['fermo-qui', 0.2, 'Busto alto']], spinta: 'va', lavora: ['busto'], muscoli: 'Lavorano gli obliqui',
  },
  'es:burpees': {
    a: { anca: [98, 101], busto: 0, piedi: PIEDI, mani: { ang: 8, lung: 50 } }, mezzo: { anca: [90, 142], busto: 100, piedi: PIEDI, mani: { ang: 168, lung: 46 } }, b: { anca: [100, 166], busto: 76, piedi: [[12, 193]], mani: [156, 195] },
    lati: { braccio: 1 },
    ritmo: [['torna', 0.9, 'Su e salta!'], ['fermo-qui', 0.3, 'Braccia su'], ['va', 0.9, 'Giù, mani a terra'], ['fermo-la', 0.3, 'Corpo dritto']], spinta: 'torna', lavora: ['coscia', 'glutei', 'alto'], muscoli: 'Lavora tutto il corpo',
  },
  'es:leg-curl': {
    a: { anca: [96, 147], busto: 90, piedi: [[3, 149]], mani: [172, 168] }, mezzo: { anca: [96, 147], busto: 90, piedi: [[16, 114]], mani: [172, 168] }, b: { anca: [96, 147], busto: 90, piedi: [[58, 102]], mani: [172, 168] },
    scena: [['piano', 50, 156, 140, 8], ['gamba', 70, 164, 6, 35], ['gamba', 170, 164, 6, 35]], rullo: 1, lati: { gamba: -1, braccio: 1 }, sopra: true,
    ritmo: RITMO_TIRA('Porta i talloni ai glutei', 'Stringi', 'Giù piano', 'Anche giù sul cuscino'), spinta: 'va', lavora: ['coscia'], muscoli: 'Lavorano i femorali',
  },
  'es:leg-extension': {
    a: { anca: [78, 140], busto: -6, piedi: [[128, 188]], mani: [82, 150] }, b: { anca: [78, 140], busto: -6, piedi: [[172, 146]], mani: [82, 150] },
    scena: SEDUTO(86, 146), rullo: true, lati: { gamba: -1, braccio: -1 }, sopra: true,
    ritmo: RITMO_TIRA('Distendi le gambe', 'Stringi i quadricipiti', 'Giù piano', 'Schiena sullo schienale'), spinta: 'va', lavora: ['coscia'], muscoli: 'Lavorano i quadricipiti',
  },
  'es:hack-squat': {
    a: { anca: [92, 104], busto: -15, piedi: [[124, 193]], mani: { b: [-4, -8] } }, b: { anca: [101, 139], busto: -15, piedi: [[124, 193]], mani: { b: [-4, -8] } },
    scena: [['linea', 97, 156, 60, 18, 7], ['linea', 104, 199, 150, 199, 5]], lati: { braccio: -1 }, parallelo: true,
    ritmo: RITMO_SCENDI('Scendi piano', 'Cosce parallele', 'Spingi coi talloni', 'Schiena sullo schienale'), spinta: 'torna', lavora: ['coscia', 'glutei'], muscoli: 'Lavorano quadricipiti e glutei',
  },
  'es:stacco-sumo': {
    a: { anca: [74, 156], busto: 44, piedi: PIEDI, mani: [108, 168] }, b: { anca: [94, 103], busto: 0, piedi: PIEDI, mani: [99, 97] },
    attrezzo: 'bilanciere', ritmo: [['va', 1.2, 'Spingi il pavimento in fuori'], ['fermo-la', 0.6, 'Stringi i glutei'], ['torna', 1.6, 'Giù controllato'], ['fermo-qui', 0.6, 'Piedi larghi, ginocchia fuori']], spinta: 'va', lavora: ['glutei', 'coscia', 'busto'], muscoli: 'Lavorano glutei, interno coscia e schiena',
  },
  'es:step-up': {
    a: { anca: [90, 112], busto: 6, piedi: [[124, 146], [84, 193]], mani: { b: [-50, 2] } }, b: { anca: [118, 58], busto: 2, piedi: [[124, 146], [118, 146]], mani: { b: [-50, 2] } }, mezzo: { anca: [94, 80], busto: 18, piedi: [[124, 146], [88, 146]], mani: { b: [-50, 2] } },
    attrezzo: 'manubri', scena: [['piano', 102, 150, 56, 8], ['gamba', 106, 158, 48, 41]], sopra: true,
    ritmo: RITMO_TIRA('Sali spingendo col tallone', 'In piedi sulla panca', 'Scendi piano', 'Busto dritto'), spinta: 'va', lavora: ['coscia', 'glutei'], muscoli: 'Lavorano quadricipiti e glutei',
  },
  'es:panca-inclinata': {
    a: { anca: [72, 150], busto: 55, piedi: [[44, 193]], mani: [124, 66] }, b: { anca: [72, 150], busto: 55, piedi: [[44, 193]], mani: [113, 104] },
    attrezzo: 'bilanciere', scena: [['linea', 80, 162, 128, 128, 8], ['piano', 50, 158, 36, 8], ['gamba', 64, 166, 6, 33]], lati: { gamba: 1, braccio: -1 },
    ritmo: RITMO_SCENDI('Giù al petto alto', 'Tocca', 'Spingi su', 'Braccia tese'), spinta: 'torna', lavora: ['alto', 'braccio'], muscoli: 'Lavorano petto alto, spalle e tricipiti',
  },
  'es:chest-press': {
    a: { anca: [70, 140], busto: -4, piedi: [[112, 193]], mani: [84, 92] }, b: { anca: [70, 140], busto: -4, piedi: [[112, 193]], mani: [118, 94] },
    scena: SEDUTO(76, 146), maniglie: true, lati: { braccio: 1 },
    ritmo: RITMO_TIRA('Spingi avanti', 'Braccia quasi tese', 'Torna piano', 'Schiena sullo schienale'), spinta: 'va', lavora: ['alto', 'braccio'], muscoli: 'Lavorano petto, spalle e tricipiti',
  },
  'es:croci-cavi': {
    a: { anca: [96, 101], busto: 12, piedi: [[112, 193], [80, 193]], mani: { ang: 62 } }, b: { anca: [96, 101], busto: 12, piedi: [[112, 193], [80, 193]], mani: { ang: 128 } },
    cavo: [92, -24], maniglie: true,
    ritmo: RITMO_TIRA('Abbraccia in avanti', 'Mani insieme, stringi il petto', 'Apri piano', 'Gomiti morbidi'), spinta: 'va', lavora: ['alto'], muscoli: 'Lavora il petto',
  },
  'es:pectoral': {
    a: { anca: [70, 140], busto: -4, piedi: [[112, 193]], mani: [74, 70], gomiti: [[73, 92]] }, b: { anca: [70, 140], busto: -4, piedi: [[112, 193]], mani: [93, 70], gomiti: [[92, 92]] },
    scena: SEDUTO(76, 146), maniglie: true,
    ritmo: RITMO_TIRA('Chiudi le braccia davanti', 'Stringi il petto', 'Apri piano', 'Schiena sullo schienale'), spinta: 'va', lavora: ['alto'], muscoli: 'Lavora il petto',
  },
  'es:shoulder-press': {
    a: { anca: [78, 140], busto: -4, piedi: [[120, 193]], mani: [92, 70] }, b: { anca: [78, 140], busto: -4, piedi: [[120, 193]], mani: [80, 30] },
    scena: SEDUTO(84, 146), maniglie: true, lati: { braccio: 1 },
    ritmo: RITMO_TIRA('Spingi su', 'Braccia tese', 'Giù piano', 'Schiena sullo schienale'), spinta: 'va', lavora: ['alto', 'braccio'], muscoli: 'Lavorano spalle e tricipiti',
  },
  'es:face-pull': {
    a: { anca: [94, 101], busto: -4, piedi: [[108, 193], [80, 193]], mani: [146, 34] }, b: { anca: [94, 101], busto: -4, piedi: [[108, 193], [80, 193]], mani: [104, 24] },
    cavo: [196, 26], maniglie: true, lati: { braccio: -1 },
    ritmo: RITMO_TIRA('Tira verso la fronte', 'Gomiti alti, apri', 'Allunga piano', 'Spalle giù'), spinta: 'va', lavora: ['alto', 'busto'], muscoli: 'Lavorano spalle dietro e schiena alta',
  },
  'es:rematore-macchina': {
    a: { anca: [70, 140], busto: 10, piedi: [[112, 193]], mani: [126, 96] }, b: { anca: [70, 140], busto: 4, piedi: [[112, 193]], mani: [88, 106] },
    scena: [...SEDUTO(76, 146, false), ['linea', 96, 84, 96, 126, 7], ['gamba', 98, 102, 30, 4]], maniglie: true, lati: { braccio: 1 },
    ritmo: RITMO_TIRA('Tira i gomiti indietro', 'Scapole strette', 'Allunga piano', 'Petto sul cuscino'), spinta: 'va', lavora: ['busto', 'braccio'], muscoli: 'Lavorano dorsali e schiena alta',
  },
  'es:thruster': {
    a: { anca: [98, 101], busto: -2, piedi: PIEDI, mani: [98, -9] }, b: { anca: [78, 149], busto: 22, piedi: PIEDI, mani: { b: [-2, 9] } },
    attrezzo: 'bilanciere', lati: { braccio: -1 }, parallelo: true,
    ritmo: [['va', 1.4, 'Giù in squat'], ['fermo-la', 0.2, 'Cosce parallele'], ['torna', 0.9, 'Spingi e alza sopra la testa'], ['fermo-qui', 0.5, 'Braccia tese']], spinta: 'torna', lavora: ['coscia', 'glutei', 'braccio'], muscoli: 'Lavorano gambe, glutei e spalle',
  },
  'es:french-press': {
    a: { anca: [70, 144], busto: 90, piedi: [[50, 193]], mani: [126, 92] }, b: { anca: [70, 144], busto: 90, piedi: [[50, 193]], mani: [148, 118] },
    attrezzo: 'bilanciere', panca: 'piana', lati: { gamba: 1, braccio: -1 },
    ritmo: RITMO_SCENDI('Piega solo i gomiti', 'Barra vicino alla fronte', 'Distendi', 'Gomiti fermi'), spinta: 'torna', lavora: ['braccio'], muscoli: 'Lavorano i tricipiti',
  },
  'es:leg-raise': {
    a: { anca: [104, 188], busto: 270, piedi: [{ ang: 93 }], mani: { b: [-50, 4] } }, b: { anca: [104, 188], busto: 270, piedi: [{ ang: 4 }], mani: { b: [-50, 4] } },
    lati: { braccio: 1 }, sopra: true,
    ritmo: RITMO_TIRA('Alza le gambe tese', 'Su fino in verticale', 'Giù piano, senza toccare', 'Schiena giù'), spinta: 'va', lavora: ['busto', 'coscia'], muscoli: 'Lavorano gli addominali bassi',
  },
  'es:abductor': {
    a: { anca: [78, 140], busto: -4, piedi: [[124, 193], [120, 192]], ginocchia: [[125, 147], [121, 146]], mani: [84, 150] }, b: { anca: [78, 140], busto: -4, piedi: [[123, 194], [119, 188]], ginocchia: [[116, 155], [113, 135]], mani: [84, 150] },
    scena: SEDUTO(84, 146), lati: { braccio: -1 },
    ritmo: RITMO_TIRA('Apri le ginocchia', 'Tieni aperto', 'Chiudi piano', 'Schiena sullo schienale'), spinta: 'va', lavora: ['glutei', 'coscia'], muscoli: 'Lavorano i glutei (medio)',
  },
});
MOVIMENTI['es:panca-inclinata-manubri'] = { ...MOVIMENTI['es:panca-inclinata'], attrezzo: 'manubri' };
// le trazioni inverse (presa stretta, palmi verso di te): i gomiti scendono davanti al petto, si vedono bene di lato
MOVIMENTI['es:trazioni-inverse'] = { ...MOVIMENTI['es:trazioni'], a: { anca: [96, 131], busto: -4, piedi: [[90, 212], [86, 210]], mani: [106, 20] }, b: { anca: [96, 94], busto: -12, piedi: [[90, 175], [86, 173]], mani: [106, 20] }, lati: { braccio: 1, gamba: -1 }, ritmo: RITMO_TIRA('Tira su, palmi verso di te', 'Mento sopra la sbarra', 'Scendi piano', 'Braccia tese'), muscoli: 'Lavorano dorsali e bicipiti (di più i bicipiti)' };
// —— I 20 esercizi in più (3-12-2026, Marco: «amplia anche la libreria… fai anche le animazioni») ——
// Disegnati con le stesse pose e le stesse scene; dove il movimento è lo stesso di uno che c'è già (affondi indietro, panca stretta)
// si riusa la posa con le sue frasi.
const STATICO = (frase1, frase2) => [['va', 1.5, frase1], ['fermo-la', 2.5, frase2], ['torna', 1.5, 'Respira piano'], ['fermo-qui', 2.5, frase1]];
Object.assign(MOVIMENTI, {
  'es:ponte-glutei': {
    a: { anca: [96, 186], busto: 272, piedi: [[136, 193]], mani: [70, 195] }, b: { anca: [100, 160], busto: 252, piedi: [[136, 193]], mani: [70, 195] },
    lati: { braccio: 1 }, ritmo: RITMO_TIRA('Spingi coi talloni, anche su', 'Stringi i glutei', 'Giù piano', 'Respira'), spinta: 'va', lavora: ['glutei', 'coscia'], muscoli: 'Lavorano glutei e femorali',
  },
  'es:affondi-indietro': { ...MOVIMENTI['es:affondi'], ritmo: RITMO_SCENDI('Passo indietro, scendi dritto', 'Ginocchio vicino a terra', 'Spingi col tallone davanti', 'Respira') },
  'es:affondi-camminati': { ...MOVIMENTI['es:affondi'], ritmo: RITMO_SCENDI('Passo lungo avanti, giù', 'Ginocchio vicino a terra', 'Spingi e porta avanti l’altra', 'Busto dritto') },
  'es:squat-sumo': { ...accosciata([80, 147], 16, { b: [-46, 10] }, 'goblet', { lati: { braccio: 1 } }), muscoli: 'Lavorano interno coscia, quadricipiti e glutei',
    ritmo: RITMO_SCENDI('Scendi, ginocchia in fuori', 'Giù fra le gambe', 'Spingi su', 'Stringi i glutei') },
  'es:sedia-muro': {
    a: { anca: [72, 141], busto: 0, piedi: [[118, 193]], mani: { b: [-48, 6] } }, b: { anca: [72, 142], busto: 0, piedi: [[118, 193]], mani: { b: [-48, 6] } },
    scena: [['linea', 56, 30, 56, 199, 6]], lati: { braccio: 1 }, parallelo: true,
    ritmo: STATICO('Cosce parallele, schiena al muro', 'Tieni'), spinta: 'va', lavora: ['coscia'], muscoli: 'Lavorano i quadricipiti, fermi',
  },
  'es:jump-squat': {
    a: { anca: [97, 88], busto: 2, piedi: [[100, 182]], mani: { ang: 24 } }, b: { anca: [74, 146], busto: 40, piedi: PIEDI, mani: { ang: 150 } },
    lati: { braccio: 1 }, parallelo: true,
    ritmo: [['va', 0.9, 'Giù in squat'], ['fermo-la', 0.2, 'Carica'], ['torna', 0.5, 'Salta!'], ['fermo-qui', 0.4, 'Atterra morbido']], spinta: 'torna', lavora: ['coscia', 'glutei', 'stinco'], muscoli: 'Lavorano gambe e glutei, esplosivi',
  },
  'es:good-morning': {
    a: { anca: [94, 103], busto: 0, piedi: PIEDI, mani: { b: [-3, -9] } }, b: { anca: [80, 106], busto: 72, piedi: PIEDI, mani: { b: [-3, -9] } },
    attrezzo: 'bilanciere', lati: { braccio: -1 },
    ritmo: RITMO_SCENDI('Anche indietro, busto avanti', 'Senti i femorali', 'Spingi le anche avanti', 'Respira'), spinta: 'torna', lavora: ['glutei', 'coscia', 'busto'], muscoli: 'Lavorano femorali, glutei e schiena bassa',
  },
  'es:iperestensioni': {
    a: { anca: [98, 118], busto: 165, piedi: [{ ang: 256, lung: 93 }], mani: { b: [-8, 9] } }, b: { anca: [98, 118], busto: 78, piedi: [{ ang: 256, lung: 93 }], mani: { b: [-8, 9] } },
    scena: [['linea', 84, 128, 116, 128, 8], ['gamba', 97, 132, 6, 67], ['piano', 2, 108, 14, 8], ['linea', 9, 116, 9, 199, 4]], lati: { braccio: 1 }, sopra: true,
    ritmo: RITMO_TIRA('Su fino al corpo dritto', 'Stringi glutei e schiena', 'Giù piano', 'Collo lungo'), spinta: 'va', lavora: ['busto', 'glutei'], muscoli: 'Lavorano schiena bassa e glutei',
  },
  'es:kickback-cavo': {
    a: { anca: [96, 104], busto: 18, piedi: [{ ang: 184, lung: 90 }, [104, 193]], mani: [146, 74] }, b: { anca: [96, 104], busto: 24, piedi: [{ ang: 232, lung: 92 }, [104, 193]], mani: [146, 74] },
    scena: [['linea', 152, 20, 152, 199, 6]], lati: { braccio: 1, gamba: -1 }, sopra: true,
    ritmo: RITMO_TIRA('Gamba indietro e su', 'Stringi il gluteo', 'Torna piano', 'Busto fermo'), spinta: 'va', lavora: ['glutei'], muscoli: 'Lavora il gluteo della gamba che si muove',
  },
  'es:adductor': {
    ...MOVIMENTI['es:abductor'], a: MOVIMENTI['es:abductor'].b, b: MOVIMENTI['es:abductor'].a,
    ritmo: RITMO_TIRA('Chiudi le gambe', 'Stringi', 'Apri piano', 'Schiena sullo schienale'), lavora: ['coscia'], muscoli: 'Lavora l’interno coscia (gli adduttori)',
  },
  'es:panca-stretta': { ...MOVIMENTI['es:panca'], a: { ...MOVIMENTI['es:panca'].a, mani: [124, 92] }, b: { ...MOVIMENTI['es:panca'].b, mani: [112, 128] },
    ritmo: RITMO_SCENDI('Giù al petto basso, gomiti stretti', 'Tocca', 'Spingi', 'Braccia tese'), lavora: ['braccio', 'alto'], muscoli: 'Lavorano tricipiti e petto' },
  'es:croci-manubri': {
    a: { anca: [70, 144], busto: 90, piedi: [[50, 193]], mani: [128, 92] }, b: { anca: [70, 144], busto: 90, piedi: [[50, 193]], mani: [118, 140], gomiti: [[116, 122]] },
    attrezzo: 'manubri', panca: 'piana', lati: { gamba: 1, braccio: -1 },
    ritmo: RITMO_SCENDI('Apri di lato, gomiti morbidi', 'Senti il petto allungarsi', 'Chiudi come un abbraccio', 'Manubri sopra il petto'), spinta: 'torna', lavora: ['alto'], muscoli: 'Lavora il petto',
  },
  'es:pullover': {
    a: { anca: [70, 144], busto: 90, piedi: [[50, 193]], mani: { ang: 4 } }, b: { anca: [70, 144], busto: 90, piedi: [[50, 193]], mani: { ang: 92 } },
    attrezzo: 'goblet', panca: 'piana', lati: { gamba: 1, braccio: -1 },
    ritmo: RITMO_SCENDI('Peso dietro la testa', 'Allunga', 'Riporta sopra il petto', 'Costole giù'), spinta: 'torna', lavora: ['busto', 'alto'], muscoli: 'Lavorano dorsali e petto',
  },
  'es:arnold': { ...MOVIMENTI['es:military'], attrezzo: 'manubri', ritmo: RITMO_TIRA('Spingi su e ruota i palmi', 'Braccia tese', 'Giù ruotando verso di te', 'Addome stretto'), muscoli: 'Lavorano spalle (tutti e tre i fasci) e tricipiti' },
  'es:alzate-frontali': {
    a: { anca: [98, 101], busto: 0, piedi: PIEDI, mani: { ang: 172 } }, b: { anca: [98, 101], busto: -2, piedi: PIEDI, mani: { ang: 88 } },
    attrezzo: 'manubri', lati: { braccio: 1 },
    ritmo: RITMO_TIRA('Su davanti', 'All’altezza delle spalle', 'Giù piano', 'Niente slancio'), spinta: 'va', lavora: ['alto', 'braccio'], muscoli: 'Lavorano le spalle davanti',
  },
  'es:alzate-posteriori': {
    a: { anca: [80, 106], busto: 74, piedi: PIEDI, mani: { b: [-13, 46], lung: 1 } }, b: { anca: [80, 106], busto: 74, piedi: PIEDI, mani: { b: [-4, 12], lung: 1 } },
    attrezzo: 'manubri',
    ritmo: RITMO_TIRA('Apri di lato', 'Stringi le scapole', 'Giù piano', 'Schiena piatta'), spinta: 'va', lavora: ['alto', 'busto'], muscoli: 'Lavorano spalle dietro e schiena alta',
  },
  'es:curl-cavo': { ...MOVIMENTI['es:curl'], attrezzo: undefined, cavo: [104, 197], maniglie: true, muscoli: 'Lavorano i bicipiti, tesi per tutto il movimento' },
  'es:estensioni-tricipiti': {
    // (3-12, Marco «si bagga»): il gomito resta fermo in alto e l'avambraccio scende DIETRO la testa (prima girava davanti al viso)
    a: { anca: [98, 101], busto: 0, piedi: PIEDI, gomiti: [[102.6, 15.4]], mani: { g: [102.6, 15.4], ang: 4 } }, b: { anca: [98, 101], busto: 0, piedi: PIEDI, gomiti: [[102.6, 15.4]], mani: { g: [102.6, 15.4], ang: -158 } },
    attrezzo: 'goblet', lati: { braccio: -1 },
    ritmo: RITMO_SCENDI('Giù dietro la nuca', 'Gomiti in alto', 'Distendi', 'Braccia tese'), spinta: 'torna', lavora: ['braccio'], muscoli: 'Lavorano i tricipiti',
  },
  'es:dip-panca': {
    a: { anca: [84, 136], busto: -4, piedi: [[160, 193]], mani: [66, 128] }, b: { anca: [86, 164], busto: -8, piedi: [[160, 193]], mani: [66, 128] },
    scena: [['piano', 22, 130, 54, 8], ['gamba', 26, 138, 5, 61], ['gamba', 68, 138, 5, 61]], lati: { braccio: 1, gamba: -1 }, // (3-12, Marco «braccia al contrario»): i gomiti piegano indietro, verso la panca
    ritmo: RITMO_SCENDI('Scendi piegando i gomiti', 'Gomiti a 90 gradi', 'Spingi su', 'Spalle basse'), spinta: 'torna', lavora: ['braccio'], muscoli: 'Lavorano i tricipiti',
  },
  'es:mountain-climber': {
    a: { anca: [111, 161], busto: 72, piedi: [[22, 190], [18, 190]], mani: [166, 196] }, b: { anca: [113, 158], busto: 74, piedi: [[100, 178], [18, 190]], mani: [166, 196] },
    lati: { braccio: 1 }, sopra: true,
    ritmo: [['va', 0.4, 'Ginocchio al petto'], ['fermo-la', 0.1, 'Veloce'], ['torna', 0.4, 'Cambia gamba'], ['fermo-qui', 0.1, 'Fianchi bassi']], spinta: 'va', lavora: ['busto', 'coscia'], muscoli: 'Lavorano addominali, spalle e gambe',
  },
});
// —— Le linee della postura (28-11-2026, Marco: «inserisci dove si può le linee per la postura») ——
// schiena: la linea lungo la schiena, resta dritta mentre ci si piega; corpo: dalla caviglia alla spalla, il corpo in linea;
// ginocchio: la verticale sopra il piede davanti, il ginocchio non la passa; gomito: la verticale dalla spalla, il gomito resta lì
const LINEE = {
  schiena: ['es:stacco', 'es:stacco-rumeno', 'es:rematore-bilanciere', 'es:rematore', 'es:kettlebell-swing', 'es:trap-bar', 'es:stacco-sumo', 'es:squat', 'es:front-squat', 'es:goblet-squat', 'es:thruster', 'es:good-morning'],
  corpo: ['es:plank', 'es:piegamenti', 'es:mountain-climber'],
  ginocchio: ['es:affondi', 'es:bulgaro', 'es:step-up', 'es:affondi-indietro', 'es:affondi-camminati'],
  gomito: ['es:curl', 'es:curl-martello', 'es:curl-bilanciere', 'es:tricipiti', 'es:curl-cavo'],
};
for (const [linea, ids] of Object.entries(LINEE)) for (const id of ids) if (MOVIMENTI[id]) MOVIMENTI[id] = { ...MOVIMENTI[id], linea };
const SCRITTA = { schiena: 'schiena dritta', corpo: 'corpo in linea', ginocchio: 'ginocchio sul piede', gomito: 'gomito fermo' };
function linea(m, p) {
  const f = (v) => v.toFixed(1);
  let a, b;
  if (m.linea === 'schiena') { const o = 16, dietro = (p.peso.x - p.spalla.x) * p.n.x + (p.peso.y - p.spalla.y) * p.n.y < 0, fine = m.attrezzo === 'bilanciere' && dietro ? -20 : 6; a = { x: p.anca.x - p.u.x * 10 - p.n.x * o, y: p.anca.y - p.u.y * 10 - p.n.y * o }; b = { x: p.spalla.x + p.u.x * fine - p.n.x * o, y: p.spalla.y + p.u.y * fine - p.n.y * o }; }
  else if (m.linea === 'corpo') { const c = p.caviglie[0], d = Math.hypot(p.spalla.x - c.x, p.spalla.y - c.y), ux = (p.spalla.x - c.x) / d, uy = (p.spalla.y - c.y) / d; a = { x: c.x + uy * 9, y: c.y - ux * 9 }; b = { x: p.spalla.x + ux * 10 + uy * 9, y: p.spalla.y + uy * 10 - ux * 9 }; }
  else if (m.linea === 'ginocchio') { const x = p.caviglie[0].x + 13; a = { x, y: p.caviglie[0].y + 4 }; b = { x, y: Math.min(p.ginocchia[0].y, a.y - 47) - 18 }; }
  else if (m.linea === 'gomito') { const g0 = posa(m, 0).gomiti[0], g1 = posa(m, 1).gomiti[0], g = { x: (g0.x + g1.x) / 2, y: (g0.y + g1.y) / 2 }; a = { x: g.x, y: g.y - 30 }; b = { x: g.x, y: g.y + 14 }; const t = `<text x="${f(g.x - 16)}" y="${f(g.y + 3)}" text-anchor="end" font-size="7" font-weight="700" letter-spacing=".4" fill="#8fd6b4" stroke="#0d0912" stroke-width="2.4" stroke-opacity=".75" paint-order="stroke">${SCRITTA.gomito}</text>`; return `<line x1="${f(a.x)}" y1="${f(a.y)}" x2="${f(b.x)}" y2="${f(b.y)}" stroke="#0d0912" stroke-width="3.2" stroke-linecap="round" opacity=".5"/><line x1="${f(a.x)}" y1="${f(a.y)}" x2="${f(b.x)}" y2="${f(b.y)}" stroke="#8fd6b4" stroke-width="1.3" stroke-dasharray="3 3" stroke-linecap="round" opacity=".9"/>` + t; }
  else return '';
  const tx = (a.x + b.x) / 2, ty = (a.y + b.y) / 2;
  const ang = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI, giro = ang > 90 ? ang - 180 : ang < -90 ? ang + 180 : ang;
  return `<line x1="${f(a.x)}" y1="${f(a.y)}" x2="${f(b.x)}" y2="${f(b.y)}" stroke="#8fd6b4" stroke-width="1.3" stroke-dasharray="3 3" stroke-linecap="round" opacity=".85"/>` +
    `<text x="${f(tx)}" y="${f(ty)}" transform="rotate(${giro.toFixed(1)} ${f(tx)} ${f(ty)}) translate(0 ${m.linea === 'ginocchio' ? 9 : -4})" text-anchor="middle" stroke="#0d0912" stroke-width="2.4" stroke-opacity=".75" paint-order="stroke" font-size="7" font-weight="700" letter-spacing=".4" fill="#8fd6b4" opacity=".9">${SCRITTA[m.linea]}</text>`;
}
export const haGuida = (id) => Boolean(MOVIMENTI[id]);

// —— La posa a un istante: t = 0 la posa a, t = 1 la posa b ——
function ik(a, b, l1, l2, lato) {
  const dx = b.x - a.x, dy = b.y - a.y, d = Math.min(l1 + l2 - 0.01, Math.max(Math.abs(l1 - l2) + 0.01, Math.hypot(dx, dy)));
  const fi = Math.atan2(dy, dx), al = Math.acos((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d));
  const g = { x: a.x + l1 * Math.cos(fi + lato * al), y: a.y + l1 * Math.sin(fi + lato * al) };
  // la punta: arriva dove può (se il bersaglio è troppo lontano il braccio resta teso verso di lui)
  const fi2 = Math.atan2(b.y - g.y, b.x - g.x);
  return [g, { x: g.x + l2 * Math.cos(fi2), y: g.y + l2 * Math.sin(fi2) }];
}
const mix = (x, y, t) => Array.isArray(x) ? x.map((v, i) => mix(v, y[i] ?? v, t)) : typeof x === 'object' && x ? Object.fromEntries(Object.keys(x).map((k) => [k, mix(x[k], y?.[k] ?? x[k], t)])) : typeof x === 'number' ? lerp(x, y ?? x, t) : x;
function posa(m, t) {
  // (28-11-2026) una posa di mezzo (m.mezzo): da a a mezzo nella prima metà, da mezzo a b nella seconda (burpees)
  if (m.mezzo) { const { mezzo, ...r } = m; return t <= 0.5 ? posa({ ...r, b: mezzo }, t * 2) : posa({ ...r, a: mezzo }, (t - 0.5) * 2); }
  const p = mix(m.a, m.b, t), lati = { gamba: -1, braccio: 1, ...(m.lati || {}) };
  const anca = { x: p.anca[0], y: p.anca[1] }, spalla = verso(anca, p.busto, L.busto), testa = verso(spalla, p.busto - 4, L.collo);
  const u = { x: Math.sin(rad(p.busto)), y: -Math.cos(rad(p.busto)) }, n = { x: Math.sin(rad(p.busto + 90)), y: -Math.cos(rad(p.busto + 90)) };
  const dove = (x) => Array.isArray(x) ? { x: x[0], y: x[1] } : x.b ? { x: spalla.x + u.x * x.b[0] + n.x * x.b[1], y: spalla.y + u.y * x.b[0] + n.y * x.b[1] } : x.g ? verso({ x: x.g[0], y: x.g[1] }, x.ang, L.avambraccio) : verso(spalla, x.ang, x.lung ?? L.braccio + L.avambraccio);
  // un piede è [x, y], o { ang, lung } dall'anca (la gamba gira in un arco: gambe tese che salgono)
  const piedeDi = (x) => Array.isArray(x) ? { x: x[0], y: x[1] } : verso(anca, x.ang, x.lung ?? 92);
  const primo = piedeDi(p.piedi[0]), caviglie = [primo, p.piedi[1] ? piedeDi(p.piedi[1]) : { x: primo.x - 5, y: primo.y }];
  // (28-11-2026) le ginocchia si possono dare a mano (p.ginocchia): la gamba che si apre di lato, vista di scorcio (abductor)
  const gambe = p.ginocchia ? caviglie.map((c, i) => [{ x: p.ginocchia[i][0], y: p.ginocchia[i][1] }, c]) : caviglie.map((c) => ik(anca, c, L.coscia, L.stinco, lati.gamba));
  // le mani: se le due pose le dicono nello stesso modo si mescolano i numeri; se no si va in linea retta da un punto all'altro
  const tipo = (x) => Array.isArray(x) ? 'punto' : x.b ? 'b' : 'ang';
  let mano;
  if (tipo(m.a.mani) === tipo(m.b.mani)) mano = dove(p.mani);
  else { const qa = t < 1 ? posa({ ...m, b: m.a }, 0).mani[0] : null, qb = t > 0 ? posa({ ...m, a: m.b }, 0).mani[0] : null; mano = !qa ? qb : !qb ? qa : { x: lerp(qa.x, qb.x, t), y: lerp(qa.y, qb.y, t) }; }
  const mani = [mano, { x: mano.x - 4, y: mano.y }];
  // il braccio di scorcio (mani con «lung»): dritto, il gomito a metà, perché va verso chi guarda e sembra più corto
  // (28-11) o i gomiti dati a mano (p.gomiti): presa larga e pec deck, dove il gomito va di lato, verso chi guarda
  const scorcio = Boolean(p.gomiti) || (!Array.isArray(p.mani) && p.mani.lung != null);
  const braccia = p.gomiti ? mani.map((h, i) => [{ x: p.gomiti[0][0] - 4 * i, y: p.gomiti[0][1] }, h]) : mani.map((h) => scorcio ? [{ x: lerp(spalla.x, h.x, 0.53), y: lerp(spalla.y, h.y, 0.53) }, h] : ik(spalla, h, L.braccio, L.avambraccio, lati.braccio));
  return { anca, spalla, testa, u, n, ginocchia: gambe.map((g) => g[0]), caviglie: gambe.map((g) => g[1]), gomiti: braccia.map((b) => b[0]), mani: braccia.map((b) => b[1]), peso: braccia[0][1], busto: p.busto, scorcio, scorcioGambe: Boolean(p.ginocchia), punte: Boolean(m.punte), rovescio: m.piedeDietro ? [false, true] : [false, false] };
}

// —— Il disegno ——
// un osso con volume: due cerchi uniti dalle tangenti (più largo da una parte)
function capsula(a, b, ra, rb) {
  const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 0.001, ux = dx / d, uy = dy / d, nx = -uy, ny = ux;
  const f = (v) => v.toFixed(1);
  return `M${f(a.x + nx * ra)} ${f(a.y + ny * ra)}L${f(b.x + nx * rb)} ${f(b.y + ny * rb)}A${rb} ${rb} 0 0 0 ${f(b.x - nx * rb)} ${f(b.y - ny * rb)}L${f(a.x - nx * ra)} ${f(a.y - ny * ra)}A${ra} ${ra} 0 0 0 ${f(a.x + nx * ra)} ${f(a.y + ny * ra)}Z`;
}
const piede = (c, punte = false, rovescio = false) => {
  if (rovescio) return capsula({ x: c.x + 4, y: c.y + 3 }, { x: c.x - 12, y: c.y + 4 }, 3.6, 2.6); // il collo del piede sulla panca, la punta indietro
  if (punte && c.y < 196) return capsula({ x: c.x - 2, y: c.y + 2 }, { x: c.x + 11, y: 197 }, 3.6, 2.6); // il tallone su, la punta a terra
  return capsula({ x: c.x - 4, y: c.y + 3 }, { x: c.x + 12, y: c.y + 4 }, 3.6, 2.6); // anche sollevato (macchine, a terra)
};
function corpo(p, lavora, cl) {
  // i pezzi: [nome, path, lato] (lato 1 = lontano, più scuro, sotto)
  const pezzi = [];
  for (const i of [1, 0]) {
    pezzi.push(['stinco', capsula(p.ginocchia[i], p.caviglie[i], 7, 4.5), i], ['piede', piede(p.caviglie[i], p.punte, p.rovescio?.[i]), i], ['coscia', capsula(p.anca, p.ginocchia[i], 10.5, 7), i]);
    if (i === 1) pezzi.push(['braccio', capsula(p.spalla, p.gomiti[1], 6, 4.5), 1], ['avambraccio', capsula(p.gomiti[1], p.mani[1], 4.5, 3.4), 1]);
  }
  const petto = { x: p.spalla.x - p.u.x * 18, y: p.spalla.y - p.u.y * 18 };
  pezzi.push(['busto', capsula(p.anca, p.spalla, 10, 11.5), 0], ['alto', capsula(petto, p.spalla, 10.5, 11.5), 0], ['glutei', capsula({ x: p.anca.x - p.n.x * 2, y: p.anca.y - p.n.y * 2 }, { x: p.anca.x - p.n.x * 3 - p.u.x * 4, y: p.anca.y - p.n.y * 3 - p.u.y * 4 }, 9.5, 8), 0],
    ['collo', capsula(p.spalla, { x: lerp(p.spalla.x, p.testa.x, 0.6), y: lerp(p.spalla.y, p.testa.y, 0.6) }, 4.5, 4), 0],
    ['braccio', capsula(p.spalla, p.gomiti[0], 6.5, 4.8), 0], ['avambraccio', capsula(p.gomiti[0], p.mani[0], 4.8, 3.6), 0]);
  const accesi = new Set(lavora.chi);
  return pezzi.map(([nome, d, lato]) => `<path class="g-pezzo ${cl} ${lato ? 'lontano' : 'vicino'}" d="${d}" fill="url(#${NS_ID}-${lato ? 'lontano' : nome === 'alto' || nome === 'glutei' ? 'nulla' : 'corpo'})"/>` +
    (accesi.has(nome) ? `<path class="g-lavora" d="${d}" fill="url(#${NS_ID}-lavora)" style="opacity:${(lato ? 0.35 : 1) * (0.25 + 0.75 * lavora.quanto)}"/>` : '')).join('') +
    `<circle class="g-testa ${cl}" cx="${p.testa.x.toFixed(1)}" cy="${p.testa.y.toFixed(1)}" r="9.5" fill="url(#${NS_ID}-testa)"/>` +
    p.mani.map((h, i) => `<circle class="g-mano ${i ? 'lontano' : ''}" cx="${h.x.toFixed(1)}" cy="${h.y.toFixed(1)}" r="3.8" fill="url(#${NS_ID}-${i ? 'lontano' : 'corpo'})"/>`).join('');
}
function pesi(m, p) {
  const f = (v) => v.toFixed(1), h = p.peso;
  if (m.attrezzo === 'bilanciere' || m.attrezzo === 'bilanciere-anche') {
    const c = m.attrezzo === 'bilanciere-anche' ? { x: p.anca.x - p.n.x * 4 + p.u.x * 9, y: p.anca.y - p.n.y * 4 + p.u.y * 9 - 4 } : h;
    return `<g class="g-disco"><circle cx="${f(c.x)}" cy="${f(c.y)}" r="14.5" fill="url(#${NS_ID}-disco)"/><circle cx="${f(c.x)}" cy="${f(c.y)}" r="13" fill="none" stroke="url(#${NS_ID}-lavora)" stroke-width="1.6" opacity=".9"/><circle cx="${f(c.x)}" cy="${f(c.y)}" r="8.5" fill="none" stroke="rgb(255 255 255 / 12%)" stroke-width="1"/><circle cx="${f(c.x)}" cy="${f(c.y)}" r="3" fill="#e9e3f5"/><path d="M${f(c.x - 9)} ${f(c.y - 8)}A12 12 0 0 1 ${f(c.x + 6)} ${f(c.y - 11)}" stroke="rgb(255 255 255 / 35%)" stroke-width="1.4" fill="none" stroke-linecap="round"/></g>`;
  }
  if (m.attrezzo === 'manubri') return p.mani.map((x, i) => `<g class="g-manubrio ${i ? 'lontano' : ''}"><rect x="${f(x.x - 7)}" y="${f(x.y - 2)}" width="14" height="4" rx="2" fill="#bfb6d1"/><rect x="${f(x.x - 9)}" y="${f(x.y - 6)}" width="5" height="12" rx="2" fill="url(#${NS_ID}-disco)" stroke="url(#${NS_ID}-lavora)" stroke-width=".8"/><rect x="${f(x.x + 4)}" y="${f(x.y - 6)}" width="5" height="12" rx="2" fill="url(#${NS_ID}-disco)" stroke="url(#${NS_ID}-lavora)" stroke-width=".8"/></g>`).reverse().join('');
  if (m.attrezzo === 'goblet') return `<g class="g-manubrio"><rect x="${f(h.x - 2)}" y="${f(h.y - 9)}" width="4" height="18" rx="2" fill="#bfb6d1"/><rect x="${f(h.x - 7)}" y="${f(h.y - 13)}" width="14" height="6" rx="2.5" fill="url(#${NS_ID}-disco)" stroke="url(#${NS_ID}-lavora)" stroke-width=".9"/><rect x="${f(h.x - 7)}" y="${f(h.y + 7)}" width="14" height="6" rx="2.5" fill="url(#${NS_ID}-disco)" stroke="url(#${NS_ID}-lavora)" stroke-width=".9"/></g>`;
  if (m.attrezzo === 'kettlebell') return `<g class="g-kb"><path d="M${f(h.x - 5)} ${f(h.y + 4)}Q${f(h.x)} ${f(h.y - 4)} ${f(h.x + 5)} ${f(h.y + 4)}" stroke="#bfb6d1" stroke-width="2.4" fill="none"/><circle cx="${f(h.x)}" cy="${f(h.y + 11)}" r="8.5" fill="url(#${NS_ID}-disco)" stroke="url(#${NS_ID}-lavora)" stroke-width="1.2"/></g>`;
  return '';
}
// il rullo sta sullo stinco, appena sopra la caviglia, dal lato giusto (m.rullo = 1 davanti, -1 dietro, true = come prima)
function rulloDove(m, p) {
  const c = p.caviglie[0];
  if (m.rullo === true) return { x: c.x + 2, y: c.y - 7 };
  const g = p.ginocchia[0], dx = c.x - g.x, dy = c.y - g.y, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d;
  return { x: c.x - ux * 6 + -uy * 8 * m.rullo, y: c.y - uy * 6 + ux * 8 * m.rullo };
}
function attrezzo(m, p) {
  const f = (v) => v.toFixed(1), h = p.peso;
  let x = '';
  // il cavo dalla mano alla carrucola, le maniglie, il cuscino alla caviglia, la pedana della leg press
  if (m.cavo) x += `<line x1="${f(h.x)}" y1="${f(h.y)}" x2="${m.cavo[0]}" y2="${m.cavo[1]}" stroke="#cfc6e3" stroke-width="1.2" opacity=".8"/><circle cx="${m.cavo[0]}" cy="${m.cavo[1]}" r="5" fill="url(#${NS_ID}-disco)" stroke="#cfc6e3" stroke-width="1.2"/>`;
  if (m.maniglie) x += `<rect x="${f(h.x - 2.5)}" y="${f(h.y - 6)}" width="5" height="12" rx="2.5" fill="url(#${NS_ID}-disco)" stroke="url(#${NS_ID}-lavora)" stroke-width=".9"/>`;
  if (m.rullo) { const c = rulloDove(m, p); x += `<circle cx="${f(c.x)}" cy="${f(c.y)}" r="6.5" fill="url(#${NS_ID}-disco)" stroke="url(#${NS_ID}-lavora)" stroke-width="1"/>`; }
  if (m.pedana != null) { const c = p.caviglie[0], a = rad(m.pedana), dx = Math.cos(a) * 26, dy = Math.sin(a) * 26, ox = 9 * Math.sin(a), oy = -9 * Math.cos(a); x += `<line x1="${f(c.x + ox * 0.9 - dx)}" y1="${f(c.y + 3 + oy * 0.9 - dy)}" x2="${f(c.x + ox * 0.9 + dx)}" y2="${f(c.y + 3 + oy * 0.9 + dy)}" stroke="#2c2244" stroke-width="7" stroke-linecap="round"/>`; }
  return x + pesi(m, p);
}
function scena(m) {
  let s = '';
  if (m.panca === 'piana') s += `<rect class="g-panca" x="26" y="152" width="130" height="8" rx="4"/><rect class="g-panca-gamba" x="40" y="160" width="5" height="39"/><rect class="g-panca-gamba" x="134" y="160" width="5" height="39"/>`;
  if (m.panca === 'dietro') s += `<rect class="g-panca" x="0" y="160" width="62" height="8" rx="4"/><rect class="g-panca-gamba" x="14" y="168" width="5" height="31"/><rect class="g-panca-gamba" x="48" y="168" width="5" height="31"/>`;
  if (m.panca === 'bassa') s += `<rect class="g-panca" x="14" y="150" width="50" height="8" rx="4"/><rect class="g-panca-gamba" x="24" y="158" width="5" height="41"/><rect class="g-panca-gamba" x="52" y="158" width="5" height="41"/>`;
  for (const [tipo, ...v] of m.scena || []) {
    if (tipo === 'piano') s += `<rect class="g-panca" x="${v[0]}" y="${v[1]}" width="${v[2]}" height="${v[3]}" rx="4"/>`;
    else if (tipo === 'gamba') s += `<rect class="g-panca-gamba" x="${v[0]}" y="${v[1]}" width="${v[2]}" height="${v[3]}"/>`;
    else if (tipo === 'linea') s += `<line x1="${v[0]}" y1="${v[1]}" x2="${v[2]}" y2="${v[3]}" stroke="#2c2244" stroke-width="${v[4]}" stroke-linecap="round"/>`;
  }
  // la sbarra vista di lato è un tondo dove stanno le mani (28-11: prima era una linea che la testa attraversava), col suo sostegno
  if (m.sbarra) { const x = Array.isArray(m.a.mani) ? m.a.mani[0] : 100; s += `<line class="g-panca-gamba-l" x1="${x}" x2="${x}" y1="20" y2="-30"/><circle cx="${x}" cy="20" r="4.5" fill="url(#${NS_ID}-disco)" stroke="#cfc6e3" stroke-width="1.4"/>`; }
  return s;
}
// il riquadro che contiene tutto il movimento, con le proporzioni dello spazio (200 × 210)
function riquadro(m) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (let i = 0; i <= 10; i++) {
    const p = posa(m, i / 10);
    for (const q of [p.anca, p.spalla, ...p.ginocchia, ...p.caviglie, ...p.gomiti, ...p.mani]) { x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); y0 = Math.min(y0, q.y); y1 = Math.max(y1, q.y); }
    y0 = Math.min(y0, p.testa.y - 12); x0 = Math.min(x0, p.testa.x - 12); x1 = Math.max(x1, p.testa.x + 12);
  }
  if (!m.sbarra) y1 = Math.max(y1, 203); else y0 = Math.min(y0, 12);
  if (m.cavo) { x0 = Math.min(x0, m.cavo[0] - 6); x1 = Math.max(x1, m.cavo[0] + 6); y0 = Math.min(y0, m.cavo[1] - 6); y1 = Math.max(y1, m.cavo[1] + 6); }
  const pad = 16, w = x1 - x0 + pad * 2, h = y1 - y0 + pad * 2, scala = Math.max(w / 200, h / 210), W = 200 * scala, H = 210 * scala;
  return [(x0 + x1) / 2 - W / 2, Math.max(y1 + pad - H, (y0 + y1) / 2 - H / 2), W, H].map((v) => +v.toFixed(1));
}
const viste = new Map();
const vista = (m) => { if (!viste.has(m)) viste.set(m, riquadro(m)); return viste.get(m); };

function figuraSvg(grande, m) {
  const [x, y, w, h] = vista(m);
  return `<svg class="guida-svg${grande ? ' grande' : ''}" viewBox="${x} ${y} ${w} ${h}" role="img" aria-label="La figura che fa il movimento">
    <defs>
      <linearGradient id="${NS_ID}-corpo" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e2d2ff"/><stop offset=".45" stop-color="#b48cff"/><stop offset="1" stop-color="#7d4dff"/></linearGradient>
      <linearGradient id="${NS_ID}-nulla" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d9c6ff"/><stop offset="1" stop-color="#8f5fff"/></linearGradient>
      <linearGradient id="${NS_ID}-lontano" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7a5bc4"/><stop offset="1" stop-color="#3f2a7d"/></linearGradient>
      <radialGradient id="${NS_ID}-testa" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="#f1e8ff"/><stop offset=".5" stop-color="#b993ff"/><stop offset="1" stop-color="#7448f0"/></radialGradient>
      <linearGradient id="${NS_ID}-lavora" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffc06b"/><stop offset=".5" stop-color="#ff8a6b"/><stop offset="1" stop-color="#ff5d8f"/></linearGradient>
      <radialGradient id="${NS_ID}-disco" cx=".38" cy=".32" r=".8"><stop offset="0" stop-color="#4a3c6b"/><stop offset=".6" stop-color="#241b3a"/><stop offset="1" stop-color="#120d20"/></radialGradient>
      <radialGradient id="${NS_ID}-alone" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#9d6bff" stop-opacity=".32"/><stop offset=".6" stop-color="#ff8a6b" stop-opacity=".06"/><stop offset="1" stop-color="#9d6bff" stop-opacity="0"/></radialGradient>
      <radialGradient id="${NS_ID}-ombra" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#000" stop-opacity=".55"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
      <linearGradient id="${NS_ID}-terra" x1="0" x2="1"><stop offset="0" stop-color="#9d6bff" stop-opacity="0"/><stop offset=".5" stop-color="#9d6bff" stop-opacity=".55"/><stop offset="1" stop-color="#9d6bff" stop-opacity="0"/></linearGradient>
      <filter id="${NS_ID}-luce" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    </defs>
    <circle class="g-alone" cx="${(x + w / 2).toFixed(1)}" cy="${(y + h * 0.58).toFixed(1)}" r="${(Math.min(w, h) * 0.46).toFixed(1)}" fill="url(#${NS_ID}-alone)"/>
    ${m.sbarra ? '' : `<ellipse class="g-ombra" cx="100" cy="199" rx="44" ry="5" fill="url(#${NS_ID}-ombra)"/>`}
    ${m.sbarra ? '' : `<line class="g-terra" x1="${x}" x2="${x + w}" y1="199" y2="199" stroke="url(#${NS_ID}-terra)"/>`}
    ${m.parallelo ? '<line class="g-parallelo" x1="20" x2="180" y1="0" y2="0" /><text class="g-parallelo-t" x="22" y="0">parallelo</text>' : ''}
    <g class="g-scena">${scena(m)}</g>
    <g class="g-scia" aria-hidden="true"></g>
    <g class="g-fig"></g>
    ${m.linea ? '<g class="g-linee" aria-hidden="true"></g>' : ''}
  </svg>`;
}

function disegna(svg, m, t, lavora, scia = null) {
  const p = posa(m, t), $ = (s) => svg.querySelector(s);
  const quanto = { chi: m.lavora || [], quanto: lavora };
  $('.g-fig').innerHTML = corpo(p, quanto, '') + attrezzo(m, p);
  if (m.linea && !svg.closest('.es-ico')) $('.g-linee').innerHTML = linea(m, p);
  // la scia: la posa di un attimo fa, trasparente, solo mentre si muove
  const sc = $('.g-scia');
  if (scia !== null && Math.abs(scia - t) > 0.02) { sc.innerHTML = corpo(posa(m, scia), { chi: [], quanto: 0 }, 'scia'); sc.style.opacity = String(Math.min(0.22, Math.abs(scia - t) * 2.2)); }
  else if (sc.innerHTML) sc.innerHTML = '';
  // l'ombra segue il peso del corpo
  const om = $('.g-ombra') || document.createElementNS('http://www.w3.org/2000/svg', 'ellipse'), cx = (p.anca.x + p.caviglie[0].x + p.spalla.x) / 3, alto = Math.max(0, 199 - Math.max(p.caviglie[0].y, p.anca.y));
  om.setAttribute('cx', cx.toFixed(1)); om.setAttribute('rx', (40 + Math.abs(p.spalla.x - p.caviglie[0].x) * 0.3).toFixed(1)); om.style.opacity = String(Math.max(0.35, 1 - alto / 120));
  if (m.parallelo) {
    const giu = posa(m, 1).ginocchia[0].y, arrivato = t > 0.94;
    for (const s of ['.g-parallelo']) { $(s).setAttribute('y1', giu); $(s).setAttribute('y2', giu); $(s).classList.toggle('preso', arrivato); }
    $('.g-parallelo-t').setAttribute('y', giu - 4); $('.g-parallelo-t').classList.toggle('preso', arrivato);
  }
}

// dove si è dentro una ripetizione, dal tempo (secondi) passato: la posa (0-1), la frase da leggere, quanto lavora il muscolo
const durata = (m) => (m.ritmo || []).reduce((s, r) => s + r[1], 0);
function momento(m, sec) {
  const ritmo = m.ritmo, D = durata(m);
  let x = ((sec % D) + D) % D;
  for (const [fase, d, frase] of ritmo) {
    if (x < d) {
      const f = x / d, spinge = fase === m.spinta;
      const corta = d < FASE_CORTA;
      if (fase === 'va') return { t: morbido(f), frase, fase, corta, resta: d - x, lavora: spinge ? 0.6 + 0.4 * f : 0.35 };
      if (fase === 'fermo-la') return { t: 1, frase, fase, corta, resta: d - x, lavora: 0.85 };
      if (fase === 'torna') return { t: 1 - morbido(f), frase, fase, corta, resta: d - x, lavora: spinge ? 1 : 0.35 };
      return { t: 0, frase, fase, corta, resta: d - x, lavora: 0.1 };
    }
    x -= d;
  }
  return { t: 0, frase: '', fase: 'fermo-qui', resta: 0, lavora: 0 };
}
const fermo = (m, ora) => 0.03 + 0.02 * Math.sin(ora / 600); // la figura respira, ferma

// —— L'anteprima: la figura che ripete il movimento, nel foglio dell'esercizio ——
export function htmlAnteprima(id) {
  const m = MOVIMENTI[id]; if (!m) return '';
  const lento = m.ritmo.find((r) => r[0] !== m.spinta && (r[0] === 'va' || r[0] === 'torna')), forte = m.ritmo.find((r) => r[0] === m.spinta);
  return `<div class="guida-anteprima" data-guida-anteprima="${id}">${figuraSvg(false, m)}<div class="guida-anteprima-testo"><b data-g-frase>${m.ritmo[0][2]}</b><small class="tenue">${m.muscoli}. ${forte ? `Spinta in ${String(forte[1]).replace('.', ',')} s` : ''}${lento ? `, ritorno in ${String(lento[1]).replace('.', ',')} s` : ''}.</small></div></div>`;
}

const giri = new Set();
function gira(el, passo) {
  const g = { el, passo, inizio: performance.now() };
  giri.add(g);
  if (giri.size === 1) requestAnimationFrame(tic);
  return g;
}
function tic(ora) {
  for (const g of giri) { if (!g.el.isConnected) { giri.delete(g); continue; } g.passo(ora); }
  if (giri.size) requestAnimationFrame(tic);
}

// la frase sotto la figura (Marco, 27-11 sera: «le scritte vanno troppo veloci nelle animazioni»): le fasi brevi (mezzo secondo)
// cambiavano la scritta prima che si potesse leggere. Ora una frase resta almeno FRASE_MS; se nel frattempo la fase è cambiata,
// arriva la frase della fase in cui si è quando scade (le più brevi si saltano). Il movimento resta al suo ritmo vero.
// (27-11 sera, di nuovo: «si interscambiano troppo velocemente, soprattutto quella sul punto B») le fasi di meno di un secondo
// (il punto B, la pausa in fondo) non cambiano più la scritta: resta quella del movimento; e ogni frase resta almeno 3,4 s.
export const FRASE_MS = 3400, FASE_CORTA = 1;
function scriviPiano(nodo, testo, ora, subito = false, corta = false) {
  if (!nodo || nodo.textContent === testo || (corta && !subito && nodo.textContent)) return;
  if (!subito && nodo._fraseDa && ora - nodo._fraseDa < FRASE_MS) return;
  nodo.textContent = testo; nodo._fraseDa = ora;
}

export function montaAnteprime(radice) {
  for (const el of radice.querySelectorAll('[data-guida-anteprima]')) {
    const m = MOVIMENTI[el.dataset.guidaAnteprima], svg = el.querySelector('svg'), frase = el.querySelector('[data-g-frase]');
    if (!m || el.dataset.montata) continue; el.dataset.montata = '1';
    const g = gira(el, (ora) => { const sec = (ora - g.inizio) / 1000, k = momento(m, sec); disegna(svg, m, k.t, k.lavora, momento(m, sec - 0.12).t); scriviPiano(frase, k.frase, ora, false, k.corta); });
  }
}

// —— La guida intera: ripetizioni, serie, recupero ——
// opz: { id, nome, serie (quante), rip (per serie), recupero (secondi), kg }; fine(fatte): fatte = ripetizioni di ogni serie
export function htmlGuida(o) {
  return `<div class="guida-es" data-guida>
    <div class="guida-palco">${figuraSvg(true, MOVIMENTI[o.id])}
      <div class="guida-riposo" data-g-riposo hidden>
        <svg viewBox="0 0 120 120" class="guida-anello"><circle cx="60" cy="60" r="52" class="fondo"/><circle cx="60" cy="60" r="52" class="avanza" data-g-anello pathLength="100"/></svg>
        <div class="guida-riposo-testo"><small>Recupero</small><b data-g-secondi>90</b><small data-g-dopo></small></div>
      </div>
    </div>
    <p class="guida-frase" data-g-frase aria-live="polite">Pronto?</p>
    <div class="guida-numeri">
      <div class="guida-rip"><b data-g-rip>0</b><span>di ${o.rip} ripetizioni</span></div>
      <div class="guida-serie"><span data-g-serie-t>Serie 1 di ${o.serie}</span><span class="guida-puntini">${Array.from({ length: o.serie }, (_, i) => `<i data-g-punto="${i}"></i>`).join('')}</span>${o.kg ? `<small class="tenue">${String(o.kg).replace('.', ',')} kg</small>` : ''}</div>
    </div>
    <div class="guida-bottoni" data-g-bottoni></div>
  </div>`;
}

export function montaGuida(radice, o, fine) {
  const m = MOVIMENTI[o.id]; if (!m) return;
  const el = radice.querySelector('[data-guida]'), svg = el.querySelector('.guida-svg');
  const q = (s) => el.querySelector(s);
  const s = { stato: 'pronto', serie: 0, rip: 0, fatte: [], pausaDa: 0, tempoFermo: 0, inizio: 0, riposoFine: 0, ultimaRip: -1 };
  const vibra = (x) => { try { navigator.vibrate?.(x); } catch {} };
  const bottoni = (lista) => { q('[data-g-bottoni]').innerHTML = lista.map(([az, testo, cl]) => `<button type="button" class="btn ${cl || 'secondario'}" data-g="${az}">${testo}</button>`).join(''); };
  const puntini = () => el.querySelectorAll('[data-g-punto]').forEach((p, i) => { p.className = i < s.serie ? 'fatto' : i === s.serie && s.stato !== 'finito' ? 'adesso' : ''; });
  function comincia(ora) {
    s.stato = 'conta'; s.rip = 0; s.ultimaRip = -1; s.inizio = ora ?? performance.now(); s.tempoFermo = 0;
    q('[data-g-riposo]').hidden = true; svg.classList.remove('spenta');
    q('[data-g-serie-t]').textContent = `Serie ${s.serie + 1} di ${o.serie}`; q('[data-g-rip]').textContent = '0';
    bottoni([['pausa', 'Pausa'], ['serie-fatta', 'Serie fatta', 'primario']]); puntini();
  }
  function chiudiSerie() {
    s.fatte.push(s.rip || o.rip); s.serie++; vibra(120); puntini();
    if (s.serie >= o.serie) {
      s.stato = 'finito'; svg.classList.add('spenta'); q('[data-g-riposo]').hidden = true;
      q('[data-g-frase]').textContent = `Fatto! ${o.serie} serie di ${o.nome.toLowerCase()}`;
      q('[data-g-serie-t]').textContent = `${o.serie} serie su ${o.serie}`;
      bottoni([['ancora', 'Ancora una serie'], ['fine', 'Segna le serie', 'primario']]); puntini(); return;
    }
    s.stato = 'riposo'; s.riposoFine = performance.now() + o.recupero * 1000;
    q('[data-g-serie-t]').textContent = `Serie ${s.serie} di ${o.serie} fatta`;
    q('[data-g-riposo]').hidden = false; svg.classList.add('spenta');
    q('[data-g-dopo]').textContent = `poi serie ${s.serie + 1}`;
    bottoni([['piu15', '+15 s'], ['salta', 'Riparto ora', 'primario']]);
  }
  el.addEventListener('click', (e) => {
    const b = e.target.closest('[data-g]'); if (!b) return; e.preventDefault();
    const az = b.dataset.g, ora = performance.now();
    if (az === 'via') comincia(ora);
    else if (az === 'pausa') { s.stato = 'pausa'; s.pausaDa = ora; q('[data-g-frase]').textContent = 'In pausa'; bottoni([['riprendi', 'Riprendi', 'primario'], ['serie-fatta', 'Serie fatta']]); }
    else if (az === 'riprendi') { s.tempoFermo += ora - s.pausaDa; s.stato = 'conta'; bottoni([['pausa', 'Pausa'], ['serie-fatta', 'Serie fatta', 'primario']]); }
    else if (az === 'serie-fatta') chiudiSerie();
    else if (az === 'piu15') s.riposoFine += 15000;
    else if (az === 'salta') comincia(ora);
    else if (az === 'ancora') { o.serie++; el.querySelector('.guida-puntini').insertAdjacentHTML('beforeend', `<i data-g-punto="${o.serie - 1}"></i>`); comincia(ora); }
    else if (az === 'fine') fine(s.fatte.slice());
  });
  bottoni([['via', 'Comincia', 'primario']]);
  disegna(svg, m, 0, 0);
  const g = gira(el, (ora) => {
    if (s.stato === 'conta') {
      const sec = (ora - s.inizio - s.tempoFermo) / 1000, k = momento(m, sec);
      disegna(svg, m, k.t, k.lavora, momento(m, sec - 0.12).t);
      const fatte = Math.floor(sec / durata(m));
      if (fatte !== s.ultimaRip) { s.ultimaRip = fatte; s.rip = fatte; q('[data-g-rip]').textContent = String(fatte); if (fatte) vibra(30); }
      const frase = s.rip >= o.rip - 1 && k.fase === m.spinta ? 'Ultima: spingi!' : k.frase;
      scriviPiano(q('[data-g-frase]'), frase, ora, frase === 'Ultima: spingi!', k.corta);
      if (s.rip >= o.rip) chiudiSerie();
    } else if (s.stato === 'riposo') {
      const resta = Math.max(0, (s.riposoFine - ora) / 1000);
      q('[data-g-secondi]').textContent = String(Math.ceil(resta));
      q('[data-g-anello]').style.strokeDashoffset = String(100 - (resta / o.recupero) * 100);
      // la figura respira in piedi
      disegna(svg, m, fermo(m, ora), 0);
      const frase = resta <= 5 ? 'Pronto, si riparte' : 'Recupera: respira e bevi';
      if (q('[data-g-frase]').textContent !== frase) q('[data-g-frase]').textContent = frase;
      if (resta <= 0) { vibra([80, 60, 80]); comincia(ora); }
    } else if (s.stato === 'pronto') {
      disegna(svg, m, fermo(m, ora), 0);
    }
  });
  return g;
}
// per le prove: la posa di un esercizio a un istante, e il disegno fermo
export const _posa = (id, t) => posa(MOVIMENTI[id], t);
export const _prova = (svg, id, t) => disegna(svg, MOVIMENTI[id], t, t, null);

// —— L'iconcina tonda dell'esercizio (28-11-2026, Marco: «metti un piccolissima icona rotonda dell'esercizio»): la figura ferma,
// a metà movimento, in un tondo di 32 px accanto al nome negli esercizi fatti. Senza animazione (le animazioni dell'interfaccia sono tolte)
export function htmlIconcina(id) {
  const m = MOVIMENTI[id]; if (!m) return '';
  return `<span class="es-ico" data-guida-ico="${id}" aria-hidden="true">${figuraSvg(false, m)}</span>`;
}
export function montaIconcine(radice) {
  for (const el of radice.querySelectorAll('[data-guida-ico]')) {
    const m = MOVIMENTI[el.dataset.guidaIco], svg = el.querySelector('svg');
    if (!m || !svg || el.dataset.montata) continue; el.dataset.montata = '1';
    disegna(svg, m, 0.5, 0, null);
  }
}
