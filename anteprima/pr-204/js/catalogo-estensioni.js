// Il catalogo delle estensioni di Mirion (Marco, 28-11-2026: «fai prima tutte le card del caso, pensiamo a tutte le espansioni
// disponibili con API esterne, poi piano piano le paghiamo e vediamo come funziona, anche l'API di Anthropic per questo progetto»).
// Ogni estensione: un selettore fra le icone in cima, UNA card principale come «Adesso» (i numeri in cima, la cosa da fare adesso, il
// collegamento) e le card singole, divise per sottocategoria. Finché la sua API non è collegata le card mostrano cosa faranno e da dove
// prenderanno i dati; quando la paghi e la colleghi, le card si riempiono. Mirion Bank ha già i dati veri (bank.js, i Conti).
// I prezzi sono quelli trovati il 28-11-2026 (doc «L'IA per tutti, a card» e ricerca banche): «da verificare» dove non li sappiamo.
// carte: chiave → [titolo, icona, parola sotto l'icona, sottocategoria, cosa mostrerà]
export const CATALOGO = {
  fatture: {
    nome: 'Mirion Fatture', icona: 'paper-plane-right', cosa: 'le fatture elettroniche',
    api: [['openapi-sdi', 'Openapi SDI', 'circa 0,0135 € a fattura'], ['fic', 'Fatture in Cloud', 'abbonamento, da verificare'], ['aruba-fe', 'Aruba Fatturazione', 'abbonamento, da verificare']],
    numeri: ['da emettere', 'inviate al SDI', 'scartate', 'ricevute'],
    adesso: 'Collega il Sistema di Interscambio: da qui mandi e ricevi le fatture elettroniche senza aprire un altro programma.',
    carte: {
      emettere: ['Da emettere', 'pencil-simple-line', 'Emettere', 'Le tue fatture', 'Le fatture pronte dai preventivi accettati e dagli incassi: controlli e mandi al SDI con un clic.'],
      inviate: ['Inviate al SDI', 'paper-plane-tilt', 'Inviate', 'Le tue fatture', 'Lo stato di ogni fattura: consegnata, scartata, in attesa. Le scartate in cima, con il motivo.'],
      ricevute: ['Fatture ricevute', 'download-simple', 'Ricevute', 'Dai fornitori', 'Le fatture dei fornitori arrivate dal SDI, già lette: importo, scadenza, chi.'],
      corrispettivi: ['Corrispettivi', 'check-circle', 'Corrisp.', 'Dai fornitori', 'Gli incassi del giorno per chi ha il registratore telematico.'],
    },
  },
  mail: {
    nome: 'Mirion Mail', icona: 'paper-plane-tilt', cosa: 'la posta',
    api: [['gmail', 'Gmail', 'gratis (API Google)'], ['outlook', 'Outlook / Microsoft 365', 'gratis (Microsoft Graph)'], ['pec', 'PEC (Openapi)', 'da verificare']],
    numeri: ['da rispondere', 'arrivate oggi', 'PEC nuove', 'risposte pronte'],
    adesso: 'Collega la casella: Mirion mette in cima le mail a cui rispondere e prepara la risposta con l\'IA, che approvi tu.',
    carte: {
      rispondere: ['Da rispondere', 'bell', 'Rispondere', 'La posta', 'Le mail che aspettano te, dalla più vecchia: risposta pronta, Approva o Modifica.'],
      arrivo: ['In arrivo', 'download-simple', 'Arrivo', 'La posta', 'Le ultime mail, già divise: clienti, fornitori, banca, il resto.'],
      pec: ['PEC', 'lock', 'PEC', 'La posta', 'La posta certificata, con le ricevute.'],
      modelli: ['Risposte pronte', 'notebook', 'Modelli', 'Le risposte', 'Le risposte che usi spesso, scritte col tuo tono.'],
    },
  },
  messaggi: {
    nome: 'Mirion Messaggi', icona: 'device-mobile', cosa: 'WhatsApp e gli SMS',
    api: [['whatsapp', 'WhatsApp Business (Meta)', 'a conversazione, da verificare'], ['telegram', 'Telegram', 'gratis'], ['sms', 'SMS (Skebby o Twilio)', 'a messaggio, da verificare']],
    numeri: ['chat da rispondere', 'promemoria mandati', 'conferme ricevute'],
    adesso: 'Collega WhatsApp Business: promemoria degli appuntamenti, conferme e risposte ai clienti da qui.',
    carte: {
      chat: ['Chat da rispondere', 'bell', 'Chat', 'I messaggi', 'I messaggi dei clienti che aspettano una risposta, con la bozza pronta.'],
      promemoria: ['Promemoria automatici', 'clock', 'Promemoria', 'Gli automatismi', 'Il giorno prima dell\'appuntamento parte il promemoria; chi conferma si segna da solo.'],
    },
  },
  agenda: {
    nome: 'Mirion Agenda', icona: 'calendar-dots', cosa: 'i calendari e le prenotazioni',
    api: [['google-cal', 'Google Calendar', 'gratis'], ['outlook-cal', 'Calendario Outlook', 'gratis'], ['cal-com', 'Prenotazioni online (Cal.com)', 'gratis o abbonamento']],
    numeri: ['appuntamenti oggi', 'questa settimana', 'prenotazioni nuove'],
    adesso: 'Collega il calendario: oggi e la settimana qui, e i clienti prenotano da soli negli orari liberi.',
    carte: {
      oggi: ['La giornata', 'house', 'Giornata', 'Il tempo', 'Gli appuntamenti di oggi, con chi, dove e cosa preparare.'],
      settimana: ['La settimana', 'calendar-dots', 'Settimana', 'Il tempo', 'La settimana a colpo d\'occhio, i buchi liberi evidenziati.'],
      prenotazioni: ['Prenotazioni online', 'calendar-plus', 'Prenota', 'I clienti', 'Il link da dare ai clienti e le prenotazioni arrivate.'],
    },
  },
  turism: {
    nome: 'Mirion Turism', icona: 'house', cosa: 'B&B e case vacanza',
    api: [['channel', 'Channel manager (Smoobu, Beds24, Lodgify)', 'abbonamento, da verificare'], ['booking', 'Booking.com', 'tramite channel manager'], ['airbnb', 'Airbnb', 'tramite channel manager'], ['alloggiati', 'Alloggiati Web (Questura)', 'gratis']],
    numeri: ['arrivi oggi', 'partenze oggi', 'pulizie da fare', 'ospiti da comunicare'],
    adesso: 'Collega il channel manager: arrivi, partenze e pulizie di tutti i portali in un posto solo.',
    carte: {
      arrivi: ['Arrivi', 'arrow-right', 'Arrivi', 'Gli ospiti', 'Chi arriva oggi e domani, a che ora, da quale portale, se ha pagato.'],
      partenze: ['Partenze', 'arrow-left', 'Partenze', 'Gli ospiti', 'Chi parte, e la pulizia che si crea da sola.'],
      pulizie: ['Pulizie', 'check-square', 'Pulizie', 'La casa', 'Le pulizie del giorno, a chi sono assegnate, fatte o no.'],
      alloggiati: ['Alloggiati Web', 'lock', 'Questura', 'Gli obblighi', 'Gli ospiti da comunicare alla Questura entro 24 ore.'],
      soggiorno: ['Tassa di soggiorno', 'briefcase', 'Tassa', 'Gli obblighi', 'Quanto hai raccolto nel mese e quanto versare al Comune.'],
      recensioni: ['Recensioni', 'sparkle', 'Recensioni', 'Gli ospiti', 'Le recensioni nuove, con la risposta pronta da approvare.'],
    },
  },
  firma: {
    nome: 'Mirion Firma', icona: 'pencil-simple', cosa: 'la firma dei documenti',
    api: [['openapi-firma', 'Openapi firma (SES)', 'circa 0,09 € a firma'], ['yousign', 'Yousign', 'abbonamento, da verificare']],
    numeri: ['da firmare', 'firmati nel mese'],
    adesso: 'Collega la firma: preventivi e contratti si firmano dal telefono del cliente, e tornano qui firmati.',
    carte: {
      dafirmare: ['Da firmare', 'pencil-simple', 'Da firmare', 'I documenti', 'I documenti mandati e non ancora firmati, con il sollecito.'],
      firmati: ['Firmati', 'check-circle', 'Firmati', 'I documenti', 'Quelli firmati, già nella nota del cliente.'],
    },
  },
  spedizioni: {
    nome: 'Mirion Spedizioni', icona: 'arrows-horizontal', cosa: 'le spedizioni',
    api: [['sendcloud', 'Sendcloud', 'abbonamento, da verificare'], ['shippypro', 'ShippyPro', 'abbonamento, da verificare']],
    numeri: ['da spedire', 'in viaggio', 'consegnati', 'resi'],
    adesso: 'Collega il corriere: etichette, tracking e resi da qui.',
    carte: {
      spedire: ['Da spedire', 'upload-simple', 'Spedire', 'I pacchi', 'Gli ordini pronti: stampi l\'etichetta e prenoti il ritiro.'],
      viaggio: ['In viaggio', 'arrows-horizontal', 'Viaggio', 'I pacchi', 'Dove sono i pacchi, e quelli in ritardo in cima.'],
      resi: ['Resi', 'arrow-counter-clockwise', 'Resi', 'I pacchi', 'I resi aperti e il rimborso da fare.'],
    },
  },
  social: {
    nome: 'Mirion Social', icona: 'sparkle', cosa: 'Instagram, Facebook, WhatsApp, Google, YouTube, TikTok e LinkedIn',
    api: [['meta', 'Instagram e Facebook (Meta)', 'gratis'], ['google-business', 'Profilo Google dell\'attività', 'gratis'], ['youtube', 'YouTube', 'gratis'], ['tiktok', 'TikTok', 'gratis'], ['linkedin', 'LinkedIn', 'gratis']],
    numeri: ['post in programma', 'recensioni nuove', 'messaggi'],
    adesso: 'Collega i profili: post in programma, recensioni e messaggi in un posto solo.',
    carte: {
      post: ['Post in programma', 'calendar-dots', 'Post', 'I contenuti', 'Il calendario dei post, e quelli da approvare.'],
      recensioni: ['Recensioni Google', 'sparkle', 'Recensioni', 'Le persone', 'Le recensioni del Profilo dell’attività: Claude prepara la risposta, tu la pubblichi.'],
      // una card per API, con quello che fa davvero sul profilo di Marco (Marco, 29-11: «colleghiamo tutte le API e facciamo le card
      // per quello che possono fare sul mio»): i dati e i gesti veri arrivano da centro-api.js (cartaViva)
      instagram: ['Instagram', 'eye', 'Instagram', 'Le API', 'Follower, ultimi post e i commenti senza risposta: Claude prepara la risposta, tu la pubblichi.'],
      facebook: ['Pagina Facebook', 'users-three', 'Facebook', 'Le API', 'Gli ultimi post della pagina e un post nuovo pubblicato da qui.'],
      whatsapp: ['WhatsApp', 'device-mobile', 'WhatsApp', 'Le API', 'Messaggi dal numero dell’attività (con il numero di prova, solo ai destinatari aggiunti nell’app Meta).'],
      youtube: ['YouTube', 'arrow-square-out', 'YouTube', 'Le API', 'Il canale: iscritti e gli ultimi video con visualizzazioni e mi piace.'],
      tiktok: ['TikTok', 'target', 'TikTok', 'Le API', 'Il profilo, i follower e gli ultimi video con visualizzazioni e mi piace.'],
      linkedin: ['LinkedIn', 'briefcase', 'LinkedIn', 'Le API', 'Il tuo profilo e un post a tuo nome, pubblicato da qui.'],
      claude: ['Claude per Social', 'sparkle', 'Claude', 'Le API', 'Haiku scrive post e risposte da un’idea in due parole; costa pochi centesimi al giorno.'],
    },
  },
  imprese: {
    nome: 'Mirion Imprese', icona: 'magnifying-glass', cosa: 'i dati delle aziende',
    api: [['vies', 'Verifica P.IVA (VIES, UE)', 'gratis'], ['openapi-visure', 'Visure camerali (Openapi)', 'circa 2,30-5,90 € a visura']],
    numeri: ['clienti verificati', 'da verificare'],
    adesso: 'Controlla la partita IVA dei clienti e prendi i loro dati giusti in un clic.',
    carte: {
      piva: ['Verifica P.IVA', 'check-circle', 'P.IVA', 'I clienti', 'La partita IVA scritta bene, ragione sociale e indirizzo presi dal registro.'],
      visure: ['Visure', 'file', 'Visure', 'I clienti', 'La visura camerale di un cliente o di un fornitore, salvata nella sua nota.'],
    },
  },
  pagamenti: {
    nome: 'Mirion Pagamenti', icona: 'arrow-square-out', cosa: 'gli incassi online',
    api: [['stripe', 'Stripe', 'a transazione, da verificare'], ['sumup', 'SumUp', 'a transazione, da verificare'], ['paypal', 'PayPal', 'a transazione, da verificare']],
    numeri: ['incassati online', 'link aperti', 'abbonamenti attivi'],
    adesso: 'Collega i pagamenti: mandi un link, il cliente paga, la fattura si segna pagata da sola.',
    carte: {
      link: ['Link di pagamento', 'arrow-square-out', 'Link', 'Gli incassi', 'I link mandati, pagati o no.'],
      abbonamenti: ['Abbonamenti', 'arrows-clockwise', 'Abbon.', 'Gli incassi', 'I clienti che pagano ogni mese, e chi è in ritardo.'],
    },
  },
  ia: {
    nome: 'Mirion IA', icona: 'sparkle', cosa: 'l\'intelligenza artificiale (Anthropic)',
    api: [['anthropic', 'Anthropic (Claude Haiku)', 'circa 0,24 € al mese per cliente']],
    numeri: ['richieste nel mese', 'costo del mese', 'tetto del mese'],
    adesso: 'Collega la chiave di Anthropic nel server: le card IA (preventivo, risposte, solleciti, riassunti) diventano vere. Ognuna finisce con Approva o Modifica.',
    carte: {
      preventivo: ['Preventivo con l\'IA', 'pencil-simple-line', 'Preventivo', 'Le card IA', 'Scrivi due righe, l\'IA prepara il preventivo col tuo listino.'],
      risposta: ['Rispondi al messaggio', 'paper-plane-right', 'Rispondi', 'Le card IA', 'Incolli il messaggio del cliente, l\'IA prepara la risposta col tuo tono.'],
      sollecito: ['Sollecita il pagamento', 'bell', 'Sollecita', 'Le card IA', 'Per ogni fattura scaduta, il sollecito gentile pronto da mandare.'],
      riassunto: ['Riassumi il mese', 'notebook', 'Riassumi', 'Le card IA', 'Il mese in cinque righe: incassi, spese, cosa è cambiato.'],
      consumi: ['Consumi IA', 'target', 'Consumi', 'Il controllo', 'Quante richieste, quanto costa, il tetto del mese.'],
    },
  },
}
// la card principale e il collegamento le hanno tutte
export const PRINCIPALE = ['La card principale', 'target', 'Principale', 'La card principale']
export const COLLEGAMENTO = ['Il collegamento', 'lock', 'API', 'Il collegamento']
export const sottoDi = (ext, carta) => carta === 'principale' ? PRINCIPALE[3] : carta === 'api' ? COLLEGAMENTO[3] : CATALOGO[ext]?.carte[carta]?.[3] ?? ''
export const ordineDi = ext => [PRINCIPALE[3], ...new Set(Object.values(CATALOGO[ext]?.carte ?? {}).map(c => c[3])), COLLEGAMENTO[3]]
export const carteDi = ext => ['principale', ...Object.keys(CATALOGO[ext]?.carte ?? {}), 'api']
