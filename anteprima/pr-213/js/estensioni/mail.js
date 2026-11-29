// Mirion Mail, rifatta pulita (Marco, 29-11-2026: «rifacciamo la posta email per renderla pulita», «togli tutto quello che non
// serve a questo progetto dalla mail e riordina»). Una card principale come «Adesso»: in cima i numeri, a sinistra il saluto e le
// pile, a destra la mail a cui rispondere adesso. Sotto, una fila di caselle: ognuna apre la sua tendina, che scende dalla casella
// toccata, con le mail di quella pila.
// La posta viene da Gmail (server/estensioni/google-posta.mjs, rotte /api/posta…): Mirion la legge quando la apri, non ne tiene
// copia. Le pile si fanno con regole fisse, senza IA (Marco, 29-11: «tutte le funzioni sensate… così che chiunque la possa usare
// senza IA»): Claude prepara la risposta solo se lo chiedi, e la mail parte solo col tuo clic su «Manda».
// Finché Gmail non è collegata (o la Mirion è vecchia) la card mostra mail di prova, inventate, con la scritta «Dati di prova».
import { el, api, notifica } from '../base.js'
import { ic } from '../icone.js'
import { registra } from '../carte-registro.js'
import { haiku, percheNoHaiku } from '../sinergie.js'

// le pile, nell'ordine in cui si guardano; «fuori» sono le mail che non servono al progetto: si contano e si tolgono
export const PILE = [
  ['rispondere', 'Da rispondere', 'bell', 'Le persone vere che aspettano te'],
  ['lavoro', 'Lavoro e clienti', 'users-three', 'Clienti, contatti dal sito, candidature, enti'],
  ['conti', 'Conti e ricevute', 'briefcase', 'Ricevute, fatture, pagamenti, abbonamenti'],
  ['sviluppo', 'Sviluppo', 'squares-four', 'GitHub, anteprime, siti'],
  ['account', 'Account e API', 'lock', 'Accessi, sicurezza, chiavi delle API'],
  ['fuori', 'Fuori dal progetto', 'eye-slash', 'Pubblicità, annunci, svago: da togliere'],
]

// ---- le regole: chi scrive e di cosa parla decidono la pila ----
const FUORI = /spotify|tiktok|discord|twitch|instagram|youtube\.com|indeed|jooble|jobalert|adzuna|bakeca|glassdoor|immobiliare|idealista|infojobs|ryanair|easyjet|glovo|gardaland|feverup|backmarket|giallozafferano|wizardingworld|corsair|waves-audio|avg\.com|newsletter|marketing\.|promo|offerte|deals/i
const SVILUPPO = /github\.com|netlify|vercel|supabase|pages\.dev|anteprima/i
const CONTI_DA = /stripe|paypal|billing|invoice|fatturazione|amministrazione|pagamenti/i
const CONTI_OGG = /ricevut|receipt|invoice|fattur|pagament|payment|addebit|abbonament|rinnov|ordine n|order #|scadenza|bonifico/i
const ACCOUNT = /accounts\.google|enablebanking|cartaidentita|spid|security|sicurezza|nuovo accesso|new (sign-in|login)|verific|codice di accesso|your code|è il tuo codice|metricool|iubenda|developers\.facebook|business\.facebook|meta for developers|anthropic|openai/i
const LAVORO = /formresponses|candidatur|preventiv|cliente|collaboraz|proposta|camcom|invitalia|autoimpiego|comune\.|regione\.|agenziaentrate|inps|pec\./i
// una persona vera (non un programma che manda notifiche)
const AUTOMATICA = /no-?reply|donotreply|notific|mailer|newsletter|news@|info@|hello@|ciao@|marketing|comunicazioni|support|assistenza|team@|updates?@|alert/i

export function pilaDi (m) {
  const da = `${m.indirizzo ?? ''} ${m.da ?? ''}`, ogg = `${m.oggetto ?? ''}`, tutto = da + ' ' + ogg
  if (FUORI.test(da)) return 'fuori'
  if (/formresponses/i.test(da)) return m.nuova ? 'rispondere' : 'lavoro' // un contatto dal sito: una persona che aspetta
  if (CONTI_DA.test(da) || CONTI_OGG.test(ogg)) return 'conti'
  if (SVILUPPO.test(da)) return 'sviluppo'
  if (ACCOUNT.test(tutto)) return 'account'
  const persona = !AUTOMATICA.test(m.indirizzo ?? '')
  if (persona && (m.nuova || m.importante)) return 'rispondere'
  if (persona || LAVORO.test(tutto)) return 'lavoro'
  return 'fuori'
}

