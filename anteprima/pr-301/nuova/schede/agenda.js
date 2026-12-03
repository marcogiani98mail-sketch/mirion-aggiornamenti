// La scheda «Mirion Agenda»: gli appuntamenti con le persone, a mano. C'è solo quando l'estensione Agenda è accesa (scheda
// Estensioni). Non rifà il Calendario (che legge le tue cose del Cervello e di Google): qui ci sono gli orari in cui ti si può
// prenotare e gli appuntamenti con gli altri (chi, contatto, quando, quanto dura, note, stato), la settimana a colpo d'occhio con
// i buchi liberi, e i sovrapposti detti chiaro. Cal.com è facoltativo: con la chiave si vedono le prenotazioni in arrivo.
// Scrive solo il proprietario; il socio guarda. I dati: nuova/server/agenda.mjs.
import { chiedi, el, ic, titolo, vuoto, riga, avviso, conferma } from './comune.js'
import { giorno, giornoLungo, campo, input, area, scelta, valori, metti, piccolo, aggiungi, esitoDi, etichetta, cartaCollegamenti } from './a-mano.js'

const TONI = { 'da-confermare': 'attesa', confermato: 'bene', fatto: '', annullato: 'male' }
const GIORNI_SETTIMANA = { 1: 'Lunedì', 2: 'Martedì', 3: 'Mercoledì', 4: 'Giovedì', 5: 'Venerdì', 6: 'Sabato', 7: 'Domenica' }
const piu = (iso, n) => { const d = new Date(iso + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10) }
const durata = m => (m >= 60 ? `${Math.floor(m / 60)} h${m % 60 ? ' ' + (m % 60) + ' min' : ''}` : `${m} min`)

