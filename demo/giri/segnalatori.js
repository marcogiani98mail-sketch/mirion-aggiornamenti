// I segnalatori di Sava (Marco, 3-12-2026: «sì» al kit per gli amici che portano clienti; «il progetto è ampliare un'area commerciale
// se li impariamo a conoscere bene»). Una scheda per persona: chi è, la zona, i settori che conosce, il livello, i contatti portati e
// quanto ha maturato. Regole nel cervello («Segnalatori»): niente più avvio per i clienti (Marco, 3-12 22:39), quindi un premio fisso
// (30 €, dal livello 2 50 €) quando il cliente ha pagato il primo mese + 10% del canone per 12 mesi. Si paga a gennaio 2027 tutto insieme (P.IVA).
// I livelli 2 e 3 sono una proposta: le cifre le decide Marco. Con l'accesso di Sava è uguale su computer e tablet (sincro.js, lettera «s»).
import { registra, cambiato, barra, dentro, chiedi } from './sincro.js?v=2026-12-04t'

const MEMO = 'mirion-demo:segnalatori'
let S = {}
try { S = JSON.parse(localStorage.getItem(MEMO)) ?? {} } catch {}
const scrivi = () => { try { localStorage.setItem(MEMO, JSON.stringify(S)) } catch {} }
const salva = () => { scrivi(); cambiato() }
registra('s', { leggi: () => S, metti: (id, v) => { if (v == null) delete S[id]; else S[id] = v }, salva: scrivi, daCopia: d => d[MEMO] ?? {} })
// 3-12 21:00 (Marco: «ci si può arrivare solo tramite richiesta»; «un gestionale dove Sava gli controlla»): le richieste dal sito
// (mirionsoftware.com/segnalatori/) arrivano qui come voci «r:…» del server di Sava. Sava accetta (gli dà un codice SG libero dal cervello,
// e nasce la scheda) o scarta. Col codice il segnalatore entra nella sua pagina e vede solo la sua scheda; le persone che segnala arrivano
// qui «da controllare». Senza l'accesso di Sava le richieste non si vedono: stanno sul server.
const MEMO_R = 'mirion-demo:segnalatori-richieste'
let RIC = {}
try { RIC = JSON.parse(localStorage.getItem(MEMO_R)) ?? {} } catch {}
const scriviR = () => { try { localStorage.setItem(MEMO_R, JSON.stringify(RIC)) } catch {} }
registra('r', { leggi: () => RIC, metti: (id, v) => { if (v == null) delete RIC[id]; else RIC[id] = v }, salva: scriviR, daCopia: d => d[MEMO_R] ?? {} })

// 3-12 21:40 (Marco: «qualcosa con cui possono comunicare e vedere i dati degli altri e quanto guadagnano»): la bacheca della squadra,
// voci «m:…» del server. Scrivono i segnalatori dalla loro pagina e Sava qui (firma «Leonardo»); Sava può togliere un messaggio.
const MEMO_M = 'mirion-demo:segnalatori-bacheca'
let MSG = {}
try { MSG = JSON.parse(localStorage.getItem(MEMO_M)) ?? {} } catch {}
const scriviM = () => { try { localStorage.setItem(MEMO_M, JSON.stringify(MSG)) } catch {} }
registra('m', { leggi: () => MSG, metti: (id, v) => { if (v == null) delete MSG[id]; else MSG[id] = v }, salva: scriviM, daCopia: d => d[MEMO_M] ?? {} })
let TOGLI_M = null
function bacheca (h, ridisegna) {
  const m = Object.entries(MSG).sort((a, b) => (b[1].quando ?? '').localeCompare(a[1].quando ?? '')).slice(0, 40)
  return h('section', { class: 'blocco', style: 'margin-top: 16px' }, h('h3', {}, `La bacheca della squadra (${Object.keys(MSG).length})`),
    h('p', { class: 'tenue', style: 'margin: 0 0 8px' }, 'La vedono tutti i segnalatori con il codice. Tu scrivi come «Leonardo». Togli quello che non va (dati di clienti, toni sbagliati).'),
    h('form', { class: 'form-ig', onsubmit: e => {
      e.preventDefault(); const t = e.target.testo.value.trim(); if (!t) return
      MSG['m' + Date.now().toString(36)] = { da: 'Leonardo', codice: 'sava', testo: t.slice(0, 500), quando: new Date().toISOString() }
      scriviM(); cambiato(); ridisegna()
    } }, h('input', { name: 'testo', placeholder: 'Scrivi alla squadra come Leonardo', maxlength: 500 }), h('button', { type: 'submit', class: 'chip si' }, 'Manda')),
    m.length ? h('div', { class: 'righe' }, m.map(([k, x]) => h('div', { class: 'riga chiamata' },
      h('span', { class: 'testo' }, h('b', {}, `${x.da} · ${(x.quando ?? '').slice(0, 16).replace('T', ' ')}`), h('small', {}, x.testo)),
      h('div', { class: 'azioni' }, h('button', { type: 'button', class: 'chip annulla', onclick: () => { if (TOGLI_M === k) { TOGLI_M = null; delete MSG[k]; scriviM(); cambiato(); ridisegna() } else { TOGLI_M = k; ridisegna() } } }, TOGLI_M === k ? 'Tocca ancora: togli' : 'Togli')))))
      : h('p', { class: 'tenue' }, 'Nessun messaggio per ora.'))
}

const oggi = () => new Date().toISOString().slice(0, 10)

