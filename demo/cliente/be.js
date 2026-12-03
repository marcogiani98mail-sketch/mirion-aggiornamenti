// L'app della cliente di un salone o centro estetico (3-12-2026): il salone inventato della demo, Atelier Bellezza, con Elena, Marta
// e Chiara. La cliente (Laura) prenota da sola, sposta o annulla, riceve il promemoria, ha la tessera punti. Niente dati sanitari:
// solo preferenze. I prezzi sono quelli inventati del salone.
export default {
  k: 'be', attivita: 'Atelier Bellezza', sotto: 'Prenota il tuo appuntamento', icona: 'forbici', colori: ['#c2477f', '#e0869b'],
  titolo: 'L\'app della cliente del salone',
  spiega: 'La cliente prenota da sola a qualunque ora, sceglie chi e quando, riceve il promemoria, sposta o annulla senza telefonare e accumula i punti della tessera.',
  inizio: () => ({ serv: 'colore', con: 'Elena', g: 2, ora: null, app: [{ id: 'a0', serv: 'Manicure semipermanente', con: 'Chiara', g: 9, ora: '17:30' }], punti: 7, pref: { caffe: true, prodotti: false } }),
  notifiche: () => [{ t: 'Ci manchi!', s: 'Sono passate 6 settimane dal tuo ultimo colore. Prenota quando vuoi.', quando: 'lunedì' }],
  ciao: () => 'Ciao Laura, cosa ti facciamo questa volta?',
  guida: [
    { scheda: 'prenota', t: 'Prenota da sola', d: 'La cliente sceglie servizio, chi e quando, anche di sera o la domenica. Gli orari occupati non si vedono.', fai: 'Scegliete un orario e toccate «Prenota».' },
    { scheda: 'app', t: 'I suoi appuntamenti', d: 'Il promemoria parte da solo il giorno prima. Se non può venire, sposta o annulla senza telefonare.', fai: 'Toccate «Sposta» su un appuntamento.' },
    { scheda: 'app', t: 'Le preferenze', d: 'Il caffè, l\'ultimo colore: chi la segue lo vede, così non le deve ripetere.' },
    { scheda: 'tessera', t: 'La tessera punti', d: 'Punti, promozioni del mese e la recensione su Google, tutto nella stessa app.' }
  ],
  schede: [
    { id: 'prenota', nome: 'Prenota', icona: 'calendar-plus', vista: prenota },
    { id: 'app', nome: 'I miei', icona: 'calendar-dots', punto: S => S.app.length || null, vista: appuntamenti },
    { id: 'tessera', nome: 'Tessera', icona: 'stella', vista: tessera }
  ]
}

const SERVIZI = [['piega', 'Piega', 45, 28], ['taglio', 'Taglio e piega', 60, 42], ['colore', 'Colore e piega', 90, 65], ['meches', 'Meches e piega', 120, 95], ['viso', 'Pulizia del viso', 60, 50], ['mani', 'Manicure semipermanente', 45, 30]]
const CHI = { piega: ['Elena', 'Marta'], taglio: ['Elena', 'Marta'], colore: ['Elena', 'Marta'], meches: ['Elena'], viso: ['Chiara'], mani: ['Chiara'] }
const ORE = ['9:00', '10:00', '11:30', '14:30', '16:00', '17:30']
// gli orari già presi, fissi per giorno e persona, così la demo è sempre uguale
const preso = (g, con, o) => ((g * 7 + con.length * 3 + ORE.indexOf(o) * 5) % 4) === 0