// ---- le mail di prova: inventate, per vedere la card prima di collegare Gmail ----
const ieri = (h, giorni = 0) => { const d = new Date(); d.setDate(d.getDate() - giorni); d.setHours(h, 12, 0, 0); return d.toISOString() }
const PROVA = [
  { id: 'p1', da: 'Giulia Ferri', indirizzo: 'giulia@bbcortesole.it', oggetto: 'Preventivo per il sito del B&B', anteprima: 'Buongiorno Marco, come d’accordo le scrivo per il preventivo: ci servirebbero le prenotazioni dirette e la pagina delle camere…', quando: ieri(9, 2), nuova: true, importante: true },
  { id: 'p2', da: 'Luca Bassi', indirizzo: 'luca.bassi@palestraforma.it', oggetto: 'Mirion Fit per i miei clienti', anteprima: 'Ciao, ho visto il volantino in palestra. Quanto costa Mirion Trainer per 30 clienti? Possiamo sentirci giovedì?', quando: ieri(16, 1), nuova: true },
  { id: 'p3', da: 'Sito marcogiani.it', indirizzo: 'formresponses@netlify.com', oggetto: 'Nuovo messaggio dal sito', anteprima: 'Nome: Sara · Messaggio: vorrei informazioni sull’automazione delle email per il mio studio.', quando: ieri(11, 0), nuova: true },
  { id: 'p4', da: 'Aruba', indirizzo: 'comunicazioni@staff.aruba.it', oggetto: 'Ricevuta ordine n. 4471', anteprima: 'Grazie per aver rinnovato il dominio mirionsoftware.com: in allegato la ricevuta.', quando: ieri(8, 1) },
  { id: 'p5', da: 'GitHub', indirizzo: 'noreply@github.com', oggetto: '[GitHub] Payment Receipt', anteprima: 'We received payment for your GitHub plan.', quando: ieri(7, 3) },
  { id: 'p6', da: 'GitHub', indirizzo: 'notifications@github.com', oggetto: '[mirion-codice] Anteprima web pronta', anteprima: 'The preview for this pull request is ready.', quando: ieri(13, 0), nuova: true },
  { id: 'p7', da: 'Enable Banking', indirizzo: 'noreply@enablebanking.com', oggetto: 'Sign in to Enable Banking requested', anteprima: 'Use the link below to sign in.', quando: ieri(19, 1) },
  { id: 'p8', da: 'Google', indirizzo: 'no-reply@accounts.google.com', oggetto: 'Avviso di sicurezza', anteprima: 'È stato effettuato un nuovo accesso al tuo account da Windows.', quando: ieri(10, 0) },
  { id: 'p9', da: 'Ryanair', indirizzo: 'marketing@marketing.ryanairemail.it', oggetto: 'Voli da 14,99 €', anteprima: 'Solo per oggi: offerte su tutta Europa.', quando: ieri(6, 0), nuova: true },
  { id: 'p10', da: 'Indeed', indirizzo: 'donotreply@jobalert.indeed.com', oggetto: 'Nuove offerte di lavoro a Milano', anteprima: '36 nuovi lavori per te.', quando: ieri(5, 0), nuova: true },
  { id: 'p11', da: 'Spotify', indirizzo: 'no-reply@spotify.com', oggetto: 'Concerti vicino a te', anteprima: 'Consigli personalizzati.', quando: ieri(18, 2) },
  { id: 'p12', da: 'Camera di commercio', indirizzo: 'registro.imprese@camcom.it', oggetto: 'Richiesta dati aggregati imprese', anteprima: 'In riferimento alla sua richiesta, le inviamo i dati per settore ATECO.', quando: ieri(12, 4) },
]
const TESTI_PROVA = { p1: 'Buongiorno Marco,\n\ncome d’accordo le scrivo per il preventivo del sito del nostro B&B. Ci servirebbero:\n- la pagina delle camere con le foto\n- le prenotazioni dirette, senza commissioni\n- la versione in inglese\n\nPotrebbe mandarmi una cifra entro venerdì?\n\nGrazie,\nGiulia Ferri' }

