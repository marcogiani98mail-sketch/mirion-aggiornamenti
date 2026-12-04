// Il lavoro di Sava uguale su computer e tablet (Marco, 3-12-2026: «mettici un accesso per Sava sulla demo così che computer e tablet
// si aggiornino in base ai dati, non accavallare i dati»; «non deve perdere i file»).
// - Tutto resta salvato anche sul dispositivo, come prima: senza rete si lavora lo stesso e si manda appena torna.
// - Con «Entra» (la parola d'accesso di Sava) le cose segnate vanno sul server (sava/server) e arrivano sugli altri suoi dispositivi.
// - Ogni cosa va per conto suo (una struttura, un profilo, un'idea, un contatto aggiunto): due dispositivi che cambiano cose diverse non
//   si toccano. Sulla stessa cosa resta la modifica più recente. Al primo accesso tutto quello che c'è già sul dispositivo si unisce,
//   e per le cose segnate su tutti e due vince quella con la data più recente.
// - «Salva una copia» scarica un file con tutto quello che c'è su questo dispositivo; «Rimetti una copia» lo riunisce senza cancellare.
// 4-12: i giri e il gestionale dei segnalatori sono due pagine; ognuna tiene il suo segno di dove è arrivata, la parola d'accesso è una sola
const NOME = globalThis.SINCRO_NOME ?? 'giri'
const MEMO = NOME === 'giri' ? 'mirion-demo:sincro' : 'mirion-demo:sincro-' + NOME
const ALTRE = ['mirion-demo:sincro', 'mirion-demo:sincro-segnalatori'].filter(k => k !== MEMO)
const CONFIG = 'https://marcogiani98mail-sketch.github.io/mirion-aggiornamenti/sava/config.json'
const OGNI = 30_000
const PEZZO = 400

const parti = new Map() // lettera → { leggi(): {id: valore}, metti(id, valore|null), salva(), daCopia(dati) → {id: valore} }
let S = { token: null, chi: null, cursore: null, vista: null, sporche: {}, ultima: null }
try { S = { ...S, ...(JSON.parse(localStorage.getItem(MEMO)) ?? {}) } } catch {}
if (!S.token) for (const k of ALTRE) { try { const o = JSON.parse(localStorage.getItem(k)); if (o?.token) { S.token = o.token; S.chi = o.chi; S.cursore = null; break } } catch {} }
// solo le cose di questa pagina: quelle delle altre pagine non si toccano mai (e non si tolgono dal server)
const mia = k => parti.has(k.slice(0, k.indexOf(':')))
const salvaS = () => { try { localStorage.setItem(MEMO, JSON.stringify(S)) } catch {} }
let API = null
let STATO = '' // '', 'invio', 'ok', 'errore', 'offline'
let MESSAGGIO = ''
let inCorso = false
let timer = null
let ridisegna = () => {}
let H = null
let RIMANDATO = false
// mentre Sava scrive (una nota, un nome) la pagina non si ridisegna: lo fa appena esce dalla casella
const scrive = () => { const a = document.activeElement; return a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) && !a.closest('.sincro') }
function tutto () { if (scrive()) { RIMANDATO = true; return } RIMANDATO = false; ridisegna() }
function soloBarra () { if (!H) return; for (const e of document.querySelectorAll('section.sincro')) e.replaceWith(barra(H)) }

// l'ora di una cosa, quando non si sa quando è stata cambiata: la sua data «quando» (a mezzogiorno), se no la più vecchia possibile
export const tempoDi = v => { const d = Date.parse((v?.quando ?? '') + 'T12:00'); return Number.isFinite(d) ? d : 1 }

function istantanea () {
  const m = {}
  for (const [p, parte] of parti) for (const [id, v] of Object.entries(parte.leggi())) if (v != null) m[p + ':' + id] = JSON.stringify(v)
  return m
}

export function registra (lettera, parte) { parti.set(lettera, parte) }
// è entrata Sava (con la sua parola d'accesso): solo allora si vedono le cose sue, come gli scalini da capo area (Marco, 4-12)
export const dentro = () => !!S.token
// per chi ha bisogno di chiedere qualcosa al server con l'accesso di Sava (i segnalatori: quante volte è stato aperto il loro link)
export const chiedi = (percorso, corpo) => S.token ? chiama(percorso, corpo) : Promise.reject(new Error('Entra con la parola d\'accesso di Sava.'))
export function quandoCambia (f) { ridisegna = f }

