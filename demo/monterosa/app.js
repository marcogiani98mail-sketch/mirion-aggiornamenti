// Mirion per i comprensori sciistici (1-12-2026, Marco: un AD di un comprensorio valdostano ha chiesto idee software per gli
// impianti a fune; «una demo come abbiamo fatto per immobiliare con la guida dove alla fine ottiene una lista di idee più
// proposta mia per installarla»; poi: «la zona degli impianti abbozzala solo, pensa per lo più a uffici e pubblico»).
// Due lati nella stessa web app, che si parlano: l'ufficio e la direzione (#u/…) e il pubblico (#p/…). Un oggetto smarrito o un
// parere lasciato dal pubblico compare subito nelle richieste dell'ufficio; un impianto chiuso dall'ufficio sparisce dal giro
// consigliato. Tutto gira nel browser con un comprensorio inventato (Valle Chiara): nessun nome, logo o dato vero.
// La guida è sempre accesa: ogni passo è un'idea, con X, V e nota; alla fine la proposta si compone dalle idee scelte e parte per mail.
// Niente prezzi e niente dettagli tecnici nei testi (regola di Marco per le demo ai clienti, 30-11).
import { ic as icona } from './icone.js'

const CHI = ((new URLSearchParams(location.search).get('chi') ?? '').trim() || (globalThis.DEMO_PER === 'monterosa' ? 'Giorgio' : '')).slice(0, 40)
const CHIAVE = 'impianti-v1' + (CHI ? '-' + CHI.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '') : '')
const DESTINATARIO = 'marcogiani98mail@gmail.com' // l'indirizzo che Marco ha dato per le scelte delle demo (30-11)
// il tema per un comprensorio vero (Marco, 1-12: «usa loghi e palette Monterosa»): la pagina demo/monterosa/ mette
// globalThis.DEMO_PER = 'monterosa' prima di questo file; logo caricato dal loro sito (se non arriva resta il nome scritto),
// colori loro, impianti e numeri restano di esempio
const PER = globalThis.DEMO_PER ?? null
const TEMI = {
  monterosa: { nome: 'Monterosa Ski', breve: 'Monterosa', logo: 'https://monterosaski.eu/sites/default/files/homepage/logo/18630/35813/logo_monterosa_ski_orizzontale.png', icona: 'https://monterosaski.eu/sites/default/files/homepage/favicon/18630/35816/logo_monterosa_ski_fav.png' }
}
const TEMA = TEMI[PER] ?? null
const COMPRENSORIO = TEMA?.nome ?? 'Comprensorio Valle Chiara'
const BREVE = TEMA?.breve ?? 'Valle Chiara'

const PROPRIE = {
  funivia: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"><path d="M24,56,232,24"/><path d="M128,40V88"/><rect x="72" y="88" width="112" height="96" rx="20"/><path d="M72,128H184"/><path d="M104,184v32M152,184v32"/></g>',
  monte: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"><path d="M16,208,96,72l48,80,24-32,72,88Z"/><path d="M72,112l24,16,20-20"/></g>',
  fiocco: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round"><path d="M128,24V232M38,76,218,180M38,180,218,76"/><path d="M104,40l24,24,24-24M104,216l24-24,24,24"/></g>',
  vento: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round"><path d="M32,96H164a28,28,0,1,0-28-28"/><path d="M32,160H196a28,28,0,1,1-28,28"/><path d="M32,128H220"/></g>',
  sole: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round"><circle cx="128" cy="128" r="44"/><path d="M128,24V48M128,208v24M24,128H48M208,128h24M54,54,71,71M185,185l17,17M54,202l17-17M185,71l17-17"/></g>',
  chat: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linejoin="round"><path d="M40,200V64A16,16,0,0,1,56,48H200a16,16,0,0,1,16,16V168a16,16,0,0,1-16,16H80Z"/><path d="M88,104h80M88,136h48" stroke-linecap="round"/></g>',
  busta: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linejoin="round"><rect x="32" y="56" width="192" height="144" rx="16"/><path d="M32,72l96,72,96-72"/></g>',
  ricevuta: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"><path d="M56,224V40H200V224l-24-16-24,16-24-16-24,16-24-16Z"/><path d="M88,96h80M88,136h80"/></g>',
  albergo: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"><path d="M48,216V40H160V216"/><path d="M160,104h48V216"/><path d="M24,216H232"/><path d="M80,80h16M120,80h16M80,120h16M120,120h16M80,160h16M120,160h16"/></g>',
  casco: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"><path d="M40,168a88,88,0,0,1,176,0Z"/><path d="M24,168H232v24H24Z"/><path d="M128,80v32"/></g>',
  grafico: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round"><path d="M40,216H224"/><path d="M72,184V128M120,184V88M168,184V112M216,184V56"/></g>',
  foglia: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"><path d="M56,200C40,104,104,40,216,40c0,112-64,176-160,160Z"/><path d="M40,216,160,96"/></g>',
  megafono: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"><path d="M200,48V192L104,152H56a24,24,0,0,1-24-24V112A24,24,0,0,1,56,88h48Z"/><path d="M104,152l16,56H88L72,152"/><path d="M224,104v32"/></g>',
  mappa: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linejoin="round"><path d="M32,64,96,40l64,24,64-24V192l-64,24L96,192,32,216Z"/><path d="M96,40V192M160,64V216"/></g>',
  borsa: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"><rect x="32" y="80" width="192" height="136" rx="16"/><path d="M88,80V64a24,24,0,0,1,24-24h32a24,24,0,0,1,24,24V80"/></g>',
  stella: '<path fill="none" stroke="currentColor" stroke-width="16" stroke-linejoin="round" d="M128,24l31,66,72,9-53,50,14,71-64-36-64,36,14-71L25,99l72-9Z"/>',
  dashboard: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linejoin="round"><rect x="32" y="32" width="80" height="96" rx="12"/><rect x="144" y="32" width="80" height="56" rx="12"/><rect x="32" y="160" width="80" height="64" rx="12"/><rect x="144" y="120" width="80" height="104" rx="12"/></g>',
  persone: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round"><circle cx="88" cy="96" r="36"/><path d="M24,208c8-36,36-56,64-56s56,20,64,56"/><circle cx="176" cy="88" r="28"/><path d="M168,148c32-4,56,16,64,52"/></g>',
  lingua: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"><circle cx="128" cy="128" r="96"/><path d="M32,128H224M128,32c-32,32-32,160,0,192M128,32c32,32,32,160,0,192"/></g>',
  euro: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"><path d="M184,64a72,72,0,1,0,0,128"/><path d="M40,112h96M40,144h88"/></g>',
  clessidra: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"><path d="M64,32H192M64,224H192"/><path d="M72,32c0,56,112,72,112,96S72,168,72,224"/><path d="M184,32c0,56-112,72-112,96s112,40,112,96"/></g>'
}
function ic (nome) {
  if (!PROPRIE[nome]) return icona(nome)
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 256 256'); s.setAttribute('class', 'ic'); s.setAttribute('aria-hidden', 'true'); s.innerHTML = PROPRIE[nome]; return s
}
// h('div', { class: 'x', onclick }, figli…): i testi diventano nodi di testo, mai HTML
function h (tag, props, ...figli) {
  const e = document.createElement(tag)
  for (const [k, v] of Object.entries(props ?? {})) {
    if (v == null || v === false) continue
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'style' && typeof v === 'object') Object.assign(e.style, v); else e.setAttribute(k, v === true ? '' : v)
  }
  for (const f of figli.flat(Infinity)) if (f != null && f !== false) e.append(f instanceof Node ? f : String(f))
  return e
}
const num = n => new Intl.NumberFormat('it-IT', { useGrouping: 'always' }).format(n || 0)
const euro = n => new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0, useGrouping: 'always' }).format(n || 0)
const giorno = k => { const d = new Date(); d.setDate(d.getDate() + k); return d }
const dataBella = (d, o = { weekday: 'short', day: 'numeric', month: 'short' }) => d.toLocaleDateString('it-IT', o)
const fa = m => new Date(Date.now() - m * 6e4).toISOString()
const tempoFa = iso => { const m = Math.round((Date.now() - new Date(iso)) / 6e4); if (m < 60) return `${Math.max(1, m)} min fa`; if (m < 1440) { const o = Math.round(m / 60); return o === 1 ? 'un\'ora fa' : `${o} ore fa` } const g = Math.round(m / 1440); return g === 1 ? 'ieri' : `${g} giorni fa` }
const nuovoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6)

// ---------- i dati inventati ----------
const IMPIANTI_ESEMPIO = [
  { id: 'c1', nome: 'Cabinovia Borgo Chiaro – Pian del Lago', tipo: 'Cabinovia', quota: '1.620 – 2.050 m', stato: 'aperto', attesa: 6, saliti: 1180, portata: 2400 },
  { id: 'c2', nome: 'Funivia Colle Bianco', tipo: 'Funivia', quota: '2.050 – 2.760 m', stato: 'rallentato', attesa: 14, saliti: 420, portata: 600, nota: 'Vento in quota, velocità ridotta' },
  { id: 'c3', nome: 'Seggiovia Larici', tipo: 'Seggiovia 6 posti', quota: '1.900 – 2.300 m', stato: 'aperto', attesa: 3, saliti: 960, portata: 2800 },
  { id: 'c4', nome: 'Seggiovia Bec Rosso', tipo: 'Seggiovia 4 posti', quota: '2.050 – 2.480 m', stato: 'aperto', attesa: 9, saliti: 870, portata: 2000 },
  { id: 'c5', nome: 'Seggiovia Lago Verde', tipo: 'Seggiovia 4 posti', quota: '2.000 – 2.350 m', stato: 'aperto', attesa: 2, saliti: 510, portata: 1800 },
  { id: 'c6', nome: 'Seggiovia Cresta', tipo: 'Seggiovia 2 posti', quota: '2.480 – 2.720 m', stato: 'chiuso', attesa: 0, saliti: 0, portata: 1200, nota: 'Chiusa per vento' },
  { id: 'c7', nome: 'Skilift Prato', tipo: 'Skilift', quota: '1.620 – 1.760 m', stato: 'aperto', attesa: 1, saliti: 240, portata: 900 },
  { id: 'c8', nome: 'Tappeto Baby', tipo: 'Tappeto', quota: '1.620 m', stato: 'aperto', attesa: 0, saliti: 190, portata: 1000 }
]
// i giri consigliati: impianti che usano, livello e durata
const GIRI_ESEMPIO = [
  { id: 'g1', nome: 'Il giro dei larici', livello: 'facile', ore: 2, imp: ['c1', 'c3', 'c5'], piste: 'Piste blu Larici e Lago Verde', s: 'Panoramico e tranquillo, perfetto per la prima mattina.' },
  { id: 'g2', nome: 'Primi passi', livello: 'principiante', ore: 1, imp: ['c8', 'c7'], piste: 'Campo scuola e pista Prato', s: 'Vicino alla scuola sci e al noleggio.' },
  { id: 'g3', nome: 'Dal lago al Bec Rosso', livello: 'medio', ore: 3, imp: ['c1', 'c4', 'c3'], piste: 'Rosse Bec Rosso e Valletta', s: 'Le piste più varie, con pranzo al rifugio del lago.' },
  { id: 'g4', nome: 'La grande cresta', livello: 'esperto', ore: 4, imp: ['c1', 'c2', 'c6', 'c4'], piste: 'Nera Cresta e rossa Bec Rosso', s: 'Il giro alto, solo con impianti in quota aperti.' },
  { id: 'g5', nome: 'Colle Bianco e ritorno', livello: 'medio', ore: 3, imp: ['c1', 'c2', 'c4'], piste: 'Rossa del Colle e Bec Rosso', s: 'Il punto più alto, con la vista sul ghiacciaio.' }
]
// Monterosa: i nomi veri degli impianti di Champoluc-Frachey (bollettino ufficiale monterosaski.eu, 1-12-2026; Marco: «metti i
// nomi delle funivie reali di Champoluc»). Tipi da remontees-mecaniques.net; quote solo dove il bollettino le dà. Stato, attese e
// persone salite restano di esempio.
const IMPIANTI_MONTEROSA = [
  { id: 'c1', nome: 'Champoluc – Crest', tipo: 'Cabinovia 8 posti', quota: 'da 1.570 m', stato: 'aperto', attesa: 6, saliti: 1180, portata: 2400 },
  { id: 'c2', nome: 'Frachey – Alpe Ciarcerio', tipo: 'Funivia', stato: 'rallentato', attesa: 14, saliti: 420, portata: 600, nota: 'Vento in quota, velocità ridotta' },
  { id: 'c3', nome: 'Crest – Alpe Ostafa', tipo: 'Cabinovia 8 posti', stato: 'aperto', attesa: 3, saliti: 960, portata: 2800 },
  { id: 'c4', nome: 'Alpe Mandria', tipo: 'Seggiovia 4 posti', stato: 'aperto', attesa: 9, saliti: 870, portata: 2000 },
  { id: 'c5', nome: 'Alpe Ciarcerio', stato: 'aperto', attesa: 2, saliti: 510, portata: 1800 },
  { id: 'c6', nome: 'Alpe Ostafa – Colle Sarezza', tipo: 'Seggiovia 4 posti', quota: 'fino a 2.704 m', stato: 'chiuso', attesa: 0, saliti: 0, portata: 1200, nota: 'Chiusa per vento' },
  { id: 'c7', nome: 'Fontaney 1', stato: 'aperto', attesa: 1, saliti: 240, portata: 900 },
  { id: 'c8', nome: 'Fontaney 2', stato: 'aperto', attesa: 0, saliti: 190, portata: 1000 },
  { id: 'c9', nome: 'Lago Ciarcerio – Alpe Belvedere', tipo: 'Seggiovia 2 posti', stato: 'aperto', attesa: 4, saliti: 330, portata: 1000 },
  { id: 'c10', nome: 'Bettaforca', tipo: 'Seggiovia 4 posti', quota: 'fino a 2.727 m', stato: 'aperto', attesa: 5, saliti: 610, portata: 2000 }
]
const GIRI_MONTEROSA = [
  { id: 'g1', nome: 'Crest e Ostafa', livello: 'facile', ore: 2, imp: ['c1', 'c3'], piste: 'Piste Ostafa 1 e Del Bosco', s: 'Panoramico e tranquillo, perfetto per la prima mattina.' },
  { id: 'g2', nome: 'Primi passi a Crest', livello: 'principiante', ore: 1, imp: ['c1', 'c7'], piste: 'Campo scuola Crest', s: 'Vicino alla scuola sci e al noleggio.' },
  { id: 'g3', nome: 'Da Frachey al Belvedere', livello: 'medio', ore: 3, imp: ['c2', 'c5', 'c9'], piste: 'Piste Belvedere e Del Lago', s: 'Le piste più varie, con pranzo in quota.' },
  { id: 'g4', nome: 'Fino al Colle Sarezza', livello: 'esperto', ore: 4, imp: ['c1', 'c3', 'c6', 'c2'], piste: 'Piste Sarezza e Contenery', s: 'Il giro alto, solo con gli impianti in quota aperti.' },
  { id: 'g5', nome: 'Verso il Colle Bettaforca', livello: 'medio', ore: 3, imp: ['c4', 'c10'], piste: 'Piste Del Colle e Ciosal', s: 'Il punto più alto, con il passaggio verso Gressoney.' }
]
const IMPIANTI = PER === 'monterosa' ? IMPIANTI_MONTEROSA : IMPIANTI_ESEMPIO
const GIRI = PER === 'monterosa' ? GIRI_MONTEROSA : GIRI_ESEMPIO
// i nomi che compaiono nei testi pronti (bollettino, post, smarriti)
const NOMI = PER === 'monterosa'
  ? { chiusa: 'Alpe Ostafa – Colle Sarezza', lenta: 'Frachey – Alpe Ciarcerio', webcam: 'Colle Sarezza', smarrito: 'Crest – Alpe Ostafa', alt: 'Crest – Alpe Ostafa', breve: 'Alpe Ciarcerio', breveEn: 'Alpe Ciarcerio lift', breveFr: 'à Alpe Ciarcerio', breveDe: 'Anlage Alpe Ciarcerio',
      it: ['la seggiovia Alpe Ostafa – Colle Sarezza', 'la funivia Frachey – Alpe Ciarcerio'], en: ['the Alpe Ostafa – Colle Sarezza chairlift', 'the Frachey – Alpe Ciarcerio cable car'],
      fr: ['le télésiège Alpe Ostafa – Colle Sarezza', 'le téléphérique Frachey – Alpe Ciarcerio'], de: ['der Sessellift Alpe Ostafa – Colle Sarezza', 'die Seilbahn Frachey – Alpe Ciarcerio'] }
  : { webcam: 'Colle Bianco', smarrito: 'Seggiovia Larici', alt: 'Seggiovia Larici', breve: 'Seggiovia Lago Verde', breveEn: 'Lago Verde chairlift', breveFr: 'au télésiège Lago Verde', breveDe: 'Sessellift Lago Verde',
      it: ['la Seggiovia Cresta', 'la Funivia Colle Bianco'], en: ['the Cresta chairlift', 'the Colle Bianco cable car'],
      fr: ['le télésiège Cresta', 'le téléphérique Colle Bianco'], de: ['der Sessellift Cresta', 'die Seilbahn Colle Bianco'] }
