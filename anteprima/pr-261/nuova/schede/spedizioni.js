// La scheda «Mirion Spedizioni»: i pacchi, a mano. C'è solo quando l'estensione Spedizioni è accesa (scheda Estensioni).
// Le spedizioni le scrivi tu (destinatario, indirizzo, corriere, codice e link di tracciamento, consegna prevista) e lo stato lo
// segni tu: da spedire, in viaggio (quelle in ritardo in cima), consegnata; un reso con il suo motivo e il rimborso da fare.
// Il link di tracciamento si apre solo se è https. Sendcloud e ShippyPro: solo «collegato / non collegato», da qui non parte
// nessuna etichetta e nessun ritiro. Scrive solo il proprietario; il socio guarda. I dati: nuova/server/spedizioni.mjs.
import { chiedi, el, ic, titolo, vuoto, riga, avviso, fuori, conferma } from './comune.js'
import { giorno, campo, input, area, valori, metti, piccolo, aggiungi, esitoDi, copia, cartaCollegamenti } from './a-mano.js'

const etichetta = (t, tono = '') => el('span', { class: 'etichetta ' + tono }, t)
// solo un link https si apre (il server li accetta solo così; qui si guarda di nuovo)
const linkSicuro = h => { try { return new URL(h).protocol === 'https:' ? h : null } catch { return null } }