export async function apri (main) {
  titolo(main, 'Mirion Agenda', 'agenda', 'Gli appuntamenti con le persone, a mano: gli orari in cui ti si può prenotare, chi viene e quando, la settimana con i buchi liberi. Il Calendario resta per le tue cose; Cal.com è facoltativo.')
  let d, settimana = null
  const { esito, dici, fai } = esitoDi(chiedi, () => carica())
  const corpo = el('div', { class: 'ag' }, vuoto('Carico…'))
  const calcom = el('article', { class: 'carta' }, el('h2', {}, ic('agenda'), 'Cal.com'), vuoto('Guardo se Cal.com è collegato…'))
  main.append(esito, corpo)

  async function carica () {
    try { d = await chiedi('/api/agenda' + (settimana ? '?settimana=' + settimana : '')) } catch (e) { corpo.replaceChildren(vuoto(e.message)); return false }
    disegna()
    return true
  }

  // salva un appuntamento; se si sovrappone a un altro chiede prima di salvarlo lo stesso
  async function salva (dati, tasto, bene) {
    if (tasto) tasto.disabled = true
    try {
      try { await chiedi('/api/agenda/appuntamento', dati) } catch (e) {
        if (!/Si sovrappone/.test(e.message) || !(await conferma(e.message + ' Salvarlo lo stesso?', { si: 'Salva lo stesso', pericolo: false }))) throw e
        await chiedi('/api/agenda/appuntamento', { ...dati, ancheSeSovrappone: true })
      }
      await carica(); dici(bene, 'bene'); return true
    } catch (e) { dici(e.message, 'male'); if (tasto) tasto.disabled = false; return false }
  }

  function modulo (a, prima = {}) {
    const v = { ...prima, ...(a ?? {}) }
    const f = el('form', { class: 'modulo', autocomplete: 'off' },
      campo('Con chi', input('nome', { required: true, maxlength: 200, value: v.nome ?? '' })),
      campo('Contatto', input('contatto', { maxlength: 200, placeholder: 'Telefono o mail', value: v.contatto ?? '' })),
      el('div', { class: 'bk-due' }, campo('Giorno', input('giorno', { type: 'date', required: true, value: v.giorno ?? d.oggi })), campo('Ora', input('ora', { type: 'time', required: true, value: v.ora ?? '' }))),
      el('div', { class: 'bk-due' }, campo('Durata (minuti)', input('durata', { type: 'number', min: 5, max: 720, step: 5, value: v.durata ?? 60 })), campo('Stato', scelta('stato', d.stati, v.stato ?? 'da-confermare'))),
      campo('Note', area('note', { rows: 2, maxlength: 2000 }, v.note ?? '')),
      el('div', { class: 'tasti' }, el('button', { class: 'tasto', type: 'submit' }, a ? 'Salva' : 'Aggiungi')))
    f.onsubmit = async e => { e.preventDefault(); await salva({ ...valori(f), durata: Number(f.durata.value), ...(a ? { id: a.id } : {}) }, f.querySelector('[type=submit]'), a ? 'Appuntamento salvato.' : 'Appuntamento aggiunto.') }
    return f
  }

  const nomeDi = id => d.giorni.flatMap(g => g.appuntamenti).concat(d.prossimi).find(x => x.id === id)?.nome ?? 'un altro'
  function voceAppuntamento (a, { conTasti = true } = {}) {
    const statoScelto = scelta('stato', d.stati, a.stato)
    statoScelto.setAttribute('aria-label', `Stato di ${a.nome}`)
    statoScelto.classList.add('ag-stato')
    statoScelto.onchange = () => fai('/api/agenda/appuntamento/stato', { id: a.id, stato: statoScelto.value }, `${a.nome}: ${d.stati[statoScelto.value].toLowerCase()}.`, statoScelto)
    return el('li', { class: 'ml-messaggio' + (a.stato === 'annullato' ? ' ag-annullato' : '') },
      el('div', { class: 'casella-testo' },
        el('b', {}, `${a.ora} · ${a.nome}`),
        el('span', { class: 'dove' }, [giornoLungo(a.giorno), durata(a.durata), a.contatto].filter(Boolean).join(' · ')),
        a.note ? el('span', { class: 'ml-nota' }, a.note) : null,
        a.conflitti.length ? el('span', { class: 'ag-conflitto' }, 'Si sovrappone a ' + a.conflitti.map(nomeDi).join(', ')) : null,
        conTasti && d.scrive ? el('details', { class: 'aggiungi' }, el('summary', {}, 'Modifica'), modulo(a)) : null),
      el('span', { class: 'bk-tasti' },
        d.scrive && conTasti ? statoScelto : el('span', { class: 'etichetta ' + TONI[a.stato] }, d.stati[a.stato]),
        d.scrive && conTasti ? piccolo('Togli', async b => { if (await conferma(`Togliere l'appuntamento con ${a.nome}?`, { si: 'Togli' })) fai('/api/agenda/appuntamento/togli', { id: a.id }, 'Appuntamento tolto.', b) }) : null))
  }

  function disegna () {
    const n = d.numeri
    const nuovo = el('article', { class: 'carta' }, el('h2', {}, ic('agenda'), 'Appuntamento nuovo'))
    const metteNuovo = prima => { metti(nuovo, el('h2', {}, ic('agenda'), 'Appuntamento nuovo'), modulo(null, prima)); nuovo.scrollIntoView({ behavior: 'smooth', block: 'center' }); nuovo.querySelector('input[name=nome]')?.focus() }

    // la settimana
    const comandi = el('div', { class: 'tasti ag-comandi' },
      piccolo('', () => { settimana = piu(d.da, -7); carica() }), el('b', { class: 'ag-periodo' }, `${giorno(d.da)} – ${giorno(d.a)}`),
      piccolo('', () => { settimana = piu(d.da, 7); carica() }), piccolo('Questa settimana', () => { settimana = null; carica() }))
    comandi.children[0].replaceChildren(ic('indietro')); comandi.children[0].setAttribute('aria-label', 'Settimana prima')
    comandi.children[2].replaceChildren(ic('avanti')); comandi.children[2].setAttribute('aria-label', 'Settimana dopo')
    const giorni = el('ol', { class: 'ag-settimana' }, d.giorni.map(g => el('li', { class: 'ag-giorno' + (g.giorno === d.oggi ? ' oggi' : '') + (g.giorno < d.oggi ? ' passato' : '') },
      el('h3', {}, el('span', {}, g.nome), el('span', { class: 'dove' }, giorno(g.giorno))),
      g.appuntamenti.length || g.calendario.length
        ? el('ul', { class: 'ag-voci' },
          g.appuntamenti.map(a => el('li', { class: 'ag-voce' + (a.conflitti.length ? ' conflitto' : '') + (a.stato === 'annullato' ? ' ag-annullato' : ''), 'data-stato': a.stato },
            el('span', { class: 'ag-ora' }, a.ora), el('span', {}, a.nome), a.conflitti.length ? el('span', { class: 'sr' }, ' (si sovrappone)') : null)),
          g.calendario.map(c => el('li', { class: 'ag-voce ag-calendario', title: 'dal Calendario' }, el('span', { class: 'ag-ora' }, c.ora), el('span', {}, c.testo))))
        : el('p', { class: 'ag-niente' }, 'Niente'),
      g.liberi.length ? el('div', { class: 'ag-liberi' }, el('span', { class: 'sr' }, 'Liberi: '), g.liberi.slice(0, 12).map(o => d.scrive
        ? (() => { const b = el('button', { type: 'button', class: 'chip ag-libero', title: 'Prenota questo orario' }, o); b.onclick = () => metteNuovo({ giorno: g.giorno, ora: o }); return b })()
        : el('span', { class: 'chip ag-libero' }, o)), g.liberi.length > 12 ? el('span', { class: 'dove' }, `+${g.liberi.length - 12}`) : null) : null)))

    const parti = []
    if (!d.scrive) parti.push(avviso(`Stai guardando come ${d.chi.nome}. In Mirion Agenda scrive solo il proprietario: tu puoi guardare.`))
    parti.push(el('div', { class: 'numeri ag-numeri' },
      el('div', {}, el('b', {}, String(n.oggi)), el('span', {}, 'oggi')),
      el('div', {}, el('b', {}, String(n.settimana)), el('span', {}, 'questa settimana')),
      el('div', {}, el('b', { class: n.daConfermare ? 'ag-attesa' : '' }, String(n.daConfermare)), el('span', {}, 'da confermare')),
      el('div', {}, el('b', {}, String(n.liberi)), el('span', {}, 'orari liberi'))))
    if (n.conflitti) parti.push(el('p', { class: 'avviso male', role: 'alert' }, n.conflitti === 1 ? 'Due appuntamenti si sovrappongono: guarda quelli segnati.' : `${n.conflitti} coppie di appuntamenti si sovrappongono: guarda quelli segnati.`))
    parti.push(el('article', { class: 'carta' }, el('h2', {}, ic('calendario'), 'La settimana'), comandi, giorni,
      d.orari.length ? null : riga(d.scrive ? 'Scrivi gli orari in cui ti si può prenotare (qui sotto) e la settimana ti mostra i buchi liberi.' : 'Non ci sono ancora orari prenotabili.')))

    const centro = el('div', { class: 'ml-centro' },
      el('article', { class: 'carta' }, el('h2', {}, ic('persone'), 'Prossimi appuntamenti', el('span', { class: 'quanti' }, String(d.prossimi.length))),
        d.prossimi.length ? el('ul', { class: 'ml-lista' }, d.prossimi.map(a => voceAppuntamento(a))) : vuoto('Nessun appuntamento in arrivo.')),
      calcom)
    const lato = el('div', { class: 'ml-lato' })
    if (d.scrive) { metti(nuovo, el('h2', {}, ic('agenda'), 'Appuntamento nuovo'), modulo(null)); lato.append(nuovo) }
    lato.append(cartaOrari(), cartaCollegamenti(d.collegamenti, 'Senza Cal.com tutto funziona a mano: le prenotazioni le scrivi tu. La chiave si mette in «API e uso».'))
    parti.push(el('div', { class: 'ml' }, centro, lato))
    metti(corpo, parti)
  }

  function cartaOrari () {
    const f = el('form', { class: 'modulo', autocomplete: 'off' },
      el('div', { class: 'bk-due' }, campo('Giorno', scelta('giorno', GIORNI_SETTIMANA, '1')), campo('Blocchi da (minuti)', input('durata', { type: 'number', min: 5, max: 720, step: 5, value: 60 }))),
      el('div', { class: 'bk-due' }, campo('Dalle', input('dalle', { type: 'time', required: true, value: '09:00' })), campo('Alle', input('alle', { type: 'time', required: true, value: '13:00' }))),
      el('div', { class: 'tasti' }, el('button', { class: 'tasto', type: 'submit' }, 'Aggiungi')))
    f.onsubmit = async e => { e.preventDefault(); await fai('/api/agenda/orario', { ...valori(f), giorno: Number(f.giorno.value), durata: Number(f.durata.value) }, 'Orario aggiunto.', f.querySelector('[type=submit]')) }
    return el('article', { class: 'carta' },
      el('h2', {}, ic('lavoro'), 'Orari prenotabili', el('span', { class: 'quanti' }, String(d.orari.length))),
      d.orari.length ? el('ul', { class: 'ml-lista' }, d.orari.map(o => el('li', { class: 'ml-messaggio' },
        el('div', { class: 'casella-testo' }, el('b', {}, GIORNI_SETTIMANA[o.giorno]), el('span', { class: 'dove' }, `${o.dalle} – ${o.alle}, a blocchi di ${durata(o.durata)}`)),
        d.scrive ? el('span', { class: 'bk-tasti' }, piccolo('Togli', async b => { if (await conferma('Togliere questa riga? Non si riprende.', { si: 'Togli' })) fai('/api/agenda/orario/togli', { id: o.id }, 'Orario tolto.', b) })) : null))) : vuoto('Nessun orario ancora.'),
      d.scrive ? aggiungi('Aggiungi un orario', f) : null)
  }

  async function caricaCalcom () {
    let c
    try { c = await chiedi('/api/agenda/calcom') } catch (e) { c = { stato: 'errore', motivo: e.message, prenotazioni: [] } }
    const testa = el('h2', {}, ic('agenda'), 'Prenotazioni online (Cal.com)', etichetta(c.stato))
    if (c.stato !== 'collegato') { metti(calcom, testa, riga(c.motivo)); return }
    metti(calcom, testa, riga(c.motivo),
      c.prenotazioni.length ? el('ul', { class: 'ml-lista' }, c.prenotazioni.map(p => el('li', { class: 'ml-messaggio' },
        el('div', { class: 'casella-testo' }, el('b', {}, `${p.ora} · ${p.nome || p.titolo}`), el('span', { class: 'dove' }, [giornoLungo(p.giorno), p.durata ? durata(p.durata) : null, p.titolo, p.contatto].filter(Boolean).join(' · '))),
        d.scrive ? el('span', { class: 'bk-tasti' }, piccolo('Metti in agenda', b => salva({ nome: p.nome || p.titolo, contatto: p.contatto, giorno: p.giorno, ora: p.ora, durata: p.durata && p.durata >= 5 ? p.durata : 30, note: `Da Cal.com: ${p.titolo}`, stato: 'confermato' }, b, 'Messo in agenda.'), false)) : null))) : null)
  }

  if (await carica()) caricaCalcom()
}
