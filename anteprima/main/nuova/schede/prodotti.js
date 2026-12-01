// La scheda «Prodotti»: una carta per prodotto, con la fase (in sviluppo, beta, pubblico) e il pannello del kit. Il pannello di
// Mirion Alpha lo prepara il server nuovo (GET /api/prodotti), che chiede ad Alpha con il token admin salvato e cifrato qui: la
// pagina non vede mai il token, solo se c'è. Mirion Fit e Mirion Trainer vengono da Mirion Fit online con l'accesso del titolare
// (anche quello cifrato nel server); Uno Case, che non ha ancora un server suo, ha il pannello scritto a mano.
import { chiedi, el, ic, titolo, carta, vuoto, riga, fuori, avviso, giorno } from './comune.js'

const NOME_FASE = { sviluppo: 'in sviluppo', beta: 'beta', pubblico: 'pubblico' }
const n = v => (v == null ? '—' : String(v))
const euro = v => (v == null ? '—' : v.toFixed(2).replace('.', ','))

function cartaProdotto (p) {
  const pan = p.pannello
  const tasti = el('div', { class: 'tasti' })
  if (pan.prova) tasti.append(fuori(pan.prova.link, ic('prove'), 'Provalo'))
  const eventi = pan.eventi?.length ? el('ul', { class: 'eventi' }, pan.eventi.slice(0, 4).map(e => el('li', {}, e.testo))) : null
  return el('article', { class: 'carta prodotto', 'data-prodotto': p.id },
    el('h2', {}, el('span', { class: 'punto' + (pan.stato?.acceso ? ' acceso' : ''), 'aria-hidden': 'true' }), pan.nome,
      el('span', { class: 'fase ' + p.fase, title: p.fasiTesto }, NOME_FASE[p.fase] ?? p.fase)),
    riga(p.riga),
    el('div', { class: 'numeri' },
      el('div', {}, el('b', {}, n(pan.persone?.attivi)), el('span', {}, 'attivi')),
      // Fit e Trainer non hanno richieste in attesa: al loro posto gli inviti non ancora aperti (o i trainer mai visti)
      pan.persone?.inAttesa == null && pan.persone?.invitati != null
        ? el('div', {}, el('b', {}, n(pan.persone.invitati)), el('span', {}, p.id === 'trainer' ? 'mai visti' : p.id === 'fit' ? 'inviti aperti' : 'previste'))
        : el('div', {}, el('b', {}, n(pan.persone?.inAttesa)), el('span', {}, 'in attesa')),
      p.id === 'fit' && pan.dettagli
        ? el('div', {}, el('b', {}, n(pan.dettagli.entrati)), el('span', {}, 'clienti'))
        : p.id === 'trainer' && pan.dettagli
          ? el('div', {}, el('b', {}, n(pan.dettagli.trainer)), el('span', {}, 'trainer'))
          : el('div', {}, el('b', {}, euro(pan.costi?.totale)), el('span', {}, '€ nel mese'))),
    eventi, tasti.childNodes.length ? tasti : null)
}

// il collegamento con Alpha: indirizzo e token admin, salvati nel server nuovo (il token cifrato, non torna mai indietro)
function cartaCollega (alpha, ridisegna) {
  const indirizzo = el('input', { class: 'campo', type: 'url', name: 'indirizzo', placeholder: 'https://… (l\'indirizzo del server di Alpha)', 'aria-label': 'Indirizzo di Alpha', autocomplete: 'off', spellcheck: 'false', value: alpha.indirizzo ?? '' })
  const token = el('input', { class: 'campo', type: 'password', name: 'token', placeholder: alpha.tokenPresente ? 'Incolla un token nuovo' : 'Incolla il token admin', 'aria-label': 'Token admin di Alpha', autocomplete: 'off', spellcheck: 'false' })
  const esito = el('p', { class: 'errore', role: 'status', 'aria-live': 'polite' })
  const salva = el('button', { class: 'tasto', type: 'submit' }, ic('spunta'), 'Salva')
  const togli = alpha.tokenPresente ? el('button', { class: 'tasto quieto', type: 'button' }, 'Togli il token') : null
  const modulo = el('form', { class: 'modulo', autocomplete: 'off' }, indirizzo, token, esito, el('div', { class: 'tasti' }, salva, togli))
  modulo.onsubmit = async e => {
    e.preventDefault()
    const corpo = { indirizzo: indirizzo.value.trim() }
    if (token.value.trim()) corpo.token = token.value
    token.value = '' // il token non resta nella pagina
    salva.disabled = true; esito.textContent = ''
    try { await chiedi('/api/prodotti/alpha', corpo); await ridisegna() } catch (err) { esito.textContent = err.message; salva.disabled = false }
  }
  if (togli) togli.onclick = async () => {
    togli.disabled = true
    try { await chiedi('/api/prodotti/alpha/togli', {}); await ridisegna() } catch (err) { esito.textContent = err.message; togli.disabled = false }
  }
  return carta('Collega Mirion Alpha',
    riga(`Token admin: ${alpha.tokenPresente ? 'salvato, cifrato su questo computer' : 'non salvato'}. Il token resta nel server della Mirion nuova e non torna mai nella pagina.`),
    modulo)
}

