// La scheda «Importa»: copiare nel Cervello i file di una cartella del computer. Due passi, tutti e due chiesti da te: «Conta»
// (la Mirion guarda cosa c'è e cosa lascerebbe fuori, senza copiare niente) e «Copia» (dopo la conferma). Gli originali restano
// dove sono; i segreti (password, chiavi, .env…), il Cervello stesso e i dati della Mirion nuova non si copiano mai; rifatto non
// raddoppia (nuova/server/importa.mjs).
import { chiedi, el, ic, titolo, carta, vuoto, riga } from './comune.js'

const numero = n => new Intl.NumberFormat('it-IT').format(n ?? 0)
const peso = b => b >= 1e9 ? `${(b / 1e9).toFixed(1)} GB` : b >= 1e6 ? `${(b / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1e3))} kB`

export async function apri (main) {
  titolo(main, 'Importa', 'importa', 'Copia nel Cervello i documenti di una cartella del computer, con le date di prima. Gli originali restano dove sono; segreti, Cervello e dati della Mirion nuova restano fuori.')
  const sinistra = el('div', { class: 'importa-centro' })
  const destra = el('div', { class: 'importa-lato' })
  main.append(el('div', { class: 'importa' }, sinistra, destra))

  let stato
  try { stato = await chiedi('/api/importa') } catch (e) { sinistra.replaceChildren(vuoto(e.message)); return }

  const campo = el('input', { class: 'campo', type: 'text', name: 'cartella', placeholder: '/Users/nome/Documenti', 'aria-label': 'Il percorso intero della cartella da importare', autocomplete: 'off', spellcheck: 'false' })
  const foto = el('input', { type: 'checkbox', id: 'importa-foto' })
  const errore = el('p', { class: 'errore', role: 'alert' })
  const conta = el('button', { class: 'tasto', type: 'submit' }, ic('cerca'), 'Conta')
  const risultato = el('div', { class: 'conferma', hidden: true, 'aria-live': 'polite' })
  const esito = el('div', { class: 'importa-esito' })
  const azzera = () => { risultato.hidden = true; risultato.replaceChildren(); conta.hidden = false; errore.textContent = '' }
  const modulo = el('form', { class: 'modulo', autocomplete: 'off' },
    el('label', { class: 'sopra', for: 'importa-cartella' }, 'La cartella'), Object.assign(campo, { id: 'importa-cartella' }),
    el('label', { class: 'scelta' }, foto, ' Anche le foto e le immagini'),
    errore, el('div', { class: 'tasti' }, conta), risultato)

  const elencoSaltati = s => [
    s.segreti ? `${numero(s.segreti)} che sembrano segreti` : null,
    s.protette ? `${numero(s.protette)} cartelle protette (Cervello o dati)` : null,
    s.grandi ? `${numero(s.grandi)} oltre 100 MB` : null,
    s.foto ? `${numero(s.foto)} foto` : null,
    s.altri ? `${numero(s.altri)} di altri tipi` : null].filter(Boolean)

  modulo.onsubmit = async e => {
    e.preventDefault(); errore.textContent = ''; esito.replaceChildren()
    if (!campo.value.trim()) { errore.textContent = 'Scrivi il percorso della cartella.'; return }
    conta.disabled = true
    let r
    try { r = await chiedi('/api/importa/esplora', { cartella: campo.value, foto: foto.checked }) } catch (err) { errore.textContent = err.message; conta.disabled = false; return }
    conta.disabled = false
    const tipi = Object.entries(r.perTipo).map(([t, n]) => `${numero(n)} ${stato.tipi[t]?.nome.toLowerCase() ?? t}`)
    const saltati = elencoSaltati(r.saltati)
    const si = el('button', { class: 'tasto', type: 'button', disabled: r.file ? null : true }, ic('importa'), r.file ? `Copia ${numero(r.file)} file` : 'Niente da copiare')
    const no = el('button', { class: 'tasto quieto', type: 'button' }, 'Annulla')
    risultato.replaceChildren(
      el('p', { class: 'sopra' }, `Da «${r.cartella}»`),
      riga(r.file ? `${numero(r.file)} file da copiare (${peso(r.byte)}): ${tipi.join(', ')}.` : 'Nessun documento da copiare in questa cartella.'),
      saltati.length ? riga(`Restano fuori: ${saltati.join(', ')}.`) : null,
      r.gia ? riga(`Questa cartella è già stata importata in «${r.gia}»: i file già copiati si saltano.`) : null,
      r.troppe ? riga('La cartella è molto grande: si guarda solo una parte.') : null,
      el('div', { class: 'tasti' }, si, no))
    risultato.hidden = false; conta.hidden = true
    no.onclick = () => { azzera(); campo.focus() }
    si.onclick = async () => {
      si.disabled = true; no.disabled = true
      try {
        const c = await chiedi('/api/importa/copia', { cartella: r.cartella, foto: foto.checked, conferma: true })
        azzera()
        const fuori = elencoSaltati(c.saltati)
        esito.replaceChildren(el('div', { class: 'avviso bene', role: 'status' },
          el('p', {}, `Copiati ${numero(c.copiati)} file in «${c.dove}»${c.gia ? `, ${numero(c.gia)} c'erano già` : ''}${c.rinominati ? `, ${numero(c.rinominati)} con un nome nuovo perché diversi` : ''}.`),
          fuori.length ? el('p', {}, `Rimasti fuori: ${fuori.join(', ')}.`) : null,
          c.ancora ? el('p', {}, `Se ne copiano al massimo ${numero(stato.massimo)} per volta: rifai «Conta» e «Copia» per continuare.`) : null,
          c.errori.length ? el('p', { class: 'male' }, `Non riusciti: ${c.errori.join('; ')}`) : null))
        await disegnaLato()
      } catch (err) { errore.textContent = err.message; si.disabled = false; no.disabled = false }
    }
    si.focus()
  }
  campo.addEventListener('input', azzera)
  foto.addEventListener('change', azzera)

  sinistra.replaceChildren(carta('Da quale cartella', riga('Scrivi il percorso intero. Prima si conta, poi si copia: niente parte senza la tua conferma.'), modulo), esito)

  async function disegnaLato () {
    try { stato = await chiedi('/api/importa') } catch { /* resta quello di prima */ }
    destra.replaceChildren(
      carta('Già importate', stato.cartelle.length
        ? el('ul', { class: 'eventi' }, stato.cartelle.map(c => el('li', {}, el('b', {}, c.dove), el('span', { class: 'dove' }, c.origine ? `da ${c.origine}` : 'origine sconosciuta'))))
        : vuoto(`Ancora niente in «${stato.cartella}».`)),
      carta('Cosa si copia', el('ul', { class: 'eventi' }, Object.values(stato.tipi).map(t => el('li', {}, el('b', {}, t.nome), t.facoltativo ? ' (se scegli)' : '', el('span', { class: 'dove' }, t.est.map(x => '.' + x).join(' '))))),
        riga('Mai: password, chiavi, credenziali, .env, .pem; cartelle nascoste e dei programmi; il Cervello; i video e i file oltre 100 MB.')))
  }
  await disegnaLato()
}
