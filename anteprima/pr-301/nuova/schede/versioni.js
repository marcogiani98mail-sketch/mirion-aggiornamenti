// La scheda «Versioni»: la versione della Mirion nuova e le sue novità (dal server, che le legge da nuova/versione.json e
// nuova/versioni.js), e l'ultima Mirion pubblicata, che il server chiede alle API pubbliche di GitHub e tiene 10 minuti.
// Qui si guarda soltanto: nessun tasto per pubblicare (si pubblica solo con il via esplicito del proprietario).
import { chiedi, el, ic, titolo, carta, vuoto, riga, fuori, avviso, giorno } from './comune.js'

const ora = q => new Date(q).toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' })
const data = q => (q ? new Date(q.length === 10 ? q + 'T12:00:00' : q).toLocaleDateString('it-IT', { day: 'numeric', month: 'long', year: 'numeric' }) : '')

function cartaQuesta (q) {
  return el('article', { class: 'carta' },
    el('h2', {}, ic('versioni'), 'Questa Mirion nuova', el('span', { class: 'etichetta' }, q.versione)),
    riga(q.data ? `Del ${data(q.data)}. Gira solo su questo computer, accanto alla Mirion di oggi, senza toccarla.` : 'Gira solo su questo computer, accanto alla Mirion di oggi, senza toccarla.'))
}

function cartaNovita (novita) {
  if (!novita.length) return carta('Novità', vuoto('Ancora nessuna novità scritta.'))
  return carta('Novità della Mirion nuova', el('ol', { class: 'novita' }, novita.map(n =>
    el('li', {}, el('p', { class: 'testa-novita' }, el('b', {}, n.versione), el('span', {}, `${n.titolo} · ${giorno(n.data)}`)),
      el('ul', {}, n.voci.map(v => el('li', {}, v)))))))
}