const TOT = IMPIANTI.length
const BORGO = PER === 'monterosa' ? 'Champoluc' : 'Borgo Chiaro'
const RICHIESTE = [
  { id: 'r1', tipo: 'rimborso', icona: 'ricevuta', nome: 'Laura Benedetti', da: 'Mail', quando: fa(35), testo: 'Buongiorno, ho comprato online due giornalieri per sabato ma mia figlia ha la febbre. Posso spostarli o avere un rimborso?', stato: 'nuova' },
  { id: 'r2', tipo: 'gruppo', icona: 'albergo', nome: 'Hotel Stella Alpina', da: 'Modulo del sito', quando: fa(80), testo: 'Vorremmo 24 skipass da 3 giorni per un gruppo aziendale dal 15 al 17 gennaio, con fattura alla società.', stato: 'nuova' },
  { id: 'r3', tipo: 'info', icona: 'lingua', nome: 'Thomas Keller', da: 'Mail', quando: fa(130), testo: 'Hallo, gibt es Rabatte für Familien mit zwei Kindern unter 8 Jahren? Und kann man den Skipass aufs Handy laden?', stato: 'nuova' },
  { id: 'r4', tipo: 'lavoro', icona: 'casco', nome: 'Paolo Rean', da: 'Modulo del sito', quando: fa(300), testo: 'Mi candido come addetto agli impianti per la stagione. Ho il patentino e due stagioni di esperienza.', stato: 'nuova' },
  { id: 'r5', tipo: 'reclamo', icona: 'warning', nome: 'Marta Ferrero', da: 'Instagram', quando: fa(420), testo: 'Domenica 40 minuti di coda alla funivia e nessun avviso sul sito. Non è accettabile.', stato: 'nuova' },
  { id: 'r6', tipo: 'stampa', icona: 'megafono', nome: 'Redazione La Valle', da: 'Mail', quando: fa(1500), testo: 'Ci mandate i numeri dell\'apertura e due foto per l\'articolo di giovedì?', stato: 'fatta' }
]
const RISPOSTE = {
  r1: 'Buongiorno Laura, ci dispiace per sua figlia e le auguriamo di rimettersi presto. Gli skipass comprati online si possono annullare fino a 5 giorni prima del primo giorno: in questo caso le diamo un buono di pari valore, valido anche per la prossima stagione. Le mando il buono a questa mail entro oggi. Se preferisce spostare la data, mi dica solo il nuovo giorno. Un saluto dall\'ufficio skipass.',
  r2: 'Buongiorno, grazie per averci scelto. Per 24 skipass da 3 giorni, dal 15 al 17 gennaio, applichiamo la tariffa convenzionata per gli alberghi. Ci servono la ragione sociale, la partita IVA e l\'elenco dei nomi entro il 10 gennaio; gli skipass li trovate pronti alla cassa di ' + BORGO + ', oppure li consegniamo in hotel. Le mando il riepilogo da confermare.',
  r3: 'Guten Tag Herr Keller, danke für Ihre Nachricht. Kinder unter 8 Jahren fahren in Begleitung eines Erwachsenen kostenlos; dafür brauchen sie eine Keycard an der Kasse. Den Skipass für Erwachsene können Sie online kaufen und direkt auf dem Handy aktivieren. Online ist er immer günstiger als an der Kasse. Wir freuen uns auf Ihren Besuch!',
  r4: 'Buongiorno Paolo, grazie per la candidatura. La passo all\'ufficio del personale: la chiamiamo entro venerdì per un colloquio a ' + BORGO + '. Porti, se può, il patentino e un documento.',
  r5: 'Buongiorno Marta, ha ragione e ce ne scusiamo. Domenica la funivia ha rallentato per il vento e l\'avviso è uscito tardi. Da questa settimana i tempi di attesa e i rallentamenti compaiono sulla pagina «Oggi in montagna» appena succedono. Ci farebbe piacere offrirle un caffè al rifugio del lago la prossima volta: le lasciamo il buono alla cassa.'
}
const TIPI = { rimborso: 'Rimborso', gruppo: 'Gruppo', info: 'Informazioni', lavoro: 'Lavoro', reclamo: 'Reclamo', stampa: 'Stampa', smarrito: 'Oggetto smarrito', parere: 'Parere' }
const PRATICHE = [
  { id: 'p1', nome: 'Laura Benedetti', cosa: '2 giornalieri, annullati per malattia', fase: 0 },
  { id: 'p2', nome: 'Gianni Pession', cosa: 'Stagionale: chiede il premio fedeltà del 4° rinnovo', fase: 1 },
  { id: 'p3', nome: 'Famiglia Duc', cosa: 'Impianti chiusi per vento domenica pomeriggio', fase: 1 },
  { id: 'p4', nome: 'Marta Ferrero', cosa: 'Coda alla funivia senza avviso', fase: 0 },
  { id: 'p5', nome: 'Sofia Vuillermoz', cosa: '3 giorni annullati, buono emesso', fase: 2 }
]
const FASI_P = ['Nuove', 'In lavorazione', 'Chiuse']
const GRUPPI = [
  { id: 'gr1', nome: 'Hotel Stella Alpina', cosa: '24 skipass 3 giorni, 15-17 gen', stato: 'da confermare' },
  { id: 'gr2', nome: 'Scuola Sci Valle Chiara', cosa: '60 giornalieri per i corsi del sabato', stato: 'confermato' },
  { id: 'gr3', nome: 'Istituto Comprensivo di Borgo', cosa: 'Settimana bianca, 85 ragazzi, 4 giorni', stato: 'da confermare' },
  { id: 'gr4', nome: 'Residence Il Larice', cosa: 'Convenzione stagionale, sconto ospiti', stato: 'confermato' }
]
const STAGIONALI = [
  { id: 's1', nome: 'Paolo Rean', ruolo: 'Addetto impianti', fase: 'Colloquio venerdì', manca: 'Copia del patentino' },
  { id: 's2', nome: 'Elisa Bionaz', ruolo: 'Cassa e informazioni', fase: 'Contratto da firmare', manca: 'Firma del contratto' },
  { id: 's3', nome: 'Karim Ouali', ruolo: 'Pista e soccorso', fase: 'In servizio', manca: 'Corso primo soccorso, scade fra 12 giorni' },
  { id: 's4', nome: 'Anna Cerise', ruolo: 'Noleggio e deposito', fase: 'In servizio', manca: null },
  { id: 's5', nome: 'Luca Jacquin', ruolo: 'Addetto impianti', fase: 'Documenti', manca: 'Certificato medico, alloggio da assegnare' }
]
// le presenze dei prossimi 7 giorni (stima) e il personale suggerito
const PREVISIONE = [0, 1, 2, 3, 4, 5, 6].map(k => { const d = giorno(k); const fest = d.getDay() === 0 || d.getDay() === 6; const base = fest ? 6200 : 2900; const n = Math.round(base * [1, .92, 1.05, .97, 1.1, 1.02, .95][k]); return { d, n, casse: n > 5000 ? 6 : n > 3500 ? 4 : 3, fest } })
const ORE = [['8', 320], ['9', 1450], ['10', 1210], ['11', 760], ['12', 380], ['13', 290], ['14', 340], ['15', 180]]
const CONSUMI = [[IMPIANTI[0].nome, 38], [IMPIANTI[1].nome, 31], [IMPIANTI[2].nome, 22], [IMPIANTI[3].nome, 19], ['Innevamento', 96], ['Rifugi e uffici', 12]]
const FORNITORI = [
  { nome: 'Ricambi funi e pulegge', cosa: 'Ordine 3 pulegge, consegna 12 dicembre', stato: 'in arrivo' },
  { nome: 'Gasolio battipista', cosa: 'Fattura da 18.400 €, scade il 31', stato: 'da pagare' },
  { nome: 'Stampa keycard', cosa: 'Contratto annuale, rinnovo fra 40 giorni', stato: 'rinnovo' }
]

function inizio () {
  return { imp: structuredClone(IMPIANTI), richieste: structuredClone(RICHIESTE), pratiche: structuredClone(PRATICHE), gruppi: structuredClone(GRUPPI), stagionali: structuredClone(STAGIONALI),
    fatte: {}, lingua: 'it', chat: [], livello: 'medio', oreGiro: 3, pareri: [{ quando: fa(200), voto: 4, nota: 'Piste perfette, coda lunga alla funivia.' }, { quando: fa(260), voto: 5, nota: 'Personale gentilissimo alla cabinovia.' }, { quando: fa(900), voto: 3, nota: 'Mancano cartelli per il rifugio.' }],
    avvisi: { vento: true, ultima: true, meteo: false }, guida: 0, ver: VER }
}
let S
try { S = JSON.parse(localStorage.getItem(CHIAVE)) } catch {}
// VER: cambia quando cambiano gli impianti, così chi aveva già aperto il link li vede aggiornati (le scelte stanno a parte)
const VER = 2
if (!S || !S.imp || S.ver !== VER) { const g = S?.guida; S = inizio(); if (g != null) S.guida = g }
if (S.guida == null) S.guida = 0 // la guida resta sempre accesa (come nel link per Uno Case)
const salva = () => { try { localStorage.setItem(CHIAVE, JSON.stringify(S)) } catch {} }
const cambia = fn => { fn(S); salva(); disegna() }
const imp = id => S.imp.find(x => x.id === id)
let avvisoT
function avviso (testo) { const a = document.getElementById('avviso'); a.textContent = testo; a.hidden = false; clearTimeout(avvisoT); avvisoT = setTimeout(() => { a.hidden = true }, 3400) }

// ---------- IA simulata: scrive piano ----------
function cartaIA (testo, titolo = 'Mirion (IA)') {
  const box = h('div', { class: 'ia' }, h('div', { class: 'chi-ia' }, ic('sparkle'), titolo, h('span', { class: 'pill', style: { marginLeft: 'auto', textTransform: 'none', letterSpacing: 0 } }, 'bozza da approvare')))
  const t = document.createTextNode(''); const cur = h('span', { class: 'cursore' }); box.append(t, cur)
  let k = 0; const passo = () => { k = Math.min(testo.length, k + 3 + Math.floor(Math.random() * 4)); t.data = testo.slice(0, k); if (k < testo.length) setTimeout(passo, 14); else cur.remove() }
  setTimeout(passo, 250)
  return box
}
function bottoneIA (etichetta, testo, dove, titolo) {
  return h('button', { class: 'quieto', type: 'button', onclick: e => { document.getElementById(dove).replaceChildren(cartaIA(typeof testo === 'function' ? testo() : testo, titolo)); e.currentTarget.blur() } }, ic('sparkle'), etichetta)
}

// ---------- la cornice ----------
const SPIEGA = {
  oggi: ['Il cruscotto della direzione: vendite, primi ingressi, impianti aperti, meteo e le cose da fare per prime.', 'All\'inizio i numeri arrivano dai rapporti che già scaricate; poi direttamente dal vostro sistema di vendita.'],
  posta: ['Tutte le richieste del pubblico in una casella: mail, modulo del sito, social. L\'IA le divide per tipo e prepara la risposta.', 'La risposta la manda sempre una persona dell\'ufficio.'],
  pratiche: ['Rimborsi, buoni e reclami come pratiche, dalla richiesta alla chiusura.', 'Le regole sono le vostre: l\'IA le applica e prepara i testi.'],
  gruppi: ['Alberghi, scuole sci e gruppi chiedono gli skipass da un modulo; l\'ufficio conferma e manda il riepilogo.', null],
  stagionali: ['Le assunzioni della stagione: candidature, documenti, contratti, alloggi e corsi in scadenza.', null],
  previsione: ['Quante persone arriveranno nei prossimi giorni e quante casse e persone servono.', 'È una stima dallo storico, dal meteo e dalle vendite online: la decisione resta vostra.'],
  comunica: ['Bollettino del mattino, post e newsletter in quattro lingue, preparati dai dati della giornata.', 'Pubblica sempre una persona.'],
  energia: ['Consumi per impianto e per l\'innevamento, e acquisti e scadenze dei fornitori.', null],
  impianti: ['Lo stato di ogni impianto, che aggiorna anche la pagina del pubblico. Più avanti, il giornale di servizio e le manutenzioni.', 'L\'IA mostra e registra: non comanda mai un impianto.'],
  proposta: ['La lista di quello che vi interessa, da salvare sul vostro computer.', null],
  scelte: ['La lista di quello che vi interessa, da salvare sul vostro computer.', null]
}
function spiegazione (pag) {
  const x = SPIEGA[pag]; if (!x) return null
  return h('div', { class: 'spiega' }, h('span', { class: 'tondo' }, ic('book-open-text')), h('div', {}, h('b', {}, 'Cosa fa questa pagina'), h('p', {}, x[0]), x[1] ? h('small', {}, x[1]) : null))
}
function striscia (lato) {
  return h('div', { class: 'striscia-prova' },
    h('span', { class: 'pill t' }, PER === 'monterosa' ? 'Lista di idee' : 'Demo'), h('b', { class: 'marchio' }, 'Mirion (IA)'),
    h('a', { class: 'chip', href: '#u/oggi', 'aria-pressed': String(lato === 'u') }, ic('dashboard'), ' Ufficio'),
    h('a', { class: 'chip', href: '#p/montagna', 'aria-pressed': String(lato === 'p') }, ic('monte'), ' Pubblico'),
    h('a', { class: 'quieto', href: '#' }, ic('squares-four'), 'Inizio'),
    h('button', { class: 'quieto', type: 'button', onclick: () => { S = inizio(); salva(); avviso('Si ricomincia dal primo passo della guida. Le vostre scelte restano.'); vaiGuida(0) } }, ic('arrow-counter-clockwise'), 'Ricomincia'))
}
function logo (grande = false) {
  if (TEMA && grande) { const i = h('img', { class: 'logo-tema', src: TEMA.logo, alt: TEMA.nome }); i.onerror = () => i.replaceWith(h('b', { class: 'logo-tema-testo' }, TEMA.nome)); return i }
  const d = h('div', { class: 'logo' + (TEMA ? ' con-logo' : ''), 'aria-hidden': 'true' })
  if (TEMA) { const i = h('img', { src: TEMA.icona, alt: '' }); i.onerror = () => { d.classList.remove('con-logo'); d.replaceChildren(ic('monte')) }; d.append(i) } else d.append(ic('monte'))
  return d
}

