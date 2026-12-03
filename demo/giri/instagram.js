// Instagram a passaggi (Marco, 3-12-2026: «a chi mette like, a chi commenta e tutto quello che può servire per monitorare le cose
// prima che la persona ci segua e anche quando ci segue cosa fare»; «lui fa tutto il lavoro organico, lo comunica a me e io faccio
// storie, post e reel»). Sava segue, mette like, commenta, segna qui com'è andata; «Per Marco» raccoglie cosa dire a Marco.
// Con l'accesso di Sava è uguale su computer e tablet. Niente parte da solo: i messaggi li manda Sava, a mano, uno per volta.
import { SETTORI, CERCA } from './contatti-ig.js?v=2026-12-03u'
import { registra, cambiato, barra } from './sincro.js?v=2026-12-03s'

const MEMO = 'mirion-demo:instagram'
const enc = encodeURIComponent
let STATO = { c: {}, nuovi: [], idee: [] }
try { STATO = { ...STATO, ...(JSON.parse(localStorage.getItem(MEMO)) ?? {}) } } catch {}
const scrivi = () => { try { localStorage.setItem(MEMO, JSON.stringify(STATO)) } catch {} }
const salva = () => { scrivi(); cambiato() }
// 3-12: ogni profilo, ogni contatto aggiunto e ogni idea va per conto suo fra computer e tablet (sincro.js). Le idee prendono un nome
// fisso (dalla data e dal testo): la stessa idea già presente su due dispositivi resta una sola.
const firma = t => { let x = 5381; for (const c of t) x = ((x * 33) ^ c.charCodeAt(0)) >>> 0; return x.toString(36) }
const conId = (lista, pre) => lista.map((x, i) => ({ ...x, id: x.id ?? pre + firma((x.quando ?? '') + '|' + (x.tipo ?? '') + '|' + (x.testo ?? x.nome ?? '')), o: x.o ?? ((Date.parse((x.quando ?? '') + 'T12:00') || 0) + (lista.length - i)) }))
const ordina = l => l.sort((a, b) => (b.o ?? 0) - (a.o ?? 0))
STATO.idee = conId(STATO.idee ?? [], 'i'); STATO.nuovi = conId(STATO.nuovi ?? [], 'n')
const perId = l => Object.fromEntries(l.map(x => [x.id, x]))
const mettiIn = (chiave, id, v) => { const l = STATO[chiave].filter(x => x.id !== id); if (v != null) l.push({ ...v, id }); STATO[chiave] = ordina(l) }
registra('c', { leggi: () => STATO.c, metti: (id, v) => { if (v == null) delete STATO.c[id]; else STATO.c[id] = v }, salva: scrivi, daCopia: d => d['mirion-demo:instagram']?.c ?? {} })
registra('n', { leggi: () => perId(STATO.nuovi), metti: (id, v) => mettiIn('nuovi', id, v), salva: scrivi, daCopia: d => perId(conId(d['mirion-demo:instagram']?.nuovi ?? [], 'n')) })
registra('i', { leggi: () => perId(STATO.idee), metti: (id, v) => mettiIn('idee', id, v), salva: scrivi, daCopia: d => perId(conId(d['mirion-demo:instagram']?.idee ?? [], 'i')) })
const oggi = () => new Date().toISOString().slice(0, 10)
const giorniDa = d => d ? Math.floor((Date.now() - new Date(d + 'T12:00')) / 864e5) : 0
const id = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

