// La stanza «Alpha», nella barra a sinistra sotto «Prove» (Marco, 28-11-2026: «nel mio Mirion un'icona nella dashboard dove
// visualizzo gli accessi», poi «una dashboard sul mio Mirion di quanto la stanno utilizzando»): i clienti del programma alpha che
// usano Mirion Alpha (la web app di alpha/), chi è entrato e quando, gli inviti, l'approvazione (accessi solo approvati da Marco,
// come in La palestra) e quanto usano l'IA, card per card, con il limite del mese.
// Parla con il server di Mirion Alpha (alpha/server, la Edge Function «alpha» su Supabase) con la parola d'accesso che Marco sceglie
// la prima volta: qui si tiene solo la sessione. Non serve una Mirion nuova: è tutta in app/ e arriva con le pagine dal web.
// I dati dei clienti (task, conti, file) qui non si vedono: solo accessi e consumi.
import { el, notifica } from './base.js'
import { ic } from './icone.js'
import { MISURA, salva } from './su-misura.js'

const CONFIG = 'https://marcogiani98mail-sketch.github.io/mirion-aggiornamenti/alpha/config.json'
const SITO = 'https://marcogiani98mail-sketch.github.io/mirion-aggiornamenti/alpha/'
// la prova senza server né API (Marco, 28-11: «prima vedere il funzionamento senza l'API»): sta nella demo del tablet, demo/alpha/
const PROVA = 'https://mirionsoftware.com/demo/alpha/'
// «Mirion Alpha · la vostra» (Marco, 28-11 sera: «la parte su di me la fai a parte … mettilo sotto Mirion Fit»): solo «La vostra»,
// con i dati veri di Marco e Sava nel browser, separata dalle anteprime; si apre dalla voce sotto Mirion Fit (prodotto.js)
const NOI = 'https://marcogiani98mail-sketch.github.io/mirion-aggiornamenti/demo/alpha-noi/'
const leggi = k => { try { return localStorage.getItem('mirion-alpha:' + k) } catch { return null } }
const tieni = (k, v) => { try { v == null ? localStorage.removeItem('mirion-alpha:' + k) : localStorage.setItem('mirion-alpha:' + k, v) } catch {} }
const euro = usd => usd > 0 && usd * 0.92 < 0.01 ? 'meno di 1 cent' : new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR', minimumFractionDigits: 2, maximumFractionDigits: usd * 0.92 < 1 ? 3 : 2 }).format(usd * 0.92)
const quando = iso => {
  if (!iso) return 'mai'
  const d = new Date(iso), ora = new Date(), min = (ora - d) / 60000
  if (min < 2) return 'adesso'
  if (min < 60) return `${Math.round(min)} min fa`
  if (d.toDateString() === ora.toDateString()) return 'oggi ' + d.toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' })
  return d.toLocaleDateString('it-IT', { day: 'numeric', month: 'short' }) + ' ' + d.toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' })
}
const migliaia = n => n >= 1e6 ? (n / 1e6).toFixed(1).replace('.', ',') + ' mln' : n >= 1000 ? Math.round(n / 1000) + ' mila' : String(n)
const STATI = { invitato: ['Invitato, non ancora entrato', 'tenue'], attesa: ['Chiede di entrare', 'presto'], attivo: ['Attivo', 'bene'], pausa: ['In pausa', 'tenue'], rifiutato: ['Rifiutato', 'scaduto'] }

let API = null, filtro = 'tutti', meseScelto = null, ultimo = null
async function indirizzo () {
  if (API) return API
  const a = leggi('api') // per le prove in locale (alpha/prova/locale.mjs): localStorage «mirion-alpha:api»
  if (a) return (API = a)
  try { const r = await fetch(CONFIG + '?t=' + Date.now(), { cache: 'no-store' }); if (r.ok) API = (await r.json()).api || null } catch {}
  return API
}
async function chiedi (metodo, percorso, corpo) {
  const token = leggi('token')
  const r = await fetch(API + percorso, { method: metodo, headers: { ...(token ? { authorization: 'Bearer ' + token } : {}), ...(corpo ? { 'content-type': 'application/json' } : {}) }, body: corpo ? JSON.stringify(corpo) : undefined })
  const d = await r.json().catch(() => ({}))
  if (r.status === 401 && token && percorso.startsWith('/admin/')) { tieni('token', null); throw Object.assign(new Error(d.errore || 'Rientra.'), { fuori: true }) }
  if (!r.ok) throw new Error(d.errore || `errore ${r.status}`)
  return d
}

export async function mostra (stanza, q) {
  if (q?.get?.('vista') === 'noi') return mostraNoi(stanza)
  const corpo = el('div', { class: 'alpha-corpo' }, el('p', { class: 'vuoto', testo: 'Un attimo…' }))
  stanza.replaceChildren(el('section', { class: 'fascia alpha-casella', 'aria-label': 'Mirion Alpha' },
    el('header', { class: 'alpha-cima' }, el('div', {}, el('h2', { testo: 'Mirion Alpha' }), el('span', { class: 'sopra piccolo', testo: 'i clienti del programma alpha: accessi e uso dell\'IA' })),
      el('div', { class: 'alpha-fila' },
        el('a', { class: 'quieto piccolo', href: SITO, target: '_blank', rel: 'noopener' }, ic('arrow-up-right'), 'Apri Mirion Alpha'),
        el('button', { type: 'button', class: 'quieto piccolo', onclick: () => disegna(corpo), title: 'Aggiorna' }, ic('arrows-clockwise'), 'Aggiorna'))),
    corpo, prova()))
  await disegna(corpo)
}

// Mirion Alpha in prova, qui dentro: Studio Rossi con la sua squadra, dati inventati e IA simulata; si cambia ruolo dalla striscia in alto
function prova () {
  const vista = el('div', { class: 'alpha-prova' }, el('p', { class: 'vuoto', testo: 'Un attimo…' }))
  fetch(PROVA + 'config.json', { cache: 'no-store' }).then(r => { if (!r.ok) throw new Error() })
    .then(() => vista.replaceChildren(el('iframe', { class: 'alpha-prova-schermo', src: PROVA, title: 'Mirion Alpha in prova, con dati inventati', referrerpolicy: 'no-referrer', loading: 'lazy' })))
    .catch(() => vista.replaceChildren(el('p', { class: 'vuoto', testo: navigator.onLine === false ? 'Senza internet la prova non si vede.' : 'La prova non è ancora online: si pubblica con la demo, Actions → «Demo sul tablet».' })))
  return el('div', { class: 'alpha-sez' },
    el('div', { class: 'alpha-sez-cima' }, el('div', {}, el('h3', { testo: 'La prova, senza API' }), el('span', { class: 'sopra piccolo', testo: 'come la vede il cliente: dati inventati, IA simulata, cambia ruolo dalla striscia in alto' })),
      el('a', { class: 'quieto piccolo', href: PROVA, target: '_blank', rel: 'noopener' }, ic('arrow-up-right'), 'A tutto schermo')),
    vista)
}