// da chiamare dopo ogni salvataggio sul dispositivo: segna cosa è cambiato, con l'ora, e lo manda fra un attimo
export function cambiato () {
  const cur = istantanea()
  if (!S.vista) { S.vista = cur; salvaS(); return } // la prima volta: quello che c'è già non è «appena cambiato»
  const ora = Date.now()
  for (const k of new Set([...Object.keys(cur), ...Object.keys(S.vista)])) {
    if (mia(k) && cur[k] !== S.vista[k]) S.sporche[k] = ora
  }
  S.vista = cur
  salvaS()
  if (S.token) { clearTimeout(timer); timer = setTimeout(sincronizza, 1500) }
}

async function api () {
  if (API) return API
  const r = await fetch(CONFIG + '?t=' + Date.now(), { cache: 'no-store' })
  if (!r.ok) throw new Error('Il server del lavoro di Sava non è ancora acceso: lo accende Marco.')
  API = (await r.json()).api
  if (!API) throw new Error('Il server del lavoro di Sava non è ancora acceso: lo accende Marco.')
  return API
}
async function chiama (percorso, corpo) {
  const r = await fetch((await api()) + percorso, { method: 'POST', headers: { 'content-type': 'application/json', ...(S.token ? { authorization: 'Bearer ' + S.token } : {}) }, body: JSON.stringify(corpo ?? {}) })
  const d = await r.json().catch(() => ({}))
  if (r.status === 401 && S.token) { S.token = null; S.chi = null; salvaS() }
  if (!r.ok) throw new Error(d.errore || 'Il server non risponde.')
  return d
}

export async function sincronizza () {
  if (!S.token || inCorso) return
  if (!navigator.onLine) { STATO = 'offline'; soloBarra(); return }
  inCorso = true; STATO = 'invio'
  try {
    let giro = 0
    do {
      const cur = istantanea()
      for (const k of Object.keys(S.sporche)) if (!mia(k)) delete S.sporche[k]
      if (!S.cursore) { // mai unito col server: tutto quello che c'è qui va su, con la sua data
        for (const k of Object.keys(cur)) if (!(k in S.sporche)) S.sporche[k] = tempoDi(JSON.parse(cur[k]))
      }
      const cambi = Object.entries(S.sporche).slice(0, PEZZO).map(([k, t]) => ({ k, t, v: cur[k] ? JSON.parse(cur[k]) : null }))
      const r = await chiama('/sync', { dopo: S.cursore, cambi })
      for (const c of cambi) if (S.sporche[c.k] === c.t) delete S.sporche[c.k]
      const toccate = new Set()
      for (const x of r.voci ?? []) {
        if (x.k in S.sporche && S.sporche[x.k] > x.t) continue // qui c'è una modifica ancora più nuova, partirà al prossimo giro
        const i = x.k.indexOf(':'); const parte = parti.get(x.k.slice(0, i)); if (!parte) continue
        if (cur[x.k] === (x.v == null ? undefined : JSON.stringify(x.v))) continue
        parte.metti(x.k.slice(i + 1), x.v); toccate.add(parte)
      }
      for (const p of toccate) p.salva()
      S.vista = istantanea(); S.cursore = r.cursore; S.ultima = new Date().toISOString()
      salvaS()
      if (toccate.size) tutto()
    } while (Object.keys(S.sporche).length && ++giro < 10)
    STATO = 'ok'; MESSAGGIO = ''
  } catch (e) {
    STATO = navigator.onLine ? 'errore' : 'offline'; MESSAGGIO = e?.message ?? ''
  } finally { inCorso = false; soloBarra() }
}

async function entra (parola) {
  const nome = /iPad|Tablet|Android(?!.*Mobile)/i.test(navigator.userAgent) ? 'tablet' : /Mobile|iPhone/i.test(navigator.userAgent) ? 'telefono' : 'computer'
  const r = await chiama('/entra', { parola, dispositivo: nome })
  S.token = r.token; S.chi = r.chi; S.cursore = null; salvaS()
  await sincronizza()
  ridisegna()
}
async function esci () {
  try { await chiama('/esci') } catch {}
  S.token = null; S.chi = null; S.cursore = null; salvaS(); STATO = ''; ridisegna()
}

