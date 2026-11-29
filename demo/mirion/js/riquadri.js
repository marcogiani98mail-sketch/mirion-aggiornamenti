// Le caselle della scrivania, come widget (Marco, 20-11). Si trascinano prese dove capita; lasciata al centro di un'altra,
// una casella fa con quella una cartella a schede. Passandoci sopra compaiono ⛶ schermo intero, − rimpicciolisci, ✕ togli;
// l'angolo in basso a destra allarga (a colonne su dodici, e in altezza; doppio clic: altezza automatica).
import { el } from './base.js'
import { ic } from './icone.js'
import { MISURA, salva, ordinabile, nuovoId, scrivania, avvisa } from './su-misura.js'

export const TITOLI = { adesso: 'Adesso', giorni: 'I prossimi giorni', cervello: 'Oggi nel cervello', progetti: 'I progetti', 'senza-data': 'Senza data',
  scadute: 'Task', accessi: 'Lavoro', cerca: 'Cerca', diario: 'Diario', conti: 'Conti', gestionali: 'I gestionali', 'studio-pt': 'Claudio', notizie: 'Notizie', lavagne: 'Lavagna', notifiche: 'Notifiche', versioni: 'Le versioni', programmi: 'I programmi', 'da-chiudere': 'Da chiudere', nascoste: 'Nascoste', telefoni: 'Le app sul telefono', beta: 'Accessi beta' }

// dove stanno le caselle che si disegnano: la scrivania, o un'altra stanza fatta a caselle (la Squadra: Marco, 22-11:
// «dammi la possibilità di personalizzare come nella scrivania anche queste parti»); la imposta griglia()
let F = { dove: () => scrivania(), titoli: TITOLI, scrivania: true }
const R = () => F.dove().riquadri, G = () => F.dove().gruppi
const riq = id => R()?.find(r => r.id === id)
const membri = g => R().filter(r => r.gruppo === g && !r.nascosto)
const gruppo = id => G().find(g => g.id === id)
let intero = null // la casella aperta a schermo intero, finché non la chiudi

// Lo spazio si riempie (Marco, 20-11: «se sposto due caselle piccole… vicino ad una grossa… non si copre lo spazio in più»):
// la griglia ha righe sottili (PASSO pixel) e ogni casella ne prende quante ne servono alla sua altezza, più lo SPAZIO fra le caselle.
// Così due caselle basse si mettono una sotto l'altra accanto a una alta, invece di aspettare che finisca la riga.
const PASSO = 4, SPAZIO = 16
const osservaDa = box => { let g = box.parentElement?.closest('.griglia-riquadri'); while (g && !g._osserva) g = g.parentElement?.closest('.griglia-riquadri'); g?._osserva?.observe(box) }
// Il contenuto in proporzione alla casella (Marco, 20-11: «le proporzioni… proporzionate alla grandezza della casella, come se fosse
// un sito che si deve visualizzare indipendentemente dalla riduzione»): testo, tasti e spazi crescono e calano con la larghezza
// con la radice quadrata, così il cambio è dolce (BASE pixel = grandezza normale), fra MINIMA e MASSIMA; sotto i 720 pixel il contenuto va anche in colonna (su-misura.css).
export const SCALA = { BASE: 1200, MINIMA: 0.8, MASSIMA: 1.1 }
const scala = l => Math.round(Math.min(SCALA.MASSIMA, Math.max(SCALA.MINIMA, Math.sqrt(l / SCALA.BASE))) * 50) / 50
// le misure dell'ultima volta: quando la scrivania si ridisegna ogni card riparte dalla sua altezza, invece di nascere schiacciata e
// poi saltare (era il tremolio di tutta la finestra)
const misure = new Map()
const adatta = box => {
  const misura = box.getBoundingClientRect(), s = String(scala(misura.width))
  if (!misura.width && !misura.height) return // fuori dalla pagina: tiene le misure di prima
  if (box.style.getPropertyValue('--scala') !== s) box.style.setProperty('--scala', s)
  if (!box.classList.contains('intero')) { const righe = Math.ceil((misura.height + SPAZIO) / PASSO); box.style.setProperty('--righe', righe); if (box.dataset.id) misure.set(box.dataset.id, { righe, s }) }
}

