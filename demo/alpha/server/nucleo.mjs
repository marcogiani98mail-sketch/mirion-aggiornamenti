// Il server di Mirion Alpha (Marco, 28-11-2026: «una versione di Mirion per il programma alpha da dare ai clienti in web app, con nel
// mio Mirion un'icona dove visualizzo gli accessi»; poi «facciamo che funziona in API con Haiku» e «sì fallo» per i file).
// Qui c'è solo la logica, senza Supabase né rete: chi lo usa passa
//   kv    = { leggi(k), scrivi(k, v), togli(k), lista(prefisso) }   (in Supabase la tabella alpha_kv, nelle prove una Map)
//   file  = { elenca(prefisso), carica(percorso, byte, tipo), scarica(percorso), sposta(da, a), togli(percorsi) }   (Storage)
//   ia    = async (richiesta) => risposta di messages.create   (in Supabase l'SDK di Anthropic, nelle prove un finto)
// Ogni cliente ha il suo spazio: i suoi dati («dati:<id>»), i suoi file («<id>/…» nel bucket) e i suoi consumi («uso:<id>:<mese>»).
// Il Cervello, i dati di Marco e di Sava qui non ci sono e non ci arrivano.
// La chiave di Anthropic sta solo qui (variabile della funzione): il browser del cliente manda il nome di una card IA e i suoi dati,
// mai il prompt, che è fisso in ia.mjs; così la chiave non diventa un Claude gratis per chiunque.
import { MODELLO, CARTE, richiestaCarta, costoStimato } from './ia.mjs?v=mx8s2cap'
import { PASS, ITERAZIONI, NUMERI_INVITO, PASS_PROVA, leggiPass } from './pass.mjs?v=mx8s2cap'
import { creaPosti } from './posti.mjs?v=mx8s2cap'
import { sincronizza, scriviIcal, scaricatore } from './bnb.mjs?v=mx8s2cap'
import { leggiModulo, schedina, quandoCaricare } from './bnb-ospiti.mjs?v=mx8s2cap'
import { creaCassaforte, kvProtetto, registra } from './bnb-sicurezza.mjs?v=mx8s2cap'
import { ross1000 } from './bnb-istat.mjs?v=mx8s2cap'
import { TABELLE_ALLOGGIATI } from './tabelle-alloggiati.mjs?v=mx8s2cap'
import { saluteBnb } from './salute.mjs?v=mx8s2cap'