async function disegna (corpo) {
  if (!(await indirizzo())) return corpo.replaceChildren(el('p', { class: 'vuoto', testo: 'Il server di Mirion Alpha non è ancora acceso (serve la chiave dell\'API): qui sotto la prova, che funziona già.' }))
  if (!leggi('token')) return accesso(corpo)
  try {
    const [d, pr] = await Promise.all([chiedi('GET', '/admin/clienti' + (meseScelto ? '?mese=' + meseScelto : '')),
      chiedi('GET', '/admin/prenotazioni').catch(e => { if (e.fuori) throw e; return null })]) // un server vecchio non ha le prenotazioni
    ultimo = d
    corpo.replaceChildren(...[...(pr ? prenotazioni(pr, corpo) : []), ...pannello(d, corpo)].filter(Boolean))
  } catch (e) {
    if (e.fuori) return accesso(corpo)
    corpo.replaceChildren(el('p', { class: 'vuoto', testo: e.message }))
  }
}

// la prima volta Marco sceglie la parola d'accesso di Alpha; poi la rimette quando la sessione scade (30 giorni)
async function accesso (corpo) {
  let reclamato = true
  try { reclamato = (await chiedi('GET', '/admin/stato')).reclamato } catch (e) { return corpo.replaceChildren(el('p', { class: 'vuoto', testo: e.message })) }
  const parola = el('input', { type: 'password', class: 'alpha-casella-testo', autocomplete: reclamato ? 'current-password' : 'new-password', placeholder: reclamato ? 'Parola d\'accesso di Alpha' : 'Almeno 10 caratteri', 'aria-label': 'Parola d\'accesso di Alpha' })
  const err = el('p', { class: 'alpha-errore', role: 'alert' })
  const vai = async e => {
    e.preventDefault(); err.textContent = ''
    try { const r = await chiedi('POST', reclamato ? '/admin/entra' : '/admin/reclama', { parola: parola.value }); tieni('token', r.token); disegna(corpo) } catch (x) { err.textContent = x.message }
  }
  corpo.replaceChildren(el('form', { class: 'alpha-accesso', onsubmit: vai },
    el('div', { class: 'alpha-lucchetto' }, ic('lock', { duo: true })),
    el('h3', { testo: reclamato ? 'Entra nella casella Alpha' : 'Scegli la parola d\'accesso di Alpha' }),
    el('p', { class: 'tenue', testo: reclamato ? 'La parola che hai scelto la prima volta.' : 'Serve solo a te, per vedere e approvare i clienti alpha. Scegline una lunga e tienila nel tuo gestore di password: dopo nessun altro può sceglierla.' }),
    parola, err, el('button', { class: 'primario', type: 'submit' }, reclamato ? 'Entra' : 'Scegli e entra')))
  parola.focus()
}