// 4-12 (Marco: «fai funzionare il reparto con anche il mini gestionale»). Il codice SG va nel link che il segnalatore gira ai clienti,
// quindi per entrare nella sua pagina serve anche un PIN di 6 cifre: lo fa Sava qui e lo dà solo a lui. Cambiarlo fa uscire chi era dentro.
const nuovoPin = () => String(crypto.getRandomValues(new Uint32Array(1))[0] % 1_000_000).padStart(6, '0')
// chi ha scritto nella scheda senza essere Sava: il segnalatore (le persone che segnala) e Prenota (chi prenota col suo codice)
const ESTERNI = ['segnalatore', 'prenota']
const daControllare = y => ESTERNI.includes(y.da) && !y.controllato
// quante volte è stato aperto il link di ognuno (dal server, solo con l'accesso di Sava): si chiede una volta ogni tanto
let VISTI = {}, VISTI_ORA = 0
function chiediVisti (ridisegna) {
  if (!dentro() || Date.now() - VISTI_ORA < 60_000) return
  VISTI_ORA = Date.now()
  chiedi('/segnalatori/visti').then(d => { const prima = JSON.stringify(VISTI); VISTI = d.visti ?? {}; if (JSON.stringify(VISTI) !== prima) ridisegna() }, () => { VISTI_ORA = 0 })
}
const aperto = x => { const v = VISTI[x.codice]; return v ? `link aperto ${v.tot} ${v.tot === 1 ? 'volta' : 'volte'}${v.mese !== v.tot ? `, ${v.mese} questo mese` : ''}` : '' }
// le cose nuove per Sava, da mostrare anche nella pagina dei giri: richieste dal sito e persone da controllare
export function novita () {
  const r = Object.keys(RIC).length, c = Object.values(S).reduce((t, x) => t + (x.portati ?? []).filter(daControllare).length, 0)
  const o = Object.values(S).reduce((t, x) => t + (x.portati ?? []).filter(y => y.incontro?.stato === 'chiesto').length, 0)
  return [r ? `${r} ${r === 1 ? 'richiesta nuova' : 'richieste nuove'}` : '', c ? `${c} ${c === 1 ? 'persona da controllare' : 'persone da controllare'}` : '', o ? `${o} ${o === 1 ? 'incontro da organizzare' : 'incontri da organizzare'}` : ''].filter(Boolean).join(' · ')
}
// 4-12 (Marco: «i segnalatori devono organizzare un incontro o una chiamata con Sava, che organizzerà tutto, chiuderà o manderà tutto
// a me per la chiusura definitiva»): il segnalatore lo chiede dalla sua pagina con giorno e ora; qui Sava lo fissa, lo fa e decide chi chiude.
const MODI = { incontro: 'Incontro', chiamata: 'Chiamata' }
const STATI_INC = { chiesto: 'Da organizzare', fissato: 'Fissato', fatto: 'Fatto' }
const gg = d => (d ?? '').split('-').reverse().join('-')
const quandoInc = c => `${MODI[c.modo] ?? 'Incontro'} il ${gg(c.giorno)}${c.ora ? ' alle ' + c.ora : ''}`
function incontri (h) {
  const l = []
  for (const [k, x] of Object.entries(S)) (x.portati ?? []).forEach(y => { if (y.incontro?.giorno && y.incontro.stato !== 'fatto') l.push([k, x, y]) })
  if (!l.length) return null
  l.sort((a, b) => (a[2].incontro.stato === 'chiesto' ? 0 : 1) - (b[2].incontro.stato === 'chiesto' ? 0 : 1) || (a[2].incontro.giorno + a[2].incontro.ora).localeCompare(b[2].incontro.giorno + b[2].incontro.ora))
  return h('section', { class: 'blocco', style: 'margin-top: 16px' }, h('h3', {}, `Incontri e chiamate (${l.length})`),
    h('p', { class: 'tenue', style: 'margin: 0 0 8px' }, 'Li chiedono i segnalatori per le persone che portano. Tu li organizzi: li fissi, li fai, e chiudi tu o passi a Marco per la chiusura.'),
    h('div', { class: 'righe' }, l.map(([k, x, y]) => h('a', { class: 'riga', href: '#sg/' + k },
      h('span', { class: 'testo' }, h('b', {}, `${y.nome}${y.comune ? ' · ' + y.comune : ''}`), h('small', {}, [quandoInc(y.incontro), 'da ' + x.nome, y.incontro.nota, y.incontro.chiude === 'marco' ? 'chiude Marco' : ''].filter(Boolean).join(' · '))),
      h('span', { class: 'esito' + (y.incontro.stato === 'chiesto' ? ' att' : '') }, STATI_INC[y.incontro.stato] ?? 'Da organizzare')))))
}
function incontroRiga (h, y, cambia) {
  const c = y.incontro
  if (!c?.giorno) return null
  const metti = o => cambia({ incontro: { ...c, ...o } })
  return h('div', { class: 'incontro' },
    h('small', {}, h('b', {}, `${quandoInc(c)} · ${STATI_INC[c.stato] ?? 'Da organizzare'}`), c.nota ? ' · «' + c.nota + '»' : ''),
    h('div', { class: 'azioni' },
      h('input', { class: 'campo-ig corto', type: 'date', value: c.giorno, title: 'Il giorno', onchange: e => e.target.value && metti({ giorno: e.target.value }) }),
      h('input', { class: 'campo-ig corto', type: 'time', value: c.ora ?? '', title: 'L\'ora', onchange: e => metti({ ora: e.target.value }) }),
      Object.entries(STATI_INC).map(([v, t]) => h('button', { type: 'button', class: 'chip', 'aria-pressed': String((c.stato ?? 'chiesto') === v), onclick: () => metti({ stato: v }) }, t)),
      [['leonardo', 'Chiudo io'], ['marco', 'Passo a Marco']].map(([v, t]) => h('button', { type: 'button', class: 'chip', 'aria-pressed': String((c.chiude ?? 'leonardo') === v), onclick: () => metti({ chiude: v }) }, t))))
}
const id = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60)
const enc = encodeURIComponent
const euro = n => n.toLocaleString('it-IT', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }) + ' €'

// il listino B&B (cervello, «Listino»): canone al mese e avvio
export const PACCHETTI = { base: ['Base', 39, 190], ia: ['Con IA', 59, 290], agenti: ['Con agenti', 99, 490] }
const STATI = [['contatto', 'Link girato'], ['demo', 'Ha visto la demo'], ['prenotato', 'Ha prenotato'], ['pagante', 'Paga'], ['perso', 'Non interessa']]
const SETTORI = ['B&B e affitti brevi', 'Negozi', 'Artigiani e imprese', 'Estetica e parrucchieri', 'Palestre e sport', 'Studi e professionisti', 'Altro']
export const LIVELLI = [
  { n: 1, nome: 'Segnalatore', fa: 'Gira il suo link a chi conosce.', sblocca: ['Il codice e la sua pagina (richiesta, poi codice da Sava)', 'Sava che lo segue', '30 € a cliente + 10% del canone per 12 mesi'], serve: 'l\'accordo firmato.' },
  { n: 2, nome: 'Venditore', fa: 'Fa vedere lui la demo e accompagna il cliente fino alla prenotazione.', sblocca: ['La demo sul tablet con le schede dei giri', 'Le persone da chiamare per la demo, dalla sua zona', '50 € a cliente + 15% del canone per 12 mesi'], serve: '3 clienti paganti e una giornata di demo con Sava.' },
  { n: 3, nome: 'Responsabile di zona', fa: 'Segue una zona e i venditori che ci lavorano.', sblocca: ['La sua zona', '50 € + 15% sui suoi clienti, più il 5% del canone dei clienti della zona per 12 mesi', 'Le riunioni con Marco'], serve: '10 clienti paganti e almeno 2 venditori nella sua zona.' }
]

