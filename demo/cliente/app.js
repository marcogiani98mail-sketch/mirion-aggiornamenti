// L'app lato cliente di ogni settore delle demo (3-12-2026, Marco: «facciamo anche delle app dedicate per queste professioni lato
// cliente e inseriamole nella demo»). È l'app che usa il cliente dell'attività: l'ospite del B&B, la cliente del salone, chi chiama
// l'idraulico, l'iscritto della palestra, chi va in montagna con la guida. Ha il nome dell'attività e lo stile di Mirion (Marco, 3-12 sera: «fale stile Mirion»).
// Un guscio solo (questo file) e un file per settore (bb.js, ar.js, be.js, pa.js, ga.js) con le sue schede.
// ?n=<settore> sceglie il settore; &dentro=1 quando sta dentro la demo del gestionale (iframe): niente cornice, e ogni cosa che fa il
// cliente arriva anche al gestionale accanto (postMessage), così si vede «cosa arriva a voi»; &a=<nome> mette il nome della struttura
// che Sava sta visitando. Tutto gira nel browser, con dati inventati; quello che si tocca resta solo su questo dispositivo.
import { ic as icona } from './icone.js'
import BB from './bb.js'
import AR from './ar.js'
import BE from './be.js'
import PA from './pa.js'
import GA from './ga.js'
import AB from './ab.js'
import IM from './im.js'

const SETTORI = { bb: BB, ab: AB, ar: AR, be: BE, pa: PA, ga: GA, im: IM }
const Q = new URLSearchParams(location.search)
const K = SETTORI[Q.get('n')] ? Q.get('n') : 'bb'
const SET = SETTORI[K]
const DENTRO = Q.get('dentro') === '1'
const A = (Q.get('a') ?? '').trim().slice(0, 60) || SET.attivita
const MEMO = 'mirion-demo:cliente:' + K + (A !== SET.attivita ? ':' + A.toLowerCase() : '')