// ---------- la porta ----------
function porta () {
  document.body.classList.remove('lato-clienti')
  return h('div', {}, striscia(''), h('div', { class: 'porta' }, h('section', { class: 'card' },
    TEMA ? h('div', { class: 'riga', style: { marginBottom: '10px' } }, logo(true)) : null,
    h('p', { class: 'sopra' }, PER === 'monterosa' ? 'Preparata da Marco Gianì solo per Giorgio Munari · Monterosa Ski' : TEMA ? `Proposta di Marco Gianì per ${TEMA.nome}${CHI ? ', alla cortese attenzione di ' + CHI : ''}` : CHI ? `Proposta di Marco Gianì per ${CHI}` : 'Proposta di Marco Gianì per i comprensori sciistici'),
    h('h1', {}, PER === 'monterosa' ? 'Giorgio, le idee per gli uffici e il pubblico di Monterosa' : 'Gli uffici e il pubblico di un comprensorio, in una sola app'),
    h('p', { class: 'sotto' }, `${TEMA ? `Con i colori e gli impianti di ${TEMA.nome}, ma stati, nomi delle persone e numeri di esempio.` : `Un comprensorio inventato, ${COMPRENSORIO}, con otto impianti e dati di esempio.`} L'IA lavora accanto a quello che usate già: biglietteria, tornelli e prezzi restano come sono. Si può toccare tutto; la guida in basso vi accompagna idea per idea e alla fine trovate la lista di quello che vi interessa.`),
    h('nav', { class: 'lati', 'aria-label': 'I due lati' },
      h('a', { class: 'lato', href: '#u/oggi' }, h('span', { class: 'tondo' }, ic('dashboard')), h('b', {}, 'Ufficio e direzione'),
        h('span', {}, 'Dal computer o dal tablet.'),
        h('ul', {}, h('li', {}, 'Cruscotto con vendite, ingressi, meteo'), h('li', {}, 'Richieste del pubblico in una casella, con la risposta pronta'), h('li', {}, 'Rimborsi, reclami, gruppi e convenzioni'), h('li', {}, 'Stagionali, affluenza prevista, comunicazione in quattro lingue')),
        h('span', { class: 'vai' }, 'Apri l\'ufficio', ic('arrow-right'))),
      h('a', { class: 'lato cl', href: '#p/montagna' }, h('span', { class: 'tondo' }, ic('monte')), h('b', {}, `L'app ${BREVE} per il pubblico`),
        h('span', {}, 'La vostra app, che vi creiamo noi, collegata direttamente all\'ufficio.'),
        h('ul', {}, h('li', {}, 'Oggi in montagna: impianti, attese, meteo'), h('li', {}, 'Assistente in quattro lingue'), h('li', {}, 'Giro consigliato per livello'), h('li', {}, 'Oggetti smarriti e parere a fine giornata')),
        h('span', { class: 'vai' }, 'Apri l\'app', ic('arrow-right')))),
    h('p', { class: 'nota' }, TEMA ? `Lista di idee preparata da Marco Gianì: non è un prodotto ufficiale di ${TEMA.nome}. I nomi degli impianti sono quelli veri; stati, persone e numeri sono inventati.` : 'Nomi, impianti e numeri sono inventati.'))))
}

// ======================================================================
// UFFICIO E DIREZIONE
// ======================================================================
const VOCI = [
  ['oggi', 'Cruscotto', 'dashboard'], ['posta', 'Richieste', 'busta'], ['pratiche', 'Rimborsi e reclami', 'ricevuta'], ['gruppi', 'Gruppi e convenzioni', 'albergo'],
  ['stagionali', 'Stagionali', 'persone'], ['previsione', 'Affluenza', 'clessidra'], ['comunica', 'Comunicazione', 'megafono'], ['energia', 'Energia e fornitori', 'foglia'],
  ['impianti', 'Impianti', 'funivia'], ['scelte', 'La vostra lista', 'check-square']
]
function ufficio (pag) {
  document.body.classList.remove('lato-clienti')
  const nuove = S.richieste.filter(r => r.stato === 'nuova').length
  const barra = h('nav', { class: 'barra card', 'aria-label': 'Sezioni' },
    h('div', { class: 'chi' }, logo(), h('div', {}, h('b', {}, COMPRENSORIO), h('small', {}, 'Ufficio e direzione'))),
    VOCI.map(([id, nome, i]) => h('a', { href: '#u/' + id, 'aria-current': pag === id ? 'page' : null }, ic(i), h('span', {}, nome), id === 'posta' && nuove ? h('span', { class: 'pill t', style: { marginLeft: 'auto', padding: '1px 8px' } }, nuove) : null)))
  const P = { oggi: pOggi, posta: pPosta, pratiche: pPratiche, gruppi: pGruppi, stagionali: pStagionali, previsione: pPrevisione, comunica: pComunica, energia: pEnergia, impianti: pImpianti, proposta: pScelte, scelte: pScelte }
  const f = P[pag] ?? pOggi
  return h('div', {}, striscia('u'), h('div', { class: 'app' }, barra, h('section', { class: 'pagina card' }, spiegazione(P[pag] ? pag : 'oggi'), f())))
}
const aperti = () => S.imp.filter(i => i.stato !== 'chiuso')

function pOggi () {
  const ora = new Date().getHours(); const saluto = ora < 13 ? 'Buongiorno' : ora < 18 ? 'Buon pomeriggio' : 'Buonasera'
  const nuove = S.richieste.filter(r => r.stato === 'nuova')
  const saliti = S.imp.reduce((s, i) => s + i.saliti, 0)
  const lenta = S.imp.find(i => i.stato === 'rallentato')
  const proposte = []
  if (nuove.length) proposte.push({ icona: 'busta', t: `${nuove.length} richieste senza risposta`, s: 'Le risposte sono già pronte: un rimborso, un gruppo d\'albergo, una domanda in tedesco, una candidatura, un reclamo.', b: 'Apri le richieste', fai: () => { location.hash = 'u/posta' } })
  if (lenta && !S.fatte.avvisoVento) proposte.push({ icona: 'vento', t: `${lenta.nome}: ${lenta.attesa} minuti di attesa`, s: `Vento in quota e velocità ridotta. Metto l\'avviso sulla pagina «Oggi in montagna» e consiglio ${NOMI.alt}, che ha 3 minuti di attesa.`, b: 'Pubblica l\'avviso', fai: () => cambia(s => { s.fatte.avvisoVento = true; avviso('Avviso pubblicato su «Oggi in montagna». Lo vedete dal lato Pubblico.') }) })
  if (!S.fatte.casse) proposte.push({ icona: 'clessidra', t: `Sabato attese ${num(PREVISIONE.find(p => p.d.getDay() === 6)?.n ?? 6000)} persone`, s: 'Propongo 6 casse aperte dalle 8 e due persone in più alla partenza della cabinovia tra le 8:30 e le 10.', b: 'Metti nei turni', fai: () => cambia(s => { s.fatte.casse = true; avviso('Turni di sabato aggiornati: 6 casse e 2 persone in più alla cabinovia.') }) })
  if (!S.fatte.bollettino) proposte.push({ icona: 'megafono', t: 'Bollettino del mattino pronto in quattro lingue', s: `20 cm di neve fresca in quota, ${TOT - 1} impianti su ${TOT} aperti. Lo mando a comuni, alberghi e scuole sci?`, b: 'Rivedi e manda', fai: () => { location.hash = 'u/comunica' } })
  const numeri = [['Primi ingressi oggi', num(3240), 'u/previsione', true], ['Persone salite', num(saliti), 'u/impianti'], ['Impianti aperti', `${aperti().length} su ${S.imp.length}`, 'u/impianti'], ['Richieste nuove', nuove.length, 'u/posta', true], ['Venduto oggi', euro(96400), 'u/oggi']]
  const max = Math.max(...ORE.map(o => o[1]))
  return h('div', {},
    h('div', { class: 'testa' }, h('div', {}, h('h1', {}, `${saluto}${CHI ? ', ' + CHI : ''}`), h('p', {}, dataBella(new Date(), { weekday: 'long', day: 'numeric', month: 'long' }) + ' · ' + COMPRENSORIO))),
    h('div', { class: 'numeri', id: 'numeri' }, numeri.map(([t, n, href, caldo]) => h('a', { class: 'numero' + (caldo ? ' caldo' : ''), href: '#' + href }, h('b', {}, n), h('span', {}, t)))),
    h('div', { class: 'due-col', style: { marginTop: '16px' } },
      h('div', {},
        h('div', { class: 'blocco', id: 'propone' }, h('div', { class: 'riga-t' }, h('h2', {}, ic('sparkle'), `L'IA propone (${proposte.length})`),
          bottoneIA('Com\'è andata ieri?', 'Ieri, in breve:\n· 5.880 primi ingressi, il 12% in più dello stesso giorno della stagione scorsa.\n· Il 61% degli skipass comprati online, il 4% in più della settimana prima.\n· Punta alle 9:10 alla cabinovia: 18 minuti di attesa per mezz\'ora.\n· 3 reclami, tutti sulla coda alla funivia nel pomeriggio.\n· Consiglio: aprire la seconda cassa a Pian del Lago dalle 8:45 nei giorni sopra le 5.000 persone.', 'ia-oggi', 'Il riassunto di ieri')),
          proposte.length ? h('div', { class: 'lista' }, proposte.map(p => h('div', { class: 'voce' }, h('span', { class: 'tondo' }, ic(p.icona)), h('div', { class: 't' }, h('b', {}, p.t), h('small', {}, p.s)), h('div', { class: 'azioni' }, h('button', { class: 'bot piccolo-b', type: 'button', onclick: p.fai }, ic('check'), p.b))))) : h('p', { class: 'vuoto' }, 'Tutto fatto per ora.'),
          h('div', { id: 'ia-oggi' })),
        h('div', { class: 'blocco' }, h('h2', {}, ic('grafico'), 'Ingressi per ora, oggi'), h('div', { class: 'barre', style: { gridTemplateColumns: `repeat(${ORE.length}, 1fr)` } }, ORE.map(([o, n]) => h('div', {}, h('em', {}, num(n)), h('i', { style: { height: Math.round(n / max * 120) + 'px' } }), h('small', {}, o + ':00')))))),
      h('div', {},
        h('div', { class: 'blocco' }, h('h2', {}, ic('sole'), 'Meteo e neve'), h('div', { class: 'meteo' }, [['-6°', 'In quota'], ['+1°', 'In paese'], ['20 cm', 'Neve fresca'], ['45 km/h', 'Vento in quota']].map(([b, s]) => h('div', {}, h('b', {}, b), h('span', {}, s))))),
        h('div', { class: 'blocco' }, h('div', { class: 'riga-t' }, h('h2', {}, ic('funivia'), 'Impianti adesso'), h('a', { class: 'quieto', href: '#u/impianti' }, 'Tutti')),
          h('div', {}, S.imp.slice(0, 5).map(i => rigaImpianto(i)))),
        h('div', { class: 'blocco' }, h('h2', {}, ic('euro'), 'Vendite per canale, oggi'), h('div', { class: 'orizz' }, [['Online', 61], ['Casse', 27], ['Alberghi e gruppi', 9], ['Telefono', 3]].map(([n, p]) => h('div', {}, h('span', {}, n), h('span', { class: 'b' }, h('i', { style: { width: p + '%' } })), h('b', {}, p + '%')))))))
  )
}
function rigaImpianto (i, pubblico = false) {
  const cl = i.stato === 'chiuso' ? 'no' : i.stato === 'rallentato' ? 'att' : ''
  return h('div', { class: 'imp' }, h('span', { class: 'semaforo ' + cl }),
    h('div', { class: 't' }, h('b', {}, i.nome), h('small', {}, i.stato === 'chiuso' ? (i.nota ?? 'Chiuso') : i.nota ? i.nota : [i.tipo, i.quota].filter(Boolean).join(' · '))),
    i.stato === 'chiuso' ? h('span', { class: 'pill no' }, 'chiuso') : h('span', { class: 'attesa' }, i.attesa ? `${i.attesa} min` : 'nessuna attesa'))
}

function pPosta () {
  const lista = [...S.richieste].sort((a, b) => (a.stato === 'nuova') === (b.stato === 'nuova') ? b.quando.localeCompare(a.quando) : a.stato === 'nuova' ? -1 : 1)
  const conta = t => S.richieste.filter(r => r.tipo === t && r.stato === 'nuova').length
  return h('div', {},
    h('div', { class: 'testa' }, h('div', {}, h('h1', {}, 'Richieste'), h('p', {}, 'Mail, modulo del sito e social in una casella, già divisi per tipo.'))),
    h('div', { class: 'chips', style: { marginBottom: '12px' } }, Object.entries(TIPI).filter(([k]) => S.richieste.some(r => r.tipo === k)).map(([k, n]) => h('span', { class: 'pill' }, `${n} ${conta(k) ? '· ' + conta(k) : ''}`))),
    h('div', { class: 'lista' }, lista.map(r => {
      const pronta = RISPOSTE[r.id] ?? (r.tipo === 'smarrito' ? `Buongiorno ${r.nome.split(' ')[0]}, grazie della segnalazione. Abbiamo un oggetto che corrisponde nel deposito della cabinovia di ${BORGO}: può passare a ritirarlo dalle 8:30 alle 16:30 con un documento.` : 'Grazie per averci scritto. Giriamo il suo messaggio al responsabile e le rispondiamo entro domani.')
      const dove = 'risp-' + r.id
      return h('div', { class: 'blocco', style: { marginTop: '10px', opacity: r.stato === 'fatta' ? '.6' : '1' } },
        h('div', { class: 'riga-t' }, h('div', { class: 'riga' }, h('span', { class: 'tondo' }, ic(r.icona)), h('div', {}, h('b', {}, r.nome), h('small', { class: 'piccolo', style: { display: 'block' } }, `${r.da} · ${tempoFa(r.quando)}`))),
          h('span', { class: 'pill ' + (r.stato === 'fatta' ? 'ok' : r.tipo === 'reclamo' ? 'no' : 't') }, r.stato === 'fatta' ? 'risposto' : TIPI[r.tipo])),
        h('p', { style: { margin: '4px 0 0' } }, r.testo),
        r.stato === 'fatta' ? null : h('div', { class: 'azioni', style: { justifyContent: 'flex-start', marginTop: '10px' } },
          bottoneIA('Prepara la risposta', pronta, dove, r.tipo === 'info' ? 'Risposta nella sua lingua' : 'Risposta da controllare'),
          h('button', { class: 'quieto', type: 'button', onclick: () => cambia(s => { s.richieste.find(x => x.id === r.id).stato = 'fatta'; avviso(`Risposta mandata a ${r.nome}.`) }) }, ic('paper-plane-right'), 'Manda')),
        h('div', { id: dove }))
    })))
}

function pPratiche () {
  return h('div', {},
    h('div', { class: 'testa' }, h('div', {}, h('h1', {}, 'Rimborsi e reclami'), h('p', {}, 'Ogni richiesta diventa una pratica con il suo stato, fino alla chiusura.'))),
    h('div', { class: 'colonne', style: { gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' } }, FASI_P.map((f, k) => h('div', { class: 'colonna' }, h('h3', {}, f, h('span', {}, S.pratiche.filter(p => p.fase === k).length)),
      S.pratiche.filter(p => p.fase === k).map(p => h('div', { class: 'tratt' }, h('b', {}, p.nome), h('small', { class: 'piccolo', style: { display: 'block' } }, p.cosa),
        k < 2 ? h('div', { class: 'azioni', style: { marginTop: '8px' } }, h('button', { class: 'quieto', type: 'button', onclick: () => cambia(s => { s.pratiche.find(x => x.id === p.id).fase++; avviso(k === 0 ? `Pratica di ${p.nome} presa in carico.` : `Pratica di ${p.nome} chiusa: buono e mail di conferma partiti.`) }) }, k === 0 ? 'Prendi in carico' : 'Chiudi', ic('arrow-right'))) : h('span', { class: 'pill ok', style: { marginTop: '8px' } }, ic('check'), 'chiusa')))))),
    h('div', { class: 'blocco', id: 'reclami' }, h('div', { class: 'riga-t' }, h('h2', {}, ic('sparkle'), 'Di cosa si lamentano'), bottoneIA('Riassumi il mese', 'Novembre e prime settimane di dicembre, 41 reclami:\n· 46% code e attese senza avviso (quasi tutti alla funivia, nel pomeriggio)\n· 22% impianti chiusi per vento con skipass già comprato\n· 15% parcheggi pieni a ' + BORGO + '\n· 17% altro (noleggio, rifugi, segnaletica)\nLa cosa che li ridurrebbe di più: avvisare subito di rallentamenti e chiusure sulla pagina pubblica e a chi ha comprato online.', 'ia-recl', 'Riassunto dei reclami')), h('div', { id: 'ia-recl' })))
}

