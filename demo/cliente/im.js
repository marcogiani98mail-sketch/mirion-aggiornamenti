// L'app di chi cerca casa con un'agenzia immobiliare (3-12-2026, Marco: «e anche qella degli immobiliare»). Agenzia inventata,
// «Immobiliare del Canavese», con gli stessi immobili e gli stessi agenti della demo per le agenzie (dati.js). Il cliente (Chiara
// Bonino) cerca casa, salva i preferiti, riceve l'avviso quando un prezzo scende, prenota la visita e chiede la valutazione della sua.
export default {
  k: 'im', attivita: 'Immobiliare del Canavese', sotto: 'Cerca casa con noi', icona: 'house', colori: ['#ebacff', '#ffa364'],
  titolo: 'L\'app di chi cerca casa con voi',
  spiega: 'Il cliente cerca fra i vostri immobili, salva i preferiti, riceve l\'avviso quando un prezzo scende, prenota la visita in agenda e chiede la valutazione della sua casa.',
  inizio: () => ({ tipo: 'vendita', salvati: ['i1'], visite: [], ribasso: false, valuta: false, aperto: null }),
  notifiche: () => [{ t: 'Nuovo immobile per te', s: 'Trilocale con balcone a Strambino, 129.000 €: corrisponde alla tua ricerca.', quando: 'stamattina' }],
  ciao: () => 'Ciao Chiara, ci sono 2 case nuove per la tua ricerca.',
  guida: [
    { scheda: 'cerca', t: 'Cercare casa', d: 'Il cliente vede i vostri immobili con foto, prezzo e metri quadri, filtrati per vendita o affitto.', fai: 'Toccate «Affitto» e poi di nuovo «Vendita».' },
    { scheda: 'cerca', t: 'I preferiti', d: 'Con la stella salva le case che gli piacciono. A voi arriva chi ha salvato cosa: sapete chi richiamare.', fai: 'Toccate «Salva» su una casa.' },
    { scheda: 'salvate', t: 'Il prezzo è sceso', d: 'Quando abbassate un prezzo, chi aveva salvato la casa riceve l\'avviso da solo.', fai: 'Toccate «Simula: il prezzo scende».' },
    { scheda: 'cerca', t: 'Prenotare la visita', d: 'Il cliente sceglie il giorno e l\'ora fra quelli liberi dell\'agente: la visita entra nella vostra agenda.', fai: 'Toccate «Visita» su una casa e scegliete un orario.' },
    { scheda: 'valuta', t: 'La valutazione della sua casa', d: 'Chi deve vendere chiede la valutazione dall\'app: per voi è un nuovo incarico possibile.', fai: 'Toccate «Chiedi la valutazione».' }
  ],
  schede: [
    { id: 'cerca', nome: 'Cerca', icona: 'magnifying-glass', vista: cerca },
    { id: 'salvate', nome: 'Salvate', icona: 'stella', punto: S => S.salvati.length || null, vista: salvate },
    { id: 'visite', nome: 'Visite', icona: 'calendar-dots', punto: S => S.visite.length || null, vista: visite },
    { id: 'valuta', nome: 'Vendi', icona: 'grafico', vista: valuta }
  ]
}

// gli stessi immobili inventati della demo per le agenzie (dati.js), con l'agente che li segue
const CASE = [
  ['i1', 'Quattro locali in centro storico', 'Ivrea', 'vendita', 289000, 140, 4, 'Davide Rosso'],
  ['i7', 'Trilocale con balcone', 'Strambino', 'vendita', 129000, 85, 3, 'Marta Gili'],
  ['i12', 'Villetta a schiera con box', 'Bollengo', 'vendita', 199000, 120, 4, 'Davide Rosso'],
  ['i4', 'Casa semindipendente con cortile', 'Pavone Canavese', 'vendita', 229000, 150, 5, 'Luca Bertot'],
  ['i3', 'Villa con giardino e piscina', 'Banchette', 'vendita', 545000, 260, 7, 'Elena Ferraris'],
  ['i8', 'Bilocale arredato vicino alla stazione', 'Ivrea', 'affitto', 650, 60, 2, 'Marta Gili'],
  ['i9', 'Ufficio in palazzina di pregio', 'Ivrea', 'affitto', 1100, 120, 4, 'Luca Bertot']
]
const prezzo = (X, c, s) => c[3] === 'affitto' ? X.euro(c[4]) + ' al mese' : X.euro(c[0] === 'i1' && s.ribasso ? 274000 : c[4])

