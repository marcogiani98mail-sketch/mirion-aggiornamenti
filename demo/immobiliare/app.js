// Mirion per agenzie immobiliari (29-11-2026, Marco: «fammi una demo … basandoti su Mirion Alpha»; poi: «una parte per i clienti e una
// per il loro gestionale»; «dobbiamo inviargli una demo già pronta, a cui manca solo inserire le API e quello che gli serve dentro»).
// Due lati nella stessa web app, che si parlano: il gestionale dell'agenzia (#g/…) e l'area dei suoi clienti (#c/…). Una visita
// prenotata dal cliente compare subito nelle richieste e nell'agenda dell'agenzia. Tutto gira nel browser: i dati di esempio stanno
// sotto «mirion-demo:immobiliare» e si possono svuotare o sostituire con i propri (dal 30-11 niente import da file: solo collegamenti via API); le IA e i collegamenti sono
// mostrati come sarebbero con le API già collegate (Marco, 29-11: «metti proprio come dovrebbe venire in caso collegassero le API»).
import { ic as icona } from './icone.js'
import * as D from './dati.js'

// la versione apposta per un'agenzia (Marco, 30-11: «fammi un link apposta così gliela mando»): la pagina demo/uno-case/
// mette globalThis.DEMO_PER = 'unocase' prima di questo file; tema fisso, dati suoi nel browser, si apre su ciò che hanno chiesto
const PER = globalThis.DEMO_PER ?? null
// una persona per link (Marco, 30-11: «inviabile a più persone… se mai più link»): …/uno-case/?chi=Massimo tiene demo e scelte
// di Massimo separate da quelle di un collega, anche sullo stesso tablet
const CHI = PER ? (new URLSearchParams(location.search).get('chi') ?? '').trim().slice(0, 40) : ''
const CHIAVE = 'mirion-demo:immobiliare-v2' + (PER ? '-' + PER : '') + (CHI ? '-' + CHI.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '') : '')
// a chi arrivano le scelte inviate dal riepilogo (Marco, 30-11, ha dato lui questo indirizzo)
const DESTINATARIO = 'marcogiani98mail@gmail.com'
// i temi selezionabili (Marco, 29-11: «una versione con la palette loro e il loro logo … inserisci il tema nei selezionabili»).
// Il logo di Uno Case si carica dal loro sito (lo stesso indirizzo che usa il loro sito); se non arriva resta il nome scritto.
const TEMI = {
  mirion: { nome: 'Mirion', agenzia: 'La tua agenzia', motto: 'La casa giusta, raccontata bene', logo: null },
  unocase: { nome: 'Uno Case', agenzia: 'Uno Case Immobiliare', motto: 'Ivrea · la video-agenzia del Canavese', logo: 'https://media.agestaweb.it/siti/00965/public/foto/Uno_Case_Logo.jpg', gestionale: 'AgestaNET' }
}
const tema = () => TEMI[PER ?? S.tema] ?? TEMI.mirion
function logo (classe = 'logo') {
  const T = tema(); const d = h('div', { class: classe + (T.logo ? ' con-logo' : ''), 'aria-hidden': 'true' })
  if (T.logo) { const i = h('img', { src: T.logo, alt: '' }); i.onerror = () => { d.classList.remove('con-logo'); d.textContent = 'UC' }; d.append(i) } else d.innerHTML = '<svg viewBox="0 0 24 24"><path d="M5 18V7l7 5.5L19 7v11"/></svg>'
  return d
}
const PROPRIE = {
  casa: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"><path d="M40,216V112L128,40l88,72V216Z"/><path d="M104,216V152h48v64"/></g>',
  chiave: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"><circle cx="84" cy="172" r="44"/><path d="M115,141,212,44"/><path d="M180,76l28,28"/><path d="M156,100l20,20"/></g>',
  luogo: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"><path d="M128,232s72-64,72-128a72,72,0,0,0-144,0C56,168,128,232,128,232Z"/><circle cx="128" cy="104" r="24"/></g>',
  stretta: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"><path d="M24,104l40-40,40,16h48l40-16,40,40-40,48H168l-40,40-56-56"/><path d="M104,80l-24,32a16,16,0,0,0,24,20l24-20,48,48"/></g>',
  euro: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"><path d="M184,64a72,72,0,1,0,0,128"/><path d="M40,112h96M40,144h88"/></g>',
  megafono: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"><path d="M200,48V192L104,152H56a24,24,0,0,1-24-24V112A24,24,0,0,1,56,88h48Z"/><path d="M104,152l16,56H88L72,152"/><path d="M224,104v32"/></g>',
  letto: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"><path d="M24,208V56"/><path d="M24,168H232v40"/><path d="M104,168V104h104a24,24,0,0,1,24,24v40"/><circle cx="64" cy="128" r="20"/></g>',
  cuore: '<path fill="currentColor" d="M128,224S24,168,24,102A54,54,0,0,1,128,82a54,54,0,0,1,104,20C232,168,128,224,128,224Z"/>',
  cuoreV: '<path fill="none" stroke="currentColor" stroke-width="16" stroke-linejoin="round" d="M128,216S32,164,32,104A50,50,0,0,1,128,84a50,50,0,0,1,96,20C224,164,128,216,128,216Z"/>',
  drone: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"><rect x="96" y="104" width="64" height="48" rx="12"/><path d="M96,112,60,76M160,112l36-36M96,144l-36,36M160,144l36,36"/><path d="M36,76h48M172,76h48M36,180h48M172,180h48"/></g>',
  video: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"><rect x="24" y="64" width="160" height="128" rx="16"/><path d="M184,112l48-28v88l-48-28"/></g>',
  divano: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"><path d="M56,120V88a24,24,0,0,1,24-24h96a24,24,0,0,1,24,24v32"/><path d="M40,120a16,16,0,0,1,16,16v24H200V136a16,16,0,0,1,32,0v56H24V136A16,16,0,0,1,40,120Z"/><path d="M48,192v24M208,192v24"/></g>',
  cubo: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linejoin="round"><path d="M128,24,224,76V180l-96,52L32,180V76Z"/><path d="M32,76l96,52,96-52M128,128V232"/></g>',
  whatsapp: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"><path d="M45,190A96,96,0,1,1,66,211L32,224Z"/><path d="M96,96c0,40,24,64,64,64l12-20-24-12-12,12c-12-4-24-16-28-28l12-12L108,76Z"/></g>',
  instagram: '<g fill="none" stroke="currentColor" stroke-width="16"><rect x="32" y="32" width="192" height="192" rx="52"/><circle cx="128" cy="128" r="40"/><circle cx="182" cy="74" r="6" fill="currentColor"/></g>',
  telefono: '<path fill="none" stroke="currentColor" stroke-width="16" stroke-linejoin="round" d="M92,40,60,44c-12,2-20,12-20,24,8,80,68,140,148,148,12,0,22-8,24-20l4-32-48-20-20,24a120,120,0,0,1-52-52l24-20Z"/>',
  sito: '<g fill="none" stroke="currentColor" stroke-width="16"><circle cx="128" cy="128" r="96"/><path d="M32,128H224M128,32c-32,32-32,160,0,192M128,32c32,32,32,160,0,192"/></g>',
  portale: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"><rect x="32" y="48" width="192" height="160" rx="16"/><path d="M32,96H224"/><path d="M72,144l24,24,48-48"/></g>',
  scopa: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"><path d="M200,32,128,128"/><path d="M96,112l64,48-24,64c-40,0-88-32-104-64Z"/></g>',
  grafico: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round"><path d="M40,216H224"/><path d="M72,184V128M120,184V88M168,184V112M216,184V56"/></g>',
  spina: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"><path d="M96,32V80M160,32V80"/><path d="M64,80H192v40a64,64,0,0,1-128,0Z"/><path d="M128,184v40"/></g>',
  dashboard: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linejoin="round"><rect x="32" y="32" width="80" height="96" rx="12"/><rect x="144" y="32" width="80" height="56" rx="12"/><rect x="32" y="160" width="80" height="64" rx="12"/><rect x="144" y="120" width="80" height="104" rx="12"/></g>'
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
const euro = n => new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0, useGrouping: 'always' }).format(n || 0)
const num = n => new Intl.NumberFormat('it-IT', { useGrouping: 'always' }).format(n || 0)
const oggi = D.giorno(0)
const dataBella = (iso, o = { weekday: 'short', day: 'numeric', month: 'short' }) => new Date(iso + 'T12:00').toLocaleDateString('it-IT', o)
const fraGiorni = iso => Math.round((new Date(iso + 'T12:00') - new Date(oggi + 'T12:00')) / 864e5)
const tempoFa = iso => { const m = Math.round((Date.now() - new Date(iso)) / 6e4); if (m < 60) return `${Math.max(1, m)} min fa`; if (m < 1440) { const o = Math.round(m / 60); return o === 1 ? 'un\'ora fa' : `${o} ore fa` } const g = Math.round(m / 1440); return g === 1 ? 'ieri' : `${g} giorni fa` }
const iniziali = n => n.split(/\s+/).filter(x => /^[A-ZÀ-Ú]/.test(x)).slice(0, 2).map(x => x[0]).join('')
const nuovoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6)

// ---------- lo stato: dati di esempio, poi quello che si tocca ----------
function inizio () {
  return {
    agenzia: { nome: 'La tua agenzia', citta: 'Ivrea', motto: 'La casa giusta, raccontata bene' },
    immobili: structuredClone(D.IMMOBILI), clienti: structuredClone(D.CLIENTI), richieste: structuredClone(D.RICHIESTE),
    visite: structuredClone(D.VISITE), trattative: structuredClone(D.TRATTATIVE), arrivi: structuredClone(D.ARRIVI), social: structuredClone(D.SOCIAL),
    fatte: {}, preferiti: ['i3'], collegati: { ia: true, google: true, whatsapp: true, meta: true, youtube: true, portali: true, gestionale: true, booking: true, banca: true, sito: true }, profilo: 'acquirente', messaggi: [
      { mio: false, testo: 'Buongiorno Francesca, il notaio ha confermato la data del rogito. Le mando la bozza dell\'atto appena arriva.', quando: D.fa(30) },
      { mio: true, testo: 'Perfetto, grazie! Per la delibera del mutuo la banca dice fine settimana.', quando: D.fa(28) }
    ], feedback: [
      { quando: D.fa(70), voto: 'Piace molto', nota: 'Luminoso, la zona è perfetta. Il prezzo un po\' alto per i lavori della cucina.' },
      { quando: D.fa(150), voto: 'Piace', nota: 'Bello il soffitto a volta. Cercano un posto auto vicino.' },
      { quando: D.fa(220), voto: 'Non fa per noi', nota: 'Volevano un piano più basso.' }
    ], esempio: true, guida: PER ? 0 : null
  }
}
let S
try { S = JSON.parse(localStorage.getItem(CHIAVE)) } catch {}
if (!S || !S.immobili) S = inizio()
if (PER && S.guida == null) S.guida = 0 // nel link per il cliente la guida resta sempre accesa (Marco, 30-11)
let REALE = null // mentre si disegna con un ruolo, S è la sua vista e qui resta lo stato vero
const salva = () => { try { localStorage.setItem(CHIAVE, JSON.stringify(REALE ?? S)) } catch {} }
const cambia = fn => { fn(S); salva(); disegna() }
const imm = id => S.immobili.find(x => x.id === id)
const agente = id => D.AGENTI.find(a => a.id === id) ?? D.AGENTI[0]
// i ruoli, come nella prova di Mirion Alpha (Marco, 29-11: «una versione titolare, collaboratore ecc come nelle altre»):
// la titolare vede tutto; il responsabile tutto il lavoro ma non i conti; il collaboratore solo i suoi immobili, clienti e visite
const RUOLI = {
  titolare: { nome: 'Titolare', chi: 'a1', vede: null },
  responsabile: { nome: 'Responsabile', chi: 'a4', vede: ['voi', 'oggi', 'richieste', 'immobili', 'agenda', 'clienti', 'trattative', 'brevi', 'social', 'portali', 'squadra'] },
  collaboratore: { nome: 'Collaboratore', chi: 'a2', vede: ['oggi', 'richieste', 'immobili', 'agenda', 'clienti', 'trattative', 'social'], solo: true }
}
const ruolo = () => RUOLI[S.ruolo] ?? RUOLI.titolare
const puoVedere = pag => pag === 'scelte' || !ruolo().vede || ruolo().vede.includes(pag === 'immobile' ? 'immobili' : pag)
function vistaRuolo (s) {
  const r = RUOLI[s.ruolo] ?? RUOLI.titolare; if (!r.solo) return s
  const mio = x => x.agente === r.chi, miei = new Set(s.immobili.filter(mio).map(i => i.id))
  return { ...s, immobili: s.immobili.filter(mio), clienti: s.clienti.filter(mio), visite: s.visite.filter(mio), trattative: s.trattative.filter(t => miei.has(t.immobile)), richieste: s.richieste.filter(q => !q.immobile || miei.has(q.immobile)) }
}
let avvisoT
function avviso (testo) { const a = document.getElementById('avviso'); a.textContent = testo; a.hidden = false; clearTimeout(avvisoT); avvisoT = setTimeout(() => { a.hidden = true }, 3400) }

// ---------- la copertina disegnata (nessuna foto vera) ----------
function copertina (i, grande = false) {
  const [a, b] = i.cielo; const idc = 'g' + i.id + (grande ? 'G' : '')
  const forme = {
    palazzo: '<rect x="120" y="70" width="160" height="150" rx="6" fill="#f6eefc" opacity=".92"/>' + [0, 1, 2, 3].map(r => [0, 1, 2, 3].map(c => `<rect x="${138 + c * 36}" y="${88 + r * 32}" width="20" height="20" rx="3" fill="${b}" opacity=".55"/>`).join('')).join('') + '<rect x="186" y="186" width="28" height="34" rx="3" fill="#2a1736" opacity=".7"/>',
    attico: '<rect x="110" y="90" width="180" height="130" rx="6" fill="#f6eefc" opacity=".9"/><rect x="150" y="60" width="110" height="32" rx="5" fill="#fff"/><rect x="140" y="88" width="130" height="5" fill="#2a1736" opacity=".4"/>' + [0, 1, 2].map(r => [0, 1, 2, 3].map(c => `<rect x="${128 + c * 40}" y="${108 + r * 34}" width="24" height="20" rx="3" fill="${a}" opacity=".6"/>`).join('')).join(''),
    villa: '<path d="M90 140 L170 90 L250 140 Z" fill="#fff"/><rect x="100" y="138" width="140" height="82" fill="#f6eefc"/><rect x="235" y="160" width="90" height="60" fill="#f6eefc" opacity=".85"/><rect x="120" y="160" width="26" height="24" rx="3" fill="' + b + '" opacity=".6"/><rect x="190" y="160" width="26" height="24" rx="3" fill="' + b + '" opacity=".6"/><rect x="155" y="180" width="28" height="40" rx="3" fill="#2a1736" opacity=".6"/><ellipse cx="300" cy="234" rx="60" ry="9" fill="#7fd1c7" opacity=".8"/>',
    casa: '<path d="M110 140 L190 80 L270 140 Z" fill="#fff"/><rect x="120" y="138" width="140" height="82" fill="#f6eefc"/><rect x="140" y="156" width="28" height="24" rx="3" fill="' + a + '" opacity=".6"/><rect x="212" y="156" width="28" height="24" rx="3" fill="' + a + '" opacity=".6"/><rect x="176" y="178" width="28" height="42" rx="3" fill="#2a1736" opacity=".6"/>',
    moderna: '<rect x="100" y="110" width="120" height="110" fill="#fff"/><rect x="200" y="140" width="110" height="80" fill="#f6eefc" opacity=".9"/><rect x="112" y="124" width="96" height="40" rx="2" fill="' + b + '" opacity=".5"/><rect x="214" y="156" width="80" height="34" rx="2" fill="' + a + '" opacity=".5"/><rect x="96" y="104" width="128" height="8" fill="#2a1736" opacity=".5"/>',
    rustico: '<path d="M110 130 L200 80 L290 130 Z" fill="#c9a27e"/><rect x="120" y="128" width="160" height="92" fill="#e9d8c4"/>' + [0, 1, 2, 3, 4].map(k => `<rect x="${126 + k * 30}" y="${136 + (k % 2) * 30}" width="22" height="12" rx="2" fill="#b38b66" opacity=".5"/>`).join('') + '<rect x="186" y="176" width="30" height="44" rx="14" fill="#5a3c2a" opacity=".7"/>',
    ufficio: '<rect x="140" y="50" width="120" height="170" rx="4" fill="#f6eefc" opacity=".92"/>' + [0, 1, 2, 3, 4].map(r => `<rect x="150" y="${62 + r * 30}" width="100" height="18" rx="2" fill="${b}" opacity=".5"/>`).join(''),
    terreno: '<path d="M0 200 Q100 170 200 190 T400 180 V250 H0 Z" fill="#9ff0c2" opacity=".7"/><rect x="150" y="160" width="100" height="40" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="8 6"/><circle cx="80" cy="170" r="22" fill="#5fbf8f" opacity=".8"/><rect x="77" y="185" width="6" height="18" fill="#5a3c2a"/>',
    lago: '<path d="M0 200 Q200 185 400 200 V250 H0 Z" fill="#7fd1c7" opacity=".8"/><path d="M140 150 L200 110 L260 150 Z" fill="#fff"/><rect x="150" y="148" width="100" height="52" fill="#f6eefc"/><rect x="186" y="166" width="26" height="34" rx="3" fill="#2a1736" opacity=".6"/>',
    schiera: [0, 1, 2].map(k => `<path d="M${90 + k * 76} 140 L${128 + k * 76} 104 L${166 + k * 76} 140 Z" fill="#fff"/><rect x="${96 + k * 76}" y="138" width="64" height="82" fill="#f6eefc" opacity="${k === 1 ? 1 : 0.8}"/><rect x="${116 + k * 76}" y="176" width="24" height="44" rx="3" fill="#2a1736" opacity=".55"/>`).join('')
  }
  const d = h('div', { class: grande ? 'scheda-cop' : 'cop' })
  d.innerHTML = `<svg viewBox="0 0 400 250" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="${idc}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="400" height="250" fill="url(#${idc})"/><circle cx="330" cy="60" r="26" fill="#fff" opacity=".35"/><path d="M0 170 Q120 120 220 160 T400 140 V250 H0 Z" fill="#2a1736" opacity=".18"/>${forme[i.forma] ?? forme.casa}<rect y="220" width="400" height="30" fill="#2a1736" opacity=".25"/></svg>`
  return d
}
const prezzoDi = i => i.tipo === 'vendita' ? euro(i.prezzo) : i.tipo === 'affitto' ? euro(i.prezzo) + ' al mese' : euro(i.prezzo) + ' a notte'
const MEDIA = { video: ['video', 'Video'], drone: ['drone', 'Drone'], staging: ['divano', 'Home staging'], render: ['cubo', 'Render'], foto: ['instagram', 'Foto'] }
const STATI = { pubblicato: ['ok', 'Online'], trattativa: ['att', 'In trattativa'], venduto: ['t', 'Venduto'], nuovo: ['no', 'Da preparare'] }
function scheda (i, { cliente = false } = {}) {
  const c = copertina(i)
  const sui = h('div', { class: 'sui' }, cliente ? i.media.filter(m => m !== 'foto').map(m => h('span', { class: 'pill' }, ic(MEDIA[m][0]), MEDIA[m][1])) : h('span', { class: 'pill' }, STATI[i.stato][1]))
  c.append(sui)
  if (cliente) {
    const pref = S.preferiti.includes(i.id)
    c.append(h('button', { class: 'cuore', type: 'button', 'aria-pressed': String(pref), 'aria-label': pref ? 'Togli dai preferiti' : 'Salva nei preferiti', onclick: e => { e.preventDefault(); e.stopPropagation(); cambia(s => { s.preferiti = pref ? s.preferiti.filter(x => x !== i.id) : [...s.preferiti, i.id] }); avviso(pref ? 'Tolto dai preferiti.' : 'Salvato: ti avvisiamo se cambia il prezzo.') } }, ic(pref ? 'cuore' : 'cuoreV')))
  }
  return h('a', { class: 'imm', href: cliente ? `#c/casa/${i.id}` : `#g/immobile/${i.id}` }, c,
    h('div', { class: 'corpo' },
      h('div', { class: 'prezzo' }, prezzoDi(i)),
      h('b', {}, i.titolo),
      h('div', { class: 'dove' }, `${i.comune} · ${i.zona}`),
      h('div', { class: 'misure' }, h('span', {}, `${num(i.mq)} mq`), i.locali ? h('span', {}, `${i.locali} locali`) : null, i.bagni ? h('span', {}, `${i.bagni} bagni`) : null, i.classe !== '—' ? h('span', {}, `Classe ${i.classe}`) : null),
      cliente ? null : h('div', { class: 'conta' }, h('span', {}, `${i.online} giorni online`), h('span', {}, `${i.visite} visite`), h('span', {}, `${i.richieste} richieste`), h('span', {}, `Rif. ${i.rif}`))))
}
// chi in rubrica cerca proprio questo immobile
function adatti (i) {
  return S.clienti.filter(c => c.cerca && c.cerca.tipo === i.tipo && c.cerca.comuni.includes(i.comune) && i.prezzo <= c.cerca.max * 1.05 && (!c.cerca.locali || i.locali >= c.cerca.locali - 1))
}

