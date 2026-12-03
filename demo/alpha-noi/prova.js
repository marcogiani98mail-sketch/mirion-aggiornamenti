// Mirion Alpha «in prova» (Marco, 28-11-2026: «vediamo il funzionamento senza l'API, poi capiamo come modellarla»).
// Il server di Mirion Alpha (server/nucleo.mjs, lo stesso che andrà su Supabase) gira qui dentro il browser: niente Supabase, niente
// chiave di Anthropic, l'IA è finta (risposte di esempio). I dati inventati di Studio Rossi (server/esempio.mjs) si salvano solo in
// questo browser, sotto «alpha-prova:»; «Ricomincia» li rimette come all'inizio. Si accende quando config.json dice { "prova": true }.
import { creaAlpha } from './server/nucleo.mjs?v=mx7q2sfl'
import { iaFinta } from './server/memoria.mjs?v=mx7q2sfl'
import { esempio } from './server/esempio.mjs?v=mx7q2sfl'
import { scaricaProva, TABELLE_PROVA } from './server/bnb-esempio.mjs?v=mx7q2sfl'

// «Mirion Alpha · la vostra» (Marco, 28-11 sera: «la parte su di me la fai a parte»): la stessa app in demo/alpha-noi/, solo «La vostra»,
// con le sue chiavi nel browser, così le anteprime (demo/alpha/) e i vostri dati veri non si toccano mai
export const NOI = /\/alpha-noi\//.test(location.pathname)
const A = NOI ? 'alpha-noi:' : 'alpha:'
const P = NOI ? 'alpha-noi-prova:' : 'alpha-prova:'
const leggi = k => { try { return JSON.parse(localStorage.getItem(P + k)) } catch { return null } }
let pieno = false // il browser non ha più spazio: l'ultima scrittura non è rimasta
const scrivi = (k, v) => { try { localStorage.setItem(P + k, JSON.stringify(v)) } catch { pieno = true } }
export const spazioPieno = () => { const x = pieno; pieno = false; return x }

// il «database»: una Map salvata nel browser a ogni scrittura (poche decine di chiavi)
function kvSalvato () {
  const m = new Map(Object.entries(leggi('kv') ?? {}))
  // le card di Mirion Beta sono tante pagine aperte insieme: quando una scrive, le altre rileggono (e l'app ridisegna)
  addEventListener('storage', e => { if (e.key !== P + 'kv' || !e.newValue) return; try { m.clear(); for (const [k, v] of Object.entries(JSON.parse(e.newValue))) m.set(k, v); dispatchEvent(new Event('alpha-altrove')) } catch {} })
  const tieni = () => scrivi('kv', Object.fromEntries(m))
  return {
    leggi: async k => m.has(k) ? structuredClone(m.get(k)) : null,
    scrivi: async (k, v) => { m.set(k, structuredClone(v)); tieni() },
    togli: async k => { m.delete(k); tieni() },
    lista: async pre => [...m].filter(([k]) => k.startsWith(pre)).map(([k, v]) => ({ k, v: structuredClone(v) }))
  }
}
// i file: in base64 nel browser (nella prova bastano file piccoli; quelli grossi restano finché la pagina è aperta)
const a64 = b => { let s = ''; for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000)); return btoa(s) }
const da64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0))
function fileSalvati () {
  const m = new Map(Object.entries(leggi('file') ?? {}).map(([k, v]) => [k, { ...v, byte: da64(v.byte) }]))
  addEventListener('storage', e => { if (e.key !== P + 'file' || !e.newValue) return; try { m.clear(); for (const [k, v] of Object.entries(JSON.parse(e.newValue))) m.set(k, { ...v, byte: da64(v.byte) }) } catch {} })
  const tieni = () => scrivi('file', Object.fromEntries([...m].map(([k, v]) => [k, { ...v, byte: a64(v.byte) }])))
  const sotto = p => [...m.keys()].filter(k => k.startsWith(p + '/'))
  return {
    async elenca (cart) {
      const voci = new Map()
      for (const k of sotto(cart)) {
        const resto = k.slice(cart.length + 1); const [primo, ...altro] = resto.split('/')
        if (altro.length) { if (!voci.has(primo)) voci.set(primo, { nome: primo, tipo: 'cartella' }) } else { const f = m.get(k); voci.set(primo, { nome: primo, tipo: 'file', byte: f.byte.length, modificato: f.quando }) }
      }
      return [...voci.values()].sort((a, b) => (a.tipo === b.tipo ? a.nome.localeCompare(b.nome) : a.tipo === 'cartella' ? -1 : 1))
    },
    async carica (p, byte, tipo) { m.set(p, { byte, tipo, quando: new Date().toISOString() }); tieni() },
    async scarica (p) { const f = m.get(p); if (!f) throw Object.assign(new Error('non c\'è'), { stato: 404 }); return f },
    async sposta (da, a) {
      const lista = m.has(da) ? [[da, a]] : sotto(da).map(k => [k, a + k.slice(da.length)])
      if (!lista.length) throw new Error('Il file non c\'è più.')
      for (const [x, y] of lista) { if (m.has(y)) throw new Error('C\'è già un file con questo nome.'); m.set(y, m.get(x)); m.delete(x) }
      tieni()
    },
    async togli (p) { let n = 0; for (const k of m.has(p) ? [p] : sotto(p)) { n += m.get(k).byte.length; m.delete(k) } tieni(); return n }
  }
}

