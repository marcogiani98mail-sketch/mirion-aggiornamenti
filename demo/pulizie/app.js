// Mirion Pulizie: la web app per chi fa pulizie e check-in per più host di affitti brevi (B&B, case vacanza, Airbnb).
// Marco, 2-12-2026: «sviluppala» (dopo la pagina «Per chi pulisce» della demo B&B). Mirion si mette SOPRA quello che gli host usano
// già: legge i loro calendari (iCal di Airbnb, Booking, Smoobu…) e ne fa il giro del giorno, la checklist con le foto, la biancheria,
// i guasti, i check-in con le chiavi, le ore e il conto del mese per ogni host. I messaggi sono pronti: li manda la persona.
// Questa prima versione tiene tutto nel telefono (localStorage per i dati, IndexedDB per le foto), con backup da scaricare;
// la sincronizzazione fra più telefoni, i link per gli host e la lettura automatica dei calendari passano dal server (da fare).
import { ic as icona } from './icone.js'
import PROPRIE from './icone-proprie.js'
import * as L from './logica.js'
import { statoDiProva, statoVuoto, CHECKLIST, MANCA_SPESSO, COLORI, VERSIONE } from './dati.js'
import { salvaFoto, leggiFoto, togliFoto, tutteLeFoto } from './foto.js'

const MEMO = 'mirion-pulizie:v1'
// il server che legge i calendari al posto del browser (Airbnb e Booking non lasciano leggere i loro .ics da una pagina web);
// arriva con il server di Mirion: finché è null, i calendari si caricano con il file .ics
const PONTE_CALENDARI = null

// ---------- lo stato ----------
const Q = new URLSearchParams(location.search)
const OGGI = /^\d{4}-\d{2}-\d{2}$/.test(Q.get('oggi') ?? '') ? Q.get('oggi') : L.giorno() // ?oggi=AAAA-MM-GG solo per le anteprime
let S
try { S = JSON.parse(localStorage.getItem(MEMO)) } catch {}
// la prima volta, e con ?prova, si parte dalla prova (Pulito Canavese); «Parti da zero» in «Altro» la toglie
if (!S || S.v !== VERSIONE || Q.has('prova')) { S = statoDiProva(OGGI); try { localStorage.setItem(MEMO, JSON.stringify(S)) } catch {} }
let chi = (() => { try { return localStorage.getItem(MEMO + ':chi') || 'tutte' } catch { return 'tutte' } })()
function salva () { try { localStorage.setItem(MEMO, JSON.stringify(S)) } catch (e) { avviso('Spazio pieno nel telefono: scaricate un backup in «Altro».') } }
function tema () { document.documentElement.dataset.tema = S.tema === 'chiaro' ? 'chiaro' : 'scuro'; document.querySelector('meta[name="theme-color"]')?.setAttribute('content', S.tema === 'chiaro' ? '#f7f1f8' : '#0f0a11') }

// ---------- utilità ----------
function ic (nome, op) {
  if (!PROPRIE[nome]) return icona(nome, op)
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 256 256'); s.setAttribute('class', 'ic'); s.setAttribute('aria-hidden', 'true')
  s.innerHTML = PROPRIE[nome] // testo fisso del file delle icone
  return s
}
// h('div', { class: 'x', onclick }, figli…): i testi diventano nodi di testo, mai HTML
function h (tag, props, ...figli) {
  const e = document.createElement(tag)
  for (const [k, v] of Object.entries(props ?? {})) {
    if (v == null || v === false) continue
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v)
    else if (k === 'style' && typeof v === 'object') Object.assign(e.style, v)
    else if (k === 'dati') for (const [a, b] of Object.entries(v)) e.style.setProperty(a, b)
    else if (k === 'value' || (k in e && k !== 'list' && typeof v !== 'string')) e[k] = v
    else e.setAttribute(k, v === true ? '' : v)
  }
  const metti = f => { if (f == null || f === false) return; if (Array.isArray(f)) f.forEach(metti); else e.append(f instanceof Node ? f : document.createTextNode(String(f))) }
  figli.forEach(metti)
  return e
}
const ETICHETTE = { 'caret-left': 'Indietro', 'caret-right': 'Avanti', minus: 'Uno in meno', plus: 'Uno in più', 'pencil-simple': 'Modifica' }
const bot = (testo, onclick, classe = '', icona) => h('button', { class: 'bot ' + classe, type: 'button', onclick, 'aria-label': testo ? null : ETICHETTE[icona] ?? icona }, icona && ic(icona), testo)
const pill = (testo, classe = '', icona) => h('span', { class: 'pill ' + classe }, icona && ic(icona), testo)
const nuovoId = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 5)
const persona = id => S.persone.find(p => p.id === id)
const colore = id => persona(id)?.colore ?? 'var(--tenue)'
const alloggio = id => S.alloggi.find(a => a.id === id)
const host = id => S.host.find(x => x.id === id)
let tAvviso
function avviso (testo) {
  document.querySelector('.toast')?.remove(); clearTimeout(tAvviso)
  const t = h('div', { class: 'toast', role: 'status' }, testo); document.body.append(t)
  tAvviso = setTimeout(() => t.remove(), 3200)
}
async function copia (testo) {
  try { await navigator.clipboard.writeText(testo); avviso('Copiato: incollatelo dove volete.') } catch { finestra('Il testo da copiare', [h('div', { class: 'messaggio' }, testo)]) }
}
function finestra (titolo, corpo, azioni = []) {
  const chiudi = () => v.remove()
  const v = h('div', { class: 'velo', onclick: e => { if (e.target === v) chiudi() } },
    h('div', { class: 'foglio', role: 'dialog', 'aria-label': titolo },
      h('div', { class: 'riga' }, h('h2', {}, titolo), h('span', { class: 'spazio' }), h('button', { class: 'bot leggero piccolo', type: 'button', 'aria-label': 'Chiudi', onclick: chiudi }, ic('x'))),
      corpo, azioni.length ? h('div', { class: 'riga' }, azioni.map(([t, f, c]) => bot(t, () => { if (f() !== false) chiudi() }, c))) : null))
  document.body.append(v)
  v.querySelector('input, textarea, select')?.focus()
  return chiudi
}
const campo = (etichetta, input) => h('label', { class: 'campo' }, h('span', {}, etichetta), input)
const valore = (nome, v, x = {}) => h('input', { ...x, name: nome, value: v ?? '' })
const interruttore = (acceso, onclick, etichetta) => h('button', { class: 'interruttore', type: 'button', role: 'switch', 'aria-checked': String(Boolean(acceso)), 'aria-label': etichetta, onclick })
function faccia (id) { const p = persona(id); return h('span', { class: 'faccia', dati: { '--c': colore(id) }, title: p?.nome ?? 'Da assegnare' }, (p?.nome ?? '?').slice(0, 1)) }

// ---------- le pagine ----------
const PAGINE = [
  ['oggi', 'Il giro', 'scopa'], ['settimana', 'Settimana', 'calendar-dots'], ['alloggi', 'Alloggi', 'chiave'], ['conti', 'Host e conti', 'euro'], ['scorte', 'Scorte', 'scatola'], ['altro', 'Altro', 'gear-six']
]
const radice = document.getElementById('radice')
function vai (r) { location.hash = r }
function disegna () {
  const [pag, ...arg] = (location.hash.slice(1) || 'oggi').split('/').map(decodeURIComponent)
  const y = disegna.ultima === location.hash ? scrollY : 0
  disegna.ultima = location.hash
  const sezione = { lavoro: 'oggi', alloggio: 'alloggi', conto: 'conti', 'host': 'conti', vista: 'conti' }[pag] ?? pag
  const pagine = { oggi: paginaOggi, settimana: paginaSettimana, alloggi: paginaAlloggi, alloggio: paginaAlloggio, conti: paginaConti, conto: paginaConto, host: paginaHost, vista: paginaVista, scorte: paginaScorte, altro: paginaAltro, lavoro: paginaLavoro }
  const corpo = (pagine[pag] ?? paginaOggi)(...arg)
  const voci = PAGINE.map(([k, n, i]) => h('a', { href: '#' + k, 'aria-current': sezione === k ? 'page' : null }, ic(i), n))
  radice.replaceChildren(h('div', { class: 'app' },
    h('nav', { class: 'lato', 'aria-label': 'Sezioni' }, h('div', { class: 'marchio' }, h('span', { class: 'logo' }, ic('scopa')), h('div', {}, 'Mirion Pulizie', h('small', {}, S.ditta.nome))), voci, h('div', { class: 'piede' }, S.demo ? 'Dati di prova inventati' : 'I dati restano in questo dispositivo')),
    h('main', { class: 'corpo' },
      h('div', { class: 'testa' }, h('div', { class: 'marchio' }, h('span', { class: 'logo' }, ic('scopa')), h('span', {}, S.ditta.nome)), sceltaChi()),
      S.demo ? h('div', { class: 'striscia-prova' }, ic('sparkle'), h('span', {}, h('b', {}, 'Prova: '), 'Pulito Canavese, gli host e gli ospiti sono inventati. Toccate tutto.'), h('span', { class: 'spazio' }), h('a', { href: '#altro', class: 'bot piccolo leggero' }, 'Parti da zero')) : null,
      corpo),
    h('nav', { class: 'giu', 'aria-label': 'Sezioni' }, voci.filter((_, i) => i !== 4).map(v => v.cloneNode(true)))))
  scrollTo(0, y)
  caricaFoto()
}
function sceltaChi () {
  if (S.persone.length < 2) return null
  const tutte = [['tutte', 'Tutte'], ...S.persone.map(p => [p.id, p.nome])]
  return h('div', { class: 'chips', role: 'group', 'aria-label': 'Di chi è il giro' }, tutte.map(([id, n]) => h('button', { type: 'button', class: 'chip', 'aria-pressed': String(chi === id), onclick: () => { chi = id; try { localStorage.setItem(MEMO + ':chi', id) } catch {}; disegna() } }, id !== 'tutte' ? h('span', { class: 'pallino', dati: { '--c': colore(id) } }) : null, n)))
}
const mio = l => chi === 'tutte' || l.persona === chi
// la biancheria che portate voi: quella degli host che la pagano a set (gli altri hanno la loro), o tutta se l'avete deciso
const nostra = l => Boolean(l.host?.tariffe?.biancheria || S.biancheriaSempre)

