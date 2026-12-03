// La demo per B&B, case vacanza e affittacamere (1-12-2026). Struttura inventata: «Ca' del Glicine», tre camere e un bilocale.
// Niente prezzi né offerte di Mirion; gli euro qui sono quelli inventati della struttura.
// 2-12-2026, Marco: «facciamo una cosa pulita, solo proposta B&B». La demo dice chiaro che Mirion sta SOPRA quello che usano già
// (calendari iCal, channel manager come Smoobu, Chekin, Alloggiati Web, tassa di soggiorno, CIN, ISTAT) e ha una pagina per chi fa
// pulizie e check-in per più host. Le pulizie inventate: «Pulito Canavese» di Rosa, tre host e nove alloggi.
export default {
  k: 'bb', nome: 'Mirion per B&B, case vacanza e Airbnb', breve: 'B&B, case vacanza e Airbnb', sopra: 'per B&B, case vacanza, Airbnb e affittacamere', icona: 'letto',
  attivita: 'Ca\' del Glicine', segnaposto: 'Es. B&B La Serra',
  titolo: 'Sopra quello che usate già: prenotazioni, ospiti, check-in e pulizie in un posto solo',
  sotto: 'Tenete Airbnb, Booking, il channel manager e il check-in online che avete. Mirion li legge e ci mette sopra quello che manca: la giornata in una pagina, i messaggi nella lingua dell\'ospite, schedine e tassa di soggiorno pronte, le pulizie organizzate. Voi approvate.',
  punti: ['Non cambiate niente: Mirion si mette sopra', 'Un calendario solo per tutti i portali', 'Messaggi agli ospiti in ogni lingua', 'Schedine, ISTAT, tassa di soggiorno e CIN pronti', 'Pulizie organizzate, anche per chi lavora per più host'],
  collegati: 'I calendari di Airbnb e Booking (iCal), il channel manager che usate (Smoobu, Krossbooking, Octorate), il check-in online (Chekin o altri), WhatsApp, Gmail, la banca, Alloggiati Web e le statistiche (in sola preparazione).',
  pagine: [
    { id: 'oggi', nome: 'Oggi', icona: 'house', titolo: 'Buongiorno, Ca\' del Glicine', sotto: 'Oggi 2 arrivi e 1 partenza. Mirion ha già preparato quello che serve.',
      spiega: ['La giornata in una pagina: chi arriva, chi parte, le pulizie e le cose che Mirion propone, già pronte da approvare.', 'I numeri si aggiornano da soli dai portali.'],
      blocchi: [
        { tipo: 'numeri', voci: [['2', 'Arrivi oggi', true], ['1', 'Partenze'], ['86%', 'Occupazione del mese'], ['4,8', 'Voto medio recensioni'], ['3', 'Messaggi da leggere']] },
        { tipo: 'due', a: [
          { tipo: 'lista', id: 'propone', titolo: 'Mirion propone', icona: 'sparkle', voci: [
            { id: 'p1', i: 'chat', t: 'Mandare il codice della cassetta a Jan Novak', s: 'Arriva oggi alle 18, camera Lavanda. Messaggio già scritto in inglese.', az: ['Manda', 'Messaggio mandato a Jan su Booking.', 'paper-plane-right', 'Mandato'] },
            { id: 'p2', i: 'documento', t: 'Schedine per la Questura di ieri sera', s: '2 ospiti, dati presi dalle prenotazioni. Da controllare e caricare su Alloggiati Web.', az: ['Controllate', 'Schedine pronte da caricare.', 'check', 'Pronte'] },
            { id: 'p3', i: 'stella', t: 'Rispondere alla recensione di Sophie (5 stelle)', s: 'Risposta in francese già scritta.', az: ['Pubblica', 'Risposta pubblicata su Airbnb.', 'paper-plane-right', 'Pubblicata'] }
          ] },
          { tipo: 'ia', titoloBlocco: 'La mattina in breve', bottone: 'Cosa faccio prima?', titolo: 'La mattina in 4 righe', testo: '1. Alle 11 parte la famiglia Bauer (Glicine): pulizia entro le 15, la fa Rosa.\n2. Alle 15 arriva la coppia Rossi (Bilocale): hanno chiesto il parcheggio, il messaggio con la mappa è pronto.\n3. Alle 18 arriva Jan Novak (Lavanda): codice della cassetta da mandare.\n4. Le schedine di ieri sono pronte: controllatele e caricatele entro stasera.' }
        ], b: [
          { tipo: 'lista', titolo: 'Arrivi e partenze', icona: 'chiave', voci: [
            { i: 'arrow-left', t: '11:00 · Partono Bauer (2 adulti, 1 bambino)', s: 'Camera Glicine · Booking · pagato', pill: 'Partenza', pc: 'att' },
            { i: 'arrow-right', t: '15:00 · Arrivano Rossi (2 adulti)', s: 'Bilocale · prenotazione diretta · acconto ricevuto', pill: 'Arrivo', pc: 'ok' },
            { i: 'arrow-right', t: '18:00 · Arriva Jan Novak (1 adulto)', s: 'Camera Lavanda · Booking · parla inglese', pill: 'Arrivo', pc: 'ok' }
          ] },
          { tipo: 'lista', titolo: 'Pulizie di oggi', icona: 'scopa', voci: [
            { i: 'scopa', t: 'Glicine dopo la partenza', s: 'Rosa · dalle 11:30 · cambio completo', pill: 'Da fare', pc: 'att' },
            { i: 'scopa', t: 'Bilocale, ripasso prima dell\'arrivo', s: 'Rosa · entro le 14:30', pill: 'Da fare', pc: 'att' }
          ] }
        ] }
      ] },
    { id: 'prenotazioni', nome: 'Prenotazioni', icona: 'calendar-dots', titolo: 'Tutte le prenotazioni, da ogni portale', sotto: 'Booking, Airbnb, sito e telefono nello stesso calendario. Le date in conflitto le vedete subito.',
      spiega: ['Un calendario solo per tutte le camere e tutti i portali: vedete in un colpo d\'occhio cosa è preso, dove, e se due portali hanno la stessa data. Mirion non cambia i calendari dei portali: a chiudere le date ci pensano il channel manager o i link iCal tra i portali, come oggi.', 'Mirion legge i calendari che avete già: i link iCal di Airbnb e Booking, oppure il channel manager (Smoobu, Krossbooking, Octorate). Le tariffe restano dove le gestite oggi.'],
      blocchi: [
        { tipo: 'numeri', voci: [['31', 'Prenotazioni del mese'], ['14', 'Da Booking'], ['9', 'Da Airbnb'], ['8', 'Dirette, senza commissioni', true]] },
        { tipo: 'settimana', titolo: 'I prossimi giorni', giorni: [
          [{ ora: '15:00', t: 'Rossi · Bilocale', s: 'Diretta · 3 notti', c: '#9ff0c2' }, { ora: '18:00', t: 'Novak · Lavanda', s: 'Booking · 2 notti', c: '#8fb8ff' }],
          [{ t: 'Glicine libera', s: 'Mirion: proporla a chi ha chiesto', c: '#ffcf8a' }],
          [{ ora: '14:00', t: 'Müller · Glicine', s: 'Airbnb · 4 notti', c: '#ff9ec7' }],
          [{ ora: '16:00', t: 'Bianchi · Rosmarino', s: 'Telefono · 1 notte', c: '#c58cff' }],
          [{ t: 'Partono Rossi', s: 'Pulizia Bilocale', c: '#ffcf8a' }]
        ] },
        { tipo: 'lista', id: 'richieste', titolo: 'Richieste da rispondere', icona: 'paper-plane-tilt', ia: { bottone: 'Prepara le risposte', titolo: 'Risposte pronte', testo: 'A Laura (sito): «Buongiorno Laura, il Bilocale è libero da venerdì a domenica per 4 persone. Le mando il link per confermare con l\'acconto. A presto, Ca\' del Glicine».\n\nA Thomas (mail, tedesco): «Guten Tag Thomas, die Lavanda ist vom 12. bis 14. frei. Frühstück ist inklusive, Parkplatz im Hof. Viele Grüße».\n\nAl numero 340…: «Buonasera, per Capodanno è rimasta solo la camera Rosmarino. Vuole che gliela tenga fino a domani?»' }, voci: [
          { i: 'mondo', t: 'Laura · dal vostro sito', s: 'Bilocale per 4, da venerdì a domenica. Avete il parcheggio?', pill: 'Nuova', pc: 't' },
          { i: 'chat', t: 'Thomas · mail in tedesco', s: 'Camera doppia, 2 notti, colazione inclusa?', pill: 'Nuova', pc: 't' },
          { i: 'telefono', t: '340 … · WhatsApp', s: 'Avete posto a Capodanno?', pill: 'Nuova', pc: 't' }
        ] }
      ] },
    { id: 'ospiti', nome: 'Ospiti e messaggi', icona: 'chat', titolo: 'I messaggi agli ospiti, in ogni lingua', sotto: 'Tutti i messaggi di Booking, Airbnb, WhatsApp e mail in una casella. L\'IA risponde nella lingua dell\'ospite.',
      spiega: ['Una casella per tutti i messaggi degli ospiti. Per ognuno Mirion prepara la risposta nella sua lingua, con le informazioni della vostra struttura.', 'La risposta la manda una persona, oppure parte da sola se l\'avete deciso voi.'],
      blocchi: [
        { tipo: 'due', a: [
          { tipo: 'chat', id: 'chat-ospite', titolo: 'Jan Novak · camera Lavanda', da: 'Booking · inglese', msg: [
            { t: 'Hi! I\'ll arrive around 9 pm, not 6. Is that ok? And is there a place to leave my bike?' , s: 'Jan · 10 minuti fa' },
            { mio: true, t: 'Hi Jan, no problem: the key box is at the gate, I\'ll send you the code this afternoon. Bikes go in the courtyard shed, it\'s locked with the same code. See you tonight!', s: 'Bozza di Mirion · da mandare' }
          ], ia: { bottone: 'Traducimi il messaggio', titolo: 'Cosa chiede Jan', testo: 'Jan dice che arriva verso le 21, non alle 18, e chiede se va bene. Chiede anche dove lasciare la bici.\n\nLa bozza gli risponde: nessun problema, la cassetta delle chiavi è al cancello e il codice arriva nel pomeriggio; la bici va nella rimessa del cortile, chiusa con lo stesso codice.' } }
        ], b: [
          { tipo: 'auto', id: 'auto-ospiti', titolo: 'Messaggi che partono da soli', sotto: 'I testi li scrivete voi una volta (o li scrive l\'IA e li approvate). Ognuno si accende o si spegne.', voci: [
            { k: 'conferma', i: 'check', t: 'Conferma e benvenuto', quando: 'arriva una prenotazione', fa: 'manda la conferma con indirizzo e regole, nella lingua dell\'ospite' },
            { k: 'cassetta', i: 'chiave', t: 'Codice della cassetta', quando: 'il giorno dell\'arrivo, alle 14', fa: 'manda codice, mappa e foto del cancello' },
            { k: 'checkout', i: 'arrow-left', t: 'Promemoria del check-out', quando: 'la sera prima della partenza', fa: 'ricorda l\'orario e dove lasciare le chiavi' },
            { k: 'recensione', i: 'stella', t: 'Richiesta di recensione', quando: 'il giorno dopo la partenza', fa: 'ringrazia e chiede due righe sul portale' },
            { k: 'ritorno', i: 'arrow-counter-clockwise', t: 'Invito a tornare', quando: 'sei mesi dopo', fa: 'scrive a chi è stato bene, per prenotare direttamente' }
          ] }
        ] }
      ] },
    { id: 'burocrazia', nome: 'Check-in e burocrazia', icona: 'documento', titolo: 'Schedine, statistiche e tassa di soggiorno', sotto: 'Le cose obbligatorie, preparate da sole con i dati delle prenotazioni.',
      spiega: ['Le schedine per la Questura (Alloggiati Web), le statistiche per la Regione e la tassa di soggiorno si preparano con i dati che avete già. I documenti degli ospiti si chiedono online prima dell\'arrivo.', 'Mirion prepara, voi controllate e inviate. Il CIN della struttura compare da solo dove serve.'],
      blocchi: [
        { tipo: 'numeri', voci: [['2', 'Schedine da inviare', true], ['0', 'In ritardo'], ['86', 'Presenze del mese'], ['5', 'Documenti chiesti online']] },
        { tipo: 'due', a: [
          { tipo: 'lista', id: 'schedine', titolo: 'Schedine per la Questura', icona: 'scudo', voci: [
            { id: 's1', i: 'documento', t: 'Jan Novak · arrivo di oggi', s: 'Documento caricato da lui online · dati letti dall\'IA, da controllare', az: ['Controlla', 'Schedina pronta per Alloggiati Web.', 'check', 'Pronta'] },
            { id: 's2', i: 'documento', t: 'Rossi Marco e Rossi Anna · arrivo di oggi', s: 'Manca il documento di Anna: chiesto per WhatsApp', pill: 'Manca un documento', pc: 'att' }
          ] },
          { tipo: 'telefono', titolo: 'Il check-in online, dal telefono dell\'ospite', nome: 'Ca\' del Glicine · check-in', sotto: 'Prima di arrivare, in 2 minuti', righe: [
            { t: 'Nome e cognome di ogni ospite' }, { t: 'Foto del documento', s: 'si legge da sola' }, { t: 'Orario di arrivo', s: 'verso le 21', scelta: true }, { t: 'Le regole della casa', s: 'lette e accettate' }
          ], bottone: 'Manda il check-in', avviso: 'Check-in arrivato: la schedina si prepara da sola.' }
        ], b: [
          { tipo: 'lista', titolo: 'Scadenze del mese', icona: 'calendar-dots', voci: [
            { i: 'grafico', t: 'Statistiche dei movimenti (ISTAT, Regione)', s: 'Mese di novembre · pronte con 86 presenze', pill: 'Pronte', pc: 'ok' },
            { i: 'euro', t: 'Tassa di soggiorno', s: 'Novembre: 41 pernottamenti soggetti, 9 esenti (minori). Dichiarazione pronta per il Comune.', pill: 'Da versare il 16', pc: 'att' },
            { i: 'scudo', t: 'CIN sugli annunci', s: 'Presente su Booking, Airbnb e sito', pill: 'In regola', pc: 'ok' }
          ], ia: { bottone: 'Riassunto per il commercialista', titolo: 'Novembre, per il commercialista', testo: 'Ca\' del Glicine, novembre:\n· 31 prenotazioni, 86 presenze, 4.920 € incassati.\n· Commissioni dei portali: Booking 612 €, Airbnb 198 €.\n· Tassa di soggiorno incassata: 82 € (41 pernottamenti), da versare entro il 16.\n· Ricevute emesse: 31. In allegato l\'estratto della banca e l\'elenco delle ricevute.' } }
        ] }
      ] },
    { id: 'pulizie', nome: 'Pulizie', icona: 'scopa', titolo: 'Pulizie e biancheria', sotto: 'I turni si fanno da soli dagli arrivi e dalle partenze. Chi pulisce vede tutto dal telefono.',
      spiega: ['Dalle partenze e dagli arrivi Mirion fa i turni delle pulizie e il conto della biancheria. Chi pulisce riceve la lista sul telefono e segna fatto, con una foto se serve.', 'Ognuno vede solo il suo lavoro.'],
      blocchi: [
        { tipo: 'colonne', id: 'turni', titolo: 'I turni di questa settimana', icona: 'scopa', colonne: [
          { t: 'Oggi', voci: [{ t: 'Glicine · cambio completo', s: 'Rosa · 11:30', p: 0 }, { t: 'Bilocale · ripasso', s: 'Rosa · 14:00', p: 0 }] },
          { t: 'Domani', voci: [{ t: 'Rosmarino · aria e controllo', s: 'Rosa · 10:00', p: 0 }] },
          { t: 'Fra due giorni', voci: [{ t: 'Lavanda · cambio completo', s: 'Paola · 11:00', p: 0 }, { t: 'Glicine · ripasso', s: 'Paola · 13:00', p: 0 }] },
          { t: 'Fatte', voci: [{ t: 'Bilocale · cambio completo', s: 'Rosa · ieri · foto ok', p: 100 }] }
        ] },
        { tipo: 'lista', titolo: 'Biancheria e scorte', icona: 'carrello', voci: [
          { i: 'letto', t: 'Lenzuola matrimoniali: 6 set puliti', s: 'Bastano fino a giovedì. Ritiro della lavanderia: venerdì.', pill: 'Ok', pc: 'ok' },
          { id: 'b2', i: 'carrello', t: 'Capsule caffè: ne restano 18', s: 'Al ritmo di questa settimana finiscono sabato.', az: ['Ordina', 'Ordine pronto nel carrello del fornitore.', 'carrello', 'Ordinato'] }
        ] }
      ] },
    { id: 'servizi', nome: 'Per chi pulisce', icona: 'chiave', titolo: 'Per chi fa pulizie e check-in per più host', sotto: 'Pulito Canavese · Rosa e Paola · 3 host, 9 alloggi. Il giro si fa da solo dai calendari di tutti.',
      spiega: ['Chi pulisce e fa i check-in per più host vede in una pagina sola gli arrivi e le partenze di tutti gli alloggi che segue, presi dai loro calendari. Il giro della giornata si fa da solo e si sposta se cambia una prenotazione.', 'A fine mese il conto per ogni host è pronto. Ogni host vede solo i suoi alloggi.'],
      blocchi: [
        { tipo: 'numeri', voci: [['6', 'Pulizie oggi', true], ['2', 'Check-in di persona'], ['9', 'Alloggi di 3 host'], ['1.240 €', 'Da fatturare a novembre']] },
        { tipo: 'due', a: [
          { tipo: 'lista', id: 'giro', titolo: 'Il giro di oggi', icona: 'scopa', ia: { bottone: 'Rifai il giro', titolo: 'Il giro più corto', testo: 'Rosa: Glicine (11:30), Bilocale (14:00), poi l\'attico di via Arduino (15:30, è a 400 metri).\n\nPaola: le due case di Banchette (dalle 10), check-in di persona alle 17 a Borgofranco.\n\nCosì nessuna delle due torna indietro, e Paola è libera per il check-in delle 17 con mezz\'ora di margine.' }, voci: [
            { i: 'scopa', t: '11:30 · Ca\' del Glicine, camera Glicine', s: 'Host: Ca\' del Glicine · cambio completo · Rosa', pill: 'Da fare', pc: 'att' },
            { i: 'scopa', t: '15:30 · Attico via Arduino', s: 'Host: Luca B. · Airbnb · arrivo alle 18 · Rosa', pill: 'Da fare', pc: 'att' },
            { id: 'g3', i: 'chiave', t: '17:00 · Check-in di persona a Borgofranco', s: 'Host: Elena M. · 4 ospiti tedeschi · Paola', az: ['Avvisa gli ospiti', 'Messaggio mandato in tedesco: Paola vi aspetta alle 17.', 'paper-plane-right', 'Avvisati'] },
            { i: 'warning', t: 'Cambiato: Casa Banchette 2 parte domani', s: 'L\'host ha allungato di una notte su Booking: pulizia spostata da sola', pill: 'Spostata', pc: 'ok' }
          ] }
        ], b: [
          { tipo: 'telefono', titolo: 'Il telefono di Rosa', nome: 'Pulito Canavese · oggi', sotto: '3 alloggi, in ordine di giro', righe: [
            { t: 'Glicine · cambio completo', s: 'fatto' }, { t: 'Foto del bagno e del letto', s: 'mandate all\'host' }, { t: 'Manca: carta igienica', s: 'segnalato', scelta: true }, { t: 'Prossimo: Bilocale, 14:00' }
          ], bottone: 'Segna fatto', avviso: 'Fatto: l\'host vede le foto, la scorta mancante è nella lista della spesa.' },
          { tipo: 'lista', id: 'conti-host', titolo: 'Da fatturare agli host', icona: 'euro', ia: { bottone: 'Prepara i conti', titolo: 'Novembre, un conto per host', testo: 'Ca\' del Glicine: 22 pulizie, 2 cambi extra · 560 €.\nLuca B. (attico): 9 pulizie, 4 check-in di persona · 370 €.\nElena M. (Borgofranco): 8 pulizie, 6 check-in · 310 €.\n\nTotale 1.240 €. Le ricevute sono pronte da mandare, con l\'elenco dei giorni.' }, voci: [
            { i: 'euro', t: 'Ca\' del Glicine', s: '22 pulizie a novembre', pill: '560 €', pc: 't' },
            { i: 'euro', t: 'Luca B. · attico', s: '9 pulizie, 4 check-in', pill: '370 €', pc: 't' },
            { i: 'euro', t: 'Elena M. · Borgofranco', s: '8 pulizie, 6 check-in', pill: '310 €', pc: 't' }
          ] }
        ] }
      ] },
    { id: 'recensioni', nome: 'Recensioni', icona: 'stella', titolo: 'Le recensioni di tutti i portali', sotto: 'Booking, Airbnb e Google insieme, con la risposta già scritta.',
      spiega: ['Le recensioni di tutti i portali in un posto, con il voto medio e la risposta preparata dall\'IA nella lingua di chi ha scritto.', 'Le risposte le pubblicate voi.'],
      blocchi: [
        { tipo: 'numeri', voci: [['4,8', 'Voto medio', true], ['126', 'Recensioni'], ['2', 'Da rispondere'], ['+0,2', 'Rispetto all\'anno scorso']] },
        { tipo: 'lista', id: 'da-rispondere', titolo: 'Da rispondere', icona: 'stella', ia: { bottone: 'Scrivi le risposte', titolo: 'Risposte pronte', testo: 'A Sophie (Airbnb, francese): «Merci beaucoup Sophie ! Nous sommes ravis que vous ayez aimé le petit-déjeuner et la vue sur les montagnes. À bientôt à Ivrea !»\n\nA Giorgio (Google, 3 stelle): «Grazie Giorgio, ha ragione sull\'acqua calda: abbiamo cambiato la caldaia la settimana scorsa. Ci farebbe piacere ospitarla di nuovo per farglielo vedere.»' }, voci: [
          { i: 'stella', t: 'Sophie · 5 stelle · Airbnb', s: '«Petit-déjeuner incroyable, la vue sur les montagnes…»', pill: 'Francese', pc: 't' },
          { i: 'stella', t: 'Giorgio · 3 stelle · Google', s: '«Bella camera, ma l\'acqua calda andava e veniva.»', pill: 'Da curare', pc: 'att' }
        ] },
        { tipo: 'barre', titolo: 'Cosa dicono gli ospiti', voci: [['Colazione', 48, '48 volte'], ['Pulizia', 41, '41 volte'], ['Posizione', 33, '33 volte'], ['Parcheggio', 12, '12 volte'], ['Acqua calda', 3, '3 volte']] }
      ] },
    { id: 'conti', nome: 'Conti', icona: 'euro', titolo: 'Quanto entra, da dove, e quanto costa ogni portale', sotto: 'Incassi, commissioni e spese, presi dalla banca in sola lettura.',
      spiega: ['Gli incassi per canale e quanto vi costa ogni portale in commissioni. I movimenti arrivano dalla banca in sola lettura: Mirion non può spostare soldi.', 'Si vede subito quanto rendono le prenotazioni dirette.'],
      blocchi: [
        { tipo: 'numeri', voci: [['4.920 €', 'Incassato a novembre', true], ['810 €', 'Commissioni dei portali'], ['1.340 €', 'Da incassare'], ['38%', 'Prenotazioni dirette']] },
        { tipo: 'barre', titolo: 'Incassi per canale', ia: { bottone: 'Cosa mi conviene?', titolo: 'Il mese in breve', testo: 'Le prenotazioni dirette sono il 38% e non pagano commissioni: con lo stesso numero da Booking avreste pagato circa 330 € in più.\n\nGli ospiti che tornano sono 7: l\'invito a tornare di sei mesi fa ne ha riportati 3.\n\nConsiglio: tenere acceso l\'invito a tornare e mettere il tasto «Prenota direttamente» nel messaggio di conferma.' }, voci: [['Prenotazioni dirette', 1870, '1.870 €'], ['Booking', 1840, '1.840 €'], ['Airbnb', 1210, '1.210 €']] }
      ] },
    { id: 'agenti', nome: 'Agenti e automatismi', icona: 'robot', titolo: 'Mirion lavora anche quando voi non ci siete', sotto: 'Gli agenti preparano le cose ripetitive; voi approvate con un tocco quello che parte.',
      spiega: ['Un agente è un aiutante dell\'IA che lavora per esempio di notte: legge i messaggi, prepara le risposte, controlla i calendari. Da solo fa solo le cose dentro Mirion; quello che arriva agli ospiti aspetta il vostro «Approva».', 'Decidete voi cosa vi prepara e cosa no.'],
      blocchi: [
        { tipo: 'agente', id: 'portiere', titolo: 'Il portiere di notte', stato: 'Ha lavorato stanotte', fa: 'Dalle 22 alle 8 legge i messaggi e i calendari e vi prepara le risposte. Agli ospiti non parte niente finché non approvate voi.', voci: [
          { id: 'a1', t: 'Ha preparato 3 risposte su parcheggio e colazione', s: 'Pronte da mandare: erano nelle informazioni della casa', az: ['Approva', 'Risposte mandate agli ospiti.', 'check', 'Mandate'] },
          { id: 'a2', t: 'Una richiesta per Capodanno: 2 persone, 3 notti', s: 'Ha preparato la risposta con la camera libera e il link per l\'acconto' },
          { id: 'a3', t: 'Airbnb e Booking avevano la Lavanda libera insieme il 28', s: 'Ve lo segnala: chiudete la data su Airbnb o nel channel manager', az: ['Ho visto', 'Segnato come visto.', 'check', 'Visto'] }
        ] },
        { tipo: 'auto', id: 'auto-casa', titolo: 'Altri automatismi', voci: [
          { k: 'prezzi', i: 'grafico', t: 'Avviso sulle date vuote', quando: 'una camera è libera fra 7 giorni', fa: 'vi propone di scrivere a chi aveva chiesto quelle date' },
          { k: 'pulizie', i: 'scopa', t: 'Turni delle pulizie', quando: 'cambia una prenotazione', fa: 'sposta il turno e avvisa chi pulisce' },
          { k: 'scorte', i: 'carrello', t: 'Scorte', quando: 'una scorta sta per finire', fa: 'prepara l\'ordine al fornitore, da approvare' }
        ] }
      ] },
    { id: 'collegamenti', nome: 'Collegamenti', icona: 'spina', titolo: 'I vostri account collegati', sotto: 'Mirion lavora sopra quello che usate già: non cambiate niente.',
      spiega: ['Tenete i vostri strumenti: Airbnb, Booking, il channel manager, il check-in online. Mirion li legge e aggiunge quello che manca: la giornata in una pagina, i messaggi, le pulizie, le scadenze, gli agenti.', 'Ogni account si collega con il vostro accesso e si scollega quando volete. L\'installazione la facciamo noi, insieme a voi.'],
      blocchi: [
        { tipo: 'collega', sotto: 'Ogni collegamento usa il vostro account: i dati restano vostri.', voci: [
          { i: 'calendar-dots', t: 'Airbnb e Booking', s: 'Calendari con i link iCal, prenotazioni e messaggi degli ospiti' },
          { i: 'spina', t: 'Il vostro channel manager', s: 'Smoobu, Krossbooking, Octorate o quello che usate: resta lui a gestire tariffe e disponibilità' },
          { i: 'documento', t: 'Il check-in online', s: 'Chekin o quello che usate: Mirion legge i documenti arrivati e prepara le schedine' },
          { i: 'mondo', t: 'Il vostro sito', s: 'Richieste e prenotazioni dirette' },
          { i: 'chat', t: 'WhatsApp Business', s: 'Messaggi agli ospiti' },
          { i: 'paper-plane-tilt', t: 'Gmail o la vostra mail', s: 'Richieste e conferme' },
          { i: 'euro', t: 'La banca', s: 'Movimenti in sola lettura' },
          { i: 'scudo', t: 'Alloggiati Web e statistiche ISTAT', s: 'Mirion prepara i file, l\'invio lo fate voi', stato: 'Preparazione', pc: 'att' },
          { i: 'euro', t: 'Tassa di soggiorno e CIN', s: 'Il conto per il Comune pronto ogni mese, il CIN controllato sugli annunci', stato: 'Preparazione', pc: 'att' }
        ] }
      ] }
  ],
  guida: [
    { pagina: 'oggi', t: 'La giornata in una pagina', d: 'Arrivi, partenze, pulizie e messaggi di oggi, appena aprite Mirion.', fai: 'Toccate «Cosa faccio prima?».', come: 'I numeri arrivano da soli dai portali.' },
    { pagina: 'oggi', sel: '#propone', t: 'Mirion propone, voi approvate', d: 'Le cose da fare per prime, già pronte: un messaggio, una schedina, una recensione.', fai: 'Toccate «Manda».', come: 'Niente parte senza di voi, a meno che lo decidiate.' },
    { pagina: 'prenotazioni', t: 'Un calendario per tutti i portali', d: 'Booking, Airbnb, sito e telefono insieme: le date in conflitto le vedete subito.', come: 'Colleghiamo i calendari che avete già.' },
    { pagina: 'prenotazioni', sel: '#richieste', t: 'Le richieste con la risposta pronta', d: 'Chi chiede disponibilità riceve la risposta giusta, nella sua lingua.', fai: 'Toccate «Prepara le risposte».', come: 'L\'IA conosce camere, regole e disponibilità.' },
    { pagina: 'ospiti', t: 'Gli ospiti in ogni lingua', d: 'Tutti i messaggi in una casella, con la traduzione e la risposta già scritta.', fai: 'Toccate «Traducimi il messaggio».', come: 'La risposta la mandate voi.' },
    { pagina: 'ospiti', sel: '#auto-ospiti', t: 'Messaggi che partono da soli', d: 'Conferma, codice della cassetta, check-out, recensione, invito a tornare.', fai: 'Spegnete quelli che non vi servono.', come: 'I testi li approvate voi una volta sola.' },
    { pagina: 'burocrazia', t: 'Schedine e check-in online', d: 'L\'ospite manda i documenti dal telefono prima di arrivare, la schedina si prepara da sola.', fai: 'Toccate «Manda il check-in».', come: 'Mirion prepara, l\'invio alla Questura lo fate voi.' },
    { pagina: 'burocrazia', t: 'Statistiche e tassa di soggiorno', d: 'Le scadenze del mese pronte, e il riassunto per il commercialista.', fai: 'Toccate «Riassunto per il commercialista».', come: 'Con i dati che avete già.' },
    { pagina: 'pulizie', t: 'Pulizie e biancheria', d: 'I turni si fanno dagli arrivi e dalle partenze, e chi pulisce li vede sul telefono.', fai: 'Toccate «Ordina».', come: 'Ognuno vede solo il suo lavoro.' },
    { pagina: 'servizi', t: 'Per chi pulisce per più host', d: 'Tutti gli alloggi seguiti in una pagina, il giro di oggi fatto dai calendari degli host.', fai: 'Toccate «Rifai il giro».', come: 'Se un host cambia una prenotazione, la pulizia si sposta da sola.' },
    { pagina: 'servizi', sel: '#conti-host', t: 'Un conto per ogni host', d: 'Pulizie e check-in del mese contati da soli, host per host.', fai: 'Toccate «Prepara i conti».', come: 'Ogni host vede solo i suoi alloggi.' },
    { pagina: 'recensioni', t: 'Le recensioni, tutte insieme', d: 'Voto medio, cosa piace e cosa no, e la risposta già scritta.', fai: 'Toccate «Scrivi le risposte».', come: 'Le pubblicate voi.' },
    { pagina: 'conti', t: 'Quanto rende ogni portale', d: 'Incassi e commissioni per canale, dalla banca in sola lettura.', fai: 'Toccate «Cosa mi conviene?».', come: 'Mirion non può spostare soldi.' },
    { pagina: 'agenti', t: 'Il portiere di notte', d: 'Un agente che di notte prepara il lavoro: le risposte agli ospiti partono solo quando approvate voi.', fai: 'Toccate «Approva».', come: 'Ai clienti parte solo quello che approvate.' },
    { pagina: 'collegamenti', t: 'Sopra quello che usate già', d: 'Airbnb, Booking, il channel manager, il check-in online, WhatsApp, mail, banca: tenete tutto, Mirion si mette sopra.', come: 'L\'installazione la facciamo noi, insieme a voi.' }
  ]
}
