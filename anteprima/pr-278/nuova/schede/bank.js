// La scheda «Mirion Bank»: i soldi, a mano. C'è solo quando l'estensione Bank è accesa (scheda Estensioni).
// Entrate e uscite scritte a mano, da incassare, ultimi incassi, rinnovi, preventivi aperti, i totali di ogni mese e l'estratto
// conto della banca in CSV (si controlla prima cosa entra, poi si importa). Enable Banking è facoltativo: qui si vede solo se è
// collegato. Scrive solo il proprietario; il socio guarda. I dati stanno nel server nuovo (nuova/server/bank.mjs).
import { chiedi, el, ic, titolo, vuoto, riga, avviso, conferma } from './comune.js'

const euro = n => new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR' }).format(n ?? 0)
const data = iso => (iso ? new Date(iso + 'T12:00:00').toLocaleDateString('it-IT', { day: 'numeric', month: 'short', year: 'numeric' }) : '')
const nomeMese = m => new Date(m + '-15T12:00:00').toLocaleDateString('it-IT', { month: 'long', year: 'numeric' })
const PERIODI = { mese: 'ogni mese', trimestre: 'ogni trimestre', anno: 'ogni anno' }

const campo = (nome, input) => el('label', { class: 'bk-campo' }, el('span', { class: 'sopra' }, nome), input)
const input = (nome, attr = {}) => el('input', { class: 'campo', name: nome, autocomplete: 'off', ...attr })
const valori = f => Object.fromEntries(new FormData(f).entries())
// replaceChildren non salta i null (li scriverebbe come testo): qui si tolgono prima
const metti = (dove, ...figli) => dove.replaceChildren(...figli.filter(x => x != null && x !== false))

