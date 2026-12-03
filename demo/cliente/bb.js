// L'app dell'ospite di un B&B (3-12-2026): la struttura inventata della demo, Ca' del Glicine. L'ospite (Jan Novak, camera Lavanda,
// arriva oggi alle 18 come nella demo del gestionale) fa il check-in online, riceve il codice della cassetta, legge la guida della
// casa, chiede cose in più e scrive all'host. Niente dati veri: il documento è finto e non va da nessuna parte.
export default {
  k: 'bb', attivita: 'Ca\' del Glicine', sotto: 'Il vostro soggiorno', icona: 'letto', colori: ['#6b55c9', '#b56fd0'],
  titolo: 'L\'app dell\'ospite',
  spiega: 'Check-in online prima di arrivare, il codice della cassetta il giorno dell\'arrivo, la guida della casa, le richieste e i messaggi all\'host. Nella lingua dell\'ospite.',
  inizio: () => ({ checkin: false, lingua: 'it', extra: {}, msg: [
    { t: 'Ciao Jan, ti aspettiamo oggi! Il check-in è dalle 15 alle 20. Fai il check-in online qui nell\'app: così all\'arrivo ricevi subito il codice della cassetta.', quando: '9:02' }
  ] }),
  notifiche: () => [{ t: 'Prenotazione confermata', s: 'Camera Lavanda, 2 notti. Fai il check-in online prima di arrivare.', quando: 'ieri' }],
  ciao: () => 'Ciao Jan, ti aspettiamo oggi dalle 15 alle 20.',
  guida: [
    { scheda: 'soggiorno', t: 'Il soggiorno in una pagina', d: 'L\'ospite vede camera, date e orari del check-in, con il nome della vostra struttura.' },
    { scheda: 'soggiorno', t: 'Check-in online', d: 'Prima di arrivare l\'ospite mette i dati del documento. A voi arriva la schedina pronta per Alloggiati Web.', fai: 'Toccate «Fai il check-in online» e confermate.' },
    { scheda: 'soggiorno', t: 'Il codice della cassetta', d: 'Fatto il check-in, compare il codice. Niente attese, anche se arriva tardi.' },
    { scheda: 'casa', t: 'La guida della casa', d: 'Wi-Fi, colazione, check-out, raccolta differenziata e i vostri consigli: le domande di sempre, già risposte.' },
    { scheda: 'extra', t: 'Le richieste in più', d: 'Check-out tardi, colazione in camera, biciclette: l\'ospite chiede, voi confermate. Anche la tassa di soggiorno.', fai: 'Toccate «Chiedi» su una richiesta.' },
    { scheda: 'msg', t: 'I messaggi', d: 'Le domande più comuni hanno la risposta automatica, nella lingua dell\'ospite. Le altre arrivano a voi.', fai: 'Toccate «C\'è il parcheggio?».' }
  ],
  schede: [
    { id: 'soggiorno', nome: 'Soggiorno', icona: 'house', punto: S => S.checkin ? null : 1, vista: soggiorno },
    { id: 'casa', nome: 'La casa', icona: 'book-open-text', vista: casa },
    { id: 'extra', nome: 'Richieste', icona: 'plus', vista: extra },
    { id: 'msg', nome: 'Messaggi', icona: 'chat', vista: messaggi }
  ]
}

const LINGUE = [['it', 'Italiano'], ['en', 'English'], ['de', 'Deutsch'], ['fr', 'Français']]

