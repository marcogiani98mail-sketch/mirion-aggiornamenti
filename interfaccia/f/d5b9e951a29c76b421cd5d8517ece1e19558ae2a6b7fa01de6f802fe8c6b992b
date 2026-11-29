// Le card che lavorano insieme (Marco, 29-11-2026: «una volta fatta la singola card trova dei modi per farle funzionare in
// sinergia», «insieme ad Haiku», «e le altre API», poi «tutte»). Un motore solo legge da tutte le estensioni (il Cervello, Clienti e
// conti, Google Calendar, l'arrivo unico con posta e messaggi di tutte le API, Stripe, Mirion Turism) e propone il passo dopo che collega una
// card all'altra. Ogni proposta ha i suoi gesti veri (fissare l'appuntamento, segnare pagata la fattura, creare la task…) e funziona
// anche SENZA IA (Marco, 29-11: «così che chiunque la possa usare senza IA»): i testi pronti sono fissi, e Haiku li riscrive meglio
// quando c'è (/api/haiku/sinergia; con una Mirion che non ce l'ha si resta ai testi fissi). Dove l'API non c'è ancora, una proposta di
// prova fa vedere come sarà, segnata «Prova».
// Le sette: 1 richiesta d'appuntamento → orario libero in Agenda · 2 pagamento → fattura pagata e sollecito chiuso · 3 preventivo
// accettato → fattura da emettere e task · 4 ospite in arrivo → istruzioni, pulizia, Alloggiati · 5 recensione → risposta in Social ·
// 6 cliente → P.IVA e dati per fatturare · 7 il riassunto del mattino.
// Tutto dentro «Adesso», niente card in più (Marco, 29-11: «non importa se non ci sono le card, l'importante è che facciamo una cosa
// completamente integrata e semplice»): il riassunto sotto la cosa da fare, e «N collegamenti pronti» che apre la sua tendina lì sotto.
import { el, api, notifica, quando, oggiISO, piu, festa } from './base.js'
import { ic } from './icone.js'
import { obsidian } from './ia.js'
import { datiCervello, PAROLE_CARTE } from './estensioni-cervello.js'

export const SINERGIE = {
  1: ['Appuntamenti dai messaggi', 'calendar-plus', 'Mail e Messaggi → Agenda'],
  2: ['Pagamenti che chiudono i solleciti', 'check-circle', 'Pagamenti e Bank → Fatture'],
  3: ['Preventivi che diventano fatture', 'pencil-simple-line', 'Firma → Fatture e Task'],
  4: ['Ospiti in arrivo', 'house', 'Turism → Messaggi e Task'],
  5: ['Recensioni con la risposta pronta', 'sparkle', 'Recensioni → Social'],
  6: ['Clienti pronti da fatturare', 'users-three', 'Imprese → Clienti e Fatture'],
}
const NOTA = 'Delion/Collegamenti.md' // dove Mirion scrive le task che nascono dai collegamenti (il server scrive solo in Delion/)
const euro = n => (Number(n) || 0).toLocaleString('it-IT', { style: 'currency', currency: 'EUR', maximumFractionDigits: 2 })
const g = n => piu(oggiISO(), n)
const pulito = t => String(t ?? '').replace(/📅\s*\S+|⏰\s*\S+/g, '').trim()
const stesso = (a, b) => { a = String(a ?? '').toLowerCase().trim(); b = String(b ?? '').toLowerCase().trim(); return !!a && !!b && (a.includes(b) || b.includes(a)) }

// una richiesta che può non esserci: con una Mirion vecchia (404) o senza la chiave dell'API torna null, e si va avanti
async function prendi (url) { try { const r = await fetch(url); if (!r.ok) return null; const j = await r.json(); return j?.errore ? null : j } catch { return null } }
async function manda (url, corpo) { const r = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(corpo) }); const j = await r.json().catch(() => ({})); if (!r.ok || j?.errore) throw new Error(j?.errore ?? 'errore ' + r.status); return j }

