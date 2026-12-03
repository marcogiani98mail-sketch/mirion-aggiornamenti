// La scheda «Mirion Turism»: B&B e case vacanza, a mano. C'è solo quando l'estensione Turism è accesa (scheda Estensioni).
// Le prenotazioni le scrivi tu (ospite, alloggio, date, persone, canale, stato); da lì vengono gli arrivi e le partenze di oggi e
// dei prossimi giorni, le pulizie (una per partenza), gli ospiti da comunicare ad Alloggiati Web (solo un segno a mano: l'invio si
// fa sul portale della Questura) e la tassa di soggiorno (tariffa ed esenzioni scritte a mano, da controllare col Comune). Le
// recensioni si segnano a mano, con la risposta da copiare. Channel manager, Booking.com, Airbnb e Alloggiati Web: solo
// «collegato / non collegato». Scrive solo il proprietario; il socio guarda. I dati: nuova/server/turism.mjs.
import { chiedi, el, ic, titolo, vuoto, riga, avviso, conferma } from './comune.js'
import { giorno, giornoLungo, quando, campo, input, area, scelta, valori, metti, piccolo, aggiungi, esitoDi, copia, cartaCollegamenti } from './a-mano.js'

const euro = c => new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR' }).format((c ?? 0) / 100)
const nomeMese = m => new Date(m + '-15T12:00:00').toLocaleDateString('it-IT', { month: 'long', year: 'numeric' })
const persone = p => `${p.persone} ${p.persone === 1 ? 'persona' : 'persone'}${p.esenti ? `, ${p.esenti} ${p.esenti === 1 ? 'esente' : 'esenti'}` : ''}`
const notti = n => `${n} ${n === 1 ? 'notte' : 'notti'}`
const etichetta = (t, tono = '') => el('span', { class: 'etichetta ' + tono }, t)
// la risposta di partenza a una recensione: un testo fisso da cambiare (niente IA)
const rispostaDiPartenza = r => `Grazie ${r.ospite.split(' ')[0]} per la recensione${r.alloggio ? ` e per aver scelto ${r.alloggio}` : ''}. Ci fa piacere sapere com'è andato il soggiorno: terremo conto di quello che ci hai scritto. Speriamo di riaverti presto nostro ospite.`

