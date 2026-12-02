// La scheda «Anteprime»: ogni modifica di Mirion si vede su una pagina sua prima di pubblicarla, una per PR, con i dati di
// esempio. L'elenco lo chiede il server nuovo alle API pubbliche di GitHub e lo tiene qualche minuto (nuova/server/anteprime.mjs):
// la pagina parla solo con il server nuovo; le anteprime si aprono nel sito pubblico, in un'altra scheda.
import { chiedi, el, ic, titolo, carta, vuoto, riga, fuori, avviso } from './comune.js'

const ora = q => new Date(q).toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' })

export async function apri (main) {
  titolo(main, 'Anteprime', 'anteprime', 'Ogni modifica di Mirion si vede qui prima di pubblicarla: una pagina per PR, con i dati di esempio.')
  const sopra = el('div')
  const g = el('div', { class: 'griglia' }, vuoto('Carico…'))
  main.append(sopra, g)

  const disegna = async rileggi => {
    try {
      const r = await chiedi('/api/anteprime' + (rileggi ? '?rileggi=1' : ''))
      const aggiorna = el('button', { class: 'tasto quieto', type: 'button' }, 'Rileggi')
      aggiorna.onclick = () => { aggiorna.disabled = true; disegna(true) }
      sopra.replaceChildren(el('div', { class: 'riga' }, el('span', {}, r.aggiornate ? `Elenco letto alle ${ora(r.aggiornate)}` : 'Elenco non letto'), aggiorna))
      if (r.vecchie) sopra.append(avviso(`${r.motivo} Mostro l'elenco di prima.`))
      if (!r.aggiornate) return g.replaceChildren(carta('Anteprime', vuoto(r.motivo)))
      g.replaceChildren(...(r.anteprime.length
        ? r.anteprime.map(a => carta(a.titolo, riga(a.pr ? 'La pagina di questa modifica, con i dati di esempio.' : 'Mirion com\'è adesso sul ramo principale.'),
          el('div', { class: 'tasti' }, fuori(a.pagina, ic('anteprime'), 'Apri l\'anteprima'), a.richiesta ? fuori(a.richiesta, ic('apri'), 'La PR') : null)))
        : [carta('Anteprime', vuoto('Nessuna anteprima aperta.'))]))
    } catch (e) { g.replaceChildren(carta('Anteprime', vuoto(e.message))) }
  }
  await disegna(false)
}
