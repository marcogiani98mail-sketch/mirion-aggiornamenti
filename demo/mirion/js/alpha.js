// La stanza «Alpha», nella barra a sinistra sotto «Prove» (Marco, 28-11-2026: «nel mio Mirion un'icona nella dashboard dove
// visualizzo gli accessi», poi «una dashboard sul mio Mirion di quanto la stanno utilizzando»): i clienti del programma alpha che
// usano Mirion Alpha (la web app di alpha/), chi è entrato e quando, gli inviti, l'approvazione (accessi solo approvati da Marco,
// come in La palestra) e quanto usano l'IA, card per card, con il limite del mese.
// Parla con il server di Mirion Alpha (alpha/server, la Edge Function «alpha» su Supabase) con la parola d'accesso che Marco sceglie
// la prima volta: qui si tiene solo la sessione. Non serve una Mirion nuova: è tutta in app/ e arriva con le pagine dal web.
// I dati dei clienti (task, conti, file) qui non si vedono: solo accessi e consumi.
import { el, notifica } from './base.js'
import { ic } from './icone.js'

const CONFIG = 'https://marcogiani98mail-sketch.github.io/mirion-aggiornamenti/alpha/config.json'
const SITO = 'https://marcogiani98mail-sketch.github.io/mirion-aggiornamenti/alpha/'
// la prova senza server né API (Marco, 28-11: «prima vedere il funzionamento senza l'API»): sta nella demo del tablet, demo/alpha/
const PROVA = 'https://marcogiani98mail-sketch.github.io/mirion-aggiornamenti/demo/alpha/'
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
    const d = await chiedi('GET', '/admin/clienti' + (meseScelto ? '?mese=' + meseScelto : ''))
    ultimo = d
    corpo.replaceChildren(...pannello(d, corpo))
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
  const tot = lista.reduce((s, c) => ({ richieste: s.richieste + c.uso.richieste, costo: s.costo + c.uso.costo, token: s.token + c.uso.input + c.uso.output + c.uso.cacheLetti + c.uso.cacheScritti }), { richieste: 0, costo: 0, token: 0 })
  const perCarta = {}; for (const c of lista) for (const [k, n] of Object.entries(c.uso.carte ?? {})) perCarta[k] = (perCarta[k] ?? 0) + n
  const chip = (k, t) => el('button', { type: 'button', class: 'alpha-chip', 'aria-pressed': String(filtro === k), onclick: () => { filtro = k; corpo.replaceChildren(...pannello(d, corpo)) } }, t)
  const visti = lista.filter(c => filtro === 'tutti' || (filtro === 'attesa' ? c.stato === 'attesa' : filtro === 'attivi' ? c.stato === 'attivo' : !['attesa', 'attivo'].includes(c.stato)))
  const nomeMese = m => new Date(m + '-15T12:00').toLocaleDateString('it-IT', { month: 'long', year: 'numeric' })
  return [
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
      barre(lista, d.mese),
      lista.some(c => c.stato === 'attivo' || c.uso.richieste) ? el('div', { class: 'alpha-tabella', role: 'table' },
        el('div', { class: 'alpha-riga alpha-intestazione alpha-riga-ia', role: 'row' }, ['Cliente', 'Richieste', 'Per card', 'Token', 'Costo', 'Limite del mese'].map(t => el('span', { role: 'columnheader', testo: t }))),
        lista.filter(c => c.stato === 'attivo' || c.uso.richieste).map(c => rigaIA(c, d, corpo))) : el('p', { class: 'vuoto', testo: 'Nessun uso dell\'IA in questo mese.' }),
      el('p', { class: 'tenue piccolo', testo: 'Costo stimato dai prezzi di listino di Haiku (dollari convertiti a 0,92 €); il conto vero è nella Console di Anthropic. Arrivato al limite, al cliente si ferma solo l\'IA: il resto di Mirion continua.' }))
  ]
}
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
  return el('div', { class: 'alpha-riga', role: 'row' },
    el('span', { role: 'cell' }, el('b', { testo: c.azienda || c.nome }), el('small', { class: 'tenue', testo: c.azienda ? `${c.nome} · ${c.mail}` : c.mail })),
    el('span', { role: 'cell' }, el('span', { class: 'alpha-stato alpha-' + tono, testo })),
    el('span', { role: 'cell', testo: quando(c.ultimo), title: c.ultimo ? new Date(c.ultimo).toLocaleString('it-IT') : '' }),
    el('span', { role: 'cell', testo: String(c.accessi ?? 0) }),
    el('span', { role: 'cell' }, el('code', { testo: c.codice })),
    el('span', { role: 'cell', class: 'alpha-tasti' }, tasti.map(([t, f, pieno]) => el('button', { type: 'button', class: pieno ? 'primario piccolo' : 'quieto piccolo', onclick: f }, t))))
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
    aperta = el('form', { class: 'alpha-tendina', onsubmit: async e => {
      e.preventDefault(); err.textContent = ''
      try { const r = await chiedi('POST', '/admin/invito', { nome: nome.value, azienda: azienda.value, mail: mail.value }); chiudi(); await copiaInvito(r.cliente); disegna(corpo) } catch (x) { err.textContent = x.message }
    } }, nome, azienda, mail, err, el('button', { class: 'primario', type: 'submit' }, 'Crea l\'invito'),
    el('small', { class: 'tenue', testo: 'Il cliente entra con la sua mail e il codice. Poi lo approvi tu.' }))
    su.append(aperta); document.addEventListener('pointerdown', fuori, true); nome.focus()
  })
  su.append(bot)
  return su
}
async function copiaInvito (c) {
  const testo = `Ciao ${c.nome.split(' ')[0]}, ecco il tuo accesso a Mirion Alpha.\nApri: ${SITO}?mail=${encodeURIComponent(c.mail)}\nMail: ${c.mail}\nCodice d'invito: ${c.codice}\nDopo il primo ingresso ti approvo io, e puoi installare Mirion come app dal browser (Chrome o Edge).`
  try { await navigator.clipboard.writeText(testo); notifica(`Invito di ${c.nome} copiato: incollalo in una mail o su WhatsApp. Codice ${c.codice}`, { durata: 7000 }) } catch { notifica(`Codice di ${c.nome}: ${c.codice}`, { durata: 9000 }) }
}

