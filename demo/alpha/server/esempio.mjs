// I dati inventati di Mirion Alpha (Studio Rossi e la sua squadra), uguali per il server locale (prova/locale.mjs) e per la prova nel
// browser (app/prova.js, senza server e senza API). Riceve chiama(metodo, percorso, { token, corpo, query }) → corpo della risposta.
import { ICAL_ESEMPIO } from './bnb-esempio.mjs?v=mx7ozif8'
export async function esempio (chiama) {
  const { token: adm } = await chiama('POST', '/admin/reclama', { corpo: { parola: 'prova-locale-alpha' } })
  const inv = async (nome, mail, azienda) => (await chiama('POST', '/admin/invito', { token: adm, corpo: { nome, mail, azienda } })).cliente
  const laura = await inv('Laura Rossi', 'laura@studiorossi.it', 'Studio Rossi')
  const glicine = await inv('Paola Verdi', 'info@ilglicine.it', 'B&B Il Glicine')
  const neri = await inv('Marco Neri', 'neri@officinaneri.it', 'Officina Neri')
  const voi = await inv('Marco', 'marco@mirion.prova', 'La vostra attività')
  const entra = async c => (await chiama('POST', '/entra', { corpo: { mail: c.mail, codice: c.codice } })).token
  const tok = await entra(laura); const tokG = await entra(glicine); const tokN = await entra(neri); const tokV = await entra(voi)
  await chiama('POST', '/admin/stato', { token: adm, corpo: { id: laura.id, stato: 'attivo' } })
  await chiama('POST', '/admin/stato', { token: adm, corpo: { id: glicine.id, stato: 'attivo' } })
  await chiama('POST', '/admin/stato', { token: adm, corpo: { id: voi.id, stato: 'attivo' } })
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
  const fa = ore => new Date(Date.now() - ore * 36e5).toISOString()
  const st = (...v) => v.map(([ore, chi, cosa]) => ({ quando: fa(ore), chi, cosa }))
  const dati = {
    tema: 'prugna', tuo: '#7fd1c7',
    task: [
      { id: 't1', titolo: 'Preventivo cucina Bianchi', scadenza: g(0), fatta: true, creata: ora },
      { id: 't2', titolo: 'Richiamare il fornitore delle piastrelle', scadenza: g(0), fatta: false, creata: ora },
      { id: 't3', titolo: 'Fattura acconto Verdi', scadenza: g(-1), fatta: false, creata: ora },
      { id: 't4', titolo: 'Ordinare i campioni di parquet', scadenza: g(3), fatta: false, creata: ora },
      { id: 't5', titolo: 'Aggiornare il portfolio sul sito', scadenza: null, fatta: false, creata: ora },
      { id: 't6', titolo: 'Misure bagno Verdi', scadenza: g(0), fatta: false, creata: fa(50), chi: giulia.id, note: 'Portare il metro laser. Il cliente vuole il piatto doccia 80x120.', storia: st([50, null, 'l\'ha creata per Luca Ferri'], [26, paolo.id, 'l\'ha passata a Giulia Sala'], [3, giulia.id, 'ha scritto nelle note']) },
      { id: 't7', titolo: 'Foto prima e dopo cucina Bianchi', scadenza: g(1), fatta: false, creata: ora, chi: giulia.id },
      { id: 't8', titolo: 'Ritirare le piastrelle', scadenza: g(0), fatta: true, fattaIl: fa(2), creata: fa(30), chi: giulia.id, storia: st([30, paolo.id, 'l\'ha creata per Giulia Sala'], [2, giulia.id, 'l\'ha fatta']) },
      { id: 't9', titolo: 'Ordine colle e stucchi', scadenza: g(-1), fatta: false, creata: fa(70), chi: luca.id, storia: st([70, null, 'l\'ha creata per Luca Ferri'], [20, luca.id, 'ha messo la scadenza a ieri']) },
      { id: 't13', titolo: 'Smontare i vecchi sanitari', scadenza: g(-2), fatta: true, fattaIl: fa(28), creata: fa(80), chi: luca.id },
      { id: 't14', titolo: 'Pulizia cantiere Bianchi', scadenza: g(-3), fatta: true, fattaIl: fa(52), creata: fa(90), chi: giulia.id },
      { id: 't15', titolo: 'Sopralluogo tetto Gamba', scadenza: g(2), fatta: false, creata: ora, chi: paolo.id },
      { id: 't16', titolo: 'Chiamare l\'elettricista', scadenza: g(2), fatta: false, creata: ora },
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
      { id: 'e9', titolo: 'Consegna cucina', giorno: g(2), ora: '11:00', chi: luca.id },
      { id: 'e10', titolo: 'Telefonata Verdi', giorno: g(2), ora: '16:30' },
      { id: 'e11', titolo: 'Ritiro campioni', giorno: g(2), ora: '17:30', chi: giulia.id },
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
    // il Cervello di Studio Rossi: è alla versione 1, quindi Mirion le propone la novità «Rapportini»
    cervello: {
      versione: 1, settore: 'artigiani', attivita: 'Studio Rossi', descrizione: 'Ristrutturazioni e interni chiavi in mano a Bergamo',
      servizi: [{ nome: 'Manodopera', prezzo: 35, unita: 'ora' }, { nome: 'Uscita e sopralluogo', prezzo: 60, unita: '' }, { nome: 'Pittura lavabile', prezzo: 4.5, unita: 'mq' }, { nome: 'Progetto e rendering', prezzo: 1800, unita: 'a corpo' }],
      tono: 'cortese', risposte: { zona: 'Bergamo e provincia', orario: '35' },
      fonti: { da: ['mail', 'whatsapp', 'telefono'], dove: ['excel', 'carta'] },
      regole: ['Sopralluogo sempre prima del preventivo', 'Acconto del 30% alla firma', 'Mai lavori di sabato pomeriggio'], sezioni: {}
    },
    raccolte: {
      cantieri: [
        { id: 'k1', nome: 'Bagno Verdi', cliente: 'c2', indirizzo: 'Via Verdi 3, Bergamo', inizio: g(-5), stato: 'in corso', creato: ora },
        { id: 'k2', nome: 'Cucina Bianchi', cliente: 'c1', indirizzo: 'Via Roma 12, Bergamo', inizio: g(-20), stato: 'chiuso', creato: ora },
        { id: 'k3', nome: 'Showroom', cliente: null, indirizzo: 'Via Mazzini 8', inizio: g(2), stato: 'aperto', creato: ora }
      ]
    },
    listino: 'Manodopera 35 €/ora\nUscita e sopralluogo 60 €\nPittura lavabile 4,50 €/mq',
    preventivi: [
      { id: 'p1', numero: '2026-01', cliente: 'c1', giorno: g(-9), oggetto: 'Progetto cucina', voci: [{ descrizione: 'Progetto e rendering', quantita: 1, unita: 'a corpo', prezzo: 1800 }, { descrizione: 'Direzione lavori', quantita: 20, unita: 'ore', prezzo: 70 }], note: '', stato: 'accettato', lavoro: true, storia: st([216, null, 'l\'ha creato'], [200, null, 'l\'ha segnato inviato'], [150, null, 'l\'ha segnato accettato']) },
      { id: 'p2', numero: '2026-02', cliente: 'c2', giorno: g(-11), oggetto: 'Ristrutturazione bagno', voci: [{ descrizione: 'Sopralluogo', quantita: 1, unita: 'a corpo', prezzo: 60 }, { descrizione: 'Manodopera', quantita: 32, unita: 'ore', prezzo: 35 }], note: 'Esclusi sanitari.', stato: 'inviato', storia: st([264, null, 'l\'ha creato con l\'IA'], [263, null, 'l\'ha segnato inviato']) }
    ],
    note: [
      { id: 'n1', titolo: 'Idee per lo showroom', testo: 'Luci più calde all\'ingresso.\nSpostare il tavolo dei campioni vicino alla vetrina.', modificata: ora },
      { id: 'n3', titolo: 'Regole del cantiere', testo: 'Si entra alle 8, pausa 12-13.\nTeli di protezione sempre sui pavimenti.\nFoto prima e dopo di ogni stanza.', modificata: fa(5), condivisa: 'squadra' },
      { id: 'n4', titolo: 'Materiali per il bagno Verdi', testo: 'Giulia, qui la lista per domani. Le piastrelle sono già pagate.', modificata: fa(1), condivisa: giulia.id, allegati: [{ nome: 'lista materiali.txt', percorso: 'Note/n4/lista materiali.txt', tipo: 'text/plain', byte: 120 }] },
      { id: 'n2', titolo: 'Promemoria per Verdi', testo: 'Gentile amministrazione, vi ricordo l\'acconto di 1.200 € della ristrutturazione…', modificata: ora }
    ]
  }
  await chiama('PUT', '/dati', { token: tok, corpo: { dati, versione: 0 } })
  // B&B Il Glicine: un altro settore, stesso Mirion (Cervello già alla versione nuova)
  await chiama('PUT', '/dati', { token: tokG, corpo: { versione: 0, dati: {
    tema: 'prugna', task: [{ id: 'g1', titolo: 'Cambiare le lenzuola camera Lavanda', scadenza: g(0), fatta: false, creata: ora }, { id: 'g2', titolo: 'Comprare le capsule del caffè', scadenza: g(1), fatta: false, creata: ora }],
    eventi: [{ id: 'ge1', titolo: 'Check-in famiglia Müller', giorno: g(0), ora: '15:00' }, { id: 'ge2', titolo: 'Pulizie straordinarie', giorno: g(2), ora: '10:00' }],
    clienti: [{ id: 'gc1', nome: 'Famiglia Müller', mail: 'mueller@mail.de', telefono: '', creato: ora }, { id: 'gc2', nome: 'Sophie Laurent', mail: 'sophie@mail.fr', telefono: '', creato: ora }],
    movimenti: [{ id: 'gm1', tipo: 'entrata', importo: 360, descrizione: 'Soggiorno Müller 3 notti', giorno: g(-1), cliente: 'gc1', incassato: true }, { id: 'gm2', tipo: 'uscita', importo: 85, descrizione: 'Lavanderia', giorno: g(-2), cliente: null, incassato: true }],
    preventivi: [], note: [],
    cervello: {
      versione: 2, settore: 'bnb', attivita: 'B&B Il Glicine', descrizione: 'Tre camere in collina sopra il lago d\'Iseo',
      servizi: [{ nome: 'Camera doppia', prezzo: 95, unita: 'notte' }, { nome: 'Camera tripla', prezzo: 120, unita: 'notte' }, { nome: 'Colazione in camera', prezzo: 8, unita: 'persona' }],
      tono: 'cortese', risposte: { checkin: 'dalle 15 alle 20', lingue: 'italiano, inglese, tedesco', imposta: '1,50' },
      fonti: { da: ['booking', 'mail', 'whatsapp'], dove: ['gestionale', 'excel'] },
      regole: ['Check-out entro le 10:30', 'Animali solo nella camera Glicine'], sezioni: { recensioni: { firma: 'Paola del Glicine', promessa: 'La colazione è fatta in casa' } }
    },
    // pezzo 5: le regole della tassa di soggiorno e l'intestazione delle ricevute (valori d'esempio della prova, non del Comune vero)
    bnb: { avvio: { iniziato: ora }, messaggi: { firma: 'Paola del Glicine' }, tassa: { ISEO: { euro: 1.5, maxNotti: 7, sottoEta: 14, mesi: [] } }, intestazione: { nome: 'B&B Il Glicine di Paola Bianchi', indirizzo: 'Via dei Colli 12, Iseo (BS)', cf: '' } },
    raccolte: {
      alloggi: [
        { id: 'a1', nome: 'Camera Lavanda', posti: 2, indirizzo: 'Via dei Colli 12', comune: 'Iseo', cin: 'IT017085C2ESEMPIO1', wifi: 'Glicine-1', oraCheckin: '15:00–20:00', oraCheckout: 'entro le 10:30', chiavi: 'cassetta delle chiavi a destra del portone, codice 4821', wifiPassword: 'lago-2026', parcheggio: 'gratuito nel cortile', telefono: '+39 333 000 0000', recensione: 'https://g.page/r/esempio-glicine/review', creato: ora, ical: [{ fonte: 'airbnb', url: ICAL_ESEMPIO.lavanda.airbnb }, { fonte: 'booking', url: ICAL_ESEMPIO.lavanda.booking }] },
        { id: 'a2', nome: 'Camera Glicine', posti: 3, indirizzo: 'Via dei Colli 12', comune: 'Iseo', cin: 'IT017085C2ESEMPIO2', wifi: 'Glicine-2', oraCheckin: '15:00–20:00', oraCheckout: 'entro le 10:30', chiavi: 'cassetta delle chiavi a destra del portone, codice 4821', wifiPassword: 'lago-2026', parcheggio: 'gratuito nel cortile', telefono: '+39 333 000 0000', recensione: 'https://g.page/r/esempio-glicine/review', creato: ora, ical: [{ fonte: 'airbnb', url: ICAL_ESEMPIO.glicine.airbnb }] },
        { id: 'a3', nome: 'Camera Ulivo', posti: 2, indirizzo: 'Via dei Colli 12', comune: 'Iseo', cin: 'IT017085C2ESEMPIO3', wifi: 'Glicine-3', oraCheckin: '15:00–20:00', oraCheckout: 'entro le 10:30', chiavi: 'cassetta delle chiavi a destra del portone, codice 4821', wifiPassword: 'lago-2026', parcheggio: 'gratuito nel cortile', telefono: '+39 333 000 0000', recensione: 'https://g.page/r/esempio-glicine/review', creato: ora, ical: [{ fonte: 'booking', url: ICAL_ESEMPIO.ulivo.booking }] }
      ],
      arrivi: [{ id: 'r1', ospite: 'Famiglia Müller', alloggio: 'Camera Glicine', arrivo: g(0), partenza: g(3), persone: 3, lingua: 'tedesco', creato: ora,
        // pezzo 2: la famiglia Müller ha già compilato il modulo (dati inventati), Sophie l'ha ricevuto e non l'ha ancora compilato
        gruppo: 'famiglia', modulo: { mandato: ora, ricevuto: ora, informativa: ora }, schedina: { stato: 'da controllare' },
        importo: 360, incassi: [{ id: 'gi1', importo: 108, giorno: g(-20), metodo: 'bonifico', nota: 'caparra' }],
        ospiti: [{ id: 'o1', cognome: 'Müller', nome: 'Thomas', sesso: 'M', nascita: '1979-05-14', statoNascita: 'Germania', comuneNascita: '', provinciaNascita: '', cittadinanza: 'Germania', documento: { tipo: 'Passaporto', numero: 'C01X00T47', rilascio: 'Germania' }, residenza: 'Germania', provinciaResidenza: '' },
          { id: 'o2', cognome: 'Müller', nome: 'Anna', sesso: 'F', nascita: '1982-11-02', statoNascita: 'Austria', comuneNascita: '', provinciaNascita: '', cittadinanza: 'Germania' },
          { id: 'o3', cognome: 'Müller', nome: 'Lena', sesso: 'F', nascita: '2015-03-21', statoNascita: 'Germania', comuneNascita: '', provinciaNascita: '', cittadinanza: 'Germania' }] },
      { id: 'r2', ospite: 'Sophie Laurent', alloggio: 'Camera Lavanda', arrivo: g(2), partenza: g(4), persone: 2, lingua: 'francese', creato: ora, modulo: { mandato: ora }, importo: 190 }]
    }
  } } })
  const byte = s => new TextEncoder().encode(s.repeat(200))
  await chiama('POST', '/file/carica', { token: tok, corpo: new TextEncoder().encode('Piastrelle 60x60 grigio: 12 mq\nColla C2TE: 4 sacchi\nStucco epossidico: 2 kg\nProfili angolari: 6'), query: 'percorso=' + encodeURIComponent('Note/n4/lista materiali.txt') })
  for (const n of ['richiesta mail Verdi bagno.txt', 'foto bagno verdi 1.jpg', 'foto bagno verdi 2.jpg', 'Fattura 41 Bianchi.pdf', 'fattura 40 verdi.pdf', 'Preventivo cucina Bianchi.pdf', 'IMG_2041.jpg', 'IMG_2042.jpg', 'contratto verdi.docx', 'appunti sopralluogo.txt']) await chiama('POST', '/file/carica', { token: tok, corpo: byte(n), query: 'percorso=' + encodeURIComponent(n) })
  await chiama('POST', '/file/cartella', { token: tok, corpo: { percorso: 'Clienti' } })
  // consumi inventati per la casella di Marco
  const voci = [{ nome: 'a fattura.pdf', tipo: 'file' }, { nome: 'b preventivo.pdf', tipo: 'file' }]
  for (let i = 0; i < 7; i++) await chiama('POST', '/ia', { token: tok, corpo: { carta: 'riordina-file', input: { voci } } })
  for (let i = 0; i < 3; i++) await chiama('POST', '/ia', { token: tokN, corpo: { carta: 'riordina-file', input: { voci } } })
  return { tokenCliente: tok, tokenGlicine: tokG, tokenVoi: tokV, tokenResponsabile: tokR, tokenCollaboratore: tokC, tokenAdmin: adm, parola: 'prova-locale-alpha' }
}