// ---------- utilità ----------
const PROPRIE = {
  chat: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"><path d="M45,190A96,96,0,1,1,66,211L32,224Z"/><path d="M92,124h72M92,156h48"/></g>',
  chiave: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"><circle cx="84" cy="172" r="44"/><path d="M115,141,212,44"/><path d="M180,76l28,28"/><path d="M156,100l20,20"/></g>',
  letto: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"><path d="M24,208V56"/><path d="M24,168H232v40"/><path d="M104,168V104h104a24,24,0,0,1,24,24v40"/><circle cx="64" cy="128" r="20"/></g>',
  mappa: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"><path d="M128,232s72-64,72-128a72,72,0,0,0-144,0C56,168,128,232,128,232Z"/><circle cx="128" cy="104" r="24"/></g>',
  wifi: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round"><path d="M24,96a152,152,0,0,1,208,0"/><path d="M56,132a104,104,0,0,1,144,0"/><path d="M88,168a56,56,0,0,1,80,0"/><circle cx="128" cy="204" r="6" fill="currentColor"/></g>',
  euro: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"><path d="M184,64a72,72,0,1,0,0,128"/><path d="M40,112h96M40,144h88"/></g>',
  stella: '<path fill="none" stroke="currentColor" stroke-width="16" stroke-linejoin="round" d="M128,24l31,64,70,9-51,49,13,70-63-34-63,34,13-70L27,97l70-9Z"/>',
  attrezzo: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"><path d="M152,40a56,56,0,0,0-52,76L40,176a22,22,0,0,0,32,32l60-60a56,56,0,0,0,76-52l-36,20-24-12-12-24Z"/></g>',
  forbici: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"><circle cx="68" cy="184" r="32"/><circle cx="68" cy="72" r="32"/><path d="M96,88,224,184M96,168,224,72"/></g>',
  manubrio: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"><path d="M80,128H176"/><rect x="48" y="72" width="32" height="112" rx="8"/><rect x="176" y="72" width="32" height="112" rx="8"/><path d="M48,104H24v48H48M208,104h24v48H208"/></g>',
  montagna: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"><path d="M16,208,96,64l48,84,24-36,72,96Z"/><path d="M76,100l20,14,20-14"/></g>',
  foto: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"><path d="M208,208H48a16,16,0,0,1-16-16V80A16,16,0,0,1,48,64H80L96,40h64l16,24h32a16,16,0,0,1,16,16V192A16,16,0,0,1,208,208Z"/><circle cx="128" cy="132" r="36"/></g>',
  documento: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"><path d="M152,32H64a8,8,0,0,0-8,8V216a8,8,0,0,0,8,8H192a8,8,0,0,0,8-8V80Z"/><path d="M152,32V80h48"/><path d="M96,136h64M96,168h64"/></g>',
  telefono: '<path fill="none" stroke="currentColor" stroke-width="16" stroke-linejoin="round" d="M92,40,60,44c-12,2-20,12-20,24,8,80,68,140,148,148,12,0,22-8,24-20l4-32-48-20-20,24a120,120,0,0,1-52-52l24-20Z"/>',
  qr: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linejoin="round"><rect x="40" y="40" width="64" height="64" rx="8"/><rect x="152" y="40" width="64" height="64" rx="8"/><rect x="40" y="152" width="64" height="64" rx="8"/><path d="M152,152h24v24M216,152v64h-40M152,200v16"/></g>',
  caffe: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"><path d="M40,96H192v56a64,64,0,0,1-64,64H104a64,64,0,0,1-64-64Z"/><path d="M192,112h8a32,32,0,0,1,0,64h-12"/><path d="M88,40v24M128,40v24"/></g>',
  auto: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"><path d="M32,136l24-64H200l24,64v56H32Z"/><path d="M32,136H224"/><circle cx="72" cy="168" r="6" fill="currentColor"/><circle cx="184" cy="168" r="6" fill="currentColor"/><path d="M56,192v24M200,192v24"/></g>',
  fiocco: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round"><path d="M128,24V232M38,76,218,180M38,180,218,76"/><path d="M104,40l24,20,24-20M104,216l24-20,24,20"/></g>',
  sole: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round"><circle cx="128" cy="128" r="44"/><path d="M128,32V48M128,208v16M32,128H48M208,128h16M60,60,72,72M184,184l12,12M60,196l12-12M184,72l12-12"/></g>',
  nuvola: '<path fill="none" stroke="currentColor" stroke-width="16" stroke-linejoin="round" d="M80,200a48,48,0,0,1,0-96,64,64,0,0,1,124,16,40,40,0,0,1-4,80Z"/>',
  firma: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"><path d="M32,200c40-80,56-120,72-120s-16,96,8,96,32-48,48-48,8,32,24,32,24-16,40-16"/><path d="M32,224H224"/></g>',
  regalo: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"><rect x="32" y="88" width="192" height="40" rx="8"/><path d="M48,128v80a8,8,0,0,0,8,8H200a8,8,0,0,0,8-8V128M128,88V216"/><path d="M128,88c-20-40-64-48-64-20s44,20,64,20c20,0,64,8,64-20S148,48,128,88Z"/></g>',
  goccia: '<path fill="none" stroke="currentColor" stroke-width="16" stroke-linejoin="round" d="M128,24S56,104,56,152a72,72,0,0,0,144,0C200,104,128,24,128,24Z"/>',
  fulmine: '<path fill="none" stroke="currentColor" stroke-width="16" stroke-linejoin="round" d="M144,24,48,144h72l-8,88,96-120H136Z"/>',
  lista: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"><path d="M96,64H216M96,128H216M96,192H216"/><path d="M40,64l8,8,16-16M40,128l8,8,16-16M40,192l8,8,16-16"/></g>',
  grafico: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round"><path d="M40,216H224"/><path d="M72,184V128M120,184V88M168,184V112M216,184V56"/></g>',
  fuoco: '<path fill="none" stroke="currentColor" stroke-width="16" stroke-linejoin="round" d="M128,232c-44,0-72-30-72-68,0-52,48-76,56-132,32,24,48,56,48,84,12-8,20-20,24-32,20,24,16,56,16,80C200,202,172,232,128,232Z"/>'
}
function ic (nome) {
  if (!PROPRIE[nome]) return icona(nome)
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  s.setAttribute('viewBox', '0 0 256 256'); s.setAttribute('class', 'ic'); s.setAttribute('aria-hidden', 'true'); s.innerHTML = PROPRIE[nome] // testo fisso di questo file
  return s
}
function h (tag, props, ...figli) {
  const e = document.createElement(tag)
  for (const [k, v] of Object.entries(props ?? {})) {
    if (v == null || v === false) continue
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v)
    else if (k === 'style' && typeof v === 'object') Object.assign(e.style, v)
    else e.setAttribute(k, v === true ? '' : v)
  }
  for (const f of figli.flat(Infinity)) if (f != null && f !== false) e.append(f instanceof Node ? f : String(f))
  return e
}
// le date sono sempre da oggi in avanti, così la demo resta attuale
const GIORNI = ['dom', 'lun', 'mar', 'mer', 'gio', 'ven', 'sab']
const MESI = ['gen', 'feb', 'mar', 'apr', 'mag', 'giu', 'lug', 'ago', 'set', 'ott', 'nov', 'dic']
const data = n => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + n); return d }
const giorno = n => { const d = data(n); return n === 0 ? 'oggi' : n === 1 ? 'domani' : `${GIORNI[d.getDay()]} ${d.getDate()} ${MESI[d.getMonth()]}` }
const giornoBreve = n => { const d = data(n); return [GIORNI[d.getDay()], d.getDate() + ' ' + MESI[d.getMonth()]] }
// 2.680 € con il punto anche sotto i 10.000 (it-IT da solo scrive 2680 €)
const euro = n => (Number.isInteger(n) ? String(n) : n.toFixed(2).replace('.', ',')).replace(/^(\d+)(\d{3})/, '$1.$2') + ' €'
const ora = () => new Date().toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' })