// le risposte pronte: si scrivono una volta, funzionano senza IA (Marco, 29-11). Restano su questo computer
const CHIAVE_MODELLI = 'mirion:mail-modelli'
const MODELLI_BASE = [
  ['Ricevuto, ti rispondo a breve', 'Ciao {nome},\n\nho ricevuto il tuo messaggio: ti rispondo entro domani con tutti i dettagli.\n\nMarco'],
  ['Fissiamo una chiamata', 'Ciao {nome},\n\ngrazie per avermi scritto. Ti va di sentirci per 15 minuti? Dimmi due orari che ti vanno bene questa settimana.\n\nMarco'],
  ['Mando il preventivo', 'Buongiorno {nome},\n\nin allegato trova il preventivo come d’accordo. Resto a disposizione per qualsiasi domanda.\n\nCordiali saluti,\nMarco'],
]
const modelli = () => { try { const m = JSON.parse(localStorage.getItem(CHIAVE_MODELLI)); if (Array.isArray(m) && m.length) return m } catch { } return MODELLI_BASE }
const salvaModelli = m => { try { localStorage.setItem(CHIAVE_MODELLI, JSON.stringify(m)) } catch { } }
const riempi = (t, m) => t.replaceAll('{nome}', String(m.da ?? '').split(/\s+/)[0] || '')

// ---- lo stato: Gmail collegata, Mirion vecchia, o prova ----
const vecchia = e => /404|illeggibile|non trovato/i.test(e?.message ?? '')
let cache = null
async function leggi (forza = false) {
  if (!forza && cache && Date.now() - cache.quando < 30_000) return cache.p
  const p = (async () => {
    let g
    try { g = await api('/api/google') } catch (e) { return { prova: true, perche: vecchia(e) ? 'La posta di Gmail arriva con la versione nuova di Mirion. Intanto qui ci sono mail di prova.' : 'Google non risponde: ' + e.message, mail: PROVA.map(m => ({ ...m })) } }
    if (!g.token || g.problema) return { prova: true, perche: g.problema ? 'Ricollega Google in Flussi → Le API: intanto mail di prova.' : 'Collega Gmail in Flussi → Le API (gruppo Google, «Accedi con Google»): intanto mail di prova.', mail: PROVA.map(m => ({ ...m })) }
    try { return { prova: false, chi: g.chi, mail: await api('/api/posta?vista=arrivo&quante=50') } } catch (e) { return { prova: true, perche: vecchia(e) ? 'La posta di Gmail arriva con la versione nuova di Mirion. Intanto qui ci sono mail di prova.' : 'Gmail non risponde: ' + e.message, mail: PROVA.map(m => ({ ...m })) } }
  })()
  cache = { quando: Date.now(), p }
  return p
}

const ora = q => {
  if (!q) return ''
  const d = new Date(q), oggi = new Date()
  return d.toDateString() === oggi.toDateString() ? d.toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' }) : d.toLocaleDateString('it-IT', { day: 'numeric', month: 'short' })
}
const diOggi = q => q && new Date(q).toDateString() === new Date().toDateString()
const gmail = m => m.filo ? `https://mail.google.com/mail/u/0/#all/${m.filo}` : 'https://mail.google.com/mail/u/0/#inbox'

// i gesti: veri su Gmail, finti (solo sulla pagina) con le mail di prova
async function archivia (stato, m) {
  if (!stato.prova) await api('/api/posta/archivia', { id: m.id })
  stato.mail = stato.mail.filter(x => x.id !== m.id)
}
async function testoDi (stato, m) {
  if (stato.prova) return TESTI_PROVA[m.id] ?? m.anteprima
  try { const r = await api('/api/posta/leggi?id=' + encodeURIComponent(m.id)); api('/api/posta/letta', { id: m.id }).catch(() => {}); m.nuova = false; return r.testo || m.anteprima } catch (e) { return m.anteprima + '\n\n(Non riesco ad aprirla tutta: ' + e.message + ')' }
}

