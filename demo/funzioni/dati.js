// I dati inventati della demo «Il giro di Mirion» (telefono/demo/funzioni, 1-12-2026): i settori, le domande, i collegamenti, le
// automazioni e il copione di Sava. Niente prezzi né offerte (Marco, 1-12: «su instagram e sul sito non mettere prezzi o offerte»,
// e lo stesso vale per le demo). Persone, numeri e messaggi sono inventati.

// dove se ne va il tempo: ore a settimana indicative, per la stima della pagina «Le domande»
export const DOLORI = [
  { id: 'domande', t: 'Rispondere sempre alle stesse domande', s: 'Orari, prezzi, disponibilità, dove siete', ore: 3, ic: 'chat' },
  { id: 'appuntamenti', t: 'Prendere e spostare appuntamenti', s: 'Telefonate, messaggi, agenda di carta', ore: 2.5, ic: 'agenda' },
  { id: 'documenti', t: 'Preventivi, conferme e documenti', s: 'Scrivere sempre le stesse cose a mano', ore: 3, ic: 'foglio' },
  { id: 'richiamare', t: 'Ricordarsi chi richiamare', s: 'Clienti spariti, scadenze, promesse fatte', ore: 1.5, ic: 'campana' },
  { id: 'assenze', t: 'Clienti che non si presentano', s: 'Buchi in agenda e tempo perso', ore: 1, ic: 'sedia' },
  { id: 'social', t: 'Pubblicare sui social', s: 'Cosa scrivo oggi? Quando lo pubblico?', ore: 2, ic: 'megafono' },
  { id: 'soldi', t: 'Controllare incassi e pagamenti', s: 'Chi ha pagato, chi no, il conto in banca', ore: 1.5, ic: 'moneta' },
  { id: 'sparso', t: 'Tenere insieme chat, mail e fogli', s: 'Le informazioni sono in dieci posti diversi', ore: 2, ic: 'cassetti' },
  { id: 'recensioni', t: 'Recensioni e passaparola', s: 'Chiederle, rispondere, farsi trovare', ore: 1, ic: 'stella' }
]

// i programmi che si collegano (le «API», ma al cliente si dice «collegamenti»)
export const COLLEGAMENTI = {
  calendario: { corto: 'Agenda', nome: 'Agenda', marca: 'Google Calendar o Outlook', ic: 'agenda', porta: ['Gli appuntamenti di oggi e della settimana', 'Le prenotazioni nuove, senza riscriverle'], facile: true },
  posta: { corto: 'Posta', nome: 'Posta', marca: 'Gmail o Outlook', ic: 'busta', porta: ['Le mail dei clienti, già divise per argomento', 'Le bozze di risposta pronte da approvare'], facile: true },
  whatsapp: { corto: 'WhatsApp', nome: 'WhatsApp', marca: 'WhatsApp Business', ic: 'chat', porta: ['I messaggi dei clienti in un posto solo', 'Promemoria e conferme, sempre con il vostro ok'], facile: false },
  social: { corto: 'Social', nome: 'Instagram e Facebook', marca: 'la pagina dell\'attività', ic: 'megafono', porta: ['I messaggi privati e i commenti', 'I post da programmare, scritti con voi'], facile: false },
  pagamenti: { corto: 'Pagamenti', nome: 'Pagamenti', marca: 'carte e link di pagamento', ic: 'carta', porta: ['Chi ha pagato e chi no, subito', 'Il link di pagamento dentro il messaggio'], facile: true },
  banca: { corto: 'Banca', nome: 'Conto in banca', marca: 'sola lettura, con il consenso della banca', ic: 'banca', porta: ['Entrate e uscite del giorno', 'I pagamenti abbinati ai clienti'], facile: true },
  fatture: { corto: 'Fatture', nome: 'Fatture', marca: 'il vostro programma o il commercialista', ic: 'foglio', porta: ['Le fatture emesse e da incassare', 'Il riepilogo pronto per il commercialista'], facile: false },
  sito: { corto: 'Sito', nome: 'Il vostro sito', marca: 'modulo contatti e prenotazioni', ic: 'globo', porta: ['Le richieste dal sito, subito in Mirion', 'Disponibilità sempre aggiornate'], facile: true },
  recensioni: { corto: 'Recensioni', nome: 'Recensioni Google', marca: 'la scheda della vostra attività', ic: 'stella', porta: ['Le recensioni nuove appena arrivano', 'Le risposte preparate da approvare'], facile: true },
  prenotazioni: { corto: 'Portali', nome: 'Portali di prenotazione', marca: 'Booking, Airbnb e simili', ic: 'letto', porta: ['Tutte le prenotazioni in un calendario solo', 'Niente doppie prenotazioni'], facile: true },
  portali: { corto: 'Portali', nome: 'Portali immobiliari', marca: 'le richieste che arrivano dagli annunci', ic: 'casa', porta: ['Tutte le richieste in un posto solo', 'Da quale portale arriva chi compra davvero'], facile: false },
  telefono: { corto: 'Telefono', nome: 'Il telefono', marca: 'le chiamate perse', ic: 'telefono', porta: ['Chi ha chiamato mentre eravate occupati', 'Un messaggio automatico a chi non ha trovato risposta'], facile: false }
}