function pannello (d, corpo) {
  const lista = d.clienti
  const attesa = lista.filter(c => c.stato === 'attesa')
  const daChiamare = lista.filter(c => c.salute?.colore === 'rosso')
  const tot = lista.reduce((s, c) => ({ richieste: s.richieste + c.uso.richieste, costo: s.costo + c.uso.costo, token: s.token + c.uso.input + c.uso.output + c.uso.cacheLetti + c.uso.cacheScritti }), { richieste: 0, costo: 0, token: 0 })
  const perCarta = {}; for (const c of lista) for (const [k, n] of Object.entries(c.uso.carte ?? {})) perCarta[k] = (perCarta[k] ?? 0) + n
  const chip = (k, t) => el('button', { type: 'button', class: 'alpha-chip', 'aria-pressed': String(filtro === k), onclick: () => { filtro = k; disegna(corpo) } }, t)
  const visti = lista.filter(c => filtro === 'tutti' || (filtro === 'attesa' ? c.stato === 'attesa' : filtro === 'attivi' ? c.stato === 'attivo' : !['attesa', 'attivo'].includes(c.stato)))
  const nomeMese = m => new Date(m + '-15T12:00').toLocaleDateString('it-IT', { month: 'long', year: 'numeric' })
  return [
    daChiamare.length ? el('div', { class: 'alpha-avviso alpha-avviso-rosso' }, ic('bell'), el('b', { testo: daChiamare.length === 1 ? `Chiama ${daChiamare[0].azienda || daChiamare[0].nome}` : `${daChiamare.length} clienti da chiamare` }), el('span', { class: 'tenue', testo: daChiamare.length === 1 ? daChiamare[0].salute.voci.filter(v => v.colore === 'rosso').map(v => v.testo).join(' · ') : daChiamare.map(c => `${c.azienda || c.nome}: ${c.salute.voci[0].testo}`).join(' · ') })) : null,
    attesa.length ? el('div', { class: 'alpha-avviso' }, ic('bell'), el('b', { testo: attesa.length === 1 ? `${attesa[0].nome} chiede di entrare` : `${attesa.length} clienti chiedono di entrare` }), el('span', { class: 'tenue', testo: 'Approva o rifiuta qui sotto.' })) : null,
    // gli accessi
    el('div', { class: 'alpha-sez' },
      el('div', { class: 'alpha-sez-cima' }, el('h3', { testo: 'Gli accessi' }),
        el('div', { class: 'alpha-fila' }, chip('tutti', `Tutti (${lista.length})`), chip('attesa', `In attesa (${attesa.length})`), chip('attivi', 'Attivi'), chip('altri', 'Altri'), invito(corpo))),
      visti.length ? el('div', { class: 'alpha-tabella', role: 'table' },
        el('div', { class: 'alpha-riga alpha-intestazione', role: 'row' }, ['Cliente', 'Stato', 'Ultimo accesso', 'Accessi', 'Codice', ''].map(t => el('span', { role: 'columnheader', testo: t }))),
        visti.map(c => rigaCliente(c, corpo))) : el('p', { class: 'vuoto', testo: lista.length ? 'Nessun cliente in questo gruppo.' : 'Ancora nessun cliente. Premi «Nuovo invito»: Mirion crea il codice da mandare al cliente.' })),
    // l'IA
    el('div', { class: 'alpha-sez' },
      el('div', { class: 'alpha-sez-cima' }, el('div', {}, el('h3', { testo: 'L\'uso dell\'IA' }), el('span', { class: 'tenue piccolo', testo: `Claude Haiku (${d.modello}) · solo nelle card dove serve · la chiave sta sul server, mai nei browser dei clienti` })),
        el('div', { class: 'alpha-fila' }, [-2, -1, 0].map(n => { const x = new Date(); x.setDate(1); x.setMonth(x.getMonth() + n); const m = x.toISOString().slice(0, 7); return el('button', { type: 'button', class: 'alpha-chip', 'aria-pressed': String((meseScelto ?? d.mese) === m), onclick: () => { meseScelto = m; disegna(corpo) } }, nomeMese(m)) }))),
      el('div', { class: 'alpha-numeri' },
        numero('Richieste all\'IA', String(tot.richieste)), numero('Token', migliaia(tot.token)), numero('Costo stimato', euro(tot.costo)),
        numero('Card più usata', Object.entries(perCarta).sort((a, b) => b[1] - a[1])[0] ? `${d.carte[Object.entries(perCarta).sort((a, b) => b[1] - a[1])[0][0]] ?? '—'}` : '—')),
      tetto(d),
      barre(lista, d.mese),
      lista.some(c => c.stato === 'attivo' || c.uso.richieste) ? el('div', { class: 'alpha-tabella', role: 'table' },
        el('div', { class: 'alpha-riga alpha-intestazione alpha-riga-ia', role: 'row' }, ['Cliente', 'Richieste', 'Per card', 'Token', 'Costo', 'Limite del mese'].map(t => el('span', { role: 'columnheader', testo: t }))),
        lista.filter(c => c.stato === 'attivo' || c.uso.richieste).map(c => rigaIA(c, d, corpo))) : el('p', { class: 'vuoto', testo: 'Nessun uso dell\'IA in questo mese.' }),
      el('p', { class: 'tenue piccolo', testo: 'Costo stimato dai prezzi di listino di Haiku (dollari convertiti a 0,92 €); il conto vero è nella Console di Anthropic. Arrivato al limite, al cliente si ferma solo l\'IA: il resto di Mirion continua.' })),
    collegamentiAlpha(d, lista)
  ]
}
// ---------- le prenotazioni dei posti e le richieste d'invito (2-12-2026) ----------
// Arrivano dalle pagine del sito mirionsoftware.com/prenota/ e /invito/ (alpha/server/posti.mjs). Qui Marco e Sava vedono chi
// richiamare e segnano a che punto sono: nuova → richiamata → firmata (il modulo lo manda Sava), oppure annullata, che libera il posto.
const FASI = { alpha: ['Alpha', 'bene'], beta: ['Beta', 'presto'], attesa: ['Lista d\'attesa', 'tenue'] }
const STATI_PREN = { nuova: 'Da richiamare', richiamata: 'Richiamata', firmata: 'Firmata', annullata: 'Annullata' }
let filtroPren = 'aperte'
function prenotazioni (d, corpo) {
  const settori = Object.values(d.settori ?? {})
  const tutte = [...d.prenotazioni.map(p => ({ ...p, tipo: 'prenotazione' })), ...d.inviti.map(p => ({ ...p, tipo: 'invito' })), ...(d.liste ?? []).map(p => ({ ...p, tipo: 'lista' }))].sort((a, b) => b.creata.localeCompare(a.creata))
  const nuove = tutte.filter(p => p.stato === 'nuova')
  const visti = tutte.filter(p => filtroPren === 'tutte' || (filtroPren === 'aperte' ? ['nuova', 'richiamata'].includes(p.stato) : filtroPren === 'inviti' ? p.tipo === 'invito' : filtroPren === 'liste' ? p.tipo === 'lista' : p.stato === filtroPren))
  const chip = (k, t) => el('button', { type: 'button', class: 'alpha-chip', 'aria-pressed': String(filtroPren === k), onclick: () => { filtroPren = k; corpo.replaceChildren(...[...prenotazioni(d, corpo), ...(ultimo ? pannello(ultimo, corpo) : [])].filter(Boolean)) } }, t)
  const firmate = d.prenotazioni.filter(p => p.stato === 'firmata')
  return [
    nuove.length ? el('div', { class: 'alpha-avviso' }, ic('bell'), el('b', { testo: nuove.length === 1 ? `${nuove[0].nome} aspetta di essere richiamato` : `${nuove.length} persone aspettano di essere richiamate` }), el('span', { class: 'tenue', testo: 'Leonardo richiama entro 3 giorni lavorativi.' })) : null,
    el('div', { class: 'alpha-sez' },
      el('div', { class: 'alpha-sez-cima' }, el('div', {}, el('h3', { testo: 'Prenotazioni e inviti' }), el('span', { class: 'tenue piccolo', testo: 'Dal sito («Prenota il tuo posto», «Vorrei un invito») e dalla fine delle demo dei settori («La vostra lista»)' }))),
      el('div', { class: 'alpha-numeri' }, settori.map(s => numero(s.nome, `Alpha ${s.alpha.presi}/${s.alpha.posti} · Beta ${s.beta.presi}/${s.beta.posti}` + (s.attesa ? ` · ${s.attesa} in attesa` : '')))),
      el('p', { class: 'tenue piccolo', testo: `Firmate: ${firmate.length}. Avvio previsto delle Beta firmate: ${euroIntero(firmate.filter(p => p.fase === 'beta').reduce((t, p) => t + (p.prezzi?.beta?.avvio ?? 0), 0))}; canoni al mese da gennaio (Beta) e da aprile (Alpha): ${euroIntero(firmate.reduce((t, p) => t + (p.fase === 'alpha' ? p.prezzi?.alpha?.canoneDopo ?? 0 : p.prezzi?.canone ?? 0), 0))}.` }),
      el('div', { class: 'alpha-fila' }, chip('aperte', `Da seguire (${tutte.filter(p => ['nuova', 'richiamata'].includes(p.stato)).length})`), chip('firmata', 'Firmate'), chip('inviti', `Inviti (${d.inviti.length})`), chip('liste', `Liste e idee (${(d.liste ?? []).length})`), chip('annullata', 'Annullate'), chip('tutte', `Tutte (${tutte.length})`)),
      visti.length ? el('div', { class: 'alpha-tabella', role: 'table' },
        el('div', { class: 'alpha-riga alpha-riga-pren alpha-intestazione', role: 'row' }, ['Chi', 'Cosa', 'Contatti', 'Arrivata', 'A che punto'].map(t => el('span', { role: 'columnheader', testo: t }))),
        visti.map(p => rigaPren(p, corpo))) : el('p', { class: 'vuoto', testo: tutte.length ? 'Niente in questo gruppo.' : 'Ancora nessuna prenotazione. Arrivano qui appena qualcuno compila il modulo sul sito.' }))
  ]
}
const euroIntero = n => new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(n)
function rigaPren (p, corpo) {
  const settore = SETTORI_NOMI[p.settore] ?? p.settore
  const [fase, tono] = p.tipo === 'invito' ? ['Chiede l\'invito', 'presto'] : p.tipo === 'lista' ? [p.origine === 'idea' ? 'Idea dal sito' : 'Lista dalla demo', 'presto'] : FASI[p.fase] ?? [p.fase, 'tenue']
  const cosa = p.tipo === 'invito' ? [p.attivita, settore, p.nota].filter(Boolean).join(' · ') : p.tipo === 'lista' ? [p.attivita, settore, p.ricontatto ? 'preferisce: ' + p.ricontatto : ''].filter(Boolean).join(' · ') : [p.struttura, settore, p.prezzi?.nome].filter(Boolean).join(' · ')
  // il recapito della lista è uno solo, scritto a mano: telefono o mail
  const recapito = r => /@/.test(r) ? el('a', { href: 'mailto:' + r, testo: r }) : el('a', { href: 'tel:' + r.replace(/[^+\d]/g, ''), testo: r })
  const scegli = el('select', { class: 'alpha-casella-testo', 'aria-label': 'A che punto', onchange: async e => {
    const stato = e.target.value
    if (stato === 'annullata' && p.tipo === 'prenotazione' && !(await conferma(`Annullare la prenotazione di ${p.nome}? Il posto torna libero sul sito.`, 'Sì, annulla'))) { e.target.value = p.stato; return }
    try { await chiedi('POST', '/admin/prenotazione', { id: p.id, tipo: p.tipo, stato }); notifica(`${p.nome || p.attivita}: ${STATI_PREN[stato].toLowerCase()}`); disegna(corpo) } catch (x) { notifica(x.message, { tipo: 'errore' }); e.target.value = p.stato }
  } }, Object.entries(STATI_PREN).filter(([k]) => p.tipo === 'prenotazione' || k !== 'firmata').map(([k, t]) => el('option', { value: k, selected: p.stato === k }, t)))
  return el('div', { class: 'alpha-riga alpha-riga-pren', role: 'row' },
    el('span', { role: 'cell' }, el('b', { testo: p.nome || p.attivita }), el('small', { class: 'tenue', testo: [p.comune, p.tessera ? 'tessera ' + p.tessera : ''].filter(Boolean).join(' · ') })),
    el('span', { role: 'cell' }, el('span', { class: 'alpha-stato alpha-' + tono, testo: fase }), el('small', { class: 'tenue', testo: cosa }),
      p.testo ? el('details', { class: 'alpha-lista-testo' }, el('summary', { testo: 'Cosa ha segnato' }), el('pre', { testo: p.testo })) : null),
    el('span', { role: 'cell' }, ...(p.tipo === 'lista' ? [recapito(p.recapito)] : [el('a', { href: 'tel:' + String(p.telefono).replace(/[^+\d]/g, ''), testo: p.telefono }), el('small', {}, el('a', { href: 'mailto:' + p.mail, testo: p.mail }))])),
    el('span', { role: 'cell', testo: quando(p.creata), title: new Date(p.creata).toLocaleString('it-IT') }),
    el('span', { role: 'cell' }, scegli))
}
const SETTORI_NOMI = { bb: 'B&B', artigiani: 'Artigiani', estetica: 'Estetica', ristoranti: 'Ristoranti', altro: 'Altro' }

