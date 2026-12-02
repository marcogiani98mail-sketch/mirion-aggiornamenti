// Mirion Pulizie: la logica senza pagina (si prova con node: pulizie/prova/logica.prova.mjs).
// Marco, 2-12-2026: «sviluppala», l'app vera per chi fa pulizie e check-in per più host di affitti brevi.
// Qui: le date, la lettura dei calendari iCal (Airbnb, Booking, Smoobu…), il giro del giorno, i conti per host, le ore, la biancheria
// e i messaggi già scritti. Niente parte da solo: i messaggi sono testi pronti che la persona manda (regola 5 del cervello).

// ---------- date (sempre «AAAA-MM-GG» del posto, mai UTC) ----------
export const due = n => String(n).padStart(2, '0')
export const giorno = (d = new Date()) => `${d.getFullYear()}-${due(d.getMonth() + 1)}-${due(d.getDate())}`
export const daGiorno = s => { const [a, m, g] = s.split('-').map(Number); return new Date(a, m - 1, g, 12) }
export const piuGiorni = (s, n) => { const d = daGiorno(s); d.setDate(d.getDate() + n); return giorno(d) }
export const traGiorni = (a, b) => Math.round((daGiorno(b) - daGiorno(a)) / 86400000)
export const mese = s => s.slice(0, 7)
export const minuti = ora => { if (!ora) return null; const [h, m] = ora.split(':').map(Number); return h * 60 + (m || 0) }
export const ora = min => `${due(Math.floor(min / 60) % 24)}:${due(min % 60)}`
const GIORNI = ['domenica', 'lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato']
const MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre']
export const nomeGiorno = s => GIORNI[daGiorno(s).getDay()]
export const nomeMese = m => { const [a, n] = m.split('-').map(Number); return `${MESI[n - 1]} ${a}` }
export const dataBreve = s => { const d = daGiorno(s); return `${GIORNI[d.getDay()].slice(0, 3)} ${d.getDate()} ${MESI[d.getMonth()].slice(0, 3)}` }
export const dataLunga = s => { const d = daGiorno(s); return `${GIORNI[d.getDay()]} ${d.getDate()} ${MESI[d.getMonth()]}` }
export const euro = n => (Math.round(n * 100) / 100).toLocaleString('it-IT', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }) + ' €'
export const durata = min => min >= 60 ? `${Math.floor(min / 60)} h${min % 60 ? ' ' + due(min % 60) : ''}` : `${min} min`

// ---------- i calendari iCal ----------
// Il file .ics che danno Airbnb, Booking, Vrbo, Smoobu, Krossbooking, Octorate: si legge solo quando un alloggio è occupato.
// Airbnb segna «Reserved» le prenotazioni e «Airbnb (Not available)» i giorni chiusi a mano: questi ultimi non sono ospiti.
export function leggiIcal (testo) {
  const righe = String(testo).replace(/\r\n[ \t]/g, '').replace(/\n[ \t]/g, '').split(/\r?\n/)
  const eventi = []
  let e = null
  for (const r of righe) {
    if (r === 'BEGIN:VEVENT') { e = {}; continue }
    if (r === 'END:VEVENT') { if (e) eventi.push(e); e = null; continue }
    if (!e) continue
    const i = r.indexOf(':'); if (i < 0) continue
    const chiave = r.slice(0, i).split(';')[0].toUpperCase(), valore = r.slice(i + 1)
    e[chiave] = valore.replace(/\\n/gi, '\n').replace(/\\([,;\\])/g, '$1')
  }
  const data = v => { const m = /^(\d{4})(\d{2})(\d{2})/.exec(v ?? ''); return m ? `${m[1]}-${m[2]}-${m[3]}` : null }
  return eventi.map(e => {
    const arrivo = data(e.DTSTART), partenza = data(e.DTEND) ?? (arrivo && piuGiorni(arrivo, 1))
    const titolo = (e.SUMMARY ?? '').trim()
    const chiuso = /\(not available\)|^blocked|non disponibile|^closed$/i.test(titolo) && !/reserved/i.test(titolo)
    const ospiti = /(\d+)\s*(ospiti|guests|adults|adulti|persone)/i.exec(e.DESCRIPTION ?? '')
    return { uid: e.UID ?? `${arrivo}-${titolo}`, arrivo, partenza, titolo, chiuso, ospiti: ospiti ? Number(ospiti[1]) : null, nota: (e.DESCRIPTION ?? '').slice(0, 300) }
  }).filter(x => x.arrivo && x.partenza && x.partenza > x.arrivo)
}