// gli stati, in ordine: ognuno ha la sua scheda con cosa fare
export const FASI = [
  ['seguire', '1 · Da seguire'], ['seguito', '2 · Seguiti'], ['interazione', '3 · Like e commenti'],
  ['segue', '4 · Ci seguono'], ['contatto', '5 · In contatto'], ['marco', 'Per Marco']
]
const NOME_STATO = { seguito: 'Seguito', like: 'Ha messo like', commento: 'Ha commentato', segue: 'Ci segue', contatto: 'In contatto', fermo: 'Fermo' }
const COSA = {
  seguire: ['Cerca il profilo (tocca «Cerca»): se è proprio quell\'attività, scrivi il nome del profilo.',
    'Giorno 1, tutto insieme: segui, metti like a 2 o 3 post recenti e lascia UN commento vero (vedi «Il metodo» qui sopra). Poi premi «Seguito».',
    'Al massimo 15-20 profili nuovi al giorno: di più Instagram lo prende per un robot.'],
  seguito: ['Ogni riga ti dice la prossima mossa, in base ai giorni passati dal primo commento.',
    'Giorni 2-3: rispondi alle sue storie con una reazione o una frase breve. Giorni 4-5: se non ha risposto, un altro commento vero su un post diverso.',
    'Se risponde, mette like o ci segue, segnalo coi tasti: passa ai passi 3 e 4, dove c\'è il direct gentile. Dopo 10 giorni senza niente: «Fermo», il follow resta.'],
  interazione: ['Ha risposto o commentato da noi: rispondi entro la giornata, col suo nome. Poi, ai giorni 4-5, il direct gentile (testo nel passo 4).',
    'Ha messo like: un like a un suo post recente, e un commento la volta dopo.',
    'Se il commento è una domanda su B&B, palestra o altro che facciamo: «In contatto» e dillo a Marco.'],
  segue: ['Giorni 4-5: un direct gentile, scritto a mano, solo a chi ci segue o ha risposto (il testo è qui sotto). Niente link, prezzi o offerte nel primo messaggio.',
    'Poi premi «Ho mandato il direct»: dopo una settimana la riga ti ricorda il passo dopo.',
    'Settimana dopo: se c\'è interesse, il link della demo del suo settore, e «In contatto» con una nota per Marco.'],
  contatto: ['Ha risposto, ha chiesto, ha mostrato interesse: da qui lo dici a Marco, e il passo dopo lo decide lui.',
    'Scrivi in nota cosa chiede e premi «Da dire a Marco». Per i B&B c\'è anche la sua scheda dei giri (chi è, cosa dire, la demo col nome). Niente telefonate per ora: le chiamate vengono dopo.',
    'Prezzi e date le dà Marco: su Instagram mai.']
}
// il metodo dei commenti veri (Marco, 3-12 sera: «rendila più chiara… commento e poi? cosa dovrei fare come seconda azione»)
const METODO = [
  ['Giorno 1', 'Segui, metti 2 o 3 like e scrivi il commento vero.'],
  ['Giorni 2-3', 'Rispondi alle sue storie: una reazione o una frase breve.'],
  ['Giorni 4-5', 'Se ha risposto o ci segue: un direct gentile («Ciao, ci occupiamo di software per chi gestisce strutture, se ti va ti mostro una cosa»). Se non ha risposto: un altro commento vero.'],
  ['Settimana dopo', 'Se c\'è interesse, gli mandi il link della demo del suo settore e lo dici a Marco.'],
  ['Giorno 10', 'Se non è successo niente: «Fermo». Il follow resta, si smette di cercarlo.']
]
const COMMENTO = [
  ['Com\'è fatto', 'Un dettaglio vero di quella foto, poi al massimo una domanda. Niente link, niente Mirion, mai «bel post».'],
  ['Palestra', '«Che bella la zona pesi rifatta! Le schede ai clienti le date ancora su carta o con un\'app?»'],
  ['Affitti brevi', '«Casa splendida, quella vista sul lago vende da sola. Quanti alloggi seguite in tutto?»'],
  ['B&B', '«La colazione con i prodotti del Canavese è un tocco che gli ospiti ricordano. Bravi!»'],
  ['Idraulico', '«Lavoro pulitissimo, quel collettore è una bellezza. Quanto ci avete messo?»']
]
function metodo (h, aperto) {
  return h('details', { class: 'metodo', open: aperto || null }, h('summary', {}, 'Il metodo, passo per passo, con gli esempi di commento'),
    h('div', { class: 'metodo-corpo' },
      h('ol', { class: 'metodo-passi' }, METODO.map(([q, t]) => h('li', {}, h('b', {}, q + ':'), ' ', t))),
      h('h3', { style: 'margin-top: 14px' }, 'Il commento vero'),
      COMMENTO.map(([q, t]) => h('p', { class: 'frase' }, h('b', {}, q + ': '), t))))
}
// la prossima mossa per chi abbiamo seguito, dai giorni passati dal primo commento
const mossa = (h, g) => g >= 10 ? h('span', { class: 'esito att' }, 'Giorno 10: fermalo')
  : g >= 4 ? h('span', { class: 'esito att' }, 'Giorni 4-5: un altro commento')
  : g >= 2 ? h('span', { class: 'esito att' }, 'Giorni 2-3: rispondi alle storie')
  : h('span', { class: 'esito' }, 'Giorno 1 fatto: aspetta')
