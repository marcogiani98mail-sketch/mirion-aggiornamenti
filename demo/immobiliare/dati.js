// I dati inventati della demo «Mirion per agenzie immobiliari» (29-11-2026, Marco: «fammi una demo … basandoti su Mirion Alpha»).
// Agenzia, persone, immobili, indirizzi e numeri sono tutti inventati; le zone sono quelle del Canavese, per rendere l'idea.
// Le date sono relative a oggi, così la demo è sempre aggiornata. Niente di questo va a un server.
const giorno = n => { const d = new Date(); d.setDate(d.getDate() + n); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10) }
const fa = ore => new Date(Date.now() - ore * 36e5).toISOString()

export const AGENTI = [
  { id: 'a1', nome: 'Elena Ferraris', ruolo: 'Titolare', colore: '#c58cff' },
  { id: 'a2', nome: 'Davide Rosso', ruolo: 'Agente', colore: '#7fd1c7' },
  { id: 'a3', nome: 'Marta Gili', ruolo: 'Agente', colore: '#ffb38a' },
  { id: 'a4', nome: 'Luca Bertot', ruolo: 'Agente, commerciale', colore: '#8fb8ff' },
  { id: 'a5', nome: 'Sara Peila', ruolo: 'Social, foto e home staging', colore: '#ff9ec7' }
]

