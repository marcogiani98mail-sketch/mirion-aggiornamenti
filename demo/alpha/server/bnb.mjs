// Mirion per B&B, affittacamere, case vacanza e Airbnb: il prodotto vero (Marco, 2-12-2026: «procediamo con le affittacamere…
// intendo col progetto»). Pezzo 1: i calendari. Mirion si mette SOPRA quello che l'host usa già: legge i link iCal che Airbnb, Booking
// e gli altri portali danno per ogni alloggio, mette tutte le prenotazioni in un calendario solo, avvisa delle doppie prenotazioni e dà
// un link iCal suo da incollare nei portali, così una notte presa su Booking si chiude anche su Airbnb.
// Qui c'è solo la logica, senza rete: chi la usa passa `scarica(url) → testo` (nel server il fetch, nelle prove un finto).
//
// Dove stanno i dati: nel documento del cliente («dati:<id>», lo stesso di task e calendario), nelle raccolte del settore B&B:
//   raccolte.alloggi[] = { id, nome, posti, indirizzo, wifi, cin, comune, ical: [{ fonte, url }] }
//   raccolte.arrivi[]  = { id, ospite, alloggio (nome), arrivo, partenza, persone, lingua,
//                          fonte, chiave, codice, tipo: 'prenotazione'|'blocco', stato: 'confermata'|'cancellata', visto }
// Le prenotazioni scritte a mano (senza «chiave») Mirion non le tocca mai.

export const FONTI = {
  airbnb: { nome: 'Airbnb', host: /(^|\.)airbnb\.[a-z.]+$/ },
  booking: { nome: 'Booking', host: /(^|\.)booking\.com$/ },
  vrbo: { nome: 'Vrbo', host: /(^|\.)(vrbo|homeaway|abritel|fewo-direkt)\.[a-z.]+$/ },
  smoobu: { nome: 'Smoobu', host: /(^|\.)smoobu\.com$/ },
  google: { nome: 'Google Calendar', host: /(^|\.)google\.com$/ },
  altro: { nome: 'Altro calendario', host: /./ }
}
export const fonteDaUrl = url => { try { const h = new URL(url).hostname; return Object.entries(FONTI).find(([k, f]) => k !== 'altro' && f.host.test(h))?.[0] ?? 'altro' } catch { return 'altro' } }

// un link di calendario si accetta solo se è https verso un nome vero (niente indirizzi IP, niente localhost né porte strane):
// il server lo scarica, e non deve poter essere usato per guardare dentro reti private
export function urlBuono (u) {
  let x; try { x = new URL(String(u ?? '').trim()) } catch { return null }
  if (x.protocol !== 'https:' || x.username || x.password || (x.port && x.port !== '443')) return null
  const h = x.hostname.toLowerCase()
  if (!h.includes('.') || h.endsWith('.local') || h.endsWith('.internal') || h === 'localhost' || /^[\d.]+$/.test(h) || h.includes(':') || h.startsWith('[')) return null
  if (x.href.length > 2000) return null
  return x.href
}

