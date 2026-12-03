// Le demo guidate per settore, aperte dalla tessera del volantino (Marco, 1-12-2026: «scegli dei target, costruisci delle demo guidate
// come quelle di Monterosa e immobiliare … un funnel dove stampiamo dei volantini con dentro una tessera con un codice che porta
// all'Alpha, dove inserendo il codice si attiva la demo relativa alla nicchia … e poi un funnel che li porta a contattarci»).
// Un motore solo e un file di dati per settore (bb.js, artigiani.js, estetica.js, palestre.js): le pagine sono fatte di blocchi
// (numeri, liste, IA, automatismi, settimana, chat…), la guida segue la pagina, in ogni passo V / X / nota, alla fine «La vostra
// lista» con invio a Marco, il suo contatto diretto e (dal 2-12) il link a «Prenota il vostro posto» sul sito, dove stanno prezzi e posti. Le scelte restano nel browser, sotto
// «mirion-demo:nicchie», finché non si preme «Invia» (dal 2-12 la lista va al server di Mirion Alpha, POST /lista, oppure per mail). Il codice della tessera dice il settore (le due lettere davanti) e finisce nella mail, così Marco sa
// quale volantino ha funzionato.
import { ic as icona } from './icone.js'
import BB from './bb.js'
import ARTIGIANI from './artigiani.js'
import ESTETICA from './estetica.js'
import PALESTRE from './palestre.js'
import GUIDE from './guide.js'
import { leggiCodice, codiceVero } from './codice.js'

// 2-12: le palestre (PA) al posto di ristoranti e agriturismi (RI), con dentro Mirion Fit e la sua promozione
const NICCHIE = { bb: BB, ar: ARTIGIANI, be: ESTETICA, pa: PALESTRE, ga: GUIDE }
// le scelte arrivano a Marco (indirizzo dato da lui, 30-11); il contatto diretto è il suo numero, mai quello di Sava
const DESTINATARIO = 'marcogiani98mail@gmail.com'
const TELEFONO = '+393926980523'
// dal 2-12 la lista arriva anche dritta al server di Mirion Alpha (POST /lista): Marco la trova nella casella Alpha
const SERVER = 'https://ktjvftzenaqovxrdfphm.supabase.co/functions/v1/alpha'
const Q = new URLSearchParams(location.search)
const MEMO = 'mirion-demo:nicchie'
let tessera = null
try { tessera = JSON.parse(localStorage.getItem(MEMO + ':tessera')) } catch {}
{
  // solo i codici delle tessere vere (Marco, 1-12 sera): anche quello salvato nel browser si ricontrolla
  if (tessera?.codice && !(await codiceVero(tessera))) { tessera = null; try { localStorage.removeItem(MEMO + ':tessera') } catch {} }
  const letto = leggiCodice(Q.get('t')), daUrl = letto && (await codiceVero(letto)) ? letto : null
  if (daUrl) { tessera = daUrl; try { localStorage.setItem(MEMO + ':tessera', JSON.stringify(tessera)) } catch {} }
  else if (Q.get('t')) tessera = null // un codice sbagliato non apre la demo di prima
  else if (Q.get('n') && NICCHIE[Q.get('n')]) tessera = { nicchia: Q.get('n'), codice: null } // per Sava e le prove: ?n=bb
}
// 2-12 notte (Marco: «gli personalizziamo la visita»): sul tablet di Sava la demo B&B prende il nome della struttura che sta
// visitando. ?n=bb&a=<nome>&c=<comune>: il nome prende il posto di quello inventato in tutte le pagine, il nome e il comune sono già
// scritti in «La vostra lista», e le scelte di ogni struttura restano a parte (non si mescolano con quelle della visita prima).
// Solo dati che la struttura pubblica; niente dal portale degli ospiti.
const VISITA = tessera?.nicchia === 'bb' && Q.get('a')?.trim() ? { a: Q.get('a').trim().slice(0, 60), c: (Q.get('c') ?? '').trim().slice(0, 40) } : null
const perVisita = n => {
  if (!VISITA || !n?.attivita) return n
  const finto = JSON.stringify(n.attivita).slice(1, -1), vero = JSON.stringify(VISITA.a).slice(1, -1)
  return { ...JSON.parse(JSON.stringify(n).replaceAll(finto, vero)), attivita: VISITA.a }
}
const N = tessera ? perVisita(NICCHIE[tessera.nicchia]) : null
// 3-12-2026 (Marco: «facciamo anche delle app dedicate per queste professioni lato cliente e inseriamole nella demo»): in ogni settore
// una pagina «App dei clienti» con l'app vera del cliente (../cliente/, dentro un telefono) e accanto quello che arriva all'attività
// quando il cliente tocca qualcosa (l'app lo manda con postMessage). La guida ci passa prima della lista.
const CLIENTE = {
  bb: { chi: 'gli ospiti', nome: 'L\'app dei vostri ospiti', punti: ['Per il B&B e per le case su Airbnb, senza reception', 'Check-in online prima di arrivare, con la schedina pronta per voi', 'Il codice della cassetta il giorno dell\'arrivo', 'La guida della casa e i vostri consigli', 'Richieste in più e tassa di soggiorno', 'I messaggi, nella lingua dell\'ospite'] },
  ar: { chi: 'i clienti', nome: 'L\'app dei vostri clienti', punti: ['Chiedono un intervento con foto e urgenza', 'Accettano il preventivo con un tocco', 'Seguono lo stato del lavoro e quando arriva il tecnico', 'Il libretto dell\'impianto e la manutenzione da prenotare'] },
  be: { chi: 'le clienti', nome: 'L\'app delle vostre clienti', punti: ['Prenotano da sole, a qualunque ora', 'Spostano o annullano senza telefonare', 'Il promemoria il giorno prima', 'La tessera punti e le promozioni'] },
  pa: { chi: 'gli iscritti', nome: 'L\'app dei vostri iscritti', punti: ['Prenotano i corsi e la lista d\'attesa', 'Entrano con il codice sul telefono', 'Rinnovano l\'abbonamento prima che scada', 'Aprono la scheda del trainer su Mirion Fit'] },
  ga: { chi: 'i clienti', nome: 'L\'app di chi va in montagna con voi', punti: ['Prenotano uscite e lezioni', 'Pagano la caparra e firmano la liberatoria', 'Lo zaino e il punto di ritrovo', 'La conferma con il meteo la sera prima'] }
}
if (N && CLIENTE[N.k] && !N.pagine.some(p => p.id === 'cliente')) {
  const C = CLIENTE[N.k]
  N.pagine = [...N.pagine, { id: 'cliente', nome: 'App dei clienti', icona: 'device-mobile', titolo: C.nome, sotto: `Con il vostro nome, nello stile di Mirion. Quello che fanno ${C.chi} arriva da solo in Mirion.`,
    spiega: [`L'app che usano ${C.chi}: si installa dal browser, senza store, con il nome di ${N.attivita}. Provatela nel telefono qui sotto.`, 'Ogni cosa che fanno arriva nel vostro Mirion, nella pagina giusta: niente da ricopiare.'],
    blocchi: [{ tipo: 'appcliente', ...C }] }]
  N.guida = [...N.guida, { pagina: 'cliente', sel: '#app-cliente', t: C.nome, d: `L'app che usano ${C.chi}, con il nome di ${N.attivita}. Quello che fanno arriva da solo nel vostro Mirion.`, fai: 'Toccate un tasto nel telefono: in «Cosa arriva a voi» vedete subito quello che arriva nel vostro Mirion.', come: 'Si installa dal browser, senza store.' }]
}
const CHIAVE = MEMO + ':' + (N?.k ?? 'nessuna') + (tessera?.codice ? ':' + tessera.codice : '') + (VISITA ? ':visita:' + VISITA.a.toLowerCase() : '')

