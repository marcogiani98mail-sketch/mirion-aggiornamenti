// Mirion Alpha, la web app per i clienti del programma alpha (Marco, 28-11-2026). Si apre nel browser del computer e si installa come
// app (Chrome/Edge), senza installatore. Il cliente entra con la sua mail e il codice d'invito di Marco; finché Marco non approva,
// aspetta. I dati (task, calendario, clienti, conti, note) e i file stanno nel suo spazio sul server di Mirion Alpha, non nel
// Cervello e non vicino ai dati di Marco o di Sava. L'IA (Claude Haiku) c'è solo come card dove serve: «Scrivi il preventivo», «Rispondi a questo
// messaggio» (Clienti), «Sollecita chi non ha pagato» e «Riassumi il mese» (Conti), «Riordina con l'IA» (File); per il resto il cliente usa Claude per conto suo (Marco, 28-11: «fargliela usare solo dove serve»).
import { ic as icona } from './icone.js'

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
  conti: '<path d="M224,56H32A16,16,0,0,0,16,72V184a16,16,0,0,0,16,16H224a16,16,0,0,0,16-16V72A16,16,0,0,0,224,56Zm0,16v24H32V72ZM32,184V112H224v72Zm168-24a8,8,0,0,1-8,8H160a8,8,0,0,1,0-16h32A8,8,0,0,1,200,160Z"/>',
  palette: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"><path d="M128,32a96,96,0,0,0,0,192c17.7,0,24-12,24-24s-8-20-8-32a20,20,0,0,1,20-20h28c22,0,36-16,36-40C228,64,184,32,128,32Z"/></g><circle cx="84" cy="100" r="13"/><circle cx="124" cy="72" r="13"/><circle cx="168" cy="92" r="13"/><circle cx="84" cy="148" r="13"/>',
  preventivo: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"><path d="M56,32H200V224l-24-16-24,16-24-16-24,16-24-16-24,16Z"/><line x1="92" y1="88" x2="164" y2="88"/><line x1="92" y1="124" x2="164" y2="124"/><line x1="92" y1="160" x2="132" y2="160"/></g>',
  squadra: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"><circle cx="128" cy="76" r="28"/><circle cx="56" cy="124" r="20"/><circle cx="200" cy="124" r="20"/><path d="M80,208a48,48,0,0,1,96,0"/><path d="M24,200a36,36,0,0,1,52-30"/><path d="M232,200a36,36,0,0,0-52-30"/></g>',
  messaggio: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"><path d="M44,200l-12,28,40-16H208a16,16,0,0,0,16-16V64a16,16,0,0,0-16-16H48A16,16,0,0,0,32,64V180"/><line x1="84" y1="104" x2="172" y2="104"/><line x1="84" y1="140" x2="140" y2="140"/></g>',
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
const leggi = (k, d = null) => { try { return JSON.parse(localStorage.getItem('alpha:' + k)) ?? d } catch { return d } }
const tieni = (k, v) => { try { v == null ? localStorage.removeItem('alpha:' + k) : localStorage.setItem('alpha:' + k, JSON.stringify(v)) } catch {} }

function avviso (testo, tipo = '') {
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
  if (d?.prova) { schermataStato('Preparo la prova', 'Studio Rossi e la sua squadra, con dati inventati. Un attimo…', true); PROVA = await import('./prova.js'); await PROVA.prepara(); API = 'prova'; return API }
  API = d?.api || null
  return API
}
async function server (metodo, percorso, corpo, { grezzo = false } = {}) {
  if (!API) throw new Error('Mirion Alpha non è ancora online. Riprova più tardi.')
  const token = leggi('token')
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
  if (r.status === 401 && token) { tieni('token', null); setTimeout(avvia, 50) }
  if (!r.ok) throw Object.assign(new Error(d.errore || 'Qualcosa non è andato.'), { stato: r.status })
  return d
}

// ── i dati del cliente: una copia qui, salvata sul server con la versione ─────
const VUOTI = () => ({ task: [], eventi: [], clienti: [], movimenti: [], note: [], preventivi: [], listino: '', tema: 'prugna', tuo: '#7fd1c7', tuo2: null, luci: 'morbide' })
let DATI = VUOTI(), VERSIONE = 0, IO = null, salvataggio = null
async function caricaDati () {
  const d = await server('GET', '/dati')
  DATI = { ...VUOTI(), ...(d.dati ?? {}) }; VERSIONE = d.versione
  tieni('copia', { dati: DATI, versione: VERSIONE })
}
function salva () {
  tieni('copia', { dati: DATI, versione: VERSIONE })
  clearTimeout(salvataggio)
  salvataggio = setTimeout(async () => {
    try {
      const r = await server('PUT', '/dati', { dati: DATI, versione: VERSIONE })
      if (r.conflitto) { DATI = { ...VUOTI(), ...r.dati }; VERSIONE = r.versione; avviso('Mirion era aperto anche altrove: ho preso la versione più recente.'); disegna() } else VERSIONE = r.versione
    } catch (e) { avviso(e.message, 'no') }
  }, 500)
}
function cambia (fn) { fn(DATI); salva(); disegna() }