export async function apri (main) {
  titolo(main, 'Mirion Spedizioni', 'spedizioni', 'I pacchi, a mano: cosa c\'è da spedire, cosa è in viaggio (in ritardo in cima), i resi con il motivo e il rimborso. Collegare Sendcloud o ShippyPro è facoltativo, e da qui non parte niente da solo.')
  let d
  const { esito, dici, fai } = esitoDi(chiedi, () => carica())
  const corpo = el('div', { class: 'bk sp' }, vuoto('Carico…'))
  main.append(esito, corpo)

  async function carica () {
    try { d = await chiedi('/api/spedizioni') } catch (e) { corpo.replaceChildren(vuoto(e.message)); return false }
    disegna()
    return true
  }

  function modulo (s) {
    const v = s ?? {}
    const f = el('form', { class: 'modulo', autocomplete: 'off' },
      campo('Destinatario', input('destinatario', { required: true, maxlength: 200, value: v.destinatario ?? '' })),
      campo('Indirizzo', area('indirizzo', { rows: 2, required: true, maxlength: 500 }, v.indirizzo ?? '')),
      el('div', { class: 'bk-due' }, campo('Contatto', input('contatto', { maxlength: 200, value: v.contatto ?? '', placeholder: 'Telefono o mail' })), campo('Cosa c\'è dentro', input('contenuto', { maxlength: 300, value: v.contenuto ?? '', placeholder: 'O il numero d\'ordine' }))),
      el('div', { class: 'bk-due' }, campo('Corriere', input('corriere', { maxlength: 60, list: 'sp-corrieri', value: v.corriere ?? '' })), campo('Codice di tracciamento', input('codice', { maxlength: 80, value: v.codice ?? '' }))),
      el('div', { class: 'bk-due' }, campo('Link di tracciamento', input('link', { type: 'url', maxlength: 500, value: v.link ?? '', placeholder: 'https://…' })), campo('Consegna prevista', input('prevista', { type: 'date', value: v.prevista ?? '' }))),
      campo('Note', area('note', { rows: 2, maxlength: 2000 }, v.note ?? '')),
      el('div', { class: 'tasti' }, el('button', { class: 'tasto', type: 'submit' }, s ? 'Salva' : 'Aggiungi la spedizione')))
    f.onsubmit = async e => { e.preventDefault(); await fai('/api/spedizioni/spedizione', { ...valori(f), ...(s ? { id: s.id } : {}) }, s ? 'Spedizione salvata.' : 'Spedizione aggiunta: è fra quelle da spedire.', f.querySelector('[type=submit]')) }
    return f
  }

  const stato = (s, a, testo, bene, quieto = true) => piccolo(testo, b => fai('/api/spedizioni/stato', { id: s.id, stato: a }, bene, b), quieto)

  // una spedizione: chi, dove, corriere e tracciamento; i tasti cambiano con lo stato
  function voce (s) {
    const link = linkSicuro(s.link)
    const reso = el('form', { class: 'modulo sp-reso' }, input('motivo', { required: true, maxlength: 500, placeholder: 'Perché torna indietro', 'aria-label': `Motivo del reso di ${s.destinatario}` }),
      el('div', { class: 'tasti' }, el('button', { class: 'tasto quieto bk-piccolo', type: 'submit' }, 'Segna il reso')))
    reso.onsubmit = async e => { e.preventDefault(); await fai('/api/spedizioni/reso', { id: s.id, motivo: reso.motivo.value }, `Reso di ${s.destinatario} segnato.`, reso.querySelector('[type=submit]')) }
    const tasti = []
    if (d.scrive) {
      if (s.stato === 'da-spedire') tasti.push(stato(s, 'in-viaggio', 'Spedita', 'Segnata in viaggio.', false))
      if (s.stato === 'in-viaggio') tasti.push(stato(s, 'consegnata', 'Consegnata', 'Segnata consegnata.', false), stato(s, 'da-spedire', 'Non ancora partita', 'Di nuovo da spedire.'))
      if (s.stato === 'consegnata') tasti.push(stato(s, 'in-viaggio', 'Riporta in viaggio', 'Di nuovo in viaggio.'))
      if (s.stato === 'reso') {
        tasti.push(piccolo(s.reso?.rimborso ? 'Rimborso fatto' : 'Rimborso da fare', b => fai('/api/spedizioni/reso/rimborso', { id: s.id, fatto: !s.reso?.rimborso }, s.reso?.rimborso ? 'Rimborso di nuovo da fare.' : 'Rimborso segnato fatto.', b), Boolean(s.reso?.rimborso)))
        tasti.push(stato(s, 'consegnata', 'Non è un reso', 'Tolta dai resi: consegnata.'))
      }
      tasti.push(piccolo('Togli', async b => { if (await conferma(`Togliere la spedizione per ${s.destinatario}?`, { si: 'Togli' })) fai('/api/spedizioni/togli', { id: s.id }, 'Spedizione tolta.', b) }))
    } else {
      tasti.push(etichetta(d.stati[s.stato].toLowerCase(), s.stato === 'consegnata' ? 'bene' : s.stato === 'reso' ? 'male' : 'attesa'))
    }
    return el('li', { class: 'ml-messaggio' },
      el('div', { class: 'casella-testo' },
        el('b', {}, [s.destinatario, s.contenuto].filter(Boolean).join(' · ')),
        el('span', { class: 'ml-nota' }, s.indirizzo),
        el('span', { class: 'dove' }, [s.corriere, s.codice ? `codice ${s.codice}` : null, s.contatto,
          s.stato === 'in-viaggio' && s.spedita ? `partita ${giorno(s.spedita)}` : null,
          s.prevista && s.stato !== 'consegnata' && s.stato !== 'reso' ? `prevista ${giorno(s.prevista)}` : null,
          s.stato === 'consegnata' && s.consegnata ? `consegnata ${giorno(s.consegnata)}` : null].filter(Boolean).join(' · ')),
        s.ritardo ? el('span', { class: 'ag-conflitto' }, 'In ritardo: la consegna prevista è passata.') : null,
        s.reso ? el('span', { class: 'dove' }, `Reso del ${giorno(s.reso.giorno)}: ${s.reso.motivo}`) : null,
        s.note ? el('span', { class: 'ml-nota' }, s.note) : null,
        el('span', { class: 'bk-tasti sp-link' },
          link ? fuori(link, ic('apri'), 'Segui il pacco') : null,
          s.codice ? piccolo('Copia il codice', () => copia(s.codice, dici)) : null),
        d.scrive && (s.stato === 'in-viaggio' || s.stato === 'consegnata') ? el('details', { class: 'aggiungi' }, el('summary', {}, 'Torna indietro (reso)'), reso) : null,
        d.scrive ? el('details', { class: 'aggiungi' }, el('summary', {}, 'Modifica'), modulo(s)) : null),
      el('span', { class: 'bk-tasti' }, tasti))
  }

  const carta = (icona, nome, voci, niente, ...dopo) => el('article', { class: 'carta' },
    el('h2', {}, ic(icona), nome, el('span', { class: 'quanti' }, String(voci.length))),
    voci.length ? el('ul', { class: 'ml-lista' }, voci.map(voce)) : vuoto(niente), ...dopo)

  function disegna () {
    const n = d.numeri
    const parti = [el('datalist', { id: 'sp-corrieri' }, d.corrieri.map(c => el('option', { value: c })))]
    if (!d.scrive) parti.push(avviso(`Stai guardando come ${d.chi.nome}. In Mirion Spedizioni scrive solo il proprietario: tu puoi guardare.`))
    parti.push(el('div', { class: 'numeri ag-numeri' },
      el('div', {}, el('b', {}, String(n.daSpedire)), el('span', {}, 'da spedire')),
      el('div', {}, el('b', { class: n.inRitardo ? 'bk-uscita' : '' }, String(n.inViaggio)), el('span', {}, n.inRitardo ? `in viaggio, ${n.inRitardo} in ritardo` : 'in viaggio')),
      el('div', {}, el('b', {}, String(n.consegnateMese)), el('span', {}, 'consegnate nel mese')),
      el('div', {}, el('b', { class: n.resiAperti ? 'ag-attesa' : '' }, String(n.resiAperti)), el('span', {}, 'resi da chiudere'))))
    const centro = el('div', { class: 'ml-centro' },
      carta('importa', 'Da spedire', d.daSpedire, 'Niente da spedire.', riga('L\'etichetta e il ritiro si fanno sul sito del corriere; qui segni «Spedita» quando il pacco è partito.')),
      carta('spedizioni', 'In viaggio', d.inViaggio, 'Nessun pacco in viaggio.'),
      carta('indietro', 'Resi', d.resi, 'Nessun reso.'))
    const lato = el('div', { class: 'ml-lato' })
    if (d.scrive) lato.append(el('article', { class: 'carta' }, el('h2', {}, ic('spedizioni'), 'Spedizione nuova'), modulo(null)))
    lato.append(
      el('article', { class: 'carta' }, el('h2', {}, ic('spunta'), 'Consegnate', el('span', { class: 'quanti' }, 'ultimi 60 giorni')),
        d.consegnate.length ? aggiungi(`Vedi le consegnate (${d.consegnate.length})`, el('ul', { class: 'ml-lista' }, d.consegnate.map(voce))) : vuoto('Nessuna consegna negli ultimi 60 giorni.')),
      cartaCollegamenti(d.collegamenti, 'Senza collegamenti tutto funziona a mano. Da qui non parte nessuna etichetta, nessun ritiro e nessun pagamento.'))
    parti.push(el('div', { class: 'ml' }, centro, lato))
    metti(corpo, parti)
  }

  await carica()
}