// ---------- IA simulata: scrive piano, come la card vera ----------
function cartaIA (testo, titolo = 'Mirion · IA') {
  const box = h('div', { class: 'ia' }, h('div', { class: 'chi-ia' }, ic('sparkle'), titolo, h('span', { class: 'pill', style: { marginLeft: 'auto', textTransform: 'none', letterSpacing: 0 } }, 'IA di Mirion')))
  const t = document.createTextNode(''); const cur = h('span', { class: 'cursore' }); box.append(t, cur)
  let k = 0; const passo = () => { k = Math.min(testo.length, k + 3 + Math.floor(Math.random() * 4)); t.data = testo.slice(0, k); if (k < testo.length) setTimeout(passo, 16); else cur.remove() }
  setTimeout(passo, 300)
  return box
}
function bottoneIA (etichetta, testo, dove, titolo) {
  return h('button', { class: 'quieto', type: 'button', onclick: e => { const p = document.getElementById(dove); p.replaceChildren(cartaIA(typeof testo === 'function' ? testo() : testo, titolo)); e.currentTarget.blur() } }, ic('sparkle'), etichetta)
}

// ---------- la cornice: striscia della demo ----------
// «Spiegazioni» (Marco, 29-11: «la demo in caso gliela mando fai la spuntina dove gli viene spiegato cosa fanno le cose»):
// accese di base, così chi apre la demo da solo capisce ogni pagina; si spengono dalla striscia in alto
const SPIEGA = {
  voi: ['Come lavorate oggi, fase per fase, e cosa fa Mirion al vostro posto.', 'L\'abbiamo ricostruito dal vostro sito e dai social: lo sistemiamo noi appena abbiamo i vostri dati giusti.'],
  oggi: ['La prima pagina della giornata: i numeri, le visite di oggi e le cose che Mirion propone di fare, già pronte da approvare.', 'Con i collegamenti accesi i numeri arrivano da soli da portali, mail, WhatsApp e agenda.'],
  richieste: ['Tutte le richieste in una casella: portali, sito, WhatsApp, Instagram, telefono. Per ognuna Mirion prepara la risposta con gli immobili giusti.', 'Le richieste dei portali e del sito si leggono dalla vostra mail; WhatsApp e Instagram dai loro collegamenti. La prima risposta può partire da sola (si sceglie in Portali); il resto lo scrive una persona.'],
  immobili: ['Il vostro portafoglio: stato, mandato, prezzo, dove è pubblicato e quanti clienti in rubrica sono adatti.', 'Arriva ogni notte dal flusso del vostro gestionale annunci, da solo: la pubblicazione sui portali resta lì.'],
  immobile: ['La scheda di un immobile: annuncio, report per il proprietario e valutazione scritti dall\'IA, clienti adatti, documenti, cartello per la vetrina.', 'Le bozze dell\'IA le controlla sempre l\'agente prima di usarle.'],
  agenda: ['Le visite, le valutazioni e i rogiti della settimana, per agente.', 'È il calendario Google di ogni agente: una visita prenotata dall\'area clienti compare qui da sola.'],
  clienti: ['La rubrica: chi cerca, chi vende, chi sta comprando, con le preferenze e chi va richiamato.', 'Ogni richiesta nuova diventa un cliente, senza ricopiarla.'],
  trattative: ['Le trattative dalla proposta al rogito, con i documenti e gli adempimenti (antiriciclaggio, privacy, fattura).', 'Mirion tiene la lista e le scadenze; le verifiche le fate voi.'],
  brevi: ['Gli affitti brevi: arrivi, partenze, pulizie e messaggi agli ospiti.', 'I calendari arrivano da Booking e Airbnb con il loro link iCal.'],
  social: ['Il calendario dei contenuti legato agli immobili: video, drone, reel, e quali portano richieste.', 'Con Instagram, Facebook e YouTube collegati si vedono i numeri veri.'],
  portali: ['Tutti i portali insieme: quante richieste porta ognuno, quanto costa ogni richiesta, quali annunci vanno e quali sono fermi, i messaggi automatici ai contatti e i controlli prima di pubblicare un annuncio.', 'Le richieste arrivano in tempo reale dalla vostra mail; gli annunci ogni notte dal flusso del vostro gestionale; le visualizzazioni restano nel pannello di ogni portale. I costi degli abbonamenti li inserite voi una volta.'],
  squadra: ['Chi fa cosa: impegni, immobili e provvigioni di ogni persona.', 'Ognuno vede il suo lavoro; il titolare vede tutto. Prova i ruoli dalla striscia in alto.'],
  conti: ['Provvigioni incassate e in arrivo, spese e quanto costa ogni richiesta per canale.', 'Con la banca collegata, incassi e spese entrano da soli dal conto, in sola lettura. Solo il titolare vede questa pagina.'],
  collegamenti: ['Qui la demo diventa la vostra Mirion: in alto l\'installazione a passi per quello che collegate da soli, sotto quello che installiamo noi quando veniamo.', 'Le password le inserite voi; le chiavi restano sul server, mai nel browser.'],
  cerca: ['L\'area dei vostri clienti, dal telefono: chi cerca casa trova gli immobili, li salva e prenota la visita.', 'Con il vostro nome e il vostro logo. La visita prenotata arriva nell\'agenda dell\'agente.'],
  casa: ['La scheda che vede il cliente: foto, video, dati e il tasto per prenotare la visita scegliendo il giorno.', null],
  preferiti: ['Le case che il cliente ha salvato: Mirion gli scrive se cambia il prezzo.', null],
  visite: ['Gli appuntamenti del cliente, con il promemoria il giorno prima.', null],
  pratica: ['Chi sta comprando segue la pratica passo per passo fino al rogito, con i documenti che mancano.', 'Meno telefonate per chiedere «a che punto siamo».'],
  vendo: ['Chi vende vede visite, commenti dei visitatori e numeri del suo annuncio: la «comunicazione continua» del vostro metodo.', null],
  valuta: ['La richiesta di valutazione online: diventa un cliente venditore nelle vostre Richieste.', null],
  messaggi: ['I messaggi con l\'agenzia, nello stesso posto della pratica.', 'Con WhatsApp collegato arrivano anche lì.']
}
const spiegaAccese = () => PER ? true : S.spiega !== false
function spiegazione (pag) {
  const x = SPIEGA[pag]; if (!x || !spiegaAccese()) return null
  return h('div', { class: 'spiega' }, h('span', { class: 'tondo' }, ic('book-open-text')), h('div', {}, h('b', {}, 'Cosa fa questa pagina'), h('p', {}, x[0]), x[1] ? h('small', {}, x[1]) : null))
}
function striscia (lato) {
  return h('div', { class: 'striscia-prova' },
    h('span', { class: 'pill t' }, 'Demo'), h('b', { class: 'marchio' }, 'Mirion per agenzie immobiliari'), 
    h('a', { class: 'chip', href: '#g/oggi', 'aria-pressed': String(lato === 'g') }, ic('dashboard'), ' Gestionale'),
    h('a', { class: 'chip', href: '#c/cerca', 'aria-pressed': String(lato === 'c') }, ic('casa'), ' Area clienti'),
    lato === 'g' ? [h('span', { class: 'piccolo' }, 'Chi sei'), Object.entries(RUOLI).map(([k, x]) => h('button', { class: 'chip', type: 'button', 'aria-pressed': String((S.ruolo ?? 'titolare') === k), onclick: () => { cambia(s => { s.ruolo = k }); avviso(`${x.nome}: ${agente(x.chi).nome}. ${k === 'titolare' ? 'Vede tutto.' : k === 'responsabile' ? 'Vede tutto il lavoro, non i conti.' : 'Vede solo i suoi immobili, clienti e visite.'}`) } }, x.nome))] : null,
    PER ? null : [h('span', { class: 'piccolo' }, 'Tema'), Object.entries(TEMI).map(([k, x]) => h('button', { class: 'chip', type: 'button', 'aria-pressed': String((S.tema ?? 'mirion') === k), onclick: () => { cambia(s => { s.tema = k }); avviso(k === 'unocase' ? 'Tema Uno Case: logo e colori loro.' : 'Tema Mirion.') } }, x.nome))],
    PER ? null : h('button', { class: 'chip', type: 'button', 'aria-pressed': String(S.guida != null), onclick: () => S.guida != null ? cambia(s => { s.guida = null }) : vaiGuida(0) }, ic('target'), ' Guida'),
    PER ? null : h('button', { class: 'chip', type: 'button', 'aria-pressed': String(spiegaAccese()), onclick: () => cambia(s => { s.spiega = !spiegaAccese() }) }, ic('book-open-text'), ' Spiegazioni'),
    h('a', { class: 'quieto', href: '#' }, ic('squares-four'), 'Inizio'),
    h('button', { class: 'quieto', type: 'button', onclick: () => { S = inizio(); salva(); avviso('Demo come all\'inizio.'); disegna() } }, ic('arrow-counter-clockwise'), 'Ricomincia'))
}

// ---------- la porta: scegli il lato ----------
function porta () {
  document.body.classList.remove('lato-clienti')
  return h('div', {}, striscia(''), h('div', { class: 'porta' }, h('section', { class: 'card' },
    h('div', { class: 'riga', style: { gap: '14px', marginBottom: '6px' } }, tema().logo ? logo('logo grande') : null, h('p', { class: 'sopra' }, tema().logo ? `Mirion Alpha · proposta per ${tema().agenzia}` : 'Mirion Alpha · per agenzie immobiliari')),
    h('h1', {}, 'Il gestionale dell\'agenzia e l\'area dei vostri clienti, nella stessa app'),
    PER ? h('a', { class: 'novita', href: '#g/portali' }, h('span', { class: 'tondo' }, ic('portale')), h('div', {}, h('b', {}, 'Quello che ci avete chiesto: tutti i portali in uno'), h('span', {}, 'Richieste e costi di ogni portale, annunci che vanno e annunci fermi, messaggi automatici ai contatti e annunci controllati prima di pubblicarli.')), h('span', { class: 'vai' }, 'Apri Portali', ic('arrow-right'))) : null,
    h('p', { class: 'sotto' }, 'Immobili, richieste da portali e social, visite, trattative fino al rogito, affitti brevi e contenuti video in un posto solo. I clienti cercano casa, prenotano la visita e seguono la pratica dal telefono; voi lo vedete subito. Si può toccare tutto.'),
    h('nav', { class: 'lati', 'aria-label': 'I due lati' },
      h('a', { class: 'lato', href: '#g/voi' }, h('span', { class: 'tondo' }, ic('dashboard')), h('b', {}, 'Il gestionale dell\'agenzia'),
        h('span', {}, 'Dal computer o dal tablet, per titolare e agenti.'),
        h('ul', {}, h('li', {}, 'Oggi: cosa fare prima, visite e numeri'), h('li', {}, 'Richieste da Immobiliare.it, Idealista, sito, WhatsApp e Instagram in una casella'), h('li', {}, 'Immobili con mandato, media, portali e clienti adatti'), h('li', {}, 'Trattative con documenti fino al rogito'), h('li', {}, 'Affitti brevi, social e video, squadra, conti')),
        h('span', { class: 'vai' }, 'Apri il gestionale', ic('arrow-right'))),
      h('a', { class: 'lato cl', href: '#c/cerca' }, h('span', { class: 'tondo' }, ic('casa')), h('b', {}, 'L\'area dei vostri clienti'),
        h('span', {}, 'Dal telefono, con il vostro nome sopra.'),
        h('ul', {}, h('li', {}, 'Chi cerca: trova casa, salva, prenota la visita'), h('li', {}, 'Chi compra: segue la pratica passo per passo'), h('li', {}, 'Chi vende: vede visite, commenti e numeri del suo annuncio'), h('li', {}, 'Valutazione della casa chiesta online')),
        h('span', { class: 'vai' }, 'Apri l\'area clienti', ic('arrow-right')))),
    h('p', { class: 'nota' }, 'Collegata a Google, WhatsApp Business, Instagram e Facebook, YouTube, portali immobiliari, Booking e Airbnb, sito dell\'agenzia.'))))
}

// ======================================================================
// IL GESTIONALE
// ======================================================================
const VOCI = [
  ['voi', 'Il vostro lavoro', 'target'], ['oggi', 'Oggi', 'house'], ['richieste', 'Richieste', 'paper-plane-tilt'], ['immobili', 'Immobili', 'casa'], ['agenda', 'Agenda', 'calendar-dots'],
  ['clienti', 'Clienti', 'users-three'], ['trattative', 'Trattative', 'stretta'], ['brevi', 'Affitti brevi', 'letto'], ['social', 'Social e video', 'megafono'],
  ['portali', 'Portali', 'portale'], ['squadra', 'Squadra', 'briefcase'], ['conti', 'Conti', 'euro'], ['collegamenti', 'Collegamenti', 'spina'],
  ...(PER ? [['scelte', 'Le vostre scelte', 'check-square']] : [])
]
function gestionale (pag, arg) {
  document.body.classList.remove('lato-clienti')
  const nuove = S.richieste.filter(r => r.stato === 'nuova').length
  const barra = h('nav', { class: 'barra card', 'aria-label': 'Sezioni' },
    h('div', { class: 'chi' }, logo(), h('div', {}, h('b', {}, tema().agenzia), h('small', {}, ruolo().vede ? `${agente(ruolo().chi).nome} · ${ruolo().nome.toLowerCase()}` : 'Mirion Alpha · agenzia'))),
    VOCI.filter(([id]) => puoVedere(id)).map(([id, nome, i]) => h('a', { href: '#g/' + id, 'aria-current': (pag === id || (pag === 'immobile' && id === 'immobili')) ? 'page' : null }, ic(i), h('span', {}, nome), id === 'richieste' && nuove ? h('span', { class: 'pill t', style: { marginLeft: 'auto', padding: '1px 8px' } }, nuove) : null)))
  const P = { voi: pVoi, oggi: pOggi, richieste: pRichieste, immobili: pImmobili, immobile: pImmobile, agenda: pAgenda, clienti: pClienti, trattative: pTrattative, brevi: pBrevi, social: pSocial, portali: pPortali, squadra: pSquadra, conti: pConti, collegamenti: pCollegamenti, scelte: pScelte }
  return h('div', {}, striscia('g'), h('div', { class: 'app' }, barra, h('section', { class: 'pagina card' }, spiegazione(puoVedere(pag) && P[pag] ? pag : 'oggi'), (puoVedere(pag) && P[pag] ? P[pag] : pOggi)(arg))))
}

function pOggi () {
  const ora = new Date().getHours(); const saluto = ora < 13 ? 'Buongiorno' : ora < 18 ? 'Buon pomeriggio' : 'Buonasera'
  const visiteOggi = S.visite.filter(v => v.giorno === oggi).sort((a, b) => a.ora.localeCompare(b.ora))
  const nuove = S.richieste.filter(r => r.stato === 'nuova')
  const scad = S.immobili.filter(i => i.stato !== 'venduto' && fraGiorni(i.mandato) <= 14)
  const prevMese = S.trattative.filter(t => t.fase >= 2 && !t.unita).reduce((s, t) => s + t.offerta * t.provvigione / 100, 0)
  const proposte = []
  if (nuove.length) proposte.push({ icona: 'paper-plane-tilt', t: `${nuove.length} richieste senza risposta`, s: (() => { const v = nuove.reduce((a, r) => r.quando < a.quando ? r : a); return `La più vecchia: ${v.da}, ${tempoFa(v.quando)}. Preparo le risposte con gli immobili giusti.` })(), b: 'Rispondi', fai: () => { location.hash = 'g/richieste' } })
  const pv = imm('i4'); if (pv && !S.fatte.reportPV) proposte.push({ icona: 'grafico', t: 'Pavone Canavese: mandato in scadenza fra ' + fraGiorni(pv.mandato) + ' giorni', s: `${pv.online} giorni online, ${pv.visite} visite e nessuna proposta. Preparo il report per la proprietaria con la proposta di ritocco del prezzo.`, b: 'Prepara il report', fai: () => { cambia(s => { s.fatte.reportPV = true }); location.hash = 'g/immobile/i4?report' } })
  const bf = imm('i6'); if (bf && fraGiorni(bf.mandato) < 0 && !S.fatte.rinnovoBF) proposte.push({ icona: 'warning', t: 'Rustico di Borgofranco: mandato scaduto da ' + (-fraGiorni(bf.mandato)) + ' giorni', s: 'Metto in agenda la telefonata ai proprietari per il rinnovo, domani alle 9.', b: 'Mettila in agenda', fai: () => cambia(s => { s.fatte.rinnovoBF = true; s.visite.push({ id: nuovoId(), giorno: D.giorno(1), ora: '09:00', immobile: 'i6', cliente: 'Telefonata rinnovo mandato', agente: 'a3', tipo: 'servizio', nuovo: true }); avviso('Fatto: domani alle 9, in agenda di Marta.') }) })
  const ad = adatti(imm('i3') ?? {}); if (ad.length && !S.fatte.schedaBN) proposte.push({ icona: 'users-three', t: ad.length === 1 ? `La villa di Banchette va bene per un cliente in rubrica` : `La villa di Banchette va bene per ${ad.length} clienti in rubrica`, s: ad.map(c => c.nome).join(', ') + (ad.length === 1 ? '. Gli mando la scheda con il video del drone.' : '. Mando la scheda con il video a tutti.'), b: 'Manda la scheda', fai: () => cambia(s => { s.fatte.schedaBN = true; avviso('Scheda mandata via mail e WhatsApp, con il video del drone.') }) })
  if (!S.fatte.recensione) proposte.push({ icona: 'sparkle', t: 'Dopo il rogito di Strambino, chiedi la recensione', s: 'Dopodomani rogito del trilocale venduto in 26 giorni. Mando ai clienti il link della recensione Google con due righe di ringraziamento.', b: 'Programma', fai: () => cambia(s => { s.fatte.recensione = true; avviso('Messaggio programmato per dopodomani alle 12, dopo il rogito.') }) })
  if (!S.fatte.gruppo) proposte.push({ icona: 'calendar-dots', t: 'Bilocale vicino alla stazione: 23 richieste in 6 giorni', s: 'Propongo un open house sabato dalle 10 alle 12 e scrivo a tutti con l\'orario.', b: 'Organizza', fai: () => cambia(s => { s.fatte.gruppo = true; const sab = [...Array(7)].map((_, k) => D.giorno(k)).find(g => new Date(g + 'T12:00').getDay() === 6); s.visite.push({ id: nuovoId(), giorno: sab, ora: '10:00', immobile: 'i8', cliente: 'Open house (23 interessati)', agente: 'a2', nuovo: true }); avviso('Open house in agenda sabato alle 10.') }) })
  const numeri = [
    ['Richieste nuove', nuove.length, 'g/richieste', true], ['Visite oggi', visiteOggi.length, 'g/agenda'], ['Trattative aperte', S.trattative.filter(t => t.fase < 3).length, 'g/trattative'],
    ['Mandati in scadenza', scad.length, 'g/immobili'], [ruolo().solo ? 'Le tue provvigioni in arrivo' : 'Provvigioni in arrivo', euro(prevMese), puoVedere('conti') ? 'g/conti' : 'g/trattative', true]
  ]
  return h('div', {},
    h('div', { class: 'testa' }, h('div', {}, h('h1', {}, `${saluto}, ${agente(ruolo().chi).nome.split(' ')[0]}`), h('p', {}, dataBella(oggi, { weekday: 'long', day: 'numeric', month: 'long' }) + ' · ' + tema().agenzia))),
    h('div', { class: 'numeri' }, numeri.map(([t, n, href, caldo]) => h('a', { class: 'numero' + (caldo ? ' caldo' : ''), href: '#' + href }, h('b', {}, n), h('span', {}, t)))),
    h('div', { class: 'due-col', style: { marginTop: '16px' } },
      h('div', {},
        h('div', { class: 'blocco', id: 'propone' }, h('div', { class: 'riga-t' }, h('h2', {}, ic('sparkle'), `Mirion propone (${proposte.length})`), bottoneIA('Cosa faccio prima?', () => `Oggi, in quest'ordine:\n1. Rispondi alla richiesta dal portale sul quattro locali in centro: ha la pre-delibera e vuole vederlo sabato. È il cliente più caldo della settimana.\n2. Alle 11 seconda visita alla villa di Banchette con il geometra: porta la planimetria e le spese della piscina (le ha chieste anche chi scrive su Instagram).\n3. Prima di venerdì: risposta sull'attico. L'offerta è 380.000 in contanti, il proprietario ne chiede 390.000. Proponi 385.000 con rogito entro 60 giorni.\n4. Pavone Canavese: il mandato scade fra ${fraGiorni(imm('i4')?.mandato ?? oggi)} giorni. Manda il report alla proprietaria oggi, così hai tempo per il rinnovo.`, 'ia-oggi')),
          proposte.length ? h('div', { class: 'lista' }, proposte.map(p => h('div', { class: 'voce' }, h('span', { class: 'tondo' }, ic(p.icona)), h('div', { class: 't' }, h('b', {}, p.t), h('small', {}, p.s)), h('div', { class: 'azioni' }, h('button', { class: 'bot piccolo-b', type: 'button', onclick: p.fai }, ic('check'), p.b))))) : h('p', { class: 'vuoto' }, 'Tutto fatto. Mirion ti avvisa quando c\'è qualcosa.'),
          h('div', { id: 'ia-oggi' })),
        h('div', { class: 'blocco' }, h('h2', {}, ic('megafono'), 'Oggi sui social'), S.social.filter(s => s.giorno === oggi).map(s => h('div', { class: 'voce' }, h('span', { class: 'tondo' }, ic(s.canale === 'Instagram' ? 'instagram' : 'video')), h('div', { class: 't' }, h('b', {}, s.titolo), h('small', {}, `${s.canale} · ${s.formato}`)), h('span', { class: 'pill ' + (s.stato === 'pronto' ? 'ok' : 'att') }, s.stato))))),
      h('div', {},
        h('div', { class: 'blocco' }, h('div', { class: 'riga-t' }, h('h2', {}, ic('calendar-dots'), 'Agenda di oggi'), h('a', { class: 'quieto', href: '#g/agenda' }, 'Settimana')),
          visiteOggi.length ? h('div', { class: 'lista' }, visiteOggi.map(v => rigaVisita(v))) : h('p', { class: 'vuoto' }, 'Niente in agenda oggi.')),
        !puoVedere('brevi') ? null : h('div', { class: 'blocco' }, h('h2', {}, ic('letto'), 'Affitti brevi'), S.arrivi.slice(0, 2).map(a => h('div', { class: 'voce' }, h('span', { class: 'tondo' }, ic('chiave')), h('div', { class: 't' }, h('b', {}, a.ospite), h('small', {}, `${dataBella(a.arrivo)} → ${dataBella(a.partenza)} · ${a.persone} persone · ${a.canale}`)), h('span', { class: 'pill' }, 'Pulizie ' + dataBella(a.pulizie, { day: 'numeric', month: 'short' }))))))))
}
function rigaVisita (v, conAgente = true) {
  const i = v.immobile ? imm(v.immobile) : null; const a = agente(v.agente)
  const tipo = v.tipo === 'valutazione' ? 'Valutazione' : v.tipo === 'rogito' ? 'Rogito' : v.tipo === 'servizio' ? 'Servizio' : 'Visita'
  return h('div', { class: 'voce' }, h('span', { class: 'ora' }, v.ora), h('div', { class: 't' }, h('b', {}, `${tipo}: ${v.cliente}`), h('small', {}, (i ? `${i.titolo}, ${i.comune}` : v.nota ?? '') + (v.nota && i ? ' · ' + v.nota : ''))),
    conAgente ? h('span', { class: 'pill-dx', style: { display: 'flex', gap: '6px', alignItems: 'center' } }, tipo === 'Visita' ? (v.firmato ? h('span', { class: 'pill ok' }, ic('check'), 'foglio firmato') : h('button', { class: 'quieto', type: 'button', style: { padding: '5px 10px', fontSize: '12.5px' }, onclick: () => cambia(s => { s.visite.find(x => x.id === v.id).firmato = true; avviso('Foglio di visita firmato sul tablet: salvato nella scheda del cliente e dell\'immobile.') }) }, ic('pencil-simple'), 'Foglio di visita')) : null, v.daCliente ? h('span', { class: 'pill t' }, 'dall\'area clienti') : null, h('span', { class: 'avatar mini', style: { '--c': a.colore } }, iniziali(a.nome))) : null)
}

