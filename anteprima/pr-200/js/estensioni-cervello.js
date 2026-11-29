// Le estensioni lavorano già sul Cervello (Marco, 29-11-2026: «bypassa anche l'installazione, devono funzionare già sul vault»).
// Niente collegamento da fare prima: ogni estensione legge quello che c'è già nel vault di Obsidian. Le task e le scadenze che
// parlano di lei (parole sotto), le fatture, gli incassi e i clienti di «Clienti e conti» (/api/nucleo), i consumi dell'IA (/api/claude).
// L'API esterna resta un di più da collegare quando la paghi: porta i dati che nel vault non ci sono (le mail, i portali, il SDI…).
import { api } from './base.js'

// le parole che fanno capire di che estensione è una task (si cercano nel testo della task e nel nome della sua nota)
export const PAROLE = {
  fatture: /fattur|\bsdi\b|corrispettiv|nota di credito/i,
  mail: /\bmail|e-mail|\bpec\b|posta|newsletter/i,
  messaggi: /whatsapp|messagg|\bsms\b|telegram|chiamar|telefon|richiamar/i,
  agenda: /appuntament|riunion|incontr|prenot|visita|call\b|meet/i,
  turism: /b&b|bnb|ospit|check-?in|check-?out|arriv|partenz|puliz|alloggiati|soggiorno|booking|airbnb|camer[ae]\b/i,
  firma: /firm|contratt/i,
  spedizioni: /spedi|pacc[oh]|corriere|tracking|\bresi?\b|ritiro|etichett/i,
  social: /instagram|facebook|\bpost\b|social|reel|storie|tiktok|linkedin|recension/i,
  imprese: /p\.?\s?iva|partita iva|visura|ragione sociale|camera di commercio|codice fiscale|fornitor/i,
  pagamenti: /pagament|incass|bonifico|stripe|sumup|paypal|abbonament|rata|saldo|acconto/i,
  ia: /\bia\b|claude|intelligenza artificiale|prompt|\bgpt\b|automatizz/i,
}
// le card singole che filtrano ancora più stretto (le altre usano le parole della loro estensione)
export const PAROLE_CARTE = {
  fatture: { ricevute: /ricevut|fornitor/i, corrispettivi: /corrispettiv|registratore|scontrin/i },
  mail: { pec: /\bpec\b/i, modelli: /modell|risposta tipo|template/i },
  messaggi: { promemoria: /promemoria|ricorda/i },
  agenda: { prenotazioni: /prenot/i },
  turism: { arrivi: /arriv|check-?in/i, partenze: /partenz|check-?out/i, pulizie: /puliz|lenzuol|biancheri/i, alloggiati: /alloggiati|questura/i, soggiorno: /soggiorno|comune/i, recensioni: /recension/i },
  firma: { firmati: /firmat/i },
  spedizioni: { viaggio: /tracking|in viaggio|consegn/i, resi: /\bresi?\b|rimbors/i },
  social: { post: /\bpost\b|reel|storie|pubblic/i, recensioni: /recension/i },
  imprese: { visure: /visura|camera di commercio/i },
  pagamenti: { link: /link|stripe|sumup|paypal/i, abbonamenti: /abbonament|canone|rinnov/i },
}

// tutto quello che serve, letto una volta e tenuto 30 secondi (tante card sulla scrivania non rifanno le stesse domande)
let preso = null, quando = 0
export function datiCervello (fresco = false) {
  if (!fresco && preso && Date.now() - quando < 30_000) return preso
  quando = Date.now()
  preso = Promise.all([api('/api/task'), api('/api/nucleo').catch(() => null), api('/api/claude').catch(() => null)])
    .then(([t, nucleo, claude]) => ({ oggi: t.oggi, scadute: t.scadute ?? [], dafare: t.dafare ?? [], nucleo, claude }))
  preso.catch(() => { preso = null })
  return preso
}

const giorniDa = (oggi, n) => { const d = new Date(oggi + 'T12:00:00'); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10) }

// le task di un'estensione (o di una sua card): prima le scadute, poi le altre per data
export function taskDi (d, ext, carta = null) {
  const re = PAROLE_CARTE[ext]?.[carta] ?? PAROLE[ext]
  if (ext === 'agenda' && carta === 'oggi') return d.dafare.filter(k => k.data === d.oggi)
  if (ext === 'agenda' && carta === 'settimana') return d.dafare.filter(k => k.data && k.data <= giorniDa(d.oggi, 7))
  // per Social conta solo il testo della task, non il nome della nota (Marco, 29-11: «quando clicco su Social le task devono essere solo
  // quelle inerenti ai social»: una nota che si chiama «…post…» tirava dentro tutte le sue task)
  const tocca = ext === 'social' ? k => re?.test(k.testo) : k => re?.test(k.testo) || re?.test(k.nota)
  const tutte = [...d.scadute.filter(tocca).map(k => ({ ...k, scaduta: true })), ...d.dafare.filter(tocca)]
  // l'agenda è anche tutto quello che ha una data nei prossimi giorni
  if (ext === 'agenda' && !carta) for (const k of d.dafare) if (k.data && k.data <= giorniDa(d.oggi, 7) && !tutte.includes(k)) tutte.push(k)
  return tutte
}

const euro = n => (Number(n) || 0).toLocaleString('it-IT', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 })

// i numeri in cima alla card principale: [icona, valore, nome, attento]
export function numeriDi (d, ext) {
  const t = taskDi(d, ext), scad = t.filter(k => k.scaduta).length, oggi = t.filter(k => k.data === d.oggi).length
  const n = d.nucleo
  if (ext === 'fatture' && n) return [['briefcase', euro(n.daIncassare?.totale), 'da incassare', (n.daIncassare?.scadute ?? 0) > 0], ['bell', String(n.daIncassare?.scadute ?? 0), 'fatture scadute', (n.daIncassare?.scadute ?? 0) > 0], ['check-circle', euro(n.mese?.incassato), 'incassato nel mese'], ['check-square', String(t.length), 'task sulle fatture', scad > 0]]
  if (ext === 'pagamenti' && n) return [['check-circle', euro(n.mese?.incassato), 'incassato nel mese'], ['arrows-clockwise', euro(n.mese?.ricorrente), 'ricorrente al mese'], ['briefcase', String(n.rinnovi?.voci?.length ?? 0), 'rinnovi in arrivo'], ['check-square', String(t.length), 'task sui pagamenti', scad > 0]]
  if (ext === 'imprese' && n) return [['users-three', String(n.clienti?.attivi ?? 0), 'clienti attivi'], ['check-square', String(t.length), 'task sui dati', scad > 0]]
  if (ext === 'ia' && d.claude) return [['sparkle', String(d.claude.mese?.chiamate ?? 0), 'richieste nel mese'], ['briefcase', (d.claude.mese?.costo ?? 0).toLocaleString('it-IT', { style: 'currency', currency: 'USD' }), 'costo del mese'], ['target', '$ ' + (d.claude.tetto ?? '—'), 'tetto del mese'], ['check-square', String(t.length), 'task sull\'IA']]
  if (ext === 'agenda') return [['house', String(t.filter(k => k.data === d.oggi).length), 'per oggi'], ['calendar-dots', String(t.filter(k => k.data && k.data <= giorniDa(d.oggi, 7)).length), 'nei prossimi 7 giorni'], ['bell', String(scad), 'scadute', scad > 0]]
  return [['check-square', String(t.length), 'da fare'], ['bell', String(scad), 'scadute', scad > 0], ['house', String(oggi), 'per oggi']]
}