// mesi di canone già pagati da «paga dal» (AAAA-MM) a oggi, al massimo 12
const mesi = dal => { if (!/^\d{4}-\d{2}$/.test(dal ?? '')) return 0; const [a, m] = dal.split('-').map(Number), d = new Date(); return Math.max(0, Math.min(12, (d.getFullYear() - a) * 12 + d.getMonth() + 1 - m + 1)) }
// per livello: [premio fisso €, parte del canone]. 1 = 30 € + 10%; 2 e 3 = 50 € + 15%; il 3 prende anche il 5% del canone dei clienti della zona (da contare a parte).
// Chi sale entro il 31-3-2027 tiene queste quote almeno fino al 31-3-2028.
const QUOTE = { 1: [30, 0.1], 2: [50, 0.15], 3: [50, 0.15] }
export function premio (c, liv = 1) {
  if (c.stato !== 'pagante') return { maturato: 0, avanti: 0, mesi: 0 }
  const [, canone] = PACCHETTI[c.pacchetto] ?? PACCHETTI.ia, [a, qc] = QUOTE[liv] ?? QUOTE[1]
  const m = mesi(c.pagaDal)
  // il premio fisso matura dopo il primo mese di canone pagato (ricerca 3-12)
  return { maturato: (m >= 1 ? a : 0) + canone * qc * m, avanti: canone * qc * (12 - m), mesi: m }
}
export function conti (x) {
  const p = (x.portati ?? []).map(c => premio(c, x.livello ?? 1))
  const paganti = (x.portati ?? []).filter(c => c.stato === 'pagante').length
  return { portati: (x.portati ?? []).length, paganti, maturato: p.reduce((s, y) => s + y.maturato, 0), avanti: p.reduce((s, y) => s + y.avanti, 0) }
}
function pronto (x) {
  const c = conti(x), liv = x.livello ?? 1
  if (liv === 1 && c.paganti >= 3 && x.giornata) return 'Pronto per il livello 2'
  if (liv === 1 && c.paganti >= 3) return 'Manca la giornata di demo con Sava'
  const venditori = Object.values(S).filter(y => y !== x && (y.livello ?? 1) >= 2 && y.zona && y.zona === x.zona).length
  if (liv === 2 && c.paganti >= 10 && venditori >= 2) return 'Pronto per il livello 3'
  return null
}
const pagina = x => `https://mirionsoftware.com/segnalatori/gestionale/?c=${x.codice}`
// il gestionale del segnalatore con dati di prova, per vedere com'è senza un codice (Marco, 4-12)
const PROVA = 'https://mirionsoftware.com/segnalatori/gestionale/?prova=1'
// i premi già pagati a un segnalatore (Sava li segna: il segnalatore li vede nella sua pagina)
const pagato = x => (x.pagati ?? []).reduce((t, y) => t + (Number(y.euro) || 0), 0)
const benvenuto = x => `Ciao ${x.nome.split(' ')[0]}! Ecco la tua pagina di Mirion: entra con il codice ${x.codice} e il PIN ${x.pin}. Il PIN tienilo per te: il codice invece è nel link che giri, ed è giusto che lo vedano. Ci trovi il tuo link, il QR, le persone che hai segnalato e quanto hai maturato. ${pagina(x)}`

// Sava è il capo dell'area commerciale (Marco, 3-12): tutti stanno sotto di lui e lui sale man mano che salgono i suoi.
// La sua quota è solo sul canone dei clienti PAGANTI portati dalla squadra, mai sull'ingresso di nuovi segnalatori (rete vendita, non piramide).
// Cifre approvate da Marco il 3-12: 3% → 5% con 2 venditori → 7% con un responsabile di zona, per 12 mesi.
// 4-12 (Marco: «lasciali solo a Sava»): gli scalini da capo area si vedono solo quando è entrata Sava con la sua parola d'accesso,
// non a chi usa la demo senza (per esempio un venditore col tablet).
const CAPO = [
  { n: 1, nome: 'Capo area', quota: 0.03, serve: 'si parte da qui' },
  { n: 2, nome: 'Capo area con venditori', quota: 0.05, serve: 'almeno 2 venditori in squadra' },
  { n: 3, nome: 'Capo area con le zone', quota: 0.07, serve: 'almeno 1 responsabile di zona' }
]
function capo () {
  const xs = Object.values(S), v = xs.filter(x => (x.livello ?? 1) >= 2).length, rz = xs.filter(x => (x.livello ?? 1) >= 3).length
  const liv = rz >= 1 ? 3 : v >= 2 ? 2 : 1, q = CAPO[liv - 1].quota
  const pg = xs.flatMap(x => (x.portati ?? []).filter(c => c.stato === 'pagante'))
  const maturato = pg.reduce((t, c) => t + (PACCHETTI[c.pacchetto] ?? PACCHETTI.ia)[1] * q * mesi(c.pagaDal), 0)
  return { liv, q, v, rz, paganti: pg.length, maturato, segnalatori: xs.filter(x => (x.livello ?? 1) === 1).length }
}
function squadra (h) {
  const c = capo(), dopo = CAPO[c.liv]
  return h('section', { class: 'blocco', style: 'margin-top: 16px' }, h('h3', {}, `La squadra di Sava · ${CAPO[c.liv - 1].nome}`),
    h('p', { class: 'tenue', style: 'margin: 0 0 8px' }, `Sotto di te: ${c.segnalatori} segnalatori, ${c.v - c.rz} venditori, ${c.rz} responsabili di zona. Prendi il ${Math.round(c.q * 100)}% del canone dei clienti paganti della squadra per 12 mesi: ${c.paganti} clienti, ${euro(c.maturato)} maturati.` +
      (dopo ? ` Prossimo scalino: ${dopo.serve} → ${Math.round(dopo.quota * 100)}%.` : ' Sei allo scalino più alto.')),
    h('div', { class: 'livelli' }, CAPO.map(l => h('div', { class: 'livello' + (l.n === c.liv ? ' ora' : '') },
      h('span', { class: 'liv-n' }, 'Scalino ' + l.n), h('b', {}, l.nome), h('small', {}, `${Math.round(l.quota * 100)}% del canone dei clienti paganti della squadra`), h('small', { class: 'liv-serve' }, l.serve)))),
    h('p', { class: 'tenue', style: 'margin: 8px 0 0; font-size: .85rem' }, 'Cifre decise da Marco il 3-12. Si guadagna solo sui clienti che pagano, mai sull\'ingresso di nuove persone.'))
}

