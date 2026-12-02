// Le estensioni di oggi tradotte nello stampo del kit (../estensioni.js). I DATI vengono dal catalogo vecchio
// (app/js/catalogo-estensioni.js, puro: si importa anche in Node), che resta com'è finché la Mirion di oggi lo usa.
// Mirion Bank non è nel catalogo vecchio (vive in app/js/bank.js, che vuole il browser): i suoi dati sono ricopiati qui sotto.
// Tutte nascono SPENTE: le accende il registro, una per contenitore (la regia o un prodotto).
import { CATALOGO } from '../../js/catalogo-estensioni.js'
import { definisciEstensione, creaRegistro } from '../estensioni.js'

// chi può averle: chi lavora (tutti tranne le opportunità, che non entrano); i soldi solo chi vede i conti
// (in un prodotto il cliente è il padrone dei suoi soldi, il tester li prova con dati inventati)
const CHI_LAVORA = ['proprietario', 'socio', 'fondatore', 'collaboratore', 'tester', 'cliente']
const CHI_CONTI = ['proprietario', 'socio', 'tester', 'cliente']
const DEI_SOLDI = new Set(['bank', 'fatture', 'pagamenti'])

// le card che una sola API riempie da sola (le altre: l'API scelta, o a mano)
const API_DELLA_PAGINA = {
  social: { recensioni: 'google-business', instagram: 'meta', facebook: 'meta', whatsapp: 'meta', youtube: 'youtube', tiktok: 'tiktok', linkedin: 'linkedin' }
}
// le card che sono IA (Claude Haiku): un di più, mai l'unico modo
const eIA = (ext, k, carta) => carta[3] === 'Le card IA' || (ext === 'social' && k === 'claude')

export function daCatalogoVecchio (ext, voce) {
  const carte = Object.entries(voce.carte ?? {})
  return definisciEstensione({
    id: ext, nome: voce.nome, icona: voce.icona, colore: null, cosa: voce.cosa,
    chi: DEI_SOLDI.has(ext) ? CHI_CONTI : CHI_LAVORA,
    api: (voce.api ?? []).map(([id, nome, costo]) => ({ id, nome, costo })),
    cartaPrincipale: { nome: voce.nome, numeri: voce.numeri ?? [], adesso: voce.adesso },
    pagine: carte.filter(([k, c]) => !eIA(ext, k, c)).map(([id, [nome, icona, parola, gruppo, cosa]]) => ({ id, nome, icona, parola, gruppo, cosa, api: API_DELLA_PAGINA[ext]?.[id] ?? null })),
    carteIA: carte.filter(([k, c]) => eIA(ext, k, c)).map(([id, [nome, icona, , , cosa]]) => ({ id, nome, icona, cosa }))
  })
}

// Mirion Bank, ricopiata da app/js/bank.js (CARTE_BANK, i numeri della card principale) e da app/js/estensioni.js
// (API_ESTENSIONI.bank). L'estratto conto CSV non è un'API: è il modo a mano, e c'è sempre.
export const BANK = definisciEstensione({
  id: 'bank', nome: 'Mirion Bank', icona: 'briefcase', colore: null, cosa: 'i soldi: incassi, rinnovi, preventivi, tasse',
  chi: CHI_CONTI,
  api: [
    { id: 'enable', nome: 'Enable Banking', costo: 'da verificare' },
    { id: 'qonto', nome: 'Qonto', costo: 'da verificare' },
    { id: 'revolut', nome: 'Revolut Business', costo: 'da verificare' }
  ],
  cartaPrincipale: {
    nome: 'Mirion Bank',
    numeri: ['incassato nel mese', 'da incassare', 'ricorrente al mese', 'preventivi aperti', 'della soglia forfettario', 'da mettere da parte'],
    adesso: 'Prima le fatture scadute, poi i rinnovi passati, le fatture che scadono, i rinnovi in arrivo, i preventivi da richiamare.'
  },
  pagine: [
    { id: 'incassare', nome: 'Da incassare', icona: 'briefcase', parola: 'Incassare', gruppo: 'I soldi che arrivano' },
    { id: 'incassi', nome: 'Ultimi incassi', icona: 'check-circle', parola: 'Incassi', gruppo: 'I soldi che arrivano' },
    { id: 'registra', nome: 'Registra un incasso', icona: 'plus', parola: 'Registra', gruppo: 'I soldi che arrivano' },
    { id: 'rinnovi', nome: 'Rinnovi', icona: 'arrows-clockwise', parola: 'Rinnovi', gruppo: 'I clienti' },
    { id: 'preventivi', nome: 'Preventivi aperti', icona: 'pencil-simple-line', parola: 'Preventivi', gruppo: 'I clienti' },
    { id: 'clienti', nome: 'Clienti', icona: 'users-three', parola: 'Clienti', gruppo: 'I clienti' },
    { id: 'fisco', nome: 'Tasse e soglia', icona: 'target', parola: 'Fisco', gruppo: 'Il fisco' },
    { id: 'banca', nome: 'La banca', icona: 'lock', parola: 'Banca', gruppo: 'Il collegamento', cosa: 'Con cosa collegare la banca, o l\'estratto conto CSV a mano.' }
  ],
  carteIA: []
})

// tutte, nell'ordine di oggi: Bank prima, poi il catalogo vecchio
export const ESTENSIONI_KIT = Object.freeze([BANK, ...Object.entries(CATALOGO).map(([ext, voce]) => daCatalogoVecchio(ext, voce))])

// un registro con tutte le estensioni, tutte spente (leggi/scrivi: vedi creaRegistro)
export const registroDelKit = ({ leggi, scrivi } = {}) => creaRegistro({ definizioni: ESTENSIONI_KIT, leggi, scrivi })
