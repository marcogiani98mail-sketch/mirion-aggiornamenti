// La demo per artigiani e piccole imprese edili e di impianti (1-12-2026). Impresa inventata: «Termoidraulica Gallo», 4 persone.
// Niente prezzi né offerte di Mirion; gli euro qui sono quelli inventati dell'impresa.
export default {
  k: 'ar', nome: 'Mirion per artigiani e imprese', breve: 'artigiani e imprese', sopra: 'per artigiani e imprese di edilizia e impianti', icona: 'attrezzo',
  attivita: 'Termoidraulica Gallo', segnaposto: 'Es. Elettrica Rossi',
  titolo: 'Richieste, preventivi, cantieri e pagamenti in un posto solo, con l\'IA che scrive i preventivi per voi',
  sotto: 'Le richieste di WhatsApp, telefono e mail in una casella. Il preventivo si scrive dal sopralluogo a voce, i cantieri si seguono dal telefono, le fatture partono e i solleciti pure. Voi fate il lavoro, Mirion fa le carte.',
  punti: ['Richieste da WhatsApp, mail e telefono in una casella', 'Preventivi scritti dall\'IA dal sopralluogo', 'Cantieri con ore, materiali e foto', 'Fatture elettroniche e solleciti', 'Manutenzioni annuali che si ricordano da sole'],
  collegati: 'WhatsApp Business, Gmail, Google Calendar, il programma delle fatture elettroniche, la banca, i listini dei fornitori.',
  pagine: [
    { id: 'oggi', nome: 'Oggi', icona: 'house', titolo: 'Buongiorno, Termoidraulica Gallo', sotto: 'Oggi 2 cantieri aperti, 1 sopralluogo e 3 richieste nuove.',
      spiega: ['La giornata in una pagina: dove va ognuno, le richieste nuove, i soldi da incassare e quello che Mirion propone.', 'La vedete dal telefono anche in furgone.'],
      blocchi: [
        { tipo: 'numeri', voci: [['3', 'Richieste nuove', true], ['5', 'Preventivi in attesa'], ['2', 'Cantieri aperti'], ['6.480 €', 'Da incassare'], ['14', 'Manutenzioni del mese']] },
        { tipo: 'due', a: [
          { tipo: 'lista', id: 'propone', titolo: 'Mirion propone', icona: 'sparkle', voci: [
            { id: 'p1', i: 'documento', t: 'Preventivo per la caldaia della signora Ferrero', s: 'Scritto dal vostro vocale di ieri. Da controllare e mandare.', az: ['Manda', 'Preventivo mandato per WhatsApp e mail.', 'paper-plane-right', 'Mandato'] },
            { id: 'p2', i: 'euro', t: 'Sollecito gentile al Condominio Le Querce', s: 'Fattura di 1.850 € scaduta da 20 giorni. Messaggio già scritto.', az: ['Manda', 'Sollecito mandato all\'amministratore.', 'paper-plane-right', 'Mandato'] },
            { id: 'p3', i: 'carrello', t: 'Ordine materiali per il cantiere Bertolino', s: 'Raccordi e tubo multistrato dal listino del fornitore.', az: ['Ordina', 'Ordine mandato al fornitore.', 'carrello', 'Ordinato'] }
          ] },
          { tipo: 'ia', titoloBlocco: 'Il giro di oggi', bottone: 'Chi va dove?', titolo: 'Il giro di oggi', testo: 'Luca e Andrea: cantiere Bertolino a Banchette tutto il giorno (bagno, secondo giorno su tre).\nPaolo: alle 9 manutenzione caldaia Gianotti a Ivrea, alle 11 perdita sotto il lavello in via Jervis, pomeriggio al cantiere.\nVoi: alle 15 sopralluogo dal signor Rosso a Pavone per la pompa di calore. Il materiale per Bertolino arriva alle 10 in cantiere.' }
        ], b: [
          { tipo: 'settimana', titolo: 'La squadra questa settimana', giorni: [
            [{ ora: '8:00', t: 'Bertolino · bagno', s: 'Luca, Andrea', c: '#8fb8ff' }, { ora: '9:00', t: 'Caldaia Gianotti', s: 'Paolo · manutenzione', c: '#9ff0c2' }, { ora: '15:00', t: 'Sopralluogo Rosso', s: 'Voi · pompa di calore', c: '#ffcf8a' }],
            [{ ora: '8:00', t: 'Bertolino · bagno', s: 'Luca, Andrea', c: '#8fb8ff' }, { ora: '14:00', t: 'Caldaia Ferrero', s: 'Paolo · se accetta', c: '#ff9ec7' }],
            [{ ora: '8:00', t: 'Bertolino · collaudo', s: 'Luca', c: '#8fb8ff' }, { ora: '10:00', t: 'Condominio Le Querce', s: 'Paolo · centrale termica', c: '#c58cff' }],
            [{ t: '3 manutenzioni', s: 'Paolo · Ivrea e Banchette', c: '#9ff0c2' }],
            [{ ora: '8:00', t: 'Cantiere Ghiglione', s: 'Inizio lavori', c: '#ffcf8a' }]
          ] }
        ] }
      ] },
    { id: 'richieste', nome: 'Richieste', icona: 'paper-plane-tilt', titolo: 'Tutte le richieste in una casella', sotto: 'WhatsApp, mail, sito e telefonate segnate: niente si perde.',
      spiega: ['Le richieste dei clienti da ogni canale, in una casella. L\'IA legge il messaggio e capisce chi è, cosa serve, dove e quanto è urgente.', 'Anche una telefonata: la dettate a voce e diventa una richiesta.'],
      blocchi: [
        { tipo: 'lista', id: 'casella', titolo: 'Nuove', icona: 'paper-plane-tilt', ia: { bottone: 'Leggi e ordina', titolo: 'Le richieste in ordine', testo: '1. URGENTE · Bar Centrale (Ivrea): perdita d\'acqua nel bagno del locale. Proposto: Paolo oggi alle 11:30, dopo via Jervis.\n2. Signor Rosso (Pavone): pompa di calore al posto della caldaia, casa di 120 mq. Già fissato il sopralluogo di oggi alle 15.\n3. Signora Costa (mail): caldaia che fa rumore, nessuna urgenza. Proposta: manutenzione giovedì mattina.\n\nRisposte già pronte per tutti e tre.' }, voci: [
          { i: 'chat', t: 'Bar Centrale · WhatsApp', s: '«Perde acqua sotto il lavandino del bagno, potete passare oggi?»', pill: 'Urgente', pc: 'no' },
          { i: 'telefono', t: 'Signor Rosso · telefonata dettata', s: '«Vuole cambiare la caldaia con una pompa di calore, casa 120 mq»', pill: 'Sopralluogo', pc: 't' },
          { i: 'paper-plane-tilt', t: 'Signora Costa · mail', s: '«La caldaia fa un rumore strano quando parte»', pill: 'Nuova', pc: 't' }
        ] },
        { tipo: 'telefono', titolo: 'Dal telefono, appena finita la chiamata', nome: 'Mirion · nuova richiesta', sotto: 'Tenete premuto e parlate', righe: [
          { t: '«Rosso, Pavone, via Roma 12, pompa di calore al posto della caldaia, casa di 120 metri, sopralluogo oggi alle tre»' },
          { t: 'Cliente: Rosso · Pavone', s: 'nuovo, aggiunto alla rubrica', scelta: true }, { t: 'Lavoro: pompa di calore', s: 'sopralluogo oggi 15:00' }
        ], bottone: 'Salva la richiesta', avviso: 'Richiesta salvata e sopralluogo in agenda.' }
      ] },
    { id: 'preventivi', nome: 'Preventivi', icona: 'documento', titolo: 'Preventivi scritti dall\'IA', sotto: 'Dal sopralluogo (a voce o con le foto) al preventivo pronto, con i prezzi del vostro listino.',
      spiega: ['Raccontate il sopralluogo a voce o con due foto: l\'IA scrive il preventivo con le voci e i prezzi del vostro listino e dei vostri fornitori. Voi lo controllate e lo mandate.', 'Il listino lo ricava Mirion dai vostri preventivi vecchi.'],
      blocchi: [
        { tipo: 'numeri', voci: [['5', 'In attesa di risposta'], ['62%', 'Accettati quest\'anno', true], ['2 giorni', 'Tempo medio per mandarli'], ['2', 'Da sollecitare']] },
        { tipo: 'due', a: [
          { tipo: 'ia', id: 'scrivi', titoloBlocco: 'Dal vocale al preventivo', sotto: 'Il vocale di ieri dopo il sopralluogo dalla signora Ferrero: «caldaia di 18 anni a Ivrea, mettiamo una condensazione da 25, scarico fumi da rifare, smaltimento della vecchia, due giorni con Paolo».', bottone: 'Scrivi il preventivo', titolo: 'Preventivo · signora Ferrero', testo: 'PREVENTIVO N. 2026-118 · Sig.ra Ferrero, Ivrea\n\n1. Caldaia a condensazione 25 kW, fornitura e posa ........ 1.980 €\n2. Rifacimento scarico fumi in acciaio inox .................... 420 €\n3. Smontaggio e smaltimento della caldaia esistente ......... 150 €\n4. Messa in servizio, prima accensione e libretto ............ 120 €\n\nTotale imponibile 2.670 € + IVA 10% (lavori in abitazione).\nTempi: 2 giorni lavorativi. Validità 30 giorni.\nNota: possibile detrazione fiscale, da verificare col vostro commercialista.' }
        ], b: [
          { tipo: 'lista', titolo: 'In attesa di risposta', icona: 'clock', voci: [
            { i: 'documento', t: 'Bertolino · bagno completo', s: 'Accettato · cantiere in corso', pill: 'Accettato', pc: 'ok' },
            { id: 'q2', i: 'documento', t: 'Ghiglione · impianto a pavimento', s: 'Mandato 12 giorni fa, nessuna risposta', az: ['Sollecita', 'Messaggio gentile mandato a Ghiglione.', 'paper-plane-right', 'Sollecitato'] },
            { i: 'documento', t: 'Costa · manutenzione straordinaria', s: 'Mandato ieri', pill: 'In attesa', pc: 'att' }
          ] }
        ] }
      ] },
    { id: 'cantieri', nome: 'Cantieri', icona: 'cantiere', titolo: 'I cantieri, dal primo giorno al collaudo', sotto: 'Ore, materiali, foto e cose da fare di ogni cantiere, dal telefono.',
      spiega: ['Ogni cantiere ha la sua scheda: chi ci lavora, le ore, i materiali usati, le foto e le cose da fare. Si aggiorna dal telefono, anche con un vocale.', 'A fine lavoro si vede subito se il cantiere ha guadagnato quanto previsto.'],
      blocchi: [
        { tipo: 'colonne', id: 'tabellone', titolo: 'Il tabellone', icona: 'cantiere', colonne: [
          { t: 'Da iniziare', voci: [{ t: 'Ghiglione · pavimento', s: 'Inizio lunedì · materiale ordinato', p: 0 }] },
          { t: 'In corso', voci: [{ t: 'Bertolino · bagno', s: 'Giorno 2 di 3 · 14 ore su 24 previste', p: 60 }, { t: 'Le Querce · centrale termica', s: 'Attesa pezzo', p: 35 }] },
          { t: 'Da chiudere', voci: [{ t: 'Gianotti · caldaia', s: 'Manca la dichiarazione di conformità', p: 90 }] },
          { t: 'Chiusi', voci: [{ t: 'Martinetto · scaldabagno', s: 'Fatturato · guadagno come previsto', p: 100 }] }
        ] },
        { tipo: 'due', a: [
          { tipo: 'lista', titolo: 'Cantiere Bertolino · oggi', icona: 'cantiere', voci: [
            { i: 'clock', t: 'Ore: 14 su 24 previste', s: 'Luca 8, Andrea 6 · in linea', pill: 'In linea', pc: 'ok' },
            { i: 'carrello', t: 'Materiali: 1.120 € su 1.300 previsti', s: 'Arriva oggi l\'ultimo ordine', pill: 'In linea', pc: 'ok' },
            { id: 'c3', i: 'check', t: 'Foto del massetto prima della posa', s: 'Da mandare al cliente', az: ['Manda', 'Foto mandate al signor Bertolino.', 'paper-plane-right', 'Mandate'] }
          ] }
        ], b: [
          { tipo: 'ia', bottone: 'Scrivi il rapportino', titoloBlocco: 'Il rapportino di fine giornata', sotto: 'Dai vocali di Luca e Andrea.', titolo: 'Rapportino · Bertolino', testo: 'Giorno 2 · bagno Bertolino, Banchette\n· Fatto: posati gli scarichi e l\'impianto di adduzione, prova di tenuta ok.\n· Ore: Luca 8, Andrea 6.\n· Materiale usato: tubo multistrato 26 m, 14 raccordi, 1 collettore.\n· Domani: posa sanitari e collaudo. Serve il silicone bianco (preso).\n· Da dire al cliente: la doccia sarà utilizzabile da giovedì sera.' }
        ] }
      ] },
    { id: 'fatture', nome: 'Fatture e pagamenti', icona: 'euro', titolo: 'Fatture, incassi e solleciti', sotto: 'La fattura parte dal preventivo accettato, il sollecito parte da solo.',
      spiega: ['A lavoro finito la fattura elettronica si prepara dal preventivo e dalle ore. Gli incassi si vedono dalla banca in sola lettura, e chi non paga riceve un sollecito gentile.', 'Il programma delle fatture resta il vostro; Mirion gli passa i dati.'],
      blocchi: [
        { tipo: 'numeri', voci: [['6.480 €', 'Da incassare', true], ['1.850 €', 'Scaduto'], ['18.900 €', 'Incassato in novembre'], ['3', 'Fatture da emettere']] },
        { tipo: 'lista', id: 'scadute', titolo: 'Da incassare', icona: 'euro', ia: { bottone: 'Scrivi i solleciti', titolo: 'Solleciti pronti', testo: 'All\'amministratore del Condominio Le Querce: «Buongiorno, le ricordiamo la fattura n. 98 del 12 ottobre di 1.850 €, scaduta il 1° novembre. Se è già stata pagata, non tenga conto di questo messaggio. Grazie, Termoidraulica Gallo».\n\nNiente sollecito al signor Martinetto: la fattura scade fra 5 giorni.' }, voci: [
          { i: 'warning', t: 'Condominio Le Querce · fattura 98', s: '1.850 € · scaduta da 20 giorni', pill: 'Scaduta', pc: 'no' },
          { i: 'euro', t: 'Martinetto · fattura 104', s: '640 € · scade fra 5 giorni', pill: 'In arrivo', pc: 'att' },
          { i: 'euro', t: 'Bertolino · acconto 30%', s: '3.990 € · scade a fine lavori', pill: 'In arrivo', pc: 'att' }
        ] },
        { tipo: 'lista', titolo: 'Da emettere', icona: 'documento', voci: [
          { id: 'f1', i: 'documento', t: 'Gianotti · manutenzione caldaia', s: 'Dal rapportino di Paolo: 1 ora + kit guarnizioni', az: ['Prepara la fattura', 'Fattura elettronica pronta per il vostro programma.', 'documento', 'Pronta'] }
        ] }
      ] },
    { id: 'manutenzioni', nome: 'Manutenzioni', icona: 'calendar-dots', titolo: 'Le manutenzioni che si ricordano da sole', sotto: 'Caldaie, climatizzatori, controlli dei fumi: Mirion avvisa il cliente e propone il giorno.',
      spiega: ['Ogni impianto che installate o controllate ha la sua scadenza. Un mese prima Mirion scrive al cliente e propone un giorno libero della squadra: lavoro che torna da solo, ogni anno.', 'Il cliente sceglie il giorno dal telefono.'],
      blocchi: [
        { tipo: 'numeri', voci: [['14', 'Scadono questo mese', true], ['9', 'Già fissate'], ['3', 'Da chiamare'], ['2', 'Controllo fumi in ritardo']] },
        { tipo: 'lista', id: 'scadenze', titolo: 'In scadenza', icona: 'calendar-dots', voci: [
          { id: 'm1', i: 'attrezzo', t: 'Caldaia Bianco · Ivrea', s: 'Manutenzione annuale + controllo fumi · ultimo: dicembre 2025', az: ['Proponi il giorno', 'Messaggio mandato: propone giovedì o venerdì mattina.', 'paper-plane-right', 'Proposto'] },
          { i: 'attrezzo', t: 'Climatizzatori Studio Ferri · Ivrea', s: 'Pulizia filtri · ha scelto {g+3}', pill: 'Fissata', pc: 'ok' },
          { i: 'warning', t: 'Caldaia Peila · Montalto Dora', s: 'Controllo fumi scaduto da 1 mese', pill: 'In ritardo', pc: 'no' }
        ] },
        { tipo: 'telefono', titolo: 'Quello che riceve il cliente', nome: 'Termoidraulica Gallo', sotto: 'WhatsApp', righe: [
          { t: 'Buongiorno signor Bianco, è il momento della manutenzione annuale della caldaia. Quando le va bene?' },
          { t: 'Giovedì mattina', scelta: true }, { t: 'Venerdì mattina' }, { t: 'Mi chiamate voi' }
        ], bottone: 'Conferma il giorno', avviso: 'Il signor Bianco ha scelto giovedì: è in agenda di Paolo.' }
      ] },
    { id: 'agenti', nome: 'Agenti e automatismi', icona: 'robot', titolo: 'Mirion lavora mentre voi siete in cantiere', sotto: 'Gli agenti preparano le carte; ai clienti parte solo quello che approvate.',
      spiega: ['Un agente è un aiutante dell\'IA che lavora mentre siete in cantiere: legge le richieste, propone l\'agenda, prepara risposte, fatture e solleciti. Da solo fa solo le cose dentro Mirion; quello che arriva ai clienti aspetta il vostro «Approva».', 'Decidete voi cosa può fare da solo.'],
      blocchi: [
        { tipo: 'agente', id: 'segretaria', titolo: 'La segreteria', stato: 'Ha lavorato oggi', fa: 'Mentre siete in cantiere legge le richieste e vi prepara le risposte: ai clienti parte niente finché non approvate.', voci: [
          { id: 'a1', t: 'Ha preparato le risposte a 2 clienti che chiedevano gli orari', s: 'Pronte da mandare', az: ['Approva', 'Risposte mandate.', 'check', 'Mandate'] },
          { id: 'a2', t: 'Propone la manutenzione di Costa giovedì alle 9', s: 'È l\'unico buco libero di Paolo. Approvate e il messaggio parte' },
          { id: 'a3', t: 'Ha preparato 3 fatture dai rapportini della settimana', s: 'Pronte per il programma delle fatture' }
        ] },
        { tipo: 'auto', id: 'auto-imp', titolo: 'Altri automatismi', voci: [
          { k: 'sollecito', i: 'euro', t: 'Sollecito gentile', quando: 'una fattura è scaduta da 10 giorni', fa: 'scrive al cliente, da approvare' },
          { k: 'preventivo', i: 'documento', t: 'Preventivo senza risposta', quando: 'sono passati 7 giorni', fa: 'vi ricorda di sentire il cliente, con il messaggio pronto' },
          { k: 'materiale', i: 'carrello', t: 'Materiale del cantiere', quando: 'un cantiere parte fra 3 giorni', fa: 'prepara l\'ordine al fornitore dal preventivo' },
          { k: 'conformita', i: 'scudo', t: 'Dichiarazione di conformità', quando: 'un cantiere si chiude', fa: 'vi ricorda di farla e la allega alla scheda' }
        ] }
      ] },
    { id: 'collegamenti', nome: 'Collegamenti', icona: 'spina', titolo: 'I vostri account collegati', sotto: 'Mirion lavora sopra quello che usate già.',
      spiega: ['Gli account che collegate a Mirion. Ognuno si collega con il vostro accesso, e si scollega quando volete.', 'L\'installazione la facciamo noi, insieme a voi.'],
      blocchi: [
        { tipo: 'collega', voci: [
          { i: 'chat', t: 'WhatsApp Business', s: 'Richieste e messaggi ai clienti' },
          { i: 'paper-plane-tilt', t: 'Gmail o la vostra mail', s: 'Richieste e preventivi' },
          { i: 'calendar-dots', t: 'Google Calendar', s: 'L\'agenda della squadra' },
          { i: 'documento', t: 'Il programma delle fatture elettroniche', s: 'Mirion passa i dati, l\'invio resta lì' },
          { i: 'euro', t: 'La banca', s: 'Incassi in sola lettura' },
          { i: 'carrello', t: 'I listini dei fornitori', s: 'Prezzi aggiornati per i preventivi', stato: 'Da file', pc: 'att' }
        ] }
      ] }
  ],
  guida: [
    { pagina: 'oggi', t: 'La giornata in una pagina', d: 'Chi va dove, le richieste nuove e i soldi da incassare.', fai: 'Toccate «Chi va dove?».', come: 'La vedete anche dal telefono, in furgone.' },
    { pagina: 'oggi', sel: '#propone', t: 'Mirion propone, voi approvate', d: 'Il preventivo da mandare, il sollecito, l\'ordine dei materiali: già pronti.', fai: 'Toccate «Manda».', come: 'Niente parte senza di voi.' },
    { pagina: 'richieste', t: 'Tutte le richieste in una casella', d: 'WhatsApp, mail e telefonate in ordine di urgenza, con la risposta pronta.', fai: 'Toccate «Leggi e ordina».', come: 'L\'IA capisce chi è, cosa serve e dove.' },
    { pagina: 'richieste', t: 'La telefonata dettata a voce', d: 'Finita la chiamata, la dettate e diventa una richiesta con il sopralluogo in agenda.', fai: 'Toccate «Salva la richiesta».', come: 'Dal telefono, anche con le mani sporche.' },
    { pagina: 'preventivi', t: 'Il preventivo dal vocale', d: 'Raccontate il sopralluogo e l\'IA scrive il preventivo con i vostri prezzi.', fai: 'Toccate «Scrivi il preventivo».', come: 'Il listino lo ricaviamo dai vostri preventivi vecchi.' },
    { pagina: 'cantieri', t: 'I cantieri sotto controllo', d: 'Ore, materiali e foto di ogni cantiere, e se sta guadagnando quanto previsto.', fai: 'Toccate «Scrivi il rapportino».', come: 'Si aggiorna dal telefono, anche con un vocale.' },
    { pagina: 'fatture', t: 'Fatture e solleciti', d: 'La fattura parte dal preventivo, chi non paga riceve un messaggio gentile.', fai: 'Toccate «Scrivi i solleciti».', come: 'Il vostro programma delle fatture resta quello.' },
    { pagina: 'manutenzioni', t: 'Le manutenzioni che tornano ogni anno', d: 'Un mese prima Mirion scrive al cliente e propone il giorno.', fai: 'Toccate «Conferma il giorno».', come: 'Lavoro che torna da solo.' },
    { pagina: 'agenti', t: 'La segreteria mentre siete in cantiere', d: 'Un agente prepara risposte, appuntamenti e fatture; ai clienti parte solo quello che approvate.', fai: 'Toccate «Approva».', come: 'Ai clienti parte solo quello che approvate.' },
    { pagina: 'agenti', sel: '#auto-imp', t: 'Gli automatismi', d: 'Solleciti, preventivi senza risposta, materiali, conformità.', fai: 'Spegnete quelli che non vi servono.', come: 'Ognuno si accende o si spegne.' },
    { pagina: 'collegamenti', t: 'Collegato a quello che usate già', d: 'WhatsApp, mail, calendario, fatture, banca, fornitori.', come: 'L\'installazione la facciamo noi, insieme a voi.' }
  ]
}