// ---------- il giro del giorno ----------
let giornoVisto = null
function paginaOggi () {
  const d = giornoVisto ?? OGGI
  const lavori = L.lavoriDelGiorno(S, d)
  const miei = lavori.filter(mio)
  const pulizie = miei.filter(l => l.tipo === 'pulizia'), checkin = miei.filter(l => l.tipo === 'checkin')
  const fatte = miei.filter(l => l.stato === 'fatto').length
  const cambi = S.cambi.filter(c => !c.letto)
  const guasti = S.guasti.filter(g => g.stato !== 'risolto')
  const nome = chi === 'tutte' ? '' : ', ' + persona(chi)?.nome
  const persone = chi === 'tutte' ? [...S.persone, { id: null, nome: 'Da assegnare', colore: 'var(--tenue)' }] : [persona(chi)]
  const giri = L.giroPerPersona(lavori, persone).filter(g => g.lavori.length)
  const cambia = n => { giornoVisto = L.piuGiorni(d, n); if (giornoVisto === OGGI) giornoVisto = null; disegna() }
  return h('div', { class: 'pila' },
    h('div', { class: 'riga' },
      h('div', { class: 'spazio' }, h('div', { class: 'sopra' }, d === OGGI ? 'Oggi' : d === L.piuGiorni(OGGI, 1) ? 'Domani' : L.dataBreve(d)), h('h1', {}, d === OGGI ? `Buongiorno${nome}` : `Il giro di ${L.dataLunga(d)}`), h('p', { class: 'sotto' }, `${L.dataLunga(d)} · ${pulizie.length} pulizie, ${checkin.length} check-in di persona. Il giro si fa dai calendari degli host.`)),
      h('div', { class: 'giorno-nav' }, bot('', () => cambia(-1), 'piccolo', 'caret-left'), d !== OGGI ? bot('Oggi', () => { giornoVisto = null; disegna() }, 'piccolo') : null, bot('', () => cambia(1), 'piccolo', 'caret-right'))),
    h('div', { class: 'numeri' },
      h('div', { class: 'num caldo' }, h('b', {}, pulizie.length), h('small', {}, 'Pulizie')),
      h('div', { class: 'num' }, h('b', {}, pulizie.filter(l => l.diCorsa).length), h('small', {}, 'Di corsa: arriva qualcuno')),
      h('div', { class: 'num' }, h('b', {}, checkin.length), h('small', {}, 'Check-in di persona')),
      h('div', { class: 'num' }, h('b', {}, `${fatte}/${miei.length}`), h('small', {}, 'Fatti'))),
    d === OGGI && (cambi.length || guasti.length) ? h('div', { class: 'pila' },
      cambi.map(c => h('div', { class: 'avviso-cambio' }, ic('arrows-clockwise'), h('div', { class: 'spazio' }, h('b', {}, `${alloggio(c.alloggioId)?.nome ?? 'Alloggio'}: cambiato il calendario`), h('div', { class: 'tenue' }, c.testo)), bot('Visto', () => { c.letto = true; salva(); disegna() }, 'piccolo'))),
      guasti.map(g => h('div', { class: 'avviso-cambio' }, ic('attrezzo'), h('div', { class: 'spazio' }, h('b', {}, `Guasto in ${alloggio(g.alloggioId)?.nome ?? '?'}`), h('div', { class: 'tenue' }, `${g.testo} · ${g.stato === 'avvisato' ? 'host avvisato' : 'da dire all\'host'}`)), bot('Apri', () => vai('scorte'), 'piccolo')))) : null,
    h('div', { class: 'griglia due' },
      h('div', { class: 'pila' },
        giri.length ? giri.map(g => h('section', { class: 'persona-giro' },
          h('div', { class: 'testa-p' }, g.persona.id ? faccia(g.persona.id) : h('span', { class: 'faccia' }, '?'), h('h2', { class: 'spazio' }, g.persona.nome), g.finisce ? h('span', { class: 'tenue' }, `finisce verso le ${L.ora(g.finisce)}`) : null),
          g.lavori.map(cartaLavoro))) : h('div', { class: 'card vuoto' }, ic('check-circle'), h('p', {}, S.alloggi.length ? 'Niente da fare questo giorno.' : 'Aggiungete il primo alloggio, con il link del suo calendario: il giro si fa da solo.'), S.alloggi.length ? null : h('a', { class: 'bot pieno', href: '#alloggio/nuovo' }, ic('plus'), 'Nuovo alloggio'))),
      h('div', { class: 'pila' }, cartaBiancheriaGiorno(lavori), cartaDomani(d))))
}
function cartaLavoro (l) {
  const corsa = l.tipo === 'pulizia' && l.diCorsa
  const sotto = l.tipo === 'pulizia'
    ? `${l.host?.nome ?? ''} · parte ${l.parte.nome || 'l\'ospite'} alle ${l.alloggio.orari?.checkout ?? '10:00'}` + (l.arriva ? ` · arriva ${l.arriva.nome || 'qualcuno'} alle ${l.arriva.oraArrivo ?? l.alloggio.orari?.checkin}` : l.prossimo ? ` · prossimo arrivo ${L.dataBreve(l.prossimo.arrivo)}` : ' · nessun arrivo in vista')
    : `${l.host?.nome ?? ''} · ${l.arriva.ospiti ?? '?'} ospiti${l.arriva.lingua && l.arriva.lingua !== 'it' ? ', parlano ' + L.LINGUE[l.arriva.lingua]?.toLowerCase() : ''}`
  const statoP = l.stato === 'fatto' ? pill('Fatto', 'ok', 'check') : l.stato === 'in corso' ? pill('In corso', 't') : l.stato === 'saltata' ? pill('Saltata') : l.tardi ? pill('Non ci sta', 'no', 'warning') : null
  return h('button', { class: 'lavoro' + (l.stato === 'fatto' ? ' fatto' : ''), type: 'button', dati: { '--c': colore(l.persona) }, onclick: () => vai('lavoro/' + l.id) },
    h('div', { class: 'ora' }, L.ora(l.inizioMin ?? l.daMin), l.entroMin != null ? h('small', {}, 'entro ' + L.ora(l.entroMin)) : null),
    h('div', { class: 'cosa' }, h('b', {}, (l.tipo === 'checkin' ? 'Check-in · ' : '') + l.alloggio.nome), h('small', {}, sotto),
      h('div', { class: 'chips' }, l.tipo === 'pulizia' ? pill(corsa ? 'Di corsa' : 'Cambio completo', corsa ? 'att' : '', corsa ? 'clock' : 'scopa') : pill('Consegna chiavi', 't', 'chiave'), l.alloggio.zona ? pill(l.alloggio.zona, '', 'pin') : null, statoP)),
    ic('caret-right'))
}
function cartaBiancheriaGiorno (lavori) {
  const serve = { matrimoniale: 0, singolo: 0, asciugamani: 0 }
  for (const l of lavori.filter(l => l.tipo === 'pulizia' && l.stato !== 'fatto' && mio(l) && nostra(l))) { const b = L.biancheriaPer(l.alloggio); for (const k in serve) serve[k] += b[k] }
  const portare = S.daPortare.filter(x => !x.fatto)
  return h('section', { class: 'card pila' },
    h('div', { class: 'riga' }, h('h2', { class: 'spazio' }, ic('letto'), 'Da caricare in macchina'), h('a', { class: 'bot piccolo leggero', href: '#scorte' }, 'Scorte e guasti')),
    h('div', {}, Object.entries(serve).map(([k, n]) => h('div', { class: 'voce' }, h('div', { class: 't' }, h('b', {}, `${n} ${L.NOMI_BIANCHERIA[k].toLowerCase()}`), h('small', {}, `In magazzino puliti: ${S.biancheria[k]?.puliti ?? 0}`)), (S.biancheria[k]?.puliti ?? 0) < n ? pill('Non bastano', 'no') : pill('Ok', 'ok')))),
    portare.length ? h('div', {}, h('div', { class: 'sopra' }, 'Da portare'), portare.map(x => h('div', { class: 'voce' }, h('div', { class: 't' }, h('b', {}, x.cosa), h('small', {}, alloggio(x.alloggioId)?.nome)), bot('Portato', () => { x.fatto = true; salva(); disegna() }, 'piccolo', 'check')))) : null)
}
function cartaDomani (d) {
  const dom = L.piuGiorni(d, 1)
  const l = L.lavoriDelGiorno(S, dom).filter(mio)
  return h('section', { class: 'card pila' },
    h('h2', {}, ic('calendar-dots'), `${d === OGGI ? 'Domani' : L.dataLunga(dom)}`),
    l.length ? h('div', {}, l.map(x => h('a', { class: 'voce', href: '#lavoro/' + x.id }, faccia(x.persona), h('div', { class: 't' }, h('b', {}, `${L.ora(x.daMin)} · ${x.tipo === 'checkin' ? 'Check-in ' : ''}${x.alloggio.nome}`), h('small', {}, x.host?.nome + (x.diCorsa ? ' · di corsa' : ''))), ic('caret-right')))) : h('p', { class: 'tenue' }, 'Niente in programma.'))
}

