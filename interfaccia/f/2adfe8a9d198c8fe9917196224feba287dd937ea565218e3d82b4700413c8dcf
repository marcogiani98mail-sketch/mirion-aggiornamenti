// Chi entra e con quali accessi (Marco, 30-11-2026: «sava in maniera stretta, le altre persone come tester, clienti o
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

// Le persone di oggi (la tabella del piano). I prodotti dati a chi vede solo «assegnati» stanno in persona.prodotti.
export const PERSONE_DI_PARTENZA = [
  { id: 'marco', nome: 'Marco', ruolo: 'proprietario' },
  { id: 'sava', nome: 'Sava', ruolo: 'socio' },
  { id: 'claudio', nome: 'Claudio', ruolo: 'fondatore', prodotti: ['fit', 'trainer'] }
]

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