// ---------- lo stato ----------
let S
try { S = JSON.parse(localStorage.getItem(MEMO)) } catch {}
if (!S || typeof S !== 'object' || S.v !== 1) S = { v: 1, scheda: SET.schede[0].id, notifiche: SET.notifiche?.(A) ?? [], ...SET.inizio() }
if (S.guida == null && SET.guida?.length) { S.guida = 0; S.scheda = SET.guida[0].scheda }
const salva = () => { try { localStorage.setItem(MEMO, JSON.stringify(S)) } catch {} }
const cambia = fn => { fn(S); salva(); disegna() }

// ogni cosa che fa il cliente arriva anche al gestionale accanto (solo dentro la demo)
function aGestionale (testo, dove) {
  if (DENTRO && parent !== window) parent.postMessage({ mirionCliente: true, k: K, testo, dove: dove ?? null }, '*')
}
let avvisoT
function avviso (testo) {
  document.querySelector('.avviso')?.remove()
  const a = h('div', { class: 'avviso', role: 'status' }, ic('check-circle'), h('span', {}, testo))
  document.querySelector('.schermo').append(a); clearTimeout(avvisoT); avvisoT = setTimeout(() => a.remove(), 3200)
}
// una notifica come quelle del telefono, con il nome dell'attività
let notT
function notifica (titolo, testo, ritardo = 1400) {
  setTimeout(() => {
    document.querySelector('.notifica')?.remove()
    const n = h('div', { class: 'notifica', role: 'status' }, h('span', { class: 'logo' }, ic(SET.icona)), h('div', {}, h('b', {}, titolo), h('span', {}, testo)))
    document.querySelector('.schermo').append(n); clearTimeout(notT); notT = setTimeout(() => n.remove(), 4200)
    S.notifiche.unshift({ t: titolo, s: testo, quando: ora(), nuova: true }); salva(); disegna()
  }, ritardo)
}
function foglio (titolo, ...dentro) {
  chiudi()
  const v = h('div', { class: 'velo', onclick: e => { if (e.target === v) chiudi() } },
    h('div', { class: 'foglio', role: 'dialog', 'aria-modal': 'true', 'aria-label': titolo }, h('div', { class: 'maniglia' }), h('h2', {}, titolo), ...dentro))
  document.querySelector('.schermo').append(v)
  return v
}
function chiudi () { document.querySelector('.velo')?.remove() }