function pRichieste () {
  const lista = [...S.richieste].sort((a, b) => (a.stato === 'nuova') === (b.stato === 'nuova') ? b.quando.localeCompare(a.quando) : a.stato === 'nuova' ? -1 : 1)
  const RISP = {
    r1: 'Buongiorno Valentina, grazie per la richiesta. Il quattro locali in centro storico è disponibile: 140 mq, due bagni rifatti, soffitti a volta. Sabato alle 10 va bene? Le mando intanto il video del giro completo. Con la pre-delibera possiamo anche guardare insieme i tempi per la proposta.',
    r2: 'Salve, grazie per il messaggio. Sì, il bilocale si può affittare con contratto transitorio di 12 mesi per motivi di lavoro. Le servono contratto o lettera del datore di lavoro e un documento. Le propongo una visita: giovedì alle 18 o sabato all\'open house delle 10?',
    r3: 'Buongiorno, grazie per averci scelto. Per la valutazione della casa a Chiaverano passiamo noi: oggi alle 17:30 va bene? Porti, se le ha, planimetria, rogito e APE. Le lasciamo la valutazione scritta con i prezzi di vendita reali della zona.',
    r4: 'Grazie! La piscina costa circa 1.200 € l\'anno tra manutenzione e acqua, già indicati nella scheda. Se vuole vederla dal vivo le mandiamo il video completo e fissiamo una visita: le scrivo in privato.',
    r5: 'Buongiorno Tobia, sì: pavimenti, rivestimenti e sanitari si scelgono dal capitolato, senza costi in più nella fascia standard. La consegna è prevista in primavera. Le va bene vedere il cantiere domani alle 10, insieme a un\'altra visita già in programma?',
    r6: 'Willkommen! Vielen Dank für Ihre Buchung. Check-in ab 15 Uhr, die Schlüssel geben wir Ihnen persönlich. Parkplatz im Garten, WLAN-Code im Haus. Wir freuen uns auf Sie!',
    r7: 'Nota per Elena: rispondere a Matteo entro venerdì. Proposta: 385.000 € con rogito entro 60 giorni. Il proprietario ha detto che sotto 385.000 non scende.'
  }
  return h('div', {},
    h('div', { class: 'testa' }, h('div', {}, h('h1', {}, 'Richieste'), h('p', {}, 'Portali, sito, WhatsApp, Instagram, Booking e telefonate in una casella sola. Mirion abbina ogni richiesta all\'immobile e al cliente giusto.')),
      h('div', { class: 'chips' }, ['Immobiliare.it', 'Idealista', 'Sito', 'WhatsApp', 'Instagram', 'Booking', 'Area clienti'].map(x => h('span', { class: 'pill' }, x)))),
    lista.map(r => {
      const i = r.immobile ? imm(r.immobile) : null; const dove = 'risp-' + r.id
      const ad = i ? adatti(i).filter(c => c.nome !== r.nome) : []
      return h('article', { class: 'rich' + (r.stato === 'nuova' ? ' nuova' : '') },
        h('div', { class: 'capo-r' }, h('span', { class: 'tondo' }, ic(r.icona)), h('div', {}, h('b', {}, r.nome), h('div', { class: 'piccolo' }, r.da)), r.stato === 'nuova' ? h('span', { class: 'pill t' }, 'Nuova') : h('span', { class: 'pill ' + (r.stato === 'risposta' ? 'ok' : '') }, r.stato === 'risposta' ? 'Risposta mandata' : 'Letta'), h('small', {}, tempoFa(r.quando))),
        h('p', {}, r.testo),
        h('div', { class: 'abbina' }, i ? [ic('casa'), h('a', { href: '#g/immobile/' + i.id, style: { color: 'var(--ink)', fontWeight: 800 } }, `${i.titolo}, ${i.comune}`), h('span', {}, `Rif. ${i.rif}`)] : r.valutazione ? [ic('grafico'), 'Richiesta di valutazione: diventa un cliente venditore'] : null, ad.length ? h('span', { class: 'pill' }, ad.length === 1 ? "va bene anche per un altro cliente in rubrica" : `va bene anche per ${ad.length} clienti in rubrica`) : null),
        h('div', { class: 'azioni', style: { justifyContent: 'flex-start' } },
          r.stato !== 'risposta' ? bottoneIA('Prepara la risposta', RISP[r.id] ?? `Buongiorno ${r.nome.split(' ')[0]}, grazie per la richiesta. Le confermo la visita: la aspettiamo come concordato. Per qualsiasi cosa ci scriva qui o su WhatsApp.`, dove, 'Risposta pronta, da rivedere') : null,
          r.stato !== 'risposta' ? h('button', { class: 'bot piccolo-b', type: 'button', onclick: () => cambia(s => { const x = s.richieste.find(y => y.id === r.id); x.stato = 'risposta'; avviso(`Risposta mandata su ${x.da === 'Area clienti' ? 'area clienti e WhatsApp' : x.da === 'Telefonata' ? 'WhatsApp' : x.da}.`) }) }, ic('paper-plane-right'), 'Manda') : null,
          i && !r.breve && r.stato !== 'risposta' ? h('button', { class: 'quieto', type: 'button', onclick: () => cambia(s => { s.visite.push({ id: nuovoId(), giorno: D.giorno(2), ora: '17:00', immobile: i.id, cliente: r.nome, agente: i.agente, nuovo: true }); avviso(`Visita fissata ${dataBella(D.giorno(2))} alle 17, in agenda di ${agente(i.agente).nome.split(' ')[0]}.`) }) }, ic('calendar-plus'), 'Fissa visita') : null),
        h('div', { id: dove }))
    }))
}

function pImmobili () {
  const filtro = sessionStorage.getItem('imm-filtro') || 'tutti'
  const F = { tutti: 'Tutti', vendita: 'Vendita', affitto: 'Affitto', breve: 'Affitti brevi', trattativa: 'In trattativa', scadenza: 'Mandato in scadenza' }
  const lista = S.immobili.filter(i => filtro === 'tutti' || i.tipo === filtro || i.stato === filtro || (filtro === 'scadenza' && i.stato !== 'venduto' && fraGiorni(i.mandato) <= 14))
  return h('div', {},
    h('div', { class: 'testa' }, h('div', {}, h('h1', {}, 'Immobili'), h('p', {}, `${S.immobili.filter(i => i.stato !== 'venduto').length} attivi · ${num(S.immobili.reduce((s, i) => s + i.richieste, 0))} richieste ricevute · ogni scheda con mandato, media, portali e clienti adatti`)),
      h('button', { class: 'bot', type: 'button', onclick: () => location.hash = 'g/collegamenti' }, ic('arrows-clockwise'), 'Collega i tuoi immobili')),
    h('div', { class: 'chips', style: { marginBottom: '14px' } }, Object.entries(F).map(([k, n]) => h('button', { class: 'chip', type: 'button', 'aria-pressed': String(filtro === k), onclick: () => { sessionStorage.setItem('imm-filtro', k); disegna() } }, n))),
    lista.length ? h('div', { class: 'griglia-imm' }, lista.map(i => scheda(i))) : h('p', { class: 'vuoto' }, 'Nessun immobile qui.'))
}

function pImmobile (arg) {
  const [idI, opz] = (arg ?? '').split('?'); const i = imm(idI); if (!i) return h('p', { class: 'vuoto' }, 'Immobile non trovato.')
  const a = agente(i.agente); const ad = adatti(i); const giorniM = fraGiorni(i.mandato)
  const PORTALI = ['Sito dell\'agenzia', 'Immobiliare.it', 'Idealista', 'Casa.it', 'Instagram', 'Facebook', 'TikTok', 'YouTube']
  const pubblicato = i.stato === 'nuovo' ? [] : i.tipo === 'breve' ? ['Sito dell\'agenzia', 'Instagram'] : PORTALI.slice(0, i.media.includes('video') ? 7 : 4)
  const annuncio = `${i.titolo.toUpperCase()} · ${i.comune.toUpperCase()}\n\n${i.descrizione} ${i.mq} mq${i.locali ? `, ${i.locali} locali e ${i.bagni} bagni` : ''}, ${i.piano.toLowerCase()}. Classe energetica ${i.classe}.\n\n${i.media.includes('video') && i.media.includes('drone') ? 'Guarda il video completo e le riprese dall\'alto per capire la zona. ' : i.media.includes('video') ? 'Guarda il video completo. ' : i.media.includes('drone') ? 'Guarda le riprese dall\'alto per capire la zona. ' : ''}Prenota la visita dall'area clienti: scegli tu il giorno.\n\nPrezzo: ${prezzoDi(i)}. Rif. ${i.rif}.\n\n— Versione Instagram —\n${i.comune}, ${i.zona.toLowerCase()}: ${i.titolo.toLowerCase()}. ${i.mq} mq di luce e spazio. Link in bio per la visita.\n\n— English —\n${i.categoria} in ${i.comune}, ${i.mq} sqm${i.locali ? `, ${i.locali} rooms` : ''}. ${prezzoDi(i).replace('al mese', 'per month').replace('a notte', 'per night')}. Book a viewing online.\n\n— Français —\n${i.categoria} à ${i.comune}, ${i.mq} m². Réservez votre visite en ligne.`
  const report = `Report per ${i.proprietario}, ${dataBella(oggi, { day: 'numeric', month: 'long' })}\n\nIn ${i.online} giorni online: ${i.richieste} richieste, ${i.visite} visite, ${i.salvati} persone l'hanno salvato.\nCosa dicono i visitatori: piace la posizione e il cortile; frenano il sottotetto da recuperare e la classe ${i.classe}.\nCase simili vendute nella zona negli ultimi 6 mesi: da 1.350 a 1.480 €/mq. Il prezzo oggi è ${Math.round(i.prezzo / i.mq)} €/mq.\n\nLa nostra proposta: portare il prezzo a ${euro(Math.round(i.prezzo * 0.95 / 1000) * 1000)}, rifare le foto con home staging del soggiorno e rinnovare il mandato per 90 giorni. Con questo ritocco rientra nelle ricerche di 2 clienti che abbiamo già in rubrica.`
  const media = ['video', 'drone', 'staging', 'render', 'foto']
  setTimeout(() => { if (opz === 'report') document.getElementById('bot-report')?.click() }, 50)
  return h('div', {},
    h('div', { class: 'testa' }, h('div', {}, h('a', { class: 'quieto', href: '#g/immobili', style: { marginBottom: '10px' } }, ic('arrow-left'), 'Immobili'), h('h1', {}, i.titolo), h('p', {}, `${i.comune} · ${i.zona} · Rif. ${i.rif}`)), h('div', { style: { textAlign: 'right' } }, h('div', { style: { fontSize: '26px', fontWeight: 800 } }, prezzoDi(i)), h('span', { class: 'pill ' + STATI[i.stato][0] }, STATI[i.stato][1]))),
    copertina(i, true),
    h('div', { class: 'kpi' }, [['Giorni online', i.online], ['Richieste', i.richieste], ['Visite', i.visite], ['Salvato da', i.salvati]].map(([t, n]) => h('div', {}, h('b', {}, n), h('span', {}, t)))),
    h('div', { class: 'due-col', style: { marginTop: '16px' } },
      h('div', {},
        h('div', { class: 'blocco' }, h('h2', {}, ic('sparkle'), 'Le card IA di questo immobile'),
          h('div', { class: 'azioni', style: { justifyContent: 'flex-start' } }, bottoneIA('Scrivi l\'annuncio (portali, Instagram, inglese, francese)', annuncio, 'ia-imm', 'Annuncio pronto'), h('span', { id: 'bot-report-w' }, (() => { const b = bottoneIA('Report per il proprietario', report, 'ia-imm', 'Report della settimana'); b.id = 'bot-report'; return b })()), bottoneIA('Valutazione con i comparabili', `Valutazione rapida (${i.categoria.toLowerCase()}, ${i.comune}):\n· Prezzi richiesti in zona: 1.450-1.700 €/mq\n· Venduti negli ultimi 12 mesi: 1.300-1.550 €/mq\n· Correzioni: ${i.classe < 'D' ? '+5% per la classe energetica' : '-5% per la classe energetica'}, ${i.media.includes('staging') ? '+3% per home staging e video' : 'nessuna per lo stato'}\n\nForbice consigliata: ${euro(Math.round(i.mq * 1380 / 1000) * 1000)} – ${euro(Math.round(i.mq * 1560 / 1000) * 1000)}.\nCon l'API collegata i comparabili arrivano dai vostri venduti e dai portali.`, 'ia-imm', 'Valutazione')),
          h('div', { id: 'ia-imm' })),
        h('div', { class: 'blocco' }, h('div', { class: 'riga-t' }, h("h2", {}, ic("users-three"), `Clienti adatti in rubrica (${ad.length})`), ad.length ? h('button', { class: 'bot piccolo-b', type: 'button', onclick: () => avviso(`Scheda mandata a ${ad.length} clienti via mail e WhatsApp.`) }, ic('paper-plane-right'), 'Manda a tutti') : null),
          ad.length ? ad.map(c => h('div', { class: 'voce' }, h('span', { class: 'avatar', style: { '--c': agente(c.agente).colore } }, iniziali(c.nome)), h('div', { class: 't' }, h('b', {}, c.nome), h('small', {}, `Cerca a ${c.cerca.comuni.join(', ')} fino a ${euro(c.cerca.max)} · mutuo: ${c.mutuo}`)), h('span', { class: 'pill ok' }, 'adatto'))) : h('p', { class: 'vuoto' }, 'Per ora nessuno: Mirion avvisa quando entra un cliente che cerca così.')),
        h('div', { class: 'blocco' }, h('h2', {}, ic('book-open-text'), 'Descrizione'), h('p', { style: { margin: 0 } }, i.descrizione), h('p', { class: 'piccolo' }, `${i.categoria} · ${num(i.mq)} mq · ${i.locali || '—'} locali · ${i.bagni || '—'} bagni · ${i.piano} · classe ${i.classe}`))),
      h('div', {},
        h('div', { class: 'blocco' }, h('h2', {}, ic('chiave'), 'Mandato e proprietario'),
          h('div', { class: 'voce' }, h('span', { class: 'tondo' }, ic('users-three')), h('div', { class: 't' }, h('b', {}, i.proprietario), h('small', {}, 'Proprietario · vede i suoi numeri nell\'area clienti'))),
          h('div', { class: 'voce' }, h('span', { class: 'tondo' }, ic('clock')), h('div', { class: 't' }, h('b', {}, giorniM < 0 ? `Scaduto da ${-giorniM} giorni` : `Scade fra ${giorniM} giorni`), h('small', {}, dataBella(i.mandato, { day: 'numeric', month: 'long', year: 'numeric' }))), h('span', { class: 'pill ' + (giorniM < 0 ? 'no' : giorniM <= 14 ? 'att' : 'ok') }, giorniM < 0 ? 'da rinnovare' : giorniM <= 14 ? 'presto' : 'ok')),
          h('div', { class: 'voce' }, h('span', { class: 'avatar', style: { '--c': a.colore } }, iniziali(a.nome)), h('div', { class: 't' }, h('b', {}, a.nome), h('small', {}, a.ruolo)))),
        h('div', { class: 'blocco' }, h('h2', {}, ic('video'), 'Foto, video, drone, home staging'),
          h('div', { class: 'chips' }, media.map(m => h('span', { class: 'pill ' + (i.media.includes(m) ? 'ok' : '') }, ic(MEDIA[m][0]), MEDIA[m][1], i.media.includes(m) ? '' : ' · da fare'))),
          i.stato === 'nuovo' ? h('p', { class: 'piccolo' }, 'Servizio foto, video e drone in agenda domani alle 16 con Sara.') : null),
        h('div', { class: 'blocco' }, h('h2', {}, ic('portale'), 'Dove è pubblicato'),
          h('div', { class: 'chips' }, PORTALI.map(p => h('span', { class: 'pill ' + (pubblicato.includes(p) ? 'ok' : '') }, pubblicato.includes(p) ? ic('check') : null, p))),
          h('p', { class: 'piccolo' }, 'Con i portali collegati, un cambio di prezzo qui si aggiorna ovunque.')),
        bloccoDocumenti(i), bloccoVetrina(i))))
}
// i documenti dell'immobile (in AgestaNET: «Gestione documenti»), con la visura chiesta da qui
const DOC_IMM = ['Incarico firmato', 'Visura catastale', 'Planimetria', 'APE', 'Atto di provenienza', 'Conformità urbanistica']
function bloccoDocumenti (i) {
  const st = S.docImm?.[i.id] ?? Object.fromEntries(DOC_IMM.map((d, k) => [d, i.stato === 'nuovo' ? k === 0 : k < 4 || i.stato !== 'pubblicato']))
  const fatti = Object.values(st).filter(Boolean).length
  return h('div', { class: 'blocco' }, h('div', { class: 'riga-t' }, h('h2', {}, ic('file'), `Documenti (${fatti}/${DOC_IMM.length})`), h('button', { class: 'quieto', type: 'button', onclick: () => cambia(s => { s.docImm ??= {}; s.docImm[i.id] = { ...st, 'Visura catastale': true, 'Planimetria': true }; avviso('Visura e planimetria scaricate dal Catasto e messe nella scheda.') }) }, ic('download-simple'), 'Visura e planimetria')),
    h('div', { class: 'progresso', style: { marginBottom: '8px' } }, h('i', { style: { width: Math.round(fatti / DOC_IMM.length * 100) + '%' } })),
    DOC_IMM.map(d => h('button', { class: 'doc' + (st[d] ? ' fatto' : ''), type: 'button', onclick: () => cambia(s => { s.docImm ??= {}; s.docImm[i.id] = { ...st, [d]: !st[d] } }) }, ic(st[d] ? 'check-circle' : 'clock'), d)))
}
// cartello per la vetrina e collaborazione con altre agenzie (in AgestaNET: «Stampe vetrina» e «Piattaforma MLS»)
function bloccoVetrina (i) {
  const rete = S.rete?.[i.id] ?? false
  return h('div', { class: 'blocco' }, h('h2', {}, ic('portale'), 'Vetrina e collaborazioni'),
    h('div', { class: 'azioni', style: { justifyContent: 'flex-start' } },
      h('button', { class: 'quieto', type: 'button', onclick: () => stampaVetrina(i) }, ic('file'), 'Cartello per la vetrina'),
      h('button', { class: 'quieto', type: 'button', onclick: () => avviso('QR del cartello: porta alla scheda nell\'area clienti, con la prenotazione della visita.') }, ic('squares-four'), 'QR per la visita')),
    h('div', { class: 'voce' }, h('span', { class: 'tondo' }, ic('users-three')), h('div', { class: 't' }, h('b', {}, 'Condiviso con le agenzie in collaborazione'), h('small', {}, rete ? 'Visibile a 6 agenzie della rete, provvigione divisa a metà. Le loro visite entrano nella vostra agenda.' : 'Solo vostro. Condividilo per farlo vendere anche ai colleghi.')),
      h('button', { class: 'interruttore', type: 'button', role: 'switch', 'aria-checked': String(rete), 'aria-label': 'Condividi in collaborazione', onclick: () => cambia(s => { s.rete ??= {}; s.rete[i.id] = !rete }) }, h('i', {}))))
}
function stampaVetrina (i) {
  const T = tema(); const w = open('', '_blank'); if (!w) return avviso('Il browser ha bloccato la finestra di stampa.')
  const e = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))
  w.document.write(`<!doctype html><meta charset="utf-8"><title>Vetrina ${e(i.rif)}</title><style>body{font-family:Nunito,system-ui,sans-serif;margin:0;padding:40px;color:#222}h1{font-size:34px;margin:10px 0}.p{font-size:40px;font-weight:800;color:${(PER ?? S.tema) === 'unocase' ? '#7e0d11' : '#6b3fa0'}}.r{color:#666}.g{display:flex;gap:30px;font-size:20px;margin:20px 0}.c{border:2px solid #ddd;border-radius:18px;height:300px;margin:20px 0;display:grid;place-items:center;color:#999}.f{display:flex;justify-content:space-between;align-items:center;border-top:2px solid #eee;padding-top:16px}</style>
  <div class="r">${e(T.agenzia)} · Rif. ${e(i.rif)}</div><h1>${e(i.titolo)}</h1><div class="r">${e(i.comune)} · ${e(i.zona)}</div><div class="c">Foto principale</div><div class="g"><b>${e(i.mq)} mq</b><span>${e(i.locali)} locali</span><span>${e(i.bagni)} bagni</span><span>Classe ${e(i.classe)}</span></div><p>${e(i.descrizione)}</p><div class="f"><div class="p">${e(prezzoDi(i))}</div><div>Inquadra il QR e prenota la visita</div></div><script>print()<\/script>`)
  w.document.close()
}