function scheda (X, c) {
  const { h, S } = X; const s = S(); const salvata = s.salvati.includes(c[0]); const vista = s.visite.find(v => v.id === c[0])
  return h('div', { class: 'voce' }, h('span', { class: 'tondo' }, X.ic('house')),
    h('div', {}, h('b', {}, c[1]), h('small', {}, `${c[2]} · ${c[5]} mq · ${c[6]} locali`), h('small', {}, prezzo(X, c, s) + (c[0] === 'i1' && s.ribasso ? ' · prezzo sceso' : ''))),
    h('div', { class: 'chips', style: { flexDirection: 'column' } },
      h('button', { class: 'chip', type: 'button', 'aria-pressed': String(salvata), onclick: () => {
        X.cambia(z => { z.salvati = salvata ? z.salvati.filter(x => x !== c[0]) : [...z.salvati, c[0]] })
        if (!salvata) { X.avviso('Salvata fra le tue case.'); X.aGestionale(`Chiara Bonino ha salvato «${c[1]}» (${c[2]}) fra i preferiti: è una cliente calda per ${c[7]}.`, 'Clienti') }
      } }, salvata ? 'Salvata' : 'Salva'),
      vista ? X.pill('ok', 'Visita') : h('button', { class: 'chip', type: 'button', onclick: () => visita(X, c) }, 'Visita')))
}
function cerca (X) {
  const { h, S, riq } = X; const s = S()
  const lista = CASE.filter(c => c[3] === s.tipo)
  return [
    X.scelte([['vendita', 'Vendita'], ['affitto', 'Affitto']], s.tipo, id => X.cambia(z => { z.tipo = id })),
    riq(`${lista.length} immobili in ${s.tipo}`, 'magnifying-glass', lista.map(c => scheda(X, c)),
      h('p', { class: 'piccolo' }, 'Immobili e prezzi inventati per la demo: nella vera app ci sono i vostri, presi dal gestionale.'))
  ]
}
function visita (X, c) {
  const { h } = X
  const ORARI = [[1, '17:30'], [2, '12:30'], [3, '18:00'], [5, '10:00']]
  X.foglio('Prenota la visita', h('p', { class: 'piccolo' }, `${c[1]}, ${c[2]}. Vi accompagna ${c[7]}. Scegliete un orario libero.`),
    h('div', { class: 'chips' }, ORARI.map(([g, o]) => h('button', { class: 'chip', type: 'button', onclick: () => {
      X.chiudi(); X.cambia(z => { z.visite.push({ id: c[0], t: c[1], dove: c[2], g, o, con: c[7] }) }); X.avviso(`Visita prenotata ${X.giorno(g)} alle ${o}.`)
      X.aGestionale(`Chiara Bonino ha prenotato la visita di «${c[1]}» (${c[2]}) ${X.giorno(g)} alle ${o}: è già nell'agenda di ${c[7]}.`, 'Visite')
      X.notifica(X.A, `Promemoria: visita ${X.giorno(g)} alle ${o} con ${c[7]}. Rispondi 1 per confermare.`, 2400)
    } }, `${X.giorno(g)} ${o}`))))
}
function salvate (X) {
  const { h, S, riq, evid } = X; const s = S()
  const mie = CASE.filter(c => s.salvati.includes(c[0]))
  return [
    s.salvati.includes('i1') && !s.ribasso ? evid('Avvisi sui prezzi', 'bell', h('p', { class: 'piccolo' }, 'Quando l\'agenzia abbassa il prezzo di una casa salvata, l\'avviso arriva da solo.'),
      X.bot('Simula: il prezzo scende', 'bell', () => { X.cambia(z => { z.ribasso = true }); X.notifica(X.A, 'Il quattro locali in centro a Ivrea è sceso a 274.000 € (prima 289.000 €).', 300)
        X.aGestionale('Prezzo del quattro locali in centro (IV-118) abbassato a 274.000 €: Mirion ha avvisato i 31 clienti che l\'avevano salvato, Chiara Bonino compresa.', 'Immobili') }, 'bordo pieno')) : null,
    riq('Le tue case salvate', 'stella', mie.length ? mie.map(c => scheda(X, c)) : h('p', { class: 'piccolo' }, 'Nessuna casa salvata. Toccate «Salva» nella ricerca.'))
  ]
}
function visite (X) {
  const { h, S, riq } = X; const s = S()
  return [
    riq('Le tue visite', 'calendar-dots', s.visite.length ? s.visite.map(v => X.voce('calendar-dots', v.t, `${X.giorno(v.g)} alle ${v.o} · ${v.dove} · con ${v.con}`, X.pill('ok', 'Confermata')))
      : h('p', { class: 'piccolo' }, 'Nessuna visita. Toccate «Visita» su una casa nella ricerca.')),
    riq('Prima della visita', 'check-square', X.voce('documento', 'La scheda dell\'immobile', 'Planimetria, classe energetica e spese, già nell\'app'), X.voce('euro', 'Quanto posso spendere?', 'Il calcolo della rata lo facciamo insieme, senza impegno'))
  ]
}
function valuta (X) {
  const { h, S, riq, evid } = X; const s = S()
  if (s.valuta) return evid('Valutazione chiesta', 'grafico', h('p', {}, `Elena Ferraris vi chiama entro domani per fissare il sopralluogo. La valutazione è senza impegno.`), X.pill('ok', 'Ricevuta'))
  return [
    riq('Quanto vale la vostra casa?', 'grafico', h('p', { class: 'piccolo' }, 'Raccontateci la casa: vi diamo una stima dopo il sopralluogo, senza impegno.'),
      h('label', { class: 'campo' }, 'Dove', h('input', { class: 'casella', value: 'Ivrea, zona San Lorenzo', 'aria-label': 'Dove' })),
      h('label', { class: 'campo' }, 'Com\'è', h('input', { class: 'casella', value: 'Trilocale, 90 mq, 3° piano senza ascensore', 'aria-label': 'Com\'è' })),
      X.bot('Aggiungi foto', 'foto', () => X.avviso('Nella vera app si apre la fotocamera.'), 'chiaro pieno'),
      X.bot('Chiedi la valutazione', 'paper-plane-right', () => { X.cambia(z => { z.valuta = true }); X.avviso('Richiesta mandata. Vi chiamiamo entro domani.')
        X.aGestionale('Chiara Bonino chiede la valutazione della sua casa (Ivrea, trilocale 90 mq): possibile nuovo incarico, assegnata a Elena Ferraris.', 'Valutazioni') }, 'pieno'))
  ]
}