function cartaPubblica (r) {
  if (!r.pubblica) return carta('Ultima Mirion pubblicata', vuoto(r.motivo ?? 'Non si sa ancora.'))
  const p = r.pubblica
  return el('article', { class: 'carta' },
    el('h2', {}, ic('versioni'), 'Ultima Mirion pubblicata', el('span', { class: 'etichetta bene' }, p.tag)),
    riga(`${p.nome}${p.data ? `, pubblicata il ${data(p.data)}` : ''}${p.file ? ` · ${p.file} file da scaricare` : ''}.`),
    p.note.length ? el('ul', { class: 'eventi' }, p.note.map(t => el('li', {}, t.replace(/^[-*#\s]+/, '')))) : null,
    p.pagina ? el('div', { class: 'tasti' }, fuori(p.pagina, ic('apri'), 'Apri su GitHub')) : null)
}

// gli aggiornamenti automatici, come nella Mirion di oggi: c'è una versione nuova firmata da Marco? Dalla Mirion installata
// si scarica, si controlla l'impronta e si installa (la barra dice a che punto è); da `npm run nuova` si guarda soltanto.
const FASI = { controllo: 'Controllo la versione', scarico: 'Scarico', impronta: 'Controllo l\'impronta', apro: 'Apro l\'installatore', chiudo: 'Mirion si chiude e si riapre aggiornata', pronto: 'Pronto', errore: 'Non è andato' }

async function cartaAggiornamenti () {
  let a
  try { a = await chiedi('/api/aggiornamenti') } catch (e) { return carta('Aggiornamenti', vuoto(e.message)) }
  const testa = el('h2', {}, ic('scarica'), 'Aggiornamenti', el('span', { class: 'etichetta' + (a.nuova ? ' attesa' : a.errore ? ' male' : ' bene') }, a.nuova ? `C'è la ${a.ultima}` : a.errore ? 'Non letti' : 'Aggiornata'))
  if (a.store) return el('article', { class: 'carta' }, testa, riga('Questa Mirion viene dal Microsoft Store: la aggiorna lo Store da solo.'))
  if (!a.attivo) return el('article', { class: 'carta' }, testa, riga('Gli aggiornamenti automatici non sono accesi in questa Mirion.'))
  const stato = el('p', { class: 'avviso', role: 'status', 'aria-live': 'polite' })
  const barra = el('div', { class: 'trainer-barra aggiorna-barra', hidden: '' }, el('i', { style: 'width:0%' }))
  const corpo = [testa]
  if (a.errore) corpo.push(riga(`Hai la ${a.versione}. Non riesco a sapere se ce n'è una nuova: ${a.errore}.`))
  else if (!a.nuova) corpo.push(riga(`Hai la ${a.versione}, l'ultima pubblicata.`))
  else {
    corpo.push(riga(`Hai la ${a.versione}; è pubblicata la ${a.ultima}, firmata da Marco.`))
    if (a.note) corpo.push(el('ul', { class: 'eventi' }, a.note.split(/\r?\n/).map(t => t.replace(/^[-*#\s]+/, '')).filter(Boolean).slice(0, 8).map(t => el('li', {}, t))))
    if (a.puoInstallare) {
      const vai = el('button', { class: 'tasto', type: 'button' }, ic('scarica'), `Aggiorna alla ${a.ultima}`)
      vai.onclick = async () => {
        vai.disabled = true; barra.hidden = false
        stato.className = 'avviso'; stato.textContent = 'Comincio…'
        const giro = setInterval(async () => {
          try {
            const s = await chiedi('/api/aggiornamenti/stato')
            if (s.totale) barra.firstChild.style.width = Math.round((s.fatti ?? 0) / s.totale * 100) + '%'
            stato.textContent = (FASI[s.fase] ?? 'Aspetto') + (s.totale ? ` · ${Math.round((s.fatti ?? 0) / s.totale * 100)}%` : '') + '…'
          } catch { /* la Mirion si sta chiudendo */ }
        }, 500)
        try { await chiedi('/api/aggiornamenti/installa', {}); stato.className = 'avviso bene'; stato.textContent = 'Fatto: Mirion si chiude e si riapre aggiornata.' } catch (e) { clearInterval(giro); stato.className = 'avviso male'; stato.textContent = e.message; vai.disabled = false }
      }
      corpo.push(el('div', { class: 'tasti' }, vai), barra, stato)
    } else corpo.push(riga('Si aggiorna dalla Mirion installata: qui sei in sviluppo, quindi guardo soltanto.'))
  }
  return el('article', { class: 'carta' }, ...corpo)
}

export async function apri (main) {
  titolo(main, 'Versioni', 'versioni', 'La versione della Mirion nuova, cosa c\'è di nuovo e l\'ultima Mirion pubblicata. Qui si guarda soltanto: si pubblica solo con il via del proprietario.')
  const sopra = el('div')
  const g = el('div', { class: 'griglia' }, vuoto('Carico…'))
  main.append(sopra, g)
  const disegna = async rileggi => {
    try {
      const r = await chiedi('/api/versioni' + (rileggi ? '?rileggi=1' : ''))
      const aggiorna = el('button', { class: 'tasto quieto', type: 'button' }, 'Rileggi da GitHub')
      aggiorna.onclick = () => { aggiorna.disabled = true; disegna(true) }
      sopra.replaceChildren(el('div', { class: 'riga' }, el('span', {}, r.letta ? `Letta da GitHub alle ${ora(r.letta)}` : 'Non letta da GitHub'), aggiorna))
      if (r.vecchia) sopra.append(avviso(`${r.motivo} Mostro quella letta prima.`))
      g.replaceChildren(cartaQuesta(r.questa), await cartaAggiornamenti(), cartaPubblica(r), cartaNovita(r.novita))
    } catch (e) { g.replaceChildren(carta('Versioni', vuoto(e.message))) }
  }
  await disegna(false)
}