function pAgenda () {
  const sel = sessionStorage.getItem('ag-agente') || 'tutti'
  const giorni = [...Array(5)].map((_, k) => D.giorno(k))
  return h('div', {},
    h('div', { class: 'testa' }, h('div', {}, h('h1', {}, 'Agenda'), h('p', {}, 'Visite, valutazioni, servizi foto e rogiti di tutta la squadra. Con Google Calendar collegato, ognuno lo vede anche sul suo telefono.')),
      h('div', { class: 'chips' }, h('button', { class: 'chip', type: 'button', 'aria-pressed': String(sel === 'tutti'), onclick: () => { sessionStorage.setItem('ag-agente', 'tutti'); disegna() } }, 'Tutti'), D.AGENTI.map(a => h('button', { class: 'chip', type: 'button', 'aria-pressed': String(sel === a.id), onclick: () => { sessionStorage.setItem('ag-agente', a.id); disegna() } }, a.nome.split(' ')[0])))),
    h('div', { class: 'settimana-i' }, giorni.map(g => h('div', { class: 'giorno-i' + (g === oggi ? ' oggi' : '') }, h('h3', {}, g === oggi ? 'Oggi' : dataBella(g, { weekday: 'long', day: 'numeric' })),
      S.visite.filter(v => v.giorno === g && (sel === 'tutti' || v.agente === sel)).sort((a, b) => a.ora.localeCompare(b.ora)).map(v => { const i = v.immobile ? imm(v.immobile) : null; const a = agente(v.agente); return h('div', { class: 'evento' + (v.nuovo || v.daCliente ? ' nuovo' : ''), style: { '--c': a.colore } }, h('b', {}, `${v.ora} ${v.cliente}`), h('small', {}, i ? `${i.titolo}, ${i.comune}` : v.nota ?? ''), h('small', {}, a.nome.split(' ')[0] + (v.daCliente ? ' · dall\'area clienti' : ''))) }) ))))
}

function pClienti () {
  const t = sessionStorage.getItem('cl-tipo') || 'acquirente'
  const T = { acquirente: 'Chi compra', inquilino: 'Chi affitta', venditore: 'Chi vende' }
  const lista = S.clienti.filter(c => c.tipo === t)
  return h('div', {},
    h('div', { class: 'testa' }, h('div', {}, h('h1', {}, 'Clienti'), h('p', {}, 'Il database degli acquirenti profilati: cosa cercano, budget, mutuo. Quando entra un immobile, Mirion dice subito a chi va bene.')),
      h('div', { class: 'chips' }, Object.entries(T).map(([k, n]) => h('button', { class: 'chip', type: 'button', 'aria-pressed': String(t === k), onclick: () => { sessionStorage.setItem('cl-tipo', k); disegna() } }, n)))),
    (() => { const da = S.clienti.filter(c => c.caldo >= 2 && (Date.now() - new Date(c.ultimo)) > 24 * 36e5 && !S.fatte['fu-' + c.id]); return da.length ? h('div', { class: 'blocco', style: { marginTop: 0, marginBottom: '14px' } }, h('div', { class: 'riga-t' }, h('h2', {}, ic('bell'), `Da richiamare (${da.length})`), bottoneIA('Scrivi i messaggi', da.map(c => `${c.nome}: ` + (c.tipo === 'venditore' ? 'aggiornamento sulla settimana del suo immobile, con visite e commenti.' : c.cerca ? `«Buongiorno, è entrato un immobile che fa per lei a ${c.cerca.comuni[0]}: le mando il video?»` : 'sentire se ha novità.')).join('\n'), 'ia-fu', 'Messaggi pronti')),
      da.map(c => h('div', { class: 'voce' }, h('span', { class: 'avatar', style: { '--c': agente(c.agente).colore } }, iniziali(c.nome)), h('div', { class: 't' }, h('b', {}, c.nome), h('small', {}, `Sentito ${tempoFa(c.ultimo)} · ${c.tipo}`)), h('button', { class: 'quieto', type: 'button', onclick: () => cambia(s => { s.fatte['fu-' + c.id] = true; avviso('Segnato: Mirion lo ripropone fra una settimana.') }) }, ic('check'), 'Fatto'))), h('div', { id: 'ia-fu' })) : null })(),
    h('div', { class: 'lista' }, lista.map(c => {
      const ok = c.cerca ? S.immobili.filter(i => i.stato !== 'venduto' && adatti(i).includes(c)) : []
      return h('div', { class: 'voce' }, h('span', { class: 'avatar', style: { '--c': agente(c.agente).colore } }, iniziali(c.nome)),
        h('div', { class: 't' }, h('b', {}, c.nome), h('small', {}, c.cerca ? `${c.cerca.tipo === 'vendita' ? 'Compra' : 'Affitta'} a ${c.cerca.comuni.join(', ')} · fino a ${euro(c.cerca.max)}${c.cerca.locali ? ` · ${c.cerca.locali}+ locali` : ''} · mutuo: ${c.mutuo}` : `Vende: ${imm(S.immobili.find(i => i.rif === c.immobile)?.id)?.titolo ?? c.immobile}`), h('small', {}, `Da ${c.fonte} · sentito ${tempoFa(c.ultimo)} · segue ${agente(c.agente).nome.split(' ')[0]}`)),
        h('div', { class: 'azioni' }, h('span', { class: 'pill' }, '●'.repeat(c.caldo) + '○'.repeat(3 - c.caldo)), c.cerca ? h('span', { class: 'pill ' + (ok.length ? 'ok' : '') }, `${ok.length} immobili adatti`) : h('span', { class: 'pill t' }, 'vede i suoi numeri online')))
    })))
}

const ADEMP = ['Adeguata verifica antiriciclaggio', 'Privacy firmata', 'Fattura della provvigione']
function pTrattative () {
  return h('div', {},
    h('div', { class: 'testa' }, h('div', {}, h('h1', {}, 'Trattative'), h('p', {}, 'Dalla proposta al rogito, con i documenti che mancano. Il cliente segue la stessa pratica dall\'area clienti.'))),
    h('div', { class: 'colonne' }, D.FASI.map((f, k) => h('div', { class: 'colonna' }, h('h3', {}, f, h('span', {}, S.trattative.filter(t => t.fase === k).length)),
      S.trattative.filter(t => t.fase === k).map(t => {
        const i = imm(t.immobile); const docs = Object.entries(t.documenti); const fatti = docs.filter(([, v]) => v).length
        const provv = t.unita ? t.offerta * 1 : t.offerta * t.provvigione / 100
        return h('div', { class: 'tratt' }, h('b', {}, i?.titolo ?? 'Immobile'), h('small', {}, `${t.cliente} · ${i?.comune}`), h('div', { class: 'riga', style: { justifyContent: 'space-between' } }, h('span', {}, t.unita ? `${euro(t.offerta)}/mese` : euro(t.offerta)), h('span', { class: 'pill ok' }, 'provv. ' + euro(provv))),
          h('div', { class: 'progresso' }, h('i', { style: { width: Math.round(fatti / docs.length * 100) + '%' } })),
          docs.map(([d, v]) => h('button', { class: 'doc' + (v ? ' fatto' : ''), type: 'button', onclick: () => cambia(s => { s.trattative.find(x => x.id === t.id).documenti[d] = !v }) }, ic(v ? 'check-circle' : 'clock'), d)),
          h('small', { style: { marginTop: '4px', fontWeight: 800 } }, 'Adempimenti dell\'agenzia'),
          ADEMP.map(d => { const v = S.ademp?.[t.id]?.[d] ?? ((t.fase >= 2 && d !== 'Fattura della provvigione') || t.fase === 3); return h('button', { class: 'doc' + (v ? ' fatto' : ''), type: 'button', onclick: () => cambia(s => { s.ademp ??= {}; s.ademp[t.id] = { ...(s.ademp[t.id] ?? {}), [d]: !v } }) }, ic(v ? 'check-circle' : 'warning'), d) }),
          h('small', {}, t.nota), h('small', {}, `Scadenza: ${dataBella(t.scadenza)}`),
          k < 3 ? h('button', { class: 'quieto', type: 'button', onclick: () => cambia(s => { s.trattative.find(x => x.id === t.id).fase++; avviso(`Passata a «${D.FASI[k + 1]}». Il cliente lo vede nella sua pratica.`) }) }, 'Avanti: ' + D.FASI[k + 1], ic('arrow-right')) : h('span', { class: 'pill t' }, 'Rogito fissato'))
      })))))
}

function pBrevi () {
  const i = imm('i11'); const notti = S.arrivi.reduce((s, a) => s + fraGiorni(a.partenza) - fraGiorni(a.arrivo), 0)
  return h('div', {},
    h('div', { class: 'testa' }, h('div', {}, h('h1', {}, 'Affitti brevi'), h('p', {}, 'Le case che gestite per i proprietari: arrivi da Booking e Airbnb, check-in, pulizie, messaggi agli ospiti nella loro lingua.'))),
    h('div', { class: 'numeri quattro' }, [['Notti prenotate (30 gg)', notti], ['Occupazione', Math.round(notti / 30 * 100) + '%'], ['Incasso previsto', euro(notti * (i?.prezzo ?? 95))], ['Pulizie da fare', S.arrivi.length]].map(([t, n]) => h('div', { class: 'numero' }, h('b', {}, n), h('span', {}, t)))),
    h('div', { class: 'due-col', style: { marginTop: '16px' } },
      h('div', { class: 'blocco' }, h('h2', {}, ic('calendar-dots'), 'Arrivi e partenze'), S.arrivi.map(a => h('div', { class: 'voce' }, h('span', { class: 'tondo' }, ic('chiave')), h('div', { class: 't' }, h('b', {}, `${a.ospite} · ${a.persone} persone`), h('small', {}, `${imm(a.immobile)?.titolo} · ${dataBella(a.arrivo)} → ${dataBella(a.partenza)} · ${a.canale} · ${a.lingua}`)), h('span', { class: 'pill' }, ic('scopa'), 'pulizie ' + dataBella(a.pulizie, { day: 'numeric', month: 'short' }))))),
      h('div', { class: 'blocco' }, h('h2', {}, ic('sparkle'), 'Messaggi agli ospiti'), h('p', { class: 'piccolo' }, 'Benvenuto, istruzioni del check-in e regole della casa, nella lingua dell\'ospite.'),
        h('div', { class: 'azioni', style: { justifyContent: 'flex-start' } }, bottoneIA('Benvenuto in tedesco', 'Liebe Familie, herzlich willkommen am Lago! Check-in ab 15 Uhr: wir treffen Sie vor dem Haus und übergeben die Schlüssel. Parkplatz im Garten, WLAN-Name und Passwort liegen auf dem Tisch. Check-out bis 10 Uhr. Für Fragen schreiben Sie uns einfach hier. Schöne Tage!', 'ia-brevi', 'Messaggio pronto'), bottoneIA('Turni di pulizia', 'Turni della settimana:\n· ' + S.arrivi.map(a => `${dataBella(a.pulizie, { weekday: 'long', day: 'numeric' })}: pulizia completa e cambio biancheria dopo ${a.ospite}, dalle 10:30 alle 13`).join('\n· ') + '\nMando il promemoria all\'impresa di pulizie la sera prima.', 'ia-brevi', 'Pulizie')),
        h('div', { id: 'ia-brevi' }))))
}

function pSocial () {
  const pubb = S.social.filter(s => s.stato === 'pubblicato'); const prossimi = S.social.filter(s => s.stato !== 'pubblicato').sort((a, b) => a.giorno.localeCompare(b.giorno))
  const max = Math.max(...pubb.map(s => s.viste))
  return h('div', {},
    h('div', { class: 'testa' }, h('div', {}, h('h1', {}, 'Social e video'), h('p', {}, 'Il calendario dei contenuti legato agli immobili: video, drone, reel. Con Instagram, Facebook e YouTube collegati, i numeri arrivano da soli.'))),
    h('div', { class: 'due-col' },
      h('div', { class: 'blocco' }, h('h2', {}, ic('calendar-dots'), 'In programma'), prossimi.map(s => h('div', { class: 'voce' }, h('span', { class: 'tondo' }, ic(s.canale === 'Instagram' ? 'instagram' : 'video')), h('div', { class: 't' }, h('b', {}, s.titolo), h('small', {}, `${dataBella(s.giorno)} · ${s.canale} · ${s.formato} · ${imm(s.immobile)?.comune}`)), h('span', { class: 'pill ' + (s.stato === 'pronto' ? 'ok' : s.stato === 'idea' ? '' : 'att') }, s.stato)))),
      h('div', { class: 'blocco' }, h('h2', {}, ic('grafico'), 'Cosa ha funzionato'), h('div', { class: 'orizz' }, pubb.map(s => h('div', {}, h('span', {}, `${s.canale} · ${imm(s.immobile)?.comune}`), h('span', { class: 'b' }, h('i', { style: { width: Math.round(s.viste / max * 100) + '%' } })), h('b', {}, num(s.viste))))),
        h('p', { class: 'piccolo' }, 'I video «venduto in X giorni» portano più richieste di vendita. I tour dell\'immobile portano richieste di visita.'))),
    h('div', { class: 'blocco' }, h('h2', {}, ic('sparkle'), 'Le card IA per i contenuti'),
      h('div', { class: 'azioni', style: { justifyContent: 'flex-start' } },
        bottoneIA('Idee per i prossimi 5 contenuti', 'Cinque idee dalla vostra settimana:\n1. Reel «prima e dopo» dell\'home staging della villa di Banchette (avete già le foto).\n2. TikTok «Venduto in 26 giorni» per il trilocale di Strambino, dopo il rogito di dopodomani.\n3. Intervista di strada: «Quanto costa casa a Ivrea?» con i vostri dati reali di vendita.\n4. Drone sulla Serra per l\'attico, con la musica del territorio.\n5. Carosello «3 cose da controllare prima della proposta», collegato al vostro articolo sulla condizione sospensiva.', 'ia-soc', 'Idee'),
        bottoneIA('Didascalia del reel di oggi', 'Il tramonto visto dal drone, sopra una villa con giardino di 1.800 mq e piscina, a due passi da Ivrea.\nSette locali, taverna, home staging già fatto.\nVuoi vederla dal vivo? Prenota la visita dal link in bio: scegli tu il giorno.\n#ivrea #canavese #villa #casaconpiscina #videoagenzia', 'ia-soc', 'Didascalia')),
      h('div', { id: 'ia-soc' })))
}