// per chi ha risposto o ci segue: direct gentile, poi dopo una settimana il link della demo
const mossaDopo = (h, x) => !x.benvenuto ? h('span', { class: 'esito att' }, 'Ora: il direct gentile')
  : giorniDa(typeof x.benvenuto === 'string' ? x.benvenuto : null) >= 7 ? h('span', { class: 'esito att' }, 'Ora: se c\'è interesse, il link della demo')
  : h('span', { class: 'esito' }, 'Direct mandato: aspetta')

const BENVENUTO = n => `Ciao${n ? ' ' + n : ''}, grazie! Siamo Marco e Sava, ci occupiamo di software per chi gestisce strutture e piccole attività qui in Canavese. Se ti va ti mostro una cosa.`

// tutti i contatti: i B&B dei giri (con la loro scheda) + i settori + quelli aggiunti da Sava
function contatti (schedeBB) {
  const bb = schedeBB.filter(s => !s.chiusa).map(s => ({ id: 'bb-' + s.id, nome: s.nome, comune: s.comune, settore: 'B&B e case vacanza', scheda: s.id, fonte: 'i giri' }))
  const altri = SETTORI.flatMap(g => g.voci.map(([nome, comune, fonte]) => ({ id: g.k + '-' + id(nome), nome, comune, settore: g.nome, fonte })))
  const nuovi = STATO.nuovi.map(x => ({ ...x, nuovo: true }))
  return [...nuovi, ...bb, ...altri]
}
const di = c => STATO.c[c.id] ?? {}
const fase = c => { const s = di(c).stato; return !s ? 'seguire' : s === 'seguito' ? 'seguito' : (s === 'like' || s === 'commento') ? 'interazione' : s === 'segue' ? 'segue' : s === 'contatto' ? 'contatto' : 'fermo' }

let PASSO = 'seguire'
let SETTORE = ''
let ULTIMO = null
function metti (cid, o, ridisegna) {
  ULTIMO = { cid, prima: STATO.c[cid] ? { ...STATO.c[cid] } : null }
  const x = { ...(STATO.c[cid] ?? {}), ...o }
  if (o.stato) { x.quando = oggi(); x.storia = [...(x.storia ?? []), [oggi(), o.stato]] }
  STATO.c[cid] = x; salva(); ridisegna()
}