// Da dove viene il calendario, dal suo indirizzo (solo per scriverlo: il calendario si legge uguale)
export function fonteDa (url = '') {
  const u = url.toLowerCase()
  for (const [k, n] of [['airbnb', 'Airbnb'], ['booking.com', 'Booking'], ['smoobu', 'Smoobu'], ['krossbooking', 'Krossbooking'], ['octorate', 'Octorate'], ['vrbo', 'Vrbo'], ['google', 'Google Calendar'], ['/bnb/cal/', 'Mirion']]) if (u.includes(k)) return n
  return 'Calendario'
}

// Le prenotazioni nuove di un alloggio prese dal calendario, al posto delle vecchie della stessa fonte. Dice cosa è cambiato,
// così chi pulisce vede «spostata» quando l'host allunga o accorcia un soggiorno.
export function unisciCalendario (prenotazioni, alloggioId, fonte, eventi, oggi = giorno()) {
  const vecchie = prenotazioni.filter(p => p.alloggioId === alloggioId && p.fonte === fonte)
  const altre = prenotazioni.filter(p => !(p.alloggioId === alloggioId && p.fonte === fonte))
  const nuove = eventi.filter(e => !e.chiuso && e.partenza >= oggi).map(e => {
    const prima = vecchie.find(v => v.uid === e.uid)
    return { ...(prima ?? {}), id: prima?.id ?? `${alloggioId}-${e.uid}`.replace(/[^\w-]/g, '').slice(0, 60), uid: e.uid, alloggioId, fonte, arrivo: e.arrivo, partenza: e.partenza, ospiti: prima?.ospiti ?? e.ospiti, nome: prima?.nome ?? (e.titolo && !/reserved|closed|not available/i.test(e.titolo) ? e.titolo : '') }
  })
  const cambi = []
  for (const n of nuove) {
    const v = vecchie.find(x => x.uid === n.uid)
    if (!v) cambi.push({ tipo: 'nuova', alloggioId, testo: `Nuova prenotazione ${dataBreve(n.arrivo)} → ${dataBreve(n.partenza)}`, partenza: n.partenza })
    else if (v.partenza !== n.partenza) cambi.push({ tipo: 'spostata', alloggioId, testo: `La partenza passa da ${dataBreve(v.partenza)} a ${dataBreve(n.partenza)}: la pulizia si sposta`, partenza: n.partenza, prima: v.partenza })
    else if (v.arrivo !== n.arrivo) cambi.push({ tipo: 'spostata', alloggioId, testo: `L'arrivo passa da ${dataBreve(v.arrivo)} a ${dataBreve(n.arrivo)}`, partenza: n.partenza })
  }
  for (const v of vecchie) if (v.partenza >= oggi && !nuove.some(n => n.uid === v.uid)) cambi.push({ tipo: 'tolta', alloggioId, testo: `Cancellata la prenotazione ${dataBreve(v.arrivo)} → ${dataBreve(v.partenza)}: niente pulizia quel giorno`, partenza: v.partenza })
  // quelle già passate restano (servono per i conti del mese)
  const passate = vecchie.filter(v => v.partenza < oggi)
  return { prenotazioni: [...altre, ...passate, ...nuove], cambi }
}

