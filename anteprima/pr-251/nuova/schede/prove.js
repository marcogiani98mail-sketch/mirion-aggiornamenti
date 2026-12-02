// La scheda «Prove e demo»: ogni prodotto con dati inventati, per provarlo o mostrarlo senza toccare i dati veri. Sono pagine
// pubbliche del sito mirion-aggiornamenti: si aprono in un'altra scheda del browser.
import { el, ic, titolo, carta, riga, fuori } from './comune.js'

const DEMO = 'https://marcogiani98mail-sketch.github.io/mirion-aggiornamenti/demo/'
export const DEMO_PUBBLICHE = [
  ['Demo del tablet', DEMO, 'Fit, Trainer e Mirion con dati inventati'],
  ['Mirion Alpha in prova', DEMO + 'alpha/', 'La web app dei clienti, senza server'],
  ['Uno Case', DEMO + 'uno-case/', 'Il gestionale immobiliare con la guida e le scelte V/X']
]

export async function apri (main) {
  titolo(main, 'Prove e demo', 'prove', 'Ogni prodotto con dati inventati, per provarlo o mostrarlo senza toccare i dati veri.')
  main.append(el('div', { class: 'griglia' }, DEMO_PUBBLICHE.map(([nome, link, cosa]) =>
    carta(nome, riga(cosa), el('div', { class: 'tasti' }, fuori(link, ic('prove'), 'Apri'))))))
}
