// Il registro delle card delle estensioni (Marco, 29-11: «ristruttura pure Mirion come pensi per fare tutto in meno tempo»).
// Ogni estensione ha il suo file in app/js/estensioni/<ext>.js e lì registra le sue card; estensione.js chiede al registro e
// disegna. Per una card nuova si tocca solo il file della sua estensione.
//   registra(ext, {
//     propria: { quale: (rifai) => nodo },          la card si disegna da sola (le API di Social, la posta…): niente lista del Cervello
//     sopra:   { quale: async (d, rifai) => nodo },  i dati veri sopra la card (Clienti e conti, la verifica P.IVA…)
//     veri:    { quale: async () => {fonte, riassunto, righe} | null },  le righe vere dell'API; null: si torna alla prova
//     prova:   { quale: ext => {riassunto, righe, extra} },              le righe di prova finché l'API non c'è
//     numeri: [[icona, valore, nome, attento]], adesso: [testo, sotto, attento]   i numeri e la cosa da fare di prova
//   })
// Il principio (Marco, 29-11): tutte le funzioni sensate in dashboard, fatte bene, così chiunque la usa anche senza IA.
import { el, notifica, quando, oggiISO, piu } from './base.js'
import { ic } from './icone.js'
import { CATALOGO } from './catalogo-estensioni.js'
import { apiScelta } from './estensioni.js'

const R = {}
export const NUMERI_PROVA = {}, ADESSO_PROVA = {}
export function registra (ext, { propria, sopra, veri, prova, numeri, adesso } = {}) {
  const e = (R[ext] ??= { propria: {}, sopra: {}, veri: {}, prova: {} })
  Object.assign(e.propria, propria); Object.assign(e.sopra, sopra); Object.assign(e.veri, veri); Object.assign(e.prova, prova)
  if (numeri) NUMERI_PROVA[ext] = numeri
  if (adesso) ADESSO_PROVA[ext] = adesso
}
export const propriaDi = (ext, quale) => R[ext]?.propria[quale] ?? null
export const sopraDi = (ext, quale) => R[ext]?.sopra[quale] ?? null
export const veriDi = (ext, quale) => R[ext]?.veri[quale] ?? null
export const provaDi = (ext, quale) => R[ext]?.prova[quale] ?? null

// ---- gli attrezzi comuni dei file delle estensioni ----
export const euro = n => (Number(n) || 0).toLocaleString('it-IT', { style: 'currency', currency: 'EUR', maximumFractionDigits: n % 1 ? 2 : 0 })
export const g = n => piu(oggiISO(), n) // un giorno a n giorni da oggi
export const ora = (o, m = 0) => String(o).padStart(2, '0') + ':' + String(m).padStart(2, '0')
export const daApi = ext => { const e = CATALOGO[ext], s = e?.api.find(([k]) => k === apiScelta(ext)) ?? e?.api[0]; return s?.[1] ?? 'la sua API' }
// un gesto sulla prova: non manda niente, lo dice
export const prova = ext => () => notifica(`Prova: quando colleghi ${daApi(ext)} questo lo fa davvero.`)
// quello che resta toccato tra un ridisegno e l'altro (le pulizie fatte…): solo in memoria
export const fatte = new Set()
// una richiesta all'API di Mirion che non fallisce: null se la Mirion è vecchia (404), se manca la chiave o se c'è un errore
export const prendi = async url => { try { const r = await fetch(url); if (!r.ok) return null; const j = await r.json(); return j?.errore ? null : j } catch { return null } }
export const giorno = x => x ? quando(String(x).slice(0, 10)) : ''
export const soldi = (n, v) => (Number(n) || 0).toLocaleString('it-IT', { style: 'currency', currency: String(v || 'EUR').toUpperCase() })
// le card IA: la tua richiesta, e cosa prepara (Approva o Modifica, come tutte le card IA)
export function carteIA (ext, domanda, esempio, risposta) {
  return {
    extra: () => {
      const campo = el('textarea', { class: 'est-ia-campo', rows: '2', placeholder: domanda + '…' })
      return el('div', { class: 'est-ia' }, campo, el('button', { type: 'button', class: 'primario piccolo', onclick: () => notifica(campo.value.trim() ? 'Prova: con la chiave di Anthropic nel server Claude lo prepara davvero.' : 'Scrivi prima due righe.') }, ic('sparkle'), 'Prepara'))
    },
    righe: [{ icona: 'sparkle', titolo: 'Esempio: ' + esempio, sotto: 'tocca per vedere cosa prepara', stato: ['Esempio', ''], bozza: risposta, azioni: [['Approva', prova(ext), true]] }],
  }
}
