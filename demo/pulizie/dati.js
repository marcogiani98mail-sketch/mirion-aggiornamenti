// Mirion Pulizie: i dati di prova (tutti inventati) e lo stato vuoto da cui parte chi la usa davvero.
// «Pulito Canavese» di Rosa, con Paola: 3 host e 9 alloggi fra Ivrea, Banchette, Borgofranco e Montalto Dora, come nella pagina
// «Per chi pulisce» della demo B&B. Le date si spostano su oggi, così la prova è sempre viva. Niente numeri di telefono veri.
import { giorno, piuGiorni, ora, minuti } from './logica.js'

export const VERSIONE = 1
export const CHECKLIST = [
  'Arieggiare e togliere la biancheria sporca',
  'Bagno: sanitari, doccia e specchio',
  'Cucina: piano, lavello, frigo vuoto',
  'Pavimenti aspirati e lavati',
  'Letti rifatti con biancheria pulita',
  'Asciugamani puliti piegati',
  'Cestini svuotati, raccolta differenziata',
  'Cortesia: carta, sapone, caffè',
  'Foto finali di letto e bagno',
  'Chiavi al loro posto, porta chiusa'
]
export const MANCA_SPESSO = ['Carta igienica', 'Sapone mani', 'Caffè', 'Detersivo piatti', 'Sacchetti', 'Sale lavastoviglie', 'Lampadina']
export const COLORI = ['#ebacff', '#ffa364', '#48a0f4', '#9ff0c2', '#ff9ec7', '#ffd36e']

export function statoVuoto () {
  return {
    v: VERSIONE, demo: false, tema: 'scuro',
    ditta: { nome: 'La mia ditta di pulizie' },
    persone: [{ id: 'io', nome: 'Io', colore: COLORI[0] }],
    host: [], alloggi: [], prenotazioni: [], lavori: {}, extra: [], guasti: [], daPortare: [], cambi: [],
    biancheria: { matrimoniale: { puliti: 0, sporchi: 0 }, singolo: { puliti: 0, sporchi: 0 }, asciugamani: { puliti: 0, sporchi: 0 } },
    lavanderia: ''
  }
}

// numeri finti ma sempre uguali (così le anteprime non cambiano a ogni apertura)
function caso (seme) { let s = seme >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296 } }