// i settori: tutto quello che cambia da un cliente all'altro
export const SETTORI = {
  negozio: {
    nome: 'Negozio', ic: 'borsa', attivita: 'Il vostro negozio', titolare: 'Chiara',
    domande: ['Vendete anche online o solo in negozio?', 'I clienti vi scrivono per sapere se avete un articolo?', 'Avete una tessera fedeltà o una lista clienti?'],
    messaggio: { da: 'Valentina', canale: 'Instagram', testo: 'Ciao! Avete ancora il maglione verde della vetrina in taglia M? Fino a che ora siete aperti oggi?' },
    risposta: 'Ciao Valentina! Sì, il maglione verde in taglia M c\'è ancora: te lo teniamo da parte fino a domani sera. Oggi siamo aperti fino alle 19:30. Ti aspettiamo!',
    lavoro: { titolo: 'La vetrina della settimana', cosa: 'Prepara il post e la lista dei clienti da avvisare', righe: ['Post per Instagram: «Arrivati i maglioni di lana, cinque colori»', '18 clienti che hanno comprato lana l\'anno scorso', 'Messaggio per loro, da approvare: «Ti abbiamo tenuto d\'occhio i nuovi arrivi»', 'Promemoria: rifare la vetrina giovedì'] },
    mattino: ['Ieri 23 scontrini, 4 in più del martedì scorso', '3 messaggi su Instagram: 2 risposte già pronte da approvare', 'Il fornitore di borse consegna oggi tra le 10 e le 12', 'Valentina passa a ritirare il maglione tenuto da parte'],
    automazioni: [
      { id: 'n1', t: 'Articolo tenuto da parte', q: 'Un cliente chiede di tenere da parte un articolo', passi: ['Mirion lo segna con nome e scadenza', 'Il giorno dopo, se non è passato, prepara un messaggio gentile', 'Voi approvate e parte'] },
      { id: 'n2', t: 'Nuovi arrivi', q: 'Arriva merce nuova di una categoria', passi: ['Mirion trova i clienti che l\'hanno comprata prima', 'L\'IA scrive il messaggio e il post', 'Voi approvate e parte'] },
      { id: 'n3', t: 'Recensione dopo l\'acquisto', q: 'Un cliente fa un acquisto importante', passi: ['Due giorni dopo Mirion prepara il ringraziamento', 'Con il link per la recensione Google', 'Parte solo se lo accendete voi'] }
    ],
    collegamenti: ['social', 'whatsapp', 'pagamenti', 'banca', 'recensioni', 'sito', 'posta', 'fatture'],
    adesso: { numeri: [['Scontrini ieri', '23'], ['Messaggi da approvare', '2'], ['Articoli da parte', '5'], ['Recensioni nuove', '1']], agenda: [['10:00', 'Consegna fornitore borse'], ['12:30', 'Valentina ritira il maglione'], ['17:00', 'Pubblica il post dei nuovi arrivi']] }
  },
  ristorante: {
    nome: 'Bar e ristoranti', ic: 'piatto', attivita: 'Il vostro locale', titolare: 'Paolo',
    domande: ['Le prenotazioni arrivano più al telefono o sui messaggi?', 'Vi capita che qualcuno prenoti e non venga?', 'Chi fa gli ordini ai fornitori, e come?'],
    messaggio: { da: 'Marco R.', canale: 'WhatsApp', testo: 'Buonasera, avete un tavolo per 6 sabato alle 20:30? Uno di noi è celiaco.' },
    risposta: 'Buonasera Marco, sabato alle 20:30 abbiamo un tavolo per 6: ve lo segno. Per il vostro amico celiaco abbiamo primi e dolci senza glutine, avvisiamo la cucina. Vi mandiamo un promemoria sabato mattina.',
    lavoro: { titolo: 'L\'ordine ai fornitori', cosa: 'Guarda le prenotazioni del weekend e prepara gli ordini', righe: ['Weekend: 84 coperti prenotati, 20% in più della media', 'Ordine pesce per venerdì: da approvare', 'Ordine verdure: come la settimana scorsa più 3 casse', 'Menu del giorno da pubblicare sabato alle 11'] },
    mattino: ['Stasera 38 coperti prenotati, 2 tavoli ancora liberi', '1 tavolo da 6 con un celiaco: avvisata la cucina', '4 recensioni nuove, tutte da 5 stelle: risposte pronte', 'Il turno di stasera è al completo'],
    automazioni: [
      { id: 'r1', t: 'Promemoria prenotazione', q: 'C\'è una prenotazione per stasera', passi: ['Al mattino Mirion manda il promemoria con un tasto «Confermo»', 'Chi non conferma entro le 17 vi viene segnalato', 'Il tavolo si può liberare per la lista d\'attesa'] },
      { id: 'r2', t: 'Tavolo liberato', q: 'Qualcuno disdice', passi: ['Mirion guarda la lista d\'attesa', 'Scrive al primo della lista', 'Voi vedete tutto nell\'agenda della sera'] },
      { id: 'r3', t: 'Menu del giorno', q: 'Ogni mattina alle 11', passi: ['L\'IA prepara il post con il menu che le dettate', 'Voi lo guardate dal telefono', 'Si pubblica su Instagram e Facebook'] }
    ],
    collegamenti: ['whatsapp', 'telefono', 'social', 'recensioni', 'calendario', 'pagamenti', 'banca', 'fatture'],
    adesso: { numeri: [['Coperti stasera', '38'], ['Da confermare', '3'], ['Recensioni nuove', '4'], ['Ordini da approvare', '1']], agenda: [['11:00', 'Pubblica il menu del giorno'], ['17:00', 'Controllo conferme tavoli'], ['20:30', 'Tavolo da 6 (un celiaco)']] }
  },
  studio: {
    nome: 'Studi professionali', ic: 'valigetta', attivita: 'Il vostro studio', titolare: 'Andrea',
    domande: ['Quante mail di clienti ricevete al giorno?', 'Come vi mandano i clienti i documenti che vi servono?', 'Le scadenze dei clienti dove le tenete?'],
    messaggio: { da: 'Sig.ra Ferraris', canale: 'Mail', testo: 'Buongiorno, volevo sapere se avete ricevuto i documenti per la dichiarazione e quando devo passare a firmare.' },
    risposta: 'Buongiorno Sig.ra Ferraris, abbiamo ricevuto i documenti, grazie. Manca solo la ricevuta delle spese mediche di marzo: se riesce, ce la mandi rispondendo a questa mail. Per la firma le propongo giovedì alle 10 o venerdì alle 15.',
    lavoro: { titolo: 'I documenti che mancano', cosa: 'Controlla le pratiche e prepara i solleciti', righe: ['12 pratiche aperte per le dichiarazioni', '4 clienti devono ancora mandare documenti', 'Per ognuno, la mail con la lista di cosa manca: da approvare', 'Scadenza più vicina: 16 del mese, 3 clienti'] },
    mattino: ['Oggi 3 appuntamenti in studio, il primo alle 9:30', '11 mail nuove: 7 già smistate, 4 bozze di risposta pronte', '2 clienti hanno caricato documenti stanotte', 'Scadenza F24 tra 5 giorni per 3 clienti'],
    automazioni: [
      { id: 's1', t: 'Documenti in arrivo', q: 'Un cliente manda documenti per mail', passi: ['Mirion li salva nella cartella del cliente', 'L\'IA controlla cosa manca rispetto alla lista', 'Prepara la risposta con quello che manca'] },
      { id: 's2', t: 'Scadenze dei clienti', q: 'Mancano 7 giorni a una scadenza', passi: ['Mirion trova i clienti interessati', 'Prepara il promemoria per ognuno', 'Voi approvate in blocco'] },
      { id: 's3', t: 'Appuntamento confermato', q: 'Un cliente prenota un appuntamento', passi: ['Si segna in agenda', 'Il giorno prima parte il promemoria con cosa portare', 'Se disdice, l\'orario torna libero'] }
    ],
    collegamenti: ['posta', 'calendario', 'fatture', 'banca', 'pagamenti', 'sito', 'telefono', 'whatsapp'],
    adesso: { numeri: [['Appuntamenti oggi', '3'], ['Mail da approvare', '4'], ['Pratiche ferme', '4'], ['Scadenze vicine', '3']], agenda: [['09:30', 'Sig. Bertolino, successione'], ['11:00', 'Chiamata con la banca per Rossi Srl'], ['15:00', 'Sig.ra Ferraris, firma dichiarazione']] }
  },
  palestra: {
    nome: 'Palestre e trainer', ic: 'peso', attivita: 'La vostra palestra', titolare: 'Claudia',
    domande: ['Come prenotano i corsi i vostri iscritti?', 'Sapete chi sta per smettere di venire?', 'Come seguite chi si allena con la scheda?'],
    messaggio: { da: 'Luca', canale: 'WhatsApp', testo: 'Ciao, c\'è ancora posto al corso di functional di giovedì alle 19? Posso portare un amico a provare?' },
    risposta: 'Ciao Luca! Giovedì alle 19 ci sono ancora 3 posti: ti segno. Il tuo amico può venire a provare gratis, mi mandi il suo nome così lo aggiungo? Ricordatevi un asciugamano.',
    lavoro: { titolo: 'Chi sta per smettere', cosa: 'Trova gli iscritti che vengono meno e prepara un messaggio', righe: ['9 iscritti non vengono da più di 3 settimane', '4 hanno l\'abbonamento che scade questo mese', 'Messaggio personale per ognuno, da approvare', 'Proposta: una lezione con il trainer per ripartire'] },
    mattino: ['Oggi 6 corsi, 2 già pieni', '3 abbonamenti scadono questa settimana', 'Luca porta un amico in prova giovedì', '9 iscritti non vengono da 3 settimane: messaggi pronti'],
    automazioni: [
      { id: 'p1', t: 'Iscritto che sparisce', q: 'Un iscritto non viene da 3 settimane', passi: ['Mirion lo segnala al trainer', 'L\'IA prepara un messaggio personale', 'Voi approvate e parte'] },
      { id: 'p2', t: 'Abbonamento in scadenza', q: 'Mancano 7 giorni alla scadenza', passi: ['Mirion prepara il promemoria con il link per rinnovare', 'Chi rinnova viene segnato da solo', 'Chi no finisce nella lista da richiamare'] },
      { id: 'p3', t: 'Corso pieno', q: 'Un corso si riempie', passi: ['Mirion apre la lista d\'attesa', 'Se qualcuno disdice, scrive al primo', 'Il trainer vede la classe aggiornata'] }
    ],
    collegamenti: ['whatsapp', 'calendario', 'pagamenti', 'banca', 'social', 'recensioni', 'sito', 'fatture'],
    adesso: { numeri: [['Corsi oggi', '6'], ['Abbonamenti in scadenza', '3'], ['Da richiamare', '9'], ['Prove questa settimana', '2']], agenda: [['07:00', 'Pilates (pieno)'], ['18:00', 'Functional, 3 posti liberi'], ['19:30', 'Prova gratuita: amico di Luca']] }
  },
  ospitalita: {
    nome: 'B&B, case vacanza e Airbnb', ic: 'letto', attivita: 'La vostra struttura', titolare: 'Giulia',
    domande: ['Su quanti portali siete? Booking, Airbnb, il vostro sito?', 'Come date le informazioni per arrivare e per il check-in?', 'Chi si occupa delle pulizie tra un ospite e l\'altro?'],
    messaggio: { da: 'Familie Weber', canale: 'Booking', testo: 'Hello! We arrive on Friday around 22:00, is late check-in possible? Is there parking nearby?' },
    risposta: 'Hello! Late check-in is no problem: you will receive the door code on Friday morning. There is free parking 50 metres from the entrance, on the left. Have a good trip, see you on Friday!',
    lavoro: { titolo: 'Il cambio camere di sabato', cosa: 'Mette insieme partenze, arrivi e pulizie', righe: ['Sabato: 3 partenze e 2 arrivi', 'Turno pulizie per Elisa dalle 11 alle 15, da approvare', 'Messaggio di benvenuto con il codice della porta per i Weber', 'Richiesta recensione per chi parte'] },
    mattino: ['Oggi 2 arrivi e 1 partenza', 'I Weber arrivano tardi: codice della porta già pronto', 'Occupazione del mese: 78%, una notte vuota martedì', '1 recensione nuova su Booking: risposta pronta'],
    automazioni: [
      { id: 'o1', t: 'Benvenuto prima dell\'arrivo', q: 'Mancano 2 giorni all\'arrivo di un ospite', passi: ['Mirion manda come arrivare e le regole della casa', 'Nella sua lingua', 'Il giorno dell\'arrivo parte il codice della porta'] },
      { id: 'o2', t: 'Pulizie dopo la partenza', q: 'Un ospite fa il check-out', passi: ['Mirion avvisa chi fa le pulizie', 'Segna la camera «da pulire» e poi «pronta»', 'Voi vedete tutto dal telefono'] },
      { id: 'o3', t: 'Recensione dopo il soggiorno', q: 'Il giorno dopo la partenza', passi: ['L\'IA prepara un ringraziamento personale', 'Con il link per la recensione', 'Parte solo se lo accendete voi'] }
    ],
    collegamenti: ['prenotazioni', 'calendario', 'posta', 'whatsapp', 'pagamenti', 'banca', 'recensioni', 'sito'],
    adesso: { numeri: [['Arrivi oggi', '2'], ['Partenze', '1'], ['Occupazione del mese', '78%'], ['Recensioni nuove', '1']], agenda: [['10:30', 'Partenza camera Glicine'], ['12:00', 'Pulizie camera Glicine'], ['22:00', 'Arrivo famiglia Weber']] }
  },
  immobiliare: {
    nome: 'Agenzie immobiliari', ic: 'casa', attivita: 'La vostra agenzia', titolare: 'Elena',
    domande: ['Da quanti portali vi arrivano le richieste?', 'Quanto tempo passa prima di rispondere a una richiesta?', 'Come tenete traccia di chi cerca casa?'],
    messaggio: { da: 'Davide Conti', canale: 'Portale immobiliare', testo: 'Buongiorno, il trilocale in centro è ancora disponibile? Si può vedere sabato mattina?' },
    risposta: 'Buongiorno Davide, sì, il trilocale in centro è disponibile. Sabato mattina possiamo alle 10 o alle 11:30: quale preferisce? Le mando intanto la scheda completa con le foto e il video.',
    lavoro: { titolo: 'Chi cerca quello che avete', cosa: 'Incrocia gli immobili nuovi con i clienti in cerca', righe: ['Nuovo bilocale in via Roma', '6 clienti in rubrica cercano qualcosa di simile', 'Messaggio con la scheda per ognuno, da approvare', 'Proposta: visite di gruppo sabato mattina'] },
    mattino: ['14 richieste dai portali da ieri, 9 già risposte', '4 visite oggi, la prima alle 10', 'Un mandato scade tra 10 giorni', '6 clienti adatti al bilocale nuovo'],
    automazioni: [
      { id: 'i1', t: 'Richiesta dal portale', q: 'Arriva una richiesta da un annuncio', passi: ['Mirion la mette in elenco con il portale da cui arriva', 'L\'IA prepara la risposta con gli orari di visita', 'Voi approvate e parte'] },
      { id: 'i2', t: 'Dopo la visita', q: 'Finisce una visita', passi: ['Il giorno dopo parte un messaggio per sapere com\'è andata', 'La risposta si salva nella scheda del cliente', 'Se è interessato, vi avvisa'] },
      { id: 'i3', t: 'Mandato in scadenza', q: 'Mancano 15 giorni alla scadenza', passi: ['Mirion lo segnala', 'Prepara il resoconto per il proprietario', 'Mette in agenda la telefonata'] }
    ],
    collegamenti: ['portali', 'posta', 'calendario', 'whatsapp', 'social', 'sito', 'recensioni', 'banca'],
    adesso: { numeri: [['Richieste da ieri', '14'], ['Visite oggi', '4'], ['Risposte da approvare', '5'], ['Mandati in scadenza', '1']], agenda: [['10:00', 'Visita trilocale in centro'], ['12:00', 'Firma proposta, villa'], ['16:30', 'Visita bilocale via Roma']] }
  },
  artigiano: {
    nome: 'Artigiani e imprese', ic: 'chiave', attivita: 'La vostra impresa', titolare: 'Roberto',
    domande: ['Come vi arrivano le richieste di lavoro?', 'Quanto tempo ci mettete a fare un preventivo?', 'Come vi ricordate di chi deve ancora pagare?'],
    messaggio: { da: 'Sig. Gallo', canale: 'WhatsApp', testo: 'Buongiorno, ho una perdita sotto il lavandino della cucina. Quando potete passare? E più o meno quanto viene?' },
    risposta: 'Buongiorno Sig. Gallo, possiamo passare domani tra le 8 e le 9 o dopodomani nel pomeriggio. Per la cifra le mandiamo il preventivo dopo aver visto il guasto. Intanto, se riesce, chiuda il rubinetto sotto il lavandino.',
    lavoro: { titolo: 'Il preventivo', cosa: 'Dalle note del sopralluogo al preventivo pulito', righe: ['Note dettate al telefono: «sifone da cambiare, tubo rovinato, due ore»', 'Preventivo con materiali e ore, nel vostro formato', 'Mail al cliente con il preventivo, da approvare', 'Promemoria: richiamare tra 3 giorni se non risponde'] },
    mattino: ['Oggi 3 interventi, il primo alle 8 in via Garibaldi', '2 richieste nuove stanotte: risposte pronte', '1 preventivo in attesa da 5 giorni', '2 fatture da incassare, scadute da una settimana'],
    automazioni: [
      { id: 'a1', t: 'Richiesta di intervento', q: 'Arriva una richiesta su WhatsApp', passi: ['L\'IA capisce cosa serve e quanto è urgente', 'Propone due orari liberi della vostra agenda', 'Voi approvate e parte'] },
      { id: 'a2', t: 'Preventivo senza risposta', q: 'Un preventivo è fermo da 5 giorni', passi: ['Mirion ve lo ricorda', 'Prepara un messaggio gentile per il cliente', 'Voi decidete se mandarlo'] },
      { id: 'a3', t: 'Fattura scaduta', q: 'Una fattura non è pagata alla scadenza', passi: ['Mirion lo vede dal conto in banca', 'Prepara il sollecito con il link per pagare', 'Parte solo con il vostro ok'] }
    ],
    collegamenti: ['whatsapp', 'calendario', 'posta', 'fatture', 'banca', 'pagamenti', 'telefono', 'recensioni'],
    adesso: { numeri: [['Interventi oggi', '3'], ['Richieste nuove', '2'], ['Preventivi fermi', '1'], ['Fatture da incassare', '2']], agenda: [['08:00', 'Via Garibaldi, caldaia'], ['11:00', 'Sopralluogo bagno, Sig.ra Musso'], ['15:00', 'Sig. Gallo, perdita lavandino']] }
  },
  estetica: {
    nome: 'Parrucchieri ed estetisti', ic: 'forbici', attivita: 'Il vostro salone', titolare: 'Sara',
    domande: ['Quante telefonate per appuntamenti ricevete mentre lavorate?', 'Vi capita che qualcuno non venga senza avvisare?', 'Ricordate ai clienti quando è ora di tornare?'],
    messaggio: { da: 'Francesca', canale: 'Instagram', testo: 'Ciao! Vorrei fare colore e piega, avete posto venerdì pomeriggio?' },
    risposta: 'Ciao Francesca! Venerdì abbiamo posto alle 14:30 o alle 16:00, per colore e piega calcola circa due ore. Quale orario ti va meglio? Ti mando un promemoria il giorno prima.',
    lavoro: { titolo: 'Chi deve tornare', cosa: 'Trova i clienti che è ora di richiamare', righe: ['14 clienti hanno fatto il colore più di 6 settimane fa', 'Messaggio personale per ognuno, da approvare', 'Gli orari liberi della prossima settimana dentro il messaggio', 'Chi risponde viene segnato in agenda'] },
    mattino: ['Oggi 9 appuntamenti, un buco alle 15', '2 richieste su Instagram: risposte pronte', '14 clienti da richiamare per il colore', 'Tutti gli appuntamenti di oggi hanno confermato'],
    automazioni: [
      { id: 'e1', t: 'Promemoria il giorno prima', q: 'C\'è un appuntamento domani', passi: ['Parte il promemoria con «Confermo» e «Sposto»', 'Chi sposta sceglie da solo un altro orario', 'L\'agenda si aggiorna da sola'] },
      { id: 'e2', t: 'È ora di tornare', q: 'Sono passate 6 settimane dall\'ultimo colore', passi: ['Mirion trova il cliente', 'L\'IA prepara un messaggio con due orari liberi', 'Voi approvate e parte'] },
      { id: 'e3', t: 'Buco in agenda', q: 'Qualcuno disdice', passi: ['Mirion guarda chi aveva chiesto quell\'orario', 'Gli scrive per primo', 'Il buco si riempie senza telefonate'] }
    ],
    collegamenti: ['social', 'whatsapp', 'calendario', 'telefono', 'pagamenti', 'banca', 'recensioni', 'sito'],
    adesso: { numeri: [['Appuntamenti oggi', '9'], ['Confermati', '9 su 9'], ['Da richiamare', '14'], ['Messaggi da approvare', '2']], agenda: [['09:00', 'Elisa, taglio e piega'], ['14:30', 'Francesca, colore e piega'], ['15:00', 'Libero: proposto a 2 clienti']] }
  }
}