// i pezzi che usano tutti i settori
const pill = (cls, t) => h('span', { class: 'pill ' + (cls ?? '') }, t)
const voce = (i, t, s, destra, onclick) => h(onclick ? 'button' : 'div', { class: 'voce' + (onclick ? ' tocca' : ''), type: onclick ? 'button' : null, onclick },
  h('span', { class: 'tondo' }, ic(i)), h('div', {}, h('b', {}, t), s ? h('small', {}, s) : null), destra ?? null)
const riq = (titolo, icona, ...dentro) => h('section', { class: 'riq' }, titolo ? h('h2', {}, icona ? ic(icona) : null, titolo) : null, ...dentro)
const evid = (titolo, icona, ...dentro) => { const r = riq(titolo, icona, ...dentro); r.classList.add('evid'); return r }
const bot = (testo, icona, onclick, cls = '') => h('button', { class: 'bot ' + cls, type: 'button', onclick }, icona ? ic(icona) : null, testo)
const scelte = (voci, scelta, fai, { scorre = false } = {}) => h('div', { class: scorre ? 'scorre' : 'chips' },
  voci.map(v => { const [id, t, sotto, spento] = Array.isArray(v) ? v : [v, v]
    return h('button', { class: 'chip', type: 'button', 'aria-pressed': String(scelta === id), disabled: spento || null, onclick: () => fai(id) }, t, sotto ? h('small', {}, sotto) : null) }))
const passi = (lista, n) => h('div', { class: 'passi' }, lista.map(([t, s], i) => h('div', { class: 'passo' + (i < n ? ' fatto' : i === n ? ' ora' : '') },
  h('span', { class: 'p' }, i < n ? ic('check') : null), h('div', {}, h('b', {}, t), s && i <= n ? h('small', {}, s) : null))))
function chat (lista, rispondi, rapide = []) {
  const box = h('div', { class: 'chat' }, lista.map(m => h('div', { class: 'msg' + (m.mio ? ' mio' : '') + (m.auto ? ' auto' : '') }, m.t, h('small', {}, (m.auto ? 'Risposta automatica · ' : '') + (m.quando ?? '')))))
  const casella = h('input', { class: 'casella', placeholder: 'Scrivi un messaggio', 'aria-label': 'Messaggio' })
  const manda = t => { t = t.trim(); if (!t) return; rispondi(t) }
  return [box, rapide.length ? h('div', { class: 'chips' }, rapide.map(r => h('button', { class: 'chip', type: 'button', onclick: () => manda(r) }, r))) : null,
    h('form', { class: 'scrivi', onsubmit: e => { e.preventDefault(); manda(casella.value); casella.value = '' } }, casella, h('button', { class: 'bot', type: 'submit', 'aria-label': 'Manda' }, ic('paper-plane-right')))]
}
// un codice d'ingresso disegnato (finto): righe fisse a partire da un testo
function qr (testo) {
  let x = [...testo].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7)
  const n = 25; let celle = ''
  const occhio = (r, c) => [[0, 0], [0, n - 7], [n - 7, 0]].some(([a, b]) => r >= a && r < a + 7 && c >= b && c < b + 7)
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
    if (occhio(r, c)) continue
    x = (x * 1103515245 + 12345) >>> 0
    if (x % 100 < 47) celle += `M${c},${r}h1v1h-1z`
  }
  const o = (a, b) => `M${b},${a}h7v7h-7zM${b + 1},${a + 1}v5h5v-5zM${b + 2},${a + 2}h3v3h-3z`
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', `0 0 ${n} ${n}`); s.setAttribute('aria-label', 'Codice d\'ingresso')
  s.innerHTML = `<path fill="#1d1722" fill-rule="evenodd" d="${o(0, 0)}${o(0, n - 7)}${o(n - 7, 0)}${celle}"/>`
  return h('div', { class: 'qr' }, s)
}