export async function apri (main) {
  titolo(main, 'Mirion Bank', 'bank', 'I soldi, a mano: incassi e spese, da incassare, rinnovi, preventivi e l\'estratto conto della banca in CSV. Collegare la banca è facoltativo.')
  const esito = el('p', { class: 'avviso', role: 'status', 'aria-live': 'polite' })
  const corpo = el('div', { class: 'bk' }, vuoto('Carico…'))
  main.append(esito, corpo)

  const dici = (t, tono = '') => { esito.className = 'avviso ' + tono; esito.textContent = t }
  let d

  async function carica () {
    try { d = await chiedi('/api/bank') } catch (e) { corpo.replaceChildren(vuoto(e.message)); return false }
    disegna()
    return true
  }
  // un'azione: chiede al server, ricarica, dice com'è andata
  async function fai (percorso, dati, bene, tasto) {
    if (tasto) tasto.disabled = true
    try { const r = await chiedi(percorso, dati); await carica(); dici(typeof bene === 'function' ? bene(r) : bene, 'bene'); return r } catch (e) { dici(e.message, 'male'); if (tasto) tasto.disabled = false; return null }
  }
  const tastoPiccolo = (testo, azione, quieto = true) => { const b = el('button', { type: 'button', class: 'tasto' + (quieto ? ' quieto' : '') + ' bk-piccolo' }, testo); b.onclick = () => azione(b); return b }

  function disegna () {
    const r = d.riassunto
    const parti = []
    if (!d.scrive) parti.push(avviso(`Stai guardando come ${d.chi.nome}. In Mirion Bank scrive solo il proprietario: tu puoi guardare.`))

    // i numeri del mese
    parti.push(el('article', { class: 'carta bk-mese' },
      el('h2', {}, 'Questo mese', el('span', { class: 'quanti' }, nomeMese(r.mese.mese))),
      el('div', { class: 'numeri' },
        el('div', {}, el('b', { class: 'bk-entrata' }, euro(r.mese.entrate)), el('span', {}, 'entrate')),
        el('div', {}, el('b', { class: 'bk-uscita' }, euro(r.mese.uscite)), el('span', {}, 'uscite')),
        el('div', {}, el('b', {}, euro(r.mese.saldo)), el('span', {}, 'saldo'))),
      el('div', { class: 'numeri' },
        el('div', {}, el('b', { class: r.scadute ? 'bk-uscita' : '' }, euro(r.daIncassare)), el('span', {}, 'da incassare')),
        el('div', {}, el('b', {}, euro(r.ricorrente)), el('span', {}, 'ricorrente al mese')),
        el('div', {}, el('b', {}, String(r.preventivi)), el('span', {}, 'preventivi aperti')))))

    const griglia = el('div', { class: 'bk-griglia' })
    if (d.scrive) griglia.append(cartaRegistra())
    griglia.append(cartaDaIncassare(), cartaIncassi(), cartaRinnovi(), cartaPreventivi(), cartaMesi(), cartaMovimenti())
    if (d.scrive) griglia.append(cartaCsv())
    griglia.append(cartaBanca())
    parti.push(griglia)
    corpo.replaceChildren(...parti)
  }

  // ── Registra un movimento ──
  function cartaRegistra () {
    const lista = el('datalist', { id: 'bk-categorie' }, d.categorie.map(c => el('option', { value: c })))
    const f = el('form', { class: 'modulo', autocomplete: 'off' },
      el('div', { class: 'bk-due' },
        campo('Tipo', el('select', { class: 'campo', name: 'tipo' }, el('option', { value: 'entrata' }, 'Entrata'), el('option', { value: 'uscita' }, 'Uscita'))),
        campo('Data', input('data', { type: 'date', value: d.oggi, required: true }))),
      el('div', { class: 'bk-due' },
        campo('Importo (euro)', input('importo', { inputmode: 'decimal', placeholder: '120,50', required: true })),
        campo('Categoria', input('categoria', { list: 'bk-categorie', placeholder: 'Lavori, Affitto…', maxlength: 60 }))),
      campo('Descrizione', input('descrizione', { placeholder: 'Sito per…', required: true, maxlength: 200 })),
      campo('Cliente', input('cliente', { placeholder: 'Facoltativo', maxlength: 120 })),
      lista,
      el('div', { class: 'tasti' }, el('button', { class: 'tasto', type: 'submit' }, ic('spunta'), 'Registra')))
    f.onsubmit = async e => {
      e.preventDefault()
      const v = valori(f)
      await fai('/api/bank/movimento', v, x => `${v.tipo === 'uscita' ? 'Uscita' : 'Entrata'} registrata: ${euro(Math.abs(x.movimento.importo))}.`, f.querySelector('[type=submit]'))
    }
    return el('article', { class: 'carta' }, el('h2', {}, ic('bank'), 'Registra'), riga('Un incasso o una spesa, scritti a mano.'), f)
  }

  // un modulo che si apre con «Aggiungi»
  function aggiungi (nome, campi, percorso, bene) {
    const f = el('form', { class: 'modulo', autocomplete: 'off' }, ...campi, el('div', { class: 'tasti' }, el('button', { class: 'tasto', type: 'submit' }, 'Aggiungi')))
    f.onsubmit = async e => { e.preventDefault(); await fai(percorso, valori(f), bene, f.querySelector('[type=submit]')) }
    return el('details', { class: 'aggiungi' }, el('summary', {}, ic('freccia'), nome), f)
  }
  const righe = (voci, fai_) => el('ul', { class: 'righe-costi' }, voci.map(fai_))
  const voce = (chi, sotto, importo, tono, ...tasti) => el('li', {},
    el('span', { class: 'chi' }, chi, sotto ? el('small', {}, sotto) : null),
    el('b', { class: tono }, importo),
    d.scrive && tasti.length ? el('span', { class: 'bk-tasti' }, ...tasti) : null)

  // ── Da incassare ──
  function cartaDaIncassare () {
    const c = el('article', { class: 'carta' }, el('h2', {}, 'Da incassare', el('span', { class: 'quanti' }, String(d.daIncassare.length))))
    c.append(d.daIncassare.length
      ? righe(d.daIncassare, x => voce(x.cliente, [x.descrizione, x.scadenza ? (x.scaduta ? 'scaduta il ' : 'scade il ') + data(x.scadenza) : 'senza scadenza'].filter(Boolean).join(' · '), euro(x.importo), x.scaduta ? 'male' : '',
        tastoPiccolo('Incassato', b => fai('/api/bank/da-incassare/incassato', { id: x.id }, `Incassato: ${euro(x.importo)} da ${x.cliente}.`, b), false),
        tastoPiccolo('Togli', async b => { if (await conferma('Togliere questa riga? Non si riprende.', { si: 'Togli' })) fai('/api/bank/da-incassare/togli', { id: x.id }, 'Tolto.', b) })))
      : vuoto('Niente da incassare.'))
    if (d.scrive) c.append(aggiungi('Aggiungi da incassare', [campo('Cliente', input('cliente', { required: true, maxlength: 120 })), campo('Descrizione', input('descrizione', { maxlength: 200 })), el('div', { class: 'bk-due' }, campo('Importo', input('importo', { inputmode: 'decimal', required: true })), campo('Scadenza', input('scadenza', { type: 'date' })))], '/api/bank/da-incassare', 'Aggiunto fra i da incassare.'))
    return c
  }

  // ── Ultimi incassi ──
  function cartaIncassi () {
    return el('article', { class: 'carta' }, el('h2', {}, 'Ultimi incassi'),
      d.incassi.length ? righe(d.incassi, x => voce(x.descrizione, [data(x.data), x.cliente].filter(Boolean).join(' · '), euro(x.importo), 'bk-entrata')) : vuoto('Ancora nessun incasso.'))
  }

  // ── Rinnovi ──
  function cartaRinnovi () {
    const c = el('article', { class: 'carta' }, el('h2', {}, 'Rinnovi', el('span', { class: 'quanti' }, String(d.rinnovi.length))))
    c.append(d.rinnovi.length
      ? righe(d.rinnovi, x => voce(`${x.servizio} · ${x.cliente}`, `${x.passato ? 'passato il ' : 'il '}${data(x.prossimo)} · ${PERIODI[x.periodo]}`, euro(x.importo), x.passato ? 'male' : '',
        tastoPiccolo('Rinnovato', b => fai('/api/bank/rinnovo/rinnovato', { id: x.id }, `Rinnovato: ${euro(x.importo)} registrati, prossimo rinnovo spostato.`, b), false),
        tastoPiccolo('Togli', async b => { if (await conferma('Togliere questa riga? Non si riprende.', { si: 'Togli' })) fai('/api/bank/rinnovo/togli', { id: x.id }, 'Rinnovo tolto.', b) })))
      : vuoto('Nessun rinnovo.'))
    if (d.scrive) {
      c.append(aggiungi('Aggiungi un rinnovo', [
        campo('Cliente', input('cliente', { required: true, maxlength: 120 })), campo('Servizio', input('servizio', { required: true, maxlength: 120, placeholder: 'Hosting, manutenzione…' })),
        el('div', { class: 'bk-due' }, campo('Importo', input('importo', { inputmode: 'decimal', required: true })), campo('Ogni', el('select', { class: 'campo', name: 'periodo' }, Object.entries(PERIODI).map(([k, v]) => el('option', { value: k }, v.replace('ogni ', '')))))),
        campo('Prossimo rinnovo', input('prossimo', { type: 'date', required: true, value: d.oggi }))], '/api/bank/rinnovo', 'Rinnovo aggiunto.'))
    }
    return c
  }

  // ── Preventivi aperti ──
  function cartaPreventivi () {
    const c = el('article', { class: 'carta' }, el('h2', {}, 'Preventivi aperti', el('span', { class: 'quanti' }, String(d.preventivi.length))))
    c.append(d.preventivi.length
      ? righe(d.preventivi, x => voce(x.cliente, [x.descrizione, x.validoFino ? (x.scaduto ? 'scaduto il ' : 'valido fino al ') + data(x.validoFino) : ''].filter(Boolean).join(' · '), euro(x.importo), x.scaduto ? 'male' : '',
        tastoPiccolo('Accettato', b => fai('/api/bank/preventivo/chiudi', { id: x.id, esito: 'accettato' }, 'Accettato: ora è fra i da incassare.', b), false),
        tastoPiccolo('Rifiutato', b => fai('/api/bank/preventivo/chiudi', { id: x.id, esito: 'rifiutato' }, 'Preventivo tolto.', b))))
      : vuoto('Nessun preventivo aperto.'))
    if (d.scrive) c.append(aggiungi('Aggiungi un preventivo', [campo('Cliente', input('cliente', { required: true, maxlength: 120 })), campo('Descrizione', input('descrizione', { maxlength: 200 })), el('div', { class: 'bk-due' }, campo('Importo', input('importo', { inputmode: 'decimal', required: true })), campo('Valido fino al', input('validoFino', { type: 'date' })))], '/api/bank/preventivo', 'Preventivo aggiunto.'))
    return c
  }

  // ── I mesi ──
  function cartaMesi () {
    return el('article', { class: 'carta' }, el('h2', {}, 'Mese per mese'),
      d.mesi.length
        ? el('ul', { class: 'righe-costi' }, d.mesi.map(m => el('li', {},
          el('span', { class: 'chi' }, nomeMese(m.mese), el('small', {}, `entrate ${euro(m.entrate)} · uscite ${euro(m.uscite)} · ${m.quanti} ${m.quanti === 1 ? 'movimento' : 'movimenti'}`)),
          el('b', { class: m.saldo < 0 ? 'male' : '' }, euro(m.saldo)))))
        : vuoto('I totali compaiono col primo movimento.'))
  }

  // ── I movimenti ──
  function cartaMovimenti () {
    const voci = d.movimenti.slice(0, 30)
    return el('article', { class: 'carta' }, el('h2', {}, 'Movimenti', el('span', { class: 'quanti' }, String(d.quantiMovimenti))),
      voci.length
        ? righe(voci, x => voce(x.descrizione, [data(x.data), x.cliente, x.categoria, x.fonte === 'csv' ? 'dall\'estratto conto' : ''].filter(Boolean).join(' · '), (x.importo > 0 ? '+' : '') + euro(x.importo), x.importo < 0 ? 'bk-uscita' : 'bk-entrata',
          tastoPiccolo('Togli', async b => { if (await conferma(`Togliere «${x.descrizione}» (${euro(x.importo)})?`, { si: 'Togli' })) fai('/api/bank/movimento/togli', { id: x.id }, 'Movimento tolto.', b) })))
        : vuoto('Ancora nessun movimento: registrane uno o importa l\'estratto conto.'),
      d.quantiMovimenti > voci.length ? riga(`Si vedono gli ultimi ${voci.length}.`) : null)
  }

  // ── L'estratto conto CSV ──
  function cartaCsv () {
    const file = el('input', { type: 'file', accept: '.csv,text/csv,text/plain', class: 'campo', 'aria-label': 'Scegli il file CSV' })
    const area = el('textarea', { class: 'campo', rows: 4, placeholder: 'Oppure incolla qui il CSV: data; descrizione; importo', 'aria-label': 'Il CSV dell\'estratto conto', spellcheck: 'false' })
    const anteprima = el('div', { class: 'conferma', hidden: true })
    const controlla = el('button', { class: 'tasto quieto', type: 'button' }, 'Controlla')
    file.onchange = async () => { const f = file.files?.[0]; if (f) { area.value = f.size > 2 * 1024 * 1024 ? '' : await f.text(); if (!area.value) dici('Il file è troppo grande (al massimo 2 MB).', 'male') } }
    controlla.onclick = async () => {
      controlla.disabled = true; anteprima.hidden = true
      try {
        const r = await chiedi('/api/bank/importa', { testo: area.value })
        const importa = el('button', { class: 'tasto', type: 'button' }, `Importa ${r.nuove} ${r.nuove === 1 ? 'movimento' : 'movimenti'}`)
        if (!r.nuove) importa.disabled = true
        importa.onclick = () => fai('/api/bank/importa', { testo: area.value, salva: true }, x => `Importati ${x.nuove} movimenti${x.doppie ? `, ${x.doppie} già presenti lasciati fuori` : ''}.`, importa)
        metti(anteprima,
          el('p', { class: 'riga-carta' }, `Trovati ${r.trovate} movimenti (separatore «${r.separatore}»${r.intestazione ? ', con intestazione' : ''}): ${r.nuove} nuovi, ${r.doppie} già presenti, ${r.scartate} righe senza data o importo. Entrate ${euro(r.entrate)}, uscite ${euro(r.uscite)}.`),
          r.anteprima.length ? el('ul', { class: 'righe-costi' }, r.anteprima.slice(0, 8).map(x => el('li', {}, el('span', { class: 'chi' }, x.descrizione, el('small', {}, data(x.data))), el('b', { class: x.importo < 0 ? 'bk-uscita' : 'bk-entrata' }, euro(x.importo))))) : null,
          r.anteprima.length > 8 ? riga(`e altri ${r.nuove - 8}.`) : null,
          el('div', { class: 'tasti' }, importa))
        anteprima.hidden = false
      } catch (e) { dici(e.message, 'male') }
      controlla.disabled = false
    }
    return el('article', { class: 'carta' }, el('h2', {}, ic('importa'), 'Estratto conto (CSV)'),
      riga('Scarica i movimenti dalla banca in CSV e portali qui: separatore ; o , e virgola dei decimali si riconoscono da soli. I movimenti già presenti non si raddoppiano.'),
      el('div', { class: 'modulo' }, file, area, el('div', { class: 'tasti' }, controlla), anteprima))
  }

  // ── La banca: Enable Banking, facoltativo ──
  function cartaBanca () {
    const si = d.enable.stato === 'collegato'
    return el('article', { class: 'carta' },
      el('h2', {}, ic('api'), 'Enable Banking', el('span', { class: 'etichetta ' + (si ? 'bene' : '') }, si ? 'Collegato' : 'Non collegato')),
      riga(d.enable.motivo),
      el('p', { class: 'riga-carta piccola' }, 'Facoltativo: Mirion Bank funziona tutta a mano. Il collegamento arriva più avanti.'))
  }

  await carica()
}