export function statoDiProva (oggi = giorno()) {
  const S = statoVuoto()
  S.demo = true
  S.ditta = { nome: 'Pulito Canavese' }
  S.persone = [{ id: 'rosa', nome: 'Rosa', colore: COLORI[0] }, { id: 'paola', nome: 'Paola', colore: COLORI[1] }]
  S.host = [
    { id: 'glicine', nome: 'Ca\' del Glicine', referente: 'Giulia', telefono: '', tariffe: { pulizia: 30, checkin: 20, biancheria: 0 }, nota: 'La biancheria è loro: sta nell\'armadio del corridoio.' },
    { id: 'luca', nome: 'Luca B.', referente: 'Luca', telefono: '', tariffe: { pulizia: 40, checkin: 20, biancheria: 8 }, nota: 'Vuole le foto del terrazzo ogni volta.' },
    { id: 'elena', nome: 'Elena M.', referente: 'Elena', telefono: '', tariffe: { pulizia: 40, checkin: 25, biancheria: 8 }, nota: 'Check-in sempre di persona: gli ospiti sono quasi tutti stranieri.' }
  ]
  const A = (id, nome, hostId, x) => ({ id, nome, hostId, indirizzo: '', zona: '', accesso: '', orari: { checkout: '10:00', checkin: '15:00' }, durata: 90, letti: { matrimoniali: 1, singoli: 0 }, tariffa: null, persona: null, checkinDiPersona: false, checklistExtra: [], calendari: [], ...x })
  S.alloggi = [
    A('g1', 'Camera Glicine', 'glicine', { indirizzo: 'Ca\' del Glicine, Ivrea', zona: 'Ivrea', accesso: 'Chiavi nella cassetta al cancello, codice 4471', orari: { checkout: '11:00', checkin: '14:00' }, durata: 60, tariffa: 25, persona: 'rosa', calendari: [{ fonte: 'Booking', url: 'https://admin.booking.com/hotel/hoteladmin/ical.html?t=prova-glicine' }] }),
    A('g2', 'Camera Lavanda', 'glicine', { indirizzo: 'Ca\' del Glicine, Ivrea', zona: 'Ivrea', accesso: 'Chiavi nella cassetta al cancello, codice 4471', orari: { checkout: '11:00', checkin: '14:00' }, durata: 60, tariffa: 25, persona: 'rosa', calendari: [{ fonte: 'Booking', url: 'https://admin.booking.com/hotel/hoteladmin/ical.html?t=prova-lavanda' }] }),
    A('g3', 'Camera Rosmarino', 'glicine', { indirizzo: 'Ca\' del Glicine, Ivrea', zona: 'Ivrea', accesso: 'Chiavi nella cassetta al cancello, codice 4471', orari: { checkout: '11:00', checkin: '14:00' }, durata: 60, tariffa: 25, persona: 'rosa', letti: { matrimoniali: 1, singoli: 1 } }),
    A('g4', 'Bilocale del Glicine', 'glicine', { indirizzo: 'Ca\' del Glicine, Ivrea', zona: 'Ivrea', accesso: 'Chiavi nella cassetta al cancello, codice 4471', orari: { checkout: '10:30', checkin: '15:00' }, durata: 100, tariffa: 40, persona: 'rosa', letti: { matrimoniali: 1, singoli: 2 }, checklistExtra: ['Divano letto chiuso e coperto'], calendari: [{ fonte: 'Airbnb', url: 'https://www.airbnb.it/calendar/ical/prova-bilocale.ics' }] }),
    A('l1', 'Attico via Arduino', 'luca', { indirizzo: 'Via Arduino, Ivrea (numero da confermare)', zona: 'Ivrea', accesso: 'Keybox sul pianerottolo, codice 0912', orari: { checkout: '10:00', checkin: '16:00' }, durata: 110, tariffa: 45, persona: 'rosa', letti: { matrimoniali: 2, singoli: 0 }, checklistExtra: ['Terrazzo: tavolino e sedie puliti, foto'], calendari: [{ fonte: 'Airbnb', url: 'https://www.airbnb.it/calendar/ical/prova-attico.ics' }] }),
    A('l2', 'Casa Banchette 1', 'luca', { indirizzo: 'Banchette (via da confermare)', zona: 'Banchette', accesso: 'Chiavi da Luca, copia nel mazzo blu', durata: 90, persona: 'paola', letti: { matrimoniali: 1, singoli: 2 }, calendari: [{ fonte: 'Smoobu', url: 'https://login.smoobu.com/ical/prova-banchette-1.ics' }] }),
    A('l3', 'Casa Banchette 2', 'luca', { indirizzo: 'Banchette (via da confermare)', zona: 'Banchette', accesso: 'Chiavi da Luca, copia nel mazzo blu', durata: 90, persona: 'paola', calendari: [{ fonte: 'Smoobu', url: 'https://login.smoobu.com/ical/prova-banchette-2.ics' }] }),
    A('e1', 'Casa Borgofranco', 'elena', { indirizzo: 'Borgofranco d\'Ivrea (via da confermare)', zona: 'Borgofranco', accesso: 'Chiavi consegnate a mano, le tiene Paola', orari: { checkout: '10:00', checkin: '16:00' }, durata: 120, tariffa: 50, persona: 'paola', letti: { matrimoniali: 2, singoli: 1 }, checkinDiPersona: true, checklistExtra: ['Camino: cenere tolta, legna in cesta'], calendari: [{ fonte: 'Booking', url: 'https://admin.booking.com/hotel/hoteladmin/ical.html?t=prova-borgofranco' }, { fonte: 'Airbnb', url: 'https://www.airbnb.it/calendar/ical/prova-borgofranco.ics' }] }),
    A('e2', 'Mansarda Montalto', 'elena', { indirizzo: 'Montalto Dora (via da confermare)', zona: 'Montalto', accesso: 'Chiavi consegnate a mano, le tiene Paola', orari: { checkout: '10:00', checkin: '16:00' }, durata: 70, tariffa: 35, persona: 'paola', checkinDiPersona: true, calendari: [{ fonte: 'Airbnb', url: 'https://www.airbnb.it/calendar/ical/prova-mansarda.ics' }] })
  ]
  // le prenotazioni di oggi e dei prossimi giorni, scritte a mano: il giro di oggi è sempre lo stesso
  const P = (alloggioId, da, a, nome, fonte, x = {}) => ({ id: `${alloggioId}-${da}-${a}`, uid: `prova-${alloggioId}-${da}`, alloggioId, arrivo: piuGiorni(oggi, da), partenza: piuGiorni(oggi, a), nome, fonte, ospiti: 2, lingua: 'it', ...x })
  const fisse = [
    P('g1', -3, 0, 'Bauer', 'Booking', { ospiti: 3, lingua: 'de' }), P('g1', 1, 5, 'Müller', 'Booking', { lingua: 'de' }),
    P('g2', -2, 0, 'Sophie Martin', 'Booking', { lingua: 'fr', ospiti: 1 }), P('g2', 0, 2, 'Jan Novak', 'Booking', { lingua: 'en', ospiti: 1, oraArrivo: '18:00' }),
    P('g3', -1, 2, 'Bianchi', 'Telefono'), P('g3', 3, 5, 'Greco', 'Booking'),
    P('g4', -4, 0, 'Ferrari', 'Airbnb', { ospiti: 4 }), P('g4', 0, 3, 'Rossi', 'Diretta', { oraArrivo: '15:00' }),
    P('l1', -2, 0, 'Kowalski', 'Airbnb', { lingua: 'en' }), P('l1', 0, 3, 'Emma Smith', 'Airbnb', { lingua: 'en', ospiti: 3, oraArrivo: '18:00' }),
    P('l2', -5, 0, 'Moretti', 'Smoobu', { ospiti: 4 }), P('l2', 2, 6, 'Colombo', 'Smoobu', { ospiti: 3 }),
    P('l3', -3, 1, 'Weber', 'Smoobu', { lingua: 'de' }), P('l3', 2, 4, 'Ricci', 'Smoobu'),
    P('e1', -6, 0, 'Lambert', 'Booking', { lingua: 'fr', ospiti: 4 }), P('e1', 0, 4, 'Fischer', 'Booking', { lingua: 'de', ospiti: 4, oraArrivo: '17:00' }),
    P('e2', -2, 0, 'Conti', 'Airbnb'), P('e2', 0, 2, 'Anna Kovács', 'Airbnb', { lingua: 'en', oraArrivo: '19:30' }), P('e2', 3, 6, 'Lukas Brandt', 'Airbnb', { lingua: 'de', oraArrivo: '17:30' })
  ]
  // prima e dopo: soggiorni a caso, dal primo giorno del mese scorso a fra un mese
  const r = caso(20261202)
  const nomi = ['Galli', 'Conte', 'Mancini', 'Costa', 'Fontana', 'Rinaldi', 'Caruso', 'Ferri', 'Hoffmann', 'Dubois', 'Taylor', 'Novák', 'Lombardi', 'Marino', 'Gatti', 'Pellegrini']
  const fonti = { g1: 'Booking', g2: 'Booking', g3: 'Telefono', g4: 'Airbnb', l1: 'Airbnb', l2: 'Smoobu', l3: 'Smoobu', e1: 'Booking', e2: 'Airbnb' }
  const inizio = -(new Date().getDate() + 30)
  const tutte = [...fisse]
  for (const a of S.alloggi) {
    const sue = fisse.filter(p => p.alloggioId === a.id)
    const primo = Math.min(...sue.map(p => Math.round((new Date(p.arrivo) - new Date(oggi)) / 86400000)))
    const ultimo = Math.max(...sue.map(p => Math.round((new Date(p.partenza) - new Date(oggi)) / 86400000)))
    // all'indietro dal primo soggiorno fisso
    let t = primo - 1 - Math.floor(r() * 2)
    while (t > inizio) {
      const notti = 1 + Math.floor(r() * 4), da = t - notti
      tutte.push(P(a.id, da, t, nomi[Math.floor(r() * nomi.length)], fonti[a.id], { ospiti: 1 + Math.floor(r() * 3) }))
      t = da - Math.floor(r() * 3)
    }
    t = ultimo + 1 + Math.floor(r() * 2)
    while (t < 32) {
      const notti = 1 + Math.floor(r() * 4)
      tutte.push(P(a.id, t, t + notti, nomi[Math.floor(r() * nomi.length)], fonti[a.id], { ospiti: 1 + Math.floor(r() * 3), lingua: ['it', 'en', 'de', 'fr'][Math.floor(r() * 4)], oraArrivo: a.checkinDiPersona ? ['16:00', '17:00', '18:30'][Math.floor(r() * 3)] : undefined }))
      t = t + notti + Math.floor(r() * 3)
    }
  }
  S.prenotazioni = tutte
  // le ore vere dei giorni passati (quando Rosa e Paola hanno premuto «Inizio» e «Fatto»)
  for (const p of tutte.filter(p => p.partenza < oggi)) {
    const a = S.alloggi.find(x => x.id === p.alloggioId)
    const id = `pulizia:${a.id}:${p.partenza}`
    const parte = minuti(a.orari.checkout) + 15 + Math.floor(r() * 60)
    const quanto = a.durata + Math.floor(r() * 30) - 10
    const d = p.partenza
    S.lavori[id] = { stato: 'fatto', persona: a.persona, inizio: `${d}T${ora(parte)}:00`, fine: `${d}T${ora(parte + quanto)}:00`, checklist: {} }
  }
  // stamattina Rosa ha già fatto la camera Glicine; il Bilocale è in corso
  const g1 = `pulizia:g1:${oggi}`
  S.lavori[g1] = { stato: 'fatto', persona: 'rosa', inizio: `${oggi}T11:10:00`, fine: `${oggi}T12:05:00`, checklist: Object.fromEntries(CHECKLIST.map((_, i) => [i, true])), foto: [], mancano: [] }
  S.lavori[`pulizia:g4:${oggi}`] = { stato: 'in corso', persona: 'rosa', inizio: `${oggi}T12:15:00`, checklist: { 0: true, 1: true, 2: true }, foto: [], mancano: ['Carta igienica'] }
  S.extra = [{ id: 'x1', hostId: 'glicine', data: [piuGiorni(oggi, -6), oggi.slice(0, 8) + '01'].sort()[1], cosa: 'Vetri e tende di tutte le camere', importo: 60 }]
  S.guasti = [{ id: 'gu1', alloggioId: 'g2', data: piuGiorni(oggi, -1), testo: 'Il rubinetto della doccia gocciola', persona: 'rosa', stato: 'avvisato', urgente: false }]
  S.daPortare = [{ id: 'd1', alloggioId: 'g4', cosa: 'Carta igienica', fatto: false }, { id: 'd2', alloggioId: 'l1', cosa: 'Detersivo piatti', fatto: false }]
  S.biancheria = { matrimoniale: { puliti: 16, sporchi: 6 }, singolo: { puliti: 12, sporchi: 3 }, asciugamani: { puliti: 40, sporchi: 14 } }
  S.lavanderia = 'Ritiro e consegna il venerdì (lavanderia da confermare)'
  S.cambi = [{ tipo: 'spostata', alloggioId: 'l3', testo: 'Weber ha allungato di una notte: la pulizia era oggi, ora è domani', partenza: piuGiorni(oggi, 1), quando: `${oggi}T07:12:00`, letto: false }]
  return S
}
