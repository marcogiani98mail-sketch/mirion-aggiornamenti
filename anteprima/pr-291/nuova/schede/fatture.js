// La scheda «Mirion Fatture»: le fatture, a mano. C'è solo quando l'estensione Fatture è accesa (scheda Estensioni).
// Da emettere (le bozze), emesse con il numero (numero/anno, senza buchi), inviate al SDI (un segno a mano), pagate (con Mirion
// Bank accesa diventano un'entrata di Bank), fatture ricevute, corrispettivi, clienti, i tuoi dati e la vista da stampare (niente
// PDF: si stampa dalla pagina, o si salva in PDF dalla finestra di stampa). Regime forfettario: niente IVA, la dicitura e il bollo
// da 2 € sopra 77,47 €. Openapi SDI, Fatture in Cloud e Aruba: solo «collegato / non collegato». Scrive solo il proprietario; il
// socio guarda. I dati stanno nel server nuovo (nuova/server/fatture.mjs, clienti.mjs).
import { chiedi, el, ic, titolo, vuoto, riga, avviso, conferma } from './comune.js'
import { moduloCliente } from './clienti.js'

const euro = n => new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR' }).format(n ?? 0)
const data = iso => (iso ? new Date(iso + 'T12:00:00').toLocaleDateString('it-IT', { day: 'numeric', month: 'short', year: 'numeric' }) : '')
const dataBreve = iso => (iso ? new Date(iso + 'T12:00:00').toLocaleDateString('it-IT') : '')
const nomeMese = m => new Date(m + '-15T12:00:00').toLocaleDateString('it-IT', { month: 'long', year: 'numeric' })
const numeroDi = f => (f.numero ? `${f.numero}/${f.anno}` : 'bozza')
const STATI_SDI = { 'da-inviare': 'da inviare', 'in-attesa': 'in attesa', consegnata: 'consegnata', scartata: 'scartata' }
const TONO_SDI = { 'da-inviare': '', 'in-attesa': 'attesa', consegnata: 'bene', scartata: 'male' }

