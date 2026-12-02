// Mirion per B&B, pezzo 4: i messaggi agli ospiti (Marco, 2-12-2026). Testi del cervello, nota «2 Prodotti/Messaggi agli ospiti».
// Mirion sa QUANDO va mandato ogni messaggio e lo prepara già scritto nella lingua dell'ospite, con le parti dell'alloggio: l'host lo
// manda con un tocco (WhatsApp, o copia e incolla nella chat di Airbnb e Booking, che non danno ai programmi come Mirion il modo di
// scrivere agli ospiti). Niente parte da solo: è l'host che preme.
// Qui solo i testi e i conti, senza pagina (si provano in alpha/prova/bnb-messaggi.prova.mjs).
//
// Sulla prenotazione (raccolte.arrivi[]): messaggi: { benvenuto, schedina, promemoria, istruzioni, recensione } = data in cui è stato
// mandato (o 'saltato'), lingua: 'it'|'en'|'fr'|'de'|'es' (anche 'tedesco', 'english'…).
// Sull'alloggio: oraCheckin, oraCheckout, indirizzo, comune, mappa, chiavi, wifi, wifiPassword, parcheggio, telefono, recensione.
// In DATI.bnb.messaggi: { firma, testi: { <lingua>: { <tipo>: testo cambiato dall'host } } }.

export const LINGUE = { it: 'Italiano', en: 'English', fr: 'Français', de: 'Deutsch', es: 'Español' }
const LOCALE = { it: 'it-IT', en: 'en-GB', fr: 'fr-FR', de: 'de-DE', es: 'es-ES' }
const ALIAS = { italiano: 'it', italian: 'it', inglese: 'en', english: 'en', francese: 'fr', french: 'fr', francais: 'fr', 'français': 'fr', tedesco: 'de', german: 'de', deutsch: 'de', spagnolo: 'es', spanish: 'es', espanol: 'es', 'español': 'es' }

export const TIPI = {
  benvenuto: { nome: 'Benvenuto', quando: 'Appena arriva la prenotazione' },
  schedina: { nome: 'Schedina online', quando: '3 giorni prima dell\'arrivo' },
  promemoria: { nome: 'Promemoria schedina', quando: 'Il giorno prima, se la schedina manca' },
  istruzioni: { nome: 'Istruzioni di arrivo', quando: 'Il giorno prima, dalle 10' },
  recensione: { nome: 'Recensione', quando: 'Il giorno dopo la partenza, dalle 11' }
}