// Haiku, quando c'è: riscrive il testo pronto. Senza, null (e resta quello fisso). Il perché dell'ultimo no resta in haikuErrore,
// così la pagina dice la causa vera (chiave, credito, tetto…) invece di «Haiku non c'è» (29-11). Senza chiave o con una Mirion che
// non ha la rotta non si riprova a ogni disegno: si aspetta che la pagina si ricarichi.
export let haikuErrore = null
let haikuAssente = false
export async function haiku (compito, testo) {
  if (haikuAssente) return null
  try { const j = await manda('/api/haiku/sinergia', { compito, testo }); haikuErrore = null; return String(j.testo ?? '').trim() || null } catch (e) {
    haikuErrore = /errore 404|non trovat/i.test(e.message) ? 'questa Mirion non ha ancora Haiku: arriva con la versione nuova' : e.message
    if (/manca la chiave|errore 404|non trovat/i.test(e.message)) haikuAssente = true
    return null
  }
}
export const percheNoHaiku = () => haikuErrore ? 'Haiku non ha scritto: ' + haikuErrore + '.' : 'Haiku non ha scritto.'
const nuovaTask = (testo, data) => api('/api/casella/nuova', { nota: NOTA, testo: testo + (data ? ' 📅 ' + data : '') })
const copia = testo => navigator.clipboard?.writeText(testo).then(() => notifica('Copiato.'), () => notifica('Non riesco a copiare.'))

// la partita IVA italiana scritta bene (la cifra di controllo): senza API
const pivaBuona = s => { const p = String(s ?? '').replace(/\s|^IT/gi, ''); if (!/^\d{11}$/.test(p)) return false; let t = 0; for (let i = 0; i < 10; i++) { let c = +p[i]; if (i % 2) { c *= 2; if (c > 9) c -= 9 } t += c } return (10 - t % 10) % 10 === +p[10] }

// ---- l'orario libero: il primo buco di un'ora fra le 9 e le 18, da domani, che non tocca gli impegni di Google Calendar ----
function orarioLibero (eventi) {
  const occupati = (eventi ?? []).filter(e => !e.tuttoIlGiorno && e.inizio && e.fine).map(e => [new Date(e.inizio).getTime(), new Date(e.fine).getTime()])
  for (let d = 1; d <= 10; d++) {
    const giorno = new Date(g(d) + 'T00:00'); if ([0, 6].includes(giorno.getDay())) continue
    for (let o = 9; o <= 17; o++) {
      const i = new Date(giorno); i.setHours(o, 0, 0, 0); const f = new Date(i.getTime() + 3600_000)
      if (!occupati.some(([a, b]) => i.getTime() < b && f.getTime() > a)) return { inizio: i, fine: f }
    }
  }
  return null
}
const quandoOra = d => d.toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long' }) + ' alle ' + d.toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' })
const isoLocale = d => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 16)
const CHIEDE_APPUNTAMENTO = /appuntament|vederci|incontrarci|disponibil|fissare|prenot|spostare|una call|chiamarci|passare da te|quando (posso|possiamo|sei libero)/i

// ---- il motore: legge tutto una volta (tenuto un minuto) e prepara le proposte ----
let preso = null, quando0 = 0
export function raccogli (fresco = false) {
  if (!fresco && preso && Date.now() - quando0 < 60_000) return preso
  quando0 = Date.now()
  preso = (async () => {
    // l'arrivo unico (server/estensioni/arrivo.mjs): mail, messaggi e recensioni di tutte le API in una lista sola, con la loro rotta
    // per rispondere. Con una Mirion che non ce l'ha ancora si leggono le API una per una, come prima
    const [d, clienti, cal, arrivo, stripe] = await Promise.all([
      datiCervello(fresco).catch(() => ({ oggi: oggiISO(), scadute: [], dafare: [], nucleo: null })),
      prendi('/api/nucleo/clienti'), prendi('/api/calendario-google?giorni=10'), prendi('/api/arrivo' + (fresco ? '?forza=1' : '')), prendi('/api/stripe/incassi')])
    let voci = Array.isArray(arrivo?.voci) ? arrivo.voci : null, recensioni = null
    if (!voci) {
      const [posta, telegram, rec] = await Promise.all([prendi('/api/posta?vista=nonlette&quante=20'), prendi('/api/telegram/messaggi'), prendi('/api/google/recensioni')])
      voci = [...(Array.isArray(posta) ? posta.map(m => ({ id: 'gmail:' + m.id, tipo: 'mail', fonte: 'Gmail', chi: m.da || m.indirizzo, titolo: m.oggetto, testo: m.anteprima })) : []),
        ...(Array.isArray(telegram) ? telegram.map(c => ({ id: 'tg:' + c.chat, tipo: 'messaggio', fonte: 'Telegram', chi: c.chi, testo: c.messaggi?.at(-1)?.testo ?? '', rispondi: { rotta: '/api/telegram/invia', corpo: { chat: c.chat } } })) : [])]
      if (!Array.isArray(posta) && !Array.isArray(telegram)) voci = null
      recensioni = Array.isArray(rec) ? rec : null
    }
    // le recensioni, con l'arrivo unico, le ha già «Ti aspetta» (arrivo.js) con la risposta: qui non si ripetono
    const fonti = { d, clienti: clienti?.clienti ?? null, cal: Array.isArray(cal) ? cal : null, voci, arrivo: !!arrivo, stripe: Array.isArray(stripe) ? stripe : null, recensioni }
    const proposte = [...appuntamenti(fonti), ...pagamenti(fonti), ...preventivi(fonti), ...ospiti(fonti), ...(fonti.arrivo ? [] : perRecensioni(fonti)), ...perClienti(fonti)]
    return { fonti, proposte }
  })()
  preso.catch(() => { preso = null })
  return preso
}
const tutteLeTask = d => [...(d.scadute ?? []).map(k => ({ ...k, scaduta: true })), ...(d.dafare ?? [])]
const chiudiTask = k => api('/api/casella', { nota: k.nota, riga: k.riga, testo: k.testo, stato: 'fatta' })