function prenota (X) {
  const { h, S, riq, evid } = X; const s = S()
  const sv = SERVIZI.find(x => x[0] === s.serv)
  const chi = CHI[s.serv]; const con = chi.includes(s.con) ? s.con : chi[0]
  return [
    riq('1. Il servizio', 'forbici', h('div', {}, SERVIZI.map(([k, t, min, e]) => X.voce('forbici', t, `${min} minuti · ${X.euro(e)}`,
      h('button', { class: 'chip', type: 'button', 'aria-pressed': String(s.serv === k), onclick: () => X.cambia(z => { z.serv = k; z.ora = null }) }, s.serv === k ? 'Scelto' : 'Scegli'))))),
    riq('2. Con chi', 'users-three', X.scelte([...chi, 'Chi è libera'].map(c => [c, c]), s.con === 'Chi è libera' ? 'Chi è libera' : con, id => X.cambia(z => { z.con = id; z.ora = null }))),
    riq('3. Quando', 'calendar-dots',
      X.scelte([1, 2, 3, 4, 5, 6].map(g => { const [a, b] = X.giornoBreve(g); return [g, a, b] }), s.g, id => X.cambia(z => { z.g = id; z.ora = null }), { scorre: true }),
      h('div', { class: 'chips' }, ORE.map(o => { const p = preso(s.g, con, o)
        return h('button', { class: 'chip', type: 'button', disabled: p || null, 'aria-pressed': String(s.ora === o), onclick: () => X.cambia(z => { z.ora = o }) }, o) }))),
    evid(null, null, h('div', { class: 'riga spazio' }, h('div', {}, h('b', {}, sv[1]), h('div', { class: 'piccolo' }, s.ora ? `${X.giorno(s.g)} alle ${s.ora} con ${con}` : 'Scegli un orario')), h('b', { class: 'grande', style: { fontSize: '20px' } }, X.euro(sv[3]))),
      h('button', { class: 'bot pieno', type: 'button', disabled: !s.ora || null, onclick: () => {
        X.cambia(z => { z.app.unshift({ id: 'a' + Date.now(), serv: sv[1], con, g: z.g, ora: z.ora }); z.scheda = 'app'; z.ora = null })
        X.avviso('Prenotato! Ti ricordiamo il giorno prima.')
        X.aGestionale(`Laura Rinaldi ha prenotato dall'app: ${sv[1].toLowerCase()} ${X.giorno(s.g)} alle ${s.ora} con ${con}. È già nell'agenda.`, 'Agenda')
        X.notifica(X.A, `Promemoria: ${sv[1].toLowerCase()} ${X.giorno(s.g)} alle ${s.ora} con ${con}. Rispondi 1 per confermare.`, 2400)
      } }, X.ic('check'), 'Prenota'))
  ]
}
function appuntamenti (X) {
  const { h, S, riq, pill } = X; const s = S()
  return [
    riq('I tuoi appuntamenti', 'calendar-dots', s.app.length ? s.app.map(a => h('div', { class: 'voce' }, h('span', { class: 'tondo' }, X.ic('forbici')),
      h('div', {}, h('b', {}, a.serv), h('small', {}, `${X.giorno(a.g)} alle ${a.ora} con ${a.con}`), h('small', {}, 'Promemoria il giorno prima, su WhatsApp')),
      h('div', { class: 'chips', style: { flexDirection: 'column' } },
        h('button', { class: 'chip', type: 'button', onclick: () => sposta(X, a) }, 'Sposta'),
        h('button', { class: 'chip', type: 'button', onclick: () => { X.cambia(z => { z.app = z.app.filter(x => x.id !== a.id) }); X.avviso('Appuntamento annullato. Grazie di avercelo detto!')
          X.aGestionale(`Laura Rinaldi ha annullato ${a.serv.toLowerCase()} di ${X.giorno(a.g)} alle ${a.ora}: l'orario torna libero e Mirion avvisa chi era in attesa.`, 'Agenda') } }, 'Annulla'))))
      : h('p', { class: 'piccolo' }, 'Nessun appuntamento. Prenota dalla prima scheda.')),
    riq('Le tue preferenze', 'sparkle', h('p', { class: 'piccolo' }, 'Le vede chi ti segue, così non le devi ripetere.'),
      X.voce('caffe', 'Caffè all\'arrivo', 'Macchiato, senza zucchero', pill(s.pref.caffe ? 'ok' : '', s.pref.caffe ? 'Sì' : 'No')),
      X.voce('forbici', 'Ultimo colore', 'Castano 5.3, con Elena, 6 settimane fa'),
      X.voce('stella', 'Consigli sui prodotti', 'Solo se li chiedo', pill(s.pref.prodotti ? 'ok' : '', s.pref.prodotti ? 'Sì' : 'No')))
  ]
}
function sposta (X, a) {
  X.foglio('Sposta l\'appuntamento', X.h('p', { class: 'piccolo' }, `${a.serv} con ${a.con}. Scegli un altro orario libero.`),
    X.h('div', { class: 'chips' }, [[a.g + 1, '10:00'], [a.g + 1, '16:00'], [a.g + 2, '11:30']].map(([g, o]) => X.h('button', { class: 'chip', type: 'button', onclick: () => {
      X.chiudi(); X.cambia(z => { const x = z.app.find(y => y.id === a.id); if (x) { x.g = g; x.ora = o } }); X.avviso(`Spostato a ${X.giorno(g)} alle ${o}.`)
      X.aGestionale(`Laura Rinaldi ha spostato ${a.serv.toLowerCase()} a ${X.giorno(g)} alle ${o}. L'agenda si è aggiornata da sola.`, 'Agenda') } }, `${X.giorno(g)} ${o}`))))
}
function tessera (X) {
  const { h, S, evid, riq } = X; const s = S()
  return [
    evid('La tua tessera', 'stella', h('div', { class: 'riga spazio' }, h('b', { class: 'grande' }, `${s.punti} su 10`), X.pill('', 'Laura Rinaldi')),
      h('div', { class: 'barretta' }, h('i', { style: { width: s.punti * 10 + '%' } })),
      h('p', { class: 'piccolo' }, `Ancora ${10 - s.punti} appuntamenti e la piega te la regaliamo noi.`)),
    X.qr('atelier-laura'),
    riq('Per te questo mese', 'regalo', X.voce('regalo', 'Trattamento ristrutturante', 'Con il colore, a metà prezzo fino a fine mese'), X.voce('stella', 'Porta un\'amica', 'Un trattamento in regalo a tutte e due')),
    riq('Lascia una recensione', 'stella', h('p', { class: 'piccolo' }, 'Ti è piaciuto l\'ultimo appuntamento? Ci aiuti tantissimo.'),
      X.bot('Scrivi su Google', 'arrow-square-out', () => { X.avviso('Nella vera app si apre la pagina Google del salone.'); X.aGestionale('Laura Rinaldi ha aperto la recensione su Google dall\'app.', 'Recensioni') }, 'bordo pieno'))
  ]
}
