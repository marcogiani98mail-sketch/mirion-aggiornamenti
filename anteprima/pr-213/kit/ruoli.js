// Chi entra e con quali accessi (30-11-2026: «il socio in maniera stretta, le altre persone come tester, clienti o
// opportunità di contatti»). Un ruolo per persona, lo decide solo il proprietario. Chi non ha un ruolo non entra.
//   entra:    dove può entrare: 'mirion' (la regia), 'prodotto' (solo il prodotto che gli è dato), null (da nessuna parte)
//   vede:     'tutto' | 'conti' compresi o no | 'assegnati' (solo i prodotti e le task date a lui)
//   gesti:    le azioni permesse nella regia

export const GESTI = ['vedere', 'lavorare', 'assegnare', 'conti', 'pubblicare', 'dare-accessi', 'condividere', 'note-prova']

export const RUOLI = {
  proprietario: { nome: 'Proprietario', entra: 'mirion', vede: 'tutto', gesti: GESTI },
  socio: { nome: 'Socio', entra: 'mirion', vede: 'tutto', gesti: ['vedere', 'lavorare', 'assegnare', 'conti', 'note-prova'] },
  fondatore: { nome: 'Fondatore di un prodotto', entra: 'mirion', vede: 'assegnati', gesti: ['vedere', 'lavorare', 'condividere', 'note-prova'] },
  collaboratore: { nome: 'Collaboratore', entra: 'mirion', vede: 'assegnati', gesti: ['vedere', 'lavorare', 'note-prova'] },
  tester: { nome: 'Tester', entra: 'prodotto', vede: 'assegnati', gesti: ['note-prova'] },
  cliente: { nome: 'Cliente', entra: 'prodotto', vede: 'assegnati', gesti: [] },
  opportunita: { nome: 'Opportunità', entra: null, vede: null, gesti: [] }
}

// Le persone di oggi (la tabella del piano), per ruolo e senza nomi veri: il codice del kit e della regia finisce su un sito
// pubblico. I nomi veri si danno solo a chi guarda, con conNomi() (nella regia vengono dal browser, «mirion-regia:nomi»).
// I prodotti dati a chi vede solo «assegnati» stanno in persona.prodotti.
export const PERSONE_DI_PARTENZA = [
  { id: 'proprietario', nome: 'Tu', ruolo: 'proprietario' },
  { id: 'socio', nome: 'Il socio', ruolo: 'socio' },
  { id: 'fondatore', nome: 'Il fondatore di Mirion Fit', ruolo: 'fondatore', prodotti: ['fit', 'trainer'] }
]

// I nomi veri, solo su questo computer: { proprietario: '…', socio: '…', fondatore: '…' } (JSON nel browser, mai nel codice).
export const CHIAVE_NOMI = 'mirion-regia:nomi'
const NOME_MAX = 40

// Le persone con i nomi dati (id → nome). Un nome vuoto o che non è un testo lascia quello di partenza; non cambia nient'altro.
export function conNomi (persone, nomi) {
  const n = nomi && typeof nomi === 'object' ? nomi : {}
  return (persone ?? []).map(p => {
    const v = typeof n[p.id] === 'string' ? n[p.id].trim().slice(0, NOME_MAX) : ''
    return v ? { ...p, nome: v } : p
  })
}

// Solo i nomi buoni, puliti (per salvarli): id delle persone di partenza → testo non vuoto.
export function pulisciNomi (nomi) {
  const fuori = {}
  for (const p of PERSONE_DI_PARTENZA) {
    const v = typeof nomi?.[p.id] === 'string' ? nomi[p.id].trim().slice(0, NOME_MAX) : ''
    if (v) fuori[p.id] = v
  }
  return fuori
}

// I nomi salvati nel browser (archivio = localStorage o uno finto). Niente, rotto o bloccato → {}.
export function leggiNomi (archivio) {
  try {
    const a = archivio === undefined ? globalThis.localStorage ?? null : archivio
    const v = JSON.parse(a?.getItem(CHIAVE_NOMI) ?? 'null')
    return v && typeof v === 'object' && !Array.isArray(v) ? pulisciNomi(v) : {}
  } catch { return {} }
}

const ruoloDi = persona => RUOLI[persona?.ruolo] ?? null

// Entra nella regia? Tester, clienti e opportunità no: i primi due entrano solo nel loro prodotto.
export function entraInMirion (persona) { return ruoloDi(persona)?.entra === 'mirion' && persona.stato !== 'pausa' }

// Entra nel prodotto? Chi entra in Mirion e vede tutto sì; gli altri solo nei prodotti che gli sono dati.
export function entraNelProdotto (persona, prodotto) {
  const r = ruoloDi(persona)
  if (!r || !r.entra || persona.stato === 'pausa') return false
  return r.vede === 'tutto' || (persona.prodotti ?? []).includes(prodotto)
}

// Può fare questo gesto (su questo prodotto, se il suo ruolo vede solo gli assegnati)?
export function puo (persona, gesto, prodotto) {
  const r = ruoloDi(persona)
  if (!r || persona.stato === 'pausa' || !r.gesti.includes(gesto)) return false
  if (r.vede === 'tutto' || prodotto === undefined) return true
  return (persona.prodotti ?? []).includes(prodotto)
}

// Un'opportunità diventa tester o cliente senza rifare nulla: stesso id, stessi dati, cambia solo il ruolo.
// Solo chi può dare accessi cambia un ruolo, e il ruolo di proprietario non si dà.
export function cambiaRuolo (chi, persona, ruolo, prodotti) {
  if (!puo(chi, 'dare-accessi')) throw new Error('Solo il proprietario dà o toglie accessi.')
  if (!RUOLI[ruolo] || ruolo === 'proprietario') throw new Error(`Ruolo non valido: ${ruolo}`)
  return { ...persona, ruolo, prodotti: prodotti ?? persona.prodotti ?? [], cambiato: new Date().toISOString() }
}