// «Fatela voi»: la regola costruita insieme al cliente
export const QUANDO = [
  { id: 'messaggio', t: 'Arriva un messaggio', passo: 'Arriva un messaggio da un cliente' },
  { id: 'prenotazione', t: 'Qualcuno prenota', passo: 'Un cliente prenota un appuntamento' },
  { id: 'pagamento', t: 'Arriva un pagamento', passo: 'Un pagamento arriva sul conto' },
  { id: 'assente', t: 'Un cliente non torna da un mese', passo: 'Un cliente non si vede da 30 giorni' },
  { id: 'recensione', t: 'Arriva una recensione', passo: 'Arriva una recensione nuova' },
  { id: 'lunedi', t: 'Ogni lunedì mattina', passo: 'È lunedì, sono le 8' }
]
export const ALLORA = [
  { id: 'risposta', t: 'L\'IA prepara la risposta', passo: 'L\'IA scrive la risposta con il vostro tono' },
  { id: 'promemoria', t: 'Promemoria il giorno prima', passo: 'Mirion programma il promemoria per il giorno prima' },
  { id: 'agenda', t: 'Lo segna in agenda', passo: 'Mirion lo segna in agenda' },
  { id: 'avviso', t: 'Mi avvisa sul telefono', passo: 'Arriva un avviso sul vostro telefono' },
  { id: 'riassunto', t: 'Prepara il riassunto', passo: 'Mirion prepara il riassunto della settimana' },
  { id: 'grazie', t: 'Scrive un grazie', passo: 'L\'IA prepara un ringraziamento personale' }
]

