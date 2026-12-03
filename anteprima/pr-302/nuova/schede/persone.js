// La scheda «Persone e accessi»: chi entra e con quali accessi. Tre gruppi: chi entra in Mirion (proprietario, socio, fondatore,
// collaboratore), chi entra solo nel suo prodotto (tester, cliente) e le opportunità, i contatti da seguire. Da un contatto si passa
// a tester o cliente con «Passa a…», senza rifare nulla: la storia dei passaggi resta. Tutto sta nel server nuovo
// (nuova/server/persone.mjs, sopra il magazzino del kit): la pagina non tiene contatti né nomi. Solo il proprietario vede i comandi,
// e il server lo controlla di nuovo. I nomi veri delle persone di partenza si scrivono nella carta «Nomi» e restano nella
// cartella dei dati, mai nel codice.
import { chiedi, el, ic, titolo, carta, vuoto, riga, giorno, avviso } from './comune.js'

const IN_MIRION = ['proprietario', 'socio', 'fondatore', 'collaboratore']
const NEI_PRODOTTI = ['tester', 'cliente']
// il passo dopo, scelto già quando si apre «Passa a…»
const DOPO = { opportunita: 'tester', tester: 'cliente', cliente: 'cliente' }
const RUOLI_DA_DARE = ['opportunita', 'tester', 'cliente', 'collaboratore', 'fondatore', 'socio']
const ETICHETTE_NOMI = { proprietario: 'Proprietario', socio: 'Socio', fondatore: 'Fondatore di Mirion Fit' }

// una sola volta per la pagina: un clic fuori da una tendina dei contatti la chiude, Esc anche
let chiudiAperta = () => {}
addEventListener('click', e => { if (!e.target.closest('.passa')) chiudiAperta() })
addEventListener('keydown', e => { if (e.key === 'Escape') chiudiAperta(true) })