// ---------- utilità ----------
const PROPRIE = {
  manubrio: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"><path d="M80,128H176"/><rect x="48" y="72" width="32" height="112" rx="8"/><rect x="176" y="72" width="32" height="112" rx="8"/><path d="M48,104H24v48H48M208,104h24v48H208"/></g>',
  letto: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"><path d="M24,208V56"/><path d="M24,168H232v40"/><path d="M104,168V104h104a24,24,0,0,1,24,24v40"/><circle cx="64" cy="128" r="20"/></g>',
  chiave: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"><circle cx="84" cy="172" r="44"/><path d="M115,141,212,44"/><path d="M180,76l28,28"/><path d="M156,100l20,20"/></g>',
  euro: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"><path d="M184,64a72,72,0,1,0,0,128"/><path d="M40,112h96M40,144h88"/></g>',
  stella: '<path fill="none" stroke="currentColor" stroke-width="16" stroke-linejoin="round" d="M128,24l31,64,70,9-51,49,13,70-63-34-63,34,13-70L27,97l70-9Z"/>',
  chat: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"><path d="M45,190A96,96,0,1,1,66,211L32,224Z"/><path d="M92,124h72M92,156h48"/></g>',
  robot: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"><rect x="40" y="72" width="176" height="136" rx="28"/><path d="M128,72V32"/><circle cx="128" cy="28" r="6" fill="currentColor"/><circle cx="92" cy="132" r="12" fill="currentColor"/><circle cx="164" cy="132" r="12" fill="currentColor"/><path d="M100,172h56"/></g>',
  fulmine: '<path fill="none" stroke="currentColor" stroke-width="16" stroke-linejoin="round" d="M144,24,48,144h72l-8,88,96-120H136Z"/>',
  spina: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"><path d="M96,32V80M160,32V80"/><path d="M64,80H192v40a64,64,0,0,1-128,0Z"/><path d="M128,184v40"/></g>',
  scopa: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"><path d="M200,32,128,128"/><path d="M96,112l64,48-24,64c-40,0-88-32-104-64Z"/></g>',
  grafico: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round"><path d="M40,216H224"/><path d="M72,184V128M120,184V88M168,184V112M216,184V56"/></g>',
  documento: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"><path d="M152,32H64a8,8,0,0,0-8,8V216a8,8,0,0,0,8,8H192a8,8,0,0,0,8-8V80Z"/><path d="M152,32V80h48"/><path d="M96,136h64M96,168h64"/></g>',
  attrezzo: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"><path d="M152,40a56,56,0,0,0-52,76L40,176a22,22,0,0,0,32,32l60-60a56,56,0,0,0,76-52l-36,20-24-12-12-24Z"/></g>',
  cantiere: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"><path d="M40,176a88,88,0,0,1,176,0"/><path d="M24,176H232v32H24Z"/><path d="M104,96V64a24,24,0,0,1,48,0V96"/></g>',
  camion: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"><path d="M16,72H160V184H16Z"/><path d="M160,104h48l32,40v40H160"/><circle cx="64" cy="192" r="20"/><circle cx="192" cy="192" r="20"/></g>',
  forbici: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"><circle cx="68" cy="184" r="32"/><circle cx="68" cy="72" r="32"/><path d="M96,88,224,184M96,168,224,72"/></g>',
  goccia: '<path fill="none" stroke="currentColor" stroke-width="16" stroke-linejoin="round" d="M128,24S56,104,56,152a72,72,0,0,0,144,0C200,104,128,24,128,24Z"/>',
  posate: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"><path d="M72,32V96a24,24,0,0,0,48,0V32M96,32V224"/><path d="M184,224V32c-24,16-32,56-32,96h32"/></g>',
  vino: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"><path d="M80,32H176l8,64a56,56,0,0,1-112,0Z"/><path d="M128,152v72M96,224h64"/></g>',
  carrello: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"><path d="M24,40H56L88,168H200l24-96H72"/><circle cx="96" cy="208" r="14"/><circle cx="192" cy="208" r="14"/></g>',
  tavolo: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"><path d="M24,96H232"/><path d="M56,96V200M200,96V200"/><path d="M88,96l-8-40h96l-8,40"/></g>',
  scudo: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"><path d="M40,56l88-32,88,32v64c0,56-40,96-88,112C80,216,40,176,40,120Z"/><path d="M96,128l24,24,40-48"/></g>',
  telefono: '<path fill="none" stroke="currentColor" stroke-width="16" stroke-linejoin="round" d="M92,40,60,44c-12,2-20,12-20,24,8,80,68,140,148,148,12,0,22-8,24-20l4-32-48-20-20,24a120,120,0,0,1-52-52l24-20Z"/>',
  mondo: '<g fill="none" stroke="currentColor" stroke-width="16"><circle cx="128" cy="128" r="96"/><path d="M32,128H224M128,32c-32,32-32,160,0,192M128,32c32,32,32,160,0,192"/></g>',
  dashboard: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linejoin="round"><rect x="32" y="32" width="80" height="96" rx="12"/><rect x="144" y="32" width="80" height="56" rx="12"/><rect x="32" y="160" width="80" height="64" rx="12"/><rect x="144" y="120" width="80" height="104" rx="12"/></g>',
  lista: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"><path d="M96,64H216M96,128H216M96,192H216"/><path d="M40,64l8,8,16-16M40,128l8,8,16-16M40,192l8,8,16-16"/></g>',
  tessera: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"><rect x="24" y="56" width="208" height="144" rx="20"/><path d="M24,104H232"/><path d="M56,160h48"/></g>'
}
function ic (nome) {
  if (!PROPRIE[nome]) return icona(nome)
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 256 256'); s.setAttribute('class', 'ic'); s.setAttribute('aria-hidden', 'true'); s.innerHTML = PROPRIE[nome]; return s
}
// h('div', { class: 'x', onclick }, figli…): i testi diventano nodi di testo, mai HTML
function h (tag, props, ...figli) {
  const e = document.createElement(tag)
  for (const [k, v] of Object.entries(props ?? {})) {
    if (v == null || v === false) continue
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'style' && typeof v === 'object') Object.assign(e.style, v); else e.setAttribute(k, v === true ? '' : v)
  }
  for (const f of figli.flat(Infinity)) if (f != null && f !== false) e.append(f instanceof Node ? f : String(f))
  return e
}
// i giorni relativi a oggi: «g+1» nei dati diventa «domani», il lunedì della settimana che si vede parte da oggi
const giornoBello = n => { const d = new Date(Date.now() + n * 864e5); return n === 0 ? 'Oggi' : n === 1 ? 'Domani' : d.toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric' }) }
// nei testi dei dati {g+2} diventa la data vera fra due giorni, così la demo non invecchia
const conDate = t => String(t ?? '').replace(/\{g([+-]\d+)\}/g, (_, n) => new Date(Date.now() + Number(n) * 864e5).toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long' }))
let avvisoT
function avviso (testo) { const a = document.getElementById('avviso'); a.textContent = testo; a.hidden = false; clearTimeout(avvisoT); avvisoT = setTimeout(() => { a.hidden = true }, 3400) }

// ---------- lo stato ----------
const inizio = () => ({ fatte: {}, auto: {}, guida: 0, spiega: true })
let S
try { S = JSON.parse(localStorage.getItem(CHIAVE)) } catch {}
if (!S || typeof S !== 'object') S = inizio()
const salva = () => { try { localStorage.setItem(CHIAVE, JSON.stringify(S)) } catch {} }
const cambia = fn => { fn(S); salva(); disegna() }

// ---------- IA simulata: scrive piano, come la card vera ----------
function cartaIA (testo, titolo) {
  const box = h('div', { class: 'ia' }, h('div', { class: 'chi-ia' }, ic('sparkle'), titolo || 'Mirion · IA', h('span', { class: 'pill', style: { marginLeft: 'auto', textTransform: 'none', letterSpacing: 0 } }, 'IA di Mirion')))
  const t = document.createTextNode(''); const cur = h('span', { class: 'cursore' }); box.append(t, cur)
  const pieno = conDate(testo)
  let k = 0; const passo = () => { k = Math.min(pieno.length, k + 3 + Math.floor(Math.random() * 4)); t.data = pieno.slice(0, k); if (k < pieno.length) setTimeout(passo, 16); else cur.remove() }
  setTimeout(passo, 300)
  return box
}
let idIA = 0
function bottoneIA (ia) {
  const dove = 'ia-' + (++idIA)
  return [h('button', { class: 'quieto', type: 'button', onclick: e => { document.getElementById(dove).replaceChildren(cartaIA(ia.testo, ia.titolo)); e.currentTarget.blur() } }, ic('sparkle'), ia.bottone), h('div', { id: dove, class: 'posto-ia' })]
}

// ---------- i blocchi delle pagine ----------
const pill = (cls, t) => t ? h('span', { class: 'pill ' + (cls ?? '') }, t) : null
function voce (v) {
  const k = v.id && 'v:' + v.id; const fatta = k && S.fatte[k]
  return h('div', { class: 'voce' + (fatta ? ' fatta' : '') },
    h('span', { class: 'tondo' }, ic(fatta ? 'check' : v.i ?? 'check-circle')),
    h('div', { class: 't' }, h('b', {}, conDate(v.t)), v.s ? h('small', {}, conDate(v.s)) : null),
    v.az && !fatta ? h('div', { class: 'azioni' }, h('button', { class: 'quieto', type: 'button', onclick: () => { cambia(s => { if (k) s.fatte[k] = true }); avviso(v.az[1]) } }, ic(v.az[2] ?? 'check'), v.az[0]))
      : fatta ? pill('ok', v.az?.[3] ?? 'Fatto') : pill(v.pc, v.pill))
}
const BLOCCHI = {
  numeri: b => h('div', { class: 'numeri' + (b.voci.length === 4 ? ' quattro' : '') }, b.voci.map(([n, t, caldo]) => h('div', { class: 'numero' + (caldo ? ' caldo' : '') }, h('b', {}, n), h('span', {}, t)))),
  lista: b => {
    const ia = b.ia ? bottoneIA(b.ia) : null
    return h('div', { class: 'blocco', id: b.id }, b.titolo ? h('div', { class: 'riga-t' }, h('h2', {}, ic(b.icona ?? 'lista'), b.titolo), ia?.[0]) : null,
      b.sotto ? h('p', { class: 'piccolo', style: { margin: '0 0 6px' } }, b.sotto) : null,
      h('div', { class: 'lista' }, b.voci.map(voce)), ia?.[1])
  },
  ia: b => { const [bot, posto] = bottoneIA(b); return h('div', { class: 'blocco', id: b.id }, h('h2', {}, ic('sparkle'), b.titoloBlocco ?? 'Con l\'IA'), b.sotto ? h('p', { class: 'piccolo', style: { margin: '0 0 10px' } }, b.sotto) : null, h('div', { class: 'azioni', style: { justifyContent: 'flex-start' } }, bot), posto) },
  // gli automatismi: «quando succede questo, Mirion fa quest'altro»; si accendono e si spengono, e finiscono nella mail
  auto: b => h('div', { class: 'blocco', id: b.id }, h('h2', {}, ic('fulmine'), b.titolo ?? 'Automatismi'), b.sotto ? h('p', { class: 'piccolo', style: { margin: '0 0 6px' } }, b.sotto) : null,
    h('div', { class: 'lista' }, b.voci.map(a => { const on = S.auto[a.k] !== false
      return h('div', { class: 'voce voce-auto' }, h('span', { class: 'tondo' }, ic(a.i ?? 'fulmine')), h('div', { class: 't' }, h('b', {}, a.t), h('small', {}, h('em', {}, 'Quando: '), a.quando), h('small', {}, h('em', {}, 'Mirion: '), a.fa)),
        h('button', { class: 'interruttore', type: 'button', role: 'switch', 'aria-checked': String(on), 'aria-label': a.t, onclick: () => { cambia(s => { s.auto[a.k] = !on }); avviso(on ? `Spento: ${a.t}` : `Acceso: ${a.t}`) } }, h('i'))) }))),
  settimana: b => h('div', { class: 'blocco', id: b.id }, h('h2', {}, ic('calendar-dots'), b.titolo ?? 'La settimana'),
    h('div', { class: 'settimana-i' }, b.giorni.map((eventi, n) => h('div', { class: 'giorno-i' + (n === 0 ? ' oggi' : '') }, h('h3', {}, giornoBello(n)),
      eventi.map(e => h('div', { class: 'evento', style: e.c ? { '--c': e.c } : null }, h('b', {}, (e.ora ? e.ora + ' · ' : '') + e.t), e.s ? h('small', {}, e.s) : null)))))),
  chat: b => { const ia = b.ia ? bottoneIA(b.ia) : null
    return h('div', { class: 'blocco', id: b.id }, h('div', { class: 'riga-t' }, h('h2', {}, ic('chat'), b.titolo), b.da ? pill('t', b.da) : null),
      b.msg.map(m => h('div', { class: 'msg' + (m.mio ? ' mio' : '') }, conDate(m.t), m.s ? h('small', {}, m.s) : null)),
      ia ? h('div', { class: 'azioni', style: { justifyContent: 'flex-start', marginTop: '8px' } }, ia[0]) : null, ia?.[1]) },
  colonne: b => h('div', { class: 'blocco', id: b.id }, h('h2', {}, ic(b.icona ?? 'squares-four'), b.titolo),
    h('div', { class: 'colonne' }, b.colonne.map(c => h('div', { class: 'colonna' }, h('h3', {}, c.t, h('span', {}, c.voci.length)),
      c.voci.map(v => h('div', { class: 'tratt' }, h('b', {}, v.t), v.s ? h('small', {}, v.s) : null, v.p != null ? h('div', { class: 'progresso' }, h('i', { style: { width: v.p + '%' } })) : null)))))),
  barre: b => { const max = Math.max(...b.voci.map(v => v[1])); const ia = b.ia ? bottoneIA(b.ia) : null
    return h('div', { class: 'blocco', id: b.id }, h('div', { class: 'riga-t' }, h('h2', {}, ic(b.icona ?? 'grafico'), b.titolo), ia?.[0]),
      h('div', { class: 'orizz' }, b.voci.map(([t, n, testo]) => h('div', {}, h('span', {}, t), h('span', { class: 'b' }, h('i', { style: { width: Math.round(n / max * 100) + '%' } })), h('b', {}, testo ?? n)))),
      ia?.[1]) },
  // l'agente: lavora da solo (di notte, mentre siete fuori), poi vi lascia le cose da approvare
  agente: b => h('div', { class: 'blocco agente-blocco', id: b.id }, h('div', { class: 'riga-t' }, h('h2', {}, ic('robot'), b.titolo), pill('ok', b.stato ?? 'Al lavoro')),
    h('p', { class: 'piccolo', style: { margin: '0 0 6px' } }, b.fa),
    h('div', { class: 'lista' }, b.voci.map(v => voce({ ...v, i: v.i ?? 'robot', s: v.s, az: v.az ?? (v.pill ? null : ['Approva', 'Approvato: parte adesso.', 'check', 'Approvato']) })))),
  collega: b => h('div', { class: 'blocco', id: b.id }, h('h2', {}, ic('spina'), b.titolo ?? 'Collegamenti'), b.sotto ? h('p', { class: 'piccolo', style: { margin: '0 0 6px' } }, b.sotto) : null,
    h('div', { class: 'lista' }, b.voci.map(v => h('div', { class: 'voce' }, h('span', { class: 'tondo' }, ic(v.i ?? 'spina')), h('div', { class: 't' }, h('b', {}, v.t), h('small', {}, v.s)), pill(v.pc ?? 'ok', v.stato ?? 'Collegato'))))),
  testo: b => h('div', { class: 'blocco', id: b.id }, b.titolo ? h('h2', {}, ic(b.icona ?? 'book-open-text'), b.titolo) : null, (Array.isArray(b.p) ? b.p : [b.p]).map(p => h('p', { style: { margin: '0 0 8px' } }, conDate(p)))),
  // il telefono del vostro cliente: quello che vede lui, in piccolo
  telefono: b => { const ia = b.ia ? bottoneIA(b.ia) : null
    return h('div', { class: 'blocco', id: b.id }, h('h2', {}, ic('device-mobile'), b.titolo),
      h('div', { class: 'telefonino' }, h('div', { class: 'tel-testa' }, h('b', {}, b.nome), h('small', {}, b.sotto)),
        b.righe.map(r => h('div', { class: 'tel-riga' + (r.scelta ? ' scelta' : '') }, h('span', {}, r.t), r.s ? h('small', {}, r.s) : null)),
        h('button', { class: 'bot', type: 'button', onclick: () => avviso(b.avviso ?? 'Fatto.') }, b.bottone)),
      ia ? h('div', { class: 'azioni', style: { justifyContent: 'flex-start', marginTop: '10px' } }, ia[0]) : null, ia?.[1]) },
  // l'app del cliente vera, in un telefono, e accanto quello che arriva all'attività (3-12-2026)
  appcliente: b => {
    // nella demo B&B si sceglie l'ospite del B&B o quello di una casa su Airbnb (Marco, 3-12: «non ci sono gli airbnb»)
    const k = N.k === 'bb' && APP_SCELTA === 'ab' ? 'ab' : N.k
    const src = `../cliente/?n=${k}&dentro=1${VISITA && k === 'bb' ? '&a=' + encodeURIComponent(VISITA.a) : ''}`
    const scelta = N.k === 'bb' ? h('div', { class: 'chips', style: { marginBottom: '8px' } }, [['bb', 'Ospite del B&B'], ['ab', 'Ospite su Airbnb']].map(([id, t]) =>
      h('button', { class: 'chip', type: 'button', 'aria-pressed': String(k === id), onclick: () => { APP_SCELTA = id; disegna() } }, t))) : null
    return h('div', { class: 'due-col app-cliente' },
      h('div', {}, h('div', { class: 'blocco', id: 'app-cliente' }, h('h2', {}, ic('device-mobile'), 'Il telefono del cliente'), scelta,
        h('div', { class: 'tel-vero' }, h('iframe', { src, title: b.nome, loading: 'lazy' })),
        h('div', { class: 'azioni', style: { justifyContent: 'center', marginTop: '10px' } }, h('a', { class: 'quieto', href: src.replace('&dentro=1', ''), target: '_blank', rel: 'noopener' }, ic('arrow-square-out'), 'Apri a tutto schermo')))),
      h('div', {}, h('div', { class: 'blocco', id: 'arriva' }, h('div', { class: 'riga-t' }, h('h2', {}, ic('bell'), 'Cosa arriva a voi'), pill('ok', 'Dal vivo')),
        h('div', { class: 'lista', id: 'arriva-lista' }, ARRIVI.length ? ARRIVI.map(vocearrivo) : h('p', { class: 'piccolo', style: { margin: 0 } }, 'Toccate qualcosa nel telefono: qui compare quello che arriva nel vostro Mirion.'))),
        h('div', { class: 'blocco' }, h('h2', {}, ic('lista'), 'Cosa fanno ' + b.chi), h('div', { class: 'lista' }, b.punti.map(t => h('div', { class: 'voce' }, h('span', { class: 'tondo' }, ic('check')), h('div', { class: 't' }, h('b', {}, t))))))))
  },
  due: b => h('div', { class: 'due-col' }, h('div', {}, b.a.map(blocco)), h('div', {}, b.b.map(blocco)))
}
const blocco = b => (BLOCCHI[b.tipo] ?? (() => null))(b)

// ---------- la cornice ----------
function striscia () {
  return h('div', { class: 'striscia-prova' },
    h('span', { class: 'pill t' }, 'Demo'), h('b', { class: 'marchio' }, N.nome),
    tessera?.codice ? h('span', { class: 'pill', title: 'Il codice della vostra tessera' }, ic('tessera'), tessera.codice) : null,
    h('button', { class: 'chip', type: 'button', 'aria-pressed': String(S.guida != null), onclick: () => S.guida != null ? cambia(s => { s.guida = null }) : vaiGuida(0) }, ic('target'), ' Guida'),
    h('button', { class: 'chip', type: 'button', 'aria-pressed': String(S.spiega !== false), onclick: () => cambia(s => { s.spiega = s.spiega === false }) }, ic('book-open-text'), ' Spiegazioni'),
    h('a', { class: 'quieto', href: '#lista' }, ic('check-square'), 'La vostra lista'),
    h('button', { class: 'quieto', type: 'button', onclick: () => { const g = S.guida; S = inizio(); S.guida = g; salva(); avviso('Demo come all\'inizio. Le vostre scelte restano.'); disegna() } }, ic('arrow-counter-clockwise'), 'Ricomincia'))
}
function porta () {
  return h('div', {}, striscia(), h('div', { class: 'porta' }, h('section', { class: 'card' },
    h('p', { class: 'sopra' }, 'Mirion Alpha · ' + N.sopra),
    h('h1', {}, N.titolo),
    h('p', { class: 'sotto' }, N.sotto),
    h('div', { class: 'lati' },
      h('a', { class: 'lato', href: '#p/' + N.pagine[0].id }, h('span', { class: 'tondo' }, ic('dashboard')), h('b', {}, 'Entrate in ' + N.attivita),
        h('span', {}, 'Dati inventati: si può toccare tutto.'), h('ul', {}, N.punti.map(p => h('li', {}, p))), h('span', { class: 'vai' }, 'Apri la demo', ic('arrow-right'))),
      h('a', { class: 'lato cl', href: '#lista' }, h('span', { class: 'tondo' }, ic('check-square')), h('b', {}, 'La vostra lista'),
        h('span', {}, 'In ogni passo della guida segnate con la V quello che vi serve e con la X quello che no. Alla fine ce lo mandate o ci chiamate.'),
        h('ul', {}, h('li', {}, 'Niente da installare, niente account'), h('li', {}, 'Le scelte restano su questo dispositivo'), h('li', {}, 'Ne parliamo solo se ci scrivete voi')),
        h('span', { class: 'vai' }, 'Vedi la lista', ic('arrow-right')))),
    h('p', { class: 'nota' }, 'Si collega a: ' + N.collegati))))
}
function spiegazione (p) {
  if (!p.spiega || S.spiega === false) return null
  return h('div', { class: 'spiega' }, h('span', { class: 'tondo' }, ic('book-open-text')), h('div', {}, h('b', {}, 'Cosa fa questa pagina'), h('p', {}, p.spiega[0]), p.spiega[1] ? h('small', {}, p.spiega[1]) : null))
}
function app (id) {
  const p = N.pagine.find(x => x.id === id) ?? N.pagine[0]
  const barra = h('nav', { class: 'barra card', 'aria-label': 'Sezioni' },
    h('div', { class: 'chi' }, h('div', { class: 'logo', 'aria-hidden': 'true' }, ic(N.icona)), h('div', {}, h('b', {}, N.attivita), h('small', {}, 'Mirion Alpha · ' + N.breve))),
    N.pagine.map(x => h('a', { href: '#p/' + x.id, 'aria-current': x.id === p.id ? 'page' : null }, ic(x.icona), h('span', {}, x.nome))),
    h('a', { href: '#lista', class: 'giu' }, ic('check-square'), h('span', {}, 'La vostra lista')))
  return h('div', {}, striscia(), h('div', { class: 'app' }, barra, h('section', { class: 'pagina card' }, spiegazione(p),
    h('div', { class: 'testa' }, h('div', {}, h('h1', {}, p.titolo ?? p.nome), p.sotto ? h('p', {}, conDate(p.sotto)) : null)),
    p.blocchi.map(blocco))))
}

// ---------- le scelte: V / X / nota in ogni passo della guida, poi «La vostra lista» ----------
const CHIAVE_SCELTE = CHIAVE + ':scelte'
let SC
try { SC = JSON.parse(localStorage.getItem(CHIAVE_SCELTE)) } catch {}
if (!SC || typeof SC !== 'object') SC = { voci: {} }
SC.voci ??= {}
if (VISITA) { SC.attivita ||= VISITA.a; if (VISITA.c) SC.comune ||= VISITA.c }
const salvaScelte = () => { try { localStorage.setItem(CHIAVE_SCELTE, JSON.stringify(SC)) } catch {} }
const votabile = p => !!p?.idea
const parti = () => GUIDA.filter(votabile)
let notaAperta = null
function sceltaGuida (p) {
  if (!votabile(p)) return null
  const k = p.t; const v = () => SC.voci[k] ?? {}
  const metti = campi => { SC.voci[k] = { ...(SC.voci[k] ?? {}), ...campi }; salvaScelte() }
  const tondo = (cls, i, nome, premuto, fai) => h('button', { class: 'quieto tondo-g ' + cls, type: 'button', 'aria-pressed': String(premuto), 'aria-label': nome, title: nome, onclick: fai }, ic(i))
  const segna = () => { tasti.querySelector('.voto-si').setAttribute('aria-pressed', String(v().v === 'si')); tasti.querySelector('.voto-no').setAttribute('aria-pressed', String(v().v === 'no')) }
  const vota = val => { metti({ v: v().v === val ? null : val }); segna() }
  const nota = () => tasti.querySelector('.nota-tasto')
  const segnaNota = () => { const c = !!v().c?.trim(); nota().classList.toggle('ha-nota', c); nota().setAttribute('aria-label', c ? 'Modifica la nota' : 'Scrivi una nota'); nota().title = nota().getAttribute('aria-label') }
  const creaTendina = () => {
    const area = h('textarea', { class: 'casella', rows: 3, placeholder: 'Una nota su questa parte: come fate oggi, cosa vi servirebbe', 'aria-label': 'Nota su ' + p.t })
    area.value = v().c ?? ''
    const chiudi = () => { notaAperta = null; tendina?.remove(); tendina = null; nota().setAttribute('aria-pressed', 'false') }
    const salvaN = () => { const t = area.value.trim(); metti({ c: t }); chiudi(); segnaNota(); avviso(t ? 'Nota salvata nella vostra lista' : 'Nota tolta') }
    return h('div', { class: 'nota-tendina' }, area, h('div', { class: 'azioni' },
      h('button', { class: 'quieto', type: 'button', onclick: chiudi }, 'Chiudi'),
      h('button', { class: 'bot', type: 'button', onclick: salvaN }, ic('check'), 'Salva')))
  }
  let tendina = notaAperta === k ? creaTendina() : null
  const apri = () => {
    if (tendina) { notaAperta = null; tendina.remove(); tendina = null; nota().setAttribute('aria-pressed', 'false'); return }
    notaAperta = k; tendina = creaTendina(); document.querySelector('.guida > .azioni')?.before(tendina)
    nota().setAttribute('aria-pressed', 'true'); tendina.querySelector('textarea').focus()
  }
  const tasti = h('div', { class: 'vota' },
    tondo('voto-no', 'x', 'Non mi serve', v().v === 'no', () => vota('no')),
    tondo('voto-si', 'check', 'Mi serve', v().v === 'si', () => vota('si')),
    tondo('nota-tasto' + (v().c?.trim() ? ' ha-nota' : ''), 'pencil-simple', v().c?.trim() ? 'Modifica la nota' : 'Scrivi una nota', notaAperta === k, apri))
  return { tasti, tendina }
}
const RICONTATTO = [['telefono', 'Una telefonata'], ['whatsapp', 'Un WhatsApp'], ['mail', 'Una mail'], ['visita', 'Passate a trovarci']]
function testoScelte () {
  const P = parti(); const dove = k => P.filter(p => (SC.voci[p.t]?.v ?? null) === k)
  const riga = p => `· ${p.t}${SC.voci[p.t]?.c?.trim() ? ` (nota: ${SC.voci[p.t].c.trim()})` : ''}`
  const spenti = N.pagine.flatMap(p => p.blocchi.flatMap(b => b.tipo === 'due' ? [...b.a, ...b.b] : [b])).filter(b => b.tipo === 'auto').flatMap(b => b.voci).filter(a => S.auto[a.k] === false).map(a => a.t)
  const chi = [SC.nome?.trim(), SC.attivita?.trim(), SC.comune?.trim()].filter(Boolean).join(', ')
  return [`Demo ${N.nome}${tessera?.codice ? ` · tessera ${tessera.codice}` : ''}`, chi ? `Da: ${chi}` : null, SC.recapito?.trim() ? `Recapito: ${SC.recapito.trim()}` : null,
    SC.ricontatto ? `Preferisce: ${RICONTATTO.find(r => r[0] === SC.ricontatto)?.[1]}` : null, '',
    'MI SERVE', ...(dove('si').length ? dove('si').map(riga) : ['· (niente segnato)']), '',
    'NON MI SERVE', ...(dove('no').length ? dove('no').map(riga) : ['· (niente segnato)']),
    dove(null).some(p => SC.voci[p.t]?.c?.trim()) ? ['', 'NOTE SENZA SCELTA', ...dove(null).filter(p => SC.voci[p.t]?.c?.trim()).map(riga)] : [],
    spenti.length ? ['', 'Automatismi da non usare: ' + spenti.join(', ')] : [],
    SC.generale?.trim() ? ['', 'Commento:', SC.generale.trim()] : []].flat().filter(x => x != null).join('\n')
}
let ultimaApertura = 0
addEventListener('pageshow', () => document.querySelectorAll('.posta-velo').forEach(v => v.remove()))
function inviaScelte () {
  if (Date.now() - ultimaApertura < 700 && document.querySelector('.posta-scelta')) return
  document.querySelectorAll('.posta-velo').forEach(v => v.remove()); ultimaApertura = Date.now()
  const oggetto = `Demo ${N.breve}${SC.attivita?.trim() ? ' · ' + SC.attivita.trim() : ''}${tessera?.codice ? ' · ' + tessera.codice : ''}`
  const testo = testoScelte(); const a = encodeURIComponent(DESTINATARIO), o = encodeURIComponent(oggetto), t = encodeURIComponent(testo)
  const fatto = () => { SC.inviato = new Date().toISOString(); salvaScelte(); chiudi(); setTimeout(disegna, 200) }
  const apri = url => { fatto(); const w = window.open(url, '_blank'); if (w) w.opener = null; else location.href = url }
  const chiudi = () => { velo.remove() }
  const scelta = (i, nome, fai) => h('button', { class: 'quieto', type: 'button', onclick: e => { if (Date.now() - aperta < 500) return; fai(e) } }, ic(i), nome)
  const velo = h('div', { class: 'posta-velo', onclick: e => { if (e.target === velo && Date.now() - aperta > 600) chiudi() } },
    h('div', { class: 'posta-scelta card', role: 'dialog', 'aria-label': 'Con cosa mandare la mail' },
      h('b', {}, 'Con cosa la mandate?'),
      h('button', { class: 'bot', type: 'button', onclick: async e => {
        if (Date.now() - aperta < 500) return
        if (!SC.recapito?.trim()) { avviso('Scrivete un telefono o una mail in «Dove vi ricontattiamo», così Marco può rispondervi.'); chiudi(); document.querySelector('#manda input, #manda textarea')?.focus(); return }
        e.currentTarget.disabled = true
        try {
          const r = await fetch(SERVER + '/lista', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ nome: SC.nome, attivita: SC.attivita, comune: SC.comune, recapito: SC.recapito, ricontatto: RICONTATTO.find(x => x[0] === SC.ricontatto)?.[1] ?? '', tessera: tessera?.codice ?? '', settore: SETTORE_SITO[tessera?.nicchia] ?? '', testo }) })
          const d = await r.json().catch(() => ({}))
          if (!r.ok) throw new Error(d.errore || 'Non sono riuscito a mandarla.')
          fatto(); avviso('Lista arrivata a Marco: vi ricontatta lui.')
        } catch (x) { e.currentTarget.disabled = false; avviso((x.message === 'Failed to fetch' ? 'Il server non risponde.' : x.message) + ' Provate con la mail qui sotto.') }
      } }, ic('paper-plane-right'), 'Mandala a Marco da qui'),
      h('span', { class: 'piccolo', style: { opacity: .75 } }, 'Oppure con la vostra mail:'),
      scelta('paper-plane-tilt', 'Gmail', () => apri(`https://mail.google.com/mail/?view=cm&fs=1&to=${a}&su=${o}&body=${t}`)),
      scelta('paper-plane-tilt', 'Outlook', () => apri(`https://outlook.office.com/mail/deeplink/compose?to=${a}&subject=${o}&body=${t}`)),
      scelta('paper-plane-right', 'L\'app di posta del dispositivo', () => { fatto(); const l = document.createElement('a'); l.href = `mailto:${a}?subject=${o}&body=${t}`; document.body.append(l); l.click(); l.remove() }),
      scelta('copy', 'Copia il testo', async () => { try { await navigator.clipboard.writeText(`A: ${DESTINATARIO}\nOggetto: ${oggetto}\n\n${testo}`); fatto(); avviso('Testo copiato: incollatelo in una mail a ' + DESTINATARIO) } catch { avviso('Non riesco a copiare da qui.') } }),
      h('button', { class: 'quieto chiudi-posta', type: 'button', onclick: () => { if (Date.now() - aperta > 500) chiudi() } }, 'Chiudi')))
  const aperta = Date.now(); document.body.append(velo)
  velo.querySelector('.posta-scelta button')?.focus()
}
// il contatto diretto di Marco: chiama, WhatsApp, SMS (mai il numero di Sava)
function contatto () {
  const wa = `Buongiorno Marco, sono ${SC.nome?.trim() || ''}${SC.attivita?.trim() ? ' di ' + SC.attivita.trim() : ''}: ho visto la demo di ${N.nome}${tessera?.codice ? ' (tessera ' + tessera.codice + ')' : ''}.`
  return h('div', { class: 'contatto' },
    h('div', { class: 'chips' },
      h('a', { class: 'chip', href: 'tel:' + TELEFONO }, ic('telefono'), ' Chiama Marco'),
      h('a', { class: 'chip', href: 'https://wa.me/' + TELEFONO.replace('+', '') + '?text=' + encodeURIComponent(wa), target: '_blank', rel: 'noopener' }, ic('chat'), ' WhatsApp'),
      h('a', { class: 'chip', href: 'sms:' + TELEFONO + '?body=' + encodeURIComponent(wa) }, ic('paper-plane-right'), ' Messaggio')),
    h('small', { class: 'piccolo' }, 'Marco · 392 698 0523'))
}
// «Prenota il vostro posto» (Marco e Sava, 2-12-2026): prezzi, canone e contatore dei posti stanno sulla pagina del sito, qui solo il link.
// Posti contati per settore: Alpha (i primi 2) e Beta (10, si apre quando l'Alpha è prenotata).
// 3-12-2026, Marco: sei pagine Prenota, una per settore; il tasto porta dritto a quella del settore della demo.
const SETTORE_SITO = { bb: 'bb', ar: 'artigiani', be: 'estetica', pa: 'palestre', ga: 'guide' }
const SU_PRENOTA = new Set(['bb', 'ar', 'be', 'pa', 'ga'])
function prenota () {
  if (!SU_PRENOTA.has(N.k)) return h('div', { class: 'blocco' }, h('h2', {}, ic('check-square'), 'Volete Mirion per il vostro lavoro?'),
    h('p', { class: 'piccolo', style: { margin: '0 0 10px' } }, 'Per il vostro settore partiamo con pochi posti, su invito, da gennaio 2027. Chiedete l\'invito: vi richiamiamo noi. Non costa nulla e non vi impegna.'),
    h('div', { class: 'azioni', style: { justifyContent: 'flex-start' } },
      h('a', { class: 'bot', href: 'https://mirionsoftware.com/invito/', target: '_blank', rel: 'noopener' }, ic('paper-plane-right'), 'Chiedete l\'invito')))
  const url = 'https://mirionsoftware.com/prenota/' + SETTORE_SITO[N.k] + '/' + (tessera?.codice ? '?t=' + encodeURIComponent(tessera.codice) : '')
  return h('div', { class: 'blocco' }, h('h2', {}, ic('check-square'), 'Prenotate il vostro posto'),
    h('p', { class: 'piccolo', style: { margin: '0 0 10px' } }, 'L\'Alpha parte l\'8 gennaio 2027, la Beta dal 18 gennaio. I posti sono contati per ogni settore. Sulla pagina trovate quanti ne restano, i prezzi e cosa succede dopo la prova. Prenotare non costa nulla e non vi impegna.'),
    h('div', { class: 'azioni', style: { justifyContent: 'flex-start' } },
      h('a', { class: 'bot', href: url, target: '_blank', rel: 'noopener' }, ic('paper-plane-right'), 'Vedi i posti e prenota')))
}
function campo (k, segnaposto, etichetta) {
  return h('label', { class: 'campo-l' }, h('span', { class: 'piccolo' }, etichetta), h('input', { class: 'casella', type: 'text', placeholder: segnaposto, value: SC[k] ?? '', oninput: e => { SC[k] = e.target.value; salvaScelte() } }))
}
function pLista () {
  const P = parti(); const conta = k => P.filter(p => SC.voci[p.t]?.v === k).length
  const gen = h('textarea', { class: 'casella', rows: 3, placeholder: 'Cosa vi fa perdere più tempo oggi? Cosa manca qui?', 'aria-label': 'Commento', oninput: e => { SC.generale = e.target.value; salvaScelte() } })
  gen.value = SC.generale ?? ''
  const chipR = ([k, t]) => h('button', { class: 'chip', type: 'button', 'aria-pressed': String(SC.ricontatto === k), onclick: e => { SC.ricontatto = SC.ricontatto === k ? null : k; salvaScelte(); e.currentTarget.parentNode.querySelectorAll('.chip').forEach(c => c.setAttribute('aria-pressed', String(c === e.currentTarget && SC.ricontatto === k))) } }, t)
  const gruppo = (titolo, k, i, cls) => { const L = P.filter(p => (SC.voci[p.t]?.v ?? null) === k)
    return h('div', { class: 'blocco' }, h('h2', {}, ic(i), titolo, h('span', { class: 'pill ' + cls, style: { marginLeft: 'auto' } }, L.length)),
      L.length ? h('div', { class: 'lista' }, L.map(p => h('button', { class: 'voce', type: 'button', style: { color: 'inherit', textAlign: 'left', width: '100%', background: 'none', border: 0, cursor: 'pointer' }, onclick: () => vaiGuida(GUIDA.indexOf(p)) },
        h('span', { class: 'tondo' }, ic(p.icona ?? 'squares-four')), h('div', { class: 't' }, h('b', {}, p.t), h('small', {}, SC.voci[p.t]?.c?.trim() || p.d)), h('span', { class: 'pill' }, 'Rivedi'))))
        : h('p', { class: 'piccolo' }, k === null ? 'Avete guardato tutto.' : 'Ancora niente: si segna dalla guida, con la V o la X.')) }
  return h('div', {}, striscia(), h('div', { class: 'app' }, h('nav', { class: 'barra card', 'aria-label': 'Sezioni' },
    h('div', { class: 'chi' }, h('div', { class: 'logo', 'aria-hidden': 'true' }, ic(N.icona)), h('div', {}, h('b', {}, N.attivita), h('small', {}, 'Mirion Alpha · ' + N.breve))),
    N.pagine.map(x => h('a', { href: '#p/' + x.id }, ic(x.icona), h('span', {}, x.nome))),
    h('a', { href: '#lista', class: 'giu', 'aria-current': 'page' }, ic('check-square'), h('span', {}, 'La vostra lista'))),
  h('section', { class: 'pagina card' },
    h('div', { class: 'testa' }, h('div', {}, h('h1', {}, 'La vostra lista'), h('p', {}, 'Quello che avete segnato nella guida. Resta su questo dispositivo: potete tornare e cambiarlo quando volete.'))),
    h('div', { class: 'numeri quattro' }, [['Vi serve', conta('si'), true], ['Non vi serve', conta('no')], ['Da guardare', P.length - conta('si') - conta('no')], ['Parti in tutto', P.length]].map(([t, n, c]) => h('div', { class: 'numero' + (c ? ' caldo' : '') }, h('b', {}, n), h('span', {}, t)))),
    h('div', { class: 'due-col', style: { marginTop: '16px' } },
      h('div', {}, gruppo('Vi serve', 'si', 'check', 'ok'), gruppo('Non vi serve', 'no', 'x', 'no'), gruppo('Da guardare', null, 'eye', '')),
      h('div', {}, prenota(), h('div', { class: 'blocco', id: 'manda' }, h('h2', {}, ic('paper-plane-tilt'), 'Mandatela a Marco'),
        h('p', { class: 'piccolo', style: { margin: '0 0 10px' } }, 'Con la vostra lista prepariamo una Mirion fatta solo di quello che vi serve, e ve la facciamo vedere.'),
        campo('nome', 'Nome e cognome', 'Il vostro nome'), campo('attivita', N.segnaposto, 'L\'attività'), campo('comune', 'Es. Ivrea', 'Il comune'), campo('recapito', 'Telefono o mail, come preferite', 'Dove vi ricontattiamo'),
        h('span', { class: 'piccolo', style: { display: 'block', marginTop: '10px' } }, 'Come preferite essere ricontattati'),
        h('div', { class: 'chips' }, RICONTATTO.map(chipR)),
        h('label', { class: 'piccolo', style: { display: 'block', marginTop: '10px' } }, 'Un commento, se vi va'), gen,
        h('div', { class: 'azioni', style: { justifyContent: 'flex-start', marginTop: '12px' } },
          h('button', { class: 'bot', type: 'button', onclick: inviaScelte }, ic('paper-plane-right'), 'Invia la lista a Marco')),
        SC.inviato ? h('p', { class: 'piccolo' }, `Ultimo invio: ${new Date(SC.inviato).toLocaleString('it-IT', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}. Se cambiate qualcosa, rimandatela.`) : null,
        h('details', { style: { marginTop: '12px' } }, h('summary', { class: 'piccolo' }, 'Vedi il testo che parte'), h('pre', { class: 'anteprima-testo' }, testoScelte())),
        h('p', { class: 'piccolo nota-privacy' }, 'La lista la mandate voi: parte solo quando premete «Invia», arriva a Marco sul server di Mirion (in Europa) o con la vostra mail. Usiamo i vostri dati solo per rispondervi e li cancelliamo quando lo chiedete.')),
      h('div', { class: 'blocco' }, h('h2', {}, ic('telefono'), 'Oppure parlatene subito'), h('p', { class: 'piccolo', style: { margin: '0 0 8px' } }, 'Marco risponde di persona, anche solo per una domanda.'), contatto()))))))
}