// ---- la risposta: a mano, con una risposta pronta, o (se vuoi) con Claude ----
function risposta (stato, m, dopo) {
  const testo = el('textarea', { rows: 6, placeholder: `Scrivi a ${m.da}…`, 'aria-label': 'La risposta' })
  const pronte = el('div', { class: 'mail-pronte' }, ...modelli().map(([n, t]) => el('button', { type: 'button', class: 'social-chip', title: 'Mette questa risposta pronta: poi la cambi come vuoi', onclick: () => { testo.value = riempi(t, m); testo.focus() } }, n)))
  const claude = el('button', { type: 'button', class: 'secondario', title: 'Claude (Haiku) scrive una bozza: la leggi e la cambi prima di mandarla', onclick: async () => {
    if (stato.prova) { testo.value = riempi('Ciao {nome},\n\ngrazie per il messaggio. [Qui Claude scrive la risposta alla mail vera, quando Gmail è collegata.]\n\nMarco', m); return }
    claude.disabled = true
    try { testo.value = (await api('/api/posta/bozza', { id: m.id })).testo; testo.focus() } catch (e) { notifica('Claude non risponde: ' + e.message + '. Puoi scriverla a mano o usare una risposta pronta.', { tipo: 'sempre' }) } finally { claude.disabled = false }
  } }, ic('sparkle'), ' Bozza con Claude')
  const manda = el('button', { class: 'primario' }, ic('paper-plane-right'), ' Manda')
  return el('form', { class: 'mail-risposta', onsubmit: async e => {
    e.preventDefault()
    const t = testo.value.trim()
    if (!t) return notifica('Scrivi prima la risposta.', { tipo: 'sempre' })
    if (/\[[^\]]+\]/.test(t)) return notifica('Nella risposta ci sono parti [tra parentesi quadre] da completare.', { tipo: 'sempre' })
    manda.disabled = true
    try {
      if (!stato.prova) await api('/api/posta/rispondi', { id: m.id, testo: t })
      notifica(stato.prova ? `Prova: la risposta a ${m.da} non parte davvero.` : `Risposta mandata a ${m.da}; la mail esce dalla posta in arrivo.`, { tipo: 'sempre' })
      m.risposta = true; dopo?.()
    } catch (err) { manda.disabled = false; notifica(err.message, { tipo: 'sempre' }) }
  } }, el('p', { class: 'sopra piccolo', testo: 'Risposte pronte' }), pronte, testo, el('div', { class: 'bottoni' }, manda, claude))
}

// una mail aperta: il testo intero, la risposta, i gesti
function aperta (stato, m, ridisegna) {
  const corpo = el('div', { class: 'mail-testo' }, el('p', { class: 'sopra', testo: 'Apro la mail…' }))
  testoDi(stato, m).then(t => corpo.replaceChildren(el('p', { testo: t })))
  return el('div', { class: 'mail-aperta' },
    el('header', {}, el('b', { testo: m.oggetto }), el('small', { class: 'sopra', testo: ` ${m.da} <${m.indirizzo}> · ${ora(m.quando)}` })),
    corpo,
    risposta(stato, m, async () => { await archivia(stato, m).catch(() => {}); ridisegna() }),
    el('div', { class: 'bottoni' },
      el('button', { type: 'button', class: 'secondario', onclick: async () => { try { await archivia(stato, m); notifica(stato.prova ? 'Prova: archiviata solo qui.' : 'Archiviata: su Gmail resta, fuori dalla posta in arrivo.'); ridisegna() } catch (e) { notifica(e.message, { tipo: 'sempre' }) } } }, ic('check'), ' Archivia'),
      el('a', { class: 'quieto', href: gmail(m), target: '_blank', rel: 'noopener' }, ic('arrow-square-out'), ' Apri in Gmail')))
}

// la lista di una pila: un clic su una mail la apre lì sotto
function lista (stato, pila, ridisegna) {
  const mail = stato.mail.filter(m => m.pila === pila)
  if (!mail.length) return el('p', { class: 'sopra', testo: pila === 'rispondere' ? 'Nessuno aspetta una risposta. Bel lavoro.' : 'Niente in questa pila.' })
  const box = el('div', { class: 'mail-lista' })
  let su = null
  const righe = mail.map(m => {
    const r = el('button', { type: 'button', class: 'mail-voce' + (m.nuova ? ' nuova' : ''), onclick: () => {
      box.querySelector('.mail-aperta')?.remove(); righe.forEach(x => x.classList.remove('su'))
      if (su === m.id) { su = null; return }
      su = m.id; r.classList.add('su'); r.after(aperta(stato, m, ridisegna))
    } }, el('span', { class: 'mail-voce-cima' }, el('b', { testo: m.da }), el('small', { testo: ora(m.quando) })), el('span', { class: 'mail-oggetto', testo: m.oggetto }), el('small', { class: 'mail-anteprima', testo: m.anteprima }))
    return r
  })
  box.append(...righe)
  // le mail fuori dal progetto si tolgono tutte insieme (archivio: su Gmail restano cercabili)
  if (pila === 'fuori') box.prepend(el('div', { class: 'mail-togli' },
    el('p', { class: 'sopra', testo: `${mail.length} mail che non servono al progetto. Archiviandole escono dalla posta in arrivo ma restano su Gmail.` }),
    el('button', { type: 'button', class: 'secondario', onclick: async e => {
      const b = e.currentTarget; b.disabled = true
      let fatte = 0
      for (const m of mail) { try { await archivia(stato, m); fatte++ } catch { } }
      notifica(stato.prova ? `Prova: ${fatte} tolte solo qui.` : `${fatte} mail archiviate.`); ridisegna()
    } }, ic('check'), ` Archivia tutte e ${mail.length}`)))
  return box
}

