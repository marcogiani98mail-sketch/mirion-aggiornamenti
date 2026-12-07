// Installare Mirion Alpha in due clic (Marco, 6-12-2026: «gliela mettiamo sul computer, loro cliccano due cose ed è installata»).
//   1. il link personale: …/alpha/#entra=<mail>&codice=<ALFA-…> fa entrare senza scrivere niente. Mail e codice stanno dopo il #,
//      quindi non arrivano a nessun server se non a quello di Mirion; appena letti si tolgono dall'indirizzo.
//   2. il bottone «Installa Mirion sul computer»: in Chrome ed Edge apre la finestra d'installazione del browser; su iPhone e iPad
//      dice i due tocchi di Safari; negli altri browser dice di aprirla con Chrome o Edge. Sparisce quando Mirion è già installata.

let richiesta = null // l'evento del browser che permette di installare: arriva da solo, quando il browser è pronto
const avvisati = new Set()
addEventListener('beforeinstallprompt', e => { e.preventDefault(); richiesta = e; avvisati.forEach(f => f()) })
addEventListener('appinstalled', () => { richiesta = null; avvisati.forEach(f => f()) })

export const installata = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true
const ios = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)

// il link personale: entra e pulisce l'indirizzo. Torna true se è entrato.
export async function entraDalLink (server, tieni) {
  const h = new URLSearchParams(location.hash.slice(1))
  const mail = h.get('entra'), codice = h.get('codice')
  if (!mail || !codice) return false
  history.replaceState(null, '', location.pathname + location.search + '#oggi')
  try { const r = await server('POST', '/entra', { mail, codice }); tieni('token', r.token); return true } catch { return false }
}

// la carta in Oggi; ridisegna = la funzione che rifà la pagina quando il browser diventa pronto
export function cartaInstalla (el, ic, leggi, tieni, ridisegna) {
  if (installata() || leggi('installa-no')) return null
  avvisati.add(ridisegna)
  const chiudi = el('button', { class: 'quieto', type: 'button', onclick: () => { tieni('installa-no', true); ridisegna() } }, 'Non adesso')
  let cosa
  if (richiesta) cosa = el('button', { class: 'bot', type: 'button', onclick: async () => { const r = richiesta; richiesta = null; await r.prompt(); ridisegna() } }, ic('sparkle'), ' Installa Mirion')
  else if (ios()) cosa = el('p', { class: 'piccolo', testo: 'In Safari tocca Condividi (il quadrato con la freccia), poi «Aggiungi alla schermata Home».' })
  else cosa = el('p', { class: 'piccolo', testo: 'Per averla come app sul computer aprila con Chrome o Edge: compare il bottone per installarla.' })
  return el('section', { class: 'card carta-installa' },
    el('div', {}, el('b', { testo: 'Mirion come un\'app, sul tuo computer' }),
      el('p', { class: 'piccolo', testo: 'Un clic e Mirion ha la sua icona e la sua finestra, come un programma. Non si scarica niente: si aggiorna da sola.' })),
    el('div', { class: 'riga' }, cosa, chiudi))
}