// tipo: vendita | affitto | breve ; forma: per il disegno della copertina
export const IMMOBILI = [
  { id: 'i1', rif: 'IV-118', titolo: 'Quattro locali in centro storico', comune: 'Ivrea', zona: 'Centro storico', tipo: 'vendita', categoria: 'Appartamento', prezzo: 289000, mq: 140, locali: 4, bagni: 2, piano: '2° con ascensore', classe: 'D', forma: 'palazzo', cielo: ['#ffb38a', '#c58cff'], stato: 'pubblicato', online: 21, visite: 6, richieste: 14, salvati: 31, media: ['video', 'foto'], agente: 'a2', proprietario: 'Giovanni e Rita Berra', mandato: giorno(39), descrizione: 'Affacci sulla piazza, soffitti a volta, due bagni rifatti nel 2021. Cantina e posto bici.' },
  { id: 'i2', rif: 'IV-124', titolo: 'Attico con terrazzo panoramico', comune: 'Ivrea', zona: 'Monte Navale', tipo: 'vendita', categoria: 'Attico', prezzo: 395000, mq: 160, locali: 5, bagni: 2, piano: '5° con ascensore', classe: 'B', forma: 'attico', cielo: ['#8fb8ff', '#c58cff'], stato: 'trattativa', online: 48, visite: 11, richieste: 22, salvati: 54, media: ['video', 'drone', 'foto'], agente: 'a1', proprietario: 'Paolo Chiantor', mandato: giorno(70), descrizione: 'Terrazzo di 70 mq con vista sulla Serra, box doppio, domotica.' },
  { id: 'i3', rif: 'BN-031', titolo: 'Villa con giardino e piscina', comune: 'Banchette', zona: 'Collina', tipo: 'vendita', categoria: 'Villa', prezzo: 545000, mq: 260, locali: 7, bagni: 3, piano: 'Su due livelli', classe: 'C', forma: 'villa', cielo: ['#ffd59a', '#ff9ec7'], stato: 'pubblicato', online: 9, visite: 3, richieste: 9, salvati: 40, media: ['video', 'drone', 'staging', 'foto'], agente: 'a1', proprietario: 'Famiglia Gallo', mandato: giorno(112), descrizione: 'Giardino di 1.800 mq, piscina, taverna. Riprese col drone e home staging già fatti.' },
  { id: 'i4', rif: 'PV-012', titolo: 'Casa semindipendente con cortile', comune: 'Pavone Canavese', zona: 'Centro', tipo: 'vendita', categoria: 'Casa semindipendente', prezzo: 229000, mq: 150, locali: 5, bagni: 2, piano: 'Terra e primo', classe: 'E', forma: 'casa', cielo: ['#9ff0c2', '#8fb8ff'], stato: 'pubblicato', online: 64, visite: 9, richieste: 12, salvati: 18, media: ['foto'], agente: 'a3', proprietario: 'Anna Vercellino', mandato: giorno(8), descrizione: 'Cortile privato, sottotetto da recuperare, vicina alle scuole.' },
  { id: 'i5', rif: 'MD-006', titolo: 'Villa nuova, lotto 3 di 6', comune: 'Montalto Dora', zona: 'Nuove costruzioni', tipo: 'vendita', categoria: 'Nuova costruzione', prezzo: 410000, mq: 180, locali: 5, bagni: 3, piano: 'Su due livelli', classe: 'A4', forma: 'moderna', cielo: ['#7fd1c7', '#c58cff'], stato: 'pubblicato', online: 30, visite: 5, richieste: 17, salvati: 46, media: ['render', 'drone', 'video'], agente: 'a4', proprietario: 'Impresa costruttrice (demo)', mandato: giorno(200), descrizione: 'Classe A4, pompa di calore e fotovoltaico. Consegna in primavera, finiture a scelta.' },
  { id: 'i6', rif: 'BF-044', titolo: 'Rustico in pietra da ristrutturare', comune: 'Borgofranco d\'Ivrea', zona: 'Frazione', tipo: 'vendita', categoria: 'Rustico', prezzo: 98000, mq: 220, locali: 6, bagni: 1, piano: 'Su tre livelli', classe: 'G', forma: 'rustico', cielo: ['#ffd59a', '#9ff0c2'], stato: 'pubblicato', online: 120, visite: 4, richieste: 6, salvati: 12, media: ['foto', 'drone'], agente: 'a3', proprietario: 'Eredi Bonino', mandato: giorno(-4), descrizione: 'Pietra a vista, terreno di 900 mq, possibile bonus per il recupero.' },
  { id: 'i7', rif: 'ST-020', titolo: 'Trilocale con balcone', comune: 'Strambino', zona: 'Centro', tipo: 'vendita', categoria: 'Appartamento', prezzo: 129000, mq: 85, locali: 3, bagni: 1, piano: '1°', classe: 'D', forma: 'palazzo', cielo: ['#c58cff', '#ff9ec7'], stato: 'venduto', online: 26, visite: 8, richieste: 19, salvati: 22, media: ['video', 'foto'], agente: 'a2', proprietario: 'Michele Comotto', mandato: giorno(15), descrizione: 'Venduto in 26 giorni. Rogito fissato.' },
  { id: 'i8', rif: 'IV-A09', titolo: 'Bilocale arredato vicino alla stazione', comune: 'Ivrea', zona: 'Stazione', tipo: 'affitto', categoria: 'Appartamento', prezzo: 650, mq: 60, locali: 2, bagni: 1, piano: '3° con ascensore', classe: 'C', forma: 'palazzo', cielo: ['#8fb8ff', '#7fd1c7'], stato: 'pubblicato', online: 6, visite: 4, richieste: 23, salvati: 15, media: ['foto'], agente: 'a2', proprietario: 'Laura Musso', mandato: giorno(50), descrizione: 'Arredato, libero da subito, contratto 4+4 o transitorio.' },
  { id: 'i9', rif: 'IV-C03', titolo: 'Ufficio in palazzina di pregio', comune: 'Ivrea', zona: 'Corso principale', tipo: 'affitto', categoria: 'Ufficio', prezzo: 1100, mq: 120, locali: 4, bagni: 2, piano: '1°', classe: 'C', forma: 'ufficio', cielo: ['#c58cff', '#8fb8ff'], stato: 'pubblicato', online: 35, visite: 2, richieste: 4, salvati: 7, media: ['foto'], agente: 'a4', proprietario: 'Società immobiliare (demo)', mandato: giorno(90), descrizione: 'Quattro stanze, sala riunioni, cablato. Posti auto in cortile.' },
  { id: 'i10', rif: 'SM-002', titolo: 'Terreno edificabile soleggiato', comune: 'Samone', zona: 'Residenziale', tipo: 'vendita', categoria: 'Terreno', prezzo: 89000, mq: 2400, locali: 0, bagni: 0, piano: '—', classe: '—', forma: 'terreno', cielo: ['#9ff0c2', '#ffd59a'], stato: 'pubblicato', online: 80, visite: 2, richieste: 5, salvati: 9, media: ['drone'], agente: 'a4', proprietario: 'Franco Actis', mandato: giorno(25), descrizione: 'Indice per una villa o una bifamiliare, urbanizzato.' },
  { id: 'i11', rif: 'BU-B01', titolo: 'Bilocale vista lago, affitto breve', comune: 'Burolo', zona: 'Lago', tipo: 'breve', categoria: 'Casa vacanze', prezzo: 95, mq: 55, locali: 2, bagni: 1, piano: 'Terra con giardino', classe: 'C', forma: 'lago', cielo: ['#7fd1c7', '#8fb8ff'], stato: 'pubblicato', online: 210, visite: 0, richieste: 31, salvati: 88, media: ['foto', 'video'], agente: 'a5', proprietario: 'Carla Sapino', mandato: giorno(300), descrizione: 'Gestito da noi: check-in, pulizie, biancheria. Quattro posti letto.' },
  { id: 'i12', rif: 'BL-015', titolo: 'Villetta a schiera con box', comune: 'Bollengo', zona: 'Residenziale', tipo: 'vendita', categoria: 'Villa a schiera', prezzo: 199000, mq: 120, locali: 4, bagni: 2, piano: 'Su tre livelli', classe: 'C', forma: 'schiera', cielo: ['#ffb38a', '#ffd59a'], stato: 'nuovo', online: 0, visite: 0, richieste: 0, salvati: 0, media: [], agente: 'a3', proprietario: 'Roberto e Silvia Cena', mandato: giorno(180), descrizione: 'Acquisito ieri: servizio foto e video da fissare.' }
]