// contenuti: id → funzione che costruisce il contenuto. Ridà la griglia ordinata e misurata.
// opz (per le altre stanze): dove (la disposizione delle sue caselle), titoli, vuoto (cosa dire se le ha tolte tutte);
// spazi: per le caselle che hanno una stanza tutta loro, dove porta il doppio clic (le altre si aprono a schermo intero)
export function griglia (contenuti, ridisegna, opz = {}) {
  F = opz.dove ? { dove: opz.dove, titoli: opz.titoli ?? {}, scrivania: false } : { dove: () => scrivania(), titoli: TITOLI, scrivania: true }
  F.spazi = opz.spazi ?? {}; F.contenuti = contenuti; F.ridisegna = ridisegna
  const g = el('div', { class: 'griglia-riquadri' }), fatti = new Set()
  // le sezioni per categoria (Marco, 27-11-2026: «metti tutte le caselle di Mirion scrivania diverse e sezionate per categoria, in
  // questo caso dividi solo quelle di Mirion Fit»): opz.sezione(id) dice la categoria di una card (o null: resta sciolta, come
  // prima); le card della stessa categoria vanno in un riquadro largo con il nome della sezione e un colore suo, dove sta la prima
  // di loro. Dentro la sezione si spostano, si allargano e si mettono in cartella come sempre; la disposizione salvata non cambia
  const sezioni = {}, diSezione = r => opz.sezione?.(r.id) ?? null
  F.sezioni = Boolean(opz.sezione && opz.sezioni)
  const metti = (r, box) => {
    const k = diSezione(r)
    if (!k || !opz.sezioni?.[k]) return g.append(box)
    if (!sezioni[k]) { sezioni[k] = sezioneScatola(k, opz.sezioni[k]); g.append(sezioni[k].box) }
    sezioni[k].griglia.append(box)
  }
  for (const r of R()) {
    if (r.nascosto || !contenuti[r.id]) continue
    if (r.gruppo && membri(r.gruppo).length < 2) r.gruppo = null // una cartella rimasta con una casella sola si scioglie subito
    if (!r.gruppo) { metti(r, scatola(r.id, [r], contenuti, ridisegna)); continue }
    if (fatti.has(r.gruppo)) continue
    fatti.add(r.gruppo); metti(r, scatola(r.gruppo, membri(r.gruppo), contenuti, ridisegna)) // una cartella va nella sezione della sua prima card
  }
  if (!g.childElementCount && opz.vuoto) g.append(opz.vuoto)
  else if (!g.childElementCount) g.append(el('div', { class: 'vuoto riquadri-vuoto' }, el('p', { testo: 'Questa scrivania è vuota: le card sono fra le icone qui sopra: un clic e tornano qui.' })))
  // ogni volta che una casella cambia altezza (contenuto, rimpicciolita, allargata) si ricontano le sue righe
  // un osservatore per ogni griglia (prima era uno solo per tutte: quando un'altra stanza disegnava la sua griglia, la scrivania smetteva
  // di misurarsi e al cambio scheda le card restavano con l'altezza vecchia, una sopra l'altra)
  g._osserva?.disconnect()
  const ro = new ResizeObserver(voci => voci.forEach(v => adatta(v.target)))
  g._osserva = ro
  for (const box of g.querySelectorAll(':scope > .riquadro, :scope > .sezione-riquadri, .sezione-riquadri > .griglia-riquadri > .riquadro')) {
    const m = box.dataset.id && misure.get(box.dataset.id)
    if (m && !box.style.getPropertyValue('--righe')) { box.style.setProperty('--righe', m.righe); box.style.setProperty('--scala', m.s) }
    ro.observe(box)
  }
  // le caselle si lasciano nella colonna che vuoi (Marco, 25-11 sera: «il posizionamento delle card deve essere più libero… si devono
  // incastrare ma con più libertà»): dove la lasci resta la sua colonna, e le altre salgono a riempire i buchi (su-misura.css, dense)
  const sposta = { colonne: 12, fatto: (ids, posto) => { riordina(ids); if (posto) colonna(posto.id, posto.colonna); salva() }, unisci: (a, b) => { unisci(a, b); salva(); ridisegna() } }
  ordinabile(g, sposta)
  // dentro una sezione le card si spostano fra loro (una card trascinata non esce dalla sua categoria)
  for (const s of Object.values(sezioni)) ordinabile(s.griglia, sposta)
  return g
}

// il riquadro di una sezione: largo quanto la scrivania, con il nome, una riga che dice cosa contiene e dentro la sua griglia
// (le stesse dodici colonne); il colore lo dà data-sezione (su-misura.css)
function sezioneScatola (k, { nome, sopra = '', icona = 'squares-four', marchio = '' }) {
  const griglia = el('div', { class: 'griglia-riquadri' })
  const box = el('section', { class: 'sezione-riquadri', 'data-sezione': k, 'aria-label': `${marchio ? marchio + ' · ' : ''}${nome}` },
    el('header', { class: 'sezione-cima' }, el('span', { class: 'sezione-segno', 'aria-hidden': 'true' }, ic(icona)),
      el('div', {}, marchio ? el('small', { class: 'sezione-marchio', testo: marchio }) : null, el('h2', { testo: nome })),
      sopra ? el('span', { class: 'sopra piccolo', testo: sopra }) : null),
    griglia)
  return { box, griglia }
}

// la colonna dove comincia una casella (o tutte quelle di una cartella)
function colonna (id, n) {
  for (const r of gruppo(id) ? membri(id) : [riq(id)].filter(Boolean)) r.colonna = n
}

// il nuovo ordine: una cartella porta con sé le sue caselle; le nascoste restano in fondo
// con le sezioni (F.sezioni) si spostano solo le card trascinate, nei posti che già occupavano: così una sezione resta dov'era,
// e le card fuori dalle sezioni non le saltano davanti o dietro
function riordina (ids) {
  const in_ordine = ids.flatMap(id => gruppo(id) ? membri(id) : [riq(id)]).filter(Boolean)
  if (!F.sezioni) { F.dove().riquadri = [...in_ordine, ...R().filter(r => !in_ordine.includes(r))]; return }
  const tutte = [...R()], posti = tutte.map((r, i) => in_ordine.includes(r) ? i : -1).filter(i => i >= 0)
  posti.forEach((p, k) => { tutte[p] = in_ordine[k] })
  F.dove().riquadri = tutte
}

// a (casella o cartella) lasciata al centro di b: vanno nella stessa cartella, e si vede quella appena entrata
function unisci (a, b) {
  const chi = gruppo(a) ? membri(a) : [riq(a)]
  let dove = gruppo(b)?.id
  if (!dove) { dove = nuovoId('gruppo'); riq(b).gruppo = dove; G().push({ id: dove, nome: 'Cartella', scelto: b }) }
  const capo = membri(dove)[0]
  chi.forEach(r => { r.gruppo = dove; r.larghezza = capo.larghezza; r.altezza = capo.altezza; r.piccolo = false })
  gruppo(dove).scelto = chi[0].id
  const resto = R().filter(r => !chi.includes(r)), ultimo = resto.lastIndexOf(membri(dove).filter(r => !chi.includes(r)).at(-1))
  F.dove().riquadri = [...resto.slice(0, ultimo + 1), ...chi, ...resto.slice(ultimo + 1)]
}