// le risposte pronte: si aggiungono, si cambiano, si tolgono
function pannelloModelli () {
  const box = el('div', { class: 'mail-modelli' })
  const disegna = () => {
    const m = modelli()
    const nome = el('input', { type: 'text', placeholder: 'Nome (es. «Grazie, ci sentiamo»)', maxlength: 60 })
    const testo = el('textarea', { rows: 4, placeholder: 'Il testo. {nome} diventa il nome di chi ti ha scritto.' })
    box.replaceChildren(
      el('p', { class: 'sopra', testo: 'Le risposte che usi spesso: un clic e sono nella risposta, poi le cambi come vuoi. Funzionano senza IA.' }),
      ...m.map(([n, t], i) => el('div', { class: 'mail-modello' }, el('b', { testo: n }), el('small', { class: 'sopra', testo: t.split('\n').filter(Boolean)[1] ?? t }),
        el('button', { type: 'button', class: 'quieto piccolo', title: 'Togli questa risposta pronta', 'aria-label': 'Togli ' + n, onclick: () => { salvaModelli(m.filter((_, j) => j !== i)); disegna() } }, ic('x')))),
      el('form', { class: 'mail-modello-nuovo', onsubmit: e => { e.preventDefault(); if (!nome.value.trim() || !testo.value.trim()) return; salvaModelli([...m, [nome.value.trim(), testo.value.trim()]]); disegna() } },
        nome, testo, el('button', { class: 'secondario' }, ic('plus'), ' Aggiungi')))
  }
  disegna()
  return box
}

// la fila di caselle con la tendina che scende da quella toccata (come in Mirion Social)
const CHIAVE_TENDINA = 'mirion:mail-tendina'
function filaTendine (voci) {
  const sotto = el('div', { class: 'social-tendina', hidden: true })
  let su = null
  try { su = localStorage.getItem(CHIAVE_TENDINA) } catch { }
  const tasti = voci.map(([id, icona, nome, conta]) => el('button', { type: 'button', class: 'social-casella' + (id === 'fuori' ? ' mail-fuori' : ''), 'aria-expanded': 'false', 'data-id': id, onclick: () => apri(su === id ? null : id) },
    ic(icona), ' ', nome, conta != null ? el('b', { class: 'mail-conta', testo: String(conta) }) : null, ic('caret-down')))
  const apri = id => {
    su = id
    try { id ? localStorage.setItem(CHIAVE_TENDINA, id) : localStorage.removeItem(CHIAVE_TENDINA) } catch { }
    tasti.forEach(t => { const q = t.dataset.id === id; t.classList.toggle('aperta', q); t.setAttribute('aria-expanded', String(q)) })
    const voce = voci.find(([v]) => v === id)
    if (!voce) { sotto.hidden = true; return sotto.replaceChildren() }
    const t = tasti.find(x => x.dataset.id === id)
    sotto.style.setProperty('--da', `${t.offsetLeft + t.offsetWidth / 2}px`)
    sotto.replaceChildren(voce[4]()); sotto.hidden = false
    sotto.classList.remove('scende'); void sotto.offsetWidth; sotto.classList.add('scende')
  }
  queueMicrotask(() => apri(voci.some(([v]) => v === su) ? su : null))
  return el('div', { class: 'social-tendine mail-tendine' }, el('div', { class: 'social-fila' }, ...tasti), sotto)
}

