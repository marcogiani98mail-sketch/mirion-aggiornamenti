// Le pagine dove si va fuori da Mirion per finire un'operazione (Marco, 6-12-2026: «dove puoi metti le pagine giuste su dove
// si deve andare per completare l'operazione»). Controllate il 6-12-2026: rispondono tutte; quelle dietro accesso (Google, Airbnb,
// Booking, Stripe) portano al login e poi alla pagina giusta. Le guide di Airbnb e di Booking non si lasciano controllare da un
// programma: per quelle si va dritti al calendario e all'Extranet. Se una pagina cambia indirizzo, si corregge qui e basta.
export const FUORI = {
  contattiGoogle: 'https://contacts.google.com/',
  contattiGoogleAiuto: 'https://support.google.com/contacts/answer/7199294?hl=it',
  contattiIcloud: 'https://www.icloud.com/contacts/',
  calendarioGoogle: 'https://calendar.google.com/calendar/r/settings/export',
  calendarioGoogleAiuto: 'https://support.google.com/calendar/answer/37111?hl=it',
  airbnbCalendario: 'https://www.airbnb.it/multicalendar',
  airbnbPrenotazioni: 'https://www.airbnb.it/hosting/reservations',
  bookingExtranet: 'https://admin.booking.com/',
  bdsr: 'https://bdsr.ministeroturismo.gov.it/',
  alloggiatiTabelle: 'https://alloggiatiweb.poliziadistato.it/PortaleAlloggiati/Tabelle.aspx',
  stripeChiavi: 'https://dashboard.stripe.com/apikeys',
  calcomChiavi: 'https://app.cal.com/settings/developer/api-keys'
}

// un link che apre la pagina in una scheda nuova (el è quello di app.js)
export const apri = (el, href, testo) => el('a', { class: 'link-fuori', href, target: '_blank', rel: 'noopener' }, testo + ' ↗')
