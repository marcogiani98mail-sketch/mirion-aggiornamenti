// La scheda «Mirion Pagamenti»: le richieste di pagamento, a mano. C'è solo quando l'estensione Pagamenti è accesa.
// Ogni richiesta ha importo, causale, cliente, scadenza, il link (quello che hai fatto tu: banca, PayPal, Stripe…) e lo stato,
// cambiato a mano. Pagata: con una fattura legata (e Mirion Fatture accesa) si segna pagata la fattura; senza, con Mirion Bank
// accesa diventa un'entrata di Bank. Poi gli abbonamenti, chi paga ogni mese e chi è in ritardo. Stripe è facoltativo: qui solo
// «collegato / non collegato». Scrive solo il proprietario; il socio guarda. I dati: nuova/server/pagamenti.mjs.
import { chiedi, el, ic, titolo, vuoto, riga, avviso, fuori, conferma } from './comune.js'

const euro = n => new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR' }).format(n ?? 0)
const data = iso => (iso ? new Date(iso + 'T12:00:00').toLocaleDateString('it-IT', { day: 'numeric', month: 'short', year: 'numeric' }) : '')
const STATI = { 'da-mandare': 'da mandare', mandato: 'mandato', pagato: 'pagato', annullato: 'annullato' }
const TONO = { 'da-mandare': '', mandato: 'attesa', pagato: 'bene', annullato: '' }

const campo = (nome, input) => el('label', { class: 'bk-campo' }, el('span', { class: 'sopra' }, nome), input)
const input = (nome, attr = {}) => el('input', { class: 'campo', name: nome, autocomplete: 'off', ...attr })
const valori = f => Object.fromEntries(new FormData(f).entries())
const metti = (dove, ...figli) => dove.replaceChildren(...figli.filter(x => x != null && x !== false))