export const CLIENTI = [
  { id: 'c1', nome: 'Francesca Morra', tipo: 'acquirente', cerca: { tipo: 'vendita', comuni: ['Ivrea', 'Banchette'], max: 320000, locali: 4 }, mutuo: 'pre-delibera ok', fonte: 'Immobiliare.it', caldo: 3, agente: 'a2', ultimo: fa(20) },
  { id: 'c2', nome: 'Andrea e Giulia Perotti', tipo: 'acquirente', cerca: { tipo: 'vendita', comuni: ['Banchette', 'Montalto Dora', 'Ivrea'], max: 560000, locali: 5 }, mutuo: 'in valutazione', fonte: 'Sito', caldo: 3, agente: 'a1', ultimo: fa(5) },
  { id: 'c3', nome: 'Matteo Ravera', tipo: 'acquirente', cerca: { tipo: 'vendita', comuni: ['Ivrea'], max: 410000, locali: 5 }, mutuo: 'contanti', fonte: 'Passaparola', caldo: 3, agente: 'a1', ultimo: fa(2) },
  { id: 'c4', nome: 'Sofia Gamba', tipo: 'inquilino', cerca: { tipo: 'affitto', comuni: ['Ivrea'], max: 700, locali: 2 }, mutuo: '—', fonte: 'Idealista', caldo: 2, agente: 'a2', ultimo: fa(30) },
  { id: 'c5', nome: 'Nicola Ferrero', tipo: 'acquirente', cerca: { tipo: 'vendita', comuni: ['Pavone Canavese', 'Strambino', 'Bollengo'], max: 240000, locali: 4 }, mutuo: 'pre-delibera ok', fonte: 'Instagram', caldo: 2, agente: 'a3', ultimo: fa(70) },
  { id: 'c6', nome: 'Claudia Rinaldi', tipo: 'acquirente', cerca: { tipo: 'vendita', comuni: ['Borgofranco d\'Ivrea', 'Samone'], max: 120000, locali: 0 }, mutuo: 'contanti', fonte: 'Casa.it', caldo: 1, agente: 'a3', ultimo: fa(300) },
  { id: 'c7', nome: 'Studio tecnico (demo)', tipo: 'inquilino', cerca: { tipo: 'affitto', comuni: ['Ivrea'], max: 1300, locali: 4 }, mutuo: '—', fonte: 'Telefonata', caldo: 2, agente: 'a4', ultimo: fa(50) },
  { id: 'c8', nome: 'Pietro Vigna', tipo: 'venditore', cerca: null, immobile: 'Casa a Chiaverano (valutazione)', fonte: 'Sito, valutazione', caldo: 3, agente: 'a1', ultimo: fa(26) },
  { id: 'c9', nome: 'Giovanni e Rita Berra', tipo: 'venditore', cerca: null, immobile: 'IV-118', fonte: 'Passaparola', caldo: 2, agente: 'a2', ultimo: fa(40) },
  { id: 'c10', nome: 'Anna Vercellino', tipo: 'venditore', cerca: null, immobile: 'PV-012', fonte: 'Volantino', caldo: 2, agente: 'a3', ultimo: fa(200) }
]