const campo = (nome, input) => el('label', { class: 'bk-campo' }, el('span', { class: 'sopra' }, nome), input)
const input = (nome, attr = {}) => el('input', { class: 'campo', name: nome, autocomplete: 'off', ...attr })
const valori = f => Object.fromEntries(new FormData(f).entries())
const metti = (dove, ...figli) => dove.replaceChildren(...figli.filter(x => x != null && x !== false))
const numero = t => { const n = Number(String(t ?? '').replace(/\s/g, '').replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.')); return Number.isFinite(n) ? n : 0 }
// gli stessi conti del server (in centesimi): solo per l'anteprima mentre si scrive, il numero vero lo fa il server
const contiRighe = (righe, alCliente) => {
  const c = righe.reduce((a, r) => a + Math.round(numero(r.quantita) * Math.round(numero(r.prezzo) * 100)), 0)
  const bollo = c > 7747
  return { imponibile: c / 100, bollo, totale: (c + (bollo && alCliente ? 200 : 0)) / 100 }
}

export async function apri (main) {
  titolo(main, 'Mirion Fatture', 'fatture', 'Le fatture, a mano: bozze, numero, invio al SDI segnato da te, pagate, ricevute e corrispettivi. Regime forfettario, senza IVA. Collegare un servizio è facoltativo.')
  const esito = el('p', { class: 'avviso', role: 'status', 'aria-live': 'polite' })
  const corpo = el('div', { class: 'bk ft' }, vuoto('Carico…'))
  const foglio = el('section', { class: 'carta ft-foglio', hidden: true, 'aria-label': 'La fattura da stampare' })
  main.append(esito, corpo, foglio)

  const dici = (t, tono = '') => { esito.className = 'avviso ' + tono; esito.textContent = t }
  let d, clienti = [], modifica = null, clienteDaCambiare = null

  async function carica () {
    try {
      d = await chiedi('/api/fatture')
      clienti = (await chiedi('/api/clienti')).clienti
    } catch (e) { corpo.replaceChildren(vuoto(e.message)); return false }
    disegna()
    return true
  }
  async function fai (percorso, dati, bene, tasto) {
    if (tasto) tasto.disabled = true
    try { const r = await chiedi(percorso, dati); await carica(); dici(typeof bene === 'function' ? bene(r) : bene, 'bene'); return r } catch (e) { dici(e.message, 'male'); if (tasto) tasto.disabled = false; return null }
  }
  const piccolo = (testo, azione, quieto = true) => { const b = el('button', { type: 'button', class: 'tasto' + (quieto ? ' quieto' : '') + ' bk-piccolo' }, testo); b.onclick = () => azione(b); return b }
  const righe = (voci, fai_) => el('ul', { class: 'righe-costi' }, voci.map(fai_))
  const voce = (chi, sotto, importo, tono, ...tasti) => el('li', {},
    el('span', { class: 'chi' }, chi, sotto ? el('small', {}, sotto) : null),
    el('b', { class: tono }, importo),
    ...(tasti.filter(Boolean).length ? [el('span', { class: 'bk-tasti' }, ...tasti.filter(Boolean))] : []))
  const aggiungi = (nome, campi, percorso, bene, aperto = false) => {
    const f = el('form', { class: 'modulo', autocomplete: 'off' }, ...campi, el('div', { class: 'tasti' }, el('button', { class: 'tasto', type: 'submit' }, 'Aggiungi')))
    f.onsubmit = async e => { e.preventDefault(); await fai(percorso, valori(f), bene, f.querySelector('[type=submit]')) }
    return el('details', { class: 'aggiungi', ...(aperto ? { open: true } : {}) }, el('summary', {}, ic('freccia'), nome), f)
  }

  function disegna () {
    const r = d.riassunto
    const parti = []
    if (!d.scrive) parti.push(avviso(`Stai guardando come ${d.chi.nome}. In Mirion Fatture scrive solo il proprietario: tu puoi guardare.`))
    parti.push(el('p', { class: 'nota ft-legale' }, d.testi.commercialista))
    parti.push(el('article', { class: 'carta bk-mese' },
      el('h2', {}, 'Le fatture', el('span', { class: 'quanti' }, 'anno ' + d.anno)),
      el('div', { class: 'numeri ft-quattro' },
        el('div', {}, el('b', {}, String(r.daEmettere)), el('span', {}, 'da emettere')),
        el('div', {}, el('b', {}, String(r.inviate)), el('span', {}, 'inviate al SDI')),
        el('div', {}, el('b', { class: r.scartate ? 'bk-uscita' : '' }, String(r.scartate)), el('span', {}, 'scartate')),
        el('div', {}, el('b', {}, String(r.ricevute)), el('span', {}, 'ricevute'))),
      el('div', { class: 'numeri' },
        el('div', {}, el('b', {}, euro(r.fatturatoAnno)), el('span', {}, 'fatturato nell\'anno')),
        el('div', {}, el('b', {}, euro(r.daIncassare)), el('span', {}, 'da incassare')),
        el('div', {}, el('b', {}, r.prossimo), el('span', {}, 'prossimo numero')))))
    const griglia = el('div', { class: 'bk-griglia' })
    if (d.scrive) griglia.append(cartaNuova())
    griglia.append(cartaBozze(), cartaEmesse(), cartaSdi(), cartaClienti(), cartaRicevute(), cartaCorrispettivi(), cartaTuoi(), cartaCollegamenti())
    parti.push(griglia)
    metti(corpo, ...parti)
  }

  // ── Nuova fattura (o una bozza da cambiare) ──
  function cartaNuova () {
    const b = modifica
    const scelta = el('select', { class: 'campo', name: 'clienteId', required: true },
      el('option', { value: '' }, clienti.length ? 'Scegli il cliente' : 'Prima aggiungi un cliente'),
      clienti.map(c => el('option', { value: c.id, ...(b?.cliente.id === c.id ? { selected: true } : {}) }, c.nome)))
    const corpoRighe = el('div', { class: 'ft-righe' })
    const conto = el('p', { class: 'riga-carta ft-conto' })
    const alCliente = el('input', { type: 'checkbox', name: 'bolloAlCliente', ...(b && !b.bolloAlCliente ? {} : { checked: true }) })
    const leggiRighe = () => [...corpoRighe.querySelectorAll('.ft-riga')].map(x => ({ descrizione: x.querySelector('[name=descrizione]').value, quantita: x.querySelector('[name=quantita]').value, prezzo: x.querySelector('[name=prezzo]').value }))
    const aggiorna = () => {
      const c = contiRighe(leggiRighe(), alCliente.checked)
      conto.textContent = `Imponibile ${euro(c.imponibile)}` + (c.bollo ? ` · bollo 2,00 € ${alCliente.checked ? 'al cliente' : 'a tuo carico'}` : ' · niente bollo (fino a 77,47 €)') + ` · totale ${euro(c.totale)}`
    }
    const nuovaRiga = (r = {}) => {
      const x = el('div', { class: 'ft-riga' },
        campo('Descrizione', el('input', { class: 'campo', name: 'descrizione', value: r.descrizione ?? '', maxlength: 300, required: true, placeholder: 'Sito vetrina…' })),
        campo('Quantità', el('input', { class: 'campo', name: 'quantita', value: r.quantita ?? '1', inputmode: 'decimal', required: true })),
        campo('Prezzo', el('input', { class: 'campo', name: 'prezzo', value: r.prezzo ?? '', inputmode: 'decimal', required: true, placeholder: '120,50' })),
        piccolo('Togli', () => { if (corpoRighe.children.length > 1) { x.remove(); aggiorna() } }))
      x.oninput = aggiorna
      corpoRighe.append(x)
    }
    ;(b?.righe ?? [{}]).forEach(r => nuovaRiga(r.prezzo != null ? { ...r, prezzo: String(r.prezzo).replace('.', ',') } : r))
    alCliente.onchange = aggiorna
    const f = el('form', { class: 'modulo', autocomplete: 'off' },
      campo('Cliente', scelta),
      corpoRighe,
      el('div', { class: 'tasti' }, piccolo('Aggiungi una riga', () => { nuovaRiga(); aggiorna() })),
      el('div', { class: 'bk-due' },
        campo('Scadenza', input('scadenza', { type: 'date', value: b?.scadenza ?? '' })),
        el('label', { class: 'bk-campo ft-spunta' }, alCliente, el('span', {}, 'Bollo a carico del cliente'))),
      campo('Note', el('textarea', { class: 'campo', name: 'note', rows: 2, maxlength: 600 }, b?.note ?? '')),
      conto,
      el('div', { class: 'tasti' }, el('button', { class: 'tasto', type: 'submit' }, ic('spunta'), b ? 'Salva la bozza' : 'Salva in bozza'), b ? piccolo('Lascia stare', () => { modifica = null; disegna() }) : null))
    f.onsubmit = async e => {
      e.preventDefault()
      const v = valori(f)
      const r = await fai('/api/fatture/bozza', { id: b?.id, clienteId: v.clienteId, righe: leggiRighe(), scadenza: v.scadenza, note: v.note, bolloAlCliente: alCliente.checked }, x => `Bozza salvata: ${euro(x.fattura.totale)}. Il numero arriva con «Emetti».`, f.querySelector('[type=submit]'))
      if (r) { modifica = null; disegna() }
    }
    aggiorna()
    return el('article', { class: 'carta' }, el('h2', {}, ic('fatture'), b ? 'Cambia la bozza' : 'Nuova fattura'), riga('Si salva in bozza; il numero lo dà «Emetti», in ordine e senza buchi.'), f)
  }

  // ── Da emettere ──
  function cartaBozze () {
    const c = el('article', { class: 'carta' }, el('h2', {}, 'Da emettere', el('span', { class: 'quanti' }, String(d.bozze.length))))
    c.append(d.bozze.length
      ? righe(d.bozze, f => {
        const quando = d.scrive ? el('input', { type: 'date', class: 'campo ft-data', value: d.oggi, max: d.oggi, 'aria-label': 'Data della fattura' }) : null
        return voce(f.cliente.nome, `${f.righe.length} ${f.righe.length === 1 ? 'riga' : 'righe'}${f.scadenza ? ' · scade il ' + data(f.scadenza) : ''}`, euro(f.totale), '',
          piccolo('Vedi', () => mostra(f)),
          d.scrive ? quando : null,
          d.scrive ? piccolo('Emetti', async b => { if (await conferma(`Emettere la fattura per ${f.cliente.nome} con la data ${dataBreve(quando.value)}? Il numero non si potrà più togliere.`, { si: 'Emetti', pericolo: false })) fai('/api/fatture/emetti', { id: f.id, data: quando.value }, x => `Emessa la fattura n. ${numeroDi(x.fattura)}.`, b) }, false) : null,
          d.scrive ? piccolo('Cambia', () => { modifica = f; disegna(); corpo.querySelector('.ft-righe')?.scrollIntoView({ block: 'center' }) }) : null,
          d.scrive ? piccolo('Togli', async b => { if (await conferma('Togliere questa bozza?', { si: 'Togli' })) fai('/api/fatture/bozza/togli', { id: f.id }, 'Bozza tolta.', b) }) : null)
      })
      : vuoto('Nessuna bozza.'))
    return c
  }

  // ── Emesse e pagate ──
  function cartaEmesse () {
    const voci = d.emesse.slice(0, 40)
    return el('article', { class: 'carta' }, el('h2', {}, 'Emesse', el('span', { class: 'quanti' }, String(d.emesse.length))),
      voci.length
        ? righe(voci, f => voce(`n. ${numeroDi(f)} · ${f.cliente.nome}`,
          [data(f.data), f.stato === 'pagata' ? `pagata il ${data(f.pagata.data)}${f.pagata.movimento ? ' (in Mirion Bank)' : ''}` : f.scaduta ? 'scaduta il ' + data(f.scadenza) : f.scadenza ? 'scade il ' + data(f.scadenza) : 'da incassare'].join(' · '),
          euro(f.totale), f.stato === 'pagata' ? 'bk-entrata' : f.scaduta ? 'male' : '',
          piccolo('Vedi', () => mostra(f)),
          d.scrive && f.stato === 'emessa' ? piccolo('Pagata', b => fai('/api/fatture/pagata', { id: f.id }, x => `Fattura n. ${numeroDi(x.fattura)} pagata${x.fattura.pagata.movimento ? ': l\'entrata è in Mirion Bank' : ''}.`, b), false) : null,
          d.scrive && f.stato === 'pagata' ? piccolo('Non pagata', b => fai('/api/fatture/non-pagata', { id: f.id }, 'Tornata da incassare.', b)) : null,
          d.scrive && f.stato === 'emessa' && f.sdi?.stato === 'da-inviare' ? piccolo('In bozza', b => fai('/api/fatture/in-bozza', { id: f.id }, 'Tornata in bozza.', b)) : null))
        : vuoto('Ancora nessuna fattura emessa.'),
      riga(d.bankAccesa ? 'Pagata, una fattura diventa un\'entrata di Mirion Bank.' : 'Mirion Bank è spenta: le fatture pagate restano qui.'))
  }

  // ── Inviate al SDI (a mano) ──
  function cartaSdi () {
    const c = el('article', { class: 'carta' }, el('h2', {}, 'Inviate al SDI', el('span', { class: 'quanti' }, String(d.sdi.length))),
      riga('Il Sistema di Interscambio: le mandi tu (dal tuo programma o dal sito dell\'Agenzia) e qui segni com\'è andata. Le scartate in cima.'))
    c.append(d.sdi.length
      ? el('ul', { class: 'righe-costi' }, d.sdi.slice(0, 40).map(f => {
        const li = el('li', { class: 'ft-sdi' },
          el('span', { class: 'chi' }, `n. ${numeroDi(f)} · ${f.cliente.nome}`, el('small', {}, f.sdi.stato === 'scartata' ? 'motivo: ' + f.sdi.motivo : f.sdi.quando ? 'segnata il ' + data(f.sdi.quando.slice(0, 10)) : 'non ancora mandata')),
          el('span', { class: 'etichetta ' + TONO_SDI[f.sdi.stato] }, STATI_SDI[f.sdi.stato]))
        if (d.scrive) {
          const scelta = el('select', { class: 'campo ft-data', 'aria-label': 'Stato al SDI' }, Object.entries(STATI_SDI).map(([k, v]) => el('option', { value: k, ...(k === f.sdi.stato ? { selected: true } : {}) }, v)))
          const motivo = el('input', { class: 'campo ft-motivo', placeholder: 'Motivo dello scarto', maxlength: 300, 'aria-label': 'Motivo dello scarto', hidden: f.sdi.stato !== 'scartata', value: f.sdi.motivo ?? '' })
          scelta.onchange = () => { motivo.hidden = scelta.value !== 'scartata' }
          li.append(el('span', { class: 'bk-tasti' }, scelta, motivo, piccolo('Segna', b => fai('/api/fatture/sdi', { id: f.id, stato: scelta.value, motivo: motivo.value }, `Fattura n. ${numeroDi(f)}: ${STATI_SDI[scelta.value]}.`, b))))
        }
        return li
      }))
      : vuoto('Le fatture emesse compaiono qui.'))
    return c
  }

  // ── Clienti (il registro comune con Pagamenti e Imprese) ──
  function cartaClienti () {
    const c = el('article', { class: 'carta' }, el('h2', {}, 'Clienti', el('span', { class: 'quanti' }, String(clienti.length))))
    c.append(clienti.length
      ? righe(clienti, x => voce(x.nome, [x.piva ? 'P.IVA ' + x.piva : x.codiceFiscale ? 'CF ' + x.codiceFiscale : 'senza P.IVA', [x.cap, x.citta].filter(Boolean).join(' '), x.codiceSdi ? 'SDI ' + x.codiceSdi : x.pec ? 'PEC' : ''].filter(Boolean).join(' · '), '', '',
        d.scrive ? piccolo('Cambia', () => { clienteDaCambiare = x; disegna() }) : null,
        d.scrive ? piccolo('Togli', async b => { if (await conferma(`Togliere ${x.nome} dai clienti? Le fatture già fatte tengono i suoi dati.`, { si: 'Togli' })) fai('/api/clienti/togli', { id: x.id }, 'Cliente tolto.', b) }) : null))
      : vuoto('Nessun cliente: aggiungine uno per fare la prima fattura.'))
    if (d.scrive) {
      const m = moduloCliente(clienteDaCambiare, async (dati, tasto) => { if (await fai('/api/clienti', dati, x => `Cliente ${dati.id ? 'salvato' : 'aggiunto'}: ${x.cliente.nome}.`, tasto)) { clienteDaCambiare = null; disegna() } }, () => { clienteDaCambiare = null; disegna() })
      if (!clienti.length) m.open = true
      c.append(m)
    }
    return c
  }

  // ── Fatture ricevute ──
  function cartaRicevute () {
    const c = el('article', { class: 'carta' }, el('h2', {}, 'Fatture ricevute', el('span', { class: 'quanti' }, String(d.ricevute.length))))
    c.append(d.ricevute.length
      ? righe(d.ricevute.slice(0, 40), x => voce(x.fornitore, [x.numero ? 'n. ' + x.numero : '', data(x.data), x.pagata ? 'pagata' : x.scadenza ? (x.scaduta ? 'scaduta il ' : 'scade il ') + data(x.scadenza) : 'da pagare'].filter(Boolean).join(' · '), euro(x.importo), x.pagata ? '' : x.scaduta ? 'male' : 'bk-uscita',
        d.scrive ? piccolo(x.pagata ? 'Non pagata' : 'Pagata', b => fai('/api/fatture/ricevuta/pagata', { id: x.id, pagata: !x.pagata }, x.pagata ? 'Tornata da pagare.' : 'Segnata pagata.', b), x.pagata) : null,
        d.scrive ? piccolo('Togli', async b => { if (await conferma('Togliere questa riga? Non si riprende.', { si: 'Togli' })) fai('/api/fatture/ricevuta/togli', { id: x.id }, 'Tolta.', b) }) : null))
      : vuoto('Nessuna fattura ricevuta.'))
    if (d.scrive) {
      c.append(aggiungi('Aggiungi una fattura ricevuta', [
        campo('Fornitore', input('fornitore', { required: true, maxlength: 160 })),
        el('div', { class: 'bk-due' }, campo('Numero', input('numero', { maxlength: 40 })), campo('Data', input('data', { type: 'date', value: d.oggi, required: true }))),
        el('div', { class: 'bk-due' }, campo('Importo', input('importo', { inputmode: 'decimal', required: true })), campo('Scadenza', input('scadenza', { type: 'date' })))
      ], '/api/fatture/ricevuta', 'Fattura ricevuta aggiunta.'))
    }
    return c
  }

  // ── Corrispettivi ──
  function cartaCorrispettivi () {
    const c = el('article', { class: 'carta' }, el('h2', {}, 'Corrispettivi'), riga('Gli incassi del giorno, per chi ha il registratore telematico.'))
    if (d.corrispettiviMesi.length) c.append(el('ul', { class: 'righe-costi' }, d.corrispettiviMesi.slice(0, 6).map(m => el('li', {}, el('span', { class: 'chi' }, nomeMese(m.mese)), el('b', {}, euro(m.totale))))))
    c.append(d.corrispettivi.length
      ? righe(d.corrispettivi.slice(0, 10), x => voce(data(x.data), x.note, euro(x.importo), 'bk-entrata', d.scrive ? piccolo('Togli', async b => { if (await conferma('Togliere questa riga? Non si riprende.', { si: 'Togli' })) fai('/api/fatture/corrispettivo/togli', { id: x.id }, 'Tolto.', b) }) : null))
      : vuoto('Nessun corrispettivo.'))
    if (d.scrive) c.append(aggiungi('Aggiungi un giorno', [el('div', { class: 'bk-due' }, campo('Giorno', input('data', { type: 'date', value: d.oggi, required: true })), campo('Incasso', input('importo', { inputmode: 'decimal', required: true }))), campo('Note', input('note', { maxlength: 200 }))], '/api/fatture/corrispettivo', 'Corrispettivo aggiunto.'))
    return c
  }

  // ── I tuoi dati ──
  function cartaTuoi () {
    const t = d.tuoi ?? {}
    if (!d.scrive) return el('article', { class: 'carta' }, el('h2', {}, 'I tuoi dati'), vuoto([t.nome, t.piva ? 'P.IVA ' + t.piva : ''].filter(Boolean).join(' · ') || 'Non ancora scritti.'))
    const f = el('form', { class: 'modulo', autocomplete: 'off' },
      campo('Nome e cognome o ditta', input('nome', { value: t.nome ?? '', maxlength: 160 })),
      el('div', { class: 'bk-due' }, campo('Partita IVA', input('piva', { value: t.piva ?? '', maxlength: 20 })), campo('Codice fiscale', input('codiceFiscale', { value: t.codiceFiscale ?? '', maxlength: 20 }))),
      campo('Indirizzo', input('indirizzo', { value: t.indirizzo ?? '', maxlength: 200 })),
      el('div', { class: 'bk-due' }, campo('Email', input('email', { value: t.email ?? '', maxlength: 160 })), campo('PEC', input('pec', { value: t.pec ?? '', maxlength: 160 }))),
      campo('IBAN', input('iban', { value: t.iban ?? '', maxlength: 40 })),
      campo('Condizioni di pagamento', input('pagamento', { value: t.pagamento ?? '', maxlength: 200, placeholder: 'Bonifico a 30 giorni' })),
      el('div', { class: 'tasti' }, el('button', { class: 'tasto quieto', type: 'submit' }, 'Salva i tuoi dati')))
    f.onsubmit = async e => { e.preventDefault(); await fai('/api/fatture/tuoi', valori(f), 'I tuoi dati sono salvati.', f.querySelector('[type=submit]')) }
    return el('details', { class: 'carta ft-tuoi', ...(t.nome ? {} : { open: true }) }, el('summary', {}, el('h2', {}, ic('persone'), 'I tuoi dati')), riga('Vanno in cima a ogni fattura. Regime forfettario: la fattura non ha IVA.'), f)
  }

  // ── I collegamenti facoltativi ──
  function cartaCollegamenti () {
    return el('article', { class: 'carta' }, el('h2', {}, ic('api'), 'Collegamenti'),
      el('ul', { class: 'righe-costi' }, d.collegamenti.map(a => el('li', {},
        el('span', { class: 'chi' }, a.nome, el('small', {}, a.cosa)),
        el('span', { class: 'etichetta ' + (a.stato === 'collegato' ? 'bene' : '') }, a.stato === 'collegato' ? 'Collegato' : 'Non collegato')))),
      el('p', { class: 'riga-carta piccola' }, 'Facoltativi: Mirion Fatture funziona tutta a mano. Da qui non parte niente verso il SDI.'))
  }

  // ── La fattura da stampare ──
  function mostra (f) {
    const t = d.tuoi ?? {}
    const cl = f.cliente
    const indirizzo = x => [x.indirizzo, [x.cap, x.citta, x.provincia ? `(${x.provincia})` : ''].filter(Boolean).join(' ')].filter(Boolean)
    const stampa = el('button', { type: 'button', class: 'tasto' }, 'Stampa')
    stampa.onclick = () => print()
    const chiudi = el('button', { type: 'button', class: 'tasto quieto' }, 'Chiudi')
    chiudi.onclick = () => { foglio.hidden = true; foglio.replaceChildren() }
    metti(foglio,
      el('div', { class: 'tasti ft-tasti' }, stampa, chiudi, el('span', { class: 'riga-carta piccola' }, 'Dalla finestra di stampa si salva anche in PDF.')),
      f.stato === 'bozza' ? el('p', { class: 'ft-bozza' }, 'BOZZA: non è ancora una fattura') : null,
      el('div', { class: 'ft-testa' },
        el('div', {}, el('b', {}, t.nome || 'I tuoi dati (da scrivere)'), ...indirizzo({ indirizzo: t.indirizzo }).map(x => el('div', {}, x)),
          t.piva ? el('div', {}, 'P.IVA ' + t.piva) : null, t.codiceFiscale ? el('div', {}, 'C.F. ' + t.codiceFiscale) : null,
          t.pec ? el('div', {}, 'PEC ' + t.pec) : null, t.email ? el('div', {}, t.email) : null),
        el('div', { class: 'ft-numero' }, el('b', {}, f.numero ? `Fattura n. ${numeroDi(f)}` : 'Fattura (bozza)'), f.data ? el('div', {}, 'del ' + dataBreve(f.data)) : null)),
      el('div', { class: 'ft-cliente' }, el('span', { class: 'sopra' }, 'Cliente'), el('b', {}, cl.nome), ...indirizzo(cl).map(x => el('div', {}, x)),
        cl.piva ? el('div', {}, 'P.IVA ' + cl.piva) : null, cl.codiceFiscale ? el('div', {}, 'C.F. ' + cl.codiceFiscale) : null,
        cl.codiceSdi ? el('div', {}, 'Codice destinatario ' + cl.codiceSdi) : cl.pec ? el('div', {}, 'PEC ' + cl.pec) : null),
      el('table', { class: 'ft-tabella' },
        el('thead', {}, el('tr', {}, el('th', {}, 'Descrizione'), el('th', {}, 'Quantità'), el('th', {}, 'Prezzo'), el('th', {}, 'Importo'))),
        el('tbody', {}, f.righe.map(r => el('tr', {}, el('td', {}, r.descrizione), el('td', {}, String(r.quantita).replace('.', ',')), el('td', {}, euro(r.prezzo)), el('td', {}, euro(Math.round(r.quantita * Math.round(r.prezzo * 100)) / 100)))))),
      el('dl', { class: 'ft-totali' },
        el('dt', {}, 'Imponibile'), el('dd', {}, euro(f.imponibile)),
        el('dt', {}, 'IVA'), el('dd', {}, 'non applicata'),
        f.bollo ? el('dt', {}, 'Bollo') : null, f.bollo ? el('dd', {}, f.bolloAlCliente ? euro(2) : 'a carico dell\'emittente') : null,
        el('dt', { class: 'ft-totale' }, 'Totale da pagare'), el('dd', { class: 'ft-totale' }, euro(f.totale))),
      el('p', { class: 'ft-dicitura' }, d.testi.forfettario + '.'),
      f.bollo ? el('p', { class: 'ft-dicitura' }, d.testi.bollo + '.') : null,
      t.iban || t.pagamento || f.scadenza ? el('p', { class: 'ft-dicitura' }, [t.pagamento, t.iban ? 'IBAN ' + t.iban : '', f.scadenza ? 'Scadenza ' + dataBreve(f.scadenza) : ''].filter(Boolean).join(' · ')) : null,
      f.note ? el('p', { class: 'ft-dicitura' }, f.note) : null)
    foglio.hidden = false
    foglio.scrollIntoView({ block: 'start' })
  }

  await carica()
}
