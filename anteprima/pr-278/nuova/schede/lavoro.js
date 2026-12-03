// La scheda «Banco di lavoro»: le cose da fare scritte nelle note del Cervello («- [ ]» e «- [x]», come in Obsidian), in quattro
// gruppi: scadute, oggi, da fare, fatte. Una casella si spunta (o si riapre) con un tocco: il server cambia solo quella riga, e
// solo se nel frattempo nessuno l'ha cambiata (nuova/server/lavoro.mjs). Le cose da fare nuove si scrivono solo quando le chiedi
// tu, al massimo 10 alla volta, in fondo alla nota d'arrivo del Cervello: prima si vede cosa si scrive, poi si conferma.
import { chiedi, el, ic, titolo, carta, vuoto, riga } from './comune.js'
import { gestiCasella, chiLaFa } from './gesti.js'

const GRUPPI = [
  { id: 'scadute', nome: 'Scadute', tono: 'male' },
  { id: 'oggi', nome: 'Oggi', tono: 'attesa' },
  { id: 'daFare', nome: 'Da fare', tono: '' },
  { id: 'fatte', nome: 'Fatte', tono: 'bene' }
]
const MASSIMO = 10
const data = iso => (iso ? new Date(iso + 'T12:00:00').toLocaleDateString('it-IT', { weekday: 'short', day: 'numeric', month: 'short' }) : '')

let scelto = null // il gruppo aperto resta lo stesso fra un ridisegno e l'altro