// la stessa finestra di conferma di «Rimuovi» il trainer in La palestra (clienti.js), niente finestre del browser
function conferma (domanda, si = 'Sì') {
  return new Promise(ok => {
    const chiudi = v => { fondo.remove(); ok(v) }
    const bot = el('button', { type: 'button', class: 'primario pericolo', onclick: () => chiudi(true) }, si)
    const fondo = el('div', { class: 'cassetto-fondo invito-fondo', onclick: e => { if (e.target === fondo) chiudi(false) } },
      el('section', { class: 'invito-scatola rimuovi-scatola', role: 'alertdialog', 'aria-modal': 'true', 'aria-label': domanda },
        el('span', { class: 'rimuovi-icona', 'aria-hidden': 'true' }, ic('warning')),
        el('h2', { testo: domanda.split('?')[0] + '?' }),
        el('p', { class: 'sopra', testo: domanda.split('?').slice(1).join('?').trim() }),
        el('div', { class: 'bottoni' }, el('button', { type: 'button', class: 'secondario', onclick: () => chiudi(false) }, 'Annulla'), bot)))
    document.body.append(fondo); bot.focus()
  })
}
// il tetto di spesa dell'IA per tutta l'alpha (clienti + prova), sulla chiave di Marco (29-11): arrivati lì l'IA si ferma per tutti
function tetto (d) {
  if (d.tetto == null) return null
  const usato = d.usoTutti?.costo ?? 0
  const pc = d.tetto ? Math.min(100, usato / d.tetto * 100) : 100
  const casella = el('input', { type: 'number', min: 0, max: 10000, step: 5, value: d.tetto, class: 'alpha-casella-testo alpha-limite', 'aria-label': 'Tetto di spesa del mese in dollari',
    onchange: async e => { try { await chiedi('POST', '/admin/tetto', { dollari: Number(e.target.value) }); notifica(`Tetto dell'IA di Mirion Alpha: ${e.target.value} $ al mese`) } catch (x) { notifica(x.message, { tipo: 'errore' }); e.target.value = d.tetto } } })
  return el('div', { class: 'alpha-limite-cella', style: { margin: '6px 0 10px', gap: '8px', 'flex-wrap': 'wrap' } },
    el('b', { testo: 'Tetto di spesa del mese, per tutti:' }), el('span', { class: 'alpha-barretta' }, el('i', { style: { width: pc + '%' } })),
    el('small', { class: 'tenue', testo: `${usato.toFixed(2)} $ (${d.usoTutti?.richieste ?? 0} richieste, prova compresa) di` }), casella, el('small', { class: 'tenue', testo: '$' }))
}
// i collegamenti dei clienti: quali app sono accese sul server e chi ha collegato cosa (mai le chiavi)
const NOMI_COL = { google: 'Google', telegram: 'Telegram', stripe: 'Stripe', calcom: 'Cal.com' }
function collegamentiAlpha (d, lista) {
  if (!d.apps) return null
  const a = d.apps
  const pronto = (si, t) => el('span', { class: 'alpha-stato alpha-' + (si ? 'bene' : 'tenue'), testo: t + (si ? ' acceso' : ' spento') })
  const conCol = lista.filter(c => c.collegati?.length)
  return el('div', { class: 'alpha-sez' },
    el('div', { class: 'alpha-sez-cima' }, el('div', {}, el('h3', { testo: 'I collegamenti dei clienti' }), el('span', { class: 'tenue piccolo', testo: 'Ognuno collega i suoi account (Google, Telegram, Stripe, Cal.com), mai i tuoi. Le chiavi restano cifrate sul server.' })),
      el('div', { class: 'alpha-fila' }, pronto(a.google, 'Google'), pronto(a.telegram, 'Bot Telegram'), pronto(a.cifra, 'Cassaforte'))),
    conCol.length ? el('div', { class: 'alpha-tabella', role: 'table' }, conCol.map(c => el('div', { class: 'alpha-riga', role: 'row', style: { 'grid-template-columns': '1fr 2fr' } },
      el('span', { role: 'cell' }, el('b', { testo: c.azienda || c.nome })),
      el('span', { role: 'cell', class: 'tenue', testo: c.collegati.map(k => NOMI_COL[k] ?? k).join(' · ') })))) : el('p', { class: 'vuoto', testo: 'Nessun cliente ha ancora collegato un account.' }),
    !a.google || !a.telegram ? el('p', { class: 'tenue piccolo', testo: 'Per accendere Google e il bot: metti GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET e ALPHA_TELEGRAM_TOKEN nei segreti di GitHub e rilancia «Mirion Alpha». Con l\'app Google in test, aggiungi la mail Google di ogni cliente fra gli utenti di prova.' }) : null)
}
const numero = (t, v) => el('div', { class: 'alpha-numero' }, el('small', { testo: t }), el('b', { testo: v }))