// 1 · una richiesta d'appuntamento (mail o Telegram) → l'orario libero dal calendario, la risposta pronta, «Fissa in calendario»
function appuntamenti ({ cal, voci }) {
  const libero = orarioLibero(cal)
  const richieste = (voci ?? []).filter(v => (v.tipo === 'mail' || v.tipo === 'messaggio') && CHIEDE_APPUNTAMENTO.test(`${v.titolo ?? ''} ${v.testo ?? ''}`))
    .map(v => ({ chi: v.chi || 'Un cliente', testo: [v.tipo === 'mail' ? v.titolo : null, v.testo].filter(Boolean).join(' · '), da: v.fonte, id: v.id, rispondi: v.rispondi }))
  const prova = !richieste.length
  if (prova) richieste.push({ chi: 'Giulia Neri', testo: '«Ciao, possiamo vederci la settimana prossima per il preventivo?»', da: 'WhatsApp', id: 'prova:1' })
  return richieste.slice(0, 5).map(r => {
    const quandoTesto = libero ? quandoOra(libero.inizio) : 'il primo giorno libero'
    const bozza = `Ciao ${String(r.chi).split(' ')[0]}! Certo: ti va bene ${quandoTesto}? Se preferisci un altro orario dimmelo pure.`
    return {
      id: 's1:' + r.id, n: 1, prova: prova && !cal, titolo: `${r.chi} chiede un appuntamento`, sotto: `${r.da} · ${String(r.testo).slice(0, 90)}`,
      stato: libero ? [quando(isoLocale(libero.inizio).slice(0, 10)) + ' ' + isoLocale(libero.inizio).slice(11), 'bene'] : ['Calendario pieno', 'attento'],
      dettagli: [['Primo orario libero', libero ? quandoOra(libero.inizio) + (cal ? ' (da Google Calendar)' : ' (calendario non collegato)') : 'nessuno nei prossimi 10 giorni']],
      bozza, haiku: ['risposta-appuntamento', `Cliente: ${r.chi}. Messaggio: ${r.testo}. Orario libero da proporre: ${quandoTesto}.`],
      azioni: [
        libero ? ['Fissa in calendario', async () => { if (!cal) return notifica('Prova: collega Google Calendar e l\'appuntamento si crea davvero.'); await manda('/api/calendario-google', { titolo: `Appuntamento con ${r.chi}`, inizio: isoLocale(libero.inizio), fine: isoLocale(libero.fine) }); notifica(`Fissato: ${quandoOra(libero.inizio)}, è nel tuo Google Calendar.`); return true }, true] : null,
        r.rispondi ? ['Manda la risposta', async testo => { await manda(r.rispondi.rotta, { ...r.rispondi.corpo, testo }); notifica(`Risposta mandata a ${r.chi} (${r.da}).`) }] : null,
        ['Copia la risposta', testo => copia(testo)],
      ].filter(Boolean),
    }
  })
}