// ---------- un lavoro: la pulizia o il check-in ----------
function trovaLavoro (id) {
  const [, , d] = id.split(':')
  return L.lavoriDelGiorno(S, d).find(l => l.id === id)
}
function st (l) { return (S.lavori[l.id] ??= {}) }
function paginaLavoro (id) {
  const l = trovaLavoro(id)
  if (!l) return h('div', { class: 'card vuoto' }, h('p', {}, 'Questo lavoro non c\'è più: forse la prenotazione è cambiata.'), h('a', { class: 'bot', href: '#oggi' }, 'Torna al giro'))
  return l.tipo === 'pulizia' ? paginaPulizia(l) : paginaCheckin(l)
}
function sceltaPersona (l) {
  return h('select', { class: 'solo', 'aria-label': 'Chi lo fa', onchange: e => { st(l).persona = e.target.value || null; salva(); disegna() } },
    h('option', { value: '' }, 'Da assegnare'), S.persone.map(p => h('option', { value: p.id, selected: l.persona === p.id }, p.nome)))
}
function infoAlloggio (l) {
  const a = l.alloggio
  const mappa = a.indirizzo ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(a.indirizzo)}` : null
  return h('div', { class: 'info' },
    a.indirizzo ? h('div', {}, ic('pin'), h('div', {}, h('a', { href: mappa, target: '_blank', rel: 'noopener' }, a.indirizzo), h('small', {}, 'Apre la mappa'))) : null,
    a.accesso ? h('div', {}, ic('chiave'), h('div', {}, a.accesso, h('small', {}, 'Come si entra'))) : null,
    l.host ? h('div', {}, ic('users-three'), h('div', {}, l.host.nome + (l.host.referente ? ` (${l.host.referente})` : ''), l.host.nota ? h('small', {}, l.host.nota) : null)) : null)
}
function paginaPulizia (l) {
  const s = st(l)
  const lista = [...CHECKLIST, ...(l.alloggio.checklistExtra ?? [])]
  const fatte = lista.filter((_, i) => s.checklist?.[i]).length
  const b = L.biancheriaPer(l.alloggio)
  const prossimo = l.arriva ?? l.prossimo
  const inizia = () => { s.stato = 'in corso'; s.inizio = new Date().toISOString(); s.persona ??= l.persona; salva(); disegna(); avviso('Iniziata: l\'ora parte adesso.') }
  const finisci = () => {
    const mancano = lista.filter((_, i) => !s.checklist?.[i])
    const fai = () => {
      s.stato = 'fatto'; s.fine = new Date().toISOString(); s.inizio ??= s.fine; s.persona ??= l.persona
      // la biancheria: i set puliti usati diventano sporchi, se la fornite voi
      if (!s.biancheriaContata && nostra(l)) { for (const k in b) { const m = S.biancheria[k]; if (m) { m.puliti = Math.max(0, m.puliti - b[k]); m.sporchi += b[k] } } s.biancheriaContata = true }
      salva(); disegna(); avviso('Fatto. Potete avvisare l\'host con le foto.')
    }
    if (mancano.length) finestra('Manca qualcosa nella lista', [h('p', { class: 'sotto' }, `Non avete spuntato: ${mancano.join(', ').toLowerCase()}.`)], [['Segna fatto lo stesso', fai, 'pieno'], ['Torno alla lista', () => {}]])
    else fai()
  }
  const durataFatta = s.inizio && s.fine ? Math.round((new Date(s.fine) - new Date(s.inizio)) / 60000) : null
  return h('div', { class: 'pila' },
    h('a', { class: 'indietro', href: '#oggi' }, ic('arrow-left'), 'Il giro'),
    h('div', { class: 'riga' }, h('div', { class: 'spazio' }, h('div', { class: 'sopra' }, `${l.diCorsa ? 'Di corsa' : 'Cambio completo'} · ${L.dataLunga(l.data)}`), h('h1', {}, l.alloggio.nome),
      h('p', { class: 'sotto' }, `Dalle ${L.ora(l.daMin)}${l.entroMin != null ? ', da finire entro le ' + L.ora(l.entroMin) : ''}. Durata di solito ${L.durata(l.alloggio.durata ?? 90)}.`)), sceltaPersona(l)),
    h('div', { class: 'griglia due' },
      h('div', { class: 'pila' },
        h('section', { class: 'card pila' },
          h('div', { class: 'riga' }, h('h2', { class: 'spazio' }, ic('check-square'), 'La lista'), h('span', { class: 'tenue' }, `${fatte} di ${lista.length}`)),
          h('div', { class: 'barra-p' }, h('i', { style: { width: (fatte / lista.length * 100) + '%' } })),
          h('div', {}, lista.map((t, i) => h('div', { class: 'spunta' + (s.checklist?.[i] ? ' si' : ''), role: 'checkbox', tabindex: 0, 'aria-checked': String(Boolean(s.checklist?.[i])), onclick: () => { s.checklist ??= {}; s.checklist[i] = !s.checklist[i]; if (s.stato !== 'fatto' && s.stato !== 'in corso') { s.stato = 'in corso'; s.inizio ??= new Date().toISOString() } salva(); disegna() }, onkeydown: e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); e.currentTarget.click() } } }, h('span', { class: 'casella' }, s.checklist?.[i] ? ic('check') : null), h('span', {}, t))))),
        h('section', { class: 'card pila' }, h('h2', {}, ic('camera'), 'Foto prima e dopo'), h('p', { class: 'tenue' }, 'Restano nel telefono. Niente persone, niente documenti, niente oggetti personali degli ospiti.'),
          grigliaFoto(s, ['prima', 'dopo'])),
        h('section', { class: 'card pila' }, h('h2', {}, ic('carrello'), 'Manca qualcosa?'), h('p', { class: 'tenue' }, 'Quello che toccate finisce in «Da portare» per il prossimo giro.'),
          h('div', { class: 'chips' }, [...new Set([...MANCA_SPESSO, ...(s.mancano ?? [])])].map(m => h('button', { type: 'button', class: 'chip', 'aria-pressed': String(Boolean(s.mancano?.includes(m))), onclick: () => segnaManca(l, m) }, m)),
            h('button', { type: 'button', class: 'chip', onclick: () => { const i = valore('cosa', '', { placeholder: 'Es. tappo del lavandino' }); finestra('Cosa manca', [campo('Cosa', i)], [['Aggiungi', () => { if (!i.value.trim()) return false; segnaManca(l, i.value.trim()) }, 'pieno']]) } }, ic('plus'), 'Altro'))),
        h('section', { class: 'card pila' }, h('h2', {}, ic('attrezzo'), 'Qualcosa di rotto?'), h('p', { class: 'tenue' }, 'Si scrive una volta: l\'host riceve il messaggio pronto su WhatsApp, voi lo mandate.'),
          bot('Segnala un guasto', () => nuovoGuasto(l), '', 'warning'))),
      h('div', { class: 'pila' },
        h('section', { class: 'card pila' }, h('h2', {}, ic('chiave'), 'L\'alloggio'), infoAlloggio(l)),
        h('section', { class: 'card pila' }, h('h2', {}, ic('users-three'), 'Ospiti'),
          h('div', { class: 'info' },
            h('div', {}, ic('arrow-left'), h('div', {}, `Parte ${l.parte.nome || 'l\'ospite'}`, h('small', {}, `${l.parte.fonte ?? ''} · check-out alle ${l.alloggio.orari?.checkout ?? '10:00'}`))),
            prossimo ? h('div', {}, ic('arrow-right'), h('div', {}, `Arriva ${prossimo.nome || 'un ospite'}${prossimo.ospiti ? ', ' + prossimo.ospiti + ' persone' : ''}`, h('small', {}, `${prossimo.arrivo === l.data ? 'Oggi alle ' + (prossimo.oraArrivo ?? l.alloggio.orari?.checkin) : L.dataLunga(prossimo.arrivo)} · ${prossimo.fonte ?? ''}`))) : h('div', {}, ic('arrow-right'), h('div', {}, 'Nessun arrivo in vista', h('small', {}, 'Si può fare con calma'))))),
        h('section', { class: 'card pila' }, h('h2', {}, ic('letto'), 'Biancheria per questo cambio'),
          h('div', {}, Object.entries(b).filter(([, n]) => n).map(([k, n]) => h('div', { class: 'voce' }, h('div', { class: 't' }, h('b', {}, `${n} ${L.NOMI_BIANCHERIA[k].toLowerCase()}`)))))),
        h('section', { class: 'card pila' }, h('h2', {}, ic('notebook'), 'Note per l\'host o per chi viene dopo'),
          h('textarea', { class: 'solo', style: { minHeight: '90px', width: '100%', padding: '11px 13px', borderRadius: '13px', border: '1px solid var(--bordo)', background: 'var(--carta2)' }, placeholder: 'Es. lasciato il riscaldamento a 18°', value: s.note ?? '', onchange: e => { s.note = e.target.value; salva() } })),
        s.stato === 'fatto' ? h('section', { class: 'card pila' }, h('h2', {}, ic('check-circle'), 'Fatto'),
          h('p', { class: 'sotto' }, durataFatta != null ? `Dalle ${new Date(s.inizio).toTimeString().slice(0, 5)} alle ${new Date(s.fine).toTimeString().slice(0, 5)}: ${L.durata(durataFatta)}.` : 'Segnato fatto.'),
          h('div', { class: 'messaggio' }, L.messaggioFatto(S, { ...l, st: s })),
          h('div', { class: 'riga' }, h('a', { class: 'bot pieno', href: L.linkWhatsApp(l.host?.telefono, L.messaggioFatto(S, { ...l, st: s })), target: '_blank', rel: 'noopener' }, ic('paper-plane-right'), 'Avvisa l\'host su WhatsApp'), bot('Copia', () => copia(L.messaggioFatto(S, { ...l, st: s })), '', 'copy')),
          h('p', { class: 'tenue' }, 'Le foto le allegate voi nella chat: WhatsApp non le prende dal link.')) : null)),
    h('div', { class: 'barra-azioni non-stampa' },
      s.stato === 'fatto' ? bot('Riapri', () => { s.stato = 'in corso'; delete s.fine; salva(); disegna() }) : s.stato === 'in corso' ? bot('Fatto', finisci, 'pieno', 'check') : bot('Inizio adesso', inizia, 'pieno', 'clock'),
      s.stato !== 'fatto' ? bot(s.stato === 'saltata' ? 'Non saltata' : 'Saltata', () => { s.stato = s.stato === 'saltata' ? 'da fare' : 'saltata'; salva(); disegna() }, 'leggero') : null))
}
function segnaManca (l, cosa) {
  const s = st(l); s.mancano ??= []
  if (s.mancano.includes(cosa)) { s.mancano = s.mancano.filter(x => x !== cosa); S.daPortare = S.daPortare.filter(x => !(x.alloggioId === l.alloggio.id && x.cosa === cosa && !x.fatto)) }
  else { s.mancano.push(cosa); S.daPortare.push({ id: nuovoId('d'), alloggioId: l.alloggio.id, cosa, fatto: false }) }
  salva(); disegna()
}
function grigliaFoto (s, tipi) {
  s.foto ??= []
  return h('div', { class: 'foto-griglia' },
    s.foto.map(f => h('div', { class: 'foto', 'data-foto': f.id }, h('span', {}, f.quando), h('button', { type: 'button', 'aria-label': 'Togli la foto', onclick: async () => { s.foto = s.foto.filter(x => x.id !== f.id); await togliFoto(f.id); salva(); disegna() } }, ic('x')))),
    tipi.map(t => h('label', {}, ic('camera'), `Foto ${t}`, h('input', { type: 'file', accept: 'image/*', capture: 'environment', multiple: true, onchange: async e => {
      for (const file of e.target.files) { try { s.foto.push({ id: await salvaFoto(file), quando: t, ora: new Date().toISOString() }) } catch { avviso('Questa foto non si legge.') } }
      salva(); disegna()
    } }))))
}
// le anteprime delle foto arrivano da IndexedDB dopo che la pagina è disegnata
const URLFOTO = new Map()
async function caricaFoto () {
  for (const el of document.querySelectorAll('[data-foto]')) {
    const id = el.dataset.foto
    if (!URLFOTO.has(id)) { const b = await leggiFoto(id); if (b) URLFOTO.set(id, URL.createObjectURL(b)) }
    if (URLFOTO.has(id)) el.style.backgroundImage = `url("${URLFOTO.get(id)}")`
  }
}
function nuovoGuasto (l) {
  const testo = h('textarea', { placeholder: 'Es. la caldaia non parte, la lavatrice perde acqua…' })
  let urgente = Boolean(l?.diCorsa), fotoFile = null
  const etichettaFoto = h('span', {}, 'Aggiungi una foto')
  const sw = interruttore(urgente, e => { urgente = !urgente; e.currentTarget.setAttribute('aria-checked', String(urgente)) }, 'Urgente')
  const sceltaA = l ? null : h('select', {}, S.alloggi.map(a => h('option', { value: a.id }, a.nome)))
  finestra('Segnala un guasto', [
    sceltaA ? campo('Dove', sceltaA) : h('p', { class: 'sotto' }, l.alloggio.nome),
    campo('Cosa non va', testo),
    h('div', { class: 'riga' }, sw, h('span', {}, 'Urgente: arriva qualcuno a breve')),
    h('label', { class: 'bot' }, ic('camera'), etichettaFoto, h('input', { type: 'file', accept: 'image/*', capture: 'environment', class: 'nascosto', onchange: e => { fotoFile = e.target.files[0]; if (fotoFile) etichettaFoto.textContent = 'Foto aggiunta' } }))
  ], [['Salva e prepara il messaggio', () => {
    if (!testo.value.trim()) { avviso('Scrivete cosa non va.'); return false }
    (async () => {
      const g = { id: nuovoId('gu'), alloggioId: l?.alloggio.id ?? sceltaA.value, data: OGGI, testo: testo.value.trim(), persona: l?.persona ?? (chi !== 'tutte' ? chi : S.persone[0]?.id), stato: 'aperto', urgente }
      if (fotoFile) try { g.foto = await salvaFoto(fotoFile) } catch {}
      S.guasti.unshift(g); salva(); disegna(); mostraGuasto(g)
    })()
  }, 'pieno']])
}
function mostraGuasto (g) {
  const a = alloggio(g.alloggioId), hh = host(a?.hostId)
  const m = L.messaggioGuasto(S, g)
  finestra('Il messaggio per l\'host', [h('div', { class: 'messaggio' }, m), h('p', { class: 'tenue' }, hh?.telefono ? `Va a ${hh.nome} (${hh.telefono}).` : `Il numero di ${hh?.nome ?? 'questo host'} non c'è: si apre WhatsApp e scegliete voi a chi mandarlo.`)],
    [['Apri WhatsApp', () => { window.open(L.linkWhatsApp(hh?.telefono, m), '_blank', 'noopener'); g.stato = 'avvisato'; salva(); disegna() }, 'pieno'], ['Copia', () => { copia(m); g.stato = 'avvisato'; salva(); disegna() }]])
}
function paginaCheckin (l) {
  const s = st(l)
  const m = L.messaggioOspite(S, l)
  return h('div', { class: 'pila' },
    h('a', { class: 'indietro', href: '#oggi' }, ic('arrow-left'), 'Il giro'),
    h('div', { class: 'riga' }, h('div', { class: 'spazio' }, h('div', { class: 'sopra' }, `Check-in di persona · ${L.dataLunga(l.data)}`), h('h1', {}, l.alloggio.nome), h('p', { class: 'sotto' }, `${l.arriva.nome || 'Ospiti'} · ${l.arriva.ospiti ?? '?'} persone · ${l.arriva.fonte ?? ''}`)), sceltaPersona(l)),
    h('div', { class: 'griglia due' },
      h('div', { class: 'pila' },
        h('section', { class: 'card pila' }, h('h2', {}, ic('clock'), 'A che ora'),
          h('div', { class: 'riga' }, h('input', { class: 'solo', type: 'time', value: s.ora ?? L.ora(l.daMin), style: { maxWidth: '160px' }, onchange: e => { s.ora = e.target.value; salva(); disegna() } }), h('span', { class: 'tenue' }, 'Se l\'ospite cambia orario, cambiatelo qui: il giro si sistema.'))),
        h('section', { class: 'card pila' }, h('h2', {}, ic('chat'), `Il messaggio per gli ospiti (${L.LINGUE[l.arriva.lingua] ?? 'Italiano'})`),
          h('div', { class: 'chips' }, Object.entries(L.LINGUE).map(([k, n]) => h('button', { type: 'button', class: 'chip', 'aria-pressed': String((l.arriva.lingua ?? 'it') === k), onclick: () => { l.arriva.lingua = k; const p = S.prenotazioni.find(x => x.id === l.arriva.id); if (p) p.lingua = k; salva(); disegna() } }, n))),
          h('div', { class: 'messaggio' }, m),
          h('div', { class: 'riga' }, h('a', { class: 'bot pieno', href: L.linkWhatsApp(l.arriva.telefono, m), target: '_blank', rel: 'noopener' }, ic('paper-plane-right'), 'Apri WhatsApp'), bot('Copia', () => copia(m), '', 'copy')),
          h('p', { class: 'tenue' }, 'Se il numero dell\'ospite non c\'è, si usa la chat del portale (Airbnb, Booking).'))),
      h('div', { class: 'pila' },
        h('section', { class: 'card pila' }, h('h2', {}, ic('chiave'), 'L\'alloggio'), infoAlloggio(l)),
        h('section', { class: 'card pila' }, h('h2', {}, ic('scudo'), 'Documenti e schedine'),
          h('p', { class: 'sotto' }, 'I documenti li carica l\'ospite sul check-in online dell\'host, e la schedina per la Questura la manda l\'host. Qui non si fotografano documenti.'),
          h('div', { class: 'spunta' + (s.visti ? ' si' : ''), role: 'checkbox', tabindex: 0, 'aria-checked': String(Boolean(s.visti)), onclick: () => { s.visti = !s.visti; salva(); disegna() } }, h('span', { class: 'casella' }, s.visti ? ic('check') : null), h('span', {}, 'Ho controllato che le persone sono quelle della prenotazione'))),
        s.stato === 'fatto' ? h('section', { class: 'card pila' }, h('h2', {}, ic('check-circle'), 'Chiavi consegnate'), h('p', { class: 'sotto' }, `Alle ${new Date(s.fine).toTimeString().slice(0, 5)}.`)) : null)),
    h('div', { class: 'barra-azioni non-stampa' },
      s.stato === 'fatto' ? bot('Riapri', () => { s.stato = 'da fare'; delete s.fine; salva(); disegna() }) : bot('Chiavi consegnate', () => { s.stato = 'fatto'; s.inizio ??= new Date(Date.now() - 20 * 60000).toISOString(); s.fine = new Date().toISOString(); s.persona ??= l.persona; salva(); disegna(); avviso('Check-in fatto. Va nel conto di ' + (l.host?.nome ?? 'questo host') + '.') }, 'pieno', 'chiave'),
      s.stato !== 'fatto' ? bot(s.stato === 'saltata' ? 'Non saltato' : 'Non serve più', () => { s.stato = s.stato === 'saltata' ? 'da fare' : 'saltata'; salva(); disegna() }, 'leggero') : null))
}