const GIORNO = 86400_000
const SESSIONE = 60 * GIORNO // il cliente resta dentro 60 giorni, poi rimette mail e codice
const SESSIONE_ADMIN = 30 * GIORNO
const LIMITE = 300 // usi delle card IA al mese per cliente, finché Marco non lo cambia
// il tetto di spesa dell'IA per tutta l'alpha insieme (clienti e prova), in dollari al mese, sulla chiave di Marco: arrivati lì l'IA
// si ferma per tutti fino al mese dopo (il resto di Mirion continua). Marco lo cambia nella casella Alpha (Marco, 29-11: le API di
// Mirion per l'alpha consumano il suo credito Anthropic). Il tetto vero resta quello del workspace nella Console di Anthropic.
const TETTO = 20
// la prova pubblica (demo/alpha) usa l'IA vera con un tetto suo (Marco, 28-11: «mettici già l'API»): al giorno e al mese, per tutti
const PROVA_GIORNO = 200, PROVA_MESE = 2000
const MAX_DATI = 2_000_000 // byte del documento con task, calendario, clienti, conti e note
const MAX_FILE = 10 * 1024 * 1024
const SPAZIO = 200 * 1024 * 1024 // per cliente, nell'alpha
const ACCESSO_NUOVO = 30 * 60_000 // un'apertura conta come accesso nuovo se la precedente è di più di mezz'ora prima
// l'assistenza a distanza (Marco, 3-12-2026: «installabile in poco tempo dal nostro PC»): il titolare apre a Marco il suo spazio per
// 24 ore, in sola lettura e senza i documenti degli ospiti; ogni ingresso di Marco dura al massimo 2 ore e resta nel registro
const ASSISTENZA = 24 * 3600_000
const SESSIONE_ASSISTENZA = 2 * 3600_000
const IN_ASSISTENZA = 'Marco, in assistenza'
// in assistenza si leggono solo queste: niente file, niente posta né account collegati, niente IA, niente modifiche
const LETTURE_ASSISTENZA = ['/io', '/dati', '/bnb/registro']
const oraIt = iso => new Date(iso).toLocaleString('it-IT', { timeZone: 'Europe/Rome', weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
// i dati come li vede Marco in assistenza: tutto quello che serve per aiutare, tranne i documenti e la residenza degli ospiti
export function senzaDocumenti (dati) {
  if (!dati?.raccolte?.arrivi) return dati
  const d = structuredClone(dati)
  for (const a of d.raccolte.arrivi) for (const o of a?.ospiti ?? []) { if (o && typeof o === 'object') { delete o.documento; delete o.residenza; delete o.provinciaResidenza } }
  return d
}

const enc = new TextEncoder()
const b64u = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
const casuale = (n = 32) => b64u(crypto.getRandomValues(new Uint8Array(n)))
const impronta = async t => b64u(await crypto.subtle.digest('SHA-256', enc.encode(t)))
async function pbkdf2 (parola, sale, iterations = 210_000) {
  const k = await crypto.subtle.importKey('raw', enc.encode(parola), 'PBKDF2', false, ['deriveBits'])
  return b64u(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode(sale), iterations }, k, 256))
}
const uguali = (a, b) => { if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0 }
const ALFABETO = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789' // niente 0/O e 1/I: si detta al telefono
const codiceInvito = (pre = 'ALFA-') => pre + [...crypto.getRandomValues(new Uint8Array(6))].map(x => ALFABETO[x % ALFABETO.length]).join('')
const MAX_SQUADRA = 10 // persone della squadra per cliente, nell'alpha
const RUOLI = ['responsabile', 'collaboratore']
const mailBuona = m => typeof m === 'string' && /^[^\s@]{1,64}@[^\s@]{1,190}\.[a-z]{2,}$/i.test(m.trim())
const mese = (d = new Date()) => d.toISOString().slice(0, 7)
const pulito = (s, n = 120) => String(s ?? '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n)

// un percorso di file dentro lo spazio del cliente: niente «..», niente barre all'inizio, niente caratteri strani
export function percorsoBuono (p) {
  const s = String(p ?? '').replace(/\\/g, '/').replace(/\/+/g, '/').replace(/^\/|\/$/g, '')
  if (s.length > 400) return null
  const pezzi = s ? s.split('/') : []
  if (pezzi.some(x => !x || x === '.' || x === '..' || /[\u0000-\u001f<>:"|?*]/.test(x) || x.length > 120)) return null
  return pezzi.join('/')
}

class Errore extends Error { constructor (stato, testo) { super(testo); this.stato = stato } }
const no = (stato, testo) => { throw new Errore(stato, testo) }

// ── la squadra (Marco, 28-11: «le cose da squadra, con più alti e più bassi, con visualizzazioni diverse») ──────────────
// Il cliente alpha è il titolare e vede tutto. Può invitare fino a 10 persone con un codice SQ-…, con due ruoli:
//   responsabile: tutto tranne i Conti (movimenti e listino); il Cervello lo legge ma lo cambia solo il titolare; assegna le task e
//     usa le card IA del lavoro;
//   collaboratore: solo le task e gli appuntamenti assegnati a lui, e i contatti dei clienti (nome e telefono). Niente soldi,
//   niente note, preventivi o file, niente IA.
// Il filtro lo fa il server: al collaboratore i dati degli altri non arrivano proprio, e quello che rimanda si fonde con il resto
// senza poter toccare le parti che non vede.
// le note: chi l'ha scritta la vede sempre; «squadra» la vedono tutti, un id la vede quella persona, «titolare» il titolare;
// «privata» solo chi l'ha scritta. Le note di prima (senza «condivisa») le vedono titolare e responsabili, come prima.
export function notaVisibile (n, ruolo, mid) {
  const autore = n?.da ?? null, io = ruolo === 'titolare' ? null : mid
  if (autore === io) return true
  const k = n?.condivisa
  if (k === 'squadra') return true
  if (k === 'privata') return false
  if (k == null) return ruolo !== 'collaboratore'
  if (ruolo === 'titolare') return true // il titolare vede le note condivise con lui o fra le persone della sua squadra
  return k === mid
}
export function vistaPer (dati, ruolo, mid) {
  const d = dati ?? {}
  const note = (d.note ?? []).filter(n => notaVisibile(n, ruolo, mid))
  if (ruolo === 'titolare') return { ...d, note }
  const { tema, tuo, tuo2, luci, ...comune } = d
  if (ruolo === 'responsabile') { const { movimenti, listino, banca, ...r } = comune; return { ...r, note } }
  return {
    task: (d.task ?? []).filter(t => t.chi === mid),
    eventi: (d.eventi ?? []).filter(e => e.chi === mid),
    clienti: (d.clienti ?? []).map(c => ({ id: c.id, nome: c.nome, telefono: c.telefono ?? '' })),
    note
  }
}
// le note che uno non vede restano com'erano; quelle nuove portano il suo nome
function fondiNote (a, inviati, ruolo, mid) {
  const io = ruolo === 'titolare' ? null : mid
  const prima = a.note ?? []
  const nascoste = prima.filter(n => !notaVisibile(n, ruolo, mid))
  const viste = new Set(prima.filter(n => notaVisibile(n, ruolo, mid)).map(n => n.id))
  const nuove = (Array.isArray(inviati.note) ? inviati.note : []).filter(n => n && typeof n === 'object' && !nascoste.some(x => x.id === n.id))
    .map(n => viste.has(n.id) ? { ...n, da: prima.find(x => x.id === n.id).da } : { ...n, da: io })
  return [...nascoste, ...nuove]
}
export function fondi (attuale, inviati, ruolo, mid) {
  const a = attuale ?? {}
  if (ruolo === 'titolare') return { ...inviati, note: fondiNote(a, inviati, ruolo, mid) }
  if (ruolo === 'responsabile') {
    const n = { ...inviati }
    for (const k of ['movimenti', 'listino', 'banca', 'cervello', 'tema', 'tuo', 'tuo2', 'luci']) { if (k in a) n[k] = a[k]; else delete n[k] }
    n.note = fondiNote(a, inviati, ruolo, mid)
    return n
  }
  // collaboratore: cambia solo le sue task, i suoi appuntamenti e le note che vede (le nuove restano sue); tutto il resto resta com'era
  const mie = l => (Array.isArray(l) ? l : []).filter(x => x && typeof x === 'object').map(x => ({ ...x, chi: mid }))
  return { ...a, task: [...(a.task ?? []).filter(t => t.chi !== mid), ...mie(inviati.task)], eventi: [...(a.eventi ?? []).filter(e => e.chi !== mid), ...mie(inviati.eventi)], note: fondiNote(a, inviati, ruolo, mid) }
}

// collegamenti (facoltativo): Google, Telegram, Stripe e Cal.com di ogni cliente (collegamenti.mjs); nella prova nel browser non c'è
export function creaAlpha ({ kv, file, ia, ora = () => new Date(), pass: PASSI = PASS, numeri: NUMERI = NUMERI_INVITO, collegamenti = null, scarica = scaricatore(), tabelle = TABELLE_ALLOGGIATI, cifra = '' }) {
  const adesso = () => ora().getTime()
  // i dati degli ospiti: documenti cifrati nella tabella e dati scaduti cancellati da soli (bnb-sicurezza.mjs)
  const oggiIt = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Rome' }).format(ora())
  kv = kvProtetto(kv, creaCassaforte(cifra), oggiIt)
  const conOspiti = d => (d?.raccolte?.arrivi ?? []).some(a => a?.ospiti?.length)
  const chiE = c => c.assist ? IN_ASSISTENZA : c.membro ? `${c.membro.nome} (${c.membro.ruolo})` : `${c.nome} (titolare)`
  const segna = (c, cosa) => registra(kv, c.id, { chi: chiE(c), cosa }, ora())

  // ── i clienti ────────────────────────────────────────────────────────────────
  const cliente = id => kv.leggi('cli:' + id)
  const salvaCliente = c => kv.scrivi('cli:' + c.id, c)
  async function clienti () { return (await kv.lista('cli:')).map(x => x.v).sort((a, b) => (b.ultimo ?? b.creato).localeCompare(a.ultimo ?? a.creato)) }

  async function chiDalToken (token) {
    if (!token) no(401, 'Entra con la mail e il codice d\'invito.')
    const s = await kv.leggi('sess:' + await impronta(token))
    if (!s || s.scade < adesso()) no(401, 'L\'accesso è scaduto: rimetti la mail e il codice.')
    const c = await cliente(s.id)
    if (!c || c.stato === 'rimosso') no(401, 'Questo accesso non c\'è più. Chiedi a Marco.')
    // Marco in assistenza: vede come il titolare, finché il titolare tiene aperta l'assistenza
    if (s.assist) {
      if (!(Date.parse(c.assistenza?.fino ?? '') > adesso())) no(401, 'L\'assistenza è chiusa: il cliente la può riaprire da Profilo → «Fai entrare Marco».')
      Object.defineProperty(c, 'membro', { value: null, enumerable: false })
      Object.defineProperty(c, 'ruolo', { value: 'titolare', enumerable: false })
      Object.defineProperty(c, 'assist', { value: true, enumerable: false })
      return c
    }
    // chi sta usando lo spazio: il titolare o una persona della squadra (non si salva con il cliente)
    let membro = null
    if (s.membro) { membro = (c.squadra ?? []).find(x => x.id === s.membro); if (!membro) no(401, 'Il titolare ti ha tolto dalla squadra.') }
    Object.defineProperty(c, 'membro', { value: membro, enumerable: false })
    Object.defineProperty(c, 'ruolo', { value: membro ? membro.ruolo : 'titolare', enumerable: false })
    return c
  }
  const soloTitolare = c => { if (c.ruolo !== 'titolare') no(403, 'Questa parte la vede solo il titolare.') }
  const deveEssereAttivo = c => {
    if (c.stato === 'attesa') no(403, 'Marco non ha ancora approvato il tuo accesso.')
    if (c.stato === 'pausa') no(403, 'Il tuo accesso a Mirion Alpha è in pausa. Chiedi a Marco.')
    if (c.stato === 'rifiutato') no(403, 'Marco non ha approvato questo accesso.')
    if (c.membro?.stato === 'pausa') no(403, 'Il titolare ha messo in pausa il tuo accesso.')
  }
  async function segnaAccesso (c) {
    const t = adesso()
    if (!c.ultimo || t - Date.parse(c.ultimo) > ACCESSO_NUOVO) c.accessi = (c.accessi ?? 0) + 1
    c.ultimo = new Date(t).toISOString()
    if (c.membro) { const m = c.squadra.find(x => x.id === c.membro.id); if (m) { if (!m.ultimo || t - Date.parse(m.ultimo) > ACCESSO_NUOVO) m.accessi = (m.accessi ?? 0) + 1; m.ultimo = c.ultimo } }
    c.giorni = { ...(c.giorni ?? {}) }; const g = c.ultimo.slice(0, 10); c.giorni[g] = (c.giorni[g] ?? 0) + 1
    const tieni = Object.keys(c.giorni).sort().slice(-60); c.giorni = Object.fromEntries(tieni.map(k => [k, c.giorni[k]]))
    await salvaCliente(c)
  }
  const usoTutti = async (m = mese(ora())) => (await kv.leggi('uso-tutti:' + m)) ?? { richieste: 0, costo: 0 }
  const tetto = async () => (await kv.leggi('tetto'))?.dollari ?? TETTO
  const uso = async (id, m = mese(ora())) => (await kv.leggi(`uso:${id}:${m}`)) ?? { richieste: 0, input: 0, output: 0, cacheLetti: 0, cacheScritti: 0, costo: 0, carte: {}, giorni: {} }

  // ── i pass del volantino: al massimo 30 tentativi al minuto per tutti, e una pausa a ogni codice sbagliato ──────────
  async function passBuono (testo) {
    const k = 'pass-prove:' + ora().toISOString().slice(0, 16)
    const prove = ((await kv.leggi(k))?.n ?? 0) + 1
    await kv.scrivi(k, { n: prove })
    if (prove > 30) no(429, 'Troppi tentativi in questo minuto: riprova fra poco.')
    const pass = leggiPass(testo)
    if (pass?.numero != null && (NUMERI ?? NUMERI_INVITO).includes(pass.numero)) return pass // il numero scritto a mano sulla brochure
    const voce = pass?.n != null && (PASSI ?? PASS).find(x => x[0] === pass.n)
    if (!voce || !uguali(await pbkdf2(pass.piatto, voce[1], ITERAZIONI), voce[2])) {
      await new Promise(r => setTimeout(r, 400))
      no(404, 'Questo codice non torna. Controlla il codice stampato sul tuo volantino.')
    }
    return pass
  }

  // ── l'amministratore (la casella «Alpha» nel Mirion di Marco) ─────────────────
  // La prima volta Marco sceglie la sua parola d'accesso («reclama»): dopo, nessun altro può farlo. Si tiene solo l'impronta.
  const posti = creaPosti({ kv, ora, casuale, no })
  async function admin (token) {
    if (!token) no(401, 'Serve la parola d\'accesso di Alpha.')
    const s = await kv.leggi('adm:' + await impronta(token))
    if (!s || s.scade < adesso()) no(401, 'Rientra con la parola d\'accesso di Alpha.')
  }
  async function nuovaSessioneAdmin () {
    const token = casuale()
    await kv.scrivi('adm:' + await impronta(token), { scade: adesso() + SESSIONE_ADMIN })
    return { token }
  }

  // ── l'IA: le card ────────────────────────────────────────────────────────────
  // Una richiesta = un uso di una card = una chiamata a Haiku, con il limite del mese e il conto dei token per card.
  async function usaCarta (c, nome, input) {
    deveEssereAttivo(c)
    if (c.ruolo === 'collaboratore') no(403, 'Le card IA le usano il titolare e i responsabili.')
    if (c.ruolo !== 'titolare' && ['sollecita', 'riassumi-mese'].includes(nome)) no(403, 'Le card dei Conti le usa solo il titolare.')
    const pronta = richiestaCarta(String(nome ?? ''), input ?? {})
    if (!pronta) no(404, 'Questa card IA non c\'è.')
    if (pronta.vuota) no(400, 'Non c\'è niente da dare all\'IA.')
    if (JSON.stringify(input).length > 200_000) no(413, 'Troppi dati per una card.')
    const u = await uso(c.id)
    const limite = c.limite ?? LIMITE
    if (u.richieste >= limite) no(429, `Hai usato tutte le ${limite} richieste all'IA di questo mese. Il resto di Mirion funziona; l'IA riparte il mese prossimo, o chiedi a Marco.`)
    const tutti = await usoTutti()
    if (tutti.costo >= await tetto()) no(429, 'L\'IA di Mirion Alpha ha raggiunto il tetto di spesa del mese. Il resto di Mirion funziona; l\'IA riparte il mese prossimo, o chiedi a Marco.')
    const r = await ia(pronta.richiesta)
    if (r.stop_reason === 'refusal') no(422, 'L\'IA non ha voluto rispondere a questa richiesta.')
    if (r.stop_reason === 'max_tokens') no(422, 'La risposta dell\'IA era troppo lunga: prova con meno file.')
    const testo = (r.content ?? []).filter(b => b.type === 'text').map(b => b.text).join('')
    let risultato
    try { risultato = pronta.carta.controlla(JSON.parse(testo), input) } catch { no(502, 'L\'IA ha risposto in modo strano: riprova.') }
    const us = r.usage ?? {}
    const g = ora().toISOString().slice(8, 10)
    const carte = { ...(u.carte ?? {}) }; carte[nome] = (carte[nome] ?? 0) + 1
    const nuovo = {
      ...u, carte,
      richieste: u.richieste + 1,
      input: u.input + (us.input_tokens ?? 0),
      output: u.output + (us.output_tokens ?? 0),
      cacheLetti: u.cacheLetti + (us.cache_read_input_tokens ?? 0),
      cacheScritti: u.cacheScritti + (us.cache_creation_input_tokens ?? 0),
      costo: u.costo + costoStimato(us),
      giorni: { ...u.giorni, [g]: (u.giorni?.[g] ?? 0) + 1 }
    }
    await kv.scrivi(`uso:${c.id}:${mese(ora())}`, nuovo)
    const t2 = await usoTutti()
    await kv.scrivi('uso-tutti:' + mese(ora()), { richieste: t2.richieste + 1, costo: t2.costo + costoStimato(us) })
    return { risultato, usate: nuovo.richieste, limite }
  }

  // ── i file nello spazio Mirion del cliente ───────────────────────────────────
  const dentro = (c, p) => { const s = percorsoBuono(p); if (s == null) no(400, 'Percorso non valido.'); return s ? `${c.id}/${s}` : c.id }
  const fuori = (c, p) => p.slice(c.id.length + 1)
  async function spazioUsato (c) { return (await kv.leggi('spazio:' + c.id))?.byte ?? 0 }
  async function aggiungiSpazio (c, n) { const b = Math.max(0, (await spazioUsato(c)) + n); await kv.scrivi('spazio:' + c.id, { byte: b }); return b }

  // ── le rotte ─────────────────────────────────────────────────────────────────
  // richiesta = { metodo, percorso, query: URLSearchParams, token, corpo (JSON già letto o byte), intestazioni }
  async function gestisci (q) {
    const { metodo: m, percorso: p } = q
    const corpo = q.corpo ?? {}

    if (m === 'GET' && (p === '/' || p === '')) return { mirionAlpha: 'online' }

    // i posti Alpha e Beta, le prenotazioni e le richieste d'invito (posti.mjs)
    const daiPosti = await posti.gestisci(m, p, corpo, () => admin(q.token))
    if (daiPosti !== undefined) return daiPosti

    // Marco in assistenza guarda soltanto: qualsiasi altra rotta con il suo accesso si ferma qui
    if (q.token && !p.startsWith('/admin/') && !(p === '/esci' && m === 'POST')) {
      const s = await kv.leggi('sess:' + await impronta(q.token))
      if (s?.assist && !(m === 'GET' && LETTURE_ASSISTENZA.includes(p))) no(403, 'In assistenza guardi soltanto: le modifiche le fa il cliente.')
    }

    // il cliente entra con mail e codice d'invito. Con l'invito di Marco entra subito (Marco, 3-12-2026: installare a distanza in poco
    // tempo, l'invito l'ha già scelto lui); chi arriva dal pass del volantino resta «attesa» finché Marco non approva
    if (m === 'POST' && p === '/entra') {
      const mail = pulito(corpo.mail, 200).toLowerCase(); const codice = pulito(corpo.codice, 20).toUpperCase().replace(/\s/g, '')
      if (!mailBuona(mail) || !(/^(ALFA|SQ)-[A-Z0-9]{6}$/.test(codice) || leggiPass(codice))) no(400, 'Scrivi la tua mail e il codice d\'invito (ALFA-…, SQ-… o il pass del volantino).')
      if (codice.startsWith('SQ-')) { // una persona della squadra, invitata dal titolare
        const c = (await clienti()).find(x => x.stato !== 'rimosso' && (x.squadra ?? []).some(m => m.codice === codice && m.mail === mail))
        if (!c) { await new Promise(r => setTimeout(r, 400)); no(403, 'Mail o codice non tornano. Controlla il codice che ti ha dato il titolare.') }
        const m = c.squadra.find(x => x.codice === codice)
        if (m.stato === 'invitato') { m.stato = 'attivo'; m.entrato = ora().toISOString() }
        await salvaCliente(c)
        const token = casuale()
        await kv.scrivi('sess:' + await impronta(token), { id: c.id, membro: m.id, scade: adesso() + SESSIONE })
        return { token, stato: c.stato }
      }
      const cod = leggiPass(codice)?.codice ?? codice // il pass del volantino si può scrivere con o senza trattino e spazi
      const c = (await clienti()).find(x => x.codice === cod && x.mail === mail && x.stato !== 'rimosso')
      if (!c) { await new Promise(r => setTimeout(r, 400)); no(403, 'Mail o codice non tornano. Controlla il codice che ti ha dato Marco.') }
      if (c.stato === 'invitato') { c.stato = 'attivo'; c.chiesto = c.approvato = ora().toISOString() }
      await segnaAccesso(c)
      const token = casuale()
      await kv.scrivi('sess:' + await impronta(token), { id: c.id, scade: adesso() + SESSIONE })
      return { token, stato: c.stato }
    }

    // ── il pass del volantino (sito mirionsoftware.com/alpha): si controlla il codice, poi «Attiva il mio pass» ──────────
    // Il pass attivato diventa la richiesta d'accesso: compare nella casella Alpha di Marco fra «Chiede di entrare», con il
    // numero del volantino. Il cliente poi entra nella web app con la sua mail e lo stesso codice, quando Marco lo approva.
    if (m === 'POST' && (p === '/pass/controlla' || p === '/pass/attiva')) {
      const pass = await passBuono(corpo.codice)
      const prova = pass.n != null && PASS_PROVA.includes(pass.n) // il pass di prova non si consuma mai
      const gia = prova ? null : await kv.leggi('pass:' + pass.chiave)
      const numero = pass.numero ?? pass.n
      if (p === '/pass/controlla') return { valido: true, numero, attivo: !!gia }
      if (gia) no(409, 'Questo pass è già attivo. Entra in Mirion Alpha con la mail che hai scritto e questo codice.')
      const mail = pulito(corpo.mail, 200).toLowerCase(), nome = pulito(corpo.nome, 80)
      if (!nome) no(400, 'Scrivi il tuo nome.')
      if (!mailBuona(mail)) no(400, 'Scrivi una mail valida.')
      if (corpo.consenso !== true) no(400, 'Serve il consenso per ricontattarti.')
      if ((await clienti()).some(c => c.mail === mail && c.stato !== 'rimosso')) no(409, 'Questa mail ha già un accesso a Mirion Alpha.')
      const quando = ora().toISOString()
      const c = {
        id: casuale(9), nome, azienda: pulito(corpo.azienda, 80), mail, telefono: pulito(corpo.telefono, 20), lavoro: pulito(corpo.lavoro, 200),
        codice: pass.codice, stato: 'attesa', creato: quando, chiesto: quando, accessi: 0, limite: LIMITE,
        da: prova ? 'prova' : pass.numero != null ? 'brochure' : 'biglietto', volantino: numero, consenso: quando
      }
      if (!prova) await kv.scrivi('pass:' + pass.chiave, { cliente: c.id, quando })
      await salvaCliente(c)
      return { ok: true, stato: 'attesa', numero }
    }

    if (p === '/io' && m === 'GET') {
      const c = await chiDalToken(q.token)
      const assistenza = Date.parse(c.assistenza?.fino ?? '') > adesso() ? c.assistenza.fino : null
      if (c.assist) return { stato: c.stato, nome: c.nome, azienda: c.azienda ?? '', mail: c.mail, ruolo: 'titolare', io: null, titolare: c.nome, squadra: [], limite: c.limite ?? LIMITE, usate: 0, spazio: 0, spazioMax: SPAZIO, collegamenti: false, assistenza, inAssistenza: true }
      await segnaAccesso(c)
      const u = await uso(c.id)
      const squadra = (c.squadra ?? []).filter(m => m.stato !== 'rimosso')
      return {
        stato: c.membro?.stato === 'pausa' ? 'pausa' : c.stato, nome: c.membro?.nome ?? c.nome, azienda: c.azienda ?? '', mail: c.membro?.mail ?? c.mail,
        ruolo: c.ruolo, io: c.membro?.id ?? null, titolare: c.nome,
        squadra: c.ruolo === 'titolare' ? squadra : squadra.map(m => ({ id: m.id, nome: m.nome, ruolo: m.ruolo })),
        limite: c.limite ?? LIMITE, usate: u.richieste, spazio: await spazioUsato(c), spazioMax: SPAZIO,
        collegamenti: Boolean(collegamenti) && c.ruolo === 'titolare',
        assistenza: c.ruolo === 'titolare' ? assistenza : null
      }
    }
    if (p === '/esci' && m === 'POST') { if (q.token) await kv.togli('sess:' + await impronta(q.token)); return { ok: true } }

    if (p === '/dati') {
      const c = await chiDalToken(q.token); deveEssereAttivo(c)
      const d = (await kv.leggi('dati:' + c.id)) ?? { dati: null, versione: 0 }
      const vista = () => ({ ...d, dati: d.dati && (c.assist ? senzaDocumenti(d.dati) : vistaPer(d.dati, c.ruolo, c.membro?.id)) })
      if (conOspiti(d.dati)) await segna(c, m === 'GET' ? (c.assist ? 'guarda i dati, senza i documenti' : 'apre i dati') : 'cambia i dati')
      if (m === 'GET') return vista()
      if (m === 'PUT') {
        if (typeof corpo.dati !== 'object' || corpo.dati === null) no(400, 'Dati non validi.')
        if (JSON.stringify(corpo.dati).length > MAX_DATI) no(413, 'I dati sono troppi per l\'alpha.')
        if (corpo.versione !== d.versione) return { conflitto: true, ...vista() }
        const n = { dati: fondi(d.dati, corpo.dati, c.ruolo, c.membro?.id), versione: d.versione + 1, salvato: ora().toISOString() }
        await kv.scrivi('dati:' + c.id, n)
        return { versione: n.versione }
      }
    }

    // ── B&B, affittacamere, case vacanza (bnb.mjs): i calendari dei portali dentro le prenotazioni, e il calendario di Mirion ──
    // Il link del calendario di Mirion lo leggono i portali senza entrare: ha una chiave lunga e casuale, e dice solo «Occupato».
    const cal = /^\/bnb\/cal\/([A-Za-z0-9_-]{20,60})\.ics$/.exec(p)
    if (p.startsWith('/bnb/cal/') && m === 'GET') {
      const u = cal && await kv.leggi('ical:' + cal[1]); const c = u && await cliente(u.cliente)
      if (!c || !['attivo'].includes(c.stato)) no(404, 'Questo calendario non c\'è più.')
      const d = (await kv.leggi('dati:' + c.id))?.dati
      const al = (d?.raccolte?.alloggi ?? []).find(a => a.id === u.alloggio)
      if (!al) no(404, 'Questo calendario non c\'è più.')
      return { file: { byte: enc.encode(scriviIcal({ alloggio: al, arrivi: d.raccolte.arrivi, ora: ora(), pulizie: Boolean(u.pulizie) })), tipo: 'text/calendar; charset=utf-8' } }
    }
    // il modulo dell'ospite (pezzo 2): pagina pubblica con una chiave lunga e casuale per prenotazione; l'ospite non vede mai i dati
    // già mandati, e il link smette di funzionare il giorno dopo la partenza
    const osp = /^\/bnb\/ospite\/([A-Za-z0-9_-]{20,60})$/.exec(p)
    if (p.startsWith('/bnb/ospite/')) {
      const u = osp && await kv.leggi('mod:' + osp[1]); const c = u && await cliente(u.cliente)
      const d = c && c.stato === 'attivo' ? await kv.leggi('dati:' + c.id) : null
      const a = (d?.dati?.raccolte?.arrivi ?? []).find(x => x.id === u.arrivo)
      if (!a || a.stato === 'cancellata' || !u || u.scade < ora().toISOString().slice(0, 10)) no(404, 'Questo link non è più valido: chiedi un link nuovo a chi ti ospita.')
      const cerv = d.dati.cervello ?? {}
      const al = (d.dati.raccolte?.alloggi ?? []).find(x => x.nome === a.alloggio)
      if (m === 'GET') return { struttura: cerv.attivita || c.azienda || c.nome, host: c.nome, mailHost: c.mail, alloggio: a.alloggio, comune: al?.comune ?? '', cin: al?.cin ?? '', arrivo: a.arrivo, partenza: a.partenza, persone: a.persone ?? null, mandato: Boolean(a.modulo?.ricevuto) }
      if (m === 'POST') {
        if ((u.invii ?? 0) >= 10) no(429, 'Hai già mandato il modulo più volte: scrivi a chi ti ospita.')
        const r = leggiModulo(corpo, { arrivo: a.arrivo })
        if (r.errori.length) return { errori: r.errori }
        const quando = ora().toISOString()
        a.ospiti = r.ospiti.map(o => ({ ...o, id: casuale(5) })); a.gruppo = r.gruppo; a.persone = r.ospiti.length
        if (!a.lingua && ['it', 'en'].includes(corpo?.lingua)) a.lingua = corpo.lingua // la lingua del modulo vale per i messaggi dopo (pezzo 4)
        if (/^Ospite |^Chiuso su /.test(a.ospite ?? '')) a.ospite = `${r.ospiti[0].nome} ${r.ospiti[0].cognome}`
        a.modulo = { ...(a.modulo ?? {}), ricevuto: quando, informativa: quando }
        a.schedina = { stato: 'da controllare' }
        await kv.scrivi('dati:' + c.id, { ...d, versione: d.versione + 1, salvato: quando })
        await kv.scrivi('mod:' + osp[1], { ...u, invii: (u.invii ?? 0) + 1 })
        await registra(kv, c.id, { chi: 'l\'ospite, dal modulo', cosa: `manda i dati per ${a.alloggio} (${a.arrivo})` }, ora())
        return { ok: true }
      }
    }
    if (p.startsWith('/bnb/')) {
      const c = await chiDalToken(q.token); deveEssereAttivo(c)
      if (c.ruolo === 'collaboratore') no(403, 'I calendari li gestiscono il titolare e i responsabili.')
      if (p === '/bnb/ross1000' && m === 'POST') { // il file del mese per l'ISTAT del Piemonte (Ross1000 → Importazione file): lo carica l'host
        if (c.ruolo !== 'titolare') no(403, 'Il file per l\'ISTAT lo prepara il titolare.')
        const mese = /^\d{4}-\d{2}$/.test(corpo.mese ?? '') ? corpo.mese : no(400, 'Quale mese?')
        const d = await kv.leggi('dati:' + c.id)
        const r = ross1000(d?.dati, mese, [d?.dati?.bnb?.codici ?? {}, tabelle])
        if (r.righe.length) await segna(c, `prepara il file ISTAT di ${mese}`)
        return { file: r.testo, righe: r.righe.length, mancano: r.mancano.length ? [{ id: 'ross', ospite: 'ISTAT', mancano: r.mancano }] : [], senzaModulo: r.senzaModulo, daChiedere: r.daChiedere }
      }
      if (p === '/bnb/registro' && m === 'GET') { // chi ha guardato e cambiato i dati degli ospiti: lo vede solo il titolare
        if (c.ruolo !== 'titolare') no(403, 'Il registro lo vede solo il titolare.')
        return { voci: ((await kv.leggi('registro:' + c.id))?.voci ?? []).slice().reverse() }
      }
      if (p === '/bnb/sincronizza' && m === 'POST') {
        const d = await kv.leggi('dati:' + c.id)
        if (!d?.dati) no(400, 'Prima aggiungi gli alloggi.')
        const adesso = ora(); const oggi = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Rome' }).format(adesso) // il giorno in Italia
        const r = await sincronizza(d.dati, { scarica, oggi, ora: adesso.toISOString(), nuovoId: () => casuale(6) })
        if (JSON.stringify(r.dati).length > MAX_DATI) no(413, 'I dati sono troppi per l\'alpha.')
        const n = { dati: r.dati, versione: d.versione + 1, salvato: adesso.toISOString() }
        await kv.scrivi('dati:' + c.id, n)
        const breve = x => ({ id: x.id, ospite: x.ospite, alloggio: x.alloggio, arrivo: x.arrivo, partenza: x.partenza, fonte: x.fonte })
        const z = r.resoconto
        return { versione: n.versione, calendari: z.calendari, nuove: z.nuove.map(breve), cambiate: z.cambiate.map(breve), cancellate: z.cancellate.map(breve), errori: z.errori, doppie: z.doppie }
      }
      if (p === '/bnb/modulo' && m === 'POST') { // il link del modulo per l'ospite di una prenotazione
        const d = await kv.leggi('dati:' + c.id)
        const a = (d?.dati?.raccolte?.arrivi ?? []).find(x => x.id === pulito(corpo.arrivo, 40))
        if (!a || a.tipo === 'blocco' || a.stato === 'cancellata') no(404, 'Questa prenotazione non c\'è.')
        const k = 'modout:' + c.id + ':' + a.id
        let chiave = (await kv.leggi(k))?.chiave
        const scade = new Date(Date.parse(a.partenza + 'T12:00:00Z') + 86400_000).toISOString().slice(0, 10)
        if (!chiave) { chiave = casuale(24); await kv.scrivi(k, { chiave }) }
        const u = (await kv.leggi('mod:' + chiave)) ?? { cliente: c.id, arrivo: a.id }
        await kv.scrivi('mod:' + chiave, { ...u, scade })
        return { chiave }
      }
      if (p === '/bnb/schedine' && m === 'POST') { // il file per Alloggiati Web: lo carica l'host, Mirion non manda niente
        const d = await kv.leggi('dati:' + c.id)
        const ids = Array.isArray(corpo.ids) ? corpo.ids.map(x => pulito(x, 40)) : []
        const tab = [d?.dati?.bnb?.codici ?? {}, tabelle]
        const alloggi = d?.dati?.raccolte?.alloggi ?? []
        // «Gestione appartamenti» del portale: basta un ID appartamento scritto perché il file diventi il File Unico
        const fileUnico = alloggi.some(x => x?.idAlloggiati) || Object.keys(d?.dati?.bnb?.codici?.appartamento ?? {}).length > 0
        const fuori = [], pronte = []
        let righe = 0
        const oggiIt = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Rome' }).format(ora()) // il giorno in Italia
        for (const a of (d?.dati?.raccolte?.arrivi ?? []).filter(x => ids.includes(x.id))) {
          const s = schedina(a, tab, { fileUnico, idAppartamento: alloggi.find(x => x.nome === a.alloggio)?.idAlloggiati ?? '' })
          if (s.mancano.length) fuori.push({ id: a.id, ospite: a.ospite, mancano: s.mancano })
          else if (righe + s.righe.length > 1000) break // il portale vuole al massimo 1000 righe per file
          else { righe += s.righe.length; pronte.push({ id: a.id, ospite: a.ospite, testo: s.testo, quando: quandoCaricare(a.arrivo, oggiIt) }) }
        }
        if (pronte.length) {
          await segna(c, `prepara il file per Alloggiati Web (${pronte.length})`)
          const quando = ora().toISOString()
          for (const a of d.dati.raccolte.arrivi) if (pronte.some(x => x.id === a.id)) a.schedina = { ...(a.schedina ?? {}), stato: 'pronta', preparata: quando }
          await kv.scrivi('dati:' + c.id, { ...d, versione: d.versione + 1, salvato: quando })
        }
        return { file: pronte.map(x => x.testo).join('\r\n'), pronte: pronte.map(x => x.id), mancano: fuori, presto: pronte.filter(x => x.quando === 'presto').map(x => x.ospite), tardi: pronte.filter(x => x.quando === 'tardi').map(x => x.ospite) }
      }
      if (p === '/bnb/uscita' && m === 'POST') { // il link del calendario di Mirion per un alloggio (rigenera: il vecchio smette di funzionare)
        const aid = pulito(corpo.alloggio, 40); if (!aid) no(400, 'Quale alloggio?')
        const pulizie = corpo.per === 'pulizie' // il calendario per la ditta delle pulizie: un altro link, con quante persone arrivano
        const k = (pulizie ? 'icalpul:' : 'icalout:') + c.id + ':' + aid
        let chiave = (await kv.leggi(k))?.chiave
        if (chiave && corpo.rigenera === true) { await kv.togli('ical:' + chiave); chiave = null }
        if (!chiave) { chiave = casuale(24); await kv.scrivi('ical:' + chiave, { cliente: c.id, alloggio: aid, ...(pulizie ? { pulizie: true } : {}) }); await kv.scrivi(k, { chiave }) }
        return { percorso: `/bnb/cal/${chiave}.ics` }
      }
    }

    // la prova: dati inventati nel browser, le card IA qui con la chiave vera e i consumi sotto «prova»
    if (p === '/prova/ia' && m === 'POST') {
      const kg = 'prova-giorno:' + ora().toISOString().slice(0, 10)
      const n = (await kv.leggi(kg))?.n ?? 0
      if (n >= PROVA_GIORNO) no(429, 'La prova ha usato tutte le richieste all\'IA di oggi: riparte domani.')
      const r = await usaCarta({ id: 'prova', ruolo: 'titolare', stato: 'attivo', limite: PROVA_MESE }, corpo?.carta, corpo?.input)
      await kv.scrivi(kg, { n: n + 1 })
      return r
    }
    if (p === '/ia' && m === 'POST') return usaCarta(await chiDalToken(q.token), corpo.carta, corpo.input)

    // i collegamenti del cliente (Google, Telegram, Stripe, Cal.com): li fa collegamenti.mjs, solo per il titolare
    if (p === '/collegamenti' || p.startsWith('/collegamenti/')) {
      const c = await chiDalToken(q.token); deveEssereAttivo(c)
      if (!collegamenti) no(503, 'Qui i collegamenti agli account veri non ci sono: arrivano con Mirion Alpha vera.')
      return collegamenti.gestisci(c, { metodo: m, percorso: p, query: q.query, corpo })
    }

    if (p.startsWith('/file')) {
      const c = await chiDalToken(q.token); deveEssereAttivo(c)
      // il collaboratore tocca solo gli allegati delle note (cartella «Note/<id della nota>/»)
      if (c.ruolo === 'collaboratore') { const pc = q.query.get('percorso') ?? ''; if (!['/file/carica', '/file/scarica'].includes(p) || !/^Note\/[A-Za-z0-9]+\/[^/]+$/.test(pc)) no(403, 'I file li vedono il titolare e i responsabili.') }
      if (p === '/file' && m === 'GET') {
        const cart = dentro(c, q.query.get('cartella') ?? '')
        const voci = await file.elenca(cart)
        return { cartella: fuori(c, cart + '/').replace(/\/$/, ''), voci: voci.filter(v => v.nome !== '.cartella'), spazio: await spazioUsato(c), spazioMax: SPAZIO }
      }
      if (p === '/file/carica' && m === 'POST') {
        const dove = dentro(c, q.query.get('percorso'))
        const byte = q.corpo
        if (!(byte instanceof Uint8Array)) no(400, 'Manca il file.')
        if (byte.length > MAX_FILE) no(413, 'Il file supera 10 MB.')
        if ((await spazioUsato(c)) + byte.length > SPAZIO) no(413, 'Lo spazio dell\'alpha (200 MB) è pieno.')
        await file.carica(dove, byte, q.intestazioni?.['content-type'] || 'application/octet-stream')
        return { ok: true, spazio: await aggiungiSpazio(c, byte.length) }
      }
      if (p === '/file/scarica' && m === 'GET') { try { return { file: await file.scarica(dentro(c, q.query.get('percorso'))) } } catch (e) { if (e?.stato === 404) no(404, 'Il file non c\'è più.'); throw e } }
      if (p === '/file/cartella' && m === 'POST') { await file.carica(dentro(c, corpo.percorso) + '/.cartella', new Uint8Array(0), 'text/plain'); return { ok: true } }
      if (p === '/file/sposta' && m === 'POST') {
        const da = dentro(c, corpo.da), a = dentro(c, corpo.a)
        if (da === c.id || a === c.id) no(400, 'Percorso non valido.')
        await file.sposta(da, a)
        return { ok: true }
      }
      if (p === '/file/elimina' && m === 'POST') {
        const tolti = await file.togli(dentro(c, corpo.percorso))
        return { ok: true, spazio: await aggiungiSpazio(c, -tolti) }
      }
    }

    // ── l'assistenza a distanza: il titolare fa entrare Marco per 24 ore, in sola lettura; la chiude quando vuole ──
    if (p.startsWith('/assistenza/') && m === 'POST') {
      const c = await chiDalToken(q.token); deveEssereAttivo(c); soloTitolare(c)
      if (p === '/assistenza/apri') {
        const fino = new Date(adesso() + ASSISTENZA).toISOString()
        c.assistenza = { da: ora().toISOString(), fino }; await salvaCliente(c)
        await segna(c, `fa entrare Marco in assistenza fino a ${oraIt(fino)}`)
        return { fino }
      }
      if (p === '/assistenza/chiudi') {
        delete c.assistenza; await salvaCliente(c)
        for (const s of await kv.lista('sess:')) if (s.v.id === c.id && s.v.assist) await kv.togli(s.k)
        await segna(c, 'chiude l\'assistenza a Marco')
        return { ok: true }
      }
    }

    // ── la squadra: la gestisce solo il titolare ──
    if (p.startsWith('/squadra/') && m === 'POST') {
      const c = await chiDalToken(q.token); deveEssereAttivo(c); soloTitolare(c)
      c.squadra = (c.squadra ?? []).filter(x => x.stato !== 'rimosso')
      if (p === '/squadra/invito') {
        const mail = pulito(corpo.mail, 200).toLowerCase(), nome = pulito(corpo.nome, 80), ruolo = corpo.ruolo
        if (!nome) no(400, 'Scrivi il nome della persona.')
        if (!mailBuona(mail)) no(400, 'Scrivi una mail valida.')
        if (!RUOLI.includes(ruolo)) no(400, 'Scegli il ruolo: responsabile o collaboratore.')
        if (mail === c.mail || c.squadra.some(x => x.mail === mail)) no(409, 'Questa persona è già nella squadra.')
        if (c.squadra.length >= MAX_SQUADRA) no(409, `Nell'alpha la squadra arriva a ${MAX_SQUADRA} persone.`)
        const membro = { id: casuale(6), nome, mail, ruolo, codice: codiceInvito('SQ-'), stato: 'invitato', creato: ora().toISOString(), accessi: 0 }
        c.squadra.push(membro); await salvaCliente(c)
        return { membro }
      }
      const x = c.squadra.find(y => y.id === String(corpo.id ?? '')); if (!x) no(404, 'Persona non trovata.')
      if (p === '/squadra/ruolo') { if (!RUOLI.includes(corpo.ruolo)) no(400, 'Ruolo non valido.'); x.ruolo = corpo.ruolo; await salvaCliente(c); return { ok: true } }
      if (p === '/squadra/stato') {
        if (!['attivo', 'pausa', 'rimosso'].includes(corpo.stato)) no(400, 'Stato non valido.')
        if (corpo.stato === 'rimosso') { c.squadra = c.squadra.filter(y => y.id !== x.id); for (const s of await kv.lista('sess:')) if (s.v.membro === x.id) await kv.togli(s.k) } else x.stato = corpo.stato
        await salvaCliente(c); return { ok: true }
      }
    }

    // ── amministratore ──
    if (p === '/admin/stato' && m === 'GET') return { reclamato: Boolean(await kv.leggi('admin')) }
    if (p === '/admin/reclama' && m === 'POST') {
      if (await kv.leggi('admin')) no(409, 'La parola d\'accesso di Alpha è già stata scelta.')
      const parola = String(corpo.parola ?? '')
      if (parola.length < 10) no(400, 'Scegli una parola d\'accesso di almeno 10 caratteri.')
      const sale = casuale(16)
      await kv.scrivi('admin', { sale, hash: await pbkdf2(parola, sale), creato: ora().toISOString() })
      return nuovaSessioneAdmin()
    }
    if (p === '/admin/entra' && m === 'POST') {
      const a = await kv.leggi('admin'); if (!a) no(409, 'Prima scegli la parola d\'accesso.')
      if (!uguali(await pbkdf2(String(corpo.parola ?? ''), a.sale), a.hash)) { await new Promise(r => setTimeout(r, 600)); no(403, 'Parola d\'accesso sbagliata.') }
      return nuovaSessioneAdmin()
    }
    if (p.startsWith('/admin/')) {
      await admin(q.token)
      // il semaforo dei clienti B&B attivi (salute.mjs): solo numeri e frasi, niente dati degli ospiti
      const salute = async c => {
        if (c.stato !== 'attivo') return null
        const d = (await kv.leggi('dati:' + c.id))?.dati
        if (d?.cervello?.settore !== 'bnb') return null
        return saluteBnb(d, c, new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Rome' }).format(ora()))
      }
      if (p === '/admin/clienti' && m === 'GET') {
        const ms = q.query.get('mese') || mese(ora())
        const lista = await clienti()
        return {
          mese: ms, modello: MODELLO, carte: Object.fromEntries(Object.entries(CARTE).map(([k, v]) => [k, v.nome])),
          tetto: await tetto(), usoTutti: await usoTutti(ms), apps: collegamenti?.apps() ?? null,
          clienti: await Promise.all(lista.filter(c => c.stato !== 'rimosso').map(async c => ({ ...c, limite: c.limite ?? LIMITE, uso: await uso(c.id, ms), spazio: await spazioUsato(c), collegati: collegamenti ? await collegamenti.riassunto(c.id) : [], salute: await salute(c) })))
        }
      }
      if (p === '/admin/invito' && m === 'POST') {
        const mail = pulito(corpo.mail, 200).toLowerCase(), nome = pulito(corpo.nome, 80)
        if (!nome) no(400, 'Scrivi il nome del cliente.')
        if (!mailBuona(mail)) no(400, 'Scrivi una mail valida.')
        if ((await clienti()).some(c => c.mail === mail && c.stato !== 'rimosso')) no(409, 'Questa mail ha già un invito.')
        const settore = ['bnb'].includes(corpo.settore) ? corpo.settore : null
        const c = { id: casuale(9), nome, azienda: pulito(corpo.azienda, 80), mail, codice: codiceInvito(), stato: 'invitato', creato: ora().toISOString(), accessi: 0, limite: LIMITE, ...(settore ? { settore } : {}) }
        await salvaCliente(c)
        // pezzo 6 del B&B: chi è invitato come B&B trova Mirion già vestita per il B&B (Prenotazioni, Incassi, l'avvio guidato)
        if (settore === 'bnb' && !(await kv.leggi('dati:' + c.id))) {
          await kv.scrivi('dati:' + c.id, { versione: 1, salvato: ora().toISOString(), dati: { task: [], eventi: [], clienti: [], movimenti: [], note: [], preventivi: [], listino: '', tema: 'sito', luci: 'morbide', cervello: { versione: 2, settore: 'bnb', attivita: c.azienda || c.nome }, raccolte: { alloggi: [], arrivi: [] }, bnb: { avvio: { iniziato: ora().toISOString() } } } })
        }
        return { cliente: c }
      }
      if (p === '/admin/stato' && m === 'POST') {
        const c = await cliente(String(corpo.id ?? '')); if (!c) no(404, 'Cliente non trovato.')
        const stato = corpo.stato
        if (!['attivo', 'pausa', 'rifiutato', 'rimosso'].includes(stato)) no(400, 'Stato non valido.')
        c.stato = stato; c[stato === 'attivo' ? 'approvato' : 'cambiato'] = ora().toISOString()
        await salvaCliente(c)
        if (stato === 'rimosso') { // via le sessioni: al prossimo giro il cliente è fuori. I suoi dati restano finché non si cancellano
          for (const s of await kv.lista('sess:')) if (s.v.id === c.id) await kv.togli(s.k)
        }
        return { ok: true }
      }
      // entrare in assistenza: solo se il cliente l'ha aperta. Un accesso a parte, in sola lettura, che dura al massimo 2 ore
      if (p === '/admin/assistenza' && m === 'POST') {
        const c = await cliente(String(corpo.id ?? '')); if (!c) no(404, 'Cliente non trovato.')
        if (c.stato !== 'attivo') no(409, 'Questo cliente non è attivo.')
        const fino = Date.parse(c.assistenza?.fino ?? '')
        if (!(fino > adesso())) no(403, `${c.nome} non ti ha aperto l'assistenza: gli basta Profilo → «Fai entrare Marco».`)
        const token = casuale()
        await kv.scrivi('sess:' + await impronta(token), { id: c.id, assist: true, scade: Math.min(fino, adesso() + SESSIONE_ASSISTENZA) })
        await registra(kv, c.id, { chi: IN_ASSISTENZA, cosa: 'entra a guardare (sola lettura, senza documenti)' }, ora())
        return { token, fino: c.assistenza.fino }
      }
      if (p === '/admin/limite' && m === 'POST') {
        const c = await cliente(String(corpo.id ?? '')); if (!c) no(404, 'Cliente non trovato.')
        const n = Math.round(Number(corpo.limite))
        if (!(n >= 0 && n <= 100_000)) no(400, 'Limite non valido.')
        c.limite = n; await salvaCliente(c)
        return { ok: true }
      }
      if (p === '/admin/tetto' && m === 'POST') {
        const n = Math.round(Number(corpo.dollari) * 100) / 100
        if (!(n >= 0 && n <= 10_000)) no(400, 'Tetto non valido.')
        await kv.scrivi('tetto', { dollari: n, cambiato: ora().toISOString() })
        return { ok: true, tetto: n }
      }
      // cancella davvero i dati e i file di un cliente rimosso (diritto all'oblio, documento privacy di Sava)
      if (p === '/admin/cancella' && m === 'POST') {
        const c = await cliente(String(corpo.id ?? '')); if (!c) no(404, 'Cliente non trovato.')
        if (c.stato !== 'rimosso') no(409, 'Prima rimuovi il cliente.')
        await file.togli(c.id)
        for (const k of ['dati:' + c.id, 'spazio:' + c.id, 'cli:' + c.id, 'registro:' + c.id]) await kv.togli(k)
        await collegamenti?.cancella(c.id)
        for (const u of await kv.lista(`uso:${c.id}:`)) await kv.togli(u.k)
        for (const u of [...await kv.lista(`icalout:${c.id}:`), ...await kv.lista(`icalpul:${c.id}:`)]) { await kv.togli('ical:' + u.v.chiave); await kv.togli(u.k) }
        for (const u of await kv.lista(`modout:${c.id}:`)) { await kv.togli('mod:' + u.v.chiave); await kv.togli(u.k) }
        return { ok: true }
      }
    }
    no(404, 'Non c\'è.')
  }

  return {
    async risposta (q) {
      try { return { stato: 200, corpo: await gestisci(q) } } catch (e) {
        if (e instanceof Errore || (typeof e?.stato === 'number' && e.stato >= 400 && e.stato < 600)) return { stato: e.stato, corpo: { errore: e.message } }
        console.error(e)
        const testo = e?.status === 529 || e?.status === 429 ? 'L\'IA è molto occupata in questo momento: riprova fra poco.' : 'Qualcosa non è andato: riprova fra poco.'
        return { stato: 500, corpo: { errore: testo } }
      }
    }
  }
}