function soggiorno (X) {
  const { h, S, riq, evid, voce, pill, bot, giorno } = X; const s = S()
  return [
    evid('Camera Lavanda', 'letto',
      h('div', { class: 'fila' }, h('div', {}, h('b', {}, giorno(0)), h('span', {}, 'arrivo, 15-20')), h('div', {}, h('b', {}, '2'), h('span', {}, 'notti')), h('div', {}, h('b', {}, giorno(2)), h('span', {}, 'partenza, entro le 10'))),
      h('p', { class: 'piccolo' }, '1 adulto · prenotata su Booking · colazione inclusa')),
    s.checkin
      ? evid('Il codice della cassetta', 'chiave', h('div', { class: 'codice' }, '4 7 1 9'), h('p', { class: 'piccolo' }, 'La cassetta è a destra del portone, sotto il glicine. Dentro trovi le chiavi della camera e del portone.'), pill('ok', 'Check-in fatto'))
      : evid('Check-in online', 'documento', h('p', {}, 'Servono il documento e 2 minuti. Lo chiede la legge italiana per tutti gli ospiti. Poi ricevi il codice della cassetta.'),
        bot('Fai il check-in online', 'arrow-right', () => checkin(X), 'pieno')),
    riq('Come arrivare', 'mappa', voce('mappa', 'Via dei Glicini 12', 'Parcheggio gratuito nel cortile, posto 3'), voce('auto', 'In auto', 'Dall\'uscita dell\'autostrada, 10 minuti'),
      bot('Apri in Maps', 'arrow-square-out', () => X.avviso('Nella vera app si apre Google Maps con la strada.'), 'bordo pieno')),
    riq('Lingua dell\'app', 'chat', h('p', { class: 'piccolo' }, 'L\'app e i messaggi dell\'host arrivano nella lingua dell\'ospite.'),
      X.scelte(LINGUE, s.lingua, id => X.cambia(z => { z.lingua = id; X.avviso(id === 'it' ? 'Lingua: italiano.' : 'Nella vera app ora tutto sarebbe in ' + LINGUE.find(l => l[0] === id)[1] + '.') })))
  ]
}
function checkin (X) {
  const { h } = X
  const nome = h('input', { class: 'casella', value: 'Jan Novak', 'aria-label': 'Nome e cognome' })
  const doc = h('input', { class: 'casella', value: 'Passaporto · CZ1234567 (finto)', 'aria-label': 'Documento' })
  const nasc = h('input', { class: 'casella', value: '14/03/1990 · Brno', 'aria-label': 'Nascita' })
  X.foglio('Check-in online',
    h('p', { class: 'piccolo' }, 'Dati finti della demo: nella vera app si fotografa il documento e i campi si compilano da soli.'),
    h('label', { class: 'campo' }, 'Nome e cognome', nome), h('label', { class: 'campo' }, 'Documento', doc), h('label', { class: 'campo' }, 'Data e luogo di nascita', nasc),
    X.bot('Fotografa il documento', 'foto', () => X.avviso('Nella vera app si apre la fotocamera.'), 'chiaro pieno'),
    X.bot('Conferma il check-in', 'check', () => { X.chiudi(); X.cambia(s => { s.checkin = true }); X.avviso('Check-in fatto. Ecco il codice della cassetta.')
      X.aGestionale('Jan Novak ha fatto il check-in online: schedina per Alloggiati Web pronta da controllare.', 'Prenotazioni')
      X.notifica(X.A, 'Grazie Jan! Il codice della cassetta è nell\'app. Buon viaggio.') }, 'pieno'),
    h('p', { class: 'piccolo' }, 'I dati servono solo per la schedina della Questura e si cancellano quando non servono più.'))
}
function casa (X) {
  const { voce, riq, h } = X
  return [
    riq('Wi-Fi', 'wifi', voce('wifi', 'Glicine-Ospiti', 'Password: lavanda2026', X.bot('Copia', null, () => X.avviso('Password copiata.'), 'chiaro'))),
    riq('In casa', 'house',
      voce('caffe', 'Colazione', 'Dalle 8 alle 10, in sala. Dolci fatti in casa, anche senza glutine se ce lo dite.'),
      voce('chiave', 'Check-out', 'Entro le 10. Lasciate le chiavi nella cassetta.'),
      voce('regalo', 'Raccolta differenziata', 'I bidoni sono in cortile. Carta il martedì, plastica il venerdì.'),
      voce('telefono', 'Per un\'urgenza', 'Chiamate Giulia, sempre raggiungibile')),
    riq('I consigli di Giulia', 'stella',
      voce('caffe', 'Osteria del Ponte', 'Cucina del posto, 5 minuti a piedi. Meglio prenotare.'),
      voce('mappa', 'Il giro del lago', 'Passeggiata facile, 1 ora. Bella al tramonto.'),
      voce('mappa', 'Il mercato del sabato', 'In piazza, la mattina.'),
      h('p', { class: 'piccolo' }, 'Posti inventati per la demo: nella vera app ci sono quelli che consigliate voi.'))
  ]
}
const EXTRA = [['tardi', 'Check-out alle 12', 'caffe', 'Se la camera è libera, senza costo.', 0], ['colaz', 'Colazione in camera', 'caffe', '8 € a persona', 8], ['bici', 'Due biciclette per un giorno', 'auto', '15 € al giorno', 15], ['navetta', 'Navetta dalla stazione', 'auto', '20 € a tratta', 20]]
function extra (X) {
  const { h, S, riq, voce, pill } = X; const s = S()
  return [
    riq('Chiedete qualcosa in più', 'plus', h('p', { class: 'piccolo' }, 'La richiesta arriva all\'host, che la conferma nell\'app.'),
      EXTRA.map(([k, t, i, sotto]) => voce(i, t, sotto, s.extra[k] ? pill(s.extra[k] === 'ok' ? 'ok' : 'att', s.extra[k] === 'ok' ? 'Confermato' : 'Richiesto')
        : X.bot('Chiedi', null, () => { X.cambia(z => { z.extra[k] = 'chiesto' }); X.avviso('Richiesta mandata a ' + X.A + '.')
          X.aGestionale(`Jan Novak (Lavanda) chiede: ${t.toLowerCase()}.`, 'Oggi')
          setTimeout(() => { X.cambia(z => { z.extra[k] = 'ok' }) }, 2600); X.notifica(X.A, `Confermato: ${t.toLowerCase()}.`, 2600) }, 'chiaro')))),
    riq('Tassa di soggiorno', 'euro', voce('euro', '2 notti × 1,50 €', 'Si paga all\'arrivo o qui con la carta', h('b', {}, X.euro(3))),
      X.bot('Paga con la carta', 'euro', () => X.avviso('Demo: nella vera app si paga con Stripe o con il link della banca.'), 'bordo pieno'))
  ]
}
function messaggi (X) {
  const { S } = X; const s = S()
  const RISPOSTE = [
    [/parchegg/i, 'Sì, il parcheggio è gratuito nel cortile: posto 3, il cancello è aperto fino alle 22.'],
    [/(arriv|tardi|ora)/i, 'Nessun problema: con il codice della cassetta puoi entrare anche dopo le 20. Scrivici quando parti.'],
    [/(colazion)/i, 'La colazione è dalle 8 alle 10. Se ti serve senza glutine o senza lattosio, scrivilo qui.'],
    [/./, 'Grazie del messaggio! Giulia ti risponde a breve.']
  ]
  return X.riq('Giulia, ' + X.A, 'chat', ...X.chat(s.msg, t => {
    X.cambia(z => { z.msg.push({ t, mio: true, quando: X.ora() }) })
    X.aGestionale(`Messaggio di Jan Novak: «${t}». Risposta automatica mandata, nella sua lingua.`, 'Messaggi')
    setTimeout(() => X.cambia(z => { z.msg.push({ t: RISPOSTE.find(([r]) => r.test(t))[1], auto: true, quando: X.ora() }) }), 1200)
  }, ['C\'è il parcheggio?', 'Arrivo alle 21', 'Colazione senza glutine?']))
}
