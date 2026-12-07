// La libreria delle API di Mirion, letta per settore (Marco, 6-12-2026: «rendiamole in base alla libreria API disponibile, però
// analizzata per settore in maniera furba»). Le fonti: «API e account» (cervello di Mirion, 4 Tecnica), la tabella «Le API» di
// «Pacchetti e sezioni» e alpha/server/collegamenti.mjs. Qui solo i dati: chi le usa li ordina e li disegna.
//   pronta    = si collega già in Mirion Alpha (server/collegamenti.mjs, o iCal nelle Prenotazioni)
//   in arrivo = c'è il modo, manca un passo nostro (verifica, permessi, Partita IVA): si mostra con «presto»
// sezione = la sezione del pacchetto che la usa (pacchetti.mjs): senza quella sezione l'API si vede con il lucchetto.
//   Smoobu e Beds24 non ne hanno: servono proprio a chi ha il pacchetto «Sopra Smoobu».
// pagine = le sezioni della barra dove si collega anche direttamente, in cima alla pagina (Marco, 6-12: «dammi la
//   disponibilità di collegare direttamente sulla sezione»).
// Le cose che NON si possono fare restano fuori: l'API vera di Airbnb e Booking (solo per i channel manager approvati).
// Il Profilo dell'attività di Google è uscito il 7-12-2026 (Marco: «Accantoniamo l'idea»): l'API chiede un profilo di Mirion verificato
// da 60 giorni, e Mirion non ce l'ha. La banca resta «in arrivo» fino alla Partita IVA (Marco, 7-12: «lasciamola per dopo»).
export const API = {
  google: { nome: 'Google: Gmail e Calendar', stato: 'pronta', icona: 'paper-plane-tilt', pagine: ['calendario', 'clienti'] },
  telegram: { nome: 'Telegram', stato: 'pronta', icona: 'messaggio', pagine: ['oggi'] },
  stripe: { nome: 'Stripe', stato: 'pronta', icona: 'conti', sezione: 'soldi', pagine: ['conti', 'incassi', 'preventivi'] },
  calcom: { nome: 'Cal.com', stato: 'pronta', icona: 'calendar-dots', pagine: ['calendario'] },
  ical: { nome: 'Calendari di Airbnb, Booking e Vrbo', stato: 'pronta', icona: 'letto', sezione: 'ospiti', pagine: ['calendario'], pagina: 'prenotazioni', paginaNome: 'Prenotazioni', cosa: 'Si collegano nelle Prenotazioni, alloggio per alloggio, con il link iCal.' },
  smoobu: { nome: 'Smoobu', stato: 'in arrivo', icona: 'letto', pagine: ['prenotazioni', 'calendario'], cosa: 'Si collega con la chiave API del tuo Smoobu.' },
  beds24: { nome: 'Beds24', stato: 'in arrivo', icona: 'letto', pagine: ['prenotazioni', 'calendario'], cosa: 'Si collega con la chiave API di Beds24.' },
  alloggiati: { nome: 'Alloggiati Web', stato: 'pronta', icona: 'upload-simple', sezione: 'ospiti', pagine: ['prenotazioni'], pagina: 'prenotazioni', paginaNome: 'Prenotazioni', cosa: 'Le schedine partono dalle Prenotazioni, in «Schedine per la Questura», con il servizio della Polizia: utente, password e WSKEY del portale. La password non si salva.' },
  meta: { nome: 'Instagram e Facebook', stato: 'in arrivo', icona: 'sparkle', pagine: ['clienti'], cosa: 'Aspetta i permessi di Meta.' },
  whatsapp: { nome: 'WhatsApp Business', stato: 'in arrivo', icona: 'messaggio', pagine: ['clienti'], cosa: 'Oggi i messaggi si aprono già scritti nel tuo WhatsApp: un tocco e partono. Presto l’invio automatico dal tuo numero WhatsApp Business.' },
  banca: { nome: 'La tua banca', stato: 'in arrivo', icona: 'conti', sezione: 'soldi', pagine: ['conti', 'incassi'], cosa: 'Arriva quando Mirion avrà la Partita IVA, che serve per il contratto con il servizio che legge le banche. Fino ad allora i movimenti si caricano con il file CSV della tua banca.' }
}

