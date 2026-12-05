// La scheda «Prodotti»: una carta per prodotto, con la fase (in sviluppo, beta, pubblico) e il pannello del kit. Il pannello di
// Mirion Alpha lo prepara il server nuovo (GET /api/prodotti), che chiede ad Alpha con il token admin salvato e cifrato qui: la
// pagina non vede mai il token, solo se c'è. Mirion Fit e Mirion Trainer vengono da Mirion Fit online con l'accesso del titolare
// (anche quello cifrato nel server); Uno Case, che non ha ancora un server suo, ha il pannello scritto a mano.
import { chiedi, el, ic, titolo, carta, vuoto, riga, fuori, avviso, giorno, conferma } from './comune.js'

const NOME_FASE = { sviluppo: 'in sviluppo', beta: 'beta', pubblico: 'pubblico' }
const n = v => (v == null ? '0' : String(v))
const euro = v => (v == null ? '0,00' : v.toFixed(2).replace('.', ','))

// porta alla carta che collega un prodotto (e la fa brillare un momento)
function vaiA (id) {
  const c = document.getElementById(id)
  if (!c) return
  c.scrollIntoView({ behavior: 'smooth', block: 'center' })
  c.classList.remove('evidenzia'); void c.offsetWidth; c.classList.add('evidenzia')
  c.querySelector('input, button')?.focus({ preventScroll: true })
}

function cartaProdotto (p) {
  const pan = p.pannello
  const collegato = Boolean(pan.stato?.acceso) || Boolean(p.aMano)
  const tasti = el('div', { class: 'tasti' })
  if (pan.prova) tasti.append(fuori(pan.prova.link, ic('prove'), 'Provalo'))
  const collega = p.id === 'alpha' ? 'collega-alpha' : ['fit', 'trainer'].includes(p.id) ? 'collega-fit' : null
  if (!collegato && collega) { const b = el('button', { class: 'tasto', type: 'button' }, ic('api'), 'Collega'); b.onclick = () => vaiA(collega); tasti.prepend(b) }
  const dettaglio = el('div', { class: 'prodotto-dettaglio', hidden: true })
  // un numero si tocca: apre quello che conta (la lista, i clienti, i costi); senza collegamento porta a «Collega»
  const numero = (valore, nome, cosa) => {
    const b = el('button', { class: 'numero-tasto', type: 'button', title: collegato ? 'Tocca per vedere' : 'Non ancora collegato: tocca per collegarlo' }, el('b', {}, valore), el('span', {}, nome))
    b.onclick = () => {
      if (!collegato) return collega ? vaiA(collega) : null
      if (typeof cosa === 'string') { location.hash = cosa; return }
      const gia = !dettaglio.hidden && dettaglio.dataset.cosa === nome
      dettaglio.hidden = gia; dettaglio.dataset.cosa = nome
      if (!gia) dettaglio.replaceChildren(el('p', { class: 'sopra' }, nome), cosa())
    }
    return b
  }
  const eventiDi = tipi => () => {
    const lista = (pan.eventi ?? []).filter(e => tipi.includes(e.tipo))
    return lista.length ? el('ul', { class: 'eventi' }, lista.map(e => el('li', {}, e.testo, e.quando ? el('span', { class: 'dove' }, giorno(e.quando)) : null))) : vuoto('Nessuno per adesso.')
  }
  const costi = () => (pan.costi?.voci?.length ? el('ul', { class: 'righe-costi' }, pan.costi.voci.map(v => el('li', {}, el('span', { class: 'chi' }, v.nome), el('b', {}, euro(v.euro) + ' €')))) : vuoto('Nessun costo questo mese.'))
  const verso = ['fit', 'trainer'].includes(p.id) ? 'trainer' : null
  const eventi = pan.eventi?.length ? el('ul', { class: 'eventi' }, pan.eventi.slice(0, 4).map(e => el('li', {}, e.testo))) : null
  return el('article', { class: 'carta prodotto', 'data-prodotto': p.id },
    el('h2', {}, el('span', { class: 'punto' + (pan.stato?.acceso ? ' acceso' : ''), 'aria-hidden': 'true' }), pan.nome,
      el('span', { class: 'fase ' + p.fase, title: p.fasiTesto }, NOME_FASE[p.fase] ?? p.fase)),
    riga(p.riga),
    el('div', { class: 'numeri' + (collegato ? '' : ' spenti') },
      numero(n(pan.persone?.attivi), 'attivi', verso ?? eventiDi(['accesso'])),
      // Fit e Trainer non hanno richieste in attesa: al loro posto gli inviti non ancora aperti (o i trainer mai visti)
      pan.persone?.inAttesa == null && pan.persone?.invitati != null
        ? numero(n(pan.persone.invitati), p.id === 'trainer' ? 'mai visti' : p.id === 'fit' ? 'inviti aperti' : 'previste', verso ?? eventiDi(['invito']))
        : numero(n(pan.persone?.inAttesa), 'in attesa', verso ?? eventiDi(['richiesta'])),
      p.id === 'fit' && pan.dettagli
        ? numero(n(pan.dettagli.entrati), 'clienti', 'trainer')
        : p.id === 'trainer' && pan.dettagli
          ? numero(n(pan.dettagli.trainer), 'trainer', 'trainer')
          : numero(euro(pan.costi?.totale), '€ nel mese', costi)),
    collegato ? null : el('p', { class: 'dove' }, collega ? 'Non ancora collegato: i numeri arrivano appena lo colleghi.' : 'Nessun numero ancora.'),
    dettaglio, eventi, tasti.childNodes.length ? tasti : null)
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
    if (!(await conferma('Togliere il token admin di Alpha? I numeri di Alpha smettono di arrivare finché non lo rimetti.', { si: 'Togli' }))) return
    togli.disabled = true
    try { await chiedi('/api/prodotti/alpha/togli', {}); await ridisegna() } catch (err) { esito.textContent = err.message; togli.disabled = false }
  }
  return Object.assign(carta('Collega Mirion Alpha',
    riga(`Token admin: ${alpha.tokenPresente ? 'salvato, cifrato su questo computer' : 'non salvato'}. Il token resta nel server della Mirion nuova e non torna mai nella pagina.`),
    modulo), { id: 'collega-alpha' })
}