const API = { h, ic, A, S: () => S, cambia, salva, disegna: () => disegna(), avviso, notifica, foglio, chiudi, aGestionale, giorno, giornoBreve, data, euro, ora, pill, voce, riq, evid, bot, scelte, passi, chat, qr, vai: id => cambia(s => { s.scheda = id }) }

// ---------- la guida passo passo (3-12-2026 sera, Marco: «devono essere delle demo … apli la guida») ----------
// Fuori dalla demo del gestionale (che ha già la sua guida) ogni app è una demo a sé: la guida segue le schede, in ogni passo dice
// cosa provare, alla fine porta al sito per prenotare il posto o chiedere l'invito.
// le pagine Prenota per settore del sito (3-12 sera, con il thread della ricerca B&B): /prenota/<settore>/
const SITO = { bb: 'bb', ab: 'bb', ar: 'artigiani', be: 'estetica', pa: 'palestre', ga: 'guide', im: 'immobiliare' }
const PRENOTA = `https://mirionsoftware.com/prenota/${SITO[K]}/`
const GUIDA = DENTRO ? [] : [...SET.guida, { t: 'Un\'app così per i vostri clienti', d: `Con il nome della vostra attività e collegata al vostro Mirion: quello che fanno i clienti arriva da solo, senza ricopiare niente. Si installa dal browser, senza store.`, fine: true }]
function vaiPasso (n) {
  S.guida = Math.max(0, Math.min(GUIDA.length - 1, n)); S.guidaChiusa = false
  const p = GUIDA[S.guida]; if (p.scheda) S.scheda = p.scheda
  salva(); disegna(); document.querySelector('.corpo')?.scrollTo({ top: 0 })
}
function cartaGuida () {
  if (!GUIDA.length) return null
  const n = S.guida ?? 0; const p = GUIDA[n]
  if (S.guidaChiusa) return h('button', { class: 'guida-apri', type: 'button', onclick: () => { S.guidaChiusa = false; salva(); disegna() } }, ic('book-open-text'), 'Guida')
  const fine = p.fine ? h('a', { class: 'bot pieno', href: PRENOTA, target: '_top' }, ic('check'), 'Prenota il tuo posto') : null
  return h('aside', { class: 'guida-c', 'aria-label': 'Guida' },
    h('div', { class: 'riga spazio' }, h('span', { class: 'pill-g' }, `Guida · ${n + 1} di ${GUIDA.length}`),
      h('button', { class: 'chiudi-g', type: 'button', 'aria-label': 'Riduci la guida', onclick: () => { S.guidaChiusa = true; salva(); disegna() } }, ic('x'))),
    h('b', {}, p.t), h('p', {}, p.d), p.fai ? h('p', { class: 'fai' }, h('b', {}, 'Provate: '), p.fai) : null, fine,
    h('div', { class: 'riga spazio' }, h('button', { class: 'bot bordo', type: 'button', disabled: n === 0 || null, 'aria-label': 'Indietro', onclick: () => vaiPasso(n - 1) }, ic('arrow-left')),
      p.fine ? h('button', { class: 'bot bordo', type: 'button', onclick: () => vaiPasso(0) }, ic('arrow-counter-clockwise'), 'Da capo') : h('button', { class: 'bot', type: 'button', onclick: () => vaiPasso(n + 1) }, 'Avanti', ic('arrow-right'))))
}
// toccando una scheda dal menu, la guida salta al primo passo di quella scheda
function seguiScheda (id) {
  if (!GUIDA.length || GUIDA[S.guida ?? 0]?.scheda === id) return
  const n = GUIDA.findIndex(p => p.scheda === id); if (n >= 0) S.guida = n
}