// ---------- il giro del giorno ----------
// Per ogni alloggio: se qualcuno parte, c'è un cambio completo dal check-out; se nello stesso giorno arriva qualcun altro
// è «di corsa» (va finito prima del check-in). Se l'host ha chiesto il check-in di persona, c'è anche quello, all'ora d'arrivo.
export function lavoriDelGiorno (S, data) {
  const lavori = []
  for (const a of S.alloggi) {
    const pren = S.prenotazioni.filter(p => p.alloggioId === a.id)
    const parte = pren.find(p => p.partenza === data)
    const arriva = pren.find(p => p.arrivo === data)
    const host = S.host.find(h => h.id === a.hostId)
    if (parte) {
      const prossimo = pren.filter(p => p.arrivo >= data).sort((x, y) => x.arrivo.localeCompare(y.arrivo))[0]
      const id = `pulizia:${a.id}:${data}`
      const st = S.lavori[id] ?? {}
      const da = minuti(a.orari?.checkout ?? '10:00') + 15
      // entro quando arriva l'ospite: l'ora che ha detto, se c'è; se no l'ora del check-in dell'alloggio
      const entro = arriva ? Math.max(minuti(arriva.oraArrivo ?? a.orari?.checkin ?? '15:00'), minuti(a.orari?.checkin ?? '15:00')) - 15 : null
      lavori.push({ id, tipo: 'pulizia', data, alloggio: a, host, parte, arriva: arriva ?? null, prossimo: prossimo ?? null, daMin: st.ora ? minuti(st.ora) : da, entroMin: entro, diCorsa: Boolean(arriva), persona: st.persona ?? a.persona ?? null, stato: st.stato ?? 'da fare', st })
    }
    if (arriva && (arriva.diPersona ?? a.checkinDiPersona)) {
      const id = `checkin:${a.id}:${data}`
      const st = S.lavori[id] ?? {}
      lavori.push({ id, tipo: 'checkin', data, alloggio: a, host, arriva, daMin: minuti(st.ora ?? arriva.oraArrivo ?? a.orari?.checkin ?? '15:00'), entroMin: null, persona: st.persona ?? a.persona ?? null, stato: st.stato ?? 'da fare', st })
    }
  }
  // il giro: prima l'ora, a parità di ora prima quelle di corsa, poi la zona (così non si torna indietro)
  return lavori.sort((x, y) => x.daMin - y.daMin || Number(y.diCorsa ?? 0) - Number(x.diCorsa ?? 0) || (x.alloggio.zona ?? '').localeCompare(y.alloggio.zona ?? ''))
}

// Ogni persona in ordine, con l'ora calcolata. Quello già fatto o iniziato sta all'ora vera; il resto si fa prima quello che scade
// prima (i check-in sono appuntamenti fissi), e chi finisce un alloggio va al prossimo (durata + 15 minuti di strada).
const oraVera = iso => { const d = new Date(iso); return d.getHours() * 60 + d.getMinutes() }
export function giroPerPersona (lavori, persone) {
  return persone.map(p => {
    const suoi = lavori.filter(l => l.persona === p.id)
    const iniziati = suoi.filter(l => l.st?.inizio && (l.stato === 'fatto' || l.stato === 'in corso')).sort((x, y) => x.st.inizio.localeCompare(y.st.inizio))
    const scadenza = l => l.tipo === 'checkin' ? l.daMin : (l.entroMin ?? 18 * 60) // senza arrivi: entro sera
    const resto = suoi.filter(l => !iniziati.includes(l)).sort((x, y) => scadenza(x) - scadenza(y) || x.daMin - y.daMin)
    // si mettono prima le cose a ora fissa (già fatte, in corso, check-in), poi ogni pulizia nel primo buco libero dopo il check-out
    const giro = [], occupato = []
    const metti = (l, inizio, fine, tardi) => { giro.push({ ...l, inizioMin: inizio, fineMin: fine, tardi }); occupato.push([inizio, fine + 15]) }
    for (const l of iniziati) {
      const inizio = oraVera(l.st.inizio), quanto = l.tipo === 'pulizia' ? (l.alloggio.durata ?? 90) : 30
      metti(l, inizio, l.st.fine ? oraVera(l.st.fine) : inizio + quanto, false)
    }
    for (const l of resto.filter(l => l.tipo === 'checkin')) {
      const tardi = occupato.some(([a, b]) => l.daMin < b && l.daMin + 30 > a)
      metti(l, l.daMin, l.daMin + 30, tardi)
    }
    for (const l of resto.filter(l => l.tipo === 'pulizia')) {
      const quanto = l.alloggio.durata ?? 90
      let inizio = l.daMin, spostato = true
      while (spostato) { spostato = false; for (const [a, b] of occupato) if (inizio < b && inizio + quanto + 15 > a) { inizio = b; spostato = true } }
      metti(l, inizio, inizio + quanto, l.entroMin != null && inizio + quanto > l.entroMin)
    }
    giro.sort((x, y) => x.inizioMin - y.inizioMin)
    return { persona: p, lavori: giro, finisce: giro.length ? Math.max(...giro.map(l => l.fineMin)) : null }
  })
}