// ── leggere un iCal ──────────────────────────────────────────────────────────
const giorno = v => { // 20261205 o 20261205T140000Z → 2026-12-05
  const m = /^(\d{4})(\d{2})(\d{2})/.exec(v ?? ''); return m ? `${m[1]}-${m[2]}-${m[3]}` : null
}
const testoIcal = v => String(v ?? '').replace(/\\n/gi, '\n').replace(/\\([,;\\])/g, '$1').trim()
export function leggiIcal (testo) {
  const s = String(testo ?? '')
  if (!/BEGIN:VCALENDAR/i.test(s)) throw new Error('Il link non dà un calendario (manca BEGIN:VCALENDAR).')
  const righe = s.replace(/\r\n?/g, '\n').replace(/\n[ \t]/g, '').split('\n') // le righe lunghe vanno a capo con uno spazio davanti
  const eventi = []; let e = null
  for (const r of righe) {
    if (/^BEGIN:VEVENT$/i.test(r.trim())) { e = {}; continue }
    if (/^END:VEVENT$/i.test(r.trim())) {
      if (e?.inizio) eventi.push({ uid: e.uid || `${e.inizio}-${e.fine}-${e.titolo ?? ''}`, inizio: e.inizio, fine: e.fine && e.fine > e.inizio ? e.fine : piuGiorni(e.inizio, 1), titolo: e.titolo ?? '', descrizione: e.descrizione ?? '', cancellato: e.cancellato ?? false })
      e = null; continue
    }
    if (!e) continue
    const i = r.indexOf(':'); if (i < 0) continue
    const nome = r.slice(0, i).split(';')[0].toUpperCase(), v = r.slice(i + 1)
    if (nome === 'UID') e.uid = v.trim().slice(0, 300)
    else if (nome === 'DTSTART') e.inizio = giorno(v.trim())
    else if (nome === 'DTEND') e.fine = giorno(v.trim())
    else if (nome === 'SUMMARY') e.titolo = testoIcal(v).slice(0, 200)
    else if (nome === 'DESCRIPTION') e.descrizione = testoIcal(v).slice(0, 1000)
    else if (nome === 'STATUS') e.cancellato = /CANCELLED/i.test(v)
  }
  return eventi
}
export const piuGiorni = (iso, n) => { const d = new Date(iso + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10) }
export const notti = (a, p) => Math.round((Date.parse(p + 'T12:00:00Z') - Date.parse(a + 'T12:00:00Z')) / 86400_000)

// cosa vuol dire un evento: i portali non danno il nome dell'ospite nel calendario, solo «Reserved» o «Not available»
export function capisci (ev, fonte) {
  const t = ev.titolo, d = ev.descrizione
  if (fonte === 'airbnb') {
    const codice = /reservations\/details\/([A-Z0-9]+)/i.exec(d)?.[1] ?? null
    if (/not available|non disponibile|blocked/i.test(t) && !codice) return { tipo: 'blocco', ospite: 'Chiuso su Airbnb', codice: null }
    const tel = /Phone Number \(Last 4 Digits\):\s*(\d{4})/i.exec(d)?.[1]
    return { tipo: 'prenotazione', ospite: `Ospite Airbnb${codice ? ' ' + codice : ''}${tel ? ' · tel. …' + tel : ''}`, codice }
  }
  if (fonte === 'booking') return { tipo: 'prenotazione', ospite: 'Ospite Booking', codice: null } // Booking scrive sempre «CLOSED - Not available»
  if (fonte === 'vrbo') {
    if (/^blocked/i.test(t)) return { tipo: 'blocco', ospite: 'Chiuso su Vrbo', codice: null }
    return { tipo: 'prenotazione', ospite: t.replace(/^reserved\s*-\s*/i, '').trim() || 'Ospite Vrbo', codice: null }
  }
  if (/not available|blocked|closed|chiuso|non disponibile/i.test(t)) return { tipo: 'blocco', ospite: `Chiuso su ${FONTI[fonte]?.nome ?? 'un calendario'}`, codice: null }
  return { tipo: 'prenotazione', ospite: t || `Ospite ${FONTI[fonte]?.nome ?? ''}`.trim(), codice: null }
}