export const TESTI = {
  it: {
    benvenuto: 'Ciao {ospite}, grazie per aver scelto {struttura}! La prenotazione è confermata: arrivo {arrivo} ({ora_checkin}), partenza {partenza} ({ora_checkout}).\nQualche giorno prima ti mando il link per registrare i documenti, come chiede la legge italiana, e il giorno prima tutte le istruzioni per entrare.\nPer qualsiasi cosa scrivimi qui. A presto, {host}',
    schedina: 'Ciao {ospite}, manca poco al tuo arrivo a {struttura}!\nLa legge italiana ci chiede di registrare i documenti di tutti gli ospiti prima dell\'arrivo. Ci vogliono due minuti dal telefono: {link_schedina}\nI dati servono solo per la comunicazione alla Questura e restano protetti. Grazie! {host}',
    istruzioni: 'Ciao {ospite}, ci vediamo domani! Ecco tutto quello che serve:\n📍 Indirizzo: {indirizzo} – {mappa}\n🕒 Arrivo: {ora_checkin}\n🔑 Come entrare: {chiavi}\n📶 Wifi: {wifi_nome} – password {wifi_password}\n🚗 Parcheggio: {parcheggio}\n💶 Imposta di soggiorno: {tassa}\nPer qualsiasi problema chiamami al {telefono}. Buon viaggio! {host}',
    recensione: 'Ciao {ospite}, grazie di essere stato/a da noi a {struttura}! Spero che il soggiorno ti sia piaciuto.\nSe hai un minuto, una recensione ci aiuta tantissimo: {link_recensione}\nE se c\'è qualcosa che potevamo fare meglio, scrivimelo pure qui. A presto! {host}',
    promemoria: 'Ciao {ospite}, manca solo la registrazione dei documenti: {link_schedina}. Senza, non possiamo darti le istruzioni per entrare. Grazie! {host}'
  },
  en: {
    benvenuto: 'Hi {ospite}, thank you for choosing {struttura}! Your booking is confirmed: arrival {arrivo} ({ora_checkin}), departure {partenza} ({ora_checkout}).\nA few days before, I\'ll send you a link to register your ID, as required by Italian law, and the day before, all the instructions to get in.\nIf you need anything, just write here. See you soon, {host}',
    schedina: 'Hi {ospite}, your stay at {struttura} is coming up!\nItalian law requires us to register the ID documents of all guests before arrival. It takes two minutes from your phone: {link_schedina}\nYour data is only used for the mandatory report to the police and is kept safe. Thank you! {host}',
    istruzioni: 'Hi {ospite}, see you tomorrow! Here is everything you need:\n📍 Address: {indirizzo} – {mappa}\n🕒 Check-in: {ora_checkin}\n🔑 How to get in: {chiavi}\n📶 Wi-Fi: {wifi_nome} – password {wifi_password}\n🚗 Parking: {parcheggio}\n💶 Tourist tax: {tassa}\nIf anything goes wrong, call me at {telefono}. Safe travels! {host}',
    recensione: 'Hi {ospite}, thank you for staying with us at {struttura}! I hope you enjoyed it.\nIf you have a minute, a review helps us a lot: {link_recensione}\nAnd if there\'s anything we could do better, please tell me here. Hope to see you again! {host}',
    promemoria: 'Hi {ospite}, the only thing missing is your ID registration: {link_schedina}. We need it before we can send you the check-in instructions. Thank you! {host}'
  },
  fr: {
    benvenuto: 'Bonjour {ospite}, merci d\'avoir choisi {struttura} ! Votre réservation est confirmée : arrivée le {arrivo} ({ora_checkin}), départ le {partenza} ({ora_checkout}).\nQuelques jours avant, je vous enverrai un lien pour enregistrer vos pièces d\'identité, comme l\'exige la loi italienne, et la veille toutes les instructions pour entrer.\nPour toute question, écrivez-moi ici. À bientôt, {host}',
    schedina: 'Bonjour {ospite}, votre séjour à {struttura} approche !\nLa loi italienne nous demande d\'enregistrer les pièces d\'identité de tous les voyageurs avant leur arrivée. Cela prend deux minutes depuis votre téléphone : {link_schedina}\nVos données servent uniquement à la déclaration obligatoire à la police et restent protégées. Merci ! {host}',
    istruzioni: 'Bonjour {ospite}, à demain ! Voici tout ce qu\'il vous faut :\n📍 Adresse : {indirizzo} – {mappa}\n🕒 Arrivée : {ora_checkin}\n🔑 Pour entrer : {chiavi}\n📶 Wi-Fi : {wifi_nome} – mot de passe {wifi_password}\n🚗 Parking : {parcheggio}\n💶 Taxe de séjour : {tassa}\nEn cas de problème, appelez-moi au {telefono}. Bon voyage ! {host}',
    recensione: 'Bonjour {ospite}, merci d\'avoir séjourné chez nous à {struttura} ! J\'espère que tout vous a plu.\nSi vous avez une minute, un avis nous aide énormément : {link_recensione}\nEt s\'il y a quelque chose que nous pourrions améliorer, dites-le-moi ici. À bientôt ! {host}',
    promemoria: 'Bonjour {ospite}, il ne manque que l\'enregistrement de vos pièces d\'identité : {link_schedina}. Nous en avons besoin pour vous envoyer les instructions d\'arrivée. Merci ! {host}'
  },
  de: {
    benvenuto: 'Hallo {ospite}, vielen Dank, dass Sie sich für {struttura} entschieden haben! Ihre Buchung ist bestätigt: Anreise {arrivo} ({ora_checkin}), Abreise {partenza} ({ora_checkout}).\nEinige Tage vorher schicke ich Ihnen einen Link, um Ihre Ausweisdaten zu registrieren, wie es das italienische Gesetz verlangt, und am Vortag alle Infos zum Einchecken.\nBei Fragen schreiben Sie mir einfach hier. Bis bald, {host}',
    schedina: 'Hallo {ospite}, Ihr Aufenthalt in {struttura} rückt näher!\nDas italienische Gesetz verpflichtet uns, die Ausweise aller Gäste vor der Anreise zu registrieren. Das dauert zwei Minuten am Handy: {link_schedina}\nIhre Daten werden nur für die Pflichtmeldung an die Polizei verwendet und bleiben geschützt. Danke! {host}',
    istruzioni: 'Hallo {ospite}, bis morgen! Hier ist alles, was Sie brauchen:\n📍 Adresse: {indirizzo} – {mappa}\n🕒 Check-in: {ora_checkin}\n🔑 So kommen Sie hinein: {chiavi}\n📶 WLAN: {wifi_nome} – Passwort {wifi_password}\n🚗 Parken: {parcheggio}\n💶 Kurtaxe: {tassa}\nBei Problemen rufen Sie mich an: {telefono}. Gute Reise! {host}',
    recensione: 'Hallo {ospite}, vielen Dank für Ihren Aufenthalt in {struttura}! Ich hoffe, es hat Ihnen gefallen.\nWenn Sie eine Minute Zeit haben, hilft uns eine Bewertung sehr: {link_recensione}\nUnd wenn wir etwas besser machen können, schreiben Sie es mir gern hier. Bis zum nächsten Mal! {host}',
    promemoria: 'Hallo {ospite}, es fehlt nur noch die Registrierung Ihrer Ausweise: {link_schedina}. Erst danach können wir Ihnen die Infos zum Einchecken schicken. Danke! {host}'
  },
  es: {
    benvenuto: 'Hola {ospite}, ¡gracias por elegir {struttura}! Tu reserva está confirmada: llegada el {arrivo} ({ora_checkin}), salida el {partenza} ({ora_checkout}).\nUnos días antes te enviaré un enlace para registrar tus documentos, como exige la ley italiana, y el día anterior todas las instrucciones para entrar.\nPara cualquier cosa, escríbeme aquí. ¡Hasta pronto! {host}',
    schedina: 'Hola {ospite}, ¡ya falta poco para tu estancia en {struttura}!\nLa ley italiana nos obliga a registrar los documentos de todos los huéspedes antes de su llegada. Son dos minutos desde el móvil: {link_schedina}\nTus datos solo se usan para la comunicación obligatoria a la policía y están protegidos. ¡Gracias! {host}',
    istruzioni: 'Hola {ospite}, ¡nos vemos mañana! Aquí tienes todo lo necesario:\n📍 Dirección: {indirizzo} – {mappa}\n🕒 Llegada: {ora_checkin}\n🔑 Cómo entrar: {chiavi}\n📶 Wifi: {wifi_nome} – contraseña {wifi_password}\n🚗 Aparcamiento: {parcheggio}\n💶 Tasa turística: {tassa}\nSi hay cualquier problema, llámame al {telefono}. ¡Buen viaje! {host}',
    recensione: 'Hola {ospite}, ¡gracias por alojarte con nosotros en {struttura}! Espero que lo hayas disfrutado.\nSi tienes un minuto, una reseña nos ayuda muchísimo: {link_recensione}\nY si hay algo que podamos mejorar, cuéntamelo aquí. ¡Hasta la próxima! {host}',
    promemoria: 'Hola {ospite}, solo falta el registro de tus documentos: {link_schedina}. Lo necesitamos para poder enviarte las instrucciones de llegada. ¡Gracias! {host}'
  }
}