export const RICHIESTE = [
  { id: 'r1', da: 'Immobiliare.it', icona: 'portale', nome: 'Valentina Comba', quando: fa(1.2), immobile: 'i1', testo: 'Buongiorno, il quattro locali in centro è ancora disponibile? Sarei libera sabato mattina per vederlo. Abbiamo già la pre-delibera del mutuo.', stato: 'nuova' },
  { id: 'r2', da: 'WhatsApp', icona: 'whatsapp', nome: 'Numero non in rubrica', quando: fa(2.5), immobile: 'i8', testo: 'Salve, per il bilocale vicino alla stazione: si può avere con contratto transitorio di 12 mesi? Lavoro a Ivrea da gennaio.', stato: 'nuova' },
  { id: 'r3', da: 'Sito', icona: 'sito', nome: 'Pietro Vigna', quando: fa(26), immobile: null, testo: 'Vorrei una valutazione della mia casa a Chiaverano, 170 mq con giardino, anni 80. Quando potete passare?', stato: 'nuova', valutazione: true },
  { id: 'r4', da: 'Instagram', icona: 'instagram', nome: '@casa_e_montagna (demo)', quando: fa(4), immobile: 'i3', testo: 'Visto il video della villa a Banchette, bellissimo! Che spese di gestione ha la piscina?', stato: 'nuova' },
  { id: 'r5', da: 'Idealista', icona: 'portale', nome: 'Tobia Marchetti', quando: fa(30), immobile: 'i5', testo: 'Interessato alla villa nuova di Montalto: si può scegliere il pavimento? Tempi di consegna?', stato: 'nuova' },
  { id: 'r6', da: 'Booking', icona: 'portale', nome: 'Prenotazione 5521', quando: fa(6), immobile: 'i11', testo: 'Nuova prenotazione: 2 adulti, 3 notti, arrivo fra 4 giorni. Lingua: tedesco.', stato: 'nuova', breve: true },
  { id: 'r7', da: 'Telefonata', icona: 'telefono', nome: 'Matteo Ravera', quando: fa(48), immobile: 'i2', testo: 'Appunto di Elena: rilancia sull\'attico a 380.000, vuole risposta entro venerdì. Paga in contanti.', stato: 'letta' }
]

export const VISITE = [
  { id: 'v1', giorno: giorno(0), ora: '09:30', immobile: 'i1', cliente: 'Francesca Morra', agente: 'a2' },
  { id: 'v2', giorno: giorno(0), ora: '11:00', immobile: 'i3', cliente: 'Andrea e Giulia Perotti', agente: 'a1', nota: 'Seconda visita, portano il geometra' },
  { id: 'v3', giorno: giorno(0), ora: '15:00', immobile: 'i8', cliente: 'Sofia Gamba', agente: 'a2' },
  { id: 'v4', giorno: giorno(0), ora: '17:30', immobile: null, cliente: 'Pietro Vigna', agente: 'a1', nota: 'Valutazione a Chiaverano', tipo: 'valutazione' },
  { id: 'v5', giorno: giorno(1), ora: '10:00', immobile: 'i5', cliente: 'Andrea e Giulia Perotti', agente: 'a4' },
  { id: 'v6', giorno: giorno(1), ora: '14:30', immobile: 'i4', cliente: 'Nicola Ferrero', agente: 'a3' },
  { id: 'v7', giorno: giorno(1), ora: '16:00', immobile: 'i12', cliente: 'Servizio foto, video e drone', agente: 'a5', tipo: 'servizio' },
  { id: 'v8', giorno: giorno(2), ora: '09:00', immobile: 'i7', cliente: 'Rogito dal notaio', agente: 'a2', tipo: 'rogito' },
  { id: 'v9', giorno: giorno(2), ora: '11:30', immobile: 'i9', cliente: 'Studio tecnico (demo)', agente: 'a4' },
  { id: 'v10', giorno: giorno(3), ora: '10:30', immobile: 'i6', cliente: 'Claudia Rinaldi', agente: 'a3' },
  { id: 'v11', giorno: giorno(3), ora: '15:00', immobile: 'i11', cliente: 'Check-out e pulizie', agente: 'a5', tipo: 'servizio' },
  { id: 'v12', giorno: giorno(4), ora: '10:00', immobile: 'i1', cliente: 'Valentina Comba', agente: 'a2', nota: 'Da confermare' }
]