// ---------- la biancheria ----------
// Un cambio completo usa un set per ogni letto (lenzuola) e un set di asciugamani per ogni posto letto.
export function biancheriaPer (a) {
  const l = a.letti ?? {}
  return { matrimoniale: l.matrimoniali ?? 0, singolo: l.singoli ?? 0, asciugamani: (l.matrimoniali ?? 0) * 2 + (l.singoli ?? 0) }
}
export const NOMI_BIANCHERIA = { matrimoniale: 'Set matrimoniali', singolo: 'Set singoli', asciugamani: 'Set di asciugamani' }

// ---------- i conti per host ----------
// Un mese di lavoro per un host: le pulizie fatte (quelle dei giorni passati contano come fatte, se non sono state segnate
// «saltata»), i check-in di persona, la biancheria se la fornite voi, gli extra segnati a mano. Le ore sono quelle registrate.
export function contoHost (S, hostId, m, oggi = giorno()) {
  const host = S.host.find(h => h.id === hostId)
  const alloggi = S.alloggi.filter(a => a.hostId === hostId)
  const righe = [], ore = { min: 0, stimate: 0 }
  let pulizie = 0, checkin = 0, set = 0, inProgramma = 0
  const [a, n] = m.split('-').map(Number)
  const ultimo = new Date(a, n, 0).getDate()
  for (let g = 1; g <= ultimo; g++) {
    const d = `${m}-${due(g)}`
    for (const l of lavoriDelGiorno({ ...S, alloggi }, d)) {
      const fatta = l.stato === 'fatto' || (d < oggi && l.stato !== 'saltata')
      if (!fatta) { if (l.stato !== 'saltata') inProgramma++; continue }
      if (l.tipo === 'pulizia') {
        pulizie++
        const prezzo = l.alloggio.tariffa ?? host?.tariffe?.pulizia ?? 0
        righe.push({ data: d, cosa: `Pulizia ${l.alloggio.nome}`, importo: prezzo })
        if (host?.tariffe?.biancheria) { const b = biancheriaPer(l.alloggio); set += b.matrimoniale + b.singolo }
      } else {
        checkin++
        righe.push({ data: d, cosa: `Check-in di persona ${l.alloggio.nome}`, importo: host?.tariffe?.checkin ?? 0 })
      }
      if (l.st.inizio && l.st.fine) ore.min += Math.max(0, (new Date(l.st.fine) - new Date(l.st.inizio)) / 60000)
      else ore.stimate += l.tipo === 'pulizia' ? (l.alloggio.durata ?? 90) : 30
    }
  }
  if (set) righe.push({ data: `${m}-${due(ultimo)}`, cosa: `Biancheria: ${set} set lavati e stirati`, importo: set * host.tariffe.biancheria })
  for (const x of (S.extra ?? []).filter(x => x.hostId === hostId && mese(x.data) === m)) righe.push({ data: x.data, cosa: x.cosa, importo: Number(x.importo) || 0, extra: x.id })
  righe.sort((x, y) => x.data.localeCompare(y.data))
  const totale = righe.reduce((s, r) => s + r.importo, 0)
  return { host, mese: m, righe, pulizie, checkin, set, inProgramma, totale, ore: { registrate: Math.round(ore.min), stimate: Math.round(ore.stimate) } }
}

