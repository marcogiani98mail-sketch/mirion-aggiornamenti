// La scheda «Notizie»: le cose successe nella Mirion nuova (chiavi salvate o tolte, prove andate male, caselle spuntate, la squadra,
// i file importati), dalla più recente. Ognuna ha il suo segno «letta»: si segna con un tocco (e si toglie), oppure tutte insieme.
// Le notizie stanno nella cartella dei dati della Mirion nuova (nuova/server/notizie.mjs), mai nel Cervello.
import { chiedi, el, ic, titolo, vuoto } from './comune.js'

const quando = s => new Date(s).toLocaleString('it-IT', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
let filtro = '' // il tipo scelto resta fra un ridisegno e l'altro
let soloNuove = false

export async function apri (main) {
  titolo(main, 'Notizie', 'notizie', 'Le cose successe nella Mirion nuova, dalla più recente. Restano su questo computer, nella cartella dei dati.')
  const filtri = el('div', { class: 'chips notizie-filtri', role: 'group', 'aria-label': 'Quali notizie' })
  const esito = el('p', { class: 'avviso', role: 'status', 'aria-live': 'polite' })
  const tutte = el('button', { class: 'tasto quieto', type: 'button' }, ic('spunta'), 'Segna tutte lette')
  const elenco = el('article', { class: 'carta notizie-elenco' }, vuoto('Carico…'))
  main.append(el('div', { class: 'notizie' }, el('div', { class: 'notizie-comandi' }, filtri, tutte), esito, elenco))

  let dati
  async function carica () {
    const q = new URLSearchParams()
    if (filtro) q.set('tipo', filtro)
    if (soloNuove) q.set('nuove', '1')
    try { dati = await chiedi('/api/notizie' + (q.size ? '?' + q : '')) } catch (e) { filtri.replaceChildren(); tutte.hidden = true; elenco.replaceChildren(vuoto(e.message)); return }
    disegna()
  }

  function disegna () {
    const chip = (nome, attivo, fai) => { const b = el('button', { class: 'chip', type: 'button', 'aria-pressed': String(attivo) }, nome); b.onclick = fai; return b }
    filtri.replaceChildren(
      chip('Tutte', !filtro && !soloNuove, () => { filtro = ''; soloNuove = false; esito.textContent = ''; carica() }),
      chip(`Da leggere (${dati.nonLette})`, soloNuove, () => { soloNuove = !soloNuove; esito.textContent = ''; carica() }),
      ...Object.entries(dati.tipi).map(([id, nome]) => chip(nome, filtro === id, () => { filtro = filtro === id ? '' : id; esito.textContent = ''; carica() })))
    tutte.hidden = !dati.nonLette
    const testa = el('h2', {}, soloNuove ? 'Da leggere' : filtro ? dati.tipi[filtro] : 'Tutte le notizie', el('span', { class: 'quanti' }, String(dati.notizie.length)))
    if (!dati.notizie.length) {
      elenco.replaceChildren(testa, vuoto(dati.totale ? 'Nessuna notizia qui.' : 'Ancora nessuna notizia: compaiono quando salvi una chiave, una prova non va, spunti una casella, importi dei file o la squadra si aggiorna.'))
      return
    }
    elenco.replaceChildren(testa, el('ul', { class: 'notizie-lista' }, dati.notizie.map(n => {
      const segna = el('button', { class: 'spunta-casella', type: 'button', role: 'checkbox', 'aria-checked': String(n.letta), 'aria-label': (n.letta ? 'Segna da leggere: ' : 'Segna letta: ') + n.testo }, ic('spunta'))
      segna.onclick = async () => {
        segna.disabled = true
        try { await chiedi('/api/notizie/letta', { id: n.id, letta: !n.letta }); await carica() } catch (e) { esito.className = 'avviso male'; esito.textContent = e.message; segna.disabled = false }
      }
      return el('li', { class: 'notizia' + (n.letta ? ' letta' : '') }, segna,
        el('div', { class: 'casella-testo' }, el('span', {}, n.testo), el('span', { class: 'dove' }, `${dati.tipi[n.tipo] ?? n.tipo} · ${quando(n.quando)}`)))
    })))
  }

  tutte.onclick = async () => {
    tutte.disabled = true
    try {
      const r = await chiedi('/api/notizie/tutte-lette', {})
      await carica()
      esito.className = 'avviso bene'; esito.textContent = r.cambiate === 1 ? '1 notizia segnata letta.' : `${r.cambiate} notizie segnate lette.`
    } catch (e) { esito.className = 'avviso male'; esito.textContent = e.message }
    tutte.disabled = false
  }

  await carica()
}