// la tassa scritta nella lingua dell'ospite, dalle regole del Comune (Incassi)
const TASSA = {
  it: (e, eta) => `${e} € a persona a notte${eta ? `, esenti i minori di ${eta} anni` : ''}, da pagare all'arrivo`,
  en: (e, eta) => `€${e} per person per night${eta ? ` (under ${eta}s free)` : ''}, paid on arrival`,
  fr: (e, eta) => `${e} € par personne et par nuit${eta ? ` (gratuit pour les moins de ${eta} ans)` : ''}, à régler à l'arrivée`,
  de: (e, eta) => `${e} € pro Person und Nacht${eta ? ` (Kinder unter ${eta} Jahren frei)` : ''}, zahlbar bei Anreise`,
  es: (e, eta) => `${e} € por persona y noche${eta ? ` (exentos los menores de ${eta} años)` : ''}, a pagar a la llegada`
}

const piu = (iso, n) => { const d = new Date(iso + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10) }
const chiaveComune = s => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase().replace(/\s+/g, ' ').trim()

// la lingua dell'ospite: quella scritta sulla prenotazione, se no inglese (cervello: «se manca, inglese»)
export function linguaDi (a) {
  const l = String(a?.lingua ?? '').trim().toLowerCase()
  if (LINGUE[l.slice(0, 2)] && (l.length === 2 || /^[a-z]{2}[-_]/.test(l))) return l.slice(0, 2)
  return ALIAS[l.normalize('NFC')] ?? 'en'
}