export async function apri (main) {
  titolo(main, 'Mirion Turism', 'turism', 'B&B e case vacanza, a mano: le prenotazioni, chi arriva e chi parte, le pulizie, gli ospiti da comunicare alla Questura, la tassa di soggiorno e le recensioni. Collegare il channel manager è facoltativo, e da qui non parte niente da solo.')
  let d
  const { esito, dici, fai } = esitoDi(chiedi, () => carica())
  const corpo = el('div', { class: 'bk tu' }, vuoto('Carico…'))
  main.append(esito, corpo)

  async function carica () {
    try { d = await chiedi('/api/turism') } catch (e) { corpo.replaceChildren(vuoto(e.message)); return false }
    disegna()
    return true
  }

  const canale = p => d.canali[p.canale] ?? p.canale
  const giornoBreve = g => (g === d.oggi ? 'oggi' : giornoLungo(g))

  // ── il modulo di una prenotazione (nuova o da cambiare) ──
  function modulo (p) {
    const v = p ?? {}
    const f = el('form', { class: 'modulo', autocomplete: 'off' },
      campo('Ospite', input('ospite', { required: true, maxlength: 200, value: v.ospite ?? '', placeholder: 'Nome e cognome' })),
      campo('Contatto', input('contatto', { maxlength: 200, value: v.contatto ?? '', placeholder: 'Telefono o mail' })),
      campo('Alloggio', input('alloggio', { required: true, maxlength: 120, list: 'tu-alloggi', value: v.alloggio ?? '', placeholder: 'Camera o casa' })),
      el('div', { class: 'bk-due' }, campo('Arrivo', input('arrivo', { type: 'date', required: true, value: v.arrivo ?? d.oggi })), campo('Partenza', input('partenza', { type: 'date', required: true, value: v.partenza ?? '' }))),
      el('div', { class: 'bk-due' }, campo('Ora d\'arrivo', input('oraArrivo', { type: 'time', value: v.oraArrivo ?? '' })), campo('Persone', input('persone', { type: 'number', min: 1, max: 50, required: true, value: v.persone ?? 2 }))),
      el('div', { class: 'bk-due' }, campo('Esenti dalla tassa', input('esenti', { type: 'number', min: 0, max: 50, value: v.esenti ?? 0 })), campo('Perché esenti', input('motivoEsenti', { maxlength: 200, value: v.motivoEsenti ?? '', placeholder: 'Per esempio: minori' }))),
      el('div', { class: 'bk-due' }, campo('Canale', scelta('canale', d.canali, v.canale ?? 'diretto')), campo('Stato', scelta('stato', d.stati, v.stato ?? 'confermata'))),
      el('label', { class: 'ft-spunta' }, el('input', { type: 'checkbox', name: 'pagato', checked: Boolean(v.pagato) }), 'Ha già pagato'),
      campo('Note', area('note', { rows: 2, maxlength: 2000 }, v.note ?? '')),
      el('div', { class: 'tasti' }, el('button', { class: 'tasto', type: 'submit' }, p ? 'Salva' : 'Aggiungi la prenotazione')))
    f.onsubmit = async e => {
      e.preventDefault()
      const x = valori(f)
      await fai('/api/turism/prenotazione', { ...x, persone: Number(x.persone), esenti: Number(x.esenti || 0), pagato: f.pagato.checked, ...(p ? { id: p.id } : {}) }, p ? 'Prenotazione salvata.' : 'Prenotazione aggiunta.', f.querySelector('[type=submit]'))
    }
    return f
  }

  const pagato = p => d.scrive
    ? piccolo(p.pagato ? 'Pagato' : 'Da pagare', b => fai('/api/turism/prenotazione/pagato', { id: p.id, pagato: !p.pagato }, p.pagato ? `${p.ospite}: da pagare.` : `${p.ospite}: pagato.`, b), p.pagato)
    : etichetta(p.pagato ? 'pagato' : 'da pagare', p.pagato ? 'bene' : 'attesa')

  function disegna () {
    const n = d.numeri
    const parti = [el('datalist', { id: 'tu-alloggi' }, d.alloggi.map(a => el('option', { value: a })))]
    if (!d.scrive) parti.push(avviso(`Stai guardando come ${d.chi.nome}. In Mirion Turism scrive solo il proprietario: tu puoi guardare.`))
    parti.push(el('div', { class: 'numeri ag-numeri' },
      el('div', {}, el('b', {}, String(n.arriviOggi)), el('span', {}, 'arrivi oggi')),
      el('div', {}, el('b', {}, String(n.partenzeOggi)), el('span', {}, 'partenze oggi')),
      el('div', {}, el('b', { class: n.pulizieDaFare ? 'ag-attesa' : '' }, String(n.pulizieDaFare)), el('span', {}, 'pulizie da fare oggi')),
      el('div', {}, el('b', { class: n.daComunicare ? 'bk-uscita' : '' }, String(n.daComunicare)), el('span', {}, 'ospiti da comunicare'))))
    const centro = el('div', { class: 'ml-centro' }, cartaArrivi(), cartaPartenze(), cartaPulizie(), cartaAlloggiati(), cartaTassa(), cartaRecensioni())
    const lato = el('div', { class: 'ml-lato' })
    if (d.scrive) lato.append(el('article', { class: 'carta' }, el('h2', {}, ic('turism'), 'Prenotazione nuova'), modulo(null)))
    lato.append(cartaPrenotazioni(), cartaCollegamenti(d.collegamenti, 'Senza collegamenti tutto funziona a mano: le prenotazioni le scrivi tu. Da qui non parte nessuna prenotazione, nessun invio alla Questura e nessun pagamento.'))
    parti.push(el('div', { class: 'ml' }, centro, lato))
    metti(corpo, parti)
  }

  // ── Arrivi: oggi e i prossimi giorni ──
  function cartaArrivi () {
    const voce = p => el('li', { class: 'ml-messaggio' },
      el('div', { class: 'casella-testo' },
        el('b', {}, [p.oraArrivo, p.ospite].filter(Boolean).join(' · ')),
        el('span', { class: 'dove' }, [giornoBreve(p.arrivo), p.alloggio, persone(p), notti(p.notti), canale(p), p.contatto].filter(Boolean).join(' · ')),
        p.note ? el('span', { class: 'ml-nota' }, p.note) : null),
      el('span', { class: 'bk-tasti' }, p.stato === 'da-confermare' ? etichetta('da confermare', 'attesa') : null, pagato(p)))
    return el('article', { class: 'carta' },
      el('h2', {}, ic('freccia'), 'Arrivi', el('span', { class: 'quanti' }, `oggi e ${d.giorniAvanti} giorni`)),
      d.arrivi.length ? el('ul', { class: 'ml-lista' }, d.arrivi.map(voce)) : vuoto('Nessun arrivo nei prossimi giorni.'),
      d.inCasa.length ? riga(`In casa adesso: ${d.inCasa.map(p => `${p.ospite} (${p.alloggio}, parte ${giorno(p.partenza)})`).join('; ')}.`) : null)
  }

  // ── Partenze: con la tassa da riscuotere ──
  function cartaPartenze () {
    const voce = p => el('li', { class: 'ml-messaggio' },
      el('div', { class: 'casella-testo' },
        el('b', {}, p.ospite),
        el('span', { class: 'dove' }, [giornoBreve(p.partenza), p.alloggio, notti(p.notti), canale(p)].join(' · ')),
        p.tassaC ? el('span', { class: 'dove' }, `Tassa di soggiorno: ${euro(p.tassaC)} (${p.paganti} × ${notti(p.nottiContate)})`) : null),
      el('span', { class: 'bk-tasti' }, pagato(p),
        p.tassaC ? (d.scrive
          ? piccolo(p.tassaRiscossa ? 'Tassa riscossa' : 'Tassa da riscuotere', b => fai('/api/turism/tassa/riscossa', { id: p.id, riscossa: !p.tassaRiscossa }, p.tassaRiscossa ? 'Tassa di nuovo da riscuotere.' : 'Tassa segnata riscossa.', b), !p.tassaRiscossa)
          : etichetta(p.tassaRiscossa ? 'tassa riscossa' : 'tassa da riscuotere', p.tassaRiscossa ? 'bene' : 'attesa')) : null))
    return el('article', { class: 'carta' },
      el('h2', {}, ic('indietro'), 'Partenze', el('span', { class: 'quanti' }, `oggi e ${d.giorniAvanti} giorni`)),
      d.partenze.length ? el('ul', { class: 'ml-lista' }, d.partenze.map(voce)) : vuoto('Nessuna partenza nei prossimi giorni.'))
  }

  // ── Pulizie: una per partenza ──
  function cartaPulizie () {
    const voce = x => {
      const indietro = !x.fatta && x.giorno < d.oggi
      let chi = null
      if (d.scrive) {
        const campoChi = input('chi', { maxlength: 120, value: x.chi, placeholder: 'A chi tocca', 'aria-label': `A chi tocca la pulizia di ${x.alloggio}`, class: 'campo ft-motivo' })
        campoChi.onchange = () => fai('/api/turism/pulizia', { id: x.id, chi: campoChi.value }, 'Segnato a chi tocca.', campoChi)
        chi = campoChi
      }
      return el('li', { class: 'ml-messaggio' + (x.fatta ? ' tu-fatta' : '') },
        el('div', { class: 'casella-testo' },
          el('b', {}, `${x.alloggio} · ${giornoBreve(x.giorno)}`),
          el('span', { class: 'dove' }, [`dopo la partenza di ${x.ospite}`, !d.scrive && x.chi ? `tocca a ${x.chi}` : null, x.fatta && x.quando ? `fatta ${quando(x.quando)}` : null].filter(Boolean).join(' · ')),
          x.arrivaPoi && !x.fatta ? el('span', { class: 'ag-conflitto' }, `Lo stesso giorno arriva ${x.arrivaPoi.ospite}${x.arrivaPoi.ora ? ' alle ' + x.arrivaPoi.ora : ''}: la pulizia va fatta prima.`) : null),
        el('span', { class: 'bk-tasti' },
          indietro ? etichetta('indietro', 'male') : null, chi,
          d.scrive ? piccolo(x.fatta ? 'Da rifare' : 'Fatta', b => fai('/api/turism/pulizia', { id: x.id, fatta: !x.fatta }, x.fatta ? 'Pulizia di nuovo da fare.' : `Pulizia di ${x.alloggio} fatta.`, b), x.fatta) : etichetta(x.fatta ? 'fatta' : 'da fare', x.fatta ? 'bene' : 'attesa')))
    }
    const daFare = d.pulizie.filter(x => !x.fatta), fatte = d.pulizie.filter(x => x.fatta)
    return el('article', { class: 'carta' },
      el('h2', {}, ic('spunta'), 'Pulizie', el('span', { class: 'quanti' }, String(daFare.length))),
      riga('Ogni partenza crea la sua pulizia, nell\'alloggio che si libera.'),
      daFare.length ? el('ul', { class: 'ml-lista' }, daFare.map(voce)) : vuoto('Nessuna pulizia da fare.'),
      fatte.length ? el('details', { class: 'aggiungi' }, el('summary', {}, `Fatte (${fatte.length})`), el('ul', { class: 'ml-lista' }, fatte.map(voce))) : null)
  }

  // ── Alloggiati Web: solo il segno a mano ──
  function cartaAlloggiati () {
    const voce = (p, inviata) => el('li', { class: 'ml-messaggio' },
      el('div', { class: 'casella-testo' },
        el('b', {}, p.ospite),
        el('span', { class: 'dove' }, [`arrivo ${giornoBreve(p.arrivo)}`, p.alloggio, persone(p), inviata && p.alloggiatiQuando ? `segnata inviata ${quando(p.alloggiatiQuando)}` : null].filter(Boolean).join(' · '))),
      el('span', { class: 'bk-tasti' }, d.scrive
        ? piccolo(inviata ? 'Riporta da inviare' : 'Segna inviata', b => fai('/api/turism/alloggiati', { id: p.id, stato: inviata ? 'da-inviare' : 'inviata' }, inviata ? 'Di nuovo da inviare.' : `${p.ospite}: segnata inviata.`, b), inviata)
        : etichetta(inviata ? 'inviata' : 'da inviare', inviata ? 'bene' : 'male')))
    return el('article', { class: 'carta' },
      el('h2', {}, ic('persone'), 'Alloggiati Web', el('span', { class: 'quanti' }, String(d.daComunicare.length))),
      avviso(d.notaAlloggiati),
      riga('I dati dei documenti non si scrivono qui: si mettono direttamente sul portale. Qui segni solo «inviata» quando l\'hai fatto.'),
      d.daComunicare.length ? el('ul', { class: 'ml-lista' }, d.daComunicare.map(p => voce(p, false))) : vuoto('Nessun ospite da comunicare.'),
      d.inviate.length ? el('details', { class: 'aggiungi' }, el('summary', {}, `Segnate inviate (${d.inviate.length})`), el('ul', { class: 'ml-lista' }, d.inviate.map(p => voce(p, true)))) : null)
  }

  // ── Tassa di soggiorno: le regole scritte a mano e i conti per mese ──
  function cartaTassa () {
    const r = d.tassa.regole
    const f = el('form', { class: 'modulo', autocomplete: 'off' },
      el('div', { class: 'bk-due' },
        campo('Tariffa per notte e per persona (euro)', input('tariffa', { inputmode: 'decimal', value: r.tariffaC ? String(r.tariffaC / 100).replace('.', ',') : '', placeholder: '2,00' })),
        campo('Notti massime (0 = nessun limite)', input('massimoNotti', { type: 'number', min: 0, max: 365, value: r.massimoNotti ?? 0 }))),
      campo('Comune', input('comune', { maxlength: 120, value: r.comune ?? '' })),
      campo('Note (esenzioni, scadenze del versamento…)', area('note', { rows: 2, maxlength: 1000 }, r.note ?? '')),
      el('div', { class: 'tasti' }, el('button', { class: 'tasto', type: 'submit' }, 'Salva le regole')))
    f.onsubmit = async e => { e.preventDefault(); await fai('/api/turism/tassa/regole', { ...valori(f), massimoNotti: Number(f.massimoNotti.value || 0) }, 'Regole della tassa salvate.', f.querySelector('[type=submit]')) }
    const regole = r.tariffaC
      ? `${euro(r.tariffaC)} per notte e per persona${r.massimoNotti ? `, al massimo ${notti(r.massimoNotti)}` : ''}${r.comune ? ` · ${r.comune}` : ''}.`
      : 'La tariffa non è ancora scritta: finché manca, la tassa fa zero.'
    return el('article', { class: 'carta' },
      el('h2', {}, ic('numeri'), 'Tassa di soggiorno'),
      avviso(d.tassa.nota),
      riga(regole), r.note ? el('p', { class: 'ml-nota' }, r.note) : null,
      el('ul', { class: 'righe-costi' }, d.tassa.mesi.map(m => el('li', {},
        el('span', { class: 'chi' }, nomeMese(m.mese), el('small', {}, `${m.prenotazioni} ${m.prenotazioni === 1 ? 'partenza' : 'partenze'}${m.esenti ? ` · ${m.esenti} esenti` : ''}`)),
        el('span', { class: 'quanti' }, `riscossa ${euro(m.riscossaC)}`),
        el('b', {}, euro(m.dovutaC))))),
      riga('Il conto è per mese di partenza: (persone − esenti) × notti × tariffa. Gli esenti li segni tu in ogni prenotazione.'),
      d.scrive ? aggiungi('Cambia le regole', f) : null)
  }

  // ── Recensioni: segnate a mano, risposta da copiare ──
  function cartaRecensioni () {
    const nuova = el('form', { class: 'modulo', autocomplete: 'off' },
      el('div', { class: 'bk-due' }, campo('Chi l\'ha scritta', input('ospite', { required: true, maxlength: 200 })), campo('Portale', scelta('portale', d.portali, 'booking'))),
      el('div', { class: 'bk-due' }, campo('Alloggio', input('alloggio', { maxlength: 120, list: 'tu-alloggi' })), campo('Voto', input('voto', { maxlength: 20, placeholder: '9/10 o 5 stelle' }))),
      campo('Giorno', input('giorno', { type: 'date', value: d.oggi })),
      campo('La recensione', area('testo', { rows: 3, maxlength: 4000 })),
      el('div', { class: 'tasti' }, el('button', { class: 'tasto', type: 'submit' }, 'Aggiungi')))
    nuova.onsubmit = async e => { e.preventDefault(); await fai('/api/turism/recensione', valori(nuova), 'Recensione aggiunta.', nuova.querySelector('[type=submit]')) }
    const voce = (x, fatta) => {
      const risposta = area('risposta', { rows: 4, maxlength: 4000, 'aria-label': `Risposta a ${x.ospite}` }, x.risposta || rispostaDiPartenza(x))
      const salva = el('form', { class: 'modulo' }, risposta, el('div', { class: 'tasti' },
        el('button', { class: 'tasto quieto bk-piccolo', type: 'submit' }, 'Salva la risposta'),
        piccolo('Copia la risposta', () => copia(risposta.value, dici), false)))
      salva.onsubmit = async e => { e.preventDefault(); await fai('/api/turism/recensione/risposta', { id: x.id, risposta: risposta.value }, 'Risposta salvata.', salva.querySelector('[type=submit]')) }
      return el('li', { class: 'ml-messaggio' },
        el('div', { class: 'casella-testo' },
          el('b', {}, [x.ospite, x.voto].filter(Boolean).join(' · ')),
          el('span', { class: 'dove' }, [d.portali[x.portale] ?? x.portale, x.alloggio, giorno(x.giorno), fatta && x.quandoRisposto ? `risposto ${quando(x.quandoRisposto)}` : null].filter(Boolean).join(' · ')),
          x.testo ? el('span', { class: 'ml-nota' }, x.testo) : null,
          fatta ? (x.risposta ? el('pre', { class: 'citazione' }, x.risposta) : null)
            : d.scrive ? el('details', { class: 'aggiungi' }, el('summary', {}, x.risposta ? 'La risposta' : 'Prepara la risposta'), salva)
              : x.risposta ? el('pre', { class: 'citazione' }, x.risposta) : null),
        d.scrive ? el('span', { class: 'bk-tasti' },
          fatta ? piccolo('Riapri', b => fai('/api/turism/recensione/risposto', { id: x.id, risposto: false }, 'Riaperta.', b))
            : piccolo('Risposto sul portale', b => fai('/api/turism/recensione/risposto', { id: x.id, risposto: true }, `Risposto a ${x.ospite}.`, b)),
          piccolo('Togli', async b => { if (await conferma(`Togliere la recensione di ${x.ospite}?`, { si: 'Togli' })) fai('/api/turism/recensione/togli', { id: x.id }, 'Tolta.', b) })) : null)
    }
    const { daRispondere, risposte } = d.recensioni
    return el('article', { class: 'carta' },
      el('h2', {}, ic('notizie'), 'Recensioni', el('span', { class: 'quanti' }, String(daRispondere.length))),
      riga('Le segni tu; la risposta di partenza è un testo fisso da cambiare. Si copia e si incolla sul portale: da qui non si pubblica niente.'),
      daRispondere.length ? el('ul', { class: 'ml-lista' }, daRispondere.map(x => voce(x, false))) : vuoto('Nessuna recensione da rispondere.'),
      risposte.length ? el('details', { class: 'aggiungi' }, el('summary', {}, `Già risposte (${risposte.length})`), el('ul', { class: 'ml-lista' }, risposte.map(x => voce(x, true)))) : null,
      d.scrive ? aggiungi('Segna una recensione', nuova) : null)
  }

  // ── tutte le prenotazioni ──
  function cartaPrenotazioni () {
    const voce = p => el('li', { class: 'ml-messaggio' + (p.stato === 'annullata' ? ' ag-annullato' : '') },
      el('div', { class: 'casella-testo' },
        el('b', {}, `${p.ospite} · ${p.alloggio}`),
        el('span', { class: 'dove' }, [`${giorno(p.arrivo)} – ${giorno(p.partenza)}`, notti(p.notti), persone(p), canale(p), d.stati[p.stato]].join(' · ')),
        d.scrive ? el('details', { class: 'aggiungi' }, el('summary', {}, 'Modifica'), modulo(p)) : null),
      d.scrive ? el('span', { class: 'bk-tasti' }, piccolo('Togli', async b => { if (await conferma(`Togliere la prenotazione di ${p.ospite}? Si toglie anche la sua pulizia.`, { si: 'Togli' })) fai('/api/turism/prenotazione/togli', { id: p.id }, 'Prenotazione tolta.', b) })) : null)
    return el('article', { class: 'carta' },
      el('h2', {}, ic('calendario'), 'Prenotazioni', el('span', { class: 'quanti' }, String(d.prenotazioni.length))),
      d.prenotazioni.length ? el('ul', { class: 'ml-lista' }, d.prenotazioni.map(voce)) : vuoto('Nessuna prenotazione in corso o in arrivo.'),
      d.passate.length ? el('details', { class: 'aggiungi' }, el('summary', {}, `Passate e annullate (${d.passate.length})`), el('ul', { class: 'ml-lista' }, d.passate.map(voce))) : null)
  }

  await carica()
}