let alpha = null
async function chiamaGrezzo (metodo, percorso, { token, corpo, query = '' } = {}) {
  return alpha.risposta({ metodo, percorso, query: new URLSearchParams(query), token, corpo, intestazioni: {} })
}
// l'IA finta risponde dopo un attimo, come farebbe Haiku
let svelta = false // mentre si preparano i dati di esempio l'IA risponde subito
const iaLenta = async r => { if (!svelta) await new Promise(x => setTimeout(x, 700)); return iaFinta(r) }

export async function prepara () {
  alpha = creaAlpha({ kv: kvSalvato(), file: fileSalvati(), ia: iaLenta, scarica: scaricaProva, tabelle: TABELLE_PROVA })
  const c = leggi('chi')
  if (c && (!c.glicine || !c.voi)) { // prova aperta con una versione vecchia (senza B&B e «la vostra»): si rifà da capo, se no quelle attività restano bloccate
    try { for (const k of Object.keys(localStorage)) if (k.startsWith(P) || k.startsWith(A)) localStorage.removeItem(k) } catch {}
    alpha = creaAlpha({ kv: kvSalvato(), file: fileSalvati(), ia: iaLenta, scarica: scaricaProva, tabelle: TABELLE_PROVA })
  }
  if (!leggi('chi')) { // la prima volta: Studio Rossi con la sua squadra, entrati come titolare
    svelta = true
    const e = await esempio(async (m, p, o) => (await chiamaGrezzo(m, p, o)).corpo)
    svelta = false
    scrivi('chi', { titolare: e.tokenCliente, responsabile: e.tokenResponsabile, collaboratore: e.tokenCollaboratore, glicine: e.tokenGlicine, voi: e.tokenVoi, parola: e.parola }); scrivi('dove', NOI ? 'voi' : 'rossi')
    try { localStorage.setItem(A + 'token', JSON.stringify(NOI ? e.tokenVoi : e.tokenCliente)); localStorage.removeItem(A + 'copia') } catch {}
  }
  if (NOI && leggi('dove') !== 'voi') { scrivi('dove', 'voi'); try { localStorage.setItem(A + 'token', JSON.stringify(leggi('chi').voi)) } catch {} }
  // nella prova non si chiede mai mail e codice (Marco, 29-11: dopo «Entra con un altro invito» o «Esci» restava sull'ingresso):
  // senza accesso si rientra nell'attività dove eri, come titolare
  let t = null; try { t = JSON.parse(localStorage.getItem(A + 'token')) } catch {}
  if (!t) { const chi = leggi('chi'); const d = attivita(); const x = { rossi: chi?.titolare, glicine: chi?.glicine, voi: chi?.voi }[d]; if (x) try { localStorage.setItem(A + 'token', JSON.stringify(x)) } catch {} }
}
// l'IA vera (Marco, 28-11: «mettici già l'API»): le card vanno al server di Mirion Alpha, che ha la chiave di Anthropic e un tetto
// per la prova; i dati restano inventati e nel browser. Se il server non risponde o il tetto è finito, risponde l'IA simulata.
let IA_VERA = null, iaStato = 'simulata'
export const usaIAVera = url => { IA_VERA = url || null; if (IA_VERA) iaStato = 'vera' }
export const statoIA = () => iaStato
async function cartaVera (corpo) {
  try {
    const r = await fetch(IA_VERA + '/prova/ia', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(corpo) })
    const j = await r.json().catch(() => ({}))
    if (r.ok) { iaStato = 'vera'; return { stato: 200, corpo: j } }
    if (r.status === 429 || r.status >= 500) { iaStato = 'simulata'; return null } // tetto finito o server giù: IA simulata
    return { stato: r.status, corpo: j }
  } catch { iaStato = 'simulata'; return null }
}
// come fetch verso il server vero: stessa risposta { stato, corpo }
export async function chiama (metodo, percorsoConQuery, token, corpo) {
  const [percorso, query = ''] = percorsoConQuery.split('?')
  if (IA_VERA && metodo === 'POST' && percorso === '/ia') { const r = await cartaVera(corpo); if (r) return r }
  if (corpo instanceof Blob) corpo = new Uint8Array(await corpo.arrayBuffer())
  return chiamaGrezzo(metodo, percorso, { token, corpo, query })
}
export const ruoli = () => leggi('chi')
// entra come un'altra persona della squadra, per vedere cosa vede
export function entraCome (ruolo, dove = 'oggi') {
  const chi = leggi('chi'); if (!chi?.[ruolo]) return
  scrivi('dove', 'rossi')
  try { localStorage.setItem(A + 'token', JSON.stringify(chi[ruolo])); localStorage.removeItem(A + 'copia'); localStorage.removeItem(A + 'colori') } catch {}
  location.hash = dove; location.reload()
}
// le attività della prova: Studio Rossi (con la squadra), B&B Il Glicine (altro settore), la vostra da zero (Marco, 28-11: «testiamo su di noi»; parte dall'installazione guidata)
export const attivita = () => NOI ? 'voi' : leggi('dove') ?? 'rossi'
export function entraIn (dove) {
  const chi = leggi('chi'); const t = { rossi: chi?.titolare, glicine: chi?.glicine, voi: chi?.voi }[dove]
  if (!t) { ricomincia(); return } // mancano i dati di quell'attività: si rifà la prova da capo
  scrivi('dove', dove)
  try { localStorage.setItem(A + 'token', JSON.stringify(t)); localStorage.removeItem(A + 'copia'); localStorage.removeItem(A + 'colori') } catch {}
  location.hash = 'oggi'; location.reload()
}
export function ricomincia () {
  try { for (const k of Object.keys(localStorage)) if (k.startsWith(P) || k.startsWith(A)) localStorage.removeItem(k) } catch {}
  location.hash = 'oggi'; location.reload()
}