export async function apri (main) {
  titolo(main, 'Persone e accessi', 'persone', 'Chi entra e con quali accessi. Il socio lavora con te su tutto; tester e clienti entrano solo nel loro prodotto; le opportunità sono contatti da seguire.')
  const sopra = el('div')
  const g = el('div', { class: 'griglia persone-griglia' }, vuoto('Carico…'))
  main.append(sopra, g)

  let stato
  const nomeRuolo = r => (r === 'opportunita' ? 'Opportunità' : stato.ruoli[r]?.nome ?? r)
  const servonoProdotti = r => stato.ruoli[r]?.vede === 'assegnati'
  const nomeProdotto = id => stato.prodotti.find(p => p.id === id)?.nome ?? id

  // chip a scelta (uno o tanti): niente menu del sistema
  const sceltaChip = (voci, { tanti = false, scelti = [], etichetta, cambia = () => {} }) => {
    const sel = new Set(scelti)
    const box = el('div', { class: 'chips scelta', role: 'group', 'aria-label': etichetta })
    const ridisegna = () => box.querySelectorAll('.chip').forEach(b => b.setAttribute('aria-pressed', String(sel.has(b.dataset.v))))
    for (const [v, nome] of voci) {
      const b = el('button', { class: 'chip', type: 'button', 'data-v': v, 'aria-pressed': 'false' }, nome)
      b.onclick = () => { if (tanti) { sel.has(v) ? sel.delete(v) : sel.add(v) } else { sel.clear(); sel.add(v) } ridisegna(); cambia([...sel]) }
      box.append(b)
    }
    ridisegna()
    return { box, valori: () => [...sel], valore: () => [...sel][0] }
  }
  const sceltaProdotti = scelti => sceltaChip(stato.prodotti.map(p => [p.id, p.nome]), { tanti: true, scelti, etichetta: 'Prodotti' })

  // una persona in una riga: nome, ruolo, prodotti, da dove viene e la storia; per il proprietario «Passa a…»
  function rigaPersona (p, { fissa = false } = {}) {
    const tono = p.ruolo === 'opportunita' ? '' : stato.ruoli[p.ruolo]?.entra === 'mirion' ? ' bene' : ' attesa'
    const corpo = [el('div', { class: 'testa' }, el('b', {}, p.nome), el('span', { class: 'etichetta' + tono }, nomeRuolo(p.ruolo)))]
    if (p.prodotti?.length) corpo.push(el('div', { class: 'prodotti-di' }, p.prodotti.map(x => el('span', { class: 'etichetta' }, nomeProdotto(x)))))
    else if (stato.ruoli[p.ruolo]?.vede === 'tutto') corpo.push(vuoto(p.ruolo === 'socio' ? 'Vede tutto, anche i conti; non pubblica e non dà accessi.' : 'Vede tutto e decide.'))
    const altro = [p.fonte ? 'da ' + p.fonte : '', p.note].filter(Boolean).join(' · ')
    if (altro) corpo.push(vuoto(altro))
    if (p.passaggi?.length) corpo.push(el('p', { class: 'storia' }, ic('versioni'), [nomeRuolo(p.passaggi[0].da), ...p.passaggi.map(x => nomeRuolo(x.a))].join(' → ') + ' · ' + giorno(p.passaggi.at(-1).quando)))
    if (stato.capo && !fissa) corpo.push(passaA(p))
    return el('li', { class: 'persona' }, corpo)
  }

  function passaA (p) {
    const posto = el('div', { class: 'tendina-su passa' })
    const chip = el('button', { class: 'chip', type: 'button', 'aria-haspopup': 'true', 'aria-expanded': 'false' }, ic('freccia'), 'Passa a…', ic('giu', 'giu'))
    const tendina = el('div', { class: 'tendina', hidden: true })
    const errore = el('p', { class: 'errore', role: 'alert' })
    const blocco = el('div', { class: 'blocco-prodotti' })
    let prodScelti
    const mostraProdotti = r => {
      blocco.hidden = !servonoProdotti(r)
      if (!blocco.hidden && !prodScelti) { prodScelti = sceltaProdotti(p.prodotti ?? []); blocco.append(el('p', { class: 'sopra' }, 'Nei prodotti'), prodScelti.box) }
    }
    const ruolo = sceltaChip(RUOLI_DA_DARE.map(r => [r, nomeRuolo(r)]), { scelti: [DOPO[p.ruolo] ?? p.ruolo], etichetta: 'Nuovo ruolo', cambia: ([r]) => mostraProdotti(r) })
    mostraProdotti(ruolo.valore())
    const conferma = el('button', { class: 'tasto', type: 'button' }, ic('spunta'), 'Conferma')
    const togli = el('button', { class: 'tasto quieto', type: 'button' }, 'Togli il contatto')
    conferma.onclick = async () => {
      errore.textContent = ''
      const r = ruolo.valore()
      try { await chiedi('/api/persone/passa', { id: p.id, ruolo: r, prodotti: servonoProdotti(r) ? prodScelti?.valori() ?? [] : [] }); chiudiAperta(); await disegna() } catch (e) { errore.textContent = e.message }
    }
    let sicuro = false
    togli.onclick = async () => {
      if (!sicuro) { sicuro = true; togli.textContent = 'Sicuro? Tocca ancora'; return }
      try { await chiedi('/api/persone/togli', { id: p.id }); chiudiAperta(); await disegna() } catch (e) { errore.textContent = e.message }
    }
    tendina.append(el('p', { class: 'sopra' }, 'Passa a'), ruolo.box, blocco, errore, el('div', { class: 'tasti' }, conferma, togli))
    const apriTendina = si => {
      if (si) chiudiAperta()
      chip.setAttribute('aria-expanded', String(si)); tendina.hidden = !si
      chiudiAperta = si ? fuoco => { apriTendina(false); if (fuoco) chip.focus() } : () => {}
    }
    chip.onclick = () => apriTendina(tendina.hidden)
    posto.append(chip, tendina)
    return posto
  }

  const testata = (nome, icona, quanti) => { const f = document.createDocumentFragment(); f.append(ic(icona), nome, el('span', { class: 'quanti' }, String(quanti))); return f }
  const gruppo = (nome, icona, voci, guida) => carta(testata(nome, icona, voci.length), riga(guida),
    voci.length ? el('ul', { class: 'persone' }, voci.map(([p, o]) => rigaPersona(p, o))) : vuoto('Nessuno, per ora.'))

  // il modulo per un contatto nuovo: solo per chi dà gli accessi
  function cartaNuovo () {
    const nome = el('input', { class: 'campo', type: 'text', placeholder: 'Nome e cognome', 'aria-label': 'Nome', maxlength: '80', autocomplete: 'off' })
    const fonte = el('input', { class: 'campo', type: 'text', placeholder: 'Da dove arriva (fiera, Instagram, un amico…)', 'aria-label': 'Da dove arriva', maxlength: '120', autocomplete: 'off' })
    const note = el('textarea', { class: 'campo', rows: '2', placeholder: 'Note (mai password o chiavi)', 'aria-label': 'Note', maxlength: '2000' })
    const blocco = el('div', { class: 'blocco-prodotti', hidden: true })
    let prodScelti = sceltaProdotti([])
    blocco.append(el('p', { class: 'sopra' }, 'Nei prodotti'), prodScelti.box)
    const ruolo = sceltaChip(['opportunita', 'tester', 'cliente'].map(r => [r, nomeRuolo(r)]), { scelti: ['opportunita'], etichetta: 'Ruolo', cambia: ([r]) => { blocco.hidden = !servonoProdotti(r) } })
    const errore = el('p', { class: 'errore', role: 'alert' })
    const modulo = el('form', { class: 'modulo' }, nome, el('p', { class: 'sopra' }, 'Come entra'), ruolo.box, blocco, fonte, note, errore,
      el('div', { class: 'tasti' }, el('button', { class: 'tasto', type: 'submit' }, ic('spunta'), 'Aggiungi')))
    modulo.onsubmit = async e => {
      e.preventDefault(); errore.textContent = ''
      const r = ruolo.valore()
      try {
        await chiedi('/api/persone/contatto', { nome: nome.value, ruolo: r, prodotti: servonoProdotti(r) ? prodScelti.valori() : [], fonte: fonte.value, note: note.value })
        modulo.reset()
        const nuovo = sceltaProdotti([]); prodScelti.box.replaceWith(nuovo.box); prodScelti = nuovo
        await disegna(); main.querySelector('.modulo input')?.focus()
      } catch (err) { errore.textContent = err.message }
    }
    return carta('Nuovo contatto', riga('Di solito un\'opportunità: poi la passi a tester o cliente.'), modulo)
  }

  // i nomi veri delle persone di partenza: solo per il proprietario, salvati nella cartella dei dati (nel codice restano i ruoli)
  function cartaNomi () {
    const campi = Object.entries(ETICHETTE_NOMI).map(([id, etichetta]) => [id, etichetta,
      el('input', { class: 'campo', type: 'text', placeholder: etichetta, 'aria-label': 'Nome: ' + etichetta, maxlength: '40', autocomplete: 'off', value: stato.nomi?.[id] ?? '' })])
    const esito = el('p', { class: 'vuoto', role: 'status' })
    const modulo = el('form', { class: 'modulo nomi' }, campi.flatMap(([, etichetta, c]) => [el('p', { class: 'sopra' }, etichetta), c]),
      esito, el('div', { class: 'tasti' }, el('button', { class: 'tasto', type: 'submit' }, ic('spunta'), 'Salva i nomi')))
    modulo.onsubmit = async e => {
      e.preventDefault()
      try {
        await chiedi('/api/persone/nomi', { nomi: Object.fromEntries(campi.map(([id, , c]) => [id, c.value])) })
        await disegna()
        main.querySelector('.modulo.nomi .vuoto').textContent = 'Salvati su questo computer, nella cartella dei dati.'
      } catch (err) { esito.textContent = err.message }
    }
    return carta('Nomi', riga('Come chiamare le persone di partenza. Restano nella cartella dei dati di questo computer: il codice dice solo i ruoli.'), modulo)
  }

  async function cartaAlpha () {
    const a = await chiedi('/api/prodotti/alpha/clienti').catch(e => ({ clienti: [], manca: e.message }))
    return carta('Clienti di Mirion Alpha', a.clienti.length
      ? el('ul', { class: 'eventi' }, a.clienti.slice(0, 12).map(c => el('li', {}, `${c.nome}${c.azienda ? ' · ' + c.azienda : ''}: ${c.stato}`)))
      : vuoto(a.manca ?? 'Nessun cliente.'))
  }

  async function disegna () {
    try { stato = await chiedi('/api/persone') } catch (e) { g.replaceChildren(vuoto(e.message)); return }
    const { chi, capo, fisse, contatti } = stato
    sopra.replaceChildren()
    if (chi.id !== 'proprietario') sopra.append(avviso(`Guardi come ${chi.nome} (${nomeRuolo(chi.ruolo)})${capo ? '.' : ': i ruoli e gli accessi li cambia solo il proprietario.'}`))
    const carte = [
      gruppo('In Mirion', 'persone', [...fisse.map(p => [p, { fissa: true }]), ...contatti.filter(c => IN_MIRION.includes(c.ruolo)).map(c => [c])],
        'Entrano nella Mirion. Il socio vede tutto, conti compresi; il fondatore di Fit solo Fit e Trainer; i collaboratori solo quello che gli dai.'),
      gruppo('Nei prodotti', 'prodotti', contatti.filter(c => NEI_PRODOTTI.includes(c.ruolo)).map(c => [c]),
        'Tester e clienti: non entrano in Mirion, solo nei prodotti che gli dai.'),
      gruppo('Opportunità', 'freccia', contatti.filter(c => c.ruolo === 'opportunita').map(c => [c]),
        'Contatti da seguire: non entrano da nessuna parte finché non li passi a tester o cliente.')
    ]
    if (capo) carte.push(cartaNuovo())
    if (stato.nomi) carte.push(cartaNomi())
    carte.push(await cartaAlpha())
    g.replaceChildren(...carte)
  }
  await disegna()
}
