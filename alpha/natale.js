// L'Alpha di Natale dentro l'app (Marco, 6-12-2026: «c'è da differenziare l'alfa normale dall'alfa di Natale… con un codice
// sconto noi gli diamo tutto quanto e poi entrando hanno questa offerta qui che dobbiamo ancora pensare»).
// Chi ha prenotato con il codice NATALE ha edizione «natale» (server/posti.mjs e /admin/invito): tutte le sezioni del B&B, le
// lucine sulla barra e, in Oggi, la carta del regalo. Il testo del regalo è qui sotto, in un posto solo: è deciso dal 6-12:
// una funzione costruita per lui durante l'Alpha. Nella prova si vede con ?natale nell'indirizzo.

export const REGALO = {
  titolo: 'Il tuo regalo di Natale',
  // Deciso da Marco il 6-12 («Va benissimo»): il regalo è una funzione sua, costruita durante l'Alpha
  testo: 'Sei entrato nell’Alpha di Natale: hai tutto Mirion, tutte le sezioni con l’IA, senza pagare fino al 31 marzo 2027. E il regalo: durante l’Alpha costruiamo per te una funzione che chiedi tu, piccola e tua, come un modulo, un promemoria o un resoconto. Ce la racconti il giorno dell’installazione.',
  firma: 'Marco e Leonardo, Mirion'
}

export const eNatale = (io, leggi) => io?.edizione === 'natale' || leggi('edizione') === 'natale'

// nella prova: ?natale nell'indirizzo la accende, ?natale=no la spegne
export function natalePerProva (prova, tieni) {
  if (!prova) return
  const q = new URLSearchParams(location.search)
  if (q.has('natale')) tieni('edizione', q.get('natale') === 'no' ? null : 'natale')
}

export function cartaNatale (el, ic) {
  return el('section', { class: 'card carta-natale', 'aria-label': REGALO.titolo },
    el('div', { class: 'fiocco', 'aria-hidden': 'true' }, ic('regalo')),
    el('div', {},
      el('span', { class: 'etichetta', testo: 'Alpha di Natale' }),
      el('h2', { testo: REGALO.titolo }),
      el('p', { testo: REGALO.testo }),
      el('small', { class: 'piccolo', testo: REGALO.firma })))
}