// «Portali» (Uno Case, 30-11: «un'interfaccia dove mette tutti insieme i portali delle case e gli dia un resoconto ... e tutto
// possa essere inviato nella maniera più dovuta»): numeri e costo per richiesta per portale, annuncio per annuncio, il resoconto
// scritto e l'invio con i controlli. Dati inventati; nella versione vera le richieste arrivano dalla mail e l'invio dal gestionale annunci
const PORTALI_MESE = [
  { n: 'Immobiliare.it', ric: 41, ora: 78, vis: 14, prop: 3, costo: 390, peso: 0.5 },
  { n: 'Idealista', ric: 22, ora: 81, vis: 9, prop: 2, costo: 140, peso: 0.27 },
  { n: 'Casa.it', ric: 11, ora: 70, vis: 3, prop: 0, costo: 120, peso: 0.13 },
  { n: 'Subito', ric: 6, ora: 66, vis: 1, prop: 0, costo: 49, peso: 0.07 },
  { n: 'Wikicasa', ric: 3, ora: 100, vis: 1, prop: 0, costo: 0, peso: 0.03 }
]
// i messaggi automatici ai contatti dei portali (Uno Case, 30-11: «tutti i portali in uno, con metriche e messaggi automatici»).
// Partono dalla mail dell'agenzia e da WhatsApp Business con testi scelti da loro; il resto della conversazione lo fa l'agente
const AUTO = [
  { id: 'subito', t: 'Risposta entro un minuto a ogni richiesta', s: 'Grazie, scheda e video dell\'immobile, tre orari per la visita. Dalla mail del portale e su WhatsApp se ha lasciato il numero.', n: 58, testo: n => `Buongiorno ${n}, grazie per la richiesta sul trilocale in centro a Ivrea. Le mando la scheda completa e il video della casa: [link]\nPer vederla di persona ho questi orari:\n· giovedì alle 17:30\n· venerdì alle 12:30\n· sabato alle 10:00\nMi risponda con quello che preferisce, oppure lo prenoti da qui: [link]. A presto, Luca di ${tema().agenzia}` },
  { id: 'weekend', t: 'Sera e fine settimana', s: 'Dopo le 19 e la domenica: dice quando richiama l\'agente e lascia il link per prenotare la visita da solo.', n: 14, testo: n => `Buonasera ${n}, grazie per averci scritto. Siamo chiusi fino a lunedì mattina: alle 9 la richiama Luca. Se vuole, può già prenotare la visita da qui: [link]. ${tema().agenzia}` },
  { id: 'sollecito', t: 'Avviso all\'agente se nessuno risponde', s: 'Se dopo due ore la richiesta non ha ancora una risposta di persona, arriva un avviso sul telefono dell\'agente.', n: 6, interno: true, testo: () => `Mirion · Luca, la richiesta di Marta Ferrero da Idealista (villa di Banchette) aspetta da 2 ore. Ha chiesto se il giardino è recintato. Tocca per rispondere.` },
  { id: 'richiamo', t: 'Secondo messaggio dopo tre giorni', s: 'Se il contatto non ha risposto, un messaggio con due immobili simili. Una volta sola, poi si ferma.', n: 9, testo: n => `Buongiorno ${n}, non so se ha avuto modo di guardare la scheda. Nel frattempo sono arrivati due immobili simili a quello che cercava: [link] e [link]. Se uno le interessa, le fisso la visita quando vuole.` },
  { id: 'prezzo', t: 'Prezzo ribassato', s: 'Quando un immobile cala di prezzo, avvisa chi lo aveva chiesto dai portali o salvato nell\'area clienti.', n: 4, testo: n => `Buongiorno ${n}, il rustico di Borgofranco che aveva guardato ora costa 8.000 € in meno. Se vuole rivederlo, ho posto sabato mattina: [link]` },
  { id: 'proprietario', t: 'Report del lunedì ai proprietari', s: 'Richieste arrivate da ogni portale, visite fatte e commenti dei visitatori: la comunicazione continua, senza scriverla a mano.', n: 12, testo: () => `Buongiorno signora Bertolino, ecco la settimana della sua casa: 7 richieste (Immobiliare.it 4, Idealista 2, sito 1), 2 visite, un commento: «luminosa, bella la zona, cucina da rifare». Venerdì ne parliamo con calma. ${tema().agenzia}` }
]
function blocchiAuto (via) {
  const acc = id => S.auto?.[id] !== false
  const accese = AUTO.filter(a => acc(a.id))
  return h('div', { class: 'due-col', style: { marginTop: '16px' } },
    h('div', { class: 'blocco', id: 'auto' }, h('div', { class: 'riga-t' }, h('h2', {}, ic('paper-plane-tilt'), 'Messaggi automatici ai contatti'), h('span', { class: 'pill ok' }, `${accese.reduce((a, x) => a + x.n, 0)} partiti questo mese`)),
      h('p', { class: 'piccolo' }, 'Prima risposta media: 1 minuto (il mese scorso, a mano: 3 ore e 40). I testi li scegliete voi; da lì in poi risponde l\'agente.'),
      h('div', { class: 'lista' }, AUTO.map(a => h('div', { class: 'voce voce-auto' }, h('span', { class: 'tondo' }, ic(a.interno ? 'bell' : 'paper-plane-right')), h('div', { class: 't' }, h('b', {}, a.t), h('small', {}, a.s)),
        h('div', { class: 'riga auto-az', style: { gap: '6px', flexWrap: 'nowrap' } },
          h('button', { class: 'quieto', type: 'button', onclick: e => { document.getElementById('ia-auto').replaceChildren(cartaIA(a.testo('Giulia'), a.interno ? 'L\'avviso che riceve l\'agente' : 'Il messaggio che parte da solo')); e.currentTarget.blur() } }, ic('eye'), 'Vedi'),
          h('button', { class: 'chip', type: 'button', 'aria-pressed': String(acc(a.id)), onclick: () => cambia(s => { s.auto = { ...(s.auto ?? {}), [a.id]: !acc(a.id) }; avviso(acc(a.id) ? `«${a.t}» acceso.` : `«${a.t}» spento.`) }) }, acc(a.id) ? 'Acceso' : 'Spento'))))),
      h('div', { id: 'ia-auto' })),
    h('div', { class: 'blocco', id: 'gestionale-collegato' }, h('div', { class: 'riga-t' }, h('h2', {}, ic('spina'), `Collegato a ${via}`), h('span', { class: 'pill ok' }, ic('check'), 'aggiornato stanotte')),
      h('p', { class: 'piccolo' }, `Gli annunci restano dove sono: li gestite su ${via}, che li manda già ai portali. Mirion li legge dal flusso XML che ${via} rigenera ogni sera, e ci mette sopra numeri, messaggi e controlli.`),
      h('div', { class: 'lista' }, [
        ['casa', '112 immobili letti', `foto, prezzi e portali su cui è pubblicato ognuno, da ${via}`],
        ['paper-plane-tilt', '83 richieste dai portali, in tempo reale', 'le mail dei portali arrivano a Mirion nel momento in cui arrivano a voi, abbinate all\'immobile e al cliente'],
        ['grafico', 'Visite, proposte e costo per richiesta', 'calcolati in tempo reale dai vostri dati; le visualizzazioni restano nel pannello di ogni portale']
      ].map(([i, t, d]) => h('div', { class: 'voce' }, h('span', { class: 'tondo' }, ic(i)), h('div', { class: 't' }, h('b', {}, t), h('small', {}, d))))),
      h('h3', { style: { margin: '14px 0 6px' } }, 'Come si collega'),
      h('div', { class: 'lista' }, [
        ['1', 'Richieste: in tempo reale, da subito', 'una regola nella vostra mail inoltra a Mirion le mail dei portali appena arrivano'],
        ['2', 'Annunci: ogni notte', `dal flusso XML di ${via}. ${via} non ha API pubbliche: per averli al minuto serve che Agesta apra un accesso`],
        ['3', 'Visualizzazioni sui portali', 'nessun portale le dà con API pubbliche: restano nel loro pannello']
      ].map(([n, t, d]) => h('div', { class: 'voce' }, h('span', { class: 'tondo' }, h('b', {}, n)), h('div', { class: 't' }, h('b', {}, t), h('small', {}, d))))),
      h('div', { class: 'azioni', style: { justifyContent: 'flex-start', marginTop: '10px' } }, h('button', { class: 'quieto', type: 'button', onclick: () => avviso(`${via}: flusso di stanotte letto, nessun immobile cambiato.`) }, ic('arrows-clockwise'), 'Rileggi il flusso'))))
}
function pPortali () {
  const via = tema().gestionale ?? 'il vostro gestionale annunci'
  const tot = PORTALI_MESE.reduce((a, p) => ({ ric: a.ric + p.ric, costo: a.costo + p.costo, prop: a.prop + p.prop }), { ric: 0, costo: 0, prop: 0 })
  const maxR = Math.max(...PORTALI_MESE.map(p => p.ric))
  const attivi = S.immobili.filter(i => i.stato !== 'venduto' && i.stato !== 'nuovo')
  const statoAnn = i => { const r = i.richieste ?? 0, g = i.online ?? 0; return g > 35 && r / g < 0.5 ? ['no', 'fermo'] : r / Math.max(g, 1) < 0.6 ? ['att', 'poche richieste'] : ['ok', 'va bene'] }
  const resoconto = () => `Resoconto della settimana, portali:\n· Immobiliare.it porta metà delle richieste (${PORTALI_MESE[0].ric} nel mese) e tutte le proposte importanti, ma costa ${euro(Math.round(PORTALI_MESE[0].costo / PORTALI_MESE[0].ric))} a richiesta.\n· Idealista costa ${euro(Math.round(PORTALI_MESE[1].costo / PORTALI_MESE[1].ric))} a richiesta e risponde meglio sulle ville: conviene spostare lì la vetrina della villa di Banchette.\n· Casa.it: ${PORTALI_MESE[2].ric} richieste e nessuna proposta in un mese. Valutate se rinnovare l'abbonamento a gennaio.\n· Il rustico di Borgofranco è fermo: ${imm('i6')?.online ?? 40} giorni online e poche richieste. Rifate le foto con il drone o ritoccate il prezzo del 5%.\n· Risposte entro un'ora: ${Math.round(PORTALI_MESE.reduce((a, p) => a + p.ora * p.ric, 0) / tot.ric)}%. Le richieste della domenica aspettano fino al lunedì: attivate la risposta pronta del weekend.`
  // l'invio con i controlli: un annuncio, una volta, per tutti i portali
  const sel = S.invio?.imm && imm(S.invio.imm) ? imm(S.invio.imm) : (S.immobili.find(i => i.stato === 'nuovo') ?? S.immobili[0])
  const controlli = i => [
    ['Classe energetica e indice di prestazione', Boolean(i.classe), 'obbligatori per legge negli annunci'],
    ['Comune con codice ISTAT e coordinate', true, 'senza, Immobiliare.it scarta l\'annuncio'],
    ['Almeno 10 foto e planimetria', i.stato !== 'nuovo' || Boolean(S.fatte['foto-' + i.id]), i.stato === 'nuovo' && !S.fatte['foto-' + i.id] ? 'servizio foto in agenda domani' : 'foto, planimetria e video caricati'],
    ['Mandato valido', fraGiorni(i.mandato) >= 0, fraGiorni(i.mandato) >= 0 ? 'scade fra ' + fraGiorni(i.mandato) + ' giorni' : 'scaduto: rinnovarlo prima di pubblicare'],
    ['Prezzo coerente con le quotazioni della zona', 'avviso', i.prezzo > 300000 ? 'un po\' sopra la media OMI della zona: si può pubblicare' : 'nella media OMI della zona'],
    ['Descrizione in italiano, inglese e francese', true, 'scritta dall\'IA, controllata dall\'agente']
  ]
  const ck = controlli(sel); const blocca = ck.some(c => c[1] === false)
  const stati = S.invio?.imm === sel.id ? S.invio.stati : null
  const invia = () => {
    cambia(s => { s.invio = { imm: sel.id, stati: Object.fromEntries(PORTALI_MESE.map(p => [p.n, 'pronto'])) } })
    avviso(`Annuncio controllato e pronto: pubblicatelo da ${via} con un clic, va su tutti i portali.`)
  }
  return h('div', {},
    h('div', { class: 'testa' }, h('div', {}, h('h1', {}, 'Portali'), h('p', {}, 'Tutti i portali insieme: cosa porta ognuno, quanto costa, quali annunci vanno, e ogni annuncio controllato prima di pubblicarlo.')),
      h('div', { class: 'azioni' }, h('span', { class: 'pill ok' }, ic('arrows-clockwise'), 'In tempo reale · ultima richiesta 4 min fa'))),
    h('div', { class: 'numeri quattro' }, [['Richieste dai portali (mese)', tot.ric], ['Abbonamenti (mese)', euro(tot.costo)], ['Costo medio per richiesta', euro(Math.round(tot.costo / tot.ric))], ['Proposte arrivate dai portali', tot.prop]].map(([t, n]) => h('div', { class: 'numero' }, h('b', {}, n), h('span', {}, t)))),
    h('div', { class: 'blocco', id: 'resoconto', style: { marginTop: '16px' } }, h('div', { class: 'riga-t' }, h('h2', {}, ic('grafico'), 'Portale per portale, questo mese'), bottoneIA('Scrivi il resoconto', resoconto, 'ia-portali', 'Resoconto della settimana')),
      h('div', { class: 'tab-scorre' }, h('div', { class: 'tab-portali' },
        ['Portale', 'Richieste', 'Risposta entro 1 ora', 'Visite', 'Proposte', 'Abbonamento', 'Costo per richiesta'].map(t => h('span', { class: 'th' }, t)),
        PORTALI_MESE.map(p => [h('b', {}, p.n), h('span', { class: 'conb' }, h('span', { class: 'b' }, h('i', { style: { width: Math.round(p.ric / maxR * 100) + '%' } })), p.ric), h('span', {}, p.ora + '%'), h('span', {}, p.vis), h('span', {}, p.prop), h('span', {}, p.costo ? euro(p.costo) : 'gratis'), h('span', { class: p.costo && p.costo / p.ric > 15 ? 'caro' : '' }, p.costo ? euro(Math.round(p.costo / p.ric)) : '—')]))),
      h('div', { id: 'ia-portali' })),
    blocchiAuto(via),
    h('div', { class: 'due-col', style: { marginTop: '16px' } },
      h('div', { class: 'blocco', id: 'annunci' }, h('h2', {}, ic('casa'), 'Annuncio per annuncio'),
        h('div', { class: 'lista' }, attivi.map(i => { const [cl, st] = statoAnn(i); const r = i.richieste ?? 0
          return h('a', { class: 'voce', href: '#g/immobile/' + i.id, style: { color: 'inherit' } }, h('span', { class: 'tondo' }, ic('casa')), h('div', { class: 't' }, h('b', {}, `${i.titolo}, ${i.comune}`),
            h('small', {}, `${i.online ?? 0} giorni online · ${r} richieste: ` + PORTALI_MESE.slice(0, 3).map(p => `${p.n} ${Math.round(r * p.peso)}`).join(', '))), h('span', { class: 'pill ' + cl }, st)) }))),
      h('div', { class: 'blocco', id: 'invio' }, h('h2', {}, ic('paper-plane-tilt'), 'Un annuncio pronto per tutti i portali'),
        h('div', { class: 'chips' }, S.immobili.filter(i => i.stato !== 'venduto').slice(0, 6).map(i => h('button', { class: 'chip', type: 'button', 'aria-pressed': String(i.id === sel.id), onclick: () => cambia(s => { s.invio = { imm: i.id, stati: null } }) }, i.rif))),
        h('p', { class: 'piccolo' }, `${sel.titolo}, ${sel.comune}: prima dell'invio Mirion controlla tutto una volta, per tutti i portali.`),
        h('div', { class: 'lista' }, ck.map(([t, ok, nota]) => h('div', { class: 'voce' }, h('span', { class: 'tondo' }, ic(ok === true ? 'check' : ok === 'avviso' ? 'warning' : 'x')), h('div', { class: 't' }, h('b', {}, t), h('small', {}, nota)),
          ok === false && t.startsWith('Almeno') ? h('button', { class: 'quieto', id: 'segna-foto', type: 'button', onclick: () => cambia(s => { s.fatte['foto-' + sel.id] = true; avviso('Foto, planimetria e video caricati dal servizio di Sara.') }) }, 'Segna come fatto') : null))),
        h('div', { class: 'azioni', style: { justifyContent: 'flex-start', marginTop: '10px' } }, h('button', { class: 'bot', type: 'button', disabled: blocca, onclick: invia }, ic('check-circle'), 'Controlla e prepara'),
          blocca ? h('span', { class: 'piccolo' }, 'Prima si sistema quello che manca.') : h('span', { class: 'piccolo' }, `Poi si pubblica da ${via}, che lo manda a tutti i portali.`)),
        stati ? h('div', { class: 'spiega', style: { marginTop: '10px' } }, h('span', { class: 'tondo' }, ic('check')), h('div', {}, h('b', {}, `Pronto per ${via}`), h('p', {}, `Testo in tre lingue, foto, APE e dati controllati per ${PORTALI_MESE.map(p => p.n).join(', ')}. Aprite l'immobile in ${via} e pubblicate: lo manda a tutti i portali.`), h('small', {}, `Mirion lo vede online quando ${via} aggiorna il suo flusso, ogni notte.`))) : null)))
}

function pSquadra () {
  return h('div', {},
    h('div', { class: 'testa' }, h('div', {}, h('h1', {}, 'Squadra'), h('p', {}, 'Ognuno vede il suo lavoro; la titolare vede tutto. Ruoli come in Mirion Alpha: titolare, responsabile, collaboratore.'))),
    h('div', { class: 'agenti' }, D.AGENTI.map(a => {
      const vis = S.visite.filter(v => v.agente === a.id).length; const immo = S.immobili.filter(i => i.agente === a.id && i.stato !== 'venduto').length
      const tr = S.trattative.filter(t => imm(t.immobile)?.agente === a.id && !t.unita).reduce((s, t) => s + t.offerta * t.provvigione / 100, 0)
      return h('div', { class: 'agente' }, h('div', { class: 'riga' }, h('span', { class: 'avatar', style: { '--c': a.colore } }, iniziali(a.nome)), h('div', {}, h('b', {}, a.nome), h('div', { class: 'piccolo' }, a.ruolo))),
        h('div', { class: 'st' }, h('div', {}, h('b', {}, vis), h('span', {}, 'impegni 5 gg')), h('div', {}, h('b', {}, immo), h('span', {}, 'immobili')), h('div', {}, h('b', {}, tr ? euro(tr).replace(/\s?€/, '') : '—'), h('span', {}, 'provv. €'))))
    })))
}

function pConti () {
  const pm = D.CONTI.provvigioniMese; const max = Math.max(...pm.map(x => x.incassato))
  const mese = k => { const d = new Date(); d.setMonth(d.getMonth() + k); return d.toLocaleDateString('it-IT', { month: 'short' }) }
  const daInc = S.trattative.filter(t => !t.unita).reduce((s, t) => s + t.offerta * t.provvigione / 100, 0)
  const spese = D.CONTI.spese.reduce((s, x) => s + x.importo, 0)
  const canali = [['Portali', 890, 41], ['Social (sponsorizzate)', 420, 34], ['Sito e valutazioni', 0, 12], ['Passaparola', 0, 9]]
  return h('div', {},
    h('div', { class: 'testa' }, h('div', {}, h('h1', {}, 'Conti'), h('p', {}, 'Provvigioni incassate e in arrivo, spese del mese e quanto costa ogni richiesta per canale.'))),
    h('div', { class: 'numeri quattro' }, [['Incassato questo mese', euro(pm.at(-1).incassato)], ['Da incassare (trattative)', euro(daInc)], ['Spese del mese', euro(spese)], ['Media 6 mesi', euro(pm.reduce((s, x) => s + x.incassato, 0) / pm.length)]].map(([t, n]) => h('div', { class: 'numero' }, h('b', {}, n), h('span', {}, t)))),
    h('div', { class: 'due-col', style: { marginTop: '16px' } },
      h('div', { class: 'blocco' }, h('h2', {}, ic('grafico'), 'Provvigioni incassate'), h('div', { class: 'barre' }, pm.map(x => h('div', {}, h('em', {}, Math.round(x.incassato / 1000) + 'k'), h('i', { style: { height: Math.round(x.incassato / max * 120) + 'px' } }), h('small', {}, mese(x.mese)))))),
      h('div', { class: 'blocco' }, h('h2', {}, ic('portale'), 'Costo per richiesta, per canale'), h('div', { class: 'orizz' }, canali.map(([n, costo, ric]) => h('div', {}, h('span', {}, n), h('span', { class: 'b' }, h('i', { style: { width: Math.round(ric / 41 * 100) + '%' } })), h('b', {}, `${ric} rich. · ${costo ? euro(costo / ric) : '0 €'}`)))),
        h('p', { class: 'piccolo' }, 'Con le richieste tracciate per canale si vede dove conviene spendere.'))),
    h('div', { class: 'blocco' }, h('h2', {}, ic('euro'), 'Spese del mese'), D.CONTI.spese.map(s => h('div', { class: 'voce' }, h('span', { class: 'tondo' }, ic('euro')), h('div', { class: 't' }, h('b', {}, s.voce)), h('b', {}, euro(s.importo))))))
}