// ---------- disegna ----------
function campanella () {
  const nuove = S.notifiche.filter(n => n.nuova).length
  return h('button', { class: 'campanella', type: 'button', 'aria-label': 'Avvisi' + (nuove ? `, ${nuove} nuovi` : ''), onclick: () => {
    foglio('Avvisi', S.notifiche.length ? h('div', {}, S.notifiche.map(n => voce('bell', n.t, n.s, h('small', {}, n.quando ?? '')))) : h('p', { class: 'piccolo' }, 'Nessun avviso.'))
    S.notifiche.forEach(n => { n.nuova = false }); salva()
    document.querySelector('.campanella i')?.remove()
  } }, ic('bell'), nuove ? h('i') : null)
}
function app () {
  const sc = SET.schede.find(x => x.id === S.scheda) ?? SET.schede[0]
  return h('div', { class: 'app' },
    h('header', { class: 'testata' }, h('div', { class: 'marchio' }, h('span', { class: 'logo' }, ic(SET.icona)), h('div', {}, h('b', {}, A), h('small', {}, SET.sotto)), campanella()),
      sc.id === SET.schede[0].id ? h('p', { class: 'ciao' }, SET.ciao(API)) : null),
    h('div', { class: 'corpo' }, sc.vista(API), h('p', { class: 'demo-nota' }, 'Demo con dati inventati · fatta con Mirion')),
    h('nav', { class: 'schede', 'aria-label': 'Sezioni' }, SET.schede.map(x => { const p = x.punto?.(S)
      return h('button', { type: 'button', 'aria-current': x.id === sc.id ? 'page' : null, onclick: () => { cambia(s => { s.scheda = x.id; seguiScheda(x.id) }); document.querySelector('.corpo')?.scrollTo({ top: 0 }) } }, ic(x.icona), x.nome, p ? h('span', { class: 'punto' }, p) : null) })))
}
function disegna () {
  const r = document.getElementById('radice')
  const corpo = document.querySelector('.corpo'); const su = corpo?.scrollTop ?? 0
  const velo = document.querySelector('.velo'); const avv = document.querySelector('.avviso, .notifica')
  const schermo = document.querySelector('.schermo') ?? h('div', { class: 'schermo' })
  const largo = !DENTRO && matchMedia('(min-width: 900px)').matches
  // sul computer la guida sta accanto al telefono; sul telefono vero galleggia sopra le schede
  schermo.replaceChildren(app(), largo ? '' : cartaGuida() ?? '', velo ?? '', avv ?? '')
  if (!r.firstChild) {
    document.body.classList.add(largo ? 'cornice' : 'pieno')
    r.append(largo ? h('div', { class: 'scena' }, h('div', { class: 'telefono' }, schermo), didascalia()) : schermo)
  }
  if (largo) document.getElementById('posto-guida')?.replaceChildren(cartaGuida() ?? '')
  const nuovo = document.querySelector('.corpo'); if (nuovo && corpo) nuovo.scrollTop = su
}
function didascalia () {
  const nomi = { bb: 'B&B', ab: 'Airbnb', ar: 'Idraulici ed elettricisti', be: 'Estetica e parrucchieri', pa: 'Palestre', ga: 'Guide alpine', im: 'Immobiliare' }
  return h('div', { class: 'didascalia' }, h('p', { class: 'sopra' }, 'L\'app dei vostri clienti'),
    h('h1', {}, SET.titolo), h('p', {}, SET.spiega),
    h('p', { style: { fontSize: '13px' } }, 'Con il nome della vostra attività, nello stile di Mirion. Si installa dal browser, senza store. Dati inventati: si può toccare tutto.'),
    h('a', { class: 'bot', href: PRENOTA, style: { justifySelf: 'start', textDecoration: 'none' } }, ic('check'), 'Prenota il tuo posto'),
    h('div', { id: 'posto-guida' }),
    h('div', { class: 'settori' }, Object.keys(SETTORI).map(k => h('a', { href: '?n=' + k, 'aria-current': k === K ? 'page' : null }, nomi[k]))))
}
document.title = A + ' · app dei clienti · demo'
disegna()
