// «Le app sul telefono» sulla scrivania (Marco, 25-11-2026: «sulla mia dashboard in cervello fammi visualizzare la versione da
// telefono di Fit e di Trainer»): due telefoni uno accanto all'altro, vivi e da usare con il mouse. A sinistra Mirion Fit (il
// programma su questo computer, acceso se serve, come nella stanza del gestionale; senza programma la versione online), a destra
// Mirion Trainer sul telefono (trainer.html, la stessa pagina che si apre dal telefono abbinato).
import { el, api } from './base.js'
import { ic } from './icone.js'

const telefono = (nome, sotto, riquadro, apri) => el('figure', { class: 'telefono-finto' },
  el('div', { class: 'telefono-scocca' }, el('span', { class: 'telefono-isola', 'aria-hidden': 'true' }), riquadro),
  el('figcaption', {}, el('b', { testo: nome }), el('small', { class: 'sopra', testo: sotto }), apri))

async function indirizzoFit () {
  const { prodotti = [] } = await api('/api/prodotti')
  const p = prodotti.find(x => x.id === 'piatto') ?? prodotti.find(x => /fit|piatto/i.test(`${x.id} ${x.nome}`))
  if (!p) throw new Error('Mirion Fit non è fra i software di questo cervello.')
  if (p.programma?.ce || !p.online) {
    const r = await api('/api/prodotti/apri', { id: p.id, dentro: true })
    const u = new URL(r.aperto)
    if (!/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)) { u.hostname = location.hostname; u.port = String(+u.port + 10000) } // dal telefono abbinato
    return u.href
  }
  return p.online
}

export function casellaTelefoni () {
  const fit = el('iframe', { class: 'telefono-schermo', title: 'Mirion Fit, versione telefono', referrerpolicy: 'no-referrer', loading: 'lazy' })
  const trainer = el('iframe', { class: 'telefono-schermo', title: 'Mirion Trainer, versione telefono', src: '/trainer.html#oggi', loading: 'lazy' })
  const statoFit = el('small', { class: 'sopra', testo: 'accendo…' })
  indirizzoFit().then(u => { fit.src = u; statoFit.textContent = 'quello che vede il cliente' })
    .catch(e => { statoFit.textContent = e.message; fit.replaceWith(el('p', { class: 'vuoto telefono-schermo', testo: e.message })) })
  const ricarica = () => { for (const f of [fit, trainer]) if (f.src) f.src = f.src }
  const fila = el('div', { class: 'telefoni-fila' },
      el('figure', { class: 'telefono-finto' },
        el('div', { class: 'telefono-scocca' }, el('span', { class: 'telefono-isola', 'aria-hidden': 'true' }), fit),
        el('figcaption', {}, el('b', { testo: 'Mirion Fit' }), statoFit, el('a', { class: 'quieto piccolo', href: '#prodotto?id=piatto' }, ic('arrow-up-right'), 'Le card'))),
      telefono('Mirion Trainer', 'quello che vedi tu dal telefono', trainer, el('a', { class: 'quieto piccolo', href: '#clienti' }, ic('arrow-up-right'), 'I clienti')))
  adatta(fila)
  return el('section', { class: 'fascia telefoni-casella', 'aria-label': 'Le app sul telefono' },
    el('header', { class: 'telefoni-cima' }, el('h2', { testo: 'Le app sul telefono' }), el('span', { class: 'sopra piccolo', testo: 'si usano anche da qui' }),
      el('button', { type: 'button', class: 'quieto piccolo', onclick: ricarica, title: 'Ricarica i due telefoni' }, ic('arrows-clockwise'), 'Ricarica')),
    fila)
}

// «Le prove» (Marco, 28-11-2026: «fammi un'altra casella dove mi mostri delle semplici prove di come funzionano già riempite senza
// intaccare quelle esistenti», sotto il telefono): gli stessi due telefoni, ma con la demo delle web app (telefono/crea-demo.mjs), la
// stessa del tablet di Sava. Sta su GitHub Pages, su un altro indirizzo: i dati veri, Mirion Fit online e i clienti non si toccano
export const DEMO = 'https://marcogiani98mail-sketch.github.io/mirion-aggiornamenti/demo/'
export function casellaProve () {
  const fit = el('iframe', { class: 'telefono-schermo', title: 'Mirion Fit di prova, con dati inventati', referrerpolicy: 'no-referrer', loading: 'lazy' })
  const trainer = el('iframe', { class: 'telefono-schermo', title: 'Mirion Trainer di prova, con dati inventati', referrerpolicy: 'no-referrer', loading: 'lazy' })
  const stato = el('small', { class: 'sopra', testo: 'Giulia, cliente inventata' })
  // prima si guarda se la demo è online (si pubblica a mano, «Demo sul tablet»): se no si dice, invece di due telefoni vuoti
  fetch(DEMO + 'manifest.webmanifest', { cache: 'no-store' }).then(r => { if (!r.ok) throw new Error() })
    .then(() => { fit.src = DEMO + 'fit/#/diario'; trainer.src = DEMO + 'mirion/trainer.html#oggi' })
    .catch(() => { for (const f of [fit, trainer]) f.replaceWith(el('p', { class: 'vuoto telefono-schermo', testo: navigator.onLine === false ? 'Senza internet le prove non si vedono.' : 'Le prove non sono ancora online: si pubblicano da GitHub, Actions → «Demo sul tablet».' })) })
  const ricarica = () => { for (const f of [fit, trainer]) if (f.src) f.src = f.src }
  const fila = el('div', { class: 'telefoni-fila' },
    telefono('Mirion Fit', 'quello che vede il cliente', fit, stato),
    telefono('Mirion Trainer', 'quello che vede il trainer, con 4 clienti', trainer, el('a', { class: 'quieto piccolo', href: DEMO, target: '_blank', rel: 'noopener' }, ic('arrow-up-right'), 'A tutto schermo')))
  adatta(fila)
  return el('section', { class: 'fascia telefoni-casella prove-casella', 'aria-label': 'Le prove' },
    el('header', { class: 'telefoni-cima' }, el('h2', { testo: 'Le prove' }), el('span', { class: 'sopra piccolo', testo: 'già riempite, con dati inventati: quelle vere non si toccano' }),
      el('button', { type: 'button', class: 'quieto piccolo', onclick: ricarica, title: 'Ricarica i due telefoni' }, ic('arrows-clockwise'), 'Ricarica')),
    fila)
}

