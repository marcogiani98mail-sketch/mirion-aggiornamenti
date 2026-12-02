// La scheda «Cervello»: le note di Obsidian del proprietario, dalla cartella del suo vault (si sceglie qui e resta nella cartella
// dei dati). A sinistra la ricerca (titolo e un pezzo di testo) e le note toccate per ultime; a destra la nota aperta, in sola
// lettura, con i collegamenti [[…]] che aprono le altre note. Si scrive solo in due modi, e sempre con una conferma: una nota
// nuova, o un pezzo in fondo alla nota aperta. Tutto passa dal server nuovo (nuova/server/cervello.mjs), che non esce mai dalla
// cartella del Cervello.
//
// L'unico innerHTML con dati della nota è il corpo della nota aperta: lo prepara il server (nuova/server/markdown.mjs), che passa
// ogni carattere della nota da esc() e scrive a mano solo tag semplici. Tutto il resto entra come testo.
import { chiedi, el, ic, titolo, carta, vuoto, riga } from './comune.js'

const quando = iso => (iso ? new Date(iso).toLocaleString('it-IT', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '')
const cartellaDi = nota => (nota.includes('/') ? nota.slice(0, nota.lastIndexOf('/')) : 'in cima')

// un passo in due tempi: il primo tocco mostra cosa succederà, il secondo («Conferma») lo fa
function conConferma ({ prepara, fai, testoTasto, icona = 'spunta' }) {
  const anteprima = el('div', { class: 'conferma', hidden: true })
  const errore = el('p', { class: 'errore', role: 'alert' })
  const controlla = el('button', { class: 'tasto', type: 'submit' }, ic(icona), testoTasto)
  const tasti = el('div', { class: 'tasti' }, controlla)
  const azzera = () => { anteprima.hidden = true; anteprima.replaceChildren(); controlla.hidden = false; errore.textContent = '' }
  const invia = async e => {
    e?.preventDefault()
    errore.textContent = ''
    let cosa
    try { cosa = prepara() } catch (err) { errore.textContent = err.message; return }
    const si = el('button', { class: 'tasto', type: 'button' }, ic('spunta'), 'Conferma')
    const no = el('button', { class: 'tasto quieto', type: 'button' }, 'Annulla')
    anteprima.replaceChildren(el('p', { class: 'sopra' }, 'Prima di scrivere'), ...cosa, el('div', { class: 'tasti' }, si, no))
    anteprima.hidden = false
    controlla.hidden = true
    no.onclick = azzera
    si.onclick = async () => {
      si.disabled = true; no.disabled = true
      try { await fai(); azzera() } catch (err) { errore.textContent = err.message; si.disabled = false; no.disabled = false }
    }
    si.focus()
  }
  return { anteprima, errore, tasti, invia, azzera }
}

export async function apri (main) {
  titolo(main, 'Cervello', 'cervello', 'Le note di Obsidian, dalla cartella del tuo Cervello. Si leggono qui; si scrive solo una nota nuova o un pezzo in fondo a una nota, e sempre dopo la conferma.')

  const corpo = el('div', { class: 'cervello' })
  main.append(corpo)

  let stato
  try { stato = await chiedi('/api/cervello') } catch (e) { corpo.append(vuoto(e.message)); return }

  // ── la cartella del Cervello ──
  function cartaCartella (aperta) {
    const campo = el('input', { class: 'campo', type: 'text', name: 'cartella', placeholder: 'Il percorso della cartella (per esempio /Users/nome/Documenti/Cervello)', 'aria-label': 'Cartella del Cervello', autocomplete: 'off', spellcheck: 'false', value: stato.da === 'scelta' ? stato.cartella : '' })
    const errore = el('p', { class: 'errore', role: 'alert' })
    const salva = el('button', { class: 'tasto', type: 'submit' }, ic('spunta'), 'Usa questa cartella')
    const modulo = el('form', { class: 'modulo', autocomplete: 'off' }, campo, errore, el('div', { class: 'tasti' }, salva))
    modulo.onsubmit = async e => {
      e.preventDefault(); errore.textContent = ''; salva.disabled = true
      try { await chiedi('/api/cervello/cartella', { cartella: campo.value }); main.replaceChildren(); await apri(main) } catch (err) { errore.textContent = err.message; salva.disabled = false }
    }
    const spiega = stato.cartella
      ? `Adesso: ${stato.cartella}${stato.da === 'ambiente' ? ' (da MIRION_NUOVA_VAULT)' : ''}${stato.pronto ? '' : ' · non si trova'}`
      : 'Nessuna cartella scelta. È la cartella del vault di Obsidian: la Mirion nuova la legge e non scrive mai fuori.'
    const dentro = [riga(spiega), modulo]
    if (aperta) return carta('La cartella del Cervello', ...dentro)
    return el('details', { class: 'carta impostazioni' }, el('summary', {}, ic('cervello'), 'La cartella del Cervello'), ...dentro)
  }

  if (!stato.pronto) { corpo.append(cartaCartella(true)); return }

  // ── a sinistra: cerca e le ultime note ──
  const cerca = el('input', { class: 'campo', type: 'search', placeholder: 'Cerca nelle note', 'aria-label': 'Cerca nelle note', autocomplete: 'off', spellcheck: 'false' })
  const sottoCerca = el('p', { class: 'sopra' }, 'Le ultime toccate')
  const lista = el('ul', { class: 'note-lista', 'aria-live': 'polite' })
  const colonna = el('div', { class: 'cervello-lato' },
    el('div', { class: 'carta' }, el('label', { class: 'cerca-riga' }, ic('cerca'), cerca), sottoCerca, lista),
    cartaNuova(),
    cartaCartella(false))
  const vista = el('div', { class: 'cervello-vista' }, el('article', { class: 'carta' }, vuoto('Scegli una nota a sinistra, o cercala.')))
  corpo.append(colonna, vista)

  const disegnaLista = (note, cercato) => {
    sottoCerca.textContent = cercato ? `${note.length === 30 ? 'Le prime 30' : note.length} per «${cercato}»` : 'Le ultime toccate'
    if (!note.length) { lista.replaceChildren(el('li', {}, vuoto(cercato ? 'Nessuna nota con queste parole.' : 'Il Cervello è vuoto.'))); return }
    lista.replaceChildren(...note.map(n => {
      const b = el('button', { type: 'button', class: 'nota-voce', 'data-apri': n.nota },
        el('b', {}, n.titolo), el('span', { class: 'dove' }, `${cartellaDi(n.nota)} · ${quando(n.modificata)}`), n.pezzo ? el('span', { class: 'pezzo' }, n.pezzo) : null)
      return el('li', {}, b)
    }))
  }
  disegnaLista(stato.recenti, '')

  let attesa = null
  let giroCerca = 0
  cerca.addEventListener('input', () => {
    clearTimeout(attesa)
    attesa = setTimeout(async () => {
      const mio = ++giroCerca
      const q = cerca.value.trim()
      try {
        const r = await chiedi('/api/cervello/cerca?q=' + encodeURIComponent(q))
        if (mio === giroCerca) disegnaLista(r.note, q)
      } catch (e) { if (mio === giroCerca) lista.replaceChildren(el('li', {}, vuoto(e.message))) }
    }, 220)
  })
  lista.addEventListener('click', e => { const b = e.target.closest('[data-apri]'); if (b) apriNota(b.dataset.apri) })

  // ── a destra: la nota aperta ──
  let aperta = null
  async function apriNota (nota, { avvisa, scorri = true } = {}) {
    const c = el('article', { class: 'carta nota-aperta' }, vuoto('Apro…'))
    vista.replaceChildren(c)
    let n
    try { n = await chiedi('/api/cervello/nota?nota=' + encodeURIComponent(nota)) } catch (e) { c.replaceChildren(vuoto(e.message)); return }
    aperta = n
    for (const b of lista.querySelectorAll('[data-apri]')) b.toggleAttribute('aria-current', b.dataset.apri === n.nota)
    const testo = el('div', { class: 'nota-testo' })
    // il corpo arriva già pulito dal server (vedi in cima): qui si mette com'è
    const modello = document.createElement('template')
    modello.innerHTML = n.html
    testo.append(modello.content)
    if (n.vuota) testo.append(vuoto('La nota è vuota.'))
    testo.addEventListener('click', e => { const b = e.target.closest('.link-nota'); if (b) apriNota(b.dataset.nota) })
    c.replaceChildren(...[
      el('h2', {}, ic('cervello'), n.titolo),
      el('p', { class: 'dove' }, `${n.nota} · cambiata ${quando(n.modificata)}`),
      avvisa ? el('p', { class: 'avviso bene', role: 'status' }, avvisa) : null,
      testo,
      cartaAggiungi(n)].filter(Boolean))
    if (scorri && innerWidth <= 760) c.scrollIntoView({ block: 'start', behavior: 'smooth' })
  }

  // un pezzo in fondo alla nota aperta
  function cartaAggiungi (n) {
    const area = el('textarea', { class: 'campo', rows: '3', placeholder: 'Cosa aggiungere in fondo alla nota', 'aria-label': 'Testo da aggiungere in fondo alla nota', maxlength: '20000' })
    const passo = conConferma({
      testoTasto: 'Aggiungi in fondo',
      prepara: () => {
        const t = area.value.trim()
        if (!t) throw new Error('Scrivi cosa aggiungere.')
        return [riga(`In fondo a «${n.nota}» aggiungo:`), el('pre', { class: 'citazione' }, t)]
      },
      fai: async () => {
        await chiedi('/api/cervello/aggiungi', { nota: n.nota, testo: area.value })
        await apriNota(n.nota, { avvisa: 'Aggiunto in fondo alla nota.' })
      }
    })
    const modulo = el('form', { class: 'modulo' }, area, passo.errore, passo.tasti, passo.anteprima)
    modulo.onsubmit = passo.invia
    area.addEventListener('input', passo.azzera)
    return el('details', { class: 'aggiungi' }, el('summary', {}, 'Aggiungi in fondo a questa nota'), modulo)
  }

  // una nota nuova
  function cartaNuova () {
    const tit = el('input', { class: 'campo', type: 'text', placeholder: 'Titolo (diventa il nome del file)', 'aria-label': 'Titolo della nota nuova', maxlength: '120', autocomplete: 'off' })
    const cart = el('input', { class: 'campo', type: 'text', placeholder: 'Cartella (vuota: in cima al Cervello)', 'aria-label': 'Cartella della nota nuova', maxlength: '300', autocomplete: 'off', spellcheck: 'false' })
    const area = el('textarea', { class: 'campo', rows: '3', placeholder: 'Il testo (si può lasciare vuoto)', 'aria-label': 'Testo della nota nuova', maxlength: '20000' })
    const passo = conConferma({
      testoTasto: 'Crea la nota',
      prepara: () => {
        const t = tit.value.trim()
        if (!t) throw new Error('Scrivi il titolo della nota.')
        const c = cart.value.trim().replace(/^\/+|\/+$/g, '')
        return [riga(`Creo la nota «${c ? c + '/' : ''}${t}.md». Se c'è già, non la tocco.`)]
      },
      fai: async () => {
        const r = await chiedi('/api/cervello/nota', { titolo: tit.value, cartella: cart.value, testo: area.value })
        tit.value = ''; area.value = ''
        await apriNota(r.nota, { avvisa: 'Nota creata.' })
      }
    })
    const modulo = el('form', { class: 'modulo', autocomplete: 'off' }, tit, cart, area, passo.errore, passo.tasti, passo.anteprima)
    modulo.onsubmit = passo.invia
    for (const c of [tit, cart, area]) c.addEventListener('input', passo.azzera)
    return el('details', { class: 'carta impostazioni' }, el('summary', {}, ic('estensioni'), 'Nota nuova'), modulo)
  }

  if (stato.recenti[0]) await apriNota(stato.recenti[0].nota, { scorri: false })
}