function rigaCliente (c, corpo) {
  const [testo, tono] = STATI[c.stato] ?? [c.stato, 'tenue']
  const cambia = async (stato, domanda) => {
    if (domanda && !(await conferma(domanda, { rimosso: 'Sì, rimuovi', pausa: 'Sì, metti in pausa', rifiutato: 'Sì, rifiuta' }[stato]))) return
    try { await chiedi('POST', '/admin/stato', { id: c.id, stato }); notifica({ attivo: `${c.nome} può entrare in Mirion Alpha`, pausa: `${c.nome} è in pausa`, rifiutato: `Accesso di ${c.nome} rifiutato`, rimosso: `${c.nome} rimosso` }[stato]); disegna(corpo) } catch (e) { notifica(e.message, { tipo: 'errore' }) }
  }
  const tasti = {
    invitato: [['Copia invito', () => copiaInvito(c)], ['Rimuovi', () => cambia('rimosso', `Togliere l'invito di ${c.nome}?`)]],
    attesa: [['Approva', () => cambia('attivo'), true], ['Rifiuta', () => cambia('rifiutato', `Rifiutare l'accesso di ${c.nome}?`)]],
    attivo: [['Pausa', () => cambia('pausa', `Mettere in pausa ${c.nome}? Non potrà entrare finché non lo riattivi.`)], ['Rimuovi', () => cambia('rimosso', `Rimuovere ${c.nome}? Non potrà più entrare. I suoi dati restano finché non li cancelli.`)]],
    pausa: [['Riattiva', () => cambia('attivo'), true], ['Rimuovi', () => cambia('rimosso', `Rimuovere ${c.nome}? Non potrà più entrare.`)]],
    rifiutato: [['Approva', () => cambia('attivo')], ['Rimuovi', () => cambia('rimosso')]]
  }[c.stato] ?? []
  // l'assistenza a distanza: se il cliente ti ha fatto entrare (Profilo → «Fai entrare Marco»), il suo Mirion si apre in sola lettura
  const assistenza = c.stato === 'attivo' && Date.parse(c.assistenza?.fino ?? '') > Date.now()
  if (assistenza) tasti.unshift(['Entra in assistenza', async () => {
    const finestra = window.open('about:blank', '_blank')
    try { const r = await chiedi('POST', '/admin/assistenza', { id: c.id }); if (finestra) finestra.location = `${SITO}#assistenza=${r.token}`; else notifica('Il browser ha bloccato la finestra: riprova.', { tipo: 'errore' }) } catch (e) { finestra?.close(); notifica(e.message, { tipo: 'errore' }) }
  }, true])
  return el('div', { class: 'alpha-riga', role: 'row' },
    el('span', { role: 'cell' }, el('b', { testo: c.azienda || c.nome }), el('small', { class: 'tenue', testo: (c.azienda ? `${c.nome} · ${c.mail}` : c.mail) + (c.volantino ? (c.da === 'prova' ? ` · pass di prova n. ${c.volantino}` : ` · dal biglietto n. ${c.volantino}`) : '') + (c.telefono ? ` · ${c.telefono}` : '') }), assistenza ? el('small', { class: 'alpha-stato alpha-bene', testo: `Ti ha aperto l'assistenza fino a ${new Date(c.assistenza.fino).toLocaleString('it-IT', { weekday: 'short', hour: '2-digit', minute: '2-digit' })}` }) : null, c.lavoro ? el('small', { class: 'tenue', testo: c.lavoro }) : null),
    el('span', { role: 'cell' }, el('span', { class: 'alpha-stato alpha-' + tono, testo }), semaforo(c)),
    el('span', { role: 'cell', testo: quando(c.ultimo), title: c.ultimo ? new Date(c.ultimo).toLocaleString('it-IT') : '' }),
    el('span', { role: 'cell', testo: String(c.accessi ?? 0) }),
    el('span', { role: 'cell' }, el('code', { testo: c.codice })),
    el('span', { role: 'cell', class: 'alpha-tasti' }, tasti.map(([t, f, pieno]) => el('button', { type: 'button', class: pieno ? 'primario piccolo' : 'quieto piccolo', onclick: f }, t))))
}

// il semaforo dei clienti B&B (alpha/server/salute.mjs): verde va da solo, giallo da tenere d'occhio, rosso da chiamare. Solo numeri:
// per vedere di più il cliente ti fa entrare in assistenza.
const SEMAFORO = { verde: 'bene', giallo: 'presto', rosso: 'scaduto' }
function semaforo (c) {
  if (!c.salute) return null
  const [prima, ...altre] = c.salute.voci
  return el('div', { class: 'alpha-semaforo', title: c.salute.voci.map(v => '· ' + v.testo).join('\n') },
    el('small', { class: 'alpha-semaforo-voce' }, el('i', { class: 'alpha-luce alpha-' + SEMAFORO[c.salute.colore] }), prima.testo),
    altre.length ? el('small', { class: 'tenue', testo: altre.map(v => v.testo).join(' · ') }) : null)
}

function rigaIA (c, d, corpo) {
  const pc = c.limite ? Math.min(100, c.uso.richieste / c.limite * 100) : 100
  const limite = el('input', { type: 'number', min: 0, max: 100000, step: 50, value: c.limite, class: 'alpha-casella-testo alpha-limite', 'aria-label': `Limite del mese di ${c.nome}`,
    onchange: async e => { try { await chiedi('POST', '/admin/limite', { id: c.id, limite: Number(e.target.value) }); notifica(`Limite di ${c.nome}: ${e.target.value} richieste al mese`) } catch (x) { notifica(x.message, { tipo: 'errore' }); e.target.value = c.limite } } })
  return el('div', { class: 'alpha-riga alpha-riga-ia', role: 'row' },
    el('span', { role: 'cell' }, el('b', { testo: c.azienda || c.nome })),
    el('span', { role: 'cell', testo: String(c.uso.richieste) }),
    el('span', { role: 'cell', class: 'tenue piccolo', testo: Object.entries(c.uso.carte ?? {}).map(([k, n]) => `${d.carte[k] ?? k}: ${n}`).join(' · ') || '—' }),
    el('span', { role: 'cell', testo: migliaia(c.uso.input + c.uso.output + c.uso.cacheLetti + c.uso.cacheScritti) }),
    el('span', { role: 'cell', testo: euro(c.uso.costo) }),
    el('span', { role: 'cell', class: 'alpha-limite-cella' }, el('span', { class: 'alpha-barretta' }, el('i', { style: { width: pc + '%' } })), el('small', { class: 'tenue', testo: `${c.uso.richieste} di` }), limite))
}

// le richieste al giorno del mese, tutti i clienti insieme
function barre (lista, mese) {
  const giorni = new Date(+mese.slice(0, 4), +mese.slice(5, 7), 0).getDate()
  const per = [...Array(giorni)].map((_, i) => lista.reduce((s, c) => s + (c.uso.giorni?.[String(i + 1).padStart(2, '0')] ?? 0), 0))
  const max = Math.max(1, ...per)
  return el('div', { class: 'alpha-grafico', role: 'img', 'aria-label': `Richieste all'IA al giorno: in tutto ${per.reduce((a, b) => a + b, 0)}` },
    per.map((n, i) => el('span', { title: `${i + 1}: ${n} richieste`, style: { height: Math.max(3, n / max * 100) + '%', opacity: n ? 1 : 0.25 } })))
}