// I collegamenti: è qui che la demo diventa la loro Mirion (le API e i loro dati)
// Marco, 30-11 sera: quello che si collega con un clic lo fanno da soli e lo provano subito; quello che chiede più accessi lo installiamo noi
// quando andiamo da loro. L'installazione va a passi, un tasto per passo: la fa il singolo utente o chi arriva da noi
const COLLEGAMENTI = [
  { id: 'ia', chi: 'voi', ultimo: '312 card questo mese · 6,40 $ su 20 $', nome: 'IA delle card', icona: 'sparkle', cosa: 'Scrive risposte, annunci, report e valutazioni tramite l\'API dell\'IA. La chiave è sul server di Mirion, con un tetto di spesa al mese per l\'agenzia.', serve: 'Solo scegliere il tetto di spesa: la chiave la teniamo noi sul server, mai nel browser', accende: 'le card dell\'IA in tutte le pagine',
    passi: ['L\'IA passa dal server di Mirion con la sua API: non dovete creare account né chiavi.', 'Scegliete quanto spendere al massimo ogni mese (per esempio 20 $) e toccate «Collega».', 'Fatto: le card scrivono risposte, annunci e report; arrivati al tetto si fermano da sole.'] },
  { id: 'google', chi: 'voi', ultimo: 'sincronizzato 2 min fa', nome: 'Google Calendar', icona: 'calendar-dots', cosa: 'L\'agenda della squadra si sincronizza con i telefoni, nei due sensi, tramite l\'API di Google.', serve: 'Accesso con l\'account Google dell\'agenzia', accende: 'Agenda e le visite in Oggi',
    passi: ['Toccate «Collega» qui sotto: si apre la pagina di Google.', 'Scegliete l\'account dell\'agenzia e toccate «Consenti».', 'Fatto: le visite dei calendari compaiono in Agenda.'] },
  { id: 'booking', chi: 'voi', ultimo: '3 calendari, 5 min fa', nome: 'Booking e Airbnb', icona: 'letto', cosa: 'Gli arrivi delle case vacanza entrano in Affitti brevi con le pulizie già segnate.', serve: 'Il link del calendario (iCal) di ogni alloggio: si aggiorna da solo ogni pochi minuti', accende: 'Affitti brevi e gli arrivi in Oggi',
    passi: ['Su Booking o Airbnb aprite il calendario dell\'alloggio e copiate il link «Esporta calendario».', 'Incollatelo qui e toccate «Collega». Si ripete per ogni alloggio.', 'Fatto: arrivi e partenze entrano da soli, con le pulizie.'] },
  { id: 'portali', chi: 'voi', ultimo: '9 richieste oggi, l\'ultima 4 min fa', nome: 'Le richieste dei portali', icona: 'portale', cosa: 'Le richieste di Immobiliare.it, Idealista e Casa.it entrano in Richieste appena arrivano, già abbinate all\'immobile. Le visualizzazioni restano nel pannello di ogni portale: nessuno le dà con API pubbliche.', serve: 'Una regola nella mail dell\'agenzia che inoltra a Mirion le mail dei portali', accende: 'Richieste, Portali e i messaggi automatici',
    passi: ['Toccate «Collega»: Mirion vi dà il suo indirizzo per le richieste.', 'Nella vostra mail create una regola: le mail dei portali si inoltrano a quell\'indirizzo. Vi mostriamo dove toccare.', 'Fatto: ogni nuova richiesta compare in Richieste al momento.'] },
  { id: 'banca', chi: 'voi', ultimo: '38 movimenti questo mese, oggi alle 7:00', nome: 'La banca dell\'agenzia', icona: 'euro', cosa: 'Incassi e spese del conto entrano in Conti da soli, tramite le API delle banche (open banking). Solo lettura: Mirion non può fare pagamenti e non vede mai la password.', serve: 'L\'accesso alla banca del titolare. Si accende dopo il nostro contratto con Enable Banking; Qonto e Revolut Business si collegano già direttamente', accende: 'Conti con incassi e spese veri',
    passi: ['Toccate «Collega» e scegliete la vostra banca.', 'Si apre la pagina della banca: entrate come sempre e confermate con l\'app della banca.', 'Fatto: i movimenti arrivano in Conti. Ogni 180 giorni la banca chiede di riconfermare, con un tocco.'] },
  { id: 'sito', chi: 'voi', ultimo: '2 valutazioni questa settimana', nome: 'Il sito dell\'agenzia', icona: 'sito', cosa: 'Il modulo contatti e le valutazioni scrivono qui; l\'area clienti si apre dal vostro sito con il vostro nome.', serve: 'Un link da mettere sul sito', accende: 'Area clienti e le valutazioni dal sito',
    passi: ['Toccate «Collega»: Mirion vi dà il link della vostra area clienti.', 'Mettetelo sul sito come pulsante «Area clienti» (o lo mettiamo noi).', 'Fatto: i clienti entrano dal vostro sito.'] },
  { id: 'whatsapp', chi: 'noi', ultimo: '14 messaggi oggi', nome: 'WhatsApp Business', icona: 'whatsapp', cosa: 'I messaggi al numero dell\'agenzia diventano richieste; le risposte partono da qui.', serve: 'Il numero WhatsApp Business, l\'accesso Meta del titolare e i modelli di messaggio approvati da Meta' },
  { id: 'meta', chi: 'noi', ultimo: 'aggiornato 10 min fa', nome: 'Instagram e Facebook', icona: 'instagram', cosa: 'Messaggi e commenti diventano richieste; i numeri dei post arrivano nella pagina Social.', serve: 'Accesso del titolare alla pagina Facebook e al profilo Instagram professionale' },
  { id: 'youtube', chi: 'noi', ultimo: 'aggiornato stamattina', nome: 'YouTube e TikTok', icona: 'video', cosa: 'Visualizzazioni dei video legate a ogni immobile.', serve: 'Accesso ai canali' },
  { id: 'gestionale', chi: 'noi', ultimo: '112 immobili, flusso di stanotte', get nome () { return tema().gestionale ? `${tema().gestionale}, il vostro gestionale annunci` : 'Il gestionale annunci di oggi' }, icona: 'arrows-clockwise', cosa: 'Immobili, foto e prezzi arrivano dal flusso XML che il gestionale rigenera ogni sera: si lavora lì come oggi. Al minuto solo se il fornitore apre un accesso (oggi non ha API pubbliche).', get serve () { return `L'indirizzo del flusso XML, che chiediamo a ${tema().gestionale ?? 'chi vi fa il gestionale'} con una mail che vi prepariamo noi` } }
]
function rigaCollegamento (c) {
  return h('div', { class: 'voce' }, h('span', { class: 'tondo' }, ic(c.icona)), h('div', { class: 't' }, h('b', {}, c.nome), h('small', {}, c.cosa), S.collegati[c.id] ? null : h('small', {}, 'Serve: ' + c.serve)),
    h('div', { class: 'azioni' }, S.collegati[c.id] ? [h('small', { class: 'piccolo' }, c.ultimo), h('span', { class: 'pill ok' }, ic('check'), 'Collegato')]
      : c.chi === 'voi' ? h('button', { class: 'quieto', type: 'button', onclick: () => cambia(s => { s.collegati[c.id] = true; avviso(`${c.nome}: collegato. Già attivi: ${c.accende}.`) }) }, ic('spina'), 'Collega')
      : h('span', { class: 'pill att' }, 'Lo facciamo noi')))
}
// Marco, 30-11 20:38: l'installazione nella demo è una dimostrazione, non effettiva. Ogni passo mostra una finestra finta
// (Google, la banca, la mail) dove si fanno i gesti veri; alla fine il servizio risulta collegato solo nella demo
const FINTO = {
  ia: [{ chi: 'Mirion', t: 'Quanto spendere al massimo ogni mese per l\'IA?', scelte: ['10 $', '20 $', '50 $'], tasto: 'Accendi l\'IA' }],
  google: [{ chi: 'Google', t: 'Scegliete un account', scelte: ['agenzia@esempio.it', 'titolare@esempio.it'], tasto: 'Continua' },
    { chi: 'Google', t: 'Mirion vuole vedere e modificare gli eventi dei vostri calendari.', tasto: 'Consenti' }],
  booking: [{ chi: 'Booking e Airbnb', t: 'Incollate il link «Esporta calendario» dell\'alloggio', campo: 'https://ical.esempio.com/alloggio-1.ics', tasto: 'Incolla e collega' }],
  portali: [{ chi: 'Mirion', t: 'Il vostro indirizzo per le richieste dei portali', campo: 'richieste-agenzia@esempio.mirion.it', tasto: 'Copiato, avanti' },
    { chi: 'La vostra mail', t: 'Nuova regola: se il mittente è immobiliare.it, idealista.com o casa.it, inoltra a richieste-agenzia@esempio.mirion.it', tasto: 'Salva la regola' }],
  banca: [{ chi: 'Mirion', t: 'Scegliete la vostra banca', scelte: ['Intesa Sanpaolo', 'UniCredit', 'BPER', 'Banca Sella', 'Qonto'], tasto: 'Continua' },
    { chi: 'La vostra banca', t: 'Mirion chiede di leggere i movimenti del conto per 180 giorni. Non potrà fare pagamenti. Confermate con l\'app della banca.', tasto: 'Confermo' }],
  sito: [{ chi: 'Mirion', t: 'Il link della vostra area clienti, da mettere sul sito come pulsante', campo: 'https://esempio.mirion.it/area-clienti', tasto: 'Copiato, fatto' }]
}
let fintoPasso = 0
let fintoScelta = null
function installazione () {
  const voi = COLLEGAMENTI.filter(c => c.chi === 'voi'); const fatti = voi.filter(c => S.collegati[c.id]).length
  const prossimo = voi.find(c => !S.collegati[c.id]); const k = prossimo ? voi.indexOf(prossimo) : voi.length
  let finestra = null
  if (prossimo) {
    const schermi = FINTO[prossimo.id] ?? []; const f = schermi[Math.min(fintoPasso, schermi.length - 1)]
    const avanti = () => {
      if (fintoPasso < schermi.length - 1) { fintoPasso++; fintoScelta = null; disegna(); return }
      fintoPasso = 0; fintoScelta = null
      cambia(s => { s.collegati[prossimo.id] = true; avviso(`Dimostrazione: ${prossimo.nome} collegato. Nella versione vera da qui funzionano ${prossimo.accende}.`) })
    }
    finestra = f ? h('div', { class: 'finto' },
      h('div', { class: 'finto-testa' }, h('span', { class: 'puntini' }, h('i'), h('i'), h('i')), h('b', {}, f.chi), h('span', { class: 'pill' }, 'Dimostrazione')),
      h('p', {}, f.t),
      f.scelte ? h('div', { class: 'chips' }, f.scelte.map((x, i) => h('button', { class: 'chip', type: 'button', 'aria-pressed': String((fintoScelta ?? 0) === i), onclick: () => { fintoScelta = i; disegna() } }, x))) : null,
      f.campo ? h('input', { class: 'casella', type: 'text', readOnly: true, value: f.campo, 'aria-label': f.t }) : null,
      h('div', { class: 'azioni', style: { justifyContent: 'flex-end' } },
        schermi.length > 1 ? h('small', { class: 'piccolo', style: { marginRight: 'auto' } }, `${Math.min(fintoPasso, schermi.length - 1) + 1} di ${schermi.length}`) : null,
        h('button', { class: 'bot', type: 'button', onclick: avanti }, f.tasto))) : null
  }
  return h('div', { class: 'blocco installa', id: 'installa', style: { marginTop: 0 } },
    h('div', { class: 'riga-t' }, h('h2', {}, ic('spina'), 'Dimostrazione dell\'installazione'), h('span', { class: 'pill ' + (prossimo ? 'att' : 'ok') }, `${fatti} di ${voi.length}`)),
    h('p', { class: 'piccolo', style: { marginTop: 0 } }, 'È una dimostrazione: fate i gesti dell\'installazione vera, ma niente si collega ai vostri account e nessun dato esce da qui.'),
    h('div', { class: 'barra-passi' }, voi.map((c, i) => h('span', { class: S.collegati[c.id] ? 'fatto' : i === k ? 'ora' : '' }))),
    prossimo ? h('div', { class: 'passo-ora' },
      h('small', { class: 'piccolo' }, `Passo ${k + 1} di ${voi.length}`), h('b', {}, prossimo.nome),
      h('ol', {}, prossimo.passi.map(t => h('li', {}, t))),
      h('small', { class: 'piccolo' }, 'Nella versione vera, appena collegato potete già usare: ' + prossimo.accende + '.'),
      finestra)
      : h('div', { class: 'passo-ora' },
        h('p', { style: { margin: 0 } }, 'Dimostrazione finita. Nella versione vera, a questo punto funzionerebbero già: IA delle card, agenda, affitti brevi, richieste dei portali, conti dalla banca e area clienti. WhatsApp, social e il flusso del gestionale li installiamo noi quando veniamo da voi.'),
        h('div', { class: 'azioni', style: { justifyContent: 'flex-start' } },
          h('button', { class: 'quieto', type: 'button', onclick: () => { fintoPasso = 0; fintoScelta = null; cambia(s => { voi.forEach(c => { s.collegati[c.id] = false }) }) } }, ic('arrow-counter-clockwise'), 'Rifai la dimostrazione'))))
}
function pCollegamenti () {
  const fatti = COLLEGAMENTI.filter(c => S.collegati[c.id]).length
  return h('div', {},
    h('div', { class: 'testa' }, h('div', {}, h('h1', {}, 'Collegamenti'), h('p', {}, 'I vostri account collegati a Mirion. Le chiavi restano sul server di Mirion, cifrate; i vostri dati sono separati da quelli di chiunque altro.')),
      h('span', { class: 'pill ' + (fatti ? 'ok' : '') }, `${fatti} di ${COLLEGAMENTI.length} collegati`)),
    installazione(),
    h('div', { class: 'blocco' }, h('h2', {}, ic('check-circle'), 'Subito, da soli'),
      h('p', { class: 'piccolo', style: { marginTop: 0 } }, 'Si collegano con un tasto e il permesso del vostro account. Appena collegati, quella parte di Mirion lavora con i vostri dati veri.'),
      h('div', { class: 'lista' }, COLLEGAMENTI.filter(c => c.chi === 'voi').map(rigaCollegamento))),
    h('div', { class: 'blocco' }, h('h2', {}, ic('users-three'), 'Li installiamo noi quando veniamo'),
      h('p', { class: 'piccolo', style: { marginTop: 0 } }, 'Chiedono più accessi o un\'approvazione (Meta, il fornitore del gestionale): li prepariamo prima e da voi si tocca solo «Consenti».'),
      h('div', { class: 'lista' }, COLLEGAMENTI.filter(c => c.chi === 'noi').map(rigaCollegamento))),
    h('div', { class: 'blocco' }, h('h2', {}, ic('arrows-clockwise'), 'Solo dati veri, in tempo reale'),
      h('p', { class: 'piccolo', style: { marginTop: 0 } }, 'Niente file da esportare e caricare: Mirion si aggiorna da sola. Dove un servizio ha API vere i dati arrivano al momento; dove non le ha, lo diciamo qui sopra.'),
      h('div', { class: 'azioni', style: { justifyContent: 'flex-start' } },
        S.esempio ? h('button', { class: 'quieto pericolo', type: 'button', onclick: () => cambia(s => { s.immobili = []; s.clienti = []; s.richieste = []; s.visite = []; s.trattative = []; s.arrivi = []; s.social = []; s.preferiti = []; s.esempio = false; avviso('Dati di esempio tolti: ora ci sono solo i vostri.') }) }, ic('trash'), 'Togli i dati di esempio') : h('span', { class: 'pill ok' }, 'Solo i vostri dati'))))
}

// Il vostro lavoro: come pensiamo che lavoriate oggi (dal sito, dal blog e dai social) e cosa cambia con Mirion
const LAVORO = [
  { oggi: 'Le richieste arrivano da Immobiliare.it, Idealista, Casa.it, dal modulo del sito, da WhatsApp, da Instagram e al telefono. Ognuno le legge dove arrivano e le annota.', poi: 'Una casella sola. Ogni richiesta è già abbinata all\'immobile e ai clienti in rubrica, con la risposta pronta da rivedere.', dove: 'richieste', icona: 'paper-plane-tilt' },
  { oggi: 'Le visite si fissano con telefonate e messaggi avanti e indietro, e finiscono nelle agende dei singoli agenti.', poi: 'Il cliente sceglie giorno e ora dall\'area clienti; la visita entra nell\'agenda dell\'agente giusto e sul suo telefono.', dove: 'agenda', icona: 'calendar-dots' },
  { oggi: 'Il «database di acquirenti profilati» del vostro Metodo vive in testa agli agenti e nei fogli: quando entra un immobile si ricorda a memoria chi lo cercava.', poi: 'Ogni immobile mostra subito i clienti adatti per zona, budget e mutuo, e si manda la scheda a tutti con un tocco.', dove: 'clienti', icona: 'users-three' },
  { oggi: 'La «comunicazione continua» ai proprietari si fa a voce o con un messaggio quando c\'è tempo; il report si prepara a mano.', poi: 'Il proprietario vede da solo visualizzazioni, visite e commenti dei visitatori. Il report del mandato in scadenza lo scrive Mirion.', dove: 'immobile/i4?report', icona: 'grafico' },
  { oggi: 'Mandati, scadenze e documenti della trattativa (visure, APE, conformità, delibera) si seguono tra cartelle, mail e notaio.', poi: 'Trattative dalla proposta al rogito, con i documenti che mancano e le scadenze. L\'acquirente segue la stessa pratica dal telefono.', dove: 'trattative', icona: 'stretta' },
  { oggi: 'Foto, video, drone, render e home staging sono il vostro segno, ma i contenuti non sono legati ai risultati: blog fermo dal 2024, news dal 2023.', poi: 'Calendario dei contenuti legato agli immobili, idee e didascalie pronte, e i numeri di ogni video accanto alle richieste che porta.', dove: 'social', icona: 'video' },
  { oggi: 'Affitti brevi con check-in e pulizie sono tra i servizi, ma la pagina è vuota: prenotazioni e pulizie si incastrano a mano.', poi: 'Arrivi da Booking e Airbnb, turni di pulizia e messaggi agli ospiti nella loro lingua, in automatico.', dove: 'brevi', icona: 'letto' },
  { oggi: 'Portali e sponsorizzate si pagano ogni mese senza sapere quale canale porta davvero le vendite.', poi: 'Costo per richiesta di ogni canale e provvigioni in arrivo dalle trattative aperte.', dove: 'conti', icona: 'euro' }
]
// il loro flusso, fase per fase del Metodo in 5 fasi che descrivono sul sito: cosa resta com'è e cosa fa Mirion
const FLUSSO = [
  { fase: '1. Conoscenza del cliente', oggi: 'Modulo «Progetta la tua vendita» del sito, mail in segreteria, telefonata, appuntamento a voce.', resta: ['Sito', 'Telefono'], mirion: 'La richiesta di valutazione entra in Richieste con la scheda del venditore; l\'appuntamento va nell\'agenda dell\'agente; la card IA prepara la valutazione con i comparabili.', dove: 'richieste' },
  { fase: '2. Valorizzazione dell\'immobile', oggi: 'Fotografa, pilota del drone, home stager e render da coordinare a messaggi.', resta: ['Drone', 'Home staging', 'Render'], mirion: 'Il servizio foto e video entra in agenda di chi lo fa; sulla scheda dell\'immobile si vede cosa è fatto e cosa manca.', dove: 'immobile/i12' },
  { fase: '3. Strategia di vendita', oggi: 'Annuncio scritto a mano e caricato SU_G, che lo pubblica sui portali; social gestiti a parte; acquirenti ricordati a memoria.', resta: ['GESTIONALE', 'Portali'], mirion: 'L\'annuncio lo scrive l\'IA in italiano, inglese e francese e lo controlla; lo pubblicate come oggi A_G, che continua a mandarlo sui portali. Mirion avvisa subito i clienti adatti e mette il reel nel calendario dei social.', dove: 'immobile/i3' },
  { fase: '4. Comunicazione continua', oggi: 'Telefonate e messaggi al proprietario quando c\'è tempo.', resta: ['WhatsApp'], mirion: 'Il proprietario vede visite, commenti e visualizzazioni nell\'area clienti; ogni lunedì riceve il report su WhatsApp.', dove: 'immobile/i4?report' },
  { fase: '5. Trattativa fino al rogito', oggi: 'Proposta, preliminare, mutuo e notaio seguiti tra cartelle, mail e telefonate.', resta: ['Notaio', 'Banca'], mirion: 'Trattative con i documenti che mancano e le scadenze; l\'acquirente segue la sua pratica dal telefono e carica i documenti da lì.', dove: 'trattative' }
]
function pVoi () {
  const G = tema().gestionale ?? 'gestionale annunci'
  return h('div', {},
    h('div', { class: 'testa' }, h('div', {}, h('p', { class: 'sopra' }, 'Il vostro lavoro'), h('h1', {}, 'Come lavorate oggi, e cosa fa Mirion al vostro posto'), h('p', {}, `L'abbiamo ricostruito da sito, blog e social: video-agenzia, Metodo in 5 fasi, vendita, affitto e affitti brevi, una squadra di dieci persone, ${G} per gli annunci. Mirion non vi fa cambiare strumenti: si mette sopra e fa il lavoro di mezzo.`))),
    h('div', { class: 'blocco', style: { marginTop: 0 } }, h('h2', {}, ic('stretta'), 'Il vostro Metodo, fase per fase'),
      h('div', { class: 'flusso' }, FLUSSO.map(f => h('a', { class: 'fase', href: '#g/' + f.dove },
        h('b', {}, f.fase),
        h('div', {}, h('span', { class: 'pill' }, 'Oggi'), h('p', {}, f.oggi.replace('SU_G', tema().gestionale ? 'su ' + G : 'sul gestionale annunci'))),
        h('div', {}, h('span', { class: 'pill t' }, 'Con Mirion'), h('p', {}, f.mirion.replace('A_G', tema().gestionale ? 'da ' + G : 'dal gestionale annunci'))),
        h('div', { class: 'chips' }, h('small', { class: 'piccolo' }, 'Resta com\'è:'), f.resta.map(r => h('span', { class: 'pill' }, r === 'GESTIONALE' ? G : r))))))),
    h('div', { class: 'blocco' }, h('h2', {}, ic('target'), 'Dove si perde tempo oggi'),
      h('div', { class: 'lista' }, LAVORO.map(x => h('a', { class: 'voce lavoro', href: '#g/' + x.dove }, h('span', { class: 'tondo' }, ic(x.icona)),
        h('div', { class: 'lavoro-due' }, h('div', {}, h('span', { class: 'pill' }, 'Oggi'), h('p', {}, x.oggi)), h('div', {}, h('span', { class: 'pill t' }, 'Con Mirion'), h('p', {}, x.poi))),
        h('span', { class: 'quieto' }, 'Guarda', ic('arrow-right')))))))
}

