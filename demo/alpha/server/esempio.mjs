// I dati inventati di Mirion Alpha (Studio Rossi e la sua squadra), uguali per il server locale (prova/locale.mjs) e per la prova nel
// browser (app/prova.js, senza server e senza API). Riceve chiama(metodo, percorso, { token, corpo, query }) → corpo della risposta.
export async function esempio (chiama) {
  const { token: adm } = await chiama('POST', '/admin/reclama', { corpo: { parola: 'prova-locale-alpha' } })
  const inv = async (nome, mail, azienda) => (await chiama('POST', '/admin/invito', { token: adm, corpo: { nome, mail, azienda } })).cliente
  const laura = await inv('Laura Rossi', 'laura@studiorossi.it', 'Studio Rossi')
  const glicine = await inv('Paola Verdi', 'info@ilglicine.it', 'B&B Il Glicine')
  const neri = await inv('Marco Neri', 'neri@officinaneri.it', 'Officina Neri')
  const entra = async c => (await chiama('POST', '/entra', { corpo: { mail: c.mail, codice: c.codice } })).token
  const tok = await entra(laura); await entra(glicine); const tokN = await entra(neri)
  await chiama('POST', '/admin/stato', { token: adm, corpo: { id: laura.id, stato: 'attivo' } })
  await chiama('POST', '/admin/stato', { token: adm, corpo: { id: neri.id, stato: 'attivo' } })
  // la squadra di Laura: un responsabile e due collaboratori
  const sq = async (nome, mail, ruolo) => (await chiama('POST', '/squadra/invito', { token: tok, corpo: { nome, mail, ruolo } })).membro
  const paolo = await sq('Paolo Gatti', 'paolo@studiorossi.it', 'responsabile')
  const giulia = await sq('Giulia Sala', 'giulia@studiorossi.it', 'collaboratore')
  const luca = await sq('Luca Ferri', 'luca@studiorossi.it', 'collaboratore')
  const tokR = (await chiama('POST', '/entra', { corpo: { mail: paolo.mail, codice: paolo.codice } })).token
  const tokC = (await chiama('POST', '/entra', { corpo: { mail: giulia.mail, codice: giulia.codice } })).token
  await chiama('GET', '/io', { token: tokR }); await chiama('GET', '/io', { token: tokC })
  const g = n => { const d = new Date(); d.setDate(d.getDate() + n); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10) }
  const ora = new Date().toISOString()
  const dati = {
    tema: 'prugna', tuo: '#7fd1c7',
    task: [
      { id: 't1', titolo: 'Preventivo cucina Bianchi', scadenza: g(0), fatta: true, creata: ora },
      { id: 't2', titolo: 'Richiamare il fornitore delle piastrelle', scadenza: g(0), fatta: false, creata: ora },
      { id: 't3', titolo: 'Fattura acconto Verdi', scadenza: g(-1), fatta: false, creata: ora },
      { id: 't4', titolo: 'Ordinare i campioni di parquet', scadenza: g(3), fatta: false, creata: ora },
      { id: 't5', titolo: 'Aggiornare il portfolio sul sito', scadenza: null, fatta: false, creata: ora },
      { id: 't6', titolo: 'Misure bagno Verdi', scadenza: g(0), fatta: false, creata: ora, chi: giulia.id },
      { id: 't7', titolo: 'Foto prima e dopo cucina Bianchi', scadenza: g(1), fatta: false, creata: ora, chi: giulia.id },
      { id: 't8', titolo: 'Ritirare le piastrelle', scadenza: g(0), fatta: true, fattaIl: ora, creata: ora, chi: giulia.id },
      { id: 't9', titolo: 'Ordine colle e stucchi', scadenza: g(-1), fatta: false, creata: ora, chi: luca.id },
      { id: 't10', titolo: 'Montaggio mensole showroom', scadenza: g(2), fatta: false, creata: ora, chi: luca.id },
      { id: 't11', titolo: 'Controllare il cantiere Verdi', scadenza: g(1), fatta: false, creata: ora, chi: paolo.id },
      { id: 't12', titolo: 'Turni della settimana prossima', scadenza: g(3), fatta: false, creata: ora, chi: paolo.id }
    ],
    eventi: [
      { id: 'e1', titolo: 'Sopralluogo via Roma 12', giorno: g(0), ora: '10:00', luogo: 'Via Roma 12, Bergamo' },
      { id: 'e2', titolo: 'Telefonata con Marco (alpha)', giorno: g(0), ora: '15:30' },
      { id: 'e3', titolo: 'Consegna progetto Bianchi', giorno: g(2), ora: '09:00' },
      { id: 'e4', titolo: 'Fiera del mobile', giorno: g(4), ora: null, luogo: 'Milano' },
      { id: 'e5', titolo: 'Cantiere Verdi', giorno: g(0), ora: '08:30', luogo: 'Via Verdi 3', chi: giulia.id },
      { id: 'e6', titolo: 'Consegna materiale', giorno: g(1), ora: '11:00', chi: luca.id },
      { id: 'e7', titolo: 'Riunione fornitori', giorno: g(2), ora: '14:00', chi: paolo.id },
      { id: 'e8', titolo: 'Cantiere Verdi', giorno: g(1), ora: '08:30', chi: giulia.id }
    ],
    clienti: [
      { id: 'c1', nome: 'Famiglia Bianchi', mail: 'bianchi@mail.it', telefono: '333 111 2222', creato: ora },
      { id: 'c2', nome: 'Verdi Costruzioni', mail: 'amministrazione@verdi.it', telefono: '035 555 1234', creato: ora },
      { id: 'c3', nome: 'Neri Giulia', mail: 'giulia.neri@mail.it', telefono: '', creato: ora }
    ],
    movimenti: [
      { id: 'm1', tipo: 'entrata', importo: 3200, descrizione: 'Fattura 41 progetto cucina', giorno: g(-6), cliente: 'c1', incassato: true, preventivo: 'p1' },
      { id: 'm7', tipo: 'entrata', importo: 480, descrizione: 'Fattura 38 consulenza', giorno: g(-41), cliente: 'c1', incassato: false },
      { id: 'm2', tipo: 'entrata', importo: 1200, descrizione: 'Acconto ristrutturazione', giorno: g(-3), cliente: 'c2', incassato: false },
      { id: 'm3', tipo: 'entrata', importo: 650, descrizione: 'Consulenza colori', giorno: g(-2), cliente: 'c3', incassato: false },
      { id: 'm4', tipo: 'uscita', importo: 420, descrizione: 'Materiale campionario', giorno: g(-4), cliente: null, incassato: true },
      { id: 'm5', tipo: 'entrata', importo: 1650, descrizione: 'Fattura 40', giorno: g(-12), cliente: 'c2', incassato: true },
      { id: 'm6', tipo: 'uscita', importo: 900, descrizione: 'Software e abbonamenti', giorno: g(-8), cliente: null, incassato: true }
    ],
    listino: 'Manodopera 35 €/ora\nUscita e sopralluogo 60 €\nPittura lavabile 4,50 €/mq',
    preventivi: [
      { id: 'p1', numero: '2026-01', cliente: 'c1', giorno: g(-9), oggetto: 'Progetto cucina', voci: [{ descrizione: 'Progetto e rendering', quantita: 1, unita: 'a corpo', prezzo: 1800 }, { descrizione: 'Direzione lavori', quantita: 20, unita: 'ore', prezzo: 70 }], note: '', stato: 'accettato' },
      { id: 'p2', numero: '2026-02', cliente: 'c2', giorno: g(-2), oggetto: 'Ristrutturazione bagno', voci: [{ descrizione: 'Sopralluogo', quantita: 1, unita: 'a corpo', prezzo: 60 }, { descrizione: 'Manodopera', quantita: 32, unita: 'ore', prezzo: 35 }], note: 'Esclusi sanitari.', stato: 'inviato' }
    ],
    note: [
      { id: 'n1', titolo: 'Idee per lo showroom', testo: 'Luci più calde all\'ingresso.\nSpostare il tavolo dei campioni vicino alla vetrina.', modificata: ora },
      { id: 'n2', titolo: 'Promemoria per Verdi', testo: 'Gentile amministrazione, vi ricordo l\'acconto di 1.200 € della ristrutturazione…', modificata: ora }
    ]
  }
  await chiama('PUT', '/dati', { token: tok, corpo: { dati, versione: 0 } })
  const byte = s => new TextEncoder().encode(s.repeat(200))
  for (const n of ['Fattura 41 Bianchi.pdf', 'fattura 40 verdi.pdf', 'Preventivo cucina Bianchi.pdf', 'IMG_2041.jpg', 'IMG_2042.jpg', 'contratto verdi.docx', 'appunti sopralluogo.txt']) await chiama('POST', '/file/carica', { token: tok, corpo: byte(n), query: 'percorso=' + encodeURIComponent(n) })
  await chiama('POST', '/file/cartella', { token: tok, corpo: { percorso: 'Clienti' } })
  // consumi inventati per la casella di Marco
  const voci = [{ nome: 'a fattura.pdf', tipo: 'file' }, { nome: 'b preventivo.pdf', tipo: 'file' }]
  for (let i = 0; i < 7; i++) await chiama('POST', '/ia', { token: tok, corpo: { carta: 'riordina-file', input: { voci } } })
  for (let i = 0; i < 3; i++) await chiama('POST', '/ia', { token: tokN, corpo: { carta: 'riordina-file', input: { voci } } })
  return { tokenCliente: tok, tokenResponsabile: tokR, tokenCollaboratore: tokC, tokenAdmin: adm, parola: 'prova-locale-alpha' }
}