// una scatola: una casella sola, o una cartella con le schede; le misure stanno sulla prima casella
// ridisegna una casella sola, senza ricaricare la scrivania (Marco, 26-11: «quando sposto o clicco su una task dentro una
// cartella non ricaricare tutto»): la cartella rimasta con una casella sola torna quella casella
function rifai (vecchio, id) {
  if (!vecchio?.isConnected || !F.contenuti) return F.ridisegna?.()
  let lista = gruppo(id) ? membri(id) : [riq(id)].filter(Boolean)
  if (gruppo(id) && lista.length < 2) { lista.forEach(r => { r.gruppo = null }); const gs = G(), i = gs.findIndex(g => g.id === id); if (i >= 0) gs.splice(i, 1); id = lista[0]?.id }
  if (!id || !lista.length) { vecchio.remove(); return null }
  const nuovo = scatola(id, lista, F.contenuti, F.ridisegna)
  vecchio.replaceWith(nuovo); osservaDa(nuovo)
  return nuovo
}
// una scheda tirata fuori: la cartella si ridisegna da sola e la scheda le compare accanto, già una card che si sposta
function fuoriQui (box, g, chi) {
  estrai(g, chi)
  const resta = rifai(box, g); salva()
  const r = riq(chi)
  if (!resta || !r || !F.contenuti) return F.ridisegna?.()
  const nuovo = scatola(chi, [r], F.contenuti, F.ridisegna)
  resta.after(nuovo); osservaDa(nuovo)
  nuovo.classList.add('appena-uscita'); setTimeout(() => nuovo.classList.remove('appena-uscita'), 900)
}

function scatola (id, lista, contenuti, ridisegna) {
  // la pagina completa di una card: un indirizzo, o una funzione che lo dà al momento (Piatto: dal suo riepilogo, prodotto.js);
  // gli spazi di questa griglia, presi adesso: F cambia quando si disegna un'altra stanza a caselle
  const spazi = F.spazi, spazio = c => { const x = spazi[c]; return typeof x === 'function' ? x() : x }
  const capo = lista[0], cart = lista.length > 1 ? gruppo(id) : null, mostrata = cart ? riq(cart.scelto) ?? capo : capo
  const titolo = cart ? cart.nome : F.titoli[capo.id]
  const misure = campi => { lista.map(r => riq(r.id)).filter(Boolean).forEach(r => Object.assign(r, campi)); salva() }
  const box = el('div', { class: 'riquadro' + (capo.piccolo ? ' piccolo' : '') + (cart ? ' cartella' : '') + (intero === id ? ' intero' : ''), 'data-id': id, 'data-colore': capo.colore ?? null,
    // «Adesso» (Marco, 24-11 sera: «fai che la prima si adatti veramente, se la metto piccola c'è tantissimo spazio vuoto sotto»): è
    // alta quanto il suo contenuto, sempre; l'altezza tirata con l'angolo vale per le altre caselle
    style: { '--larghezza': capo.larghezza, '--colonna': capo.colonna ? Math.max(1, Math.min(capo.colonna, 13 - (capo.larghezza ?? 12))) : null, height: capo.altezza && !capo.piccolo && intero !== id && id !== 'adesso' ? capo.altezza + 'px' : null }, 'data-non-trascinare': intero === id ? '' : null })
  const tasto = (segno, etichetta, fai) => el('button', { type: 'button', class: 'riquadro-tasto', 'aria-label': `${etichetta}: ${titolo}`, title: etichetta, onclick: fai }, ic(segno))
  const comandi = el('div', { class: 'riquadro-comandi', 'data-non-trascinare': '' },
    tasto('sparkle', 'Colore', e => colori(e.currentTarget, capo.colore, colore => { misure({ colore }); ridisegna() })),
    // ⛶ apre la pagina completa della card (Marco, 23-11: «tutto widget e apribile per la vera pagina, che deve essere completa»);
    // solo chi una pagina non ce l'ha si allarga a schermo intero
    spazio(mostrata.id) && intero !== id
      ? tasto('corners-out', 'Apri la pagina completa', () => { location.hash = spazio(mostrata.id) })
      : tasto(intero === id ? 'x' : 'corners-out', intero === id ? 'Chiudi lo schermo intero' : 'A schermo intero', () => { intero = intero === id ? null : id; ridisegna() }),
    intero !== id && tasto(capo.piccolo ? 'plus' : 'minus', capo.piccolo ? 'Riapri' : 'Rimpicciolisci', () => { misure({ piccolo: !capo.piccolo }); ridisegna() }),
    intero !== id && tasto('x', cart ? `Togli «${F.titoli[mostrata.id]}»${F.scrivania ? ' dalla scrivania' : ''}` : F.scrivania ? 'Togli dalla scrivania' : 'Togli', () => { const m = riq(mostrata.id); if (m) { m.nascosto = true; m.gruppo = null; salva(); ridisegna() } }))
  if (cart) box.append(schede(cart, lista, mostrata, ridisegna, () => { misure({ piccolo: !capo.piccolo }); rifai(box, id) }, capo.piccolo))
  else if (capo.piccolo) box.append(el('div', { class: 'riquadro-striscia', testo: titolo }))
  box.append(comandi, el('div', { class: 'riquadro-corpo', hidden: capo.piccolo }, capo.piccolo ? null : contenuti[mostrata.id]()))
  if (!capo.piccolo && intero !== id) box.append(angolo(box, misure))
  // il doppio clic apre lo spazio della casella (Marco, 22-11: «facendo il doppio clic su una card voglio che si crei uno spazio
  // dedicato alla propria card… il calendario se cliccato due volte potrebbe aprire il calendario… la stessa cosa con tutte le card»):
  // la sua stanza se ce l'ha, se no la casella a schermo intero; non scatta sui pulsanti, sui campi e sulle task
  box.addEventListener('dblclick', e => {
    if (e.target.closest('button, a, input, textarea, select, label, [contenteditable], .casella-riga, .riquadro-angolo, .cifra-posto, .schede-cartella')) return
    getSelection()?.removeAllRanges()
    const dove = spazio(mostrata.id)
    if (dove && intero !== id) { location.hash = dove; return }
    intero = intero === id ? null : id; ridisegna()
  })
  return box
}

