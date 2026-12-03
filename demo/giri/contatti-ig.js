// Contatti possibili per Instagram nel Canavese (3-12-2026), divisi per settore Alpha, nell'ordine in cui conviene seguirli.
// Solo nomi di attività pubblicati su pagine pubbliche (fonte accanto). Nessun profilo Instagram inventato: Sava lo cerca,
// lo trova e lo scrive nella scheda. Tutto è «da verificare» finché Sava non vede il profilo vero.
// Ogni voce: [nome, comune, fonte]. I B&B si prendono dai giri (dati.js), con la loro scheda.
export const SETTORI = [
  { k: 'fit', nome: 'Palestre e personal trainer', perche: 'Mirion Fit: la scheda del trainer sul telefono del cliente.', voci: [
    ['CM Personal Training', 'Ivrea', 'cmpersonaltraining.com'],
    ['Logica Allenante', 'Ivrea', 'logicaallenante.com'],
    ['Il Covo CrossFit Ivrea', 'Ivrea', 'Wellhub'],
    ['Algym Fitness', 'Ivrea', 'SportClubby'],
    ['20\' Training Lab Ivrea', 'Ivrea', 'Facebook'],
    ['iFit Ivrea', 'Ivrea', 'Wellhub'],
    ['Fit Express Ivrea', 'Ivrea', 'Wellhub'],
    // 3-12 sera (Marco: «mettigli un botto di contatti… più palestre… anche fuori dall'area ma sempre vicini»)
    ['Centro Vivi in Forma', 'zona di Ivrea, da verificare', 'Wellhub'],
    ['Palestra Performa', 'paese da verificare', 'Wellhub'],
    ['Fitland', 'San Carlo Canavese', 'Wellhub'],
    ['ASD Start&Sport', 'Rivarolo Canavese, da verificare', 'Wellhub'],
    ['Centro Fitness LineaDura', 'Canavese, da verificare', 'Wellhub'],
    ['CrossFit Cervo Nero', 'Canavese, da verificare', 'crossfit.com'],
    ['New Gym Tonic', 'Lusigliè', 'TuttoCittà'],
    ['Palestra Muscles e Beauty', 'Canischio', 'TuttoCittà'],
    ['Palestra Nofito Luca', 'Grosso', 'TuttoCittà'],
    ['L\'Ecole De Michelle', 'Grosso', 'TuttoCittà'],
    ['Palestra ASD Air Sport', 'Caselle Torinese', 'Virgilio aziende']
  ] },
  { k: 'fit2', nome: 'Palestre vicine: Chivasso, Settimo, Biella', perche: 'Stessa Mirion Fit: ci si allarga da qui, poi si va più lontano.', voci: [
    ['20\' Training Lab Chivasso', 'Chivasso', 'Fitprime'],
    ['Fitsport Chivasso', 'Chivasso', 'Wellhub'],
    ['RedCastle Fit', 'Chivasso, da verificare', 'Wellhub'],
    ['TechFit EMS Gym', 'Chivasso, da verificare', 'Fitprime'],
    ['20\' Training Lab Settimo Torinese', 'Settimo Torinese', 'Wellhub'],
    ['Orange Settimo', 'Settimo Torinese', 'Wellhub'],
    ['Wellness Athletic Village', 'Settimo Torinese, da verificare', 'Wellhub'],
    ['CrossFit HideNest', 'Torino nord, da verificare', 'crossfit.com'],
    ['FitUP Biella', 'Biella', 'Wellhub'],
    ['SpazioForma Biella', 'Biella (Barazzetto)', 'Wellhub'],
    ['InSport Biella Villaggio Sportivo', 'Biella', 'Wellhub'],
    ['Pesistica Andrea Ramella', 'Biella, da verificare', 'Wellhub'],
    ['Hero Club', 'Biella, da verificare', 'Wellhub'],
    ['Fit 4 You', 'Biella, da verificare', 'Wellhub'],
    ['ASD Wake Up', 'Biella, da verificare', 'Wellhub']
  ] },
  { k: 'casa', nome: 'Agenzie immobiliari', perche: 'Annunci su tutti i portali, contatti e visite in un posto.', voci: [
    ['Tecnorete Studio Canavese', 'Ivrea', 'immobiliare.it'],
    ['Tecnocasa Studio Ivrea', 'Ivrea', 'tecnocasa.it'],
    ['RE/MAX Eredità', 'Ivrea', 'caasa.it'],
    ['Immobiliare SempreCasa', 'Ivrea, da verificare', 'wikicasa.it'],
    ['Immo Pro', 'Rivarolo Canavese', 'caasa.it'],
    ['D\'Agostino Immobiliare', 'Rivarolo Canavese', 'caasa.it'],
    ['Tecnocasa Rivarolo Canavese', 'Rivarolo Canavese', 'tecnocasa.it'],
    ['Canavese Case', 'Cuorgnè', 'caasa.it'],
    ['Tecnocasa Chivasso', 'Chivasso', 'tecnocasa.it']
  ] },
  { k: 'bb2', nome: 'B&B e agriturismi vicini (fuori dai giri)', perche: 'Mirion B&B: prenotazioni, schedine, messaggi agli ospiti.', voci: [
    ['B&B Del Piazzo', 'Biella', 'Expedia'],
    ['Casa di Lia', 'Biella', 'Hotels.com'],
    ['Da Chocho\'s B&B tecnologico', 'Torinese, da verificare', 'ecobnb.com'],
    ['La Ca D\'Amelio', 'Torinese, da verificare', 'agriturismo.it']
  ] },
  // 3-12 sera, Marco: «si vai mettigliela nella demo» (ricerca del thread sui gestori di affitti brevi)
  { k: 'gestori', nome: 'Chi gestisce affitti brevi per altri', perche: 'Mirion B&B per chi ha tanti alloggi: obblighi di ogni alloggio e resoconto ai proprietari in un posto.', voci: [
    ['Affitti e Affini (Luca Spitale)', 'Ivrea', 'affittieaffini.it'],
    ['Uno Case Immobiliare (sezione affitti brevi)', 'Ivrea', 'uno-case.it'],
    ['Check in Check out facile (copre anche Ivrea, Chivasso, Settimo)', 'Torino e provincia, rete', 'checkincheckoutfacile.com'],
    ['YourHostHelper', 'Venaria Reale', 'yourhosthelper.com'],
    ['Hostplace (copre Venaria, Collegno, Rivoli)', 'Torino, rete con sede a Vicenza', 'hostplace.it'],
    ['Happyhostorino (Giada Ruscica, oltre 120 alloggi)', 'Torino', 'happyhostorino.com'],
    ['Turin Loft & Apartment', 'Torino', 'turinloft.it'],
    ['GR Property Management (GR Amministrazione)', 'Torino', 'gr-amministrazione.it'],
    ['Grand Maison', 'Torino', 'grandmaison.it'],
    ['Maison Métropole', 'Torino (anche Robassomero)', 'maisonmetropole.com'],
    ['Affitti Brevi Italia – Torino 1', 'Torino', 'affittibreviitalia.it'],
    ['SystemaCasa', 'Torino', 'systemacasa.com'],
    ['Dedalo House – Affitti Brevi (Dayana e Denis)', 'Torino', 'Airbnb co-host'],
    ['Simone (co-host da 9 anni)', 'Torino', 'Airbnb co-host'],
    ['yHome', 'Torino, da verificare', 'realdigitale.it'],
    ['Affitti Brevi Torino Sweet Home', 'Torino, da verificare', 'realdigitale.it'],
    ['Torino Sweet Home', 'Torino, da verificare', 'realdigitale.it'],
    ['Affitti al Volo', 'Torino, da verificare', 'realdigitale.it'],
    // Catene nazionali: hanno già il loro software, si seguono solo per vedere cosa promettono.
    ['Wonderful Italy (catena)', 'Torino', 'realdigitale.it'],
    ['Cleanbnb (catena)', 'Torino', 'realdigitale.it'],
    ['Turidea (catena)', 'Torino', 'turidea.net'],
    ['Atriums Apartments (catena)', 'Torino', 'atriumsapartments.com']
  ] },
  { k: 'ristoranti', nome: 'Ristoranti e trattorie', perche: 'Prenotazioni, recensioni e turni in un posto.', voci: [
    ['Trattoria Monferrato', 'Ivrea', 'OpenTable'],
    ['La Gusteria', 'Ivrea', 'turismotorino.org'],
    ['Ristorante I Pirati', 'Ivrea', 'italia.it'],
    ['Ristorante la Mugnaia', 'Ivrea', 'turismotorino.org'],
    ['Ristorante La Tettoia', 'Canavese', 'turismotorino.org'],
    ['Del Monte', 'Canavese', 'turismotorino.org'],
    ['Trattoria Subrich', 'Ivrea', 'menukort.menu'],
    ['Ristorante Pizzeria Eporediese', 'Ivrea', 'Trip.com'],
    ['Antica Locanda dell\'Orco', 'Rivarolo Canavese', 'Guida Michelin']
  ] },
  { k: 'cantine', nome: 'Cantine dell\'Erbaluce', perche: 'Visite, vendita diretta e ordini in un posto.', voci: [
    ['Cantina Produttori Erbaluce di Caluso', 'Caluso', 'delectable.com'],
    ['Tenuta Roletto', 'Canavese', 'bottleofitaly.com'],
    ['Cantina della Serra', 'Canavese', 'Salone del Vino Torino 2026'],
    ['Benito Favaro', 'Piverone', 'vinissimus.com']
  ] },
  { k: 'ceramica', nome: 'Ceramisti di Castellamonte', perche: 'Ordini, laboratorio e vendita in negozio.', voci: [
    ['La Castellamonte stufe di ceramica', 'Castellamonte', 'sito dell\'azienda'],
    ['Ceramiche Castellamonte di Giampietro Elisa', 'Castellamonte', 'elenco pubblico']
  ] },
  { k: 'saloni', nome: 'Parrucchieri ed estetiste', perche: 'Agenda, promemoria ai clienti, recensioni.', voci: [
    ['Divi & Divine Parrucchieri', 'Ivrea', 'elenco pubblico'],
    ['Salone Janette', 'Ivrea', 'Treatwell'],
    ['Centro Benessere Kythera', 'Parella', 'elenco pubblico'],
    ['La Dea Centro Estetico e Benessere', 'paese da verificare', 'Treatwell'],
    ['Eden Estetica e Benessere', 'Frassinetto', 'TuttoCittà']
  ] },
  { k: 'impianti', nome: 'Idraulici, elettricisti e impiantisti', perche: 'Interventi, preventivi, appuntamenti e foto dei lavori in un posto.', voci: [
    ['Mortello Federico Impianti Termoidraulici', 'paese da verificare', 'dnb.com'],
    ['Nuova Idraulica di Pilotto', 'paese da verificare', 'edilizia.com'],
    ['Oltreklima di Rota Andrea', 'paese da verificare', 'edilizia.com'],
    ['F.I.R. Arredo Bagno', 'Ivrea', 'Virgilio aziende']
  ] }
]

// dove cercare altri contatti, senza nomi: Sava li aggiunge da qui con «Aggiungi un contatto»
export const CERCA = [
  'I profili che mettono like o commentano i post di Marco: sono i primi da guardare, ogni giorno.',
  'Chi segue @comunediivrea, @turismotorino e i profili degli eventi di Ivrea (Carnevale, A Ivrea si danza): sono attività e persone della zona.',
  'Il luogo «Ivrea», «Canavese», «Castellamonte», «Caluso» nella ricerca di Instagram: chi pubblica da lì.',
  'Idraulici, elettricisti e impiantisti pubblicano le foto dei lavori: cerca #idraulicoivrea, #elettricistaivrea, #termoidraulica col luogo «Ivrea» o «Canavese», e chi segue i rivenditori di materiale idraulico ed elettrico della zona.',
  'Fuori zona ma vicini (Marco, 3-12): il luogo «Biella», «Chivasso», «Settimo Torinese», «Cuorgnè», «Rivarolo Canavese» e #palestrabiella, #palestrachivasso, #personaltrainertorino. Niente Valle d\'Aosta.',
  'Fisioterapisti, osteopati, scuole di danza e di musica, aziende agricole: si cercano col luogo, i nomi non li abbiamo ancora.'
]