// il nome da salutare: quello vero se c'è, niente se la prenotazione dice solo «Ospite Airbnb …»
export function nomeDi (a) {
  const n = a?.ospiti?.[0]?.nome
  if (n) return n
  const o = String(a?.ospite ?? '').trim()
  if (!o || /^(ospite|chiuso)\b/i.test(o)) return ''
  return o.replace(/^(famiglia|family|famille|familie|familia)\s+/i, '').split(/\s+/)[0]
}

const dataLingua = (iso, l) => new Date(iso + 'T12:00:00Z').toLocaleDateString(LOCALE[l], { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' })
const euroLingua = (n, l) => new Intl.NumberFormat(LOCALE[l], { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }).format(n)

// le parti del messaggio per una prenotazione
export function valori (DATI, a, { link = '' } = {}) {
  const l = linguaDi(a)
  const al = (DATI?.raccolte?.alloggi ?? []).find(x => x.nome === a.alloggio) ?? {}
  const t = DATI?.bnb?.tassa?.[chiaveComune(al.comune)]
  const struttura = DATI?.cervello?.attivita || al.nome || ''
  return {
    ospite: nomeDi(a), struttura, host: DATI?.bnb?.messaggi?.firma || DATI?.cervello?.sezioni?.recensioni?.firma || '',
    arrivo: dataLingua(a.arrivo, l), partenza: dataLingua(a.partenza, l),
    ora_checkin: al.oraCheckin ?? '', ora_checkout: al.oraCheckout ?? '',
    indirizzo: [al.indirizzo, al.comune].filter(Boolean).join(', '),
    mappa: al.mappa || (al.indirizzo ? 'https://maps.google.com/?q=' + encodeURIComponent([al.indirizzo, al.comune].filter(Boolean).join(' ')).replace(/%20/g, '+') : ''),
    chiavi: al.chiavi ?? '', wifi_nome: al.wifi ?? '', wifi_password: al.wifiPassword ?? '', parcheggio: al.parcheggio ?? '', telefono: al.telefono ?? '',
    link_schedina: link, link_recensione: al.recensione ?? '',
    tassa: Number(t?.euro) > 0 ? TASSA[l](euroLingua(Number(t.euro), l), Number(t.sottoEta) || 0) : ''
  }
}

// riempie il testo: una riga con una parte vuota non si manda (cervello: «Mirion la toglie»); il nome vuoto si toglie e basta
export function compila (testo, v) {
  return String(testo).split('\n').map(riga => {
    riga = riga.replace(/ \{ospite\}/g, v.ospite ? ' ' + v.ospite : '')
    let vuota = false
    const fatta = riga.replace(/\{(\w+)\}/g, (_, k) => { const x = String(v[k] ?? '').trim(); if (!x) vuota = true; return x })
    return vuota ? null : fatta
  }).filter(r => r != null).join('\n').replace(/ – (\n|$)/g, '$1')
}

// le parti che mancano all'alloggio perché le istruzioni siano complete
export function mancaAlloggio (al) {
  return [['oraCheckin', 'l\'ora di arrivo'], ['indirizzo', 'l\'indirizzo'], ['chiavi', 'come si entra'], ['telefono', 'il tuo telefono']].filter(([k]) => !String(al?.[k] ?? '').trim()).map(([, t]) => t)
}

export const testoDi = (DATI, l, tipo) => DATI?.bnb?.messaggi?.testi?.[l]?.[tipo] || TESTI[l][tipo]

// i messaggi da mandare oggi: per ogni prenotazione viva, quelli il cui momento è arrivato e che non sono ancora partiti.
// ora: le ore di oggi (0-23), per le 10 delle istruzioni e le 11 della recensione.
export function daMandare (DATI, oggi, ora = 12) {
  const fuori = []
  const alloggi = DATI?.raccolte?.alloggi ?? []
  for (const a of DATI?.raccolte?.arrivi ?? []) {
    if (!a?.arrivo || !a?.partenza || a.tipo === 'blocco' || a.stato === 'cancellata') continue
    const m = a.messaggi ?? {}
    const ha = k => Boolean(m[k])
    const schedinaFatta = Boolean(a.ospiti?.length) || ['pronta', 'caricata'].includes(a.schedina?.stato)
    const voce = (tipo, entro) => fuori.push({ id: a.id + ':' + tipo, arrivo: a, tipo, lingua: linguaDi(a), entro })
    // 1 benvenuto: per le prenotazioni arrivate negli ultimi 7 giorni, non per quelle che c'erano già quando si è collegato il
    // calendario (il giorno dell'installazione Mirion le legge tutte insieme: niente benvenuto a chi ha prenotato mesi fa)
    const al = alloggi.find(x => x.nome === a.alloggio)
    const collegato = (al?.ical ?? []).map(c => c.aggiunto).filter(Boolean).sort()[0]
    const dopo = (!a.fonte || a.fonte === 'mano') ? true : Boolean(collegato && Date.parse(a.creato) > Date.parse(collegato) + 3600_000)
    const nuova = a.creato && a.creato.slice(0, 10) >= piu(oggi, -7) && dopo
    if (!ha('benvenuto') && nuova && a.arrivo > oggi) voce('benvenuto', a.arrivo)
    // 2 schedina: 3 giorni prima (subito se mancano meno di 3 giorni), se il modulo non l'ha già mandato a mano
    if (!ha('schedina') && !schedinaFatta && !a.modulo?.mandato && a.arrivo >= oggi && a.arrivo <= piu(oggi, 3)) voce('schedina', a.arrivo)
    // promemoria: il giorno prima (o il giorno stesso) se la schedina manca ancora e il link era partito
    if (!ha('promemoria') && !schedinaFatta && (ha('schedina') || a.modulo?.mandato) && a.arrivo >= oggi && a.arrivo <= piu(oggi, 1)) voce('promemoria', a.arrivo)
    // 3 istruzioni: il giorno prima dalle 10 (o il giorno stesso), solo con la schedina fatta
    if (!ha('istruzioni') && schedinaFatta && (a.arrivo === oggi || (a.arrivo === piu(oggi, 1) && ora >= 10))) voce('istruzioni', a.arrivo)
    // 4 recensione: il giorno dopo la partenza dalle 11, fino a 5 giorni dopo
    if (!ha('recensione') && a.partenza < oggi && (a.partenza < piu(oggi, -1) || ora >= 11) && a.partenza >= piu(oggi, -5)) voce('recensione', a.partenza)
  }
  const ordine = { istruzioni: 0, promemoria: 1, schedina: 2, benvenuto: 3, recensione: 4 }
  return fuori.sort((p, q) => p.entro.localeCompare(q.entro) || ordine[p.tipo] - ordine[q.tipo])
}

// il testo pronto di un messaggio
export function messaggio (DATI, voce, { link = '', lingua } = {}) {
  const l = lingua ?? voce.lingua
  const a = { ...voce.arrivo, lingua: l }
  return compila(testoDi(DATI, l, voce.tipo), valori(DATI, a, { link }))
}

// la riga per Telegram: cosa c'è da mandare oggi
export function riepilogo (lista, nomi = TIPI) {
  if (!lista.length) return 'Oggi nessun messaggio da mandare agli ospiti.'
  return 'Messaggi agli ospiti da mandare oggi:\n' + lista.map((v, i) => `${i + 1}. ${nomi[v.tipo].nome} a ${v.arrivo.ospite} (${v.arrivo.alloggio}, ${LINGUE[v.lingua]})`).join('\n')
}