// ---------- i messaggi già scritti ----------
const BENVENUTO = {
  it: (o, p, ditta, oraA, ind) => `Buongiorno ${o}, sono ${p} di ${ditta}. Vi aspetto alle ${oraA} in ${ind} per consegnarvi le chiavi. Se arrivate prima o dopo, scrivetemi qui. A presto!`,
  en: (o, p, ditta, oraA, ind) => `Hello ${o}, this is ${p} from ${ditta}. I'll meet you at ${oraA} at ${ind} to hand over the keys. If you arrive earlier or later, just message me here. See you soon!`,
  de: (o, p, ditta, oraA, ind) => `Guten Tag ${o}, hier ist ${p} von ${ditta}. Ich erwarte Sie um ${oraA} in ${ind}, um Ihnen die Schlüssel zu übergeben. Wenn Sie früher oder später ankommen, schreiben Sie mir bitte hier. Bis bald!`,
  fr: (o, p, ditta, oraA, ind) => `Bonjour ${o}, je suis ${p} de ${ditta}. Je vous attends à ${oraA} au ${ind} pour vous remettre les clés. Si vous arrivez plus tôt ou plus tard, écrivez-moi ici. À bientôt !`,
  es: (o, p, ditta, oraA, ind) => `Hola ${o}, soy ${p} de ${ditta}. Les espero a las ${oraA} en ${ind} para entregarles las llaves. Si llegan antes o después, escríbanme aquí. ¡Hasta pronto!`
}
export const LINGUE = { it: 'Italiano', en: 'Inglese', de: 'Tedesco', fr: 'Francese', es: 'Spagnolo' }
export function messaggioOspite (S, l) {
  const p = S.persone.find(x => x.id === l.persona)?.nome ?? S.ditta.nome
  const f = BENVENUTO[l.arriva.lingua] ?? BENVENUTO.it
  return f(l.arriva.nome?.split(' ')[0] || '', p, S.ditta.nome, ora(l.daMin), l.alloggio.indirizzo || l.alloggio.nome)
}
export function messaggioFatto (S, l) {
  const chi = S.persone.find(x => x.id === l.persona)?.nome ?? S.ditta.nome
  const manca = (l.st.mancano ?? []).length ? ` Manca: ${l.st.mancano.join(', ')}.` : ''
  const foto = l.st.foto?.length ? ` Le foto sono ${l.st.foto.length}.` : ''
  return `${l.alloggio.nome} è pronto (${dataBreve(l.data)}${l.st.fine ? ', alle ' + new Date(l.st.fine).toTimeString().slice(0, 5) : ''}). Ha pulito ${chi}.${manca}${foto}`
}
export function messaggioGuasto (S, g) {
  const a = S.alloggi.find(x => x.id === g.alloggioId)
  return `Ciao, sono ${S.persone.find(p => p.id === g.persona)?.nome ?? S.ditta.nome} di ${S.ditta.nome}. In ${a?.nome ?? 'alloggio'}: ${g.testo.charAt(0).toLowerCase() + g.testo.slice(1).replace(/\.$/, '')}.${g.urgente ? ' È urgente: arriva qualcuno a breve.' : ''}${g.foto ? ' Ti mando la foto qui sotto.' : ''}`
}
export function testoConto (S, c) {
  const r = c.righe.map(x => `${dataBreve(x.data)}  ${x.cosa}  ${euro(x.importo)}`).join('\n')
  return `${S.ditta.nome} · conto di ${nomeMese(c.mese)} per ${c.host.nome}\n\n${r}\n\nTotale: ${euro(c.totale)}\n(${c.pulizie} pulizie, ${c.checkin} check-in di persona)`
}
// Il link di WhatsApp con il testo già scritto: si apre WhatsApp, la persona lo manda (niente parte da solo)
export function linkWhatsApp (telefono, testo) {
  const n = String(telefono ?? '').replace(/[^\d+]/g, '').replace(/^\+/, '').replace(/^(3\d{8,9})$/, '39$1')
  return `https://wa.me/${n}?text=${encodeURIComponent(testo)}` // senza numero WhatsApp chiede a chi mandarlo
}