export function instagram ({ h, ic, schedeBB, ridisegna }) {
  const tutti = contatti(schedeBB)
  const per = f => tutti.filter(c => fase(c) === f)
  const n = Object.fromEntries(['seguire', 'seguito', 'interazione', 'segue', 'contatto', 'fermo'].map(f => [f, per(f).length]))
  const marco = tutti.filter(c => di(c).marco)
  const bt = (t, f, forte) => h('button', { type: 'button', class: 'chip' + (forte ? ' si' : ''), onclick: f }, t)
  const profilo = c => di(c).ig ? h('a', { class: 'chip', href: 'https://www.instagram.com/' + enc(di(c).ig.replace(/^@/, '')) + '/', target: '_blank', rel: 'noopener' }, '@' + di(c).ig.replace(/^@/, ''))
    : h('a', { class: 'chip', href: 'https://www.google.com/search?q=' + enc(`${c.nome} ${c.comune} instagram`), target: '_blank', rel: 'noopener' }, 'Cerca')
  const riga = (c, ...azioni) => {
    const x = di(c)
    const sotto = [c.settore, c.comune, x.stato ? `${NOME_STATO[x.stato]}${x.quando ? ' il ' + x.quando.split('-').reverse().slice(0, 2).join('-') : ''}` : (c.nuovo ? 'aggiunto da te' : 'da verificare')].filter(Boolean).join(' · ')
    return h('div', { class: 'riga chiamata' },
      h(c.scheda ? 'a' : 'div', { class: 'testo', href: c.scheda ? '#s/' + c.scheda : null }, h('b', {}, c.nome), h('small', {}, sotto),
        x.nota ? h('small', { class: 'nota-ig' }, x.nota) : null),
      h('div', { class: 'azioni' }, ...azioni))
  }
  const nota = c => h('input', { class: 'campo-ig', placeholder: 'Nota: cosa ha scritto, cosa chiede', value: di(c).nota ?? '', onchange: ev => metti(c.id, { nota: ev.target.value.trim() }, ridisegna) })
  const perMarco = c => h('button', { type: 'button', class: 'chip', 'aria-pressed': String(!!di(c).marco), onclick: () => metti(c.id, { marco: !di(c).marco }, ridisegna) }, 'Da dire a Marco')
  const indietro = c => h('button', { type: 'button', class: 'chip annulla', onclick: () => { const x = { ...di(c) }; delete x.stato; delete x.quando; STATO.c[c.id] = x; salva(); ridisegna() } }, 'Rimetti da seguire')
  const box = f => [metodo(h, f === 'seguire' || f === 'seguito'), h('div', { class: 'come' }, h('b', {}, 'Cosa fare qui'), h('ol', {}, COSA[f].map(t => h('li', {}, t))))]

  let corpo
  if (PASSO === 'seguire') {
    const settori = ['', 'B&B e case vacanza', ...SETTORI.map(g => g.nome)]
    const v = per('seguire').filter(c => !SETTORE || c.settore === SETTORE)
    corpo = [box('seguire'),
      h('div', { class: 'passi filtri' }, settori.map(s => h('button', { type: 'button', class: 'passo', 'aria-selected': String(SETTORE === s), onclick: () => { SETTORE = s; ridisegna() } }, s || 'Tutti'))),
      SETTORE ? h('p', { class: 'tenue' }, SETTORI.find(g => g.nome === SETTORE)?.perche ?? 'Il prodotto vero di gennaio: sopra Airbnb e Booking, la giornata in una pagina.') : null,
      v.length ? h('div', { class: 'righe' }, v.slice(0, 60).map(c => riga(c, profilo(c),
        h('input', { class: 'campo-ig corto', placeholder: '@profilo trovato', value: di(c).ig ? '@' + di(c).ig : '', onchange: ev => metti(c.id, { ig: ev.target.value.trim().replace(/^@/, '') }, ridisegna) }),
        bt('Seguito', () => metti(c.id, { stato: 'seguito' }, ridisegna), true),
        bt('Non c\'è', () => metti(c.id, { stato: 'fermo', nota: 'Niente profilo Instagram' }, ridisegna))))) : h('p', { class: 'vuoto' }, 'Nessuno da seguire in questo settore. Aggiungine uno qui sotto.'),
      h('details', {}, h('summary', {}, 'Dove trovarne altri'), h('ul', { class: 'lista-cerca' }, CERCA.map(t => h('li', {}, t)))),
      aggiungi(h, ridisegna)]
  } else if (PASSO === 'seguito') {
    const v = per('seguito').sort((a, b) => (di(a).quando ?? '').localeCompare(di(b).quando ?? ''))
    corpo = [box('seguito'),
      v.length ? h('div', { class: 'righe' }, v.map(c => riga(c, profilo(c),
        mossa(h, giorniDa(di(c).quando)),
        bt('Ha messo like', () => metti(c.id, { stato: 'like' }, ridisegna)),
        bt('Ha commentato', () => metti(c.id, { stato: 'commento' }, ridisegna)),
        bt('Ci segue', () => metti(c.id, { stato: 'segue' }, ridisegna), true),
        bt('Fermo', () => metti(c.id, { stato: 'fermo' }, ridisegna)),
        indietro(c)))) : h('p', { class: 'vuoto' }, 'Ancora nessuno seguito. Si parte dal passo 1.')]
  } else if (PASSO === 'interazione') {
    const v = per('interazione')
    corpo = [box('interazione'),
      v.length ? h('div', { class: 'righe' }, v.map(c => riga(c, profilo(c),
        h('span', { class: 'esito' }, NOME_STATO[di(c).stato]),
        mossaDopo(h, di(c)),
        di(c).stato === 'like' ? bt('Ha commentato', () => metti(c.id, { stato: 'commento' }, ridisegna)) : null,
        bt('Ci segue', () => metti(c.id, { stato: 'segue' }, ridisegna), true),
        bt('In contatto', () => metti(c.id, { stato: 'contatto' }, ridisegna)),
        nota(c), perMarco(c)))) : h('p', { class: 'vuoto' }, 'Nessun like o commento segnato. Guarda le notifiche di Instagram e segna qui chi è passato: anche chi non è in lista, con «Aggiungi un contatto».'),
      aggiungi(h, ridisegna)]
  } else if (PASSO === 'segue') {
    const v = per('segue')
    corpo = [box('segue'),
      h('details', {}, h('summary', {}, 'Il direct gentile, da scrivere a mano'), h('p', { class: 'frase messaggio' }, BENVENUTO('')),
        h('p', {}, 'Cambialo un po\' ogni volta e mettici il suo nome. Uno per persona, mai a tante insieme, mai a chi non ci segue.')),
      v.length ? h('div', { class: 'righe' }, v.map(c => riga(c, profilo(c),
        mossaDopo(h, di(c)),
        h('button', { type: 'button', class: 'chip', 'aria-pressed': String(!!di(c).benvenuto), onclick: () => metti(c.id, { benvenuto: di(c).benvenuto ? null : oggi() }, ridisegna) }, di(c).benvenuto ? 'Direct mandato' : 'Ho mandato il direct'),
        bt('In contatto', () => metti(c.id, { stato: 'contatto' }, ridisegna), true),
        nota(c), perMarco(c)))) : h('p', { class: 'vuoto' }, 'Ancora nessuno ci segue dalla lista. Arriva: ci vogliono due o tre settimane.')]
  } else if (PASSO === 'contatto') {
    const v = per('contatto')
    corpo = [box('contatto'),
      v.length ? h('div', { class: 'righe' }, v.map(c => riga(c, profilo(c),
        c.scheda ? h('a', { class: 'chip si', href: '#s/' + c.scheda }, 'La sua scheda') : null,
        nota(c), perMarco(c)))) : h('p', { class: 'vuoto' }, 'Nessuno in contatto per ora.')]
  } else {
    corpo = perMarcoVista({ h, tutti, marco, n, ridisegna, bt })
  }
  const tot = Object.values(STATO.c).filter(x => x.stato).length
  return h('main', { class: 'card' },
    h('div', { class: 'capo' }, h('a', { class: 'torna', href: '#' }, ic('indietro'), 'I giri'), h('h1', {}, 'Instagram'),
      h('p', { class: 'sotto' }, 'Sava segue, commenta e segna. Marco fa storie, post e reel.')),
    barra(h),
    h('div', { class: 'contatori' }, [['Da seguire', n.seguire, 'seguire'], ['Seguiti', n.seguito, 'seguito'], ['Like e commenti', n.interazione, 'interazione'], ['Ci seguono', n.segue, 'segue'], ['In contatto', n.contatto, 'contatto'], ['Per Marco', marco.length + STATO.idee.filter(i => !i.fatta).length, 'marco']]
      .map(([t, k, p]) => h('button', { type: 'button', class: 'contatore', onclick: () => { PASSO = p; ridisegna() } }, h('b', {}, k), h('small', {}, t)))),
    ULTIMO ? h('div', { class: 'annulla-barra' }, h('span', {}, `Segnato: ${tutti.find(c => c.id === ULTIMO.cid)?.nome ?? ''}`), h('button', { type: 'button', class: 'chip', onclick: () => { if (ULTIMO.prima) STATO.c[ULTIMO.cid] = ULTIMO.prima; else delete STATO.c[ULTIMO.cid]; ULTIMO = null; salva(); ridisegna() } }, 'Annulla')) : null,
    h('div', { class: 'passi', role: 'tablist' }, FASI.map(([k, t]) => h('button', { type: 'button', role: 'tab', class: 'passo', 'aria-selected': String(PASSO === k), onclick: () => { PASSO = k; ridisegna() } }, t))),
    corpo,
    h('p', { class: 'piede' }, `Contatti presi da pagine pubbliche il 3-12-2026, da verificare sul profilo vero. Segnati finora: ${tot}. Fermi: ${n.fermo}.`))
}

