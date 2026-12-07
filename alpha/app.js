// Mirion Alpha, la web app per i clienti del programma alpha (Marco, 28-11-2026). Si apre nel browser del computer e si installa come
// app (Chrome/Edge), senza installatore. Il cliente entra con la sua mail e il codice d'invito di Marco; finché Marco non approva,
// aspetta. I dati (task, calendario, clienti, conti, note) e i file stanno nel suo spazio sul server di Mirion Alpha, non nel
// Cervello e non vicino ai dati di Marco o di Sava. L'IA (Claude Haiku) c'è solo come card dove serve: «Scrivi il preventivo», «Rispondi a questo
// messaggio» (Clienti), «Sollecita chi non ha pagato» e «Riassumi il mese» (Conti), «Riordina con l'IA» (File); per il resto il cliente usa Claude per conto suo (Marco, 28-11: «fargliela usare solo dove serve»).
import { ic as icona } from './icone.js'
import { pPrenotazioni, vedePrenotazioni, pIncassi, vedeIncassi } from './bnb.js'
import { pPrimiPassi, vedePrimiPassi } from './bnb-avvio.js'
import * as PAC from './pacchetti.js'
import { FUORI, apri as apriFuori } from './pagine-fuori.js'
import { apiDelSettore } from './api-settori.js'
import { eNatale, natalePerProva, cartaNatale } from './natale.js'
import { entraDalLink, cartaInstalla } from './installa.js'
import { fotoDiario, scriviDiario, vistaDiario } from './diario.js'
import { leggiCartella, fondiCaselle } from './task-cartella.js'
import { PATTI, copiaPatti } from './patti.js'
import { sezAndamento } from './andamento.js'

// ── attrezzi ─────────────────────────────────────────────────────────────────
function el (tag, attr = {}, ...figli) {
  const e = document.createElement(tag)
  for (const [k, v] of Object.entries(attr)) {
    if (v == null || v === false) continue
    if (k === 'testo') e.textContent = v
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v)
    else if (k === 'style' && typeof v === 'object') for (const [p, x] of Object.entries(v)) e.style.setProperty(p, x)
    else e.setAttribute(k, v === true ? '' : v)
  }
  for (const f of figli.flat(Infinity)) if (f != null && f !== false) e.append(f.nodeType ? f : String(f))
  return e
}
const PROPRIE = { // icone disegnate qui (viewBox 256), dove Phosphor in Mirion non ne ha una adatta
  grafico: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"><path d="M32,216H224"/><rect x="48" y="136" width="36" height="56" rx="6"/><rect x="110" y="96" width="36" height="96" rx="6"/><rect x="172" y="48" width="36" height="144" rx="6"/></g>',
  conti: '<path d="M224,56H32A16,16,0,0,0,16,72V184a16,16,0,0,0,16,16H224a16,16,0,0,0,16-16V72A16,16,0,0,0,224,56Zm0,16v24H32V72ZM32,184V112H224v72Zm168-24a8,8,0,0,1-8,8H160a8,8,0,0,1,0-16h32A8,8,0,0,1,200,160Z"/>',
  palette: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"><path d="M128,32a96,96,0,0,0,0,192c17.7,0,24-12,24-24s-8-20-8-32a20,20,0,0,1,20-20h28c22,0,36-16,36-40C228,64,184,32,128,32Z"/></g><circle cx="84" cy="100" r="13"/><circle cx="124" cy="72" r="13"/><circle cx="168" cy="92" r="13"/><circle cx="84" cy="148" r="13"/>',
  preventivo: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"><path d="M56,32H200V224l-24-16-24,16-24-16-24,16-24-16-24,16Z"/><line x1="92" y1="88" x2="164" y2="88"/><line x1="92" y1="124" x2="164" y2="124"/><line x1="92" y1="160" x2="132" y2="160"/></g>',
  squadra: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"><circle cx="128" cy="76" r="28"/><circle cx="56" cy="124" r="20"/><circle cx="200" cy="124" r="20"/><path d="M80,208a48,48,0,0,1,96,0"/><path d="M24,200a36,36,0,0,1,52-30"/><path d="M232,200a36,36,0,0,0-52-30"/></g>',
  cervello: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"><path d="M96,48a32,32,0,0,0-32,32v4a36,36,0,0,0-8,68,36,36,0,0,0,40,56,24,24,0,0,0,32-8V64A24,24,0,0,0,96,48Z"/><path d="M160,48a32,32,0,0,1,32,32v4a36,36,0,0,1,8,68,36,36,0,0,1-40,56,24,24,0,0,1-32-8"/><path d="M128,104h-20M128,152h-24M128,104h20M128,152h24"/></g>',
  vassoio: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"><path d="M32,152V200a8,8,0,0,0,8,8H216a8,8,0,0,0,8-8V152"/><path d="M32,152l32-96H192l32,96H176l-16,24H96L80,152Z"/></g>',
  martello: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"><path d="M152,104,56,200a17,17,0,0,1-24-24l96-96"/><path d="M128,80l32-32a40,40,0,0,1,56,0l8,8-40,8,16,16-24,24Z"/></g>',
  letto: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"><path d="M24,208V56"/><path d="M24,168H232v40"/><path d="M104,168V104h104a24,24,0,0,1,24,24v40"/><circle cx="64" cy="128" r="20"/></g>',
  rapportino: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"><rect x="48" y="40" width="160" height="184" rx="12"/><path d="M96,40V28h64V40"/><path d="M88,104h80M88,140h80M88,176h48"/></g>',
  negozio: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"><path d="M40,104V208H216V104"/><path d="M24,104,48,40H208l24,64Z"/><path d="M104,208V152h48v56"/></g>',
  messaggio: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"><path d="M44,200l-12,28,40-16H208a16,16,0,0,0,16-16V64a16,16,0,0,0-16-16H48A16,16,0,0,0,32,64V180"/><line x1="84" y1="104" x2="172" y2="104"/><line x1="84" y1="140" x2="140" y2="140"/></g>',
  regalo: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"><rect x="32" y="88" width="192" height="40" rx="8"/><path d="M208,128v80a8,8,0,0,1-8,8H56a8,8,0,0,1-8-8V128"/><line x1="128" y1="88" x2="128" y2="216"/><path d="M128,88C112,88,80,84,80,60a20,20,0,0,1,40-4c4,12,8,32,8,32"/><path d="M128,88c16,0,48-4,48-28a20,20,0,0,0-40-4c-4,12-8,32-8,32"/></g>',
  esci: '<path d="M112,216a8,8,0,0,1-8,8H48a16,16,0,0,1-16-16V48A16,16,0,0,1,48,32h56a8,8,0,0,1,0,16H48V208h56A8,8,0,0,1,112,216Zm109.66-93.66-40-40a8,8,0,0,0-11.32,11.32L196.69,120H104a8,8,0,0,0,0,16h92.69l-26.35,26.34a8,8,0,0,0,11.32,11.32l40-40A8,8,0,0,0,221.66,122.34Z"/>'
}
function ic (nome) {
  if (!PROPRIE[nome]) return icona(nome)
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 256 256'); s.setAttribute('class', 'ic'); s.setAttribute('aria-hidden', 'true'); s.innerHTML = PROPRIE[nome]; return s
}
const LOGO = () => { const d = el('div', { class: 'logo', 'aria-hidden': 'true' }); d.innerHTML = '<svg viewBox="0 0 24 24"><path d="M5 18V7l7 5.5L19 7v11"/></svg>'; return d }
const id = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7)
const euro = n => new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR', useGrouping: 'always', minimumFractionDigits: (n || 0) % 1 ? 2 : 0, maximumFractionDigits: 2 }).format(n || 0)
const oggiISO = () => giornoISO(new Date())
const giornoISO = d => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10)
const dataBella = (iso, opz = { weekday: 'short', day: 'numeric', month: 'short' }) => iso ? new Date(iso + 'T12:00').toLocaleDateString('it-IT', opz) : ''
const peso = b => b < 1024 ? b + ' B' : b < 1048576 ? Math.round(b / 1024) + ' KB' : (b / 1048576).toFixed(1).replace('.', ',') + ' MB'
// «Mirion Alpha · la vostra» (demo/alpha-noi/) tiene le sue chiavi, separate dalle anteprime della prova (demo/alpha/)
const NOI = /\/alpha-noi\//.test(location.pathname), CLIENTE = !NOI && /\/cliente\//.test(location.pathname), PRE = NOI ? 'alpha-noi:' : CLIENTE ? 'alpha-cliente:' : /\/completa\//.test(location.pathname) ? 'alpha-completa:' : 'alpha:'
// «Mirion Beta» dentro Mirion (Marco, 28-11 sera: «crea una card per ogni sezione su Mirion … portami tutto in card»): ogni card di
// Mirion apre questa app con ?carta=<sezione>: si vede solo quella sezione, senza barra né striscia; i link interni restano dentro la
// card, con «torna» alla sua sezione. Le card si parlano con Mirion (postMessage) per dire le sezioni che ci sono e quando sono pronte
const CARTA = new URLSearchParams(location.search).get('carta')
// dentro la scrivania di Mirion (Marco, 28-11 sera: «card stile Mirion ovviamente, e le integri in Mirion, la piattaforma principale»):
// con ?stile=mirion la card prende i colori, le lettere e gli angoli di Mirion, e il fondo trasparente della sua card
const STILE_MIRION = new URLSearchParams(location.search).get('stile') === 'mirion'
if (STILE_MIRION) { document.documentElement.classList.add('stile-mirion'); document.head.append(Object.assign(document.createElement('link'), { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600&family=Inter:wght@400;500;600;700&display=swap' })) }
// la card principale di una macro estensione (Marco, 28-11 sera: «per ogni categoria una card principale come quella delle task …
// tutte quante in un'unica card principale»): ?carta=macro&sezioni=conti,analisi&nome=Mirion Bank. In cima i numeri delle sue sezioni,
// le schede per passare da una all'altra, sotto la sezione scelta: tutto in una card sola, come «Adesso» in Mirion Task
const MACRO = CARTA === 'macro' ? { nome: new URLSearchParams(location.search).get('nome') || 'Mirion', sezioni: (new URLSearchParams(location.search).get('sezioni') || 'oggi').split(',').filter(Boolean) } : null
if (MACRO && !MACRO.sezioni.includes(location.hash.slice(1).split('?')[0])) history.replaceState(null, '', '#' + MACRO.sezioni[0])
else if (CARTA && !location.hash) history.replaceState(null, '', '#' + CARTA)
const aMirion = m => { try { if (window.parent !== window) window.parent.postMessage({ mirionBeta: true, ...m }, '*') } catch {} }
const leggi = (k, d = null) => { try { return JSON.parse(localStorage.getItem(PRE + k)) ?? d } catch { return d } }
const tieni = (k, v) => { try { v == null ? localStorage.removeItem(PRE + k) : localStorage.setItem(PRE + k, JSON.stringify(v)) } catch {} }
// l'assistenza a distanza (Marco, 3-12-2026): dalla casella Alpha Marco apre questa pagina con #assistenza=<accesso>. L'accesso resta solo
// in questa scheda (sessionStorage), non tocca quello di un cliente vero; tutto in sola lettura, e niente copia dei dati nel browser
const ASSIST = (() => {
  const h = /^#assistenza=([A-Za-z0-9_-]{20,80})$/.exec(location.hash)
  try { if (h) { sessionStorage.setItem('alpha-assistenza', h[1]); history.replaceState(null, '', location.pathname + location.search + '#prenotazioni') } return sessionStorage.getItem('alpha-assistenza') } catch { return h?.[1] ?? null }
})()
const tokenOra = () => ASSIST || leggi('token')
// il ritorno da Stripe Connect: il server rimanda a #impostazioni?stripe=<esito>; si dice com'è andata e si pulisce l'indirizzo
const ESITO_STRIPE = (() => {
  const h = /^#impostazioni\?stripe=(collegato|annullato|errore|scaduto)$/.exec(location.hash)
  if (h) history.replaceState(null, '', location.pathname + location.search + '#impostazioni')
  return h?.[1] ?? null
})()
if (ESITO_STRIPE) setTimeout(() => avviso({ collegato: 'Stripe collegato: Mirion legge incassi e saldo.', annullato: 'Collegamento con Stripe annullato: non è cambiato niente.', scaduto: 'Il collegamento con Stripe è scaduto: premi di nuovo «Collega con Stripe».', errore: 'Stripe non ha completato il collegamento. Riprova, o usa la chiave limitata.' }[ESITO_STRIPE], ESITO_STRIPE === 'collegato' ? 'ok' : 'no'), 1200)
const soloGuardo = () => { avviso('In assistenza guardi soltanto: le modifiche le fa il cliente.', 'no') }

function avviso (testo, tipo = '') {
  if (ZITTO && tipo !== 'no') return
  let box = document.querySelector('.avvisi'); if (!box) { box = el('div', { class: 'avvisi', role: 'status' }); document.body.append(box) }
  const a = el('div', { class: 'avviso ' + tipo, testo }); box.append(a); setTimeout(() => a.remove(), 4200)
}
function conferma ({ titolo, testo, si = 'Conferma', pericolo = false }) {
  return new Promise(ok => {
    const chiudi = v => { velo.remove(); ok(v) }
    const velo = el('div', { class: 'velo', onclick: e => { if (e.target === velo) chiudi(false) } },
      el('div', { class: 'card', role: 'dialog', 'aria-modal': 'true' }, el('h2', { testo: titolo }), el('p', { testo }),
        el('div', { class: 'riga', style: { 'justify-content': 'flex-end' } },
          el('button', { class: 'quieto', type: 'button', onclick: () => chiudi(false) }, 'Annulla'),
          el('button', { class: pericolo ? 'quieto pericolo' : 'bot', type: 'button', onclick: () => chiudi(true) }, si))))
    document.body.append(velo); velo.querySelector('button:last-child').focus()
  })
}
// tendina che scende dalla casella toccata (niente menu nativi)
function tendina (bottone, voci, { destra = false, fisso = false } = {}) {
  const su = el('span', { class: 'tendina-su' }, bottone)
  let aperta = null
  const chiudi = () => { aperta?.remove(); aperta = null; document.removeEventListener('pointerdown', fuori, true) }
  const fuori = e => { if (!su.contains(e.target) && !aperta?.contains(e.target)) chiudi() }
  bottone.addEventListener('click', () => {
    if (aperta) return chiudi()
    const lista = typeof voci === 'function' ? voci(chiudi) : voci
    aperta = el('div', { class: 'tendina' + (destra ? ' destra' : ''), role: 'menu' },
      lista.map(v => v.nodeType ? v : el('button', { class: 'voce', type: 'button', role: 'menuitem', 'aria-selected': v.scelta ? 'true' : null, onclick: () => { chiudi(); v.fai() } }, v.icona ? ic(v.icona) : null, v.testo)))
    if (fisso) { // fuori dalla barra (che su telefono scorre e taglierebbe la tendina): si apre sopra o sotto il bottone, dove c'è posto
      const r = bottone.getBoundingClientRect(); aperta.classList.add('fissa'); document.body.append(aperta)
      const w = aperta.offsetWidth, h = aperta.offsetHeight
      aperta.style.left = Math.max(8, Math.min(r.left, innerWidth - w - 8)) + 'px'
      if (r.bottom + h + 12 > innerHeight && r.top > h + 12) { aperta.style.top = (r.top - h - 6) + 'px'; aperta.classList.add('in-su') } else aperta.style.top = Math.min(r.bottom + 6, innerHeight - h - 8) + 'px'
    } else su.append(aperta)
    document.addEventListener('pointerdown', fuori, true)
    aperta.querySelector('input,button')?.focus()
  })
  return su
}

// ── il server ────────────────────────────────────────────────────────────────
let API = null, PROVA = null
async function configura () {
  if (API) return API
  const r = await fetch('config.json', { cache: 'no-store' }).catch(() => null)
  const d = r?.ok ? await r.json() : null
  // { "prova": true }: il server gira qui nel browser (prova.js), con i dati inventati e l'IA finta, senza Supabase né API
  if (d?.prova) { schermataStato(CLIENTE ? 'Apro Mirion' : NOI ? 'Apro Mirion Alpha' : 'Preparo la prova', CLIENTE ? 'Un attimo…' : NOI ? 'La vostra attività, con i vostri dati. Un attimo…' : 'Studio Rossi e la sua squadra, con dati inventati. Un attimo…', true); PROVA = await import('./prova.js'); natalePerProva(true, tieni); await PROVA.prepara(); PROVA.usaIAVera?.(d.api); API = 'prova'; return API }
  API = d?.api || null
  return API
}
async function server (metodo, percorso, corpo, { grezzo = false } = {}) {
  if (!API) throw new Error('Mirion Alpha non è ancora online. Riprova più tardi.')
  if (metodo === 'POST' && percorso === '/ia' && !AREA().conIA(pacchettoOra(), proveOra())) throw new Error('L\'IA è nella sezione «IA e messaggi»: c\'è nel pacchetto Con IA.')
  const token = tokenOra()
  const h = token ? { authorization: 'Bearer ' + token } : {}
  const init = { method: metodo, headers: h }
  if (corpo instanceof Blob || corpo instanceof ArrayBuffer) { init.body = corpo; init.headers['content-type'] = corpo.type || 'application/octet-stream' } else if (corpo !== undefined) { init.body = JSON.stringify(corpo); init.headers['content-type'] = 'application/json' }
  let r
  if (PROVA) {
    const x = await PROVA.chiama(metodo, percorso, token, corpo instanceof Blob || corpo instanceof ArrayBuffer ? new Blob([corpo]) : corpo === undefined ? undefined : JSON.parse(JSON.stringify(corpo)))
    if (grezzo && x.stato === 200) return { blob: async () => new Blob([x.corpo.file.byte], { type: x.corpo.file.tipo }) }
    r = { ok: x.stato < 300, status: x.stato, json: async () => x.corpo }
  } else try { r = await fetch(API + percorso, init) } catch { throw new Error('Senza rete: riprova quando torna internet.') }
  if (grezzo && r.ok) return r
  const d = await r.json().catch(() => ({}))
  if (r.status === 401 && token) { if (ASSIST) { try { sessionStorage.removeItem('alpha-assistenza') } catch {} return schermataStato('Assistenza finita', d.errore || 'L\'accesso di assistenza è scaduto o il cliente l\'ha chiuso.') } tieni('token', null); setTimeout(avvia, 50) }
  if (!r.ok) throw Object.assign(new Error(d.errore || 'Qualcosa non è andato.'), { stato: r.status })
  return d
}

// ── i dati del cliente: una copia qui, salvata sul server con la versione ─────
const VUOTI = () => ({ task: [], eventi: [], clienti: [], movimenti: [], note: [], preventivi: [], listino: '', tema: 'sito', tuo: '#7fd1c7', tuo2: null, luci: 'morbide' })
let DATI = VUOTI(), VERSIONE = 0, IO = null, salvataggio = null
async function caricaDati () {
  const d = await server('GET', '/dati')
  DATI = { ...VUOTI(), ...(d.dati ?? {}) }; VERSIONE = d.versione
  if (!ASSIST) tieni('copia', { dati: DATI, versione: VERSIONE })
}
function salva () {
  if (ASSIST) return soloGuardo()
  tieni('copia', { dati: DATI, versione: VERSIONE })
  clearTimeout(salvataggio)
  salvataggio = setTimeout(async () => {
    try {
      const r = await server('PUT', '/dati', { dati: DATI, versione: VERSIONE })
      if (r.conflitto) { DATI = { ...VUOTI(), ...r.dati }; VERSIONE = r.versione; avviso('Mirion era aperto anche altrove: ho preso la versione più recente.'); disegna() } else VERSIONE = r.versione
    } catch (e) { avviso(e.message, 'no') }
  }, 500)
}
// a ogni cambiamento il Diario scrive da solo cosa è successo (diario.js); solo per il titolare, che è l'unico a vederlo
function cambia (fn) { if (ASSIST) return soloGuardo(); const prima = ruolo() === 'titolare' ? fotoDiario(DATI) : null; fn(DATI); if (prima) scriviDiario(DATI, prima, ioId()); salva(); disegna() }
// gli attrezzi che la pagina Prenotazioni (bnb.js) usa da qui
const attrezziBnb = () => ({ el, ic, testa, sez, vuoto, avviso, copia, conferma, dataBella, oggiISO, server, DATI, cambia, salva, disegna, api: API, prova: Boolean(PROVA), tit: !ASSIST && ruolo() !== 'collaboratore', titolare: !ASSIST && ruolo() === 'titolare', assist: Boolean(ASSIST),
  salvaOra, ricarica: async () => { clearTimeout(salvataggio); await caricaDati() } })
// salva subito (prima che il server legga i dati, per esempio i calendari appena incollati)
async function salvaOra () {
  if (ASSIST) return
  clearTimeout(salvataggio)
  const r = await server('PUT', '/dati', { dati: DATI, versione: VERSIONE })
  if (r.conflitto) { DATI = { ...VUOTI(), ...r.dati }; VERSIONE = r.versione } else VERSIONE = r.versione
}

// ── i colori (4 proposte + «La tua», come in Fit) ────────────────────────────
const TEMI = { sito: ['#ebacff', '#ffa364', '#0f0a11'], prugna: ['#c58cff', '#ff9ec7', '#2a1736'], mare: ['#7cc4ff', '#9b8cff', '#16213a'], salvia: ['#8fdcb4', '#d7e98a', '#16281f'], ambra: ['#ffc37a', '#ff8f8f', '#2e1a1a'] }
function scuro (hex, quanto = .82) { const n = parseInt(hex.slice(1), 16); const c = [n >> 16, (n >> 8) & 255, n & 255].map(x => Math.round(x * (1 - quanto) + 20 * quanto)); return '#' + c.map(x => x.toString(16).padStart(2, '0')).join('') }
// i colori del titolare stanno nei dati (li ritrova su ogni computer); quelli di chi è nella squadra restano nel suo browser
let MIEI = null
const colori = () => { if (IO?.ruolo && IO.ruolo !== 'titolare') return (MIEI ??= { tema: 'sito', tuo: '#7fd1c7', tuo2: null, luci: 'morbide', ...(leggi('colori') ?? {}) }); return DATI }
const salvaColori = () => { if (IO?.ruolo && IO.ruolo !== 'titolare') tieni('colori', MIEI); else salva() }
// Marco 3-12-2026: «tutto con lo stile mirion del sito»: «Sito» (i colori e i caratteri di mirionsoftware.com) è il tema di partenza;
// chi aveva Prugna solo perché era quello di prima passa a Sito, chi l'ha scelto apposta (temaScelto) lo tiene
const temaDi = C => (C.tema === 'prugna' && !C.temaScelto) || !(C.tema === 'tuo' || TEMI[C.tema]) ? 'sito' : C.tema
function applicaTema () {
  const C = colori(), tema = temaDi(C)
  const [t, t2, fondo] = tema === 'tuo' ? [C.tuo, C.tuo2 || `color-mix(in srgb, ${C.tuo} 60%, white)`, scuro(C.tuo)] : TEMI[tema]
  document.documentElement.dataset.tema = STILE_MIRION ? 'mirion' : tema
  const s = document.documentElement.style
  if (STILE_MIRION) { s.setProperty('--t', '#8a6cef'); s.setProperty('--t2', '#c4b5fd'); s.setProperty('--fondo', '#151829'); s.setProperty('--luci', '0'); return }
  s.setProperty('--t', t); s.setProperty('--t2', t2); s.setProperty('--fondo', fondo)
  s.setProperty('--luci', { spente: '0', morbide: '1', forti: '1.6' }[C.luci] ?? '1')
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', fondo)
}

// ── le pagine ────────────────────────────────────────────────────────────────
const PAGINE = [
  { id: 'oggi', nome: 'Oggi', icona: 'house' },
  { id: 'task', nome: 'Task', icona: 'check-square' },
  { id: 'calendario', nome: 'Calendario', icona: 'calendar-dots' },
  { id: 'clienti', nome: 'Clienti', icona: 'users-three' },
  { id: 'preventivi', nome: 'Preventivi', icona: 'preventivo' },
  { id: 'conti', nome: 'Conti', icona: 'conti' },
  { id: 'analisi', nome: 'Analisi', icona: 'grafico' },
  { id: 'note', nome: 'Note', icona: 'notebook' },
  { id: 'file', nome: 'File', icona: 'folder-simple' },
  { id: 'squadra', nome: 'Squadra', icona: 'squadra' }
]
// chi vede cosa: il titolare tutto; il responsabile tutto tranne i Conti; il collaboratore la sua giornata, le sue task, i suoi
// appuntamenti e i contatti dei clienti (il server gli manda solo quelli)
const VEDE = {
  titolare: ['oggi', 'task', 'calendario', 'clienti', 'preventivi', 'conti', 'analisi', 'note', 'file', 'squadra'],
  responsabile: ['oggi', 'task', 'calendario', 'clienti', 'preventivi', 'note', 'file', 'squadra'],
  collaboratore: ['oggi', 'task', 'calendario', 'clienti', 'note']
}
const ruolo = () => IO?.ruolo ?? 'titolare'
// i pacchetti (pacchetti.js): il pacchetto, le prove e l'area li dice il server (/io). Chi ha la versione completa può accendere
// la barra (?vetrina) e guardare Mirion con ogni pacchetto (?pacchetto=senza-ia); ?cliente la spegne. Un cliente con un pacchetto
// non può guardare oltre: la barra e le prove fatte nel browser per lui non valgono.
{ const q = new URLSearchParams(location.search); if (q.has('vetrina')) tieni('vetrina', true); if (q.get('pacchetto')) tieni('pacchetto-vetrina', q.get('pacchetto')); if (q.has('cliente')) tieni('vetrina', false) }
const AREA = () => PAC.area(DATI?.cervello?.settore ?? IO?.settore)
const completa = () => (IO?.pacchetto ?? PAC.TUTTO) === PAC.TUTTO
const NATALE = () => eNatale(IO, leggi) // l'Alpha di Natale (natale.js)
const vetrinaOn = () => !!(leggi('vetrina') ?? (PROVA && !NOI && !CLIENTE)) && completa()
const pacchettoOra = () => (vetrinaOn() && leggi('pacchetto-vetrina')) || IO?.pacchetto || PAC.TUTTO
// le sezioni in prova gratuita (PROVA_GIORNI): le tiene il server; nella versione completa, guardando i pacchetti, anche il browser
const proveTutte = () => ({ ...(IO?.prove ?? {}), ...(vetrinaOn() ? leggi('prove-sezioni') ?? {} : {}) })
const proveOra = () => PAC.proveAttive(proveTutte(), oggiISO())
const pagineMie = () => pagineTutte().filter(x => AREA().pagina(x.id, pacchettoOra(), proveOra()))
const pagineChiuse = () => ruolo() === 'titolare' ? pagineTutte().filter(x => !AREA().pagina(x.id, pacchettoOra(), proveOra())) : []
const pagineTutte = () => {
  const base = PAGINE.filter(p => VEDE[ruolo()].includes(p.id))
  // B&B: tutti i portali in un calendario (bnb.js), anche fuori dalla prova
  const pren = vedePrenotazioni(DATI, ruolo()) ? [{ id: 'prenotazioni', nome: 'Prenotazioni', icona: 'calendar-dots' }] : []
  if (vedeIncassi(DATI, ruolo())) pren.push({ id: 'incassi', nome: 'Incassi', icona: 'briefcase' }) // pezzo 5: soldi, tassa, ISTAT
  const i = base.findIndex(p => p.id === 'clienti') + 1
  if (!CERVELLO_ON() || ruolo() === 'collaboratore') return [...base.slice(0, i), ...pren, ...base.slice(i)]
  // nella prova Mirion si veste per il settore scritto nel Cervello: le raccolte del settore vanno dopo Clienti, il Cervello in fondo
  const mod = [...pren, ...(SETTORI[DATI.cervello?.settore]?.moduli ?? []).map(m => ({ id: 'r-' + m.id, nome: m.nome, icona: m.icona }))]
  return [...base.slice(0, i), ...mod, ...base.slice(i), { id: 'automatico', nome: 'Automatico', icona: 'sparkle' }, { id: 'cervello', nome: 'Il mio Cervello', icona: 'cervello' }]
}
const pagina = () => { if (vedePrimiPassi(DATI, ruolo(), ASSIST) && !CARTA) return 'primi-passi'; if (PROVA && ruolo() === 'titolare' && location.hash.slice(1).split('?')[0] === 'installazione') return 'installazione'; if (CERVELLO_ON() && ruolo() === 'titolare' && !DATI.cervello?.settore) return 'benvenuto'; const h = location.hash.slice(1).split('?')[0]; return pagineMie().some(p => p.id === h) || h === 'impostazioni' ? h : h.startsWith('chiusa-') ? 'chiusa' : 'oggi' }
const NOMI_RUOLO = { titolare: 'Titolare', responsabile: 'Responsabile', collaboratore: 'Collaboratore' }
// la squadra vista da qui: il titolare (chi = null) e le persone invitate
const persone = () => [{ id: null, nome: IO?.titolare || IO?.nome || 'Titolare', ruolo: 'titolare' }, ...(IO?.squadra ?? []).filter(m => m.stato !== 'rimosso')]
const nomeChi = chi => chi ? (IO?.squadra ?? []).find(m => m.id === chi)?.nome ?? 'Non più in squadra' : (IO?.titolare || 'Titolare')
const iniziali = n => String(n || '?').split(/\s+/).map(x => x[0]).join('').slice(0, 2).toUpperCase()
const tinta = id => ['var(--t)', 'var(--t2)', '#7cc4ff', '#8fdcb4', '#ffc37a', '#ff8fa3', '#9b8cff', '#6fd6b0'][[...String(id ?? 'tit')].reduce((s, c) => s + c.charCodeAt(0), 0) % 8]
const avatar = (chi, piccolo = true, apribile = true) => {
  const vai = e => { e.stopPropagation(); e.preventDefault(); apri('persona', chi ?? 'titolare') }
  return el('span', { class: 'avatar' + (piccolo ? ' piccolo' : '') + (apribile ? ' apribile' : ''), title: nomeChi(chi), style: { background: tinta(chi) }, testo: iniziali(nomeChi(chi)), role: apribile ? 'button' : null, tabindex: apribile ? 0 : null, 'aria-label': apribile ? 'Profilo di ' + nomeChi(chi) : null, onclick: apribile ? vai : null, onkeydown: apribile ? e => { if (e.key === 'Enter') vai(e) } : null })
}
const conSquadra = () => ruolo() !== 'collaboratore' && (IO?.squadra ?? []).length > 0
function sceltaChi (attuale, fai, testo = 'Per chi') {
  return tendina(el('button', { class: 'quieto', type: 'button' }, attuale === undefined ? ic('squadra') : avatar(attuale, true, false), attuale === undefined ? testo : nomeChi(attuale), ic('caret-down')),
    () => persone().map(x => ({ testo: x.nome + (x.ruolo !== 'titolare' ? ' · ' + NOMI_RUOLO[x.ruolo].toLowerCase() : ''), scelta: x.id === attuale, fai: () => fai(x.id) })))
}
const radice = () => document.getElementById('radice')

// i numeri in cima alla card principale, sezione per sezione: [numero, cosa, icona, da guardare, dove porta]
function numeriDi (sez) {
  try {
    const oggi = oggiISO(), euro = v => Math.round(v).toLocaleString('it-IT') + ' €'
    const aperte = DATI.task.filter(t => !t.fatta), scad = aperte.filter(t => t.scadenza && t.scadenza < oggi)
    const daIncassare = DATI.movimenti.filter(m => m.tipo === 'entrata' && !m.incassato).reduce((s, m) => s + (+m.importo || 0), 0)
    const mese = oggi.slice(0, 7), delMese = DATI.movimenti.filter(m => String(m.giorno ?? '').startsWith(mese))
    const saldo = delMese.reduce((s, m) => s + (m.tipo === 'entrata' ? 1 : -1) * (+m.importo || 0), 0)
    return ({
      oggi: [[DATI.eventi.filter(e => e.giorno === oggi).length, 'appuntamenti oggi', 'calendar-dots', false, 'oggi']],
      task: [[scad.length, 'task scadute', 'check', scad.length > 0, 'task'], [aperte.length, 'da fare', 'check', false, 'task']],
      calendario: [[DATI.eventi.filter(e => e.giorno >= oggi).length, 'in arrivo', 'calendar-dots', false, 'calendario']],
      clienti: [[DATI.clienti.length, 'clienti', 'squadra', false, 'clienti']],
      preventivi: [[DATI.preventivi.filter(p => p.stato === 'inviato').length, 'preventivi in attesa', 'preventivo', false, 'preventivi']],
      conti: [[euro(daIncassare), 'da incassare', 'conti', daIncassare > 0, 'conti']],
      analisi: [[euro(saldo), 'saldo del mese', 'conti', saldo < 0, 'analisi']],
      note: [[DATI.note.length, 'note', 'notebook', false, 'note']],
      squadra: [[(IO?.squadra ?? []).length, 'nella squadra', 'squadra', false, 'squadra']],
    })[sez] ?? []
  } catch { return [] }
}
// ── I patti all'ingresso (patti.js): il titolare li legge e li accetta prima di cominciare; poi li ritrova in Profilo → I tuoi dati.
// Non in assistenza, non nella prova. Se Mirion cambia la versione, si riaccettano.
const servonoPatti = () => IO && ruolo() === 'titolare' && !ASSIST && !PROVA && IO.stato === 'attivo' && IO.pattiOra && IO.patti?.versione !== IO.pattiOra
function scaricaPatti () {
  const a = el('a', { href: URL.createObjectURL(new Blob([copiaPatti(IO?.patti, IO?.azienda || IO?.nome)], { type: 'text/html' })), download: `mirion-patti-${PATTI.versione}.html` })
  document.body.append(a); a.click(); a.remove()
}
function pPatti () {
  const spunte = PATTI.spunte.map(s => el('input', { type: 'checkbox' }))
  const bot = el('button', { class: 'bot', type: 'button', disabled: true }, ic('check'), 'Accetto e comincio')
  for (const s of spunte) s.onchange = () => { bot.disabled = !spunte.every(x => x.checked) }
  bot.onclick = async () => {
    bot.disabled = true
    try { const r = await server('POST', '/patti', { versione: PATTI.versione, accetto: true, vessatorie: true }); IO = { ...IO, patti: r.patti }; disegna() } catch (e) { avviso(e.message, 'no'); bot.disabled = false }
  }
  const prima = IO?.patti ? 'I patti sono cambiati: rileggili e accettali di nuovo.' : 'I patti fra te e Mirion: cosa facciamo con i tuoi dati, le condizioni dell\'Alpha e l\'accordo sui dati. Sono scritti semplici e li ritrovi sempre nel Profilo.'
  return el('div', { class: 'app in-carta' }, el('section', { class: 'card pagina patti', 'aria-label': 'I patti' },
    testa('Prima di cominciare', 'Versione ' + PATTI.versione),
    el('p', { testo: prima }),
    PATTI.parti.map((p, i) => el('details', { class: 'collega-qui', open: i === 0 || null }, el('summary', {}, el('b', { testo: p.titolo })),
      el('ol', { class: 'patti-punti' }, p.punti.map(([t, x]) => el('li', {}, el('b', { testo: t + '. ' }), x))))),
    el('div', { class: 'patti-spunte' }, PATTI.spunte.map((s, i) => el('label', { class: 'riga', style: { 'align-items': 'flex-start', gap: '10px', margin: '10px 0' } }, spunte[i], el('span', { testo: s })))),
    el('div', { class: 'riga' }, bot, el('button', { class: 'quieto', type: 'button', onclick: scaricaPatti }, ic('download-simple'), 'Scarica una copia'))))
}

function disegna () {
  applicaTema()
  if (servonoPatti()) return radice().replaceChildren(pPatti())
  const p = pagina()
  const corpo = p.startsWith('r-') ? pRaccolta(p.slice(2)) : ({ oggi: pOggi, task: pTask, calendario: pCalendario, clienti: pClienti, preventivi: pPreventivi, conti: pConti, note: pNote, file: pFile, squadra: pSquadra, cervello: pCervello, automatico: pAutomatico, prenotazioni: () => pPrenotazioni(attrezziBnb()), incassi: () => pIncassi(attrezziBnb()), 'primi-passi': () => pPrimiPassi(attrezziBnb()), benvenuto: pBenvenuto, impostazioni: pImpostazioni, installazione: pInstallazione, analisi: pAnalisi, chiusa: pChiusa }[p])()
  const vecchia = radice().querySelector('.pagina')
  const nuova = el('section', { class: 'card pagina', 'aria-label': p }, p === 'oggi' ? null : collegaQui(p), corpo)
  if (vecchia && vecchia.dataset.p === p) nuova.style.animation = 'none' // stessa pagina che si ridisegna: niente salto
  nuova.dataset.p = p
  const chi = IO?.azienda || IO?.titolare || IO?.nome || 'Mirion'
  const sotto = ruolo() === 'titolare' ? (CLIENTE ? 'Mirion' : 'Mirion Alpha') : `${IO.nome} · ${NOMI_RUOLO[ruolo()].toLowerCase()}`
  if (MACRO) {
    const mie = MACRO.sezioni.map(id => [...pagineMie(), { id: 'impostazioni', nome: 'Profilo', icona: 'gear-six' }, { id: 'installazione', nome: 'Installazione', icona: 'cervello' }].find(x => x.id === id)).filter(Boolean)
    const dentro = mie.some(x => x.id === p)
    if (p === 'benvenuto' && !MACRO.sezioni.includes('installazione')) nuova.replaceChildren(el('div', { class: 'carta-attesa' }, ic('cervello'), el('b', { testo: 'Prima le domande del Cervello' }), el('small', { testo: 'Apri «Installazione» in Mirion Beta e rispondi: poi questa card si riempie da sola.' })))
    const cima = el('div', { class: 'macro-cima' },
      el('div', { class: 'macro-nome' }, el('small', { class: 'sopra', testo: new Date().toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long' }) }), el('b', { testo: MACRO.nome })),
      el('nav', { class: 'macro-schede', 'aria-label': 'Le sezioni di ' + MACRO.nome }, mie.map(x => el('a', { href: '#' + x.id, 'aria-current': x.id === p ? 'page' : null }, ic(x.icona), el('span', { testo: x.nome })))),
      dentro || p === 'benvenuto' ? null : el('a', { class: 'quieto torna-carta', href: '#' + MACRO.sezioni[0] }, ic('arrow-left'), 'Torna a ' + (mie[0]?.nome ?? MACRO.nome)))
    const numeri = el('div', { class: 'macro-numeri' }, MACRO.sezioni.flatMap(numeriDi).map(([n, t, icona, attenzione, dove]) =>
      el('a', { class: 'macro-numero' + (attenzione ? ' attenzione' : ''), href: '#' + dove }, ic(icona), el('b', { testo: String(n) }), el('span', { testo: t }))))
    radice().replaceChildren(el('div', { class: 'app in-carta in-macro' }, cima, numeri.childElementCount ? numeri : null, nuova), ...[schedaAperta()].filter(Boolean))
    aMirion({ tipo: 'pagine', azienda: chi, settore: DATI?.cervello?.settore ?? null, pagine: pagineMie().map(x => ({ id: x.id, nome: x.nome, icona: x.icona })) })
    return
  }
  if (CARTA) {
    const casa = [...pagineMie(), { id: 'impostazioni', nome: 'Profilo' }, { id: 'installazione', nome: 'Installazione' }].find(x => x.id === CARTA)
    const fuori = p !== CARTA && p !== 'benvenuto'
    if (p === 'benvenuto' && CARTA !== 'installazione') nuova.replaceChildren(el('div', { class: 'carta-attesa' }, ic('cervello'), el('b', { testo: 'Prima le domande del Cervello' }), el('small', { testo: 'Apri la card «Installazione» e rispondi: poi questa sezione si riempie da sola.' })))
    radice().replaceChildren(el('div', { class: 'app in-carta' }, fuori && casa ? el('a', { class: 'quieto torna-carta', href: '#' + CARTA }, ic('arrow-left'), 'Torna a ' + casa.nome) : null, nuova), ...[schedaAperta()].filter(Boolean))
    aMirion({ tipo: 'pagine', azienda: chi, settore: DATI?.cervello?.settore ?? null, pagine: pagineMie().map(x => ({ id: x.id, nome: x.nome, icona: x.icona })) })
    return
  }
  if (p === 'primi-passi') { radice().replaceChildren(PROVA && !CLIENTE ? bannerProva() : '', el('div', { class: 'app app-sola' }, nuova)); return }
  document.body.classList.toggle('natale', NATALE())
  radice().replaceChildren(PROVA && !CLIENTE ? bannerProva() : strisciaAssistenza(), vetrinaOn() ? strisciaPacchetti() : '', el('div', { class: 'app' },
    el('nav', { class: 'card barra', 'aria-label': 'Le pagine' },
      // il profilo in cima alla barra apre le impostazioni (Marco, 28-11: «mettile se uno clicca il profilo»)
      el('a', { class: 'chi', href: '#impostazioni', 'aria-current': p === 'impostazioni' ? 'page' : null, 'aria-label': 'Il tuo profilo e le impostazioni', title: 'Il tuo profilo e le impostazioni' }, LOGO(), el('div', {}, el('b', { testo: chi }), el('small', { testo: sotto })), ic('gear-six')),
      pagineMie().map(x => el('a', { href: '#' + x.id, 'aria-current': x.id === p ? 'page' : null }, ic(x.icona), el('span', { testo: x.id === 'oggi' && ruolo() === 'collaboratore' ? 'La mia giornata' : x.nome }))),
      pagineChiuse().map(x => el('a', { class: 'pagina-chiusa', href: '#chiusa-' + x.id, 'aria-current': location.hash === '#chiusa-' + x.id ? 'page' : null, title: 'Non è nel tuo pacchetto' }, ic('lock'), el('span', { testo: x.nome }))),
      ),
    nuova), ...[schedaAperta()].filter(Boolean))
}
// ── i pacchetti ─────────────────────────────────────────────────────────────────────────────────────────────────
const euroP = n => n === 0 ? 'gratis' : n + ' €/mese'
const giornoBreve = g => g ? new Date(g + 'T12:00:00').toLocaleDateString('it-IT', { day: 'numeric', month: 'long' }) : ''
function strisciaPacchetti () { // la barra del titolare di Mirion: guarda Mirion con ogni pacchetto
  const ora = pacchettoOra()
  const chip = (id, testo) => el('button', { class: 'chip', type: 'button', 'aria-pressed': String(ora === id), onclick: () => { tieni('pacchetto-vetrina', id); if (location.hash.startsWith('#chiusa-')) location.hash = 'oggi'; disegna() } }, testo)
  return el('div', { class: 'striscia-prova striscia-pacchetti', role: 'region', 'aria-label': 'I pacchetti' },
    el('span', { class: 'etichetta att', testo: 'Pacchetti' }), el('span', { class: 'piccolo', testo: 'Guarda Mirion come la vede il cliente:' }),
    el('div', { class: 'chips' }, chip(PAC.TUTTO, 'Completo'), AREA().PACCHETTI.map(x => chip(x.id, `${x.nome} · ${euroP(x.euro)}`))),
    el('button', { class: 'quieto', type: 'button', onclick: () => { location.hash = 'impostazioni' } }, ic('briefcase'), 'Prezzi e sezioni'),
    /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? el('div', { class: 'chips' }, [['glicine', 'Il Glicine (esempio)'], ['bnb', 'Il tuo B&B, da zero']].map(([k, testo]) => el('button', { class: 'chip', type: 'button', onclick: () => entraVetrina(k) }, testo))) : null,
    Object.keys(leggi('prove-sezioni') ?? {}).length ? el('button', { class: 'quieto', type: 'button', onclick: () => { tieni('prove-sezioni', null); disegna() } }, 'Togli le prove') : null)
}
function cartaPacchetto () { // in Profilo: cosa c'è nel pacchetto, cosa manca e quanto costa
  const ora = pacchettoOra(), pac = AREA().pacchettoDi(ora), mie = AREA().sezioniDi(ora, proveOra())
  const riga = s => el('div', { class: 'riga riga-sezione', style: { 'justify-content': 'space-between', padding: '10px 0', opacity: mie.includes(s.id) ? 1 : 0.6 } },
    el('div', {}, el('div', { class: 'riga' }, ic(mie.includes(s.id) ? 'check' : 'lock'), el('b', { testo: s.nome + (pac?.parziale?.includes(s.id) ? ' (solo in parte)' : '') + (proveOra().includes(s.id) && !AREA().sezioniDi(ora).includes(s.id) ? ` (in prova fino al ${giornoBreve(proveTutte()[s.id])})` : '') })), el('div', { class: 'piccolo', testo: s.cosa })),
    el('span', { class: 'piccolo', style: { 'white-space': 'nowrap', 'margin-left': '12px' }, testo: 'da sola ' + s.euro + ' €' }))
  const tabella = ruolo() === 'titolare' ? el('div', { style: { 'margin-top': '16px' } }, el('b', { testo: 'I pacchetti per ' + AREA().nome.toLowerCase() }),
    AREA().PACCHETTI.map(x => el('div', { class: 'riga', style: { 'justify-content': 'space-between', padding: '6px 0' } },
      el('span', { testo: `${x.nome}${x.limite ? ' — ' + x.limite : ''}` }),
      el('span', { class: 'piccolo', style: { 'white-space': 'nowrap', 'margin-left': '12px' }, testo: x.euro === 0 ? 'gratis' : `${x.euro} € invece di ${AREA().sommaSingole(x)} €, i primi ${PAC.PROVA_GIORNI.pacchetto} giorni gratis` })))) : null
  return el('div', {},
    el('p', { testo: ora === PAC.TUTTO ? 'Versione completa: ci sono tutte le sezioni.' : `Pacchetto ${pac?.nome ?? ora}: ${pac ? euroP(pac.euro) : ''}.${pac?.limite ? ' ' + pac.limite + '.' : ''}` }),
    el('p', { class: 'piccolo', testo: 'La base c\'è sempre: Oggi, Task, Calendario, Note, File e il Cervello.' }),
    AREA().SEZIONI.map(riga), tabella)
}
async function provaSezione (s) {
  if (vetrinaOn()) tieni('prove-sezioni', { ...(leggi('prove-sezioni') ?? {}), [s.id]: PAC.fineProva(oggiISO(), PAC.PROVA_GIORNI.sezione) })
  else { try { const r = await server('POST', '/pacchetto/prova', { sezione: s.id }); IO = { ...IO, prove: r.prove } } catch (e) { return avviso(e.message, 'no') } }
  avviso(`${s.nome}: in prova gratis per ${PAC.PROVA_GIORNI.sezione} giorni.`); location.hash = s.pagine[0]
}
function pChiusa () { // una pagina che non è nel pacchetto: cosa c'è dentro e come averla
  const id = location.hash.slice('#chiusa-'.length), s = AREA().sezioneDellaPagina(id), b = s && AREA().pacchettoPer(s.id)
  if (!s) return [testa('Pagina non trovata')]
  return [testa(s.nome, 'Non è nel tuo pacchetto'),
    el('div', { class: 'card', style: { padding: '20px' } },
      el('div', { class: 'riga' }, ic('lock'), el('b', { testo: 'Cosa c\'è dentro' })), el('p', { testo: s.cosa }),
      el('p', { testo: `Da sola: ${s.euro} € al mese.` + (b ? ` È anche nel pacchetto ${b.nome}, ${euroP(b.euro)}, che costa meno delle sue sezioni prese una per una (${AREA().sommaSingole(b)} €).` : '') }),
      el('div', { class: 'riga', style: { 'margin-top': '12px', gap: '10px', 'flex-wrap': 'wrap' } },
        el('button', { class: 'bot', type: 'button', disabled: !vetrinaOn() && !!IO?.prove?.[s.id], onclick: () => provaSezione(s) }, ic('sparkle'), `Provala gratis ${PAC.PROVA_GIORNI.sezione} giorni`),
        el('span', { class: 'piccolo', testo: 'Alla fine della prova si spegne da sola, senza pagare niente. Per tenerla basta un messaggio all\'assistenza: si accende senza costi di avvio.' })))]
}
// in locale, sotto «Entra»: l'esempio del Glicine o la propria attività da zero, senza codice (solo con --esempio)
const entraVetrina = async k => { const v = await fetch('/vetrina.json').then(r => r.json()).catch(() => null); if (!v?.[k]) return avviso('Avvia il server con --esempio'); tieni('token', v[k]); location.hash = 'oggi'; location.reload() }
const entrateVetrina = () => /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? el('div', { class: 'riga', style: { gap: '8px', 'justify-content': 'center', 'margin-top': '12px', 'flex-wrap': 'wrap' } },
  el('button', { class: 'quieto', type: 'button', onclick: () => entraVetrina('glicine') }, ic('letto'), 'Il Glicine (esempio)'), el('button', { class: 'quieto', type: 'button', onclick: () => entraVetrina('bnb') }, ic('plus'), 'Il tuo B&B, da zero')) : null
// la striscia della prova: entra come titolare, responsabile o collaboratore per vedere cosa vede ognuno, e ricomincia da capo
function bannerProva () {
  const r = ruolo()
  const chip = (k, t) => el('button', { class: 'chip', type: 'button', 'aria-pressed': String(r === k), onclick: () => { if (r !== k) PROVA.entraCome(k) } }, t)
  if (NOI) return el('div', { class: 'striscia-prova', role: 'region', 'aria-label': 'Mirion Alpha' },
    el('span', { class: 'etichetta att', testo: 'Alpha' }), el('span', { class: 'piccolo', testo: 'I vostri dati veri, solo in questo browser' + (PROVA.statoIA?.() === 'vera' ? ' · IA vera.' : ' · IA simulata.') }),
    el('button', { class: 'chip chip-info', type: 'button', 'aria-pressed': String(infoAccese()), 'aria-label': 'Spiegazioni', onclick: () => { tieni(CHIAVE_INFO, !infoAccese()); if (!infoAccese()) document.querySelectorAll('.info-i').forEach(x => x.remove()); disegna() } }, ic('book-open-text'), ' Spiegazioni'),
    el('button', { class: 'chip chip-installa', type: 'button', 'aria-pressed': String(pagina() === 'installazione'), onclick: () => { location.hash = 'installazione' } }, ic('sparkle'), ' Installazione'))
  return el('div', { class: 'striscia-prova', role: 'region', 'aria-label': 'Prova' },
    el('span', { class: 'etichetta att', testo: 'Prova' }), el('span', { class: 'piccolo', testo: (VERA() ? 'I tuoi dati veri, solo in questo browser' : 'Dati inventati') + (PROVA.statoIA?.() === 'vera' ? ', IA vera.' : ', IA simulata.') }),
    PROVA.attivita ? el('div', { class: 'chips' }, [['rossi', 'Studio Rossi', 'martello'], ['glicine', 'B&B Il Glicine', 'letto'], ['voi', 'La vostra, da zero', 'plus']].map(([k, t, i]) => el('button', { class: 'chip chip-attivita', type: 'button', 'aria-pressed': String(PROVA.attivita() === k), onclick: () => { if (PROVA.attivita() !== k) PROVA.entraIn(k) } }, ic(i), ' ', t))) : null,
    el('button', { class: 'chip chip-info', type: 'button', 'aria-pressed': String(infoAccese()), 'aria-label': 'Spiegazioni', onclick: () => { tieni(CHIAVE_INFO, !infoAccese()); if (!infoAccese()) document.querySelectorAll('.info-i').forEach(x => x.remove()); disegna() } }, ic('book-open-text'), ' Spiegazioni'),
    el('button', { class: 'chip chip-installa', type: 'button', 'aria-pressed': String(pagina() === 'installazione'), onclick: () => { if (r !== 'titolare') PROVA.entraCome('titolare', 'installazione'); else location.hash = 'installazione' } }, ic('sparkle'), ' Installazione'),
    !PROVA.attivita || PROVA.attivita() === 'rossi' ? el('div', { class: 'chips' }, chip('titolare', 'Titolare'), chip('responsabile', 'Responsabile'), chip('collaboratore', 'Collaboratore')) : null,
    location.pathname.includes('/demo/') && window.top === window ? el('a', { class: 'quieto', href: '../', 'aria-label': 'Torna alle app della demo' }, ic('squares-four'), 'Le app') : null,
    el('button', { class: 'quieto', type: 'button', onclick: async () => { if (await conferma({ titolo: 'Ricominciare la prova?', testo: 'Tolgo quello che hai cambiato e rimetto i dati di esempio (Studio Rossi e B&B Il Glicine). Attenzione: si svuota anche «La vostra», con i tuoi dati veri. Prima salvane una copia da Installazione.', si: 'Ricomincia' })) PROVA.ricomincia() } }, ic('arrow-counter-clockwise'), 'Ricomincia'))
}
const testa = (titolo, sotto, ...destra) => el('header', { class: 'testa' }, el('div', {}, el('h1', { testo: titolo }), sotto ? el('div', { class: 'piccolo', testo: sotto }) : null), destra.length ? el('div', { class: 'riga' }, destra) : null)
const sez = (titolo, ...figli) => el('div', { class: 'sez' }, el('h2', { class: 'sopra' }, titolo), figli)
const vuoto = t => el('p', { class: 'vuoto', testo: t })
async function copia (testo) { try { await navigator.clipboard.writeText(testo); avviso('Copiato: incollalo dove vuoi.') } catch { avviso('Non riesco a copiare: seleziona il testo e copialo a mano.', 'no') } }
// le card IA: il browser manda il nome della card e i suoi dati, il server aggiunge il prompt e conta l'uso
async function chiediIA (carta, input) {
  if (CERVELLO_ON() && DATI.cervello) input = { ...input, cervello: riassuntoCervello() }
  const r = await server('POST', '/ia', { carta, input })
  if (IO) { IO.usate = r.usate; IO.limite = r.limite }
  return r.risultato
}
// la cornice comune: titolo con la scintilla, la X per buttare, e sotto i bottoni (Approva / Modifica / Butta, o Copia)
function cartaIA (titolo, butta, ...figli) {
  return el('div', { class: 'proposte carta-ia' },
    el('div', { class: 'riga', style: { 'justify-content': 'space-between', 'margin-bottom': '8px' } }, el('div', { class: 'riga' }, ic('sparkle'), el('b', { testo: titolo })),
      butta ? el('button', { class: 'quieto', type: 'button', 'aria-label': 'Butta', onclick: butta }, ic('x')) : null), figli)
}
const attesaIA = t => el('div', { class: 'riga' }, el('div', { class: 'attesa-giro', style: { width: '24px', height: '24px', margin: '0', 'border-width': '3px' } }), el('b', { testo: t }))
const usoIA = () => IO ? el('p', { class: 'piccolo', style: { margin: '10px 0 0' }, testo: `IA usata questo mese: ${IO.usate ?? 0} di ${IO.limite ?? 0} richieste. Controlla sempre la bozza prima di usarla.` }) : null
function areaTesto (valore, attr, cambia) { // textarea che non ridisegna la pagina a ogni lettera
  return el('textarea', { class: 'casella', ...attr, oninput: e => cambia(e.target.value) }, valore ?? '')
}

// Oggi: il colpo d'occhio
function pOggi () {
  if (ruolo() === 'collaboratore') return pGiornata()
  const oggi = oggiISO()
  const ore = new Date().getHours()
  const saluto = ore < 13 ? 'Buongiorno' : ore < 18 ? 'Buon pomeriggio' : 'Buonasera'
  const task = DATI.task.filter(t => !t.fatta && (!t.scadenza || t.scadenza <= oggi)).slice(0, 8)
  const eventi = DATI.eventi.filter(e => e.giorno === oggi).sort((a, b) => (a.ora ?? '').localeCompare(b.ora ?? ''))
  const m = conteggi(oggi.slice(0, 7))
  return [
    testa(`${saluto}${IO?.nome ? ', ' + IO.nome.split(' ')[0] : ''}`, dataBella(oggi, { weekday: 'long', day: 'numeric', month: 'long' }) + ' · i tuoi dati, solo tuoi'),
    NATALE() ? cartaNatale(el, ic) : null,
    ruolo() === 'titolare' && !CARTA ? cartaInstalla(el, ic, leggi, tieni, disegna) : null,
    collegaQui('oggi'),
    (avviaTaskCartella(), null),
    CERVELLO_ON() ? [cartaLunedi(), cartaProposteAuto(), avvisoNovita(), avvisoCollegamenti(), cartaIncasella()] : null,
    el('div', { class: 'due' },
      el('div', {},
        cartaCosaFarePrima(),
        sez('Da fare', task.length ? el('div', { class: 'elenco' }, task.map(rigaTask)) : vuoto('Niente in scadenza. Bel lavoro.')),
        sez('In calendario oggi', eventi.length ? el('div', { class: 'elenco' }, eventi.map(rigaEvento)) : vuoto('Nessun appuntamento oggi.'), esterniDelGiorno(oggi).filter(e => !DATI.eventi.some(x => x.fonte === e.id)).length ? el('div', { class: 'elenco', style: { 'margin-top': '6px' } }, esterniDelGiorno(oggi).filter(e => !DATI.eventi.some(x => x.fonte === e.id)).map(e => el('div', { class: 'voce-riga' }, el('span', { class: 'ora', testo: e.ora || 'tutto il giorno' }), el('div', { class: 'testo' }, el('b', { testo: e.titolo }), el('small', { testo: e.fonte }))))) : null),
        cartaPosta()),
      el('div', {},
        conSquadra() ? sez('La squadra oggi', el('div', { class: 'elenco' }, persone().map(x => { const aperte = DATI.task.filter(t => !t.fatta && (t.chi ?? null) === x.id); const scad = aperte.filter(t => t.scadenza && t.scadenza <= oggi).length; return el('a', { class: 'voce-riga', href: '#squadra', style: { color: 'inherit', 'text-decoration': 'none' } }, avatar(x.id, false), el('div', { class: 'testo' }, el('b', { testo: x.nome }), el('small', { testo: `${aperte.length} task aperte` + (scad ? ` · ${scad} per oggi` : '') })), el('span', { class: 'etichetta', style: { background: 'var(--vetro2)' }, testo: NOMI_RUOLO[x.ruolo] })) }))) : null,
        ruolo() !== 'titolare' || !AREA().pagina('conti', pacchettoOra(), proveOra()) ? null : sez('Conti del mese', el('div', { class: 'tre', style: { 'grid-template-columns': '1fr 1fr' } },
          numero('Entrate', euro(m.entrate)), numero('Uscite', euro(m.uscite)), numero('Da incassare', euro(m.daIncassare)), numero('Clienti', String(DATI.clienti.length))),
        DATI.impostazioni?.forfettario ? sogliaForfettario() : null),
        ruolo() === 'collaboratore' ? null : sez('Note recenti', DATI.note.length ? el('div', { class: 'elenco' }, DATI.note.slice().sort((a, b) => b.modificata.localeCompare(a.modificata)).slice(0, 3).map(n =>
          el('a', { class: 'voce-riga', href: '#note?' + n.id, style: { color: 'inherit', 'text-decoration': 'none' } }, el('div', { class: 'testo' }, el('b', { testo: n.titolo || 'Senza titolo' }), el('small', { testo: (n.testo || '').slice(0, 80) }))))) : vuoto('Ancora nessuna nota.'))))
  ]
}
const numero = (t, v) => el('div', { class: 'numero' }, el('small', { testo: t }), el('b', { testo: v }))

// Task
// «Fallo con l'IA» (Marco, 7-12-2026: «non lo fai con l'AI, lo fai dentro Mirion e l'AI ti aiuta a farlo»; scheda in
// Mirion/Condiviso/Progetti/Mirion Alpha/La scheda - Fallo con l'IA.md): la card «fai-task» dà i passi, ognuno con la pagina di Mirion
// dove si fa, e la bozza se serve. Niente parte da solo: «Approva» scrive i passi nelle note della task, «Butta» non lascia niente.
// La usano anche i collaboratori, sulle loro task; in assistenza no. I nomi degli ospiti li toglie il server prima dell'IA.
const FAI = {} // tid → { attesa } | { r } finché la pagina è aperta
const puoFaiIA = t => Boolean(t && !t.fatta && !ASSIST && AREA().conIA(pacchettoOra(), proveOra()) && (ruolo() !== 'collaboratore' || t.chi === ioId()))
async function faiConIA (t) {
  FAI[t.id] = { attesa: true }; disegna()
  try {
    const pagine = pagineMie().filter(x => !['impostazioni', 'installazione', 'benvenuto', 'chiusa', 'primi-passi'].includes(x.id)).map(x => ({ id: x.id, nome: x.nome }))
    FAI[t.id] = { r: await chiediIA('fai-task', { titolo: t.titolo, note: t.note ?? '', scadenza: t.scadenza ?? null, oggi: oggiISO(), pagine }) }
  } catch (e) { delete FAI[t.id]; avviso(e.message, 'no') }
  disegna()
}
const bottoneFaiIA = t => puoFaiIA(t) && !FAI[t.id] ? el('button', { class: 'quieto', type: 'button', title: 'L\'IA ti dice i passi per farla dentro Mirion, e prepara la bozza se serve', onclick: e => { e.stopPropagation(); faiConIA(t) } }, ic('sparkle'), 'Fallo con l\'IA') : null
function cartaFaiIA (t) {
  const s = FAI[t.id]; if (!s) return null
  const butta = () => { delete FAI[t.id]; disegna() }
  if (s.attesa) return cartaIA('Fallo con l\'IA', null, attesaIA('L\'IA prepara i passi…'))
  const { chiara, domanda, passi, bozza } = s.r
  const nomePag = id => pagineTutte().find(x => x.id === id)?.nome ?? id
  const approva = () => {
    cambia(d => { const x = d.task.find(y => y.id === t.id); if (!x) return; x.note = [x.note?.trim(), 'I passi, dall\'IA:\n' + passi.map((q, i) => `${i + 1}. ${q.testo}${q.pagina ? ' (' + nomePag(q.pagina) + ')' : ''}`).join('\n'), bozza ? `${bozza.titolo}:\n${bozza.testo}` : ''].filter(Boolean).join('\n\n'); segna(x, 'ha approvato i passi dell\'IA') })
    delete FAI[t.id]; avviso('I passi sono nelle note della task.', 'ok')
  }
  return cartaIA('Fallo con l\'IA: ' + t.titolo, butta,
    !chiara ? el('p', { testo: domanda }) : el('ol', { class: 'fai-passi' }, passi.map(q => el('li', {}, el('span', { testo: q.testo }),
      q.pagina ? el('a', { class: 'quieto fai-vai', href: '#' + q.pagina, onclick: () => { FAI[t.id] = s } }, nomePag(q.pagina), ic('caret-right')) : null))),
    bozza ? el('div', { class: 'fai-bozza' }, el('b', { testo: bozza.titolo }), el('p', { testo: bozza.testo }), el('button', { class: 'quieto', type: 'button', onclick: () => copia(bozza.testo) }, ic('copy'), 'Copia')) : null,
    el('div', { class: 'riga', style: { 'margin-top': '10px' } },
      chiara ? el('button', { class: 'bot', type: 'button', onclick: approva }, ic('check'), 'Approva') : el('button', { class: 'bot', type: 'button', onclick: () => apri('task', t.id) }, 'Scrivila meglio'),
      el('button', { class: 'quieto', type: 'button', onclick: butta }, 'Butta')),
    usoIA())
}
function rigaTask (t) {
  return [rigaTaskSola(t), cartaFaiIA(t)]
}
function rigaTaskSola (t) {
  const oggi = oggiISO()
  return el('div', { class: 'voce-riga' + (t.fatta ? ' fatta' : '') },
    el('button', { class: 'spunta', type: 'button', role: 'checkbox', 'aria-checked': String(Boolean(t.fatta)), 'aria-label': 'Fatta', onclick: () => cambia(d => { const x = d.task.find(y => y.id === t.id); x.fatta = !x.fatta; x.fattaIl = x.fatta ? new Date().toISOString() : null; segna(x, x.fatta ? 'l\'ha fatta' : 'l\'ha riaperta') }) }, t.fatta ? ic('check') : null),
    el('div', { class: 'testo apribile-riga', role: 'button', tabindex: 0, onclick: () => apri('task', t.id), onkeydown: e => { if (e.key === 'Enter') apri('task', t.id) } }, el('b', { testo: t.titolo }), t.scadenza ? el('small', { testo: (t.scadenza < oggi && !t.fatta ? 'scaduta · ' : '') + dataBella(t.scadenza) }) : null),
    conSquadra() ? sceltaChiPiccola(t) : null,
    el('div', { class: 'azioni' }, bottoneFaiIA(t), ruolo() === 'collaboratore' && t.da !== IO.io ? null : el('button', { class: 'quieto', type: 'button', 'aria-label': 'Elimina', onclick: async () => { if (await conferma({ titolo: 'Eliminare la task?', testo: t.titolo, si: 'Elimina', pericolo: true })) cambia(d => { d.task = d.task.filter(y => y.id !== t.id) }) } }, ic('trash'))))
}
let filtroTask = 'da-fare', filtroChi, chiNuova
// l'avatar sulla task: toccandolo si passa a un'altra persona (titolare e responsabili)
function sceltaChiPiccola (t) {
  return avatar(t.chi ?? null) // toccandolo si apre il profilo; per passarla a un altro si apre la task
}
// ── Le task dalla cartella (task-cartella.js): la cartella si sceglie una volta, il browser la ricorda (IndexedDB) e Mirion la rilegge
// da sola all'apertura e ogni due minuti, finché il permesso del browser vale; quando scade basta un clic su «Rileggi adesso».
const TC = { h: null, nome: null, quando: null, esito: '', legge: false, avviata: false }
const idb = fare => new Promise(ok => { try { const r = indexedDB.open('mirion-alpha', 1); r.onupgradeneeded = () => r.result.createObjectStore('cose'); r.onsuccess = () => fare(r.result, ok); r.onerror = () => ok(null) } catch { ok(null) } })
const tcSalvata = () => idb((db, ok) => { const q = db.transaction('cose').objectStore('cose').get('cartella-task'); q.onsuccess = () => ok(q.result ?? null); q.onerror = () => ok(null) })
const tcTieni = h => idb((db, ok) => { const q = db.transaction('cose', 'readwrite'); q.objectStore('cose').put(h, 'cartella-task'); q.oncomplete = () => ok(true); q.onerror = () => ok(null) })
async function leggiTaskCartella (conClic = false) {
  if (!TC.h || TC.legge || ASSIST) return
  try {
    let p = (await TC.h.queryPermission?.({ mode: 'read' })) ?? 'granted'
    if (p !== 'granted' && conClic) p = await TC.h.requestPermission({ mode: 'read' })
    if (p !== 'granted') { TC.esito = 'Il browser chiede di nuovo il permesso: un clic su «Rileggi adesso».'; return disegna() }
    TC.legge = true; disegna()
    const { caselle, file } = await leggiCartella(TC.h)
    const r = fondiCaselle({ task: DATI.task.map(x => ({ ...x })) }, caselle, id) // prima a secco: si salva solo se cambia qualcosa
    if (r.nuove || r.fatte || r.cambiate) cambia(d => fondiCaselle(d, caselle, id))
    TC.quando = new Date().toISOString()
    TC.esito = `${file} ${file === 1 ? 'nota letta' : 'note lette'}, ${caselle.length} caselle: ${r.nuove} task nuove, ${r.fatte} segnate fatte.`
  } catch (e) { TC.esito = 'Non riesco a leggere la cartella: ' + e.message } finally { TC.legge = false; disegna() }
}
function avviaTaskCartella () {
  if (TC.avviata || !PC_OK || ruolo() !== 'titolare') return
  TC.avviata = true
  tcSalvata().then(h => { if (h) { TC.h = h; TC.nome = h.name; leggiTaskCartella() } })
  setInterval(() => { if (document.visibilityState === 'visible') leggiTaskCartella() }, 120000)
}
function cartaTaskCartella () {
  if (ruolo() !== 'titolare') return null
  avviaTaskCartella()
  const spiega = 'Mirion legge le note .md e .txt della cartella e delle sottocartelle: ogni casella «- [ ] cosa fare 📅 2026-12-20» diventa una task, con la scadenza. Quando nel file la spunti «- [x]», qui risulta fatta. I file non si toccano e restano sul computer: in Mirion arrivano solo il testo delle caselle e il nome della nota.'
  if (!PC_OK) return el('details', { class: 'collega-qui' }, el('summary', {}, ic('folder-simple'), el('b', { testo: 'Le task dalla tua cartella' }), el('span', { class: 'piccolo', testo: 'con Chrome o Edge sul computer' })), el('p', { class: 'piccolo', testo: spiega + ' Funziona con Chrome o Edge sul computer.' }))
  const scegli = async () => { try { const h = await window.showDirectoryPicker({ mode: 'read', id: 'mirion-task' }); TC.h = h; TC.nome = h.name; await tcTieni(h); leggiTaskCartella() } catch {} }
  return el('details', { class: 'collega-qui', open: !TC.h || null },
    el('summary', {}, ic('folder-simple'), el('b', { testo: TC.h ? `Task dalla cartella «${TC.nome}»` : 'Collega la cartella delle tue note' }), el('span', { class: 'piccolo', testo: TC.legge ? 'sto leggendo…' : TC.quando ? 'letta alle ' + new Date(TC.quando).toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' }) : 'le caselle diventano task da sole' })),
    el('p', { class: 'piccolo', testo: spiega }),
    TC.esito ? el('p', { class: 'piccolo', testo: TC.esito }) : null,
    el('div', { class: 'riga' }, el('button', { class: TC.h ? 'quieto' : 'bot', type: 'button', onclick: scegli }, ic('folder-simple'), TC.h ? 'Scegli un\'altra cartella' : 'Scegli la cartella'),
      TC.h ? el('button', { class: 'bot', type: 'button', disabled: TC.legge || null, onclick: () => leggiTaskCartella(true) }, ic('arrows-clockwise'), 'Rileggi adesso') : null))
}

function pTask () {
  const titolo = el('input', { class: 'casella', placeholder: 'Nuova task, poi Invio', 'aria-label': 'Nuova task', maxlength: 200 })
  const scad = el('input', { class: 'casella', type: 'date', 'aria-label': 'Scadenza', style: { flex: '0 0 170px' } })
  const aggiungi = () => { const v = titolo.value.trim(); if (!v) return titolo.focus(); cambia(d => { const n = { id: id(), titolo: v, scadenza: scad.value || null, fatta: false, creata: new Date().toISOString(), chi: ruolo() === 'collaboratore' ? IO.io : (chiNuova ?? null), da: IO?.io ?? null }; segna(n, n.chi !== ioId() ? 'l\'ha creata per ' + nomeChi(n.chi) : 'l\'ha creata'); d.task.unshift(n) }); setTimeout(() => radice().querySelector('.pagina input')?.focus()) }
  titolo.addEventListener('keydown', e => { if (e.key === 'Enter') aggiungi() })
  const lista = DATI.task.filter(t => filtroTask === 'tutte' || (filtroTask === 'fatte' ? t.fatta : !t.fatta)).filter(t => filtroChi === undefined || (t.chi ?? null) === filtroChi)
    .sort((a, b) => (a.fatta - b.fatta) || (a.scadenza ?? '9').localeCompare(b.scadenza ?? '9'))
  const chip = (k, t) => el('button', { class: 'chip', type: 'button', 'aria-pressed': String(filtroTask === k), onclick: () => { filtroTask = k; disegna() } }, t)
  const aperte = DATI.task.filter(t => !t.fatta).length
  const filtroP = conSquadra() ? tendina(el('button', { class: 'quieto', type: 'button' }, filtroChi === undefined ? ic('squadra') : avatar(filtroChi, true, false), filtroChi === undefined ? 'Tutta la squadra' : nomeChi(filtroChi), ic('caret-down')),
    () => [{ testo: 'Tutta la squadra', scelta: filtroChi === undefined, fai: () => { filtroChi = undefined; disegna() } }, ...persone().map(x => ({ testo: x.nome, scelta: x.id === filtroChi, fai: () => { filtroChi = x.id; disegna() } }))], { destra: true }) : null
  return [testa(ruolo() === 'collaboratore' ? 'Le mie task' : 'Task', `${aperte} da fare` + (ruolo() === 'collaboratore' ? ` · te le assegna ${IO.titolare}` : ''), el('div', { class: 'chips' }, chip('da-fare', 'Da fare'), chip('fatte', 'Fatte'), chip('tutte', 'Tutte')), filtroP),
    el('div', { class: 'riga' }, titolo, scad, conSquadra() ? sceltaChi(chiNuova ?? null, x => { chiNuova = x; disegna() }) : null, el('button', { class: 'bot', type: 'button', onclick: aggiungi }, ic('plus'), 'Aggiungi')),
    cartaTaskCartella(),
    el('div', { class: 'sez' }, lista.length ? el('div', { class: 'elenco' }, lista.map(rigaTask)) : vuoto(filtroTask === 'fatte' ? 'Nessuna task fatta, per ora.' : 'Niente da fare. Aggiungi la prima task qui sopra.'))]
}

// Calendario: la settimana, e il giorno scelto sotto
let settimanaDa = null, giornoScelto = null
function rigaEvento (e) {
  return el('div', { class: 'voce-riga' }, el('span', { class: 'ora', testo: e.ora || 'tutto il giorno' }),
    el('div', { class: 'testo apribile-riga', role: 'button', tabindex: 0, onclick: () => apri('evento', e.id), onkeydown: v => { if (v.key === 'Enter') apri('evento', e.id) } }, el('b', { testo: e.titolo }), e.luogo ? el('small', { testo: e.luogo }) : null),
    conSquadra() ? el('span', { class: 'riga', style: { gap: '6px' } }, avatar(e.chi ?? null), el('small', { class: 'piccolo', testo: nomeChi(e.chi ?? null) })) : null,
    el('div', { class: 'azioni' }, ruolo() === 'collaboratore' ? null : el('button', { class: 'quieto', type: 'button', 'aria-label': 'Elimina', onclick: async () => { if (await conferma({ titolo: 'Togliere l\'appuntamento?', testo: e.titolo, si: 'Togli', pericolo: true })) cambia(d => { d.eventi = d.eventi.filter(y => y.id !== e.id) }) } }, ic('trash'))))
}
function pCalendario () {
  const oggi = oggiISO()
  if (!settimanaDa) { const d = new Date(); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); settimanaDa = giornoISO(d) }
  giornoScelto ??= oggi
  const giorni = [...Array(7)].map((_, i) => { const d = new Date(settimanaDa + 'T12:00'); d.setDate(d.getDate() + i); return giornoISO(d) })
  const sposta = n => { const d = new Date(settimanaDa + 'T12:00'); d.setDate(d.getDate() + 7 * n); settimanaDa = giornoISO(d); disegna() }
  const titolo = el('input', { class: 'casella', placeholder: 'Appuntamento', 'aria-label': 'Appuntamento', maxlength: 160 })
  const ora = el('input', { class: 'casella', type: 'time', 'aria-label': 'Ora', style: { flex: '0 0 130px' } })
  const luogo = el('input', { class: 'casella', placeholder: 'Dove (se serve)', 'aria-label': 'Dove', maxlength: 160 })
  const aggiungi = () => { const v = titolo.value.trim(); if (!v) return titolo.focus(); cambia(d => { const n = { id: id(), titolo: v, giorno: giornoScelto, ora: ora.value || null, luogo: luogo.value.trim() || null, chi: ruolo() === 'collaboratore' ? IO.io : (chiNuova ?? null), creato: new Date().toISOString(), da: ioId() }; segna(n, 'l\'ha aggiunto'); d.eventi.push(n) }) }
  titolo.addEventListener('keydown', e => { if (e.key === 'Enter') aggiungi() })
  const delGiorno = DATI.eventi.filter(e => e.giorno === giornoScelto).sort((a, b) => (a.ora ?? '').localeCompare(b.ora ?? ''))
  return [testa('Calendario', `settimana dal ${dataBella(giorni[0], { day: 'numeric', month: 'long' })}`,
    el('button', { class: 'quieto', type: 'button', 'aria-label': 'Settimana prima', onclick: () => sposta(-1) }, ic('caret-left')),
    el('button', { class: 'quieto', type: 'button', onclick: () => { settimanaDa = null; giornoScelto = oggi; disegna() } }, 'Oggi'),
    el('button', { class: 'quieto', type: 'button', 'aria-label': 'Settimana dopo', onclick: () => sposta(1) }, ic('caret-right'))),
  el('div', { class: 'settimana' }, giorni.map(g => el('div', { class: 'giorno' + (g === oggi ? ' oggi' : '') + (g === giornoScelto ? ' scelto' : ''), role: 'button', tabindex: 0, onclick: () => { giornoScelto = g; disegna() }, onkeydown: e => { if (e.key === 'Enter') { giornoScelto = g; disegna() } } },
    el('header', {}, dataBella(g, { weekday: 'short' }), el('b', { testo: new Date(g + 'T12:00').getDate() })),
    (() => { // la casella resta della stessa altezza: se le cose sono tante, scorrono dentro
      const ev = DATI.eventi.filter(e => e.giorno === g).sort((a, b) => (a.ora ?? '').localeCompare(b.ora ?? ''))
      const tk = DATI.task.filter(t => t.scadenza === g)
      const fuori = ruolo() === 'titolare' ? esterniDelGiorno(g).filter(e => !DATI.eventi.some(x => x.fonte === e.id)) : []
      const n = ev.length + tk.length + fuori.length
      return [el('div', { class: 'giorno-lista' }, ev.map(e => el('button', { class: 'ev', type: 'button', style: conSquadra() ? { 'border-left': `3px solid ${tinta(e.chi ?? null)}` } : null, onclick: x => { x.stopPropagation(); apri('evento', e.id) }, testo: (e.ora ? e.ora + ' ' : '') + e.titolo })),
        tk.map(t => el('button', { class: 'ev task' + (t.fatta ? ' fatta' : ''), type: 'button', style: conSquadra() ? { 'border-left': `3px solid ${tinta(t.chi ?? null)}` } : null, onclick: x => { x.stopPropagation(); apri('task', t.id) } }, ic(t.fatta ? 'check' : 'check-square'), ' ', t.titolo)),
        fuori.map(e => el('button', { class: 'ev', type: 'button', title: e.fonte, style: { 'border-left': '3px dashed var(--vetro2, rgba(255,255,255,.3))', opacity: '.85' }, testo: (e.ora ? e.ora + ' ' : '') + e.titolo }))),
        n > 3 ? el('small', { class: 'giorno-conta', testo: n + ' cose' }) : null]
    })()))),
  sez(dataBella(giornoScelto, { weekday: 'long', day: 'numeric', month: 'long' }),
    el('div', { class: 'riga' }, titolo, ora, luogo, conSquadra() ? sceltaChi(chiNuova ?? null, x => { chiNuova = x; disegna() }) : null, el('button', { class: 'bot', type: 'button', onclick: aggiungi }, ic('calendar-plus'), 'Aggiungi')),
    delGiorno.length ? el('div', { class: 'elenco', style: { 'margin-top': '8px' } }, delGiorno.map(rigaEvento)) : vuoto('Nessun appuntamento in questo giorno.'),
    DATI.task.some(t => t.scadenza === giornoScelto) ? [el('h2', { class: 'sopra', style: { 'margin-top': '14px' }, testo: 'Task in scadenza' }), el('div', { class: 'elenco' }, DATI.task.filter(t => t.scadenza === giornoScelto).map(rigaTask))] : null,
    ruolo() === 'titolare' ? cartaCalendariCollegati(giornoScelto) : null)]
}

// Clienti
let cercaCliente = ''
function pClienti () {
  if (ruolo() === 'collaboratore') {
    return [testa('Clienti', 'i contatti per il tuo lavoro'), el('div', { class: 'sez' }, DATI.clienti.length ? el('div', { class: 'elenco' }, DATI.clienti.slice().sort((a, b) => a.nome.localeCompare(b.nome)).map(c =>
      el('div', { class: 'voce-riga' }, el('div', { class: 'icona-tonda', testo: c.nome.slice(0, 1).toUpperCase(), style: { 'font-weight': '800' } }), el('div', { class: 'testo' }, el('b', { testo: c.nome }), el('small', { testo: c.telefono || 'nessun telefono' })),
        c.telefono ? el('a', { class: 'quieto', href: 'tel:' + c.telefono.replace(/\s/g, ''), style: { 'text-decoration': 'none' } }, 'Chiama') : null))) : vuoto('Nessun cliente.'))]
  }
  const nome = el('input', { class: 'casella', placeholder: 'Nome o ragione sociale', 'aria-label': 'Nome', maxlength: 120 })
  const mail = el('input', { class: 'casella', placeholder: 'Mail', type: 'email', 'aria-label': 'Mail', maxlength: 200 })
  const tel = el('input', { class: 'casella', placeholder: 'Telefono', 'aria-label': 'Telefono', maxlength: 40 })
  const aggiungi = () => { const v = nome.value.trim(); if (!v) return nome.focus(); cambia(d => d.clienti.push({ id: id(), nome: v, mail: mail.value.trim(), telefono: tel.value.trim(), creato: new Date().toISOString() })) }
  const cerca = el('input', { class: 'casella', placeholder: 'Cerca', 'aria-label': 'Cerca un cliente', value: cercaCliente, style: { 'max-width': '240px' }, oninput: e => { cercaCliente = e.target.value; const pos = e.target.selectionStart; disegna(); const c = radice().querySelector('[aria-label="Cerca un cliente"]'); c.focus(); c.setSelectionRange(pos, pos) } })
  const lista = DATI.clienti.filter(c => !cercaCliente || `${c.nome} ${c.mail} ${c.telefono}`.toLowerCase().includes(cercaCliente.toLowerCase())).sort((a, b) => a.nome.localeCompare(b.nome))
  return [testa('Clienti', `${DATI.clienti.length} in tutto`, el('button', { class: RISP.aperta ? 'quieto' : 'bot', type: 'button', onclick: () => { RISP.aperta = !RISP.aperta; disegna() } }, ic('messaggio'), 'Rispondi a un messaggio'), cerca),
    cartaRispondi(),
    el('div', { class: 'riga' }, nome, mail, tel, el('button', { class: 'bot', type: 'button', onclick: aggiungi }, ic('user-plus'), 'Aggiungi')),
    el('div', { class: 'sez' }, lista.length ? el('div', { class: 'elenco' }, lista.map(c => {
      const dovuto = DATI.movimenti.filter(m => m.cliente === c.id && m.tipo === 'entrata' && !m.incassato).reduce((s, m) => s + m.importo, 0)
      return el('div', { class: 'voce-riga' }, el('div', { class: 'icona-tonda', testo: c.nome.slice(0, 1).toUpperCase(), style: { 'font-weight': '800' } }),
        el('div', { class: 'testo' }, el('b', { testo: c.nome }), el('small', { testo: [c.mail, c.telefono].filter(Boolean).join(' · ') || 'nessun contatto' })),
        dovuto ? el('span', { class: 'etichetta att', testo: 'da incassare ' + euro(dovuto) }) : null,
        el('div', { class: 'azioni' }, el('button', { class: 'quieto', type: 'button', 'aria-label': 'Elimina', onclick: async () => { if (await conferma({ titolo: 'Togliere il cliente?', testo: `${c.nome}. I movimenti nei conti restano.`, si: 'Togli', pericolo: true })) cambia(d => { d.clienti = d.clienti.filter(y => y.id !== c.id) }) } }, ic('trash'))))
    })) : vuoto(cercaCliente ? 'Nessun cliente con questo nome.' : 'Aggiungi il primo cliente qui sopra.'))]
}

// card «Rispondi a questo messaggio»: incolli una mail o un WhatsApp, scegli il tono, tornano 2 risposte da copiare
const RISP = { aperta: false, testo: '', tono: 'cortese', risultato: null, attesa: false }
function cartaRispondi () {
  if (!RISP.aperta) return null
  const chiudi = () => { Object.assign(RISP, { aperta: false, testo: '', risultato: null }); disegna() }
  if (RISP.attesa) return cartaIA('Rispondi a questo messaggio', null, attesaIA('L\'IA sta scrivendo due risposte…'))
  if (RISP.risultato) {
    return cartaIA('Rispondi a questo messaggio', chiudi,
      el('div', { class: 'risposte' }, RISP.risultato.risposte.map((x, i) => {
        const area = areaTesto(x.testo, { 'aria-label': 'Risposta ' + (i + 1), style: { 'min-height': '150px' } }, v => { x.testo = v })
        return el('div', { class: 'risposta' }, el('div', { class: 'sopra', testo: x.titolo || 'Risposta ' + (i + 1) }), area,
          el('div', { class: 'riga', style: { 'justify-content': 'flex-end' } }, el('button', { class: 'bot', type: 'button', onclick: () => copia(x.testo) }, ic('copy'), 'Copia')))
      })),
      el('div', { class: 'riga', style: { 'justify-content': 'space-between', 'margin-top': '10px' } },
        el('span', { class: 'piccolo', testo: 'Puoi modificare il testo prima di copiarlo. Dove vedi [da completare], scrivi tu.' }),
        el('div', { class: 'riga' }, el('button', { class: 'quieto', type: 'button', onclick: () => { RISP.risultato = null; disegna() } }, ic('pencil-simple'), 'Cambia messaggio'), el('button', { class: 'quieto', type: 'button', onclick: chiudi }, ic('trash'), 'Butta'))),
      usoIA())
  }
  const chip = (k, t) => el('button', { class: 'chip', type: 'button', 'aria-pressed': String(RISP.tono === k), onclick: () => { RISP.tono = k; disegna() } }, t)
  const vai = async () => {
    if (!RISP.testo.trim()) return avviso('Incolla prima il messaggio che hai ricevuto.', 'no')
    RISP.attesa = true; disegna()
    try { RISP.risultato = await chiediIA('rispondi', { testo: RISP.testo, tono: RISP.tono, firma: IO?.nome }) } catch (e) { avviso(e.message, 'no') }
    RISP.attesa = false; disegna()
  }
  return cartaIA('Rispondi a questo messaggio', chiudi,
    areaTesto(RISP.testo, { placeholder: 'Incolla qui la mail o il WhatsApp che hai ricevuto', 'aria-label': 'Messaggio ricevuto', maxlength: 4000 }, v => { RISP.testo = v }),
    el('div', { class: 'riga', style: { 'justify-content': 'space-between', 'margin-top': '10px' } },
      el('div', { class: 'chips' }, chip('cortese', 'Cortese'), chip('breve', 'Breve'), chip('formale', 'Formale')),
      el('button', { class: 'bot', type: 'button', onclick: vai }, ic('sparkle'), 'Scrivi 2 risposte')),
    usoIA())
}

// Conti: entrate, uscite, da incassare e la soglia del forfettario
const SOGLIA = 85000
function conteggi (mese) {
  const del = DATI.movimenti.filter(m => !mese || m.giorno.startsWith(mese))
  return {
    entrate: del.filter(m => m.tipo === 'entrata' && m.incassato).reduce((s, m) => s + m.importo, 0),
    uscite: del.filter(m => m.tipo === 'uscita').reduce((s, m) => s + m.importo, 0),
    daIncassare: DATI.movimenti.filter(m => m.tipo === 'entrata' && !m.incassato).reduce((s, m) => s + m.importo, 0)
  }
}
function sogliaForfettario () {
  const anno = String(new Date().getFullYear())
  const incassato = DATI.movimenti.filter(m => m.tipo === 'entrata' && m.incassato && m.giorno.startsWith(anno)).reduce((s, m) => s + m.importo, 0)
  const pc = Math.min(100, incassato / SOGLIA * 100)
  return el('div', { style: { 'margin-top': '14px' } }, el('div', { class: 'riga', style: { 'justify-content': 'space-between' } }, el('button', { class: 'quieto piccolo', type: 'button', 'aria-label': 'Nascondi la soglia del forfettario', onclick: () => cambia(d => { (d.impostazioni ??= {}).forfettario = false }) }, ic('x')), el('span', { class: 'piccolo', testo: `Forfettario ${anno}: incassati ${euro(incassato)} su ${euro(SOGLIA)}` }), el('b', { testo: Math.round(pc) + '%' })),
    el('div', { class: 'barretta', style: { 'margin-top': '6px' } }, el('i', { style: { width: pc + '%' } })))
}
let tipoMov = 'entrata', clienteMov = null, meseConti = null
function pConti () {
  meseConti ??= oggiISO().slice(0, 7)
  const importo = el('input', { class: 'casella', placeholder: 'Importo €', inputmode: 'decimal', 'aria-label': 'Importo', style: { flex: '0 0 140px' } })
  const desc = el('input', { class: 'casella', placeholder: tipoMov === 'entrata' ? 'Per cosa (es. fattura 12)' : 'Spesa (es. materiale)', 'aria-label': 'Descrizione', maxlength: 160 })
  const giorno = el('input', { class: 'casella', type: 'date', value: oggiISO(), 'aria-label': 'Giorno', style: { flex: '0 0 170px' } })
  const nomeCli = DATI.clienti.find(c => c.id === clienteMov)?.nome
  const sceltaCliente = tendina(el('button', { class: 'quieto', type: 'button' }, ic('users-three'), nomeCli || 'Cliente', ic('caret-down')),
    () => [{ testo: 'Nessun cliente', fai: () => { clienteMov = null; disegna() } }, ...DATI.clienti.map(c => ({ testo: c.nome, scelta: c.id === clienteMov, fai: () => { clienteMov = c.id; disegna() } }))])
  const aggiungi = (incassato) => {
    const n = Number(importo.value.replace(/\./g, '').replace(',', '.'))
    if (!(n > 0)) { importo.focus(); return avviso('Scrivi un importo.', 'no') }
    cambia(d => d.movimenti.push({ id: id(), tipo: tipoMov, importo: Math.round(n * 100) / 100, descrizione: desc.value.trim(), giorno: giorno.value || oggiISO(), cliente: tipoMov === 'entrata' ? clienteMov : null, incassato: tipoMov === 'uscita' ? true : incassato }))
  }
  const chip = (k, t) => el('button', { class: 'chip', type: 'button', 'aria-pressed': String(tipoMov === k), onclick: () => { tipoMov = k; disegna() } }, t)
  const mesi = [...new Set([oggiISO().slice(0, 7), ...DATI.movimenti.map(m => m.giorno.slice(0, 7))])].sort().reverse()
  const nomeMese = m => new Date(m + '-15T12:00').toLocaleDateString('it-IT', { month: 'long', year: 'numeric' })
  const sceltaMese = tendina(el('button', { class: 'quieto', type: 'button' }, nomeMese(meseConti), ic('caret-down')), () => mesi.map(m => ({ testo: nomeMese(m), scelta: m === meseConti, fai: () => { meseConti = m; disegna() } })), { destra: true })
  const c = conteggi(meseConti)
  const lista = DATI.movimenti.filter(m => m.giorno.startsWith(meseConti) || (m.tipo === 'entrata' && !m.incassato)).sort((a, b) => b.giorno.localeCompare(a.giorno))
  const nomeM = nomeMese(meseConti)
  return [testa('Conti', 'entrate, uscite e fatture da incassare',
    el('button', { class: 'quieto', type: 'button', onclick: () => riassumiMese(meseConti, nomeM), disabled: CONTI_IA?.attesa }, ic('sparkle'), 'Riassumi il mese'),
    c.daIncassare ? el('button', { class: 'bot', type: 'button', onclick: sollecita, disabled: CONTI_IA?.attesa }, ic('sparkle'), 'Sollecita chi non ha pagato') : null, sceltaMese),
    cartaConti(),
    cartaBanca(),
    cartaStripe(),
    el('div', { class: 'tre' }, numero('Incassato nel mese', euro(c.entrate)), numero('Uscite nel mese', euro(c.uscite)), numero('Da incassare', euro(c.daIncassare))),
    DATI.impostazioni?.forfettario ? sogliaForfettario() : el('button', { class: 'quieto piccolo', type: 'button', style: { 'margin-top': '10px' }, onclick: () => cambia(d => { (d.impostazioni ??= {}).forfettario = true }) }, ic('plus'), 'Sei nel forfettario? Mostra la soglia degli 85.000 €'),
    sez('Nuovo movimento', el('div', { class: 'chips', style: { 'margin-bottom': '10px' } }, chip('entrata', 'Entrata'), chip('uscita', 'Uscita')),
      el('div', { class: 'riga' }, importo, desc, giorno, tipoMov === 'entrata' ? sceltaCliente : null),
      el('div', { class: 'riga', style: { 'margin-top': '10px' } }, tipoMov === 'entrata'
        ? [el('button', { class: 'bot', type: 'button', onclick: () => aggiungi(true) }, ic('check'), 'Incassata'), el('button', { class: 'quieto', type: 'button', onclick: () => aggiungi(false) }, ic('clock'), 'Da incassare')]
        : el('button', { class: 'bot', type: 'button', onclick: () => aggiungi(true) }, ic('plus'), 'Aggiungi uscita'))),
    sez('Movimenti', lista.length ? el('div', { class: 'elenco' }, lista.map(m => el('div', { class: 'voce-riga' },
      el('div', { class: 'testo' }, el('b', { testo: m.descrizione || (m.tipo === 'entrata' ? 'Entrata' : 'Uscita') }), el('small', { testo: [dataBella(m.giorno), DATI.clienti.find(x => x.id === m.cliente)?.nome, m.banca ? (m.incassatoIl ? 'pagata, vista in banca il ' + dataBella(m.incassatoIl) : 'dalla banca') : null].filter(Boolean).join(' · ') })),
      m.tipo === 'entrata' && !m.incassato ? el('button', { class: 'quieto', type: 'button', onclick: () => cambia(d => { d.movimenti.find(y => y.id === m.id).incassato = true }) }, ic('check'), 'Incassata') : null,
      el('span', { class: 'importo ' + m.tipo, testo: (m.tipo === 'uscita' ? '−' : '+') + euro(m.importo) }),
      el('button', { class: 'quieto', type: 'button', 'aria-label': 'Elimina', onclick: async () => { if (await conferma({ titolo: 'Eliminare il movimento?', testo: `${m.descrizione || m.tipo} · ${euro(m.importo)}`, si: 'Elimina', pericolo: true })) cambia(d => { d.movimenti = d.movimenti.filter(y => y.id !== m.id) }) } }, ic('trash'))))) : vuoto('Nessun movimento in questo mese.')),
    el('p', { class: 'piccolo', style: { 'margin-top': '16px' }, testo: 'Un aiuto per tenere i conti, non sostituisce il commercialista.' })]
}

// le card dei Conti: «Riassumi il mese» (i numeri li fa Mirion, l'IA li scrive in 5 righe) e «Sollecita chi non ha pagato»
let CONTI_IA = null
async function riassumiMese (mese, nome) {
  const del = DATI.movimenti.filter(m => m.giorno.startsWith(mese))
  if (!del.length) return avviso('In questo mese non ci sono movimenti da riassumere.')
  const c = conteggi(mese)
  CONTI_IA = { attesa: true, titolo: 'Riassunto di ' + nome }; disegna()
  try {
    const r = await chiediIA('riassumi-mese', { mese: nome, ...c, movimenti: del.map(m => ({ tipo: m.tipo, importo: m.importo, descrizione: m.descrizione, incassato: m.incassato, cliente: DATI.clienti.find(x => x.id === m.cliente)?.nome })) })
    CONTI_IA = { tipo: 'riassunto', titolo: 'Riassunto di ' + nome, righe: r.righe }
  } catch (e) { CONTI_IA = null; avviso(e.message, 'no') }
  disegna()
}
async function sollecita () {
  const oggi = new Date(oggiISO() + 'T12:00')
  const perCliente = new Map(); let senza = 0
  for (const m of DATI.movimenti.filter(m => m.tipo === 'entrata' && !m.incassato)) {
    const cli = DATI.clienti.find(x => x.id === m.cliente)
    if (!cli) { senza++; continue }
    const g = Math.round((oggi - new Date(m.giorno + 'T12:00')) / 86400000)
    const x = perCliente.get(cli.id) ?? { cliente: cli.nome, mail: cli.mail, telefono: cli.telefono, importo: 0, descrizioni: [], giorni: 0 }
    x.importo += m.importo; x.descrizioni.push(m.descrizione || 'fattura'); x.giorni = Math.max(x.giorni, g); perCliente.set(cli.id, x)
  }
  const insoluti = [...perCliente.values()]
  if (!insoluti.length) return avviso(senza ? 'Le entrate da incassare non hanno un cliente: aggiungilo per sollecitarle.' : 'Nessuno deve pagare. Bene così.')
  CONTI_IA = { attesa: true, titolo: 'Sollecita chi non ha pagato' }; disegna()
  try {
    const r = await chiediIA('sollecita', { insoluti: insoluti.map(x => ({ cliente: x.cliente, importo: Math.round(x.importo * 100) / 100, descrizione: x.descrizioni.join(', '), giorni: x.giorni })) })
    CONTI_IA = { tipo: 'solleciti', titolo: 'Sollecita chi non ha pagato', senza, messaggi: r.messaggi.map(m => ({ ...m, ...insoluti.find(x => x.cliente === m.cliente), testo: m.testo, fatto: false })) }
  } catch (e) { CONTI_IA = null; avviso(e.message, 'no') }
  disegna()
}
function cartaConti () {
  const c = CONTI_IA; if (!c) return null
  const butta = () => { CONTI_IA = null; disegna() }
  if (c.attesa) return cartaIA(c.titolo, null, attesaIA('L\'IA sta leggendo i conti…'))
  if (c.tipo === 'riassunto') {
    return cartaIA(c.titolo, butta, el('ul', { class: 'righe-ia' }, c.righe.map(r => el('li', { testo: r }))),
      el('div', { class: 'riga', style: { 'justify-content': 'flex-end', 'margin-top': '10px' } },
        el('button', { class: 'quieto', type: 'button', onclick: () => copia(c.righe.join('\n')) }, ic('copy'), 'Copia'),
        el('button', { class: 'bot', type: 'button', onclick: () => { cambia(d => d.note.unshift({ id: id(), titolo: c.titolo, testo: c.righe.join('\n'), modificata: new Date().toISOString() })); avviso('Salvato nelle note.'); CONTI_IA = null; disegna() } }, ic('notebook'), 'Salva nelle note')),
      el('p', { class: 'piccolo', style: { margin: '8px 0 0' }, testo: 'Un aiuto per leggere i conti, non un parere del commercialista.' }), usoIA())
  }
  const da = c.messaggi.filter(m => !m.fatto)
  return cartaIA(c.titolo, butta,
    el('p', { class: 'piccolo', style: { margin: '0 0 8px' }, testo: `${da.length} messaggi da mandare. Leggili, cambia quello che vuoi, poi copiali o apri la mail.` + (c.senza ? ` ${c.senza} entrate senza cliente non sono incluse.` : '') }),
    c.messaggi.map(m => el('div', { class: 'risposta' + (m.fatto ? ' fatto' : '') },
      el('div', { class: 'riga', style: { 'justify-content': 'space-between' } }, el('b', { testo: m.cliente }), el('span', { class: 'etichetta ' + (m.giorni > 30 ? 'no' : 'att'), testo: `${euro(m.importo)} · da ${m.giorni} giorni` })),
      m.fatto ? el('p', { class: 'piccolo', style: { margin: 0 }, testo: 'Segnato come mandato.' }) : [
        areaTesto(m.testo, { 'aria-label': 'Messaggio per ' + m.cliente, style: { 'min-height': '110px' } }, v => { m.testo = v }),
        el('div', { class: 'riga', style: { 'justify-content': 'flex-end' } },
          el('button', { class: 'quieto', type: 'button', onclick: () => copia(m.testo) }, ic('copy'), 'Copia'),
          m.mail ? el('a', { class: 'quieto', href: `mailto:${encodeURIComponent(m.mail)}?subject=${encodeURIComponent('Promemoria pagamento')}&body=${encodeURIComponent(m.testo)}`, style: { 'text-decoration': 'none' } }, ic('paper-plane-tilt'), 'Apri la mail') : null,
          el('button', { class: 'bot', type: 'button', onclick: () => { m.fatto = true; disegna() } }, ic('check'), 'Mandato'))])),
    usoIA())
}

// Preventivi: la lista e la card «Scrivi il preventivo» (bozza dell'IA da approvare, o preventivo da zero)
const STATI_PV = { bozza: ['Bozza', ''], inviato: ['Inviato', 'att'], accettato: ['Accettato', 'ok'], rifiutato: ['Rifiutato', 'no'] }
const PV = { richiesta: '', cliente: null, listinoAperto: false, attesa: false, aperto: null, nuovo: null }
const totalePv = p => p.voci.reduce((s, v) => s + (Number(v.quantita) || 0) * (Number(v.prezzo) || 0), 0)
function testoPv (p) {
  const cli = DATI.clienti.find(c => c.id === p.cliente)?.nome
  return [`Preventivo n. ${p.numero} del ${dataBella(p.giorno, { day: 'numeric', month: 'long', year: 'numeric' })}`, cli ? `Per: ${cli}` : null, p.oggetto ? `Oggetto: ${p.oggetto}` : null, '',
    ...p.voci.map(v => `- ${v.descrizione}: ${v.quantita} ${v.unita || ''} x ${euro(v.prezzo)} = ${euro(v.quantita * v.prezzo)}`), '', `Totale: ${euro(totalePv(p))}`, p.note ? '\n' + p.note : null,
    IO?.azienda || IO?.nome ? '\n' + (IO.azienda || IO.nome) : null].filter(x => x != null).join('\n')
}
async function scriviPreventivo () {
  if (!PV.richiesta.trim()) return avviso('Scrivi in due righe cosa ti hanno chiesto.', 'no')
  PV.attesa = true; disegna()
  try {
    const r = await chiediIA('preventivo', { cliente: DATI.clienti.find(c => c.id === PV.cliente)?.nome, richiesta: PV.richiesta, listino: CERVELLO_ON() && DATI.cervello?.servizi?.length ? DATI.cervello.servizi.map(x => `${x.nome}: ${x.prezzo} €${x.unita ? '/' + x.unita : ''}`).join('\n') : DATI.listino })
    PV.nuovo = { id: id(), numero: prossimoNumero(), cliente: PV.cliente, giorno: oggiISO(), oggetto: r.oggetto, voci: r.voci, note: r.note, stato: 'bozza', daIA: true }
  } catch (e) { avviso(e.message, 'no') }
  PV.attesa = false; disegna()
}
const prossimoNumero = () => `${new Date().getFullYear()}-${String(DATI.preventivi.filter(p => p.numero?.startsWith(String(new Date().getFullYear()))).length + 1).padStart(2, '0')}`
function editorPv (p, { nuovo }) {
  const totale = el('b', { class: 'totale-pv', testo: euro(totalePv(p)) })
  const aggiornaTot = () => { totale.textContent = euro(totalePv(p)); righe.querySelectorAll('[data-tot]').forEach((n, i) => { const v = p.voci[i]; if (v) n.textContent = euro((Number(v.quantita) || 0) * (Number(v.prezzo) || 0)) }) }
  const num = s => Number(String(s).replace(/\./g, '').replace(',', '.')) || 0
  const righe = el('div', { class: 'voci-pv' },
    el('div', { class: 'voce-pv intest' }, el('span', { testo: 'Descrizione' }), el('span', { testo: 'Q.tà' }), el('span', { testo: 'Unità' }), el('span', { testo: 'Prezzo €' }), el('span', { testo: 'Totale' }), el('span', {})),
    p.voci.map((v, i) => el('div', { class: 'voce-pv' + (v.prezzo ? '' : ' manca') },
      el('input', { class: 'casella', value: v.descrizione, 'aria-label': 'Descrizione', oninput: e => { v.descrizione = e.target.value } }),
      el('input', { class: 'casella', value: String(v.quantita).replace('.', ','), inputmode: 'decimal', 'aria-label': 'Quantità', oninput: e => { v.quantita = num(e.target.value); aggiornaTot() } }),
      el('input', { class: 'casella', value: v.unita || '', 'aria-label': 'Unità', oninput: e => { v.unita = e.target.value } }),
      el('input', { class: 'casella', value: v.prezzo ? String(v.prezzo).replace('.', ',') : '', placeholder: 'da completare', inputmode: 'decimal', 'aria-label': 'Prezzo', oninput: e => { v.prezzo = num(e.target.value); e.target.closest('.voce-pv').classList.toggle('manca', !v.prezzo); aggiornaTot() } }),
      el('span', { class: 'importo', 'data-tot': '' , testo: euro(v.quantita * v.prezzo) }),
      el('button', { class: 'quieto', type: 'button', 'aria-label': 'Togli la voce', onclick: () => { p.voci.splice(i, 1); disegna() } }, ic('x')))))
  const salvaPv = (stato) => {
    if (!p.voci.length) return avviso('Aggiungi almeno una voce.', 'no')
    cambia(d => { const i = d.preventivi.findIndex(x => x.id === p.id); const pulito = { ...p, stato: stato ?? p.stato, daIA: undefined }; segna(pulito, i >= 0 ? 'l\'ha modificato' : p.daIA ? 'l\'ha creato con l\'IA' : 'l\'ha creato'); if (i >= 0) d.preventivi[i] = pulito; else d.preventivi.unshift(pulito) })
    PV.nuovo = null; PV.aperto = null; PV.richiesta = ''; avviso('Preventivo salvato.'); disegna()
  }
  const nomeCli = DATI.clienti.find(c => c.id === p.cliente)?.nome
  const sceltaCli = tendina(el('button', { class: 'quieto', type: 'button' }, ic('users-three'), nomeCli || 'Cliente', ic('caret-down')),
    () => [{ testo: 'Nessun cliente', fai: () => { p.cliente = null; disegna() } }, ...DATI.clienti.map(c => ({ testo: c.nome, scelta: c.id === p.cliente, fai: () => { p.cliente = c.id; disegna() } }))])
  const butta = async () => { if (nuovo) { PV.nuovo = null } else PV.aperto = null; disegna() }
  const dentro = [
    el('div', { class: 'riga' }, el('input', { class: 'casella', value: p.oggetto || '', placeholder: 'Oggetto del preventivo', 'aria-label': 'Oggetto', style: { 'font-weight': '800' }, oninput: e => { p.oggetto = e.target.value } }), sceltaCli, el('span', { class: 'piccolo', testo: 'n. ' + p.numero })),
    righe,
    el('div', { class: 'riga', style: { 'justify-content': 'space-between', margin: '6px 0 10px' } },
      el('button', { class: 'quieto', type: 'button', onclick: () => { p.voci.push({ descrizione: '', quantita: 1, unita: '', prezzo: 0 }); disegna() } }, ic('plus'), 'Aggiungi voce'),
      el('div', { class: 'riga' }, el('span', { class: 'piccolo', testo: 'Totale (senza IVA)' }), totale)),
    areaTesto(p.note, { placeholder: 'Note (cosa è escluso, tempi, validità)', 'aria-label': 'Note', style: { 'min-height': '70px' } }, v => { p.note = v }),
    el('div', { class: 'riga', style: { 'justify-content': 'flex-end', 'margin-top': '12px' } },
      el('button', { class: 'quieto', type: 'button', onclick: butta }, ic(nuovo ? 'trash' : 'x'), nuovo ? 'Butta' : 'Chiudi'),
      el('button', { class: 'quieto', type: 'button', onclick: () => copia(testoPv(p)) }, ic('copy'), 'Copia il testo'),
      el('button', { class: 'bot', type: 'button', onclick: () => salvaPv() }, ic('check'), nuovo && p.daIA ? 'Approva e salva' : 'Salva'))
  ]
  return p.daIA ? cartaIA('Bozza dell\'IA: controlla le voci e i prezzi', butta, el('p', { class: 'piccolo', style: { margin: '0 0 10px' }, testo: (p.voci.some(v => !v.prezzo) ? 'Le righe evidenziate non hanno il prezzo: completale tu. ' : '') + 'Puoi cambiare tutto prima di salvare.' }), dentro, usoIA())
    : el('div', { class: 'proposte editor-pv' }, dentro)
}
function pPreventivi () {
  const aperto = PV.aperto ? DATI.preventivi.find(p => p.id === PV.aperto) : null
  const nomeCli = DATI.clienti.find(c => c.id === PV.cliente)?.nome
  const sceltaCli = tendina(el('button', { class: 'quieto', type: 'button' }, ic('users-three'), nomeCli || 'Per quale cliente', ic('caret-down')),
    () => [{ testo: 'Nessun cliente', fai: () => { PV.cliente = null; disegna() } }, ...DATI.clienti.map(c => ({ testo: c.nome, scelta: c.id === PV.cliente, fai: () => { PV.cliente = c.id; disegna() } }))])
  let listinoTimer
  const carta = PV.nuovo ? editorPv(PV.nuovo, { nuovo: true }) : aperto ? editorPv(structuredClone(aperto), { nuovo: false })
    : PV.attesa ? cartaIA('Scrivi il preventivo', null, attesaIA('L\'IA sta preparando le voci…'))
      : cartaIA('Scrivi il preventivo con l\'IA', null,
        areaTesto(PV.richiesta, { placeholder: 'Cosa ti hanno chiesto, in due righe. Es.: tinteggiatura ufficio 60 mq, due stanze, circa 12 ore, pittura lavabile bianca', 'aria-label': 'La richiesta del cliente', maxlength: 3000, style: { 'min-height': '90px' } }, v => { PV.richiesta = v }),
        PV.listinoAperto ? el('div', { style: { 'margin-top': '10px' } }, el('div', { class: 'sopra', style: { 'margin-bottom': '6px' }, testo: 'Il tuo listino (resta salvato)' }),
          areaTesto(DATI.listino, { placeholder: 'Una riga per voce. Es.: manodopera 35 €/ora; uscita 30 €; pittura lavabile 4,50 €/mq', 'aria-label': 'Listino', style: { 'min-height': '80px' } }, v => { DATI.listino = v; clearTimeout(listinoTimer); listinoTimer = setTimeout(salva, 400) })) : null,
        el('div', { class: 'riga', style: { 'justify-content': 'space-between', 'margin-top': '10px' } },
          el('div', { class: 'riga' }, sceltaCli, el('button', { class: 'quieto', type: 'button', 'aria-pressed': String(PV.listinoAperto), onclick: () => { PV.listinoAperto = !PV.listinoAperto; disegna() } }, ic('sliders-horizontal'), DATI.listino ? 'Listino' : 'Aggiungi il listino')),
          el('button', { class: 'bot', type: 'button', onclick: scriviPreventivo }, ic('sparkle'), 'Scrivi la bozza')), usoIA())
  if (aperto && !carta.dataset.legato) carta.dataset.legato = '1'
  const lista = DATI.preventivi.slice().sort((a, b) => b.giorno.localeCompare(a.giorno) || b.numero.localeCompare(a.numero))
  const aperti = DATI.preventivi.filter(p => p.stato === 'inviato')
  return [testa('Preventivi', `${aperti.length} in attesa di risposta · ${euro(aperti.reduce((s, p) => s + totalePv(p), 0))}`,
    el('button', { class: 'quieto', type: 'button', onclick: () => { PV.nuovo = { id: id(), numero: prossimoNumero(), cliente: PV.cliente, giorno: oggiISO(), oggetto: '', voci: [{ descrizione: '', quantita: 1, unita: '', prezzo: 0 }], note: '', stato: 'bozza' }; PV.aperto = null; disegna() } }, ic('plus'), 'Preventivo da zero')),
  ruolo() === 'collaboratore' ? null : el('div', { class: 'riga', style: { 'justify-content': 'flex-end', 'margin-bottom': '10px' } }, el('button', { class: 'quieto', type: 'button', disabled: CF.attesa, onclick: collegaFileIA }, ic('sparkle'), 'Collega i file con l\'IA')),
  cartaCollegaFile(),
  cartaListinoAuto({ corta: true }),
  carta,
  sez('I tuoi preventivi', lista.length ? el('div', { class: 'elenco' }, lista.map(p => {
    const [nomeStato, cls] = STATI_PV[p.stato] ?? STATI_PV.bozza
    const stato = tendina(el('button', { class: 'etichetta ' + cls, type: 'button', style: { border: 0, cursor: 'pointer' } }, nomeStato),
      () => Object.entries(STATI_PV).map(([k, [t]]) => ({ testo: t, scelta: k === p.stato, fai: () => cambia(d => { const x = d.preventivi.find(y => y.id === p.id); x.stato = k; segna(x, 'l\'ha segnato ' + STATI_PV[k][0].toLowerCase()) }) })), { destra: true })
    const giaNeiConti = DATI.movimenti.some(m => m.preventivo === p.id)
    return el('div', { class: 'voce-riga' }, el('div', { class: 'icona-tonda' }, ic('preventivo')),
      el('div', { class: 'testo apribile-riga', role: 'button', tabindex: 0, onclick: () => apri('preventivo', p.id), onkeydown: e => { if (e.key === 'Enter') apri('preventivo', p.id) } }, el('b', { testo: p.oggetto || 'Preventivo ' + p.numero }), el('small', { testo: ['n. ' + p.numero, dataBella(p.giorno), DATI.clienti.find(c => c.id === p.cliente)?.nome, (p.file ?? []).length ? `${p.file.length} file` : null].filter(Boolean).join(' · ') })),
      p.stato === 'accettato' && !giaNeiConti ? el('button', { class: 'quieto', type: 'button', onclick: () => { cambia(d => d.movimenti.push({ id: id(), tipo: 'entrata', importo: Math.round(totalePv(p) * 100) / 100, descrizione: `Preventivo ${p.numero}${p.oggetto ? ' · ' + p.oggetto : ''}`, giorno: oggiISO(), cliente: p.cliente, incassato: false, preventivo: p.id })); avviso('Messo nei Conti, da incassare.') } }, ic('conti'), 'Metti nei conti') : null,
      el('span', { class: 'importo', testo: euro(totalePv(p)) }), stato,
      el('div', { class: 'azioni' }, el('button', { class: 'quieto', type: 'button', 'aria-label': 'Copia il testo', onclick: () => copia(testoPv(p)) }, ic('copy')),
        el('button', { class: 'quieto', type: 'button', 'aria-label': 'Elimina', onclick: async () => { if (await conferma({ titolo: 'Eliminare il preventivo?', testo: p.oggetto || p.numero, si: 'Elimina', pericolo: true })) cambia(d => { d.preventivi = d.preventivi.filter(x => x.id !== p.id) }) } }, ic('trash'))))
  })) : vuoto('Ancora nessun preventivo. Scrivi due righe qui sopra e l\'IA prepara la bozza.'))]
}

// ── la squadra ───────────────────────────────────────────────────────────────
// La giornata del collaboratore: solo il suo, grande e semplice
function pGiornata () {
  const oggi = oggiISO(); const d = new Date(oggi + 'T12:00'); d.setDate(d.getDate() + 1); const domani = giornoISO(d)
  const ore = new Date().getHours()
  const mie = DATI.task.filter(t => !t.fatta).sort((a, b) => (a.scadenza ?? '9').localeCompare(b.scadenza ?? '9'))
  const fatteOggi = DATI.task.filter(t => t.fatta && t.fattaIl?.slice(0, 10) === oggi).length
  const tot = mie.length + fatteOggi
  const ev = g => DATI.eventi.filter(e => e.giorno === g).sort((a, b) => (a.ora ?? '').localeCompare(b.ora ?? ''))
  return [testa(`${ore < 13 ? 'Buongiorno' : ore < 18 ? 'Buon pomeriggio' : 'Buonasera'}, ${IO.nome.split(' ')[0]}`, dataBella(oggi, { weekday: 'long', day: 'numeric', month: 'long' }) + ` · squadra di ${IO.titolare}`),
    el('div', { class: 'giornata-cima' }, el('div', { class: 'anello', style: { '--pc': tot ? Math.round(fatteOggi / tot * 100) : 0 } }, el('b', { testo: `${fatteOggi}/${tot}` }), el('small', { testo: 'fatte oggi' })),
      el('div', {}, el('h2', { testo: mie.length ? `Hai ${mie.length} cose da fare` : 'Hai finito tutto' }), el('p', { class: 'piccolo', testo: 'Le task te le assegna il titolare o un responsabile. Puoi aggiungerne per te dalla pagina Le mie task.' }))),
    el('div', { class: 'due' },
      sez('Da fare', mie.length ? el('div', { class: 'elenco' }, mie.map(rigaTask)) : vuoto('Niente da fare. Ottimo lavoro.')),
      el('div', {}, sez('Oggi', ev(oggi).length ? el('div', { class: 'elenco' }, ev(oggi).map(rigaEvento)) : vuoto('Nessun appuntamento oggi.')),
        sez('Domani', ev(domani).length ? el('div', { class: 'elenco' }, ev(domani).map(rigaEvento)) : vuoto('Niente per domani.'))))]
}

// La pagina Squadra: tre modi di guardarla (Persone, Bacheca, Settimana) e, per il titolare, gli inviti e i ruoli
let vistaSquadra = 'persone'
const SQ_INVITO = { nome: '', mail: '', ruolo: 'collaboratore' }
async function aggiornaIO () { try { IO = await server('GET', '/io') } catch (e) { avviso(e.message, 'no') } disegna() }
const messaggioInvito = m => `Ciao ${m.nome}, ti ho aggiunto alla squadra di ${IO.azienda || IO.nome} su Mirion.\nApri ${location.origin + location.pathname}?codice=${m.codice}&mail=${encodeURIComponent(m.mail)} da Chrome o Edge, oppure entra con la tua mail e il codice ${m.codice}.`
function pSquadra () {
  const tit = ruolo() === 'titolare'
  const oggi = oggiISO()
  const chip = (k, t, i) => el('button', { class: 'chip', type: 'button', 'aria-pressed': String(vistaSquadra === k), onclick: () => { vistaSquadra = k; disegna() } }, ic(i), ' ', t)
  const invita = tit ? tendina(el('button', { class: 'bot', type: 'button' }, ic('user-plus'), 'Invita una persona'), chiudi => {
    const nome = el('input', { class: 'casella', placeholder: 'Nome e cognome', 'aria-label': 'Nome', value: SQ_INVITO.nome, oninput: e => { SQ_INVITO.nome = e.target.value } })
    const mail = el('input', { class: 'casella', type: 'email', placeholder: 'Mail', 'aria-label': 'Mail', value: SQ_INVITO.mail, oninput: e => { SQ_INVITO.mail = e.target.value } })
    const ruoli = el('div', { class: 'chips' })
    const chipR = () => ruoli.replaceChildren(...['responsabile', 'collaboratore'].map(r => el('button', { class: 'chip', type: 'button', 'aria-pressed': String(SQ_INVITO.ruolo === r), onclick: () => { SQ_INVITO.ruolo = r; chipR() } }, NOMI_RUOLO[r])))
    chipR()
    return [el('div', { style: { display: 'grid', gap: '8px', padding: '6px', width: 'min(320px, 80vw)' } }, nome, mail, el('span', { class: 'piccolo', testo: 'Ruolo' }), ruoli,
      el('p', { class: 'piccolo', style: { margin: 0 }, testo: SQ_INVITO.ruolo === 'responsabile' ? 'Vede tutto tranne i Conti e assegna le task.' : 'Vede solo le sue task, i suoi appuntamenti e i contatti dei clienti.' }),
      el('button', { class: 'bot', type: 'button', onclick: async () => {
        try { const r = await server('POST', '/squadra/invito', { ...SQ_INVITO }); chiudi(); Object.assign(SQ_INVITO, { nome: '', mail: '' }); await copia(messaggioInvito(r.membro)); avviso(`Invito per ${r.membro.nome} copiato: mandaglielo.`); aggiornaIO() } catch (e) { avviso(e.message, 'no') }
      } }, ic('copy'), 'Crea e copia l\'invito'))]
  }, { destra: true }) : null
  let corpo
  const gente = persone()
  const aperteDi = id => DATI.task.filter(t => !t.fatta && (t.chi ?? null) === id)
  if (vistaSquadra === 'persone') {
    const max = Math.max(1, ...gente.map(x => aperteDi(x.id).length))
    corpo = el('div', { class: 'persone' }, gente.map(x => {
      const aperte = aperteDi(x.id), scadute = aperte.filter(t => t.scadenza && t.scadenza < oggi).length
      const fatte7 = DATI.task.filter(t => t.fatta && (t.chi ?? null) === x.id && t.fattaIl && Date.now() - Date.parse(t.fattaIl) < 7 * 86400000).length
      const gestisci = tit && x.id ? tendina(el('button', { class: 'quieto', type: 'button', 'aria-label': 'Gestisci ' + x.nome }, ic('dots-three')), () => [
        ...['responsabile', 'collaboratore'].filter(r => r !== x.ruolo).map(r => ({ testo: 'Rendi ' + NOMI_RUOLO[r].toLowerCase(), icona: r === 'responsabile' ? 'arrow-up' : 'arrow-down', fai: async () => { await server('POST', '/squadra/ruolo', { id: x.id, ruolo: r }).catch(e => avviso(e.message, 'no')); aggiornaIO() } })),
        x.stato === 'pausa' ? { testo: 'Riattiva', icona: 'check', fai: async () => { await server('POST', '/squadra/stato', { id: x.id, stato: 'attivo' }); aggiornaIO() } } : { testo: 'Metti in pausa', icona: 'clock', fai: async () => { await server('POST', '/squadra/stato', { id: x.id, stato: 'pausa' }); aggiornaIO() } },
        x.codice ? { testo: 'Copia di nuovo l\'invito', icona: 'copy', fai: () => copia(messaggioInvito(x)) } : null,
        { testo: 'Togli dalla squadra', icona: 'trash', fai: async () => { if (await conferma({ titolo: `Togliere ${x.nome} dalla squadra?`, testo: 'Non entra più. Le sue task restano, da passare a qualcun altro.', si: 'Togli', pericolo: true })) { await server('POST', '/squadra/stato', { id: x.id, stato: 'rimosso' }); aggiornaIO() } } }
      ].filter(Boolean), { destra: true }) : null
      const statoTxt = x.id && tit ? (x.stato === 'invitato' ? 'invito mandato, non ancora entrato' : x.stato === 'pausa' ? 'in pausa' : x.ultimo ? 'ultimo accesso ' + new Date(x.ultimo).toLocaleString('it-IT', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '') : ''
      return el('div', { class: 'persona' + (x.stato === 'pausa' ? ' in-pausa' : '') },
        el('div', { class: 'riga', style: { 'justify-content': 'space-between', 'align-items': 'flex-start' } },
          el('div', { class: 'riga' }, avatar(x.id, false), el('div', {}, el('b', { testo: x.nome }), el('div', {}, el('span', { class: 'etichetta grado-' + x.ruolo, testo: NOMI_RUOLO[x.ruolo] })))), gestisci),
        el('div', { class: 'tre mini' }, numero('Aperte', String(aperte.length)), numero('Scadute', String(scadute)), numero('Fatte in 7 gg', String(fatte7))),
        el('div', {}, el('small', { class: 'piccolo', testo: 'Carico' }), el('div', { class: 'barretta' }, el('i', { style: { width: Math.round(aperte.length / max * 100) + '%' } }))),
        statoTxt ? el('small', { class: 'piccolo', testo: statoTxt }) : null)
    }))
  } else if (vistaSquadra === 'bacheca') {
    corpo = el('div', { class: 'bacheca' }, gente.map(x => {
      const aperte = aperteDi(x.id).sort((a, b) => (a.scadenza ?? '9').localeCompare(b.scadenza ?? '9'))
      const col = el('div', { class: 'colonna', 'data-chi': x.id ?? '' }, el('header', {}, avatar(x.id), el('b', { testo: x.nome }), el('span', { class: 'piccolo', testo: String(aperte.length) })),
        aperte.map(t => { const c = el('div', { class: 'scheda' + (t.scadenza && t.scadenza < oggi ? ' tardi' : ''), draggable: 'true' }, el('b', { testo: t.titolo }), t.scadenza ? el('small', { testo: dataBella(t.scadenza) }) : null)
          c.addEventListener('dragstart', e => { e.dataTransfer.setData('text/plain', t.id); c.classList.add('presa') }); c.addEventListener('dragend', () => c.classList.remove('presa')); return c }),
        aperte.length ? null : el('p', { class: 'vuoto', testo: 'Libero' }))
      col.addEventListener('dragover', e => { e.preventDefault(); col.classList.add('sopra-qui') })
      col.addEventListener('dragleave', () => col.classList.remove('sopra-qui'))
      col.addEventListener('drop', e => { e.preventDefault(); const tid = e.dataTransfer.getData('text/plain'); cambia(d => { const t = d.task.find(y => y.id === tid); if (t) t.chi = x.id }) })
      return col
    }))
  } else {
    if (!settimanaDa) { const d = new Date(); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); settimanaDa = giornoISO(d) }
    const giorni = [...Array(7)].map((_, i) => { const d = new Date(settimanaDa + 'T12:00'); d.setDate(d.getDate() + i); return giornoISO(d) })
    corpo = el('div', { class: 'griglia-sq', style: { '--giorni': 7 } },
      el('div', {}), giorni.map(g => el('div', { class: 'gg' + (g === oggi ? ' oggi' : ''), testo: dataBella(g, { weekday: 'short', day: 'numeric' }) })),
      gente.map(x => [el('div', { class: 'chi-sq' }, avatar(x.id), el('b', { testo: x.nome.split(' ')[0] })),
        giorni.map(g => { const ev = DATI.eventi.filter(e => e.giorno === g && (e.chi ?? null) === x.id); const tk = DATI.task.filter(t => !t.fatta && t.scadenza === g && (t.chi ?? null) === x.id)
          return el('div', { class: 'cella' + (g === oggi ? ' oggi' : '') }, ev.map(e => el('div', { class: 'ev', style: { 'border-left': `3px solid ${tinta(x.id)}` }, testo: (e.ora ? e.ora + ' ' : '') + e.titolo })), tk.map(t => el('div', { class: 'ev task', testo: t.titolo }))) })]))
  }
  return [testa('Squadra', `${gente.length} persone · ${DATI.task.filter(t => !t.fatta).length} task aperte`, el('div', { class: 'chips' }, chip('persone', 'Persone', 'squadra'), chip('bacheca', 'Bacheca', 'squares-four'), chip('settimana', 'Settimana', 'calendar-dots')), invita),
    vistaSquadra === 'bacheca' ? el('p', { class: 'piccolo', style: { margin: '0 0 10px' }, testo: 'Trascina una task da una persona all\'altra per passargliela.' }) : null,
    corpo,
    sez('Chi vede cosa', el('div', { class: 'gradi' }, ['titolare', 'responsabile', 'collaboratore'].map((r, i) => el('div', { class: 'grado', style: { '--livello': 3 - i } },
      el('div', { class: 'riga' }, el('span', { class: 'etichetta grado-' + r, testo: NOMI_RUOLO[r] }), el('span', { class: 'gradini', 'aria-hidden': 'true' }, [1, 2, 3].map(n => el('i', { class: n <= 3 - i ? 'pieno' : '' })))),
      el('small', { class: 'piccolo', testo: { titolare: 'Tutto: conti, squadra, inviti e ruoli.', responsabile: 'Tutto tranne i Conti. Assegna le task, usa le card IA del lavoro.', collaboratore: 'Solo le sue task, i suoi appuntamenti e i contatti dei clienti.' }[r] }),
      el('div', { class: 'pagine-viste' }, PAGINE.map(x => el('span', { class: VEDE[r].includes(x.id) ? 'si' : 'no', title: x.nome }, ic(x.icona))))))))]
}

// Note
let VISTA_NOTE = 'note'
function pNote () {
  const vista = ruolo() === 'titolare' ? VISTA_NOTE : 'note'
  const scegli = ruolo() === 'titolare' ? el('div', { class: 'chips' }, [['note', 'Note'], ['diario', 'Diario']].map(([k, n]) => el('button', { class: 'chip', type: 'button', 'aria-pressed': String(vista === k), onclick: () => { VISTA_NOTE = k; disegna() } }, n))) : null
  if (vista === 'diario') return [testa('Note', `${(DATI.diario ?? []).length} righe nel Diario · si scrive da solo`, scegli), vistaDiario({ el, vuoto, dataBella, nomeChi, conSquadra }, DATI.diario)]
  const scelta = location.hash.split('?')[1]
  const nota = DATI.note.find(n => n.id === scelta) ?? DATI.note.slice().sort((a, b) => b.modificata.localeCompare(a.modificata))[0] ?? null
  const nuova = () => { const n = { id: id(), titolo: '', testo: '', modificata: new Date().toISOString(), da: ioId(), condivisa: ruolo() === 'titolare' ? undefined : 'privata' }; cambia(d => d.note.unshift(n)); location.hash = 'note?' + n.id }
  const mia = n => (n.da ?? null) === ioId()
  let timer
  const scrivi = (campo, v) => { const n = DATI.note.find(x => x.id === nota.id); n[campo] = v; n.modificata = new Date().toISOString(); clearTimeout(timer); timer = setTimeout(salva, 300) }
  const lista = DATI.note.slice().sort((a, b) => b.modificata.localeCompare(a.modificata))
  return [testa('Note', `${DATI.note.length} note`, scegli, el('button', { class: 'bot', type: 'button', onclick: nuova }, ic('plus'), 'Nuova nota')),
    el('div', { class: 'note' },
      el('div', { class: 'note-lista' }, lista.length ? lista.map(n => el('button', { type: 'button', 'aria-current': String(n.id === nota?.id), onclick: () => { location.hash = 'note?' + n.id } }, el('b', { testo: n.titolo || 'Senza titolo' }), el('small', {}, dataBella(n.modificata.slice(0, 10)), mia(n) ? '' : ' · da ' + nomeChi(n.da ?? null), n.condivisa && n.condivisa !== 'privata' ? el('span', { class: 'segno-condivisa' }, ic('squadra')) : null, (n.allegati ?? []).length ? el('span', { class: 'segno-condivisa' }, ic('paperclip')) : null))) : vuoto('Nessuna nota.')),
      nota ? el('div', { style: { display: 'grid', gap: '10px', 'align-content': 'start' } },
        el('input', { class: 'casella', placeholder: 'Titolo', value: nota.titolo, 'aria-label': 'Titolo', style: { 'font-weight': '800', 'font-size': '18px' }, oninput: e => scrivi('titolo', e.target.value), onchange: disegna }),
        el('div', { class: 'riga', style: { 'justify-content': 'space-between' } }, el('span', { class: 'piccolo' }, mia(nota) ? 'La tua nota' : 'Scritta da ' + nomeChi(nota.da ?? null)), mia(nota) || ruolo() === 'titolare' ? sceltaCondivisa(nota) : el('span', { class: 'etichetta', style: { background: 'var(--vetro2)' } }, ic(CONDIVISA(nota)[1]), ' ', CONDIVISA(nota)[0])),
        el('textarea', { class: 'casella', placeholder: 'Scrivi qui…', 'aria-label': 'Testo', style: { 'min-height': '40vh' }, oninput: e => scrivi('testo', e.target.value) }, nota.testo),
        allegatiNota(nota),
        !mia(nota) && ruolo() !== 'titolare' ? null : el('div', { class: 'riga', style: { 'justify-content': 'flex-end' } }, el('button', { class: 'quieto pericolo', type: 'button', onclick: async () => { if (await conferma({ titolo: 'Eliminare la nota?', testo: nota.titolo || 'Senza titolo', si: 'Elimina', pericolo: true })) { cambia(d => { d.note = d.note.filter(y => y.id !== nota.id) }); location.hash = 'note' } } }, ic('trash'), 'Elimina')))
        : vuoto(DATI.note.length ? 'Scegli una nota a sinistra.' : 'Crea la prima nota.'))]
}

// ── Le schede che si aprono sopra la pagina (Marco, 28-11): il profilo di una persona toccando il suo avatar, la task, l'appuntamento
// e il preventivo, ognuno con il suo storico. Si chiudono con la X, toccando fuori o con Esc.
let SCHEDA = null
const apri = (tipo, id) => { SCHEDA = { tipo, id }; disegna() }
const chiudiScheda = () => { SCHEDA = null; disegna() }
addEventListener('keydown', e => { if (e.key === 'Escape' && SCHEDA && !document.querySelector('.tendina, .velo:not(.scheda-velo)')) chiudiScheda() })
function schedaAperta () {
  if (!SCHEDA) return null
  const f = { persona: schedaPersona, task: schedaTask, evento: schedaEvento, preventivo: schedaPreventivo, simfile: schedaFileSim }[SCHEDA.tipo]
  const corpo = f?.(SCHEDA.id); if (!corpo) { SCHEDA = null; return null }
  return el('div', { class: 'velo scheda-velo', onclick: e => { if (e.target.classList.contains('scheda-velo')) chiudiScheda() } },
    el('div', { class: 'card scheda', role: 'dialog', 'aria-modal': 'true' }, el('button', { class: 'quieto chiudi-scheda', type: 'button', 'aria-label': 'Chiudi', onclick: chiudiScheda }, ic('x')), corpo))
}
// lo storico: chi ha fatto cosa e quando (le cose di prima hanno almeno «creata» e «fatta», ricavate dalle date)
const ioId = () => IO?.io ?? null
function segna (x, cosa) { (x.storia ??= []).push({ quando: new Date().toISOString(), chi: ioId(), cosa }); if (x.storia.length > 40) x.storia.splice(0, x.storia.length - 40) }
function storiaDi (x) {
  const s = [...(x.storia ?? [])]
  if ((x.creata || x.creato) && !s.some(v => /^(creat|aggiunt)/.test(v.cosa))) s.push({ quando: x.creata || x.creato, chi: x.da ?? null, cosa: 'l\'ha creata' })
  if (x.fatta && x.fattaIl && !s.some(v => v.cosa === 'l\'ha fatta')) s.push({ quando: x.fattaIl, chi: x.chi ?? null, cosa: 'l\'ha fatta' })
  return s.sort((a, b) => b.quando.localeCompare(a.quando))
}
function quandoBello (iso) {
  if (!iso) return ''
  const d = new Date(iso), g = giornoISO(d), oggi = oggiISO(), ieri = giornoISO(new Date(Date.now() - 864e5))
  const ora = iso.length > 10 ? ' alle ' + d.toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' }) : ''
  return (g === oggi ? 'oggi' : g === ieri ? 'ieri' : dataBella(g)) + ora
}
const elencoStoria = x => { const s = storiaDi(x); return s.length ? el('div', { class: 'storia' }, s.map(v => el('div', { class: 'storia-voce' }, avatar(v.chi, true, false), el('div', {}, el('b', { testo: nomeChi(v.chi) }), ' ', v.cosa, el('small', { testo: quandoBello(v.quando) }))))) : vuoto('Ancora niente.') }
const rigaMini = (icona, titolo, sotto, fai, extra) => el('button', { class: 'voce-mini', type: 'button', onclick: fai }, el('div', { class: 'icona-tonda' }, ic(icona)), el('div', { class: 'testo' }, el('b', { testo: titolo }), sotto ? el('small', { testo: sotto }) : null), extra ?? null)

// il profilo: cosa sta facendo, i prossimi appuntamenti, cosa ha fatto e le ultime cose che ha toccato
function schedaPersona (k) {
  const chi = k === 'titolare' ? null : k
  const p = persone().find(x => x.id === chi) ?? (chi === ioId() ? { id: chi, nome: IO.nome, ruolo: IO.ruolo } : null); if (!p) return null
  const oggi = oggiISO(), setteFa = giornoISO(new Date(Date.now() - 7 * 864e5))
  const sue = DATI.task.filter(t => (t.chi ?? null) === chi)
  const aperte = sue.filter(t => !t.fatta).sort((a, b) => (a.scadenza ?? '9').localeCompare(b.scadenza ?? '9'))
  const fatte = sue.filter(t => t.fatta).sort((a, b) => (b.fattaIl ?? '').localeCompare(a.fattaIl ?? ''))
  const ev = DATI.eventi.filter(e => (e.chi ?? null) === chi && e.giorno >= oggi).sort((a, b) => (a.giorno + (a.ora ?? '')).localeCompare(b.giorno + (b.ora ?? ''))).slice(0, 5)
  const ritardo = aperte.filter(t => t.scadenza && t.scadenza < oggi).length
  const recente = [...DATI.task.map(x => ['task', x]), ...DATI.eventi.map(x => ['evento', x])].flatMap(([tipo, x]) => storiaDi(x).filter(v => (v.chi ?? null) === chi).map(v => ({ ...v, tipo, x }))).sort((a, b) => b.quando.localeCompare(a.quando)).slice(0, 8)
  const m = (IO?.squadra ?? []).find(x => x.id === chi)
  return [el('div', { class: 'profilo-cima' }, el('span', { class: 'avatar grande', style: { background: tinta(chi) }, testo: iniziali(p.nome) }),
      el('div', {}, el('h2', { testo: p.nome }), el('div', { class: 'riga', style: { gap: '8px' } }, el('span', { class: 'etichetta grado-' + p.ruolo, testo: NOMI_RUOLO[p.ruolo] }), m?.stato === 'pausa' ? el('span', { class: 'etichetta att', testo: 'in pausa' }) : null, m?.ultimo ? el('small', { class: 'piccolo', testo: 'ultimo accesso ' + quandoBello(m.ultimo) }) : null))),
    el('div', { class: 'tre' }, numero('Da fare', String(aperte.length)), numero('Fatte in 7 giorni', String(fatte.filter(t => (t.fattaIl ?? '') >= setteFa).length)), numero('In ritardo', String(ritardo))),
    sez('Sta facendo', aperte.length ? el('div', { class: 'elenco' }, aperte.slice(0, 8).map(t => rigaMini('check-square', t.titolo, t.scadenza ? (t.scadenza < oggi ? 'scaduta · ' : 'entro ') + dataBella(t.scadenza) : 'senza scadenza', () => apri('task', t.id)))) : vuoto('Niente da fare adesso.')),
    ev.length ? sez('Prossimi appuntamenti', el('div', { class: 'elenco' }, ev.map(e => rigaMini('calendar-dots', e.titolo, [e.giorno === oggi ? 'oggi' : dataBella(e.giorno), e.ora, e.luogo].filter(Boolean).join(' · '), () => apri('evento', e.id))))) : null,
    sez('Ha fatto', fatte.length ? el('div', { class: 'elenco' }, fatte.slice(0, 6).map(t => rigaMini('check', t.titolo, t.fattaIl ? 'fatta ' + quandoBello(t.fattaIl) : 'fatta', () => apri('task', t.id)))) : vuoto('Ancora nessuna task fatta.')),
    recente.length ? sez('Ultime cose', el('div', { class: 'storia' }, recente.map(v => el('div', { class: 'storia-voce' }, el('div', { class: 'icona-tonda piccola' }, ic(v.tipo === 'task' ? 'check-square' : 'calendar-dots')), el('div', {}, v.cosa + ' ', el('a', { href: '#', onclick: e => { e.preventDefault(); apri(v.tipo, v.x.id) }, testo: '«' + v.x.titolo + '»' }), el('small', { testo: quandoBello(v.quando) })))))) : null]
}

// la task aperta: titolo, scadenza, a chi è, le note e lo storico
function schedaTask (tid) {
  const t = DATI.task.find(x => x.id === tid); if (!t) return null
  const puo = ruolo() !== 'collaboratore' || t.chi === ioId()
  let timer; const tieniTask = (fn) => { fn(DATI.task.find(x => x.id === tid)); clearTimeout(timer); timer = setTimeout(salva, 400) }
  const conStoria = (fn, cosa) => cambia(d => { const x = d.task.find(y => y.id === tid); fn(x); segna(x, cosa) })
  return [el('div', { class: 'scheda-cima' }, el('button', { class: 'spunta grande', type: 'button', role: 'checkbox', 'aria-checked': String(Boolean(t.fatta)), 'aria-label': 'Fatta', disabled: !puo, onclick: () => conStoria(x => { x.fatta = !x.fatta; x.fattaIl = x.fatta ? new Date().toISOString() : null }, t.fatta ? 'l\'ha riaperta' : 'l\'ha fatta') }, t.fatta ? ic('check') : null),
      el('div', { style: { flex: 1, 'min-width': 0 } }, el('span', { class: 'sopra', testo: t.fatta ? 'Task fatta' : 'Task' }), el('input', { class: 'casella titolo-scheda', value: t.titolo, disabled: !puo, 'aria-label': 'Titolo', oninput: e => tieniTask(x => { x.titolo = e.target.value }), onchange: () => conStoria(() => {}, 'ha cambiato il titolo') }))),
    el('div', { class: 'scheda-campi' },
      el('label', { class: 'campo' }, el('span', { testo: 'Scadenza' }), el('input', { class: 'casella', type: 'date', value: t.scadenza ?? '', disabled: !puo, onchange: e => conStoria(x => { x.scadenza = e.target.value || null }, e.target.value ? 'ha messo la scadenza a ' + dataBella(e.target.value) : 'ha tolto la scadenza') })),
      el('div', { class: 'campo' }, el('span', { testo: 'È di' }), conSquadra() ? sceltaChi(t.chi ?? null, x => conStoria(y => { y.chi = x }, 'l\'ha passata a ' + nomeChi(x))) : el('div', { class: 'riga', style: { gap: '8px' } }, avatar(t.chi ?? null), nomeChi(t.chi ?? null))),
      el('div', { class: 'campo' }, el('span', { testo: 'L\'ha creata' }), el('div', { class: 'riga', style: { gap: '8px' } }, avatar(t.da ?? null), el('span', { testo: `${nomeChi(t.da ?? null)}${t.creata ? ', ' + quandoBello(t.creata) : ''}` })))),
    puoFaiIA(t) ? (bottoneFaiIA(t) ?? cartaFaiIA(t)) : null,
    el('label', { class: 'campo' }, el('span', { testo: 'Note' }), el('textarea', { class: 'casella', disabled: !puo, placeholder: 'Dettagli, materiali, cosa serve…', oninput: e => tieniTask(x => { x.note = e.target.value }), onchange: () => conStoria(() => {}, 'ha scritto nelle note') }, t.note ?? '')),
    sez('Storico', elencoStoria(t))]
}
function schedaEvento (eid) {
  const e = DATI.eventi.find(x => x.id === eid); if (!e) return null
  const puo = ruolo() !== 'collaboratore'
  let timer; const tieniEv = fn => { fn(DATI.eventi.find(x => x.id === eid)); clearTimeout(timer); timer = setTimeout(salva, 400) }
  const conStoria = (fn, cosa) => cambia(d => { const x = d.eventi.find(y => y.id === eid); fn(x); segna(x, cosa) })
  return [el('div', { class: 'scheda-cima' }, el('div', { class: 'icona-tonda' }, ic('calendar-dots')),
      el('div', { style: { flex: 1, 'min-width': 0 } }, el('span', { class: 'sopra', testo: 'Appuntamento' }), el('input', { class: 'casella titolo-scheda', value: e.titolo, disabled: !puo, 'aria-label': 'Titolo', oninput: v => tieniEv(x => { x.titolo = v.target.value }), onchange: () => conStoria(() => {}, 'ha cambiato il titolo') }))),
    el('div', { class: 'scheda-campi' },
      el('label', { class: 'campo' }, el('span', { testo: 'Giorno' }), el('input', { class: 'casella', type: 'date', value: e.giorno, disabled: !puo, onchange: v => v.target.value && conStoria(x => { x.giorno = v.target.value }, 'l\'ha spostato a ' + dataBella(v.target.value)) })),
      el('label', { class: 'campo' }, el('span', { testo: 'Ora' }), el('input', { class: 'casella', type: 'time', value: e.ora ?? '', disabled: !puo, onchange: v => conStoria(x => { x.ora = v.target.value || null }, v.target.value ? 'ha messo l\'ora alle ' + v.target.value : 'l\'ha messo tutto il giorno') })),
      el('div', { class: 'campo' }, el('span', { testo: 'Chi ci va' }), conSquadra() ? sceltaChi(e.chi ?? null, x => conStoria(y => { y.chi = x }, 'l\'ha passato a ' + nomeChi(x))) : el('div', { class: 'riga', style: { gap: '8px' } }, avatar(e.chi ?? null), nomeChi(e.chi ?? null)))),
    el('label', { class: 'campo' }, el('span', { testo: 'Dove' }), el('input', { class: 'casella', value: e.luogo ?? '', disabled: !puo, oninput: v => tieniEv(x => { x.luogo = v.target.value || null }), onchange: () => conStoria(() => {}, 'ha cambiato il luogo') })),
    el('label', { class: 'campo' }, el('span', { testo: 'Note' }), el('textarea', { class: 'casella', placeholder: 'Cosa portare, a chi chiedere…', disabled: ruolo() === 'collaboratore' && e.chi !== ioId(), oninput: v => tieniEv(x => { x.note = v.target.value }), onchange: () => conStoria(() => {}, 'ha scritto nelle note') }, e.note ?? '')),
    sez('Storico', elencoStoria(e))]
}

// il preventivo aperto: voci, prezzi presi dal Cervello, file collegati (riconosciuti dall'IA) e storico
const TIPI_FILE = { richiesta: ['Richiesta', 'messaggio'], foto: ['Foto', 'device-mobile'], preventivo: ['Preventivo', 'preventivo'], contratto: ['Contratto', 'file'], fattura: ['Fattura', 'conti'], capitolato: ['Capitolato', 'notebook'], documento: ['Documento', 'file'] }
const cartellaPv = p => `Preventivi/${String(p.numero || p.id).replace(/[^\w-]+/g, '-')}`
async function scaricaPercorso (percorso, nome) {
  try { const blob = await (await server('GET', '/file/scarica?percorso=' + encodeURIComponent(percorso), undefined, { grezzo: true })).blob(); const u = URL.createObjectURL(blob); const a = el('a', { href: u, download: nome }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 10000) } catch (e) { avviso(e.message, 'no') }
}
async function allegaAlPreventivo (pid, files) {
  const p = DATI.preventivi.find(x => x.id === pid); if (!p || !files?.length) return
  const caricati = []
  for (const f of files) {
    if (f.size > 10 * 1024 * 1024) { avviso(`«${f.name}» supera 10 MB.`, 'no'); continue }
    const percorso = `${cartellaPv(p)}/${f.name}`
    try { await server('POST', '/file/carica?percorso=' + encodeURIComponent(percorso), f); caricati.push({ nome: f.name, percorso, byte: f.size }) } catch (e) { avviso(e.message, 'no') }
  }
  if (!caricati.length) return
  let tipi = {}
  try { const r = await chiediIA('collega-file', { file: caricati.map(x => x.nome), preventivi: [{ id: p.id, numero: p.numero, oggetto: p.oggetto, cliente: DATI.clienti.find(c => c.id === p.cliente)?.nome }] }); tipi = Object.fromEntries(r.collegamenti.map(c => [c.file, c.tipo])) } catch {}
  cambia(d => { const x = d.preventivi.find(y => y.id === pid); for (const f of caricati) { (x.file ??= []).push({ ...f, tipo: tipi[f.nome] ?? 'documento', quando: new Date().toISOString() }); segna(x, `ha allegato «${f.nome}» (${(TIPI_FILE[tipi[f.nome]] ?? TIPI_FILE.documento)[0].toLowerCase()})`) } })
  avviso(caricati.length === 1 ? 'File allegato: l\'IA l\'ha riconosciuto.' : `${caricati.length} file allegati.`)
}
function schedaPreventivo (pid) {
  const p = DATI.preventivi.find(x => x.id === pid); if (!p) return null
  const [nomeStato, cls] = STATI_PV[p.stato] ?? STATI_PV.bozza
  const cli = DATI.clienti.find(c => c.id === p.cliente)
  const servizi = CERVELLO_ON() ? DATI.cervello?.servizi ?? [] : []
  const dalCervello = v => servizi.find(s => s.nome && v.descrizione.toLowerCase().includes(s.nome.toLowerCase().split(' ')[0]))
  const scegli = el('input', { type: 'file', multiple: true, hidden: true, accept: 'image/*,.pdf,.doc,.docx,.xls,.xlsx,.txt,.csv', onchange: e => allegaAlPreventivo(pid, [...e.target.files]) })
  return [el('div', { class: 'scheda-cima' }, el('div', { class: 'icona-tonda' }, ic('preventivo')),
      el('div', { style: { flex: 1, 'min-width': 0 } }, el('span', { class: 'sopra', testo: `Preventivo n. ${p.numero} · ${dataBella(p.giorno)}` }), el('h2', { testo: p.oggetto || 'Senza oggetto' }),
        el('div', { class: 'riga', style: { gap: '8px', 'margin-top': '4px' } }, el('span', { class: 'etichetta ' + cls, testo: nomeStato }), cli ? el('span', { class: 'piccolo', testo: cli.nome }) : null, el('b', { class: 'totale-pv', testo: euro(totalePv(p)) })))),
    el('div', { class: 'riga' }, el('button', { class: 'bot', type: 'button', onclick: () => { PV.aperto = p.id; PV.nuovo = null; SCHEDA = null; location.hash = 'preventivi'; disegna(); window.scrollTo({ top: 0, behavior: 'smooth' }) } }, ic('pencil-simple'), 'Modifica'),
      el('button', { class: 'quieto', type: 'button', onclick: () => copia(testoPv(p)) }, ic('copy'), 'Copia il testo'),
      tendina(el('button', { class: 'quieto', type: 'button' }, 'Cambia stato', ic('caret-down')), () => Object.entries(STATI_PV).map(([k, [t]]) => ({ testo: t, scelta: k === p.stato, fai: () => cambia(d => { const x = d.preventivi.find(y => y.id === pid); x.stato = k; segna(x, 'l\'ha segnato ' + t.toLowerCase()) }) })))),
    sez('Voci', el('div', { class: 'elenco' }, p.voci.map(v => el('div', { class: 'voce-riga' }, el('div', { class: 'testo' }, el('b', { testo: v.descrizione || '—' }), el('small', { testo: `${String(v.quantita).replace('.', ',')} ${v.unita || ''} × ${euro(v.prezzo)}` })),
      dalCervello(v) ? el('span', { class: 'etichetta', title: 'Prezzo del tuo Cervello: ' + euro(dalCervello(v).prezzo), style: { background: 'var(--vetro2)' } }, ic('cervello'), ' ', Number(dalCervello(v).prezzo) === Number(v.prezzo) ? 'dal Cervello' : 'Cervello: ' + euro(dalCervello(v).prezzo)) : null,
      el('span', { class: 'importo', testo: euro(v.quantita * v.prezzo) })))),
      p.note ? el('p', { class: 'piccolo', style: { margin: '8px 0 0' }, testo: p.note }) : null),
    sez('File collegati', scegli,
      (p.file ?? []).length ? el('div', { class: 'elenco' }, p.file.map(f => { const [t, i] = TIPI_FILE[f.tipo] ?? TIPI_FILE.documento; return rigaMini(i, f.nome, `${t} · ${quandoBello(f.quando)}`, () => scaricaPercorso(f.percorso, f.nome), el('span', { class: 'etichetta', style: { background: 'var(--vetro2)' }, testo: t })) })) : vuoto('Nessun file. Allega la richiesta, le foto del sopralluogo, il preventivo firmato: l\'IA riconosce cosa sono.'),
      el('div', { class: 'riga', style: { 'margin-top': '10px' } }, el('button', { class: 'quieto', type: 'button', onclick: () => scegli.click() }, ic('upload-simple'), 'Allega file o foto'))),
    sez('Storico', elencoStoria({ ...p, creata: p.giorno + 'T09:00:00.000Z', storia: p.storia }))]
}
// «Collega i file» nei Preventivi: l'IA guarda i file sparsi nello spazio di Mirion e propone a quale preventivo vanno
const CF = { attesa: false, proposte: null }
async function collegaFileIA () {
  CF.attesa = true; disegna()
  try {
    const r0 = await server('GET', '/file?cartella=')
    const nomi = r0.voci.filter(v => v.tipo === 'file').map(v => v.nome)
    if (!nomi.length) { CF.attesa = false; disegna(); return avviso('Nello spazio dei File non ci sono file sparsi da collegare.') }
    const r = await chiediIA('collega-file', { file: nomi, preventivi: DATI.preventivi.map(p => ({ id: p.id, numero: p.numero, oggetto: p.oggetto, cliente: DATI.clienti.find(c => c.id === p.cliente)?.nome })) })
    CF.proposte = r.collegamenti.filter(c => c.preventivo).map(c => ({ ...c, si: true }))
    if (!CF.proposte.length) { CF.proposte = null; avviso('Non ho trovato file che vanno con i tuoi preventivi.') }
  } catch (e) { avviso(e.message, 'no') }
  CF.attesa = false; disegna()
}
async function applicaCollegaFile () {
  const scelte = CF.proposte.filter(c => c.si); let fatti = 0
  for (const c of scelte) {
    const p = DATI.preventivi.find(x => x.id === c.preventivo); const a = `${cartellaPv(p)}/${c.file}`
    try { await server('POST', '/file/sposta', { da: c.file, a }); const x = DATI.preventivi.find(y => y.id === p.id); (x.file ??= []).push({ nome: c.file, percorso: a, tipo: c.tipo, quando: new Date().toISOString() }); segna(x, `ha collegato «${c.file}» (${(TIPI_FILE[c.tipo] ?? TIPI_FILE.documento)[0].toLowerCase()}, con l'IA)`); fatti++ } catch (e) { avviso(`«${c.file}»: ${e.message}`, 'no') }
  }
  salva(); CF.proposte = null; avviso(`Collegati ${fatti} file ai preventivi.`); disegna()
}
function cartaCollegaFile () {
  if (CF.attesa) return cartaIA('Collega i file', null, attesaIA('L\'IA guarda i nomi dei file e i tuoi preventivi…'))
  if (!CF.proposte) return null
  return cartaIA('Collega i file ai preventivi', () => { CF.proposte = null; disegna() },
    el('p', { class: 'piccolo', style: { margin: '0 0 8px' }, testo: 'Ogni file va nella cartella del suo preventivo e compare nella sua scheda. Togli la spunta a quello che non vuoi.' }),
    CF.proposte.map(c => { const p = DATI.preventivi.find(x => x.id === c.preventivo); const [t, i] = TIPI_FILE[c.tipo] ?? TIPI_FILE.documento
      return el('div', { class: 'proposta inc' }, el('button', { class: 'spunta', type: 'button', role: 'checkbox', 'aria-checked': String(c.si), 'aria-label': 'Collega', onclick: () => { c.si = !c.si; disegna() } }, c.si ? ic('check') : null),
        el('div', {}, el('div', { class: 'riga', style: { gap: '8px' } }, el('span', { class: 'casella-dest' }, ic(i), t), el('b', { testo: c.file })), el('small', { class: 'piccolo', testo: `→ ${p.oggetto || 'preventivo ' + p.numero} · ${c.perche}` }))) }),
    el('div', { class: 'riga', style: { 'justify-content': 'flex-end', 'margin-top': '12px' } }, el('button', { class: 'bot', type: 'button', disabled: !CF.proposte.some(c => c.si), onclick: applicaCollegaFile }, ic('check'), `Collega ${CF.proposte.filter(c => c.si).length} file`)), usoIA())
}

// ── la banca: l'estratto conto esportato dall'home banking (CSV) aggiorna i Conti; si ricarica quando si vuole e prende solo il nuovo
const numeroBanca = s => { let t = String(s ?? '').replace(/[€\s]/g, ''); if (!t) return 0; if (/,\d{1,2}$/.test(t)) t = t.replace(/\./g, '').replace(',', '.'); else t = t.replace(/,/g, ''); return Number(t) || 0 }
const dataBanca = s => { const t = String(s ?? '').trim(); const m = t.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{2,4})/); if (m) return `${m[3].length === 2 ? '20' + m[3] : m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`; return /^\d{4}-\d{2}-\d{2}/.test(t) ? t.slice(0, 10) : null }
function importaBanca (testo, nomeFile = 'estratto conto') {
  const righe = leggiCSV(testo.replace(/^﻿/, ''))
  const iTesta = righe.findIndex(r => r.some(c => /^data/i.test(c.trim())))
  if (iTesta < 0) return avviso('Non trovo la colonna «Data»: è l\'esportazione dei movimenti in CSV?', 'no')
  const h = righe[iTesta].map(x => x.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim())
  const col = (...n) => h.findIndex(x => n.some(y => x.startsWith(y)))
  const iData = col('data contabile', 'data operazione', 'data'), iDesc = col('descrizione', 'causale', 'operazione', 'dettagli', 'motivo')
  const iImp = col('importo', 'ammontare'), iDare = col('dare', 'addebiti', 'uscite', 'addebito'), iAvere = col('avere', 'accrediti', 'entrate', 'accredito')
  if (iImp < 0 && iDare < 0 && iAvere < 0) return avviso('Non trovo la colonna dell\'importo (Importo, oppure Dare e Avere).', 'no')
  let nuovi = 0, segnati = 0, gia = 0
  cambia(d => {
    for (const r of righe.slice(iTesta + 1)) {
      const giorno = dataBanca(r[iData]); if (!giorno) continue
      const imp = iImp >= 0 ? numeroBanca(r[iImp]) : numeroBanca(r[iAvere]) - Math.abs(numeroBanca(r[iDare]))
      if (!imp) continue
      const descrizione = String(r[iDesc] ?? '').trim().replace(/\s+/g, ' ').slice(0, 160)
      const chiave = `${giorno}|${imp.toFixed(2)}|${descrizione.toLowerCase()}`
      if (d.movimenti.some(m => m.banca === chiave)) { gia++; continue }
      if (imp > 0) {
        // un pagamento che arriva: se c'è una fattura da incassare con lo stesso importo (meglio se il nome del cliente è nella causale), la segna incassata
        const aperte = d.movimenti.filter(m => m.tipo === 'entrata' && !m.incassato && Math.abs(m.importo - imp) < 0.01)
        const nome = m => (d.clienti.find(c => c.id === m.cliente)?.nome ?? '').toLowerCase().split(/\s+/).filter(w => w.length > 3)
        const m = aperte.find(x => nome(x).some(w => descrizione.toLowerCase().includes(w))) ?? (aperte.length === 1 ? aperte[0] : null)
        if (m && (d.regole?.banca ?? true)) { m.incassato = true; m.incassatoIl = giorno; m.banca = chiave; segnati++; continue }
      }
      d.movimenti.push({ id: id(), tipo: imp > 0 ? 'entrata' : 'uscita', importo: Math.round(Math.abs(imp) * 100) / 100, descrizione, giorno, cliente: null, incassato: true, banca: chiave })
      nuovi++
    }
    d.banca = { ultimo: new Date().toISOString(), file: nomeFile, nuovi, segnati, gia }
  })
  avviso(`Estratto conto letto: ${nuovi} movimenti nuovi, ${segnati} fatture segnate incassate${gia ? `, ${gia} già presenti` : ''}.`)
}
function esempioBanca () {
  const g = n => { const d = new Date(Date.now() - n * 864e5); return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}` }
  return `Data contabile;Data valuta;Descrizione;Importo\n${g(1)};${g(1)};BONIFICO A VOSTRO FAVORE DA FAMIGLIA BIANCHI SALDO FATT 38;480,00\n${g(1)};${g(1)};PAGAMENTO POS EDILNORD SRL BERGAMO;-85,40\n${g(2)};${g(2)};BONIFICO DA NERI GIULIA CONSULENZA COLORI;650,00\n${g(3)};${g(3)};ADDEBITO SDD TELEFONIA MOBILE;-29,90\n${g(4)};${g(4)};BONIFICO DA COLOMBO ANNA ACCONTO TINTEGGIATURA;200,00\n${g(5)};${g(5)};CARBURANTE DISTRIBUTORE A4;-62,00`
}
function cartaBanca () {
  const b = DATI.banca
  const scegli = el('input', { type: 'file', accept: '.csv,text/csv,.txt', hidden: true, onchange: async e => { const f = e.target.files[0]; if (f) importaBanca(await f.text(), f.name) } })
  return el('div', { class: 'banca' }, scegli, el('div', { class: 'icona-tonda' }, ic('conti')),
    el('div', { class: 'testo' }, el('b', { testo: 'La tua banca' }),
      el('small', { testo: b ? `Ultimo estratto conto ${quandoBello(b.ultimo)}: ${b.nuovi} movimenti nuovi, ${b.segnati} fatture segnate incassate.` : 'Scarica i movimenti dall\'home banking (CSV, o Excel salvato come CSV) e caricali qui: Mirion aggiunge solo quelli nuovi e segna incassate le fatture pagate. Rifallo quando vuoi e si aggiorna.' })),
    el('div', { class: 'riga', style: { gap: '6px' } }, el('button', { class: b ? 'quieto' : 'bot', type: 'button', onclick: () => scegli.click() }, ic('upload-simple'), b ? 'Aggiorna' : 'Carica l\'estratto conto'), PROVA ? el('button', { class: 'quieto', type: 'button', onclick: () => importaBanca(esempioBanca(), 'esempio banca.csv') }, 'Esempio') : null))
}

// ── note condivise e allegati
const CONDIVISA = n => n.condivisa === 'squadra' ? ['Squadra', 'squadra'] : n.condivisa === 'privata' ? ['Solo io', 'lock'] : n.condivisa === 'titolare' ? [nomeChi(null), 'users-three'] : n.condivisa ? [nomeChi(n.condivisa), 'users-three'] : [ruolo() === 'collaboratore' ? 'Con te' : 'Titolare e responsabili', 'users-three']
function sceltaCondivisa (n) {
  const tutti = persone().filter(x => (x.id ?? null) !== ioId() && !(x.id == null && ruolo() === 'titolare'))
  const cambiaC = (k, testo) => cambia(d => { const x = d.note.find(y => y.id === n.id); x.condivisa = k; x.modificata = new Date().toISOString(); avviso(testo) })
  const [t, i] = CONDIVISA(n)
  return tendina(el('button', { class: 'quieto', type: 'button' }, ic(i), t, ic('caret-down')), () => [
    { testo: 'Solo io', icona: 'lock', scelta: n.condivisa === 'privata', fai: () => cambiaC('privata', 'Ora la nota la vedi solo tu.') },
    { testo: 'Tutta la squadra', icona: 'squadra', scelta: n.condivisa === 'squadra', fai: () => cambiaC('squadra', 'Nota condivisa con tutta la squadra.') },
    ...tutti.map(x => ({ testo: 'Solo con ' + x.nome, icona: 'users-three', scelta: n.condivisa === (x.id ?? 'titolare'), fai: () => cambiaC(x.id ?? 'titolare', 'Nota condivisa con ' + x.nome + '.') }))], { destra: true })
}
const ANTEPRIME = new Map()
async function anteprima (percorso, img) { try { if (!ANTEPRIME.has(percorso)) ANTEPRIME.set(percorso, URL.createObjectURL(await (await server('GET', '/file/scarica?percorso=' + encodeURIComponent(percorso), undefined, { grezzo: true })).blob())); img.src = ANTEPRIME.get(percorso) } catch { img.remove() } }
async function allegaAllaNota (nid, files) {
  for (const f of files) {
    if (f.size > 10 * 1024 * 1024) { avviso(`«${f.name}» supera 10 MB.`, 'no'); continue }
    const nome = f.name.replace(/[\\/:*?"<>|]+/g, '-') || 'foto.jpg'; const percorso = `Note/${nid}/${nome}`
    try { await server('POST', '/file/carica?percorso=' + encodeURIComponent(percorso), f); cambia(d => { const x = d.note.find(y => y.id === nid); (x.allegati ??= []).push({ nome, percorso, tipo: f.type, byte: f.size }); x.modificata = new Date().toISOString() }) } catch (e) { avviso(e.message, 'no') }
  }
}
function allegatiNota (n) {
  const scegli = el('input', { type: 'file', multiple: true, hidden: true, accept: 'image/*,.pdf,.doc,.docx,.xls,.xlsx,.txt', onchange: e => allegaAllaNota(n.id, [...e.target.files]) })
  return el('div', { class: 'allegati' }, scegli,
    (n.allegati ?? []).map(a => /^image\//.test(a.tipo) || /\.(jpe?g|png|webp|gif|heic)$/i.test(a.nome)
      ? el('button', { class: 'allegato foto', type: 'button', title: a.nome, onclick: () => scaricaPercorso(a.percorso, a.nome) }, (() => { const img = el('img', { alt: a.nome }); anteprima(a.percorso, img); return img })(), el('small', { testo: a.nome }))
      : el('button', { class: 'allegato', type: 'button', onclick: () => scaricaPercorso(a.percorso, a.nome) }, ic('file'), el('small', { testo: a.nome }))),
    el('button', { class: 'allegato aggiungi', type: 'button', onclick: () => scegli.click() }, ic('paperclip'), el('small', { testo: 'Allega file o foto' })))
}

// ── Automatico (Marco, 28-11: «rendere tutto più automatizzato possibile»): regole «se… allora» scelte da una lista, la casella unica,
// i calendari collegati e il riassunto del lunedì. Mirion PROPONE in Oggi e il titolare approva: niente si fa da solo.
const REGOLE = [
  { id: 'pv-accettato', icona: 'preventivo', titolo: 'Preventivo accettato → si prepara il lavoro', cosa: 'Apre il cantiere o il lavoro, crea le task per la squadra e mette la fattura da emettere nei Conti.' },
  { id: 'sollecito', icona: 'conti', titolo: 'Fattura non pagata da più di 7 giorni → sollecito pronto', cosa: 'Prepara i messaggi di sollecito con l\'IA: li leggi e li mandi tu.', soloTitolare: true },
  { id: 'banca', icona: 'upload-simple', titolo: 'Pagamento visto in banca → fattura incassata', cosa: 'Quando carichi l\'estratto conto, abbina i bonifici alle fatture da incassare.', soloTitolare: true },
  { id: 'ritardo', icona: 'clock', titolo: 'Task della squadra in ritardo → avviso', cosa: 'Ti dice quali task sono scadute e di chi sono, così le riassegni.' },
  { id: 'pv-silenzio', icona: 'messaggio', titolo: 'Preventivo senza risposta da 10 giorni → «richiama il cliente»', cosa: 'Crea la task per richiamare, con scadenza oggi.' },
  { id: 'partenze', icona: 'letto', titolo: 'Ospite in partenza → task pulizie', cosa: 'Crea la task delle pulizie per il giorno della partenza.', settore: 'bnb' },
  { id: 'casella', icona: 'vassoio', titolo: 'Messaggio nella casella unica → Incasella', cosa: 'Quello che arriva alla mail o al WhatsApp di Mirion passa da Incasella per essere smistato.' },
  { id: 'lunedi', icona: 'calendar-dots', titolo: 'Ogni lunedì → riassunto della settimana', cosa: 'Una card in Oggi con cosa ha fatto la squadra, i soldi e cosa arriva.' }
]
const regolaOn = rid => DATI.regole?.[rid] ?? true
const fatta = k => Boolean(DATI.autoFatte?.[k])
const settimanaDi = (d = new Date()) => { const x = new Date(d); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return giornoISO(x) }
function registro (d, testo) { (d.autoLog ??= []).unshift({ quando: new Date().toISOString(), testo }); d.autoLog.splice(20) }
function chiudiProposta (k, fai, testo) { cambia(d => { (d.autoFatte ??= {})[k] = new Date().toISOString(); if (fai) { fai(d); registro(d, testo) } }) }
function proposteAuto () {
  if (!CERVELLO_ON() || ruolo() === 'collaboratore') return []
  if (!AREA().pagina('automatico', pacchettoOra(), proveOra())) return [] // le regole automatiche sono nella sezione IA
  const oggi = oggiISO(), L = [], tit = ruolo() === 'titolare'
  const nomeCli = cid => DATI.clienti.find(c => c.id === cid)?.nome
  const resp = (IO?.squadra ?? []).find(m => m.ruolo === 'responsabile' && m.stato !== 'pausa')?.id ?? null
  const giorniDa = g => Math.round((new Date(oggi + 'T12:00') - new Date(g + 'T12:00')) / 864e5)
  if (regolaOn('casella') && (DATI.arrivo ?? []).length) L.push({ k: 'arr:' + DATI.arrivo[0].quando, icona: 'vassoio', titolo: `${DATI.arrivo.length} ${DATI.arrivo.length === 1 ? 'messaggio arrivato' : 'messaggi arrivati'} nella casella unica`, testo: DATI.arrivo.map(a => `${a.da}: ${a.testo.split('\n')[0].slice(0, 60)}`).join(' · '), si: 'Smista con Incasella',
    fai: () => { INC.testo = DATI.arrivo.map(a => `Da ${a.da}:\n${a.testo}`).join('\n\n'); INC.proposte = null; cambia(d => { d.arrivo = []; registro(d, 'Ha passato a Incasella i messaggi della casella unica') }); incasella() } })
  if (regolaOn('pv-accettato')) for (const p of DATI.preventivi.filter(p => p.stato === 'accettato' && !p.lavoro && !fatta('pv:' + p.id))) {
    const racc = ['cantieri', 'progetti', 'pratiche'].map(modulo).find(Boolean)
    const conti = tit && !DATI.movimenti.some(m => m.preventivo === p.id)
    L.push({ k: 'pv:' + p.id, icona: 'preventivo', titolo: `Preventivo accettato: ${p.oggetto || p.numero}`, testo: [racc ? `apro «${p.oggetto}» in ${racc.nome}` : null, `2 task per la squadra (materiali e inizio lavori)`, conti ? `fattura da emettere di ${euro(totalePv(p))} nei Conti` : null].filter(Boolean).join(' · '), si: 'Prepara il lavoro',
      fai: d => {
        const x = d.preventivi.find(y => y.id === p.id); x.lavoro = true; segna(x, 'Mirion ha preparato il lavoro (approvato)')
        if (racc) { d.raccolte ??= {}; (d.raccolte[racc.id] ??= []).unshift({ id: id(), nome: p.oggetto || 'Lavoro ' + p.numero, cliente: p.cliente, indirizzo: '', inizio: oggi, stato: racc.campi.find(f => f.tipo === 'scelta')?.scelte[0] ?? '', creato: new Date().toISOString() }) }
        const nt = (titolo, gg) => { const n = { id: id(), titolo, scadenza: giornoISO(new Date(Date.now() + gg * 864e5)), fatta: false, creata: new Date().toISOString(), chi: resp, da: ioId() }; segna(n, 'l\'ha creata con l\'automatico (preventivo accettato)'); d.task.unshift(n) }
        nt(`Ordinare i materiali: ${p.oggetto || p.numero}`, 2); nt(`Fissare l'inizio lavori con ${nomeCli(p.cliente) ?? 'il cliente'}`, 1)
        if (conti) d.movimenti.push({ id: id(), tipo: 'entrata', importo: Math.round(totalePv(p) * 100) / 100, descrizione: `Fattura da emettere · preventivo ${p.numero}`, giorno: oggi, cliente: p.cliente, incassato: false, preventivo: p.id })
      }, testoLog: `Ha preparato il lavoro del preventivo ${p.numero}` })
  }
  if (regolaOn('pv-silenzio')) for (const p of DATI.preventivi.filter(p => p.stato === 'inviato' && giorniDa(p.giorno) >= 10 && !fatta('sil:' + p.id)))
    L.push({ k: 'sil:' + p.id, icona: 'messaggio', titolo: `Nessuna risposta da ${giorniDa(p.giorno)} giorni: ${p.oggetto || p.numero}`, testo: `Creo la task «Richiamare ${nomeCli(p.cliente) ?? 'il cliente'}» per oggi.`, si: 'Crea la task',
      fai: d => { const n = { id: id(), titolo: `Richiamare ${nomeCli(p.cliente) ?? 'il cliente'} per il preventivo ${p.numero}`, scadenza: oggi, fatta: false, creata: new Date().toISOString(), chi: null, da: ioId() }; segna(n, 'l\'ha creata con l\'automatico (preventivo senza risposta)'); d.task.unshift(n) }, testoLog: `Ha creato «richiama il cliente» per il preventivo ${p.numero}` })
  if (tit && regolaOn('sollecito')) {
    const vecchie = DATI.movimenti.filter(m => m.tipo === 'entrata' && !m.incassato && m.cliente && giorniDa(m.giorno) > 7)
    if (vecchie.length && !fatta('sol:' + settimanaDi())) L.push({ k: 'sol:' + settimanaDi(), icona: 'conti', titolo: `${vecchie.length} ${vecchie.length === 1 ? 'fattura non pagata' : 'fatture non pagate'} da più di 7 giorni`, testo: `${euro(vecchie.reduce((s, m) => s + m.importo, 0))} da ${[...new Set(vecchie.map(m => nomeCli(m.cliente)))].join(', ')}. Preparo i solleciti con l'IA.`, si: 'Prepara i solleciti',
      fai: () => { chiudiProposta('sol:' + settimanaDi(), d => {}, 'Ha preparato i solleciti'); location.hash = 'conti'; sollecita() }, diretto: true })
  }
  if (regolaOn('ritardo')) {
    const tardi = DATI.task.filter(t => !t.fatta && t.scadenza && t.scadenza < oggi && t.chi)
    if (tardi.length && !fatta('rit:' + oggi)) L.push({ k: 'rit:' + oggi, icona: 'clock', titolo: `${tardi.length} ${tardi.length === 1 ? 'task della squadra è' : 'task della squadra sono'} in ritardo`, testo: tardi.slice(0, 4).map(t => `${t.titolo} (${nomeChi(t.chi)})`).join(' · '), si: 'Vedile',
      fai: () => { chiudiProposta('rit:' + oggi); filtroTask = 'da-fare'; filtroChi = undefined; location.hash = 'task' }, diretto: true })
  }
  if (regolaOn('partenze') && DATI.cervello?.settore === 'bnb') for (const a of (DATI.raccolte?.arrivi ?? []).filter(a => a.partenza && a.stato !== 'cancellata' && a.tipo !== 'blocco' && a.partenza >= oggi && giorniDa(a.partenza) >= -3 && !fatta('par:' + a.id)))
    L.push({ k: 'par:' + a.id, icona: 'letto', titolo: `${a.ospite} parte ${a.partenza === oggi ? 'oggi' : dataBella(a.partenza)}`, testo: `Creo la task «Pulizie ${a.alloggio || ''}» per quel giorno.`, si: 'Crea la task',
      fai: d => { const n = { id: id(), titolo: `Pulizie ${a.alloggio || ''} dopo ${a.ospite}`.replace(/\s+/g, ' '), scadenza: a.partenza, fatta: false, creata: new Date().toISOString(), chi: null, da: ioId() }; segna(n, 'l\'ha creata con l\'automatico (partenza ospite)'); d.task.unshift(n) }, testoLog: `Ha creato le pulizie dopo ${a.ospite}` })
  return L
}
function cartaProposteAuto () {
  const L = proposteAuto(); if (!L.length) return null
  return el('div', { class: 'proposte auto' }, el('div', { class: 'riga', style: { 'justify-content': 'space-between', 'margin-bottom': '6px' } }, el('b', { class: 'riga', style: { gap: '8px' } }, ic('sparkle'), `Mirion propone (${L.length})`), el('a', { class: 'quieto', href: '#automatico', style: { 'text-decoration': 'none' } }, ic('sliders-horizontal'), 'Regole')),
    L.map(x => el('div', { class: 'auto-voce' }, el('div', { class: 'icona-tonda' }, ic(x.icona)), el('div', { class: 'testo' }, el('b', { testo: x.titolo }), el('small', { testo: x.testo })),
      el('div', { class: 'riga', style: { gap: '6px' } }, el('button', { class: 'quieto', type: 'button', onclick: () => chiudiProposta(x.k) }, 'Non ora'),
        el('button', { class: 'bot', type: 'button', onclick: () => x.diretto ? x.fai() : (x.k.startsWith('arr:') ? x.fai() : (chiudiProposta(x.k, x.fai, x.testoLog), avviso('Fatto.'))) }, ic('check'), x.si)))))
}
// il riassunto del lunedì: i numeri li fa Mirion, nessuna chiamata all'IA
function cartaLunedi () {
  const k = 'lun:' + settimanaDi()
  if (!CERVELLO_ON() || ruolo() !== 'titolare' || !regolaOn('lunedi') || fatta(k) || (new Date().getDay() !== 1 && !PROVA)) return null
  const da = giornoISO(new Date(Date.now() - 7 * 864e5)), oggi = oggiISO(), fra7 = giornoISO(new Date(Date.now() + 7 * 864e5))
  const fatte = DATI.task.filter(t => t.fatta && (t.fattaIl ?? '') >= da)
  const perChi = persone().map(p => [p, fatte.filter(t => (t.chi ?? null) === p.id).length]).filter(([, n]) => n)
  const inc = DATI.movimenti.filter(m => m.tipo === 'entrata' && m.incassato && (m.incassatoIl ?? m.giorno) >= da).reduce((s, m) => s + m.importo, 0)
  const daInc = DATI.movimenti.filter(m => m.tipo === 'entrata' && !m.incassato).reduce((s, m) => s + m.importo, 0)
  const pv = DATI.preventivi.filter(p => p.stato === 'inviato')
  const ev = DATI.eventi.filter(e => e.giorno >= oggi && e.giorno <= fra7).length
  return el('div', { class: 'proposte lunedi' }, el('div', { class: 'riga', style: { 'justify-content': 'space-between' } }, el('b', { class: 'riga', style: { gap: '8px' } }, ic('calendar-dots'), 'Il riassunto della settimana'), el('button', { class: 'quieto', type: 'button', 'aria-label': 'Chiudi', onclick: () => chiudiProposta(k) }, ic('x'))),
    el('ul', { class: 'righe-ia' },
      el('li', { testo: `La squadra ha chiuso ${fatte.length} task${perChi.length ? ': ' + perChi.map(([p, n]) => `${p.nome.split(' ')[0]} ${n}`).join(', ') : ''}.` }),
      el('li', { testo: `Incassati ${euro(inc)} negli ultimi 7 giorni; da incassare ${euro(daInc)}.` }),
      el('li', { testo: pv.length ? `${pv.length} preventivi aspettano risposta (${euro(pv.reduce((s, p) => s + totalePv(p), 0))}).` : 'Nessun preventivo in attesa.' }),
      el('li', { testo: `${ev} appuntamenti nei prossimi 7 giorni, ${DATI.task.filter(t => !t.fatta && t.scadenza && t.scadenza <= fra7).length} task in scadenza.` })),
    PROVA && new Date().getDay() !== 1 ? el('p', { class: 'piccolo', style: { margin: '6px 0 0' }, testo: 'Nella prova lo vedi sempre; di solito arriva il lunedì mattina.' }) : null)
}
// la pagina Automatico: casella unica, banca, calendari collegati, regole e cosa ha fatto Mirion
const ESEMPI_ARRIVO = () => DATI.cervello?.settore === 'bnb'
  ? [{ da: 'mail · booking@mail.it', testo: `Nuova prenotazione: Jan Novak, arrivo ${dataBella(giornoISO(new Date(Date.now() + 5 * 864e5)))}, 2 notti, 2 persone. Lingua: inglese.` }, { da: 'WhatsApp · Sophie', testo: 'Arriviamo verso le 18, possiamo lasciare le valigie prima?\nRicordati di comprare le capsule del caffè.' }]
  : [{ da: 'mail · anna.colombo@mail.it', testo: 'Buongiorno, sono Anna Colombo (anna.colombo@mail.it). Vorrei un preventivo per tinteggiare il soggiorno, circa 40 mq. Potete passare giovedì alle 17?' }, { da: 'WhatsApp · Luca', testo: 'Domani alle 8 sono al cantiere Verdi, servono 3 sacchi di colla.\nPagato 95 € di silicone e stucco.' }]
function pAutomatico () {
  const tit = ruolo() === 'titolare'
  const indirizzo = `${(DATI.cervello?.attivita || IO?.azienda || 'attivita').toLowerCase().replace(/[^a-z0-9]+/g, '')}@in.mirion.it`
  const arriva = i => cambia(d => { const e = ESEMPI_ARRIVO()[i]; (d.arrivo ??= []).push({ ...e, quando: new Date().toISOString() }); avviso('Arrivato: lo trovi in Oggi, in «Mirion propone».') })
  const calendari = [['google', 'Google Calendar', 'calendar-dots', 'Gli appuntamenti di Google entrano nel Calendario di Mirion, e viceversa.'], ...(DATI.cervello?.settore === 'bnb' ? [['ical', 'Booking e Airbnb (iCal)', 'letto', 'Le prenotazioni entrano in Arrivi; la partenza crea le pulizie.']] : [])]
  const collegaCal = k => cambia(d => {
    (d.calendari ??= {})[k] = new Date().toISOString(); const g = n => giornoISO(new Date(Date.now() + n * 864e5))
    if (k === 'google') d.eventi.push({ id: id(), titolo: 'Dentista (da Google Calendar)', giorno: g(3), ora: '09:30', chi: null, creato: new Date().toISOString(), storia: [{ quando: new Date().toISOString(), chi: null, cosa: 'arrivato da Google Calendar' }] })
    else { d.raccolte ??= {}; (d.raccolte.arrivi ??= []).unshift({ id: id(), ospite: 'Prenotazione Airbnb HM42', alloggio: 'Camera Ulivo', arrivo: g(1), partenza: g(2), persone: 2, lingua: '', creato: new Date().toISOString() }) }
    registro(d, `Ha collegato ${k === 'google' ? 'Google Calendar' : 'Booking e Airbnb'} (simulato)`)
  })
  return [testa('Automatico', 'Mirion propone, tu approvi: niente parte da solo'),
    sez('La casella unica', el('p', { class: 'piccolo', style: { margin: '0 0 10px' }, testo: 'Inoltri tutto a un solo indirizzo (o al WhatsApp di Mirion): richieste, conferme, bolle. Arriva in Oggi e Incasella lo smista leggendo il tuo Cervello.' }),
      el('div', { class: 'riga' }, el('code', { class: 'indirizzo', testo: indirizzo }), el('button', { class: 'quieto', type: 'button', onclick: () => copia(indirizzo) }, ic('copy'), 'Copia'),
        el('button', { class: 'quieto', type: 'button', onclick: () => arriva(0) }, ic('paper-plane-tilt'), 'Simula una mail'), el('button', { class: 'quieto', type: 'button', onclick: () => arriva(1) }, ic('messaggio'), 'Simula un WhatsApp')),
      (DATI.arrivo ?? []).length ? el('p', { class: 'piccolo', style: { margin: '8px 0 0' }, testo: `${DATI.arrivo.length} in attesa di essere smistati in Oggi.` }) : null),
    tit ? sez('La banca', cartaBanca()) : null,
    sez('Calendari collegati', el('div', { class: 'collegamenti' }, calendari.map(([k, t, i, c]) => el('div', { class: 'collegamento' + (DATI.calendari?.[k] ? ' fatto' : '') }, el('div', { class: 'icona-tonda' }, ic(DATI.calendari?.[k] ? 'check' : i)), el('div', { class: 'testo' }, el('b', { testo: t }), el('small', { testo: c }), DATI.calendari?.[k] ? el('span', { class: 'etichetta ok', testo: 'collegato (simulato) ' + quandoBello(DATI.calendari[k]) }) : null),
      DATI.calendari?.[k] ? null : el('button', { class: 'quieto', type: 'button', onclick: () => collegaCal(k) }, 'Collega (simulato)'))))),
    sez('Le regole', el('div', { class: 'regole' }, REGOLE.filter(r => (!r.settore || r.settore === DATI.cervello?.settore) && (tit || !r.soloTitolare)).map(r => el('div', { class: 'regola' + (regolaOn(r.id) ? ' accesa' : '') }, el('div', { class: 'icona-tonda' }, ic(r.icona)), el('div', { class: 'testo' }, el('b', { testo: r.titolo }), el('small', { testo: r.cosa })),
      el('button', { class: 'interruttore', type: 'button', role: 'switch', 'aria-checked': String(regolaOn(r.id)), 'aria-label': r.titolo, disabled: !tit, onclick: () => cambia(d => { (d.regole ??= {})[r.id] = !regolaOn(r.id) }) }, el('i')))))),
    sez('Cosa ha fatto Mirion', (DATI.autoLog ?? []).length ? el('div', { class: 'storia' }, DATI.autoLog.slice(0, 10).map(v => el('div', { class: 'storia-voce' }, el('div', { class: 'icona-tonda piccola' }, ic('sparkle')), el('div', {}, v.testo, el('small', { testo: quandoBello(v.quando) }))))) : vuoto('Ancora niente: quando approvi una proposta, la trovi qui.'))]
}

// ── File: lo spazio in Mirion e una cartella del computer ─────────────────────
// «mirion»: i file caricati nel suo spazio sul server (200 MB nell'alpha). «pc»: una cartella del computer che il cliente sceglie lui,
// con il permesso del browser (File System Access, solo Chrome ed Edge); niente lascia il computer, l'IA vede solo i nomi.
const FS = { dove: 'mirion', cartella: '', voci: null, spazio: 0, spazioMax: 0, caricando: false, proposte: null, pc: null, pcNome: null, errore: null }
const PC_OK = 'showDirectoryPicker' in window

async function cartellaPcSalvata () { // la cartella scelta l'altra volta, tenuta nel browser (IndexedDB) senza i permessi
  return new Promise(ok => {
    try {
      const r = indexedDB.open('mirion-alpha', 1)
      r.onupgradeneeded = () => r.result.createObjectStore('cose')
      r.onsuccess = () => { const t = r.result.transaction('cose').objectStore('cose').get('cartella'); t.onsuccess = () => ok(t.result ?? null); t.onerror = () => ok(null) }
      r.onerror = () => ok(null)
    } catch { ok(null) }
  })
}
async function tieniCartellaPc (h) {
  try { const r = indexedDB.open('mirion-alpha', 1); r.onupgradeneeded = () => r.result.createObjectStore('cose'); r.onsuccess = () => r.result.transaction('cose', 'readwrite').objectStore('cose').put(h, 'cartella') } catch {}
}
async function manigliaPc (percorso, { crea = false, cartella = false } = {}) {
  let h = FS.pc
  const pezzi = percorso.split('/').filter(Boolean)
  for (let i = 0; i < pezzi.length; i++) {
    const ultimo = i === pezzi.length - 1
    h = ultimo && !cartella ? await h.getFileHandle(pezzi[i], { create: crea }) : await h.getDirectoryHandle(pezzi[i], { create: crea })
  }
  return h
}
async function elencaPc (percorso) {
  const dir = await manigliaPc(percorso, { cartella: true })
  const voci = []
  for await (const [nome, h] of dir.entries()) {
    if (nome.startsWith('.')) continue
    if (h.kind === 'directory') voci.push({ nome, tipo: 'cartella' })
    else { const f = await h.getFile(); voci.push({ nome, tipo: 'file', byte: f.size, modificato: new Date(f.lastModified).toISOString() }) }
  }
  return voci.sort((a, b) => (a.tipo === b.tipo ? a.nome.localeCompare(b.nome) : a.tipo === 'cartella' ? -1 : 1))
}
async function spostaPc (da, a) { // move() dove il browser lo sa fare, se no copia e cancella (solo file)
  const padreDa = await manigliaPc(da.split('/').slice(0, -1).join('/'), { cartella: true })
  const nomeDa = da.split('/').at(-1)
  const pezziA = a.split('/'); const nomeA = pezziA.pop()
  const padreA = await manigliaPc(pezziA.join('/'), { crea: true, cartella: true })
  try { await padreA.getFileHandle(nomeA); throw Object.assign(new Error(`C'è già un file «${nomeA}» lì.`), { gia: true }) } catch (e) { if (e.gia) throw e }
  const h = await padreDa.getFileHandle(nomeDa)
  if (typeof h.move === 'function') { try { await h.move(padreA, nomeA); return } catch {} }
  const f = await h.getFile()
  const nuovo = await padreA.getFileHandle(nomeA, { create: true })
  const w = await nuovo.createWritable(); await w.write(f); await w.close()
  await padreDa.removeEntry(nomeDa)
}

async function aggiornaFile () {
  FS.errore = null
  try {
    if (FS.dove === 'mirion') { const r = await server('GET', '/file?cartella=' + encodeURIComponent(FS.cartella)); FS.voci = r.voci; FS.spazio = r.spazio; FS.spazioMax = r.spazioMax } else if (FS.pc) {
      if ((await FS.pc.queryPermission({ mode: 'readwrite' })) !== 'granted') { FS.voci = null; FS.errore = 'permesso' } else FS.voci = await elencaPc(FS.cartella)
    } else FS.voci = null
  } catch (e) { FS.voci = []; FS.errore = e.message }
  if (pagina() === 'file') disegna()
}
const unisci = (...p) => p.filter(Boolean).join('/')
async function caricaFile (files) {
  if (FS.dove !== 'mirion' || !files?.length) return
  FS.caricando = true; disegna()
  for (const f of files) {
    if (f.size > 10 * 1024 * 1024) { avviso(`«${f.name}» supera 10 MB: non l'ho caricato.`, 'no'); continue }
    try { await server('POST', '/file/carica?percorso=' + encodeURIComponent(unisci(FS.cartella, f.name)), f) } catch (e) { avviso(e.message, 'no'); break }
  }
  FS.caricando = false; await aggiornaFile()
}
async function sposta (da, a) {
  if (FS.dove === 'mirion') await server('POST', '/file/sposta', { da, a }); else await spostaPc(da, a)
}
async function nuovaCartella (nome) {
  const p = unisci(FS.cartella, nome.replace(/[\\/]/g, '-').trim())
  if (!nome.trim()) return
  try { if (FS.dove === 'mirion') await server('POST', '/file/cartella', { percorso: p }); else await manigliaPc(p, { crea: true, cartella: true }); await aggiornaFile() } catch (e) { avviso(e.message, 'no') }
}
async function apriScarica (v) {
  try {
    let blob
    if (FS.dove === 'mirion') blob = await (await server('GET', '/file/scarica?percorso=' + encodeURIComponent(unisci(FS.cartella, v.nome)), undefined, { grezzo: true })).blob()
    else blob = await (await manigliaPc(unisci(FS.cartella, v.nome))).getFile()
    const u = URL.createObjectURL(blob); const a = el('a', { href: u, download: v.nome }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 10000)
  } catch (e) { avviso(e.message, 'no') }
}
// la card IA: Haiku legge solo i nomi dei file della cartella e propone dove metterli; si sposta solo quello che il cliente conferma
async function riordinaConIA () {
  const voci = (FS.voci ?? []).map(v => ({ nome: v.nome, tipo: v.tipo, byte: v.byte }))
  if (!voci.some(v => v.tipo === 'file')) return avviso('In questa cartella non ci sono file da riordinare.')
  FS.proposte = { attesa: true }; disegna()
  try {
    const r = await server('POST', '/ia', { carta: 'riordina-file', input: { voci } })
    IO.usate = r.usate; IO.limite = r.limite
    FS.proposte = { ...r.risultato, scelte: new Set(r.risultato.proposte.map((_, i) => i)) }
    if (!r.risultato.proposte.length) { FS.proposte = null; avviso('I file stanno già bene così.') }
  } catch (e) { FS.proposte = null; avviso(e.message, 'no') }
  disegna()
}
async function applicaProposte () {
  const p = FS.proposte; const scelte = p.proposte.filter((_, i) => p.scelte.has(i))
  if (!scelte.length) return
  if (!(await conferma({ titolo: `Spostare ${scelte.length} file?`, testo: FS.dove === 'pc' ? 'Li sposto nella cartella del tuo computer, come nelle proposte.' : 'Li sposto nel tuo spazio di Mirion, come nelle proposte.', si: 'Sposta' }))) return
  FS.proposte = { ...p, lavoro: true }; disegna()
  let fatti = 0
  for (const x of scelte) { try { await sposta(unisci(FS.cartella, x.da), unisci(FS.cartella, x.a)); fatti++ } catch (e) { avviso(`«${x.da}»: ${e.message}`, 'no') } }
  FS.proposte = null; avviso(`Spostati ${fatti} file.`); await aggiornaFile()
}

function pFile () {
  if (FS.voci === null && !FS.errore && (FS.dove === 'mirion' || FS.pc)) setTimeout(aggiornaFile)
  const chip = (k, t) => el('button', { class: 'chip', type: 'button', 'aria-pressed': String(FS.dove === k), onclick: async () => { FS.dove = k; FS.cartella = ''; FS.voci = null; FS.proposte = null; if (k === 'pc' && !FS.pc) { FS.pc = await cartellaPcSalvata(); FS.pcNome = FS.pc?.name ?? null } disegna() } }, t)
  const pezzi = FS.cartella ? FS.cartella.split('/') : []
  const percorso = el('div', { class: 'percorso' }, el('button', { type: 'button', onclick: () => { FS.cartella = ''; FS.voci = null; FS.proposte = null; disegna() } }, FS.dove === 'mirion' ? 'Il mio spazio' : (FS.pcNome || 'Computer')),
    pezzi.map((p, i) => [ic('caret-right'), el('button', { type: 'button', onclick: () => { FS.cartella = pezzi.slice(0, i + 1).join('/'); FS.voci = null; FS.proposte = null; disegna() } }, p)]))
  const nomeCartella = el('input', { class: 'casella', placeholder: 'Nome della cartella', 'aria-label': 'Nome della cartella', maxlength: 100 })
  const cartellaNuova = tendina(el('button', { class: 'quieto', type: 'button' }, ic('folder-simple'), 'Nuova cartella'), chiudi => [el('div', { style: { display: 'grid', gap: '8px', padding: '6px' } }, nomeCartella,
    el('button', { class: 'bot', type: 'button', onclick: () => { chiudi(); nuovaCartella(nomeCartella.value) } }, 'Crea'))])
  nomeCartella.addEventListener('keydown', e => { if (e.key === 'Enter') { nuovaCartella(nomeCartella.value); nomeCartella.closest('.tendina')?.remove() } })
  const scegli = el('input', { type: 'file', multiple: true, hidden: true, onchange: e => caricaFile([...e.target.files]) })
  const strumenti = [
    FS.dove === 'mirion' ? [scegli, el('button', { class: 'quieto', type: 'button', onclick: () => scegli.click() }, ic('upload-simple'), 'Carica')] : null,
    (FS.dove === 'mirion' || (FS.pc && FS.voci)) ? cartellaNuova : null,
    (FS.voci?.length) ? el('button', { class: 'bot', type: 'button', onclick: riordinaConIA, disabled: FS.proposte?.attesa }, ic('sparkle'), 'Riordina con l\'IA') : null
  ]
  let contenuto
  if (FS.dove === 'pc' && !PC_OK) contenuto = vuoto('Per lavorare su una cartella del computer serve Chrome o Edge. Puoi usare il tuo spazio in Mirion.')
  else if (FS.dove === 'pc' && (!FS.pc || FS.errore === 'permesso')) {
    contenuto = el('div', { class: 'vuoto' }, el('p', { testo: FS.pc ? `Mirion deve chiederti di nuovo il permesso per «${FS.pcNome}».` : 'Scegli una cartella del computer: Mirion la vede solo dopo il tuo permesso, e i file non lasciano il computer.' }),
      el('div', { class: 'riga', style: { 'justify-content': 'center' } },
        FS.pc ? el('button', { class: 'bot', type: 'button', onclick: async () => { if ((await FS.pc.requestPermission({ mode: 'readwrite' })) === 'granted') { FS.errore = null; aggiornaFile() } } }, ic('lock-open'), 'Dai il permesso') : null,
        el('button', { class: FS.pc ? 'quieto' : 'bot', type: 'button', onclick: async () => { try { const h = await window.showDirectoryPicker({ mode: 'readwrite', id: 'mirion-alpha' }); FS.pc = h; FS.pcNome = h.name; FS.cartella = ''; FS.errore = null; await tieniCartellaPc(h); aggiornaFile() } catch {} } }, ic('folder-simple'), FS.pc ? 'Scegli un\'altra cartella' : 'Scegli la cartella')))
  } else if (FS.voci === null) contenuto = vuoto('Un attimo…')
  else {
    const righe = FS.voci.map(v => {
      const piena = unisci(FS.cartella, v.nome)
      const nomeNuovo = el('input', { class: 'casella', value: v.nome, 'aria-label': 'Nuovo nome o percorso' })
      const rinomina = tendina(el('button', { class: 'quieto', type: 'button', 'aria-label': 'Rinomina o sposta' }, ic('pencil-simple')), chiudi => [el('div', { style: { display: 'grid', gap: '8px', padding: '6px', 'min-width': '280px' } },
        el('span', { class: 'piccolo', testo: 'Nuovo nome, o una cartella e il nome (es. Fatture/' + v.nome + ')' }), nomeNuovo,
        el('button', { class: 'bot', type: 'button', onclick: async () => { chiudi(); const a = nomeNuovo.value.trim().replace(/^\/+/, ''); if (!a || a === v.nome) return; try { await sposta(piena, unisci(FS.cartella, a)); await aggiornaFile() } catch (e) { avviso(e.message, 'no') } } }, 'Sposta'))], { destra: true })
      const elimina = FS.dove === 'mirion' ? el('button', { class: 'quieto', type: 'button', 'aria-label': 'Elimina', onclick: async () => { if (await conferma({ titolo: v.tipo === 'cartella' ? 'Eliminare la cartella e quello che c\'è dentro?' : 'Eliminare il file?', testo: v.nome, si: 'Elimina', pericolo: true })) { try { await server('POST', '/file/elimina', { percorso: piena }); await aggiornaFile() } catch (e) { avviso(e.message, 'no') } } } }, ic('trash')) : null
      return el('div', { class: 'voce-riga' },
        el('div', { class: 'icona-tonda' }, ic(v.tipo === 'cartella' ? 'folder-simple' : 'file')),
        el('div', { class: 'testo', style: { cursor: 'pointer' }, onclick: () => { if (v.tipo === 'cartella') { FS.cartella = piena; FS.voci = null; FS.proposte = null; disegna() } else apriScarica(v) } }, el('b', { testo: v.nome }), el('small', { testo: v.tipo === 'cartella' ? 'cartella' : [peso(v.byte ?? 0), v.modificato ? dataBella(v.modificato.slice(0, 10)) : ''].filter(Boolean).join(' · ') })),
        el('div', { class: 'azioni' }, v.tipo === 'file' ? el('button', { class: 'quieto', type: 'button', 'aria-label': 'Scarica', onclick: () => apriScarica(v) }, ic('download-simple')) : null, v.tipo === 'file' ? rinomina : null, elimina))
    })
    contenuto = [FS.dove === 'mirion' ? zonaTrascina() : null, FS.voci.length ? el('div', { class: 'elenco' }, righe) : vuoto(FS.dove === 'mirion' ? 'Cartella vuota. Trascina qui i file o premi Carica.' : 'Cartella vuota.')]
  }
  return [testa('File', FS.dove === 'mirion' ? `il tuo spazio in Mirion · ${peso(FS.spazio)} di ${peso(FS.spazioMax || 209715200)}` : 'una cartella del tuo computer, solo con il tuo permesso',
    el('div', { class: 'chips' }, chip('mirion', 'In Mirion'), chip('pc', 'Sul computer'))),
  el('div', { class: 'riga', style: { 'justify-content': 'space-between', 'margin-bottom': '14px' } }, percorso, el('div', { class: 'riga' }, strumenti)),
  cartaProposte(), contenuto,
  IO ? el('p', { class: 'piccolo', style: { 'margin-top': '16px' }, testo: `IA usata questo mese: ${IO.usate ?? 0} di ${IO.limite ?? 0} richieste. All'IA arrivano solo i nomi dei file, mai il contenuto.` }) : null]
}
function zonaTrascina () {
  const z = el('div', { class: 'trascina', style: { 'margin-bottom': '12px' } }, FS.caricando ? 'Carico…' : 'Trascina qui i file per caricarli (fino a 10 MB l\'uno)')
  z.addEventListener('dragover', e => { e.preventDefault(); z.classList.add('sopra-qui') })
  z.addEventListener('dragleave', () => z.classList.remove('sopra-qui'))
  z.addEventListener('drop', e => { e.preventDefault(); z.classList.remove('sopra-qui'); caricaFile([...e.dataTransfer.files]) })
  return z
}
function cartaProposte () {
  const p = FS.proposte; if (!p) return null
  if (p.attesa) return el('div', { class: 'proposte' }, el('div', { class: 'riga' }, el('div', { class: 'attesa-giro', style: { width: '24px', height: '24px', margin: '0', 'border-width': '3px' } }), el('b', { testo: 'L\'IA sta guardando i nomi dei file…' })))
  return el('div', { class: 'proposte' },
    el('div', { class: 'riga', style: { 'justify-content': 'space-between', 'margin-bottom': '6px' } }, el('div', { class: 'riga' }, ic('sparkle'), el('b', { testo: 'Proposta dell\'IA' })), el('button', { class: 'quieto', type: 'button', 'aria-label': 'Chiudi', onclick: () => { FS.proposte = null; disegna() } }, ic('x'))),
    el('p', { class: 'piccolo', style: { margin: '0 0 8px' }, testo: p.riassunto + ' Togli la spunta a quello che non vuoi spostare.' }),
    p.proposte.map((x, i) => el('div', { class: 'proposta' },
      el('button', { class: 'spunta', type: 'button', role: 'checkbox', 'aria-checked': String(p.scelte.has(i)), 'aria-label': 'Sposta ' + x.da, onclick: () => { p.scelte.has(i) ? p.scelte.delete(i) : p.scelte.add(i); disegna() } }, p.scelte.has(i) ? ic('check') : null),
      el('div', {}, el('b', { testo: x.da }), ' ', el('span', { class: 'verso', testo: '→' }), ' ', el('b', { testo: x.a }), el('div', { class: 'piccolo', testo: x.perche })))),
    el('div', { class: 'riga', style: { 'justify-content': 'flex-end', 'margin-top': '12px' } },
      el('button', { class: 'bot', type: 'button', disabled: p.lavoro || !p.scelte.size, onclick: applicaProposte }, ic('check'), p.lavoro ? 'Sposto…' : `Sposta ${p.scelte.size} file`)))
}

// Personalizza i colori: le 4 proposte, «La tua» con tavolozza e tonalità, il secondo colore e quanto si vedono le luci.
// Niente selettore nativo del sistema: tutto a tema. Si vede subito su tutta l'app; si salva da solo.
const TINTE = ['#ff8fa3', '#ff9e6d', '#ffc36b', '#e6dc6a', '#9fe08a', '#6fd6b0', '#6cc9e0', '#7aa8ff', '#9b8cff', '#c58cff', '#f08ce0', '#d9d9e8']
const daTonalita = h => { const f = n => { const k = (n + h / 30) % 12, a = .62 * Math.min(.72, 1 - .72); return Math.round(255 * (.72 - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0') }; return '#' + f(0) + f(8) + f(4) }
const tonalitaDi = hex => { const n = parseInt(hex.slice(1), 16); const [r, g, b] = [n >> 16, (n >> 8) & 255, n & 255].map(x => x / 255); const M = Math.max(r, g, b), m = Math.min(r, g, b), d = M - m; if (!d) return 0; const h = M === r ? ((g - b) / d) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4; return Math.round((h * 60 + 360) % 360) }
function pannelloColori ({ largo = false } = {}) {
  const box = el('div', { class: 'pannello-colori' + (largo ? ' largo' : '') })
  const tocca = fn => { fn(colori()); applicaTema(); salvaColori(); ridisegna() }
  function ridisegna () {
    const D = colori()
    const tuo = D.tema === 'tuo'
    const proposta = (k, [a, b], nome) => el('button', { class: 'tema', type: 'button', 'aria-pressed': String(temaDi(D) === k), onclick: () => tocca(d => { d.tema = k; d.temaScelto = true }) },
      el('span', { class: 'campione', style: { background: `linear-gradient(135deg, ${a}, ${b})` } }), el('small', { testo: nome }))
    const tinta = (c, chiave) => el('button', { class: 'tinta', type: 'button', 'aria-label': 'Colore ' + c, 'aria-pressed': String(tuo && (D[chiave] || '') === c), style: { background: c }, onclick: () => tocca(d => { d.tema = 'tuo'; d[chiave] = c }) })
    const scorri = el('input', { class: 'tonalita', type: 'range', min: 0, max: 359, value: tonalitaDi(D.tuo), 'aria-label': 'Tonalità del tuo colore',
      oninput: e => { D.tema = 'tuo'; D.tuo = daTonalita(Number(e.target.value)); applicaTema(); box.querySelectorAll('.tema').forEach(b => b.setAttribute('aria-pressed', String(b.classList.contains('tuo')))); box.querySelector('.tuo .campione').style.background = D.tuo },
      onchange: () => { salvaColori(); ridisegna() } })
    const luce = (k, t) => el('button', { class: 'chip', type: 'button', 'aria-pressed': String((D.luci ?? 'morbide') === k), onclick: () => tocca(d => { d.luci = k }) }, t)
    box.replaceChildren(
      el('div', { class: 'sopra', testo: 'Le proposte' }),
      el('div', { class: 'temi' }, proposta('sito', TEMI.sito, 'Sito'), proposta('prugna', TEMI.prugna, 'Prugna'), proposta('mare', TEMI.mare, 'Mare'), proposta('salvia', TEMI.salvia, 'Salvia'), proposta('ambra', TEMI.ambra, 'Ambra'),
        el('button', { class: 'tema tuo', type: 'button', 'aria-pressed': String(tuo), onclick: () => tocca(d => { d.tema = 'tuo' }) }, el('span', { class: 'campione', style: { background: `linear-gradient(135deg, ${D.tuo}, ${D.tuo2 || D.tuo})` } }), el('small', { testo: 'La tua' }))),
      el('div', { class: 'sopra', testo: 'Il tuo colore' }),
      el('div', { class: 'tinte' }, TINTE.map(c => tinta(c, 'tuo'))),
      el('label', { class: 'campo' }, el('span', { testo: 'Oppure scegli la tonalità' }), scorri),
      el('div', { class: 'sopra', testo: 'Il secondo colore (sfumatura)' }),
      el('div', { class: 'tinte' }, el('button', { class: 'tinta auto', type: 'button', 'aria-label': 'Automatico', 'aria-pressed': String(tuo && !D.tuo2), style: { background: `color-mix(in srgb, ${D.tuo} 60%, white)` }, onclick: () => tocca(d => { d.tema = 'tuo'; d.tuo2 = null }) }, ic('sparkle')), TINTE.map(c => tinta(c, 'tuo2'))),
      el('div', { class: 'sopra', testo: 'Le luci sullo sfondo' }),
      el('div', { class: 'chips' }, luce('spente', 'Spente'), luce('morbide', 'Morbide'), luce('forti', 'Più forti')),
      el('div', { class: 'anteprima-colori' }, el('span', { class: 'bot', testo: 'Bottone' }), el('span', { class: 'chip', 'aria-pressed': 'true', testo: 'Scelto' }), el('span', { class: 'etichetta ok', testo: 'Fatto' }), el('div', { class: 'barretta', style: { flex: '1', 'min-width': '60px' } }, el('i', { style: { width: '62%' } }))))
  }
  ridisegna()
  return box
}

// ── il Cervello dell'attività (Marco, 28-11: «il cervello li legge, incasella i dati bene e già predisposti in base al cervello
// che lavora sotto, e che si modifica con le aggiunte al software»; per ora «la predisposizione solo per la demo») ─────────
// Il Cervello è una scheda dell'attività dentro i suoi dati (DATI.cervello): settore, chi è, servizi e listino, tono, orari,
// regole, note, e una sezione per ogni pezzo del settore. Le card IA lo ricevono in breve; Mirion sceglie le pagine dal settore;
// quando il software impara una cosa nuova (CERVELLO_V sale), le sezioni nuove chiedono solo quello che manca.
// Acceso solo nella prova (config.json { prova: true }).
const CERVELLO_ON = () => Boolean(PROVA)
const CERVELLO_V = 2
const CAMPO = (k, t, tipo = 'testo', extra = {}) => ({ k, t, tipo, ...extra })
const SETTORI = {
  artigiani: {
    nome: 'Artigiani e imprese di servizi', icona: 'martello', esempio: 'idraulici, elettricisti, imbianchini, ristrutturazioni',
    domande: [CAMPO('zona', 'In che zona lavori?'), CAMPO('orario', 'Quanto chiedi all\'ora? (€)', 'numero')],
    moduli: [
      { id: 'cantieri', nome: 'Cantieri', icona: 'martello', titolo: 'nome', campi: [CAMPO('nome', 'Cantiere'), CAMPO('cliente', 'Cliente', 'cliente'), CAMPO('indirizzo', 'Indirizzo'), CAMPO('inizio', 'Inizio', 'data'), CAMPO('stato', 'Stato', 'scelta', { scelte: ['aperto', 'in corso', 'chiuso'] })] },
      { id: 'rapportini', nome: 'Rapportini', icona: 'rapportino', da: 2, titolo: 'cantiere', campi: [CAMPO('cantiere', 'Cantiere'), CAMPO('giorno', 'Giorno', 'data'), CAMPO('ore', 'Ore', 'numero'), CAMPO('materiali', 'Materiali usati')] }
    ],
    sezioni: [{ id: 'rapportini', da: 2, titolo: 'Rapportini di fine lavoro', perche: 'Mirion ora prepara i rapportini da firmare a fine lavoro.', domande: [CAMPO('firma', 'Chi firma i rapportini?'), CAMPO('costo', 'Costo orario da scrivere nei rapportini (€)', 'numero')] }]
  },
  bnb: {
    nome: 'B&B e case vacanza', icona: 'letto', esempio: 'B&B, affittacamere, case vacanza, property manager',
    domande: [CAMPO('checkin', 'Da che ora si fa il check-in?'), CAMPO('lingue', 'In che lingue scrivi agli ospiti?'), CAMPO('imposta', 'Imposta di soggiorno a notte per persona (€)', 'numero')],
    moduli: [
      { id: 'arrivi', nome: 'Arrivi', icona: 'calendar-dots', titolo: 'ospite', campi: [CAMPO('ospite', 'Ospite'), CAMPO('alloggio', 'Alloggio'), CAMPO('arrivo', 'Arrivo', 'data'), CAMPO('partenza', 'Partenza', 'data'), CAMPO('persone', 'Persone', 'numero'), CAMPO('lingua', 'Lingua')] },
      { id: 'alloggi', nome: 'Alloggi', icona: 'letto', titolo: 'nome', campi: [CAMPO('nome', 'Alloggio'), CAMPO('posti', 'Posti letto', 'numero'), CAMPO('indirizzo', 'Indirizzo'), CAMPO('wifi', 'Wi-Fi')] }
    ],
    sezioni: [{ id: 'recensioni', da: 2, titolo: 'Risposte alle recensioni', perche: 'Mirion ora aiuta a rispondere alle recensioni di Booking e Airbnb.', domande: [CAMPO('firma', 'Con che nome firmi le risposte?'), CAMPO('promessa', 'Una cosa che vuoi sempre ricordare agli ospiti')] }]
  },
  studio: {
    nome: 'Studi e professionisti', icona: 'briefcase', esempio: 'geometri, consulenti, studi tecnici, agenti',
    domande: [CAMPO('specialita', 'Di cosa ti occupi soprattutto?')],
    moduli: [{ id: 'pratiche', nome: 'Pratiche', icona: 'folder-simple', titolo: 'nome', campi: [CAMPO('nome', 'Pratica'), CAMPO('cliente', 'Cliente', 'cliente'), CAMPO('scadenza', 'Scadenza', 'data'), CAMPO('stato', 'Stato', 'scelta', { scelte: ['aperta', 'in attesa documenti', 'chiusa'] })] }],
    sezioni: []
  },
  negozio: {
    nome: 'Negozi e ristorazione', icona: 'negozio', esempio: 'bar, negozi, piccoli ristoranti',
    domande: [CAMPO('orari', 'Che orari fai?')],
    moduli: [{ id: 'fornitori', nome: 'Fornitori', icona: 'negozio', titolo: 'nome', campi: [CAMPO('nome', 'Fornitore'), CAMPO('telefono', 'Telefono'), CAMPO('cosa', 'Cosa ti porta'), CAMPO('giorno', 'Giorno d\'ordine')] }],
    sezioni: []
  },
  freelance: {
    nome: 'Freelance e creativi', icona: 'sparkle', esempio: 'grafici, fotografi, social media manager',
    domande: [CAMPO('strumenti', 'Con cosa lavori di solito?')],
    moduli: [{ id: 'progetti', nome: 'Progetti', icona: 'squares-four', titolo: 'nome', campi: [CAMPO('nome', 'Progetto'), CAMPO('cliente', 'Cliente', 'cliente'), CAMPO('consegna', 'Consegna', 'data'), CAMPO('stato', 'Stato', 'scelta', { scelte: ['brief', 'in lavoro', 'consegnato'] })] }],
    sezioni: []
  },
  altro: {
    nome: 'Un\'altra attività', icona: 'squares-four', esempio: 'qualsiasi lavoro che non sta negli altri: Mirion parte dal nucleo',
    domande: [CAMPO('cosa', 'In due parole, come lavori di solito?')],
    moduli: [],
    sezioni: []
  }
}
const TONI = { cortese: 'Cortese e caldo', breve: 'Breve e diretto', formale: 'Formale' }
// da dove arrivano i dati e dove stanno oggi (idea di Marco, 28-11): dalle risposte Mirion propone come portarli dentro in automatico
const FONTI_DA = { mail: ['Mail', 'paper-plane-tilt'], whatsapp: ['WhatsApp e SMS', 'messaggio'], telefono: ['Telefonate', 'device-mobile'], booking: ['Booking, Airbnb, portali', 'calendar-dots'], sito: ['Modulo del sito', 'desktop'], persona: ['Di persona, al banco', 'negozio'] }
const FONTI_DOVE = { excel: ['Excel o fogli Google', 'file'], carta: ['Quaderno, agenda, carta', 'notebook'], gestionale: ['Un altro gestionale', 'squares-four'], rubrica: ['Rubrica e note del telefono', 'device-mobile'], cartelle: ['Cartelle sul PC o su Drive', 'folder-simple'], testa: ['A memoria', 'cervello'] }
// i collegamenti: «come» dice cosa succederà con l'API vera; nella prova «fai» lo simula con dati inventati
function collegamenti (c = DATI.cervello) {
  const da = c?.fonti?.da ?? [], dove = c?.fonti?.dove ?? [], bnb = c?.settore === 'bnb'
  const prova = testo => () => { INC.testo = testo; INC.proposte = null; location.hash = 'oggi'; disegna(); avviso('Ho messo un esempio in Incasella: premi «Incasella».') }
  const L = []
  if (da.includes('mail')) L.push({ id: 'mail', icona: 'paper-plane-tilt', titolo: 'Le mail arrivano da sole in Incasella', cosa: `Inoltri (o imposti l'inoltro automatico) a ${(c.attivita || 'tua').toLowerCase().replace(/[^a-z0-9]+/g, '')}@in.mirion.it: l'IA legge e propone dove va ogni cosa.`, auto: 'automatico', fai: prova(bnb ? 'Da: booking@mail.it\nNuova prenotazione: Jan Novak, arrivo ' + dataBella(giornoISO(new Date(Date.now() + 5 * 864e5))) + ', 2 notti, 2 persone, camera Lavanda. Lingua: inglese.' : 'Da: anna.colombo@mail.it\nBuongiorno, sono Anna Colombo (anna.colombo@mail.it). Vorrei un preventivo per tinteggiare il soggiorno, circa 40 mq. Potete passare giovedì alle 17?'), bottone: 'Prova con una mail' })
  if (da.includes('whatsapp') || da.includes('telefono')) L.push({ id: 'chat', icona: 'messaggio', titolo: 'WhatsApp e telefonate: incolla o detta', cosa: 'Copi la chat (o detti un vocale) in Incasella dal telefono. Con l\'API vera: il numero WhatsApp Business dell\'attività inoltra da solo.', auto: 'mezzo automatico', fai: prova(bnb ? 'Messaggio di Sophie: arriviamo verso le 18, possiamo lasciare le valigie prima? Grazie!\nRicordati di comprare le capsule del caffè.' : 'Chat con Luca: domani alle 8 sono al cantiere Verdi, servono 3 sacchi di colla.\nPagato 95 € di silicone e stucco.'), bottone: 'Prova con una chat' })
  if (da.includes('booking')) L.push({ id: 'booking', icona: 'calendar-dots', titolo: 'Prenotazioni da Booking e Airbnb', cosa: 'Incolli il link del calendario (iCal) di ogni alloggio: gli arrivi entrano da soli in Arrivi e in Calendario.', auto: 'automatico', fai: () => cambia(d => { const g = n => giornoISO(new Date(Date.now() + n * 864e5)); d.raccolte ??= {}; (d.raccolte.arrivi ??= []).unshift({ id: id(), ospite: 'Prenotazione Booking 4471', alloggio: 'Camera Ulivo', arrivo: g(6), partenza: g(8), persone: 2, lingua: '', creato: new Date().toISOString() }); d.eventi.push({ id: id(), titolo: 'Check-in prenotazione Booking 4471', giorno: g(6), ora: '15:00' }); (d.cervello.collegati ??= {}).booking = oggiISO() }), bottone: 'Collega (simulato)' })
  if (da.includes('sito')) L.push({ id: 'sito', icona: 'desktop', titolo: 'Il modulo del sito scrive in Mirion', cosa: 'Le richieste del modulo contatti diventano clienti nuovi e task «da richiamare».', auto: 'automatico', fai: prova('Richiesta dal sito: Giorgio Riva, giorgio.riva@mail.it, 347 222 1111. Chiede informazioni e un appuntamento la settimana prossima.'), bottone: 'Prova con una richiesta' })
  if (dove.includes('excel') || dove.includes('gestionale')) L.push({ id: 'foglio', icona: 'upload-simple', titolo: dove.includes('gestionale') ? 'Porta dentro il vecchio gestionale' : 'Importa i tuoi fogli Excel', cosa: 'Salvi il foglio (o l\'esportazione del gestionale) in CSV e lo carichi: Mirion riconosce le colonne e mette clienti o righe del tuo settore al posto giusto. Si fa una volta sola.', auto: 'una volta', importa: true })
  if (dove.includes('carta')) L.push({ id: 'carta', icona: 'notebook', titolo: 'Quaderno e bolle: una foto', cosa: 'Fotografi la pagina o la bolla e l\'IA la trascrive in Incasella. Nella prova: scrivi o detta le righe in Incasella.', auto: 'mezzo automatico', fai: prova('Dal quaderno: lunedì consegna piastrelle da Edilnord, bolla 118, 240 €.\nChiamare il signor Bianchi per il saldo.'), bottone: 'Prova con un appunto' })
  if (dove.includes('cartelle')) L.push({ id: 'cartelle', icona: 'folder-simple', titolo: 'Le cartelle nella pagina File', cosa: 'Trascini le cartelle in File e l\'IA propone come riordinarle.', auto: 'una volta', fai: () => { location.hash = 'file' }, bottone: 'Apri File' })
  if (dove.includes('rubrica')) L.push({ id: 'rubrica', icona: 'device-mobile', titolo: 'I contatti dal telefono', cosa: 'Esporti la rubrica (file .vcf o CSV) e la carichi: diventano i tuoi clienti.', auto: 'una volta', importa: true })
  if (dove.includes('testa') || !L.length) L.push({ id: 'sera', icona: 'cervello', titolo: 'Due righe la sera', cosa: 'Quello che tieni a memoria lo scrivi o lo detti in Incasella a fine giornata: Mirion lo mette a posto.', auto: 'abitudine', fai: prova('Oggi: sentito Rossi, vuole il preventivo entro venerdì. Domani alle 9 dal commercialista.'), bottone: 'Prova' })
  return L
}
// import CSV vero (anche nella prova): prima riga = nomi delle colonne
function leggiCSV (testo) {
  const sep = (testo.split('\n')[0].match(/;/g)?.length ?? 0) > (testo.split('\n')[0].match(/,/g)?.length ?? 0) ? ';' : ','
  const righe = []; let r = [], v = '', q = false
  for (let i = 0; i < testo.length; i++) { const ch = testo[i]
    if (q) { if (ch === '"' && testo[i + 1] === '"') { v += '"'; i++ } else if (ch === '"') q = false; else v += ch }
    else if (ch === '"') q = true; else if (ch === sep) { r.push(v); v = '' } else if (ch === '\n' || ch === '\r') { if (ch === '\r' && testo[i + 1] === '\n') i++; r.push(v); if (r.some(x => x.trim())) righe.push(r); r = []; v = '' } else v += ch }
  r.push(v); if (r.some(x => x.trim())) righe.push(r)
  return righe
}
function importaCSV (testo) {
  const righe = leggiCSV(testo); if (righe.length < 2) return avviso('Il file non ha righe da importare.', 'no')
  const norm = x => x.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z]/g, '')
  const testa = righe[0].map(norm)
  const trova = (...nomi) => testa.findIndex(h => nomi.some(n => h.startsWith(n)))
  const mods = SETTORI[DATI.cervello?.settore]?.moduli ?? []
  const punti = m => m.campi.filter(f => testa.some(h => h.startsWith(norm(f.k)) || h.startsWith(norm(f.t)))).length
  const mod = mods.map(m => [m, punti(m)]).sort((a, b) => b[1] - a[1])[0]
  const iMail = trova('mail', 'email', 'posta'), iTel = trova('tel', 'cell', 'numero'), iNome = trova('nome', 'cliente', 'ragione', 'contatto', 'ospite')
  const dati = righe.slice(1)
  if (mod && mod[1] >= 2 && mod[1] > (iMail >= 0) + (iTel >= 0) + 1) {
    const m = mod[0]
    cambia(d => { d.raccolte ??= {}; d.raccolte[m.id] ??= []; for (const r of dati) { const x = { id: id(), creato: new Date().toISOString() }; for (const f of m.campi) { const i = testa.findIndex(h => h.startsWith(norm(f.k)) || h.startsWith(norm(f.t))); const val = i >= 0 ? (r[i] ?? '').trim() : ''; x[f.k] = f.tipo === 'cliente' ? (DATI.clienti.find(c => c.nome.toLowerCase() === val.toLowerCase())?.id ?? null) : f.tipo === 'numero' ? (Number(val.replace(',', '.')) || null) : f.tipo === 'data' ? (val.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/) ? val.replace(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/, (_, g, mm, a) => `${a}-${mm.padStart(2, '0')}-${g.padStart(2, '0')}`) : val) : val } d.raccolte[m.id].push(x) } (d.cervello.collegati ??= {}).foglio = oggiISO() })
    return avviso(`Importate ${dati.length} righe in ${m.nome}.`)
  }
  if (iNome < 0) return avviso('Non trovo una colonna «nome»: rinomina la prima riga e riprova.', 'no')
  let gia = 0
  cambia(d => { for (const r of dati) if ((r[iNome] ?? '').trim()) { if (d.clienti.some(c => c.nome.trim().toLowerCase() === r[iNome].trim().toLowerCase())) { gia++; continue } d.clienti.push({ id: id(), nome: r[iNome].trim(), mail: iMail >= 0 ? (r[iMail] ?? '').trim() : '', telefono: iTel >= 0 ? (r[iTel] ?? '').trim() : '', creato: new Date().toISOString() }) } if (d.cervello) (d.cervello.collegati ??= {}).foglio = oggiISO() })
  avviso(`Importati ${dati.length - gia} clienti${gia ? `, ${gia} c'erano già` : ''}.`)
}
const ESEMPIO_CSV = { artigiani: 'Cantiere;Cliente;Indirizzo;Inizio;Stato\nTetto Gamba;Famiglia Bianchi;Via Monte 4;12/01/2027;aperto\nCappotto condominio Sole;Verdi Costruzioni;Via Sole 21;20/01/2027;aperto', bnb: 'Ospite;Alloggio;Arrivo;Partenza;Persone;Lingua\nKarin Weber;Camera Ulivo;14/12/2026;16/12/2026;2;tedesco\nTom Baker;Camera Lavanda;20/12/2026;23/12/2026;2;inglese', altro: 'Nome;Mail;Telefono\nAnna Colombo;anna.colombo@mail.it;333 444 5555\nGiorgio Riva;giorgio.riva@mail.it;347 222 1111\nStudio Ferri;info@studioferri.it;035 777 8888' }
function cartaCollegamenti () {
  const c = DATI.cervello; const tit = ruolo() === 'titolare'
  const sceglie = (gruppo, voci) => el('div', { class: 'chips' }, Object.entries(voci).map(([k, [t, i]]) => el('button', { class: 'chip', type: 'button', disabled: !tit, 'aria-pressed': String(Boolean(c.fonti?.[gruppo]?.includes(k))), onclick: () => cambia(d => { d.cervello.fonti ??= { da: [], dove: [] }; const l = d.cervello.fonti[gruppo] ??= []; const i2 = l.indexOf(k); if (i2 >= 0) l.splice(i2, 1); else l.push(k) }) }, ic(i), ' ', t)))
  const file = el('input', { type: 'file', accept: '.csv,text/csv', hidden: true, onchange: async e => { const f = e.target.files[0]; if (f) importaCSV(await f.text()) } })
  return [el('span', { class: 'piccolo', testo: 'Da dove ti arrivano richieste, clienti e ordini?' }), sceglie('da', FONTI_DA),
    el('span', { class: 'piccolo', testo: 'Dove li tieni adesso?' }), sceglie('dove', FONTI_DOVE),
    el('span', { class: 'sopra', style: { 'margin-top': '6px' }, testo: 'Come li porta dentro Mirion' }),
    el('div', { class: 'collegamenti' }, collegamenti().map(k => el('div', { class: 'collegamento' + (c.collegati?.[k.id] ? ' fatto' : '') },
      el('div', { class: 'icona-tonda' }, ic(c.collegati?.[k.id] ? 'check' : k.icona)),
      el('div', { class: 'testo' }, el('b', { testo: k.titolo }), el('small', { testo: k.cosa }), el('span', { class: 'etichetta ' + (k.auto === 'automatico' ? 'ok' : ''), testo: c.collegati?.[k.id] ? 'collegato (simulato)' : k.auto })),
      tit ? (k.importa ? el('div', { class: 'riga', style: { gap: '6px' } }, file, el('button', { class: 'quieto', type: 'button', onclick: () => file.click() }, ic('upload-simple'), 'Carica CSV'), el('button', { class: 'quieto', type: 'button', onclick: () => importaCSV(ESEMPIO_CSV[c.settore] ?? ESEMPIO_CSV.altro) }, 'Esempio')) : el('button', { class: 'quieto', type: 'button', onclick: k.fai }, k.bottone)) : null))),
    el('p', { class: 'piccolo', style: { margin: 0 }, testo: 'Nella prova i collegamenti sono simulati (l\'import CSV invece funziona davvero). Con l\'API vera: mail e calendari arrivano da soli, e niente si salva senza la tua approvazione.' })]
}
// quello che le card IA ricevono: poche righe, mai i dati dei clienti
function riassuntoCervello () {
  const c = DATI.cervello; if (!c) return ''
  const st = SETTORI[c.settore]
  const r = [`${c.attivita || IO?.azienda || ''}${st ? ' · ' + st.nome : ''}${c.descrizione ? ': ' + c.descrizione : ''}`]
  if (c.servizi?.length) r.push('Servizi e prezzi: ' + c.servizi.map(x => `${x.nome} ${x.prezzo ? x.prezzo + ' €' + (x.unita ? '/' + x.unita : '') : ''}`.trim()).join('; '))
  if (c.tono) r.push('Tono dei messaggi: ' + (TONI[c.tono] ?? c.tono).toLowerCase())
  for (const d of st?.domande ?? []) if (c.risposte?.[d.k]) r.push(`${d.t.replace(/\?.*$/, '')}: ${c.risposte[d.k]}`)
  for (const sz of st?.sezioni ?? []) for (const d of sz.domande) if (c.sezioni?.[sz.id]?.[d.k]) r.push(`${sz.titolo}, ${d.t.replace(/\?.*$/, '').toLowerCase()}: ${c.sezioni[sz.id][d.k]}`)
  if (c.fonti?.da?.length) r.push('I dati arrivano da: ' + c.fonti.da.map(k => FONTI_DA[k]?.[0] ?? k).join(', ').toLowerCase())
  if (c.regole?.length) r.push('Regole: ' + c.regole.join('; '))
  if (c.note) r.push('Note: ' + c.note)
  return r.join('\n')
}
const sezioniNuove = () => { const c = DATI.cervello; if (!c?.settore) return []; return (SETTORI[c.settore]?.sezioni ?? []).filter(sz => sz.da > (c.versione ?? 1) && !c.sezioni?.[sz.id]) }

// l'avviso in Oggi: il software ha imparato una cosa nuova per il tuo lavoro
function avvisoNovita () {
  if (ruolo() !== 'titolare') return null
  const nuove = sezioniNuove(); if (!nuove.length) return null
  return el('a', { class: 'novita', href: '#cervello' }, el('div', { class: 'icona-tonda' }, ic('cervello')),
    el('div', { class: 'testo' }, el('b', { testo: `Mirion ha imparato una cosa nuova: ${nuove.map(x => x.titolo.toLowerCase()).join(', ')}` }), el('small', { testo: `${nuove[0].perche} Completa ${nuove.reduce((s, x) => s + x.domande.length, 0)} cose nel tuo Cervello.` })),
    el('span', { class: 'bot', testo: 'Completa' }))
}

function avvisoCollegamenti () {
  const c = DATI.cervello; if (ruolo() !== 'titolare' || !c?.settore || Object.keys(c.collegati ?? {}).length) return null
  const k = collegamenti(); if (!c.fonti?.da?.length && !c.fonti?.dove?.length) return null
  return el('a', { class: 'novita', href: '#cervello', onclick: () => { cervelloAperto = 'fonti' } }, el('div', { class: 'icona-tonda' }, ic('upload-simple')),
    el('div', { class: 'testo' }, el('b', { testo: `Porta dentro i tuoi dati: ${k.length} ${k.length === 1 ? 'collegamento pronto' : 'collegamenti pronti'}` }), el('small', { testo: k.map(x => x.titolo).join(' · ') })),
    el('span', { class: 'bot', testo: 'Vedi' }))
}
// la card «Incasella»: butti dentro quello che hai, l'IA (leggendo il Cervello) propone dove va ogni cosa, tu approvi
const INC = { testo: '', attesa: false, proposte: null }
const NOMI_CASELLA = { task: ['Task', 'check-square'], evento: ['Calendario', 'calendar-dots'], cliente: ['Cliente nuovo', 'user-plus'], movimento: ['Conti', 'conti'], nota: ['Nota', 'notebook'] }
const modulo = id => SETTORI[DATI.cervello?.settore]?.moduli.find(m => m.id === id)
async function incasella () {
  if (!INC.testo.trim()) return avviso('Incolla prima qualcosa: una mail, degli appunti, un messaggio.', 'no')
  INC.attesa = true; disegna()
  try {
    const mod = SETTORI[DATI.cervello?.settore]?.moduli ?? []
    const r = await chiediIA('incasella', { testo: INC.testo, oggi: oggiISO(), clienti: DATI.clienti.map(c => c.nome), squadra: (IO?.squadra ?? []).map(m => m.nome), raccolte: mod.map(m => ({ id: m.id, nome: m.nome, campi: m.campi.map(c => c.k) })) })
    INC.proposte = r.proposte.map(p => ({ ...p, si: true }))
    if (!INC.proposte.length) { INC.proposte = null; avviso('Non ho trovato niente da incasellare.') }
  } catch (e) { avviso(e.message, 'no') }
  INC.attesa = false; disegna()
}
function applicaIncasella () {
  const scelte = INC.proposte.filter(p => p.si); if (!scelte.length) return
  const chiDa = n => n ? (IO?.squadra ?? []).find(m => m.nome.toLowerCase().startsWith(n.toLowerCase().split(' ')[0]))?.id ?? null : null
  const cliDa = n => n ? DATI.clienti.find(c => c.nome.toLowerCase().includes(n.toLowerCase()) || n.toLowerCase().includes(c.nome.toLowerCase().split(' ').at(-1)))?.id ?? null : null
  const num = v => Number(String(v ?? '').replace(',', '.')) || 0
  cambia(d => {
    for (const p of scelte) {
      const c = p.campi
      if (p.casella === 'task') d.task.unshift({ id: id(), titolo: c.titolo || 'Da fare', scadenza: c.scadenza || null, fatta: false, creata: new Date().toISOString(), chi: chiDa(c.chi), da: IO?.io ?? null, storia: [{ quando: new Date().toISOString(), chi: ioId(), cosa: 'l\'ha creata da Incasella' }] })
      else if (p.casella === 'evento') d.eventi.push({ id: id(), titolo: c.titolo || 'Appuntamento', giorno: c.giorno || oggiISO(), ora: c.ora || null, luogo: c.luogo || null, chi: chiDa(c.chi), creato: new Date().toISOString(), da: ioId(), storia: [{ quando: new Date().toISOString(), chi: ioId(), cosa: 'l\'ha aggiunto da Incasella' }] })
      else if (p.casella === 'cliente') d.clienti.push({ id: id(), nome: c.nome || 'Cliente nuovo', mail: c.mail || '', telefono: c.telefono || '', creato: new Date().toISOString() })
      else if (p.casella === 'movimento') d.movimenti.push({ id: id(), tipo: c.tipo === 'uscita' ? 'uscita' : 'entrata', importo: num(c.importo), descrizione: c.descrizione || '', giorno: oggiISO(), cliente: c.tipo === 'uscita' ? null : cliDa(c.cliente), incassato: c.tipo === 'uscita' || /^s/i.test(c.incassato || '') })
      else if (p.casella === 'nota') d.note.unshift({ id: id(), titolo: c.titolo || 'Nota', testo: c.testo || '', modificata: new Date().toISOString() })
      else if (modulo(p.casella)) { d.raccolte ??= {}; (d.raccolte[p.casella] ??= []).unshift({ id: id(), ...Object.fromEntries(modulo(p.casella).campi.map(f => [f.k, f.tipo === 'cliente' ? cliDa(c[f.k]) : f.tipo === 'numero' ? (c[f.k] ? num(c[f.k]) : null) : (c[f.k] ?? '')])), creato: new Date().toISOString() }) }
    }
  })
  avviso(`Messe a posto ${scelte.length} cose.`); INC.proposte = null; INC.testo = ''; disegna()
}
function cartaIncasella () {
  if (ruolo() === 'collaboratore') return null
  if (INC.attesa) return cartaIA('Incasella', null, attesaIA('L\'IA legge il tuo Cervello e mette ogni cosa al suo posto…'))
  if (INC.proposte) {
    const valore = (p, k) => { const v = p.campi[k]; const f = modulo(p.casella)?.campi.find(x => x.k === k); return f?.tipo === 'data' || /giorno|scadenza|arrivo|partenza|inizio|consegna/.test(k) ? dataBella(v) || v : k === 'importo' ? euro(Number(v)) : v }
    return cartaIA('Incasella: ecco dove va ogni cosa', () => { INC.proposte = null; disegna() },
      el('p', { class: 'piccolo', style: { margin: '0 0 8px' }, testo: 'Togli la spunta a quello che non vuoi. Niente si salva finché non premi «Metti a posto».' }),
      INC.proposte.map(p => {
        const [nome, icona] = NOMI_CASELLA[p.casella] ?? [modulo(p.casella)?.nome ?? p.casella, modulo(p.casella)?.icona ?? 'squares-four']
        return el('div', { class: 'proposta inc' },
          el('button', { class: 'spunta', type: 'button', role: 'checkbox', 'aria-checked': String(p.si), 'aria-label': 'Tieni', onclick: () => { p.si = !p.si; disegna() } }, p.si ? ic('check') : null),
          el('div', {}, el('div', { class: 'riga', style: { gap: '8px' } }, el('span', { class: 'casella-dest' }, ic(icona), nome), el('small', { class: 'piccolo', testo: p.perche })),
            el('div', { class: 'campi-inc' }, Object.keys(p.campi).map(k => el('span', {}, el('small', { testo: k }), el('b', { testo: valore(p, k) }))))))
      }),
      el('div', { class: 'riga', style: { 'justify-content': 'flex-end', 'margin-top': '12px' } },
        el('button', { class: 'quieto', type: 'button', onclick: () => { INC.proposte = null; disegna() } }, ic('pencil-simple'), 'Cambia il testo'),
        el('button', { class: 'bot', type: 'button', disabled: !INC.proposte.some(p => p.si), onclick: applicaIncasella }, ic('check'), `Metti a posto ${INC.proposte.filter(p => p.si).length} cose`)), usoIA())
  }
  return cartaIA('Incasella', null,
    el('p', { class: 'piccolo', style: { margin: '0 0 8px' }, testo: 'Butta qui quello che hai: una mail, appunti, un vocale trascritto, il testo di una bolla. L\'IA legge il tuo Cervello e propone dove va ogni cosa.' }),
    areaTesto(INC.testo, { placeholder: DATI.cervello?.settore === 'bnb' ? 'Es.: Prenotazione famiglia Weber, arrivo venerdì 2 notti 3 persone, tedeschi. Ricordati di comprare le capsule del caffè. Pagata la lavanderia 85 €.' : 'Es.: Domani alle 9 sopralluogo da Bianchi con Giulia. Pagato 120 € di colla (bolla 33). Ricordati di ordinare le piastrelle per Luca entro venerdì.', 'aria-label': 'Testo da incasellare', style: { 'min-height': '90px' } }, v => { INC.testo = v }),
    el('div', { class: 'riga', style: { 'justify-content': 'flex-end', 'margin-top': '10px' } }, el('button', { class: 'bot', type: 'button', onclick: incasella }, ic('vassoio'), 'Incasella')))
}

// le raccolte del settore (Cantieri, Arrivi, Pratiche…): una pagina sola che si disegna dai campi del settore
const RACC = {}
function pRaccolta (mid) {
  const m = modulo(mid); if (!m) return [testa('Non c\'è'), vuoto('Questa pagina non c\'è per il tuo settore.')]
  const righe = DATI.raccolte?.[mid] ?? []
  const nuova = RACC[mid] ??= {}
  const casella = f => {
    if (f.tipo === 'cliente') return tendina(el('button', { class: 'quieto', type: 'button' }, ic('users-three'), DATI.clienti.find(c => c.id === nuova[f.k])?.nome || f.t, ic('caret-down')), () => DATI.clienti.map(c => ({ testo: c.nome, scelta: c.id === nuova[f.k], fai: () => { nuova[f.k] = c.id; disegna() } })))
    if (f.tipo === 'scelta') return tendina(el('button', { class: 'quieto', type: 'button' }, nuova[f.k] || f.t, ic('caret-down')), () => f.scelte.map(x => ({ testo: x, scelta: x === nuova[f.k], fai: () => { nuova[f.k] = x; disegna() } })))
    return el('input', { class: 'casella', type: f.tipo === 'data' ? 'date' : 'text', inputmode: f.tipo === 'numero' ? 'decimal' : null, placeholder: f.t, 'aria-label': f.t, value: nuova[f.k] ?? '', oninput: e => { nuova[f.k] = e.target.value }, style: f.tipo === 'data' ? { flex: '0 0 170px' } : null })
  }
  const aggiungi = () => {
    if (!String(nuova[m.titolo] ?? '').trim()) return avviso(`Scrivi almeno «${m.campi.find(f => f.k === m.titolo).t}».`, 'no')
    const r = { id: id(), creato: new Date().toISOString() }
    for (const f of m.campi) r[f.k] = f.tipo === 'numero' ? (nuova[f.k] ? Number(String(nuova[f.k]).replace(',', '.')) : null) : (nuova[f.k] ?? (f.tipo === 'scelta' ? f.scelte[0] : ''))
    RACC[mid] = {}; cambia(d => { d.raccolte ??= {}; (d.raccolte[mid] ??= []).unshift(r) })
  }
  const mostra = (f, v) => f.tipo === 'cliente' ? DATI.clienti.find(c => c.id === v)?.nome : f.tipo === 'data' ? dataBella(v) : v
  const stato = m.campi.find(f => f.tipo === 'scelta')
  const st = SETTORI[DATI.cervello.settore]
  return [testa(m.nome, `${righe.length} in tutto · pagina del settore ${st.nome.toLowerCase()}, dal tuo Cervello`),
    m.da > (DATI.cervello.versione ?? 1) ? el('p', { class: 'piccolo novita-mini' }, ic('sparkle'), ' Pagina nuova: Mirion l\'ha aggiunta per il tuo settore.') : null,
    el('div', { class: 'riga' }, m.campi.map(casella), el('button', { class: 'bot', type: 'button', onclick: aggiungi }, ic('plus'), 'Aggiungi')),
    el('div', { class: 'sez' }, righe.length ? el('div', { class: 'elenco' }, righe.map(r => el('div', { class: 'voce-riga' }, el('div', { class: 'icona-tonda' }, ic(m.icona)),
      el('div', { class: 'testo' }, el('b', { testo: mostra(m.campi.find(f => f.k === m.titolo), r[m.titolo]) || '—' }), el('small', { testo: m.campi.filter(f => f.k !== m.titolo && f !== stato && r[f.k] != null && r[f.k] !== '').map(f => `${f.t.toLowerCase()} ${mostra(f, r[f.k])}`).join(' · ') })),
      stato ? tendina(el('button', { class: 'etichetta ' + (r[stato.k] === stato.scelte.at(-1) ? 'ok' : r[stato.k] === stato.scelte[0] ? '' : 'att'), type: 'button', style: { border: 0, cursor: 'pointer', background: r[stato.k] === stato.scelte[0] ? 'var(--vetro2)' : null } }, r[stato.k] || stato.scelte[0]), () => stato.scelte.map(x => ({ testo: x, scelta: x === r[stato.k], fai: () => cambia(d => { d.raccolte[mid].find(y => y.id === r.id)[stato.k] = x }) })), { destra: true }) : null,
      el('div', { class: 'azioni' }, el('button', { class: 'quieto', type: 'button', 'aria-label': 'Elimina', onclick: async () => { if (await conferma({ titolo: 'Eliminare?', testo: String(mostra(m.campi.find(f => f.k === m.titolo), r[m.titolo]) ?? ''), si: 'Elimina', pericolo: true })) cambia(d => { d.raccolte[mid] = d.raccolte[mid].filter(y => y.id !== r.id) }) } }, ic('trash'))))))
      : vuoto(`Ancora niente. Aggiungi qui sopra, o butta il testo in «Incasella» nella pagina Oggi.`))]
}

// Il mio Cervello: la scheda dell'attività, a sezioni; il titolare la cambia, il responsabile la legge
let cervelloAperto = null
function pCervello () {
  const c = DATI.cervello ?? {}; const st = SETTORI[c.settore]
  const tit = ruolo() === 'titolare'
  const nuove = sezioniNuove()
  const scrivi = (fn) => { fn(DATI.cervello); clearTimeout(scrivi.t); scrivi.t = setTimeout(salva, 400) }
  const campo = (f, valore, salvaIn) => el('label', { class: 'campo' }, el('span', { testo: f.t }), el('input', { class: 'casella', value: valore ?? '', disabled: !tit, inputmode: f.tipo === 'numero' ? 'decimal' : null, oninput: e => scrivi(cv => salvaIn(cv, e.target.value)) }))
  const sezione = (idS, titolo, icona, sotto, ...dentro) => {
    const aperta = cervelloAperto === idS
    return el('div', { class: 'sez-cervello' + (aperta ? ' aperta' : '') },
      el('button', { class: 'sez-cervello-cima', type: 'button', 'aria-expanded': String(aperta), onclick: () => { cervelloAperto = aperta ? null : idS; disegna() } }, el('div', { class: 'icona-tonda' }, ic(icona)), el('div', { class: 'testo' }, el('b', { testo: titolo }), el('small', { testo: sotto })), ic(aperta ? 'caret-up' : 'caret-down')),
      aperta ? el('div', { class: 'sez-cervello-corpo' }, dentro) : null)
  }
  const servizi = c.servizi ?? []
  const riempite = [c.attivita, c.descrizione, servizi.length, c.tono, c.fonti?.da?.length, ...(st?.domande ?? []).map(d => c.risposte?.[d.k]), c.regole?.length].filter(Boolean).length
  const totale = 7 + (st?.domande.length ?? 0)
  return [testa('Il mio Cervello', tit ? 'quello che Mirion e l\'IA sanno della tua attività: cambialo quando vuoi' : `il Cervello di ${IO.titolare}: lo cambia solo il titolare`),
    el('div', { class: 'cervello-cima' },
      el('div', { class: 'anello', style: { '--pc': Math.round(riempite / totale * 100) } }, el('b', { testo: Math.round(riempite / totale * 100) + '%' }), el('small', { testo: 'completo' })),
      el('div', {}, el('h2', { testo: c.attivita || IO?.azienda }), el('div', { class: 'riga', style: { gap: '8px', 'margin-top': '6px' } }, el('span', { class: 'etichetta grado-titolare' }, st?.nome ?? 'Settore da scegliere'), el('span', { class: 'piccolo', testo: `versione ${c.versione ?? 1} · Mirion è alla ${CERVELLO_V}` })),
        el('p', { class: 'piccolo', style: { margin: '8px 0 0' }, testo: 'Da qui Mirion sceglie le pagine del tuo settore e le card IA prendono listino, tono e regole. All\'IA arriva solo questa scheda, mai i dati dei tuoi clienti.' }))),
    nuove.map(sz => el('div', { class: 'novita' }, el('div', { class: 'icona-tonda' }, ic('sparkle')),
      el('div', { class: 'testo' }, el('b', { testo: 'Novità: ' + sz.titolo }), el('small', { testo: sz.perche }),
        tit ? el('div', { class: 'domande-novita' }, sz.domande.map(d => campo(d, c.sezioni?.[sz.id]?.[d.k], (cv, v) => { cv.sezioni ??= {}; (cv.sezioni[sz.id] ??= {})[d.k] = v })),
          el('button', { class: 'bot', type: 'button', onclick: () => cambia(d => { d.cervello.sezioni ??= {}; d.cervello.sezioni[sz.id] ??= {}; if (!sezioniNuove().length || sezioniNuove().every(x => d.cervello.sezioni[x.id])) d.cervello.versione = CERVELLO_V }) }, ic('check'), 'Fatto')) : null))),
    el('div', { class: 'sezioni-cervello' },
      sezione('chi', 'Chi sono', 'house', c.descrizione || 'nome, cosa fai, il settore',
        campo(CAMPO('a', 'Nome dell\'attività'), c.attivita, (cv, v) => { cv.attivita = v }),
        campo(CAMPO('d', 'Cosa fai, in una riga'), c.descrizione, (cv, v) => { cv.descrizione = v }),
        el('span', { class: 'piccolo', testo: 'Settore' }),
        el('div', { class: 'chips' }, Object.entries(SETTORI).map(([k, x]) => el('button', { class: 'chip', type: 'button', disabled: !tit, 'aria-pressed': String(c.settore === k), onclick: () => cambia(d => { d.cervello.settore = k }) }, ic(x.icona), ' ', x.nome)))),
      sezione('servizi', 'Servizi e listino', 'conti', servizi.length ? servizi.map(x => x.nome).join(', ') : 'quello che vendi e a quanto',
        servizi.map((x, i) => el('div', { class: 'riga servizio' }, el('input', { class: 'casella', value: x.nome, disabled: !tit, 'aria-label': 'Servizio', oninput: e => scrivi(cv => { cv.servizi[i].nome = e.target.value }) }), el('input', { class: 'casella', value: x.prezzo ?? '', disabled: !tit, inputmode: 'decimal', 'aria-label': 'Prezzo €', style: { flex: '0 0 100px' }, oninput: e => scrivi(cv => { cv.servizi[i].prezzo = Number(e.target.value.replace(',', '.')) || 0 }) }), el('input', { class: 'casella', value: x.unita ?? '', disabled: !tit, placeholder: 'ora, mq…', 'aria-label': 'Unità', style: { flex: '0 0 110px' }, oninput: e => scrivi(cv => { cv.servizi[i].unita = e.target.value }) }), tit ? el('button', { class: 'quieto', type: 'button', 'aria-label': 'Togli', onclick: () => cambia(d => { d.cervello.servizi.splice(i, 1) }) }, ic('x')) : null)),
        tit ? el('button', { class: 'quieto', type: 'button', onclick: () => cambia(d => { (d.cervello.servizi ??= []).push({ nome: '', prezzo: 0, unita: '' }) }) }, ic('plus'), 'Aggiungi servizio') : null),
      sezione('tono', 'Come scrivi ai clienti', 'messaggio', TONI[c.tono] ?? 'il tono dei messaggi',
        el('div', { class: 'chips' }, Object.entries(TONI).map(([k, t]) => el('button', { class: 'chip', type: 'button', disabled: !tit, 'aria-pressed': String(c.tono === k), onclick: () => cambia(d => { d.cervello.tono = k }) }, t)))),
      sezione('fonti', 'I tuoi dati: da dove arrivano', 'upload-simple', c.fonti?.da?.length ? [...c.fonti.da.map(k => FONTI_DA[k]?.[0]), ...(c.fonti.dove ?? []).map(k => FONTI_DOVE[k]?.[0])].filter(Boolean).join(', ') : 'mail, WhatsApp, Excel, quaderno… e come portarli dentro', cartaCollegamenti()),
      st ? sezione('settore', 'Il tuo lavoro', st.icona, st.domande.map(d => c.risposte?.[d.k]).filter(Boolean).join(' · ') || 'le cose del tuo settore',
        st.domande.map(d => campo(d, c.risposte?.[d.k], (cv, v) => { (cv.risposte ??= {})[d.k] = v })),
        (st.sezioni ?? []).filter(sz => c.sezioni?.[sz.id]).map(sz => [el('span', { class: 'sopra', testo: sz.titolo }), sz.domande.map(d => campo(d, c.sezioni[sz.id][d.k], (cv, v) => { cv.sezioni[sz.id][d.k] = v }))])) : null,
      sezione('regole', 'Le tue regole', 'check-square', c.regole?.length ? `${c.regole.length} regole` : 'quello che Mirion e l\'IA devono rispettare',
        (c.regole ?? []).map((r, i) => el('div', { class: 'riga servizio' }, el('input', { class: 'casella', value: r, disabled: !tit, 'aria-label': 'Regola', oninput: e => scrivi(cv => { cv.regole[i] = e.target.value }) }), tit ? el('button', { class: 'quieto', type: 'button', 'aria-label': 'Togli', onclick: () => cambia(d => { d.cervello.regole.splice(i, 1) }) }, ic('x')) : null)),
        tit ? el('button', { class: 'quieto', type: 'button', onclick: () => cambia(d => { (d.cervello.regole ??= []).push('') }) }, ic('plus'), 'Aggiungi regola') : null),
      sezione('note', 'Note per l\'IA', 'notebook', c.note ? c.note.slice(0, 60) : 'tutto il resto che conviene sapere',
        el('textarea', { class: 'casella', disabled: !tit, 'aria-label': 'Note', oninput: e => scrivi(cv => { cv.note = e.target.value }) }, c.note ?? ''))),
    sez('Quello che arriva all\'IA', el('pre', { class: 'riassunto-cervello', testo: riassuntoCervello() || '—' }))]
}

// la prima apertura: 5 domande per preparare Mirion al tuo lavoro
const BENV = { passo: 0, settore: null, attivita: '', descrizione: '', servizi: [{ nome: '', prezzo: '', unita: '' }], tono: 'cortese', risposte: {}, fonti: { da: [], dove: [] } }
function pBenvenuto () {
  if (!BENV.settore && IO?.settore && SETTORI[IO.settore]) BENV.settore = IO.settore
  const passi = ['Il tuo lavoro', 'Chi sei', 'Cosa vendi', 'Come scrivi', 'I tuoi dati', 'Le ultime cose']
  const avanti = () => { BENV.passo++; disegna() }, indietro = () => { BENV.passo--; disegna() }
  const st = SETTORI[BENV.settore]
  const casella = (ph, val, fn, extra = {}) => el('input', { class: 'casella', placeholder: ph, value: val ?? '', oninput: e => fn(e.target.value), ...extra })
  let corpo
  if (BENV.passo === 0) corpo = [el('h2', { testo: 'Che lavoro fai?' }), el('p', { class: 'piccolo', testo: 'Mirion si prepara da solo: pagine, caselle e card IA giuste per te.' }),
    el('div', { class: 'settori' }, Object.entries(SETTORI).map(([k, x]) => el('button', { class: 'settore', type: 'button', 'aria-pressed': String(BENV.settore === k), onclick: () => { BENV.settore = k; disegna() } }, el('div', { class: 'icona-tonda' }, ic(x.icona)), el('b', { testo: x.nome }), el('small', { testo: x.esempio }), el('small', { class: 'moduli-settore', testo: (x.moduli.length ? 'Pagine: ' + x.moduli.map(m => m.nome).join(', ') : 'Solo le pagine di base') }))))]
  else if (BENV.passo === 1) corpo = [el('h2', { testo: 'Come si chiama la tua attività?' }), casella('Es. Idraulica Bianchi', BENV.attivita || IO?.azienda, v => { BENV.attivita = v }), casella('Cosa fai, in una riga', BENV.descrizione, v => { BENV.descrizione = v })]
  else if (BENV.passo === 2) corpo = [el('h2', { testo: 'Cosa vendi, e a quanto?' }), el('p', { class: 'piccolo', testo: 'Anche solo due o tre voci: servono al preventivo dell\'IA.' }),
    BENV.servizi.map((x, i) => el('div', { class: 'riga servizio' }, casella('Servizio', x.nome, v => { x.nome = v }), casella('€', x.prezzo, v => { x.prezzo = v }, { inputmode: 'decimal', style: { flex: '0 0 90px' } }), casella('ora, mq…', x.unita, v => { x.unita = v }, { style: { flex: '0 0 110px' } }))),
    el('button', { class: 'quieto', type: 'button', onclick: () => { BENV.servizi.push({ nome: '', prezzo: '', unita: '' }); disegna() } }, ic('plus'), 'Un altro')]
  else if (BENV.passo === 3) corpo = [el('h2', { testo: 'Come scrivi ai tuoi clienti?' }), el('div', { class: 'chips' }, Object.entries(TONI).map(([k, t]) => el('button', { class: 'chip', type: 'button', 'aria-pressed': String(BENV.tono === k), onclick: () => { BENV.tono = k; disegna() } }, t)))]
  else if (BENV.passo === 4) {
    const sceglie = (gruppo, voci) => el('div', { class: 'chips' }, Object.entries(voci).map(([k, [t, i]]) => el('button', { class: 'chip', type: 'button', 'aria-pressed': String(BENV.fonti[gruppo].includes(k)), onclick: () => { const l = BENV.fonti[gruppo]; const j = l.indexOf(k); if (j >= 0) l.splice(j, 1); else l.push(k); disegna() } }, ic(i), ' ', t)))
    const k = collegamenti({ settore: BENV.settore, attivita: BENV.attivita, fonti: BENV.fonti })
    corpo = [el('h2', { testo: 'Da dove arrivano i tuoi dati, e dove li tieni?' }), el('p', { class: 'piccolo', testo: 'Così Mirion capisce cosa può portare dentro da solo e cosa ti basta incollare.' }),
      el('span', { class: 'sopra', testo: 'Ti arrivano da' }), sceglie('da', FONTI_DA),
      el('span', { class: 'sopra', testo: 'Adesso li tieni in' }), sceglie('dove', FONTI_DOVE),
      BENV.fonti.da.length || BENV.fonti.dove.length ? el('div', { class: 'novita', style: { margin: '4px 0 0' } }, el('div', { class: 'icona-tonda' }, ic('sparkle')), el('div', { class: 'testo' }, el('b', { testo: `Mirion ti preparerà ${k.length} ${k.length === 1 ? 'collegamento' : 'collegamenti'}` }), el('small', { testo: k.map(x => x.titolo).join(' · ') }))) : null]
  }
  else corpo = [el('h2', { testo: 'Le ultime cose sul tuo lavoro' }), (st?.domande ?? []).map(d => el('label', { class: 'campo' }, el('span', { testo: d.t }), casella('', BENV.risposte[d.k], v => { BENV.risposte[d.k] = v })))]
  const fine = BENV.passo === passi.length - 1
  return [el('div', { class: 'benvenuto' },
    el('div', {}, el('span', { class: 'etichetta att', testo: 'Installazione guidata' }), el('p', { class: 'piccolo', style: { margin: '8px 0 0' }, testo: CLIENTE ? 'Poche domande per preparare Mirion sulla tua attività. Si cambia tutto dopo, da «Il mio Cervello».' : 'Le domande da fare insieme in azienda, il primo giorno. Si cambia tutto dopo, da «Il mio Cervello».' })),
    el('div', { class: 'passi' }, passi.map((p, i) => el('span', { class: i < BENV.passo ? 'fatto' : i === BENV.passo ? 'ora' : '' }, el('i', { testo: i < BENV.passo ? '' : String(i + 1) }, i < BENV.passo ? ic('check') : null), p))),
    el('div', { class: 'benvenuto-corpo entra' }, corpo), guidaPasso(),
    el('div', { class: 'riga', style: { 'justify-content': 'space-between' } },
      BENV.passo ? el('button', { class: 'quieto', type: 'button', onclick: indietro }, ic('caret-left'), 'Indietro') : el('span', {}),
      el('button', { class: 'bot', type: 'button', disabled: !BENV.settore, onclick: fine ? () => {
        cambia(d => { d.cervello = { versione: CERVELLO_V, settore: BENV.settore, attivita: BENV.attivita || IO?.azienda || '', descrizione: BENV.descrizione, servizi: BENV.servizi.filter(x => x.nome).map(x => ({ nome: x.nome, prezzo: Number(String(x.prezzo).replace(',', '.')) || 0, unita: x.unita })), tono: BENV.tono, risposte: BENV.risposte, fonti: BENV.fonti, regole: [], sezioni: {} }; d.raccolte ??= {} })
        avviso('Mirion è pronto per il tuo lavoro.'); if (PROVA && leggi('simula') && !VERA()) { nuovoBenv(); leggiLibreria() } else if (VERA()) { nuovoBenv(); location.hash = 'installazione' } else if (BENV.fonti.da.length || BENV.fonti.dove.length) { cervelloAperto = 'fonti'; location.hash = 'cervello' } else location.hash = 'oggi'
      } : avanti }, fine ? [ic('sparkle'), 'Prepara Mirion'] : ['Avanti', ic('caret-right')])))]
}

// ── l'installazione insieme, la libreria della simulazione, il listino dai dati e l'Analisi (Marco, 28-11 sera) ─────────────
// «l'installazione vediamola insieme così da capire cosa fare e cosa non fare»: la casella «Installazione» della prova ha i passi
// con cosa fare ed evitare, una libreria di file come quelli di un cliente vero, «Rifai da zero» (anche ogni volta) e il resoconto di
// cosa Mirion ha riconosciuto e cosa no. Il listino si fa da solo dai preventivi e dalle entrate; l'Analisi dà i consigli dell'IA.
let SIM = null
const simulazione = async () => (SIM ??= await import('./simulazione.js'))
const INS = { lettura: null }
const paccoScelto = () => leggi('pacco') ?? (DATI.cervello?.settore === 'bnb' ? 'bnb' : 'artigiani')
let ZITTO = false
const GUIDA = [
  { passo: 'Il tuo lavoro', fai: 'Fai scegliere a lui il settore, leggendo gli esempi ad alta voce.', evita: 'Non scegliere tu per fare prima: il settore decide pagine, caselle e card.' },
  { passo: 'Chi sei', fai: 'Il nome come lo usa con i clienti, e una riga su cosa fa con le sue parole.', evita: 'Non servono ragione sociale e partita IVA: qui non si usano.' },
  { passo: 'Cosa vendi', fai: 'Due o tre voci bastano. Se ha preventivi o fatture vecchie, lascia vuoto: il listino lo ricava Mirion dai suoi file.', evita: 'Non ricopiare tutto il listino a mano: mezz\'ora persa e cambia comunque.' },
  { passo: 'Come scrivi', fai: 'Fagli leggere un suo messaggio vero a un cliente e scegliete il tono insieme.', evita: 'Non mettere «formale» se scrive su WhatsApp: le bozze sembrerebbero di un altro.' },
  { passo: 'I tuoi dati', fai: 'Fatti aprire telefono e PC: da dove arrivano le richieste e dove segna le cose. Anche il quaderno conta.', evita: 'Non promettere collegamenti automatici dove sono a mano (WhatsApp senza Business, quaderno).' },
  { passo: 'Le ultime cose', fai: 'Le domande del settore: zona, prezzo all\'ora, orari, check-in.', evita: 'Non saltarle: l\'IA le usa per preventivi e risposte.' },
  { passo: 'I suoi file', fai: 'Fatti dare gli export (Excel, banca in CSV, calendario, rubrica) e guardate insieme il resoconto: cosa è entrato e cosa no.', evita: 'Non caricare documenti d\'identità, dati sanitari o password: non servono e sono dati delicati.' }
]
const nuovoBenv = () => Object.assign(BENV, { passo: 0, settore: null, attivita: '', descrizione: '', servizi: [{ nome: '', prezzo: '', unita: '' }], tono: 'cortese', risposte: {}, fonti: { da: [], dove: [] } })
function compilaComeCliente () {
  const p = SIM?.PACCHI[paccoScelto()]; if (!p) return
  Object.assign(BENV, { settore: p.settore, attivita: p.attivita, descrizione: p.descrizione, tono: p.tono, risposte: { ...p.risposte }, fonti: structuredClone(p.fonti), servizi: [{ nome: '', prezzo: '', unita: '' }] })
  disegna()
}
// «La vostra, da zero» torna vuota: dati, file e installazione (i colori restano)
async function azzeraVoi () {
  DATI = { ...VUOTI(), tema: DATI.tema, temaScelto: DATI.temaScelto, tuo: DATI.tuo, tuo2: DATI.tuo2, luci: DATI.luci }; salva()
  try { const r = await server('GET', '/file?cartella='); for (const v of r.voci) await server('POST', '/file/elimina', { percorso: v.nome }) } catch {}
  ANTEPRIME.clear(); nuovoBenv()
}
function rifaiInstallazione () {
  tieni('rifai', true)
  if (PROVA.attivita() === 'voi' && ruolo() === 'titolare') { location.hash = 'benvenuto'; location.reload() } else PROVA.entraIn('voi')
}
// quante cose ci sono, per dire cosa ha preso ogni file
function conta () {
  const n = { clienti: DATI.clienti.length, eventi: DATI.eventi.length, task: DATI.task.length, movimenti: DATI.movimenti.length, preventivi: DATI.preventivi.length, note: DATI.note.length, incassate: DATI.movimenti.filter(m => m.incassato && m.tipo === 'entrata' && m.banca && !m.descrizione?.startsWith('BONIFICO')).length }
  for (const [k, v] of Object.entries(DATI.raccolte ?? {})) n['r-' + k] = v.length
  return n
}
const NOMI_CONTA = { clienti: ['cliente', 'clienti'], eventi: ['appuntamento', 'appuntamenti'], task: ['task', 'task'], movimenti: ['movimento', 'movimenti'], preventivi: ['preventivo', 'preventivi'], note: ['nota', 'note'], incassate: ['fattura segnata incassata', 'fatture segnate incassate'] }
function differenza (a, b) {
  return Object.keys(b).filter(k => (b[k] - (a[k] ?? 0)) > 0).map(k => { const n = b[k] - (a[k] ?? 0); const nomi = NOMI_CONTA[k] ?? [modulo(k.slice(2))?.nome.toLowerCase() ?? k, modulo(k.slice(2))?.nome.toLowerCase() ?? k]; return `${n} ${n === 1 ? nomi[0] : nomi[1]}` })
}
const normT = x => String(x ?? '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9#]+/g, ' ').trim()
const clienteDi = (d, nome, crea = true) => {
  const n = String(nome ?? '').trim(); if (!n) return null
  const c = d.clienti.find(x => normT(x.nome) === normT(n)); if (c) return c.id
  if (!crea) return null
  const nuovo = { id: id(), nome: n, mail: '', telefono: '', creato: new Date().toISOString() }; d.clienti.push(nuovo); return nuovo.id
}
function colonne (testo) { const righe = leggiCSV(testo.replace(/^﻿/, '')); const h = (righe[0] ?? []).map(normT); return { righe, h, col: (...n) => h.findIndex(x => n.some(y => x === y || x.startsWith(y))) } }
function importaPreventivi (testo) {
  const { righe, col } = colonne(testo)
  const [iN, iD, iC, iO, iV, iQ, iU, iP, iS] = [col('numero'), col('data'), col('cliente'), col('oggetto'), col('voce', 'descrizione'), col('quantita'), col('unita'), col('prezzo'), col('stato')]
  const stato = s => ({ accettato: 'accettato', rifiutato: 'rifiutato', inviato: 'inviato' })[normT(s)] ?? 'bozza'
  cambia(d => {
    for (const r of righe.slice(1)) {
      const num = (r[iN] ?? '').trim(); if (!num) continue
      let p = d.preventivi.find(x => x.numero === num)
      if (!p) { const giorno = dataBanca(r[iD]) ?? oggiISO(); p = { id: id(), numero: num, giorno, cliente: clienteDi(d, r[iC]), oggetto: (r[iO] ?? '').trim(), voci: [], note: '', stato: stato(r[iS]), dalFile: true, storia: [{ quando: giorno + 'T09:00:00.000Z', chi: null, cosa: 'l\'ha portato dentro dal foglio dei preventivi' }] }; d.preventivi.push(p) }
      if (p.dalFile) p.voci.push({ descrizione: (r[iV] ?? '').trim(), quantita: numeroBanca(r[iQ]) || 1, unita: (r[iU] ?? '').trim(), prezzo: numeroBanca(r[iP]) })
    }
  })
}
function importaFatture (testo) {
  const { righe, col } = colonne(testo)
  const [iN, iD, iC, iX, iI, iP] = [col('numero'), col('data'), col('cliente'), col('descrizione', 'causale'), col('importo', 'totale'), col('pagata', 'pagato', 'incassata', 'saldata')]
  cambia(d => {
    for (const r of righe.slice(1)) {
      const num = (r[iN] ?? '').trim(); if (!num || d.movimenti.some(m => m.fattura === num)) continue
      const giorno = dataBanca(r[iD]) ?? oggiISO(), pagata = /^(s|y|1|x)/i.test((r[iP] ?? '').trim())
      d.movimenti.push({ id: id(), tipo: 'entrata', importo: numeroBanca(r[iI]), descrizione: `Fattura ${num} · ${(r[iX] ?? '').trim()}`, giorno, cliente: clienteDi(d, r[iC]), incassato: pagata, incassatoIl: pagata ? giorno : null, fattura: num })
    }
  })
}
function importaAirbnb (testo) {
  const { righe, col } = colonne(testo)
  const [iCod, iG, iA, iS, iE, iN, iL, iP] = [col('confirmation code'), col('guest name', 'guest'), col('# of adults', 'adults'), col('start date'), col('end date'), col('# of nights', 'nights'), col('listing'), col('earnings', 'amount')]
  const arrivi = Boolean(modulo('arrivi'))
  cambia(d => {
    for (const r of righe.slice(1)) {
      const cod = (r[iCod] ?? '').trim(); if (!cod || d.movimenti.some(m => m.airbnb === cod)) continue
      const arrivo = dataBanca(r[iS]), partenza = dataBanca(r[iE]), notti = Number(r[iN]) || Math.round((new Date(partenza) - new Date(arrivo)) / 864e5) || 1, alloggio = (r[iL] ?? '').trim(), ospite = (r[iG] ?? '').trim()
      if (arrivi) { d.raccolte ??= {}; (d.raccolte.arrivi ??= []).push({ id: id(), ospite, alloggio, arrivo, partenza, persone: Number(r[iA]) || null, lingua: '', creato: new Date().toISOString() }) }
      clienteDi(d, ospite)
      d.movimenti.push({ id: id(), tipo: 'entrata', importo: numeroBanca(r[iP]), descrizione: `Airbnb ${cod} · ${alloggio} · ${notti} notti`, giorno: arrivo, cliente: clienteDi(d, ospite), incassato: false, airbnb: cod })
    }
  })
}
function leggiIcs (testo) {
  const t = testo.replace(/\r?\n[ \t]/g, '')
  return [...t.matchAll(/BEGIN:VEVENT([\s\S]*?)END:VEVENT/g)].map(m => {
    const campo = k => m[1].match(new RegExp(`^${k}(;[^:]*)?:(.*)$`, 'm'))
    const data = k => { const x = campo(k); if (!x) return {}; const v = x[2].trim(); return { giorno: `${v.slice(0, 4)}-${v.slice(4, 6)}-${v.slice(6, 8)}`, ora: v.length > 8 ? `${v.slice(9, 11)}:${v.slice(11, 13)}` : null, tuttoIlGiorno: v.length === 8 } }
    return { titolo: (campo('SUMMARY')?.[2] ?? '').trim(), luogo: (campo('LOCATION')?.[2] ?? '').trim(), inizio: data('DTSTART'), fine: data('DTEND') }
  }).filter(e => e.inizio.giorno)
}
function importaIcs (testo) {
  const ev = leggiIcs(testo), arrivi = Boolean(modulo('arrivi'))
  cambia(d => {
    for (const e of ev) {
      const prenotazione = arrivi && e.inizio.tuttoIlGiorno && /closed|reserved|prenot|not available/i.test(e.titolo)
      if (prenotazione) {
        const ospite = e.titolo.split(/\s+-\s+/)[1]?.trim() || 'Prenotazione'
        if ((d.raccolte?.arrivi ?? []).some(a => a.arrivo === e.inizio.giorno && a.alloggio === e.luogo)) continue
        d.raccolte ??= {}; (d.raccolte.arrivi ??= []).push({ id: id(), ospite, alloggio: e.luogo, arrivo: e.inizio.giorno, partenza: e.fine.giorno ?? null, persone: null, lingua: '', creato: new Date().toISOString() })
        d.eventi.push({ id: id(), titolo: `Check-in ${ospite}${e.luogo ? ' · ' + e.luogo : ''}`, giorno: e.inizio.giorno, ora: d.cervello?.risposte?.checkin || '15:00', creato: new Date().toISOString() })
      } else if (!d.eventi.some(x => x.titolo === e.titolo && x.giorno === e.inizio.giorno)) d.eventi.push({ id: id(), titolo: e.titolo || 'Appuntamento', giorno: e.inizio.giorno, ora: e.inizio.ora, luogo: e.luogo || null, creato: new Date().toISOString() })
    }
  })
}
function importaVcf (testo) {
  let gia = 0
  cambia(d => {
    for (const b of testo.replace(/\r?\n[ \t]/g, '').split(/BEGIN:VCARD/i).slice(1)) {
      const campo = k => b.match(new RegExp(`^${k}(;[^:]*)?:(.*)$`, 'mi'))?.[2]?.trim() ?? ''
      const nome = campo('FN') || campo('N').split(';').filter(Boolean).reverse().join(' '); if (!nome) continue
      const mail = campo('EMAIL'), tel = campo('TEL')
      const c = d.clienti.find(x => normT(x.nome) === normT(nome) || (mail && x.mail === mail))
      if (c) { gia++; if (!c.telefono && tel) c.telefono = tel; if (!c.mail && mail) c.mail = mail; continue }
      d.clienti.push({ id: id(), nome, mail, telefono: tel, creato: new Date().toISOString() })
    }
  })
  return gia
}
async function incasellaTesto (testo) {
  const mod = SETTORI[DATI.cervello?.settore]?.moduli ?? []
  const r = await chiediIA('incasella', { testo, oggi: oggiISO(), clienti: DATI.clienti.map(c => c.nome), squadra: (IO?.squadra ?? []).map(m => m.nome), raccolte: mod.map(m => ({ id: m.id, nome: m.nome, campi: m.campi.map(c => c.k) })) })
  // un cliente che c'è già non si raddoppia
  const prop = r.proposte.filter(p => !(p.casella === 'cliente' && clienteDi(DATI, p.campi?.find?.(x => x.nome === 'nome')?.valore ?? p.campi?.nome, false)))
  if (!prop.length) return 0
  INC.proposte = prop.map(p => ({ ...p, si: true })); applicaIncasella(); return prop.length
}
// il cuore della simulazione: cosa capisce Mirion di ogni file
async function capisci (f, blob) {
  const est = f.nome.split('.').pop().toLowerCase()
  if (['jpg', 'jpeg', 'png', 'heic'].includes(est)) return { esito: 'parziale', come: 'Messa in File, non letta.', fare: VERA() ? 'Per ora le foto restano in File. Il testo che conta (una spesa, una cosa da fare) scrivilo o dettalo in Incasella.' : 'Nella prova le foto non si leggono. Con l\'API vera l\'IA legge la foto (l\'IA vede le immagini) e propone la spesa in Incasella.' }
  if (est === 'pdf') return { esito: 'parziale', come: 'Messo in File, non letto.', fare: VERA() ? 'Per ora i PDF restano in File. Se è un elenco (fatture, preventivi), esportalo in CSV dal programma che l\'ha fatto.' : 'Con l\'API vera l\'IA legge il PDF e ne tira fuori prezzi e scadenze. Intanto si apre da File.' }
  if (!['csv', 'txt', 'ics', 'vcf'].includes(est)) return { esito: 'no', come: 'Formato che Mirion non conosce.', fare: 'Chiedere al cliente di esportare dal vecchio programma in CSV o Excel: quello Mirion lo legge.' }
  const testo = await blob.text()
  if (est === 'ics') { importaIcs(testo); return { come: 'Calendario iCal: date, ore e luoghi.' } }
  if (est === 'vcf') { const gia = importaVcf(testo); return { come: 'Rubrica vCard.' + (gia ? ` ${gia} ${gia === 1 ? 'contatto c\'era' : 'contatti c\'erano'} già: niente doppioni.` : '') } }
  if (est === 'txt') { const n = await incasellaTesto(testo); return n ? { come: 'Letto dall\'IA con Incasella, come una mail o una chat incollata.' } : { esito: 'no', come: 'L\'IA non ci ha trovato niente da mettere a posto.' } }
  const { h } = colonne(testo)
  const ha = (...n) => h.some(x => n.some(y => x.startsWith(y)))
  if (ha('confirmation code', 'guest name')) { importaAirbnb(testo); return { come: 'Riconosciuto il formato di Airbnb (in inglese): arrivi, ospiti ed entrate da incassare.' } }
  if (ha('voce') && ha('prezzo') && ha('numero')) { importaPreventivi(testo); return { come: 'Preventivi, una riga per voce: da qui viene il listino.' } }
  if (ha('numero') && ha('importo', 'totale')) { importaFatture(testo); return { come: 'Fatture: le pagate incassate, le altre da incassare.' } }
  if (ha('data') && ha('importo', 'dare', 'avere') && ha('descrizione', 'causale')) { importaBanca(testo, f.nome); return { come: 'Estratto conto: aggiunge solo i movimenti nuovi e segna incassate le fatture pagate.' } }
  importaCSV(testo); return { come: 'Foglio con nomi di colonna: Mirion li abbina a clienti o alle pagine del settore.' }
}
async function leggiLibreria () {
  if (INS.lettura) return
  const pk = paccoScelto(); const S = await simulazione(); const files = S.libreria(pk)
  INS.lettura = { fatti: 0, totale: files.length, ora: '' }; tieni('simula', null)
  if (pagina() !== 'installazione') location.hash = 'installazione'
  disegna()
  const voci = [], gia = new Set(DATI.importati ?? []), fatti = []; ZITTO = true
  // prima il Cervello: settore, pagine, tono e regole decidono dove va ogni cosa
  const c = DATI.cervello, st = SETTORI[c?.settore]
  if (c?.settore) voci.push({ file: `Il Cervello di ${c.attivita || IO?.azienda || 'questa attività'}`, tipo: 'Cervello', esito: 'ok', come: `Settore ${st?.nome ?? c.settore}, tono ${(TONI[c.tono] ?? '').toLowerCase()}${c.regole?.length ? `, ${c.regole.length} regole` : ''}: le caselle sono pronte.`, fare: '', preso: ['caselle di ' + ['clienti', 'calendario', 'conti', 'preventivi', ...(st?.moduli ?? []).map(m => m.nome.toLowerCase())].join(', ')] })
  try {
    for (const f of files) {
      if (gia.has(f.nome)) { voci.push({ file: f.nome, tipo: f.tipo, atteso: f.atteso, esito: 'ok', come: 'Già nelle caselle dall\'altra volta: non l\'ho reimportato.', fare: '', preso: [] }); INS.lettura.fatti++; continue }
      INS.lettura.ora = f.nome; disegna()
      const blob = await S.contenuto(f)
      try { await server('POST', '/file/carica?percorso=' + encodeURIComponent('Simulazione/' + f.nome), blob) } catch {}
      const prima = conta(); let r
      try { r = await capisci(f, blob) } catch (e) { r = { esito: 'no', come: e.message } }
      const preso = differenza(prima, conta())
      if ((r.esito ?? (preso.length ? 'ok' : 'no')) === 'ok') fatti.push(f.nome)
      voci.push({ file: f.nome, tipo: f.tipo, atteso: f.atteso, esito: r.esito ?? (preso.length ? 'ok' : 'no'), come: r.come, fare: r.fare ?? (preso.length ? '' : 'Controllare le colonne del file: Mirion non ha trovato niente da prendere.'), preso })
      INS.lettura.fatti++
    }
  } finally { ZITTO = false }
  const lst = listinoDaiDati()
  cambia(d => {
    if (lst.length && !String(d.listino ?? '').trim()) { d.listino = testoListino(lst); if (d.cervello) d.cervello.servizi = serviziDa(lst) }
    d.importati = [...gia, ...fatti]
    d.simulazione = { quando: new Date().toISOString(), pacco: pk, voci, listino: lst.length }
  })
  INS.lettura = null; disegna()
}
function cartaLettura () {
  const l = INS.lettura; if (!l) return null
  return cartaIA('Mirion analizza il Cervello e mette i file nelle caselle', null, attesaIA(`${l.fatti} di ${l.totale} · ${l.ora}`),
    el('div', { class: 'barra-avanza' }, el('i', { style: { width: Math.round(l.fatti / l.totale * 100) + '%' } })))
}
const ESITI = { ok: ['Preso', 'ok', 'check-circle'], parziale: ['In parte', 'att', 'warning'], no: ['Non letto', 'no', 'x'] }
function resoconto () {
  const s = DATI.simulazione; if (!s) return null
  const n = k => s.voci.filter(v => v.esito === k).length
  return el('div', { class: 'resoconto' },
    el('div', { class: 'riga', style: { 'justify-content': 'space-between' } }, el('div', {}, el('h2', { class: 'sopra', testo: 'Cosa ha capito Mirion' }), el('small', { class: 'piccolo', testo: `${s.vera ? 'I tuoi file' : SIM?.PACCHI[s.pacco]?.attivita ?? ''} · ${quandoBello(s.quando)}` })),
      el('div', { class: 'riga', style: { gap: '6px' } }, el('span', { class: 'etichetta ok', testo: `${n('ok')} presi` }), el('span', { class: 'etichetta att', testo: `${n('parziale')} in parte` }), el('span', { class: 'etichetta no', testo: `${n('no')} non letti` }))),
    s.listino ? el('div', { class: 'novita', style: { margin: '10px 0' } }, el('div', { class: 'icona-tonda' }, ic('preventivo')), el('div', { class: 'testo' }, el('b', { testo: `Listino fatto da solo: ${s.listino} voci` }), el('small', { testo: 'Dai preventivi e dalle entrate del cliente. Lo trovi in Analisi e in Preventivi.' })), el('a', { class: 'quieto', href: '#analisi' }, 'Vedi')) : null,
    el('div', { class: 'elenco' }, s.voci.map(v => { const [t, cls, i] = ESITI[v.esito]; return el('div', { class: 'voce-riga esito-' + v.esito },
      el('div', { class: 'icona-tonda' }, ic(i)),
      el('div', { class: 'testo' }, el('b', { testo: v.file }), el('small', { testo: v.preso.length ? (v.tipo === 'Cervello' ? 'Ha preparato: ' : 'Ha preso: ') + v.preso.join(', ') : v.come }), v.preso.length ? el('small', { testo: v.come }) : null, v.fare ? el('small', { class: 'da-fare-sim', testo: 'Da fare: ' + v.fare }) : null),
      el('span', { class: 'etichetta ' + cls, testo: t })) })))
}
function schedaFileSim (nome) {
  const f = SIM?.libreria(paccoScelto()).find(x => x.nome === nome); if (!f) return null
  const vista = el('div', { class: 'anteprima-file' })
  if (f.testo) vista.append(el('pre', { testo: f.testo }))
  else if (f.nome.endsWith('.jpg')) f.crea().then(b => vista.append(el('img', { src: URL.createObjectURL(b), alt: f.cosa })))
  else vista.append(el('p', { class: 'piccolo', testo: 'PDF: scaricalo per aprirlo.' }))
  return [el('div', { class: 'profilo-cima' }, el('div', { class: 'icona-tonda' }, ic('file')), el('div', {}, el('h2', { testo: f.nome }), el('small', { class: 'piccolo', testo: f.cosa }))),
    el('p', { class: 'piccolo', testo: 'Mirion dovrebbe ricavarne: ' + f.atteso }), vista,
    el('div', { class: 'riga', style: { 'justify-content': 'flex-end' } }, el('button', { class: 'quieto', type: 'button', onclick: () => scaricaSim(f) }, ic('download-simple'), 'Scarica'))]
}
async function scaricaSim (f) { const b = await SIM.contenuto(f); const a = el('a', { href: URL.createObjectURL(b), download: f.nome }); document.body.append(a); a.click(); a.remove() }
function pInstallazione () {
  if (VERA()) return pInstallazioneVera()
  const pk = paccoScelto(), S = SIM
  if (!S) { simulazione().then(disegna); return [testa('Installazione', ''), attesaIA('Preparo la libreria…')] }
  const files = S.libreria(pk), P = S.PACCHI[pk]
  const c = DATI.cervello, st = SETTORI[c?.settore], gia = new Set(DATI.importati ?? []), nuovi = files.filter(f => !gia.has(f.nome)).length
  return [testa('Installazione', 'Da fare insieme al cliente, il primo giorno: cosa fare, cosa evitare, e cosa Mirion capisce dai suoi file.'),
    el('div', { class: 'ins-comandi' },
      el('div', {}, el('span', { class: 'sopra', testo: 'Il cliente della simulazione' }), el('div', { class: 'chips' }, Object.entries(S.PACCHI).map(([k, p]) => el('button', { class: 'chip', type: 'button', 'aria-pressed': String(k === pk), onclick: () => { tieni('pacco', k); disegna() } }, ic(p.icona), ' ', `${p.attivita} · ${p.nome}`)))),
      // la casella del Cervello (Marco, 28-11: «deve essere la casella dove viene analizzato il Cervello e importato dentro le giuste caselle»)
      el('div', { class: 'casella-cervello' }, el('div', { class: 'icona-tonda' }, ic('cervello')),
        el('div', { class: 'testo' }, el('b', { testo: 'Analizza il Cervello e mettilo nelle caselle giuste' }),
          el('small', { testo: c?.settore ? `${c.attivita || IO?.azienda || 'La tua attività'} · ${st?.nome ?? ''}. Mirion legge il Cervello e i file di ${P.attivita} e mette ogni cosa al suo posto: clienti, calendario, conti, preventivi${st?.moduli?.length ? ', ' + st.moduli.map(m => m.nome.toLowerCase()).join(', ') : ''}, listino. Non cancella niente e non fa doppioni.` : 'Prima serve il Cervello: fate l\'installazione guidata con il cliente.' }),
          c?.settore ? el('small', { class: 'piccolo', testo: nuovi ? `${nuovi} file da importare${gia.size ? `, ${gia.size} già nelle caselle` : ''}.` : 'Tutti i file sono già nelle caselle: niente di nuovo da importare.' }) : null),
        c?.settore ? el('button', { class: 'bot', type: 'button', disabled: Boolean(INS.lettura), onclick: leggiLibreria }, ic('sparkle'), 'Analizza e importa')
          : el('button', { class: 'bot', type: 'button', onclick: () => { if (PROVA.attivita() === 'voi') { location.hash = 'benvenuto'; disegna() } else PROVA.entraIn('voi') } }, ic('sparkle'), 'Fai l\'installazione')),
      el('div', { class: 'riga', style: { 'justify-content': 'flex-end' } },
        el('button', { class: 'quieto', type: 'button', onclick: async () => { if (await conferma({ titolo: 'Rifare l\'installazione da zero?', testo: `Svuoto «La vostra, da zero» (dati e file) e ripartiamo dalle domande. Alla fine Mirion analizza il Cervello e importa i ${files.length} file di ${P.attivita}. Studio Rossi e il B&B restano come sono.`, si: 'Rifai da zero' })) rifaiInstallazione() } }, ic('arrow-counter-clockwise'), 'Rifai l\'installazione da zero'))),
    cartaLettura(), resoconto(),
    sez('I passi, insieme al cliente', el('div', { class: 'guida' }, GUIDA.map((x, i) => el('div', { class: 'guida-passo' }, el('i', { testo: String(i + 1) }), el('div', {}, el('b', { testo: x.passo }),
      el('div', { class: 'fai' }, ic('check'), el('span', { testo: x.fai })), el('div', { class: 'evita' }, ic('x'), el('span', { testo: x.evita }))))))),
    sez(`La libreria di ${P.attivita} · ${files.length} file`, el('p', { class: 'piccolo', testo: 'I file che un cliente vero ti darebbe. Alcuni apposta Mirion non li legge (foto, PDF, un formato strano): il resoconto dice cosa fare.' }),
      el('div', { class: 'elenco' }, files.map(f => el('div', { class: 'voce-riga' }, el('div', { class: 'icona-tonda' }, ic({ Excel: 'file', Banca: 'conti', Mail: 'paper-plane-tilt', Chat: 'messaggio', Calendario: 'calendar-dots', Rubrica: 'device-mobile', Appunti: 'notebook', Foto: 'device-mobile', PDF: 'file', Altro: 'warning' }[f.tipo] ?? 'file')),
        el('div', { class: 'testo apribile-riga', role: 'button', tabindex: 0, onclick: () => apri('simfile', f.nome), onkeydown: e => { if (e.key === 'Enter') apri('simfile', f.nome) } }, el('b', { testo: f.nome }), el('small', { testo: f.cosa })),
        el('span', { class: 'etichetta', testo: f.tipo }),
        el('div', { class: 'azioni' }, el('button', { class: 'quieto', type: 'button', 'aria-label': 'Scarica ' + f.nome, onclick: () => scaricaSim(f) }, ic('download-simple')))))))]
}
// ── «La vostra» vera, sul tuo PC (Marco, 28-11 sera: «proviamola su di noi come se dovessimo usarla … se la installo a qualsiasi
// attività deve funzionare, togli i preset … con l'installazione guidata dal mio PC per farla funzionare al meglio») ─────────────
// Niente risposte già pronte e niente libreria inventata: le domande del Cervello, poi i file veri presi dal PC (scelti, trascinati
// o un'intera cartella). Tutto resta in questo browser; l'IA vera riceve solo il testo che serve a una card (per esempio Incasella).
const VERA = () => Boolean(PROVA) && PROVA.attivita?.() === 'voi'
const MAX_LEGGI = 5 * 1024 * 1024, MAX_TIENI = 200 * 1024 // più grandi di così: non si leggono / si leggono ma non restano in File
const ESPORTA = [
  { k: 'rubrica', quando: () => true, titolo: 'I contatti', formato: '.vcf', icona: 'device-mobile', passi: ['Google: contacts.google.com → Esporta → vCard.', 'iPhone: iCloud.com → Contatti → seleziona tutti → Esporta vCard.', 'Android: Contatti → Impostazioni → Esporta → file .vcf.'], apri: [['Contatti Google', FUORI.contattiGoogle], ['Contatti di iCloud', FUORI.contattiIcloud], ['La guida di Google', FUORI.contattiGoogleAiuto]], diventa: 'Clienti, con telefono e mail.' },
  { k: 'calendario', quando: () => true, titolo: 'Il calendario', formato: '.ics', icona: 'calendar-dots', passi: ['Google Calendar: Impostazioni → Importa ed esporta → Esporta. Arriva uno zip: aprilo e porta qui il file .ics.', 'Outlook: File → Salva calendario → formato iCalendar.'], apri: [['Esporta da Google Calendar', FUORI.calendarioGoogle], ['La guida di Google', FUORI.calendarioGoogleAiuto]], diventa: 'Gli appuntamenti nel Calendario.' },
  { k: 'banca', quando: () => true, titolo: 'I movimenti della banca', formato: '.csv', icona: 'conti', passi: ['Home banking → Movimenti → scegli il periodo → Esporta in CSV (o in Excel, e poi salvalo come CSV).', 'Bastano gli ultimi 3-6 mesi.'], diventa: 'Conti: entrate e uscite, e le fatture pagate segnate incassate.' },
  { k: 'excel', quando: f => f.dove.includes('excel') || f.dove.includes('gestionale'), titolo: 'I tuoi fogli Excel', formato: '.csv', icona: 'file', passi: ['Excel: File → Salva con nome → «CSV UTF-8».', 'Fogli Google: File → Scarica → CSV.', 'Un foglio per file, con i nomi delle colonne nella prima riga.'], diventa: 'Clienti, preventivi, fatture o le pagine del tuo settore, secondo le colonne.' },
  { k: 'fatture', quando: () => true, titolo: 'Fatture e preventivi', formato: '.csv', icona: 'preventivo', passi: ['Dal programma delle fatture: elenco documenti → Esporta in CSV o Excel.', 'Servono le colonne numero, data, cliente, importo (e stato, se c\'è). Per i preventivi anche voce e prezzo.'], diventa: 'Conti e Preventivi, e da qui il listino fatto da solo.' },
  { k: 'chat', quando: f => f.da.includes('whatsapp') || f.da.includes('mail'), titolo: 'Mail e chat importanti', formato: '.txt', icona: 'messaggio', passi: ['WhatsApp: apri la chat → ⋮ → Altro → Esporta chat → senza media.', 'Mail: copia il testo in un file .txt (o incollalo in Incasella, in Oggi).'], diventa: 'L\'IA lo legge con il Cervello e propone dove va ogni cosa.' },
  { k: 'portali', quando: f => f.da.includes('booking'), titolo: 'Prenotazioni dai portali', formato: '.csv / .ics', icona: 'calendar-dots', passi: ['Airbnb: Prenotazioni → Esporta (CSV).', 'Booking e Airbnb: il link iCal del calendario dell\'annuncio → scarica il file .ics.'], apri: [['Prenotazioni di Airbnb', FUORI.airbnbPrenotazioni], ['Calendario di Airbnb', FUORI.airbnbCalendario], ['Extranet di Booking', FUORI.bookingExtranet]], diventa: 'Arrivi, ospiti ed entrate da incassare.' },
  { k: 'carta', quando: f => f.dove.includes('carta'), titolo: 'Quaderno e carta', formato: 'foto', icona: 'notebook', passi: ['Fai una foto alle pagine che usi ancora: va in File.', 'Le cose da fare dettale in Incasella: l\'IA le mette a posto.'], diventa: 'File (la foto) e Incasella (il testo).' }
]
const ESTENSIONE = n => (n.split('.').pop() || '').toLowerCase()
const TIPO_FILE = n => ({ csv: 'Excel', ics: 'Calendario', vcf: 'Rubrica', txt: 'Appunti', md: 'Appunti', eml: 'Mail', jpg: 'Foto', jpeg: 'Foto', png: 'Foto', heic: 'Foto', pdf: 'PDF', xlsx: 'Excel', xls: 'Excel' })[ESTENSIONE(n)] ?? 'Altro'
async function leggiFileVeri (lista) {
  if (INS.lettura || !lista.length) return
  if (!DATI.cervello?.settore) return avviso('Prima rispondi alle domande del Cervello: decidono dove va ogni cosa.', 'no')
  const files = lista.filter(f => !/(^|\/)(\.|~\$|thumbs\.db|desktop\.ini)/i.test(f.webkitRelativePath || f.name))
  PROVA.spazioPieno?.()
  INS.lettura = { fatti: 0, totale: files.length, ora: '' }; disegna()
  const voci = [], gia = new Set(DATI.importati ?? []), fatti = []; ZITTO = true
  try {
    for (const f of files) {
      const nome = f.webkitRelativePath || f.name, chiave = `${nome}|${f.size}`, tipo = TIPO_FILE(nome)
      INS.lettura.ora = nome; disegna()
      if (gia.has(chiave)) { voci.push({ file: nome, tipo, esito: 'ok', come: 'Già nelle caselle dall\'altra volta: non l\'ho reimportato.', fare: '', preso: [] }); INS.lettura.fatti++; continue }
      if (f.size > MAX_LEGGI) { voci.push({ file: nome, tipo, esito: 'no', come: `Troppo grande (${Math.round(f.size / 1048576)} MB).`, fare: 'Esporta solo un periodo più corto, o dividi il foglio.', preso: [] }); INS.lettura.fatti++; continue }
      const est = ESTENSIONE(nome)
      const f2 = { nome: ['md', 'eml'].includes(est) ? nome + '.txt' : nome }
      let r
      if (['xlsx', 'xls', 'numbers', 'ods'].includes(est)) r = { esito: 'no', come: 'Foglio Excel nel formato originale.', fare: 'Aprilo e salvalo come «CSV UTF-8» (File → Salva con nome): quello Mirion lo legge.' }
      else if (['doc', 'docx', 'odt', 'pages'].includes(est)) r = { esito: 'no', come: 'Documento di Word.', fare: 'Copia il testo che conta in Incasella (in Oggi) o in un file .txt.' }
      const prima = conta()
      if (!r) { try { r = await capisci(f2, f) } catch (e) { r = { esito: 'no', come: e.message } } }
      if (f.size <= MAX_TIENI && r.esito !== 'no') { try { await server('POST', '/file/carica?percorso=' + encodeURIComponent('Dal PC/' + nome.split('/').pop()), f) } catch {} }
      else if (r.esito === 'parziale') r = { ...r, come: 'Troppo grande per tenerlo in File nella prova: tienilo sul PC.' }
      const preso = differenza(prima, conta()), esito = r.esito ?? (preso.length ? 'ok' : 'no')
      if (esito === 'ok') fatti.push(chiave)
      voci.push({ file: nome, tipo, esito, come: r.come, fare: r.fare ?? (preso.length ? '' : 'Controlla le colonne: la prima riga deve avere i nomi (cliente, data, importo…).'), preso })
      INS.lettura.fatti++
    }
  } finally { ZITTO = false }
  const lst = listinoDaiDati()
  cambia(d => {
    if (lst.length && !String(d.listino ?? '').trim()) { d.listino = testoListino(lst); if (d.cervello) d.cervello.servizi = serviziDa(lst) }
    d.importati = [...gia, ...fatti]
    d.simulazione = { quando: new Date().toISOString(), vera: true, voci, listino: lst.length }
  })
  INS.lettura = null; disegna()
  if (PROVA.spazioPieno?.()) avviso('Lo spazio di questo browser è quasi pieno: salva una copia e porta file più piccoli.', 'no')
}
// una copia dei dati (senza i file) da tenere sul PC, e da riprendere se si svuota il browser
function salvaCopia () {
  const b = new Blob([JSON.stringify({ mirion: 'alpha-copia', quando: new Date().toISOString(), dati: DATI }, null, 1)], { type: 'application/json' })
  const a = el('a', { href: URL.createObjectURL(b), download: `Mirion copia ${oggiISO()}.json` }); document.body.append(a); a.click(); a.remove()
}
function riprendiCopia () {
  const inp = el('input', { type: 'file', accept: '.json,application/json', style: { display: 'none' } })
  inp.addEventListener('change', async () => {
    try {
      const j = JSON.parse(await inp.files[0].text()); if (j.mirion !== 'alpha-copia' || !j.dati) throw new Error('Questo file non è una copia di Mirion.')
      if (!await conferma({ titolo: 'Riprendere questa copia?', testo: `Metto i dati della copia del ${quandoBello(j.quando)} al posto di quelli di adesso.`, si: 'Riprendi' })) return
      cambia(d => { for (const k of Object.keys(d)) delete d[k]; Object.assign(d, VUOTI(), j.dati) }); avviso('Copia ripresa.'); disegna()
    } catch (e) { avviso(e.message, 'no') } finally { inp.remove() }
  })
  document.body.append(inp); inp.click()
}
function sceltaFile (cartella) {
  const inp = el('input', { type: 'file', multiple: true, style: { display: 'none' } }); if (cartella) inp.setAttribute('webkitdirectory', '')
  inp.addEventListener('change', () => { leggiFileVeri([...inp.files]); inp.remove() })
  document.body.append(inp); inp.click()
}
function pInstallazioneVera () {
  const c = DATI.cervello, st = SETTORI[c?.settore], fonti = { da: c?.fonti?.da ?? [], dove: c?.fonti?.dove ?? [] }
  const s = DATI.simulazione?.vera ? DATI.simulazione : null, pronto = Boolean(c?.settore)
  const passo = (n, fatto, titolo, sotto, ...dentro) => el('div', { class: 'passo-vero' + (fatto ? ' fatto' : '') }, el('i', {}, fatto ? ic('check') : String(n)), el('div', { class: 'testo' }, el('b', { testo: titolo }), sotto ? el('small', { testo: sotto }) : null, ...dentro))
  const zona = el('div', { class: 'zona-file' + (pronto ? '' : ' spenta'), ondragover: e => { e.preventDefault(); zona.classList.add('sopra-file') }, ondragleave: () => zona.classList.remove('sopra-file'), ondrop: e => { e.preventDefault(); zona.classList.remove('sopra-file'); leggiFileVeri([...e.dataTransfer.files]) } },
    ic('upload-simple'), el('b', { testo: 'Trascina qui i file dal PC' }), el('small', { testo: 'CSV, calendario .ics, contatti .vcf, testo .txt, foto e PDF. Anche tanti insieme.' }),
    el('div', { class: 'riga', style: { gap: '8px', 'justify-content': 'center' } },
      el('button', { class: 'bot', type: 'button', disabled: !pronto || Boolean(INS.lettura), onclick: () => sceltaFile(false) }, ic('file'), 'Scegli i file'),
      el('button', { class: 'quieto', type: 'button', disabled: !pronto || Boolean(INS.lettura), onclick: () => sceltaFile(true) }, ic('folder-simple'), 'Scegli una cartella')))
  return [testa('Installazione sul tuo PC', 'La tua attività vera: le domande, poi i tuoi file. Tutto resta in questo browser; l\'IA riceve solo il testo che serve a una card.'),
    el('div', { class: 'passi-veri' },
      passo(1, pronto, 'Il Cervello della tua attività', pronto ? `${c.attivita || IO?.azienda || 'La tua attività'} · ${st?.nome ?? ''}${fonti.da.length || fonti.dove.length ? ' · le tue fonti scelte' : ''}` : 'Settore, cosa vendi, come scrivi, da dove arrivano i dati. Decide pagine e caselle.',
        el('div', { class: 'riga' }, el('button', { class: pronto ? 'quieto' : 'bot', type: 'button', onclick: () => { nuovoBenv(); location.hash = 'benvenuto' } }, ic('cervello'), pronto ? 'Rifai le domande' : 'Rispondi alle domande'))),
      passo(2, Boolean(s), 'Prendi i file dal tuo PC', 'Segui solo quello che ti serve: ogni riquadro dice dove cliccare e cosa diventa in Mirion.',
        el('div', { class: 'esporta' }, ESPORTA.filter(x => x.quando(fonti)).map(x => el('details', { class: 'esporta-voce' },
          el('summary', {}, el('div', { class: 'icona-tonda' }, ic(x.icona)), el('b', { testo: x.titolo }), el('span', { class: 'etichetta', testo: x.formato })),
          el('ol', {}, x.passi.map(p => el('li', { testo: p }))), x.apri ? el('div', { class: 'riga link-fuori-riga' }, x.apri.map(([t, u]) => apriFuori(el, u, t))) : null, el('small', { class: 'piccolo', testo: 'In Mirion diventa: ' + x.diventa })))),
        el('small', { class: 'piccolo', testo: 'Non portare documenti d\'identità, dati sanitari o password: non servono.' })),
      passo(3, Boolean(s), 'Portali in Mirion', pronto ? 'Mirion li legge con il Cervello e mette ogni cosa al suo posto, senza doppioni (puoi ripetere quando vuoi).' : 'Si accende dopo le domande del passo 1.', zona),
      passo(4, false, 'Controlla insieme a me', 'Guarda il resoconto qui sotto e poi le pagine: se qualcosa è finito nel posto sbagliato, dimmelo e sistemiamo la regola.',
        el('div', { class: 'chips' }, [['clienti', 'Clienti'], ['calendario', 'Calendario'], ['conti', 'Conti'], ['preventivi', 'Preventivi'], ['analisi', 'Analisi'], ['file', 'File']].map(([h, t]) => el('a', { class: 'chip', href: '#' + h }, t))))),
    cartaLettura(), s ? resoconto() : null,
    sez('I tuoi dati in questo browser',
      el('p', { class: 'piccolo', testo: 'La prova salva tutto solo qui. Salva una copia ogni tanto: se il browser si svuota, o se premi «Ricomincia», la riprendi in un attimo.' }),
      el('div', { class: 'riga', style: { gap: '8px', 'flex-wrap': 'wrap' } },
        el('button', { class: 'bot', type: 'button', onclick: salvaCopia }, ic('download-simple'), 'Salva una copia'),
        el('button', { class: 'quieto', type: 'button', onclick: riprendiCopia }, ic('upload-simple'), 'Riprendi da una copia'),
        el('button', { class: 'quieto pericolo', type: 'button', onclick: async () => { if (await conferma({ titolo: 'Rifare da zero?', testo: 'Svuoto «La vostra» (dati e file) e ripartiamo dalle domande. Salva prima una copia se ti serve.', si: 'Rifai da zero' })) rifaiInstallazione() } }, ic('arrow-counter-clockwise'), 'Rifai da zero')))]
}

// nell'installazione guidata: il riquadro «insieme al cliente» del passo
function guidaPasso () {
  if (!PROVA || CLIENTE) return null
  const x = GUIDA[BENV.passo]; if (!x) return null
  return el('div', { class: 'guida-mini' }, el('span', { class: 'sopra', testo: 'Insieme al cliente' }),
    el('div', { class: 'fai' }, ic('check'), el('span', { testo: x.fai })), el('div', { class: 'evita' }, ic('x'), el('span', { testo: x.evita })),
    VERA() ? el('small', { class: 'piccolo', testo: 'Rispondi per la tua attività vera. Alla fine porti i tuoi file dal PC e Mirion ti dice cosa ha preso e cosa no.' }) : SIM ? el('div', { class: 'riga', style: { 'justify-content': 'space-between', 'margin-top': '6px' } }, el('small', { class: 'piccolo', testo: `Simulazione: ${SIM.PACCHI[paccoScelto()].attivita}. Alla fine Mirion legge i suoi file.` }), el('button', { class: 'quieto', type: 'button', onclick: compilaComeCliente }, 'Compila come il cliente')) : null)
}

// il listino che viene dai dati: le voci dei preventivi (pesano di più gli accettati) e, per chi affitta, il prezzo a notte delle entrate
function listinoDaiDati () {
  const m = new Map()
  const metti = (nome, prezzo, unita, giorno, accettato) => {
    if (!(prezzo > 0)) return
    const k = normT(nome); const x = m.get(k) ?? { nome: nome.trim(), unita: unita || '', prezzi: [], volte: 0, accettati: 0, ultimo: '' }
    x.prezzi.push(prezzo); if (accettato) { x.prezzi.push(prezzo); x.accettati++ } x.volte++; if ((giorno ?? '') > x.ultimo) { x.ultimo = giorno; if (unita) x.unita = unita } m.set(k, x)
  }
  for (const p of DATI.preventivi) for (const v of p.voci ?? []) if (v.descrizione && !/da confermare/i.test(v.descrizione)) metti(v.descrizione, Number(v.prezzo), v.unita, p.giorno, p.stato === 'accettato')
  for (const mv of DATI.movimenti) { const n = mv.tipo === 'entrata' && mv.descrizione?.match(/·\s*([^·]+?)\s*·\s*(\d+) notti/); if (n) metti(n[1] + ', a notte', mv.importo / Number(n[2]), 'notte', mv.giorno, true) }
  const mediana = a => { const s = a.slice().sort((x, y) => x - y); const i = s.length >> 1; return s.length % 2 ? s[i] : (s[i - 1] + s[i]) / 2 }
  return [...m.values()].map(x => ({ nome: x.nome, unita: x.unita, prezzo: Math.round(mediana(x.prezzi) * 2) / 2, min: Math.min(...x.prezzi), max: Math.max(...x.prezzi), volte: x.volte, accettati: x.accettati, ultimo: x.ultimo })).sort((a, b) => b.volte - a.volte || a.nome.localeCompare(b.nome))
}
const testoListino = l => l.map(x => `${x.nome}: ${euro(x.prezzo)}${x.unita && x.unita !== 'a corpo' ? ' / ' + x.unita : x.unita ? ' a corpo' : ''}`).join('\n')
const serviziDa = l => l.slice(0, 15).map(x => ({ nome: x.nome, prezzo: x.prezzo, unita: x.unita }))
function cartaListinoAuto ({ corta = false } = {}) {
  const l = listinoDaiDati(); if (!l.length || ruolo() === 'collaboratore') return null
  const uguale = String(DATI.listino ?? '').trim() === testoListino(l)
  const usa = () => cambia(d => { d.listino = testoListino(l); if (d.cervello) d.cervello.servizi = serviziDa(l); avviso('Listino aggiornato dai tuoi dati: lo usa anche l\'IA nei preventivi.') })
  if (corta) return uguale ? null : el('div', { class: 'novita', style: { margin: '0 0 12px' } }, el('div', { class: 'icona-tonda' }, ic('sparkle')), el('div', { class: 'testo' }, el('b', { testo: `Listino dai tuoi dati: ${l.length} voci` }), el('small', { testo: l.slice(0, 3).map(x => `${x.nome} ${euro(x.prezzo)}`).join(' · ') })), el('button', { class: 'quieto', type: 'button', onclick: usa }, 'Usalo'))
  return el('div', {}, el('div', { class: 'elenco' }, l.map(x => el('div', { class: 'voce-riga' }, el('div', { class: 'testo' }, el('b', { testo: x.nome }), el('small', { testo: `${x.volte} ${x.volte === 1 ? 'volta' : 'volte'}${x.accettati ? `, ${x.accettati} accettat${x.accettati === 1 ? 'o' : 'i'}` : ''}${x.min !== x.max ? ` · da ${euro(x.min)} a ${euro(x.max)}` : ''}` })),
    el('span', { class: 'importo', testo: euro(x.prezzo) + (x.unita && x.unita !== 'a corpo' ? ' / ' + x.unita : '') })))),
  el('div', { class: 'riga', style: { 'justify-content': 'space-between', 'margin-top': '10px' } }, el('small', { class: 'piccolo', testo: 'Il prezzo è quello che fai di solito (la mediana), con più peso ai preventivi accettati. Si aggiorna da solo con i dati nuovi.' }),
    uguale ? el('span', { class: 'etichetta ok', testo: 'È il tuo listino' }) : el('button', { class: 'bot', type: 'button', onclick: usa }, ic('check'), 'Usa questo listino')))
}

// l'Analisi: i numeri li calcola il browser, i consigli li scrive l'IA
function statistiche () {
  const oggi = oggiISO(), da = n => giornoISO(new Date(Date.now() - n * 864e5))
  const ent = DATI.movimenti.filter(m => m.tipo === 'entrata'), usc = DATI.movimenti.filter(m => m.tipo === 'uscita')
  const incassato90 = ent.filter(m => m.incassato && m.giorno >= da(90)).reduce((s, m) => s + m.importo, 0)
  const uscite90 = usc.filter(m => m.giorno >= da(90)).reduce((s, m) => s + m.importo, 0)
  const aperte = ent.filter(m => !m.incassato && m.giorno <= oggi)
  const piuVecchia = aperte.reduce((x, m) => Math.max(x, Math.round((Date.now() - new Date(m.giorno + 'T12:00')) / 864e5)), 0)
  const pv = DATI.preventivi, acc = pv.filter(p => p.stato === 'accettato'), rif = pv.filter(p => p.stato === 'rifiutato'), att = pv.filter(p => p.stato === 'inviato')
  const tasso = acc.length + rif.length ? Math.round(acc.length / (acc.length + rif.length) * 100) : null
  const fermi = att.filter(p => p.giorno <= da(7))
  const perCliente = new Map(); for (const m of ent) if (m.cliente) perCliente.set(m.cliente, (perCliente.get(m.cliente) ?? 0) + m.importo)
  const migliori = [...perCliente].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([c, v]) => ({ nome: DATI.clienti.find(x => x.id === c)?.nome ?? '—', v }))
  const totEnt = [...perCliente.values()].reduce((s, v) => s + v, 0)
  const ric = new Map(); for (const m of usc) { const k = normT(m.descrizione).replace(/\b(fatt|n|del|\d+)\b/g, '').replace(/\s+/g, ' ').trim().split(' ').slice(0, 4).join(' '); if (k) { const x = ric.get(k) ?? { nome: m.descrizione, volte: 0, importo: m.importo }; x.volte++; ric.set(k, x) } }
  const fisse = [...ric.values()].filter(x => x.volte >= 2)
  const scadute = DATI.task.filter(t => !t.fatta && t.scadenza && t.scadenza < oggi)
  const prossimi = DATI.eventi.filter(e => e.giorno >= oggi && e.giorno <= giornoISO(new Date(Date.now() + 14 * 864e5)))
  const listino = listinoDaiDati()
  const gg = ['domenica', 'lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato'], conto = new Array(7).fill(0); for (const e of DATI.eventi) conto[new Date(e.giorno + 'T12:00').getDay()]++
  const giornoPieno = DATI.eventi.length ? gg[conto.indexOf(Math.max(...conto))] : null
  let occupazione = null
  const alloggi = DATI.raccolte?.alloggi?.length, arrivi = (DATI.raccolte?.arrivi ?? []).filter(a => a.stato !== 'cancellata' && a.tipo !== 'blocco')
  if (alloggi) { const fino = giornoISO(new Date(Date.now() + 30 * 864e5)); let notti = 0; for (const a of arrivi) { if (!a.arrivo || !a.partenza) continue; const s = a.arrivo > oggi ? a.arrivo : oggi, e = a.partenza < fino ? a.partenza : fino; notti += Math.max(0, Math.round((new Date(e) - new Date(s)) / 864e5)) } occupazione = Math.round(notti / (alloggi * 30) * 100) }
  return { incassato90, uscite90, daIncassare: aperte.reduce((s, m) => s + m.importo, 0), aperte: aperte.length, piuVecchia, preventivi: pv.length, accettati: acc.length, rifiutati: rif.length, inAttesa: att.length, fermi: fermi.length, tasso, valoreMedio: acc.length ? acc.reduce((s, p) => s + totalePv(p), 0) / acc.length : 0, migliori, quotaPrimo: totEnt && migliori[0] ? Math.round(migliori[0].v / totEnt * 100) : 0, fisse, scadute: scadute.length, taskAperte: DATI.task.filter(t => !t.fatta).length, prossimi: prossimi.length, giornoPieno, clienti: DATI.clienti.length, listino, occupazione, listinoUsato: Boolean(String(DATI.listino ?? '').trim()) }
}
const ANL = { attesa: false, risultato: null }
async function analizza () {
  const s = statistiche(); ANL.attesa = true; disegna()
  try {
    ANL.risultato = await chiediIA('analisi', { settore: SETTORI[DATI.cervello?.settore]?.nome ?? '', numeri: {
      incassato90: s.incassato90, uscite90: s.uscite90, daIncassare: s.daIncassare, fattureAperte: s.aperte, giorniFatturaPiuVecchia: s.piuVecchia,
      preventivi: s.preventivi, accettati: s.accettati, rifiutati: s.rifiutati, inAttesa: s.inAttesa, fermiDaUnaSettimana: s.fermi, tassoAccettazione: s.tasso, valoreMedio: Math.round(s.valoreMedio),
      clienti: s.clienti, quotaPrimoCliente: s.quotaPrimo, taskScadute: s.scadute, taskAperte: s.taskAperte, appuntamenti14giorni: s.prossimi, occupazione30giorni: s.occupazione, vociListinoDaiDati: s.listino.length, listinoUsato: s.listinoUsato },
    speseFisse: s.fisse.map(x => `${x.nome} (${x.volte} volte, ${x.importo} euro)`), migliori: s.migliori.map(x => `${x.nome} ${Math.round(x.v)} euro`) })
  } catch (e) { avviso(e.message, 'no') }
  ANL.attesa = false; disegna()
}
const AREE = { preventivi: ['Preventivi', 'preventivo'], clienti: ['Clienti', 'users-three'], conti: ['Conti', 'conti'], calendario: ['Calendario', 'calendar-dots'], task: ['Task', 'check-square'], listino: ['Listino', 'sliders-horizontal'], settore: ['Il tuo lavoro', 'target'] }
function cartaAnalisiIA () {
  if (ANL.attesa) return cartaIA('I consigli dell\'IA', null, attesaIA('L\'IA guarda i tuoi numeri e cerca cosa migliorare…'))
  const r = ANL.risultato
  if (!r) return cartaIA('I consigli dell\'IA', null, el('p', { class: 'piccolo', style: { margin: '0 0 10px' }, testo: 'L\'IA legge i numeri qui sotto (non i dati dei tuoi clienti uno per uno) e ti dice cosa migliorare, con una cosa da fare per ognuno.' }),
    el('div', { class: 'riga', style: { 'justify-content': 'flex-end' } }, el('button', { class: 'bot', type: 'button', onclick: analizza }, ic('sparkle'), 'Analizza la mia attività')), usoIA())
  return cartaIA('I consigli dell\'IA', () => { ANL.risultato = null; disegna() }, el('p', { style: { margin: '0 0 10px' }, testo: r.sintesi }),
    el('div', { class: 'elenco' }, r.consigli.map(c => { const [a, i] = AREE[c.area] ?? AREE.settore; return el('div', { class: 'consiglio' }, el('div', { class: 'icona-tonda' }, ic(i)),
      el('div', { class: 'testo' }, el('small', { class: 'sopra', testo: a }), el('b', { testo: c.titolo }), el('small', { testo: c.perche }), el('div', { class: 'azione-consiglio' }, ic('target'), el('span', { testo: c.azione }))),
      el('button', { class: 'quieto', type: 'button', onclick: () => { cambia(d => d.task.unshift({ id: id(), titolo: c.azione.slice(0, 120), scadenza: giornoISO(new Date(Date.now() + 7 * 864e5)), fatta: false, creata: new Date().toISOString(), chi: null, da: ioId(), storia: [{ quando: new Date().toISOString(), chi: ioId(), cosa: 'l\'ha creata dai consigli dell\'Analisi' }] })); avviso('Messa nelle task, entro una settimana.') } }, ic('plus'), 'Task')) })),
    el('div', { class: 'riga', style: { 'justify-content': 'flex-end', 'margin-top': '10px' } }, el('button', { class: 'quieto', type: 'button', onclick: analizza }, ic('arrows-clockwise'), 'Rifai l\'analisi')), usoIA())
}
function pAnalisi () {
  const s = statistiche()
  const reparto = (icona, titolo, righe) => el('div', { class: 'reparto' }, el('div', { class: 'riga' }, el('div', { class: 'icona-tonda' }, ic(icona)), el('b', { testo: titolo })), el('ul', {}, righe.filter(Boolean).map(t => el('li', { testo: t }))))
  return [testa('Analisi', 'Mirion guarda i tuoi dati, impara come lavori e ti dice cosa migliorare'),
    el('div', { class: 'tre analisi-numeri' }, numero('Incassato, 90 giorni', euro(s.incassato90)), numero('Da incassare', euro(s.daIncassare)), numero('Preventivi accettati', s.tasso == null ? '—' : s.tasso + '%'), s.occupazione != null ? numero('Occupazione, 30 giorni', s.occupazione + '%') : numero('Clienti', String(s.clienti))),
    cartaAnalisiIA(),
    sezAndamento({ el, sez, numero, vuoto, dataBella }, DATI, oggiISO()),
    sez('Imparato dai tuoi dati', el('div', { class: 'reparti' },
      reparto('preventivo', 'Preventivi', [s.preventivi ? `${s.accettati} accettati, ${s.rifiutati} rifiutati, ${s.inAttesa} in attesa` : 'Ancora nessun preventivo.', s.valoreMedio ? `Un lavoro accettato vale in media ${euro(Math.round(s.valoreMedio))}` : null, s.fermi ? `${s.fermi} in attesa da più di una settimana: da richiamare` : null]),
      reparto('conti', 'Conti', [`Uscite negli ultimi 90 giorni: ${euro(s.uscite90)}`, s.aperte ? `${s.aperte} da incassare, la più vecchia da ${s.piuVecchia} giorni` : 'Niente da incassare.', ...s.fisse.slice(0, 3).map(x => `Spesa fissa: ${x.nome.toLowerCase()} (${euro(x.importo)}, ${x.volte} volte)`)]),
      reparto('users-three', 'Clienti', [s.migliori.length ? 'I migliori: ' + s.migliori.map(x => `${x.nome} ${euro(Math.round(x.v))}`).join(', ') : `${s.clienti} clienti, ancora senza entrate collegate.`, s.quotaPrimo >= 40 ? `Il primo cliente vale il ${s.quotaPrimo}% delle entrate: tanto, se si ferma` : null]),
      reparto('calendar-dots', 'Calendario e task', [`${s.prossimi} appuntamenti nei prossimi 14 giorni`, s.giornoPieno ? `Il giorno più pieno è di solito il ${s.giornoPieno}` : null, `${s.taskAperte} task aperte${s.scadute ? `, ${s.scadute} scadute` : ''}`]),
      s.occupazione != null ? reparto('letto', 'Camere', [`Occupazione dei prossimi 30 giorni: ${s.occupazione}%`, `${(DATI.raccolte?.arrivi ?? []).length} prenotazioni in Mirion`]) : null)),
    sez('Il listino che viene dai tuoi dati', cartaListinoAuto() ?? vuoto('Servono preventivi con le voci (o entrate con le notti): appena ci sono, il listino si fa da solo.'))]
}

// ── le «i» su ogni bottone (Marco, 28-11 sera: «delle piccole info cliccabili ad ogni bottone così vediamo cosa serve e come è
// collegato il tutto»). Solo nella prova, si spengono dalla striscia. Ogni voce: [a cosa serve, a cosa è collegato].
const INFO_PAGINE = {
  oggi: ['La giornata: task in scadenza, appuntamenti di oggi, conti del mese, note recenti e le card che Mirion propone.', 'Legge Task, Calendario, Conti e Note; in cima le proposte di Automatico e Incasella.'],
  task: ['Le cose da fare, con scadenza e persona. Si aprono e hanno lo storico.', 'Le assegni alla Squadra; compaiono in Oggi e nel Calendario il giorno della scadenza.'],
  calendario: ['La settimana con appuntamenti e task in scadenza; ogni giorno scorre se è pieno.', 'Prende anche i calendari collegati (Google, iCal) e i check-in degli Arrivi.'],
  clienti: ['La rubrica dei clienti con mail, telefono e quanto hanno pagato.', 'Collegati a Preventivi, Conti (entrate) e alle pagine del settore.'],
  preventivi: ['I preventivi: l\'IA scrive la bozza dal listino, tu la controlli e la mandi.', 'Usa il Listino (anche quello dai dati) e il Cervello; accettato → Conti, lavoro e task.'],
  conti: ['Entrate, uscite, da incassare e soglia del forfettario. Si aggiorna con l\'estratto conto.', 'Collegati a Clienti e Preventivi; la banca segna le fatture pagate; i solleciti partono da qui.'],
  analisi: ['I numeri di tutti i reparti e i consigli dell\'IA su cosa migliorare.', 'Legge Preventivi, Conti, Clienti, Calendario e Task; ogni consiglio diventa una task.'],
  note: ['Appunti, condivisi con la squadra o con una persona, con file e foto.', 'Gli allegati stanno in File (cartella Note); Incasella può creare note.'],
  file: ['I documenti dell\'attività, nello spazio di Mirion o in una cartella del PC.', 'I file dei preventivi stanno in Preventivi/; l\'IA propone come riordinarli.'],
  squadra: ['Le persone della squadra con il loro ruolo e cosa stanno facendo.', 'Decide chi vede cosa (filtro sul server) e a chi si assegnano task e appuntamenti.'],
  automatico: ['Le regole «se succede questo, Mirion propone quello». Approvi sempre tu.', 'Guarda Preventivi, Conti, banca e Calendario; le proposte compaiono in Oggi.'],
  cervello: ['Il Cervello dell\'attività: settore, listino, tono, regole, da dove arrivano i dati.', 'Lo leggono tutte le card IA e decide le pagine del settore e dove va ogni cosa.'],
  installazione: ['L\'installazione da fare col cliente: passi, libreria di file e resoconto.', 'Analizza il Cervello e importa i file nelle caselle giuste (Clienti, Conti, Calendario…).'],
  impostazioni: ['Il tuo profilo: colori, uso dell\'IA, installazione come app, uscire.', 'Vale per il tuo accesso; i colori del titolare valgono per tutta l\'attività.']
}
const INFO = {
  'studio rossi': ['Entra nell\'attività di prova Studio Rossi (artigiani, con la squadra).', 'Ha dati suoi; non tocca il B&B né «La vostra».'],
  'b&b il glicine': ['Entra nel B&B di prova: un settore diverso, con Arrivi e Alloggi.', 'Mostra come Mirion si veste per settore dal Cervello.'],
  'la vostra, da zero': ['La vostra attività vera, senza niente di preparato: domande, poi i vostri file dal PC.', 'Installazione sul tuo PC. I dati restano in questo browser: salvane una copia.'],
  'installazione': ['Apre la casella dell\'installazione: passi, libreria e resoconto.', 'Analizza il Cervello e mette i file nelle caselle.'],
  'titolare': ['Guarda Mirion come il titolare: vede tutto.', 'Il filtro lo fa il server, come con i clienti veri.'],
  'responsabile': ['Guarda Mirion come un responsabile: tutto tranne i Conti.', 'Stesso filtro del server vero.'],
  'collaboratore': ['Guarda Mirion come un collaboratore: la sua giornata, le sue task, i contatti.', 'Stesso filtro del server vero.'],
  'ricomincia': ['Rimette tutta la prova come all\'inizio.', 'Cancella solo i dati della prova in questo browser.'],
  'le app': ['Torna alle app della demo.', ''],
  'spiegazioni': ['Accende o spegne queste «i».', 'Solo nella prova.'],
  'il tuo profilo e le impostazioni': INFO_PAGINE.impostazioni,
  'analizza e importa': ['Legge il Cervello e i file del cliente e mette ogni cosa al suo posto.', 'Clienti, Calendario, Conti, Preventivi, pagine del settore, Listino. Niente doppioni.'],
  'fai l\'installazione': ['Apre l\'installazione guidata.', 'Serve per creare il Cervello.'],
  'rifai l\'installazione da zero': ['Svuota «La vostra» e riparte dalle domande.', 'Alla fine importa la libreria di file.'],
  'compila come il cliente': ['Riempie le risposte come le darebbe il cliente della simulazione.', 'Solo per fare prima nella prova.'],
  'avanti': ['Passa alla domanda dopo.', 'Le risposte formano il Cervello.'],
  'indietro': ['Torna alla domanda prima.', ''],
  'prepara mirion': ['Salva il Cervello e prepara pagine e caselle del settore.', 'Poi Mirion legge i file del cliente (nella prova).'],
  'un altro': ['Aggiunge un\'altra voce al listino.', 'Va nel Cervello e nei preventivi dell\'IA.'],
  'analizza la mia attività': ['L\'IA legge i numeri e dà consigli pratici.', 'Card IA «analisi»; usa solo numeri, non i dati dei clienti.'],
  'rifai l\'analisi': ['Rifà i consigli con i numeri di adesso.', 'Card IA «analisi».'],
  'usa questo listino': ['Mette il listino calcolato dai tuoi dati come listino di Mirion.', 'Lo usano i preventivi dell\'IA e il Cervello.'],
  'usalo': ['Usa il listino calcolato dai tuoi preventivi.', 'Preventivi dell\'IA e Cervello.'],
  'incasella': ['L\'IA legge quello che incolli (mail, chat, appunti) e propone dove va ogni cosa.', 'Task, Calendario, Clienti, Conti, Note e pagine del settore; approvi tu.'],
  'scrivi la bozza': ['L\'IA scrive le voci del preventivo dalla richiesta.', 'Usa listino e Cervello; card IA «preventivo».'],
  'preventivo da zero': ['Un preventivo vuoto da scrivere a mano.', 'Va nella lista dei preventivi.'],
  'collega i file con l\'ia': ['L\'IA riconosce i file sparsi e li attacca al preventivo giusto.', 'Sposta i file in Preventivi/<numero>; card IA «collega-file».'],
  'metti nei conti': ['Mette il preventivo accettato nei Conti, da incassare.', 'Conti; poi la banca lo segna incassato.'],
  'aggiungi voce': ['Una riga in più nel preventivo.', ''],
  'allega file o foto': ['Attacca un file o una foto.', 'Va in File, nella cartella di questa cosa.'],
  'modifica': ['Cambia i campi.', ''],
  'rispondi a un messaggio': ['Incolli un messaggio di un cliente e l\'IA scrive due risposte.', 'Card IA «rispondi»; usa il tono del Cervello.'],
  'scrivi 2 risposte': ['L\'IA scrive due risposte al messaggio.', 'Card IA «rispondi».'],
  'sollecita chi non ha pagato': ['L\'IA scrive i messaggi per chi deve ancora pagare.', 'Legge le entrate da incassare nei Conti; card IA «sollecita».'],
  'riassumi il mese': ['L\'IA riassume il mese in 5 righe.', 'Legge i Conti del mese; card IA «riassumi-mese».'],
  'carica l\'estratto conto': ['Carichi il CSV della banca: entrano solo i movimenti nuovi.', 'Conti: segna incassate le fatture pagate (regola in Automatico).'],
  'aggiorna': ['Carica un estratto conto più recente.', 'Conti.'],
  'esempio': ['Prova con dati di esempio.', 'Solo nella prova.'],
  'incassata': ['Segna l\'entrata come incassata.', 'Conti e Analisi.'],
  'da incassare': ['Rimette l\'entrata da incassare.', 'Conti, solleciti.'],
  'aggiungi': ['Aggiunge alla lista.', ''],
  'aggiungi uscita': ['Registra una spesa.', 'Conti; le spese ripetute diventano «spese fisse» in Analisi.'],
  'nuova nota': ['Scrivi una nota nuova.', 'Note; la condividi con chi vuoi.'],
  'salva nelle note': ['Salva questo testo come nota.', 'Note.'],
  'nuova cartella': ['Crea una cartella.', 'File.'],
  'carica': ['Carica file dal computer.', 'File, nello spazio di Mirion.'],
  'riordina con l\'ia': ['L\'IA propone come riordinare i file in cartelle.', 'File; card IA «riordina-file».'],
  'invita una persona': ['Crea l\'invito per una persona della squadra con il suo ruolo.', 'Squadra; il ruolo decide cosa vede.'],
  'crea e copia l\'invito': ['Crea il codice d\'invito e copia il messaggio da mandare.', 'Squadra.'],
  'regole': ['Apre le regole di Automatico.', 'Automatico.'],
  'non ora': ['Scarta questa proposta.', 'Automatico la ricorda come scartata.'],
  'fatto': ['Approva e fa quello che propone.', 'Va nel registro «Cosa ha fatto Mirion».'],
  'simula una mail': ['Fa arrivare una mail di prova nella casella unica.', 'Incasella e Automatico.'],
  'simula un whatsapp': ['Fa arrivare un WhatsApp di prova.', 'Incasella e Automatico.'],
  'collega (simulato)': ['Collega un calendario o un portale (simulato nella prova).', 'Calendario e Arrivi.'],
  'carica csv': ['Importa un foglio Excel salvato in CSV.', 'Clienti o pagine del settore, in base alle colonne.'],
  'esci': ['Esci da Mirion su questo dispositivo.', 'Per rientrare servono mail e codice.'],
  'elimina': ['Elimina questa cosa (chiede conferma).', ''],
  'copia il testo': ['Copia il testo per incollarlo in una mail o in WhatsApp.', ''],
  'copia': ['Copia il testo.', ''],
  'chiudi': ['Chiude la scheda.', ''],
  'butta': ['Butta la proposta dell\'IA.', ''],
  'scarica': ['Scarica il file sul computer.', ''],
  'vedi': ['Apre il dettaglio.', ''],
  'task': ['Trasforma il consiglio in una task.', 'Task, entro una settimana.'],
  'settimana prima': ['Torna alla settimana prima.', 'Calendario.'],
  'settimana dopo': ['Vai alla settimana dopo.', 'Calendario.'],
  'oggi': ['Torna alla settimana di oggi.', 'Calendario.'],
  'fatta': ['Segna la task fatta.', 'Va nello storico e nel profilo di chi l\'ha fatta.'],
  'automatico': ['Accende o spegne questa regola.', 'Automatico: le proposte arrivano in Oggi.'],
  'rinomina o sposta': ['Cambia nome al file o lo sposta in un\'altra cartella.', 'File: se è collegato a un preventivo o a un cliente, il collegamento resta.'],
  'il mio spazio': ['Torna alla cartella principale dei tuoi file.', 'File: lo spazio è solo tuo, separato da quello degli altri clienti Mirion.'],
  'gestisci': ['Apre la scheda della persona: ruolo, cosa vede, pausa o rimozione.', 'Squadra: cambia cosa vede in tutte le pagine.'],
  'per quale cliente': ['Sceglie il cliente del preventivo.', 'Clienti: il preventivo finisce nella sua scheda.'],
  'listino': ['Sceglie una voce dal listino prezzi.', 'Listino automatico: i prezzi vengono dai tuoi preventivi e dalle fatture.'],
  'accettato': ['Stato del preventivo. Toccalo per cambiarlo.', 'Conti: un preventivo accettato conta come lavoro in arrivo.'],
  'cliente': ['Filtra per cliente.', 'Clienti.']
}
const normInfo = s => String(s ?? '').toLowerCase().replace(/\s+/g, ' ').replace(/[«»"]/g, '').trim()
function spiega (b) {
  const pag = b.closest('.barra') && b.getAttribute('href')?.match(/^#([\w-]+)/)?.[1]
  if (pag) { const p = pag.startsWith('r-') ? modulo(pag.slice(2)) : null; return INFO_PAGINE[pag] ?? (p ? [`La pagina «${p.nome}» del tuo settore, creata dal Cervello.`, 'Si riempie da Incasella, dai fogli importati e dai collegamenti.'] : null) }
  if (b.classList.contains('chi')) return INFO_PAGINE.impostazioni
  const vaA = b.tagName === 'A' && !b.closest('.barra') && b.getAttribute('href')?.match(/^#([\w-]+)/)?.[1]
  if (vaA) { const pg = INFO_PAGINE[vaA]; const nome = PAGINE.find?.(x => x.id === vaA)?.nome ?? vaA; return [`Ti porta alla pagina «${nome}» per completare questa cosa.`, pg ? pg[0] : 'Pagina di Mirion.'] }
  const testo = normInfo(b.getAttribute('aria-label') || [...b.childNodes].filter(n => !(n.classList?.contains('info-i'))).map(n => n.textContent).join(''))
  if (INFO[testo]) return INFO[testo]
  const k = Object.keys(INFO).find(x => x.length > 4 && testo.startsWith(x)); if (k) return INFO[k]
  if (/^(gennaio|febbraio|marzo|aprile|maggio|giugno|luglio|agosto|settembre|ottobre|novembre|dicembre) \d{4}$/.test(testo)) return ['Sceglie il mese da guardare.', 'Conti: entrate, uscite e tasse di quel mese.']
  if (b.classList.contains('interruttore')) return ['Accende o spegne questa regola.', 'Automatico: quando è accesa, Mirion propone e tu approvi.']
  if (b.classList.contains('chip')) return [`Scelta: ${testo}.`, 'Filtra o cambia quello che vedi in questa pagina.']
  if (b.classList.contains('spunta')) return INFO.fatta
  if (b.classList.contains('sez-cervello-cima')) {
    const t = normInfo(b.querySelector('b')?.textContent)
    const C = {
      'servizi e listino': ['Cosa vendi e a quanto: la base dei preventivi.', 'Preventivi, listino automatico, card IA dei preventivi e Analisi.'],
      'i tuoi dati: da dove arrivano': ['Da dove arrivano richieste e informazioni (mail, WhatsApp, Excel, quaderno) e come portarle dentro.', 'Incasella, collegamenti e Installazione.'],
      'note per l\'ia': ['Tutto quello che l\'IA deve sapere e non sta nelle altre caselle.', 'Lo leggono tutte le card IA.']
    }
    return C[t] ?? [`Apre «${t}» del Cervello per leggerlo o cambiarlo.`, 'Il Cervello: lo leggono tutte le card IA e decide come lavora Mirion.']
  }
  if (b.classList.contains('tema')) return ['Mette questi colori a tutta Mirion.', 'Solo su questo dispositivo: non cambia niente per la squadra.']
  if (b.closest('.pannello-colori') && b.classList.contains('chip')) return ['Quanto si muovono le luci di sfondo.', 'Solo l\'aspetto: non cambia i dati.']
  if (b.classList.contains('ev')) return b.classList.contains('task') ? ['Una task con scadenza in questo giorno: toccala per aprirla o spuntarla.', 'Task: è la stessa task, vista nel calendario.'] : ['Un appuntamento: toccalo per vederlo o cambiarlo.', 'Calendario, Google Calendar se collegato, e il cliente a cui si riferisce.']
  if (b.closest('.note-lista')) return ['Apre questa nota per leggerla o modificarla.', 'Note: si può condividere con la squadra e collegare a un cliente.']
  if (b.closest('.auto-voce')) return [`Fa subito quello che propone Automatico: «${testo}».`, 'Automatico: lo trovi poi nel registro «Cosa ha fatto Mirion».']
  if (b.closest('.tendina-su') || b.closest('.tendina')) return [`Apre la tendina per scegliere: «${testo}».`, 'Cambia questa voce: il resto della pagina si aggiorna da solo.']
  if (b.classList.contains('etichetta')) return [`Stato: «${testo}». Toccalo per cambiarlo.`, 'Preventivi e Conti: cambia cosa conta come incassato o in attesa.']
  if (testo) return [`«${testo}»: fa l'azione scritta sul bottone.`, 'Spiegazione da completare: dimmi se serve o va cambiata.']
  return null
}
// dentro Mirion le «i» partono spente (si accendono con «Spiegazioni» della pagina Mirion Beta)
const CHIAVE_INFO = STILE_MIRION ? 'info-mirion' : 'info'
const infoAccese = () => Boolean(PROVA) && !CLIENTE && (STILE_MIRION ? leggi(CHIAVE_INFO, false) === true : leggi(CHIAVE_INFO, true) !== false)
function mostraInfo (dove, [cosa, collegato], titolo) {
  document.querySelector('.info-pop')?.remove()
  const r = dove.getBoundingClientRect()
  const pop = el('div', { class: 'info-pop', role: 'dialog' }, el('b', { testo: titolo }), el('p', { testo: cosa }), collegato ? el('p', { class: 'collegato' }, ic('arrow-right'), el('span', { testo: collegato })) : null)
  document.body.append(pop)
  const w = pop.offsetWidth, h = pop.offsetHeight
  pop.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + 'px'
  pop.style.top = (r.bottom + h + 12 > innerHeight ? r.top - h - 8 : r.bottom + 8) + 'px'
  setTimeout(() => addEventListener('pointerdown', function via (e) { if (!pop.contains(e.target)) { pop.remove(); removeEventListener('pointerdown', via, true) } }, true))
}
function aggiungiInfo () {
  if (!infoAccese()) return
  for (const b of document.querySelectorAll('#radice button, #radice .barra a, #radice a.quieto, #radice a[href^="#"]:not(.barra a), .tendina button, .scheda-velo button')) {
    if (b.querySelector(':scope > .info-i') || b.classList.contains('info-i') || b.classList.contains('tinta')) continue
    const t = spiega(b); if (!t) continue
    const titolo = normInfo(b.getAttribute('aria-label') || b.textContent) || 'Bottone'
    const i = el('span', { class: 'info-i', role: 'button', tabindex: 0, 'aria-label': 'Cosa fa: ' + titolo, onclick: e => { e.stopPropagation(); e.preventDefault(); mostraInfo(i, t, titolo.charAt(0).toUpperCase() + titolo.slice(1)) }, onkeydown: e => { if (e.key === 'Enter') { e.stopPropagation(); e.preventDefault(); i.click() } } }, 'i')
    const dove = b.tagName === 'A' && !b.closest('.barra') ? (b.querySelector(':scope > .bot') ?? b) : b
    if (dove.querySelector(':scope > .info-i')) continue
    dove.classList.add('con-info'); dove.append(i)
  }
}
new MutationObserver(() => { if (infoAccese()) requestAnimationFrame(aggiungiInfo) }).observe(document.body, { childList: true, subtree: true })

// «I tuoi dati» (7-12-2026, i documenti per i dati): il titolare scarica tutto quello che Mirion tiene della sua attività, in un
// file che si apre con qualsiasi programma, e può cancellare tutto da solo. Per cancellare scrive la sua mail: non si torna indietro.
function cartaITuoiDati () {
  const scarica = () => {
    const nome = `mirion-dati-${new Date().toISOString().slice(0, 10)}.json`
    const a = el('a', { href: URL.createObjectURL(new Blob([JSON.stringify({ scaricato: new Date().toISOString(), attivita: IO?.azienda || IO?.nome || '', dati: DATI }, null, 2)], { type: 'application/json' })), download: nome })
    document.body.append(a); a.click(); a.remove()
    avviso('Scaricato ' + nome + '. I file caricati li scarichi uno per uno da File.')
  }
  const mail = el('input', { class: 'casella', type: 'email', autocomplete: 'off', placeholder: 'la mail con cui entri', 'aria-label': 'La tua mail, per confermare' })
  const cancella = async () => {
    if (mail.value.trim().toLowerCase() !== String(IO?.mail ?? '').toLowerCase()) return avviso('Scrivi la mail con cui entri in Mirion.', 'no')
    if (!(await conferma({ titolo: 'Cancellare tutto?', testo: 'Mirion cancella subito i dati, i file, i collegamenti, la squadra e il registro della tua attività. Non si torna indietro. Se non l\'hai fatto, prima scarica i tuoi dati.', si: 'Cancella tutto', pericolo: true }))) return
    try { await server('POST', '/cancellami', { mail: mail.value }); tieni('token', null); tieni('copia', null); avviso('Fatto: Mirion non tiene più niente della tua attività.'); avvia() } catch (x) { avviso(x.message, 'no') }
  }
  return el('div', {},
    el('p', { class: 'piccolo', testo: 'I dati della tua attività sono tuoi. Mirion li tiene in Europa (Irlanda) e li guarda solo se apri tu l\'assistenza, senza i documenti degli ospiti.' }),
    el('div', { class: 'riga' }, el('button', { class: 'bot', type: 'button', onclick: scarica }, ic('download-simple'), 'Scarica i tuoi dati')),
    IO?.patti ? el('p', { class: 'piccolo', testo: `I patti con Mirion: accettati il ${new Date(IO.patti.quando).toLocaleDateString('it-IT', { day: 'numeric', month: 'long', year: 'numeric' })}, versione ${IO.patti.versione}.` }, ' ', el('button', { class: 'quieto', type: 'button', onclick: scaricaPatti }, 'Scarica la copia')) : null,
    PROVA ? null : el('details', { class: 'collega-qui', style: { 'margin-top': '10px' } }, el('summary', {}, el('b', { testo: 'Cancella tutto' }), el('span', { class: 'piccolo', testo: 'non si torna indietro' })),
      el('p', { class: 'piccolo', testo: 'Cancella la tua attività e tutto quello che Mirion ne tiene. Scrivi la tua mail per confermare.' }),
      el('div', { class: 'riga' }, mail, el('button', { class: 'quieto pericolo', type: 'button', onclick: cancella }, 'Cancella tutto'))))
}

// Impostazioni: nome, colori, uscire
function pImpostazioni () {
  return [testa('Il tuo profilo', [IO?.nome, IO?.mail].filter(Boolean).join(' · ')),
    ruolo() === 'titolare' ? sez('Il tuo pacchetto', cartaPacchetto()) : null,
    sez('Colori', pannelloColori({ largo: true })),
    ruolo() === 'titolare' ? sez('Collegamenti', cartaCollegamentiVeri()) : null,
    sez('L\'IA in Mirion', el('p', { class: 'piccolo', testo: `Questo mese hai usato ${IO?.usate ?? 0} delle ${IO?.limite ?? 0} richieste all'IA. L'IA c'è solo dove serve: il preventivo, le risposte ai messaggi, i solleciti, il riassunto del mese, il riordino dei file, cosa fare prima e la posta in breve. Riceve solo quello che serve a quella card, ogni bozza la approvi tu, e senza IA Mirion funziona lo stesso.` })),
    ruolo() === 'titolare' && !PROVA && !ASSIST ? sez('Assistenza di Mirion', cartaAssistenza()) : null,
    sez('Installa Mirion', el('p', { class: 'piccolo', testo: 'In Chrome o in Edge, premi l\'icona di installazione nella barra dell\'indirizzo (o il menu → «Installa Mirion Alpha»): Mirion si apre come un\'app, senza installatore.' })),
    ruolo() === 'titolare' && !ASSIST ? sez('I tuoi dati', cartaITuoiDati()) : null,
    sez('Accesso', el('div', { class: 'riga' }, el('button', { class: 'quieto pericolo', type: 'button', onclick: async () => { if (!(await conferma({ titolo: 'Uscire da Mirion?', testo: 'Per rientrare servono la tua mail e il codice d\'invito.', si: 'Esci' }))) return; await server('POST', '/esci').catch(() => {}); tieni('token', null); tieni('copia', null); avvia() } }, ic('esci'), 'Esci')))]
}

// «Fai entrare Marco»: per 24 ore Marco vede il tuo Mirion da casa sua, senza cambiare niente e senza i documenti degli ospiti.
// Ogni volta che entra resta scritto nel registro; si chiude quando vuoi, e dopo 24 ore si chiude da solo.
function cartaAssistenza () {
  const fino = IO?.assistenza
  const apri = async () => { try { IO.assistenza = (await server('POST', '/assistenza/apri')).fino; disegna(); avviso('Fatto: l\'assistenza di Mirion può guardare il tuo Mirion per 24 ore.') } catch (e) { avviso(e.message, 'no') } }
  const chiudi = async () => { try { await server('POST', '/assistenza/chiudi'); IO.assistenza = null; disegna(); avviso('Assistenza chiusa: l\'assistenza non vede più il tuo Mirion.') } catch (e) { avviso(e.message, 'no') } }
  return el('div', { class: 'assistenza' + (fino ? ' aperta' : '') },
    el('p', { class: 'piccolo', testo: fino
      ? `L'assistenza di Mirion può guardare il tuo Mirion fino a ${new Date(fino).toLocaleString('it-IT', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}. Guarda soltanto: non cambia niente e non vede i documenti degli ospiti.`
      : 'Ti serve una mano? Fai entrare l\'assistenza di Mirion per 24 ore: vede il tuo Mirion a distanza e ti guida al telefono. Guarda soltanto, non cambia niente e non vede i documenti degli ospiti. Ogni suo ingresso resta nel registro.' }),
    el('div', { class: 'riga' }, fino
      ? el('button', { class: 'quieto pericolo', type: 'button', onclick: chiudi }, ic('x'), 'Chiudi adesso')
      : el('button', { class: 'bot', type: 'button', onclick: apri }, ic('users-three'), 'Fai entrare l\'assistenza per 24 ore')))
}
// la striscia in cima quando Marco guarda in assistenza
const strisciaAssistenza = () => ASSIST ? el('div', { class: 'striscia-prova striscia-assistenza', role: 'region', 'aria-label': 'Assistenza' },
  el('span', { class: 'etichetta att', testo: 'Assistenza' }),
  el('span', { class: 'piccolo', testo: `Stai guardando il Mirion di ${IO?.azienda || IO?.nome || 'un cliente'}, in sola lettura${IO?.assistenza ? `, fino a ${new Date(IO.assistenza).toLocaleString('it-IT', { weekday: 'short', hour: '2-digit', minute: '2-digit' })}` : ''}. I documenti degli ospiti non si vedono.` }),
  el('button', { class: 'quieto', type: 'button', onclick: async () => { await server('POST', '/esci').catch(() => {}); try { sessionStorage.removeItem('alpha-assistenza') } catch {} schermataStato('Assistenza chiusa', 'Sei uscito dal Mirion del cliente. Puoi chiudere questa scheda.') } }, ic('esci'), 'Esci')) : ''

// ── i collegamenti veri (Marco, 29-11: «fai funzionare Mirion Alpha con le API di Mirion») ───────────────────────────────────────
// Le stesse API della Mirion di Marco, ma ognuno collega i SUOI account: Google (Gmail e Calendar in sola lettura), il bot Telegram
// di Mirion, Stripe e Cal.com con le sue chiavi. Tutto passa dal server di Mirion Alpha: le chiavi non arrivano mai qui.
// Senza collegamenti (o nella prova) Mirion funziona uguale: queste parti semplicemente non compaiono.
const COL = { stato: null, posta: null, agenda: null, stripe: null, calcom: null, errori: {}, carico: false, google: null, tg: null, breve: null, prima: null, attesa: {} }
const collegato = s => Boolean(COL.stato?.servizi?.find(x => x.id === s)?.collegato)
// i calendari dei portali non sono un account: sono collegati quando almeno un alloggio ha il suo link iCal
const collegatoApi = id => id === 'ical' ? (DATI.raccolte?.alloggi ?? []).some(a => a?.ical?.length) : collegato(id)
async function caricaCollegamenti ({ ridisegna = true } = {}) {
  if (PROVA || !IO?.collegamenti) return
  try { COL.stato = await server('GET', '/collegamenti') } catch (e) { COL.errori.stato = e.message; return }
  const prendi = async (k, percorso, chiave) => { if (!collegato(chiave)) { COL[k] = null; return } try { COL[k] = await server('GET', percorso); delete COL.errori[k] } catch (e) { COL.errori[k] = e.message } }
  await Promise.all([prendi('posta', '/collegamenti/google/posta', 'google'), prendi('agenda', '/collegamenti/google/agenda?giorni=30', 'google'), prendi('stripe', '/collegamenti/stripe', 'stripe'), prendi('calcom', '/collegamenti/calcom', 'calcom')])
  COL.carico = true
  if (ridisegna) disegna()
}
async function azioneCol (fai, ok) {
  try { const r = await fai(); if (ok) avviso(typeof ok === 'function' ? ok(r) : ok); await caricaCollegamenti(); return r } catch (e) { avviso(e.message, 'no'); disegna() }
}

// la libreria delle API per il settore dell'attività (api-settori.js), con il lucchetto dove la sezione non è nel pacchetto
const apiMie = () => apiDelSettore(AREA().id, AREA(), pacchettoOra(), proveOra())
function statoApi (x) {
  if (x.chiusa) return el('a', { class: 'etichetta', href: '#chiusa-' + (AREA().sezioneDi(x.sezione)?.pagine[0] ?? 'impostazioni') }, ic('lock'), ' ' + (x.pacchettoPer ? 'nel pacchetto ' + x.pacchettoPer.nome : x.sezioneNome))
  if (x.pagina) return el('a', { class: 'quieto', href: '#' + x.pagina }, 'Apri ' + (x.paginaNome ?? x.pagina))
  return el('span', { class: 'etichetta', testo: x.stato === 'pronta' ? 'pronta' : 'presto' })
}
const rigaApi = (x, azioni) => el('div', { class: 'collegamento' + (x.chiusa || x.stato !== 'pronta' ? ' in-attesa' : '') },
  el('div', { class: 'icona-tonda' }, ic(x.chiusa ? 'lock' : x.icona)),
  el('div', { class: 'testo' }, el('b', { testo: x.nome }), el('small', { testo: x.perche + (x.stato !== 'pronta' && x.cosa ? ' ' + x.cosa : '') })), azioni)
// Impostazioni → Collegamenti
function cartaCollegamentiVeri () {
  if (PROVA) return [el('p', { class: 'piccolo', style: { margin: '0 0 8px' }, testo: 'Le API che servono al tuo lavoro, in ordine. Nella prova gli account veri non si collegano: quelle «pronte» si collegano nella versione vera.' }),
    el('div', { class: 'collegamenti' }, apiMie().map(x => rigaApi(x, statoApi(x))))]
  if (!IO?.collegamenti) return el('p', { class: 'piccolo', testo: 'I collegamenti li gestisce il titolare.' })
  if (!COL.stato) return COL.errori.stato ? el('p', { class: 'errore', testo: COL.errori.stato }) : el('p', { class: 'piccolo', testo: 'Un attimo…' })
  const mie = apiMie(), posto = id => { const i = mie.findIndex(x => x.id === id); return i < 0 ? 99 : i }
  const servizi = COL.stato.servizi.map(s => { const x = mie.find(m => m.id === s.id); return x ? { ...s, cosa: x.perche, chiusa: x.chiusa, x } : s }).sort((a, b) => posto(a.id) - posto(b.id))
  const altre = mie.filter(x => !COL.stato.servizi.some(s => s.id === x.id))
  return [el('div', { class: 'collegamenti' }, servizi.map(s => s.chiusa && !s.collegato ? rigaApi(s.x, statoApi(s.x)) : voceCollegamento(s)), altre.map(x => rigaApi(x, statoApi(x)))),
    el('p', { class: 'piccolo', style: { margin: '8px 0 0' }, testo: 'Mirion legge e basta: non manda mail, non tocca il calendario e non muove soldi. Le chiavi restano cifrate sul server di Mirion Alpha e qui non tornano. WhatsApp arriva più avanti.' })]
}
// un servizio vero (/collegamenti): collegato, da collegare (Google, Telegram, una chiave) o «presto»
function voceCollegamento (s) {
    let azioni = null
    if (!s.disponibile) azioni = el('span', { class: 'etichetta', testo: 'presto' })
    else if (s.collegato) azioni = el('button', { class: 'quieto', type: 'button', onclick: async () => { if (await conferma({ titolo: `Scollegare ${s.nome}?`, testo: 'Mirion dimentica l\'accesso. Puoi ricollegarlo quando vuoi.', si: 'Scollega' })) azioneCol(() => server('POST', '/collegamenti/scollega', { servizio: s.id }), `${s.nome} scollegato.`) } }, 'Scollega')
    else if (s.id === 'google') azioni = el('button', { class: 'bot', type: 'button', onclick: async () => { try { const r = await server('POST', '/collegamenti/google/accedi'); COL.google = { indirizzo: '' }; window.open(r.url, '_blank', 'noopener'); disegna() } catch (e) { avviso(e.message, 'no') } } }, 'Collega')
    else if (s.id === 'stripe' && COL.stato?.stripeConnect && !COL.stripeChiave) {
      azioni = el('div', { class: 'riga', style: { gap: '6px', 'flex-wrap': 'wrap' } },
        el('button', { class: 'bot', type: 'button', onclick: async () => { try { const r = await server('POST', '/collegamenti/stripe/accedi'); location.href = r.url } catch (e) { avviso(e.message, 'no') } } }, 'Collega con Stripe'),
        el('button', { class: 'quieto', type: 'button', title: 'Per chi preferisce creare una chiave limitata di sola lettura', onclick: () => { COL.stripeChiave = true; disegna() } }, 'Con una chiave'))
    } else if (s.id === 'telegram') azioni = el('button', { class: 'bot', type: 'button', onclick: async () => { try { COL.tg = await server('POST', '/collegamenti/telegram/codice'); window.open(COL.tg.link, '_blank', 'noopener'); disegna() } catch (e) { avviso(e.message, 'no') } } }, 'Collega')
    else {
      const casella = el('input', { class: 'casella', type: 'password', autocomplete: 'off', placeholder: s.id === 'stripe' ? 'rk_live_…' : 'cal_live_…', 'aria-label': 'Chiave di ' + s.nome, style: { 'min-width': '180px' } })
      azioni = el('div', { class: 'riga', style: { gap: '6px', 'flex-wrap': 'wrap' } }, apriFuori(el, s.id === 'stripe' ? FUORI.stripeChiavi : FUORI.calcomChiavi, 'Crea la chiave'), casella, el('button', { class: 'bot', type: 'button', onclick: () => { if (!casella.value.trim()) return casella.focus(); azioneCol(() => server('POST', '/collegamenti/' + s.id, { chiave: casella.value }), r => `${s.nome} collegato (${r.chi}).`) } }, 'Collega'))
    }
    const extra = []
    if (s.id === 'google' && COL.google && !s.collegato) {
      const ind = el('input', { class: 'casella', placeholder: 'https://mirionsoftware.com/social?code=…', 'aria-label': 'Indirizzo della pagina dopo Google' })
      extra.push(el('div', { class: 'proposte', style: { 'margin-top': '8px' } }, el('small', { testo: 'Nella scheda di Google scegli il tuo account e consenti. Arrivi su una pagina di Mirion: copia l\'indirizzo dalla barra in alto e incollalo qui.' }),
        el('div', { class: 'riga', style: { 'margin-top': '6px' } }, ind, el('button', { class: 'bot', type: 'button', onclick: () => { if (!ind.value.trim()) return ind.focus(); azioneCol(async () => { const r = await server('POST', '/collegamenti/google/codice', { indirizzo: ind.value }); COL.google = null; return r }, r => `Google collegato${r.chi ? ' (' + r.chi + ')' : ''}.`) } }, 'Fatto'), el('button', { class: 'quieto', type: 'button', onclick: () => { COL.google = null; disegna() } }, 'Annulla'))))
    }
    if (s.id === 'telegram' && COL.tg && !s.collegato) {
      extra.push(el('div', { class: 'proposte', style: { 'margin-top': '8px' } }, el('small', { testo: `Si è aperto ${COL.tg.bot} su Telegram: premi Avvia (o manda «/start ${COL.tg.codice}»), poi torna qui.` }),
        el('div', { class: 'riga', style: { 'margin-top': '6px' } }, el('a', { class: 'quieto', href: COL.tg.link, target: '_blank', rel: 'noopener', testo: 'Riapri il bot' }), el('button', { class: 'bot', type: 'button', onclick: () => azioneCol(async () => { const r = await server('POST', '/collegamenti/telegram/verifica', { codice: COL.tg.codice }); COL.tg = null; return r }, r => `Telegram collegato (${r.chi}).`) }, 'Ho premuto Avvia'))))
    }
    return el('div', { class: 'collegamento' + (s.collegato ? ' fatto' : '') },
      el('div', { class: 'icona-tonda' }, ic(s.collegato ? 'check' : { google: 'paper-plane-tilt', telegram: 'messaggio', stripe: 'conti', calcom: 'calendar-dots' }[s.id] ?? 'sparkle')),
      el('div', { class: 'testo' }, el('b', { testo: s.nome }), el('small', { testo: s.collegato ? `Collegato${s.chi ? ': ' + s.chi : ''}${s.quando ? ' · ' + quandoBello(s.quando) : ''}` : s.cosa }), extra),
      azioni)
}
// In cima a ogni sezione: le API del settore che servono proprio lì, da collegare senza andare nel Profilo. Le già collegate
// non si ripetono; una sezione senza API del settore non mostra niente. Solo il titolare collega.
function collegaQui (p) {
  if (ruolo() !== 'titolare' || (!PROVA && !IO?.collegamenti)) return null
  const suOggi = p === 'oggi'
  const qui = apiMie().filter(x => !collegatoApi(x.id) && (suOggi ? !x.chiusa : x.pagine?.includes(p) && x.pagina !== p))
    .sort((a, b) => (a.stato === 'pronta' ? 0 : 1) - (b.stato === 'pronta' ? 0 : 1))
  if (!qui.length) return null
  const vera = id => !PROVA && COL.stato?.servizi?.find(s => s.id === id)
  const riga = x => {
    const s = vera(x.id)
    if (x.chiusa || x.stato !== 'pronta') return rigaApi(x, statoApi(x))
    if (s) return voceCollegamento({ ...s, cosa: x.perche })
    if (x.pagina) return rigaApi(x, statoApi(x))
    return rigaApi(x, el('button', { class: 'bot', type: 'button', onclick: () => avviso(PROVA ? `Nella prova gli account veri non si collegano: ${x.nome} si collega con Mirion vera, da qui o dal Profilo.` : 'Un attimo: Mirion sta leggendo i collegamenti.', PROVA ? undefined : 'no') }, 'Collega'))
  }
  const pronte = qui.filter(x => x.stato === 'pronta' && !x.chiusa)
  const aperto = leggi('collega-qui-' + p) ?? suOggi
  return el('details', { class: 'collega-qui', open: aperto || null, ontoggle: e => tieni('collega-qui-' + p, e.target.open) },
    el('summary', {}, ic('sparkle'), el('b', { testo: suOggi ? (pronte.length ? `Da collegare: ${pronte.length}` : 'In arrivo') : pronte.length ? 'Collega qui' : 'Presto qui' }), el('span', { class: 'piccolo', testo: qui.map(x => x.nome).join(' · ') })),
    suOggi && pronte.length ? el('p', { class: 'piccolo', style: { margin: '6px 0 8px' }, testo: 'Mirion lavora al meglio quando è collegato a tutto: ogni collegamento porta qui da solo quello che oggi copi a mano. Te lo ricordo qui finché non è fatto.' }) : null,
    el('div', { class: 'collegamenti' }, qui.map(riga)),
    el('p', { class: 'piccolo', style: { margin: '8px 0 0' } }, 'Tutti i collegamenti, in ordine per il tuo lavoro: ', el('a', { href: '#impostazioni', testo: 'Profilo → Collegamenti' }), '.'))
}

// Oggi → «Cosa fare prima»: l'ordine fisso c'è sempre; l'IA (Haiku), se vuoi, lo ragiona (come in Adesso del Mirion di Marco)
function vociDiOggi () {
  const oggi = oggiISO()
  const v = []
  for (const t of DATI.task.filter(t => !t.fatta && t.scadenza && t.scadenza < oggi)) v.push({ testo: 'task scaduta: ' + t.titolo, peso: 0 })
  for (const e of DATI.eventi.filter(e => e.giorno === oggi).sort((a, b) => (a.ora ?? '').localeCompare(b.ora ?? ''))) v.push({ testo: (e.ora ? 'alle ' + e.ora : 'oggi') + ': ' + e.titolo, peso: 1 })
  for (const e of (COL.agenda?.eventi ?? []).filter(e => e.giorno === oggi && !DATI.eventi.some(x => x.fonte === e.id))) v.push({ testo: (e.ora ? 'alle ' + e.ora : 'oggi') + ': ' + e.titolo + ' (Google)', peso: 1 })
  for (const p of (COL.calcom?.prenotazioni ?? []).filter(p => p.giorno === oggi)) v.push({ testo: `alle ${p.ora}: ${p.titolo}${p.chi ? ' con ' + p.chi : ''} (Cal.com)`, peso: 1 })
  for (const t of DATI.task.filter(t => !t.fatta && t.scadenza === oggi)) v.push({ testo: 'task di oggi: ' + t.titolo, peso: 2 })
  for (const m of (COL.posta?.mail ?? []).slice(0, 8)) v.push({ testo: `mail da ${m.da}: ${m.oggetto}`, peso: 3 })
  return v.sort((a, b) => a.peso - b.peso)
}
function cartaCosaFarePrima () {
  const voci = vociDiOggi()
  if (!voci.length) return null
  const ia = COL.prima && COL.prima.chiave === voci.map(v => v.testo).join('|') ? COL.prima : null
  const lista = ia ? ia.ordine.map(x => ({ testo: x.cosa, perche: x.perche })) : voci.slice(0, 5)
  const chiedi = async () => {
    COL.attesa.prima = true; disegna()
    try { const r = await chiediIA('cosa-fare-prima', { oggi: oggiISO(), voci: voci.map(v => v.testo) }); COL.prima = { ...r, chiave: voci.map(v => v.testo).join('|') } } catch (e) { avviso(e.message, 'no') }
    COL.attesa.prima = false; disegna()
  }
  const telegram = collegato('telegram') ? el('button', { class: 'quieto', type: 'button', onclick: () => azioneCol(() => server('POST', '/collegamenti/telegram/invia', { testo: `Mirion, ${dataBella(oggiISO(), { weekday: 'long', day: 'numeric', month: 'long' })}\n` + (ia?.frase ? ia.frase + '\n' : '') + lista.map((x, i) => `${i + 1}. ${x.testo}`).join('\n') }), 'Mandato su Telegram.') }, ic('paper-plane-tilt'), 'Mandamelo su Telegram') : null
  return sez('Cosa fare prima',
    ia?.frase ? el('p', { class: 'piccolo', style: { margin: '0 0 8px' }, testo: ia.frase }) : null,
    el('ol', { class: 'elenco prima', style: { padding: '0', margin: '0', 'list-style': 'none' } }, lista.map((x, i) => el('li', { class: 'voce-riga' }, el('span', { class: 'ora', testo: String(i + 1) }), el('div', { class: 'testo' }, el('b', { testo: x.testo }), x.perche ? el('small', { testo: x.perche }) : null)))),
    el('div', { class: 'riga', style: { 'margin-top': '8px', 'justify-content': 'space-between' } },
      el('span', { class: 'piccolo', testo: ia ? 'Ordine ragionato dall\'IA.' : 'Prima le scadute, poi gli appuntamenti per ora, poi il resto.' }),
      el('div', { class: 'riga', style: { gap: '6px' } }, telegram, ruolo() === 'collaboratore' || !AREA().conIA(pacchettoOra(), proveOra()) ? null : el('button', { class: 'quieto', type: 'button', disabled: COL.attesa.prima, onclick: chiedi }, ic('sparkle'), COL.attesa.prima ? 'L\'IA ci pensa…' : 'Ordina con l\'IA'))))
}

// Oggi → la posta da leggere (Gmail collegato), con «In breve» di Haiku e «Rispondi» che apre la card delle risposte
function cartaPosta () {
  if (!collegato('google')) return null
  if (COL.errori.posta) return sez('Posta da leggere', el('p', { class: 'errore', testo: COL.errori.posta }))
  const mail = COL.posta?.mail ?? []
  const breve = COL.breve && COL.breve.chiave === mail.map(m => m.id).join('|') ? COL.breve : null
  const nota = id => breve?.mail.find(x => x.id === id)
  const inBreve = async () => {
    COL.attesa.breve = true; disegna()
    try { const r = await chiediIA('posta-in-breve', { mail: mail.map(({ id, da, oggetto, anteprima }) => ({ id, da, oggetto, anteprima })) }); COL.breve = { ...r, chiave: mail.map(m => m.id).join('|') } } catch (e) { avviso(e.message, 'no') }
    COL.attesa.breve = false; disegna()
  }
  const rispondi = m => { Object.assign(RISP, { aperta: true, risultato: null, testo: `Da: ${m.da}\nOggetto: ${m.oggetto}\n${m.anteprima}` }); location.hash = 'clienti' }
  return sez('Posta da leggere',
    !mail.length ? vuoto('Nessuna mail da leggere negli ultimi 7 giorni.') : [
      breve?.riassunto ? el('p', { class: 'piccolo', style: { margin: '0 0 8px' }, testo: breve.riassunto }) : null,
      el('div', { class: 'elenco' }, mail.slice(0, 8).map(m => {
        const n = nota(m.id)
        return el('div', { class: 'voce-riga' },
          el('div', { class: 'testo' }, el('b', { testo: m.oggetto }), el('small', { testo: n ? `${m.da} · ${n.cosa}` : `${m.da} · ${m.anteprima.slice(0, 90)}` })),
          n ? el('span', { class: 'etichetta ' + (n.serve === 'rispondere' ? 'att' : ''), testo: n.serve }) : null,
          el('div', { class: 'azioni' }, el('button', { class: 'quieto', type: 'button', onclick: () => rispondi(m) }, ic('sparkle'), 'Rispondi'), el('a', { class: 'quieto', href: m.link, target: '_blank', rel: 'noopener', 'aria-label': 'Apri in Gmail' }, ic('arrow-square-out'))))
      })),
      el('div', { class: 'riga', style: { 'margin-top': '8px', 'justify-content': 'flex-end' } }, el('button', { class: 'quieto', type: 'button', disabled: COL.attesa.breve, onclick: inBreve }, ic('sparkle'), COL.attesa.breve ? 'L\'IA legge…' : 'In breve con l\'IA'))])
}

// Calendario: gli appuntamenti dei calendari collegati in quel giorno, da copiare in Mirion se servono (anche alla squadra)
function esterniDelGiorno (g) {
  const ev = (COL.agenda?.eventi ?? []).filter(e => e.giorno === g)
  const pr = (COL.calcom?.prenotazioni ?? []).filter(p => p.giorno === g).map(p => ({ ...p, titolo: p.titolo + (p.chi ? ' · ' + p.chi : '') }))
  return [...ev, ...pr].sort((a, b) => (a.ora ?? '').localeCompare(b.ora ?? ''))
}
function cartaCalendariCollegati (g) {
  if (!collegato('google') && !collegato('calcom')) return null
  const lista = esterniDelGiorno(g)
  const err = [COL.errori.agenda, COL.errori.calcom].filter(Boolean)
  return [el('h2', { class: 'sopra', style: { 'margin-top': '14px' }, testo: 'Dai calendari collegati' }),
    err.length ? el('p', { class: 'errore', testo: err.join(' · ') }) : null,
    lista.length ? el('div', { class: 'elenco' }, lista.map(e => {
      const gia = DATI.eventi.some(x => x.fonte === e.id)
      return el('div', { class: 'voce-riga' }, el('span', { class: 'ora', testo: e.ora || 'tutto il giorno' }),
        el('div', { class: 'testo' }, el('b', { testo: e.titolo }), el('small', { testo: [e.fonte, e.luogo].filter(Boolean).join(' · ') })),
        el('div', { class: 'azioni' }, gia ? el('span', { class: 'etichetta ok', testo: 'in Mirion' }) : el('button', { class: 'quieto', type: 'button', onclick: () => cambia(d => { const n = { id: id(), titolo: e.titolo, giorno: e.giorno, ora: e.ora || null, luogo: e.luogo || null, chi: null, creato: new Date().toISOString(), da: ioId(), fonte: e.id }; segna(n, 'l\'ha preso da ' + e.fonte); d.eventi.push(n) }) }, ic('calendar-plus'), 'Metti in Mirion'),
          e.link ? el('a', { class: 'quieto', href: e.link, target: '_blank', rel: 'noopener', 'aria-label': 'Apri' }, ic('arrow-square-out')) : null))
    })) : vuoto('Niente dai calendari collegati in questo giorno.')]
}

// Conti: Stripe (saldo e ultimi incassi), da mettere nelle entrate senza doppioni
function cartaStripe () {
  if (!collegato('stripe')) return null
  if (COL.errori.stripe) return sez('Stripe', el('p', { class: 'errore', testo: COL.errori.stripe }))
  const s = COL.stripe; if (!s) return null
  const nuovi = s.incassi.filter(x => x.pagato && !x.rimborsato && !DATI.movimenti.some(m => m.fonte === x.id))
  const metti = lista => cambia(d => { for (const x of lista) d.movimenti.push({ id: id(), tipo: 'entrata', importo: x.importo, descrizione: [x.cosa || 'Incasso Stripe', x.chi].filter(Boolean).join(' · ').slice(0, 160), giorno: x.giorno, cliente: d.clienti.find(c => x.chi && c.nome.toLowerCase() === x.chi.toLowerCase())?.id ?? null, incassato: true, fonte: x.id }) })
  return sez('Stripe',
    el('div', { class: 'tre', style: { 'grid-template-columns': '1fr 1fr' } }, numero('Disponibile', s.disponibile.map(x => euro(x.importo)).join(' + ') || euro(0)), numero('In arrivo', s.inArrivo.map(x => euro(x.importo)).join(' + ') || euro(0))),
    nuovi.length ? el('div', { class: 'elenco', style: { 'margin-top': '8px' } }, nuovi.slice(0, 8).map(x => el('div', { class: 'voce-riga' },
      el('div', { class: 'testo' }, el('b', { testo: x.cosa || 'Incasso' }), el('small', { testo: [dataBella(x.giorno), x.chi].filter(Boolean).join(' · ') })),
      el('span', { class: 'importo entrata', testo: '+' + euro(x.importo) }),
      el('button', { class: 'quieto', type: 'button', onclick: () => metti([x]) }, ic('plus'), 'Nelle entrate')))) : el('p', { class: 'piccolo', testo: 'Gli incassi di Stripe sono già tutti nelle entrate.' }),
    nuovi.length > 1 ? el('div', { class: 'riga', style: { 'margin-top': '8px', 'justify-content': 'flex-end' } }, el('button', { class: 'bot', type: 'button', onclick: () => metti(nuovi) }, ic('check'), `Metti tutti (${nuovi.length})`)) : null)
}

// ── ingresso, attesa, pausa ──────────────────────────────────────────────────
function schermataIngresso (errore = '') {
  const mail = el('input', { class: 'casella', type: 'email', autocomplete: 'email', required: true, placeholder: 'nome@azienda.it', 'aria-label': 'La tua mail' })
  const codice = el('input', { class: 'casella', autocomplete: 'one-time-code', required: true, placeholder: 'ALFA-XXXXXX', 'aria-label': 'Codice d\'invito', style: { 'text-transform': 'uppercase', 'letter-spacing': '.08em' } })
  const err = el('p', { class: 'errore', role: 'alert', testo: errore })
  const bot = el('button', { class: 'bot', type: 'submit' }, 'Entra')
  const form = el('form', { onsubmit: async e => {
    e.preventDefault(); bot.disabled = true; err.textContent = ''
    try { const r = await server('POST', '/entra', { mail: mail.value, codice: codice.value }); tieni('token', r.token); avvia() } catch (x) { err.textContent = x.message; bot.disabled = false }
  } }, el('label', { class: 'campo' }, el('span', { testo: 'La tua mail' }), mail), el('label', { class: 'campo' }, el('span', { testo: 'Codice d\'invito' }), codice), err, bot)
  const q = new URLSearchParams(location.search); if (q.get('codice')) codice.value = q.get('codice'); if (q.get('mail')) mail.value = q.get('mail')
  radice().replaceChildren(el('div', { class: 'ingresso' }, el('div', { class: 'card' }, LOGO(), el('h1', { testo: 'Mirion Alpha' }), el('p', { testo: 'Il gestionale su misura, dal browser' }), form,
    el('p', { class: 'nota', testo: 'Il codice d\'invito te lo manda Mirion. Dopo il primo ingresso puoi installare Mirion come app sul computer, senza installatore.' }), entrateVetrina())))
  ;(mail.value ? codice : mail).focus()
}
function schermataStato (titolo, testo, giro = false) {
  radice().replaceChildren(el('div', { class: 'ingresso' }, el('div', { class: 'card' }, giro ? el('div', { class: 'attesa-giro', 'aria-hidden': 'true' }) : LOGO(), el('h1', { testo: titolo, style: { 'font-size': '22px' } }), el('p', { testo }),
    el('button', { class: 'quieto', type: 'button', onclick: () => { tieni('token', null); avvia() } }, ic('esci'), 'Entra con un altro invito'))))
}

let attesaTimer = null
async function avvia () {
  clearTimeout(attesaTimer)
  const copia = ASSIST ? null : leggi('copia'); if (copia?.dati) { DATI = { ...VUOTI(), ...copia.dati }; VERSIONE = copia.versione }
  applicaTema()
  await configura()
  if (!API) return schermataStato('Mirion Alpha sta arrivando', 'Il server non è ancora acceso. Riprova fra un po\', o scrivi all\'assistenza.')
  if (!PROVA) await entraDalLink(server, tieni) // il link personale dell'invito (installa.js): si entra senza scrivere
  if (!tokenOra() && PROVA) await PROVA.prepara() // nella prova si rientra da soli, senza mail e codice
  if (!tokenOra()) return schermataIngresso()
  try { IO = await server('GET', '/io') } catch (e) {
    if (e.stato === 401) return schermataIngresso(e.message)
    if (copia?.dati) { avviso(e.message, 'no'); return disegna() } // senza rete: si vedono i dati dell'ultima volta
    return schermataStato('Non riesco a raggiungere Mirion', e.message)
  }
  if (IO.stato === 'attesa') { schermataStato('Quasi fatto', 'Mirion deve approvare il tuo accesso. Questa pagina si apre da sola appena lo fa.', true); attesaTimer = setTimeout(avvia, 20000); return }
  if (IO.stato === 'pausa') return schermataStato('Accesso in pausa', 'Il tuo accesso a Mirion Alpha è in pausa. Per riattivarlo scrivi all\'assistenza.')
  if (IO.stato !== 'attivo') return schermataStato('Accesso non attivo', 'Questo invito non è attivo. Scrivi all\'assistenza.')
  try { await caricaDati() } catch (e) { avviso(e.message, 'no') }
  if (PROVA) {
    try { await simulazione() } catch {}
    // «Rifai l'installazione»: «La vostra, da zero» torna vuota, poi le domande e alla fine la lettura della libreria
    // «La vostra, da zero» è vera (Marco, 28-11 sera: «proviamola su di noi come se dovessimo usarla»): niente preset né libreria
    if (VERA() && ruolo() === 'titolare' && leggi('rifai')) { tieni('rifai', null); tieni('simula', null); await azzeraVoi(); location.hash = 'benvenuto' }
    else if (VERA() && !leggi('voi-vera')) { tieni('voi-vera', true); tieni('simula', null); if (DATI.simulazione?.pacco || DATI.cervello?.settore) { await azzeraVoi(); location.hash = 'benvenuto' } }
  }
  disegna()
  aMirion({ tipo: 'pronta', carta: CARTA })
  caricaCollegamenti()
}
// un'altra card (o un'altra finestra) ha scritto: si riprendono i dati, ma non mentre stai scrivendo qui
let daRiprendere = false
const riprendi = () => { if (IO?.stato !== 'attivo') return; if (document.activeElement?.matches('input,textarea,[contenteditable]')) { daRiprendere = true; return } daRiprendere = false; caricaDati().then(disegna).catch(() => {}) }
window.addEventListener('alpha-altrove', riprendi)
// da Mirion: accendere o spegnere le «i» in tutte le card insieme
window.addEventListener('message', e => { if (e.data?.mirionBeta && e.data.tipo === 'info') { tieni(CHIAVE_INFO, Boolean(e.data.accese)); if (!e.data.accese) document.querySelectorAll('.info-i').forEach(x => x.remove()); if (IO?.stato === 'attivo') disegna() } })
document.addEventListener('focusout', () => { if (daRiprendere) setTimeout(riprendi, 200) })

window.addEventListener('hashchange', () => { if (IO?.stato === 'attivo') { document.querySelectorAll('.tendina').forEach(t => t.remove()); disegna(); window.scrollTo({ top: 0, behavior: 'smooth' }) } })
// tornando sulla finestra si riprendono i dati (Mirion aperto su due computer)
let colUltimo = 0
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && IO?.stato === 'attivo' && Date.now() - colUltimo > 10 * 60_000) { colUltimo = Date.now(); caricaCollegamenti() } })
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && IO?.stato === 'attivo') caricaDati().then(() => { if (!document.activeElement?.matches('input,textarea')) disegna() }).catch(() => {}) })
if ('serviceWorker' in navigator && location.protocol === 'https:' && !location.pathname.includes('/demo/')) navigator.serviceWorker.register('sw.js').catch(() => {})
avvia()