// ---------- la settimana ----------
let inizioSettimana = null
function paginaSettimana () {
  const da = inizioSettimana ?? OGGI
  const giorni = Array.from({ length: 7 }, (_, i) => L.piuGiorni(da, i))
  return h('div', { class: 'pila' },
    h('div', { class: 'riga' }, h('div', { class: 'spazio' }, h('div', { class: 'sopra' }, 'Settimana'), h('h1', {}, 'I prossimi sette giorni'), h('p', { class: 'sotto' }, 'Arancio: di corsa, nello stesso giorno arriva qualcuno. Le pulizie si spostano da sole se un host cambia una prenotazione.')),
      h('div', { class: 'giorno-nav' }, bot('', () => { inizioSettimana = L.piuGiorni(da, -7); disegna() }, 'piccolo', 'caret-left'), da !== OGGI ? bot('Oggi', () => { inizioSettimana = null; disegna() }, 'piccolo') : null, bot('', () => { inizioSettimana = L.piuGiorni(da, 7); disegna() }, 'piccolo', 'caret-right'))),
    h('div', { class: 'settimana' }, giorni.map(d => {
      const l = L.lavoriDelGiorno(S, d).filter(mio)
      return h('section', { class: 'giornata' + (d === OGGI ? ' oggi' : '') },
        h('h3', {}, L.dataBreve(d), h('small', {}, l.length ? `${l.length}` : '')),
        l.length ? l.map(x => h('a', { class: 'pezzetto' + (x.diCorsa ? ' corsa' : '') + (x.stato === 'fatto' ? ' fatto' : ''), href: '#lavoro/' + x.id, dati: { '--c': colore(x.persona) } }, h('b', {}, (x.tipo === 'checkin' ? 'Check-in · ' : '') + x.alloggio.nome), h('small', {}, `${L.ora(x.daMin)} · ${persona(x.persona)?.nome ?? 'da assegnare'}`))) : h('small', { class: 'tenue' }, 'Libero'))
    })),
    cartaOre())
}
function cartaOre () {
  const m = L.mese(OGGI)
  const ore = S.persone.map(p => {
    let min = 0, n = 0
    for (const [id, s] of Object.entries(S.lavori)) if (s.persona === p.id && s.stato === 'fatto' && s.inizio && s.fine && id.split(':')[2]?.startsWith(m)) { min += (new Date(s.fine) - new Date(s.inizio)) / 60000; n++ }
    return { p, min: Math.round(min), n }
  })
  return h('section', { class: 'card pila' }, h('h2', {}, ic('clock'), `Le ore di ${L.nomeMese(m)}`), h('p', { class: 'tenue' }, 'Contate da «Inizio» a «Fatto». Servono per le paghe e per capire quanto rende ogni alloggio.'),
    h('div', {}, ore.map(o => h('div', { class: 'voce' }, faccia(o.p.id), h('div', { class: 't' }, h('b', {}, o.p.nome), h('small', {}, `${o.n} lavori fatti`)), h('b', {}, L.durata(o.min))))))
}