function pGruppi () {
  return h('div', {},
    h('div', { class: 'testa' }, h('div', {}, h('h1', {}, 'Gruppi e convenzioni'), h('p', {}, 'Alberghi, scuole sci e gruppi chiedono gli skipass da un modulo; l\'ufficio conferma.'))),
    h('div', { class: 'lista' }, S.gruppi.map(g => h('div', { class: 'voce' }, h('span', { class: 'tondo' }, ic('albergo')), h('div', { class: 't' }, h('b', {}, g.nome), h('small', {}, g.cosa)),
      g.stato === 'confermato' ? h('span', { class: 'pill ok' }, ic('check'), 'confermato') : h('button', { class: 'bot piccolo-b', type: 'button', onclick: () => cambia(s => { s.gruppi.find(x => x.id === g.id).stato = 'confermato'; avviso(`Confermato: a ${g.nome} è partito il riepilogo con nomi, date e ritiro.`) }) }, ic('check'), 'Conferma')))),
    h('div', { class: 'blocco' }, h('h2', {}, ic('lingua'), 'Il modulo che vedono gli alberghi'), h('div', { class: 'modulo' },
      h('input', { class: 'casella', value: 'Hotel Stella Alpina', 'aria-label': 'Struttura' }), h('div', { class: 'riga' }, h('input', { class: 'casella', value: '24 persone', 'aria-label': 'Persone' }), h('input', { class: 'casella', value: '15-17 gennaio', 'aria-label': 'Date' })),
      h('button', { class: 'quieto', type: 'button', onclick: () => avviso('Esempio: la richiesta arriva nelle Richieste dell\'ufficio.') }, ic('paper-plane-right'), 'Manda la richiesta'))))
}

function pStagionali () {
  return h('div', {},
    h('div', { class: 'testa' }, h('div', {}, h('h1', {}, 'Stagionali'), h('p', {}, 'Candidature, documenti, contratti e scadenze di corsi e patentini.'))),
    h('div', { class: 'numeri quattro' }, [['In servizio', S.stagionali.filter(x => x.fase === 'In servizio').length], ['Da assumere', S.stagionali.filter(x => x.fase !== 'In servizio').length], ['Documenti mancanti', S.stagionali.filter(x => x.manca).length], ['Alloggi da assegnare', 1]].map(([t, n]) => h('div', { class: 'numero' }, h('b', {}, n), h('span', {}, t)))),
    h('div', { class: 'blocco' }, h('h2', {}, ic('persone'), 'Persone'), h('div', { class: 'lista' }, S.stagionali.map(x => h('div', { class: 'voce' }, h('span', { class: 'tondo' }, ic('casco')), h('div', { class: 't' }, h('b', {}, `${x.nome} · ${x.ruolo}`), h('small', {}, x.manca ? `Manca: ${x.manca}` : 'Tutto in ordine')),
      x.manca ? h('button', { class: 'quieto', type: 'button', onclick: () => cambia(s => { s.stagionali.find(y => y.id === x.id).manca = null; avviso(`Promemoria mandato a ${x.nome}.`) }) }, ic('bell'), 'Ricorda') : h('span', { class: 'pill ok' }, x.fase))))))
}

function pPrevisione () {
  const max = Math.max(...PREVISIONE.map(p => p.n))
  return h('div', {},
    h('div', { class: 'testa' }, h('div', {}, h('h1', {}, 'Affluenza dei prossimi giorni'), h('p', {}, 'Stima dallo storico, dal meteo, dalle festività e dagli skipass già venduti online.'))),
    h('div', { class: 'blocco', style: { marginTop: 0 } }, h('h2', {}, ic('clessidra'), 'Persone attese'), h('div', { class: 'barre', style: { gridTemplateColumns: 'repeat(7, 1fr)' } }, PREVISIONE.map(p => h('div', {}, h('em', {}, num(p.n)), h('i', { style: { height: Math.round(p.n / max * 120) + 'px' } }), h('small', {}, dataBella(p.d, { weekday: 'short', day: 'numeric' })))))),
    h('div', { class: 'blocco' }, h('h2', {}, ic('persone'), 'Casse e personale suggeriti'), h('div', { class: 'lista' }, PREVISIONE.map(p => h('div', { class: 'voce' }, h('span', { class: 'tondo' }, ic(p.fest ? 'persone' : 'clock')), h('div', { class: 't' }, h('b', {}, dataBella(p.d, { weekday: 'long', day: 'numeric', month: 'long' })), h('small', {}, `${num(p.n)} persone attese · ${p.casse} casse${p.n > 5000 ? ' · 2 persone in più alla cabinovia dalle 8:30' : ''}`)), h('span', { class: 'pill ' + (p.n > 5000 ? 'att' : '') }, p.n > 5000 ? 'giornata piena' : 'normale'))))),
    h('div', { class: 'blocco' }, h('div', { class: 'riga-t' }, h('h2', {}, ic('sparkle'), 'Perché questi numeri'), bottoneIA('Spiegami sabato', 'Sabato è la stima più alta della settimana:\n· sabato scorso, con meteo simile, 5.940 primi ingressi\n· sole previsto dopo la nevicata di oggi: di solito +8%\n· già venduti online 1.620 giornalieri per sabato, il 20% in più di sabato scorso a questa distanza\n· nessuna gara o chiusura in programma\nMargine di errore normale: più o meno 10%.', 'ia-prev', 'La stima di sabato')), h('div', { id: 'ia-prev' })))
}

const BOLLETTINO = {
  it: `Buongiorno da ${BREVE}. Stanotte 20 cm di neve fresca sopra i 2.000 metri. Aperti ${TOT - 1} impianti su ${TOT}: ${NOMI.it[0]} resta chiusa per vento, ${NOMI.it[1]} va a velocità ridotta. Piste battute, sole dal pomeriggio. Online lo skipass costa meno che in cassa.`,
  en: `Good morning from ${BREVE}. 20 cm of fresh snow above 2,000 m overnight. ${TOT - 1} of ${TOT} lifts open: ${NOMI.en[0]} is closed due to wind, ${NOMI.en[1]} runs at reduced speed. Groomed slopes, sunshine in the afternoon. Ski passes are cheaper online.`,
  fr: `Bonjour de ${BREVE}. Cette nuit, 20 cm de neige fraîche au-dessus de 2 000 m. ${TOT - 1} remontées sur ${TOT} ouvertes : ${NOMI.fr[0]} est fermé à cause du vent, ${NOMI.fr[1]} tourne au ralenti. Pistes damées, soleil l'après-midi. Le forfait est moins cher en ligne.`,
  de: `Guten Morgen aus ${BREVE}. Über Nacht 20 cm Neuschnee oberhalb von 2.000 m. ${TOT - 1} von ${TOT} Anlagen offen: ${NOMI.de[0]} ist wegen Wind geschlossen, ${NOMI.de[1]} fährt langsamer. Präparierte Pisten, nachmittags Sonne. Online ist der Skipass günstiger.`
}
const LINGUE = { it: 'Italiano', en: 'English', fr: 'Français', de: 'Deutsch' }
function pComunica () {
  return h('div', {},
    h('div', { class: 'testa' }, h('div', {}, h('h1', {}, 'Comunicazione'), h('p', {}, 'Il bollettino del mattino, i post e il riepilogo per il territorio, scritti dai dati della giornata.'))),
    h('div', { class: 'blocco', id: 'bollettino', style: { marginTop: 0 } }, h('div', { class: 'riga-t' }, h('h2', {}, ic('megafono'), 'Bollettino del mattino'),
      h('div', { class: 'chips stretti' }, Object.entries(LINGUE).map(([k, n]) => h('button', { class: 'chip', type: 'button', 'aria-pressed': String(S.lingua === k), onclick: () => cambia(s => { s.lingua = k }) }, n)))),
      h('p', { style: { margin: '0 0 12px', lineHeight: 1.55 } }, BOLLETTINO[S.lingua]),
      h('div', { class: 'azioni', style: { justifyContent: 'flex-start' } },
        S.fatte.bollettino ? h('span', { class: 'pill ok' }, ic('check'), 'Mandato a 46 destinatari') : h('button', { class: 'bot piccolo-b', type: 'button', onclick: () => cambia(s => { s.fatte.bollettino = true; avviso('Bollettino mandato a 3 comuni, 31 alberghi, 4 scuole sci e 8 noleggi.') }) }, ic('paper-plane-right'), 'Manda a comuni, alberghi e scuole sci'),
        h('button', { class: 'quieto', type: 'button', onclick: () => avviso('Il bollettino è già sul sito e nella pagina «Oggi in montagna».') }, ic('arrow-square-out'), 'Mettilo sul sito'))),
    h('div', { class: 'blocco', id: 'post' }, h('div', { class: 'riga-t' }, h('h2', {}, ic('sparkle'), 'Post e newsletter'), bottoneIA('Idee per i prossimi 3 post', `1. Oggi, ore 11: «20 cm di neve fresca e sole dal pomeriggio» con la foto della webcam del ${NOMI.webcam}. Instagram e Facebook.\n2. Giovedì: «Sabato si scia meno in coda se arrivate prima delle 8:45 o dopo le 11» con il grafico degli ingressi per ora.\n3. Domenica sera: newsletter «La settimana a ${BREVE}» a chi ha dato il consenso, con gli eventi e il bollettino della settimana.`, 'ia-post', 'Idee per i social')), h('div', { id: 'ia-post' })),
    h('div', { class: 'blocco' }, h('h2', {}, ic('bell'), 'Avvisi a chi ha comprato online'), h('p', { class: 'piccolo', style: { marginTop: 0 } }, 'Solo a chi ha dato il consenso, con il telefono o la mail lasciati all\'acquisto.'),
      h('div', { class: 'lista' }, [['vento', 'Chiusure e rallentamenti per vento', 'Appena un impianto si ferma o rallenta'], ['ultima', 'Ultima corsa', 'Alle 16:15, a chi è ancora in quota'], ['meteo', 'Cambio del meteo', 'Se arriva nebbia o neve forte']].map(([k, t, s]) => h('div', { class: 'voce' }, h('span', { class: 'tondo' }, ic('bell')), h('div', { class: 't' }, h('b', {}, t), h('small', {}, s)),
        h('button', { class: 'chip', type: 'button', 'aria-pressed': String(!!S.avvisi[k]), onclick: () => cambia(s => { s.avvisi[k] = !s.avvisi[k] }) }, S.avvisi[k] ? 'Acceso' : 'Spento'))))))
}

function pEnergia () {
  const max = Math.max(...CONSUMI.map(c => c[1]))
  return h('div', {},
    h('div', { class: 'testa' }, h('div', {}, h('h1', {}, 'Energia e fornitori'), h('p', {}, 'Consumi per impianto e per l\'innevamento, e gli acquisti con le loro scadenze.'))),
    h('div', { class: 'due-col' },
      h('div', { class: 'blocco', style: { marginTop: 0 } }, h('h2', {}, ic('foglia'), 'Consumi della settimana (MWh)'), h('div', { class: 'orizz' }, CONSUMI.map(([n, v]) => h('div', {}, h('span', {}, n), h('span', { class: 'b' }, h('i', { style: { width: Math.round(v / max * 100) + '%' } })), h('b', {}, v)))),
        h('div', { class: 'azioni', style: { justifyContent: 'flex-start', marginTop: '12px' } }, bottoneIA('Rapporto di fine stagione', 'Rapporto ambientale, bozza:\n· Energia totale della stagione: 4.120 MWh, il 6% in meno della scorsa a parità di giorni aperti.\n· L\'innevamento pesa per il 52%: le notti sotto i -4° hanno reso il 18% in più per metro cubo d\'acqua.\n· Proposta: spostare l\'innevamento delle piste basse nelle notti più fredde segnalate dal meteo.\nI numeri vengono dalle letture dei contatori e dalle fatture.', 'ia-energia', 'Rapporto ambientale')), h('div', { id: 'ia-energia' })),
      h('div', { class: 'blocco', id: 'fornitori', style: { marginTop: 0 } }, h('h2', {}, ic('ricevuta'), 'Acquisti e scadenze'), h('div', { class: 'lista' }, FORNITORI.map(f => h('div', { class: 'voce' }, h('span', { class: 'tondo' }, ic('ricevuta')), h('div', { class: 't' }, h('b', {}, f.nome), h('small', {}, f.cosa)), h('span', { class: 'pill ' + (f.stato === 'da pagare' ? 'att' : '') }, f.stato)))))))
}

function pImpianti () {
  return h('div', {},
    h('div', { class: 'testa' }, h('div', {}, h('h1', {}, 'Impianti'), h('p', {}, 'Lo stato di ogni impianto. Cambiandolo qui cambia anche la pagina del pubblico e il giro consigliato.'))),
    h('div', { class: 'blocco', id: 'stato', style: { marginTop: 0 } }, h('h2', {}, ic('funivia'), 'Stato adesso'),
      S.imp.map(i => h('div', { class: 'imp' }, h('span', { class: 'semaforo ' + (i.stato === 'chiuso' ? 'no' : i.stato === 'rallentato' ? 'att' : '') }), h('div', { class: 't' }, h('b', {}, i.nome), h('small', {}, [i.tipo, `${num(i.saliti)} persone salite oggi`].filter(Boolean).join(' · '))),
        h('div', { class: 'chips stretti' }, ['aperto', 'rallentato', 'chiuso'].map(st => h('button', { class: 'chip', type: 'button', 'aria-pressed': String(i.stato === st), onclick: () => cambia(s => { const x = s.imp.find(y => y.id === i.id); x.stato = st; x.nota = st === 'chiuso' ? 'Chiuso dall\'ufficio' : st === 'rallentato' ? 'Velocità ridotta' : null; x.attesa = st === 'chiuso' ? 0 : st === 'rallentato' ? Math.max(10, x.attesa) : Math.min(x.attesa, 6); avviso(`${i.nome}: ${st}. Aggiornato anche per il pubblico.`) }) }, st)))))),
    casellaImpianti())
}

