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
    ['Fit Express Ivrea', 'Ivrea', 'Wellhub']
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
    ['Centro Benessere Kythera', 'Parella', 'elenco pubblico']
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
  'Fisioterapisti, osteopati, scuole di danza e di musica, aziende agricole: si cercano col luogo, i nomi non li abbiamo ancora.'
]
