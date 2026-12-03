// I calendari inventati della prova (B&B Il Glicine): al posto dei link veri di Airbnb e Booking, che nella prova non si leggono.
// Ogni link con «esempio» nel nome dà un calendario come quelli dei portali, con le date contate da oggi. Nella Camera Lavanda c'è
// apposta una doppia prenotazione (Airbnb e Booking si accavallano), per vedere l'avviso.
import { piuGiorni } from './bnb.mjs?v=mx7q2sfl'

const oggi = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Rome' }).format(new Date())
const ev = (uid, a, p, titolo, descr = '') => ['BEGIN:VEVENT', `DTSTART;VALUE=DATE:${a.replace(/-/g, '')}`, `DTEND;VALUE=DATE:${p.replace(/-/g, '')}`, `UID:${uid}`, `SUMMARY:${titolo}`, ...(descr ? [`DESCRIPTION:${descr}`] : []), 'END:VEVENT']
const cal = (prodid, eventi) => ['BEGIN:VCALENDAR', 'VERSION:2.0', `PRODID:${prodid}`, ...eventi.flat(), 'END:VCALENDAR'].join('\r\n')
const airbnb = (uid, a, p, codice, tel) => ev(uid + '@airbnb.com', a, p, 'Reserved', `Reservation URL: https://www.airbnb.com/hosting/reservations/details/${codice}\\nPhone Number (Last 4 Digits): ${tel}`)
const booking = (uid, a, p) => ev(uid + '@booking.com', a, p, 'CLOSED - Not available')

export const ICAL_ESEMPIO = {
  lavanda: { airbnb: 'https://www.airbnb.it/calendar/ical/esempio-lavanda.ics?s=prova', booking: 'https://ical.booking.com/v1/export?t=esempio-lavanda' },
  glicine: { airbnb: 'https://www.airbnb.it/calendar/ical/esempio-glicine.ics?s=prova' },
  ulivo: { booking: 'https://ical.booking.com/v1/export?t=esempio-ulivo' }
}

export function calendarioEsempio (url) {
  const g = n => piuGiorni(oggi(), n)
  if (url.includes('esempio-lavanda.ics')) return cal('-//Airbnb Inc//Hosting Calendar 1.0//EN', [airbnb('lav1', g(5), g(7), 'HMQ4K2ZT8A', '4471'), airbnb('lav2', g(9), g(12), 'HM8RWX2PLD', '0193')])
  if (url.includes('esempio-lavanda')) return cal('-//Booking.com//NONSGML//EN', [booking('lavb1', g(1), g(2)), booking('lavb2', g(11), g(13))])
  if (url.includes('esempio-glicine')) return cal('-//Airbnb Inc//Hosting Calendar 1.0//EN', [ev('gl0@airbnb.com', g(0), g(3), 'Airbnb (Not available)'), airbnb('gl1', g(4), g(8), 'HMZ2N7K4QW', '8812'), airbnb('gl2', g(15), g(18), 'HMC3V9TT1E', '2205')])
  if (url.includes('esempio-ulivo')) return cal('-//Booking.com//NONSGML//EN', [booking('ulb1', g(0), g(2)), booking('ulb2', g(3), g(6)), booking('ulb3', g(8), g(10))])
  return null
}
// lo scaricatore della prova: i calendari inventati sì, quelli veri no (nella prova il server gira nel browser)
export async function scaricaProva (url) {
  const t = calendarioEsempio(url)
  if (t == null) throw new Error('Nella prova si leggono solo i calendari di esempio: quelli veri si leggono quando Mirion è acceso per te.')
  return t
}

// Codici FINTI per la prova (non sono quelli di Alloggiati Web: servono solo a vedere il file completo). Nel prodotto vero si usano
// le tabelle ufficiali (tabelle-alloggiati.mjs).
export const TABELLE_PROVA = {
  stati: { ITALIA: 'PROVA0001', GERMANIA: 'PROVA0002', FRANCIA: 'PROVA0003', 'REPUBBLICA CECA': 'PROVA0004', AUSTRIA: 'PROVA0005' },
  comuni: { 'BRESCIA|BS': 'PROVA0101', 'MILANO|MI': 'PROVA0102', 'TORINO|TO': 'PROVA0103', 'IVREA|TO': 'PROVA0104' },
  documenti: { "CARTA D'IDENTITA": 'PRV01', PASSAPORTO: 'PRV02', PATENTE: 'PRV03' }
}