// la vostra Mirion Alpha, a tutta pagina: qui si usa davvero (installazione dal PC, file veri); «In una finestra» per installarla come app
function mostraNoi (stanza) {
  const vista = el('div', { class: 'alpha-prova' }, el('p', { class: 'vuoto', testo: 'Un attimo…' }))
  fetch(NOI + 'config.json', { cache: 'no-store' }).then(r => { if (!r.ok) throw new Error() })
    .then(() => vista.replaceChildren(el('iframe', { class: 'alpha-prova-schermo alpha-noi-schermo', src: NOI, title: 'Mirion Alpha, la vostra', referrerpolicy: 'no-referrer', allow: 'clipboard-write' })))
    .catch(() => vista.replaceChildren(el('p', { class: 'vuoto', testo: navigator.onLine === false ? 'Senza internet Mirion Alpha non si apre.' : 'Mirion Alpha non è ancora online: si pubblica con la demo, Actions → «Demo sul tablet».' })))
  stanza.replaceChildren(el('section', { class: 'fascia alpha-casella', 'aria-label': 'Mirion Alpha, la vostra' },
    el('header', { class: 'alpha-cima' }, el('div', {}, el('h2', { testo: 'Mirion Alpha' }), el('span', { class: 'sopra piccolo', testo: 'la vostra: Marco e Sava la usano davvero, prima dei clienti. I dati restano qui, in questo Mirion: quelli aperti «in una finestra» sono a parte (si spostano con «Salva una copia»).' })),
      el('div', { class: 'alpha-fila' }, el('a', { class: 'quieto piccolo', href: NOI, target: '_blank', rel: 'noopener', title: 'Si apre nel browser: da lì si installa come app' }, ic('arrow-up-right'), 'In una finestra'))),
    vista))
}
