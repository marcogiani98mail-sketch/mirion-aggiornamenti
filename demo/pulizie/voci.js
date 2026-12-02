// Mirion Pulizie sul server (Marco, 2-12-2026: «andiamo avanti», pezzo «Pulizie sul server»): lo stato dell'app diviso in «voci».
// Ogni alloggio, prenotazione, pulizia, guasto… è una voce a sé, con il suo tipo e il suo id. Così due telefoni della stessa squadra
// lavorano insieme senza pestarsi i piedi: Rosa che spunta la camera Glicine e Paola che fa Casa Borgofranco toccano voci diverse.
// Lo usano sia la web app (sincro in app.js) sia il server (pulizie/server/nucleo.mjs): niente pagina, niente rete.

// tipo → dove sta nello stato S. «uno»: una voce sola con alcuni campi di S; «lista»: un array di oggetti con id; «mappa»: un oggetto.
export const TIPI = {
  ditta: { uno: ['ditta', 'persone'] },
  scorte: { uno: ['biancheria', 'lavanderia', 'biancheriaSempre'] },
  calendari: { uno: ['ultimoAggiornamento', 'erroriCalendari'], soloServer: true }, // li scrive solo il server quando legge i calendari
  host: { lista: 'host' },
  alloggio: { lista: 'alloggi' },
  prenotazione: { lista: 'prenotazioni' },
  lavoro: { mappa: 'lavori' },
  extra: { lista: 'extra' },
  guasto: { lista: 'guasti', inCima: true },
  portare: { lista: 'daPortare' },
  cambio: { lista: 'cambi' }
}
export const idBuono = id => typeof id === 'string' && /^[\w:.@-]{1,160}$/.test(id)

// le voci senza id (i cambi dei calendari della prima versione) ne prendono uno fisso, così non cambia a ogni giro
function idFisso (x) { let n = 5381; for (const c of JSON.stringify(x)) n = ((n << 5) + n + c.charCodeAt(0)) >>> 0; return 'v' + n.toString(36) }
export function normalizza (S) {
  for (const [, t] of Object.entries(TIPI)) if (t.lista) for (const x of S[t.lista] ?? []) if (x && !idBuono(x.id)) x.id = idFisso(x)
  return S
}

// tutte le voci di uno stato: Map «tipo|id» → { tipo, id, v }
export function voci (S) {
  const out = new Map()
  const metti = (tipo, id, v) => out.set(tipo + '|' + id, { tipo, id, v })
  for (const [tipo, t] of Object.entries(TIPI)) {
    if (t.uno) { const v = {}; for (const k of t.uno) if (S[k] !== undefined) v[k] = S[k]; if (Object.keys(v).length) metti(tipo, tipo, v) }
    else if (t.lista) for (const x of S[t.lista] ?? []) { if (x && idBuono(x.id)) metti(tipo, x.id, x) }
    else if (t.mappa) for (const [id, x] of Object.entries(S[t.mappa] ?? {})) if (idBuono(id) && x) metti(tipo, id, x)
  }
  return out
}
export const chiave = v => v.tipo + '|' + v.id

// mette le voci arrivate dentro S (v null = tolta). Torna quante ne ha cambiate.
export function applica (S, arrivate) {
  let n = 0
  for (const { tipo, id, v } of arrivate) {
    const t = TIPI[tipo]; if (!t || !idBuono(id)) continue
    n++
    if (t.uno) { if (v) for (const k of t.uno) { if (k in v) S[k] = v[k] } continue }
    if (t.mappa) { S[t.mappa] ??= {}; if (v) S[t.mappa][id] = v; else delete S[t.mappa][id]; continue }
    const l = (S[t.lista] ??= [])
    const i = l.findIndex(x => x?.id === id)
    if (!v) { if (i >= 0) l.splice(i, 1) } else if (i >= 0) l[i] = v; else if (t.inCima) l.unshift(v); else l.push(v)
  }
  return n
}

// le differenze fra due fotografie di voci (Map da voci()): quello che c'è di nuovo o di cambiato, e quello che è sparito (v null)
export function differenze (prima, dopo) {
  const out = []
  for (const [k, x] of dopo) { const p = prima.get(k); if (!p || JSON.stringify(p.v) !== JSON.stringify(x.v)) out.push(x) }
  for (const [k, x] of prima) if (!dopo.has(k)) out.push({ tipo: x.tipo, id: x.id, v: null })
  return out
}