// 2 · un pagamento arrivato (Stripe, o un incasso segnato in Bank) → la fattura pagata e il sollecito chiuso
function pagamenti ({ d, stripe }) {
  const n = d.nucleo, fatture = n?.daIncassare?.voci ?? [], task = tutteLeTask(d).filter(k => /sollecit|incassar|pagament/i.test(k.testo))
  const fuori = []
  for (const p of (stripe ?? []).filter(x => x.pagato && !x.rimborsato)) {
    const f = fatture.find(f => stesso(f.cliente, p.chi) && Math.abs((Number(f.totale) || 0) - (Number(p.importo) || 0)) < 0.01)
    if (!f) continue
    const t = task.filter(k => stesso(k.testo, f.cliente) || k.testo.includes(f.numero))
    fuori.push({ id: 's2:' + f.nota, n: 2, titolo: `${f.cliente} ha pagato con Stripe: fattura ${f.numero}`, sotto: `${euro(p.importo)} · ${quando(String(p.quando).slice(0, 10))}`, stato: ['Pagato', 'bene'],
      dettagli: [['Fattura', `${f.numero} · ${euro(f.totale)}`], ['Solleciti aperti', t.length ? t.map(k => pulito(k.testo)).join(' · ') : 'nessuno']],
      azioni: [['Segna pagata' + (t.length ? ' e chiudi il sollecito' : ''), async () => { await api('/api/nucleo/pagata', { nota: f.nota, data: String(p.quando).slice(0, 10) || oggiISO() }); for (const k of t) await chiudiTask(k); notifica(`Fattura ${f.numero} pagata${t.length ? ', sollecito chiuso' : ''}.`); return true }, true]] })
  }
  // senza Stripe: un incasso già segnato in Bank ma il sollecito è ancora aperto nel Cervello
  for (const i of (n?.ultimiIncassi ?? []).filter(i => i.data >= g(-30) && i.cliente)) {
    const t = task.filter(k => /sollecit/i.test(k.testo) && stesso(k.testo, i.cliente))
    if (t.length) fuori.push({ id: 's2:inc:' + i.cliente + i.data, n: 2, titolo: `${i.cliente} ha già pagato: il sollecito è ancora aperto`, sotto: `${euro(i.importo)} incassati ${quando(i.data)} · ${i.descrizione ?? ''}`, stato: ['Da chiudere', 'attento'],
      dettagli: t.map(k => ['Task', pulito(k.testo)]), nota: t[0].nota,
      azioni: [['Chiudi il sollecito', async () => { for (const k of t) await chiudiTask(k); notifica('Sollecito chiuso, anche nel Cervello.'); return true }, true]] })
  }
  if (!fuori.length && !stripe) fuori.push({ id: 's2:prova', n: 2, prova: true, titolo: 'Palestra Move ha pagato con Stripe: fattura 2026/040', sotto: euro(300) + ' · ieri', stato: ['Pagato', 'bene'], dettagli: [['Solleciti aperti', 'Sollecitare Palestra Move per dicembre']],
    azioni: [['Segna pagata e chiudi il sollecito', () => notifica('Prova: collega Stripe e la fattura si segna pagata da sola.'), true]] })
  return fuori
}

// 3 · un preventivo accettato (firmato in Mirion Firma, o lo segni tu) → la fattura da emettere e la task, già con la data
function preventivi ({ d }) {
  const voci = d.nucleo?.preventivi?.voci ?? []
  const fuori = voci.filter(p => p.stato === 'inviato').slice(0, 5).map(p => ({
    id: 's3:' + p.nota, n: 3, titolo: `Preventivo ${p.numero} di ${p.cliente || 'un cliente'}`, sotto: `${euro(p.totale)} · inviato${p.valido_fino ? ', valido fino a ' + quando(p.valido_fino) : ''}`, stato: [p.scaduto ? 'Scaduto' : 'In attesa', p.scaduto ? 'attento' : ''], nota: p.nota,
    dettagli: [['Quando lo accetta', 'una task «Emettere la fattura» per domani e una per incassarla fra 30 giorni']],
    azioni: [
      ['È accettato: prepara la fattura', async () => { await nuovaTask(`Emettere la fattura per il preventivo ${p.numero} di ${p.cliente} (${euro(p.totale)})`, g(1)); await nuovaTask(`Incassare la fattura del preventivo ${p.numero} di ${p.cliente}`, g(31)); notifica('Fatto: due task nuove in «Collegamenti», con la data.'); return true }, true],
      p.scaduto ? ['Richiama il cliente', async () => { await nuovaTask(`Richiamare ${p.cliente} per il preventivo ${p.numero}`, oggiISO()); notifica('Task per oggi creata.'); return true }] : null,
    ].filter(Boolean),
  }))
  if (!fuori.length) fuori.push({ id: 's3:prova', n: 3, prova: true, titolo: 'Studio Ferri ha firmato il preventivo P-2026-031', sotto: euro(1220) + ' · firmato ieri in Mirion Firma', stato: ['Firmato', 'bene'], dettagli: [['Dopo', 'la fattura va in «Da emettere» e nasce la task per incassarla']],
    azioni: [['Prepara la fattura', () => notifica('Prova: con Mirion Firma collegata succede da solo appena firma.'), true]] })
  return fuori
}