// «Nuovo invito»: una tendina che scende dal tasto, con nome, attività e mail; Mirion crea il codice da mandare al cliente
function invito (corpo) {
  const su = el('span', { class: 'alpha-tendina-su' })
  const bot = el('button', { type: 'button', class: 'primario piccolo' }, ic('user-plus'), 'Nuovo invito')
  let aperta = null
  const chiudi = () => { aperta?.remove(); aperta = null; document.removeEventListener('pointerdown', fuori, true) }
  const fuori = e => { if (!su.contains(e.target)) chiudi() }
  bot.addEventListener('click', () => {
    if (aperta) return chiudi()
    const nome = el('input', { class: 'alpha-casella-testo', placeholder: 'Nome e cognome', 'aria-label': 'Nome del cliente', required: true })
    const azienda = el('input', { class: 'alpha-casella-testo', placeholder: 'Attività (es. Studio Rossi)', 'aria-label': 'Attività' })
    const mail = el('input', { class: 'alpha-casella-testo', type: 'email', placeholder: 'Mail del cliente', 'aria-label': 'Mail del cliente', required: true })
    const err = el('p', { class: 'alpha-errore', role: 'alert' })
    // B&B (pezzo 6, 2-12-2026): il cliente trova Mirion già pronta per il B&B, con Prenotazioni, Incassi e l'avvio guidato
    let settore = 'bnb'
    const scelte = el('div', { class: 'alpha-fila', role: 'radiogroup', 'aria-label': 'Che attività è' }, [['bnb', 'B&B e affitti brevi'], ['', 'Altra attività']].map(([k, t]) => {
      const b = el('button', { type: 'button', class: 'alpha-chip', role: 'radio', 'aria-checked': String(settore === k), 'aria-pressed': String(settore === k) }, t)
      b.addEventListener('click', () => { settore = k; scelte.querySelectorAll('button').forEach(x => { const s = x === b; x.setAttribute('aria-checked', String(s)); x.setAttribute('aria-pressed', String(s)) }) })
      return b
    }))
    aperta = el('form', { class: 'alpha-tendina', onsubmit: async e => {
      e.preventDefault(); err.textContent = ''
      try { const r = await chiedi('POST', '/admin/invito', { nome: nome.value, azienda: azienda.value, mail: mail.value, settore: settore || undefined }); chiudi(); await copiaInvito(r.cliente); disegna(corpo) } catch (x) { err.textContent = x.message }
    } }, nome, azienda, mail, scelte, err, el('button', { class: 'primario', type: 'submit' }, 'Crea l\'invito'),
    el('small', { class: 'tenue', testo: 'Il cliente entra subito con il link dell\'invito: con un invito tuo non serve approvarlo. Con «B&B» Mirion lo guida da solo la prima volta.' }))
    su.append(aperta); document.addEventListener('pointerdown', fuori, true); nome.focus()
  })
  su.append(bot)
  return su
}
async function copiaInvito (c) {
  // il link porta già mail e codice: l'host preme «Entra» ed è dentro (3-12-2026: niente più attesa dell'approvazione)
  const link = `${SITO}?mail=${encodeURIComponent(c.mail)}&codice=${encodeURIComponent(c.codice)}`
  const testo = c.settore === 'bnb'
    ? `Ciao ${c.nome.split(' ')[0]}, ecco il tuo Mirion per il B&B.\nApri: ${link}\nMail: ${c.mail}\nCodice d'invito: ${c.codice}\nAl primo ingresso Mirion ti guida passo passo (circa 10 minuti): tieni a portata di mano il CIN degli alloggi e l'accesso ad Airbnb e Booking. Poi ci sentiamo per gli ultimi 15 minuti insieme. Mirion si installa come app dal telefono o dal computer.`
    : `Ciao ${c.nome.split(' ')[0]}, ecco il tuo accesso a Mirion Alpha.\nApri: ${link}\nMail: ${c.mail}\nCodice d'invito: ${c.codice}\nPuoi installare Mirion come app dal browser (Chrome o Edge).`
  try { await navigator.clipboard.writeText(testo); notifica(`Invito di ${c.nome} copiato: incollalo in una mail o su WhatsApp. Codice ${c.codice}`, { durata: 7000 }) } catch { notifica(`Codice di ${c.nome}: ${c.codice}`, { durata: 9000 }) }
}

// Mirion Beta (Marco, 28-11 sera: «crea una card per ogni sezione su Mirion … Mirion Alpha la facciamo diventare beta su Mirion,
// che poi andremo a sviluppare; portami tutto in card»): la vostra Mirion Alpha (demo/alpha-noi/) a card, una per sezione. Ogni card
// apre la stessa app con ?carta=<sezione> e mostra solo quella; le card si parlano fra loro (quando una scrive, le altre rileggono) e
// dicono a Mirion le sezioni del settore, che arrivano come card nuove. ⛶ apre la sezione a tutta pagina. Disposizione nel browser.
const ORIGINE = new URL(NOI).origin
const SEZIONI = [['oggi', 'Oggi', 'house'], ['task', 'Task', 'check-square'], ['calendario', 'Calendario', 'calendar-dots'], ['clienti', 'Clienti', 'users-three'],
  ['preventivi', 'Preventivi', 'pencil-simple-line'], ['conti', 'Conti', 'briefcase'], ['analisi', 'Analisi', 'target'], ['note', 'Note', 'notebook'], ['file', 'File', 'folder-simple'],
  ['squadra', 'Squadra', 'users-three'], ['automatico', 'Automatico', 'arrows-clockwise'], ['cervello', 'Il mio Cervello', 'sparkle'], ['installazione', 'Installazione', 'upload-simple'], ['impostazioni', 'Profilo', 'gear-six']]
// le card di Beta sulla scrivania di Mirion (Marco, 28-11 sera: «card stile Mirion ovviamente, e le integri in Mirion, quella che uso
// io, la piattaforma principale»): id «p.beta.<sezione>», in un selettore per macro estensione (Mirion Bank, Mirion Agenda…) fra le icone in cima
// come le card di Mirion Fit (scrivania.js, cartellaDi). Dentro c'è la sezione di Alpha con lo stile di Mirion (?stile=mirion).
// (Marco, 28-11 sera: «casella per macro estensione come ad esempio Task … Mirion Bank»): ogni gruppo è un selettore suo, come Mirion Task
export const MACRO_BETA = {
  agenda: { nome: 'Mirion Agenda', icona: 'calendar-dots', carte: ['oggi', 'task', 'calendario'], sotto: { oggi: 'La giornata', task: 'La giornata', calendario: 'Gli appuntamenti' }, ordine: ['La giornata', 'Gli appuntamenti'] },
  clienti: { nome: 'Mirion Clienti', icona: 'users-three', carte: ['clienti', 'preventivi'], sotto: { clienti: 'Le persone', preventivi: 'Le vendite' }, ordine: ['Le persone', 'Le vendite'] },
  bank: { nome: 'Mirion Bank', icona: 'briefcase', carte: ['conti', 'analisi'], sotto: { conti: 'Entrate e uscite', analisi: 'I numeri' }, ordine: ['Entrate e uscite', 'I numeri'] },
  mail: { nome: 'Mirion Mail', icona: 'arrows-clockwise', carte: ['automatico'], sotto: { automatico: 'In arrivo e automatico' } },
  archivio: { nome: 'Mirion Archivio', icona: 'folder-simple', carte: ['note', 'file'], sotto: { note: 'Gli appunti', file: 'I documenti' }, ordine: ['Gli appunti', 'I documenti'] },
  squadra: { nome: 'Mirion Squadra', icona: 'sparkle', carte: ['squadra', 'cervello'], sotto: { squadra: 'Le persone', cervello: 'L\'IA' }, ordine: ['Le persone', 'L\'IA'] },
  beta: { nome: 'Mirion Beta', icona: 'gear-six', carte: ['installazione', 'impostazioni'], sotto: { installazione: 'Installazione', impostazioni: 'Il profilo' }, ordine: ['Installazione', 'Il profilo'] } }
