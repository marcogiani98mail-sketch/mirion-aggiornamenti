// La scheda «Mirion Imprese»: i dati delle aziende, a mano. C'è solo quando l'estensione Imprese è accesa.
// Verifica P.IVA: per ogni cliente del registro (lo stesso di Fatture e Pagamenti) il controllo delle cifre della partita IVA e
// del codice fiscale, fatto senza rete; i dati giusti li scrivi tu (dalla visura o dal sito dell'Agenzia delle Entrate) e segni
// «verificata». Visure: la visura camerale di un cliente o di un fornitore, segnata a mano. VIES e le visure di Openapi sono
// facoltative: qui solo «collegato / non collegato». Scrive solo il proprietario; il socio guarda. I dati: nuova/server/imprese.mjs.
import { chiedi, el, ic, titolo, vuoto, riga, avviso, conferma } from './comune.js'
import { moduloCliente } from './clienti.js'

const data = iso => (iso ? new Date(iso.slice(0, 10) + 'T12:00:00').toLocaleDateString('it-IT', { day: 'numeric', month: 'short', year: 'numeric' }) : '')
const campo = (nome, input) => el('label', { class: 'bk-campo' }, el('span', { class: 'sopra' }, nome), input)
const input = (nome, attr = {}) => el('input', { class: 'campo', name: nome, autocomplete: 'off', ...attr })
const valori = f => Object.fromEntries(new FormData(f).entries())
const metti = (dove, ...figli) => dove.replaceChildren(...figli.filter(x => x != null && x !== false))