let NUOVO = false
let NUOVO_C = false
let TOGLI = null
// 4-12 (Marco: «dammi la possibilità di tornare indietro se voglio»): ogni cambio nella scheda si può annullare, uno alla volta
const INDIETRO = []
function metti (k, o, ridisegna) { INDIETRO.push({ k, x: structuredClone(S[k]) }); if (INDIETRO.length > 20) INDIETRO.shift(); S[k] = { ...S[k], ...o, quando: oggi() }; salva(); ridisegna() }
function tornaIndietro (h, ic, k, ridisegna) {
  const n = INDIETRO.filter(u => u.k === k).length
  if (!n) return null
  return h('button', { type: 'button', class: 'pillola forte indietro-fisso', onclick: () => {
    for (let i = INDIETRO.length - 1; i >= 0; i--) if (INDIETRO[i].k === k) { S[k] = INDIETRO[i].x; INDIETRO.splice(i, 1); break }
    salva(); ridisegna()
  } }, ic('indietro'), n === 1 ? 'Torna indietro' : `Torna indietro (${n})`)
}

export function segnalatori ({ h, ic, ridisegna, sid }) {
  return sid && S[sid] ? scheda(h, ic, sid, ridisegna) : elenco(h, ic, ridisegna)
}

function livelli (h, ora) {
  return h('div', { class: 'livelli' }, LIVELLI.map(l => h('div', { class: 'livello' + (l.n === ora ? ' ora' : '') },
    h('span', { class: 'liv-n' }, 'Livello ' + l.n), h('b', {}, l.nome), h('small', {}, l.fa),
    h('ul', {}, l.sblocca.map(t => h('li', {}, t))), h('small', { class: 'liv-serve' }, (l.n === 1 ? 'Per partire: ' : 'Ci si arriva con ') + l.serve))))
}

let ACCETTA = null
function richieste (h, ridisegna) {
  const r = Object.entries(RIC).sort((a, b) => (b[1].quando ?? '').localeCompare(a[1].quando ?? ''))
  if (!r.length) return h('p', { class: 'tenue', style: 'margin-top: 16px' }, 'Le richieste dal sito arrivano qui (con l\'accesso di Sava). Nessuna per ora.')
  const usati = new Set(Object.values(S).map(x => x.codice).filter(Boolean))
  return h('section', { class: 'blocco', style: 'margin-top: 16px' }, h('h3', {}, `Richieste dal sito (${r.length})`),
    h('p', { class: 'tenue', style: 'margin: 0 0 8px' }, 'Chiamale, conoscile, firmate l\'accordo; poi «Accetta» con un codice SG libero (lista nel cervello, «Segnalatori»).'),
    h('div', { class: 'righe' }, r.map(([k, x]) => h('div', { class: 'riga chiamata' },
      h('span', { class: 'testo' }, h('b', {}, `${x.nome} · ${x.zona}`), h('small', {}, [x.telefono, x.mail, x.lavoro, x.conosce?.length ? 'conosce: ' + x.conosce.join(', ') : '', x.come ? 'ci ha conosciuto: ' + x.come : '', x.squadra ? 'numeri visibili alla squadra: sì' : '', 'il ' + (x.quando ?? '').split('-').reverse().join('-')].filter(Boolean).join(' · '))),
      ACCETTA === k ? h('form', { class: 'azioni', onsubmit: e => {
        e.preventDefault(); const c = e.target.codice.value.trim().toUpperCase()
        if (!/^SG-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(c) || usati.has(c)) { e.target.codice.setCustomValidity('Un codice SG libero'); e.target.codice.reportValidity(); return }
        const id2 = id(x.nome + '-' + x.zona)
        S[id2] = { nome: x.nome, zona: x.zona, codice: c, pin: nuovoPin(), recapito: [x.telefono, x.mail].filter(Boolean).join(' · '), livello: 1, visibile: !!x.squadra, settori: [], note: [x.lavoro, x.come].filter(Boolean).join('. '), portati: [], dal: oggi(), quando: oggi() }
        delete RIC[k]; ACCETTA = null; scriviR(); salva(); location.hash = '#sg/' + id2
      } }, h('input', { name: 'codice', placeholder: 'SG-XXXX-XXXX', maxlength: 14, oninput: e => e.target.setCustomValidity('') }), h('button', { type: 'submit', class: 'chip si' }, 'Dai il codice'), h('button', { type: 'button', class: 'chip', onclick: () => { ACCETTA = null; ridisegna() } }, 'Lascia'))
        : h('div', { class: 'azioni' },
          h('a', { class: 'chip', href: 'tel:' + (x.telefono ?? '').replace(/\s/g, '') }, 'Chiama'),
          h('button', { type: 'button', class: 'chip si', onclick: () => { ACCETTA = k; ridisegna() } }, 'Accetta'),
          h('button', { type: 'button', class: 'chip annulla', onclick: () => { if (TOGLI === k) { TOGLI = null; delete RIC[k]; scriviR(); cambiato(); ridisegna() } else { TOGLI = k; ridisegna() } } }, TOGLI === k ? 'Tocca ancora: scarta' : 'Scarta'))))))
}