// 4 · un ospite in arrivo (le task di check-in del Cervello, o Mirion Turism quando c'è il channel manager) → le istruzioni, la pulizia,
// il promemoria per Alloggiati Web
function ospiti ({ d }) {
  const re = PAROLE_CARTE.turism?.arrivi ?? /arriv|check-?in/i
  const arrivi = tutteLeTask(d).filter(k => re.test(k.testo) && k.data && k.data >= oggiISO() && k.data <= g(2)).slice(0, 4)
  const lista = arrivi.length ? arrivi.map(k => ({ chi: pulito(k.testo), data: k.data, nota: k.nota })) : [{ chi: 'Famiglia Weber · Camera Glicine', data: oggiISO(), prova: true }]
  return lista.map(o => ({
    id: 's4:' + o.chi + o.data, n: 4, prova: !!o.prova, titolo: o.chi, sotto: 'arrivo ' + quando(o.data), stato: ['In arrivo', 'attento'], nota: o.nota,
    dettagli: [['Cosa prepara', 'il messaggio con le istruzioni, la pulizia prima dell\'arrivo e Alloggiati Web entro 24 ore']],
    bozza: `Benvenuti! Il check-in è dalle 15:00. L'indirizzo e il codice della porta ve li mando il giorno dell'arrivo. Per qualsiasi cosa scrivetemi qui. A presto!`,
    haiku: ['messaggio-ospite', `Ospite: ${o.chi}. Arrivo: ${quando(o.data)}.`],
    azioni: [
      ['Crea pulizia e Alloggiati', async () => { await nuovaTask(`Pulizia prima dell'arrivo: ${o.chi}`, o.data); await nuovaTask(`Alloggiati Web: comunicare ${o.chi} entro 24 ore`, piu(o.data, 1)); notifica('Due task nuove: la pulizia e Alloggiati Web.'); return true }, true],
      ['Copia il messaggio', testo => copia(testo)],
    ],
  }))
}

// 5 · una recensione nuova sul Profilo Google → la risposta pronta (Haiku), Pubblica, e la trovi anche in Social
function perRecensioni ({ recensioni }) {
  const senza = (recensioni ?? []).filter(r => !r.risposta).slice(0, 4)
  if (!senza.length && recensioni) return []
  const lista = senza.length ? senza : [{ id: 'prova', chi: 'Claire', stelle: 4, testo: 'Bella camera, un po\' di rumore la sera', prova: true }]
  return lista.map(r => ({
    id: 's5:' + r.id, n: 5, prova: !!r.prova, titolo: `${r.chi} · ${r.stelle ?? '?'} stelle`, sotto: `«${String(r.testo || '(senza testo)').slice(0, 90)}»${r.scheda ? ' · ' + r.scheda : ''}`, stato: ['Da rispondere', 'attento'],
    bozza: `Grazie ${r.chi} per la recensione! ${Number(r.stelle) >= 4 ? 'Ci fa piacere che ti sia trovato bene, ti aspettiamo.' : 'Ci dispiace per quello che non è andato: ne terremo conto. Speriamo di rivederti.'}`,
    bozzaVera: r.prova ? null : () => manda('/api/google/bozza', { testo: r.testo, chi: r.chi, stelle: r.stelle }).then(j => j.testo).catch(() => null),
    azioni: [
      ['Pubblica la risposta', async testo => { if (r.prova) return notifica('Prova: collega il Profilo Google e la risposta si pubblica davvero.'); await manda('/api/google/rispondi', { recensione: r.id, testo }); notifica('Risposta pubblicata su Google.'); return true }, true],
    ],
  }))
}