// ── i colori (4 proposte + «La tua», come in Fit) ────────────────────────────
const TEMI = { prugna: ['#c58cff', '#ff9ec7', '#2a1736'], mare: ['#7cc4ff', '#9b8cff', '#16213a'], salvia: ['#8fdcb4', '#d7e98a', '#16281f'], ambra: ['#ffc37a', '#ff8f8f', '#2e1a1a'] }
function scuro (hex, quanto = .82) { const n = parseInt(hex.slice(1), 16); const c = [n >> 16, (n >> 8) & 255, n & 255].map(x => Math.round(x * (1 - quanto) + 20 * quanto)); return '#' + c.map(x => x.toString(16).padStart(2, '0')).join('') }
// i colori del titolare stanno nei dati (li ritrova su ogni computer); quelli di chi è nella squadra restano nel suo browser
let MIEI = null
const colori = () => { if (IO?.ruolo && IO.ruolo !== 'titolare') return (MIEI ??= { tema: 'prugna', tuo: '#7fd1c7', tuo2: null, luci: 'morbide', ...(leggi('colori') ?? {}) }); return DATI }
const salvaColori = () => { if (IO?.ruolo && IO.ruolo !== 'titolare') tieni('colori', MIEI); else salva() }
function applicaTema () {
  const C = colori()
  const [t, t2, fondo] = C.tema === 'tuo' ? [C.tuo, C.tuo2 || `color-mix(in srgb, ${C.tuo} 60%, white)`, scuro(C.tuo)] : TEMI[C.tema] ?? TEMI.prugna
  const s = document.documentElement.style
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
  { id: 'note', nome: 'Note', icona: 'notebook' },
  { id: 'file', nome: 'File', icona: 'folder-simple' },
  { id: 'squadra', nome: 'Squadra', icona: 'squadra' }
]
// chi vede cosa: il titolare tutto; il responsabile tutto tranne i Conti; il collaboratore la sua giornata, le sue task, i suoi
// appuntamenti e i contatti dei clienti (il server gli manda solo quelli)
const VEDE = {
  titolare: ['oggi', 'task', 'calendario', 'clienti', 'preventivi', 'conti', 'note', 'file', 'squadra'],
  responsabile: ['oggi', 'task', 'calendario', 'clienti', 'preventivi', 'note', 'file', 'squadra'],
  collaboratore: ['oggi', 'task', 'calendario', 'clienti']
}
const ruolo = () => IO?.ruolo ?? 'titolare'
const pagineMie = () => PAGINE.filter(p => VEDE[ruolo()].includes(p.id))
const pagina = () => { const h = location.hash.slice(1).split('?')[0]; return pagineMie().some(p => p.id === h) || h === 'impostazioni' ? h : 'oggi' }
const NOMI_RUOLO = { titolare: 'Titolare', responsabile: 'Responsabile', collaboratore: 'Collaboratore' }
// la squadra vista da qui: il titolare (chi = null) e le persone invitate
const persone = () => [{ id: null, nome: IO?.titolare || IO?.nome || 'Titolare', ruolo: 'titolare' }, ...(IO?.squadra ?? []).filter(m => m.stato !== 'rimosso')]
const nomeChi = chi => chi ? (IO?.squadra ?? []).find(m => m.id === chi)?.nome ?? 'Non più in squadra' : (IO?.titolare || 'Titolare')
const iniziali = n => String(n || '?').split(/\s+/).map(x => x[0]).join('').slice(0, 2).toUpperCase()
const tinta = id => ['var(--t)', 'var(--t2)', '#7cc4ff', '#8fdcb4', '#ffc37a', '#ff8fa3', '#9b8cff', '#6fd6b0'][[...String(id ?? 'tit')].reduce((s, c) => s + c.charCodeAt(0), 0) % 8]
const avatar = (chi, piccolo = true) => el('span', { class: 'avatar' + (piccolo ? ' piccolo' : ''), title: nomeChi(chi), style: { background: tinta(chi) }, testo: iniziali(nomeChi(chi)) })
const conSquadra = () => ruolo() !== 'collaboratore' && (IO?.squadra ?? []).length > 0
function sceltaChi (attuale, fai, testo = 'Per chi') {
  return tendina(el('button', { class: 'quieto', type: 'button' }, attuale === undefined ? ic('squadra') : avatar(attuale), attuale === undefined ? testo : nomeChi(attuale), ic('caret-down')),
    () => persone().map(x => ({ testo: x.nome + (x.ruolo !== 'titolare' ? ' · ' + NOMI_RUOLO[x.ruolo].toLowerCase() : ''), scelta: x.id === attuale, fai: () => fai(x.id) })))
}
const radice = () => document.getElementById('radice')