// il collegamento con Mirion Fit online: il link della web app del titolare (o la sua chiave) e, se serve, l'indirizzo
function cartaCollegaFit (fit, ridisegna) {
  const chiave = el('input', { class: 'campo', type: 'password', name: 'chiave', placeholder: fit.chiavePresente ? 'Incolla un link nuovo' : 'Incolla il link di Mirion Trainer del tuo telefono (con ?o=)', 'aria-label': 'Link o chiave del titolare di Mirion Fit', autocomplete: 'off', spellcheck: 'false' })
  const indirizzo = el('input', { class: 'campo', type: 'url', name: 'indirizzo', placeholder: 'Indirizzo di Fit online: lascialo vuoto, si trova da solo', 'aria-label': 'Indirizzo di Mirion Fit online', autocomplete: 'off', spellcheck: 'false', value: fit.scoperto ? '' : (fit.indirizzo ?? '') })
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
    if (!(await conferma('Togliere la chiave di Mirion Fit da questo computer?', { si: 'Togli' }))) return
    togli.disabled = true
    try { await chiedi('/api/prodotti/fit/togli', {}); await ridisegna() } catch (err) { esito.textContent = err.message; togli.disabled = false }
  }
  const strada = fit.strada === 'trainer' ? ' I numeri arrivano dalla lettura del titolare: il pannello vero di Fit online non è ancora pubblicato.' : ''
  // sul computer di Marco c'è la firma da titolare (la stessa della Mirion di oggi): Fit si collega da sola, il link non serve
  if (fit.firmaDaSola) {
    return Object.assign(carta('Collega Mirion Fit e Trainer',
      el('p', { class: 'nota bene' }, ic('spunta'), ' Collegata da sola: questo computer ha la firma da titolare, la stessa della Mirion di oggi. Non devi incollare niente.' + strada),
      riga('Dei clienti arrivano solo i numeri, mai i nomi né i dati.'),
      el('details', { class: 'piu' }, el('summary', {}, 'Usa invece un link di Mirion Trainer'), modulo)), { id: 'collega-fit' })
  }
  // la Mirion di un trainer, collegata col pacchetto di Marco
  if (fit.pacchetto) {
    const via = el('button', { class: 'tasto quieto', type: 'button' }, 'Togli il pacchetto')
    via.onclick = async () => {
      if (!(await conferma('Togliere il pacchetto di Mirion Trainer da questo computer? Per ricollegarti ti servirà di nuovo il file.', { si: 'Togli' }))) return
      via.disabled = true
      try { await chiedi('/api/prodotti/fit/pacchetto/togli', {}); await ridisegna() } catch (err) { esito.textContent = err.message; via.disabled = false }
    }
    return Object.assign(carta('Collega Mirion Fit e Trainer',
      el('p', { class: 'nota bene' }, ic('spunta'), ` Collegata come ${fit.pacchetto.nome}, con il pacchetto di Marco${fit.pacchetto.scade ? ' (vale fino al ' + giorno(fit.pacchetto.scade + 'T12:00:00Z') + ')' : ''}.`),
      riga('La chiave del pacchetto è salvata cifrata su questo computer e non torna mai nella pagina.'),
      esito, el('div', { class: 'tasti' }, via)), { id: 'collega-fit' })
  }
  return Object.assign(carta('Collega Mirion Fit e Trainer',
    riga(`Chiave del titolare: ${fit.chiavePresente ? 'salvata, cifrata su questo computer' : 'non salvata'}. Incolla il link di Mirion Trainer che hai sul telefono (Mirion di oggi: Clienti → «Sul telefono» → «Senza il computer»). Il secondo campo lascialo vuoto.${strada}`),
    riga('Dei clienti arrivano solo i numeri, mai i nomi né i dati.'),
    modulo), { id: 'collega-fit' })
}