// ---------- la guida passo passo: segue la pagina, illumina il punto, in ogni parte V / X / nota ----------
const GUIDA = N ? [
  { dove: '', t: N.benvenuto?.t ?? 'Benvenuti nella vostra demo', d: N.benvenuto?.d ?? 'Una Mirion già pronta per il vostro lavoro, con dati inventati. Si può toccare tutto.', come: 'In ogni passo: V se vi serve, X se no, la matita per una nota. Alla fine trovate la vostra lista.' },
  ...N.guida.map(p => ({ ...p, dove: p.dove ?? 'p/' + p.pagina, idea: p.idea ?? true, icona: p.icona ?? N.pagine.find(x => x.id === p.pagina)?.icona })),
  { dove: 'lista', sel: '#manda', t: 'La vostra lista', d: 'Qui c\'è tutto quello che avete segnato. Scrivete il nome dell\'attività e mandatela a Marco, oppure chiamatelo.', fai: 'Toccate «Invia la lista a Marco».', come: 'Vi rispondiamo noi: niente newsletter, niente pubblicità.' }
] : []
const trovaGuida = sel => sel ? sel.split('|').map(x => document.querySelector(x)).find(Boolean) ?? null : null
const tastoCitato = p => { const t = p.fai?.match(/«([^»]+)»/)?.[1]; if (!t) return null
  return [...document.querySelectorAll('#radice button, #radice a')].find(e => !e.closest('.guida, .striscia-prova, .barra') && e.textContent.replace(/\s+/g, ' ').includes(t)) ?? null }