// ---------- la proposta: si compone con le idee scelte ----------
// Marco 1-12: «la proposta deve essere molto diretta: ve lo installiamo in quanto, cosa serve ecc.»
const SERVE = {
  cruscotto: 'I rapporti di vendita che già scaricate', posta: 'L\'inoltro della casella informazioni', pratiche: 'Le vostre regole per rimborsi e buoni',
  gruppi: 'Convenzioni e listini per i gruppi', stagionali: 'L\'elenco dei ruoli e i moduli che usate', previsione: 'Lo storico delle vendite delle ultime stagioni',
  bollettino: 'A chi mandate il bollettino oggi', social: 'L\'accesso alle pagine social', energia: 'Letture dei contatori e fatture dell\'energia',
  montagna: 'Un collegamento dal vostro sito', attese: 'I passaggi ai tornelli, dal vostro fornitore', assistente: 'Le domande frequenti e le vostre risposte',
  giro: 'Piste e impianti di ogni giro', avvisi: 'Il consenso agli avvisi nell\'acquisto online', smarriti: 'Dove tenete gli oggetti trovati',
  parere: 'Dove mettere il codice QR', app: 'Logo, colori e i testi del vostro sito', impianti: 'Un incontro con il direttore di esercizio'
}
function pProposta () {
  const scelte = ideeScelte()
  const per = f => scelte.filter(p => p.fase === f)
  const fasi = [
    { n: 1, t: 'Partenza: uffici e app', s: 'Poi una prova in stagione, accanto a come lavorate oggi.', idee: per(1) },
    { n: 2, t: 'Il pubblico completo', quando: '2-3 mesi dopo la prova', s: 'Anche su WhatsApp, giro consigliato, gruppi e fornitori.', idee: per(2) },
    { n: 3, t: 'Con i dati di vendita e tornelli', quando: '2-3 mesi da quando il fornitore apre i dati', s: 'Numeri in tempo reale, attese, previsioni, avvisi.', idee: per(3) },
    { n: 4, t: 'Gli impianti', quando: 'Da decidere insieme', s: 'Su due o tre impianti, con il direttore di esercizio.', idee: per(4) }
  ].filter(f => f.idee.length)
  const tutte = fasi.length ? fasi : [{ n: 1, t: 'Partenza: uffici e app', s: 'Segnate con la V le idee nella guida e qui compare la vostra proposta.', idee: [] }]
  return h('div', {},
    h('div', { class: 'testa' }, h('div', {}, h('h1', {}, 'Se vi interessa, ve lo installiamo noi'), h('p', {}, scelte.length ? `Con le ${scelte.length} idee che avete segnato con la V.` : 'Segnate con la V le idee nella guida: la proposta si compone da sola.'))),
    h('div', { class: 'numeri' }, [['Mezza giornata', 'di incontro per cominciare'], ['Niente', 'da installare sui computer'], ['1 persona', 'di riferimento da parte vostra']].map(([n, t]) => h('div', { class: 'numero' }, h('b', {}, n), h('span', {}, t)))),
    h('div', { class: 'fasi-p', id: 'fasi', style: { marginTop: '16px' } }, tutte.map(f => h('div', { class: 'fase-p' },
      h('header', {}, h('span', { class: 'num' }, f.n), h('b', {}, f.t), ),
      h('small', { class: 'piccolo' }, f.s),
      f.idee.length ? h('div', { class: 'due-col serve' },
        h('div', {}, h('small', { class: 'sopra' }, 'Cosa vi installiamo'), h('ul', {}, f.idee.map(p => h('li', {}, p.t)))),
        h('div', {}, h('small', { class: 'sopra' }, 'Cosa ci serve da voi'), h('ul', {}, f.idee.map(p => SERVE[p.idea]).filter(Boolean).map(t => h('li', {}, t))))) : null))),
    h('div', { class: 'blocco', id: 'semplice' }, h('h2', {}, ic('check-circle'), 'Perché per noi è semplice'), h('div', { class: 'lista' }, [
      ['La base è già pronta', 'Non scriviamo un programma da zero: lo adattiamo alle vostre regole, ai vostri testi e ai vostri impianti.'],
      ['Si collega a quello che avete', 'Casella mail, sito e social si collegano in pochi minuti; i vostri sistemi restano come sono.'],
      ['Niente da installare', 'Si apre dal browser, sul computer, sul tablet e sul telefono.']].map(([t, s]) => h('div', { class: 'voce' }, h('span', { class: 'tondo' }, ic('check')), h('div', { class: 't' }, h('b', {}, t), h('small', {}, s)), h('span'))))),
    h('div', { class: 'due-col' },
      h('div', { class: 'blocco', id: 'installa' }, h('h2', {}, ic('target'), 'Come andiamo avanti'), h('ol', { class: 'passi-i' },
        h('li', {}, h('div', {}, h('b', {}, 'Incontro e materiali'), h('span', {}, 'Mezza giornata da voi per vedere come lavorate; poi raccogliamo regole, testi e accessi.'))),
        h('li', {}, h('div', {}, h('b', {}, 'Installazione, prove e formazione'), h('span', {}, 'Prepariamo tutto, lo proviamo con voi e lo correggiamo; un\'ora di formazione per ufficio, in presenza.'))),
        h('li', {}, h('div', {}, h('b', {}, 'Prova in stagione'), h('span', {}, 'Siamo raggiungibili ogni giorno. A metà e alla fine guardiamo insieme i numeri.'))),
        h('li', {}, h('div', {}, h('b', {}, 'Poi decidete voi'), h('span', {}, 'Se è servita, passiamo alle fasi successive. Se no, finisce lì.'))))),
      h('div', { class: 'blocco' }, h('h2', {}, ic('check-circle'), 'Da parte vostra, sempre'), h('div', { class: 'lista' }, [
        ['Una persona di riferimento', 'Un\'ora alla settimana durante la prova.'],
        ['Gli accessi', 'La casella informazioni, il sito, i social: li collegate voi, noi vi guidiamo.'],
        ['Le vostre regole e i vostri testi', 'Rimborsi, listini, risposte frequenti: quello che usate già.'],
        ['Una firma', 'Contratto e nomina per i dati personali: li prepariamo noi.']].map(([t, s]) => h('div', { class: 'voce' }, h('span', { class: 'tondo' }, ic('check')), h('div', { class: 't' }, h('b', {}, t), h('small', {}, s)), h('span')))))),
    h('div', { class: 'blocco' }, h('h2', {}, ic('sparkle'), 'Le regole che teniamo'), h('div', { class: 'lista' }, [
      ['Niente cambia nei vostri sistemi', 'Biglietteria, tornelli, prezzi e impianti restano come sono.'],
      ['I dati restano vostri', 'Su server in Europa, esportabili quando volete.'],
      ['Decide sempre una persona', 'L\'IA prepara risposte e bozze; le manda chi lavora in ufficio.']].map(([t, s]) => h('div', { class: 'voce' }, h('span', { class: 'tondo' }, ic('check')), h('div', { class: 't' }, h('b', {}, t), h('small', {}, s)), h('span')))))
  )
}

// ======================================================================
// IL PUBBLICO
// ======================================================================
function pubblico (pag) {
  document.body.classList.add('lato-clienti')
  const SCHEDE = [['montagna', 'Oggi', 'monte'], ['assistente', 'Chiedi', 'chat'], ['giro', 'Il giro', 'mappa'], ['smarriti', 'Smarriti', 'borsa'], ['parere', 'Parere', 'stella']]
  const P = { montagna: cMontagna, assistente: cAssistente, giro: cGiro, smarriti: cSmarriti, parere: cParere }
  return h('div', {}, striscia('p'), h('div', { class: 'cliente-app' },
    h('div', { class: 'cliente-testa' }, logo(), h('div', {}, h('b', {}, COMPRENSORIO), h('small', {}, `L'app di ${BREVE} · collegata all'ufficio`))),
    h('section', { class: 'card pagina' }, (P[pag] ?? cMontagna)()),
    h('nav', { class: 'schede-c', 'aria-label': 'Sezioni' }, SCHEDE.map(([id, n, i]) => h('a', { href: '#p/' + id, 'aria-current': pag === id ? 'page' : null }, ic(i), n)))))
}
function disegnoMonte () {
  const d = h('div', { class: 'monte' })
  const col = st => st === 'chiuso' ? '#ffb0b8' : st === 'rallentato' ? '#ffd59a' : '#9ff0c2'
  const linee = [['c1', 40, 200, 150, 140], ['c2', 150, 140, 270, 52], ['c3', 120, 175, 200, 120], ['c4', 160, 150, 240, 100], ['c6', 240, 100, 300, 64], ['c5', 180, 160, 230, 130]]
  d.innerHTML = `<svg viewBox="0 0 360 220" aria-hidden="true"><defs><linearGradient id="cielo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b3d66"/><stop offset="1" stop-color="#7fa8d8"/></linearGradient></defs><rect width="360" height="220" fill="url(#cielo)"/><path d="M0 220 L70 120 L120 150 L200 60 L270 40 L330 90 L360 80 V220 Z" fill="#e9f1ff"/><path d="M200 60 L270 40 L330 90 L300 100 L250 70 Z" fill="#fff"/><path d="M0 220 L60 170 L140 190 L220 160 L360 200 V220 Z" fill="#cfdcf2"/>${linee.map(([id, x1, y1, x2, y2]) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col(imp(id)?.stato)}" stroke-width="3" stroke-linecap="round"/><circle cx="${x2}" cy="${y2}" r="4" fill="${col(imp(id)?.stato)}"/>`).join('')}</svg>`
  return d
}
function cMontagna () {
  const lenta = S.imp.filter(i => i.stato !== 'aperto')
  return h('div', {},
    h('h1', { style: { fontSize: '26px' } }, 'Oggi in montagna'),
    h('p', { class: 'piccolo', style: { margin: '4px 0 14px' } }, dataBella(new Date(), { weekday: 'long', day: 'numeric', month: 'long' }) + ` · aperti ${aperti().length} impianti su ${S.imp.length}`),
    disegnoMonte(),
    S.fatte.avvisoVento || lenta.length ? h('div', { class: 'spiega', id: 'avvisi' }, h('span', { class: 'tondo' }, ic('vento')), h('div', {}, h('b', {}, 'Avviso'), h('p', {}, lenta.map(i => `${i.nome}: ${i.stato === 'chiuso' ? 'chiusa' : 'velocità ridotta, ' + i.attesa + ' minuti di attesa'}.`).join(' ') + ' Consigliata ' + (PER === 'monterosa' ? 'la cabinovia ' : 'la ') + NOMI.alt + '.'), h('small', {}, 'Chi ha comprato online e ha dato il consenso riceve l\'avviso anche sul telefono.'))) : null,
    h('div', { class: 'meteo' }, [['-6°', 'In quota'], ['20 cm', 'Neve fresca'], ['45 km/h', 'Vento'], ['16:15', 'Ultima corsa']].map(([b, s]) => h('div', {}, h('b', {}, b), h('span', {}, s)))),
    h('div', { class: 'blocco', id: 'attese' }, h('h2', {}, ic('clock'), 'Impianti e attese stimate'), S.imp.map(i => rigaImpianto(i, true))),
    // Marco 1-12: «metti anche un'integrazione diretta con l'applicazione… no, quella che gli creiamo»: il lato pubblico È la loro app,
    // fatta da noi, collegata direttamente all'ufficio. Lo skipass resta nel loro negozio online e in key2ski (SKIDATA)
    h('div', { class: 'blocco', id: 'app-integrazione' }, h('h2', {}, ic('device-mobile'), `L'app di ${BREVE}, collegata all'ufficio`),
      h('p', { class: 'piccolo', style: { margin: '0 0 10px' } }, 'Questa è l\'app che vi creiamo, con il vostro logo e i vostri colori. Parla direttamente con l\'ufficio: niente da copiare a mano.'),
      h('div', { class: 'due-col serve' },
        h('div', {}, h('small', { class: 'sopra' }, 'Dall\'ufficio all\'app, subito'), h('ul', {}, ['Stato degli impianti e attese', 'Avvisi di vento, chiusure e ultima corsa', 'Il bollettino del mattino', 'Il giro consigliato che cambia da solo'].map(t => h('li', {}, t)))),
        h('div', {}, h('small', { class: 'sopra' }, 'Dall\'app all\'ufficio, subito'), h('ul', {}, ['Le domande all\'assistente che servono a una persona', 'Gli oggetti smarriti', 'Il parere a fine giornata'].map(t => h('li', {}, t))))),
      h('div', { class: 'azioni', style: { justifyContent: 'flex-start', flexWrap: 'wrap', marginTop: '10px' } },
        h('button', { class: 'bot', type: 'button', onclick: () => avviso('Si installa dal telefono con un tocco, senza passare dagli store. Se volete, la mettiamo anche negli store.') }, ic('download-simple'), 'Installa l\'app'),
        h('a', { class: 'quieto', href: '#u/impianti' }, ic('arrows-clockwise'), 'Provate: cambiate un impianto in ufficio'),
        h('button', { class: 'quieto', type: 'button', onclick: () => avviso('Si apre il vostro negozio online, già sul giorno scelto. Lo skipass sul telefono resta quello di oggi.') }, ic('arrow-square-out'), 'Compra lo skipass'))),
    h('div', { class: 'azioni', style: { justifyContent: 'flex-start', marginTop: '14px' } }, h('a', { class: 'bot', href: '#p/giro' }, ic('mappa'), 'Il giro consigliato per me'), h('a', { class: 'quieto', href: '#p/assistente' }, ic('chat'), 'Fai una domanda')))
}
// l'assistente: domande pronte nelle quattro lingue, risposte dai dati della demo
const DOMANDE = {
  it: [['aperto', 'Cosa è aperto adesso?'], ['bimbi', 'Quanto paga un bambino di 6 anni?'], ['telefono', 'Posso avere lo skipass sul telefono?'], ['arrivo', 'Dove parcheggio a ' + BORGO + '?']],
  en: [['aperto', 'What is open right now?'], ['bimbi', 'How much for a 6-year-old?'], ['telefono', 'Can I have the ski pass on my phone?'], ['arrivo', 'Where do I park in ' + BORGO + '?']],
  fr: [['aperto', 'Qu\'est-ce qui est ouvert maintenant ?'], ['bimbi', 'Combien pour un enfant de 6 ans ?'], ['telefono', 'Puis-je avoir le forfait sur mon téléphone ?'], ['arrivo', 'Où me garer à ' + BORGO + ' ?']],
  de: [['aperto', 'Was ist gerade offen?'], ['bimbi', 'Was zahlt ein 6-jähriges Kind?'], ['telefono', 'Kann ich den Skipass aufs Handy laden?'], ['arrivo', 'Wo parke ich in ' + BORGO + '?']]
}
function risposta (k, l) {
  const chiusi = S.imp.filter(i => i.stato === 'chiuso').map(i => i.nome), lenti = S.imp.filter(i => i.stato === 'rallentato').map(i => i.nome)
  const R = {
    it: { aperto: `Adesso sono aperti ${aperti().length} impianti su ${S.imp.length}.${chiusi.length ? ' Chiusi: ' + chiusi.join(', ') + '.' : ''}${lenti.length ? ' Rallentati: ' + lenti.join(', ') + '.' : ''} L'attesa più breve in quota è ${PER === 'monterosa' ? 'ad Alpe Ciarcerio' : 'alla Seggiovia Lago Verde'}.`, bimbi: 'Sotto gli 8 anni, con un adulto pagante, il bambino scia gratis: serve solo la tessera, che si ritira alla cassa.', telefono: 'Sì: lo compri online e lo attivi sul telefono, poi passi ai tornelli con il telefono in tasca. Sotto gli 8 anni serve la tessera.', arrivo: 'Il parcheggio grande è accanto alla cabinovia di ' + BORGO + '. Il sabato si riempie verso le 9:15: c\'è la navetta gratuita dal parcheggio del paese ogni 15 minuti.' },
    en: { aperto: `${aperti().length} of ${S.imp.length} lifts are open now.${chiusi.length ? ' Closed: ' + chiusi.join(', ') + '.' : ''}${lenti.length ? ' Reduced speed: ' + lenti.join(', ') + '.' : ''} The shortest wait up high is at the ${NOMI.breveEn}.`, bimbi: 'Children under 8 ski free with a paying adult: they only need a keycard from the ticket office.', telefono: 'Yes: buy it online, activate it on your phone and go through the gates with the phone in your pocket. Children under 8 need a keycard.', arrivo: 'The main car park is next to the ' + BORGO + ' gondola. On Saturdays it fills up around 9:15: a free shuttle runs from the village car park every 15 minutes.' },
    fr: { aperto: `${aperti().length} remontées sur ${S.imp.length} sont ouvertes.${chiusi.length ? ' Fermées : ' + chiusi.join(', ') + '.' : ''}${lenti.length ? ' Au ralenti : ' + lenti.join(', ') + '.' : ''} L'attente la plus courte en altitude est ${NOMI.breveFr}.`, bimbi: 'Les enfants de moins de 8 ans skient gratuitement avec un adulte payant : il suffit de retirer la carte à la caisse.', telefono: 'Oui : achetez-le en ligne, activez-le sur le téléphone et passez les portillons avec le téléphone en poche. Moins de 8 ans : carte nécessaire.', arrivo: 'Le grand parking est à côté de la télécabine de ' + BORGO + '. Le samedi il est complet vers 9h15 : navette gratuite depuis le parking du village toutes les 15 minutes.' },
    de: { aperto: `Gerade sind ${aperti().length} von ${S.imp.length} Anlagen offen.${chiusi.length ? ' Geschlossen: ' + chiusi.join(', ') + '.' : ''}${lenti.length ? ' Langsamer: ' + lenti.join(', ') + '.' : ''} Die kürzeste Wartezeit oben gibt es ${PER === 'monterosa' ? 'an der Anlage Alpe Ciarcerio' : 'am Sessellift Lago Verde'}.`, bimbi: 'Kinder unter 8 Jahren fahren mit einem zahlenden Erwachsenen gratis: Sie brauchen nur eine Keycard von der Kasse.', telefono: 'Ja: online kaufen, auf dem Handy aktivieren und mit dem Handy in der Tasche durch das Drehkreuz. Unter 8 Jahren braucht es eine Keycard.', arrivo: 'Der große Parkplatz liegt neben der Kabinenbahn ' + BORGO + '. Samstags ist er gegen 9:15 voll: Gratis-Shuttle vom Dorfparkplatz alle 15 Minuten.' }
  }
  return R[l][k]
}
function cAssistente () {
  const l = S.lingua ?? 'it'
  const chiedi = (k, testo) => cambia(s => { s.chat.push({ mio: true, testo }, { mio: false, testo: risposta(k, l) }) })
  return h('div', {},
    h('h1', { style: { fontSize: '26px' } }, `Chiedi a ${BREVE}`),
    h('p', { class: 'piccolo', style: { margin: '4px 0 10px' } }, 'Risponde un assistente con intelligenza artificiale, in quattro lingue, con i dati di oggi. Per tutto il resto c\'è una persona dell\'ufficio.'),
    h('div', { class: 'chips stretti' }, Object.entries(LINGUE).map(([k, n]) => h('button', { class: 'chip', type: 'button', 'aria-pressed': String(l === k), onclick: () => cambia(s => { s.lingua = k }) }, n))),
    h('div', { class: 'domande', id: 'domande' }, DOMANDE[l].map(([k, t]) => h('button', { class: 'quieto', type: 'button', onclick: () => chiedi(k, t) }, t))),
    h('div', { class: 'chat' }, S.chat.length ? S.chat.map(m => h('div', { class: 'msg' + (m.mio ? ' mio' : '') }, m.testo)) : h('p', { class: 'vuoto' }, 'Toccate una domanda qui sopra.')),
    h('div', { class: 'azioni', style: { justifyContent: 'flex-start', marginTop: '10px' } }, h('button', { class: 'quieto', type: 'button', onclick: () => avviso('La conversazione passa a una persona dell\'ufficio, che risponde qui o su WhatsApp.') }, ic('persone'), 'Parla con una persona'), S.chat.length ? h('button', { class: 'quieto', type: 'button', onclick: () => cambia(s => { s.chat = [] }) }, ic('trash'), 'Svuota') : null))
}
function cGiro () {
  const LIV = ['principiante', 'facile', 'medio', 'esperto']
  const adatti = GIRI.filter(g => LIV.indexOf(g.livello) <= LIV.indexOf(S.livello) && g.ore <= S.oreGiro)
  const ok = g => g.imp.every(id => imp(id)?.stato !== 'chiuso')
  const scelto = adatti.filter(ok).sort((a, b) => LIV.indexOf(b.livello) - LIV.indexOf(a.livello) || b.ore - a.ore)[0]
  const scartati = adatti.filter(g => !ok(g))
  return h('div', {},
    h('h1', { style: { fontSize: '26px' } }, 'Il giro consigliato'),
    h('p', { class: 'piccolo', style: { margin: '4px 0 12px' } }, 'Ditemi come sciate e quanto tempo avete: scelgo il giro con gli impianti aperti adesso.'),
    h('div', { class: 'chips', id: 'livello' }, LIV.map(x => h('button', { class: 'chip', type: 'button', 'aria-pressed': String(S.livello === x), onclick: () => cambia(s => { s.livello = x }) }, x))),
    h('div', { class: 'chips', style: { marginTop: '8px' } }, [1, 2, 3, 4].map(o => h('button', { class: 'chip', type: 'button', 'aria-pressed': String(S.oreGiro === o), onclick: () => cambia(s => { s.oreGiro = o }) }, o === 1 ? '1 ora' : `${o} ore`))),
    scelto ? h('div', { class: 'blocco' }, h('h2', {}, ic('mappa'), scelto.nome), h('p', { style: { margin: '0 0 8px' } }, scelto.s), h('small', { class: 'piccolo' }, scelto.piste),
      h('div', { class: 'lista', style: { marginTop: '8px' } }, scelto.imp.map(id => rigaImpianto(imp(id), true)))) : h('div', { class: 'blocco' }, h('p', { class: 'vuoto' }, 'Nessun giro adatto con gli impianti aperti adesso: provate con più tempo o un altro livello.')),
    scartati.length ? h('p', { class: 'piccolo', style: { marginTop: '10px' } }, `Oggi non consigliato: ${scartati.map(g => g.nome).join(', ')}, perché passa da un impianto chiuso.`) : null)
}
function cSmarriti () {
  const nome = h('input', { class: 'casella', placeholder: 'Il vostro nome', value: 'Giulia Rosset', 'aria-label': 'Nome' })
  const cosa = h('input', { class: 'casella', placeholder: 'Cosa avete perso', value: 'Guanto nero da sci, taglia M', 'aria-label': 'Cosa' })
  const dove = h('input', { class: 'casella', placeholder: 'Dove, più o meno', value: NOMI.smarrito + ', verso le 11', 'aria-label': 'Dove' })
  return h('div', {},
    h('h1', { style: { fontSize: '26px' } }, 'Oggetti smarriti'),
    h('p', { class: 'piccolo', style: { margin: '4px 0 12px' } }, 'Diteci cosa avete perso: se lo troviamo vi avvisiamo, e lo ritirate in cassa.'),
    h('div', { class: 'modulo' }, nome, cosa, dove,
      h('button', { class: 'bot', type: 'button', onclick: () => cambia(s => { s.richieste.unshift({ id: nuovoId(), tipo: 'smarrito', icona: 'borsa', nome: nome.value || 'Ospite', da: 'Pagina del pubblico', quando: new Date().toISOString(), testo: `Ha perso: ${cosa.value}. ${dove.value}.`, stato: 'nuova' }); avviso('Segnalazione mandata. L\'ufficio la vede subito nelle Richieste.') }) }, ic('paper-plane-right'), 'Manda la segnalazione')))
}
function cParere () {
  let voto = 0
  const nota = h('textarea', { class: 'casella', rows: 3, placeholder: 'Cosa vi è piaciuto e cosa cambiereste', 'aria-label': 'Commento' })
  const stelle = h('div', { class: 'stelle', id: 'stelle' }, [1, 2, 3, 4, 5].map(n => h('button', { class: 'quieto', type: 'button', 'aria-label': `${n} su 5`, 'aria-pressed': 'false', onclick: () => { voto = n; stelle.querySelectorAll('button').forEach((b, k) => b.setAttribute('aria-pressed', String(k < n))) } }, ic('stella'))))
  const media = S.pareri.reduce((s, p) => s + p.voto, 0) / S.pareri.length
  return h('div', {},
    h('h1', { style: { fontSize: '26px' } }, 'Com\'è andata oggi?'),
    h('p', { class: 'piccolo', style: { margin: '4px 0 12px' } }, 'Due domande, anonime. Si apre dal codice QR alle partenze o dalla mail dell\'acquisto.'),
    h('div', { class: 'modulo' }, stelle, nota,
      h('button', { class: 'bot', type: 'button', onclick: () => { if (!voto) return avviso('Scegliete prima le stelle.'); cambia(s => { s.pareri.unshift({ quando: new Date().toISOString(), voto, nota: nota.value.trim() }); avviso('Grazie! Il vostro parere arriva all\'ufficio.') }) } }, ic('paper-plane-right'), 'Manda il parere')),
    h('div', { class: 'blocco' }, h('div', { class: 'riga-t' }, h('h2', {}, ic('stella'), `Quello che vede l'ufficio · media ${media.toFixed(1)} su 5`), bottoneIA('Riassumi i pareri', 'Questa settimana, 212 pareri, media 4,2 su 5:\n· Piace: piste battute (38 citazioni), gentilezza alla cabinovia (21), vista dal Colle Bianco (17).\n· Non piace: coda alla funivia nel pomeriggio (29), cartelli per il rifugio del lago (12), bagni a Pian del Lago (9).\n· Da fare subito: due cartelli in più verso il rifugio e l\'avviso dell\'attesa alla funivia.', 'ia-pareri', 'I pareri della settimana')),
      h('div', { class: 'lista' }, S.pareri.slice(0, 4).map(p => h('div', { class: 'voce' }, h('span', { class: 'tondo' }, h('b', {}, p.voto)), h('div', { class: 't' }, h('b', {}, p.nota || 'Senza commento'), h('small', {}, tempoFa(p.quando))), h('span')))), h('div', { id: 'ia-pareri' })))
}