// le trattative: le fasi del Metodo, fino al rogito
export const FASI = ['Proposta', 'Accettata', 'Preliminare', 'Rogito']
export const TRATTATIVE = [
  { id: 't1', immobile: 'i2', cliente: 'Matteo Ravera', fase: 0, offerta: 380000, provvigione: 3, scadenza: giorno(4), documenti: { 'Visura catastale': true, 'APE': true, 'Conformità urbanistica': false, 'Planimetria': true }, nota: 'Proprietario chiede 390.000. Risposta entro venerdì.' },
  { id: 't2', immobile: 'i7', cliente: 'Famiglia Actis (demo)', fase: 3, offerta: 125000, provvigione: 3, scadenza: giorno(2), documenti: { 'Visura catastale': true, 'APE': true, 'Conformità urbanistica': true, 'Planimetria': true, 'Delibera mutuo': true }, nota: 'Rogito dopodomani alle 9. Notaio in centro.' },
  { id: 't3', immobile: 'i9', cliente: 'Studio tecnico (demo)', fase: 1, offerta: 1050, provvigione: 1, unita: 'mensile', scadenza: giorno(9), documenti: { 'Visura camerale': true, 'Garanzie': false, 'Contratto': false }, nota: 'Contratto da registrare in telematico.' },
  { id: 't4', immobile: 'i5', cliente: 'Andrea e Giulia Perotti', fase: 0, offerta: 395000, provvigione: 3, scadenza: giorno(6), documenti: { 'Capitolato': true, 'Permesso di costruire': true, 'Delibera mutuo': false }, nota: 'Aspettano la delibera della banca.' },
  { id: 't5', immobile: 'i1', cliente: 'Francesca Morra', fase: 2, offerta: 280000, provvigione: 3, scadenza: giorno(20), documenti: { 'Visura catastale': true, 'APE': true, 'Conformità urbanistica': true, 'Planimetria': true, 'Delibera mutuo': false }, nota: 'Preliminare da registrare. Esempio per l\'area clienti.' }
]

// affitti brevi gestiti: arrivi e pulizie
export const ARRIVI = [
  { id: 'b1', immobile: 'i11', ospite: 'Famiglia Weber', arrivo: giorno(-2), partenza: giorno(3), persone: 4, lingua: 'tedesco', canale: 'Booking', pulizie: giorno(3) },
  { id: 'b2', immobile: 'i11', ospite: 'Prenotazione 5521', arrivo: giorno(4), partenza: giorno(7), persone: 2, lingua: 'tedesco', canale: 'Booking', pulizie: giorno(7) },
  { id: 'b3', immobile: 'i11', ospite: 'Martina e Ugo', arrivo: giorno(9), partenza: giorno(11), persone: 2, lingua: 'italiano', canale: 'Airbnb', pulizie: giorno(11) }
]

export const SOCIAL = [
  { id: 's1', giorno: giorno(0), canale: 'Instagram', formato: 'Reel', immobile: 'i3', titolo: 'Villa a Banchette: il tramonto dal drone', stato: 'pronto', viste: 0 },
  { id: 's2', giorno: giorno(1), canale: 'TikTok', formato: 'Video', immobile: 'i1', titolo: 'Entra con noi nel centro storico di Ivrea', stato: 'da montare', viste: 0 },
  { id: 's3', giorno: giorno(2), canale: 'Facebook', formato: 'Carosello', immobile: 'i5', titolo: 'Nuove costruzioni a Montalto: 3 lotti liberi', stato: 'pronto', viste: 0 },
  { id: 's4', giorno: giorno(4), canale: 'YouTube', formato: 'Video lungo', immobile: 'i2', titolo: 'L\'attico con vista sulla Serra', stato: 'idea', viste: 0 },
  { id: 's5', giorno: giorno(-2), canale: 'Instagram', formato: 'Reel', immobile: 'i2', titolo: 'Attico, il terrazzo in 30 secondi', stato: 'pubblicato', viste: 12400 },
  { id: 's6', giorno: giorno(-5), canale: 'TikTok', formato: 'Video', immobile: 'i7', titolo: 'Venduto in 26 giorni: come abbiamo fatto', stato: 'pubblicato', viste: 31800 },
  { id: 's7', giorno: giorno(-8), canale: 'Facebook', formato: 'Post', immobile: 'i4', titolo: 'Casa con cortile a Pavone', stato: 'pubblicato', viste: 4100 }
]

export const CONTI = {
  provvigioniMese: [
    { mese: -5, incassato: 14200 }, { mese: -4, incassato: 18900 }, { mese: -3, incassato: 11300 }, { mese: -2, incassato: 22600 }, { mese: -1, incassato: 16800 }, { mese: 0, incassato: 9400 }
  ],
  spese: [
    { voce: 'Portali immobiliari', importo: 890 }, { voce: 'Sponsorizzate social', importo: 420 }, { voce: 'Drone e attrezzatura', importo: 160 }, { voce: 'Home staging (materiali)', importo: 310 }, { voce: 'Affitto ufficio e utenze', importo: 1650 }
  ]
}

export { giorno, fa }