function elenco (h, ic, ridisegna) {
  chiediVisti(ridisegna)
  const nuove = novita()
  const tutti = Object.entries(S).sort((a, b) => (b[1].livello ?? 1) - (a[1].livello ?? 1) || conti(b[1]).paganti - conti(a[1]).paganti)
  const tot = tutti.reduce((s, [, x]) => { const c = conti(x); return { p: s.p + c.portati, pg: s.pg + c.paganti, m: s.m + c.maturato } }, { p: 0, pg: 0, m: 0 })
  const form = NUOVO ? h('form', { class: 'form-ig', onsubmit: e => {
    e.preventDefault(); const f = e.target, nome = f.nome.value.trim(); if (!nome) return
    const codice = f.codice.value.trim().toUpperCase(), k = id(nome + '-' + (f.zona.value || 'x'))
    S[k] = { nome, zona: f.zona.value.trim(), codice: /^SG-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(codice) ? codice : '', pin: nuovoPin(), livello: 1, settori: [], portati: [], dal: oggi(), quando: oggi() }
    NUOVO = false; salva(); location.hash = '#sg/' + k
  } },
  h('input', { name: 'nome', placeholder: 'Nome e cognome', required: true, maxlength: 60 }),
  h('input', { name: 'zona', placeholder: 'Zona (es. Ivrea, Torino nord)', maxlength: 40 }),
  h('input', { name: 'codice', placeholder: 'Codice SG-…', maxlength: 14 }),
  h('button', { type: 'submit', class: 'chip si' }, 'Aggiungi'), h('button', { type: 'button', class: 'chip', onclick: () => { NUOVO = false; ridisegna() } }, 'Lascia')) : null
  // 4-12 (Marco: «danne uno a Sava con il pieno controllo dei segnalatori»; «fargli vedere professionalità e controllo»): una pagina
  // tutta per i segnalatori, separata dai giri. In cima quello che aspetta Sava, poi le persone, la bacheca, i suoi conti e le regole.
  const attivi = tutti.filter(([, x]) => x.codice && x.pin && !x.pausa).length, pausa = tutti.filter(([, x]) => x.pausa).length
  const daPagare = tutti.reduce((t, [, x]) => t + Math.max(0, conti(x).maturato - pagato(x)), 0)
  return h('main', { class: 'card' },
    h('div', { class: 'capo' }, h('a', { class: 'torna', href: './' }, ic('indietro'), 'I giri'), h('h1', {}, 'Il gestionale dei segnalatori'),
      h('p', { class: 'sotto' }, 'Gli amici che portano clienti a Mirion. Qui li accetti, li attivi o li metti in pausa, segui ogni persona che portano, segni i premi pagati e scrivi alla squadra. Loro vedono solo la loro pagina.')),
    barra(h),
    !dentro() ? h('p', { class: 'avviso' }, 'Entra con la tua parola d\'accesso: le richieste, le persone e la bacheca stanno sul server e arrivano qui solo con l\'accesso.') : null,
    nuove ? h('p', { class: 'avviso' }, 'Da vedere: ' + nuove + '.') : null,
    h('div', { class: 'contatori' },
      h('div', { class: 'contatore' }, h('b', {}, attivi), h('small', {}, `segnalatori attivi${pausa ? ` (${pausa} in pausa)` : ''}`)),
      h('div', { class: 'contatore' }, h('b', {}, tot.p), h('small', {}, 'persone portate')),
      h('div', { class: 'contatore' }, h('b', {}, tot.pg), h('small', {}, 'clienti che pagano')),
      h('div', { class: 'contatore' }, h('b', {}, euro(daPagare)), h('small', {}, 'premi da pagare'))),
    richieste(h, ridisegna),
    incontri(h),
    h('h3', { style: 'margin-top: 20px' }, 'I segnalatori'),
    tutti.length ? h('div', { class: 'righe' }, tutti.map(([k, x]) => { const c = conti(x), p = pronto(x), dc = (x.portati ?? []).filter(daControllare).length
      return h('a', { class: 'riga', href: '#sg/' + k }, h('span', { class: 'num' }, x.livello ?? 1),
        h('span', { class: 'testo' }, h('b', {}, x.nome), h('small', {}, [`${LIVELLI[(x.livello ?? 1) - 1].nome}${x.zona ? ' · ' + x.zona : ''} · ${c.portati} portati, ${c.paganti} pagano · ${euro(c.maturato)} maturati`, aperto(x)].filter(Boolean).join(' · '))),
        x.pausa ? h('span', { class: 'esito att' }, 'In pausa') : (x.portati ?? []).some(y => y.incontro?.stato === 'chiesto') ? h('span', { class: 'esito att' }, 'Incontro da organizzare') : dc ? h('span', { class: 'esito att' }, `${dc} da controllare`) : x.codice && !x.pin ? h('span', { class: 'esito att' }, 'Manca il PIN') : p ? h('span', { class: 'esito att' }, p) : h('span', { class: 'esito' }, 'Attivo'), ic('freccia')) })) : h('p', { class: 'vuoto' }, 'Ancora nessuno. Accetta una richiesta, o aggiungi qui un amico con il suo codice SG.'),
    form ?? h('button', { type: 'button', class: 'pillola forte grande', onclick: () => { NUOVO = true; ridisegna() } }, ic('cuore'), 'Aggiungi un segnalatore'),
    h('a', { class: 'pillola grande', href: PROVA, target: '_blank', rel: 'noopener' }, ic('occhio'), 'Guarda il gestionale come lo vede un segnalatore (prova)'),
    bacheca(h, ridisegna),
    dentro() ? squadra(h) : null,
    h('details', { class: 'come', style: 'margin-top: 16px' }, h('summary', {}, h('b', {}, 'Le regole e i livelli (solo per te)')), h('ol', {},
      h('li', {}, 'Cosa fa il segnalatore (Marco, 4-12): ci porta follower su Instagram (@mirion.isvs) e, quando qualcuno è interessato, organizza con te un incontro o una chiamata. Tu organizzi tutto e chiudi, oppure passi a Marco per la chiusura definitiva.'),
      h('li', {}, 'Al segnalatore: 30 € a cliente, quando ha pagato il primo mese, e il 10% del canone per 12 mesi, solo sui clienti che pagano. I clienti non pagano l\'avvio.'),
      h('li', {}, 'Oppure, per chi ha un\'attività: dopo 2-3 clienti paganti, Mirion base senza canone (solo funzioni che esistono già).'),
      h('li', {}, 'Si paga da gennaio 2027, con la P.IVA: ricevuta di prestazione occasionale e accordo semplice firmato prima. A gennaio tutto insieme, poi ogni mese quando i premi arrivano a 25 €. Segna qui ogni pagamento: il segnalatore lo vede nella sua pagina.'),
      h('li', {}, 'Condizioni di lancio fino al 31-3-2027; poi possono cambiare con avviso. I premi già maturati restano.'),
      h('li', {}, 'Per ora niente crescita (Marco, 4-12: il guadagno è ancora basso): il segnalatore vede solo il livello base, e dei livelli si parla eventualmente a voce. Qui sotto restano le cifre pensate il 3-12, solo per te.'),
      h('li', {}, 'Tutti stanno sotto Sava, capo dell\'area commerciale. Premi solo su clienti che pagano, mai per aver fatto entrare qualcuno.'),
      h('li', {}, 'Ognuno ha il suo codice SG (lista nel cervello, «Segnalatori») e un PIN che dai solo a lui: il codice è nel link che gira, il PIN no.')),
      livelli(h, 0)),
    h('p', { class: 'piede' }, 'Le richieste arrivano da mirionsoftware.com/segnalatori/. Col codice e il PIN il segnalatore vede solo la sua pagina, senza le tue note. I premi qui sono un conto indicativo; quello che vale è l\'accordo firmato.'))
}