// le pagine del tuo settore (Arrivi, Cantieri…) hanno il selettore del settore (Marco: «Mirion Turism, Mirion Mail ecc.»)
const SETTORE_MACRO = { bnb: ['Mirion Turism', 'house'], artigiani: ['Mirion Cantieri', 'briefcase'], studio: ['Mirion Studio', 'notebook'], negozio: ['Mirion Shop', 'briefcase'], freelance: ['Mirion Lavori', 'briefcase'], altro: ['Mirion Settore', 'squares-four'] }
let settoreBeta = (() => { try { return localStorage.getItem('mirion-beta:settore') } catch { return null } })()
export const macroBeta = k => k === 'settore' ? { nome: (SETTORE_MACRO[settoreBeta] ?? SETTORE_MACRO.altro)[0], icona: (SETTORE_MACRO[settoreBeta] ?? SETTORE_MACRO.altro)[1] } : MACRO_BETA[k] ?? MACRO_BETA.beta
export const macroDi = carta => carta === 'macro-tutto' ? 'beta' : String(carta).startsWith('macro-') ? String(carta).slice(6) : Object.entries(MACRO_BETA).find(([, m]) => m.carte.includes(carta))?.[0] ?? (String(carta).startsWith('r-') ? 'settore' : 'beta')
export const sezioniBeta = () => [...SEZIONI.map(([id, nome, icona]) => ({ id, nome, icona })), ...Object.entries(MACRO_BETA).map(([k, m]) => ({ id: 'macro-' + k, nome: m.nome })), { id: 'macro-settore', nome: 'Il tuo settore' }, { id: 'macro-tutto', nome: 'Mirion · tutto' }]
// la prima card che si apre prepara i dati; le altre partono dopo, una alla volta (se partissero insieme preparerebbero due volte)
const fila = { pronta: false, attese: [], via: false }
const avantiFila = () => { const f = fila.attese.shift(); if (f) { f.src = f.dataset.src; setTimeout(avantiFila, 350) } }
addEventListener('message', e => {
  if (e.origin !== new URL(NOI).origin || !e.data?.mirionBeta) return
  if (e.data.tipo === 'pronta' && !fila.pronta) { fila.pronta = true; avantiFila() }
  // il settore scelto nell'installazione: le sue pagine diventano card nel selettore del settore (nascoste: le metti tu)
  if (e.data.tipo === 'pagine' && Array.isArray(e.data.pagine)) {
    if (e.data.settore && e.data.settore !== settoreBeta) { settoreBeta = e.data.settore; try { localStorage.setItem('mirion-beta:settore', settoreBeta) } catch { } }
    const s = MISURA.d?.scrivanie?.find(x => x.id === 'principale'); if (!s) return
    const nuove = e.data.pagine.filter(p => /^r-[\w-]+$/.test(p.id) && !s.riquadri.some(r => r.id === 'p.beta.' + p.id))
    if (nuove.length && !s.riquadri.some(r => r.id === 'p.beta.macro-settore')) s.riquadri.push({ id: 'p.beta.macro-settore', larghezza: 12, altezza: null, piccolo: false, nascosto: true, gruppo: null, colore: null })
    for (const p of nuove) { TITOLI_BETA['p.beta.' + p.id] = String(p.nome ?? p.id).slice(0, 40); s.riquadri.push({ id: 'p.beta.' + p.id, larghezza: 6, altezza: null, piccolo: false, nascosto: true, gruppo: null, colore: null }) }
    if (nuove.length) { try { localStorage.setItem('mirion-beta:titoli', JSON.stringify(TITOLI_BETA)) } catch { } salva({ subito: true }) }
  }
})
// i nomi delle pagine del settore, per le card (le altre hanno il nome della sezione)
export const TITOLI_BETA = (() => { try { return JSON.parse(localStorage.getItem('mirion-beta:titoli')) ?? {} } catch { return {} } })()
export function cartaBeta (sezione) {
  const fr = el('iframe', { class: 'beta-schermo beta-in-scrivania', title: 'Mirion Beta · ' + sezione, referrerpolicy: 'no-referrer', allow: 'clipboard-write' })
  fr.dataset.src = NOI + '?stile=mirion&carta=' + encodeURIComponent(sezione)
  if (String(sezione).startsWith('macro-')) { // la card principale della macro estensione: tutte le sue sezioni in una card
    const k = sezione.slice(6), rami = Object.keys(TITOLI_BETA).map(x => x.slice(7))
    // «Tutto» (Marco: «poi una unica con le cose compattate come in Mirion Task dove metti tutto»): ogni sezione in una card sola
    const m = k === 'tutto' ? { nome: 'Mirion · tutto' } : macroBeta(k), sez = k === 'tutto' ? [...SEZIONI.map(([id]) => id), ...rami] : k === 'settore' ? rami : m.carte
    fr.classList.add('macro')
    fr.dataset.src = NOI + '?stile=mirion&carta=macro&nome=' + encodeURIComponent(m.nome) + '&sezioni=' + encodeURIComponent(sez.join(','))
  }
  if (fila.pronta) fr.src = fr.dataset.src
  else if (!fila.via) { fila.via = true; fr.src = fr.dataset.src; setTimeout(() => { if (!fila.pronta) { fila.pronta = true; avantiFila() } }, 8000) }
  else fila.attese.push(fr)
  return el('div', { class: 'beta-carta-scrivania' }, fr)
}
// una volta sola: le card di Beta entrano nella scrivania principale, tutte nei loro selettori fra le icone in cima
export function betaSullaScrivania (s) {
  let fatto = false; try { fatto = localStorage.getItem('mirion:beta-sulla-scrivania') === '1' } catch { }
  if (fatto || !s || s.id !== 'principale') return false
  try { localStorage.setItem('mirion:beta-sulla-scrivania', '1') } catch { }
  const in_vista = {} // tutte nel selettore «Mirion Beta»: le metti sulla scrivania tu (Marco: «falle singole, le selezioni dai selettori»)
  const nuove = ['p.beta.macro-tutto', ...Object.keys(MACRO_BETA).map(k => 'p.beta.macro-' + k), ...SEZIONI.map(([id]) => 'p.beta.' + id)].filter(id => !s.riquadri.some(r => r.id === id))
    .map(id => { const k = id.slice(7); return { id, larghezza: in_vista[k] ?? (k.startsWith('macro-') ? 12 : 6), altezza: null, piccolo: false, nascosto: !in_vista[k], gruppo: null, colore: null } })
  if (!nuove.length) return false
  s.riquadri = [...s.riquadri, ...nuove]
  return true
}
const LARGHE = { oggi: 7, task: 5, calendario: 7, clienti: 5, installazione: 12, cervello: 12 }
const leggiB = (k, d) => { try { return JSON.parse(localStorage.getItem('mirion-beta:' + k)) ?? d } catch { return d } }
const tieniB = (k, v) => { try { localStorage.setItem('mirion-beta:' + k, JSON.stringify(v)) } catch {} }
const icona = n => ic(n) // quelle che Mirion non ha (le pagine del settore) diventano i tre puntini
let ascolto = null
function mostraNoi (stanza) {
  const tolte = new Set(leggiB('tolte', [])), misure = leggiB('misure', {})
  let sezioni = SEZIONI.map(([id, nome, ic]) => ({ id, nome, icona: ic })), info = leggiB('info', false)
  const griglia = el('div', { class: 'beta-griglia' }), fila = el('div', { class: 'beta-icone', role: 'group', 'aria-label': 'Le card di Mirion Beta' })
  const card = {}, coda = []
  let prima = true
  const carica = () => { const c = coda.shift(); if (c && !c.src) c.src = c.dataset.src; if (coda.length) setTimeout(carica, 350) }
  const nuovaCard = x => {
    const fr = el('iframe', { class: 'beta-schermo', title: 'Mirion Beta · ' + x.nome, referrerpolicy: 'no-referrer', allow: 'clipboard-write' })
    fr.dataset.src = NOI + '?stile=mirion&carta=' + encodeURIComponent(x.id)
    const larga = misure[x.id] ?? LARGHE[x.id] ?? 6
    const box = el('section', { class: 'beta-card', 'data-id': x.id, style: `grid-column: span ${larga}` },
      el('header', { class: 'beta-card-cima' }, el('span', { class: 'beta-card-icona' }, icona(x.icona)), el('b', { testo: x.nome }),
        el('div', { class: 'beta-card-tasti' },
          el('button', { type: 'button', class: 'beta-tasto', title: 'Più stretta', 'aria-label': 'Più stretta', onclick: () => largo(x.id, -1) }, icona('minus')),
          el('button', { type: 'button', class: 'beta-tasto', title: 'Più larga', 'aria-label': 'Più larga', onclick: () => largo(x.id, 1) }, icona('plus')),
          el('button', { type: 'button', class: 'beta-tasto', title: 'A tutta pagina', 'aria-label': 'Apri a tutta pagina', onclick: () => intera(x) }, icona('arrows-out')),
          el('button', { type: 'button', class: 'beta-tasto', title: 'Togli dalla scrivania (resta fra le icone)', 'aria-label': 'Togli ' + x.nome, onclick: () => { tolte.add(x.id); tieniB('tolte', [...tolte]); disegnaTutto() } }, icona('x')))),
      el('div', { class: 'beta-card-corpo' }, fr))
    card[x.id] = { box, fr }
    if (prima) { prima = false; fr.src = fr.dataset.src } else coda.push(fr) // la prima card prepara i dati, poi le altre una alla volta
    return box
  }
  const largo = (id, d) => { const v = Math.max(3, Math.min(12, (misure[id] ?? LARGHE[id] ?? 6) + d * 1)); misure[id] = v; tieniB('misure', misure); card[id].box.style.gridColumn = `span ${v}` }
  const intera = x => {
    const chiudi = () => { velo.remove(); removeEventListener('keydown', esc) }
    const esc = e => { if (e.key === 'Escape') chiudi() }
    const velo = el('div', { class: 'beta-intera', role: 'dialog', 'aria-label': x.nome },
      el('header', { class: 'beta-card-cima' }, el('span', { class: 'beta-card-icona' }, icona(x.icona)), el('b', { testo: x.nome }),
        el('div', { class: 'beta-card-tasti' }, el('button', { type: 'button', class: 'quieto piccolo', onclick: chiudi }, icona('x'), 'Chiudi'))),
      el('iframe', { class: 'beta-schermo', src: NOI + '?stile=mirion&carta=' + encodeURIComponent(x.id), title: x.nome, referrerpolicy: 'no-referrer', allow: 'clipboard-write' }))
    addEventListener('keydown', esc); document.body.append(velo)
  }
  const disegnaTutto = () => {
    fila.replaceChildren(...sezioni.map(x => el('button', { type: 'button', class: 'beta-icona', 'aria-pressed': String(!tolte.has(x.id)), title: tolte.has(x.id) ? 'Rimetti «' + x.nome + '» sulla scrivania' : 'Apri «' + x.nome + '» a tutta pagina',
      onclick: () => { if (tolte.has(x.id)) { tolte.delete(x.id); tieniB('tolte', [...tolte]); disegnaTutto() } else intera(x) } }, icona(x.icona), el('span', { testo: x.nome }))))
    const voglio = sezioni.filter(x => !tolte.has(x.id))
    for (const id of Object.keys(card)) if (!voglio.some(x => x.id === id)) { card[id].box.remove(); delete card[id] }
    voglio.forEach((x, i) => { const b = card[x.id]?.box ?? nuovaCard(x); if (griglia.children[i] !== b) griglia.insertBefore(b, griglia.children[i] ?? null) })
  }
  if (ascolto) removeEventListener('message', ascolto)
  ascolto = e => {
    if (e.origin !== ORIGINE || !e.data?.mirionBeta) return
    if (e.data.tipo === 'pronta' && coda.length) carica()
    if (e.data.tipo === 'pagine' && Array.isArray(e.data.pagine)) {
      // le sezioni del settore (Cantieri, Arrivi…) dopo Clienti, come nella barra di Alpha; quelle che non ci sono più si tolgono
      const base = SEZIONI.map(([id, nome, ic]) => ({ id, nome, icona: ic })), mod = e.data.pagine.filter(p => String(p.id).startsWith('r-')).map(p => ({ ...p, icona: 'squares-four' }))
      const i = base.findIndex(x => x.id === 'clienti') + 1, nuove = [...base.slice(0, i), ...mod, ...base.slice(i)]
      if (nuove.map(x => x.id).join() !== sezioni.map(x => x.id).join()) { sezioni = nuove; disegnaTutto(); if (coda.length && !coda[0].src) carica() }
    }
  }
  addEventListener('message', ascolto)
  const tastoInfo = el('button', { type: 'button', class: 'quieto piccolo', 'aria-pressed': String(info), title: 'Le «i» su ogni bottone: a cosa serve e a cosa è collegato',
    onclick: () => { info = !info; tieniB('info', info); tastoInfo.setAttribute('aria-pressed', String(info)); for (const c of Object.values(card)) c.fr.contentWindow?.postMessage({ mirionBeta: true, tipo: 'info', accese: info }, ORIGINE) } }, icona('book-open-text'), 'Spiegazioni')
  stanza.replaceChildren(el('section', { class: 'fascia alpha-casella beta', 'aria-label': 'Mirion Beta' },
    el('header', { class: 'alpha-cima' }, el('div', {}, el('h2', { testo: 'Mirion Beta' }), el('span', { class: 'sopra piccolo', testo: 'la vostra Mirion, a card: una per sezione. Quello che scrivi in una card arriva nelle altre. I dati restano in questo Mirion.' })),
      el('div', { class: 'alpha-fila' }, tastoInfo,
        el('button', { type: 'button', class: 'quieto piccolo', title: 'Rimetti tutte le card e le larghezze di partenza', onclick: () => { tieniB('tolte', []); tieniB('misure', {}); mostraNoi(stanza) } }, icona('arrow-counter-clockwise'), 'Com\'era'),
        el('a', { class: 'quieto piccolo', href: NOI, target: '_blank', rel: 'noopener', title: 'Nel browser, con la barra: i dati di lì sono a parte (si spostano con «Salva una copia»)' }, icona('arrow-up-right'), 'In una finestra'))),
    fila, griglia))
  fetch(NOI + 'config.json', { cache: 'no-store' }).then(r => { if (!r.ok) throw new Error() }).then(disegnaTutto)
    .catch(() => griglia.replaceChildren(el('p', { class: 'vuoto', testo: navigator.onLine === false ? 'Senza internet Mirion Beta non si apre.' : 'Mirion Beta non è ancora online: si pubblica con la demo, Actions → «Demo sul tablet».' })))
}