// il collegamento con Mirion Fit online: il link della web app del titolare (o la sua chiave) e, se serve, l'indirizzo
function cartaCollegaFit (fit, ridisegna) {
  const chiave = el('input', { class: 'campo', type: 'password', name: 'chiave', placeholder: fit.chiavePresente ? 'Incolla un link nuovo' : 'Incolla il link della web app del titolare (con ?t=)', 'aria-label': 'Link o chiave del titolare di Mirion Fit', autocomplete: 'off', spellcheck: 'false' })
  const indirizzo = el('input', { class: 'campo', type: 'url', name: 'indirizzo', placeholder: 'https://….supabase.co/functions/v1/fit (si trova da solo)', 'aria-label': 'Indirizzo di Mirion Fit online', autocomplete: 'off', spellcheck: 'false', value: fit.scoperto ? '' : (fit.indirizzo ?? '') })
  const esito = el('p', { class: 'errore', role: 'status', 'aria-live': 'polite' })
  const salva = el('button', { class: 'tasto', type: 'submit' }, ic('spunta'), 'Salva')
  const togli = fit.chiavePresente ? el('button', { class: 'tasto quieto', type: 'button' }, 'Togli la chiave') : null
  const modulo = el('form', { class: 'modulo', autocomplete: 'off' }, chiave, indirizzo, esito, el('div', { class: 'tasti' }, salva, togli))
  modulo.onsubmit = async e => {
    e.preventDefault()
    const corpo = {}
    if (chiave.value.trim()) corpo.chiave = chiave.value
    if (indirizzo.value.trim()) corpo.indirizzo = indirizzo.value.trim()
    chiave.value = '' // la chiave non resta nella pagina
    salva.disabled = true; esito.textContent = ''
    try { await chiedi('/api/prodotti/fit', corpo); await ridisegna() } catch (err) { esito.textContent = err.message; salva.disabled = false }
  }
  if (togli) togli.onclick = async () => {
    togli.disabled = true
    try { await chiedi('/api/prodotti/fit/togli', {}); await ridisegna() } catch (err) { esito.textContent = err.message; togli.disabled = false }
  }
  const strada = fit.strada === 'trainer' ? ' I numeri arrivano dalla lettura del titolare: il pannello vero di Fit online non è ancora pubblicato.' : ''
  return carta('Collega Mirion Fit e Trainer',
    riga(`Chiave del titolare: ${fit.chiavePresente ? 'salvata, cifrata su questo computer' : 'non salvata'}. Usa il link della web app del titolare che hai già sul telefono: un link nuovo può spegnere il più vecchio, perché Fit online ne tiene 3.${strada}`),
    riga('Dei clienti arrivano solo i numeri, mai i nomi né i dati.'),
    modulo)
}

