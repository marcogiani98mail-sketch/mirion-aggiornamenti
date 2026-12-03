// L'app dell'ospite di una casa su Airbnb (3-12-2026, Marco: «non ci sono gli airbnb»). Casa inventata: «Casa sul Lago», un
// bilocale di Paola. Niente reception: l'ospite (Sophie, 2 adulti, 3 notti) fa il check-in online, riceve il codice della serratura,
// legge il manuale della casa e prima di partire spunta le cose da fare; a Paola e a chi pulisce arriva l'avviso. Dati inventati.
export default {
  k: 'ab', attivita: 'Casa sul Lago', sotto: 'Il vostro soggiorno su Airbnb', icona: 'chiave', colori: ['#ebacff', '#ffa364'],
  titolo: 'L\'app dell\'ospite su Airbnb',
  spiega: 'Per le case senza reception: check-in online, codice della serratura che si attiva il giorno dell\'arrivo, manuale della casa e le cose da fare prima di partire. A voi e a chi pulisce arriva l\'avviso.',
  inizio: () => ({ checkin: false, aperta: false, partenza: {}, finito: false, msg: [
    { t: 'Bonjour Sophie! Benvenuti a Casa sul Lago. Fate il check-in online qui: il giorno dell\'arrivo, dalle 16, ricevete il codice della porta.', quando: '10:15' }
  ] }),
  notifiche: () => [{ t: 'Prenotazione Airbnb confermata', s: '3 notti, 2 adulti. Fate il check-in online prima di arrivare.', quando: 'lunedì' }],
  ciao: () => 'Ciao Sophie, la casa è pronta per voi da oggi alle 16.',
  guida: [
    { scheda: 'soggiorno', t: 'Una casa senza reception', d: 'L\'ospite trova tutto nell\'app: date, indirizzo, come entrare. Voi non dovete esserci.' },
    { scheda: 'soggiorno', t: 'Check-in online', d: 'L\'ospite mette i dati del documento prima di arrivare. A voi arriva la schedina pronta per Alloggiati Web.', fai: 'Toccate «Fai il check-in online» e confermate.' },
    { scheda: 'soggiorno', t: 'Il codice della porta', d: 'Fatto il check-in, il codice si attiva dalle 16 del giorno d\'arrivo e scade alla partenza.', fai: 'Toccate «Apri la porta».' },
    { scheda: 'casa', t: 'Il manuale della casa', d: 'Wi-Fi, riscaldamento, lavatrice, regole: le domande delle 23 hanno già la risposta.' },
    { scheda: 'partenza', t: 'Prima di partire', d: 'L\'ospite spunta le cose da fare. Quando ha finito, a voi e a chi pulisce arriva l\'avviso: la pulizia può partire.', fai: 'Spuntate le caselle e toccate «Ho finito, parto».' },
    { scheda: 'msg', t: 'I messaggi', d: 'Le domande più comuni hanno la risposta automatica, nella lingua dell\'ospite.', fai: 'Toccate «Dove parcheggio?».' }
  ],
  schede: [
    { id: 'soggiorno', nome: 'Soggiorno', icona: 'house', punto: S => S.checkin ? null : 1, vista: soggiorno },
    { id: 'casa', nome: 'La casa', icona: 'book-open-text', vista: casa },
    { id: 'partenza', nome: 'Partenza', icona: 'check-square', vista: partenza },
    { id: 'msg', nome: 'Messaggi', icona: 'chat', vista: messaggi }
  ]
}