// ======================================================================
// L'AREA CLIENTI
// ======================================================================
const PROFILI = { acquirente: 'Cerco casa', pratica: 'Sto comprando', proprietario: 'Vendo casa' }
function clienti (pag, arg) {
  document.body.classList.add('lato-clienti')
  const schede = S.profilo === 'proprietario' ? [['vendo', 'La mia casa', 'casa'], ['valuta', 'Valutazione', 'grafico'], ['messaggi', 'Messaggi', 'whatsapp']]
    : S.profilo === 'pratica' ? [['pratica', 'La pratica', 'stretta'], ['visite', 'Appuntamenti', 'calendar-dots'], ['messaggi', 'Messaggi', 'whatsapp']]
      : [['cerca', 'Cerca', 'magnifying-glass'], ['preferiti', 'Salvati', 'cuoreV'], ['visite', 'Visite', 'calendar-dots'], ['messaggi', 'Messaggi', 'whatsapp']]
  const P = { cerca: cCerca, casa: cCasa, preferiti: cPreferiti, visite: cVisite, pratica: cPratica, vendo: cVendo, valuta: cValuta, messaggi: cMessaggi }
  const tendina = h('div', { class: 'chips chi-sei' }, Object.entries(PROFILI).map(([k, n]) => h('button', { class: 'chip', type: 'button', 'aria-pressed': String(S.profilo === k), onclick: () => { S.profilo = k; salva(); location.hash = 'c/' + (k === 'proprietario' ? 'vendo' : k === 'pratica' ? 'pratica' : 'cerca') } }, n)))
  return h('div', {}, striscia('c'), h('div', { class: 'cliente-app' },
    h('div', { class: 'cliente-testa' }, logo(), h('div', {}, h('b', {}, tema().agenzia), h('small', {}, tema().motto)), tendina),
    h('section', { class: 'card pagina', style: { minHeight: 'auto' } }, spiegazione(P[pag] ? pag : 'cerca'), (P[pag] ?? cCerca)(arg)),
    h('nav', { class: 'schede-c', 'aria-label': 'Area clienti' }, schede.map(([id, n, i]) => h('a', { href: '#c/' + id, 'aria-current': pag === id || (pag === 'casa' && id === 'cerca') ? 'page' : null }, ic(i), n)))))
}
function cCerca () {
  const f = JSON.parse(sessionStorage.getItem('c-filtro') || '{"tipo":"vendita","max":600000,"q":""}')
  const metti = x => { sessionStorage.setItem('c-filtro', JSON.stringify({ ...f, ...x })); disegna() }
  const lista = S.immobili.filter(i => i.stato !== 'venduto' && i.stato !== 'nuovo' && i.tipo === f.tipo && (f.tipo !== 'vendita' || i.prezzo <= f.max) && (!f.q || (i.comune + ' ' + i.titolo + ' ' + i.categoria).toLowerCase().includes(f.q.toLowerCase())))
  const campo = h('input', { value: f.q, placeholder: 'Comune, zona o tipo: Ivrea, villa, attico…', 'aria-label': 'Cerca', onchange: e => metti({ q: e.target.value }) })
  return h('div', {},
    h('h1', { style: { fontSize: '26px' } }, 'Trova la tua casa'), h('p', { class: 'piccolo' }, 'Salva quelle che ti piacciono, guarda video e drone, prenota la visita scegliendo tu il giorno.'),
    h('div', { class: 'cerca-box', style: { margin: '14px 0 12px' } }, ic('magnifying-glass'), campo, h('button', { class: 'bot piccolo-b', type: 'button', onclick: () => metti({ q: campo.value }) }, 'Cerca')),
    h('div', { class: 'chips' }, [['vendita', 'Comprare'], ['affitto', 'Affittare'], ['breve', 'Vacanze']].map(([k, n]) => h('button', { class: 'chip', type: 'button', 'aria-pressed': String(f.tipo === k), onclick: () => metti({ tipo: k }) }, n))),
    f.tipo === 'vendita' ? h('label', { class: 'campo', style: { margin: '14px 0' } }, h('span', {}, `Fino a ${euro(f.max)}`), h('input', { class: 'cursore-prezzo', type: 'range', min: 80000, max: 600000, step: 10000, value: f.max, onchange: e => metti({ max: Number(e.target.value) }) })) : h('div', { style: { height: '14px' } }),
    lista.length ? h('div', { class: 'griglia-imm' }, lista.map(i => scheda(i, { cliente: true }))) : h('p', { class: 'vuoto' }, 'Nessuna casa con questi filtri. Lascia la ricerca: ti avvisiamo appena ne entra una.'),
    h('div', { class: 'blocco' }, h('div', { class: 'riga-t' }, h('h2', {}, ic('bell'), 'Avvisami quando entra una casa così'), h('button', { class: 'bot piccolo-b', type: 'button', onclick: () => avviso('Ricerca salvata: l\'agenzia la vede tra i clienti e ti scrive appena entra qualcosa.') }, 'Salva la ricerca'))))
}
function cCasa (idI) {
  const i = imm(idI); if (!i) return h('p', { class: 'vuoto' }, 'Casa non trovata.')
  const giorni = [...Array(6)].map((_, k) => D.giorno(k + 1)).filter(g => new Date(g + 'T12:00').getDay() !== 0)
  const ore = ['09:30', '11:00', '15:00', '17:30']
  let scelta = null
  const conferma = h('button', { class: 'bot', type: 'button', disabled: true, onclick: () => {
    if (!scelta) return
    cambia(s => {
      s.visite.push({ id: nuovoId(), giorno: scelta.g, ora: scelta.o, immobile: i.id, cliente: 'Francesca Morra', agente: i.agente, daCliente: true, nota: 'Da confermare' })
      s.richieste.unshift({ id: nuovoId(), da: 'Area clienti', icona: 'casa', nome: 'Francesca Morra', quando: new Date().toISOString(), immobile: i.id, testo: `Ha prenotato una visita ${dataBella(scelta.g, { weekday: 'long', day: 'numeric', month: 'long' })} alle ${scelta.o} dall'area clienti.`, stato: 'nuova' })
    })
    avviso('Visita richiesta. L\'agenzia la vede subito: aprila nel Gestionale, in Richieste e in Agenda.')
    location.hash = 'c/visite'
  } }, ic('calendar-plus'), 'Prenota la visita')
  const prezzoMq = i.mq ? Math.round(i.prezzo / i.mq) : 0
  const rata = (anticipo, anni) => { const c = i.prezzo * (1 - anticipo); const r = 0.032 / 12; const n = anni * 12; return c * r / (1 - Math.pow(1 + r, -n)) }
  return h('div', {},
    h('a', { class: 'quieto', href: '#c/cerca', style: { marginBottom: '12px' } }, ic('arrow-left'), 'Indietro'),
    copertina(i, true),
    h('div', { class: 'testa', style: { marginTop: '14px' } }, h('div', {}, h('h1', {}, i.titolo), h('p', {}, `${i.comune} · ${i.zona}`)), h('div', { style: { fontSize: '24px', fontWeight: 800 } }, prezzoDi(i))),
    h('div', { class: 'kpi' }, [['mq', num(i.mq)], ['locali', i.locali || '—'], ['bagni', i.bagni || '—'], ['classe', i.classe]].map(([t, n]) => h('div', {}, h('b', {}, n), h('span', {}, t)))),
    h('div', { class: 'chips', style: { marginTop: '12px' } }, i.media.filter(m => m !== 'foto').map(m => h('button', { class: 'chip', type: 'button', onclick: () => avviso(`${MEDIA[m][1]}: qui parte il vostro video (YouTube, Instagram o file).`) }, ic(MEDIA[m][0]), ' ', m === 'video' ? 'Guarda il video' : m === 'drone' ? 'Vista dal drone' : m === 'staging' ? 'Prima e dopo' : 'Render 3D'))),
    h('p', {}, i.descrizione),
    h('div', { class: 'blocco' }, h('h2', {}, ic('calendar-plus'), 'Prenota la visita'), h('p', { class: 'piccolo', style: { marginTop: 0 } }, `Scegli quando: ${agente(i.agente).nome.split(' ')[0]} ti conferma entro un'ora.`),
      h('div', { class: 'fasce' }, giorni.map(g => h('div', { class: 'fascia-g' }, h('h4', {}, dataBella(g)), ore.map(o => h('button', { class: 'chip', type: 'button', 'aria-pressed': 'false', onclick: e => { document.querySelectorAll('.fasce .chip').forEach(c => c.setAttribute('aria-pressed', 'false')); e.currentTarget.setAttribute('aria-pressed', 'true'); scelta = { g, o }; conferma.disabled = false } }, o))))),
      h('div', { style: { marginTop: '12px' } }, conferma)),
    i.tipo === 'vendita' ? h('div', { class: 'blocco' }, h('h2', {}, ic('euro'), 'Quanto pagheresti al mese'), h('p', { class: 'piccolo', style: { marginTop: 0 } }, `Esempio con tasso fisso 3,2%, prezzo ${euro(i.prezzo)} (${euro(prezzoMq)}/mq).`),
      h('div', { class: 'kpi' }, [[0.2, 25], [0.2, 30], [0.3, 25], [0.3, 30]].map(([an, a]) => h('div', {}, h('b', {}, euro(rata(an, a))), h('span', {}, `anticipo ${an * 100}%, ${a} anni`)))),
      h('p', { class: 'piccolo' }, 'Vuoi sapere quanto ti dà la banca? L\'agenzia ti mette in contatto con un consulente del credito.')) : null)
}
function cPreferiti () {
  const l = S.immobili.filter(i => S.preferiti.includes(i.id))
  return h('div', {}, h('h1', { style: { fontSize: '26px' } }, 'Le case che hai salvato'), h('p', { class: 'piccolo' }, 'Ti avvisiamo se cambia il prezzo o se qualcuno fa una proposta.'),
    l.length ? h('div', { class: 'griglia-imm', style: { marginTop: '14px' } }, l.map(i => scheda(i, { cliente: true }))) : h('p', { class: 'vuoto' }, 'Ancora nessuna: tocca il cuore su una casa.'))
}
function cVisite () {
  const mie = S.visite.filter(v => v.cliente === 'Francesca Morra').sort((a, b) => (a.giorno + a.ora).localeCompare(b.giorno + b.ora))
  return h('div', {}, h('h1', { style: { fontSize: '26px' } }, 'I tuoi appuntamenti'), h('p', { class: 'piccolo' }, 'Visite e appuntamenti con l\'agenzia. Dopo la visita puoi lasciare un commento: arriva al proprietario, senza il tuo nome.'),
    h('div', { class: 'lista', style: { marginTop: '10px' } }, mie.map(v => { const i = imm(v.immobile); const passata = v.giorno < oggi || (v.giorno === oggi && v.ora < new Date().toTimeString().slice(0, 5))
      return h('div', { class: 'voce' }, h('span', { class: 'tondo' }, ic('calendar-dots')), h('div', { class: 't' }, h('b', {}, `${dataBella(v.giorno, { weekday: 'long', day: 'numeric', month: 'long' })}, ${v.ora}`), h('small', {}, `${i?.titolo}, ${i?.comune} · con ${agente(v.agente).nome.split(' ')[0]}`)),
        h('div', { class: 'azioni' }, passata ? ['Mi piace', 'Ci penso', 'Non fa per me'].map(x => h('button', { class: 'chip', type: 'button', onclick: () => cambia(s => { s.feedback.unshift({ quando: new Date().toISOString(), voto: x, nota: 'Commento lasciato dall\'area clienti.' }); avviso('Grazie: il commento arriva al proprietario, senza il tuo nome.') }) }, x)) : h('span', { class: 'pill ' + (v.daCliente ? 'att' : 'ok') }, v.daCliente ? 'da confermare' : 'confermata')))
    })))
}
function cPratica () {
  const t = S.trattative.find(x => x.id === 't5'); const i = imm(t?.immobile)
  if (!t || !i) return h('p', { class: 'vuoto' }, 'Nessuna pratica aperta.')
  const passi = [['Proposta d\'acquisto', 'Firmata e consegnata al proprietario'], ['Proposta accettata', 'Caparra versata'], ['Preliminare', 'Da registrare: ci pensa l\'agenzia'], ['Mutuo', 'Delibera della banca attesa a fine settimana'], ['Rogito dal notaio', 'Data da fissare dopo la delibera']]
  const qui = Math.min(t.fase + (t.fase >= 2 ? 1 : 0), 4)
  return h('div', {}, h('p', { class: 'sopra' }, 'La tua pratica'), h('h1', { style: { fontSize: '24px', margin: '4px 0' } }, `${i.titolo}, ${i.comune}`), h('p', { class: 'piccolo' }, `Prezzo concordato ${euro(t.offerta)} · segue ${agente(i.agente).nome}`),
    h('div', { class: 'blocco' }, h('h2', {}, ic('stretta'), 'A che punto siamo'), h('div', { class: 'passi-pratica' }, passi.map(([n, s], k) => h('div', { class: 'passo' + (k < qui ? ' fatto' : k === qui ? ' ora' : '') }, h('span', { class: 'n' }, k < qui ? ic('check') : k + 1), h('div', {}, h('b', {}, n), h('small', {}, s)))))),
    h('div', { class: 'blocco' }, h('h2', {}, ic('file'), 'Documenti'), Object.entries(t.documenti).map(([d, v]) => h('div', { class: 'voce' }, h('span', { class: 'tondo' }, ic(v ? 'check-circle' : 'clock')), h('div', { class: 't' }, h('b', {}, d), h('small', {}, v ? 'Controllato dall\'agenzia' : 'Manca: caricalo qui o portalo in agenzia')), v ? h('span', { class: 'pill ok' }, 'ok') : h('button', { class: 'quieto', type: 'button', onclick: () => cambia(s => { s.trattative.find(x => x.id === 't5').documenti[d] = true; avviso('Documento caricato: l\'agenzia lo vede nella trattativa.') }) }, ic('upload-simple'), 'Carica')))))
}
function cVendo () {
  const i = imm('i1'); if (!i) return h('p', { class: 'vuoto' }, 'Nessun immobile in vendita.')
  const viste = [38, 52, 41, 66, 70, 58, 92, 85, 77, 101, 96, 120, 110, 134]
  return h('div', {}, h('p', { class: 'sopra' }, 'La tua casa in vendita'), h('h1', { style: { fontSize: '24px', margin: '4px 0' } }, `${i.titolo}, ${i.comune}`), h('p', { class: 'piccolo' }, `Online da ${i.online} giorni · ${prezzoDi(i)} · segue ${agente(i.agente).nome}`),
    h('div', { class: 'kpi' }, [['visualizzazioni', num(viste.reduce((a, b) => a + b, 0))], ['richieste', i.richieste], ['visite', i.visite], ['salvata da', i.salvati]].map(([t, n]) => h('div', {}, h('b', {}, n), h('span', {}, t)))),
    h('div', { class: 'blocco' }, h('h2', {}, ic('grafico'), 'Visualizzazioni dell\'annuncio, ultimi 14 giorni'), h('div', { class: 'linea-viste' }, viste.map(v => h('i', { style: { height: Math.round(v / 134 * 100) + '%' } }))), h('p', { class: 'piccolo' }, 'Il salto di una settimana fa è il video su Instagram.')),
    h('div', { class: 'blocco' }, h('h2', {}, ic('users-three'), 'Cosa dicono dopo la visita'), S.feedback.map(f => h('div', { class: 'voce' }, h('span', { class: 'tondo' }, ic('messaggio')), h('div', { class: 't' }, h('b', {}, f.voto), h('small', {}, f.nota)), h('small', { class: 'piccolo' }, tempoFa(f.quando))))),
    h('div', { class: 'blocco' }, h('h2', {}, ic('calendar-dots'), 'Prossime visite'), S.visite.filter(v => v.immobile === 'i1' && v.giorno >= oggi).map(v => h('div', { class: 'voce' }, h('span', { class: 'ora' }, v.ora), h('div', { class: 't' }, h('b', {}, dataBella(v.giorno, { weekday: 'long', day: 'numeric', month: 'long' })), h('small', {}, 'Visitatore con ' + agente(v.agente).nome.split(' ')[0])))) ))
}
function cValuta () {
  return h('div', {}, h('h1', { style: { fontSize: '26px' } }, 'Quanto vale la tua casa?'), h('p', { class: 'piccolo' }, 'Due minuti: l\'agenzia ti richiama e passa a vederla. La valutazione scritta è con i prezzi veri di vendita della zona.'),
    h('form', { style: { display: 'grid', gap: '12px', marginTop: '14px' }, onsubmit: e => { e.preventDefault(); const d = new FormData(e.target); cambia(s => { s.richieste.unshift({ id: nuovoId(), da: 'Area clienti', icona: 'grafico', nome: 'Richiesta di valutazione', quando: new Date().toISOString(), immobile: null, valutazione: true, testo: `Valutazione online: ${d.get('tipo')} a ${d.get('comune') || '—'}, ${d.get('mq') || '—'} mq, ${d.get('stato')}.`, stato: 'nuova' }) }); avviso('Richiesta mandata: la trovi nel Gestionale, in Richieste.'); location.hash = 'g/richieste' } },
      h('label', { class: 'campo' }, h('span', {}, 'Comune'), h('input', { class: 'casella', name: 'comune', placeholder: 'Es. Chiaverano' })),
      h('div', { class: 'riga' }, h('label', { class: 'campo', style: { flex: 1 } }, h('span', {}, 'Metri quadri'), h('input', { class: 'casella', name: 'mq', inputmode: 'numeric', placeholder: '120' })), h('label', { class: 'campo', style: { flex: 1 } }, h('span', {}, 'Tipo'), h('select', { class: 'casella', name: 'tipo' }, ['Appartamento', 'Casa indipendente', 'Villa', 'Rustico', 'Locale commerciale'].map(x => h('option', {}, x))))),
      h('label', { class: 'campo' }, h('span', {}, 'Com\'è'), h('select', { class: 'casella', name: 'stato' }, ['Da ristrutturare', 'Abitabile', 'Ristrutturata', 'Nuova'].map(x => h('option', {}, x)))),
      
      h('button', { class: 'bot', type: 'submit' }, ic('paper-plane-right'), 'Chiedi la valutazione')))
}
function cMessaggi () {
  const campo = h('input', { class: 'casella', placeholder: 'Scrivi all\'agenzia…', 'aria-label': 'Messaggio' })
  return h('div', {}, h('h1', { style: { fontSize: '26px' } }, 'Messaggi'), h('p', { class: 'piccolo' }, 'Un filo solo con l\'agenzia. Con WhatsApp collegato, gli stessi messaggi arrivano anche lì.'),
    h('div', { style: { marginTop: '12px' } }, S.messaggi.map(m => h('div', { class: 'msg' + (m.mio ? ' mio' : '') }, m.testo, h('small', {}, tempoFa(m.quando))))),
    h('form', { class: 'riga', style: { marginTop: '12px' }, onsubmit: e => { e.preventDefault(); const t = campo.value.trim(); if (!t) return; cambia(s => { s.messaggi.push({ mio: true, testo: t, quando: new Date().toISOString() }) }); setTimeout(() => cambia(s => { s.messaggi.push({ mio: false, testo: 'Ricevuto, grazie! Le rispondo appena rientro in agenzia.', quando: new Date().toISOString() }) }), 1400) } }, campo, h('button', { class: 'bot piccolo-b', type: 'submit' }, ic('paper-plane-right'), 'Manda')))
}

// ---------- disegna ----------
// ---------- le scelte del cliente (Marco, 30-11: «che possa selezionare cosa vuole e cosa no, con un commento che si salva
// ogni volta che esce e rientra, e ce la invia») ----------
// Stanno sotto una chiave a parte: «Ricomincia» rimette la demo com'era ma non cancella le scelte
const CHIAVE_SCELTE = CHIAVE + ':scelte'
let SC
try { SC = JSON.parse(localStorage.getItem(CHIAVE_SCELTE)) } catch {}
if (!SC || typeof SC !== 'object') SC = { nome: CHI, voci: {}, generale: '' }
SC.voci ??= {}
const salvaScelte = () => { try { localStorage.setItem(CHIAVE_SCELTE, JSON.stringify(SC)) } catch {} }
const VOTI = [['si', 'Lo voglio'], ['no', 'Non lo voglio']]
// Marco, 30-11 sera: niente riquadro nelle pagine. Si sceglie dalla guida, passo per passo: V verde, X rossa e una nota a scelta
const votabile = p => PER && p.dove && p.dove !== 'g/scelte'
const parteScelte = () => GUIDA.filter(votabile)
let notaAperta = null
// Marco, 30-11 20:37: X, V e nota sono tasti rotondi e senza colore, come «Indietro», in basso a sinistra; la nota si apre a tendina
// Marco, 30-11 21:01: toccando una spunta o la nota la pagina non si ridisegna: cambia solo il tasto, che si illumina
function sceltaGuida (p) {
  if (!votabile(p)) return null
  const k = p.t; const v = () => SC.voci[k] ?? {}
  const metti = campi => { SC.voci[k] = { ...(SC.voci[k] ?? {}), ...campi }; salvaScelte() }
  const tondo = (cls, icona, nome, premuto, fai) => h('button', { class: 'quieto tondo-g ' + cls, type: 'button', 'aria-pressed': String(premuto), 'aria-label': nome, title: nome, onclick: fai }, ic(icona))
  const segna = () => { tasti.querySelector('.voto-si').setAttribute('aria-pressed', String(v().v === 'si')); tasti.querySelector('.voto-no').setAttribute('aria-pressed', String(v().v === 'no')) }
  const vota = val => { metti({ v: v().v === val ? null : val }); segna() }
  const nota = () => tasti.querySelector('.nota-tasto')
  const segnaNota = () => { const c = !!v().c?.trim(); nota().classList.toggle('ha-nota', c); nota().setAttribute('aria-label', c ? 'Modifica la nota' : 'Scrivi una nota'); nota().title = nota().getAttribute('aria-label') }
  const creaTendina = () => {
    const area = h('textarea', { class: 'casella', rows: 3, placeholder: 'Scrivete qui la vostra nota su questa parte', 'aria-label': 'Nota su ' + p.t })
    area.value = v().c ?? ''
    const chiudi = () => { notaAperta = null; tendina?.remove(); tendina = null; nota().setAttribute('aria-pressed', 'false') }
    const salva = () => { const prima = !!v().c?.trim(); const t = area.value.trim(); metti({ c: t }); chiudi(); segnaNota(); avviso(t ? (prima ? 'Nota modificata' : 'Nota inviata') : 'Nota tolta') }
    return h('div', { class: 'nota-tendina' }, area, h('div', { class: 'azioni' },
      h('button', { class: 'quieto', type: 'button', onclick: chiudi }, 'Chiudi'),
      h('button', { class: 'bot', type: 'button', onclick: salva }, ic('paper-plane-right'), v().c?.trim() ? 'Salva' : 'Invia')))
  }
  let tendina = notaAperta === k ? creaTendina() : null
  const apri = () => {
    if (tendina) { notaAperta = null; tendina.remove(); tendina = null; nota().setAttribute('aria-pressed', 'false'); return }
    notaAperta = k; tendina = creaTendina(); const az = document.querySelector('.guida > .azioni'); az?.before(tendina)
    nota().setAttribute('aria-pressed', 'true'); tendina.querySelector('textarea').focus()
  }
  const tasti = h('div', { class: 'vota' },
    tondo('voto-no', 'x', 'Non lo voglio', v().v === 'no', () => vota('no')),
    tondo('voto-si', 'check', 'Lo voglio', v().v === 'si', () => vota('si')),
    tondo('nota-tasto' + (v().c?.trim() ? ' ha-nota' : ''), 'pencil-simple', v().c?.trim() ? 'Modifica la nota' : 'Scrivi una nota', notaAperta === k, apri))
  return { tasti, tendina }
}
function testoScelte () {
  const righe = parteScelte().map(p => { const v = SC.voci[p.t] ?? {}; const voto = VOTI.find(x => x[0] === v.v)?.[1] ?? 'non indicato'
    return `· ${p.t}: ${voto}${v.c?.trim() ? ` — ${v.c.trim()}` : ''}` })
  const spenti = AUTO.filter(a => S.auto?.[a.id] === false).map(a => a.t)
  return `Le scelte di ${SC.nome?.trim() || 'Uno Case'} sulla demo di Mirion per ${tema().agenzia}\n\n${righe.join('\n')}` +
    (spenti.length ? `\n\nMessaggi automatici da non usare: ${spenti.join(', ')}` : '') +
    (SC.generale?.trim() ? `\n\nCommento generale:\n${SC.generale.trim()}` : '')
}
function inviaScelte () {
  SC.inviato = new Date().toISOString(); salvaScelte()
  location.href = `mailto:${DESTINATARIO}?subject=${encodeURIComponent('Scelte sulla demo di Mirion · ' + (SC.nome?.trim() || tema().agenzia))}&body=${encodeURIComponent(testoScelte())}`
}
async function condividiScelte () {
  const t = testoScelte()
  try { if (navigator.share) { await navigator.share({ title: 'Scelte sulla demo di Mirion', text: t }); return } } catch { return }
  try { await navigator.clipboard.writeText(t); avviso('Testo copiato: incollatelo in un messaggio a Mirion.') } catch { avviso('Non riesco a copiare: usate «Invia la mail».') }
}
// Marco, 30-11 21:00: alla fine della guida non si torna all'inizio, si scrive e si manda la mail direttamente dalla guida
function fineScelte () {
  const parti = parteScelte(); const conta = k => parti.filter(p => SC.voci[p.t]?.v === k).length
  const nome = h('input', { class: 'casella', type: 'text', placeholder: 'Il vostro nome', 'aria-label': 'Il vostro nome', value: SC.nome ?? '', oninput: e => { SC.nome = e.target.value; salvaScelte() } })
  const gen = h('textarea', { class: 'casella', rows: 2, placeholder: 'Un commento generale: cosa manca, cosa cambiereste, cosa vi è piaciuto', 'aria-label': 'Commento generale', oninput: e => { SC.generale = e.target.value; salvaScelte() } })
  gen.value = SC.generale ?? ''
  return h('div', { class: 'nota-tendina fine-scelte' },
    h('small', { class: 'piccolo' }, `Avete segnato ${conta('si')} parti che volete, ${conta('no')} che non volete, ${parti.length - conta('si') - conta('no')} da guardare.`),
    nome, gen,
    SC.inviato ? h('small', { class: 'piccolo' }, `Ultimo invio: ${new Date(SC.inviato).toLocaleString('it-IT', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}. Se cambiate qualcosa, rimandatela.`) : null)
}
function pScelte () {
  const parti = parteScelte()
  const conta = k => parti.filter(p => SC.voci[p.t]?.v === k).length
  const testo = testoScelte()
  const nome = h('input', { class: 'casella', type: 'text', placeholder: 'Il vostro nome', 'aria-label': 'Il vostro nome', value: SC.nome ?? '', oninput: e => { SC.nome = e.target.value; salvaScelte() } })
  const gen = h('textarea', { class: 'casella', rows: 4, placeholder: 'Cosa manca, cosa cambiereste, cosa vi è piaciuto di più', 'aria-label': 'Commento generale', oninput: e => { SC.generale = e.target.value; salvaScelte() } })
  gen.value = SC.generale ?? ''
  const invia = inviaScelte, condividi = condividiScelte
  return h('div', {},
    h('div', { class: 'testa' }, h('div', {}, h('h1', {}, 'Le vostre scelte'), h('p', {}, 'Quello che avete segnato passo per passo nella guida, con la V verde o la X rossa. Resta salvato su questo dispositivo anche se chiudete: potete tornare e cambiarlo quando volete, poi mandarcelo.'))),
    h('div', { class: 'numeri' }, [['Lo volete', conta('si')], ['Non lo volete', conta('no')], ['Da guardare', parti.length - conta('si') - conta('no')]].map(([t, n]) => h('div', { class: 'numero' }, h('b', {}, n), h('span', {}, t)))),
    h('div', { class: 'due-col', style: { marginTop: '16px' } },
      h('div', { class: 'blocco' }, h('h2', {}, ic('check-square'), 'Parte per parte'),
        h('div', { class: 'lista' }, parti.map(p => { const v = SC.voci[p.t] ?? {}; const voto = VOTI.find(x => x[0] === v.v)
          return h('button', { class: 'voce', type: 'button', style: { color: 'inherit', textAlign: 'left', width: '100%' }, onclick: () => vaiGuida(GUIDA.indexOf(p)) }, h('span', { class: 'tondo' }, ic(v.v === 'si' ? 'check' : v.v === 'no' ? 'x' : 'eye')),
            h('div', { class: 't' }, h('b', {}, p.t), h('small', {}, v.c?.trim() ? v.c.trim() : 'Nessuna nota')), h('span', { class: 'pill ' + (v.v === 'si' ? 'ok' : v.v === 'no' ? 'no' : '') }, voto ? voto[1] : 'da guardare')) }))),
      h('div', { class: 'blocco', id: 'manda' }, h('h2', {}, ic('paper-plane-tilt'), 'Mandatecelo'),
        h('label', { class: 'piccolo' }, 'Il vostro nome'), nome,
        h('label', { class: 'piccolo', style: { marginTop: '10px', display: 'block' } }, 'Commento generale'), gen,
        h('div', { class: 'azioni', style: { justifyContent: 'flex-start', marginTop: '12px' } },
          h('button', { class: 'bot', type: 'button', onclick: invia }, ic('paper-plane-right'), 'Invia a Mirion per mail'),
          h('button', { class: 'quieto', type: 'button', onclick: condividi }, ic('copy'), navigator.share ? 'Condividi' : 'Copia il testo')),
        SC.inviato ? h('p', { class: 'piccolo' }, `Ultimo invio: ${new Date(SC.inviato).toLocaleString('it-IT', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}. Se cambiate qualcosa, rimandatelo.`) : null,
        h('details', { style: { marginTop: '12px' } }, h('summary', { class: 'piccolo' }, 'Vedi il testo che parte'), h('pre', { class: 'anteprima-testo' }, testo)))))
}

