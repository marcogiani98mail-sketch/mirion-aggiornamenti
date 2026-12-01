// Mirion Trainer (Marco, 24-11-2026 sera: «saranno divise in due: ci sarà Mirion Trainer e Mirion Fit… Mirion Trainer sarà il
// gestionale dove oltre la visualizzazione di Mirion Fit ci sarà la disponibilità di usare una analisi tramite Claude del cliente»).
// Mirion Trainer è il programma del personal trainer: i suoi clienti (che invita con il QR), la loro analisi con Claude e, per il
// titolare, la palestra. Mirion Fit è l'app del cliente: nella barra resta un software a parte (la scrivania del diario, prodotto.js).
// Ogni trainer ha il suo Mirion Trainer e i suoi clienti: il QR di un trainer lega il cliente solo a lui (Piatto online, nucleo.mjs).
import { el, api, $$ } from './base.js'
import { ic } from './icone.js'

export const NOME = 'Mirion Trainer'

let titolare = null
// è il titolare della palestra? (lo dice la dashboard dei clienti: chi la apre lo passa, se no si chiede una volta)
export const eTitolare = (d) => {
  if (d) titolare = Promise.resolve(Boolean(d.online?.io?.titolare))
  return titolare ??= api('/api/clienti').then(x => Boolean(x.online?.io?.titolare)).catch(() => false)
}

// la voce della barra a sinistra, sotto «Software»
export const voceTrainer = () => el('a', { href: '#clienti', 'data-prodotto': 'trainer', title: 'Mirion Trainer: i tuoi clienti, la loro analisi con Claude e la palestra' },
  // l'icona di Mirion Trainer (build/icone-fit.mjs, 24-11: la casella di Mirion con la M e un manubrio)
  el('span', { class: 'voce-iniziale voce-icona', 'aria-hidden': 'true' }, el('img', { src: './mirion-trainer.svg', alt: '' })), el('span', { testo: NOME }))

// si accende su tutte le pagine di Mirion Trainer (i clienti, un cliente, la palestra)
// (con Mirion Fit e Mirion Trainer in una voce sola, 27-11-2026, si accende la voce di Mirion Fit, che li contiene tutti e due)
export function accendiVoce () {
  for (const a of $$('[data-prodotto]')) { if (a.dataset.prodotto === 'trainer' || a.dataset.insieme === 'trainer') a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current') }
}

// Mirion Fit e Mirion Trainer in una cosa sola (Marco, 27-11-2026: «mettimi insieme le estensioni Mirion Fit e Mirion Trainer, e
// dentro Mirion Fit fammele selezionare»): nella barra c'è una voce sola, Mirion Fit; in cima alle sue pagine due schede, ognuna
// con la sua icona: «Mirion Fit» (il tuo Mirion Fit, le card del diario: prodotto.js) e «Mirion Trainer» (i clienti e la palestra,
// clienti.js). Marco, poco dopo: «metti Mirion Fit con la sua icona, poi un'altra casella con Mirion Trainer, basta»
export function schedeFitTrainer (attiva) {
  const scheda = (quale, href, icona, testo, titolo) => el('a', { href, class: 'fit-sezione' + (attiva === quale ? ' attiva' : ''), 'aria-current': attiva === quale ? 'page' : null, 'data-sezione-fit': quale, title: titolo },
    el('img', { src: icona, alt: '', 'aria-hidden': 'true' }), el('span', { testo }))
  return el('nav', { class: 'fit-sezioni', 'aria-label': 'Mirion Fit e Mirion Trainer' },
    scheda('fit', '#prodotto?id=piatto', './mirion-fit.svg', 'Mirion Fit', 'Il tuo Mirion Fit: la giornata, i pasti, il corpo, l’allenamento'),
    scheda('trainer', '#clienti', './mirion-trainer.svg', NOME, `${NOME}: i tuoi clienti, la loro analisi con Claude e la palestra`))
}


// le schede in cima: «I tuoi clienti» e «La palestra»; ci sono solo per il titolare (un trainer ha soltanto i suoi clienti)
export function schedeTrainer (attiva) {
  const scheda = (quale, href, icona, testo) => el('a', { href, class: attiva === quale ? 'attiva' : '', 'aria-current': attiva === quale ? 'page' : null, 'data-scheda': quale }, ic(icona, { duo: true }), testo)
  const nav = el('nav', { class: 'schede-fit', 'aria-label': NOME, hidden: attiva !== 'palestra' },
    scheda('clienti', '#clienti', 'user-plus', 'I tuoi clienti'), scheda('palestra', '#clienti?vista=palestra', 'users-three', 'La palestra'))
  eTitolare().then(si => { if (si) nav.hidden = false })
  return nav
}

// la dashboard a card di Mirion Trainer sul computer, come sul telefono (Marco, 26-11-2026 sera: «facciamo la dashboard completa
// uguale a quella del telefono»): le stesse parti di Mirion Trainer sul telefono (Oggi, Clienti con l'invito, il Cerchio) e il tuo
// Mirion Fit, ognuna una card che si sposta, si allarga, si toglie e va sulla scrivania («p.trainer.<card>»)
export const CARTE_TRAINER = { cifre: 'I numeri', guarda: 'Da guardare oggi', squadra: 'Il cerchio della squadra', sedute: 'Le sedute di oggi', invita: 'Invita un cliente', fit: 'Il mio Mirion Fit', percorso: 'Il mio percorso', schede: 'Le schede', clienti: 'I clienti' } // «Il mio percorso»: Marco, 27-11, «metti il mio percorso su Mirion Trainer non su Mirion Fit»
export const LARGHE_TRAINER = { cifre: 12, guarda: 6, squadra: 3, sedute: 3, invita: 6, fit: 6, percorso: 6, schede: 6, clienti: 12 }