function soggiorno (X) {
  const { h, S, riq, evid, voce, pill, bot, giorno } = X; const s = S()
  return [
    evid('Bilocale con vista lago', 'chiave',
      h('div', { class: 'fila' }, h('div', {}, h('b', {}, giorno(0)), h('span', {}, 'arrivo dalle 16')), h('div', {}, h('b', {}, '3'), h('span', {}, 'notti')), h('div', {}, h('b', {}, giorno(3)), h('span', {}, 'partenza entro le 10'))),
      h('p', { class: 'piccolo' }, '2 adulti · prenotata su Airbnb · Paola è la vostra host')),
    s.checkin
      ? evid('Il codice della porta', 'chiave', h('div', { class: 'codice' }, '2 8 0 5 #'),
          h('p', { class: 'piccolo' }, `Valido da ${giorno(0)} alle 16 a ${giorno(3)} alle 10. Serratura digitale sul portoncino verde.`),
          s.aperta ? pill('ok', 'Porta aperta alle ' + X.ora()) : bot('Apri la porta', 'lock-open', () => { X.cambia(z => { z.aperta = true }); X.avviso('Porta aperta. Benvenuti!')
            X.aGestionale('Sophie Martin è entrata a Casa sul Lago (serratura digitale). Messaggio di benvenuto mandato.', 'Arrivi') }, 'pieno'))
      : evid('Check-in online', 'documento', h('p', {}, 'Servono i documenti dei 2 ospiti e 2 minuti. Poi il codice della porta si attiva il giorno dell\'arrivo.'),
          bot('Fai il check-in online', 'arrow-right', () => checkin(X), 'pieno')),
    riq('Come arrivare', 'mappa', voce('mappa', 'Via del Lago 8, interno 2', 'Portoncino verde, primo piano'), voce('auto', 'Parcheggio', 'Gratuito lungo la strada, oppure il parcheggio del lido a 200 m'),
      bot('Apri in Maps', 'arrow-square-out', () => X.avviso('Nella vera app si apre Google Maps con la strada.'), 'bordo pieno'))
  ]
}
function checkin (X) {
  const { h } = X
  X.foglio('Check-in online', h('p', { class: 'piccolo' }, 'Dati finti della demo: nella vera app si fotografano i documenti e i campi si compilano da soli.'),
    h('label', { class: 'campo' }, 'Ospite 1', h('input', { class: 'casella', value: 'Sophie Martin · carta d\'identità FR (finta)', 'aria-label': 'Ospite 1' })),
    h('label', { class: 'campo' }, 'Ospite 2', h('input', { class: 'casella', value: 'Luc Martin · carta d\'identità FR (finta)', 'aria-label': 'Ospite 2' })),
    X.bot('Fotografa i documenti', 'foto', () => X.avviso('Nella vera app si apre la fotocamera.'), 'chiaro pieno'),
    X.bot('Conferma il check-in', 'check', () => { X.chiudi(); X.cambia(z => { z.checkin = true }); X.avviso('Check-in fatto. Ecco il codice della porta.')
      X.aGestionale('Sophie e Luc Martin hanno fatto il check-in online per Casa sul Lago: schedine pronte da controllare.', 'Check-in') }, 'pieno'),
    h('p', { class: 'piccolo' }, 'I dati servono solo per le schedine della Questura e si cancellano quando non servono più.'))
}
function casa (X) {
  const { voce, riq, h } = X
  return [
    riq('Wi-Fi', 'wifi', voce('wifi', 'CasaSulLago', 'Password: vistalago8', X.bot('Copia', null, () => X.avviso('Password copiata.'), 'chiaro'))),
    riq('Il manuale della casa', 'book-open-text',
      voce('fuoco', 'Riscaldamento', 'Termostato in corridoio: già a 20°. Su e giù con le frecce.'),
      voce('goccia', 'Lavatrice', 'In bagno. Il detersivo è nel mobile sotto il lavandino.'),
      voce('caffe', 'Cucina', 'Caffè, tè, olio e sale ci sono. La moka è nel primo cassetto.'),
      voce('regalo', 'Rifiuti', 'Bidoni in cortile: carta, plastica, vetro e indifferenziata.')),
    riq('Le regole della casa', 'check-circle', voce('check', 'Niente feste', 'Silenzio dalle 22 alle 8'), voce('check', 'Niente fumo', 'Si può sul balcone'), voce('check', 'Animali', 'Benvenuti, avvisando prima')),
    riq('I consigli di Paola', 'stella', voce('caffe', 'Trattoria del porto', 'Pesce di lago, 5 minuti a piedi'), voce('mappa', 'Il giro in barca', 'Dal pontile, la mattina'),
      h('p', { class: 'piccolo' }, 'Posti inventati per la demo: nella vera app ci sono quelli che consigliate voi.'))
  ]
}
const DA_FARE = [['piatti', 'Piatti lavati o in lavastoviglie'], ['rifiuti', 'Rifiuti nei bidoni in cortile'], ['finestre', 'Finestre chiuse e luci spente'], ['termo', 'Termostato a 16°'], ['porta', 'Porta chiusa: si blocca da sola']]
function partenza (X) {
  const { h, S, riq, evid, pill } = X; const s = S(); const tutte = DA_FARE.every(([k]) => s.partenza[k])
  return [
    evid('Partenza', 'calendar-dots', h('p', {}, `${X.giorno(3)} entro le 10. Non serve lasciare chiavi: il codice scade da solo.`), s.finito ? pill('ok', 'Partenza comunicata') : null),
    riq('Prima di partire', 'check-square', DA_FARE.map(([k, t]) => h('label', { class: 'voce', style: { cursor: 'pointer' } }, h('span', { class: 'tondo' }, X.ic(s.partenza[k] ? 'check' : 'check-circle')), h('b', {}, t),
      h('input', { type: 'checkbox', checked: s.partenza[k] || null, disabled: s.finito || null, onchange: () => X.cambia(z => { z.partenza[k] = !z.partenza[k] }) }))),
      s.finito ? h('p', { class: 'piccolo' }, 'Grazie! Paola e chi pulisce sono già avvisati.')
        : h('button', { class: 'bot pieno', type: 'button', disabled: !tutte || null, onclick: () => { X.cambia(z => { z.finito = true }); X.avviso('Buon viaggio!')
          X.aGestionale('Sophie Martin è partita da Casa sul Lago e ha spuntato tutto. Rosa (Pulito Canavese) è avvisata: la pulizia può partire.', 'Pulizie')
          X.notifica(X.A, 'Grazie Sophie! Una recensione su Airbnb ci aiuta tantissimo.', 1800) } }, X.ic('check'), 'Ho finito, parto'))
  ]
}
function messaggi (X) {
  const { S } = X; const s = S()
  const RISPOSTE = [[/parchegg/i, 'Lungo la strada è gratuito. Se è pieno, c\'è il parcheggio del lido a 200 metri.'], [/(tardi|ora|arriv)/i, 'Nessun problema: il codice funziona a qualunque ora, dalle 16 in poi.'], [/(check.?out|partenz|10)/i, 'Se la casa è libera, potete partire alle 12: lo confermo il giorno prima.'], [/./, 'Merci! Paola vi risponde a breve.']]
  return X.riq('Paola, Casa sul Lago', 'chat', ...X.chat(s.msg, t => {
    X.cambia(z => { z.msg.push({ t, mio: true, quando: X.ora() }) })
    X.aGestionale(`Messaggio di Sophie Martin (Airbnb): «${t}». Risposta automatica mandata in francese.`, 'Messaggi')
    setTimeout(() => X.cambia(z => { z.msg.push({ t: RISPOSTE.find(([r]) => r.test(t))[1], auto: true, quando: X.ora() }) }), 1200)
  }, ['Dove parcheggio?', 'Arriviamo alle 23', 'Check-out alle 12?']))
}