// ======================================================================
// LE SCELTE E LA GUIDA
// ======================================================================
// le scelte stanno sotto una chiave a parte: «Ricomincia» rimette la demo com'era ma non le cancella
const CHIAVE_SCELTE = CHIAVE + ':scelte'
let SC
try { SC = JSON.parse(localStorage.getItem(CHIAVE_SCELTE)) } catch {}
if (!SC || typeof SC !== 'object') SC = { nome: CHI, voci: {}, generale: '' }
SC.voci ??= {}
const salvaScelte = () => { try { localStorage.setItem(CHIAVE_SCELTE, JSON.stringify(SC)) } catch {} }
const VOTI = [['si', 'Mi interessa'], ['no', 'Non mi interessa']]
// gli altri reparti (Marco 1-12: «fammi una casella domande su cosa c'è in altri reparti»): li segnano e scrivono cosa fanno oggi
const REPARTI = ['Biglietteria e casse', 'Noleggio', 'Scuole sci', 'Rifugi e ristoranti', 'Parcheggi e navette', 'Amministrazione e contabilità', 'Personale e turni', 'Marketing ed eventi', 'Sicurezza e soccorso piste', 'Innevamento e battipista', 'L\'estate: bike park e sentieri']
// Marco 1-12: «metti un incontro con Giorgio, dicendogli che c'è la reale opportunità di farlo installare da noi»
const TELEFONO = '+393926980523'
function casellaIncontro () {
  SC.incontro ??= {}
  const oggi = new Date(); const min = new Date(oggi.getTime() + 2 * 864e5).toISOString().slice(0, 10)
  const giorno = h('input', { class: 'casella', type: 'date', min, value: SC.incontro.giorno ?? '', 'aria-label': 'Il giorno che preferite', oninput: e => { SC.incontro.giorno = e.target.value; salvaScelte() } })
  const chip = (k, t) => h('button', { class: 'chip', type: 'button', 'aria-pressed': String(SC.incontro.quando === k), onclick: e => { SC.incontro.quando = k; salvaScelte(); e.currentTarget.parentNode.querySelectorAll('.chip').forEach(c => c.setAttribute('aria-pressed', String(c === e.currentTarget))) } }, t)
  return h('div', { class: 'reparti' }, giorno, h('div', { class: 'chips' }, chip('mattina', 'Mattina'), chip('pomeriggio', 'Pomeriggio'), chip('indifferente', 'Indifferente')),
    h('small', { class: 'piccolo' }, 'Oppure scrivete o chiamate direttamente Marco:'),
    h('div', { class: 'chips' },
      h('a', { class: 'chip', href: 'tel:' + TELEFONO }, ic('device-mobile'), ' Chiama'),
      h('a', { class: 'chip', href: 'https://wa.me/' + TELEFONO.replace('+', '') + '?text=' + encodeURIComponent(`Buongiorno Marco, sono ${SC.nome?.trim() || CHI || ''}: ho visto ${PER === 'monterosa' ? 'la lista di idee' : 'la demo'} per ${COMPRENSORIO}.`), target: '_blank', rel: 'noopener' }, ic('chat'), ' WhatsApp'),
      h('a', { class: 'chip', href: 'sms:' + TELEFONO }, ic('paper-plane-right'), ' Messaggio')),
    h('small', { class: 'piccolo' }, '392 698 0523'))
}
const testoIncontro = () => SC.incontro?.giorno ? `${new Date(SC.incontro.giorno + 'T12:00').toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long' })}${SC.incontro.quando && SC.incontro.quando !== 'indifferente' ? ', ' + SC.incontro.quando : ''}` : ''
// Marco 1-12 11:47: «togli le cose relative agli impianti e mettila come casella spuntabile»
function casellaImpianti () {
  const box = h('input', { type: 'checkbox', id: 'parte-impianti', onchange: e => { SC.impianti = e.target.checked; salvaScelte() } }); box.checked = !!SC.impianti
  return h('label', { class: 'blocco casella-imp', for: 'parte-impianti' }, box,
    h('span', {}, h('b', {}, 'Mi interessa anche la parte tecnica degli impianti'), h('small', {}, 'Facoltativo: se la spuntate, ne parliamo a voce.')))
}
function casellaReparti (righe = 3) {
  SC.reparti ??= []
  const nota = h('textarea', { class: 'casella', rows: righe, placeholder: 'Cosa fate oggi in questi reparti, con quali programmi, e cosa vi fa perdere più tempo', 'aria-label': 'Gli altri reparti', oninput: e => { SC.repartiNota = e.target.value; salvaScelte() } })
  nota.value = SC.repartiNota ?? ''
  const chip = r => h('button', { class: 'chip', type: 'button', 'aria-pressed': String(SC.reparti.includes(r)), onclick: e => { const i = SC.reparti.indexOf(r); if (i < 0) SC.reparti.push(r); else SC.reparti.splice(i, 1); salvaScelte(); e.currentTarget.setAttribute('aria-pressed', String(i < 0)) } }, r)
  return h('div', { class: 'reparti' }, h('div', { class: 'chips' }, REPARTI.map(chip)), nota)
}
const votabile = p => !!p.idea
const parteScelte = () => GUIDA.filter(votabile)
const ideeScelte = () => parteScelte().filter(p => SC.voci[p.idea]?.v === 'si')
let notaAperta = null
function sceltaGuida (p) {
  if (!votabile(p)) return null
  const k = p.idea; const v = () => SC.voci[k] ?? {}
  const metti = campi => { SC.voci[k] = { ...(SC.voci[k] ?? {}), ...campi }; salvaScelte() }
  const tondo = (cls, i, nome, premuto, fai) => h('button', { class: 'quieto tondo-g ' + cls, type: 'button', 'aria-pressed': String(premuto), 'aria-label': nome, title: nome, onclick: fai }, ic(i))
  const segna = () => { tasti.querySelector('.voto-si').setAttribute('aria-pressed', String(v().v === 'si')); tasti.querySelector('.voto-no').setAttribute('aria-pressed', String(v().v === 'no')) }
  const vota = val => { metti({ v: v().v === val ? null : val }); segna() }
  const nota = () => tasti.querySelector('.nota-tasto')
  const segnaNota = () => { const c = !!v().c?.trim(); nota().classList.toggle('ha-nota', c); nota().setAttribute('aria-label', c ? 'Modifica la nota' : 'Scrivi una nota'); nota().title = nota().getAttribute('aria-label') }
  const creaTendina = () => {
    const area = h('textarea', { class: 'casella', rows: 3, placeholder: 'Scrivete qui la vostra nota su questa idea', 'aria-label': 'Nota su ' + p.t })
    area.value = v().c ?? ''
    const chiudi = () => { notaAperta = null; tendina?.remove(); tendina = null; nota().setAttribute('aria-pressed', 'false') }
    const salvaN = () => { const t = area.value.trim(); metti({ c: t }); chiudi(); segnaNota(); avviso(t ? 'Nota salvata' : 'Nota tolta') }
    return h('div', { class: 'nota-tendina' }, area, h('div', { class: 'azioni' },
      h('button', { class: 'quieto', type: 'button', onclick: chiudi }, 'Chiudi'),
      h('button', { class: 'bot', type: 'button', onclick: salvaN }, ic('check'), 'Salva')))
  }
  let tendina = notaAperta === k ? creaTendina() : null
  const apri = () => {
    if (tendina) { notaAperta = null; tendina.remove(); tendina = null; nota().setAttribute('aria-pressed', 'false'); return }
    notaAperta = k; tendina = creaTendina(); document.querySelector('.guida > .azioni')?.before(tendina)
    nota().setAttribute('aria-pressed', 'true'); tendina.querySelector('textarea').focus()
  }
  const tasti = h('div', { class: 'vota' },
    tondo('voto-no', 'x', 'Non mi interessa', v().v === 'no', () => vota('no')),
    tondo('voto-si', 'check', 'Mi interessa', v().v === 'si', () => vota('si')),
    tondo('nota-tasto' + (v().c?.trim() ? ' ha-nota' : ''), 'pencil-simple', v().c?.trim() ? 'Modifica la nota' : 'Scrivi una nota', notaAperta === k, apri))
  return { tasti, tendina }
}
const FASE_NOME = { 1: 'Prova pilota', 2: 'Pubblico completo', 3: 'Con i dati di vendita e tornelli', 4: 'Impianti, più avanti' }
function testoScelte () {
  // corto apposta: un link mailto troppo lungo alcuni programmi di posta lo tagliano
  const parti = parteScelte(); const con = k => parti.filter(p => SC.voci[p.idea]?.v === k).map(p => p.t)
  const note = parti.filter(p => SC.voci[p.idea]?.c?.trim()).map(p => `· ${p.t}: ${SC.voci[p.idea].c.trim()}`)
  const si = con('si'), no = con('no')
  return `Le scelte di ${SC.nome?.trim() || (PER === 'monterosa' ? 'chi ha visto le idee' : 'chi ha provato la demo')} sulla proposta per ${COMPRENSORIO}` +
    (testoIncontro() ? `\n\nIncontro proposto: ${testoIncontro()}.` : '') +
    `\n\nMi interessano (${si.length}): ${si.length ? si.join(', ') : 'nessuna indicata'}.` +
    (no.length ? `\nNon mi interessano: ${no.join(', ')}.` : '') +
    (note.length ? `\n\nNote:\n${note.join('\n')}` : '') +
    (SC.impianti ? '\n\nMi interessa anche la parte tecnica degli impianti.' : '') +
    (SC.reparti?.length || SC.repartiNota?.trim() ? `\n\nAltri reparti:${SC.reparti?.length ? ' ' + SC.reparti.join(', ') + '.' : ''}${SC.repartiNota?.trim() ? '\n' + SC.repartiNota.trim() : ''}` : '') +
    (SC.generale?.trim() ? `\n\nCommento:\n${SC.generale.trim()}` : '')
}
// Marco 1-12: «se clicco due volte invia la mail non me la invia, e non mi dà la possibilità di scegliere l'app»:
function oggettoScelte () { return (testoIncontro() ? 'Incontro per l\'installazione' : 'Scelte sulla proposta per ' + COMPRENSORIO) + (SC.nome?.trim() ? ' · ' + SC.nome.trim() : '') }
// Marco 1-12 13:10: «fallo come quello dell'immobiliare, con la finestra che si apre» (stessa finestra della demo Uno Case,
// riapribile sempre: tornando indietro da Gmail la finestra rimasta si chiude e si riapre)
let ultimaApertura = 0
addEventListener('pageshow', () => document.querySelectorAll('.posta-velo').forEach(v => v.remove()))
function inviaScelte () {
  if (Date.now() - ultimaApertura < 700 && document.querySelector('.posta-scelta')) return
  document.querySelectorAll('.posta-velo').forEach(v => v.remove()); ultimaApertura = Date.now()
  const oggetto = oggettoScelte()
  const testo = testoScelte(); const a = encodeURIComponent(DESTINATARIO), o = encodeURIComponent(oggetto), t = encodeURIComponent(testo)
  const fatto = () => { SC.inviato = new Date().toISOString(); salvaScelte(); chiudi() }
  const apri = url => { fatto(); const w = window.open(url, '_blank'); if (w) w.opener = null; else location.href = url }
  const chiudi = () => { velo.remove() }
  // il secondo clic di un doppio clic può cadere su una scelta (sul telefono la finestra copre il tasto): si ignora per mezzo secondo
  const scelta = (icona, nome, fai) => h('button', { class: 'quieto', type: 'button', onclick: () => { if (Date.now() - aperta > 500) fai() } }, ic(icona), nome)
  const velo = h('div', { class: 'posta-velo', onclick: e => { if (e.target === velo && Date.now() - aperta > 600) chiudi() } },
    h('div', { class: 'posta-scelta card', role: 'dialog', 'aria-label': 'Con cosa mandare la mail' },
      h('b', {}, 'Con cosa la mandate?'),
      scelta('paper-plane-tilt', 'Gmail', () => apri(`https://mail.google.com/mail/?view=cm&fs=1&to=${a}&su=${o}&body=${t}`)),
      scelta('paper-plane-tilt', 'Outlook', () => apri(`https://outlook.office.com/mail/deeplink/compose?to=${a}&subject=${o}&body=${t}`)),
      scelta('paper-plane-right', 'L\'app di posta del dispositivo', () => { fatto(); location.href = `mailto:${a}?subject=${o}&body=${t}` }),
      scelta('copy', 'Copia il testo', async () => { try { await navigator.clipboard.writeText(`A: ${DESTINATARIO}\nOggetto: ${oggetto}\n\n${testo}`); fatto(); avviso('Testo copiato: incollatelo in una mail a ' + DESTINATARIO) } catch { avviso('Non riesco a copiare da qui.') } }),
      h('button', { class: 'quieto chiudi-posta', type: 'button', onclick: chiudi }, 'Chiudi')))
  const aperta = Date.now(); document.body.append(velo)
  velo.querySelector('.posta-scelta button')?.focus()
}
// Marco 1-12: «la proposta non ci deve essere: alla fine avrà la lista di quello che vuole, senza descrizione di come si fa, direttamente sul suo pc»
function testoLista () {
  const parti = parteScelte(); const si = parti.filter(p => SC.voci[p.idea]?.v === 'si'), no = parti.filter(p => SC.voci[p.idea]?.v === 'no')
  const riga = p => `· ${p.t}${SC.voci[p.idea]?.c?.trim() ? ' — ' + SC.voci[p.idea].c.trim() : ''}`
  // Marco 1-12: «ovviamente segnala quali interessano e quali no»
  return `${COMPRENSORIO} · le nostre scelte\n${SC.nome?.trim() ? SC.nome.trim() + ', ' : ''}${new Date().toLocaleDateString('it-IT', { day: 'numeric', month: 'long', year: 'numeric' })}\n\n` +
    `CI INTERESSANO (${si.length})\n` + (si.length ? si.map(riga).join('\n') : 'Ancora nessuna idea segnata con la V.') +
    (no.length ? `\n\nNON CI INTERESSANO (${no.length})\n` + no.map(riga).join('\n') : '') +
    (SC.impianti ? '\n\nAnche la parte tecnica degli impianti.' : '') +
    (SC.reparti?.length ? `\n\nAltri reparti: ${SC.reparti.join(', ')}.` : '') + (SC.repartiNota?.trim() ? `\n${SC.repartiNota.trim()}` : '')
}
function salvaLista () {
  const url = URL.createObjectURL(new Blob([testoLista()], { type: 'text/plain;charset=utf-8' }))
  const a = h('a', { href: url, download: `${COMPRENSORIO} - le nostre scelte.txt` }); document.body.append(a); a.click(); a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 2000); avviso('Lista salvata nella cartella Download del computer.')
}
async function condividiScelte () {
  const t = testoScelte()
  try { if (navigator.share) { await navigator.share({ title: 'Scelte sulla proposta per ' + COMPRENSORIO, text: t }); return } } catch { return }
  try { await navigator.clipboard.writeText(t); avviso('Testo copiato: incollatelo in un messaggio.') } catch { avviso('Non riesco a copiare: usate «Invia la mail».') }
}
function fineScelte () {
  const parti = parteScelte(); const conta = k => parti.filter(p => SC.voci[p.idea]?.v === k).length
  const nome = h('input', { class: 'casella', type: 'text', placeholder: 'Il vostro nome', 'aria-label': 'Il vostro nome', value: SC.nome ?? '', oninput: e => { SC.nome = e.target.value; salvaScelte() } })
  const gen = h('textarea', { class: 'casella', rows: 2, placeholder: 'Un commento generale: cosa manca, cosa cambiereste', 'aria-label': 'Commento generale', oninput: e => { SC.generale = e.target.value; salvaScelte() } })
  gen.value = SC.generale ?? ''
  return h('div', { class: 'nota-tendina fine-scelte' },
    h('small', { class: 'piccolo' }, `Vi interessano ${conta('si')} idee, ${conta('no')} no, ${parti.length - conta('si') - conta('no')} da guardare.`), h('small', { class: 'piccolo' }, 'Se vi va, un giorno per vederci (facoltativo)'), casellaIncontro(), nome, gen,
    SC.inviato ? h('small', { class: 'piccolo' }, `Ultimo invio: ${new Date(SC.inviato).toLocaleString('it-IT', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}.`) : null)
}
function pScelte () {
  const parti = parteScelte(); const conta = k => parti.filter(p => SC.voci[p.idea]?.v === k).length
  const nome = h('input', { class: 'casella', type: 'text', placeholder: 'Il vostro nome', 'aria-label': 'Il vostro nome', value: SC.nome ?? '', oninput: e => { SC.nome = e.target.value; salvaScelte() } })
  const gen = h('textarea', { class: 'casella', rows: 4, placeholder: 'Cosa manca, cosa cambiereste, cosa vi è piaciuto di più', 'aria-label': 'Commento generale', oninput: e => { SC.generale = e.target.value; salvaScelte() } })
  gen.value = SC.generale ?? ''
  return h('div', {},
    h('div', { class: 'testa' }, h('div', {}, h('h1', {}, 'La vostra lista'), h('p', {}, 'Le idee che vi interessano e quelle che no, come le avete segnate nella guida. Potete salvarla sul vostro computer e, se volete, mandarcela.'))),
    h('div', { class: 'numeri' }, [['Vi interessano', conta('si')], ['Non vi interessano', conta('no')], ['Da guardare', parti.length - conta('si') - conta('no')]].map(([t, n]) => h('div', { class: 'numero' }, h('b', {}, n), h('span', {}, t)))),
    h('div', { class: 'due-col', style: { marginTop: '16px' } },
      h('div', { class: 'blocco', id: 'lista' }, h('h2', {}, ic('check-square'), 'Quello che vi interessa'),
        (() => { const voce = p => h('li', {}, h('b', {}, p.t), SC.voci[p.idea]?.c?.trim() ? h('small', {}, ' — ' + SC.voci[p.idea].c.trim()) : null)
          const si = parti.filter(p => SC.voci[p.idea]?.v === 'si'), no = parti.filter(p => SC.voci[p.idea]?.v === 'no')
          return [si.length ? h('ol', { class: 'lista-si' }, si.map(voce)) : h('p', { class: 'vuoto' }, 'Segnate con la V nella guida le idee che vi interessano: compaiono qui.'),
            h('h3', { class: 'lista-no-t' }, ic('x'), `Non vi interessano (${no.length})`),
            no.length ? h('ul', { class: 'lista-si lista-no' }, no.map(voce)) : h('p', { class: 'vuoto' }, 'Le idee segnate con la X compaiono qui.')] })(),
        h('div', { class: 'azioni', style: { justifyContent: 'flex-start', flexWrap: 'wrap', margin: '12px 0 4px' } },
          h('button', { class: 'bot', type: 'button', onclick: salvaLista }, ic('download-simple'), 'Salva sul computer'),
          h('button', { class: 'quieto', type: 'button', onclick: () => print() }, ic('file'), 'Stampa')),
        casellaImpianti(),
        h('details', { style: { marginTop: '12px' } }, h('summary', { class: 'piccolo' }, 'Tutte le idee, anche quelle da guardare'),
        h('div', { class: 'lista' }, parti.map(p => { const v = SC.voci[p.idea] ?? {}; const voto = VOTI.find(x => x[0] === v.v)
          return h('button', { class: 'voce', type: 'button', style: { color: 'inherit', textAlign: 'left', width: '100%', background: 'none', border: 0, cursor: 'pointer' }, onclick: () => vaiGuida(GUIDA.indexOf(p)) }, h('span', { class: 'tondo' }, ic(v.v === 'si' ? 'check' : v.v === 'no' ? 'x' : 'eye')),
            h('div', { class: 't' }, h('b', {}, p.t), h('small', {}, v.c?.trim() ? v.c.trim() : 'Nessuna nota')), h('span', { class: 'pill ' + (v.v === 'si' ? 'ok' : v.v === 'no' ? 'no' : '') }, voto ? voto[1] : 'da guardare')) })))),
      h('div', {},
      h('div', { class: 'blocco', id: 'incontro', style: { marginTop: 0 } }, h('h2', {}, ic('calendar-dots'), `Se vi va, vediamoci${CHI ? ', ' + CHI : ''}`, h('span', { class: 'pill', style: { marginLeft: '8px' } }, 'facoltativo')),
        h('p', { style: { margin: '0 0 10px' } }, 'Se le idee vi convincono, c\'è la possibilità concreta di installarle da voi, e potremmo occuparcene noi. Senza impegno: indicate un giorno, oppure scrivete o chiamate direttamente.'),
        casellaIncontro()),
      h('div', { class: 'blocco', id: 'reparti' }, h('h2', {}, ic('squares-four'), 'E negli altri reparti?', h('span', { class: 'pill', style: { marginLeft: '8px' } }, 'facoltativo')),
        h('p', { class: 'piccolo', style: { margin: '0 0 10px' } }, 'Solo se vi va: toccate i reparti dove vi farebbe comodo una mano e, se volete, scriveteci come lavorano oggi. Si può anche lasciare vuoto.'),
        casellaReparti(4)),
      h('div', { class: 'blocco', id: 'manda' }, h('h2', {}, ic('paper-plane-tilt'), 'Mandatecelo'),
        h('label', { class: 'piccolo' }, 'Il vostro nome'), nome,
        h('label', { class: 'piccolo', style: { marginTop: '10px', display: 'block' } }, 'Commento generale'), gen,
        h('div', { class: 'azioni', style: { justifyContent: 'flex-start', marginTop: '12px' } },
          h('button', { class: 'bot', type: 'button', onclick: inviaScelte }, ic('paper-plane-right'), 'Invia la mail'),
          h('button', { class: 'quieto', type: 'button', onclick: condividiScelte }, ic('copy'), navigator.share ? 'Condividi' : 'Copia il testo')),
        h('details', { style: { marginTop: '12px' } }, h('summary', { class: 'piccolo' }, 'Vedi il testo che parte'), h('pre', { class: 'anteprima-testo', style: { whiteSpace: 'pre-wrap' } }, testoScelte()))))))
}