// ── mettere un calendario dentro le prenotazioni ─────────────────────────────
// arrivi: le prenotazioni di oggi (non si cambia l'array: torna quello nuovo). Le chiavi sono «fonte:alloggio:uid».
// Una prenotazione futura che dal calendario sparisce diventa «cancellata» (resta, così l'host la vede); quelle passate i portali
// le tolgono da soli dai loro calendari, e qui restano come sono.
export function fondiCalendario (arrivi, eventi, { alloggio, fonte, oggi, ora = new Date().toISOString(), nuovoId }) {
  const fuori = [], nuove = [], cambiate = [], cancellate = []
  const pre = `${fonte}:${alloggio.id}:`
  const mie = new Map(), lista = []
  for (const a of arrivi ?? []) { if (a?.chiave?.startsWith(pre)) mie.set(a.chiave, a); else lista.push(a) }
  const viste = new Set()
  for (const ev of eventi) {
    if (ev.cancellato || ev.fine < oggi) continue // i soggiorni già finiti non servono
    const chiave = pre + ev.uid
    if (viste.has(chiave)) continue
    viste.add(chiave)
    const c = capisci(ev, fonte)
    const prima = mie.get(chiave)
    if (prima) {
      const n = { ...prima, arrivo: ev.inizio, partenza: ev.fine, tipo: c.tipo, codice: c.codice ?? prima.codice ?? null, stato: 'confermata', visto: ora, alloggio: alloggio.nome }
      if (!prima.ospite || /^Ospite |^Chiuso su /.test(prima.ospite)) n.ospite = c.ospite // il nome scritto dall'host resta
      if (prima.arrivo !== n.arrivo || prima.partenza !== n.partenza || prima.stato !== 'confermata') cambiate.push(n)
      fuori.push(n)
    } else {
      const n = { id: nuovoId(), ospite: c.ospite, alloggio: alloggio.nome, arrivo: ev.inizio, partenza: ev.fine, persone: null, lingua: '', fonte, chiave, codice: c.codice, tipo: c.tipo, stato: 'confermata', creato: ora, visto: ora }
      nuove.push(n); fuori.push(n)
    }
  }
  for (const [k, a] of mie) {
    if (viste.has(k)) continue
    if (a.partenza < oggi || a.stato === 'cancellata') { fuori.push(a); continue }
    if (a.tipo === 'blocco') continue // una chiusura tolta dal portale sparisce e basta
    const n = { ...a, stato: 'cancellata', cancellata: ora }
    cancellate.push(n); fuori.push(n)
  }
  return { arrivi: [...lista, ...fuori], nuove: nuove.filter(n => n.tipo !== 'blocco'), cambiate: cambiate.filter(n => n.tipo !== 'blocco'), cancellate }
}

// le doppie prenotazioni: due prenotazioni vere dello stesso alloggio che si accavallano (la partenza di una può essere l'arrivo
// dell'altra). Le chiusure («Not available») non contano: spesso sono proprio la copia di una prenotazione di un altro portale.
export function doppie (arrivi, oggi) {
  const vive = (arrivi ?? []).filter(a => a && a.tipo !== 'blocco' && a.stato !== 'cancellata' && a.arrivo && a.partenza && a.partenza > oggi)
  const per = new Map()
  for (const a of vive) { const k = a.alloggio ?? ''; if (!per.has(k)) per.set(k, []); per.get(k).push(a) }
  const out = []
  for (const [alloggio, l] of per) {
    l.sort((x, y) => x.arrivo.localeCompare(y.arrivo))
    for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length && l[j].arrivo < l[i].partenza; j++) out.push({ alloggio, a: l[i].id, b: l[j].id, dal: l[j].arrivo, al: l[i].partenza < l[j].partenza ? l[i].partenza : l[j].partenza })
  }
  return out
}