// chi è passato da noi e non è in lista (like, commento, follow): si aggiunge qui
function aggiungi (h, ridisegna) {
  return h('details', { class: 'aggiungi-ig' }, h('summary', {}, 'Aggiungi un contatto (anche chi ha messo like o commentato e non è in lista)'),
    h('form', { class: 'form-ig', onsubmit: ev => {
      ev.preventDefault()
      const f = new FormData(ev.target)
      const nome = String(f.get('nome') ?? '').trim()
      if (!nome) return
      const cid = 'nuovo-' + Date.now()
      STATO.nuovi.unshift({ id: cid, o: Date.now(), nome, comune: String(f.get('comune') ?? '').trim(), settore: String(f.get('settore') ?? '').trim() || 'Altro' })
      const st = String(f.get('stato') ?? '')
      STATO.c[cid] = { ig: nome.startsWith('@') ? nome.slice(1) : undefined, ...(st ? { stato: st, quando: oggi(), storia: [[oggi(), st]] } : {}) }
      salva(); ridisegna()
    } },
      h('input', { name: 'nome', placeholder: 'Nome o @profilo', required: true }),
      h('input', { name: 'comune', placeholder: 'Paese' }),
      h('input', { name: 'settore', placeholder: 'Che attività è' }),
      h('select', { name: 'stato' }, [['', 'Da seguire'], ['like', 'Ha messo like'], ['commento', 'Ha commentato'], ['segue', 'Ci segue']].map(([v, t]) => h('option', { value: v }, t))),
      h('button', { type: 'submit', class: 'chip si' }, 'Aggiungi')))
}