// «Mirion per agenzie immobiliari» (Marco, 29-11-2026: «mettilo anche su mirion»): la demo fatta per Uno Case, sotto le prove.
// A sinistra il gestionale dell'agenzia su uno schermo largo, a destra l'area clienti sul telefono: è la stessa pagina, quindi una
// visita prenotata dal telefono compare subito nelle richieste del gestionale. Dati inventati, nessun invio vero
export function casellaAgenzie () {
  const base = DEMO + 'immobiliare/'
  const gestionale = el('iframe', { class: 'agenzia-schermo', title: 'Il gestionale dell\'agenzia, con dati inventati', referrerpolicy: 'no-referrer', loading: 'lazy' })
  const clienti = el('iframe', { class: 'telefono-schermo', title: 'L\'area clienti dell\'agenzia, con dati inventati', referrerpolicy: 'no-referrer', loading: 'lazy' })
  fetch(base + 'index.html', { cache: 'no-store' }).then(r => { if (!r.ok) throw new Error() })
    .then(() => { gestionale.src = base + '#g/voi'; clienti.src = base + '#c/cerca' })
    .catch(() => { for (const f of [gestionale, clienti]) f.replaceWith(el('p', { class: 'vuoto ' + f.className, testo: navigator.onLine === false ? 'Senza internet la demo non si vede.' : 'La demo non è ancora online: si pubblica da GitHub, Actions → «Demo sul tablet».' })) })
  const ricarica = () => { for (const f of [gestionale, clienti]) if (f.src) f.src = f.src }
  const fila = el('div', { class: 'agenzie-fila' },
    el('figure', { class: 'agenzia-finta' }, gestionale,
      el('figcaption', {}, el('b', { testo: 'Il gestionale' }), el('small', { class: 'sopra', testo: 'quello che vede l\'agenzia (il tema Uno Case si sceglie in alto)' }))),
    telefono('L\'area clienti', 'quello che vede chi cerca o vende casa', clienti, el('a', { class: 'quieto piccolo', href: base, target: '_blank', rel: 'noopener' }, ic('arrow-up-right'), 'A tutto schermo')))
  return el('section', { class: 'fascia telefoni-casella agenzie-casella', 'aria-label': 'Mirion per agenzie immobiliari' },
    el('header', { class: 'telefoni-cima' }, el('h2', { testo: 'Mirion per agenzie immobiliari' }), el('span', { class: 'sopra piccolo', testo: 'la demo per Uno Case, con dati inventati' }),
      el('button', { type: 'button', class: 'quieto piccolo', onclick: ricarica, title: 'Ricarica la demo' }, ic('arrows-clockwise'), 'Ricarica')),
    fila)
}

// la stanza «Telefoni», nella barra a sinistra subito sotto la Scrivania (Marco, 26-11 notte: «la card dei telefoni aprimela sotto
// il computer a sinistra come visualizzazione»): la stessa card, da sola. Tornandoci i telefoni restano dove li avevi lasciati
export async function mostra (stanza) {
  if (stanza.querySelector('.telefoni-casella')) return
  stanza.replaceChildren(casellaTelefoni())
}

// i telefoni si adattano alla card (Marco, 26-11: «adatta bene i telefoni»): uno accanto all'altro finché ci stanno, se no uno
// sotto l'altro; il telefono intero (schermo compreso) si rimpicciolisce con zoom, così l'app dentro resta quella vera da 375 punti
// lo schermo è largo 390 punti come un iPhone vero (Marco, 26-11: «fai più largo il telefono»): con 278 le app si tagliavano
const LARGO = 412, ALTO = 870, MINIMO = .45
function adatta (fila) {
  const misura = () => {
    const w = fila.clientWidth; if (!w) return
    const gap = Math.min(56, Math.max(16, w * .04))
    const affiancati = (w - gap) / 2 / LARGO >= MINIMO
    const k = Math.min(1, affiancati ? (w - gap) / 2 / LARGO : w / LARGO)
    // in alto non più di quanto la finestra lascia vedere, così il telefono non si taglia
    const kAlto = Math.max(MINIMO, Math.min(1, (innerHeight - 220) / ALTO))
    fila.classList.toggle('impilati', !affiancati)
    fila.style.setProperty('--zoom', Math.min(k, kAlto).toFixed(3))
  }
  new ResizeObserver(misura).observe(fila)
  addEventListener('resize', misura)
}