// ---------- la guida passo passo ----------
// Marco, 30-11: «l'importante è che possa vedere come fare tutto da solo con la spiegazione». Nel link apposta si apre da sola;
// ogni passo porta alla pagina giusta, illumina il punto e dice cosa toccare. Si chiude e si riapre dal tasto «Guida» in alto
const GUIDA = [
  { dove: '', t: 'Benvenuti nella vostra Mirion di prova', come: 'L\'idea: Mirion lavora sopra quello che usate già (AgestaNET, la mail, WhatsApp), non al suo posto. Non cambiate gestionale: in più avete una app sola, sul computer, sul tablet e sul telefono.', d: 'I dati sono inventati e si può toccare tutto: niente parte davvero. Con «Ricomincia», in alto, la demo torna com\'era. Questa guida passa da tutte le pagine, una per una. In ogni passo, qui in questa finestra, toccate la V verde se quella parte la volete o la X rossa se non la volete, e se vi va scrivete una nota. Resta tutto salvato, e alla fine ce lo mandate da «Le vostre scelte».' },
  { dove: '', sel: '.striscia-prova', t: 'La barra in alto', come: 'Ognuno entra con il suo accesso e vede solo quello che il suo ruolo permette.', d: '«Gestionale» è il vostro lato, dal computer o dal tablet. «Area clienti» è quello che vedono i vostri clienti dal telefono. «Chi sei» cambia la persona: la titolare vede tutto, il responsabile tutto tranne i conti, il collaboratore solo il suo lavoro. «Spiegazioni» accende o spegne il riquadro che spiega ogni pagina.', fai: 'Toccate «Gestionale» per entrare.' },
  { dove: 'g/voi', t: 'Il vostro lavoro', come: 'Appena abbiamo i vostri dati giusti, sistemiamo noi questo schema e impostiamo Mirion sul vostro modo di lavorare.', d: 'Il vostro metodo in cinque fasi, ricostruito dal vostro sito: per ogni fase come lavorate oggi, cosa resta com\'è e cosa fa Mirion al vostro posto. Sotto, dove si perde tempo oggi.', fai: 'Leggete le fasi e scriveteci nella nota qui sotto se qualcosa non torna.' },
  { dove: 'g/oggi', t: 'Oggi', come: 'I numeri si calcolano da soli da dati veri: le richieste dalla vostra mail (i portali le inoltrano da soli), le visite da Google Calendar tramite la sua API, gli arrivi dal link iCal che Booking e Airbnb danno a ogni host.', d: 'La prima pagina della giornata: i numeri, le visite di oggi, gli arrivi degli affitti brevi e i contenuti social del giorno.' },
  { dove: 'g/oggi', sel: '#propone', t: 'Mirion propone', come: 'L\'IA di Mirion prepara, voi approvate: non parte niente senza un vostro tocco.', d: 'Le cose da fare per prime, già preparate: rispondere alle richieste nuove, preparare una visita, avvisare un proprietario. Ognuna ha il suo tasto.', fai: 'Toccate «Cosa faccio prima?»: l\'IA mette in ordine la giornata.' },
  { dove: 'g/richieste', t: 'Richieste', come: 'Una regola nella vostra mail inoltra a Mirion le mail dei portali appena arrivano; WhatsApp e Instagram si collegano con le API ufficiali di Meta. La risposta la scrive l\'IA, la manda una persona.', d: 'Tutte le richieste in una casella: portali, sito, WhatsApp, Instagram e telefonate, già abbinate all\'immobile e con i clienti adatti.', fai: 'Su una richiesta toccate «Prepara la risposta», poi «Manda» o «Fissa visita».' },
  { dove: 'g/immobili', t: 'Immobili', come: 'Arrivano ogni notte dal flusso XML di AgestaNET: gli immobili si continuano a inserire lì, come oggi.', d: 'Il portafoglio: stato, prezzo, mandato e richieste di ogni immobile. I filtri in alto mostrano vendite, affitti, trattative e mandati in scadenza.', fai: 'Toccate «Mandato in scadenza», poi aprite un immobile.' },
  { dove: 'g/immobile/i1', t: 'La scheda di un immobile', come: 'Testi e report li scrive l\'IA dai dati dell\'immobile; l\'agente li controlla prima di usarli.', d: 'Descrizione, mandato e proprietario, foto e video, portali dove è pubblicato, documenti, clienti adatti e cartello per la vetrina. Le card dell\'IA scrivono annuncio, report per il proprietario e valutazione.', fai: 'Toccate «Report per il proprietario».' },
  { dove: 'g/agenda', t: 'Agenda', come: 'È Google Calendar: si collega l\'account di ogni agente e gli appuntamenti vanno nei due sensi.', d: 'Visite, valutazioni e rogiti della settimana. È il calendario Google di ogni agente: una visita prenotata dai clienti compare qui da sola.', fai: 'Toccate «Tutti» o il nome di un agente per vedere solo la sua agenda.' },
  { dove: 'g/clienti', t: 'Clienti', come: 'La rubrica si riempie da sola con chi vi scrive; chi va richiamato lo calcola Mirion dalla data dell\'ultimo contatto.', d: 'La rubrica: chi cerca, chi vende, chi sta comprando, con le preferenze. In cima chi va richiamato, con il messaggio già scritto.', fai: 'Toccate «Scrivi i messaggi», poi «Fatto» quando li avete mandati.' },
  { dove: 'g/trattative', t: 'Trattative', come: 'Le fasi e la lista dei documenti le impostiamo insieme; le verifiche di legge restano vostre.', d: 'Ogni trattativa dalla proposta al rogito, con i documenti che mancano e gli adempimenti: antiriciclaggio, privacy, fattura della provvigione.', fai: 'Su una trattativa toccate il tasto «Avanti» per passarla alla fase dopo.' },
  { dove: 'g/brevi', t: 'Affitti brevi', come: 'Si collega il link del calendario (iCal) di ogni alloggio su Booking e Airbnb: gli arrivi entrano da soli.', d: 'Arrivi e partenze dei vostri alloggi da Booking e Airbnb, i turni di pulizia e i messaggi agli ospiti nella loro lingua.', fai: 'Toccate «Benvenuto in tedesco».' },
  { dove: 'g/social', t: 'Social e video', come: 'Con Instagram, Facebook e YouTube collegati i numeri arrivano dalle loro API; le idee le scrive l\'IA.', d: 'Il calendario dei contenuti legato agli immobili, cosa ha funzionato e quali video portano richieste.', fai: 'Toccate «Idee per i prossimi 5 contenuti».' },
  { dove: 'g/portali', t: 'Portali: tutti in uno', come: 'Le richieste si contano dalle mail dei portali, nel momento in cui arrivano; il costo degli abbonamenti lo inserite voi una volta.', d: 'Quello che ci avete chiesto. In alto i numeri del mese: richieste, abbonamenti, costo medio per richiesta e proposte arrivate dai portali.' },
  { dove: 'g/portali', sel: '#resoconto', t: 'Portale per portale', come: 'Il costo per richiesta è l\'abbonamento diviso le richieste del mese. Le visualizzazioni restano nel pannello di ogni portale: nessuno le dà con API pubbliche.', d: 'Per ogni portale: richieste, risposte entro un\'ora, visite, proposte, abbonamento e quanto vi costa ogni richiesta. In rosso i portali cari.', fai: 'Toccate «Scrivi il resoconto»: Mirion scrive cosa conviene fare questa settimana.' },
  { dove: 'g/portali', sel: '#auto .voce-auto .auto-az|#auto .voce-auto', t: 'Messaggi automatici ai contatti', come: 'Partono dalla vostra mail e da WhatsApp Business con testi scelti da voi. Su WhatsApp Meta approva prima i modelli; per i messaggi dopo il primo serve il consenso del contatto.', d: 'Chi scrive da un portale riceve subito una risposta, anche di sera e la domenica. Sono sei, e ognuno si accende o si spegne. Poi continua l\'agente.', fai: 'Toccate «Vedi» per leggere un messaggio, e «Acceso» per spegnere quello che non volete.' },
  { dove: 'g/portali', t: 'Collegato al vostro gestionale', come: 'Ci date l\'indirizzo del flusso XML di AgestaNET. Per avere gli immobili al minuto chiediamo ad Agesta un accesso, con la vostra delega.', d: 'Mirion non sostituisce AgestaNET: legge gli immobili dal suo flusso ogni notte e le richieste dalla vostra mail nel momento in cui arrivano. Qui c\'è scritto cosa arriva al momento e cosa no.', fai: 'Toccate «Rileggi il flusso».' },
  { dove: 'g/portali', sel: '#annunci', t: 'Annuncio per annuncio', come: 'Mirion incrocia gli annunci del flusso con le richieste arrivate da ogni portale.', d: 'Ogni immobile online, quanti giorni è pubblicato e quante richieste porta da ogni portale: va bene, poche richieste, oppure fermo.', fai: 'Toccate un annuncio fermo per aprirne la scheda.' },
  { dove: 'g/portali', sel: '#segna-foto|#invio', t: 'Un annuncio pronto per tutti i portali', come: 'I controlli li fa Mirion; la pubblicazione resta su AgestaNET. Con un accordo con Immobiliare.it, in futuro Mirion potrà pubblicare direttamente.', d: 'Prima di pubblicare Mirion controlla APE, foto, mandato e prezzo. Se manca qualcosa, il tasto resta spento. Poi si pubblica da AgestaNET, come oggi.', fai: 'Scegliete un immobile, toccate «Segna come fatto» dove serve, poi «Controlla e prepara».' },
  { dove: 'g/squadra', t: 'Squadra', come: 'Ogni persona ha il suo accesso; le provvigioni si calcolano dalle trattative chiuse.', d: 'Chi fa cosa: per ogni persona impegni, immobili seguiti e provvigioni. Ognuno vede il suo lavoro; la titolare vede tutti.' },
  { dove: 'g/conti', t: 'Conti', come: 'Le provvigioni in arrivo vengono dalle trattative; i movimenti veri (provvigioni incassate e spese) arrivano dal conto dell\'agenzia tramite le API delle banche (open banking, in sola lettura), collegato da voi in Collegamenti. Mirion non può fare pagamenti.', d: 'Provvigioni incassate e in arrivo, spese del mese e quanto costa una richiesta per ogni canale. La vede solo la titolare.' },
  { dove: 'g/collegamenti', sel: '#installa .azioni', t: 'Collegamenti e installazione', come: 'Quello che si collega con un tasto lo fate da soli e lo usate subito con i vostri dati veri. Quello che chiede più accessi (WhatsApp, social, il flusso del gestionale) lo installiamo noi quando veniamo da voi: lo prepariamo prima e da voi si tocca solo «Consenti». Le chiavi stanno sul server di Mirion, cifrate, e i dati di ogni agenzia sono separati.', d: 'In alto la dimostrazione dell\'installazione, un tasto per passo: mostra come la farà chiunque di voi. Sotto, i servizi divisi in «Subito, da soli» e «Li installiamo noi quando veniamo». Dopo, al posto dei dati inventati ci sono i vostri.', fai: 'Toccate «Rifai la dimostrazione» e seguite i passi: è una dimostrazione, niente si collega davvero.' },
  { dove: 'c/cerca', t: 'Area clienti: chi cerca casa', come: 'È una pagina web con il vostro logo: si apre dal vostro sito o da un link, senza installare niente.', d: 'Quello che vede un vostro cliente dal telefono, con il vostro logo: cerca, salva le case e prenota la visita. In alto si sceglie chi è: chi cerca casa, chi sta comprando, chi vende.', fai: 'Toccate «Salva la ricerca», poi aprite una casa.' },
  { dove: 'c/casa/i1', t: 'La casa vista dal cliente', come: 'La visita prenotata entra in Richieste e nel calendario dell\'agente.', d: 'Foto, video, dati, quanto pagherebbe al mese e i giorni liberi per la visita.', fai: 'Scegliete un orario e toccate «Prenota la visita»: la trovate poi nel Gestionale, in Richieste e in Agenda.' },
  { dove: 'c/visite', t: 'Visite e preferiti', come: 'Il promemoria parte da solo il giorno prima; il parere arriva nella scheda dell\'immobile.', d: 'Il cliente vede i suoi appuntamenti con il promemoria e, dopo la visita, lascia il suo parere: vi arriva nella scheda dell\'immobile.', fai: 'Su una visita fatta toccate «Mi piace» o «Ci penso».' },
  { dove: 'c/pratica', t: 'Chi sta comprando', come: 'Le fasi le aggiorna l\'agente dal gestionale; i documenti caricati dal cliente arrivano nella trattativa.', d: 'La pratica passo per passo fino al rogito, con i documenti che mancano. Meno telefonate per chiedere a che punto siamo.', fai: 'Toccate «Carica» su un documento che manca.' },
  { dove: 'c/vendo', t: 'Chi vende', come: 'I numeri sono quelli che Mirion ha già: richieste, visite e commenti dei visitatori.', d: 'Il proprietario vede visite, commenti dei visitatori e numeri del suo annuncio: la comunicazione continua del vostro metodo, senza scriverla a mano.' },
  { dove: 'c/valuta', t: 'La valutazione online', come: 'La richiesta arriva in Richieste come le altre, con i dati della casa già compilati.', d: 'Chi vuole vendere chiede la valutazione dal telefono: diventa un cliente venditore nelle vostre Richieste.', fai: 'Toccate «Chiedi la valutazione».' },
  { dove: 'c/messaggi', t: 'I messaggi', come: 'Con WhatsApp Business collegato la conversazione è la stessa che vedete in Mirion.', d: 'I messaggi tra cliente e agenzia, nello stesso posto della pratica. Con WhatsApp collegato arrivano anche lì.' },
  ...(PER ? [{ dove: 'g/scelte', t: 'Mandateci le vostre scelte', come: 'Le vostre scelte ci dicono cosa accendere e cosa no: costruiamo la vostra versione solo con quello che vi serve.', d: 'Dietro questa finestra c\'è tutto quello che avete segnato, passo per passo; toccando una riga tornate a quel passo per cambiarlo. Qui sotto scrivete il vostro nome e, se volete, un commento generale.', fai: 'Toccate «Invia la mail»: si apre la vostra mail già scritta, basta premere invia.' }] : [])
]
// «sel» può avere più scelte separate da «|»: vale la prima che c'è in pagina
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
function cartaGuida () {
  const n = S.guida; if (n == null || !GUIDA[n]) return null
  const p = GUIDA[n]; const ultimo = n === GUIDA.length - 1; const sc = sceltaGuida(p)
  return h('aside', { class: 'guida card' + (S.guidaPiccola ? ' piccola' : ''), 'aria-label': 'Guida' },
    h('div', { class: 'riga-t' }, h('span', { class: 'pill t' }, `Guida · ${n + 1} di ${GUIDA.length}`),
      h('div', { class: 'riga', style: { gap: '6px' } },
        h('button', { class: 'quieto', type: 'button', 'aria-label': S.guidaPiccola ? 'Apri la guida' : 'Riduci la guida', onclick: () => cambia(s => { s.guidaPiccola = !s.guidaPiccola }) }, ic(S.guidaPiccola ? 'caret-up' : 'caret-down')),
        PER ? null : h('button', { class: 'quieto', type: 'button', 'aria-label': 'Chiudi la guida', onclick: () => cambia(s => { s.guida = null }) }, ic('x')))),
    h('div', { class: 'corpo' }, h('b', {}, p.t), h('p', {}, p.d), p.fai ? h('p', { class: 'fai' }, h('b', {}, 'Provate: '), p.fai) : null,
      p.come ? h('p', { class: 'come' }, h('b', {}, n === 0 ? '' : 'Come la facciamo funzionare: '), p.come) : null),
    sc?.tendina ?? (ultimo && PER ? fineScelte() : null),
    h('div', { class: 'azioni' }, sc?.tasti ?? null, h('span', { class: 'spinta' }),
      n > 0 ? (sc ? h('button', { class: 'quieto tondo-g indietro', type: 'button', 'aria-label': 'Indietro', title: 'Indietro', onclick: () => vaiGuida(n - 1) }, ic('arrow-left')) : h('button', { class: 'quieto', type: 'button', onclick: () => vaiGuida(n - 1) }, ic('arrow-left'), 'Indietro')) : null,
      ultimo && PER ? [h('button', { class: 'quieto tondo-g', type: 'button', 'aria-label': 'Copia il testo', title: 'Copia il testo', onclick: condividiScelte }, ic('copy')),
        h('button', { class: 'bot', type: 'button', onclick: inviaScelte }, ic('paper-plane-right'), 'Invia la mail')]
      : ultimo ? h('button', { class: 'bot', type: 'button', onclick: () => { cambia(s => { s.guida = null }); avviso('Guida finita. La riaprite quando volete dal tasto «Guida» in alto.') } }, ic('check'), 'Fine')
        : h('button', { class: 'bot', type: 'button', onclick: () => vaiGuida(n + 1) }, n === 0 ? 'Iniziamo' : 'Avanti', ic('arrow-right'))))
}
function disegna () {
  document.body.classList.toggle('tema-unocase', (PER ?? S.tema) === 'unocase')
  const [lato, pag, ...resto] = location.hash.replace(/^#/, '').split('/')
  const r = document.getElementById('radice')
  let vista
  if (lato === 'g') { REALE = S; S = vistaRuolo(S); try { vista = gestionale(pag || 'oggi', resto.join('/')) } finally { S = REALE; REALE = null } }
  else vista = lato === 'c' ? clienti(pag || 'cerca', resto.join('/')) : porta()
  r.replaceChildren(vista, cartaGuida() ?? '')
  document.body.classList.toggle('con-guida', S.guida != null)
  const g = S.guida != null && GUIDA[S.guida]
  if (g && location.hash.replace(/^#/, '') === g.dove) puntoGuida(g)?.classList.add('guida-qui')
  misuraStriscia()
}
// la striscia in alto va a capo su schermi medi (tablet in orizzontale, finestre strette): il contenuto parte sotto di lei
function misuraStriscia () {
  const st = document.querySelector('.striscia-prova')
  if (st && getComputedStyle(st).position === 'fixed') document.body.style.setProperty('--sopra', Math.ceil(st.getBoundingClientRect().bottom + 18) + 'px')
  else document.body.style.removeProperty('--sopra')
}
addEventListener('resize', misuraStriscia)
let ultimo = location.hash
addEventListener('hashchange', () => { const cambioPagina = location.hash.split('?')[0] !== ultimo.split('?')[0]; ultimo = location.hash; disegna(); if (cambioPagina) scrollTo({ top: 0 }) })
disegna()
