// Le edizioni di Mirion (Marco, 28-11-2026: «questa è la mia, poi le altre le manovriamo da qui in Mirion, adatte al pubblico
// piuttosto che all'azienda»). La Mirion di Marco è la madre: ha tutte le estensioni. Da questa card sceglie quali entrano nella Mirion
// per le aziende e quali nella Mirion per il pubblico (i privati). Per ora è il progetto delle edizioni: la scelta resta su questo
// computer e servirà a costruire le edizioni da installare e vendere, quando le estensioni avranno le loro API.
import { el } from './base.js'
import { ic } from './icone.js'
import { CATALOGO } from './catalogo-estensioni.js'

const EDIZIONI = [['azienda', 'Mirion Azienda', 'per imprese, studi, professionisti'], ['pubblico', 'Mirion per te', 'per i privati: casa, famiglia, soldi']]
// la proposta di partenza: alle aziende quasi tutto, al pubblico le cose di tutti i giorni
const PROPOSTA = { azienda: ['bank', ...Object.keys(CATALOGO)], pubblico: ['bank', 'mail', 'messaggi', 'agenda', 'ia', 'pagamenti'] }
const CHIAVE = 'mirion:edizioni'
const leggi = () => { try { return JSON.parse(localStorage.getItem(CHIAVE)) ?? PROPOSTA } catch { return PROPOSTA } }
const scrivi = d => { try { localStorage.setItem(CHIAVE, JSON.stringify(d)) } catch { } }

export function casellaEdizioni () {
  const box = el('div', { class: 'edizioni' })
  const tutte = [['bank', 'Mirion Bank', 'briefcase'], ...Object.entries(CATALOGO).map(([k, e]) => [k, e.nome, e.icona])]
  const disegna = () => {
    const d = leggi()
    const cambia = (ed, k) => { const l = new Set(d[ed] ?? []); l.has(k) ? l.delete(k) : l.add(k); d[ed] = [...l]; scrivi(d); disegna() }
    box.replaceChildren(
      el('p', { class: 'sopra', testo: 'La tua Mirion ha tutte le estensioni. Qui scegli cosa entra nelle edizioni da installare e vendere.' }),
      el('div', { class: 'edizioni-griglia', style: `grid-template-columns: minmax(150px, 1.3fr) repeat(${EDIZIONI.length + 1}, minmax(90px, 1fr))` },
        el('span'), el('b', { class: 'edizioni-testa', testo: 'La tua' }), ...EDIZIONI.map(([, n, sotto]) => el('b', { class: 'edizioni-testa', title: sotto, testo: n })),
        ...tutte.flatMap(([k, nome, icona]) => [
          el('span', { class: 'edizioni-nome' }, ic(icona), nome),
          el('span', { class: 'edizioni-si', title: 'La tua Mirion le ha tutte' }, ic('check')),
          ...EDIZIONI.map(([ed, n]) => { const si = (d[ed] ?? []).includes(k); return el('button', { type: 'button', class: 'edizioni-scelta', role: 'switch', 'aria-checked': String(si), title: `${si ? 'Togli' : 'Metti'} ${nome} in ${n}`, onclick: () => cambia(ed, k) }, si ? ic('check') : ic('minus')) })])),
      el('div', { class: 'edizioni-conti' }, ...EDIZIONI.map(([ed, n]) => el('small', { class: 'sopra', testo: `${n}: ${(d[ed] ?? []).length} estensioni` })),
        el('button', { type: 'button', class: 'quieto piccolo', onclick: () => { scrivi(PROPOSTA); disegna() } }, ic('arrow-counter-clockwise'), 'Proposta di partenza')))
  }
  disegna()
  return box
}
