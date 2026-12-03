// La scheda «Mirion Firma»: i documenti da far firmare, a mano. C'è solo quando l'estensione Firma è accesa (scheda Estensioni).
// Da firmare (titolo, chi deve firmare, scadenza, tipo di firma, nome del file e note; stato da mandare / mandato / firmato /
// rifiutato, cambiato da te; il sollecito da copiare) e Firmati (con la data della firma). Il file non si carica: si scrive solo
// il nome. Openapi firma (SES) e Yousign: solo «collegato / non collegato», nessuna richiesta di firma parte da qui. Sulla pagina:
// il valore legale dipende dal tipo di firma e va verificato. Scrive solo il proprietario; il socio guarda. I dati: server/firma.mjs.
import { chiedi, el, ic, titolo, vuoto, riga, avviso, conferma } from './comune.js'
import { giorno, campo, input, area, scelta, valori, metti, piccolo, aggiungi, esitoDi, copia, cartaCollegamenti } from './a-mano.js'

const TONI = { 'da-mandare': '', mandato: 'attesa', firmato: 'bene', rifiutato: 'male' }

export async function apri (main) {
  titolo(main, 'Mirion Firma', 'firma', 'I documenti da far firmare, a mano: chi deve firmare, entro quando, a che punto è. Il file resta dove l\'hai tu: qui scrivi solo il nome. Da qui non parte nessuna richiesta di firma.')
  let d
  const { esito, dici, fai } = esitoDi(chiedi, () => carica())
  const corpo = el('div', { class: 'bk' }, vuoto('Carico…'))
  main.append(esito, corpo)

  async function carica () {
    try { d = await chiedi('/api/firma') } catch (e) { corpo.replaceChildren(vuoto(e.message)); return false }
    disegna()
    return true
  }

  function modulo (x) {
    const v = x ?? {}
    const f = el('form', { class: 'modulo', autocomplete: 'off' },
      campo('Documento', input('titolo', { required: true, maxlength: 200, value: v.titolo ?? '', placeholder: 'Contratto di manutenzione 2027' })),
      el('div', { class: 'bk-due' },
        campo('Chi deve firmare', input('chi', { required: true, maxlength: 160, value: v.chi ?? '', placeholder: 'Studio Esempio' })),
        campo('Entro il', input('scadenza', { type: 'date', value: v.scadenza ?? '' }))),
      el('div', { class: 'bk-due' },
        campo('Tipo di firma', scelta('tipo', d.tipi, v.tipo ?? 'semplice')),
        campo('Nome del file', input('file', { maxlength: 160, value: v.file ?? '', placeholder: 'contratto-2027.pdf' }))),
      campo('Note', area('note', { rows: 2, maxlength: 1000 }, v.note ?? '')),
      el('div', { class: 'tasti' }, el('button', { class: 'tasto', type: 'submit' }, x ? 'Salva' : 'Aggiungi')))
    f.onsubmit = async e => { e.preventDefault(); await fai('/api/firma/documento', { ...valori(f), ...(x ? { id: x.id } : {}) }, x ? 'Documento salvato.' : 'Documento aggiunto: è da mandare.', f.querySelector('[type=submit]')) }
    return f
  }

  const stato = (x, s, b, extra = {}) => fai('/api/firma/documento/stato', { id: x.id, stato: s, ...extra }, `«${x.titolo}»: ${d.stati[s].toLowerCase()}.`, b)
  // firmato (con la data, mai nel futuro) o rifiutato (con il motivo): due tasti sotto, niente finestre
  function esitoFirma (x) {
    const data = el('input', { type: 'date', class: 'campo ft-data', value: d.oggi, max: d.oggi, 'aria-label': 'Data della firma' })
    const motivo = el('input', { class: 'campo ft-motivo', maxlength: 300, placeholder: 'Motivo, se rifiutato', 'aria-label': 'Motivo del rifiuto' })
    return el('details', { class: 'aggiungi' }, el('summary', {}, 'Firmato o rifiutato'),
      el('div', { class: 'bk-tasti ft-sdi' }, data, piccolo('Firmato', b => stato(x, 'firmato', b, { data: data.value }), false),
        motivo, piccolo('Rifiutato', b => stato(x, 'rifiutato', b, { motivo: motivo.value }))))
  }

  function dettagli (x) {
    return [d.tipi[x.tipo], x.file ? `file: ${x.file}` : null].filter(Boolean).join(' · ')
  }

  function voce (x) {
    const quando = x.scadenza ? `entro il ${giorno(x.scadenza)}${x.scaduto ? ' (scaduto)' : ''}` : 'senza scadenza'
    return el('li', { class: 'ml-messaggio' },
      el('div', { class: 'casella-testo' },
        el('b', {}, x.titolo),
        el('span', { class: 'dove' + (x.scaduto ? ' so-passato' : '') }, `${x.chi} · ${quando}${x.mandatoIl ? ` · mandato il ${giorno(x.mandatoIl)}` : ''}`),
        el('span', { class: 'dove' }, dettagli(x)),
        x.note ? el('span', { class: 'ml-nota' }, x.note) : null,
        el('details', { class: 'aggiungi' }, el('summary', {}, 'Il sollecito'), el('pre', { class: 'citazione' }, x.sollecito)),
        d.scrive ? esitoFirma(x) : null,
        d.scrive ? el('details', { class: 'aggiungi' }, el('summary', {}, 'Modifica'), modulo(x)) : null),
      el('span', { class: 'bk-tasti' },
        el('span', { class: 'etichetta ' + TONI[x.stato] }, d.stati[x.stato]),
        piccolo('Copia il sollecito', () => copia(x.sollecito, dici)),
        d.scrive && x.stato === 'da-mandare' ? piccolo('Mandato', async b => { if (await conferma('L\'hai mandato tu? Da qui non parte niente: lo segni soltanto.', { si: 'Sì, l\'ho mandato', pericolo: false })) stato(x, 'mandato', b) }, false) : null,
        d.scrive ? piccolo('Togli', async b => { if (await conferma(`Togliere «${x.titolo}»?`, { si: 'Togli' })) fai('/api/firma/documento/togli', { id: x.id }, 'Documento tolto.', b) }) : null))
  }

  function vocePassata (x) {
    return el('li', { class: 'ml-messaggio' },
      el('div', { class: 'casella-testo' },
        el('b', {}, x.titolo),
        el('span', { class: 'dove' }, x.stato === 'firmato' ? `${x.chi} · firmato il ${giorno(x.firmatoIl)}` : `${x.chi}${x.motivo ? ` · ${x.motivo}` : ''}`),
        el('span', { class: 'dove' }, dettagli(x))),
      el('span', { class: 'bk-tasti' },
        el('span', { class: 'etichetta ' + TONI[x.stato] }, d.stati[x.stato]),
        d.scrive ? piccolo('Riapri', b => stato(x, 'mandato', b)) : null))
  }

  function disegna () {
    const n = d.numeri
    const parti = []
    if (!d.scrive) parti.push(avviso(`Stai guardando come ${d.chi.nome}. In Mirion Firma scrive solo il proprietario: tu puoi guardare.`))
    parti.push(el('div', { class: 'numeri so-conti' },
      el('div', {}, el('b', {}, String(n.daFirmare)), el('span', {}, 'da firmare')),
      el('div', {}, el('b', {}, String(n.daMandare)), el('span', {}, 'da mandare')),
      el('div', {}, el('b', { class: n.scaduti ? 'bk-uscita' : '' }, String(n.scaduti)), el('span', {}, 'scaduti')),
      el('div', {}, el('b', {}, String(n.firmatiMese)), el('span', {}, 'firmati nel mese'))))
    const daFirmare = el('article', { class: 'carta' },
      el('h2', {}, ic('firma'), 'Da firmare', el('span', { class: 'quanti' }, String(d.daFirmare.length))),
      riga('Lo stato lo segni tu: mandato (dopo averlo mandato), firmato (con la data), rifiutato. Gli scaduti stanno in cima.'),
      d.daFirmare.length ? el('ul', { class: 'ml-lista' }, d.daFirmare.map(voce)) : vuoto('Niente da firmare. Aggiungi un documento quando lo mandi.'),
      d.scrive ? aggiungi('Aggiungi un documento', modulo(null)) : null)
    const firmati = el('article', { class: 'carta' },
      el('h2', {}, ic('spunta'), 'Firmati', el('span', { class: 'quanti' }, String(d.firmati.length))),
      d.firmati.length ? el('ul', { class: 'ml-lista' }, d.firmati.map(vocePassata)) : vuoto('Ancora nessun documento firmato.'),
      d.rifiutati.length ? el('details', { class: 'aggiungi' }, el('summary', {}, ic('freccia'), `Rifiutati (${d.rifiutati.length})`), el('ul', { class: 'ml-lista' }, d.rifiutati.map(vocePassata))) : null)
    const legale = el('article', { class: 'carta' },
      el('h2', {}, ic('diario'), 'Il valore della firma'),
      el('p', { class: 'nota ft-legale' }, d.notaLegale),
      el('ul', { class: 'ml-lista' }, Object.entries(d.tipi).map(([, nome]) => el('li', { class: 'ml-messaggio' }, el('span', {}, nome)))))
    parti.push(el('div', { class: 'ml' },
      el('div', { class: 'ml-centro' }, daFirmare, firmati),
      el('div', { class: 'ml-lato' }, legale, cartaCollegamenti(d.collegamenti, 'Senza collegamenti tutto funziona a mano. Le chiavi non si vedono mai qui, e anche collegati da qui non parte nessuna richiesta di firma.'))))
    metti(corpo, parti)
  }

  await carica()
}