// ---------- la copia di sicurezza ----------
const CHIAVI = ['mirion-demo:giri', 'mirion-demo:instagram', 'mirion-demo:funzioni-copione']
function salvaCopia () {
  const dati = {}
  for (const k of CHIAVI) { try { const v = localStorage.getItem(k); if (v != null) dati[k] = JSON.parse(v) } catch {} }
  const nome = /iPad|Tablet|Android(?!.*Mobile)/i.test(navigator.userAgent) ? 'tablet' : 'computer'
  const file = new Blob([JSON.stringify({ copia: 'Il lavoro di Sava', quando: new Date().toISOString(), da: location.href, dati }, null, 1)], { type: 'application/json' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(file); a.download = `lavoro-di-sava-${nome}-${new Date().toISOString().slice(0, 16).replace(':', '-')}.json`
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000)
}
// riunisce una copia: aggiunge quello che manca e, sulla stessa cosa, tiene la data più recente. Non toglie niente.
async function rimettiCopia (file) {
  const d = JSON.parse(await file.text())
  if (!d?.dati) throw new Error('Questo file non è una copia del lavoro di Sava.')
  let aggiunte = 0
  for (const [p, parte] of parti) {
    const qui = parte.leggi()
    for (const [id, v] of Object.entries(parte.daCopia(d.dati) ?? {})) {
      if (v == null) continue
      if (qui[id] && (JSON.stringify(qui[id]) === JSON.stringify(v) || tempoDi(qui[id]) >= tempoDi(v))) continue
      parte.metti(id, v); aggiunte++
      S.sporche[p + ':' + id] = Math.max(tempoDi(v), S.sporche[p + ':' + id] ?? 0)
    }
    parte.salva()
  }
  S.vista = istantanea(); salvaS(); ridisegna()
  if (S.token) sincronizza()
  return aggiunte
}

// ---------- la striscia in alto ----------
export function barra (h) {
  H = h
  const ora = t => t ? new Date(t).toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' }) : ''
  const daMandare = Object.keys(S.sporche).length
  const scritta = !S.token ? 'Solo su questo dispositivo. Entra per averlo uguale su computer e tablet.'
    : STATO === 'invio' ? 'Sto aggiornando…'
      : STATO === 'offline' ? `Senza rete: è salvato qui${daMandare ? ` e ${daMandare} ${daMandare === 1 ? 'cosa parte' : 'cose partono'} appena torna` : ''}.`
        : STATO === 'errore' ? `Non riesco ad aggiornare: ${MESSAGGIO} È tutto salvato qui, riprovo da solo.`
          : `${S.chi ?? 'Sava'}: uguale su tutti i tuoi dispositivi${S.ultima ? ` · aggiornato alle ${ora(S.ultima)}` : ''}.`
  const scelta = h('input', { type: 'file', accept: 'application/json,.json', hidden: true, onchange: async ev => {
    const f = ev.target.files?.[0]; if (!f) return
    try { const n = await rimettiCopia(f); MESSAGGIO = ''; alertina(`Copia riunita: ${n} ${n === 1 ? 'cosa aggiunta o aggiornata' : 'cose aggiunte o aggiornate'}. Niente è stato tolto.`) } catch (e) { alertina(e.message) }
  } })
  let esito = null
  const alertina = t => { if (esito) esito.textContent = t }
  esito = h('small', { class: 'sincro-esito', role: 'status' }, '')
  const form = !S.token ? h('form', { class: 'sincro-entra', onsubmit: async ev => {
    ev.preventDefault()
    const p = String(new FormData(ev.target).get('parola') ?? '')
    if (!p) return
    alertina('Entro…')
    try { await entra(p) } catch (e) { alertina(e.message) }
  } }, h('input', { name: 'parola', type: 'password', placeholder: 'Parola d\'accesso di Sava', autocomplete: 'current-password', required: true }), h('button', { type: 'submit', class: 'chip si' }, 'Entra')) : null
  return h('section', { class: 'sincro' + (S.token ? ' dentro' : '') },
    h('p', { class: 'sincro-stato' }, scritta),
    form,
    h('div', { class: 'sincro-tasti' },
      h('button', { type: 'button', class: 'chip', onclick: salvaCopia }, 'Salva una copia'),
      h('button', { type: 'button', class: 'chip', onclick: () => scelta.click() }, 'Rimetti una copia'),
      S.token ? h('button', { type: 'button', class: 'chip', onclick: () => sincronizza() }, 'Aggiorna adesso') : null,
      S.token ? h('button', { type: 'button', class: 'chip annulla', onclick: esci }, 'Esci') : null),
    scelta, esito)
}

// si aggiorna da solo: all'apertura, ogni 30 secondi mentre è aperto, quando si torna sulla pagina e quando torna la rete
export function avvia () {
  cambiato()
  sincronizza()
  setInterval(() => { if (document.visibilityState === 'visible') sincronizza() }, OGNI)
  addEventListener('online', () => sincronizza())
  addEventListener('focus', () => sincronizza())
  document.addEventListener('focusout', () => setTimeout(() => { if (RIMANDATO && !scrive()) tutto() }, 50))
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') sincronizza() })
  // un'altra scheda dello stesso browser ha cambiato qualcosa: si ricarica da lì
  addEventListener('storage', ev => { if (ev.key === 'mirion-demo:giri' || ev.key === 'mirion-demo:instagram') { if (scrive()) RIMANDATO = true; else location.reload() } })
}