// i colori di una casella: un menu vicino al pulsante; «Nessuno» torna come prima
const NOMI_COLORI = { viola: 'Viola', blu: 'Blu', azzurro: 'Azzurro', verde: 'Verde', giallo: 'Giallo', arancio: 'Arancio', rosso: 'Rosso', rosa: 'Rosa', grigio: 'Grigio' }
const TINTE = { viola: '#8a6cef', blu: '#4f7cff', azzurro: '#38bdf8', verde: '#34d399', giallo: '#facc15', arancio: '#fb923c', rosso: '#f87171', rosa: '#f472b6', grigio: '#94a3b8' } // le stesse di su-misura.css
function colori (vicino, scelto, fai) {
  const r = vicino.getBoundingClientRect()
  import('./menu.js').then(m => m.apriMenu(r.left - 160, r.bottom + 4, [
    ...Object.entries(NOMI_COLORI).map(([c, nome]) => ({ testo: nome, segno: '●', colore: TINTE[c], scelta: scelto === c, fai: () => fai(c) })), '-',
    { testo: 'Nessun colore', scelta: !scelto, fai: () => fai(null) }], 'Il colore della casella'))
}

// le schede di una cartella: un clic mostra quella casella; si trascinano per cambiare l'ordine, e trascinata fuori dalla
// cartella una scheda torna una casella sola (anche con ⇱); il nome della cartella si cambia scrivendoci sopra.
// I pulsanti cercano la cartella e le caselle per id al momento del clic, così cambiano sempre la copia giusta.
// La «tapparella» (Marco, 26-11: «quando clicco sulla tapparella della cartella posso chiuderla e quando la trascino sempre sulla
// tapparella posso spostarla»): lo spazio vuoto della barra, dopo le schede, chiude e riapre la cartella con un clic e, preso e
// trascinato, sposta la cartella come il resto della casella (data-maniglia: su-misura.js, ordinabile)
function schede (cart, lista, mostrata, ridisegna, chiudi = null, chiusa = false) {
  const id = cart.id
  const barra = el('div', { class: 'schede-cartella', role: 'tablist', 'aria-label': cart.nome, 'data-non-trascinare': '' },
    el('input', { class: 'nome-cartella', value: cart.nome, 'aria-label': 'Nome della cartella', size: Math.max(6, cart.nome.length), onchange: e => { const g = gruppo(id); if (g) { g.nome = e.target.value.trim() || 'Cartella'; salva() } } }),
    ...lista.map(r => el('span', { class: 'scheda-cartella', 'data-id': r.id },
      el('button', { type: 'button', role: 'tab', 'aria-selected': String(r === mostrata), testo: F.titoli[r.id], onclick: () => { const g = gruppo(id); if (g) { g.scelto = r.id; salva(); rifai(barra.closest('.riquadro'), id) } } }),
      el('button', { type: 'button', class: 'fuori', title: 'Tira fuori dalla cartella', 'aria-label': `Tira fuori ${F.titoli[r.id]} dalla cartella`, onclick: () => fuoriQui(barra.closest('.riquadro'), id, r.id) }, ic('arrow-square-out')))),
    chiudi ? el('span', { class: 'tapparella', 'data-maniglia': '', role: 'button', tabindex: '0', 'aria-expanded': String(!chiusa), 'aria-label': chiusa ? `Riapri la cartella ${cart.nome}` : `Chiudi la cartella ${cart.nome}`,
      title: (chiusa ? 'Un clic: riapri' : 'Un clic: chiudi') + ' · trascina per spostare la cartella', onclick: chiudi, onkeydown: e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); chiudi() } } },
      ic(chiusa ? 'caret-down' : 'caret-up')) : '')
  ordinabile(barra, { asse: 'orizzontale', fatto: ids => { ordinaSchede(id, ids); salva(); rifai(barra.closest('.riquadro'), id) }, fuori: chi => fuoriQui(barra.closest('.riquadro'), id, chi) })
  return barra
}

// il nuovo ordine delle schede: le caselle della cartella si scambiano i posti, le altre restano dove sono
function ordinaSchede (g, ids) {
  const posti = R().map((r, i) => r.gruppo === g ? i : -1).filter(i => i >= 0), nuove = ids.map(riq).filter(r => r?.gruppo === g)
  if (nuove.length === posti.length) posti.forEach((p, k) => { F.dove().riquadri[p] = nuove[k] })
}

// una scheda tirata fuori: torna una casella sola, subito dopo la sua cartella
function estrai (g, chi) {
  const r = riq(chi), cart = gruppo(g)
  if (!r || r.gruppo !== g) return
  const ultimo = membri(g).at(-1)
  r.gruppo = null
  if (cart?.scelto === chi) cart.scelto = membri(g)[0]?.id
  const resto = R().filter(x => x !== r), dopo = resto.indexOf(ultimo === r ? membri(g).at(-1) : ultimo)
  F.dove().riquadri = [...resto.slice(0, dopo + 1), r, ...resto.slice(dopo + 1)]
}