// i progressi di un segnalatore, come il trainer vede i suoi clienti in Mirion Fit (Marco, 3-12 21:44: «Sava può vederli tutto
// come in Mirion Fit e Trainer, con dove fanno i progressi»): il percorso delle persone portate, gli ultimi 6 mesi (persone portate
// e premi maturati mese per mese), quanto manca al livello dopo e l'ultima volta che si è mosso.
const ORDINE = ['contatto', 'demo', 'prenotato', 'pagante']
function sei () { const d = new Date(), l = []; for (let i = 5; i >= 0; i--) { const x = new Date(d.getFullYear(), d.getMonth() - i, 1); l.push(`${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}`) } return l }
const NOMI_MESI = ['gen', 'feb', 'mar', 'apr', 'mag', 'giu', 'lug', 'ago', 'set', 'ott', 'nov', 'dic']
function progressi (h, x) {
  const ps = x.portati ?? [], liv = x.livello ?? 1, [qa, qc] = QUOTE[liv] ?? QUOTE[1], mesiL = sei()
  const passo = ORDINE.map((st, i) => ps.filter(p => ORDINE.indexOf(p.stato) >= i).length)
  const portatiMese = mesiL.map(m => ps.filter(p => (p.dal ?? '').slice(0, 7) === m).length)
  const premiMese = mesiL.map(m => ps.filter(p => p.stato === 'pagante' && /^\d{4}-\d{2}$/.test(p.pagaDal ?? '')).reduce((t, p) => {
    const [, canone] = PACCHETTI[p.pacchetto] ?? PACCHETTI.ia, [a1, m1] = p.pagaDal.split('-').map(Number), [a2, m2] = m.split('-').map(Number), n = (a2 - a1) * 12 + m2 - m1
    if (n < 0 || n > 11) return t
    return t + canone * qc + (n === 0 ? qa : 0)
  }, 0))
  const maxP = Math.max(1, ...portatiMese), maxE = Math.max(1, ...premiMese)
  const paganti = passo[3], serve = liv === 1 ? 3 : liv === 2 ? 10 : 0
  const ultima = ps.map(p => p.dal ?? '').sort().pop(), ap = aperto(x)
  const barre = (vals, max, fmt) => h('div', { class: 'mesi' }, vals.map((v, i) => h('div', { class: 'mese' },
    h('small', {}, fmt(v)), h('i', { style: `height: ${Math.round(v / max * 100)}%` }), h('span', {}, NOMI_MESI[Number(mesiL[i].slice(5)) - 1]))))
  return h('section', { class: 'blocco' }, h('h3', {}, 'I suoi progressi'),
    h('div', { class: 'percorso' }, ['Link girato', 'Ha visto la demo', 'Ha prenotato', 'Paga'].map((t, i) => h('div', { class: 'tappa' }, h('b', {}, passo[i]), h('small', {}, t)))),
    h('div', { class: 'due' },
      h('div', {}, h('p', { class: 'tenue', style: 'margin: 10px 0 4px' }, 'Persone portate, mese per mese'), barre(portatiMese, maxP, v => v || '')),
      h('div', {}, h('p', { class: 'tenue', style: 'margin: 10px 0 4px' }, 'Premi maturati, mese per mese'), barre(premiMese, maxE, v => v ? Math.round(v) + ' €' : ''))),
    serve ? h('div', {}, h('p', { class: 'tenue', style: 'margin: 12px 0 4px' }, `Verso ${LIVELLI[liv].nome}: ${paganti} clienti paganti su ${serve}${liv === 1 ? (x.giornata ? ', giornata di demo fatta' : ', manca la giornata di demo') : ''}`),
      h('div', { class: 'barra-liv' }, h('i', { style: `width: ${Math.min(100, paganti / serve * 100)}%` }))) : h('p', { class: 'tenue', style: 'margin: 12px 0 0' }, 'È al livello più alto.'),
    h('p', { class: 'tenue', style: 'margin: 10px 0 0; font-size: 14px' }, (ultima ? `L'ultima persona portata: il ${ultima.split('-').reverse().join('-')}.` : 'Non ha ancora portato nessuno: magari una telefonata per aiutarlo a partire.') + (ap ? ` Il suo ${ap}.` : '')))
}

// i premi: maturati, già pagati (li segna Sava, con la data), da pagare. Il segnalatore vede le stesse cifre nella sua pagina.
function premiPagati (h, x, set) {
  const c = conti(x), pg = pagato(x), resta = Math.max(0, c.maturato - pg)
  return h('section', { class: 'blocco' }, h('h3', {}, 'I premi'),
    h('div', { class: 'contatori' },
      h('div', { class: 'contatore' }, h('b', {}, euro(c.maturato)), h('small', {}, 'maturati')),
      h('div', { class: 'contatore' }, h('b', {}, euro(pg)), h('small', {}, 'già pagati')),
      h('div', { class: 'contatore' }, h('b', {}, euro(resta)), h('small', {}, resta >= 25 ? 'da pagare' : 'da pagare (sotto i 25 € si somma al mese dopo)'))),
    (x.pagati ?? []).length ? h('div', { class: 'righe' }, x.pagati.map((y, i) => h('div', { class: 'riga chiamata' },
      h('span', { class: 'testo' }, h('b', {}, euro(Number(y.euro) || 0)), h('small', {}, 'pagato il ' + String(y.quando).split('-').reverse().join('-'))),
      h('div', { class: 'azioni' }, h('button', { type: 'button', class: 'chip annulla', onclick: () => set({ pagati: x.pagati.filter((_, j) => j !== i) }) }, 'Togli'))))) : null,
    h('form', { class: 'form-ig', style: 'padding: 10px 0 0', onsubmit: e => {
      e.preventDefault(); const f = e.target, n = Number(String(f.euro.value).replace(',', '.'))
      if (!(n > 0)) { f.euro.setCustomValidity('Scrivi quanto hai pagato'); f.euro.reportValidity(); return }
      set({ pagati: [...(x.pagati ?? []), { quando: f.quando.value || oggi(), euro: Math.round(n * 100) / 100 }] })
    } }, h('input', { name: 'euro', inputmode: 'decimal', placeholder: 'Euro pagati', oninput: e => e.target.setCustomValidity('') }), h('input', { name: 'quando', type: 'date', value: oggi() }),
      h('button', { type: 'submit', class: 'chip si' }, 'Segna il pagamento')),
    h('p', { class: 'tenue', style: 'margin: 6px 0 0; font-size: 14px' }, 'Da gennaio 2027, con la P.IVA e la ricevuta di prestazione occasionale.'))
}
// un messaggio di Leonardo solo per lui: lo trova in cima alla sua pagina
function avvisoPer (h, x, set) {
  return h('section', { class: 'blocco' }, h('h3', {}, 'Un messaggio solo per lui'),
    h('p', { class: 'tenue', style: 'margin: 0 0 8px' }, 'Lo vede in cima alla sua pagina, firmato Leonardo. Per tutta la squadra c\'è la bacheca.'),
    h('form', { class: 'form-ig', style: 'padding: 0', onsubmit: e => {
      e.preventDefault(); const t = e.target.testo.value.trim()
      set({ avviso: t ? { testo: t.slice(0, 400), quando: oggi() } : null })
    } }, h('input', { name: 'testo', value: x.avviso?.testo ?? '', maxlength: 400, placeholder: 'Es. Ottimo lavoro con La Serra: la chiamo giovedì' }),
      h('button', { type: 'submit', class: 'chip si' }, x.avviso?.testo ? 'Cambia' : 'Manda'),
      x.avviso?.testo ? h('button', { type: 'button', class: 'chip annulla', onclick: () => set({ avviso: null }) }, 'Togli') : null),
    x.avviso?.testo ? h('p', { class: 'tenue', style: 'margin: 6px 0 0; font-size: 14px' }, 'Mandato il ' + x.avviso.quando.split('-').reverse().join('-') + '.') : null)
}