function disegna () {
  applicaTema()
  const p = pagina()
  const corpo = { oggi: pOggi, task: pTask, calendario: pCalendario, clienti: pClienti, preventivi: pPreventivi, conti: pConti, note: pNote, file: pFile, squadra: pSquadra, impostazioni: pImpostazioni }[p]()
  const vecchia = radice().querySelector('.pagina')
  const nuova = el('section', { class: 'card pagina', 'aria-label': p }, corpo)
  if (vecchia && vecchia.dataset.p === p) nuova.style.animation = 'none' // stessa pagina che si ridisegna: niente salto
  nuova.dataset.p = p
  const chi = IO?.azienda || IO?.titolare || IO?.nome || 'Mirion'
  const sotto = ruolo() === 'titolare' ? 'Mirion Alpha' : `${IO.nome} · ${NOMI_RUOLO[ruolo()].toLowerCase()}`
  radice().replaceChildren(PROVA ? bannerProva() : '', el('div', { class: 'app' },
    el('nav', { class: 'card barra', 'aria-label': 'Le pagine' },
      el('div', { class: 'chi' }, LOGO(), el('div', {}, el('b', { testo: chi }), el('small', { testo: sotto }))),
      pagineMie().map(x => el('a', { href: '#' + x.id, 'aria-current': x.id === p ? 'page' : null }, ic(x.icona), el('span', { testo: x.id === 'oggi' && ruolo() === 'collaboratore' ? 'La mia giornata' : x.nome }))),
      tendina(el('button', { class: 'voce-barra', type: 'button', 'aria-label': 'Personalizza i colori' }, ic('palette'), el('span', { testo: 'Colori' })), () => [pannelloColori()], { fisso: true }),
      el('a', { href: '#impostazioni', 'aria-current': p === 'impostazioni' ? 'page' : null }, ic('gear-six'), el('span', { testo: 'Impostazioni' }))),
    nuova))
}
// la striscia della prova: entra come titolare, responsabile o collaboratore per vedere cosa vede ognuno, e ricomincia da capo
function bannerProva () {
  const r = ruolo()
  const chip = (k, t) => el('button', { class: 'chip', type: 'button', 'aria-pressed': String(r === k), onclick: () => { if (r !== k) PROVA.entraCome(k) } }, t)
  return el('div', { class: 'striscia-prova', role: 'region', 'aria-label': 'Prova' },
    el('span', { class: 'etichetta att', testo: 'Prova' }), el('span', { class: 'piccolo', testo: 'Dati inventati, IA simulata. Guarda come:' }),
    el('div', { class: 'chips' }, chip('titolare', 'Titolare'), chip('responsabile', 'Responsabile'), chip('collaboratore', 'Collaboratore')),
    location.pathname.includes('/demo/') && window.top === window ? el('a', { class: 'quieto', href: '../', 'aria-label': 'Torna alle app della demo' }, ic('squares-four'), 'Le app') : null,
    el('button', { class: 'quieto', type: 'button', onclick: async () => { if (await conferma({ titolo: 'Ricominciare la prova?', testo: 'Tolgo quello che hai cambiato e rimetto i dati di esempio di Studio Rossi.', si: 'Ricomincia' })) PROVA.ricomincia() } }, ic('arrow-counter-clockwise'), 'Ricomincia'))
}
const testa = (titolo, sotto, ...destra) => el('header', { class: 'testa' }, el('div', {}, el('h1', { testo: titolo }), sotto ? el('div', { class: 'piccolo', testo: sotto }) : null), destra.length ? el('div', { class: 'riga' }, destra) : null)
const sez = (titolo, ...figli) => el('div', { class: 'sez' }, el('h2', { class: 'sopra' }, titolo), figli)
const vuoto = t => el('p', { class: 'vuoto', testo: t })
async function copia (testo) { try { await navigator.clipboard.writeText(testo); avviso('Copiato: incollalo dove vuoi.') } catch { avviso('Non riesco a copiare: seleziona il testo e copialo a mano.', 'no') } }
// le card IA: il browser manda il nome della card e i suoi dati, il server aggiunge il prompt e conta l'uso
async function chiediIA (carta, input) {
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
    el('div', { class: 'due' },
      el('div', {},
        sez('Da fare', task.length ? el('div', { class: 'elenco' }, task.map(rigaTask)) : vuoto('Niente in scadenza. Bel lavoro.')),
        sez('In calendario oggi', eventi.length ? el('div', { class: 'elenco' }, eventi.map(rigaEvento)) : vuoto('Nessun appuntamento oggi.'))),
      el('div', {},
        conSquadra() ? sez('La squadra oggi', el('div', { class: 'elenco' }, persone().map(x => { const aperte = DATI.task.filter(t => !t.fatta && (t.chi ?? null) === x.id); const scad = aperte.filter(t => t.scadenza && t.scadenza <= oggi).length; return el('a', { class: 'voce-riga', href: '#squadra', style: { color: 'inherit', 'text-decoration': 'none' } }, avatar(x.id, false), el('div', { class: 'testo' }, el('b', { testo: x.nome }), el('small', { testo: `${aperte.length} task aperte` + (scad ? ` · ${scad} per oggi` : '') })), el('span', { class: 'etichetta', style: { background: 'var(--vetro2)' }, testo: NOMI_RUOLO[x.ruolo] })) }))) : null,
        ruolo() !== 'titolare' ? null : sez('Conti del mese', el('div', { class: 'tre', style: { 'grid-template-columns': '1fr 1fr' } },
          numero('Entrate', euro(m.entrate)), numero('Uscite', euro(m.uscite)), numero('Da incassare', euro(m.daIncassare)), numero('Clienti', String(DATI.clienti.length))),
        sogliaForfettario()),
        ruolo() === 'collaboratore' ? null : sez('Note recenti', DATI.note.length ? el('div', { class: 'elenco' }, DATI.note.slice().sort((a, b) => b.modificata.localeCompare(a.modificata)).slice(0, 3).map(n =>
          el('a', { class: 'voce-riga', href: '#note?' + n.id, style: { color: 'inherit', 'text-decoration': 'none' } }, el('div', { class: 'testo' }, el('b', { testo: n.titolo || 'Senza titolo' }), el('small', { testo: (n.testo || '').slice(0, 80) }))))) : vuoto('Ancora nessuna nota.'))))
  ]
}
const numero = (t, v) => el('div', { class: 'numero' }, el('small', { testo: t }), el('b', { testo: v }))