// ---------- gli alloggi ----------
function paginaAlloggi () {
  return h('div', { class: 'pila' },
    h('div', { class: 'riga' }, h('div', { class: 'spazio' }, h('div', { class: 'sopra' }, 'Alloggi'), h('h1', {}, `${S.alloggi.length} alloggi di ${S.host.length} host`), h('p', { class: 'sotto' }, 'Per ognuno il calendario dell\'host, come si entra, i letti, la lista e il prezzo della pulizia.')),
      h('a', { class: 'bot pieno', href: '#alloggio/nuovo' }, ic('plus'), 'Nuovo alloggio')),
    h('div', { class: 'riga' }, bot('Aggiorna i calendari', aggiornaCalendari, '', 'arrows-clockwise'), h('span', { class: 'tenue' }, S.ultimoAggiornamento ? `Ultimo aggiornamento: ${new Date(S.ultimoAggiornamento).toLocaleString('it-IT', { dateStyle: 'short', timeStyle: 'short' })}` : '')),
    S.host.map(hh => {
      const suoi = S.alloggi.filter(a => a.hostId === hh.id)
      return h('section', { class: 'pila' }, h('div', { class: 'riga' }, h('h2', { class: 'spazio' }, ic('users-three'), hh.nome), h('a', { class: 'bot piccolo leggero', href: '#host/' + hh.id }, ic('pencil-simple'), 'Host')),
        h('div', { class: 'griglia carte' }, suoi.map(a => {
          const prossima = S.prenotazioni.filter(p => p.alloggioId === a.id && p.partenza >= OGGI).sort((x, y) => x.partenza.localeCompare(y.partenza))[0]
          return h('a', { class: 'card pila', href: '#alloggio/' + a.id, style: { textDecoration: 'none' } },
            h('div', { class: 'riga' }, h('span', { class: 'tondo' }, ic('chiave')), h('div', { class: 'spazio' }, h('h3', {}, a.nome), h('div', { class: 'tenue' }, a.zona || a.indirizzo || 'Indirizzo da scrivere')), faccia(a.persona)),
            h('div', { class: 'chips' }, pill(`${a.letti?.matrimoniali ?? 0} matr. · ${a.letti?.singoli ?? 0} sing.`, '', 'letto'), pill(L.euro(a.tariffa ?? hh.tariffe?.pulizia ?? 0), '', 'euro'), a.calendari?.length ? pill(a.calendari.map(c => c.fonte).join(' + '), 'ok', 'calendar-dots') : pill('Senza calendario', 'att', 'warning'), a.checkinDiPersona ? pill('Check-in di persona', 't', 'chiave') : null),
            prossima ? h('div', { class: 'tenue' }, `Prossima pulizia: ${L.dataLunga(prossima.partenza)}`) : null)
        })))
    }),
    h('div', {}, bot('Nuovo host', () => vai('host/nuovo'), '', 'user-plus')))
}
function paginaAlloggio (id) {
  const nuovo = id === 'nuovo'
  if (nuovo && !S.host.length) return h('div', { class: 'card vuoto' }, h('p', {}, 'Prima aggiungete l\'host a cui appartiene l\'alloggio.'), h('a', { class: 'bot pieno', href: '#host/nuovo' }, ic('user-plus'), 'Nuovo host'))
  const a = nuovo ? { id: nuovoId('a'), nome: '', hostId: S.host[0]?.id, indirizzo: '', zona: '', accesso: '', orari: { checkout: '10:00', checkin: '15:00' }, durata: 90, letti: { matrimoniali: 1, singoli: 0 }, tariffa: null, persona: S.persone[0]?.id, checkinDiPersona: false, checklistExtra: [], calendari: [] } : alloggio(id)
  if (!a) return h('div', { class: 'card vuoto' }, 'Alloggio non trovato.')
  const f = h('form', { class: 'pila', onsubmit: e => {
    e.preventDefault()
    const d = new FormData(f)
    Object.assign(a, { nome: d.get('nome').trim() || 'Alloggio', hostId: d.get('hostId'), indirizzo: d.get('indirizzo').trim(), zona: d.get('zona').trim(), accesso: d.get('accesso').trim(), orari: { checkout: d.get('checkout') || '10:00', checkin: d.get('checkin') || '15:00' }, durata: Number(d.get('durata')) || 90, letti: { matrimoniali: Number(d.get('matr')) || 0, singoli: Number(d.get('sing')) || 0 }, tariffa: d.get('tariffa') === '' ? null : Number(d.get('tariffa')), persona: d.get('persona') || null, checkinDiPersona: d.get('dipersona') === 'si', checklistExtra: d.get('extra').split('\n').map(x => x.trim()).filter(Boolean) })
    if (nuovo) S.alloggi.push(a)
    salva(); avviso('Salvato.'); vai('alloggio/' + a.id)
  } },
    h('section', { class: 'card pila' }, h('h2', {}, ic('chiave'), 'L\'alloggio'),
      h('div', { class: 'moduli due' }, campo('Nome', valore('nome', a.nome, { placeholder: 'Es. Casa sul lago', required: true })), campo('Host', h('select', { name: 'hostId' }, S.host.map(x => h('option', { value: x.id, selected: x.id === a.hostId }, x.nome)))),
        campo('Indirizzo', valore('indirizzo', a.indirizzo, { placeholder: 'Via, numero, paese' })), campo('Zona (per il giro)', valore('zona', a.zona, { placeholder: 'Es. Ivrea centro' }))),
      campo('Come si entra', valore('accesso', a.accesso, { placeholder: 'Es. cassetta al cancello, codice…' })),
      h('p', { class: 'tenue' }, 'I codici delle cassette restano solo in questo telefono.')),
    h('section', { class: 'card pila' }, h('h2', {}, ic('scopa'), 'La pulizia'),
      h('div', { class: 'moduli tre' }, campo('Check-out alle', valore('checkout', a.orari?.checkout, { type: 'time' })), campo('Check-in alle', valore('checkin', a.orari?.checkin, { type: 'time' })), campo('Minuti per pulire', valore('durata', a.durata, { type: 'number', min: 15, step: 5 })),
        campo('Letti matrimoniali', valore('matr', a.letti?.matrimoniali, { type: 'number', min: 0 })), campo('Letti singoli', valore('sing', a.letti?.singoli, { type: 'number', min: 0 })), campo('Prezzo della pulizia (€)', valore('tariffa', a.tariffa ?? '', { type: 'number', min: 0, step: 0.5, placeholder: `come l'host: ${host(a.hostId)?.tariffe?.pulizia ?? 0}` }))),
      h('div', { class: 'moduli due' }, campo('Di solito la fa', h('select', { name: 'persona' }, h('option', { value: '' }, 'Da assegnare'), S.persone.map(p => h('option', { value: p.id, selected: p.id === a.persona }, p.nome)))),
        campo('Check-in di persona', h('select', { name: 'dipersona' }, h('option', { value: 'no', selected: !a.checkinDiPersona }, 'No, entrano da soli'), h('option', { value: 'si', selected: a.checkinDiPersona }, 'Sì, consegniamo noi le chiavi')))),
      campo('Cose in più nella lista, una per riga', h('textarea', { name: 'extra', placeholder: 'Es. Terrazzo: tavolino e sedie', value: (a.checklistExtra ?? []).join('\n') })),
      h('details', {}, h('summary', { class: 'tenue' }, 'La lista di base (uguale per tutti)'), h('ol', { class: 'tenue' }, CHECKLIST.map(t => h('li', {}, t))))),
    h('div', { class: 'riga' }, h('button', { class: 'bot pieno', type: 'submit' }, ic('check'), 'Salva'), nuovo ? null : bot('Togli l\'alloggio', () => finestra('Togliere ' + a.nome + '?', [h('p', { class: 'sotto' }, 'Spariscono anche le sue prenotazioni. Le pulizie già fatte restano nelle ore, ma non nei conti.')], [['Togli', () => { S.alloggi = S.alloggi.filter(x => x.id !== a.id); S.prenotazioni = S.prenotazioni.filter(p => p.alloggioId !== a.id); salva(); vai('alloggi') }, 'no'], ['Annulla', () => {}]]), 'leggero no', 'trash')))
  return h('div', { class: 'pila' },
    h('a', { class: 'indietro', href: '#alloggi' }, ic('arrow-left'), 'Alloggi'),
    h('h1', {}, nuovo ? 'Nuovo alloggio' : a.nome),
    h('div', { class: 'griglia due' }, f, nuovo ? h('section', { class: 'card pila' }, h('h2', {}, ic('calendar-dots'), 'Il calendario'), h('p', { class: 'sotto' }, 'Salvate l\'alloggio, poi qui aggiungete il link del calendario dell\'host.')) : cartaCalendari(a)))
}
function cartaCalendari (a) {
  const pren = S.prenotazioni.filter(p => p.alloggioId === a.id && p.partenza >= OGGI).sort((x, y) => x.arrivo.localeCompare(y.arrivo)).slice(0, 6)
  const aggiungi = () => {
    const u = valore('url', '', { placeholder: 'https://www.airbnb.it/calendar/ical/….ics', type: 'url' })
    finestra('Collega un calendario', [
      h('p', { class: 'sotto' }, 'Chiedete all\'host il link «Esporta calendario» (iCal). Su Airbnb: Calendario → Disponibilità → Collega calendari. Su Booking: Tariffe e disponibilità → Sincronizza calendari. Su Smoobu: Impostazioni → Sincronizzazione iCal.'),
      campo('Link del calendario', u)
    ], [['Collega', () => { if (!/^https:\/\//.test(u.value.trim())) { avviso('Il link deve iniziare con https://'); return false } a.calendari = [...(a.calendari ?? []), { fonte: L.fonteDa(u.value), url: u.value.trim() }]; salva(); disegna() }, 'pieno']])
  }
  const daFile = e => {
    const file = e.target.files[0]; if (!file) return
    file.text().then(t => {
      const ev = L.leggiIcal(t)
      if (!ev.length) { avviso('Nel file non ci sono prenotazioni.'); return }
      const fonte = L.fonteDa(file.name) === 'Calendario' ? (a.calendari?.[0]?.fonte ?? 'File .ics') : L.fonteDa(file.name)
      const r = L.unisciCalendario(S.prenotazioni, a.id, fonte, ev, OGGI)
      S.prenotazioni = r.prenotazioni; S.cambi.push(...r.cambi.map(c => ({ ...c, quando: new Date().toISOString(), letto: false })))
      salva(); disegna(); avviso(`Letti ${ev.filter(x => !x.chiuso).length} soggiorni${r.cambi.length ? `, ${r.cambi.length} cambi` : ''}.`)
    })
  }
  return h('section', { class: 'card pila' }, h('h2', {}, ic('calendar-dots'), 'Il calendario dell\'host'),
    h('p', { class: 'tenue' }, 'Mirion legge solo quando l\'alloggio è occupato: niente nomi né dati degli ospiti dal calendario.'),
    (a.calendari ?? []).length ? h('div', {}, a.calendari.map((c, i) => h('div', { class: 'voce' }, h('span', { class: 'tondo' }, ic('calendar-dots')), h('div', { class: 't' }, h('b', {}, c.fonte), h('small', { style: { wordBreak: 'break-all' } }, c.url)), h('button', { class: 'bot piccolo leggero', type: 'button', 'aria-label': 'Scollega', onclick: () => { a.calendari.splice(i, 1); salva(); disegna() } }, ic('x'))))) : h('p', { class: 'sotto' }, 'Nessun calendario collegato.'),
    h('div', { class: 'riga' }, bot('Collega un link', aggiungi, '', 'plus'), h('label', { class: 'bot' }, ic('upload-simple'), 'Carica un file .ics', h('input', { type: 'file', accept: '.ics,text/calendar', class: 'nascosto', onchange: daFile }))),
    h('div', {}, h('div', { class: 'sopra' }, 'Prossimi soggiorni'), pren.length ? pren.map(p => h('div', { class: 'voce' }, h('div', { class: 't' }, h('b', {}, `${L.dataBreve(p.arrivo)} → ${L.dataBreve(p.partenza)}`), h('small', {}, [p.nome, p.fonte, p.ospiti ? p.ospiti + ' persone' : null].filter(Boolean).join(' · '))), bot('', () => modificaPrenotazione(p), 'piccolo leggero', 'pencil-simple'))) : h('p', { class: 'tenue' }, 'Nessuno.'),
      bot('Aggiungi a mano', () => modificaPrenotazione({ id: nuovoId('p'), alloggioId: a.id, arrivo: OGGI, partenza: L.piuGiorni(OGGI, 2), fonte: 'A mano', ospiti: 2, lingua: 'it', nuova: true }), 'piccolo', 'plus')))
}
function modificaPrenotazione (p) {
  const f = {
    nome: valore('nome', p.nome, { placeholder: 'Facoltativo' }), arrivo: valore('arrivo', p.arrivo, { type: 'date' }), partenza: valore('partenza', p.partenza, { type: 'date' }),
    ospiti: valore('ospiti', p.ospiti, { type: 'number', min: 1 }), ora: valore('ora', p.oraArrivo ?? '', { type: 'time' }),
    lingua: h('select', {}, Object.entries(L.LINGUE).map(([k, n]) => h('option', { value: k, selected: (p.lingua ?? 'it') === k }, n)))
  }
  finestra(p.nuova ? 'Nuovo soggiorno' : 'Il soggiorno', [h('div', { class: 'moduli due' }, campo('Arrivo', f.arrivo), campo('Partenza', f.partenza), campo('Nome (solo per voi)', f.nome), campo('Persone', f.ospiti), campo('Ora d\'arrivo', f.ora), campo('Lingua', f.lingua)),
    h('p', { class: 'tenue' }, 'Basta il cognome: niente documenti, telefoni o mail degli ospiti se non servono.')],
  [['Salva', () => {
    if (!f.arrivo.value || !f.partenza.value || f.partenza.value <= f.arrivo.value) { avviso('La partenza va dopo l\'arrivo.'); return false }
    Object.assign(p, { nome: f.nome.value.trim(), arrivo: f.arrivo.value, partenza: f.partenza.value, ospiti: Number(f.ospiti.value) || null, oraArrivo: f.ora.value || undefined, lingua: f.lingua.value })
    if (p.nuova) { delete p.nuova; S.prenotazioni.push(p) }
    salva(); disegna()
  }, 'pieno'], ...(p.nuova ? [] : [['Togli', () => { S.prenotazioni = S.prenotazioni.filter(x => x !== p); salva(); disegna() }, 'leggero no']])])
}
// Leggere i calendari dal link: lo fa il server (i portali non lasciano leggere i .ics da una pagina web). Nella prova si vede
// cosa succede quando un host cambia una prenotazione.
async function aggiornaCalendari () {
  if (S.demo) {
    const p = S.prenotazioni.find(x => x.alloggioId === 'l2' && x.arrivo === L.piuGiorni(OGGI, 2))
    if (p && !S.cambi.some(c => c.prova)) {
      const prima = p.partenza; p.partenza = L.piuGiorni(prima, -1)
      S.cambi.push({ tipo: 'spostata', alloggioId: 'l2', testo: `Colombo parte un giorno prima: la pulizia passa da ${L.dataBreve(prima)} a ${L.dataBreve(p.partenza)}`, quando: new Date().toISOString(), letto: false, prova: true })
    }
    S.ultimoAggiornamento = new Date().toISOString(); salva(); disegna(); avviso('Calendari letti: 1 cambio (Casa Banchette 1). Lo trovate nel giro di oggi.')
    return
  }
  if (!PONTE_CALENDARI) { finestra('Calendari dal link', [h('p', { class: 'sotto' }, 'La lettura automatica dei link arriva con il collegamento al server di Mirion. Per ora, in ogni alloggio, «Carica un file .ics»: lo scaricate dal link del calendario e lo caricate qui.')], [['Ho capito', () => {}]]); return }
  let n = 0
  for (const a of S.alloggi) for (const c of a.calendari ?? []) {
    try {
      const t = await (await fetch(PONTE_CALENDARI + '?u=' + encodeURIComponent(c.url))).text()
      const r = L.unisciCalendario(S.prenotazioni, a.id, c.fonte, L.leggiIcal(t), OGGI)
      S.prenotazioni = r.prenotazioni; S.cambi.push(...r.cambi.map(x => ({ ...x, quando: new Date().toISOString(), letto: false }))); n += r.cambi.length
    } catch { avviso(`${a.nome}: il calendario ${c.fonte} non risponde.`) }
  }
  S.ultimoAggiornamento = new Date().toISOString(); salva(); disegna(); avviso(n ? `${n} cambi nei calendari.` : 'Nessun cambio.')
}

// ---------- host e conti ----------
let meseVisto = null
function paginaConti () {
  const m = meseVisto ?? L.mese(OGGI)
  const conti = S.host.map(hh => L.contoHost(S, hh.id, m, OGGI))
  const tot = conti.reduce((s, c) => s + c.totale, 0)
  const sposta = n => { const [a, mm] = m.split('-').map(Number); const d = new Date(a, mm - 1 + n, 1); meseVisto = `${d.getFullYear()}-${L.due(d.getMonth() + 1)}`; disegna() }
  return h('div', { class: 'pila' },
    h('div', { class: 'riga' }, h('div', { class: 'spazio' }, h('div', { class: 'sopra' }, 'Host e conti'), h('h1', {}, L.nomeMese(m)), h('p', { class: 'sotto' }, 'Il conto di ogni host si fa da solo: pulizie, check-in, biancheria ed extra. Ogni host vede solo i suoi alloggi.')),
      h('div', { class: 'giorno-nav' }, bot('', () => sposta(-1), 'piccolo', 'caret-left'), bot('', () => sposta(1), 'piccolo', 'caret-right'))),
    h('div', { class: 'numeri' },
      h('div', { class: 'num caldo' }, h('b', {}, L.euro(tot)), h('small', {}, m === L.mese(OGGI) ? 'Fatto finora' : 'Del mese')),
      h('div', { class: 'num' }, h('b', {}, conti.reduce((s, c) => s + c.pulizie, 0)), h('small', {}, 'Pulizie')),
      h('div', { class: 'num' }, h('b', {}, conti.reduce((s, c) => s + c.checkin, 0)), h('small', {}, 'Check-in')),
      h('div', { class: 'num' }, h('b', {}, conti.reduce((s, c) => s + c.inProgramma, 0)), h('small', {}, 'Ancora in programma'))),
    h('div', { class: 'griglia carte' }, conti.map(c => h('a', { class: 'card pila', href: `#conto/${c.host.id}/${m}`, style: { textDecoration: 'none' } },
      h('div', { class: 'riga' }, h('span', { class: 'tondo' }, ic('users-three')), h('div', { class: 'spazio' }, h('h3', {}, c.host.nome), h('div', { class: 'tenue' }, `${S.alloggi.filter(a => a.hostId === c.host.id).length} alloggi`)), h('b', { style: { fontSize: '20px' } }, L.euro(c.totale))),
      h('div', { class: 'chips' }, pill(`${c.pulizie} pulizie`, '', 'scopa'), pill(`${c.checkin} check-in`, '', 'chiave'), c.set ? pill(`${c.set} set biancheria`, '', 'letto') : null, pill(L.durata(c.ore.registrate + c.ore.stimate), '', 'clock'))))),
    h('div', { class: 'riga' }, bot('Nuovo host', () => vai('host/nuovo'), '', 'user-plus')))
}
function paginaConto (hostId, m) {
  const c = L.contoHost(S, hostId, m, OGGI)
  if (!c.host) return h('div', { class: 'card vuoto' }, 'Host non trovato.')
  const testo = L.testoConto(S, c)
  const extra = () => {
    const cosa = valore('cosa', '', { placeholder: 'Es. Pulizia straordinaria dei vetri' }), quanto = valore('importo', '', { type: 'number', step: 0.5, min: 0 }), quando = valore('data', OGGI.startsWith(m) ? OGGI : `${m}-01`, { type: 'date' })
    finestra('Aggiungi un extra', [campo('Cosa', cosa), h('div', { class: 'moduli due' }, campo('Euro', quanto), campo('Giorno', quando))], [['Aggiungi', () => { if (!cosa.value.trim() || !quanto.value) { avviso('Scrivete cosa e quanto.'); return false } S.extra.push({ id: nuovoId('x'), hostId, data: quando.value, cosa: cosa.value.trim(), importo: Number(quanto.value) }); salva(); disegna() }, 'pieno']])
  }
  return h('div', { class: 'pila' },
    h('a', { class: 'indietro non-stampa', href: '#conti' }, ic('arrow-left'), 'Host e conti'),
    h('div', { class: 'riga' }, h('div', { class: 'spazio' }, h('div', { class: 'sopra' }, `Conto di ${L.nomeMese(m)}`), h('h1', {}, c.host.nome), h('p', { class: 'sotto' }, `${S.ditta.nome} · ${c.pulizie} pulizie, ${c.checkin} check-in di persona${c.inProgramma ? `, ${c.inProgramma} ancora in programma` : ''}.`)),
      h('a', { class: 'bot piccolo leggero non-stampa', href: '#vista/' + hostId }, ic('eye'), 'Come lo vede l\'host')),
    h('div', { class: 'griglia due' },
      h('section', { class: 'card' }, h('table', { class: 'conto' },
        h('thead', {}, h('tr', {}, h('th', {}, 'Giorno'), h('th', {}, 'Cosa'), h('th', {}, 'Euro'))),
        h('tbody', {}, c.righe.length ? c.righe.map(r => h('tr', {}, h('td', {}, L.dataBreve(r.data)), h('td', {}, r.cosa, r.extra ? h('button', { class: 'bot piccolo leggero non-stampa', style: { marginLeft: '6px', minHeight: '28px', padding: '2px 8px' }, type: 'button', 'aria-label': 'Togli', onclick: () => { S.extra = S.extra.filter(x => x.id !== r.extra); salva(); disegna() } }, ic('x')) : null), h('td', {}, L.euro(r.importo)))) : h('tr', {}, h('td', { colspan: 3, class: 'tenue' }, 'Ancora niente in questo mese.'))),
        h('tfoot', {}, h('tr', {}, h('td', {}), h('td', {}, 'Totale'), h('td', {}, L.euro(c.totale)))))),
      h('div', { class: 'pila non-stampa' },
        h('section', { class: 'card pila' }, h('h2', {}, ic('paper-plane-right'), 'Mandarlo all\'host'),
          h('div', { class: 'messaggio' }, testo),
          h('div', { class: 'riga' }, h('a', { class: 'bot pieno', href: L.linkWhatsApp(c.host.telefono, testo), target: '_blank', rel: 'noopener' }, ic('paper-plane-right'), 'WhatsApp'), bot('Copia', () => copia(testo), '', 'copy'), bot('Stampa o PDF', () => print(), '', 'file')),
          h('p', { class: 'tenue' }, 'Questo è un riepilogo, non una fattura: la fattura o la ricevuta la fa chi tiene la vostra contabilità.')),
        h('section', { class: 'card pila' }, h('h2', {}, ic('clock'), 'Le ore'), h('p', { class: 'sotto' }, `${L.durata(c.ore.registrate)} registrate${c.ore.stimate ? `, più circa ${L.durata(c.ore.stimate)} stimate dove non è stato premuto «Inizio»` : ''}.`),
          c.ore.registrate + c.ore.stimate ? h('p', { class: 'tenue' }, `Resa: ${L.euro(c.totale / ((c.ore.registrate + c.ore.stimate) / 60))} all'ora.`) : null),
        h('div', { class: 'riga' }, bot('Aggiungi un extra', extra, '', 'plus'), h('a', { class: 'bot leggero', href: '#host/' + hostId }, ic('pencil-simple'), 'Prezzi dell\'host')))))
}
function paginaHost (id) {
  const nuovo = id === 'nuovo'
  const x = nuovo ? { id: nuovoId('h'), nome: '', referente: '', telefono: '', tariffe: { pulizia: 35, checkin: 20, biancheria: 0 }, nota: '' } : host(id)
  if (!x) return h('div', { class: 'card vuoto' }, 'Host non trovato.')
  const f = h('form', { class: 'card pila', onsubmit: e => {
    e.preventDefault(); const d = new FormData(f)
    Object.assign(x, { nome: d.get('nome').trim() || 'Host', referente: d.get('referente').trim(), telefono: d.get('telefono').trim(), nota: d.get('nota').trim(), tariffe: { pulizia: Number(d.get('pulizia')) || 0, checkin: Number(d.get('checkin')) || 0, biancheria: Number(d.get('biancheria')) || 0 } })
    if (nuovo) S.host.push(x)
    salva(); avviso('Salvato.'); vai(nuovo ? 'alloggio/nuovo' : 'conti')
  } },
    h('h2', {}, ic('users-three'), 'L\'host'),
    h('div', { class: 'moduli due' }, campo('Nome (struttura o persona)', valore('nome', x.nome, { required: true, placeholder: 'Es. B&B La Serra' })), campo('Referente', valore('referente', x.referente, { placeholder: 'Con chi parlate' })), campo('Telefono per WhatsApp', valore('telefono', x.telefono, { type: 'tel', placeholder: '+39 …' }))),
    h('h2', {}, ic('euro'), 'I prezzi'),
    h('div', { class: 'moduli tre' }, campo('Pulizia (€, se l\'alloggio non ne ha uno suo)', valore('pulizia', x.tariffe?.pulizia, { type: 'number', min: 0, step: 0.5 })), campo('Check-in di persona (€)', valore('checkin', x.tariffe?.checkin, { type: 'number', min: 0, step: 0.5 })), campo('Biancheria a set (€, 0 se è dell\'host)', valore('biancheria', x.tariffe?.biancheria, { type: 'number', min: 0, step: 0.5 }))),
    campo('Note (le vedete nelle pulizie)', h('textarea', { name: 'nota', value: x.nota ?? '', placeholder: 'Es. vuole le foto del terrazzo' })),
    h('div', { class: 'riga' }, h('button', { class: 'bot pieno', type: 'submit' }, ic('check'), 'Salva'), !nuovo && !S.alloggi.some(a => a.hostId === x.id) ? bot('Togli l\'host', () => { S.host = S.host.filter(y => y.id !== x.id); salva(); vai('conti') }, 'leggero no', 'trash') : null))
  return h('div', { class: 'pila' }, h('a', { class: 'indietro', href: '#conti' }, ic('arrow-left'), 'Host e conti'), h('h1', {}, nuovo ? 'Nuovo host' : x.nome), f)
}
// Quello che vedrà l'host con il suo link: solo i suoi alloggi, le pulizie, le foto, i guasti e il conto. Il link vero arriva con il server.
function paginaVista (hostId) {
  const x = host(hostId)
  if (!x) return h('div', { class: 'card vuoto' }, 'Host non trovato.')
  const suoi = S.alloggi.filter(a => a.hostId === hostId)
  const giorni = Array.from({ length: 5 }, (_, i) => L.piuGiorni(OGGI, i))
  const lav = giorni.flatMap(d => L.lavoriDelGiorno({ ...S, alloggi: suoi }, d))
  const c = L.contoHost(S, hostId, L.mese(OGGI), OGGI)
  return h('div', { class: 'pila' },
    h('a', { class: 'indietro', href: `#conto/${hostId}/${L.mese(OGGI)}` }, ic('arrow-left'), 'Il conto'),
    h('div', { class: 'striscia-prova' }, ic('eye'), h('span', {}, h('b', {}, 'Anteprima: '), `così ${x.nome} vedrà la sua pagina. Il link da mandargli arriva con il collegamento al server.`)),
    h('div', { class: 'card pila vista-host' },
      h('div', { class: 'sopra' }, `${S.ditta.nome} per ${x.nome}`), h('h1', {}, 'Le pulizie dei vostri alloggi'),
      h('div', { class: 'numeri' }, h('div', { class: 'num caldo' }, h('b', {}, L.euro(c.totale)), h('small', {}, `${L.nomeMese(L.mese(OGGI))} finora`)), h('div', { class: 'num' }, h('b', {}, c.pulizie), h('small', {}, 'Pulizie')), h('div', { class: 'num' }, h('b', {}, c.checkin), h('small', {}, 'Check-in')), h('div', { class: 'num' }, h('b', {}, S.guasti.filter(g => suoi.some(a => a.id === g.alloggioId) && g.stato !== 'risolto').length), h('small', {}, 'Guasti aperti'))),
      h('h2', {}, ic('calendar-dots'), 'I prossimi giorni'),
      h('div', {}, lav.length ? lav.map(l => h('div', { class: 'voce' }, h('span', { class: 'tondo' }, ic(l.tipo === 'checkin' ? 'chiave' : 'scopa')), h('div', { class: 't' }, h('b', {}, `${L.dataBreve(l.data)} · ${l.tipo === 'checkin' ? 'Check-in di persona' : 'Pulizia'} · ${l.alloggio.nome}`), h('small', {}, `dalle ${L.ora(l.daMin)} · ${persona(l.persona)?.nome ?? 'da assegnare'}`)), l.stato === 'fatto' ? pill('Fatto', 'ok', 'check') : l.stato === 'in corso' ? pill('In corso', 't') : pill('In programma'))) : h('p', { class: 'tenue' }, 'Niente nei prossimi giorni.')),
      h('h2', {}, ic('attrezzo'), 'Guasti segnalati'),
      h('div', {}, S.guasti.filter(g => suoi.some(a => a.id === g.alloggioId)).map(g => h('div', { class: 'voce' }, h('div', { class: 't' }, h('b', {}, `${alloggio(g.alloggioId)?.nome}: ${g.testo}`), h('small', {}, L.dataBreve(g.data))), pill(g.stato === 'risolto' ? 'Risolto' : 'Aperto', g.stato === 'risolto' ? 'ok' : 'att'))), S.guasti.some(g => suoi.some(a => a.id === g.alloggioId)) ? null : h('p', { class: 'tenue' }, 'Nessuno.'))))
}

// ---------- scorte, biancheria, guasti ----------
function paginaScorte () {
  const prossimi = Array.from({ length: 7 }, (_, i) => L.lavoriDelGiorno(S, L.piuGiorni(OGGI, i))).flat().filter(l => l.tipo === 'pulizia' && l.stato !== 'fatto' && nostra(l))
  const serve = { matrimoniale: 0, singolo: 0, asciugamani: 0 }
  for (const l of prossimi) { const b = L.biancheriaPer(l.alloggio); for (const k in serve) serve[k] += b[k] }
  const portare = S.daPortare.filter(x => !x.fatto)
  return h('div', { class: 'pila' },
    h('div', {}, h('div', { class: 'sopra' }, 'Scorte'), h('h1', {}, 'Biancheria, scorte e guasti'), h('p', { class: 'sotto' }, 'La biancheria si conta da sola quando segnate «Fatto». ' + (S.lavanderia || ''))),
    h('div', { class: 'griglia due' },
      h('section', { class: 'card pila' }, h('h2', {}, ic('letto'), 'La biancheria'),
        h('div', {}, Object.keys(L.NOMI_BIANCHERIA).map(k => {
          const m = S.biancheria[k] ??= { puliti: 0, sporchi: 0 }
          const cambia = (campo, n) => { m[campo] = Math.max(0, m[campo] + n); salva(); disegna() }
          return h('div', { class: 'voce' }, h('div', { class: 't' }, h('b', {}, L.NOMI_BIANCHERIA[k]), h('small', {}, `Servono ${serve[k]} nei prossimi 7 giorni · sporchi: ${m.sporchi}`), m.puliti < serve[k] ? pill(`Ne mancano ${serve[k] - m.puliti}`, 'no') : null),
            h('div', { class: 'contatore' }, bot('', () => cambia('puliti', -1), 'piccolo', 'minus'), h('b', { title: 'Puliti' }, m.puliti), bot('', () => cambia('puliti', 1), 'piccolo', 'plus')))
        })),
        bot('Ritirata dalla lavanderia: gli sporchi tornano puliti', () => { for (const m of Object.values(S.biancheria)) { m.puliti += m.sporchi; m.sporchi = 0 } salva(); disegna(); avviso('Biancheria aggiornata.') }, 'largo', 'arrows-clockwise'),
        h('div', { class: 'riga' }, interruttore(S.biancheriaSempre, () => { S.biancheriaSempre = !S.biancheriaSempre; salva(); disegna() }, 'Conta sempre'), h('span', { class: 'tenue' }, 'Conta la biancheria anche per gli host che hanno la loro'))),
      h('div', { class: 'pila' },
        h('section', { class: 'card pila' }, h('h2', {}, ic('carrello'), 'Da portare negli alloggi'),
          portare.length ? h('div', {}, portare.map(x => h('div', { class: 'voce' }, h('div', { class: 't' }, h('b', {}, x.cosa), h('small', {}, alloggio(x.alloggioId)?.nome)), bot('Portato', () => { x.fatto = true; salva(); disegna() }, 'piccolo', 'check')))) : h('p', { class: 'tenue' }, 'Niente: si riempie da «Manca qualcosa?» durante le pulizie.'),
          portare.length ? bot('Copia la lista della spesa', () => copia('Da comprare:\n' + portare.map(x => `· ${x.cosa} (${alloggio(x.alloggioId)?.nome})`).join('\n')), 'piccolo', 'copy') : null),
        h('section', { class: 'card pila' }, h('div', { class: 'riga' }, h('h2', { class: 'spazio' }, ic('attrezzo'), 'Guasti'), bot('Segnala', () => nuovoGuasto(null), 'piccolo', 'plus')),
          S.guasti.length ? h('div', {}, S.guasti.map(g => h('div', { class: 'voce' }, g.foto ? h('div', { class: 'foto-griglia', style: { width: '56px' } }, h('div', { class: 'foto', 'data-foto': g.foto })) : h('span', { class: 'tondo' }, ic('attrezzo')),
            h('div', { class: 't' }, h('b', {}, `${alloggio(g.alloggioId)?.nome ?? '?'}: ${g.testo}`), h('small', {}, `${L.dataBreve(g.data)} · ${g.stato === 'risolto' ? 'risolto' : g.stato === 'avvisato' ? 'host avvisato' : 'da dire all\'host'}${g.urgente ? ' · urgente' : ''}`)),
            g.stato === 'risolto' ? pill('Risolto', 'ok') : h('div', { class: 'riga' }, g.stato !== 'avvisato' ? bot('Avvisa', () => mostraGuasto(g), 'piccolo') : null, bot('Risolto', () => { g.stato = 'risolto'; salva(); disegna() }, 'piccolo ok')))))
            : h('p', { class: 'tenue' }, 'Nessun guasto.')))))
}

// ---------- altro: la ditta, le persone, il tema, i dati ----------
function paginaAltro () {
  const nomeDitta = valore('ditta', S.ditta.nome)
  const scarica = () => {
    const blob = new Blob([JSON.stringify(S, null, 1)], { type: 'application/json' })
    const a = h('a', { href: URL.createObjectURL(blob), download: `mirion-pulizie-${OGGI}.json` }); a.click()
    avviso('Backup scaricato (senza le foto).')
  }
  const carica = e => {
    const file = e.target.files[0]; if (!file) return
    file.text().then(t => { try { const x = JSON.parse(t); if (x.v !== VERSIONE || !Array.isArray(x.alloggi)) throw 0; S = x; salva(); tema(); disegna(); avviso('Backup caricato.') } catch { avviso('Questo file non è un backup di Mirion Pulizie.') } })
  }
  return h('div', { class: 'pila' },
    h('div', {}, h('div', { class: 'sopra' }, 'Altro'), h('h1', {}, 'La ditta e i dati')),
    h('div', { class: 'griglia due' },
      h('div', { class: 'pila' },
        h('section', { class: 'card pila' }, h('h2', {}, ic('briefcase'), 'La ditta'), campo('Nome', nomeDitta), bot('Salva il nome', () => { S.ditta.nome = nomeDitta.value.trim() || S.ditta.nome; salva(); disegna(); avviso('Salvato.') }, 'piccolo', 'check')),
        h('section', { class: 'card pila' }, h('div', { class: 'riga' }, h('h2', { class: 'spazio' }, ic('users-three'), 'Chi pulisce'), bot('Aggiungi', () => {
          const n = valore('nome', '', { placeholder: 'Nome' })
          finestra('Una persona in più', [campo('Nome', n)], [['Aggiungi', () => { if (!n.value.trim()) return false; S.persone.push({ id: nuovoId('p'), nome: n.value.trim(), colore: COLORI[S.persone.length % COLORI.length] }); salva(); disegna() }, 'pieno']])
        }, 'piccolo', 'user-plus')),
        h('div', {}, S.persone.map(p => h('div', { class: 'voce' }, faccia(p.id), h('div', { class: 't' }, h('b', {}, p.nome), h('small', {}, `${S.alloggi.filter(a => a.persona === p.id).length} alloggi di solito`)),
          h('div', { class: 'chips' }, COLORI.map(c => h('button', { type: 'button', class: 'chip', style: { padding: '0', width: '28px', minHeight: '28px', height: '28px', background: c, borderColor: p.colore === c ? 'var(--ink)' : 'transparent' }, 'aria-label': 'Colore', onclick: () => { p.colore = c; salva(); disegna() } }))),
          S.persone.length > 1 ? h('button', { class: 'bot piccolo leggero', type: 'button', 'aria-label': 'Togli ' + p.nome, onclick: () => { S.persone = S.persone.filter(x => x !== p); for (const a of S.alloggi) if (a.persona === p.id) a.persona = null; salva(); disegna() } }, ic('trash')) : null))),
          h('p', { class: 'tenue' }, 'Per ora ognuno usa la stessa app su questo dispositivo. Con il server, ognuno avrà il suo telefono e vedrà solo il suo giro.')),
        h('section', { class: 'card pila' }, h('h2', {}, ic('sparkle'), 'Aspetto'), h('div', { class: 'chips' }, [['scuro', 'Scuro'], ['chiaro', 'Chiaro, per il sole']].map(([k, n]) => h('button', { type: 'button', class: 'chip', 'aria-pressed': String((S.tema ?? 'scuro') === k), onclick: () => { S.tema = k; salva(); tema(); disegna() } }, n))))),
      h('div', { class: 'pila' },
        h('section', { class: 'card pila' }, h('h2', {}, ic('download-simple'), 'I vostri dati'),
          h('p', { class: 'sotto' }, 'Tutto resta in questo dispositivo: niente va su internet. Scaricate un backup ogni tanto, e se cambiate telefono caricatelo sul nuovo.'),
          h('div', { class: 'riga' }, bot('Scarica il backup', scarica, '', 'download-simple'), h('label', { class: 'bot' }, ic('upload-simple'), 'Carica un backup', h('input', { type: 'file', accept: 'application/json,.json', class: 'nascosto', onchange: carica }))),
          h('div', { class: 'riga' },
            S.demo ? bot('Parti da zero con i vostri dati', () => finestra('Partire da zero?', [h('p', { class: 'sotto' }, 'Spariscono Pulito Canavese e i dati di prova. Poi aggiungete i vostri host e alloggi.')], [['Parti da zero', () => { S = statoVuoto(); salva(); tema(); vai('alloggi'); disegna() }, 'pieno'], ['Annulla', () => {}]]), 'pieno') : null,
            bot('Rimetti i dati di prova', () => finestra('Rimettere la prova?', [h('p', { class: 'sotto' }, S.demo ? 'La prova riparte da capo.' : 'I vostri dati spariscono da questo dispositivo: scaricate prima il backup.')], [['Rimetti la prova', () => { S = statoDiProva(OGGI); salva(); tema(); vai('oggi'); disegna() }, S.demo ? 'pieno' : 'no'], ['Annulla', () => {}]]), 'leggero'))),
        h('section', { class: 'card pila' }, h('h2', {}, ic('scudo'), 'Privacy, in breve'),
          h('ul', { class: 'sotto', style: { margin: 0, paddingLeft: '18px', display: 'grid', gap: '6px' } },
            h('li', {}, 'Degli ospiti tenete solo quello che serve: cognome, numero di persone, lingua, ora d\'arrivo.'),
            h('li', {}, 'Niente foto di documenti, di persone o di oggetti personali degli ospiti. I documenti passano dal check-in online dell\'host.'),
            h('li', {}, 'I codici delle cassette e delle porte restano in questo telefono: mettete un blocco schermo.'),
            h('li', {}, 'Le ore registrate riguardano chi lavora con voi: ditelo a chi lavora (informativa).'),
            h('li', {}, 'I testi legali (informativa, accordo con gli host per i dati che trattate per loro) sono da far vedere al consulente privacy.'))),
        h('p', { class: 'tenue' }, `Mirion Pulizie · versione di prova del ${L.dataLunga(OGGI)} · icone Phosphor (MIT)`))))
}

// ---------- partenza ----------
tema()
addEventListener('hashchange', disegna)
disegna()
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {})
