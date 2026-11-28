// La libreria della simulazione (Marco, 28-11-2026: «fammi una libreria di file … dove posso ricreare l'installazione ogni volta e
// capire cosa rileva e cosa no»). Sono i file che un cliente vero ci darebbe il primo giorno: export di Excel, estratto conto, mail,
// chat, calendario, rubrica, una foto e un PDF. Alcuni Mirion li legge, altri apposta no (foto, PDF, formati strani): il resoconto
// dell'installazione dice cosa ha preso e cosa resta da fare. Tutto inventato; le date sono relative a oggi.
const g = n => { const d = new Date(Date.now() + n * 864e5); return d }
const it = n => { const d = g(n); return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}` }
const ics = n => { const d = g(n); return `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}` }
const nomeGiorno = n => g(n).toLocaleDateString('it-IT', { weekday: 'long' })

// una foto vera (disegnata qui): la bolla di consegna o la ricevuta, scritta a mano
async function foto (righe, titolo) {
  const c = document.createElement('canvas'); c.width = 640; c.height = 820
  const x = c.getContext('2d')
  x.fillStyle = '#e9e4d8'; x.fillRect(0, 0, 640, 820)
  x.save(); x.translate(320, 410); x.rotate(-0.035); x.fillStyle = '#fbf8f0'; x.fillRect(-260, -360, 520, 720); x.restore()
  x.fillStyle = '#2a2a3a'; x.font = 'bold 30px serif'; x.fillText(titolo, 90, 110)
  x.font = 'italic 24px serif'
  righe.forEach((r, i) => x.fillText(r, 90, 170 + i * 44))
  x.strokeStyle = '#9aa'; for (let i = 0; i < 12; i++) { x.beginPath(); x.moveTo(80, 180 + i * 44); x.lineTo(560, 176 + i * 44); x.stroke() }
  return new Promise(r => c.toBlob(r, 'image/jpeg', 0.82))
}
// un PDF piccolo ma vero (una pagina di testo)
function pdf (righe) {
  const testo = righe.map((r, i) => `BT /F1 12 Tf 60 ${760 - i * 20} Td (${r.replace(/[()\\]/g, '')}) Tj ET`).join('\n')
  const ogg = ['<< /Type /Catalog /Pages 2 0 R >>', '<< /Type /Pages /Kids [3 0 R] /Count 1 >>', '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>', `<< /Length ${testo.length} >>\nstream\n${testo}\nendstream`, '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>']
  let s = '%PDF-1.4\n'; const pos = []
  ogg.forEach((o, i) => { pos.push(s.length); s += `${i + 1} 0 obj\n${o}\nendobj\n` })
  const xref = s.length
  s += `xref\n0 ${ogg.length + 1}\n0000000000 65535 f \n${pos.map(p => String(p).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<< /Size ${ogg.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`
  return new Blob([s], { type: 'application/pdf' })
}

export const PACCHI = {
  // come risponderebbe il cliente all'installazione guidata (per «Compila come il cliente»): il listino resta vuoto apposta, lo fa Mirion dai file
  artigiani: { nome: 'Impresa edile', icona: 'martello', attivita: 'Edilcasa Ferri', settore: 'artigiani', descrizione: 'Ristrutturazioni, tetti e cappotti in provincia di Bergamo', tono: 'cortese', fonti: { da: ['mail', 'whatsapp', 'telefono'], dove: ['excel', 'carta', 'gestionale'] }, risposte: { zona: 'Bergamo e provincia', orario: '35' } },
  bnb: { nome: 'B&B', icona: 'letto', attivita: 'Casa Lavanda', settore: 'bnb', descrizione: 'Tre camere sui colli, colazione fatta in casa', tono: 'cortese', fonti: { da: ['booking', 'mail', 'whatsapp'], dove: ['excel', 'carta'] }, risposte: { checkin: '15:00', lingue: 'italiano, inglese, tedesco', imposta: '2' } }
}

export function libreria (pacco) {
  if (pacco === 'bnb') return [
    { nome: 'prenotazioni Booking.ics', tipo: 'Calendario', cosa: 'Il calendario iCal di Booking della Camera Glicine: 4 prenotazioni.', atteso: 'Arrivi e check-in in Calendario',
      testo: ['BEGIN:VCALENDAR', 'PRODID:-//Booking.com//IT', ...[[3, 5, 'Lena Fischer'], [9, 12, 'Marco Bellini'], [15, 17, 'Chloé Martin'], [22, 26, 'Famiglia Ricci']].flatMap(([a, p, n], i) => ['BEGIN:VEVENT', `UID:bk${i}@booking.com`, `DTSTART;VALUE=DATE:${ics(a)}`, `DTEND;VALUE=DATE:${ics(p)}`, `SUMMARY:CLOSED - ${n}`, 'LOCATION:Camera Glicine', 'END:VEVENT']), 'END:VCALENDAR'].join('\r\n') },
    { nome: 'export Airbnb.csv', tipo: 'Excel', cosa: 'Le prenotazioni scaricate da Airbnb (in inglese, come le dà Airbnb): ospite, date, alloggio, guadagno.', atteso: 'Arrivi + entrate nei Conti + prezzo a notte',
      testo: 'Confirmation code,Status,Guest name,# of adults,Start date,End date,# of nights,Listing,Earnings\n' + [['HMX4K2', 'Tom Baker', 2, -20, -17, 'Camera Lavanda', 285], ['HMQ81Z', 'Sara Conti', 2, -12, -10, 'Camera Ulivo', 170], ['HMT77A', 'Yuki Tanaka', 1, -6, -3, 'Camera Lavanda', 270], ['HMB09C', 'Pierre Dubois', 2, 6, 8, 'Camera Ulivo', 180], ['HMR55D', 'Anna Weber', 3, 11, 14, 'Camera Lavanda', 300]].map(([c, n, a, s, e, l, p]) => `${c},Confirmed,${n},${a},${it(s)},${it(e)},${e - s},${l},"€${p},00"`).join('\n') },
    { nome: 'ospiti.csv', tipo: 'Excel', cosa: 'Il foglio Excel degli ospiti tornati, con mail e telefono.', atteso: 'Clienti',
      testo: 'Nome;Mail;Telefono;Nazione\nTom Baker;tom.baker@mail.co.uk;+44 7700 900123;Regno Unito\nSara Conti;sara.conti@mail.it;339 456 7788;Italia\nLena Fischer;lena.f@mail.de;+49 151 2345678;Germania\nFamiglia Ricci;ricci.fam@mail.it;348 112 2334;Italia' },
    { nome: 'alloggi.csv', tipo: 'Excel', cosa: 'Le stanze con posti letto, indirizzo e Wi-Fi.', atteso: 'Alloggi',
      testo: 'Alloggio;Posti letto;Indirizzo;Wi-Fi\nCamera Lavanda;2;Via dei Colli 12;Lavanda-2024\nCamera Ulivo;3;Via dei Colli 12;Ulivo-2024\nCamera Glicine;2;Via dei Colli 12, primo piano;Glicine-2024' },
    { nome: 'estratto conto banca.csv', tipo: 'Banca', cosa: 'I movimenti scaricati dall\'home banking: bonifici Airbnb, lavanderia, bollette.', atteso: 'Conti',
      testo: `Data contabile;Data valuta;Descrizione;Importo\n${it(-9)};${it(-9)};BONIFICO DA AIRBNB PAYMENTS HMX4K2;285,00\n${it(-8)};${it(-8)};LAVANDERIA LA BOLLA FATT 221;-96,00\n${it(-5)};${it(-5)};ADDEBITO SDD ENEL ENERGIA;-142,30\n${it(-4)};${it(-4)};BONIFICO DA AIRBNB PAYMENTS HMQ81Z;170,00\n${it(-2)};${it(-2)};PAGAMENTO POS SUPERMERCATO COLAZIONI;-58,70\n${it(-1)};${it(-1)};LAVANDERIA LA BOLLA FATT 230;-96,00` },
    { nome: 'mail nuova prenotazione.txt', tipo: 'Mail', cosa: 'Una mail di Booking con una prenotazione nuova.', atteso: 'Arrivo + cliente (con l\'IA)',
      testo: `Da: noreply@booking.com\nOggetto: Nuova prenotazione\n\nNuova prenotazione: Hannah Schmidt, arrivo ${it(19)}, 3 notti, 2 persone, Camera Glicine. Lingua: tedesco. Mail: hannah.schmidt@mail.de` },
    { nome: 'chat WhatsApp ospiti.txt', tipo: 'Chat', cosa: 'La chat con un\'ospite e un promemoria.', atteso: 'Task e note (con l\'IA)',
      testo: `[${it(-1)} 18:02] Pierre: Bonjour! Arriviamo verso le 21, è possibile il check-in tardi?\n[${it(-1)} 18:10] Io: Certo, lascio le chiavi nella cassetta.\nRicordati di comprare le capsule del caffè e i cornetti senza glutine.` },
    { nome: 'appunti pulizie.txt', tipo: 'Appunti', cosa: 'Gli appunti del quaderno delle pulizie.', atteso: 'Task (con l\'IA)',
      testo: `${nomeGiorno(2)} cambio lenzuola Camera Ulivo.\nChiamare il tecnico per la caldaia, perde acqua.\nPagato 40 € a Rosa per le pulizie extra.` },
    { nome: 'ricevuta lavanderia.jpg', tipo: 'Foto', cosa: 'La foto di una ricevuta scritta a mano.', atteso: 'Uscita nei Conti (solo con l\'IA vera)',
      crea: () => foto(['Lavanderia La Bolla', `del ${it(-3)}`, '12 lenzuola matrimoniali', '20 asciugamani', 'Totale  96,00 €', 'Pagato'], 'RICEVUTA n. 230') },
    { nome: 'contratto pulizie.pdf', tipo: 'PDF', cosa: 'Il contratto con l\'impresa di pulizie, in PDF.', atteso: 'Messo nei File (lettura PDF solo con l\'IA vera)',
      crea: async () => pdf(['Contratto di servizio pulizie', 'Tra Casa Lavanda e Pulito Srl', 'Pulizia completa a ogni cambio ospite: 35 euro a camera', 'Durata: 12 mesi', 'Firmato a Bergamo']) },
    { nome: 'vecchio gestionale.xml', tipo: 'Altro', cosa: 'L\'esportazione di un vecchio programma, in un formato suo.', atteso: 'Non letto: chiedere un CSV',
      testo: '<?xml version="1.0"?>\n<HotelExport version="3"><R id="1"><G>Weber</G><D1>45632</D1><D2>45635</D2></R></HotelExport>' }
  ]
  return [
    { nome: 'clienti.csv', tipo: 'Excel', cosa: 'Il foglio Excel dei clienti: nome, mail, telefono, indirizzo.', atteso: 'Clienti',
      testo: 'Nome;Mail;Telefono;Indirizzo\nFamiglia Bianchi;bianchi.casa@mail.it;035 221 3344;Via Monte 4\nVerdi Costruzioni;ufficio@verdicostruzioni.it;035 998 1122;Via Sole 21\nAnna Colombo;anna.colombo@mail.it;333 444 5555;Via Roma 8\nStudio Neri;info@studioneri.it;035 777 8888;Piazza Duomo 2\nCondominio Aurora;amm.aurora@mail.it;035 660 4433;Via Aurora 15\nGiorgio Riva;giorgio.riva@mail.it;347 222 1111;Via Lago 3' },
    { nome: 'cantieri 2026.csv', tipo: 'Excel', cosa: 'Il foglio dei cantieri aperti.', atteso: 'Cantieri',
      testo: `Cantiere;Cliente;Indirizzo;Inizio;Stato\nTetto Bianchi;Famiglia Bianchi;Via Monte 4;${it(-30)};in corso\nCappotto Aurora;Condominio Aurora;Via Aurora 15;${it(10)};aperto\nBagno Colombo;Anna Colombo;Via Roma 8;${it(-60)};chiuso` },
    { nome: 'preventivi fatti.csv', tipo: 'Excel', cosa: 'I preventivi dell\'anno, una riga per voce: da qui Mirion ricava il listino da solo.', atteso: 'Preventivi + listino automatico',
      testo: 'Numero;Data;Cliente;Oggetto;Voce;Quantità;Unità;Prezzo;Stato\n' + [
        ['2026-11', -90, 'Anna Colombo', 'Rifacimento bagno', [['Demolizione e smaltimento', 1, 'a corpo', 650], ['Manodopera', 40, 'ore', 35], ['Piastrelle posa', 18, 'mq', 32]], 'accettato'],
        ['2026-14', -70, 'Famiglia Bianchi', 'Rifacimento tetto', [['Manodopera', 64, 'ore', 36], ['Guaina impermeabile', 120, 'mq', 14], ['Ponteggio', 1, 'a corpo', 900]], 'accettato'],
        ['2026-17', -45, 'Studio Neri', 'Tinteggiatura uffici', [['Manodopera', 20, 'ore', 35], ['Pittura lavabile', 140, 'mq', 4.5], ['Uscita', 1, 'a corpo', 30]], 'rifiutato'],
        ['2026-19', -25, 'Condominio Aurora', 'Cappotto termico', [['Ponteggio', 1, 'a corpo', 1400], ['Cappotto EPS 10 cm', 380, 'mq', 48], ['Manodopera', 120, 'ore', 34]], 'accettato'],
        ['2026-21', -8, 'Giorgio Riva', 'Tinteggiatura soggiorno', [['Manodopera', 10, 'ore', 35], ['Pittura lavabile', 45, 'mq', 4.8], ['Uscita', 1, 'a corpo', 30]], 'inviato']
      ].flatMap(([n, d, c, o, voci, s]) => voci.map(([v, q, u, p]) => `${n};${it(d)};${c};${o};${v};${q};${u};${String(p).replace('.', ',')};${s}`)).join('\n') },
    { nome: 'fatture emesse.csv', tipo: 'Excel', cosa: 'Le fatture fatte quest\'anno, pagate e no.', atteso: 'Entrate nei Conti, da incassare segnate',
      testo: `Numero;Data;Cliente;Descrizione;Importo;Pagata\n31;${it(-80)};Anna Colombo;Rifacimento bagno, saldo;2626,00;sì\n35;${it(-40)};Famiglia Bianchi;Tetto, acconto 50%;3546,00;sì\n38;${it(-12)};Famiglia Bianchi;Tetto, saldo;3546,00;no\n40;${it(-5)};Condominio Aurora;Cappotto, acconto;8000,00;no` },
    { nome: 'estratto conto banca.csv', tipo: 'Banca', cosa: 'I movimenti scaricati dall\'home banking.', atteso: 'Conti + fatture pagate segnate',
      testo: `Data contabile;Data valuta;Descrizione;Importo\n${it(-3)};${it(-3)};BONIFICO A VOSTRO FAVORE DA FAMIGLIA BIANCHI SALDO FATT 38;3546,00\n${it(-3)};${it(-3)};PAGAMENTO POS EDILNORD SRL BERGAMO;-240,00\n${it(-6)};${it(-6)};ADDEBITO SDD TELEFONIA MOBILE;-29,90\n${it(-7)};${it(-7)};CARBURANTE DISTRIBUTORE A4;-62,00\n${it(-14)};${it(-14)};F24 CONTRIBUTI INPS;-1120,00\n${it(-21)};${it(-21)};ADDEBITO SDD TELEFONIA MOBILE;-29,90` },
    { nome: 'mail richiesta preventivo.txt', tipo: 'Mail', cosa: 'Una mail di un cliente nuovo che chiede un sopralluogo.', atteso: 'Cliente + appuntamento (con l\'IA)',
      testo: `Da: laura.galli@mail.it\nOggetto: Preventivo cucina\n\nBuongiorno, sono Laura Galli (laura.galli@mail.it). Vorrei un preventivo per rifare le piastrelle della cucina, circa 12 mq. Potete passare ${nomeGiorno(3)} alle 17?` },
    { nome: 'chat WhatsApp squadra.txt', tipo: 'Chat', cosa: 'La chat con gli operai: materiali e spese.', atteso: 'Task e spese (con l\'IA)',
      testo: `[${it(-1)} 07:40] Luca: domani alle 8 sono al cantiere Bianchi, servono 3 sacchi di colla.\n[${it(-1)} 12:15] Giulia: Pagato 95 € di silicone e stucco da Edilnord.\nRicordati di ordinare la guaina per il tetto.` },
    { nome: 'calendario lavori.ics', tipo: 'Calendario', cosa: 'Il calendario Google con sopralluoghi e consegne.', atteso: 'Calendario',
      testo: ['BEGIN:VCALENDAR', 'PRODID:-//Google Inc//Google Calendar//IT', ...[[1, '0900', 'Sopralluogo Condominio Aurora', 'Via Aurora 15'], [2, '1430', 'Consegna piastrelle Edilnord', 'Magazzino'], [4, '0800', 'Inizio cappotto Aurora', 'Via Aurora 15'], [8, '1000', 'Commercialista', 'Studio Neri']].flatMap(([n, o, t, l], i) => ['BEGIN:VEVENT', `UID:gc${i}@google.com`, `DTSTART:${ics(n)}T${o}00`, `SUMMARY:${t}`, `LOCATION:${l}`, 'END:VEVENT']), 'END:VCALENDAR'].join('\r\n') },
    { nome: 'rubrica telefono.vcf', tipo: 'Rubrica', cosa: 'I contatti esportati dal telefono.', atteso: 'Clienti (senza doppioni)',
      testo: ['Anna Colombo|anna.colombo@mail.it|333 444 5555', 'Edilnord Srl|ordini@edilnord.it|035 400 1000', 'Laura Galli|laura.galli@mail.it|340 909 1212'].map(r => { const [n, m, t] = r.split('|'); return `BEGIN:VCARD\r\nVERSION:3.0\r\nFN:${n}\r\nEMAIL:${m}\r\nTEL:${t}\r\nEND:VCARD` }).join('\r\n') },
    { nome: 'appunti quaderno.txt', tipo: 'Appunti', cosa: 'Le righe del quaderno di fine giornata.', atteso: 'Task e spese (con l\'IA)',
      testo: `${nomeGiorno(1)} consegna piastrelle da Edilnord, bolla 118, 240 €.\nChiamare il signor Bianchi per il saldo.\nPreparare il preventivo per Laura Galli.` },
    { nome: 'foto bolla Edilnord.jpg', tipo: 'Foto', cosa: 'La foto della bolla di consegna.', atteso: 'Uscita nei Conti (solo con l\'IA vera)',
      crea: () => foto(['Edilnord Srl · Bergamo', `del ${it(-3)}`, '8 sacchi colla C2', '30 mq piastrelle 30x60', 'Totale  240,00 €', 'Cantiere Bianchi'], 'BOLLA n. 118') },
    { nome: 'listino fornitore.pdf', tipo: 'PDF', cosa: 'Il listino prezzi del fornitore, in PDF.', atteso: 'Messo nei File (lettura PDF solo con l\'IA vera)',
      crea: async () => pdf(['Edilnord Srl - Listino 2026', 'Colla C2 sacco 25 kg: 14,50 euro', 'Guaina 4 mm rotolo 10 mq: 62 euro', 'Pannello EPS 10 cm al mq: 11,80 euro']) },
    { nome: 'vecchio gestionale.xml', tipo: 'Altro', cosa: 'L\'esportazione del vecchio gestionale, in un formato suo.', atteso: 'Non letto: chiedere un CSV',
      testo: '<?xml version="1.0"?>\n<Export prog="GestEdil 2009"><Anag cod="0012"><Rag>BIANCHI FAM</Rag></Anag></Export>' }
  ]
}

export async function contenuto (f) {
  if (f.crea) return f.crea()
  const tipo = f.nome.endsWith('.csv') ? 'text/csv' : f.nome.endsWith('.ics') ? 'text/calendar' : f.nome.endsWith('.vcf') ? 'text/vcard' : f.nome.endsWith('.xml') ? 'application/xml' : 'text/plain'
  return new Blob([f.testo], { type: tipo + ';charset=utf-8' })
}