// Task
function rigaTask (t) {
  const oggi = oggiISO()
  return el('div', { class: 'voce-riga' + (t.fatta ? ' fatta' : '') },
    el('button', { class: 'spunta', type: 'button', role: 'checkbox', 'aria-checked': String(Boolean(t.fatta)), 'aria-label': 'Fatta', onclick: () => cambia(d => { const x = d.task.find(y => y.id === t.id); x.fatta = !x.fatta; x.fattaIl = x.fatta ? new Date().toISOString() : null }) }, t.fatta ? ic('check') : null),
    el('div', { class: 'testo' }, el('b', { testo: t.titolo }), t.scadenza ? el('small', { testo: (t.scadenza < oggi && !t.fatta ? 'scaduta · ' : '') + dataBella(t.scadenza) }) : null),
    conSquadra() ? sceltaChiPiccola(t) : null,
    el('div', { class: 'azioni' }, ruolo() === 'collaboratore' && t.da !== IO.io ? null : el('button', { class: 'quieto', type: 'button', 'aria-label': 'Elimina', onclick: async () => { if (await conferma({ titolo: 'Eliminare la task?', testo: t.titolo, si: 'Elimina', pericolo: true })) cambia(d => { d.task = d.task.filter(y => y.id !== t.id) }) } }, ic('trash'))))
}
let filtroTask = 'da-fare', filtroChi, chiNuova
// l'avatar sulla task: toccandolo si passa a un'altra persona (titolare e responsabili)
function sceltaChiPiccola (t) {
  return tendina(el('button', { class: 'avatar-bot', type: 'button', 'aria-label': 'Assegnata a ' + nomeChi(t.chi ?? null) + ': cambia' }, avatar(t.chi ?? null)),
    () => [el('div', { class: 'sopra', style: { padding: '6px 10px' }, testo: 'Passa a' }), ...persone().map(x => ({ testo: x.nome, scelta: x.id === (t.chi ?? null), fai: () => cambia(d => { d.task.find(y => y.id === t.id).chi = x.id }) }))], { destra: true })
}
function pTask () {
  const titolo = el('input', { class: 'casella', placeholder: 'Nuova task, poi Invio', 'aria-label': 'Nuova task', maxlength: 200 })
  const scad = el('input', { class: 'casella', type: 'date', 'aria-label': 'Scadenza', style: { flex: '0 0 170px' } })
  const aggiungi = () => { const v = titolo.value.trim(); if (!v) return titolo.focus(); cambia(d => d.task.unshift({ id: id(), titolo: v, scadenza: scad.value || null, fatta: false, creata: new Date().toISOString(), chi: ruolo() === 'collaboratore' ? IO.io : (chiNuova ?? null), da: IO?.io ?? null })); setTimeout(() => radice().querySelector('.pagina input')?.focus()) }
  titolo.addEventListener('keydown', e => { if (e.key === 'Enter') aggiungi() })
  const lista = DATI.task.filter(t => filtroTask === 'tutte' || (filtroTask === 'fatte' ? t.fatta : !t.fatta)).filter(t => filtroChi === undefined || (t.chi ?? null) === filtroChi)
    .sort((a, b) => (a.fatta - b.fatta) || (a.scadenza ?? '9').localeCompare(b.scadenza ?? '9'))
  const chip = (k, t) => el('button', { class: 'chip', type: 'button', 'aria-pressed': String(filtroTask === k), onclick: () => { filtroTask = k; disegna() } }, t)
  const aperte = DATI.task.filter(t => !t.fatta).length
  const filtroP = conSquadra() ? tendina(el('button', { class: 'quieto', type: 'button' }, filtroChi === undefined ? ic('squadra') : avatar(filtroChi), filtroChi === undefined ? 'Tutta la squadra' : nomeChi(filtroChi), ic('caret-down')),
    () => [{ testo: 'Tutta la squadra', scelta: filtroChi === undefined, fai: () => { filtroChi = undefined; disegna() } }, ...persone().map(x => ({ testo: x.nome, scelta: x.id === filtroChi, fai: () => { filtroChi = x.id; disegna() } }))], { destra: true }) : null
  return [testa(ruolo() === 'collaboratore' ? 'Le mie task' : 'Task', `${aperte} da fare` + (ruolo() === 'collaboratore' ? ` · te le assegna ${IO.titolare}` : ''), el('div', { class: 'chips' }, chip('da-fare', 'Da fare'), chip('fatte', 'Fatte'), chip('tutte', 'Tutte')), filtroP),
    el('div', { class: 'riga' }, titolo, scad, conSquadra() ? sceltaChi(chiNuova ?? null, x => { chiNuova = x; disegna() }) : null, el('button', { class: 'bot', type: 'button', onclick: aggiungi }, ic('plus'), 'Aggiungi')),
    el('div', { class: 'sez' }, lista.length ? el('div', { class: 'elenco' }, lista.map(rigaTask)) : vuoto(filtroTask === 'fatte' ? 'Nessuna task fatta, per ora.' : 'Niente da fare. Aggiungi la prima task qui sopra.'))]
}

