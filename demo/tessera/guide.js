// La demo per guide alpine, maestri di sci e accompagnatori (Marco, 2-12-2026: settore senza un gestionale fatto per loro in
// montagna; «si fallo»; dal 2-12 notte le demo stanno solo in Piemonte). Ufficio inventato: «Guide della Valle Orco», Ceresole Reale (Piemonte), 4 guide e 3 maestri di sci, uscite, corsi,
// caparre, meteo e annullamenti, liberatorie. Niente prezzi di Mirion qui: stanno sulla pagina Prenota. Gli euro sono quelli inventati.
export default {
  k: 'ga', nome: 'Mirion per guide alpine e maestri di sci', breve: 'guide alpine e maestri di sci', sopra: 'per guide alpine, maestri di sci e accompagnatori', icona: 'mondo',
  attivita: 'Guide della Valle Orco', segnaposto: 'Es. Guide di Noasca',
  benvenuto: { t: 'Benvenuti nella vostra demo', d: 'L\'ufficio di prova è Guide della Valle Orco, a Ceresole Reale: 4 guide, 3 maestri di sci, uscite, corsi e lezioni. Dati inventati: si può toccare tutto.' },
  titolo: 'Uscite, lezioni, caparre e meteo in un posto solo, con l\'IA che risponde mentre voi siete in montagna',
  sotto: 'Le richieste da WhatsApp, mail e sito diventano prenotazioni con la caparra. Le uscite si riempiono, il meteo avvisa i clienti, le liberatorie si firmano dal telefono e le ricevute si fanno da sole.',
  punti: ['Uscite, corsi e lezioni private', 'Caparre, saldi e ricevute', 'Meteo e annullamenti con un tocco', 'Liberatorie e attrezzatura', 'Agenti che rispondono quando siete in quota'],
  collegati: 'WhatsApp Business, Gmail, il vostro sito, Google (profilo e recensioni), Instagram, Stripe o SumUp per le caparre, la banca, il bollettino meteo e valanghe.',
  pagine: [
    { id: 'oggi', nome: 'Oggi', icona: 'house', titolo: 'Buongiorno, Guide della Valle Orco', sotto: 'Oggi 3 uscite e 9 lezioni di sci. Domani il vento sale oltre i 3.000 metri.',
      spiega: ['La giornata in una pagina: chi esce, con chi, cosa manca (caparre, liberatorie, attrezzatura) e cosa propone Mirion.', 'Si aggiorna da sola quando arriva una prenotazione o cambia il meteo.'],
      blocchi: [
        { tipo: 'numeri', voci: [['3', 'Uscite oggi'], ['9', 'Lezioni di sci'], ['26', 'Clienti in montagna oggi', true], ['2', 'Caparre da incassare'], ['1', 'Liberatoria da firmare']] },
        { tipo: 'due', a: [
          { tipo: 'lista', id: 'propone', titolo: 'Mirion propone', icona: 'sparkle', voci: [
            { id: 'p1', i: 'warning', t: 'Domani vento forte sopra i 3.000 m', s: 'Scialpinismo al Levanna: proposta di spostarlo a dopodomani. Messaggio ai 5 clienti pronto.', az: ['Avvisa', 'I 5 clienti avvisati: 4 hanno già scelto dopodomani.', 'paper-plane-right', 'Avvisati'] },
            { id: 'p2', i: 'euro', t: 'Caparra mancante: famiglia Keller', s: 'Ciaspolata di sabato, 4 persone. Link di pagamento già pronto.', az: ['Manda', 'Link della caparra mandato ai Keller.', 'paper-plane-right', 'Mandato'] },
            { id: 'p3', i: 'users-three', t: 'Ciaspolata al tramonto: 3 posti liberi', s: 'Proposta: storia su Instagram e messaggio a chi l\'ha chiesta il mese scorso.', az: ['Pubblica', 'Storia pronta e 7 messaggi mandati.', 'check', 'Fatto'] }
          ] }
        ], b: [
          { tipo: 'lista', titolo: 'In montagna oggi', icona: 'calendar-dots', ia: { bottone: 'Com\'è la giornata?', titolo: 'Oggi in montagna', testo: 'Uscite: arrampicata a Ceresole con Paolo (4 persone), ciaspolata verso il Colle del Nivolet con Elisa (8), scialpinismo con Andrea (2).\n\nLezioni di sci: 9, di cui 4 bambini con Martina. Due lezioni private hanno ancora lo skipass da comprare.\n\nMeteo: bello fino alle 15, poi vento in aumento. Pericolo valanghe 2 su 5. Conviene rientrare dal Nivolet entro le 15:30.' }, voci: [
            { i: 'mondo', t: '8:00 · Scialpinismo · Andrea', s: '2 persone · Punta Telcio', pill: 'Partiti', pc: 'ok' },
            { i: 'mondo', t: '9:30 · Arrampicata · Paolo', s: '4 persone · falesia di Ceresole', pill: 'Partiti', pc: 'ok' },
            { i: 'mondo', t: '10:00 · Ciaspolata · Elisa', s: '8 persone · 1 liberatoria da firmare', pill: 'Manca firma', pc: 'att' },
            { i: 'tessera', t: '9:00-12:00 · Sci · Martina', s: '4 bambini · corso collettivo', pill: 'In pista', pc: 'ok' }
          ] }
        ] }
      ] },
    { id: 'uscite', nome: 'Uscite e lezioni', icona: 'calendar-dots', titolo: 'Uscite, corsi e lezioni private', sotto: 'Ogni uscita con i posti, la guida, le caparre e il livello richiesto. Le richieste arrivano già al posto giusto.',
      spiega: ['Il calendario di tutte le guide e i maestri: uscite di gruppo, corsi, lezioni private. Chi prenota sceglie data, livello e attrezzatura da noleggiare.', 'Se un\'uscita è piena, chi arriva dopo va in lista d\'attesa e viene avvisato se si libera un posto.'],
      blocchi: [
        { tipo: 'numeri', voci: [['41', 'Uscite e corsi a dicembre'], ['84%', 'Posti occupati', true], ['18', 'In lista d\'attesa'], ['63', 'Lezioni private prenotate']] },
        { tipo: 'settimana', titolo: 'La settimana', giorni: [
          [{ t: 'Ciaspolata 10:00', s: '8 su 10', c: '#9ff0c2' }, { t: 'Sci bambini 9:00', s: 'Pieno', c: '#ffcf8a' }],
          [{ t: 'Levanna', s: 'Vento: da spostare', c: '#ff9ec7' }, { t: 'Scialpinismo base', s: '5 su 6', c: '#8fb8ff' }],
          [{ t: 'Levanna', s: 'Nuova data proposta', c: '#c58cff' }, { t: 'Sci privata 14:00', s: 'Lukas · 2 ore', c: '#ffcf8a' }],
          [{ t: 'Cascate di ghiaccio', s: '3 su 4', c: '#8fb8ff' }, { t: 'Ciaspolata al tramonto', s: '7 su 10', c: '#9ff0c2' }],
          [{ t: 'Corso valanghe', s: 'Proposta di Mirion: 12 richieste', c: '#c58cff' }]
        ] },
        { tipo: 'chat', titolo: 'Una richiesta in inglese su WhatsApp', da: 'WhatsApp', msg: [
          { t: 'Hi! We are 2 adults, intermediate skiers. Can we book a private off-piste lesson on Saturday?', s: 'Lukas · 21:40' },
          { mio: true, t: 'Hi Lukas! Saturday 9:00-12:00 with Andrea is free. Off-piste needs avalanche kit: we can rent it. Shall I book it? A 30% deposit confirms the lesson.', s: 'Risposta di Mirion · mandata da sola alle 21:41' }
        ], ia: { bottone: 'Prenota la lezione', titolo: 'Lezione privata fuoripista', testo: 'Lukas e un amico · sabato 9:00-12:00 con Andrea · livello intermedio.\nNoleggio: 2 kit ARTVA, pala e sonda.\nCaparra del 30% chiesta con il link di pagamento. La liberatoria arriva sul telefono la sera prima, in inglese.' } }
      ] },
    { id: 'clienti', nome: 'Clienti e caparre', icona: 'users-three', titolo: 'Clienti, caparre e ricevute', sotto: 'Chi ha pagato, chi deve la caparra, chi torna ogni anno. Le ricevute si fanno da sole.',
      spiega: ['Ogni cliente con le uscite fatte, il livello, la lingua, le liberatorie firmate e i pagamenti.', 'La caparra si paga con un link; il saldo a fine uscita o con il POS. Mirion prepara la ricevuta e la tiene per il commercialista.'],
      blocchi: [
        { tipo: 'numeri', voci: [['312', 'Clienti quest\'anno'], ['46%', 'Tornano dall\'anno scorso', true], ['2', 'Caparre da incassare'], ['0', 'Ricevute da fare a mano']] },
        { tipo: 'due', a: [
          { tipo: 'lista', id: 'caparre', titolo: 'Caparre e saldi', icona: 'euro', voci: [
            { id: 'c1', i: 'euro', t: 'Famiglia Keller · ciaspolata sabato', s: '4 persone · caparra 60 € da incassare', az: ['Sollecita', 'Promemoria gentile mandato ai Keller.', 'bell', 'Sollecitato'] },
            { id: 'c2', i: 'euro', t: 'Studio Ferraris · uscita aziendale', s: '12 persone · saldo 840 € dopo l\'uscita', az: ['Fattura', 'Fattura pronta per lo studio Ferraris.', 'documento', 'Pronta'] },
            { i: 'check', t: 'Lukas Brandt · fuoripista sabato', s: 'Caparra pagata con il link', pill: 'Pagata', pc: 'ok' }
          ] }
        ], b: [
          { tipo: 'lista', id: 'firme', titolo: 'Liberatorie e attrezzatura', icona: 'scudo', voci: [
            { id: 'f1', i: 'scudo', t: 'Giorgio Bassi · ciaspolata di oggi', s: 'Liberatoria non firmata: si firma dal telefono in 30 secondi', az: ['Manda', 'Link della firma mandato a Giorgio.', 'paper-plane-right', 'Mandato'] },
            { i: 'attrezzo', t: 'Noleggio di sabato', s: '2 kit ARTVA, 6 paia di ciaspole, 3 imbraghi', pill: 'Pronto', pc: 'ok' },
            { id: 'f3', i: 'warning', t: 'ARTVA n. 4', s: 'Revisione scaduta: da mandare prima di sabato', az: ['Segna', 'Revisione segnata per domani.', 'check', 'Segnato'] }
          ] }
        ] }
      ] },
    { id: 'meteo', nome: 'Meteo e annullamenti', icona: 'warning', titolo: 'Meteo, valanghe e annullamenti', sotto: 'Quando cambia il meteo, Mirion vi dice quali uscite sono a rischio e prepara il messaggio per tutti.',
      spiega: ['Mirion legge il bollettino meteo e quello valanghe della Regione per le zone delle vostre uscite. Se un\'uscita è a rischio ve lo dice, con le date alternative.', 'Decidete voi: con un tocco avvisa tutti i clienti nella loro lingua, sposta l\'uscita o rimborsa la caparra.'],
      blocchi: [
        { tipo: 'numeri', voci: [['2 su 5', 'Pericolo valanghe oggi'], ['1', 'Uscita a rischio domani', true], ['4 su 5', 'Clienti che hanno già scelto la nuova data'], ['0', 'Telefonate da fare']] },
        { tipo: 'due', a: [
          { tipo: 'lista', id: 'rischio', titolo: 'Uscite a rischio', icona: 'warning', voci: [
            { id: 'm1', i: 'warning', t: 'Domani · Levanna con Andrea', s: 'Vento a 70 km/h sopra i 3.500 m. Alternativa: dopodomani, vento debole.', az: ['Sposta', 'Uscita spostata a dopodomani: clienti avvisati in italiano, tedesco e inglese.', 'calendar-dots', 'Spostata'] },
            { i: 'check', t: 'Sabato · ciaspolata al tramonto', s: 'Meteo buono, pericolo valanghe 1', pill: 'Confermata', pc: 'ok' }
          ] }
        ], b: [
          { tipo: 'telefono', titolo: 'Quello che riceve il cliente', nome: 'WhatsApp · Guide della Valle Orco', sotto: 'Messaggio di Andrea', righe: [
            { t: 'Ciao Sara, domani in vetta il vento è troppo forte.', scelta: true }, { t: 'Spostiamo il Levanna a dopodomani, stessa ora?' }, { t: 'Se non riesci, la caparra ti torna tutta.' }
          ], bottone: 'Dopodomani va bene', avviso: 'Sara ha scelto dopodomani: l\'uscita è aggiornata nel calendario di Andrea.' }
        ] }
      ] },
    { id: 'conti', nome: 'Conti', icona: 'euro', titolo: 'Incassi, guide e stagione', sotto: 'Gli incassi dalla banca e dal POS in sola lettura, quanto lavora ogni guida e cosa rende di più.',
      spiega: ['Incassi della stagione, caparre, saldi, quanto ha lavorato ogni guida e maestro, e le uscite che rendono di più.', 'Mirion legge e basta: non può spostare soldi. A fine mese prepara il riepilogo per il commercialista.'],
      blocchi: [
        { tipo: 'numeri', voci: [['14.600 €', 'Incassato a novembre', true], ['60 €', 'Caparre da incassare'], ['41', 'Uscite e corsi'], ['38 €', 'Incasso medio per cliente']] },
        { tipo: 'barre', titolo: 'Incassi di novembre per tipo', voci: [['Lezioni di sci', 46, '6.700 €'], ['Ciaspolate', 22, '3.200 €'], ['Scialpinismo', 18, '2.600 €'], ['Uscite aziendali', 14, '2.100 €']], ia: { bottone: 'Dove guadagno?', titolo: 'Novembre, conto per conto', testo: 'Le lezioni di sci sono quasi metà degli incassi, ma le uscite aziendali rendono di più per giornata (175 € a persona per guida, contro 95).\n\nLe ciaspolate al tramonto sono sempre piene: un secondo turno il sabato vale circa 600 € al mese.\n\nRiepilogo per il commercialista pronto: 63 ricevute, 2 fatture, incassi dal POS e dai link di pagamento.' } }
      ] },
    { id: 'agenti', nome: 'Agenti e automatismi', icona: 'robot', titolo: 'Mirion lavora mentre voi siete in quota', sotto: 'Gli agenti preparano risposte, prenotazioni e caparre; ai clienti parte solo quello che approvate.',
      spiega: ['Un agente è un aiutante dell\'IA che lavora mentre siete in montagna: legge WhatsApp, mail e Instagram in ogni lingua, prepara le risposte con le date libere e il link della caparra. Quello che arriva ai clienti aspetta il vostro «Approva»; quello che non sa, lo lascia a voi.', 'Decidete voi cosa può fare da solo.'],
      blocchi: [
        { tipo: 'agente', id: 'segreteria', titolo: 'La segreteria mentre siete in montagna', stato: 'Ha lavorato oggi', fa: 'Dalle 7 alle 21 legge le richieste e vi prepara risposte, lezioni e caparre: ai clienti parte solo quello che approvate.', voci: [
          { id: 'a1', t: 'Ha preparato 4 lezioni private', s: 'Due in tedesco, una in inglese. Approvate e partono le conferme', az: ['Approva', 'Lezioni confermate ai clienti.', 'check', 'Confermate'] },
          { id: 'a2', t: 'Ha preparato 11 risposte su livelli, prezzi e attrezzatura', s: 'Pronte da mandare', az: ['Approva', 'Risposte mandate.', 'check', 'Mandate'] },
          { id: 'a3', t: 'Una scuola chiede 3 giorni di ciaspolate per 40 ragazzi', s: 'Ha preparato il preventivo: da approvare' }
        ] },
        { tipo: 'auto', id: 'auto-guide', titolo: 'Altri automatismi', voci: [
          { k: 'liberatorie', i: 'scudo', t: 'Liberatorie', quando: 'la sera prima dell\'uscita', fa: 'manda il link per firmarla dal telefono' },
          { k: 'meteo', i: 'warning', t: 'Meteo e valanghe', quando: 'il bollettino peggiora', fa: 'vi avvisa e prepara il messaggio ai clienti' },
          { k: 'caparre', i: 'euro', t: 'Caparre', quando: '48 ore senza pagamento', fa: 'manda un promemoria gentile' },
          { k: 'recensioni', i: 'stella', t: 'Recensioni', quando: 'il giorno dopo l\'uscita', fa: 'chiede la recensione con le foto della giornata' }
        ] }
      ] },
    { id: 'collegamenti', nome: 'Collegamenti', icona: 'spina', titolo: 'I vostri account collegati', sotto: 'Mirion si attacca a quello che usate già: non dovete cambiare niente.',
      spiega: ['Tenete i vostri strumenti: il calendario di Google, il foglio delle uscite, il sito o il portale da cui arrivano le prenotazioni. Mirion si collega sopra e aggiunge quello che manca: risposte, caparre, meteo, ricevute, agenti.', 'Ogni account si collega con il vostro accesso e si scollega quando volete. L\'installazione la facciamo noi, insieme a voi.'],
      blocchi: [
        { tipo: 'collega', voci: [
          { i: 'calendar-dots', t: 'Il vostro calendario o programma', s: 'Google Calendar, il foglio delle uscite o il gestionale che usate già' },
          { i: 'chat', t: 'WhatsApp Business', s: 'Richieste, conferme, meteo e caparre' },
          { i: 'mondo', t: 'Google', s: 'Profilo, recensioni e Gmail' },
          { i: 'stella', t: 'Instagram e Facebook', s: 'Post, storie e messaggi' },
          { i: 'euro', t: 'Stripe o SumUp', s: 'Link della caparra e POS' },
          { i: 'warning', t: 'Bollettino meteo e valanghe', s: 'Le zone delle vostre uscite' },
          { i: 'euro', t: 'La banca', s: 'Incassi in sola lettura', stato: 'Secondo la banca', pc: 'att' }
        ] }
      ] }
  ],
  guida: [
    { pagina: 'oggi', t: 'La giornata in una pagina', d: 'Chi è in montagna, con chi, cosa manca.', fai: 'Toccate «Com\'è la giornata?».', come: 'Si aggiorna da sola.' },
    { pagina: 'oggi', sel: '#propone', t: 'Mirion propone, voi approvate', d: 'Il vento di domani, la caparra mancante, i posti liberi: già pronti.', fai: 'Toccate «Avvisa».', come: 'Niente parte senza di voi.' },
    { pagina: 'uscite', t: 'Uscite, corsi e lezioni', d: 'Tutte le guide e i maestri in un calendario, con i posti e la lista d\'attesa.', come: 'Chi prenota sceglie data e livello.' },
    { pagina: 'uscite', t: 'Le richieste in ogni lingua', d: 'Un cliente tedesco alle dieci di sera: la risposta parte da sola, con la caparra.', fai: 'Toccate «Prenota la lezione».', come: 'L\'IA conosce uscite, livelli e prezzi.' },
    { pagina: 'clienti', sel: '#caparre', t: 'Caparre e ricevute', d: 'Chi deve pagare, chi ha pagato, le ricevute fatte da sole.', fai: 'Toccate «Sollecita».', come: 'Il link di pagamento è già pronto.' },
    { pagina: 'clienti', sel: '#firme', t: 'Liberatorie e attrezzatura', d: 'Si firmano dal telefono; l\'attrezzatura da revisionare non si dimentica.', fai: 'Toccate «Manda».', come: 'La firma resta salvata con l\'uscita.' },
    { pagina: 'meteo', sel: '#rischio', t: 'Meteo e annullamenti', d: 'Se un\'uscita è a rischio, Mirion propone la data nuova e avvisa tutti.', fai: 'Toccate «Sposta».', come: 'Nella lingua di ogni cliente.' },
    { pagina: 'conti', t: 'Dove guadagnate', d: 'Incassi, guide, uscite che rendono di più, riepilogo per il commercialista.', fai: 'Toccate «Dove guadagno?».', come: 'Mirion legge e basta.' },
    { pagina: 'agenti', t: 'La segreteria mentre siete in quota', d: 'Un agente prepara risposte, prenotazioni e caparre mentre siete in montagna; parte solo quello che approvate.', fai: 'Toccate «Approva».', come: 'Ai clienti parte solo quello che approvate.' },
    { pagina: 'agenti', sel: '#auto-guide', t: 'Gli automatismi', d: 'Liberatorie, meteo, caparre, recensioni.', fai: 'Spegnete quelli che non vi servono.', come: 'Ognuno si accende o si spegne.' },
    { pagina: 'collegamenti', t: 'Sopra quello che usate già', d: 'Tenete calendario e programmi: Mirion si attacca sopra e aggiunge il resto.', come: 'L\'installazione la facciamo noi, insieme a voi.' }
  ]
}
