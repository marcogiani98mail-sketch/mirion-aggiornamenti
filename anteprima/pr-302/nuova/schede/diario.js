// La scheda «Diario»: cosa si è fatto ogni giorno. A sinistra i giorni (quelli con la nota del diario nel Cervello o con delle
// notizie della Mirion nuova); a destra il giorno scelto: la nota del diario e le cose successe nell'app quel giorno.
// Si scrive solo una riga in fondo alla nota di oggi, e solo dopo averla vista: prima «Controlla», poi «Scrivila»
// (nuova/server/diario.mjs). L'unico innerHTML con dati della nota è il corpo, che arriva già pulito dal server (markdown.mjs).
import { chiedi, el, ic, titolo, carta, vuoto, riga } from './comune.js'

const data = iso => new Date(iso + 'T12:00:00').toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
const breve = iso => new Date(iso + 'T12:00:00').toLocaleDateString('it-IT', { weekday: 'short', day: 'numeric', month: 'short' })
const orario = iso => new Date(iso).toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' })

export async function apri (main) {
  titolo(main, 'Diario', 'diario', 'Cosa si è fatto ogni giorno: la nota del diario nel Cervello e le cose successe nella Mirion nuova. Si scrive solo una riga in fondo alla nota di oggi, quando lo chiedi tu.')
  const lato = el('div', { class: 'diario-lato' })
  const vista = el('div', { class: 'diario-vista' })
  main.append(el('div', { class: 'diario' }, lato, vista))

  async function carica (giorno, avvisa) {
    let d
    try { d = await chiedi('/api/diario' + (giorno ? '?giorno=' + encodeURIComponent(giorno) : '')) } catch (e) { lato.replaceChildren(); vista.replaceChildren(vuoto(e.message)); return }
    // i giorni
    const giorni = d.giorni.some(g => g.giorno === d.oggi) ? d.giorni : [{ giorno: d.oggi, nota: false }, ...d.giorni]
    const lista = el('ul', { class: 'giorni-lista' }, giorni.map(g => {
      const b = el('button', { class: 'nota-voce', type: 'button', 'aria-current': g.giorno === d.giorno ? 'date' : null },
        el('b', {}, g.giorno === d.oggi ? 'Oggi' : breve(g.giorno)), el('span', { class: 'dove' }, g.nota ? 'nota del diario' : 'solo notizie'))
      b.onclick = () => carica(g.giorno)
      return el('li', {}, b)
    }))
    lato.replaceChildren(carta('Giorni', riga(`Le note in «${d.cartella}» (nome ${d.formato}) e i giorni con delle notizie.`), lista))

    // il giorno scelto
    const testo = el('div', { class: 'nota-testo' })
    if (d.html) { const t = document.createElement('template'); t.innerHTML = d.html; testo.append(t.content) } else testo.append(vuoto(d.esiste ? 'La nota di questo giorno è vuota.' : 'Questo giorno non ha una nota nel diario.'))
    const fatti = d.fatti.length
      ? el('ul', { class: 'eventi' }, d.fatti.map(f => el('li', {}, el('span', { class: 'etichetta' }, orario(f.quando)), ' ', f.testo)))
      : vuoto('Nessuna notizia della Mirion nuova in questo giorno.')
    const nota = el('article', { class: 'carta' }, el('h2', {}, ic('diario'), d.giorno === d.oggi ? `Oggi, ${data(d.giorno)}` : data(d.giorno)),
      el('p', { class: 'dove' }, d.nota),
      avvisa ? el('p', { class: 'avviso bene', role: 'status' }, avvisa) : null,
      testo)
    vista.replaceChildren(nota, carta('Successo nella Mirion nuova', fatti), cartaRiga(d))
  }

  // una riga in fondo alla nota di oggi: prima si vede, poi si scrive
  function cartaRiga (d) {
    const campo = el('input', { class: 'campo', type: 'text', maxlength: '2000', placeholder: 'Cosa hai fatto', 'aria-label': 'Una riga per il diario di oggi', autocomplete: 'off' })
    const errore = el('p', { class: 'errore', role: 'alert' })
    const controlla = el('button', { class: 'tasto', type: 'submit' }, ic('spunta'), 'Controlla')
    const conferma = el('div', { class: 'conferma', hidden: true })
    const azzera = () => { conferma.hidden = true; conferma.replaceChildren(); controlla.hidden = false; errore.textContent = '' }
    const modulo = el('form', { class: 'modulo', autocomplete: 'off' }, campo, errore, el('div', { class: 'tasti' }, controlla), conferma)
    modulo.onsubmit = async e => {
      e.preventDefault(); errore.textContent = ''
      if (!campo.value.trim()) { errore.textContent = 'Scrivi cosa hai fatto.'; return }
      let a
      try { a = await chiedi('/api/diario/riga', { testo: campo.value }) } catch (err) { errore.textContent = err.message; return }
      const si = el('button', { class: 'tasto', type: 'button' }, ic('spunta'), 'Scrivila')
      const no = el('button', { class: 'tasto quieto', type: 'button' }, 'Annulla')
      conferma.replaceChildren(el('p', { class: 'sopra' }, a.nuova ? `In una nota nuova: «${a.nota}»` : `In fondo a «${a.nota}»`), el('pre', { class: 'citazione' }, a.riga), el('div', { class: 'tasti' }, si, no))
      conferma.hidden = false; controlla.hidden = true
      no.onclick = () => { azzera(); campo.focus() }
      si.onclick = async () => {
        si.disabled = true; no.disabled = true
        try {
          const r = await chiedi('/api/diario/riga', { testo: campo.value, conferma: true })
          await carica(d.oggi, `Scritta in «${r.nota}».`)
        } catch (err) { errore.textContent = err.message; si.disabled = false; no.disabled = false }
      }
      si.focus()
    }
    campo.addEventListener('input', azzera)
    return carta('Una riga nel diario di oggi', riga('Va in fondo alla nota di oggi, con l\'ora. Se la nota non c\'è, nasce dal modello di Obsidian.'), modulo)
  }

  await carica()
}
