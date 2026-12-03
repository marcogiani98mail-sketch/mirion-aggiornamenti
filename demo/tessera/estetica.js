// La demo per centri estetici e parrucchieri (1-12-2026). Salone inventato: «Atelier Bellezza», 3 persone e 2 cabine.
// Niente prezzi né offerte di Mirion; gli euro qui sono quelli inventati del salone. Niente dati sanitari: solo preferenze.
export default {
  k: 'be', nome: 'Mirion per centri estetici e parrucchieri', breve: 'estetica e parrucchieri', sopra: 'per centri estetici e parrucchieri', icona: 'forbici',
  attivita: 'Atelier Bellezza', segnaposto: 'Es. Salone Elena',
  titolo: 'Appuntamenti, promemoria, clienti da richiamare e magazzino in un posto solo, con l\'IA che scrive per voi',
  sotto: 'Le clienti prenotano dal telefono, il promemoria parte da solo e chi non torna da un po\' riceve un messaggio. Il magazzino si conta da solo, le recensioni hanno la risposta pronta. Voi pensate alle clienti.',
  punti: ['Agenda per poltrona e cabina', 'Prenotazioni online dal telefono', 'Promemoria che riducono chi non si presenta', 'Clienti da richiamare, al momento giusto', 'Prodotti e magazzino sotto controllo'],
  collegati: 'WhatsApp Business, Instagram, Google (profilo e recensioni), Google Calendar, la cassa, la banca.',
  pagine: [
    { id: 'oggi', nome: 'Oggi', icona: 'house', titolo: 'Buongiorno, Atelier Bellezza', sotto: 'Oggi 14 appuntamenti, 2 buchi liberi e 1 disdetta già riempita.',
      spiega: ['La giornata in una pagina: gli appuntamenti di ognuna, i buchi liberi e quello che Mirion propone.', 'Si aggiorna da sola quando una cliente prenota o disdice.'],
      blocchi: [
        { tipo: 'numeri', voci: [['14', 'Appuntamenti oggi'], ['2', 'Buchi liberi', true], ['0', 'Mancate presenze questa settimana'], ['4,9', 'Voto su Google'], ['6', 'Da richiamare']] },
        { tipo: 'due', a: [
          { tipo: 'lista', id: 'propone', titolo: 'Mirion propone', icona: 'sparkle', voci: [
            { id: 'p1', i: 'chat', t: 'Riempire il buco delle 15:30 con Giulia', s: 'Giulia aveva chiesto «se si libera qualcosa oggi». Messaggio pronto.', az: ['Manda', 'Messaggio mandato a Giulia.', 'paper-plane-right', 'Mandato'] },
            { id: 'p2', i: 'carrello', t: 'Ordinare la tinta 6.1', s: 'Ne restano 2 tubetti, con le prenotazioni della settimana ne servono 5.', az: ['Ordina', 'Ordine pronto per il fornitore.', 'carrello', 'Ordinato'] },
            { id: 'p3', i: 'stella', t: 'Rispondere alla recensione di Martina', s: 'Risposta già scritta.', az: ['Pubblica', 'Risposta pubblicata su Google.', 'paper-plane-right', 'Pubblicata'] }
          ] }
        ], b: [
          { tipo: 'settimana', titolo: 'Le prossime giornate', giorni: [
            [{ ora: '9:00', t: 'Piega · Sara', s: 'Elena', c: '#ff9ec7' }, { ora: '10:00', t: 'Colore · Franca', s: 'Elena · 2 ore', c: '#c58cff' }, { ora: '11:00', t: 'Pulizia viso · Alice', s: 'Cabina 1 · Marta', c: '#9ff0c2' }, { ora: '15:30', t: 'Libero', s: 'Mirion: proposto a Giulia', c: '#ffcf8a' }],
            [{ ora: '9:30', t: 'Taglio · Paolo', s: 'Chiara', c: '#8fb8ff' }, { ora: '14:00', t: 'Manicure · Rita', s: 'Cabina 2 · Marta', c: '#9ff0c2' }],
            [{ ora: '10:00', t: 'Sposa · prova trucco', s: 'Cabina 1 · Marta', c: '#ff9ec7' }],
            [{ t: 'Quasi piena', s: '1 posto alle 17', c: '#c58cff' }],
            [{ t: 'Piena', s: 'Lista d\'attesa: 3', c: '#c58cff' }]
          ] }
        ] }
      ] },
    { id: 'prenotazioni', nome: 'Prenotazioni online', icona: 'device-mobile', titolo: 'Le clienti prenotano dal telefono', sotto: 'Dal vostro Instagram, da Google o da un link su WhatsApp: scelgono il servizio e l\'orario libero.',
      spiega: ['Una pagina con il vostro nome dove le clienti prenotano da sole, a qualunque ora: scelgono il servizio, chi lo fa e l\'orario libero. L\'appuntamento entra nella vostra agenda.', 'Voi decidete quali servizi si prenotano online e quali no.'],
      blocchi: [
        { tipo: 'numeri', voci: [['38%', 'Prenotazioni online questo mese', true], ['22', 'Arrivate di sera o di domenica'], ['11', 'Da Instagram'], ['7', 'Da Google']] },
        { tipo: 'due', a: [
          { tipo: 'telefono', titolo: 'Quello che vede la cliente', nome: 'Atelier Bellezza', sotto: 'Prenota il tuo appuntamento', righe: [
            { t: 'Servizio', s: 'Colore e piega' }, { t: 'Con chi', s: 'Elena' }, { t: 'Giovedì · 10:00', s: 'libero', scelta: true }, { t: 'Giovedì · 11:30', s: 'libero' }
          ], bottone: 'Prenota', avviso: 'Prenotato: giovedì alle 10 con Elena. Il promemoria partirà mercoledì.' }
        ], b: [
          { tipo: 'lista', titolo: 'Arrivate stanotte', icona: 'calendar-plus', voci: [
            { i: 'device-mobile', t: 'Laura · colore e piega', s: 'Giovedì 10:00 con Elena · prenotata alle 23:14 da Instagram', pill: 'Online', pc: 'ok' },
            { i: 'device-mobile', t: 'Beatrice · ceretta', s: 'Venerdì 17:00 cabina 2 · prenotata alle 7:02 da Google', pill: 'Online', pc: 'ok' }
          ] }
        ] }
      ] },
    { id: 'promemoria', nome: 'Promemoria e disdette', icona: 'bell', titolo: 'Meno appuntamenti saltati', sotto: 'Il promemoria parte da solo il giorno prima. Se una cliente disdice, il posto si propone a chi aspetta.',
      spiega: ['Il giorno prima ogni cliente riceve il promemoria su WhatsApp con «Confermo» o «Devo spostare». Se disdice, Mirion propone subito il posto a chi è in lista d\'attesa.', 'I testi li scegliete voi.'],
      blocchi: [
        { tipo: 'due', a: [
          { tipo: 'chat', titolo: 'Franca · promemoria di domani', da: 'WhatsApp', msg: [
            { mio: true, t: 'Ciao Franca! Ti ricordiamo l\'appuntamento di domani alle 10 con Elena per colore e piega. Confermi?', s: 'Partito da solo ieri alle 18' },
            { t: 'Devo spostare, scusate! Venerdì si può?', s: 'Franca · 18:20' },
            { mio: true, t: 'Certo! Venerdì alle 9:30 con Elena, va bene?', s: 'Bozza di Mirion · da mandare' }
          ], ia: { bottone: 'Riempi il buco', titolo: 'Il posto di domani alle 10', testo: 'Il posto di domani alle 10 con Elena è libero. In lista d\'attesa per quell\'orario ci sono Giulia e Carla.\n\nMessaggio pronto per Giulia (ha chiesto per prima): «Ciao Giulia, si è liberato domani alle 10 con Elena: lo vuoi?». Se non risponde entro un\'ora, lo propongo a Carla.' } }
        ], b: [
          { tipo: 'auto', id: 'auto-prom', titolo: 'Messaggi che partono da soli', voci: [
            { k: 'promemoria', i: 'bell', t: 'Promemoria del giorno prima', quando: 'il giorno prima, alle 18', fa: 'manda il promemoria con «Confermo» e «Devo spostare»' },
            { k: 'attesa', i: 'users-three', t: 'Lista d\'attesa', quando: 'una cliente disdice', fa: 'propone il posto alla prima in attesa' },
            { k: 'grazie', i: 'stella', t: 'Grazie e recensione', quando: 'due giorni dopo un trattamento nuovo', fa: 'chiede come si è trovata e due righe su Google' },
            { k: 'compleanno', i: 'sparkle', t: 'Auguri di compleanno', quando: 'il giorno del compleanno', fa: 'manda gli auguri dal salone' }
          ] }
        ] }
      ] },
    { id: 'clienti', nome: 'Clienti', icona: 'users-three', titolo: 'Le clienti, e chi va richiamato', sotto: 'Ogni cliente con i suoi servizi, le sue preferenze e quando dovrebbe tornare.',
      spiega: ['La scheda di ogni cliente: servizi fatti, preferenze (la tinta, chi preferisce), e quando di solito torna. Chi non torna da più del solito compare fra le «da richiamare».', 'Solo preferenze di lavoro: niente dati sanitari.'],
      blocchi: [
        { tipo: 'numeri', voci: [['412', 'Clienti'], ['6', 'Da richiamare', true], ['31', 'Nuove quest\'anno'], ['5,2', 'Settimane fra una visita e l\'altra']] },
        { tipo: 'lista', id: 'richiamare', titolo: 'Da richiamare', icona: 'telefono', sotto: 'Non tornano da più del solito.', ia: { bottone: 'Scrivi i messaggi', titolo: 'Messaggi pronti', testo: 'A Sonia: «Ciao Sonia! È un po\' che non ti vediamo, il tuo colore ha bisogno di una rinfrescata? Giovedì Elena ha posto alle 11.»\n\nA Federica: «Ciao Federica, come stai? Se vuoi, venerdì pomeriggio Marta ha libera la cabina per la pulizia del viso.»\n\nA Rosa: «Ciao Rosa, ti aspettiamo per la piega! Questa settimana abbiamo posto martedì e mercoledì mattina.»' }, voci: [
          { i: 'users-three', t: 'Sonia · colore ogni 5 settimane', s: 'Ultima volta 9 settimane fa', pill: '+4 settimane', pc: 'att' },
          { i: 'users-three', t: 'Federica · pulizia viso ogni 2 mesi', s: 'Ultima volta 3 mesi fa', pill: '+1 mese', pc: 'att' },
          { i: 'users-three', t: 'Rosa · piega ogni settimana', s: 'Ultima volta 3 settimane fa', pill: '+2 settimane', pc: 'att' }
        ] },
        { tipo: 'testo', titolo: 'La scheda di Franca', icona: 'notebook', p: ['Colore 6.1 con riflesso cenere, 30 minuti di posa. Preferisce Elena, il giovedì mattina.', 'Ultimi servizi: colore e piega (3 settimane fa), taglio (2 mesi fa). Prodotti comprati: maschera ristrutturante.'] }
      ] },
    { id: 'magazzino', nome: 'Prodotti e magazzino', icona: 'carrello', titolo: 'Prodotti, tinte e ordini', sotto: 'Il magazzino si scala da solo con i servizi fatti, l\'ordine si prepara prima che finisca.',
      spiega: ['Ogni servizio usa i suoi prodotti: Mirion li scala dal magazzino e vi avvisa prima che finiscano, con l\'ordine pronto. Si vedono anche i prodotti che vendete di più alle clienti.', 'L\'ordine lo approvate voi.'],
      blocchi: [
        { tipo: 'lista', id: 'scorte', titolo: 'In esaurimento', icona: 'carrello', voci: [
          { id: 'o1', i: 'goccia', t: 'Tinta 6.1 · 2 tubetti', s: 'Servono 5 per le prenotazioni della settimana', az: ['Ordina', 'Ordine pronto per il fornitore.', 'carrello', 'Ordinato'] },
          { id: 'o2', i: 'goccia', t: 'Ossigeno 20 vol · 1 litro', s: 'Basta fino a giovedì', az: ['Ordina', 'Aggiunto allo stesso ordine.', 'carrello', 'Ordinato'] },
          { i: 'goccia', t: 'Cera tiepida · 6 barattoli', s: 'Basta per 3 settimane', pill: 'Ok', pc: 'ok' }
        ] },
        { tipo: 'barre', titolo: 'Prodotti venduti alle clienti, novembre', ia: { bottone: 'Cosa consiglio?', titolo: 'Il mese dei prodotti', testo: 'La maschera ristrutturante si vende quasi sempre dopo il colore (14 su 22): conviene tenerne almeno 8 in negozio.\n\nLo shampoo per capelli ricci è fermo da 2 mesi: proporlo alle 9 clienti con i capelli ricci che vengono questo mese.' }, voci: [['Maschera ristrutturante', 22, '22'], ['Siero per le punte', 15, '15'], ['Crema mani', 11, '11'], ['Shampoo ricci', 2, '2']] }
      ] },
    { id: 'social', nome: 'Recensioni e social', icona: 'stella', titolo: 'Recensioni e Instagram', sotto: 'Le recensioni con la risposta pronta, e le idee per i post della settimana.',
      spiega: ['Le recensioni di Google con la risposta preparata dall\'IA, e un calendario dei post con le idee e i testi pronti, dai lavori della settimana.', 'Pubblicate voi, quando volete.'],
      blocchi: [
        { tipo: 'due', a: [
          { tipo: 'lista', titolo: 'Recensioni da rispondere', icona: 'stella', ia: { bottone: 'Scrivi le risposte', titolo: 'Risposte pronte', testo: 'A Martina: «Grazie mille Martina! Siamo felici che il nuovo taglio ti piaccia così tanto. Ti aspettiamo, Elena e tutto l\'Atelier.»\n\nA Luisa: «Grazie Luisa, ci dispiace per l\'attesa di sabato: da questa settimana il sabato abbiamo una persona in più. Speriamo di rivederti presto.»' }, voci: [
            { i: 'stella', t: 'Martina · 5 stelle', s: '«Elena è bravissima, adoro il nuovo taglio!»', pill: 'Nuova', pc: 't' },
            { i: 'stella', t: 'Luisa · 4 stelle', s: '«Tutto bene, ma sabato ho aspettato 20 minuti.»', pill: 'Da curare', pc: 'att' }
          ] }
        ], b: [
          { tipo: 'ia', bottoneBlocco: true, titoloBlocco: 'I post della settimana', sotto: 'Dai lavori fatti e dai posti liberi.', bottone: 'Idee per 3 post', titolo: 'Tre post pronti', testo: '1. Lunedì · Prima e dopo del colore di Franca (con il suo permesso): «Dal castano spento al cioccolato luminoso, in due ore con Elena.»\n2. Mercoledì · Video di 15 secondi della manicure semipermanente: «Il rosso di dicembre è arrivato.» Con il link per prenotare.\n3. Venerdì · «Ultimi posti per le feste»: i giorni liberi prima di Natale, presi dall\'agenda.' }
        ] }
      ] },
    { id: 'agenti', nome: 'Agenti e automatismi', icona: 'robot', titolo: 'Mirion lavora mentre voi avete le mani occupate', sotto: 'Gli agenti preparano risposte e spostamenti; alle clienti parte solo quello che approvate.',
      spiega: ['Un agente è un aiutante dell\'IA che lavora mentre avete le mani occupate: legge i messaggi di WhatsApp e Instagram, prepara le risposte, propone come spostare gli appuntamenti e riempire i buchi. Quello che arriva alle clienti aspetta il vostro «Approva».', 'Decidete voi cosa può fare da solo.'],
      blocchi: [
        { tipo: 'agente', id: 'reception', titolo: 'La reception', stato: 'Ha lavorato oggi', fa: 'Mentre lavorate legge i messaggi e vi prepara risposte e spostamenti: alle clienti parte solo quello che approvate.', voci: [
          { id: 'a1', t: 'Ha preparato 5 risposte su orari e servizi', s: 'Instagram e WhatsApp · pronte da mandare', az: ['Approva', 'Risposte mandate.', 'check', 'Mandate'] },
          { id: 'a2', t: 'Propone di spostare Franca a venerdì alle 9:30', s: 'Lei ha chiesto di spostare: è libero. Approvate e glielo scrive', az: ['Approva', 'Spostata: Franca è avvisata.', 'check', 'Spostata'] },
          { id: 'a3', t: 'Una sposa chiede trucco e acconciatura per il 14 giugno', s: 'Ha preparato la risposta con la prova trucco: da approvare' }
        ] },
        { tipo: 'auto', id: 'auto-sal', titolo: 'Altri automatismi', voci: [
          { k: 'richiamo', i: 'telefono', t: 'Clienti da richiamare', quando: 'una cliente supera il suo solito', fa: 'prepara il messaggio con un posto libero' },
          { k: 'scorte', i: 'carrello', t: 'Scorte', quando: 'un prodotto sta per finire', fa: 'prepara l\'ordine, da approvare' },
          { k: 'chiusura', i: 'euro', t: 'Chiusura di cassa', quando: 'la sera alle 19:30', fa: 'fa il riassunto della giornata' }
        ] }
      ] },
    { id: 'collegamenti', nome: 'Collegamenti', icona: 'spina', titolo: 'I vostri account collegati', sotto: 'Mirion lavora sopra quello che usate già.',
      spiega: ['Gli account che collegate a Mirion. Ognuno si collega con il vostro accesso, e si scollega quando volete.', 'L\'installazione la facciamo noi, insieme a voi.'],
      blocchi: [
        { tipo: 'collega', voci: [
          { i: 'chat', t: 'WhatsApp Business', s: 'Promemoria e messaggi alle clienti' },
          { i: 'stella', t: 'Instagram', s: 'Messaggi e prenotazioni dal profilo' },
          { i: 'mondo', t: 'Google', s: 'Profilo, prenotazioni e recensioni' },
          { i: 'calendar-dots', t: 'Google Calendar', s: 'L\'agenda di ognuna' },
          { i: 'euro', t: 'La cassa e la banca', s: 'Incassi in sola lettura', stato: 'Secondo la cassa', pc: 'att' }
        ] }
      ] }
  ],
  guida: [
    { pagina: 'oggi', t: 'La giornata in una pagina', d: 'Gli appuntamenti di ognuna, i buchi liberi e cosa fare prima.', come: 'Si aggiorna da sola.' },
    { pagina: 'oggi', sel: '#propone', t: 'Mirion propone, voi approvate', d: 'Il buco da riempire, la tinta da ordinare, la recensione: già pronti.', fai: 'Toccate «Manda».', come: 'Niente parte senza di voi.' },
    { pagina: 'prenotazioni', t: 'Le prenotazioni online', d: 'Le clienti prenotano dal telefono, anche di sera, e l\'appuntamento entra in agenda.', fai: 'Toccate «Prenota».', come: 'Decidete voi cosa si prenota online.' },
    { pagina: 'promemoria', t: 'Promemoria e disdette', d: 'Il promemoria del giorno prima e il posto liberato proposto a chi aspetta.', fai: 'Toccate «Riempi il buco».', come: 'Su WhatsApp, con i vostri testi.' },
    { pagina: 'promemoria', sel: '#auto-prom', t: 'I messaggi che partono da soli', d: 'Promemoria, lista d\'attesa, recensione, compleanno.', fai: 'Spegnete quelli che non vi servono.', come: 'Ognuno si accende o si spegne.' },
    { pagina: 'clienti', t: 'Le clienti da richiamare', d: 'Chi non torna da più del solito, con il messaggio pronto e un posto libero.', fai: 'Toccate «Scrivi i messaggi».', come: 'Solo preferenze di lavoro, niente dati sanitari.' },
    { pagina: 'magazzino', t: 'Prodotti e magazzino', d: 'Si scala da solo con i servizi, e l\'ordine è pronto prima che finisca.', fai: 'Toccate «Ordina».', come: 'L\'ordine lo approvate voi.' },
    { pagina: 'social', t: 'Recensioni e Instagram', d: 'Le risposte alle recensioni e le idee per i post, dai lavori della settimana.', fai: 'Toccate «Idee per 3 post».', come: 'Pubblicate voi.' },
    { pagina: 'agenti', t: 'La reception mentre lavorate', d: 'Un agente prepara risposte e spostamenti mentre avete le mani occupate; parte solo quello che approvate.', fai: 'Toccate «Approva».', come: 'Ai clienti parte solo quello che approvate.' },
    { pagina: 'collegamenti', t: 'Collegato a quello che usate già', d: 'WhatsApp, Instagram, Google, calendario, cassa.', come: 'L\'installazione la facciamo noi, insieme a voi.' }
  ]
}
