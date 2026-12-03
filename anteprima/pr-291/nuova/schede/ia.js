// La scheda «Mirion IA»: le card di Claude (Claude Haiku). C'è solo quando l'estensione IA è accesa, e la usa solo il
// proprietario. Preventivo con l'IA, Rispondi al messaggio, Sollecita il pagamento, Riassumi il mese: prima «Guarda cosa va a
// Claude» (il testo esatto, niente chiamata), poi «Prepara la bozza». Senza chiave, oltre il tetto o con una risposta storta esce
// un testo modello da completare a mano. Il risultato è sempre una bozza da copiare: da qui non parte niente. Consumi IA: le
// chiamate e i costi del mese in dollari, dal registro di Claude; il tetto. Il listino del preventivo. I dati: server/ia.mjs.
import { chiedi, el, ic, titolo, vuoto, riga, conferma } from './comune.js'
import { campo, input, area, scelta, valori, metti, piccolo, aggiungi, esitoDi, copia } from './a-mano.js'

const dollari = n => '$' + (n ?? 0).toLocaleString('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: (n ?? 0) > 0 && n < 0.01 ? 4 : 2 })
const euro = n => (n ?? 0).toLocaleString('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €'
const giorno = iso => (iso ? new Date(iso + 'T12:00:00').toLocaleDateString('it-IT', { day: 'numeric', month: 'short' }) : '')

export async function apri (main) {
  titolo(main, 'Mirion IA', 'ia', 'Le card di Claude: preventivi, risposte, solleciti e il riassunto del mese. Prima vedi cosa va a Claude, poi prepari la bozza. Senza chiave esce un testo modello da completare. Da qui non parte niente: copi la bozza e la mandi tu.')
  let d
  const { esito, dici, fai } = esitoDi(chiedi, () => carica())
  const corpo = el('div', { class: 'bk' }, vuoto('Carico…'))
  const consumi = el('article', { class: 'carta' })
  const numeri = el('div', { class: 'numeri so-conti' })
  main.append(esito, corpo)

  async function carica () {
    try { d = await chiedi('/api/ia') } catch (e) { corpo.replaceChildren(vuoto(e.message)); return false }
    disegna()
    return true
  }
  async function ricaricaConsumi () {
    try { d.consumi = await chiedi('/api/ia/consumi'); disegnaConsumi() } catch { /* restano quelli di prima */ }
  }

  // una card: i campi, «Guarda cosa va a Claude», poi «Prepara la bozza»; il risultato è una bozza da copiare
  function cartaIA ({ nome, icona, percorso, spiega, campi, dati = f => valori(f) }) {
    const anteprima = el('div'), risultato = el('div')
    const guarda = el('button', { class: 'tasto quieto', type: 'submit' }, 'Guarda cosa va a Claude')
    const prepara = el('button', { class: 'tasto', type: 'button', hidden: true }, 'Prepara la bozza')
    const f = el('form', { class: 'modulo', autocomplete: 'off' }, campi, el('div', { class: 'tasti' }, guarda, prepara))
    f.oninput = () => { prepara.hidden = true; metti(anteprima) }
    f.onsubmit = async e => {
      e.preventDefault()
      guarda.disabled = true
      try {
        const r = await chiedi(percorso, { ...dati(f), anteprima: true })
        metti(anteprima, el('div', { class: 'ia-anteprima' },
          el('p', { class: 'riga-carta piccola' }, r.via === 'ia' ? 'A Claude va questo testo, e nient\'altro (il nome del cliente no):' : r.perche),
          r.via === 'ia' ? el('pre', { class: 'citazione' }, r.mandato) : null))
        prepara.textContent = r.via === 'ia' ? 'Manda a Claude e prepara la bozza' : 'Prepara il testo modello'
        prepara.hidden = false
        metti(risultato)
      } catch (x) { dici(x.message, 'male') }
      guarda.disabled = false
    }
    prepara.onclick = async () => {
      prepara.disabled = true
      try {
        const r = await chiedi(percorso, dati(f))
        metti(risultato, el('div', { class: 'ia-bozza' },
          el('p', { class: 'riga-carta piccola' }, r.via === 'ia' ? 'Scritta da Claude: è una bozza, rileggila prima di usarla.' : (r.perche ?? 'Testo modello, fatto senza IA.') + ' Completa a mano le parti fra parentesi quadre.'),
          el('pre', { class: 'citazione' }, r.bozza),
          el('div', { class: 'tasti' }, piccolo('Copia la bozza', () => copia(r.bozza, dici), false), el('span', { class: 'riga-carta piccola' }, 'Da qui non parte niente: la mandi tu.'))))
        prepara.hidden = true
        metti(anteprima)
        ricaricaConsumi()
      } catch (x) { dici(x.message, 'male') }
      prepara.disabled = false
    }
    return el('article', { class: 'carta' }, el('h2', {}, ic(icona), nome), riga(spiega), f, anteprima, risultato)
  }

  const tono = () => campo('Tono', scelta('tono', d.toni, 'cortese'))

  function cartaPreventivo () {
    const chi = d.clienti.length
      ? campo('Cliente', scelta('clienteId', { '': 'Nessuno (lo scrivi dopo)', ...Object.fromEntries(d.clienti.map(c => [c.id, c.nome])) }, ''))
      : campo('Cliente', input('cliente', { maxlength: 160, placeholder: 'Studio Esempio' }))
    return cartaIA({
      nome: 'Preventivo con l\'IA', icona: 'fatture', percorso: '/api/ia/preventivo',
      spiega: 'Scrivi due righe sul lavoro: la bozza usa le voci del tuo listino. A Claude vanno il lavoro e il listino; il nome del cliente lo mettiamo noi nella bozza, dopo.',
      campi: [chi, campo('Il lavoro', area('lavoro', { rows: 3, maxlength: 1500, required: true, placeholder: 'Sito vetrina di cinque pagine con il modulo dei contatti' }))]
    })
  }
  function cartaRisposta () {
    return cartaIA({
      nome: 'Rispondi al messaggio', icona: 'messaggi', percorso: '/api/ia/risposta',
      spiega: 'Incolla il messaggio del cliente. Prima di mandarlo togliamo email, telefoni, IBAN, codici fiscali, partite IVA e indirizzi; il resto va a Claude così com\'è, quindi togli tu i nomi se non servono.',
      campi: [campo('Il messaggio', area('messaggio', { rows: 4, maxlength: 3000, required: true })),
        el('div', { class: 'bk-due' }, campo('Cosa vuoi dire (facoltativo)', input('cosaDire', { maxlength: 600, placeholder: 'Sì, giovedì alle 15 va bene' })), tono())]
    })
  }
  function cartaSollecito () {
    const scelte = d.richieste.length
      ? campo('Richiesta di Mirion Pagamenti', scelta('richiestaId', { '': 'Scrivo io i dati qui sotto', ...Object.fromEntries(d.richieste.map(r => [r.id, `${r.cliente} · ${euro(r.importo)}${r.scadenza ? ` · ${giorno(r.scadenza)}` : ''}${r.scaduta ? ' (scaduta)' : ''}`])) }, d.richieste.find(r => r.scaduta)?.id ?? ''))
      : null
    return cartaIA({
      nome: 'Sollecita il pagamento', icona: 'pagamenti', percorso: '/api/ia/sollecito',
      spiega: (d.pagamentiAccesa ? 'Scegli una richiesta aperta di Mirion Pagamenti, o scrivi i dati. ' : 'Scrivi i dati del pagamento (con Mirion Pagamenti accesa li scegli dalle richieste). ') +
        'A Claude vanno causale, importo, scadenza, giorni di ritardo e tono: il nome del cliente no, lo mettiamo noi.',
      campi: [scelte,
        el('div', { class: 'bk-due' }, campo('Cliente', input('cliente', { maxlength: 160 })), campo('Importo', input('importo', { inputmode: 'decimal', maxlength: 20, placeholder: '120,00' }))),
        el('div', { class: 'bk-due' }, campo('Causale', input('causale', { maxlength: 200 })), campo('Scadenza', input('scadenza', { type: 'date' }))),
        el('div', { class: 'bk-due' }, campo('Quale sollecito', scelta('volta', { 1: 'Il primo', 2: 'Il secondo', 3: 'L\'ultimo' }, '1')), tono())]
    })
  }
  function cartaRiassunto () {
    return cartaIA({
      nome: 'Riassumi il mese', icona: 'diario', percorso: '/api/ia/riassunto',
      spiega: d.bankAccesa
        ? 'I numeri arrivano da Mirion Bank: a Claude vanno solo i totali (entrate, uscite, saldo, da incassare), mai i movimenti, le descrizioni o i clienti.'
        : 'Mirion Bank è spenta: scrivi tu le entrate e le uscite del mese. A Claude vanno solo questi numeri.',
      campi: d.bankAccesa ? [] : [el('div', { class: 'bk-due' }, campo('Entrate del mese', input('entrate', { inputmode: 'decimal', maxlength: 20 })), campo('Uscite del mese', input('uscite', { inputmode: 'decimal', maxlength: 20 })))]
    })
  }

  function cartaListino () {
    const f = el('form', { class: 'modulo', autocomplete: 'off' },
      el('div', { class: 'bk-due' }, campo('Voce', input('voce', { required: true, maxlength: 120, placeholder: 'Pagina del sito' })), campo('Prezzo', input('prezzo', { required: true, inputmode: 'decimal', maxlength: 20, placeholder: '150' }))),
      el('div', { class: 'tasti' }, el('button', { class: 'tasto', type: 'submit' }, 'Aggiungi')))
    f.onsubmit = async e => { e.preventDefault(); await fai('/api/ia/listino', valori(f), 'Voce aggiunta al listino.', f.querySelector('[type=submit]')) }
    return el('article', { class: 'carta' },
      el('h2', {}, ic('prodotti'), 'Il tuo listino', el('span', { class: 'quanti' }, String(d.listino.length))),
      riga('Le voci e i prezzi che il preventivo usa. Vanno a Claude solo voce e prezzo.'),
      d.listino.length ? el('ul', { class: 'ml-lista' }, d.listino.map(x => el('li', { class: 'ml-messaggio' },
        el('div', { class: 'casella-testo' }, el('b', {}, x.voce), el('span', { class: 'dove' }, euro(x.prezzo))),
        el('span', { class: 'bk-tasti' }, piccolo('Togli', async b => { if (await conferma('Togliere questa riga? Non si riprende.', { si: 'Togli' })) fai('/api/ia/listino/togli', { id: x.id }, 'Voce tolta.', b) }))))) : vuoto('Il listino è vuoto: senza, il preventivo ha una riga da riempire.'),
      aggiungi('Aggiungi una voce', f))
  }

  function disegnaConsumi () {
    const c = d.consumi
    metti(numeri,
      el('div', {}, el('b', {}, String(c.ia.chiamate)), el('span', {}, 'richieste nel mese')),
      el('div', {}, el('b', {}, dollari(c.ia.costo)), el('span', {}, 'costo del mese')),
      el('div', {}, el('b', {}, c.tetto === 0 ? 'spento' : dollari(c.tetto)), el('span', {}, 'tetto del mese')),
      el('div', {}, el('b', { class: c.pronto ? 'bk-entrata' : '' }, c.pronto ? 'sì' : 'no'), el('span', {}, 'chiave di Claude')))
    metti(consumi,
      el('h2', {}, ic('numeri'), 'Consumi IA', el('span', { class: 'quanti' }, c.mese)),
      riga(`Le card di Mirion IA costano ${dollari(c.ia.costo)} questo mese (${c.ia.chiamate} chiamate). Tutto Claude: ${dollari(c.delMese.costo)} su un tetto di ${c.tetto === 0 ? '0 (Claude spento)' : dollari(c.tetto)}; a questo ritmo a fine mese ${dollari(c.stimaFineMese)}.`),
      el('ul', { class: 'righe-costi' }, c.carte.map(x => el('li', {}, el('span', { class: 'chi' }, x.nome), el('span', {}, `${x.chiamate} chiamate${x.errori ? `, ${x.errori} non riuscite` : ''}`), el('b', {}, dollari(x.costo))))),
      riga(c.pronto ? 'Il tetto e il modello si cambiano in «Numeri e costi»; oltre il tetto le card danno il testo modello.' : 'Senza la chiave di Claude (in «API e uso») le card danno il testo modello, e non costano niente.'))
  }

  function disegna () {
    disegnaConsumi()
    metti(corpo,
      numeri,
      el('div', { class: 'ml' },
        el('div', { class: 'ml-centro' }, cartaPreventivo(), cartaRisposta(), cartaSollecito(), cartaRiassunto()),
        el('div', { class: 'ml-lato' }, consumi, cartaListino(),
          el('article', { class: 'carta' }, el('h2', {}, ic('api'), 'Cosa va a Claude'),
            riga('Solo quello che la card mostra prima di mandare: mai il nome del cliente, partite IVA, codici fiscali, indirizzi, email o telefoni. Le chiavi non escono mai dal server.')))))
  }

  await carica()
}