export async function apri (main) {
  titolo(main, 'Mirion Imprese', 'imprese', 'I dati delle aziende, a mano: il controllo della partita IVA dei clienti, i loro dati giusti e le visure. Collegare un servizio è facoltativo.')
  const esito = el('p', { class: 'avviso', role: 'status', 'aria-live': 'polite' })
  const corpo = el('div', { class: 'bk ft' }, vuoto('Carico…'))
  main.append(esito, corpo)

  const dici = (t, tono = '') => { esito.className = 'avviso ' + tono; esito.textContent = t }
  let d, clienteDaCambiare = null

  async function carica () {
    try { d = await chiedi('/api/imprese') } catch (e) { corpo.replaceChildren(vuoto(e.message)); return false }
    disegna()
    return true
  }
  async function fai (percorso, dati, bene, tasto) {
    if (tasto) tasto.disabled = true
    try { const r = await chiedi(percorso, dati); await carica(); dici(typeof bene === 'function' ? bene(r) : bene, 'bene'); return r } catch (e) { dici(e.message, 'male'); if (tasto) tasto.disabled = false; return null }
  }
  const piccolo = (testo, azione, quieto = true) => { const b = el('button', { type: 'button', class: 'tasto' + (quieto ? ' quieto' : '') + ' bk-piccolo' }, testo); b.onclick = () => azione(b); return b }

  function disegna () {
    const r = d.riassunto
    const parti = []
    if (!d.scrive) parti.push(avviso(`Stai guardando come ${d.chi.nome}. In Mirion Imprese scrive solo il proprietario: tu puoi guardare.`))
    parti.push(el('article', { class: 'carta bk-mese' },
      el('h2', {}, 'I clienti'),
      el('div', { class: 'numeri' },
        el('div', {}, el('b', { class: 'bk-entrata' }, String(r.verificati)), el('span', {}, 'clienti verificati')),
        el('div', {}, el('b', { class: r.daVerificare ? 'bk-uscita' : '' }, String(r.daVerificare)), el('span', {}, 'da verificare')),
        el('div', {}, el('b', {}, String(r.visure)), el('span', {}, 'visure')))))
    const griglia = el('div', { class: 'bk-griglia' })
    griglia.append(cartaClienti(), cartaControlla(), cartaVisure(), cartaCollegamenti())
    parti.push(griglia)
    metti(corpo, ...parti)
  }

  const esitoControllo = (nome, c) => (c ? `${nome}: ${c.valida ? 'torna' : 'non torna'}` : '')

  // ── Verifica P.IVA dei clienti ──
  function cartaClienti () {
    const c = el('article', { class: 'carta' }, el('h2', {}, ic('spunta'), 'Verifica P.IVA', el('span', { class: 'quanti' }, String(d.clienti.length))),
      riga('Le cifre si controllano qui, senza rete. Ragione sociale e indirizzo li prendi dalla visura o dal sito dell\'Agenzia delle Entrate e li scrivi con «Cambia»; cambiando la partita IVA la verifica torna da fare.'))
    c.append(d.clienti.length
      ? el('ul', { class: 'righe-costi' }, d.clienti.map(x => {
        const ok = x.verifica?.stato === 'verificata'
        const brutto = (x.controllo.piva && !x.controllo.piva.valida) || (x.controllo.codiceFiscale && !x.controllo.codiceFiscale.valida)
        const sotto = [x.piva ? 'P.IVA ' + x.piva : '', x.codiceFiscale ? 'CF ' + x.codiceFiscale : '', !x.piva && !x.codiceFiscale ? 'senza P.IVA né codice fiscale' : '', esitoControllo('cifre P.IVA', x.controllo.piva), esitoControllo('cifre CF', x.controllo.codiceFiscale), ok ? `verificata il ${data(x.verifica.quando)}${x.verifica.nota ? ' (' + x.verifica.nota + ')' : ''}` : ''].filter(Boolean).join(' · ')
        const li = el('li', {},
          el('span', { class: 'chi' }, x.nome, el('small', {}, sotto), brutto && d.scrive ? el('small', {}, 'Correggi il numero con «Cambia»: con le cifre sbagliate non si segna verificata.') : null),
          el('span', { class: 'etichetta ' + (ok ? 'bene' : brutto ? 'male' : 'attesa') }, ok ? 'verificata' : brutto ? 'cifre sbagliate' : 'da verificare'))
        if (d.scrive) {
          const nota = el('input', { class: 'campo im-nota', placeholder: 'Da dove (visura, Agenzia…)', maxlength: 200, 'aria-label': 'Da dove vengono i dati' })
          li.append(el('span', { class: 'bk-tasti' }, piccolo('Cambia', () => { clienteDaCambiare = x; disegna() }), ok
            ? piccolo('Da rifare', b => fai('/api/imprese/verifica', { id: x.id, stato: 'da-verificare' }, 'Da verificare di nuovo.', b))
            : brutto ? null : [nota, piccolo('Verificata', b => fai('/api/imprese/verifica', { id: x.id, stato: 'verificata', nota: nota.value }, `${x.nome}: verificata.`, b), false)]))
        }
        return li
      }))
      : vuoto('Nessun cliente ancora: aggiungine uno qui sotto.'))
    if (d.scrive) c.append(moduloCliente(clienteDaCambiare, async (dati, tasto) => { if (await fai('/api/clienti', dati, x => `Cliente ${dati.id ? 'salvato' : 'aggiunto'}: ${x.cliente.nome}.`, tasto)) { clienteDaCambiare = null; disegna() } }, () => { clienteDaCambiare = null; disegna() }))
    return c
  }

  // ── Controlla un numero qualunque ──
  function cartaControlla () {
    const fuori = el('div', { class: 'conferma', hidden: true })
    const f = el('form', { class: 'modulo', autocomplete: 'off' },
      campo('Partita IVA', input('piva', { maxlength: 20, placeholder: '11 cifre, anche con IT davanti' })),
      campo('Codice fiscale', input('codiceFiscale', { maxlength: 20, placeholder: '16 caratteri (11 cifre per le società)' })),
      el('div', { class: 'tasti' }, el('button', { class: 'tasto quieto', type: 'submit' }, 'Controlla')), fuori)
    f.onsubmit = async e => {
      e.preventDefault()
      const v = valori(f)
      if (!v.piva && !v.codiceFiscale) { dici('Scrivi una partita IVA o un codice fiscale.', 'male'); return }
      try {
        const r = await chiedi('/api/clienti/controlla', v)
        metti(fuori, ...[['Partita IVA', r.piva], ['Codice fiscale', r.codiceFiscale]].filter(([, x]) => x).map(([n, x]) =>
          el('p', { class: 'riga-carta' }, el('span', { class: 'etichetta ' + (x.valida ? 'bene' : 'male') }, x.valida ? 'torna' : 'non torna'), ` ${n} ${x.pulita}: ${x.motivo}`)))
        fuori.hidden = false
      } catch (err) { dici(err.message, 'male') }
    }
    return el('article', { class: 'carta' }, el('h2', {}, ic('cerca'), 'Controlla un numero'), riga('Solo le cifre: dice se il numero è scritto bene, non se l\'impresa esiste. Per quello serve la visura o il VIES.'), f)
  }

  // ── Visure ──
  function cartaVisure () {
    const c = el('article', { class: 'carta' }, el('h2', {}, 'Visure', el('span', { class: 'quanti' }, String(d.visure.length))))
    c.append(d.visure.length
      ? el('ul', { class: 'righe-costi' }, d.visure.slice(0, 40).map(x => el('li', {},
        el('span', { class: 'chi' }, x.impresa, el('small', {}, [data(x.data), x.fonte, x.rea ? 'REA ' + x.rea : ''].filter(Boolean).join(' · ')), x.note ? el('small', { class: 'ml-nota' }, x.note) : null),
        d.scrive ? el('span', { class: 'bk-tasti' }, piccolo('Togli', async b => { if (await conferma(`Togliere la visura di ${x.impresa}?`, { si: 'Togli' })) fai('/api/imprese/visura/togli', { id: x.id }, 'Visura tolta.', b) })) : null)))
      : vuoto('Nessuna visura segnata.'))
    if (d.scrive) {
      const scelta = el('select', { class: 'campo', name: 'clienteId' }, el('option', { value: '' }, 'Un\'altra impresa (scrivi il nome)'), d.clienti.map(x => el('option', { value: x.id }, x.nome)))
      const f = el('form', { class: 'modulo', autocomplete: 'off' },
        campo('Cliente', scelta),
        campo('Impresa (se non è un cliente)', input('impresa', { maxlength: 160 })),
        el('div', { class: 'bk-due' }, campo('Data', input('data', { type: 'date', value: d.oggi })), campo('Numero REA', input('rea', { maxlength: 30 }))),
        campo('Da dove', input('fonte', { maxlength: 120, placeholder: 'Registro imprese, Camera di commercio…' })),
        campo('Cosa dice', el('textarea', { class: 'campo', name: 'note', rows: 3, maxlength: 2000, placeholder: 'Sede, attività, amministratori…' })),
        el('div', { class: 'tasti' }, el('button', { class: 'tasto', type: 'submit' }, 'Aggiungi')))
      f.onsubmit = async e => { e.preventDefault(); await fai('/api/imprese/visura', valori(f), 'Visura segnata.', f.querySelector('[type=submit]')) }
      c.append(el('details', { class: 'aggiungi' }, el('summary', {}, ic('freccia'), 'Segna una visura'), f))
    }
    return c
  }

  // ── I collegamenti facoltativi ──
  function cartaCollegamenti () {
    return el('article', { class: 'carta' }, el('h2', {}, ic('api'), 'Collegamenti'),
      el('ul', { class: 'righe-costi' }, d.collegamenti.map(a => el('li', {},
        el('span', { class: 'chi' }, a.nome, el('small', {}, `${a.cosa} · ${a.costo}`), a.motivo ? el('small', {}, a.motivo) : null),
        el('span', { class: 'etichetta ' + (a.stato === 'collegato' ? 'bene' : '') }, a.stato === 'collegato' ? 'Collegato' : 'Non collegato')))),
      el('p', { class: 'riga-carta piccola' }, 'Facoltativi: Mirion Imprese funziona tutta a mano. Da qui non parte nessuna chiamata.'))
  }

  await carica()
}