let PIN_NUOVO = null
function scheda (h, ic, k, ridisegna) {
  chiediVisti(ridisegna)
  const x = S[k], c = conti(x), p = pronto(x), liv = x.livello ?? 1
  const set = o => metti(k, o, ridisegna)
  const cambiaPortato = (i, o) => { const l = [...(x.portati ?? [])]; l[i] = { ...l[i], ...o }; set({ portati: l }) }
  const copia = (t, e) => navigator.clipboard?.writeText(t).then(() => { e.target.textContent = 'Copiato' }, () => {})
  const campo = (t, chiave, ph) => h('label', { class: 'campo-app' }, h('span', { class: 'tenue' }, t),
    h('input', { value: x[chiave] ?? '', placeholder: ph ?? '', onchange: e => {
      const v = e.target.value.trim()
      if (chiave !== 'codice') return set({ [chiave]: v })
      const c = v.toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/^(..)(....)(....)$/, '$1-$2-$3')
      if (c && (!/^SG-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(c) || Object.entries(S).some(([k2, y]) => k2 !== k && y.codice === c))) { e.target.setCustomValidity('Un codice SG libero, come SG-XXXX-XXXX'); e.target.reportValidity(); return }
      e.target.setCustomValidity(''); set({ codice: c })
    } }))
  return h('main', { class: 'card' },
    tornaIndietro(h, ic, k, ridisegna),
    h('div', { class: 'capo' }, h('a', { class: 'torna', href: '#' }, ic('indietro'), 'I segnalatori'),
      h('p', { class: 'tenue' }, `Livello ${liv} · ${LIVELLI[liv - 1].nome}${x.dal ? ' · con noi dal ' + x.dal.split('-').reverse().join('-') : ''}`),
      h('h1', {}, x.nome), h('p', { class: 'sotto' }, [x.zona, x.codice, x.pausa ? 'in pausa' : x.codice && x.pin ? 'attivo' : ''].filter(Boolean).join(' · ') || 'Zona e codice da scrivere')),
    // il pieno controllo (Marco, 4-12): attivo o in pausa (in pausa non entra nella sua pagina e sparisce dalla classifica)
    h('div', { class: 'strade' },
      h('button', { type: 'button', class: 'pillola', onclick: () => set({ pausa: !x.pausa }) }, ic(x.pausa ? 'freccia' : 'pausa'), x.pausa ? 'Riattiva la sua pagina' : 'Metti in pausa'),
      x.codice && x.pin ? h('a', { class: 'pillola', href: pagina(x), target: '_blank', rel: 'noopener' }, ic('occhio'), 'La sua pagina') : null),
    x.pausa ? h('p', { class: 'avviso' }, 'In pausa: non entra nella sua pagina e non compare nella classifica. Le persone e i premi restano.') : null,
    p ? h('p', { class: 'avviso' }, p + (p.startsWith('Pronto') ? ': parlane con Marco.' : '.')) : null,
    x.codice && !x.pin ? h('p', { class: 'avviso' }, 'Manca il PIN: senza, non entra nella sua pagina. Fallo qui sotto e daglielo in privato.') : null,
    h('div', { class: 'contatori' },
      h('div', { class: 'contatore' }, h('b', {}, c.portati), h('small', {}, 'contatti portati')),
      h('div', { class: 'contatore' }, h('b', {}, c.paganti), h('small', {}, 'clienti paganti')),
      h('div', { class: 'contatore' }, h('b', {}, euro(c.maturato)), h('small', {}, 'maturati finora')),
      h('div', { class: 'contatore' }, h('b', {}, euro(c.avanti)), h('small', {}, 'ancora da maturare'))),
    progressi(h, x),
    premiPagati(h, x, set),
    avvisoPer(h, x, set),
    x.scelta === 'mirion' ? h('p', { class: 'tenue' }, c.paganti >= 2 ? 'Ha scelto Mirion base senza canone per la sua attività: con ' + c.paganti + ' clienti paganti ci siamo (decide Marco fra 2 e 3).' : 'Ha scelto Mirion base senza canone: arriva dopo 2-3 clienti paganti.') : null,
    h('section', { class: 'blocco' }, h('h3', {}, 'Per conoscerlo'),
      h('div', { class: 'due' },
        h('div', {}, campo('Zona dove si muove', 'zona', 'Es. Ivrea e Canavese'), campo('Codice personale', 'codice', 'SG-XXXX-XXXX'), campo('Recapito (solo se è d\'accordo)', 'recapito', 'Telefono o mail')),
        h('div', {},
          h('p', { class: 'tenue', style: 'margin: 0 0 6px' }, 'Settori che conosce'),
          h('div', { class: 'chips' }, SETTORI.map(t => h('button', { type: 'button', class: 'chip', 'aria-pressed': String((x.settori ?? []).includes(t)), onclick: () => set({ settori: (x.settori ?? []).includes(t) ? x.settori.filter(y => y !== t) : [...(x.settori ?? []), t] }) }, t))),
          h('p', { class: 'tenue', style: 'margin: 12px 0 6px' }, 'Il premio che vuole'),
          h('div', { class: 'chips' }, [['soldi', 'Il premio in euro'], ['mirion', 'Mirion per la sua attività']].map(([v, t]) => h('button', { type: 'button', class: 'chip', 'aria-pressed': String((x.scelta ?? 'soldi') === v), onclick: () => set({ scelta: v }) }, t))))),
      h('textarea', { class: 'nota-esito', rows: 3, placeholder: 'Chi è, come lo conosciamo, che lavoro fa, chi conosce, come lavora (puntuale? porta contatti buoni?)', onchange: e => set({ note: e.target.value }) }, x.note ?? '')),
    h('section', { class: 'blocco' }, h('h3', {}, 'Livello'),
      h('div', { class: 'chips' }, LIVELLI.map(l => h('button', { type: 'button', class: 'chip', 'aria-pressed': String(liv === l.n), onclick: () => set({ livello: l.n }) }, `${l.n} · ${l.nome}`))),
      h('div', { class: 'chips', style: 'margin-top: 10px' },
        h('button', { type: 'button', class: 'chip', 'aria-pressed': String(!!x.accordo), onclick: () => set({ accordo: !x.accordo }) }, 'Accordo firmato'),
        h('button', { type: 'button', class: 'chip', 'aria-pressed': String(!!x.giornata), onclick: () => set({ giornata: !x.giornata }) }, 'Giornata di demo con Sava')),
      h('p', { class: 'tenue', style: 'margin: 6px 0 0; font-size: 14px' }, x.visibile ? 'Mostra i suoi numeri alla squadra (lo decide lui dalla sua pagina).' : 'Non mostra i suoi numeri alla squadra (lo decide lui dalla sua pagina).'),
      livelli(h, liv)),
    h('section', { class: 'blocco' }, h('h3', {}, 'Contatti portati'),
      (x.portati ?? []).length ? h('div', { class: 'righe' }, x.portati.map((y, i) => { const pr = premio(y, x.livello ?? 1)
        return h('div', { class: 'riga chiamata' },
          h('span', { class: 'testo' }, h('b', {}, y.nome, daControllare(y) ? h('span', { class: 'esito att', style: 'margin-left: 8px' }, y.da === 'prenota' ? 'Ha prenotato dal sito: da controllare' : 'Segnalata da lui: da controllare') : null), h('small', {}, `${y.comune || 'comune da scrivere'} · ${PACCHETTI[y.pacchetto]?.[0] ?? 'pacchetto da scegliere'}` + (y.prenotaSito ? ` · prenotato dal sito il ${y.prenotaSito.split('-').reverse().join('-')}` : '') + (y.ricorda ? ` · lui la ricontatta il ${y.ricorda.split('-').reverse().join('-')}` : '') + (y.stato === 'pagante' ? ` · ${pr.mesi} ${pr.mesi === 1 ? 'mese pagato' : 'mesi pagati'} · ${euro(pr.maturato)} maturati` : ''))),
          h('div', { class: 'azioni' },
            daControllare(y) ? h('button', { type: 'button', class: 'chip si', onclick: () => cambiaPortato(i, { controllato: true }) }, 'Controllata') : null,
            h('select', { class: 'campo-ig', onchange: e => cambiaPortato(i, { stato: e.target.value }) }, STATI.map(([v, t]) => h('option', { value: v, selected: y.stato === v || null }, t))),
            h('select', { class: 'campo-ig', onchange: e => cambiaPortato(i, { pacchetto: e.target.value }) }, Object.entries(PACCHETTI).map(([v, [t]]) => h('option', { value: v, selected: y.pacchetto === v || null }, t))),
            y.stato === 'pagante' ? h('input', { class: 'campo-ig corto', type: 'month', value: y.pagaDal ?? '', title: 'Paga dal mese', onchange: e => cambiaPortato(i, { pagaDal: e.target.value }) }) : null),
          incontroRiga(h, y, o => cambiaPortato(i, o))) })) : h('p', { class: 'vuoto' }, 'Ancora nessuno. Quando qualcuno prenota col suo codice, aggiungilo qui.'),
      NUOVO_C ? h('form', { class: 'form-ig', style: 'padding: 10px 0 0', onsubmit: e => {
        e.preventDefault(); const f = e.target; if (!f.nome.value.trim()) return
        NUOVO_C = false; set({ portati: [...(x.portati ?? []), { nome: f.nome.value.trim(), comune: f.comune.value.trim(), stato: 'contatto', pacchetto: 'ia', avvio: new Date().toISOString().slice(0, 10) <= '2026-12-31' ? 'entro31' : 'pieno', dal: oggi() }] })
      } }, h('input', { name: 'nome', placeholder: 'Struttura o attività', required: true }), h('input', { name: 'comune', placeholder: 'Comune' }),
        h('button', { type: 'submit', class: 'chip si' }, 'Aggiungi'), h('button', { type: 'button', class: 'chip', onclick: () => { NUOVO_C = false; ridisegna() } }, 'Lascia'))
        : h('div', { class: 'strade' }, h('button', { type: 'button', class: 'pillola', onclick: () => { NUOVO_C = true; ridisegna() } }, 'Aggiungi un contatto portato'))),
    x.codice ? h('section', { class: 'blocco' }, h('h3', {}, 'Come entra nella sua pagina'),
      h('div', { class: 'contatori' },
        h('div', { class: 'contatore' }, h('b', {}, x.codice), h('small', {}, 'codice (sta nel link che gira)')),
        h('div', { class: 'contatore' }, h('b', {}, x.pin || '—'), h('small', {}, 'PIN (solo per lui)'))),
      h('div', { class: 'strade', style: 'margin: 10px 0' }, h('button', { type: 'button', class: 'pillola', onclick: () => {
        if (x.pin && PIN_NUOVO !== k) { PIN_NUOVO = k; ridisegna(); return }
        PIN_NUOVO = null; set({ pin: nuovoPin() })
      } }, !x.pin ? 'Fai il PIN' : PIN_NUOVO === k ? 'Tocca ancora: PIN nuovo (deve rientrare)' : 'Cambia il PIN')),
      x.pin ? h('p', { class: 'frase messaggio', style: 'margin: 0 0 10px !important' }, benvenuto(x)) : null,
      x.pin ? h('div', { class: 'strade' },
        h('button', { type: 'button', class: 'pillola', onclick: e => copia(benvenuto(x), e) }, 'Copia'),
        h('a', { class: 'pillola', href: 'https://wa.me/?text=' + enc(benvenuto(x)), target: '_blank', rel: 'noopener' }, 'WhatsApp'),
        h('a', { class: 'pillola', href: pagina(x), target: '_blank', rel: 'noopener' }, 'Apri la sua pagina')) : null) : null,
    h('div', { class: 'strade', style: 'margin-top: 18px' }, h('button', { type: 'button', class: 'chip annulla', onclick: () => { if (TOGLI === k) { TOGLI = null; delete S[k]; salva(); location.hash = '' } else { TOGLI = k; ridisegna() } } }, TOGLI === k ? 'Tocca ancora per togliere davvero' : 'Togli dai segnalatori')))
}