// le tappe del giro, nell'ordine in cui Sava le fa
export const TAPPE = [
  { id: 'inizio', nome: 'Il vostro lavoro', ic: 'valigetta' },
  { id: 'domande', nome: 'Il tempo', ic: 'orologio' },
  { id: 'ia', nome: 'Agenti IA', ic: 'scintilla' },
  { id: 'collegamenti', nome: 'Collegamenti', ic: 'presa' },
  { id: 'automazioni', nome: 'Automazioni', ic: 'ingranaggi' },
  { id: 'adesso', nome: 'Tutto insieme', ic: 'cruscotto' },
  { id: 'fine', nome: 'Prossimo passo', ic: 'stretta' }
]

// il copione di Sava, tappa per tappa: come aprire, cosa chiedere, cosa far toccare, e cosa rispondere se il cliente dice…
export const COPIONE = {
  inizio: {
    apri: 'Buongiorno, sono Sava di Mirion. Vi rubo dieci minuti: vi faccio vedere cosa può fare un assistente digitale per un\'attività come la vostra. Oggi non vendo niente, mi interessa capire come lavorate.',
    chiedi: ['Di cosa vi occupate, di preciso?', 'Quante persone lavorano con voi?', 'Cosa usate oggi per appuntamenti, messaggi e conti? Agenda di carta, WhatsApp, Excel, un gestionale?'],
    mostra: 'Tocca il loro settore e scrivi il nome dell\'attività: da qui in poi la demo parla di loro, con esempi del loro lavoro.',
    obiezioni: [
      ['Adesso non ho tempo', 'Sono dieci minuti, e se non vi interessa me lo dite subito. Se preferite vi lascio il volantino con la tessera: con il codice vedete la demo quando volete.'],
      ['Ho già un gestionale', 'Benissimo: Mirion non lo deve per forza sostituire. Si mette sopra e collega quello che usate già.'],
      ['Sono negato con la tecnologia', 'È fatto per chi non ha tempo di imparare: si usa dal telefono come WhatsApp, e all\'inizio lo impostiamo noi.']
    ]
  },
  domande: {
    apri: 'Facciamo una cosa veloce: segnate voi dove se ne va il tempo durante la settimana. Toccate solo quello che vi riconoscete.',
    chiedi: ['Qual è la cosa più noiosa che fate ogni giorno?', 'Quante volte al giorno rispondete alle stesse domande?', 'Vi è mai capitato di perdere un cliente perché avete risposto tardi?'],
    mostra: 'Passa il tablet al cliente e lascia che tocchi lui le voci. Il numero in basso è una stima indicativa delle ore: non insistere sul numero, chiedi se gli torna.',
    obiezioni: [
      ['Da noi va tutto bene così', 'Perfetto. Allora vediamo solo se c\'è qualcosa che vi fa risparmiare mezz\'ora al giorno. Se non c\'è, ve lo dico io.'],
      ['Il numero di ore è esagerato', 'È solo una stima: ditemi voi quanto vi torna. Anche un\'ora a settimana sono più di cinquanta ore l\'anno.']
    ]
  },
  ia: {
    apri: 'Un agente IA è come un collaboratore che legge, scrive e prepara. Lavora anche quando siete occupati o di notte, e soprattutto non manda niente senza il vostro sì.',
    chiedi: ['Chi risponde ai messaggi quando siete occupati?', 'Come scrivete ai clienti: date del tu o del lei?', 'C\'è un documento che scrivete sempre uguale?'],
    mostra: 'Tocca «Risponde ai messaggi»: arriva il messaggio, l\'IA scrive la risposta e il cliente tocca «Approva e invia». Poi prova «Il lavoro noioso» e «Il riassunto del mattino».',
    obiezioni: [
      ['E se l\'IA sbaglia?', 'Per questo nulla parte da solo: vedete la bozza, la cambiate se serve e decidete voi. Più la usate, più scrive come voi.'],
      ['I clienti se ne accorgono', 'Scrive con il vostro tono e con le vostre informazioni. Se preferite, firma come assistente dell\'attività.'],
      ['Dove finiscono i miei dati?', 'I dati restano vostri. Prima di partire vi diamo da firmare i documenti sulla privacy, e decidete voi cosa collegare e cosa no.']
    ]
  },
  collegamenti: {
    apri: 'I collegamenti sono come le prese di corrente tra i programmi: invece di copiare a mano da un posto all\'altro, si parlano da soli. Teniamo quello che usate già.',
    chiedi: ['Quali di questi usate già?', 'Dove vi arrivano oggi prenotazioni e messaggi?', 'C\'è qualcosa che copiate a mano da un programma all\'altro?'],
    mostra: 'Fai toccare «Collega» su due o tre servizi che usano: vedono che si accede con il loro account e che le password non le vediamo mai. Il cerchio al centro si accende.',
    obiezioni: [
      ['Devo cambiare programmi?', 'No: teniamo quelli che usate. Mirion li mette insieme in una schermata sola.'],
      ['È complicato da installare?', 'Le cose semplici le collegate voi con un tocco, come avete appena visto. Il resto lo installiamo noi quando veniamo da voi.'],
      ['Mi fido poco a dare accesso alla banca', 'È in sola lettura: Mirion vede i movimenti, non può spostare soldi. E il consenso lo date voi dalla vostra banca, e lo togliete quando volete.']
    ]
  },
  automazioni: {
    apri: 'Un\'automazione è una regola: quando succede questo, Mirion fa quello. Per esempio il promemoria che parte da solo il giorno prima dell\'appuntamento.',
    chiedi: ['C\'è qualcosa che fate sempre uguale, ogni giorno o ogni settimana?', 'Quanti clienti in un mese non si presentano o spariscono?', 'Se poteste togliervi un compito domani, quale sarebbe?'],
    mostra: 'Tocca «Prova» su una regola: si vede passo per passo, e si ferma dove serve il loro ok. Poi costruisci una regola con loro nel riquadro «Fatela voi».',
    obiezioni: [
      ['Non voglio che i clienti ricevano messaggi a caso', 'Ogni regola la accendete e spegnete voi, e quelle che scrivono ai clienti aspettano il vostro ok.'],
      ['Le mie cose sono troppo particolari', 'Proprio per questo: le regole le scriviamo attorno a come lavorate voi, non il contrario.']
    ]
  },
  adesso: {
    apri: 'E questo è il risultato: una schermata sola, la mattina, con quello che conta oggi. Funziona anche senza IA: l\'IA aiuta, ma non è indispensabile.',
    chiedi: ['Cosa vorreste vedere qui appena aprite la mattina?', 'Lo guardereste più dal telefono o dal computer?', 'Chi altro in attività dovrebbe vederlo?'],
    mostra: 'Fai notare i numeri del giorno, le cose da approvare con un tocco e le regole che hanno lavorato di notte. Tocca «Approva» su una riga.',
    obiezioni: [
      ['Quanto costa?', 'Dipende da cosa vi serve davvero: per questo vi ho fatto le domande. Marco vi prepara una proposta su misura, senza impegno.'],
      ['Devo imparare un programma nuovo?', 'È una schermata sola, pensata per il telefono. E all\'inizio la impostiamo noi con voi.'],
      ['E se un giorno smetto?', 'I dati sono vostri: ve li portate via quando volete.']
    ]
  },
  fine: {
    apri: 'Se vi è piaciuto, il prossimo passo è semplice: lasciate un contatto e vi richiamiamo per capire insieme cosa serve davvero a voi.',
    chiedi: ['Chi decide in attività su queste cose?', 'Qual è il momento migliore per sentirci?', 'C\'è una cosa sola che vorreste partisse per prima?'],
    mostra: 'Compila i campi insieme a loro e tocca «Salva sul tablet»: il contatto resta nella lista «Contatti raccolti» qui nel copione. Se vogliono, mandano loro il messaggio a Marco su WhatsApp.',
    obiezioni: [
      ['Ci devo pensare', 'Certo. Vi lascio il volantino con la tessera: con il codice rivedete la demo quando volete, con calma.'],
      ['Mandatemi qualcosa per mail', 'Segno la mail e vi mandiamo il riepilogo di quello che avete scelto oggi.'],
      ['Ne parlo con il socio', 'Benissimo: se volete, la prossima volta passo quando c\'è anche lui e rifacciamo il giro insieme.']
    ]
  }
}