// 2-12: i passi che presentano una pagina intera (senza un punto preciso) illuminano il primo riquadro della pagina
const puntoGuida = p => trovaGuida(p.sel) ?? tastoCitato(p) ?? (p.dove?.startsWith('p/') ? document.querySelector('#radice .pagina .blocco') : null)
function vaiGuida (n) {
  S.guida = n; notaAperta = null; salva()
  const p = GUIDA[n]
  if (location.hash.replace(/^#/, '') !== p.dove) location.hash = p.dove; else disegna()
  setTimeout(() => {
    const el = puntoGuida(p); if (!el) return scrollTo({ top: 0, behavior: 'smooth' })
    const st = document.querySelector('.striscia-prova'); const sopra = st && getComputedStyle(st).position === 'fixed' ? st.getBoundingClientRect().bottom + 12 : 12
    scrollTo({ top: Math.max(0, el.getBoundingClientRect().top + scrollY - sopra), behavior: 'smooth' })
  }, 300)
}
function cartaGuida () {
  const n = S.guida; if (n == null || !GUIDA[n]) return null
  const p = GUIDA[n]; const ultimo = n === GUIDA.length - 1; const sc = sceltaGuida(p)
  return h('aside', { class: 'guida card' + (S.guidaPiccola ? ' piccola' : ''), 'aria-label': 'Guida' },
    h('div', { class: 'riga-t' }, h('span', { class: 'pill t' }, `Guida · ${n + 1} di ${GUIDA.length}`),
      h('div', { class: 'riga', style: { gap: '6px' } },
        h('button', { class: 'quieto', type: 'button', 'aria-label': S.guidaPiccola ? 'Apri la guida' : 'Riduci la guida', onclick: () => cambia(s => { s.guidaPiccola = !s.guidaPiccola }) }, ic(S.guidaPiccola ? 'caret-up' : 'caret-down')),
        h('button', { class: 'quieto', type: 'button', 'aria-label': 'Chiudi la guida', onclick: () => { cambia(s => { s.guida = null }); avviso('La guida si riapre dal tasto «Guida» in alto.') } }, ic('x')))),
    h('div', { class: 'corpo' }, h('b', {}, p.t), h('p', {}, p.d), p.fai ? h('p', { class: 'fai' }, h('b', {}, 'Provate: '), p.fai) : null,
      // 1-12 17:12, Marco: «come lo facciamo toglilo»: la riga resta solo nel primo e nell'ultimo passo (istruzioni), non nei passi delle pagine
      p.come && (n === 0 || ultimo) ? h('p', { class: 'come' }, p.come) : null),
    sc?.tendina ?? null,
    h('div', { class: 'azioni' }, sc?.tasti ?? null, h('span', { class: 'spinta' }),
      n > 0 ? h('button', { class: 'quieto tondo-g indietro', type: 'button', 'aria-label': 'Indietro', title: 'Indietro', onclick: () => vaiGuida(n - 1) }, ic('arrow-left')) : null,
      ultimo ? h('button', { class: 'bot', type: 'button', onclick: inviaScelte }, ic('paper-plane-right'), 'Invia')
        : h('button', { class: 'bot', type: 'button', onclick: () => vaiGuida(n + 1) }, n === 0 ? 'Iniziamo' : 'Avanti', ic('arrow-right'))))
}

// ---------- l'ingresso senza tessera: «Attiva la tua demo» ----------
function ingresso (errore) {
  const casella = h('input', { class: 'casella codice-tessera', type: 'text', inputmode: 'text', autocomplete: 'off', autocapitalize: 'characters', spellcheck: 'false', placeholder: 'Es. BB-7K4P-2MXZ', 'aria-label': 'Il codice della tessera', maxlength: 16 })
  const prova = async () => { const c = leggiCodice(casella.value); if (!c) { ingressoErrore('Il codice non torna. Controllatelo sulla tessera: sono due lettere e otto caratteri, come BB-7K4P-2MXZ.'); return }
    if (!(await codiceVero(c))) { ingressoErrore('Questo codice non è di nessuna tessera. Controllatelo, oppure chiamate Marco al 392 698 0523.'); return }
    location.href = location.pathname + '?t=' + c.codice }
  casella.addEventListener('keydown', e => { if (e.key === 'Enter') prova() })
  return h('div', { class: 'porta ingresso-tessera' }, h('section', { class: 'card' },
    h('div', { class: 'logo', 'aria-hidden': 'true' }, ic('tessera')),
    h('p', { class: 'sopra' }, 'Mirion Alpha'),
    h('h1', {}, 'Attiva la vostra demo'),
    h('p', { class: 'sotto' }, 'Scrivete il codice che trovate sulla tessera del volantino: si apre la demo di Mirion fatta per il vostro lavoro, con una guida passo passo.'),
    h('div', { class: 'riga', style: { marginTop: '18px', gap: '10px' } }, casella, h('button', { class: 'bot', type: 'button', onclick: prova }, 'Apri la demo', ic('arrow-right'))),
    h('p', { class: 'errore', id: 'errore-tessera', role: 'alert', hidden: !errore }, errore ?? ''),
    h('div', { class: 'blocco' }, h('h2', {}, ic('telefono'), 'Non avete la tessera?'), h('p', { class: 'piccolo', style: { margin: '0 0 8px' } }, 'Scrivete o chiamate Marco: vi manda il link della demo per il vostro lavoro.'),
      h('div', { class: 'chips' }, h('a', { class: 'chip', href: 'tel:' + TELEFONO }, ic('telefono'), ' Chiama'), h('a', { class: 'chip', href: 'https://wa.me/' + TELEFONO.replace('+', ''), target: '_blank', rel: 'noopener' }, ic('chat'), ' WhatsApp')))))
}
function ingressoErrore (t) { const e = document.getElementById('errore-tessera'); if (e) { e.textContent = t; e.hidden = false } }

// ---------- quello che arriva dall'app del cliente (../cliente/, dentro la pagina «App dei clienti») ----------
const ARRIVI = []
let APP_SCELTA = 'bb'
const vocearrivo = a => h('div', { class: 'voce' }, h('span', { class: 'tondo' }, ic('bell')), h('div', { class: 't' }, h('b', {}, a.testo), h('small', {}, [a.quando, a.dove ? 'in ' + a.dove : null].filter(Boolean).join(' · '))))
addEventListener('message', e => {
  const d = e.data; if (!d?.mirionCliente || typeof d.testo !== 'string' || e.origin !== location.origin) return
  ARRIVI.unshift({ testo: d.testo.slice(0, 300), dove: typeof d.dove === 'string' ? d.dove.slice(0, 40) : null, quando: new Date().toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' }) })
  const L = document.getElementById('arriva-lista'); if (L) L.replaceChildren(...ARRIVI.map(vocearrivo))
  avviso('Arrivato nel vostro Mirion: ' + d.testo.slice(0, 80) + (d.testo.length > 80 ? '…' : ''))
})

// ---------- disegna ----------
function disegna () {
  const r = document.getElementById('radice')
  if (!N) { r.replaceChildren(ingresso(Q.get('t') ? 'Questo codice non apre nessuna demo. Controllatelo sulla tessera, oppure chiamate Marco al 392 698 0523.' : null)); return }
  document.body.dataset.nicchia = N.k
  const [lato, pag] = location.hash.replace(/^#/, '').split('/')
  const vista = lato === 'p' ? app(pag) : lato === 'lista' ? pLista() : porta()
  r.replaceChildren(vista, cartaGuida() ?? '')
  document.body.classList.toggle('con-guida', S.guida != null)
  const g = S.guida != null && GUIDA[S.guida]
  if (g && location.hash.replace(/^#/, '') === g.dove) puntoGuida(g)?.classList.add('guida-qui')
  misuraStriscia()
  // sul telefono la voce della pagina aperta resta visibile nella barra in basso, anche se la barra scorre di lato
  document.querySelector('.barra a[aria-current="page"]')?.scrollIntoView({ block: 'nearest', inline: 'center' })
}
function misuraStriscia () {
  const st = document.querySelector('.striscia-prova')
  if (st && getComputedStyle(st).position === 'fixed') document.body.style.setProperty('--sopra', Math.ceil(st.getBoundingClientRect().bottom + 18) + 'px')
  else document.body.style.removeProperty('--sopra')
}
addEventListener('resize', misuraStriscia)
// la guida si adatta alla pagina: aprendo una pagina dal menu salta al primo passo di quella pagina
const chiavePagina = d => (d ?? '').split('?')[0]
function seguiPagina () {
  if (S?.guida == null || !N) return
  const ora = chiavePagina(location.hash.replace(/^#/, '')); const att = GUIDA[S.guida]
  if (att && chiavePagina(att.dove) === ora) return
  const n = GUIDA.findIndex(p => chiavePagina(p.dove) === ora)
  if (n >= 0) { S.guida = n; notaAperta = null; salva() }
}
let ultimo = location.hash
addEventListener('hashchange', () => { const cambio = location.hash !== ultimo; ultimo = location.hash; seguiPagina(); disegna(); if (cambio) scrollTo({ top: 0 }) })
if (N) document.title = N.nome + ' · demo'
seguiPagina()
disegna()