// l'angolo in basso a destra: la larghezza scatta a colonne, l'altezza a passi di 20 pixel
function angolo (box, misure) {
  const a = el('span', { class: 'riquadro-angolo', 'data-non-trascinare': '', title: 'Trascina per allargare · doppio clic: altezza automatica' })
  a.addEventListener('dblclick', () => { misure({ altezza: null }); box.style.height = '' })
  a.addEventListener('pointerdown', e => {
    e.preventDefault(); e.stopPropagation()
    const g = box.parentElement, gr = g.getBoundingClientRect(), b = box.getBoundingClientRect()
    const passo = (gr.width + parseFloat(getComputedStyle(g).columnGap || 0)) / 12
    // non oltre il bordo destro: la casella comincia dove l'hai messa
    const inizio = Math.max(1, Math.round((b.left - gr.left) / passo) + 1), massimo = Math.max(3, 13 - inizio)
    box.classList.add('si-allarga')
    const muovi = m => {
      const col = Math.min(massimo, Math.max(3, Math.round((m.clientX - b.left) / passo))), alto = Math.min(2400, Math.max(100, Math.round((m.clientY - b.top) / 20) * 20))
      box.style.setProperty('--larghezza', col); box.style.height = alto + 'px'; box.dataset.misura = `${col}/12 · ${alto}px`
    }
    const lascia = () => {
      removeEventListener('pointermove', muovi); removeEventListener('pointerup', lascia)
      box.classList.remove('si-allarga'); delete box.dataset.misura
      misure({ larghezza: +box.style.getPropertyValue('--larghezza'), altezza: parseInt(box.style.height) || null })
    }
    addEventListener('pointermove', muovi); addEventListener('pointerup', lascia)
  })
  return a
}

// una casella che deve farsi vedere (una cosa scelta che sale in «Adesso»): se è dietro un'altra scheda della sua cartella,
// rimpicciolita o tolta, torna davanti. Ridà true se ha dovuto cambiare qualcosa (allora la scrivania si ridisegna).
export function mostraCasella (id) {
  if (!F.scrivania) return false
  const r = MISURA.d && scrivania() && riq(id)
  if (!r) return false
  let cambiato = false
  if (r.nascosto) { r.nascosto = false; r.gruppo = null; cambiato = true }
  const g = r.gruppo && gruppo(r.gruppo)
  if (g && g.scelto !== id) { g.scelto = id; cambiato = true }
  const lista = r.gruppo ? membri(r.gruppo) : [r]
  if (lista[0].piccolo) { lista.forEach(x => { x.piccolo = false }); cambiato = true }
  if (cambiato) salva()
  return cambiato
}

// Le icone delle card (Marco, 25-11 sera): in cima alla scrivania, un'icona con il suo nome per ogni card che non è sulla
// scrivania; un clic la manda sulla scrivania. Così in Personalizza non serve aggiungere.
const SEGNI = { adesso: 'target', giorni: 'calendar-dots', cervello: 'notebook', progetti: 'folder-simple', 'senza-data': 'check-circle', scadute: 'check-square',
  accessi: 'squares-four', cerca: 'magnifying-glass', diario: 'book-open-text', conti: 'briefcase', gestionali: 'desktop', notizie: 'paper-plane-tilt',
  notifiche: 'bell', lavagne: 'pencil-simple', versioni: 'arrows-clockwise', programmi: 'sliders-horizontal', 'da-chiudere': 'check', nascoste: 'eye-slash',
  // la Squadra
  punto: 'target', assegna: 'user-plus', lavoro: 'check-square', chat: 'paper-plane-right', storico: 'clock', persone: 'users-three', tue: 'check-circle',
  beta: 'device-mobile', incarichi: 'check-square', giri: 'arrows-clockwise',
  // Mirion Fit
  oggi: 'target', colazione: 'book-open-text', pranzo: 'book-open-text', cena: 'book-open-text', spuntini: 'book-open-text', pasti: 'book-open-text',
  peso: 'arrows-vertical', acqua: 'sparkle', sonno: 'clock', integratori: 'plus', allenamento: 'target', attivita: 'arrows-out', settimana: 'calendar-dots',
  cibo: 'book-open-text', misure: 'arrows-horizontal', scheda: 'notebook', percorso: 'calendar-plus', libreria: 'folder-simple', esercizi: 'eye', prestazioni: 'sliders-horizontal', check: 'check-circle',
  // Mirion Trainer
  cifre: 'target', guarda: 'bell', squadra: 'sparkle', sedute: 'calendar-dots', invita: 'user-plus', fit: 'device-mobile', clienti: 'users-three', schede: 'paper-plane-right' }
export const segno = id => SEGNI[id] ?? 'squares-four'
// le card di Mirion Beta (alpha.js) mettono qui la loro icona e la loro parola
export const segniAggiunti = (segni, parole) => { for (const [k, v] of Object.entries(segni)) SEGNI[k] ??= v; for (const [k, v] of Object.entries(parole)) PAROLA[k] ??= v } // senza cambiare quelle di Mirion

