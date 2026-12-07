// Gli importi dal file dei portali (Marco, 7-12-2026: «Intanto facciamo quella del file»). L'host scarica da Airbnb (Guadagni →
// esporta) o da Booking (Finanze → estratto conto, «Download CSV») e lo dà a Mirion: il file si legge NEL BROWSER, sulla
// prenotazione resta solo l'importo (e la commissione), mai i nomi del file. Solo conti, senza pagina: la usa bnb.js e la prova
// alpha/prova/bnb-importa.prova.mjs.
// Cosa si sa delle colonne (ricerca del 7-12-2026): Airbnb, esempio vero del 2019 dal forum: Date, Type, Confirmation Code,
// Start Date, Nights, Guest, Listing, Details, Reference, Currency, Amount, Paid Out, Host Fee, Cleaning Fee, Gross Earnings
// (in inglese anche per account non inglesi, date MM/GG/AAAA). Amount = netto (lordo meno Host Fee); una prenotazione può stare su
// più righe. Booking: i nomi delle colonne NON sono confermati da una fonte: si riconoscono per parole simili, e se mancano si dice.
// L'importo che si scrive è il lordo del soggiorno, prima della commissione del portale.

const norm = s => String(s ?? '').replace(/^﻿/, '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[_\s]+/g, ' ').trim()

// le parole delle colonne, la prima che c'è vince (EN e IT; quelle di Booking sono ipotesi da confermare su un file vero)
const COLONNE = {
  codice: ['confirmation code', 'codice di conferma', 'codice conferma', 'book number', 'booking number', 'reservation number', 'numero di prenotazione', 'numero prenotazione', 'reservation id', 'id prenotazione'],
  tipo: ['type', 'tipo'],
  stato: ['status', 'stato'],
  arrivo: ['start date', 'data di inizio', 'data inizio', 'check-in', 'check in', 'arrival', 'data di arrivo', 'arrivo'],
  partenza: ['end date', 'data di fine', 'check-out', 'check out', 'departure', 'data di partenza', 'partenza'],
  notti: ['nights', 'notti', 'room nights', 'notti camera'],
  alloggio: ['listing', 'annuncio', 'unit type', 'tipo di unita', 'room type', 'tipo di camera', 'property name', 'struttura', 'alloggio'],
  lordo: ['gross earnings', 'guadagni lordi', 'guadagno lordo', 'total price', 'prezzo totale', 'final amount', 'importo finale', 'original amount', 'importo originale', 'price', 'prezzo'],
  netto: ['amount', 'importo', 'earnings', 'guadagni'],
  commissione: ['host fee', 'commissione host', 'costi del servizio host', 'commission amount', 'importo commissione', 'commissione', 'commission'],
  valuta: ['currency', 'valuta']
}

// CSV con virgola, punto e virgola o tab; le virgolette doppie come in Excel
export function leggiCsv (testo) {
  const t = String(testo ?? '').replace(/^﻿/, '')
  const prima = t.split(/\r?\n/, 1)[0]
  const sep = [';', '\t', ','].map(s => [s, prima.split(s).length]).sort((a, b) => b[1] - a[1])[0][0]
  const righe = []; let riga = []; let campo = ''; let tra = false
  for (let i = 0; i < t.length; i++) {
    const c = t[i]
    if (tra) { if (c === '"' && t[i + 1] === '"') { campo += '"'; i++ } else if (c === '"') tra = false; else campo += c; continue }
    if (c === '"') tra = true
    else if (c === sep) { riga.push(campo); campo = '' } else if (c === '\n' || c === '\r') { if (c === '\r' && t[i + 1] === '\n') i++; riga.push(campo); campo = ''; if (riga.some(x => x.trim())) righe.push(riga); riga = [] } else campo += c
  }
  riga.push(campo); if (riga.some(x => x.trim())) righe.push(riga)
  return righe
}

// «1.234,56» «1,234.56» «29.00» «€ 120» «-15,5» → numero; vuoto → null
export function numero (s) {
  let v = String(s ?? '').replace(/[^\d,.-]/g, '')
  if (!/\d/.test(v)) return null
  const v1 = v.lastIndexOf(','); const p1 = v.lastIndexOf('.')
  if (v1 > -1 && p1 > -1) v = v1 > p1 ? v.replace(/\./g, '').replace(',', '.') : v.replace(/,/g, '')
  else if (v1 > -1) v = /,\d{3}$/.test(v) && !/,\d{3},/.test(v) && v.split(',').length > 2 ? v.replace(/,/g, '') : v.replace(',', '.')
  const n = Number(v); return Number.isFinite(n) ? Math.round(n * 100) / 100 : null
}

// le date del file: AAAA-MM-GG, GG.MM.AAAA, e le barre (MM/GG o GG/MM: lo decide il file intero, vedi ordineBarre)
function data (s, mesePrima) {
  const v = String(s ?? '').trim()
  let m = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(v)
  if (m) return iso(m[1], m[2], m[3])
  m = /^(\d{1,2})[./-](\d{1,2})[./-](\d{2,4})/.exec(v)
  if (!m) return null
  const anno = m[3].length === 2 ? '20' + m[3] : m[3]
  return mesePrima && v.includes('/') ? iso(anno, m[1], m[2]) : iso(anno, m[2], m[1])
}
const iso = (a, me, g) => { const x = `${a}-${String(me).padStart(2, '0')}-${String(g).padStart(2, '0')}`; const d = new Date(x + 'T12:00:00Z'); return Number.isNaN(d) || d.toISOString().slice(0, 10) !== x ? null : x }
// se un primo numero supera 12 è GG/MM; se lo supera il secondo è MM/GG; se il file non lo dice, con intestazioni inglesi MM/GG (Airbnb)
function ordineBarre (valori, inglese) {
  for (const v of valori) { const m = /^(\d{1,2})\/(\d{1,2})\//.exec(String(v).trim()); if (!m) continue; if (+m[1] > 12) return false; if (+m[2] > 12) return true }
  return inglese
}
const piu = (iso, n) => { const d = new Date(iso + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10) }

// il file → le prenotazioni con il loro importo, una per codice (le righe della stessa prenotazione si sommano)
export function leggiEsportazione (testo) {
  const righe = leggiCsv(testo)
  if (righe.length < 2) return { errore: 'Il file è vuoto o non è un CSV. Da Booking scegli «Download CSV»; da Airbnb esporta i guadagni.' }
  const testa = righe[0].map(norm)
  const col = {}
  for (const [k, parole] of Object.entries(COLONNE)) for (const p of parole) { const i = testa.indexOf(p); if (i > -1 && !Object.values(col).includes(i)) { col[k] = i; break } }
  if (col.arrivo == null || (col.lordo == null && col.netto == null)) return { errore: `Non riconosco le colonne di questo file (servono almeno la data di arrivo e un importo). Colonne trovate: ${righe[0].filter(Boolean).slice(0, 12).join(', ')}.`, colonne: righe[0] }
  const portale = testa.some(h => ['host fee', 'gross earnings', 'confirmation code', 'listing', 'paid out'].includes(h)) ? 'airbnb'
    : testa.some(h => /book number|booker|commission/.test(h)) ? 'booking' : null
  const inglese = testa.some(h => ['start date', 'amount', 'nights', 'guest'].includes(h))
  const mesePrima = ordineBarre(righe.slice(1).map(r => r[col.arrivo]), inglese)
  const val = (r, k) => col[k] == null ? '' : String(r[col[k]] ?? '').trim()
  const per = new Map(); let scartate = 0
  for (const r of righe.slice(1)) {
    const tipo = norm(val(r, 'tipo')); const stato = norm(val(r, 'stato'))
    if (/payout|pagamento|versamento/.test(tipo) || /cancel|annullat|no.?show/.test(stato)) { scartate++; continue }
    const arrivo = data(val(r, 'arrivo'), mesePrima)
    if (!arrivo) { scartate++; continue }
    const notti = numero(val(r, 'notti'))
    const partenza = data(val(r, 'partenza'), mesePrima) ?? (notti > 0 ? piu(arrivo, notti) : null)
    const codice = val(r, 'codice').toUpperCase() || null
    const lordo = numero(val(r, 'lordo')); const netto = numero(val(r, 'netto')); const comm = numero(val(r, 'commissione'))
    const importo = lordo ?? (netto != null && comm != null && portale === 'airbnb' ? netto + Math.abs(comm) : netto)
    if (importo == null) { scartate++; continue }
    const chiave = codice ?? `${arrivo}|${partenza}|${val(r, 'alloggio')}`
    const p = per.get(chiave) ?? { codice, arrivo, partenza, alloggio: val(r, 'alloggio'), importo: 0, commissione: comm == null ? null : 0, valuta: val(r, 'valuta').toUpperCase() || null }
    p.importo = Math.round((p.importo + importo) * 100) / 100
    if (comm != null) p.commissione = Math.round(((p.commissione ?? 0) + Math.abs(comm)) * 100) / 100
    per.set(chiave, p)
  }
  return { portale, prenotazioni: [...per.values()], scartate }
}

const vera = a => a && a.tipo !== 'blocco' && a.stato !== 'cancellata' && a.arrivo && a.partenza
const simile = (a, b) => { const x = norm(a); const y = norm(b); return Boolean(x && y && (x.includes(y) || y.includes(x))) }

// le prenotazioni del file → quelle di Mirion: prima il codice (Airbnb lo mette nel calendario), poi le date dello stesso portale
export function abbina (lette, arrivi, portale) {
  const tutte = (arrivi ?? []).filter(vera)
  const abbinate = []; const senza = []; const usate = new Set()
  for (const p of lette) {
    let a = p.codice ? tutte.find(x => x.codice && String(x.codice).toUpperCase() === p.codice) : null
    if (!a) {
      let c = tutte.filter(x => !usate.has(x.id) && x.arrivo === p.arrivo && (!p.partenza || x.partenza === p.partenza) && (!portale || !x.fonte || x.fonte === portale))
      if (c.length > 1 && p.alloggio) c = c.filter(x => simile(x.alloggio, p.alloggio))
      if (c.length === 1) a = c[0]
      else { senza.push({ ...p, motivo: c.length ? 'più prenotazioni con le stesse date' : 'nessuna prenotazione con queste date' }); continue }
    }
    if (usate.has(a.id)) { senza.push({ ...p, motivo: 'la prenotazione ha già un\'altra riga del file' }); continue }
    usate.add(a.id)
    abbinate.push({ id: a.id, ospite: a.ospite, alloggio: a.alloggio, arrivo: a.arrivo, partenza: a.partenza, importo: p.importo, commissione: p.commissione, valuta: p.valuta, prima: a.importo == null || a.importo === '' ? null : Number(a.importo) })
  }
  return { abbinate, senza, nuove: abbinate.filter(x => x.prima == null), diverse: abbinate.filter(x => x.prima != null && Math.abs(x.prima - x.importo) >= 0.01) }
}