export async function apri (main) {
  titolo(main, 'Banco di lavoro', 'lavoro', 'Le cose da fare scritte nelle note del Cervello. La Mirion non ne crea mai da sola: le scrive solo quando glielo chiedi, al massimo 10 alla volta.')
  const esito = el('p', { class: 'avviso', role: 'status', 'aria-live': 'polite' })
  const filtri = el('div', { class: 'chips lavoro-filtri', role: 'group', 'aria-label': 'Quali cose da fare' })
  const elenco = el('div', { class: 'carta lavoro-elenco' }, vuoto('Carico…'))
  const lato = el('div', { class: 'lavoro-lato' })
  main.append(el('div', { class: 'lavoro' }, el('div', { class: 'lavoro-centro' }, filtri, esito, elenco), lato))

  let dati
  async function carica () {
    try { dati = await chiedi('/api/lavoro') } catch (e) { filtri.replaceChildren(); elenco.replaceChildren(vuoto(e.message)); lato.replaceChildren(); return false }
    if (!scelto || !GRUPPI.some(g => g.id === scelto)) scelto = (GRUPPI.find(g => g.id !== 'fatte' && dati[g.id].length) ?? GRUPPI[2]).id
    disegna()
    return true
  }

  function disegna () {
    filtri.replaceChildren(...GRUPPI.map(g => {
      const b = el('button', { class: 'chip', type: 'button', 'aria-pressed': String(g.id === scelto) }, g.nome, el('span', { class: 'quanti' }, String(dati[g.id].length)))
      b.onclick = () => { scelto = g.id; esito.textContent = ''; disegna() }
      return b
    }))
    const g = GRUPPI.find(x => x.id === scelto)
    const voci = dati[g.id]
    const testa = el('h2', {}, g.nome, el('span', { class: 'etichetta ' + g.tono }, `${voci.length}`))
    if (!voci.length) {
      elenco.replaceChildren(testa, vuoto({ scadute: 'Niente di scaduto.', oggi: 'Niente per oggi.', daFare: 'Nessuna cosa da fare aperta.', fatte: 'Nessuna casella fatta.' }[g.id]))
    } else {
      elenco.replaceChildren(testa, el('ul', { class: 'caselle' }, voci.map(rigaCasella)))
    }
    if (dati.troppe) elenco.append(vuoto('Le caselle sono tante: se ne mostrano le prime 5000.'))
    if (!lato.childNodes.length) lato.append(cartaNuove())
  }

  function rigaCasella (k) {
    const tasto = el('button', { class: 'spunta-casella', type: 'button', role: 'checkbox', 'aria-checked': String(k.fatta), 'aria-label': (k.fatta ? 'Riapri: ' : 'Segna fatta: ') + k.testo }, ic('spunta'))
    tasto.onclick = async () => {
      tasto.disabled = true
      try {
        await chiedi('/api/lavoro/spunta', { nota: k.nota, riga: k.riga, esatta: k.esatta, fatta: !k.fatta })
        if (await carica()) { esito.className = 'avviso bene'; esito.textContent = `${k.fatta ? 'Riaperta' : 'Fatta'}: «${k.testo}», in «${k.titoloNota}».` }
      } catch (e) {
        esito.className = 'avviso male'; esito.textContent = e.message
        tasto.disabled = false
      }
    }
    const chi = chiLaFa(k, dati.io)
    const altro = [k.titoloNota, k.data ? data(k.data) : '', chi?.[1]].filter(Boolean).join(' · ')
    const dopo = async (msg, tono, ricarica) => {
      if (ricarica && !(await carica())) return
      esito.className = 'avviso ' + tono; esito.textContent = msg
    }
    const gesti = gestiCasella(k, dati.io, dopo, { piccoli: true })
    return el('li', { class: 'casella-riga' + (k.fatta ? ' fatta' : '') + (k.sotto ? ' sotto' : '') },
      tasto, el('div', { class: 'casella-testo' }, el('span', {}, k.testo), el('span', { class: 'dove', title: `${k.nota}, riga ${k.riga}` }, altro),
        gesti.length ? el('div', { class: 'casella-gesti' }, gesti) : null))
  }

  // cose da fare nuove: una per riga, al massimo 10, nella nota d'arrivo; prima si vede cosa si scrive
  function cartaNuove () {
    const area = el('textarea', { class: 'campo', rows: '4', placeholder: 'Una cosa da fare per riga (al massimo 10)', 'aria-label': 'Cose da fare nuove, una per riga', maxlength: '4000' })
    const quando = el('input', { class: 'campo', type: 'date', 'aria-label': 'Per quando (facoltativo)' })
    const errore = el('p', { class: 'errore', role: 'alert' })
    const controlla = el('button', { class: 'tasto', type: 'submit' }, ic('spunta'), 'Controlla')
    const anteprima = el('div', { class: 'conferma', hidden: true })
    const azzera = () => { anteprima.hidden = true; anteprima.replaceChildren(); controlla.hidden = false; errore.textContent = '' }
    const righe = () => area.value.split('\n').map(r => r.replace(/^\s*[-*+]\s+(\[[ xX]\]\s+)?/, '').trim()).filter(Boolean)
    const modulo = el('form', { class: 'modulo', autocomplete: 'off' },
      area, el('label', { class: 'sopra' }, 'Per quando (facoltativo)'), quando, errore, el('div', { class: 'tasti' }, controlla), anteprima)
    modulo.onsubmit = e => {
      e.preventDefault(); errore.textContent = ''
      const cose = righe()
      if (!cose.length) { errore.textContent = 'Scrivi almeno una cosa da fare.'; return }
      if (cose.length > MASSIMO) { errore.textContent = `Sono ${cose.length}: al massimo ${MASSIMO} alla volta.`; return }
      const si = el('button', { class: 'tasto', type: 'button' }, ic('spunta'), cose.length === 1 ? 'Scrivila' : `Scrivile (${cose.length})`)
      const no = el('button', { class: 'tasto quieto', type: 'button' }, 'Annulla')
      anteprima.replaceChildren(el('p', { class: 'sopra' }, `In fondo a «${dati.arrivo}»`),
        el('ul', { class: 'eventi' }, cose.map(c => el('li', {}, `${c}${quando.value ? ' · per ' + data(quando.value) : ''}`))),
        el('div', { class: 'tasti' }, si, no))
      anteprima.hidden = false; controlla.hidden = true
      no.onclick = azzera
      si.onclick = async () => {
        si.disabled = true; no.disabled = true
        try {
          const r = await chiedi('/api/lavoro/nuove', { cose: cose.map(testo => ({ testo, data: quando.value || null })) })
          area.value = ''; quando.value = ''; azzera()
          scelto = 'daFare'
          if (await carica()) { esito.className = 'avviso bene'; esito.textContent = `${r.aggiunte === 1 ? 'Scritta 1 cosa da fare' : `Scritte ${r.aggiunte} cose da fare`} in «${r.nota}».` }
        } catch (err) { errore.textContent = err.message; si.disabled = false; no.disabled = false }
      }
      si.focus()
    }
    area.addEventListener('input', azzera)
    quando.addEventListener('input', azzera)
    return carta('Cose da fare nuove', riga(`Vanno in fondo a «${dati.arrivo}», nel Cervello. Solo quando le chiedi tu.`), modulo)
  }

  await carica()
}