// Calendario: la settimana, e il giorno scelto sotto
let settimanaDa = null, giornoScelto = null
function rigaEvento (e) {
  return el('div', { class: 'voce-riga' }, el('span', { class: 'ora', testo: e.ora || 'tutto il giorno' }),
    el('div', { class: 'testo' }, el('b', { testo: e.titolo }), e.luogo ? el('small', { testo: e.luogo }) : null),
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
  const aggiungi = () => { const v = titolo.value.trim(); if (!v) return titolo.focus(); cambia(d => d.eventi.push({ id: id(), titolo: v, giorno: giornoScelto, ora: ora.value || null, luogo: luogo.value.trim() || null, chi: ruolo() === 'collaboratore' ? IO.io : (chiNuova ?? null) })) }
  titolo.addEventListener('keydown', e => { if (e.key === 'Enter') aggiungi() })
  const delGiorno = DATI.eventi.filter(e => e.giorno === giornoScelto).sort((a, b) => (a.ora ?? '').localeCompare(b.ora ?? ''))
  return [testa('Calendario', `settimana dal ${dataBella(giorni[0], { day: 'numeric', month: 'long' })}`,
    el('button', { class: 'quieto', type: 'button', 'aria-label': 'Settimana prima', onclick: () => sposta(-1) }, ic('caret-left')),
    el('button', { class: 'quieto', type: 'button', onclick: () => { settimanaDa = null; giornoScelto = oggi; disegna() } }, 'Oggi'),
    el('button', { class: 'quieto', type: 'button', 'aria-label': 'Settimana dopo', onclick: () => sposta(1) }, ic('caret-right'))),
  el('div', { class: 'settimana' }, giorni.map(g => el('div', { class: 'giorno' + (g === oggi ? ' oggi' : '') + (g === giornoScelto ? ' scelto' : ''), role: 'button', tabindex: 0, onclick: () => { giornoScelto = g; disegna() }, onkeydown: e => { if (e.key === 'Enter') { giornoScelto = g; disegna() } } },
    el('header', {}, dataBella(g, { weekday: 'short' }), el('b', { testo: new Date(g + 'T12:00').getDate() })),
    DATI.eventi.filter(e => e.giorno === g).sort((a, b) => (a.ora ?? '').localeCompare(b.ora ?? '')).map(e => el('div', { class: 'ev', style: conSquadra() ? { 'border-left': `3px solid ${tinta(e.chi ?? null)}` } : null, testo: (e.ora ? e.ora + ' ' : '') + e.titolo }))))),
  sez(dataBella(giornoScelto, { weekday: 'long', day: 'numeric', month: 'long' }),
    el('div', { class: 'riga' }, titolo, ora, luogo, conSquadra() ? sceltaChi(chiNuova ?? null, x => { chiNuova = x; disegna() }) : null, el('button', { class: 'bot', type: 'button', onclick: aggiungi }, ic('calendar-plus'), 'Aggiungi')),
    delGiorno.length ? el('div', { class: 'elenco', style: { 'margin-top': '8px' } }, delGiorno.map(rigaEvento)) : vuoto('Niente in questo giorno.'))]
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
  return el('div', { style: { 'margin-top': '14px' } }, el('div', { class: 'riga', style: { 'justify-content': 'space-between' } }, el('span', { class: 'piccolo', testo: `Forfettario ${anno}: incassati ${euro(incassato)} su ${euro(SOGLIA)}` }), el('b', { testo: Math.round(pc) + '%' })),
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
    el('div', { class: 'tre' }, numero('Incassato nel mese', euro(c.entrate)), numero('Uscite nel mese', euro(c.uscite)), numero('Da incassare', euro(c.daIncassare))),
    sogliaForfettario(),
    sez('Nuovo movimento', el('div', { class: 'chips', style: { 'margin-bottom': '10px' } }, chip('entrata', 'Entrata'), chip('uscita', 'Uscita')),
      el('div', { class: 'riga' }, importo, desc, giorno, tipoMov === 'entrata' ? sceltaCliente : null),
      el('div', { class: 'riga', style: { 'margin-top': '10px' } }, tipoMov === 'entrata'
        ? [el('button', { class: 'bot', type: 'button', onclick: () => aggiungi(true) }, ic('check'), 'Incassata'), el('button', { class: 'quieto', type: 'button', onclick: () => aggiungi(false) }, ic('clock'), 'Da incassare')]
        : el('button', { class: 'bot', type: 'button', onclick: () => aggiungi(true) }, ic('plus'), 'Aggiungi uscita'))),
    sez('Movimenti', lista.length ? el('div', { class: 'elenco' }, lista.map(m => el('div', { class: 'voce-riga' },
      el('div', { class: 'testo' }, el('b', { testo: m.descrizione || (m.tipo === 'entrata' ? 'Entrata' : 'Uscita') }), el('small', { testo: [dataBella(m.giorno), DATI.clienti.find(x => x.id === m.cliente)?.nome].filter(Boolean).join(' · ') })),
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
    const r = await chiediIA('preventivo', { cliente: DATI.clienti.find(c => c.id === PV.cliente)?.nome, richiesta: PV.richiesta, listino: DATI.listino })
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
    cambia(d => { const i = d.preventivi.findIndex(x => x.id === p.id); const pulito = { ...p, stato: stato ?? p.stato, daIA: undefined }; if (i >= 0) d.preventivi[i] = pulito; else d.preventivi.unshift(pulito) })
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
  carta,
  sez('I tuoi preventivi', lista.length ? el('div', { class: 'elenco' }, lista.map(p => {
    const [nomeStato, cls] = STATI_PV[p.stato] ?? STATI_PV.bozza
    const stato = tendina(el('button', { class: 'etichetta ' + cls, type: 'button', style: { border: 0, cursor: 'pointer' } }, nomeStato),
      () => Object.entries(STATI_PV).map(([k, [t]]) => ({ testo: t, scelta: k === p.stato, fai: () => cambia(d => { d.preventivi.find(x => x.id === p.id).stato = k }) })), { destra: true })
    const giaNeiConti = DATI.movimenti.some(m => m.preventivo === p.id)
    return el('div', { class: 'voce-riga' }, el('div', { class: 'icona-tonda' }, ic('preventivo')),
      el('div', { class: 'testo', style: { cursor: 'pointer' }, onclick: () => { PV.aperto = p.id; PV.nuovo = null; disegna(); window.scrollTo({ top: 0, behavior: 'smooth' }) } }, el('b', { testo: p.oggetto || 'Preventivo ' + p.numero }), el('small', { testo: ['n. ' + p.numero, dataBella(p.giorno), DATI.clienti.find(c => c.id === p.cliente)?.nome].filter(Boolean).join(' · ') })),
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
function pNote () {
  const scelta = location.hash.split('?')[1]
  const nota = DATI.note.find(n => n.id === scelta) ?? DATI.note.slice().sort((a, b) => b.modificata.localeCompare(a.modificata))[0] ?? null
  const nuova = () => { const n = { id: id(), titolo: '', testo: '', modificata: new Date().toISOString() }; cambia(d => d.note.unshift(n)); location.hash = 'note?' + n.id }
  let timer
  const scrivi = (campo, v) => { const n = DATI.note.find(x => x.id === nota.id); n[campo] = v; n.modificata = new Date().toISOString(); clearTimeout(timer); timer = setTimeout(salva, 300) }
  const lista = DATI.note.slice().sort((a, b) => b.modificata.localeCompare(a.modificata))
  return [testa('Note', `${DATI.note.length} note`, el('button', { class: 'bot', type: 'button', onclick: nuova }, ic('plus'), 'Nuova nota')),
    el('div', { class: 'note' },
      el('div', { class: 'note-lista' }, lista.length ? lista.map(n => el('button', { type: 'button', 'aria-current': String(n.id === nota?.id), onclick: () => { location.hash = 'note?' + n.id } }, el('b', { testo: n.titolo || 'Senza titolo' }), el('small', { testo: dataBella(n.modificata.slice(0, 10)) }))) : vuoto('Nessuna nota.')),
      nota ? el('div', { style: { display: 'grid', gap: '10px', 'align-content': 'start' } },
        el('input', { class: 'casella', placeholder: 'Titolo', value: nota.titolo, 'aria-label': 'Titolo', style: { 'font-weight': '800', 'font-size': '18px' }, oninput: e => scrivi('titolo', e.target.value), onchange: disegna }),
        el('textarea', { class: 'casella', placeholder: 'Scrivi qui…', 'aria-label': 'Testo', style: { 'min-height': '50vh' }, oninput: e => scrivi('testo', e.target.value) }, nota.testo),
        el('div', { class: 'riga', style: { 'justify-content': 'flex-end' } }, el('button', { class: 'quieto pericolo', type: 'button', onclick: async () => { if (await conferma({ titolo: 'Eliminare la nota?', testo: nota.titolo || 'Senza titolo', si: 'Elimina', pericolo: true })) { cambia(d => { d.note = d.note.filter(y => y.id !== nota.id) }); location.hash = 'note' } } }, ic('trash'), 'Elimina')))
        : vuoto(DATI.note.length ? 'Scegli una nota a sinistra.' : 'Crea la prima nota.'))]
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
    const proposta = (k, [a, b], nome) => el('button', { class: 'tema', type: 'button', 'aria-pressed': String(D.tema === k), onclick: () => tocca(d => { d.tema = k }) },
      el('span', { class: 'campione', style: { background: `linear-gradient(135deg, ${a}, ${b})` } }), el('small', { testo: nome }))
    const tinta = (c, chiave) => el('button', { class: 'tinta', type: 'button', 'aria-label': 'Colore ' + c, 'aria-pressed': String(tuo && (D[chiave] || '') === c), style: { background: c }, onclick: () => tocca(d => { d.tema = 'tuo'; d[chiave] = c }) })
    const scorri = el('input', { class: 'tonalita', type: 'range', min: 0, max: 359, value: tonalitaDi(D.tuo), 'aria-label': 'Tonalità del tuo colore',
      oninput: e => { D.tema = 'tuo'; D.tuo = daTonalita(Number(e.target.value)); applicaTema(); box.querySelectorAll('.tema').forEach(b => b.setAttribute('aria-pressed', String(b.classList.contains('tuo')))); box.querySelector('.tuo .campione').style.background = D.tuo },
      onchange: () => { salvaColori(); ridisegna() } })
    const luce = (k, t) => el('button', { class: 'chip', type: 'button', 'aria-pressed': String((D.luci ?? 'morbide') === k), onclick: () => tocca(d => { d.luci = k }) }, t)
    box.replaceChildren(
      el('div', { class: 'sopra', testo: 'Le proposte' }),
      el('div', { class: 'temi' }, proposta('prugna', TEMI.prugna, 'Prugna'), proposta('mare', TEMI.mare, 'Mare'), proposta('salvia', TEMI.salvia, 'Salvia'), proposta('ambra', TEMI.ambra, 'Ambra'),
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

// Impostazioni: nome, colori, uscire
function pImpostazioni () {
  return [testa('Impostazioni', IO?.mail ?? ''),
    sez('Colori', pannelloColori({ largo: true })),
    sez('L\'IA in Mirion', el('p', { class: 'piccolo', testo: `Questo mese hai usato ${IO?.usate ?? 0} delle ${IO?.limite ?? 0} richieste all'IA (Claude Haiku). L'IA c'è solo dove serve: il preventivo, le risposte ai messaggi, i solleciti, il riassunto del mese e il riordino dei file. Riceve solo quello che serve a quella card, e ogni bozza la approvi tu.` })),
    sez('Installa Mirion', el('p', { class: 'piccolo', testo: 'In Chrome o in Edge, premi l\'icona di installazione nella barra dell\'indirizzo (o il menu → «Installa Mirion Alpha»): Mirion si apre come un\'app, senza installatore.' })),
    sez('Accesso', el('div', { class: 'riga' }, el('button', { class: 'quieto pericolo', type: 'button', onclick: async () => { if (!(await conferma({ titolo: 'Uscire da Mirion?', testo: 'Per rientrare servono la tua mail e il codice d\'invito.', si: 'Esci' }))) return; await server('POST', '/esci').catch(() => {}); tieni('token', null); tieni('copia', null); avvia() } }, ic('esci'), 'Esci')))]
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
    el('p', { class: 'nota', testo: 'Il codice d\'invito te lo dà Marco. Dopo il primo ingresso puoi installare Mirion come app sul computer, senza installatore.' }))))
  ;(mail.value ? codice : mail).focus()
}
function schermataStato (titolo, testo, giro = false) {
  radice().replaceChildren(el('div', { class: 'ingresso' }, el('div', { class: 'card' }, giro ? el('div', { class: 'attesa-giro', 'aria-hidden': 'true' }) : LOGO(), el('h1', { testo: titolo, style: { 'font-size': '22px' } }), el('p', { testo }),
    el('button', { class: 'quieto', type: 'button', onclick: () => { tieni('token', null); avvia() } }, ic('esci'), 'Entra con un altro invito'))))
}

let attesaTimer = null
async function avvia () {
  clearTimeout(attesaTimer)
  const copia = leggi('copia'); if (copia?.dati) { DATI = { ...VUOTI(), ...copia.dati }; VERSIONE = copia.versione }
  applicaTema()
  await configura()
  if (!API) return schermataStato('Mirion Alpha sta arrivando', 'Il server non è ancora acceso. Riprova fra un po\', o scrivi a Marco.')
  if (!leggi('token')) return schermataIngresso()
  try { IO = await server('GET', '/io') } catch (e) {
    if (e.stato === 401) return schermataIngresso(e.message)
    if (copia?.dati) { avviso(e.message, 'no'); return disegna() } // senza rete: si vedono i dati dell'ultima volta
    return schermataStato('Non riesco a raggiungere Mirion', e.message)
  }
  if (IO.stato === 'attesa') { schermataStato('Quasi fatto', 'Marco deve approvare il tuo accesso. Questa pagina si apre da sola appena lo fa.', true); attesaTimer = setTimeout(avvia, 20000); return }
  if (IO.stato === 'pausa') return schermataStato('Accesso in pausa', 'Il tuo accesso a Mirion Alpha è in pausa. Per riattivarlo scrivi a Marco.')
  if (IO.stato !== 'attivo') return schermataStato('Accesso non attivo', 'Questo invito non è attivo. Scrivi a Marco.')
  try { await caricaDati() } catch (e) { avviso(e.message, 'no') }
  disegna()
}

window.addEventListener('hashchange', () => { if (IO?.stato === 'attivo') { document.querySelectorAll('.tendina').forEach(t => t.remove()); disegna(); window.scrollTo({ top: 0, behavior: 'smooth' }) } })
// tornando sulla finestra si riprendono i dati (Mirion aperto su due computer)
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && IO?.stato === 'attivo') caricaDati().then(() => { if (!document.activeElement?.matches('input,textarea')) disegna() }).catch(() => {}) })
if ('serviceWorker' in navigator && location.protocol === 'https:' && !location.pathname.includes('/demo/')) navigator.serviceWorker.register('sw.js').catch(() => {})
avvia()
