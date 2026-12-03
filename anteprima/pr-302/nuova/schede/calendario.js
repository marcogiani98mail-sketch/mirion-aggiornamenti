// La scheda «Calendario»: i giorni con le cose del Cervello (caselle con la data e appuntamenti delle note) e, se c'è una chiave
// Google in «API e uso», gli impegni di Google Calendar. Due viste: il mese (una tabella con i giorni come tasti: si sceglie un
// giorno e sotto si vede cosa c'è) e la settimana (i sette giorni in fila, con tutto scritto). Il calendario legge e basta.
// Dati dal server nuovo (nuova/server/calendario.mjs); tutti i testi entrano come testo.
import { chiedi, el, ic, titolo, carta, vuoto } from './comune.js'

const GIORNI = ['lun', 'mar', 'mer', 'gio', 'ven', 'sab', 'dom']
const GIORNI_INTERI = ['lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato', 'domenica']
const TIPI = { casella: 'Cosa da fare', nota: 'Nota', google: 'Google' }
const due = n => String(n).padStart(2, '0')
const iso = d => `${d.getFullYear()}-${due(d.getMonth() + 1)}-${due(d.getDate())}`
const daIso = s => new Date(s + 'T12:00:00')
const piu = (s, n) => { const d = daIso(s); d.setDate(d.getDate() + n); return iso(d) }
const lunedi = s => { const d = daIso(s); return piu(s, -((d.getDay() + 6) % 7)) }
const lungo = s => daIso(s).toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long' })
const maiuscola = s => s.charAt(0).toUpperCase() + s.slice(1)
const meseNome = s => maiuscola(daIso(s).toLocaleDateString('it-IT', { month: 'long', year: 'numeric' }))
const CHIAVE = 'mirion-nuova:calendario-vista'
const leggiVista = () => { try { return localStorage.getItem(CHIAVE) === 'settimana' ? 'settimana' : 'mese' } catch { return 'mese' } }

