// La demo per palestre e centri fitness (Marco, 2-12-2026: «al posto di ristoranti e agriturismi metti le palestre e implementiamo
// Mirion Fit per loro … unire la sponsorizzazione … e introdurci anche la promozione per Fit»). Palestra inventata: «Officina Fitness»,
// Ivrea, 420 iscritti, 6 trainer. Dentro c'è Mirion Fit (l'app degli iscritti e dei trainer) e la promozione: la palestra porta Fit
// ai suoi iscritti (Premium gratis 3 mesi, come per i primi 1000) e in cambio Fit la consiglia a chi si allena da solo nella zona.
// Niente prezzi di Mirion qui: stanno sulla pagina Prenota. Gli euro sono quelli inventati della palestra.
export default {
  k: 'pa', nome: 'Mirion per palestre e centri fitness', breve: 'palestre', sopra: 'per palestre, centri fitness e personal trainer', icona: 'manubrio',
  attivita: 'Officina Fitness', segnaposto: 'Es. Palestra Olimpia',
  benvenuto: { t: 'Benvenuti nella vostra demo', d: 'La palestra di prova è Officina Fitness: 420 iscritti, 6 trainer, i corsi e Mirion Fit per tutti. Dati inventati: si può toccare tutto.' },
  titolo: 'Iscritti, abbonamenti, corsi e Mirion Fit in un posto solo, con l\'IA che lavora mentre voi siete in sala',
  sotto: 'Abbonamenti e rinnovi che si ricordano da soli, i corsi con la lista d\'attesa, i trainer che mandano le schede su Mirion Fit e gli iscritti che si allenano con l\'app. E la vostra palestra consigliata a chi usa Fit nella zona.',
  punti: ['Iscritti, abbonamenti e rinnovi', 'Corsi con prenotazione e lista d\'attesa', 'Mirion Fit per trainer e iscritti', 'La promozione di Fit che porta gente nuova', 'Incassi, quote da pagare e agenti'],
  collegati: 'WhatsApp Business, Google (profilo e recensioni), Instagram, il tornello o il lettore delle tessere, la cassa, la banca, Mirion Fit.',
  pagine: [
    { id: 'oggi', nome: 'Oggi', icona: 'house', titolo: 'Buongiorno, Officina Fitness', sotto: 'Oggi 138 ingressi previsti. Stasera il corso di functional è pieno.',
      spiega: ['La giornata in una pagina: ingressi, corsi, abbonamenti in scadenza e quello che Mirion propone.', 'Si aggiorna da sola quando qualcuno entra o prenota un corso.'],
      blocchi: [
        { tipo: 'numeri', voci: [['138', 'Ingressi previsti oggi'], ['420', 'Iscritti attivi', true], ['17', 'Abbonamenti in scadenza'], ['3', 'Corsi pieni'], ['5', 'Lezioni di prova']] },
        { tipo: 'due', a: [
          { tipo: 'lista', id: 'propone', titolo: 'Mirion propone', icona: 'sparkle', voci: [
            { id: 'p1', i: 'chat', t: 'Rinnovo a Giulia Ferrero', s: 'L\'annuale scade venerdì. Messaggio con lo sconto fedeltà già scritto.', az: ['Manda', 'Messaggio di rinnovo mandato a Giulia.', 'paper-plane-right', 'Mandato'] },
            { id: 'p2', i: 'clock', t: 'Marco Bertone non viene da 3 settimane', s: 'Prima veniva 3 volte a settimana. Messaggio del suo trainer pronto.', az: ['Manda', 'Il messaggio di Luca è partito.', 'paper-plane-right', 'Mandato'] },
            { id: 'p3', i: 'users-three', t: 'Functional delle 19: 4 in lista d\'attesa', s: 'Proposta: aprire un secondo turno alle 20 con Sara.', az: ['Apri', 'Turno delle 20 aperto: avvisati i 4 in attesa.', 'check', 'Aperto'] }
          ] }
        ], b: [
          { tipo: 'lista', titolo: 'I corsi di oggi', icona: 'calendar-dots', ia: { bottone: 'Come va la giornata?', titolo: 'Oggi in palestra', testo: 'Ingressi previsti 138: il picco è fra le 18 e le 20 (61 persone).\n\nCorsi pieni: functional delle 19 (20/20, 4 in attesa), pilates delle 9:30 e spinning delle 18:30.\nPosti liberi: yoga delle 13 (5 su 14).\n\nCinque lezioni di prova oggi: tre arrivano da Mirion Fit (cercavano una palestra a Ivrea). Conviene affidarle a Luca e Sara, che hanno più rinnovi dopo la prova.' }, voci: [
            { i: 'manubrio', t: '9:30 · Pilates · Sara', s: '14 su 14', pill: 'Pieno', pc: 'att' },
            { i: 'manubrio', t: '13:00 · Yoga · Elena', s: '9 su 14', pill: 'Posti liberi', pc: 'ok' },
            { i: 'manubrio', t: '18:30 · Spinning · Davide', s: '16 su 16', pill: 'Pieno', pc: 'att' },
            { i: 'manubrio', t: '19:00 · Functional · Luca', s: '20 su 20 · 4 in attesa', pill: 'Lista d\'attesa', pc: 't' }
          ] }
        ] }
      ] },
    { id: 'iscritti', nome: 'Iscritti e abbonamenti', icona: 'users-three', titolo: 'Iscritti, abbonamenti e rinnovi', sotto: 'Chi scade, chi non viene più, chi deve ancora pagare: con il messaggio già pronto.',
      spiega: ['Ogni iscritto con il suo abbonamento, il certificato medico, gli ingressi e il trainer. Mirion vi dice chi rinnovare, chi richiamare e chi ha la quota da pagare.', 'I messaggi partono solo quando li approvate, o da soli se lo decidete voi.'],
      blocchi: [
        { tipo: 'numeri', voci: [['420', 'Iscritti attivi'], ['17', 'Scadono questo mese', true], ['9', 'Certificati da rinnovare'], ['82%', 'Rinnovano dopo il primo anno']] },
        { tipo: 'due', a: [
          { tipo: 'lista', id: 'scadenze', titolo: 'In scadenza questa settimana', icona: 'calendar-dots', voci: [
            { id: 's1', i: 'tessera', t: 'Giulia Ferrero · annuale', s: 'Scade venerdì · 3 ingressi a settimana', az: ['Rinnova', 'Proposta di rinnovo mandata a Giulia.', 'paper-plane-right', 'Mandata'] },
            { id: 's2', i: 'tessera', t: 'Andrea Gallo · trimestrale', s: 'Scade sabato · segue la scheda di Luca', az: ['Rinnova', 'Proposta di rinnovo mandata ad Andrea.', 'paper-plane-right', 'Mandata'] },
            { id: 's3', i: 'scudo', t: 'Paola Rosso · certificato medico', s: 'Scade il {g+6}: senza certificato non può entrare', az: ['Avvisa', 'Paola avvisata del certificato.', 'bell', 'Avvisata'] },
            { i: 'euro', t: 'Simone Vietti · quota di novembre', s: '45 € da pagare', pill: 'Da pagare', pc: 'att' }
          ] }
        ], b: [
          { tipo: 'chat', titolo: 'Una richiesta su WhatsApp', da: 'WhatsApp', msg: [
            { t: 'Ciao! Quanto costa l\'abbonamento? Si può fare una prova?', s: 'Chiara · 22:14' },
            { mio: true, t: 'Ciao Chiara! Il mensile è 49 €, il trimestrale 129 €. La prova è gratis: domani alle 18 c\'è Luca libero, va bene?', s: 'Risposta di Mirion · mandata da sola alle 22:15' }
          ], ia: { bottone: 'Prenota la prova', titolo: 'Lezione di prova', testo: 'Chiara · domani alle 18 con Luca · prima volta in palestra.\nPromemoria domani alle 12. Dopo la prova Mirion le manda la proposta del trimestrale e l\'invito su Mirion Fit.' } }
        ] }
      ] },
    { id: 'corsi', nome: 'Corsi e sala', icona: 'calendar-dots', titolo: 'Corsi, prenotazioni e lista d\'attesa', sotto: 'Gli iscritti prenotano dal telefono; se si libera un posto, lo prende chi aspetta.',
      spiega: ['Il calendario dei corsi con i posti, le prenotazioni dall\'app e dalla reception, la lista d\'attesa che scorre da sola.', 'Chi non si presenta tre volte di fila riceve un promemoria gentile.'],
      blocchi: [
        { tipo: 'numeri', voci: [['46', 'Corsi a settimana'], ['88%', 'Posti occupati', true], ['31', 'In lista d\'attesa'], ['-60%', 'Assenze senza avvisare']] },
        { tipo: 'settimana', titolo: 'La settimana dei corsi', giorni: [
          [{ t: 'Pilates 9:30', s: 'Pieno', c: '#ffcf8a' }, { t: 'Functional 19:00', s: '4 in attesa', c: '#ff9ec7' }],
          [{ t: 'Spinning 18:30', s: '12 su 16', c: '#9ff0c2' }, { t: 'Yoga 20:00', s: '8 su 14', c: '#8fb8ff' }],
          [{ t: 'Cross training 7:00', s: 'Pieno', c: '#ffcf8a' }],
          [{ t: 'Pilates 9:30', s: '10 su 14', c: '#9ff0c2' }, { t: 'Functional 19:00', s: 'Pieno', c: '#ff9ec7' }],
          [{ t: 'Open day', s: 'Proposta di Mirion: 20 posti', c: '#c58cff' }]
        ] },
        { tipo: 'auto', id: 'auto-corsi', titolo: 'I corsi da soli', voci: [
          { k: 'attesa', i: 'users-three', t: 'Lista d\'attesa', quando: 'si libera un posto', fa: 'lo dà al primo in attesa e lo avvisa' },
          { k: 'promemoria', i: 'bell', t: 'Promemoria del corso', quando: '2 ore prima', fa: 'ricorda il corso, con «Vengo» o «Libero il posto»' },
          { k: 'assenze', i: 'warning', t: 'Assenze', quando: 'tre assenze di fila', fa: 'manda un messaggio gentile e lo dice al trainer' }
        ] }
      ] },
    { id: 'fit', nome: 'Mirion Fit', icona: 'device-mobile', titolo: 'Mirion Fit: l\'app dei vostri iscritti e dei trainer', sotto: 'I trainer mandano le schede, gli iscritti si allenano con l\'app e il trainer vede come va.',
      spiega: ['Mirion Fit è l\'app per telefono di Mirion: ogni iscritto ha le sue schede, gli esercizi animati, i pesi e i progressi; il trainer le manda, le corregge e vede chi si allena davvero.', 'È inclusa per tutti i vostri iscritti e trainer. Si trova su Play Store e App Store da gennaio 2027.'],
      blocchi: [
        { tipo: 'numeri', voci: [['312', 'Iscritti con Mirion Fit', true], ['6', 'Trainer'], ['1.940', 'Allenamenti registrati a novembre'], ['74', 'Schede mandate questo mese']] },
        { tipo: 'due', a: [
          { tipo: 'telefono', titolo: 'Quello che vede l\'iscritto', nome: 'Mirion Fit · Andrea', sotto: 'La scheda di oggi, da Luca', righe: [
            { t: 'Panca piana · 4 x 8', s: 'ultima volta 60 kg: oggi prova 62,5', scelta: true }, { t: 'Rematore con manubrio · 3 x 10', s: 'esercizio animato' }, { t: 'Squat al multipower · 4 x 8' }, { t: 'Com\'è andata?', s: 'lo vede Luca' }
          ], bottone: 'Inizia l\'allenamento', avviso: 'Allenamento iniziato: Luca vedrà carichi e commenti alla fine.' }
        ], b: [
          { tipo: 'lista', id: 'trainer', titolo: 'I trainer su Mirion Fit', icona: 'users-three', ia: { bottone: 'Chi si allena davvero?', titolo: 'Novembre su Mirion Fit', testo: 'Su 312 iscritti con l\'app, 241 si sono allenati almeno una volta a settimana.\n\nI clienti di Luca registrano più allenamenti (in media 3,1 a settimana): manda una scheda nuova ogni 4 settimane e commenta sempre.\n\n38 iscritti non aprono l\'app da 3 settimane: Mirion prepara per ogni trainer il messaggio ai suoi.' }, voci: [
            { i: 'manubrio', t: 'Luca · 58 clienti', s: '22 schede mandate a novembre', pill: 'Attivo', pc: 'ok' },
            { i: 'manubrio', t: 'Sara · 41 clienti', s: '15 schede · pilates e postura', pill: 'Attiva', pc: 'ok' },
            { id: 'tr3', i: 'manubrio', t: 'Davide · 12 clienti senza scheda nuova', s: 'Da più di 6 settimane', az: ['Ricorda', 'Promemoria mandato a Davide.', 'bell', 'Ricordato'] }
          ] }
        ] }
      ] },
    { id: 'promozione', nome: 'Promozione Fit', icona: 'stella', titolo: 'La vostra palestra dentro Mirion Fit', sotto: 'Portate Fit ai vostri iscritti; Fit porta da voi chi si allena da solo nella zona.',
      spiega: ['Mirion Fit è gratis anche per chi si allena da solo, senza palestra. Le palestre con Mirion sono le palestre consigliate nella loro zona: chi cerca una palestra o un trainer a Ivrea vede la vostra, con la prova gratis.', 'Per il lancio, i primi 1000 che scaricano Fit hanno Premium gratis per 3 mesi. Con il vostro QR i vostri iscritti ci rientrano di sicuro.'],
      blocchi: [
        { tipo: 'numeri', voci: [['1.000', 'Posti con Premium gratis 3 mesi', true], ['2.300', 'Persone che usano Fit da sole in zona'], ['27', 'Richieste di prova da Fit a novembre'], ['11', 'Diventati iscritti']] },
        { tipo: 'due', a: [
          { tipo: 'lista', id: 'promo', titolo: 'La promozione in palestra', icona: 'sparkle', voci: [
            { id: 'pr1', i: 'tessera', t: 'Il QR di Officina Fitness', s: 'Al banco e negli spogliatoi: scarica Fit, entra con la tua palestra, 3 mesi di Premium.', az: ['Stampa', 'QR pronto da stampare in A5 e A4.', 'documento', 'Pronto'] },
            { id: 'pr2', i: 'documento', t: 'Volantini di Mirion Fit con il vostro nome', s: 'Per la reception e per chi fa la prova', az: ['Prepara', 'Volantini pronti con il nome della palestra.', 'documento', 'Pronti'] },
            { id: 'pr3', i: 'stella', t: 'Post e storia per Instagram', s: '«Da oggi ci alleniamo anche con l\'app»', az: ['Prepara', 'Post e storia pronti da pubblicare.', 'stella', 'Pronti'] }
          ] }
        ], b: [
          { tipo: 'telefono', titolo: 'Quello che vede chi usa Fit da solo, a Ivrea', nome: 'Mirion Fit · Palestre vicine', sotto: 'Consigliate da Mirion Fit', righe: [
            { t: 'Officina Fitness · 1,2 km', s: 'prova gratis · 6 trainer', scelta: true }, { t: 'Corsi: functional, pilates, spinning, yoga' }, { t: 'I trainer: Luca, Sara, Davide, Elena…' }
          ], bottone: 'Prenota la prova gratis', avviso: 'Richiesta arrivata a Officina Fitness: la trovate in «Iscritti».' }
        ] },
        { tipo: 'lista', titolo: 'Arrivati da Mirion Fit questa settimana', icona: 'users-three', voci: [
          { id: 'l1', i: 'chat', t: 'Martina · 24 anni', s: 'Si allena da sola con Fit da 2 mesi, vuole un trainer', az: ['Richiama', 'Messaggio di benvenuto mandato a Martina.', 'paper-plane-right', 'Contattata'] },
          { id: 'l2', i: 'chat', t: 'Federico · 31 anni', s: 'Cerca un corso di cross training la sera', az: ['Richiama', 'Proposta del cross training mandata a Federico.', 'paper-plane-right', 'Contattato'] },
          { i: 'check', t: 'Laura · 45 anni', s: 'Prova fatta martedì: ha preso il trimestrale', pill: 'Iscritta', pc: 'ok' }
        ] }
      ] },
    { id: 'conti', nome: 'Conti', icona: 'euro', titolo: 'Incassi, quote e abbonamenti', sotto: 'Gli incassi dalla cassa e dalla banca in sola lettura, le quote da pagare e cosa rende.',
      spiega: ['Incassi del mese, quote da pagare, abbonamenti venduti e quanto rende ogni corso. Si vede subito cosa conviene spingere.', 'Mirion legge e basta: non può spostare soldi.'],
      blocchi: [
        { tipo: 'numeri', voci: [['19.800 €', 'Incassato a novembre', true], ['640 €', 'Quote da pagare'], ['36', 'Abbonamenti venduti'], ['47 €', 'Incasso medio per iscritto']] },
        { tipo: 'barre', titolo: 'Abbonamenti venduti a novembre', voci: [['Mensile', 14, '14'], ['Trimestrale', 11, '11'], ['Annuale', 7, '7'], ['Pacchetto trainer', 4, '4']], ia: { bottone: 'Dove guadagno?', titolo: 'Novembre, conto per conto', testo: 'Gli annuali sono solo 7 ma valgono il 38% degli incassi nuovi: conviene proporre l\'annuale a chi rinnova il secondo trimestrale.\n\nIl pacchetto con il trainer ha il rinnovo più alto (91%): chi segue una scheda su Mirion Fit resta di più.\n\nQuote da pagare: 640 € su 14 persone, quasi tutte di novembre. Il promemoria automatico è spento: accenderlo.' } }
      ] },
    { id: 'agenti', nome: 'Agenti e automatismi', icona: 'robot', titolo: 'Mirion lavora mentre voi siete in sala', sotto: 'Gli agenti preparano risposte, prove e rinnovi; agli iscritti parte solo quello che approvate.',
      spiega: ['Un agente è un aiutante dell\'IA che lavora anche di notte: legge WhatsApp e Instagram, prepara le risposte, le lezioni di prova e i rinnovi. Quello che arriva agli iscritti aspetta il vostro «Approva».', 'Decidete voi cosa può fare da solo.'],
      blocchi: [
        { tipo: 'agente', id: 'reception', titolo: 'La reception di notte', stato: 'Ha lavorato stanotte', fa: 'Dalla chiusura alla mattina legge i messaggi e vi prepara risposte, prove e corsi: parte solo quello che approvate.', voci: [
          { id: 'a1', t: 'Ha preparato 3 lezioni di prova', s: 'Due arrivano da Mirion Fit, una da Instagram. Approvate e partono le conferme', az: ['Approva', 'Prove confermate.', 'check', 'Confermate'] },
          { id: 'a2', t: 'Ha preparato 6 risposte su orari, prezzi e corsi', s: 'Pronte da mandare', az: ['Approva', 'Risposte mandate.', 'check', 'Mandate'] },
          { id: 'a3', t: 'Un\'azienda chiede 15 abbonamenti per i dipendenti', s: 'Ha preparato la proposta convenzione: da approvare' }
        ] },
        { tipo: 'auto', id: 'auto-pal', titolo: 'Altri automatismi', voci: [
          { k: 'rinnovi', i: 'bell', t: 'Rinnovi', quando: '10 giorni prima della scadenza', fa: 'manda la proposta di rinnovo' },
          { k: 'certificati', i: 'scudo', t: 'Certificati medici', quando: '15 giorni prima della scadenza', fa: 'avvisa l\'iscritto e la reception' },
          { k: 'quote', i: 'euro', t: 'Quote da pagare', quando: '5 giorni dopo la scadenza', fa: 'manda un promemoria gentile' },
          { k: 'ritorno', i: 'clock', t: 'Chi non viene più', quando: '3 settimane senza ingressi', fa: 'prepara il messaggio del suo trainer' }
        ] }
      ] },
    { id: 'collegamenti', nome: 'Collegamenti', icona: 'spina', titolo: 'I vostri account collegati', sotto: 'Mirion lavora sopra quello che usate già.',
      spiega: ['Gli account che collegate a Mirion. Ognuno si collega con il vostro accesso, e si scollega quando volete.', 'L\'installazione la facciamo noi, insieme a voi.'],
      blocchi: [
        { tipo: 'collega', voci: [
          { i: 'device-mobile', t: 'Mirion Fit', s: 'Schede, allenamenti e progressi di iscritti e trainer' },
          { i: 'chat', t: 'WhatsApp Business', s: 'Rinnovi, prove e messaggi agli iscritti' },
          { i: 'mondo', t: 'Google', s: 'Profilo e recensioni' },
          { i: 'stella', t: 'Instagram e Facebook', s: 'Post, storie e messaggi' },
          { i: 'tessera', t: 'Tornello o lettore delle tessere', s: 'Ingressi', stato: 'Secondo il modello', pc: 'att' },
          { i: 'euro', t: 'La cassa e la banca', s: 'Incassi in sola lettura', stato: 'Secondo la cassa', pc: 'att' }
        ] }
      ] }
  ],
  guida: [
    { pagina: 'oggi', t: 'La giornata in una pagina', d: 'Ingressi, corsi pieni, scadenze e cosa fare prima.', fai: 'Toccate «Come va la giornata?».', come: 'Si aggiorna da sola.' },
    { pagina: 'oggi', sel: '#propone', t: 'Mirion propone, voi approvate', d: 'Il rinnovo, l\'iscritto che non viene più, il turno in più: già pronti.', fai: 'Toccate «Manda».', come: 'Niente parte senza di voi.' },
    { pagina: 'iscritti', sel: '#scadenze', t: 'Iscritti e rinnovi', d: 'Chi scade, chi deve rinnovare il certificato, chi ha la quota da pagare.', fai: 'Toccate «Rinnova».', come: 'Il messaggio è già scritto.' },
    { pagina: 'iscritti', t: 'Le richieste con la risposta pronta', d: 'Prezzi e prova gratis, anche alle dieci di sera.', fai: 'Toccate «Prenota la prova».', come: 'L\'IA conosce corsi, orari e prezzi.' },
    { pagina: 'corsi', t: 'Corsi e lista d\'attesa', d: 'Prenotazioni dall\'app, posti che si liberano, assenze.', come: 'Ognuno si accende o si spegne.' },
    { pagina: 'fit', t: 'Mirion Fit per tutti', d: 'Le schede dei trainer sul telefono degli iscritti, con i pesi e gli esercizi animati.', fai: 'Toccate «Inizia l\'allenamento».', come: 'Inclusa per iscritti e trainer.' },
    { pagina: 'fit', sel: '#trainer', t: 'I trainer e chi si allena davvero', d: 'Chi manda le schede, chi non apre l\'app da settimane.', fai: 'Toccate «Chi si allena davvero?».', come: 'Ogni trainer vede solo i suoi clienti.' },
    { pagina: 'promozione', sel: '#promo', t: 'La promozione di Fit', d: 'Il vostro QR al banco: i vostri iscritti scaricano Fit e hanno Premium gratis per 3 mesi.', fai: 'Toccate «Stampa».', come: 'Vale per i primi 1000 che scaricano Fit.' },
    { pagina: 'promozione', t: 'La vostra palestra consigliata da Fit', d: 'Chi usa Fit da solo nella zona vede la vostra palestra e prenota la prova.', fai: 'Toccate «Prenota la prova gratis».', come: 'La richiesta arriva fra i vostri iscritti.' },
    { pagina: 'conti', t: 'Dove guadagnate', d: 'Incassi, quote da pagare e abbonamenti che rendono di più.', fai: 'Toccate «Dove guadagno?».', come: 'Mirion legge e basta.' },
    { pagina: 'agenti', t: 'La reception di notte', d: 'Un agente prepara risposte e prove anche a mezzanotte; parte solo quello che approvate.', fai: 'Toccate «Approva».', come: 'Ai clienti parte solo quello che approvate.' },
    { pagina: 'agenti', sel: '#auto-pal', t: 'Gli automatismi', d: 'Rinnovi, certificati, quote, chi non viene più.', fai: 'Spegnete quelli che non vi servono.', come: 'Ognuno si accende o si spegne.' },
    { pagina: 'collegamenti', t: 'Collegato a quello che usate già', d: 'Mirion Fit, WhatsApp, Google, Instagram, tornello, cassa.', come: 'L\'installazione la facciamo noi, insieme a voi.' }
  ]
}