// dove: la disposizione delle card (la scrivania, la Squadra, un'app come Mirion Fit: Marco, 25-11 sera: «fai la stessa cosa per
// una dashboard principale di tutte le aree del programma, con card immettibili dalla dashboard»)
// il nome di una parola sotto l'icona (Marco, 25-11 sera: «dagli il nome di una parola»)
const PAROLA = { adesso: 'Adesso', giorni: 'Giorni', cervello: 'Cervello', progetti: 'Progetti', 'senza-data': 'Libere', scadute: 'Task', accessi: 'Lavoro',
  cerca: 'Cerca', diario: 'Diario', conti: 'Conti', gestionali: 'Gestionali', notizie: 'Notizie', lavagne: 'Lavagna', notifiche: 'Notifiche', versioni: 'Versioni',
  programmi: 'Programmi', 'da-chiudere': 'Chiudere', nascoste: 'Nascoste', punto: 'Punto', assegna: 'Assegna', lavoro: 'Lavoro', chat: 'Chat', storico: 'Storico', persone: 'Persone', tue: 'Tue', beta: 'Accessi', incarichi: 'Incarichi', giri: 'Invii',
  scheda: 'Scheda', check: 'Check', integratori: 'Integratori', percorso: 'Percorso', misure: 'Misure', libreria: 'Libreria', esercizi: 'Esercizi', settimana: 'Settimana', prestazioni: 'Cerchio', guarda: 'Guarda', squadra: 'Squadra', sedute: 'Sedute', invita: 'Invita', fit: 'Il mio Fit', clienti: 'Clienti', cifre: 'Numeri', schede: 'Schede', task: 'Da fare', ia: 'IA', note: 'Note', programma: 'Programma' }