export async function apri (main) {
  titolo(main, 'Calendario', 'calendario', 'Le cose con una data scritte nel Cervello: caselle e appuntamenti delle note. Google Calendar compare solo se in «API e uso» c\'è la chiave Google. Il calendario legge e basta.')
  let vista = leggiVista()
  let ancora = null // il giorno di riferimento (il mese o la settimana che si vede)
  let scelto = null // il giorno aperto sotto il mese
  let dati = null

  const tastoMese = el('button', { class: 'chip', type: 'button' }, 'Mese')
  const tastoSettimana = el('button', { class: 'chip', type: 'button' }, 'Settimana')
  const prima = el('button', { class: 'tasto quieto', type: 'button' }, ic('indietro'))
  const oggiT = el('button', { class: 'tasto quieto', type: 'button' }, 'Oggi')
  const dopo = el('button', { class: 'tasto quieto', type: 'button' }, ic('avanti'))
  const nomePeriodo = el('h2', { class: 'periodo', 'aria-live': 'polite' })
  const google = el('p', { class: 'riga-carta google-stato' })
  const corpo = el('div', { class: 'calendario-corpo' }, vuoto('Carico…'))
  const dettaglio = el('div', { class: 'calendario-giorno' })
  main.append(el('div', { class: 'calendario' },
    el('div', { class: 'carta calendario-testa' },
      el('div', { class: 'calendario-comandi' },
        el('div', { class: 'chips', role: 'group', 'aria-label': 'Vista' }, tastoMese, tastoSettimana),
        el('div', { class: 'tasti' }, prima, oggiT, dopo)),
      nomePeriodo, google, corpo),
    dettaglio))

  const etichette = () => {
    tastoMese.setAttribute('aria-pressed', String(vista === 'mese'))
    tastoSettimana.setAttribute('aria-pressed', String(vista === 'settimana'))
    prima.setAttribute('aria-label', vista === 'mese' ? 'Mese prima' : 'Settimana prima')
    dopo.setAttribute('aria-label', vista === 'mese' ? 'Mese dopo' : 'Settimana dopo')
  }
  const cambiaVista = v => { vista = v; try { localStorage.setItem(CHIAVE, v) } catch { /* vale per questa visita */ } carica() }
  tastoMese.onclick = () => cambiaVista('mese')
  tastoSettimana.onclick = () => cambiaVista('settimana')
  const sposta = verso => {
    if (vista === 'mese') { const d = daIso(ancora); d.setDate(1); d.setMonth(d.getMonth() + verso); ancora = iso(d) } else ancora = piu(ancora, 7 * verso)
    scelto = null
    carica()
  }
  prima.onclick = () => sposta(-1)
  dopo.onclick = () => sposta(1)
  oggiT.onclick = () => { ancora = null; scelto = null; carica() }

  async function carica () {
    etichette()
    let da, a
    ancora ??= iso(new Date())
    if (vista === 'mese') {
      const primo = ancora.slice(0, 8) + '01'
      const ultimo = piu(iso(new Date(daIso(primo).getFullYear(), daIso(primo).getMonth() + 1, 1, 12)), -1)
      da = lunedi(primo); a = piu(lunedi(ultimo), 6)
      nomePeriodo.textContent = meseNome(primo)
    } else {
      da = lunedi(ancora); a = piu(da, 6)
      nomePeriodo.textContent = `Settimana dal ${daIso(da).toLocaleDateString('it-IT', { day: 'numeric', month: 'long' })} al ${daIso(a).toLocaleDateString('it-IT', { day: 'numeric', month: 'long', year: 'numeric' })}`
    }
    try { dati = await chiedi(`/api/calendario?da=${da}&a=${a}`) } catch (e) { corpo.replaceChildren(vuoto(e.message)); dettaglio.replaceChildren(); return }
    const g = dati.google
    google.replaceChildren(el('span', { class: 'etichetta ' + (g.stato === 'collegato' ? 'bene' : g.stato === 'errore' ? 'male' : '') }, g.stato === 'collegato' ? 'Google collegato' : g.stato === 'errore' ? 'Google non risponde' : 'Google non collegato'), ' ', g.motivo)
    const perGiorno = new Map()
    for (const v of dati.voci) { if (!perGiorno.has(v.giorno)) perGiorno.set(v.giorno, []); perGiorno.get(v.giorno).push(v) }
    if (vista === 'mese') disegnaMese(da, perGiorno)
    else disegnaSettimana(da, perGiorno)
  }

  const voce = v => el('li', { class: 'cal-voce', 'data-tipo': v.tipo + (v.fatta ? ' fatta' : '') + (v.scaduta ? ' scaduta' : '') },
    el('span', { class: 'cal-ora' }, v.ora ?? 'tutto il giorno'),
    el('span', { class: 'cal-testo' }, el('span', { class: v.fatta ? 'barrato' : null }, v.testo),
      el('span', { class: 'dove' }, [TIPI[v.tipo], v.fatta ? 'fatta' : v.scaduta ? 'scaduta' : null, v.nota ?? v.luogo].filter(Boolean).join(' · '))))
  const elenco = voci => voci.length ? el('ul', { class: 'cal-voci' }, voci.map(voce)) : vuoto('Niente in questo giorno.')

  function disegnaMese (da, perGiorno) {
    const mese = ancora.slice(0, 7)
    if (!scelto || scelto.slice(0, 7) !== mese) scelto = dati.oggi.slice(0, 7) === mese ? dati.oggi : mese + '-01'
    const righe = []
    for (let s = 0; s < 6; s++) {
      const inizio = piu(da, s * 7)
      if (inizio > dati.a) break
      righe.push(el('tr', {}, Array.from({ length: 7 }, (_, i) => {
        const giorno = piu(inizio, i)
        const voci = perGiorno.get(giorno) ?? []
        const fuori = giorno.slice(0, 7) !== mese
        const quante = voci.length ? `, ${voci.length === 1 ? '1 cosa' : `${voci.length} cose`}` : ', niente'
        const b = el('button', { class: 'cal-giorno', type: 'button', 'aria-pressed': String(giorno === scelto), 'aria-label': `${lungo(giorno)}${giorno === dati.oggi ? ', oggi' : ''}${quante}`, 'data-giorno': giorno },
          el('span', { class: 'cal-numero' }, String(+giorno.slice(8))),
          voci.length ? el('span', { class: 'cal-segni', 'aria-hidden': 'true' }, voci.slice(0, 3).map(v => el('i', { 'data-tipo': v.tipo }))) : null,
          voci.length ? el('span', { class: 'cal-brevi', 'aria-hidden': 'true' }, voci.slice(0, 2).map(v => el('span', {}, v.testo)), voci.length > 2 ? el('span', { class: 'dove' }, `+${voci.length - 2}`) : null) : null)
        b.onclick = () => { scelto = giorno; for (const x of corpo.querySelectorAll('.cal-giorno')) x.setAttribute('aria-pressed', String(x.dataset.giorno === scelto)); disegnaGiorno(perGiorno) }
        return el('td', { class: (fuori ? 'fuori' : '') + (giorno === dati.oggi ? ' oggi' : '') }, b)
      })))
    }
    const tabella = el('table', { class: 'cal-mese' },
      el('caption', { class: 'sr' }, `${meseNome(mese + '-01')}: scegli un giorno per vedere cosa c'è`),
      el('thead', {}, el('tr', {}, GIORNI.map((g, i) => el('th', { scope: 'col', abbr: GIORNI_INTERI[i] }, g)))),
      el('tbody', {}, righe))
    // le frecce spostano fra i giorni (come in un calendario vero); Tab entra ed esce
    tabella.addEventListener('keydown', e => {
      const passi = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key]
      if (!passi) return
      const b = e.target.closest('.cal-giorno'); if (!b) return
      const tutti = [...tabella.querySelectorAll('.cal-giorno')]
      const prossimo = tutti[tutti.indexOf(b) + passi]
      if (prossimo) { e.preventDefault(); prossimo.focus() }
    })
    corpo.replaceChildren(tabella)
    disegnaGiorno(perGiorno)
  }

  function disegnaGiorno (perGiorno) {
    dettaglio.replaceChildren(carta(scelto === dati.oggi ? `Oggi, ${lungo(scelto)}` : maiuscola(lungo(scelto)), elenco(perGiorno.get(scelto) ?? [])))
  }

  function disegnaSettimana (da, perGiorno) {
    corpo.replaceChildren(el('ol', { class: 'cal-settimana' }, Array.from({ length: 7 }, (_, i) => {
      const giorno = piu(da, i)
      return el('li', { class: 'cal-riga' + (giorno === dati.oggi ? ' oggi' : '') },
        el('h3', {}, maiuscola(lungo(giorno)), giorno === dati.oggi ? el('span', { class: 'etichetta attesa' }, 'oggi') : null),
        elenco(perGiorno.get(giorno) ?? []))
    })))
    dettaglio.replaceChildren()
  }

  await carica()
}
