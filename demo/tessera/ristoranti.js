// La demo per ristoranti, agriturismi e cantine (1-12-2026). Locale inventato: «Trattoria del Borgo», 48 coperti, con l'orto.
// Niente prezzi né offerte di Mirion; gli euro qui sono quelli inventati del locale.
export default {
  k: 'ri', nome: 'Mirion per ristoranti e agriturismi', breve: 'ristoranti e agriturismi', sopra: 'per ristoranti, agriturismi e cantine', icona: 'posate',
  attivita: 'Trattoria del Borgo', segnaposto: 'Es. Agriturismo La Vigna',
  titolo: 'Prenotazioni, menù, fornitori e recensioni in un posto solo, con l\'IA che lavora mentre voi siete in sala',
  sotto: 'Le prenotazioni di telefono, WhatsApp, Google e dei portali in un posto solo, con il promemoria che parte da solo. Il menù si scrive in tre lingue con gli allergeni, l\'ordine ai fornitori si prepara dalla settimana, le recensioni hanno la risposta pronta.',
  punti: ['Prenotazioni da ogni canale, tavolo per tavolo', 'Promemoria che riducono i tavoli vuoti', 'Menù in tre lingue con gli allergeni', 'Ordini ai fornitori pronti', 'Recensioni, eventi e social'],
  collegati: 'WhatsApp Business, Google (profilo, prenotazioni e recensioni), i portali di prenotazione, Instagram, la cassa, la banca.',
  pagine: [
    { id: 'oggi', nome: 'Oggi', icona: 'house', titolo: 'Buongiorno, Trattoria del Borgo', sotto: 'Stasera 41 coperti su 48. A pranzo 22.',
      spiega: ['La giornata in una pagina: coperti di pranzo e cena, tavoli, cose da preparare e quello che Mirion propone.', 'Si aggiorna da sola quando arriva una prenotazione.'],
      blocchi: [
        { tipo: 'numeri', voci: [['22', 'Coperti a pranzo'], ['41', 'Coperti stasera', true], ['3', 'Allergie segnalate'], ['4,6', 'Voto su Google'], ['2', 'Messaggi da leggere']] },
        { tipo: 'due', a: [
          { tipo: 'lista', id: 'propone', titolo: 'Mirion propone', icona: 'sparkle', voci: [
            { id: 'p1', i: 'chat', t: 'Confermare il tavolo da 8 dei Peretti', s: 'Non hanno risposto al promemoria. Messaggio gentile già scritto.', az: ['Manda', 'Messaggio mandato ai Peretti.', 'paper-plane-right', 'Mandato'] },
            { id: 'p2', i: 'carrello', t: 'Ordine al caseificio per domani', s: 'Toma e burro, dalle prenotazioni del weekend.', az: ['Ordina', 'Ordine mandato al caseificio.', 'carrello', 'Ordinato'] },
            { id: 'p3', i: 'warning', t: 'Tavolo 6: un ospite celiaco', s: 'Avvisata la cucina sul foglio di stasera.', az: ['Vista', 'La cucina lo ha visto.', 'check', 'Visto'] }
          ] }
        ], b: [
          { tipo: 'lista', titolo: 'Stasera', icona: 'tavolo', ia: { bottone: 'Foglio per la cucina', titolo: 'Stasera, per la cucina', testo: 'Cena: 41 coperti in 3 turni (19:30, 20:00, 21:00).\n· Tavolo 6 (4 persone, 20:00): 1 celiaco, niente glutine anche nel pane.\n· Tavolo 2 (2 persone, 19:30): anniversario, dolce con la candelina.\n· Tavolo 9 (8 persone, 21:00): Peretti, menù degustazione già scelto, 1 vegetariano.\n\nDa preparare in più: 12 porzioni di agnolotti (il piatto più chiesto il venerdì).' }, voci: [
            { i: 'tavolo', t: '19:30 · tavolo 2 · 2 persone', s: 'Rossi · anniversario', pill: 'Telefono', pc: '' },
            { i: 'tavolo', t: '20:00 · tavolo 6 · 4 persone', s: 'Gallo · 1 celiaco', pill: 'Google', pc: '' },
            { i: 'tavolo', t: '21:00 · tavolo 9 · 8 persone', s: 'Peretti · menù degustazione', pill: 'Da confermare', pc: 'att' }
          ] }
        ] }
      ] },
    { id: 'prenotazioni', nome: 'Prenotazioni', icona: 'calendar-dots', titolo: 'Tutte le prenotazioni, da ogni canale', sotto: 'Telefono, WhatsApp, Google, portali e sito nello stesso posto, con i tavoli.',
      spiega: ['Tutte le prenotazioni in un posto, con i tavoli: quelle del telefono si dettano a voce, le altre arrivano da sole. Il giorno prima parte il promemoria con «Confermo» o «Disdico».', 'Se qualcuno disdice, il tavolo torna libero ovunque.'],
      blocchi: [
        { tipo: 'numeri', voci: [['312', 'Coperti prenotati questo mese'], ['41%', 'Arrivano da WhatsApp e Google', true], ['3', 'Tavoli saltati senza avvisare'], ['-70%', 'Tavoli saltati da quando c\'è il promemoria']] },
        { tipo: 'due', a: [
          { tipo: 'settimana', titolo: 'I prossimi giorni', giorni: [
            [{ t: 'Pranzo 22 · Cena 41', s: 'Quasi pieno', c: '#ffcf8a' }],
            [{ t: 'Pranzo 30 · Cena 48', s: 'Pieno · lista d\'attesa 2', c: '#ff9ec7' }],
            [{ t: 'Pranzo 46 · Cena 38', s: 'Domenica · battesimo da 20', c: '#c58cff' }],
            [{ t: 'Chiuso', s: 'Riposo', c: '#8fb8ff' }],
            [{ t: 'Pranzo 12 · Cena 18', s: 'Posti liberi: proposta in arrivo', c: '#9ff0c2' }]
          ] }
        ], b: [
          { tipo: 'chat', titolo: 'Una prenotazione su WhatsApp', da: 'WhatsApp', msg: [
            { t: 'Buonasera, avete un tavolo per 6 sabato sera? Uno di noi è vegano.', s: 'Paola · 22:47' },
            { mio: true, t: 'Buonasera Paola! Sabato alle 20 abbiamo un tavolo da 6. Per il vegano ci sono le verdure dell\'orto e i tajarin al sugo di verdure. Le confermo?', s: 'Risposta di Mirion · mandata da sola alle 22:48' }
          ], ia: { bottone: 'Prenota anche questa', titolo: 'Prenotazione dal messaggio', testo: 'Paola · sabato alle 20 · 6 persone · 1 vegano.\nTavolo 4 (unito al 5). Promemoria venerdì alle 18.\nNota per la cucina: tajarin al sugo di verdure, contorno dell\'orto.' } }
        ] }
      ] },
    { id: 'menu', nome: 'Menù e allergeni', icona: 'documento', titolo: 'Il menù, in tre lingue e con gli allergeni', sotto: 'Scrivete i piatti come li dite voi: l\'IA fa il menù, le traduzioni e la tabella degli allergeni.',
      spiega: ['Dai piatti del giorno, scritti o detti a voce, Mirion prepara il menù da stampare o da mettere sul sito, in italiano, inglese e tedesco, con i 14 allergeni obbligatori segnati.', 'Gli allergeni li controllate voi: sono una responsabilità del locale.'],
      blocchi: [
        { tipo: 'due', a: [
          { tipo: 'ia', id: 'scrivi-menu', titoloBlocco: 'Dal biglietto al menù', sotto: 'Scritto in cucina stamattina: «agnolotti al sugo d\'arrosto, tajarin ai funghi, brasato al Carema con polenta, bunet».', bottone: 'Scrivi il menù', titolo: 'Menù di oggi', testo: 'PRIMI\nAgnolotti del plin al sugo d\'arrosto · allergeni: glutine, uova, sedano\nHand-pinched ravioli with roast gravy · Agnolotti mit Bratensauce\n\nTajarin ai funghi porcini · allergeni: glutine, uova\nThin egg pasta with porcini mushrooms · Feine Eiernudeln mit Steinpilzen\n\nSECONDI\nBrasato al Carema con polenta · allergeni: sedano, solfiti\nBeef braised in Carema red wine with polenta · Rinderschmorbraten in Carema-Wein mit Polenta\n\nDOLCE\nBunet al cacao e amaretti · allergeni: uova, latte, frutta a guscio\nPiedmontese cocoa and amaretti pudding · Piemonteser Kakaopudding mit Amaretti' }
        ], b: [
          { tipo: 'lista', titolo: 'Gli allergeni dei piatti di oggi', icona: 'scudo', voci: [
            { i: 'scudo', t: 'Agnolotti al sugo d\'arrosto', s: 'Glutine, uova, sedano', pill: 'Controllato', pc: 'ok' },
            { i: 'scudo', t: 'Brasato al Carema', s: 'Sedano, solfiti', pill: 'Controllato', pc: 'ok' },
            { id: 'al3', i: 'warning', t: 'Bunet', s: 'Uova, latte, frutta a guscio (amaretti)', az: ['Controllato', 'Allergeni del bunet controllati.', 'check', 'Controllato'] }
          ] }
        ] }
      ] },
    { id: 'fornitori', nome: 'Fornitori e ordini', icona: 'camion', titolo: 'Ordini ai fornitori, dalle prenotazioni', sotto: 'Quanto serve si calcola da coperti e piatti più chiesti: l\'ordine è pronto da mandare.',
      spiega: ['Dai coperti prenotati e dai piatti che si vendono di più, Mirion prepara gli ordini per ogni fornitore, da mandare con un tocco su WhatsApp o per mail.', 'L\'ordine lo approvate voi; i prezzi dei fornitori restano i vostri.'],
      blocchi: [
        { tipo: 'lista', id: 'ordini', titolo: 'Ordini per il weekend', icona: 'camion', voci: [
          { id: 'o1', i: 'camion', t: 'Macelleria Bertolotti', s: 'Cappello del prete 8 kg, vitello per l\'arrosto 6 kg · consegna venerdì', az: ['Manda', 'Ordine mandato su WhatsApp alla macelleria.', 'paper-plane-right', 'Mandato'] },
          { id: 'o2', i: 'camion', t: 'Caseificio della Valle', s: 'Toma 3 kg, burro 4 kg · consegna domani', az: ['Manda', 'Ordine mandato al caseificio.', 'paper-plane-right', 'Mandato'] },
          { i: 'vino', t: 'Cantina Produttori', s: 'Erbaluce: 14 bottiglie, bastano fino a mercoledì', pill: 'Ok', pc: 'ok' }
        ] },
        { tipo: 'barre', titolo: 'Piatti più chiesti, novembre', ia: { bottone: 'Cosa mi dice il mese?', titolo: 'Novembre in cucina', testo: 'Gli agnolotti sono il 31% dei primi: il venerdì e il sabato finiscono prima delle 21:30. Prepararne 12 porzioni in più nel weekend.\n\nLa trota del lago si vende poco (11 in un mese) e ha lo scarto più alto: proporla solo il venerdì.\n\nI vini al calice più venduti: Erbaluce e Carema. Il Carema costa di più ma rende di più a bottiglia aperta.' }, voci: [['Agnolotti', 186, '186'], ['Brasato', 121, '121'], ['Tajarin', 97, '97'], ['Bunet', 88, '88'], ['Trota del lago', 11, '11']] }
      ] },
    { id: 'recensioni', nome: 'Recensioni ed eventi', icona: 'stella', titolo: 'Recensioni, eventi e social', sotto: 'Le recensioni di Google e dei portali con la risposta pronta, gli eventi e i post.',
      spiega: ['Le recensioni di tutti i portali con la risposta preparata dall\'IA, e gli eventi (serate, menù delle feste) con il post e il messaggio ai clienti già scritti.', 'Pubblicate voi.'],
      blocchi: [
        { tipo: 'numeri', voci: [['4,6', 'Voto medio', true], ['482', 'Recensioni'], ['3', 'Da rispondere'], ['640', 'Clienti che vogliono essere avvisati']] },
        { tipo: 'due', a: [
          { tipo: 'lista', titolo: 'Da rispondere', icona: 'stella', ia: { bottone: 'Scrivi le risposte', titolo: 'Risposte pronte', testo: 'A Klaus (tedesco, 5 stelle): «Vielen Dank, Klaus! Es freut uns sehr, dass Ihnen die Agnolotti geschmeckt haben. Bis bald in Canavese!»\n\nA Davide (3 stelle): «Grazie Davide, ha ragione: sabato eravamo pieni e il servizio è stato lento. Da questo mese il sabato apriamo il secondo turno alle 21. Ci farebbe piacere rivederla.»' }, voci: [
            { i: 'stella', t: 'Klaus · 5 stelle · tedesco', s: '«Die besten Agnolotti unserer Reise!»', pill: 'Tedesco', pc: 't' },
            { i: 'stella', t: 'Davide · 3 stelle', s: '«Cibo ottimo, ma sabato abbiamo aspettato tanto.»', pill: 'Da curare', pc: 'att' }
          ] }
        ], b: [
          { tipo: 'ia', titoloBlocco: 'La serata del bollito', sotto: 'Giovedì fra due settimane. Mirion prepara il post e il messaggio a chi vuole essere avvisato.', bottone: 'Prepara la serata', titolo: 'Serata del bollito', testo: 'Post per Instagram e Facebook:\n«Giovedì {g+14} torna la serata del bollito misto alla piemontese: sette tagli, bagnetto verde e rosso, mostarda. Posti limitati: prenotate su WhatsApp.»\n\nMessaggio ai 640 clienti che vogliono essere avvisati (solo a chi ha dato il consenso):\n«Ciao! Giovedì {g+14} serata del bollito alla Trattoria del Borgo. Vuoi che ti teniamo un posto?»' }
        ] }
      ] },
    { id: 'conti', nome: 'Conti', icona: 'euro', titolo: 'Incassi, coperti e costo del cibo', sotto: 'Gli incassi dalla cassa e dalla banca in sola lettura, e quanto costa ogni piatto.',
      spiega: ['Incassi per servizio, scontrino medio e quanto vi costa ogni piatto (il «food cost»), dai prezzi dei fornitori. Si vede subito cosa rende e cosa no.', 'Mirion legge e basta: non può spostare soldi.'],
      blocchi: [
        { tipo: 'numeri', voci: [['31.400 €', 'Incassato a novembre', true], ['34 €', 'Scontrino medio a persona'], ['29%', 'Costo del cibo'], ['18%', 'Incasso dai vini']] },
        { tipo: 'barre', titolo: 'Quanto costa ogni piatto, sul prezzo', voci: [['Brasato al Carema', 34, '34%'], ['Agnolotti', 22, '22%'], ['Tajarin ai funghi', 31, '31%'], ['Bunet', 12, '12%']], ia: { bottone: 'Dove guadagno?', titolo: 'I piatti, conto per conto', testo: 'Il bunet costa il 12% del prezzo ed è chiesto da un cliente su tre: conviene proporlo sempre a fine pasto.\n\nIl brasato è al 34%: il cappello del prete è aumentato del 9% da settembre. O si rivede il prezzo, o si prova un altro taglio.' } }
      ] },
    { id: 'agenti', nome: 'Agenti e automatismi', icona: 'robot', titolo: 'Mirion lavora mentre voi siete in sala', sotto: 'Gli agenti rispondono, prenotano e preparano gli ordini. Le decisioni restano vostre.',
      spiega: ['Un agente è un aiutante dell\'IA che lavora da solo: risponde a WhatsApp e Google anche a mezzanotte, prenota i tavoli liberi, prepara gli ordini. Quello che non sa, lo lascia a voi.', 'Decidete voi cosa può fare da solo.'],
      blocchi: [
        { tipo: 'agente', id: 'sala', titolo: 'Il maître di notte', stato: 'Ha lavorato stanotte', fa: 'Dalla chiusura alla mattina risponde ai messaggi e prenota i tavoli liberi.', voci: [
          { t: 'Ha prenotato 4 tavoli da WhatsApp e Google', s: 'C\'era posto: confermati e in agenda', pill: 'Fatto', pc: 'ok' },
          { t: 'Ha risposto a 3 domande su orari e parcheggio', s: 'Risposte già mandate', pill: 'Fatto', pc: 'ok' },
          { id: 'a3', t: 'Una cena aziendale da 30 persone il 19', s: 'Ha preparato la proposta con il menù delle feste: da approvare' }
        ] },
        { tipo: 'auto', id: 'auto-rist', titolo: 'Altri automatismi', voci: [
          { k: 'promemoria', i: 'bell', t: 'Promemoria della prenotazione', quando: 'il giorno prima, alle 17', fa: 'chiede di confermare o disdire' },
          { k: 'attesa', i: 'users-three', t: 'Lista d\'attesa', quando: 'si libera un tavolo', fa: 'lo propone a chi aspetta' },
          { k: 'vuoti', i: 'grafico', t: 'Serate vuote', quando: 'mancano 3 giorni e c\'è posto', fa: 'propone un messaggio ai clienti che vogliono essere avvisati' },
          { k: 'ordini', i: 'camion', t: 'Ordini ai fornitori', quando: 'ogni mercoledì', fa: 'prepara gli ordini del weekend dalle prenotazioni' }
        ] }
      ] },
    { id: 'collegamenti', nome: 'Collegamenti', icona: 'spina', titolo: 'I vostri account collegati', sotto: 'Mirion lavora sopra quello che usate già.',
      spiega: ['Gli account che collegate a Mirion. Ognuno si collega con il vostro accesso, e si scollega quando volete.', 'L\'installazione la facciamo noi, insieme a voi.'],
      blocchi: [
        { tipo: 'collega', voci: [
          { i: 'chat', t: 'WhatsApp Business', s: 'Prenotazioni e messaggi ai clienti' },
          { i: 'mondo', t: 'Google', s: 'Profilo, prenotazioni e recensioni' },
          { i: 'calendar-dots', t: 'I portali di prenotazione', s: 'Prenotazioni e tavoli', stato: 'Secondo il portale', pc: 'att' },
          { i: 'stella', t: 'Instagram e Facebook', s: 'Post ed eventi' },
          { i: 'euro', t: 'La cassa e la banca', s: 'Incassi in sola lettura', stato: 'Secondo la cassa', pc: 'att' }
        ] }
      ] }
  ],
  guida: [
    { pagina: 'oggi', t: 'La giornata in una pagina', d: 'Coperti, tavoli, allergie e cosa fare prima.', fai: 'Toccate «Foglio per la cucina».', come: 'Si aggiorna da sola.' },
    { pagina: 'oggi', sel: '#propone', t: 'Mirion propone, voi approvate', d: 'Il tavolo da confermare, l\'ordine, l\'avviso per la cucina: già pronti.', fai: 'Toccate «Manda».', come: 'Niente parte senza di voi.' },
    { pagina: 'prenotazioni', t: 'Tutte le prenotazioni insieme', d: 'Telefono, WhatsApp, Google e portali, con i tavoli e il promemoria.', fai: 'Toccate «Prenota anche questa».', come: 'Le telefonate si dettano a voce.' },
    { pagina: 'menu', t: 'Il menù in tre lingue', d: 'Dal biglietto della cucina al menù con traduzioni e allergeni.', fai: 'Toccate «Scrivi il menù».', come: 'Gli allergeni li controllate voi.' },
    { pagina: 'fornitori', t: 'Gli ordini ai fornitori', d: 'Pronti dalle prenotazioni e dai piatti più chiesti.', fai: 'Toccate «Cosa mi dice il mese?».', come: 'L\'ordine lo approvate voi.' },
    { pagina: 'recensioni', t: 'Recensioni ed eventi', d: 'Le risposte alle recensioni, e la serata con il post e il messaggio pronti.', fai: 'Toccate «Prepara la serata».', come: 'I messaggi solo a chi ha dato il consenso.' },
    { pagina: 'conti', t: 'Dove guadagnate', d: 'Incassi, scontrino medio e costo di ogni piatto.', fai: 'Toccate «Dove guadagno?».', come: 'Mirion legge e basta.' },
    { pagina: 'agenti', t: 'Il maître di notte', d: 'Un agente risponde e prenota anche a mezzanotte.', fai: 'Toccate «Approva».', come: 'Decidete voi cosa può fare da solo.' },
    { pagina: 'agenti', sel: '#auto-rist', t: 'Gli automatismi', d: 'Promemoria, lista d\'attesa, serate vuote, ordini.', fai: 'Spegnete quelli che non vi servono.', come: 'Ognuno si accende o si spegne.' },
    { pagina: 'collegamenti', t: 'Collegato a quello che usate già', d: 'WhatsApp, Google, portali, social, cassa.', come: 'L\'installazione la facciamo noi, insieme a voi.' }
  ]
}