// 6 · i clienti: la partita IVA scritta bene (e col VIES, la ragione sociale), i dati che servono per la fattura elettronica
function perClienti ({ clienti }) {
  const fuori = []
  for (const c of (clienti ?? []).filter(c => c.stato !== 'ex')) {
    const piva = String(c.piva ?? '').trim()
    const manca = [!piva && !c.cf ? 'P.IVA o codice fiscale' : null, !c.sdi && !c.pec ? 'codice SDI o PEC' : null].filter(Boolean)
    const sbagliata = piva && !pivaBuona(piva)
    if (!manca.length && !sbagliata) continue
    fuori.push({ id: 's6:' + c.nota, n: 6, titolo: c.nome, sotto: sbagliata ? `la P.IVA ${piva} non torna` : 'manca ' + manca.join(' e '), stato: [sbagliata ? 'P.IVA da correggere' : 'Dati da completare', 'attento'], nota: c.nota,
      dettagli: [['Perché conta', 'senza questi dati la fattura elettronica viene scartata dal SDI']],
      verifica: piva || null,
      azioni: [['Completa nella nota', () => notifica('Apri la nota del cliente con Obsidian qui sotto: i campi sono piva, sdi, pec.')]] })
  }
  if (!fuori.length && !clienti) fuori.push({ id: 's6:prova', n: 6, prova: true, titolo: 'Bottega Verde Snc', sotto: 'manca il codice SDI o la PEC', stato: ['Dati da completare', 'attento'], dettagli: [['Dal VIES', 'Bottega Verde Snc · Via Garibaldi 4, Bergamo']], azioni: [['Riempi la scheda', () => notifica('Prova: con il VIES la ragione sociale si prende da sola.'), true]] })
  return fuori.slice(0, 6)
}

// ---- 7 · il riassunto del mattino: i fatti di tutte le estensioni in una riga; Haiku lo scrive meglio, una volta al giorno ----
export function fattiDelGiorno ({ fonti, proposte }) {
  const { d, cal } = fonti, n = d.nucleo
  const eventiOggi = (cal ?? []).filter(e => String(e.inizio).slice(0, 10) === oggiISO()).length
  const perOggi = (d.dafare ?? []).filter(k => k.data === oggiISO()).length
  return [
    eventiOggi ? `${eventiOggi} ${eventiOggi === 1 ? 'appuntamento' : 'appuntamenti'} in calendario` : null,
    perOggi ? `${perOggi} ${perOggi === 1 ? 'cosa' : 'cose'} da fare per oggi` : null,
    d.scadute?.length ? `${d.scadute.length} ${d.scadute.length === 1 ? 'scaduta' : 'scadute'}` : null,
    n?.daIncassare?.totale ? `${euro(n.daIncassare.totale)} da incassare${n.daIncassare.scadute ? ` (${n.daIncassare.scadute} scadut${n.daIncassare.scadute === 1 ? 'a' : 'e'})` : ''}` : null,
    proposte.filter(p => !p.prova).length ? `${proposte.filter(p => !p.prova).length} collegamenti pronti` : null,
  ].filter(Boolean)
}
const CHIAVE_RIASSUNTO = () => 'mirion:riassunto:' + oggiISO()
export async function riassunto (dati, { rifai = false } = {}) {
  const fatti = fattiDelGiorno(dati)
  const fisso = fatti.length ? 'Oggi: ' + fatti.join(', ') + '.' : 'Oggi è tutto in pari: niente scadenze, niente da incassare.'
  let salvato = null; try { salvato = localStorage.getItem(CHIAVE_RIASSUNTO()) } catch { }
  if (salvato && !rifai) return { testo: salvato, haiku: true }
  if (!fatti.length) return { testo: fisso, haiku: false }
  const h = await haiku('riassunto', fatti.join('\n'))
  if (h) { try { localStorage.setItem(CHIAVE_RIASSUNTO(), h) } catch { } return { testo: h, haiku: true } }
  return { testo: fisso, haiku: false }
}

