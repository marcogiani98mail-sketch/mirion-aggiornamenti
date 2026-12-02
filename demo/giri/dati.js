// I giri di Sava (2-12-2026 notte): le strutture dell'elenco pubblico del Canavese (cervello, «Elenco B&B Canavese» e «Giri di Sava»).
// Solo dati che le strutture pubblicano. canali = dove risultano online il 2-12-2026 (ricerca web): B Booking, A Airbnb, E Expedia,
// S sito proprio, T Tripadvisor, X Trip.com; '?' = da confermare. Ogni voce: [nome, tipo, comune, indirizzo, canali, nota].
export const GIRI = [
 { n: '1', titolo: 'Vicino a casa: Chiaverano e dintorni', come: 'in auto', ore: '10:00-13:30', nota: 'Il primo, vicino a casa: si parte da Chiaverano, poi Bollengo, Albiano, Cascinette e Banchette, a 5-10 minuti l\'uno dall\'altro.', voci: [
  ['Cascina Brunod', 'B&B', 'Chiaverano', 'Chiaverano', 'S', ''],
  ['Casa Oleandro', 'B&B', 'Chiaverano', 'Chiaverano', 'SA', ''],
  ['Antiche Pietre', 'B&B', 'Bollengo', 'Bollengo', 'BAT', ''],
  ['Novecento', 'B&B', 'Bollengo', 'Bollengo', 'BS', ''],
  ['L\'Abbaino', 'B&B', 'Bollengo', 'Via Cascina Martinetto 3', '', 'Si presenta come «bike hotel» per ciclisti.'],
  ['Leduep', 'casa vacanza', 'Bollengo', 'Bollengo', '', 'Online non risulta quasi niente: chiedere in paese.'],
  ['Le Viole Bianche', 'B&B', 'Albiano d\'Ivrea', 'Albiano d\'Ivrea', 'S', ''],
  ['Lago di Campagna', 'B&B', 'Cascinette d\'Ivrea', 'Cascinette d\'Ivrea', 'T', ''],
  ['In Famiglia', 'B&B', 'Cascinette d\'Ivrea', 'Via Chiaverano 16', 'BT', ''],
  ['Il Piccione Viaggiatore', 'B&B', 'Banchette', 'Via Alfredo Testa 30', 'BS', ''],
  ['Villa Silvia Olivetti', 'guesthouse', 'Banchette', 'Banchette', 'BETS', ''] ] },
 { n: '2', titolo: 'Ivrea città', come: 'a piedi', ore: '14:30-17:00', nota: 'Il pomeriggio del giorno 1, dopo il giro 1. Si parte da Piazza Ottinetti; a piedi fra una e l\'altra sono 5-15 minuti. Cascina Moncrava è in collina: si va in auto alla fine.', voci: [
  ['4 Martiri 4', 'affittacamere', 'Ivrea', 'Via IV Martiri 4', 'A?', ''],
  ['Il Tuchino', 'B&B', 'Ivrea', 'Piazza Lamarmora', 'ST', ''],
  ['Ivrea la Bella', 'affittacamere', 'Ivrea', 'Via Perotti 6', 'AE', 'Due sedi (Perotti 6 e 12) e camere col nome: più alloggi da tenere insieme.'],
  ['Glosolì', 'B&B', 'Ivrea', 'Ivrea centro', 'ST', 'È anche una residenza per artisti.'],
  ['…per il Sirio', 'B&B', 'Ivrea', 'Via Lago Sirio 12', 'B', ''],
  ['Cascina Moncrava', 'B&B', 'Ivrea', 'Ivrea collina', 'BT', 'Più di 100 recensioni sui comparatori.'] ] },
 { n: '3', titolo: 'Alto Canavese: da Montalto a Quincinetto', come: 'in auto', ore: '10:00-13:00', nota: 'Da Chiaverano si scende a Montalto e si sale lungo la statale 26: Borgofranco, Settimo Vittone, Quincinetto. Tutto in Piemonte (provincia di Torino): in Valle d\'Aosta non si va.', voci: [
  ['Casa Ikigai', 'B&B', 'Montalto Dora', 'Via Aosta 35', '', ''],
  ['L\'Albero Maestro', 'B&B', 'Borgofranco d\'Ivrea', 'Via Torazza 18, San Germano', 'BE', ''],
  ['La Rampichina', 'B&B', 'Borgofranco d\'Ivrea', 'Borgofranco d\'Ivrea', 'BE', ''],
  ['Villa Lucia', 'B&B', 'Borgofranco d\'Ivrea', 'Borgofranco d\'Ivrea', '', ''],
  ['L\'Angolo di Leo', 'casa vacanza', 'Borgofranco d\'Ivrea', 'Borgofranco d\'Ivrea', '', 'Online non risulta quasi niente: chiedere in paese.'],
  ['La Casa delle Rose', 'casa vacanza', 'Settimo Vittone', 'Via Vittorio Emanuele 23, Montestrutto', '', ''],
  ['Al Vecchio Torchio', 'B&B', 'Settimo Vittone', 'Torre Daniele', 'BS', ''],
  ['Casa Val', 'B&B', 'Quincinetto', 'Quincinetto', 'SAT', ''] ] },
 { n: '4a', titolo: 'Castellamonte e dintorni', come: 'in auto', ore: '14:30-18:00', nota: 'Lessolo, Parella, Quagliuzzo, Strambinello, poi Castellamonte, Castelnuovo Nigra e Valperga.', voci: [
  ['La Casa di Magi', 'B&B', 'Lessolo', 'Via Migliore 9', '', ''],
  ['La Bustina di Zucchero', 'B&B', 'Parella', 'Via Roma 36', '', ''],
  ['Cascina Montiglio', 'country house', 'Quagliuzzo', 'Quagliuzzo', 'EX', ''],
  ['Castello di Strambinello', 'B&B', 'Strambinello', 'Via Castello 1', 'BST', 'Un castello con il suo sito: struttura più grande delle altre.'],
  ['Il Pettirosso', 'affittacamere', 'Castellamonte', 'Strada Filia 71', 'BT', ''],
  ['La Bella Dormiente', 'B&B', 'Castellamonte', 'Frazione Filia 123', 'ST', 'Stessa frazione del Pettirosso: due visite in una.'],
  ['L\'Ozio Creativo', 'affittacamere', 'Castelnuovo Nigra', 'Via Roma 10', '', ''],
  ['La Bonauda', 'affittacamere', 'Valperga', 'Frazione Gallenca 98', 'B', 'Più di 130 recensioni sui comparatori.'] ] },
 { n: '4b', titolo: 'Valchiusella', come: 'in auto', ore: '10:00-13:00', nota: 'Strade di valle: contare 15-20 minuti fra un paese e l\'altro.', voci: [
  ['Abaton', 'country house', 'Vidracco', 'Via Montiglio 4', '', ''],
  ['L\'Arrondello', 'B&B', 'Val di Chy', 'Via Arrondello 24', '', ''],
  ['L\'Incontro', 'affittacamere', 'Valchiusa', 'Regione Lago, Meugliano', '', ''],
  ['Il Tasso', 'B&B', 'Traversella', 'Via Cali 294', '', ''] ] },
 { n: '5', titolo: 'Canavese sud', come: 'in auto', ore: '10:00-13:30', nota: 'Agliè, San Martino, Baldissero, Torre, poi Montalenghe, Palazzo e Caluso.', voci: [
  ['La Cantina', 'affittacamere', 'Agliè', 'Via per Cuceglio 11, San Grato', 'B', ''],
  ['L\'Oasi', 'B&B', 'San Martino Canavese', 'Canton Rovano 28, Pranzalito', 'B', ''],
  ['Rosedeliziose', 'B&B', 'Baldissero Canavese', 'Baldissero Canavese', 'BS', ''],
  ['Locanda La Guienda', 'locanda', 'Torre Canavese', 'Torre Canavese', 'BE', ''],
  ['Acini e Rose', 'casa vacanza', 'Montalenghe', 'Via XX Settembre 3', 'X', 'Forse stesso proprietario delle Antiche Volte.'],
  ['Le Antiche Volte', 'B&B', 'Montalenghe', 'Montalenghe', 'ST', ''],
  ['Myvilla', 'B&B', 'Palazzo Canavese', 'Palazzo Canavese', 'BS', 'Due proposte (B&B e Suites).'],
  ['Il Passito', 'B&B', 'Caluso', 'Via Vittorio Veneto 75', '', 'Turismo Torino lo segna «dati non pervenuti»: forse chiuso, guardare prima di andare.'] ] },
 { n: '6', titolo: 'Canavese est', come: 'in auto', ore: '14:30-16:30', nota: 'Da fare lo stesso giorno del giro 5: Candia e San Giorgio sono vicini a Caluso.', voci: [
  ['Poesie di Viaggio', 'B&B', 'Candia Canavese', 'Candia Canavese', 'BST', ''],
  ['Atene del Canavese', 'B&B', 'San Giorgio Canavese', 'San Giorgio Canavese', 'BST', ''],
  ['Fuori Porta D\'Azeglio', 'country house', 'Azeglio', 'Azeglio', 'ST', ''],
  ['La Ida', 'B&B', 'Villareggia', 'Villareggia', 'ST', 'Il suo sito dice: chiuso dal 1-6-2026 al 28-2-2027. Lasciare la tessera nella buca o rimandare a marzo.'] ] },
 { n: '7', titolo: 'Verso Torino (solo se si passa)', come: 'in auto', ore: 'quando capita', nota: 'Lontani dagli altri: si fanno se Sava è già da quelle parti.', voci: [
  ['Locanda Vecchio Novecento', 'locanda', 'Grosso', 'Grosso', 'BS', 'È anche un ristorante.'],
  ['Orto del Pettirosso', 'appartamento', 'Front', 'Front', '', ''],
  ['La Casa di Laura', 'appartamento', 'Ciriè', 'Ciriè', 'BAES', ''] ] }
]