// il riepilogo per Marco: cosa è successo, chi va detto, le idee per storie, post e reel
function perMarcoVista ({ h, tutti, marco, n, ridisegna, bt }) {
  const sett = new Date(Date.now() - 7 * 864e5).toISOString().slice(0, 10)
  const fatti = tutti.flatMap(c => (di(c).storia ?? []).filter(([d]) => d >= sett).map(([d, s]) => ({ c, d, s })))
  const conta = s => fatti.filter(x => x.s === s).length
  const idee = STATO.idee
  const testo = () => [
    `Instagram, la settimana di Sava (fino al ${oggi().split('-').reverse().join('-')})`,
    `Seguiti: ${conta('seguito')} · Like da loro: ${conta('like')} · Commenti: ${conta('commento')} · Nuovi che ci seguono: ${conta('segue')} · In contatto: ${conta('contatto')}`,
    marco.length ? '\nDa sapere:\n' + marco.map(c => `- ${c.nome} (${c.settore}${c.comune ? ', ' + c.comune : ''}): ${NOME_STATO[di(c).stato] ?? 'da seguire'}${di(c).nota ? '. ' + di(c).nota : ''}`).join('\n') : '',
    idee.filter(i => !i.fatta).length ? '\nIdee per storie, post e reel:\n' + idee.filter(i => !i.fatta).map(i => `- [${i.tipo}] ${i.testo}`).join('\n') : ''
  ].filter(Boolean).join('\n')
  return [
    h('div', { class: 'come' }, h('b', {}, 'Come funziona'), h('ol', {},
      h('li', {}, 'Sava fa il lavoro organico: segue, commenta, risponde, segna qui. Quando c\'è qualcosa che Marco deve sapere tocca «Da dire a Marco».'),
      h('li', {}, 'Le idee che vengono guardando gli altri profili (una domanda ricorrente, un evento in zona, un commento bello) vanno qui sotto: Marco ne fa storie, post e reel.'),
      h('li', {}, 'Ogni sera, o quando c\'è qualcosa: «Copia il riepilogo» o «WhatsApp» e lo mandi tu a Marco.'))),
    h('div', { class: 'contatori' }, [['Seguiti', conta('seguito')], ['Like', conta('like')], ['Commenti', conta('commento')], ['Nuovi follower', conta('segue')], ['In contatto', conta('contatto')]].map(([t, k]) => h('div', { class: 'contatore' }, h('b', {}, k), h('small', {}, t + ' · 7 giorni')))),
    h('h3', { style: 'margin-top: 18px' }, `Da dire a Marco (${marco.length})`),
    marco.length ? h('div', { class: 'righe' }, marco.map(c => h('div', { class: 'riga chiamata' }, h('div', { class: 'testo' }, h('b', {}, c.nome), h('small', {}, `${c.settore} · ${NOME_STATO[di(c).stato] ?? 'da seguire'}${di(c).nota ? ' · ' + di(c).nota : ''}`)),
      h('div', { class: 'azioni' }, bt('Detto', () => metti(c.id, { marco: false }, ridisegna)))))) : h('p', { class: 'vuoto' }, 'Niente da dire per ora. Si segna dai passi 3, 4 e 5.'),
    h('h3', { style: 'margin-top: 18px' }, 'Idee per storie, post e reel'),
    h('form', { class: 'form-ig', onsubmit: ev => { ev.preventDefault(); const f = new FormData(ev.target); const t = String(f.get('t') ?? '').trim(); if (!t) return; idee.unshift({ id: 'i' + Date.now().toString(36), o: Date.now(), testo: t, tipo: String(f.get('tipo')), quando: oggi() }); salva(); ridisegna() } },
      h('select', { name: 'tipo' }, ['Storia', 'Post', 'Reel', 'Risposta'].map(t => h('option', {}, t))),
      h('input', { name: 't', placeholder: 'Es. tre host hanno chiesto della tassa di soggiorno: un post che la spiega' }),
      h('button', { type: 'submit', class: 'chip si' }, 'Aggiungi')),
    idee.length ? h('div', { class: 'righe' }, idee.map((i, k) => h('div', { class: 'riga chiamata' + (i.fatta ? ' fatta' : '') }, h('div', { class: 'testo' }, h('b', {}, i.testo), h('small', {}, `${i.tipo} · ${i.quando.split('-').reverse().join('-')}${i.fatta ? ' · fatta' : ''}`)),
      h('div', { class: 'azioni' }, bt(i.fatta ? 'Riapri' : 'Fatta', () => { i.fatta = !i.fatta; salva(); ridisegna() }), h('button', { type: 'button', class: 'chip annulla', onclick: () => { idee.splice(k, 1); salva(); ridisegna() } }, 'Togli'))))) : null,
    h('h3', { style: 'margin-top: 18px' }, 'Il riepilogo'),
    h('pre', { class: 'riepilogo' }, testo()),
    h('div', { class: 'strade' },
      h('button', { type: 'button', class: 'pillola forte', onclick: ev => { navigator.clipboard?.writeText(testo()).then(() => { ev.target.textContent = 'Copiato' }, () => {}) } }, 'Copia il riepilogo'),
      h('a', { class: 'pillola', href: 'https://wa.me/?text=' + enc(testo()), target: '_blank', rel: 'noopener' }, 'WhatsApp a Marco'))
  ]
}