// ── il calendario di Mirion, da incollare nei portali ────────────────────────
// Solo «Occupato»: niente nomi né telefoni degli ospiti, perché il link lo leggono i portali (e chiunque lo abbia).
const piega = r => { const out = []; let s = r; while (s.length > 74) { out.push(s.slice(0, 74)); s = ' ' + s.slice(74) } out.push(s); return out.join('\r\n') }
const esc = s => String(s).replace(/[\\;,]/g, '\\$&').replace(/\n/g, '\\n')
// pulizie: il calendario per la ditta delle pulizie (Mirion Pulizie lo legge come quelli dei portali). Un link solo per alloggio al posto
// di quelli di Airbnb e Booking, e in più quante persone arrivano (per la biancheria) e la loro lingua (per il check-in), che i portali
// non danno. Mai nomi, telefoni, documenti o codici della porta: la ditta non ne ha bisogno.
export function scriviIcal ({ alloggio, arrivi, ora = new Date(), pulizie = false }) {
  const stamp = ora.toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '')
  const righe = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Mirion//B&B//IT', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', `X-WR-CALNAME:${esc(alloggio.nome + (pulizie ? ' · pulizie' : '') + ' · Mirion')}`]
  for (const a of (arrivi ?? []).filter(a => a.alloggio === alloggio.nome && a.stato !== 'cancellata' && a.arrivo && a.partenza)) {
    const blocco = a.tipo === 'blocco'
    const persone = Number(a.persone) || a.ospiti?.length || 0
    const nota = pulizie && !blocco ? [persone ? `${persone} ospiti` : null, a.lingua ? `lingua: ${a.lingua}` : null].filter(Boolean).join('\n') : ''
    righe.push('BEGIN:VEVENT', `UID:${esc(a.id)}@mirion`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${a.arrivo.replace(/-/g, '')}`, `DTEND;VALUE=DATE:${a.partenza.replace(/-/g, '')}`,
      `SUMMARY:${pulizie ? (blocco ? 'Non disponibile' : 'Prenotato') : 'Occupato'}`, ...(nota ? [`DESCRIPTION:${esc(nota)}`] : []), 'TRANSP:OPAQUE', 'END:VEVENT')
  }
  righe.push('END:VCALENDAR')
  return righe.map(piega).join('\r\n') + '\r\n'
}

// ── il pezzo di server ───────────────────────────────────────────────────────
// sincronizza: legge tutti i calendari collegati degli alloggi di un cliente e li mette nelle sue prenotazioni.
// Torna il documento nuovo (o null se non cambia niente) e il resoconto da mostrare all'host.
export async function sincronizza (dati, { scarica, oggi, ora, nuovoId }) {
  const d = structuredClone(dati ?? {})
  d.raccolte ??= {}; d.raccolte.arrivi ??= []
  const alloggi = (d.raccolte.alloggi ?? []).filter(a => a && Array.isArray(a.ical) && a.ical.length)
  const res = { calendari: 0, nuove: [], cambiate: [], cancellate: [], errori: [] }
  for (const al of alloggi) {
    for (const c of al.ical) {
      const url = urlBuono(c?.url); const fonte = FONTI[c?.fonte] ? c.fonte : fonteDaUrl(url)
      if (!url) { res.errori.push({ alloggio: al.nome, fonte, errore: 'Il link non è valido: deve iniziare con https://' }); continue }
      let eventi
      try { eventi = leggiIcal(await scarica(url)) } catch (e) { res.errori.push({ alloggio: al.nome, fonte, errore: e?.message || 'Il calendario non risponde.' }); c.errore = e?.message || 'non risponde'; continue }
      res.calendari++
      const f = fondiCalendario(d.raccolte.arrivi, eventi, { alloggio: al, fonte, oggi, ora, nuovoId })
      d.raccolte.arrivi = f.arrivi
      res.nuove.push(...f.nuove); res.cambiate.push(...f.cambiate); res.cancellate.push(...f.cancellate)
      c.letto = ora; delete c.errore
    }
  }
  d.bnb = { ...(d.bnb ?? {}), sincronizzato: ora, doppie: doppie(d.raccolte.arrivi, oggi) }
  return { dati: d, resoconto: { ...res, doppie: d.bnb.doppie } }
}

// lo scaricatore vero (fetch): niente redirect verso indirizzi non buoni, al massimo 2 MB, 15 secondi
export function scaricatore (fetchFn = globalThis.fetch) {
  return async function scarica (url) {
    let u = urlBuono(url)
    for (let salti = 0; salti < 4; salti++) {
      if (!u) throw new Error('Il calendario rimanda a un indirizzo non valido.')
      const r = await fetchFn(u, { redirect: 'manual', signal: AbortSignal.timeout(15_000), headers: { accept: 'text/calendar, text/plain;q=0.8, */*;q=0.1', 'user-agent': 'Mirion-calendario/1.0' } })
      if (r.status >= 300 && r.status < 400) { u = urlBuono(new URL(r.headers.get('location') ?? '', u).href); continue }
      if (!r.ok) throw new Error(r.status === 404 ? 'Il portale dice che il calendario non c\'è più: rigenera il link.' : `Il portale risponde ${r.status}.`)
      const t = await r.text()
      if (t.length > 2_000_000) throw new Error('Il calendario è troppo grande.')
      return t
    }
    throw new Error('Il calendario rimanda troppe volte.')
  }
}