export async function apri (main) {
  titolo(main, 'Mirion Pagamenti', 'pagamenti', 'Le richieste di pagamento, a mano: importo, causale, cliente, scadenza e lo stato che segni tu. Gli abbonamenti di ogni mese. Collegare Stripe è facoltativo.')
  const esito = el('p', { class: 'avviso', role: 'status', 'aria-live': 'polite' })
  const corpo = el('div', { class: 'bk ft' }, vuoto('Carico…'))
  main.append(esito, corpo)

  const dici = (t, tono = '') => { esito.className = 'avviso ' + tono; esito.textContent = t }
  let d, clienti = []

  async function carica () {
    try {
      d = await chiedi('/api/pagamenti')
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
  const lista = el('datalist', { id: 'pg-clienti' })

  function disegna () {
    const r = d.riassunto
    lista.replaceChildren(...clienti.map(c => el('option', { value: c.nome })))
    const parti = [lista]
    if (!d.scrive) parti.push(avviso(`Stai guardando come ${d.chi.nome}. In Mirion Pagamenti scrive solo il proprietario: tu puoi guardare.`))
    parti.push(el('article', { class: 'carta bk-mese' },
      el('h2', {}, 'I pagamenti'),
      el('div', { class: 'numeri' },
        el('div', {}, el('b', { class: 'bk-entrata' }, euro(r.incassatiMese)), el('span', {}, 'incassati nel mese')),
        el('div', {}, el('b', {}, String(r.aperti)), el('span', {}, 'richieste aperte')),
        el('div', {}, el('b', {}, euro(r.daIncassare)), el('span', {}, 'da incassare'))),
      el('div', { class: 'numeri' },
        el('div', {}, el('b', {}, String(r.abbonamentiAttivi)), el('span', {}, 'abbonamenti attivi')),
        el('div', {}, el('b', { class: r.inRitardo ? 'bk-uscita' : '' }, String(r.inRitardo)), el('span', {}, 'in ritardo')),
        el('div', {}, el('b', {}, euro(r.alMese)), el('span', {}, 'al mese')))))
    const griglia = el('div', { class: 'bk-griglia' })
    if (d.scrive) griglia.append(cartaNuova())
    griglia.append(cartaRichieste(), cartaAbbonamenti(), cartaStripe())
    parti.push(griglia)
    metti(corpo, ...parti)
  }

  // il cliente: dal registro (si sceglie per nome) o scritto a mano
  const clienteDa = nome => { const c = clienti.find(x => x.nome.toLowerCase() === String(nome ?? '').trim().toLowerCase()); return c ? { clienteId: c.id } : { cliente: nome } }

  // ── Nuova richiesta ──
  function cartaNuova () {
    const fattura = d.fattureAperte.length
      ? campo('Fattura (facoltativa)', el('select', { class: 'campo', name: 'fatturaId' }, el('option', { value: '' }, 'Nessuna'), d.fattureAperte.map(f => el('option', { value: f.id }, `n. ${f.numero} · ${f.cliente} · ${euro(f.totale)}`))))
      : null
    const f = el('form', { class: 'modulo', autocomplete: 'off' },
      el('div', { class: 'bk-due' },
        campo('Importo (euro)', input('importo', { inputmode: 'decimal', required: true, placeholder: '120,50' })),
        campo('Scadenza', input('scadenza', { type: 'date' }))),
      campo('Causale', input('causale', { required: true, maxlength: 200, placeholder: 'Acconto sito…' })),
      campo('Cliente', input('cliente', { required: true, maxlength: 160, list: 'pg-clienti', placeholder: 'Dal registro o scritto a mano' })),
      campo('Link di pagamento (facoltativo)', input('link', { type: 'url', maxlength: 500, placeholder: 'https://…' })),
      fattura,
      el('div', { class: 'tasti' }, el('button', { class: 'tasto', type: 'submit' }, ic('spunta'), 'Aggiungi la richiesta')))
    f.onsubmit = async e => {
      e.preventDefault()
      const v = valori(f)
      await fai('/api/pagamenti/richiesta', { importo: v.importo, causale: v.causale, scadenza: v.scadenza, link: v.link, fatturaId: v.fatturaId || undefined, ...clienteDa(v.cliente) }, x => `Richiesta aggiunta: ${euro(x.richiesta.importo)} da ${x.richiesta.cliente}.`, f.querySelector('[type=submit]'))
    }
    return el('article', { class: 'carta' }, el('h2', {}, ic('pagamenti'), 'Nuova richiesta'), riga('Il link lo fai tu (banca, PayPal, Stripe…) e lo incolli qui; lo stato lo segni tu.'), f)
  }

  // ── Le richieste ──
  function cartaRichieste () {
    const c = el('article', { class: 'carta' }, el('h2', {}, 'Link di pagamento', el('span', { class: 'quanti' }, String(d.richieste.length))))
    c.append(d.richieste.length
      ? el('ul', { class: 'righe-costi' }, d.richieste.slice(0, 60).map(x => {
        const sotto = [x.cliente, x.fattura ? 'fattura n. ' + x.fattura.numero : '', x.stato === 'pagato' && x.pagato ? 'pagato il ' + data(x.pagato.data) + (x.pagato.dove === 'bank' ? ' (in Mirion Bank)' : x.pagato.dove === 'fattura' ? ' (fattura pagata)' : '') : x.scadenza ? (x.scaduta ? 'scaduta il ' : 'scade il ') + data(x.scadenza) : ''].filter(Boolean).join(' · ')
        const li = el('li', {},
          el('span', { class: 'chi' }, x.causale, el('small', {}, sotto), x.link ? el('small', {}, fuori(x.link, 'Apri il link')) : null),
          el('span', { class: 'etichetta ' + (x.scaduta ? 'male' : TONO[x.stato]) }, STATI[x.stato]),
          el('b', { class: x.stato === 'pagato' ? 'bk-entrata' : x.scaduta ? 'male' : '' }, euro(x.importo)))
        if (d.scrive) {
          const tasti = []
          if (x.stato === 'da-mandare') tasti.push(piccolo('Mandato', b => fai('/api/pagamenti/richiesta/stato', { id: x.id, stato: 'mandato' }, 'Segnato mandato.', b)))
          if (['da-mandare', 'mandato'].includes(x.stato)) {
            tasti.push(piccolo('Pagato', b => fai('/api/pagamenti/richiesta/stato', { id: x.id, stato: 'pagato' }, r => `Pagato: ${euro(r.richiesta.importo)}${r.richiesta.pagato?.dove === 'bank' ? ', entrata in Mirion Bank' : r.richiesta.pagato?.dove === 'fattura' ? ', fattura segnata pagata' : ''}.`, b), false))
            tasti.push(piccolo('Annulla', b => fai('/api/pagamenti/richiesta/stato', { id: x.id, stato: 'annullato' }, 'Annullata.', b)))
          }
          if (x.stato === 'annullato') tasti.push(piccolo('Riapri', b => fai('/api/pagamenti/richiesta/stato', { id: x.id, stato: 'da-mandare' }, 'Riaperta.', b)))
          tasti.push(piccolo('Togli', async b => { if (await conferma(`Togliere «${x.causale}»?`, { si: 'Togli' })) fai('/api/pagamenti/richiesta/togli', { id: x.id }, 'Tolta.', b) }))
          li.append(el('span', { class: 'bk-tasti' }, ...tasti))
        }
        return li
      }))
      : vuoto('Nessuna richiesta di pagamento.'))
    c.append(riga(d.fattureAccesa ? 'Con una fattura legata, «Pagato» segna pagata la fattura.' : d.bankAccesa ? '«Pagato» scrive l\'entrata in Mirion Bank.' : 'Mirion Bank e Mirion Fatture sono spente: i pagamenti restano qui.'))
    return c
  }

  // ── Abbonamenti ──
  function cartaAbbonamenti () {
    const c = el('article', { class: 'carta' }, el('h2', {}, 'Abbonamenti', el('span', { class: 'quanti' }, String(d.abbonamenti.length))))
    c.append(d.abbonamenti.length
      ? el('ul', { class: 'righe-costi' }, d.abbonamenti.map(x => el('li', {},
        el('span', { class: 'chi' }, `${x.servizio} · ${x.cliente}`, el('small', {}, !x.attivo ? 'fermo' : x.pagatoMese ? 'pagato questo mese' : x.ritardo ? `in ritardo: andava pagato il ${x.giorno}` : `si paga il ${x.giorno} del mese`)),
        el('b', { class: x.ritardo ? 'male' : '' }, euro(x.importo)),
        d.scrive ? el('span', { class: 'bk-tasti' },
          x.attivo && !x.pagatoMese ? piccolo('Pagato', b => fai('/api/pagamenti/abbonamento/pagato', { id: x.id }, `Pagato questo mese: ${euro(x.importo)}${d.bankAccesa ? ', entrata in Mirion Bank' : ''}.`, b), false) : null,
          piccolo(x.attivo ? 'Ferma' : 'Riattiva', b => fai('/api/pagamenti/abbonamento/attivo', { id: x.id, attivo: !x.attivo }, x.attivo ? 'Fermato.' : 'Riattivato.', b)),
          piccolo('Togli', async b => { if (await conferma(`Togliere l'abbonamento ${x.servizio}?`, { si: 'Togli' })) fai('/api/pagamenti/abbonamento/togli', { id: x.id }, 'Tolto.', b) })) : null)))
      : vuoto('Nessun abbonamento.'))
    if (d.scrive) {
      const f = el('form', { class: 'modulo', autocomplete: 'off' },
        campo('Cliente', input('cliente', { required: true, maxlength: 160, list: 'pg-clienti' })),
        campo('Servizio', input('servizio', { required: true, maxlength: 160, placeholder: 'Manutenzione, social…' })),
        el('div', { class: 'bk-due' }, campo('Importo al mese', input('importo', { inputmode: 'decimal', required: true })), campo('Giorno del mese', input('giorno', { type: 'number', min: 1, max: 28, value: 1, required: true }))),
        el('div', { class: 'tasti' }, el('button', { class: 'tasto', type: 'submit' }, 'Aggiungi')))
      f.onsubmit = async e => {
        e.preventDefault()
        const v = valori(f)
        await fai('/api/pagamenti/abbonamento', { servizio: v.servizio, importo: v.importo, giorno: Number(v.giorno), ...clienteDa(v.cliente) }, 'Abbonamento aggiunto.', f.querySelector('[type=submit]'))
      }
      c.append(el('details', { class: 'aggiungi' }, el('summary', {}, ic('freccia'), 'Aggiungi un abbonamento'), f))
    }
    return c
  }

  // ── Stripe, facoltativo ──
  function cartaStripe () {
    const si = d.stripe.stato === 'collegato'
    return el('article', { class: 'carta' },
      el('h2', {}, ic('api'), 'Stripe', el('span', { class: 'etichetta ' + (si ? 'bene' : '') }, si ? 'Collegato' : 'Non collegato')),
      riga(d.stripe.motivo),
      el('p', { class: 'riga-carta piccola' }, 'Facoltativo: Mirion Pagamenti funziona tutta a mano. La chiave si salva in «API e uso»; da qui non parte nessuna chiamata.'))
  }

  await carica()
}