// Per ogni settore: le API in ordine di quanto servono, con il perché detto per quel lavoro.
export const PER_SETTORE = {
  bnb: [
    ['ical', 'Gli arrivi di Airbnb e Booking entrano da soli, e Mirion avvisa delle doppie.'],
    ['smoobu', 'Se usi Smoobu, le prenotazioni con nome, persone e prezzo.'],
    ['telegram', 'L\'avviso di ogni prenotazione nuova e il riepilogo di chi arriva domani.'],
    ['google', 'Le richieste che arrivano per mail e i tuoi impegni in calendario.'],
    ['stripe', 'Le caparre e i pagamenti diretti con carta, nei Conti.'],
    ['alloggiati', 'Le schedine per la Questura.'],
    ['beds24', 'Se usi Beds24 al posto di Smoobu.'],
    ['whatsapp', 'I messaggi agli ospiti dal tuo numero.']
  ],
  artigiani: [
    ['google', 'Le richieste di preventivo per mail e i sopralluoghi in calendario.'],
    ['telegram', 'Il riepilogo della giornata, anche dal furgone.'],
    ['calcom', 'Il cliente prenota da solo il sopralluogo, negli orari che decidi tu.'],
    ['stripe', 'Gli acconti pagati con carta.'],
    ['banca', 'I bonifici dei clienti segnati incassati da soli.'],
    ['whatsapp', 'Le richieste che arrivano su WhatsApp.']
  ],
  studio: [
    ['google', 'La posta dei clienti e le scadenze in calendario.'],
    ['calcom', 'I clienti prenotano l\'appuntamento senza telefonare.'],
    ['telegram', 'Le scadenze del giorno, la mattina.'],
    ['stripe', 'Le parcelle pagate con carta.'],
    ['banca', 'I bonifici segnati incassati da soli.']
  ],
  negozio: [
    ['meta', 'I messaggi di Instagram e Facebook.'],
    ['stripe', 'Gli incassi con carta e online.'],
    ['telegram', 'Il promemoria degli ordini ai fornitori.'],
    ['google', 'La posta dei fornitori e il calendario.'],
    ['whatsapp', 'Gli ordini dei clienti su WhatsApp.']
  ],
  freelance: [
    ['stripe', 'Le fatture pagate online, nei Conti.'],
    ['calcom', 'Le call prenotate dai clienti, senza scambi di mail.'],
    ['google', 'La posta dei clienti e le consegne in calendario.'],
    ['telegram', 'Le consegne del giorno.'],
    ['meta', 'Il portfolio su Instagram.']
  ],
  altro: [
    ['google', 'La posta e il calendario.'],
    ['telegram', 'Il riepilogo della giornata.'],
    ['stripe', 'Gli incassi con carta.'],
    ['calcom', 'Gli appuntamenti prenotati dai clienti.']
  ]
}

// le API del settore, in ordine, con il perché; area = pacchetti.area(settore), pacchetto e prove come in app.js
export function apiDelSettore (settore, area, pacchetto, prove = []) {
  const lista = PER_SETTORE[settore] ?? PER_SETTORE.altro
  const sezioni = area.sezioniDi(pacchetto, prove)
  return lista.map(([id, perche]) => {
    const a = API[id], s = a.sezione && area.sezioneDi(a.sezione)
    const chiusa = Boolean(s) && pacchetto !== 'tutto' && !sezioni.includes(a.sezione)
    return { id, ...a, perche, chiusa, sezioneNome: s?.nome ?? null, pacchettoPer: chiusa ? area.pacchettoPer(a.sezione) : null }
  })
}