// il pannello a mano di un prodotto senza server (Uno Case): tappa, prossimo passo, persone previste, costo stimato, i passi fatti
function cartaAMano (p, tappe, ridisegna) {
  const d = p.aMano
  const tappa = el('select', { class: 'campo', name: 'tappa', 'aria-label': 'Tappa' }, ...Object.entries(tappe).map(([v, t]) => el('option', { value: v, ...(v === d.tappa ? { selected: '' } : {}) }, t)))
  const prossimo = el('input', { class: 'campo', name: 'prossimo', placeholder: 'Il prossimo passo', 'aria-label': 'Il prossimo passo', value: d.prossimo ?? '' })
  const persone = el('input', { class: 'campo', name: 'persone', type: 'number', min: '0', step: '1', placeholder: 'Persone che lo useranno', 'aria-label': 'Persone che lo useranno', value: d.persone ?? '' })
  const costo = el('input', { class: 'campo', name: 'costo', type: 'number', min: '0', step: '0.01', placeholder: 'Costo stimato al mese, in €', 'aria-label': 'Costo stimato al mese in euro', value: d.costoMese ?? '' })
  const esito = el('p', { class: 'errore', role: 'status', 'aria-live': 'polite' })
  const salva = el('button', { class: 'tasto', type: 'submit' }, ic('spunta'), 'Salva')
  const sopra = t => el('label', { class: 'sopra' }, t)
  const modulo = el('form', { class: 'modulo', autocomplete: 'off' }, sopra('Tappa'), tappa, sopra('Prossimo passo'), prossimo, sopra('Persone previste'), persone, sopra('Costo stimato al mese (€)'), costo, esito, el('div', { class: 'tasti' }, salva))
  const manda = async (corpo, tasto) => {
    tasto.disabled = true; esito.textContent = ''
    try { await chiedi('/api/prodotti/a-mano', { id: p.id, ...corpo }); await ridisegna() } catch (err) { esito.textContent = err.message; tasto.disabled = false }
  }
  modulo.onsubmit = e => { e.preventDefault(); manda({ tappa: tappa.value, prossimo: prossimo.value, persone: persone.value, costoMese: costo.value }, salva) }
  const quando = el('input', { class: 'campo', name: 'quando', type: 'date', 'aria-label': 'Quando', value: new Date().toISOString().slice(0, 10) })
  const cosa = el('input', { class: 'campo', name: 'cosa', placeholder: 'Cosa è successo (demo fatta, preventivo mandato…)', 'aria-label': 'Cosa è successo' })
  const aggiungi = el('button', { class: 'tasto quieto', type: 'submit' }, ic('avanti'), 'Aggiungi')
  const nuovo = el('form', { class: 'modulo', autocomplete: 'off' }, sopra('I passi fatti'), quando, cosa, el('div', { class: 'tasti' }, aggiungi))
  nuovo.onsubmit = e => { e.preventDefault(); manda({ passo: { quando: quando.value, testo: cosa.value } }, aggiungi) }
  const passi = d.passi.length
    ? el('ul', { class: 'eventi' }, d.passi.slice(0, 12).map(x => {
      const togli = el('button', { class: 'tasto quieto', type: 'button', 'aria-label': 'Togli questo passo' }, 'Togli')
      togli.onclick = () => manda({ togliPasso: x.id }, togli)
      return el('li', {}, el('span', {}, giorno(x.quando + 'T12:00:00Z') + ' · ' + x.testo), ' ', togli)
    }))
    : vuoto('Nessun passo segnato.')
  return carta(p.nome + ' a mano',
    riga('Non ha ancora un server suo: scrivi tu a che punto è. Si vede solo qui, nella regia.'),
    modulo, nuovo, passi)
}

export async function apri (main) {
  titolo(main, 'Prodotti', 'prodotti', 'Come stanno le cose che hai creato per gli altri. Ogni prodotto passa da tre fasi: in sviluppo (lo vedete solo tu e il socio, nelle Anteprime e nelle Prove), beta (tester e clienti beta, con dati veri), pubblico.')
  const g = el('div', { class: 'griglia' }, vuoto('Carico…'))
  main.append(g)
  const ridisegna = async () => {
    try {
      const { prodotti, alpha, fit, tappe } = await chiedi('/api/prodotti?rileggi=1')
      const { capo } = await chiedi('/api/persone').catch(() => ({ capo: false }))
      g.replaceChildren(...prodotti.map(cartaProdotto), ...(capo ? [cartaCollega(alpha, ridisegna), cartaCollegaFit(fit, ridisegna), ...prodotti.filter(p => p.aMano).map(p => cartaAMano(p, tappe, ridisegna))] : [avviso('I collegamenti con Alpha e Mirion Fit li cambia solo il proprietario.')]))
    } catch (e) { g.replaceChildren(vuoto(e.message)) }
  }
  await ridisegna()
}