// Marco: il pacchetto per un trainer (5-12-2026). Un nome, se vuoi una scadenza, un bottone: si scarica il file da mandare al trainer,
// con la licenza e la sua chiave (mai quella di Marco). Il trainer installa Mirion e lo apre da «Clienti di Trainer»
function cartaPacchettoTrainer (fit) {
  const nome = el('input', { class: 'campo', name: 'nome', maxlength: '60', required: '', placeholder: 'Il nome del trainer, es. Claudio', 'aria-label': 'Il nome del trainer', autocomplete: 'off' })
  const scade = el('input', { class: 'campo', name: 'scade', type: 'date', 'aria-label': 'Vale fino al (vuoto: per sempre)', title: 'Vale fino al (vuoto: per sempre)' })
  const esito = el('p', { class: 'errore', role: 'status', 'aria-live': 'polite' })
  const vai = el('button', { class: 'tasto', type: 'submit' }, ic('importa'), 'Prepara il pacchetto')
  const fatto = el('div', {})
  const modulo = el('form', { class: 'modulo', autocomplete: 'off' }, el('label', { class: 'sopra' }, 'Il nome'), nome, el('label', { class: 'sopra' }, 'Vale fino al (vuoto: per sempre)'), scade, esito, el('div', { class: 'tasti' }, vai))
  modulo.onsubmit = async e => {
    e.preventDefault()
    vai.disabled = true; esito.textContent = ''
    try {
      const r = await chiedi('/api/prodotti/trainer/pacchetto', { nome: nome.value, scade: scade.value })
      scarica(r.nomeFile, r.contenuto)
      nome.value = ''; scade.value = ''
      if (!elenco.querySelector('li')) elenco.replaceChildren()
      elenco.prepend(el('li', {}, `${giorno(new Date().toISOString())} · ${r.nome}${r.scade ? ' · fino al ' + giorno(r.scade + 'T12:00:00Z') : ''}`))
      fatto.replaceChildren(el('p', { class: 'nota bene' }, ic('spunta'), ` Scaricato «${r.nomeFile}».`),
        el('ol', { class: 'passi' },
          el('li', {}, 'Manda il file a ', el('b', {}, r.nome), ' in privato (non in un gruppo): apre Mirion Trainer come lui.'),
          el('li', {}, 'Lui installa Mirion dal link di sempre: ', fuori(SCARICA, 'scarica Mirion'), '.'),
          el('li', {}, 'In Mirion apre «Clienti di Trainer» → «Apri il pacchetto» e sceglie il file. Fatto: vede i suoi clienti.')),
        riga('Se il file finisce in mano ad altri: sospendi o togli il trainer dalla palestra e il file non apre più niente.'))
    } catch (err) { esito.textContent = err.message }
    vai.disabled = false
  }
  const elenco = el('ul', { class: 'eventi' }, (fit.pacchettiDati ?? []).slice(0, 12).map(x => el('li', {}, `${giorno(x.quando)} · ${x.nome}${x.scade ? ' · fino al ' + giorno(x.scade + 'T12:00:00Z') : ''}`)))
  if (!fit.pacchettiDati?.length) elenco.append(vuoto('Nessun pacchetto preparato da qui.'))
  return Object.assign(carta('Dai Mirion Trainer a un trainer',
    riga('Un file solo con tutto quello che serve: la licenza firmata da te e la chiave del trainer. La tua chiave non esce da questo computer, e quella del trainer qui non resta.'),
    modulo, fatto, el('p', { class: 'sopra' }, 'Già preparati'), elenco), { id: 'pacchetto-trainer' })
}
export const SCARICA = 'https://github.com/marcogiani98mail-sketch/mirion-aggiornamenti/releases/latest'
// un file che la pagina scarica (il pacchetto): niente passa da altri siti
function scarica (nomeFile, contenuto) {
  const url = URL.createObjectURL(new Blob([contenuto], { type: 'application/json' }))
  const a = el('a', { href: url, download: nomeFile, hidden: '' })
  document.body.append(a); a.click(); a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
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
      const togli = el('button', { class: 'tasto piccolo quieto elimina', type: 'button', 'aria-label': 'Togli questo passo' }, ic('cestino'), 'Togli')
      togli.onclick = async () => { if (await conferma(`Togliere il passo «${x.testo}»?`, { si: 'Togli' })) manda({ togliPasso: x.id }, togli) }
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
      g.replaceChildren(...prodotti.map(cartaProdotto), ...(capo ? [cartaCollega(alpha, ridisegna), cartaCollegaFit(fit, ridisegna), ...(fit.puoDarePacchetti ? [cartaPacchettoTrainer(fit)] : []), ...prodotti.filter(p => p.aMano).map(p => cartaAMano(p, tappe, ridisegna))] : [avviso('I collegamenti con Alpha e Mirion Fit li cambia solo il proprietario.')]))
    } catch (e) { g.replaceChildren(vuoto(e.message)) }
  }
  await ridisegna()
}