// la guida: ogni passo con «idea» è una scelta; «fase» dice in quale fase della proposta finisce
const GUIDA = [
  { dove: '', t: PER === 'monterosa' ? 'Benvenuto, Giorgio' : 'Benvenuti nella demo', come: 'Lavora accanto ai sistemi che usate già, senza cambiare biglietteria, tornelli o prezzi: si adatta alle vostre regole.', d: (PER === 'monterosa' ? 'Giorgio, questa lista di idee è fatta solo per lei e per Monterosa, come mi aveva chiesto. Ogni idea si può provare. ' : '') + (TEMA ? `Colori e nomi degli impianti sono di ${TEMA.nome}, stati e numeri sono di esempio` : 'Un comprensorio inventato, con dati di esempio') + ': si può toccare tutto. In ogni passo segnate con la V le idee che vi interessano e con la X quelle che no; se volete, lasciate una nota. Ogni idea ha un segno: «Innovativa» per le novità del settore, «Pensata da noi» per quelle nate guardando il vostro lavoro. Alla fine trovate la lista di quello che vi interessa, da salvare sul vostro computer.' },
  { dove: '', sel: '.striscia-prova', t: 'La barra in alto', d: '«Ufficio» è il lato di chi lavora negli uffici e in direzione, «Pubblico» quello che vedono gli sciatori dal telefono.', fai: 'Toccate «Ufficio» per entrare.' },
  { dove: 'u/oggi', idea: 'cruscotto', fase: 1, t: 'Il cruscotto della direzione', come: '1. Ogni mattina si carica nella pagina il rapporto vendite e ingressi del giorno prima, esportato dal sistema di vendita. 2. L\'IA lo legge e aggiorna i numeri. 3. Quando il fornitore della biglietteria (qui SKIDATA) apre l\'accesso ai dati, i numeri arrivano da soli ogni pochi minuti.', d: 'Vendite, primi ingressi, impianti aperti, meteo e vendite per canale in una pagina.', fai: 'Toccate «Com\'è andata ieri?».' },
  { dove: 'u/oggi', sel: '#propone', t: 'L\'IA propone', come: '1. L\'IA guarda richieste, meteo, impianti e affluenza. 2. Prepara le azioni già scritte. 3. Una persona le legge e le approva con un tocco; niente parte da solo.', d: 'Le cose da fare per prime, già pronte: un avviso da pubblicare, i turni di sabato, il bollettino.', fai: 'Toccate «Pubblica l\'avviso».' },
  { dove: 'u/posta', idea: 'posta', fase: 1, t: 'Le richieste in una casella', come: '1. Dalla casella info si attiva un inoltro automatico verso la casella delle richieste (pochi minuti). 2. Si collegano il modulo del sito e i messaggi delle pagine social. 3. L\'IA divide per tipo e scrive la bozza; chi è in ufficio la corregge e la manda.', d: 'Mail, modulo del sito e social, già divisi per tipo. Per ognuna la risposta è pronta, anche in tedesco o in inglese.', fai: 'Toccate «Prepara la risposta» sulla prima.' },
  { dove: 'u/pratiche', idea: 'pratiche', fase: 1, t: 'Rimborsi', come: '1. Si scrivono nella pagina le regole che si usano già (annullamento fino a 5 giorni prima, voucher, chiusura degli impianti). 2. Ogni richiesta di rimborso o buono diventa una pratica. 3. La risposta è proposta secondo le regole; il rimborso lo fa sempre l\'ufficio.', d: 'Ogni richiesta di rimborso o di buono diventa una pratica, dalla presa in carico alla chiusura.', fai: 'Toccate «Prendi in carico» su una pratica.' },
  { dove: 'u/pratiche', sel: '#reclami', idea: 'reclami', fase: 1, t: 'Reclami: di cosa si lamentano', come: '1. I reclami arrivano da mail, sito, social, app e pareri di fine giornata. 2. L\'IA li legge e li raggruppa per motivo. 3. A fine mese esce il riassunto con la cosa che li ridurrebbe di più.', d: 'I reclami raccolti da tutti i canali e riassunti: cosa pesa di più e cosa li ridurrebbe.', fai: 'Toccate «Riassumi il mese».' },
  { dove: 'u/gruppi', idea: 'gruppi', fase: 2, t: 'Gruppi e convenzioni', come: '1. Si inseriscono alberghi, scuole sci e convenzioni con le loro condizioni. 2. Ognuno riceve un link al proprio modulo. 3. La richiesta arriva con il riepilogo pronto; l\'ufficio emette gli skipass come sempre.', d: 'Alberghi, scuole sci e scuole chiedono gli skipass da un modulo e ricevono il riepilogo.', fai: 'Toccate «Conferma» su un gruppo.' },
  { dove: 'u/stagionali', idea: 'stagionali', fase: 1, t: 'Stagionali', come: '1. Si inseriscono i ruoli, i moduli e i documenti richiesti. 2. Il modulo di candidatura va sul sito. 3. Documenti, contratti, alloggi e corsi finiscono in una scheda per persona, con promemoria delle scadenze.', d: 'Candidature, documenti, contratti, alloggi e corsi in scadenza, con i promemoria.', fai: 'Toccate «Ricorda» su una persona.' },
  { dove: 'u/previsione', idea: 'previsione', fase: 3, t: 'L\'affluenza dei prossimi giorni', come: '1. Si carica lo storico delle vendite delle ultime stagioni, esportato dalla biglietteria o dalla vendita online. 2. Si unisce a meteo, calendario scolastico e festività. 3. Ogni giorno esce la stima per i 7 giorni successivi, con casse e persone suggerite.', d: 'Quante persone arriveranno e quante casse e persone servono, giorno per giorno.', fai: 'Toccate «Spiegami sabato».' },
  { dove: 'u/comunica', idea: 'bollettino', fase: 1, t: 'Il bollettino del mattino', come: '1. Alle 7 l\'IA prende neve, meteo e stato degli impianti. 2. Scrive il bollettino in italiano, inglese, francese e tedesco. 3. Una persona lo rilegge e con un tocco va sul sito e nella mail a comuni, alberghi e scuole sci.', d: 'Pronto ogni mattina in quattro lingue, per il sito e per comuni, alberghi e scuole sci.', fai: 'Toccate «Deutsch», poi «Manda a comuni, alberghi e scuole sci».' },
  { dove: 'u/comunica', sel: '#post', idea: 'social', fase: 1, t: 'Post e newsletter', come: '1. Le pagine Facebook e Instagram si collegano con il proprio account, in pochi clic. 2. L\'IA propone i post con foto e testo. 3. Pubblica una persona; la newsletter parte solo verso chi ha dato il consenso.', d: 'Le idee per i social e la newsletter, legate a neve, meteo ed eventi.', fai: 'Toccate «Idee per i prossimi 3 post».' },
  { dove: 'u/energia', idea: 'energia', fase: 2, t: 'Energia e fornitori', come: '1. Si caricano le fatture dell\'energia e le letture dei contatori, anche in foto. 2. L\'IA le legge e le divide per impianto e innevamento. 3. Ordini e scadenze dei fornitori finiscono in un\'unica lista con promemoria.', d: 'Consumi per impianto e per l\'innevamento, il rapporto di fine stagione, gli acquisti con le scadenze.', fai: 'Toccate «Rapporto di fine stagione».' },
  { dove: 'p/montagna', idea: 'montagna', fase: 1, t: 'Oggi in montagna', come: '1. La pagina si apre dall\'app e dal sito. 2. L\'ufficio aggiorna lo stato degli impianti dalla pagina Impianti. 3. Il pubblico vede subito le modifiche dal telefono.', d: 'Il lato pubblico, dal telefono: impianti, meteo, avvisi e ultima corsa in una pagina.' },
  { dove: 'p/montagna', sel: '#attese', idea: 'attese', fase: 3, t: 'Le attese stimate', come: '1. Il fornitore della biglietteria (qui SKIDATA) apre l\'accesso ai passaggi ai tornelli. 2. I passaggi si contano per partenza ogni pochi minuti. 3. I minuti di attesa compaiono nell\'app, sul sito e, se si vuole, sugli schermi alle stazioni.', d: 'Quanti minuti di attesa a ogni partenza, sul sito e sugli schermi alle stazioni.' },
  { dove: 'p/montagna', sel: '#app-integrazione', idea: 'app', fase: 1, t: 'La vostra app, collegata all\'ufficio', come: '1. L\'app si crea con il logo e i colori del comprensorio: si installa dal telefono con un tocco e può andare anche negli store. 2. È collegata direttamente all\'ufficio: quello che cambia in ufficio compare subito nell\'app, e domande, smarriti e pareri arrivano subito in ufficio. 3. Dentro c\'è il tasto per il negozio online; lo skipass sul telefono resta quello di oggi.', d: 'Il lato pubblico è la vostra app: la creiamo noi ed è collegata direttamente all\'ufficio, nei due sensi.', fai: 'Toccate «Installa l\'app».' },
  { dove: 'p/assistente', idea: 'assistente', fase: 1, t: 'L\'assistente in quattro lingue', come: '1. Si caricano le domande frequenti e le risposte che si danno già. 2. La finestra di chat va nell\'app e sul sito; più avanti anche su WhatsApp. 3. Risponde con i dati di oggi, dice sempre che è un\'IA e passa a una persona quando non sa.', d: 'Risponde con i dati di oggi e passa a una persona quando serve.', fai: 'Toccate «Deutsch» e poi una domanda.' },
  { dove: 'p/giro', idea: 'giro', fase: 2, t: 'Il giro consigliato', come: '1. Si inseriscono i giri consigliati e le piste di ognuno. 2. Si collegano agli impianti. 3. Quando un impianto si chiude, il giro cambia da solo.', d: 'Livello e tempo disponibile: il giro giusto con gli impianti aperti adesso.', fai: 'Toccate «esperto» e «4 ore»: l\'impianto chiuso cambia il giro.' },
  { dove: 'u/comunica', sel: '#avvisi-acquisti|.blocco:last-child', idea: 'avvisi', fase: 3, t: 'Avvisi a chi ha comprato online', come: '1. Nell\'acquisto online si aggiunge la casella di consenso agli avvisi. 2. Chi accetta riceve chiusure, ultima corsa e meteo sul telefono. 3. L\'ufficio manda l\'avviso con un tocco dalla pagina Comunicazione.', d: 'Chiusure per vento, ultima corsa, cambi del meteo, direttamente sul telefono.', fai: 'Toccate «Spento» per accendere un avviso.' },
  { dove: 'p/smarriti', idea: 'smarriti', fase: 1, t: 'Oggetti smarriti', come: '1. Il modulo va nell\'app, sul sito e in un codice QR alle casse. 2. La segnalazione arriva nelle Richieste. 3. Quando l\'oggetto si trova, l\'ufficio avvisa la persona con un tocco.', d: 'Chi perde qualcosa lo segnala dal telefono e viene avvisato quando si trova.', fai: 'Toccate «Manda la segnalazione».' },
  { dove: 'p/parere', idea: 'parere', fase: 1, t: 'Il parere a fine giornata', come: '1. Un codice QR alle partenze e nella mail d\'acquisto. 2. Due domande, anonime. 3. Ogni settimana l\'IA riassume cosa piace e cosa no.', d: 'Due domande anonime; l\'ufficio vede la media e il riassunto di cosa piace e cosa no.', fai: 'Toccate «Riassumi i pareri».' },
  { dove: 'u/scelte', sel: '#lista', t: 'La vostra lista', d: 'Qui trovate tutte le idee che avete segnato con la V. Potete salvarla sul computer o stamparla.', fai: 'Toccate «Salva sul computer».' },
  { dove: 'u/scelte', sel: '#incontro', t: 'Se vi va, vediamoci', come: 'Senza impegno: veniamo noi, vediamo come lavorate e capiamo insieme se e da dove partire.', d: 'Se le idee vi convincono, c\'è la possibilità concreta di installarle da voi, e potremmo occuparcene noi.', fai: 'Se volete, indicate un giorno qui sotto, oppure scrivete o chiamate Marco.' },
  { dove: 'u/scelte', sel: '#manda', t: 'Mandateci le vostre scelte', come: 'Le leggiamo e, se avete indicato un giorno, vi scriviamo per sentire se va bene.', d: 'Scrivete il vostro nome e, se volete, un commento.', fai: 'Toccate «Invia la mail».' }
]
const trovaGuida = sel => sel ? sel.split('|').map(x => document.querySelector(x)).find(Boolean) ?? null : null
const tastoCitato = p => { const t = p.fai?.match(/«([^»]+)»/)?.[1]; if (!t) return null
  return [...document.querySelectorAll('#radice button, #radice a, #radice label')].find(e => !e.closest('.guida, .striscia-prova') && e.textContent.replace(/\s+/g, ' ').includes(t)) ?? null }