// ---- il disegno: le righe con la tendina che scende dalla riga toccata (come le card delle estensioni) ----
const aperte = {}, fatte = new Set(), bozze = {}
function riga (p, dove, rifai) {
  const aperta = aperte[dove] === p.id, [st, tipo] = p.stato ?? [], [, icona, via] = SINERGIE[p.n] ?? []
  const testa = el('button', { type: 'button', class: 'est-riga-testa', 'aria-expanded': String(aperta), onclick: () => { aperte[dove] = aperta ? null : p.id; rifai() } },
    el('span', { class: 'est-riga-segno' + (tipo ? ' ' + tipo : '') }, ic(icona ?? 'sparkle')),
    el('span', { class: 'est-riga-testo' }, el('b', { testo: p.titolo }), el('small', { testo: p.sotto })),
    p.prova ? el('span', { class: 'est-prova-segno', title: 'Prova: arriva vero quando colleghi l\'API' }, 'Prova') : null,
    st ? el('span', { class: 'est-stato' + (tipo ? ' ' + tipo : ''), testo: st }) : null,
    el('span', { class: 'est-riga-freccia' }, ic('caret-down')))
  if (!aperta) return el('li', { class: 'est-riga' }, testa)
  const testo = () => bozze[p.id] ?? p.bozza
  const campo = p.bozza != null ? el('textarea', { rows: '3', class: 'est-ia-campo', 'aria-label': 'Il testo pronto, puoi cambiarlo', oninput: e => { bozze[p.id] = e.target.value } }, testo()) : null
  const conHaiku = async e => {
    const b = e.currentTarget; b.disabled = true; b.textContent = 'Haiku scrive…'
    const t = p.bozzaVera ? await p.bozzaVera() : p.haiku ? await haiku(...p.haiku) : null
    if (t) { bozze[p.id] = t; rifai() } else { b.disabled = false; b.replaceChildren(ic('sparkle'), ' Scrivila con Haiku'); notifica(percheNoHaiku() + ' Il testo pronto resta quello fisso, puoi cambiarlo tu.', { tipo: 'sempre' }) }
  }
  const esito = el('div', { class: 'sin-verifica', 'aria-live': 'polite' })
  const verifica = p.verifica ? el('button', { type: 'button', class: 'secondario piccolo', onclick: async () => {
    esito.textContent = 'Controllo col VIES…'
    const j = await prendi('/api/piva?numero=' + encodeURIComponent(p.verifica))
    esito.textContent = j ? (j.valida ? `Valida: ${j.nome ?? ''}${j.indirizzo ? ' · ' + j.indirizzo : ''}` : 'Il VIES dice che non è valida.') : (pivaBuona(p.verifica) ? 'Scritta bene (il VIES non risponde su questa Mirion).' : 'Non è scritta bene: controlla le 11 cifre.')
  } }, ic('check'), 'Controlla col VIES') : null
  const tendina = el('div', { class: 'est-tendina', role: 'region' },
    el('div', { class: 'est-dettaglio' }, el('span', { testo: 'Collega' }), el('b', { testo: via ?? '' })),
    ...(p.dettagli ?? []).map(([n, v]) => el('div', { class: 'est-dettaglio' }, el('span', { testo: n }), el('b', { testo: v }))),
    campo ? el('div', { class: 'est-bozza' }, el('small', { class: 'est-con-ia' }, ic('pencil-simple'), ' Il testo pronto: cambialo come vuoi'), campo) : null,
    esito,
    el('div', { class: 'est-azioni' },
      ...(p.azioni ?? []).map(([n, gesto, primario]) => el('button', { type: 'button', class: (primario ? 'primario' : 'secondario') + ' piccolo', onclick: async e => {
        const b = e.currentTarget; b.disabled = true
        try { const fatto = await gesto(campo ? campo.value : testo()); if (fatto === true) { festa(e.clientX, e.clientY); fatte.add(p.id); raccogli(true); rifai() } } catch (err) { notifica(err.message, { tipo: 'sempre' }) } finally { b.disabled = false }
      } }, n)),
      (p.haiku || p.bozzaVera) ? el('button', { type: 'button', class: 'secondario piccolo', onclick: conHaiku }, ic('sparkle'), ' Scrivila con Haiku') : null,
      verifica, p.nota ? obsidian(p.nota) : null,
      el('button', { type: 'button', class: 'quieto piccolo', onclick: () => { fatte.add(p.id); rifai() } }, 'Non serve')))
  return el('li', { class: 'est-riga aperta' }, testa, tendina)
}
const daMostrare = proposte => proposte.filter(p => !fatte.has(p.id))
const vuoto = t => el('p', { class: 'vuoto', testo: t })