export const parola = (id, titolo = '') => PAROLA[id] ?? (String(titolo).replace(/^(il|lo|la|i|gli|le|l’|l')\s*/i, '').split(/\s+/)[0] || id)

// Marco, 25-11 sera: «le icone in alto servono solo per inviare card sulla scrivania»: un clic e la card va in fondo, accesa
// Le cartelle piccole delle estensioni (Marco, 27-11-2026: «le cartelle che hai creato non mi piacciono, piuttosto apri delle
// cartelle più piccoline che tengono l'estensione» · «quelle libere le metti come Mirion Task come estensione»): con opz.cartelle
// (id → { chiave, nome, icona | img, sotto }) le icone stanno in piccole cartelle, una per estensione (Mirion Task, Mirion Fit…).
// Un clic apre la cartella sotto la fila: dentro tutte le sue card, divise per «sotto»; quelle già sulla scrivania hanno la spunta
// e un clic le toglie, le altre con un clic ci vanno. La cartella aperta resta aperta finché non la richiudi
let cartellaAperta = null
// la card di un software («p.piatto.peso») ha l'icona e la parola della sua card («peso»), non del software
const chiaveCard = id => id.replace(/^p\.[^.]+\./, '')
export function iconeCard (contenuti, ridisegna, opz = {}) {
  const { titoli = TITOLI, dove = scrivania, qui = 'sulla scrivania', cartelle = null, apriScrivania = null, vista = null } = opz
  const tutte = (dove()?.riquadri ?? []).filter(r => contenuti[r.id] && titoli[r.id])
  const fuori = tutte.filter(r => r.nascosto)
  if (!cartelle && !fuori.length) return ''
  const metti = id => {
    const lay = dove(), r = lay?.riquadri.find(c => c.id === id)
    if (!r) return
    const resto = lay.riquadri.filter(c => c !== r)
    r.nascosto = false; r.gruppo = null; r.piccolo = false
    lay.riquadri = [...resto.filter(c => !c.nascosto), r, ...resto.filter(c => c.nascosto)] // in fondo alle card accese
    salva({ subito: true }); ridisegna()
  }
  const togli = id => { const r = dove()?.riquadri.find(c => c.id === id); if (!r) return; r.nascosto = true; r.gruppo = null; salva({ subito: true }); ridisegna() }
  const icona = (r, classe = '') => el('button', {
    type: 'button', class: 'icona-card' + classe, 'data-id': r.id, 'aria-pressed': cartelle ? String(!r.nascosto) : null,
    title: r.nascosto ? `Metti «${titoli[r.id]}» ${qui}` : `«${titoli[r.id]}» è ${qui}: clic per toglierla`, onclick: () => r.nascosto ? metti(r.id) : togli(r.id) },
  ic(segno(chiaveCard(r.id))), el('span', { class: 'icona-card-nome', testo: parola(chiaveCard(r.id), String(titoli[r.id]).split(' · ').pop()) }), r.nascosto ? null : el('span', { class: 'icona-card-su', 'aria-hidden': 'true' }, ic('check')))
  if (!cartelle) return el('nav', { class: 'icone-card', 'aria-label': `Le card da mettere ${qui}` }, ...fuori.map(r => icona(r)))

  // le cartelle, nell'ordine in cui compaiono le estensioni; le card senza cartella restano icone sciolte come prima
  let gruppi = new Map(); const sciolte = []
  for (const r of tutte) {
    const c = cartelle(r.id)
    if (!c) { if (r.nascosto) sciolte.push(r); continue }
    if (!gruppi.has(c.chiave)) gruppi.set(c.chiave, { ...c, carte: [] })
    gruppi.get(c.chiave).carte.push({ r, sotto: c.sotto ?? '' })
  }
  if (!gruppi.has(cartellaAperta)) cartellaAperta = null
  // aprire o chiudere una tendina ridisegna solo la fila dei selettori, non la scrivania (Marco, 28-11: «trema quando apro una
  // tendina di card, tutta la finestra»): prima ogni clic rifaceva tutte le card, che si rimisuravano e saltavano
  let radice = null
  const apri = k => { cartellaAperta = k; const nuova = iconeCard(contenuti, ridisegna, opz); radice?.isConnected ? radice.replaceWith(nuova) : ridisegna() }
  if (gruppi.has('task')) { const t = gruppi.get('task'); gruppi.delete('task'); gruppi = new Map([['task', t], ...gruppi]) } // Mirion Task per prima
  // l'ordine che hai scelto tu trascinando i selettori (Marco, 29-11: «dammi la possibilità di muovere le cartelle delle card»):
  // quelli che hai spostato nel tuo ordine, quelli nuovi dopo, come arrivano
  const ordineTuo = leggiOrdineCartelle()
  if (ordineTuo.length) { const posto = k => { const i = ordineTuo.indexOf(k); return i < 0 ? 1e6 : i }; gruppi = new Map([...gruppi].map((x, i) => [x, i]).sort(([[a], i], [[b], j]) => (posto(a) - posto(b)) || (i - j)).map(([x]) => x)) }
  const segnoCartella = c => c.img ? el('img', { src: c.img, alt: '' }) : ic(c.icona ?? 'folder-simple')
  const fila = el('nav', { class: 'icone-card cartelle-estensioni', 'aria-label': `Le estensioni e le loro card da mettere ${qui}` },
    ...[...gruppi.values()].map(c => {
      const su = c.carte.filter(x => !x.r.nascosto).length
      return el('button', { type: 'button', class: 'cartella-est' + (cartellaAperta === c.chiave ? ' aperta' : '') + (vista === c.chiave ? ' attiva' : '') + (c.interruttore && !c.interruttore.acceso ? ' spenta' : ''), 'data-cartella': c.chiave, 'aria-expanded': String(cartellaAperta === c.chiave),
        draggable: 'true', ondragstart: ev => { ev.dataTransfer.setData('text/x-cartella', c.chiave); ev.dataTransfer.effectAllowed = 'move'; ev.currentTarget.classList.add('si-sposta') },
        ondragend: ev => ev.currentTarget.classList.remove('si-sposta'),
        ondragover: ev => { if (ev.dataTransfer.types.includes('text/x-cartella')) { ev.preventDefault(); ev.dataTransfer.dropEffect = 'move'; ev.currentTarget.classList.add('qui-sopra') } },
        ondragleave: ev => ev.currentTarget.classList.remove('qui-sopra'),
        ondrop: ev => { ev.preventDefault(); const da = ev.dataTransfer.getData('text/x-cartella'); if (!da || da === c.chiave) return
          const chiavi = [...gruppi.keys()].filter(k => k !== da), dove = ev.offsetX > ev.currentTarget.offsetWidth / 2 ? 1 : 0
          chiavi.splice(chiavi.indexOf(c.chiave) + dove, 0, da); scriviOrdineCartelle(chiavi); apri(cartellaAperta) },
        // un clic apre la scrivania del selettore (se c'è), la freccia apre la tendina delle sue card
        title: apriScrivania ? `${c.nome}: apri la sua scrivania, con tutte le card. La freccia apre la tendina` : `${c.nome}: ${c.carte.length} card, ${su} ${qui}`, onclick: () => apriScrivania ? apriScrivania(c.chiave) : apri(cartellaAperta === c.chiave ? null : c.chiave) },
      el('span', { class: 'cartella-est-segno', 'aria-hidden': 'true' }, segnoCartella(c)), el('span', { class: 'cartella-est-nome', testo: c.nome }),
      el('small', { class: 'cartella-est-quante', testo: `${su}/${c.carte.length}` }),
      el('span', { class: 'cartella-est-freccia', title: 'Le card di ' + c.nome, onclick: ev => { ev.stopPropagation(); apri(cartellaAperta === c.chiave ? null : c.chiave) } }, ic(cartellaAperta === c.chiave ? 'caret-up' : 'caret-down')))
    }),
    ...sciolte.map(r => icona(r)))
  const aperta = gruppi.get(cartellaAperta)
  if (!aperta) return (radice = fila)
  const perSotto = new Map()
  // le sottocategorie nell'ordine che dà l'estensione (c.ordine), le altre dopo nell'ordine in cui arrivano
  const posto = (c, k) => { const i = (c.ordine ?? []).indexOf(k); return i < 0 ? 99 : i }
  for (const x of aperta.carte) { if (!perSotto.has(x.sotto)) perSotto.set(x.sotto, []); perSotto.get(x.sotto).push(x.r) }
  return (radice = el('div', { class: 'cartelle-blocco' }, fila,
    el('section', { class: 'cartella-est-dentro', 'aria-label': aperta.nome },
      el('header', {}, el('span', { class: 'cartella-est-segno', 'aria-hidden': 'true' }, segnoCartella(aperta)), el('strong', { testo: aperta.nome }),
        el('small', { class: 'sopra', testo: 'un clic mette la card ' + qui + ', con la spunta la toglie' }),
        // un'estensione si accende e si spegne da sola (estensioni.js): spenta, le sue card non si disegnano
        aperta.interruttore ? el('button', { type: 'button', class: 'est-interruttore', role: 'switch', 'aria-checked': String(aperta.interruttore.acceso), title: aperta.interruttore.acceso ? `Spegni ${aperta.nome}: le sue card spariscono dalla scrivania` : `Accendi ${aperta.nome}`,
          onclick: () => aperta.interruttore.cambia(!aperta.interruttore.acceso) }, el('i', { 'aria-hidden': 'true' }), el('span', { testo: aperta.interruttore.acceso ? 'Accesa' : 'Spenta' })) : null,
        el('button', { type: 'button', class: 'quieto piccolo', 'aria-label': 'Chiudi la cartella', onclick: () => apri(null) }, ic('x'))),
      ...[...perSotto.entries()].sort(([a], [b]) => posto(aperta, a) - posto(aperta, b)).map(([sotto, carte]) => el('div', { class: 'cartella-est-gruppo' },
        sotto ? el('small', { class: 'cartella-est-sotto', testo: sotto }) : null,
        el('div', { class: 'icone-card' }, ...carte.map(r => icona(r, r.nascosto ? '' : ' sulla'))))))))
}

// l'ordine dei selettori: resta su questo computer (il server della Mirion installata non lo conosce)
const ORDINE_CARTELLE = 'mirion:ordine-cartelle'
const leggiOrdineCartelle = () => { try { const o = JSON.parse(localStorage.getItem(ORDINE_CARTELLE)); return Array.isArray(o) ? o : [] } catch { return [] } }
const scriviOrdineCartelle = o => { try { localStorage.setItem(ORDINE_CARTELLE, JSON.stringify(o)) } catch { } }

// Esc chiude lo schermo intero
addEventListener('keydown', e => { if (e.key === 'Escape' && intero && !document.querySelector('[aria-modal="true"]:not([hidden])')) { intero = null; dispatchEvent(new CustomEvent('su-misura')) } })
export const aperta = () => intero

// F11: a schermo intero la card sotto il mouse (o l'ultima toccata), e di nuovo F11 la richiude (Marco, 26-11: «con F11 posso
// metterla a schermo intero»). Mirion non ha il menu di Electron, quindi F11 è libero
let toccata = null
addEventListener('pointerover', e => { const b = e.target.closest?.('.griglia-riquadri > .riquadro'); if (b) toccata = b.dataset.id })
addEventListener('keydown', e => {
  if (e.key !== 'F11' || e.repeat) return
  const id = intero ?? (toccata && document.querySelector(`.griglia-riquadri > .riquadro[data-id="${CSS.escape(toccata)}"]`) ? toccata : null)
  if (!id) return
  e.preventDefault()
  intero = intero ? null : id; dispatchEvent(new CustomEvent('su-misura'))
})

// per il tasto destro (tasto-destro.js): le stesse mosse dei pulsanti, chiamate per id; dopo ognuna la scrivania si ridisegna
export const mosse = {
  riq, membri, gruppo,
  lista: id => gruppo(id) ? membri(id) : [riq(id)].filter(Boolean),
  schermoIntero (id) { intero = intero === id ? null : id; avvisa() },
  misura (id, campi) { mosse.lista(id).forEach(r => Object.assign(r, campi)); salva(); avvisa() },
  togli (id) { const g = gruppo(id), r = riq(g ? g.scelto : id); if (r) { r.nascosto = true; r.gruppo = null; salva(); avvisa() } },
  estrai (g, chi) { estrai(g, chi); salva(); avvisa() },
  sciogli (g) { membri(g).forEach(r => { r.gruppo = null }); salva(); avvisa() },
  unisci (a, b) { unisci(a, b); salva(); avvisa() },
  mostra (g, chi) { const c = gruppo(g); if (c) { c.scelto = chi; salva(); avvisa() } },
}

// Tutte le card dentro la dashboard iniziale (Marco, 26-11-2026 notte: «integra tutte le card in qualche modo dentro la dashboard
// iniziale, anche le icone apribili nella dashboard anche ingrandendola; lascia le card se qualcuno vuole averle»): nella card
// principale di una sezione (Mirion Fit «Oggi», Mirion Trainer «I numeri») una fila di icone, una per ogni altra card; un clic la
// apre lì dentro, un altro clic (o la ✕) la chiude. Se ne aprono anche più insieme: con la card ingrandita o a schermo intero si
// mettono una accanto all'altra. Le card singole restano dove sono. Quali sono aperte si ricorda (per sezione, su questo computer).
const APERTE = {}
const leggiAperte = chiave => {
  if (!APERTE[chiave]) { try { APERTE[chiave] = new Set(JSON.parse(localStorage.getItem('mirion:dentro:' + chiave) ?? '[]')) } catch { APERTE[chiave] = new Set() } }
  return APERTE[chiave]
}
const scriviAperte = chiave => { try { localStorage.setItem('mirion:dentro:' + chiave, JSON.stringify([...APERTE[chiave]])) } catch {} }
// voci: [[id, titolo]]; costruisci(id) dà il contenuto (la card com'è, senza i suoi comandi); in più: un elemento in fondo alla fila
export function carteDentro (chiave, voci, costruisci, { inPiu = null } = {}) {
  const aperte = leggiAperte(chiave)
  for (const id of [...aperte]) if (!voci.some(([v]) => v === id)) aperte.delete(id)
  const box = el('div', { class: 'carte-dentro' }), fila = el('nav', { class: 'icone-card icone-dentro', 'aria-label': 'Le altre card, da aprire qui' }), pannelli = el('div', { class: 'dentro-pannelli' })
  const disegna = () => {
    fila.replaceChildren(...voci.map(([id, t]) => el('button', {
      type: 'button', class: 'icona-card' + (aperte.has(id) ? ' aperta' : ''), 'data-dentro': id, 'aria-pressed': String(aperte.has(id)),
      title: aperte.has(id) ? `Chiudi «${t}»` : `Apri «${t}» qui`,
      onclick: e => { e.stopPropagation(); if (aperte.has(id)) aperte.delete(id); else aperte.add(id); scriviAperte(chiave); disegna() },
    }, ic(segno(id)), el('span', { class: 'icona-card-nome', testo: parola(id, t) }))), inPiu ?? '')
    pannelli.replaceChildren(...voci.filter(([id]) => aperte.has(id)).map(([id, t]) => el('div', { class: 'dentro-pannello', 'data-dentro': id },
      el('button', { type: 'button', class: 'quieto piccolo dentro-chiudi', 'aria-label': `Chiudi «${t}»`, title: 'Chiudi', onclick: e => { e.stopPropagation(); aperte.delete(id); scriviAperte(chiave); disegna() } }, ic('x')),
      costruisci(id))))
    pannelli.hidden = !aperte.size
  }
  disegna(); box.append(fila, pannelli); return box
}