const puntoGuida = p => trovaGuida(p.sel) ?? tastoCitato(p)
function vaiGuida (n) {
  S.guida = n; salva()
  const p = GUIDA[n]
  if (location.hash.replace(/^#/, '') !== p.dove) location.hash = p.dove; else disegna()
  setTimeout(() => {
    const el = puntoGuida(p); if (!el) return scrollTo({ top: 0, behavior: 'smooth' })
    const st = document.querySelector('.striscia-prova'); const sopra = st && getComputedStyle(st).position === 'fixed' ? st.getBoundingClientRect().bottom + 12 : 12
    scrollTo({ top: Math.max(0, el.getBoundingClientRect().top + scrollY - sopra), behavior: 'smooth' })
  }, 300)
}
// Marco 1-12 11:44: nella guida le idee innovative con un tag e quelle pensate da noi con un altro
const INNOVATIVE = new Set(['assistente', 'bollettino', 'previsione', 'attese', 'avvisi', 'reclami'])
const tagIdea = p => p.idea ? (INNOVATIVE.has(p.idea) ? h('span', { class: 'pill tag-inn' }, ic('sparkle'), 'Innovativa') : h('span', { class: 'pill tag-noi' }, ic('lightbulb'), 'Pensata da noi')) : null
function cartaGuida () {
  const n = S.guida; if (n == null || !GUIDA[n]) return null
  const p = GUIDA[n]; const ultimo = n === GUIDA.length - 1; const sc = sceltaGuida(p)
  return h('aside', { class: 'guida card' + (S.guidaPiccola ? ' piccola' : ''), 'aria-label': 'Guida' },
    h('div', { class: 'riga-t' }, h('span', { class: 'pill t' }, `Guida · ${n + 1} di ${GUIDA.length}`), tagIdea(p),
      h('button', { class: 'quieto', type: 'button', 'aria-label': S.guidaPiccola ? 'Apri la guida' : 'Riduci la guida', onclick: () => cambia(s => { s.guidaPiccola = !s.guidaPiccola }) }, ic(S.guidaPiccola ? 'caret-up' : 'caret-down'))),
    h('div', { class: 'corpo' }, h('b', {}, p.t), h('p', {}, p.d), p.fai ? h('p', { class: 'fai' }, h('b', {}, 'Provate: '), p.fai) : null,
      p.come ? (n === 0 || !/^1\. /.test(p.come) ? h('p', { class: 'come' }, p.come)
        : h('details', { class: 'come come-t' }, h('summary', {}, 'Come la faremmo funzionare noi'),
          h('ol', {}, p.come.split(/\s*\d\. /).filter(Boolean).map(x => h('li', {}, x))))) : null),
    sc?.tendina ?? (ultimo ? fineScelte() : null),
    h('div', { class: 'azioni' }, sc?.tasti ?? null, h('span', { class: 'spinta' }),
      n > 0 ? (sc ? h('button', { class: 'quieto tondo-g indietro', type: 'button', 'aria-label': 'Indietro', title: 'Indietro', onclick: () => vaiGuida(n - 1) }, ic('arrow-left')) : h('button', { class: 'quieto', type: 'button', onclick: () => vaiGuida(n - 1) }, ic('arrow-left'), 'Indietro')) : null,
      ultimo ? [h('button', { class: 'quieto tondo-g', type: 'button', 'aria-label': 'Salva la lista sul computer', title: 'Salva la lista sul computer', onclick: salvaLista }, ic('download-simple')), h('button', { class: 'quieto tondo-g', type: 'button', 'aria-label': 'Copia il testo', title: 'Copia il testo', onclick: condividiScelte }, ic('copy')),
        h('button', { class: 'bot', type: 'button', onclick: inviaScelte }, ic('paper-plane-right'), 'Invia la mail')]
        : h('button', { class: 'bot', type: 'button', onclick: () => vaiGuida(n + 1) }, n === 0 ? 'Iniziamo' : 'Avanti', ic('arrow-right'))))
}
function disegna () {
  document.body.classList.toggle('tema-' + PER, !!PER)
  const [lato, pag] = location.hash.replace(/^#/, '').split('/')
  const vista = lato === 'u' ? ufficio(pag || 'oggi') : lato === 'p' ? pubblico(pag || 'montagna') : porta()
  document.getElementById('radice').replaceChildren(vista, cartaGuida() ?? '')
  document.body.classList.toggle('con-guida', S.guida != null)
  const g = S.guida != null && GUIDA[S.guida]
  if (g && qui() === g.dove) puntoGuida(g)?.classList.add('guida-qui')
  misuraStriscia()
}
function misuraStriscia () {
  const st = document.querySelector('.striscia-prova')
  if (st && getComputedStyle(st).position === 'fixed') document.body.style.setProperty('--sopra', Math.ceil(st.getBoundingClientRect().bottom + 18) + 'px')
  else document.body.style.removeProperty('--sopra')
}
addEventListener('resize', misuraStriscia)
let ultimo = location.hash
// la guida si adatta alla pagina: se si cambia pagina da soli, salta al primo passo di quella pagina
const qui = () => { const [l, pg] = location.hash.replace(/^#/, '').split('/'); return l === 'u' ? 'u/' + (pg || 'oggi') : l === 'p' ? 'p/' + (pg || 'montagna') : '' }
function seguiPagina () {
  if (S.guida == null) return
  const ora = qui(); const att = GUIDA[S.guida]
  if (att && att.dove === ora) return
  const n = GUIDA.findIndex(p => p.dove === ora)
  if (n >= 0) { S.guida = n; salva() }
}
addEventListener('hashchange', () => { const cambio = location.hash !== ultimo; ultimo = location.hash; seguiPagina(); disegna(); if (cambio) scrollTo({ top: 0 }) })
seguiPagina()
disegna()