// ---- «Cosa fare prima»: le 3 cose da fare per prime. Senza IA con una regola fissa (prima le scadute, dalla più vecchia, poi
// quelle di oggi, poi per data); Haiku, se vuoi, le sceglie e dice il perché (Marco, 29-11: Haiku aiuta, mai indispensabile) ----
export function primeTre (d) {
  const oggi = d.oggi ?? oggiISO()
  const scadute = [...(d.scadute ?? [])].sort((a, b) => String(a.data ?? '').localeCompare(String(b.data ?? '')))
  const resto = (d.dafare ?? []).filter(k => !scadute.includes(k)).sort((a, b) => (a.data === oggi ? -1 : 0) - (b.data === oggi ? -1 : 0) || String(a.data ?? '9999').localeCompare(String(b.data ?? '9999')))
  return [...scadute.map(k => ({ ...k, perche: 'scaduta' + (k.data ? ', ' + quando(k.data) : '') })), ...resto.map(k => ({ ...k, perche: k.data === oggi ? 'per oggi' : k.data ? 'per ' + quando(k.data) : 'senza data' }))].slice(0, 3)
}
let ordineHaiku = null // le righe scritte da Haiku, per oggi
function cosaPrima (d, rifai) {
  const tre = primeTre(d)
  if (!tre.length) return null
  const lista = ordineHaiku
    ? el('ol', { class: 'sin-prima' }, ...ordineHaiku.map(r => { const [cosa, ...perche] = r.split(/\s[–-]\s/); return el('li', {}, el('b', { testo: pulito(cosa) }), perche.length ? el('small', { testo: ' · ' + perche.join(' - ') }) : null) }))
    : el('ol', { class: 'sin-prima' }, ...tre.map(k => el('li', {}, el('b', { testo: pulito(k.testo) }), el('small', { testo: ' · ' + k.perche }))))
  const tutte = [...(d.scadute ?? []).map(k => `${pulito(k.testo)} (scaduta${k.data ? ' il ' + k.data : ''})`), ...(d.dafare ?? []).map(k => `${pulito(k.testo)}${k.data ? ' (per il ' + k.data + ')' : ''}`)].slice(0, 40)
  const conHaiku = el('button', { type: 'button', class: 'quieto piccolo', title: 'Haiku sceglie le 3 da fare prima fra tutte, e dice perché', onclick: async () => {
    conHaiku.disabled = true; conHaiku.textContent = 'Haiku sceglie…'
    const t = await haiku('priorita', `Oggi è il ${d.oggi ?? oggiISO()}.\n` + tutte.join('\n'))
    if (t) { ordineHaiku = t.split('\n').map(r => r.trim()).filter(Boolean).slice(0, 3); rifai() } else { conHaiku.disabled = false; conHaiku.replaceChildren(ic('sparkle'), ' Scegli con Haiku'); notifica(percheNoHaiku() + ' Resta l\'ordine fisso: scadute, poi oggi, poi per data.', { tipo: 'sempre' }) }
  } }, ic('sparkle'), ' Scegli con Haiku')
  return el('div', { class: 'sin-prima-box' }, el('p', { class: 'sopra' }, ic('target'), ordineHaiku ? ' Cosa fare prima, secondo Haiku ' : ' Cosa fare prima ', ordineHaiku ? el('button', { type: 'button', class: 'quieto piccolo', onclick: () => { ordineHaiku = null; rifai() } }, 'Ordine fisso') : conHaiku), lista)
}

// in «Adesso»: il riassunto del mattino e «N collegamenti pronti»; toccandolo la tendina scende lì sotto
let tendinaAdesso = false
export function sinergieInAdesso () {
  const box = el('div', { class: 'sin-adesso' }, el('p', { class: 'sopra', testo: 'Collego le estensioni…' }))
  const rifai = () => raccogli().then(dati => disegna(dati), () => box.replaceChildren())
  const disegna = async dati => {
    const lista = daMostrare(dati.proposte), vere = lista.filter(p => !p.prova)
    const r = await riassunto(dati)
    box.replaceChildren(
      el('p', { class: 'sin-riassunto' }, ic('sparkle'), el('span', { testo: r.testo }),
        // il riassunto si rifà con Haiku quando vuoi (una volta al giorno lo fa da solo, se la chiave c'è)
        el('button', { type: 'button', class: 'quieto piccolo', title: r.haiku ? 'Haiku lo riscrive con i fatti di adesso' : 'Prova a farlo scrivere a Haiku', 'aria-label': 'Rifai il riassunto con Haiku', onclick: async e => {
          const b = e.currentTarget; b.disabled = true; haikuAssente = false
          const n = await riassunto(dati, { rifai: true }); if (!n.haiku) notifica(percheNoHaiku(), { tipo: 'sempre' }); disegna(dati)
        } }, ic('arrows-clockwise'))),
      cosaPrima(dati.fonti.d, () => disegna(dati)) ?? '',
      el('button', { type: 'button', class: 'sin-apri' + (tendinaAdesso ? ' aperta' : ''), 'aria-expanded': String(tendinaAdesso), onclick: () => { tendinaAdesso = !tendinaAdesso; rifai() } },
        ic('arrows-horizontal'), el('b', { testo: String(vere.length || lista.length) }), vere.length ? ' collegamenti pronti' : ' collegamenti (di prova)', el('span', { class: 'est-riga-freccia' }, ic('caret-down'))),
      tendinaAdesso ? (lista.length ? el('ul', { class: 'est-righe sin-tendina' }, ...lista.map(p => riga(p, 'adesso', rifai))) : vuoto('Niente da collegare adesso.')) : '') // '' e non null: replaceChildren scriverebbe «null»
  }
  rifai()
  return box
}