// ---- la card principale ----
let saltate = new Set()
// sopra: qualcosa da mettere in cima al saluto (in «Adesso» le schede Task, Social, Mail). Torna la card stessa (section.banner),
// che si riempie quando la posta è letta: così «Adesso» la può sostituire come il suo banner
export function cartaMail ({ sopra = null } = {}) {
  const sezione = el('section', { class: 'banner banner-estensione banner-mail', 'aria-label': 'Mirion Mail' }, el('div', { class: 'banner-saluto' }, sopra, el('p', { class: 'vuoto', testo: 'Apro la posta…' })), el('div', { class: 'banner-adesso' }))
  const ridisegna = async (forza = false) => {
    const stato = await leggi(forza)
    for (const m of stato.mail) m.pila = pilaDi(m)
    sezione.replaceChildren(...principale(stato, sopra, () => ridisegna(false), () => ridisegna(true)))
  }
  ridisegna()
  return sezione
}

function principale (stato, sopra, ridisegna, rileggi) {
  const conta = k => stato.mail.filter(m => m.pila === k).length
  const coda = stato.mail.filter(m => m.pila === 'rispondere' && !m.risposta).sort((a, b) => String(a.quando).localeCompare(String(b.quando))) // la più vecchia prima
  if (coda.length && coda.every(m => saltate.has(m.id))) saltate = new Set()
  const fila = coda.filter(m => !saltate.has(m.id)), prima = fila[0]
  const voce = (icona, v, nome, attento = false) => el('span', { class: 'punto-voce' + (attento ? ' attento' : '') }, ic(icona), el('b', { testo: String(v) }), el('span', { testo: nome }))
  const punto = el('nav', { class: 'il-punto', 'aria-label': 'I numeri di Mirion Mail' },
    voce('bell', conta('rispondere'), 'da rispondere', conta('rispondere') > 0),
    voce('download-simple', stato.mail.filter(m => diOggi(m.quando)).length, 'arrivate oggi'),
    voce('users-three', conta('lavoro'), 'lavoro e clienti'),
    voce('briefcase', conta('conti'), 'conti e ricevute'),
    voce('eye-slash', conta('fuori'), 'fuori dal progetto'))
  const sinistra = el('div', { class: 'banner-saluto' }, sopra,
    el('p', { class: 'sopra', testo: new Date().toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long' }) }),
    el('h1', { testo: 'Mirion Mail' }),
    el('p', { class: 'sopra' + (stato.prova ? ' mail-prova' : '') }, ic(stato.prova ? 'warning' : 'check-circle'), ' ', stato.prova ? 'Dati di prova' : `Gmail collegata${stato.chi ? ': ' + stato.chi : ''}`),
    stato.prova ? el('p', { class: 'sopra piccolo', testo: stato.perche }) : null,
    el('p', { class: 'sopra mail-quante', testo: `${stato.mail.length - conta('fuori')} mail del progetto in arrivo · ${conta('fuori')} da togliere` }),
    el('button', { type: 'button', class: 'quieto piccolo', title: 'Rilegge subito la casella', onclick: rileggi }, ic('arrows-clockwise'), ' Aggiorna'))
  const centro = el('div', { class: 'banner-adesso' }, el('h2', { testo: 'Adesso' }))
  if (prima) {
    const apri = el('div', { class: 'mail-adesso-risposta', hidden: true })
    centro.append(
      el('p', { class: 'grande', testo: prima.oggetto }),
      el('p', { class: 'sopra', testo: `${prima.da} · ${ora(prima.quando)}${fila.length > 1 ? ` · poi altre ${fila.length - 1}` : ''}` }),
      el('p', { class: 'mail-anteprima-grande', testo: prima.anteprima }),
      el('div', { class: 'bottoni avanti' },
        el('button', { type: 'button', class: 'secondario fatta-adesso', onclick: () => { apri.hidden = !apri.hidden; if (!apri.hidden && !apri.childNodes.length) apri.append(aperta(stato, prima, ridisegna)) } }, ic('paper-plane-right'), ' Rispondi'),
        el('button', { type: 'button', class: 'secondario', onclick: async () => { try { await archivia(stato, prima); notifica(stato.prova ? 'Prova: archiviata solo qui.' : 'Archiviata. Ecco la prossima.'); ridisegna() } catch (e) { notifica(e.message, { tipo: 'sempre' }) } } }, ic('check'), ' Non serve rispondere'),
        fila.length > 1 ? el('button', { type: 'button', class: 'secondario', title: 'Resta da rispondere: torna in coda', onclick: () => { saltate.add(prima.id); ridisegna() } }, 'Passa alla prossima') : null,
        el('a', { class: 'quieto', href: gmail(prima), target: '_blank', rel: 'noopener' }, ic('arrow-square-out'), ' Gmail')),
      apri)
    centro.append(riassuntoCoda(stato, fila))
  } else centro.append(el('p', { class: 'grande', testo: 'Nessuno aspetta una risposta.' }), el('p', { class: 'sopra', testo: 'Quando una persona vera ti scrive, la sua mail arriva qui in cima.' }))
  const tendine = filaTendine([
    ...PILE.map(([k, n, i]) => [k, i, n, conta(k), () => lista(stato, k, ridisegna)]),
    ['modelli', 'notebook', 'Risposte pronte', null, () => pannelloModelli()]])
  return [punto, sinistra, centro, tendine]
}

// ---- il riassunto delle mail da rispondere: senza IA l'elenco in breve (chi e di cosa), con Haiku 5 righe con prima le urgenti.
// Haiku aiuta, non serve (Marco, 29-11). Il testo di Haiku resta finché la coda non cambia ----
let riassuntoFatto = { chiave: '', testo: '' }
function riassuntoCoda (stato, fila) {
  if (fila.length < 2) return el('span')
  const chiave = fila.map(m => m.id).join(',')
  const fisso = fila.slice(0, 6).map(m => `${m.da}: ${m.oggetto}`)
  const box = el('details', { class: 'mail-riassunto' })
  const disegna = () => {
    const h = riassuntoFatto.chiave === chiave ? riassuntoFatto.testo : ''
    const b = el('button', { type: 'button', class: 'quieto piccolo', title: 'Haiku legge le mail in coda e ti dice chi vuole cosa, prima le urgenti', onclick: async () => {
      if (stato.prova) { riassuntoFatto = { chiave, testo: 'Prova: con Gmail collegata qui Haiku riassume le mail vere, prima quelle che parlano di soldi, scadenze e clienti.' }; return disegna() }
      b.disabled = true; b.textContent = 'Haiku legge…'
      const t = await haiku('riassunto-mail', fila.slice(0, 15).map(m => `Da: ${m.da}\nOggetto: ${m.oggetto}\n${String(m.anteprima ?? '').slice(0, 300)}`).join('\n\n'))
      if (t) { riassuntoFatto = { chiave, testo: t }; disegna() } else { b.disabled = false; b.replaceChildren(ic('sparkle'), ' Riassumi con Haiku'); notifica(percheNoHaiku() + ' Resta l\'elenco in breve.', { tipo: 'sempre' }) }
    } }, ic('sparkle'), h ? ' Rifai con Haiku' : ' Riassumi con Haiku')
    box.replaceChildren(el('summary', { testo: `In breve, le ${fila.length} da rispondere` }),
      h ? el('p', { class: 'mail-riassunto-testo', testo: h }) : el('ul', { class: 'mail-riassunto-lista' }, ...fisso.map(r => el('li', { testo: r })), fila.length > 6 ? el('li', { testo: `e altre ${fila.length - 6}` }) : null),
      el('div', { class: 'bottoni' }, b))
  }
  disegna()
  if (riassuntoFatto.chiave === chiave) box.open = true
  return box
}

// le card singole di Mirion Mail: una pila sola, più grande («Da rispondere», «In arrivo» = tutte quelle del progetto).
// Si registrano nel registro delle card (carte-registro.js): estensione.js mette sopra il titolo e sotto la descrizione
function corpoPila (pila) {
  const box = el('div', { class: 'mail-pila' }, el('p', { class: 'vuoto', testo: 'Apro la posta…' }))
  const ridisegna = async () => {
    const stato = await leggi()
    for (const m of stato.mail) m.pila = pilaDi(m)
    const vista = pila === 'arrivo' ? { ...stato, mail: stato.mail.filter(m => m.pila !== 'fuori').map(m => ({ ...m, pila: 'tutte' })) } : stato
    box.replaceChildren(stato.prova ? el('p', { class: 'sopra mail-prova', testo: 'Dati di prova' }) : '', lista(vista, pila === 'arrivo' ? 'tutte' : pila, ridisegna))
  }
  ridisegna()
  return box
}
registra('mail', { propria: { rispondere: () => corpoPila('rispondere'), arrivo: () => corpoPila('arrivo') } })
