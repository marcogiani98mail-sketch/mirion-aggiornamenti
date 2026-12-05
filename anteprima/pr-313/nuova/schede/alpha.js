// La scheda «Clienti» (Marco, 4-12: Mirion parte solo con quello che serve davvero). Non legge né salva dati dei clienti: apre le
// caselle dove i clienti vivono davvero, Mirion Alpha (B&B), Mirion Pulizie (le ditte) e la postazione di Sava (giri, segnalatori,
// Instagram). Sono pagine sul web: si aprono in un'altra finestra, ognuna con il suo accesso.
import { el, ic, titolo, carta, riga, fuori } from './comune.js'

const GH = 'https://marcogiani98mail-sketch.github.io/mirion-aggiornamenti/'
export const CASELLE = [
  ['Mirion Alpha · B&B', GH + 'alpha/', 'I clienti B&B: inviti, prenotazioni, «Entra in assistenza» quando un cliente ti fa entrare.'],
  ['Mirion Pulizie', GH + 'pulizie/#admin', 'Le ditte di pulizie: chi è dentro e «Guarda» quando ti chiamano in assistenza.'],
  ['Il lavoro di Sava', GH + 'demo/giri/', 'I giri dei B&B, i segnalatori e il lavoro su Instagram, come lo vede Sava.']
]

export async function apri (main) {
  titolo(main, 'Clienti', 'persone', 'Dove stanno i clienti veri e il lavoro di Sava. Ogni casella si apre in un\'altra finestra.')
  main.append(el('div', { class: 'griglia' }, CASELLE.map(([nome, link, cosa]) =>
    carta(nome, riga(cosa), el('div', { class: 'tasti' }, fuori(link, ic('persone'), 'Apri'))))))
}
