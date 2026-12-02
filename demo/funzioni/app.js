// «Il giro di Mirion» (1-12-2026, Marco: «andrà Sava con il tablet e una demo che lui può consultare per far vedere le funzioni
// generali che possiamo introdurre a livello di agenti IA, API e automazioni, come se fosse anche un mezzo script interattivo con il
// cliente»). Una web app sola, per il tablet di Sava, in sette tappe: il lavoro del cliente, dove se ne va il tempo, gli agenti IA,
// i collegamenti, le automazioni, tutto insieme nella schermata del mattino, il prossimo passo (il contatto). Accanto, il copione di
// Sava: come aprire, cosa chiedere, cosa far toccare, cosa rispondere alle obiezioni. Si nasconde quando il tablet passa al cliente.
// Tutto gira nel browser, con dati inventati, sotto «mirion-demo:funzioni»: nessun messaggio parte davvero, nessun servizio si
// collega davvero. Niente prezzi né offerte (Marco, 1-12). Niente emoji: icone a tema.
import { ic as icona } from './icone.js'
import { SETTORI, DOLORI, COLLEGAMENTI, QUANDO, ALLORA, TAPPE, COPIONE } from './dati.js'

const CHIAVE = 'mirion-demo:funzioni-v1'
// il contatto di Marco per chi vuole sentirci (lo stesso della lista Monterosa; mai il numero di Sava)
const MARCO = { tel: '392 698 0523', wa: '393926980523', mail: 'marcogiani98mail@gmail.com' }

// ---------- le icone: quelle di Mirion (Phosphor) più le nostre, a tratto ----------
const tratto = d => `<g fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round">${d}</g>`
const PROPRIE = {
  chat: tratto('<path d="M40,200V72a24,24,0,0,1,24-24H192a24,24,0,0,1,24,24v80a24,24,0,0,1-24,24H88Z"/><path d="M88,100h80M88,132h48"/>'),
  agenda: tratto('<rect x="40" y="48" width="176" height="168" rx="16"/><path d="M40,96H216M88,32V64M168,32V64"/><path d="M88,136h24M144,136h24M88,176h24"/>'),
  foglio: tratto('<path d="M152,32H64a16,16,0,0,0-16,16V208a16,16,0,0,0,16,16H192a16,16,0,0,0,16-16V88Z"/><path d="M152,32V88h56M88,136h80M88,172h56"/>'),
  campana: tratto('<path d="M64,176V112a64,64,0,0,1,128,0v64l16,24H48Z"/><path d="M104,216a24,24,0,0,0,48,0"/>'),
  sedia: tratto('<path d="M80,40h96l-8,96H88Z"/><path d="M64,136H192M80,136l-16,88M176,136l16,88M96,184h64"/>'),
  megafono: tratto('<path d="M200,48V192L104,152H56a24,24,0,0,1-24-24V112A24,24,0,0,1,56,88h48Z"/><path d="M104,152l16,56H88L72,152"/>'),
  moneta: tratto('<circle cx="128" cy="128" r="88"/><path d="M160,92a40,40,0,1,0,0,72"/><path d="M84,116h64M84,140h56"/>'),
  cassetti: tratto('<rect x="40" y="40" width="176" height="176" rx="16"/><path d="M40,100H216M40,160H216M108,70h40M108,130h40M108,190h40"/>'),
  stella: tratto('<path d="M128,32l28,60,64,8-48,44,13,64-57-32-57,32,13-64L36,100l64-8Z"/>'),
  busta: tratto('<rect x="32" y="56" width="192" height="144" rx="16"/><path d="M32,72l96,72,96-72"/>'),
  carta: tratto('<rect x="24" y="56" width="208" height="144" rx="16"/><path d="M24,100H232M56,160h40M120,160h24"/>'),
  banca: tratto('<path d="M32,96,128,40l96,56Z"/><path d="M56,104v80M104,104v80M152,104v80M200,104v80M32,208H224"/>'),
  globo: tratto('<circle cx="128" cy="128" r="96"/><path d="M32,128H224M128,32c-32,32-32,160,0,192M128,32c32,32,32,160,0,192"/>'),
  letto: tratto('<path d="M24,208V56"/><path d="M24,168H232v40"/><path d="M104,168V104h104a24,24,0,0,1,24,24v40"/><circle cx="64" cy="128" r="20"/>'),
  casa: tratto('<path d="M40,216V112L128,40l88,72V216Z"/><path d="M104,216V152h48v64"/>'),
  telefono: tratto('<path d="M92,40,60,44c-12,2-20,12-20,24,8,80,68,140,148,148,12,0,22-8,24-20l4-32-48-20-20,24a120,120,0,0,1-52-52l24-20Z"/>'),
  borsa: tratto('<path d="M48,80H208l-12,136H60Z"/><path d="M96,104V72a32,32,0,0,1,64,0v32"/>'),
  piatto: tratto('<circle cx="128" cy="136" r="72"/><circle cx="128" cy="136" r="40"/><path d="M40,32V96M24,32V72a16,16,0,0,0,32,0V32M216,32c-16,16-16,56,0,64v120"/>'),
  valigetta: tratto('<rect x="32" y="72" width="192" height="136" rx="16"/><path d="M88,72V56a16,16,0,0,1,16-16h48a16,16,0,0,1,16,16V72M32,128H224"/>'),
  peso: tratto('<path d="M24,128H232"/><rect x="48" y="80" width="32" height="96" rx="8"/><rect x="176" y="80" width="32" height="96" rx="8"/><path d="M24,104v48M232,104v48"/>'),
  chiave: tratto('<path d="M144,48a56,56,0,0,0-52,76L36,180v40H76l56-56a56,56,0,1,0,12-116Z"/><circle cx="168" cy="88" r="12"/>'),
  forbici: tratto('<circle cx="72" cy="184" r="32"/><circle cx="72" cy="72" r="32"/><path d="M100,88,224,184M100,168,224,72"/>'),
  orologio: tratto('<circle cx="128" cy="128" r="96"/><path d="M128,72v56l40,24"/>'),
  scintilla: tratto('<path d="M128,32l20,76,76,20-76,20-20,76-20-76L32,128l76-20Z"/><path d="M200,32v40M180,52h40"/>'),
  presa: tratto('<path d="M96,32V80M160,32V80"/><path d="M64,80H192v40a64,64,0,0,1-128,0Z"/><path d="M128,184v40"/>'),
  ingranaggi: tratto('<circle cx="128" cy="128" r="32"/><path d="M128,32v32M128,192v32M32,128H64M192,128h32M60,60l23,23M173,173l23,23M60,196l23-23M173,83l23-23"/>'),
  cruscotto: tratto('<rect x="32" y="32" width="80" height="96" rx="12"/><rect x="144" y="32" width="80" height="56" rx="12"/><rect x="32" y="160" width="80" height="64" rx="12"/><rect x="144" y="120" width="80" height="104" rx="12"/>'),
  stretta: tratto('<path d="M24,104l40-40,40,16h48l40-16,40,40-40,48H168l-40,40-56-56"/><path d="M104,80l-24,32a16,16,0,0,0,24,20l24-20,48,48"/>'),
  copione: tratto('<path d="M48,48H112a32,32,0,0,1,32,32V216a24,24,0,0,0-24-24H48Z"/><path d="M208,48H144"/><path d="M208,48v144H144"/>'),
  lucchetto: tratto('<rect x="48" y="112" width="160" height="104" rx="16"/><path d="M88,112V80a40,40,0,0,1,80,0v32"/>'),
  fulmine: tratto('<path d="M144,24,48,144h72l-8,88,96-120H136Z"/>'),
  persona: tratto('<circle cx="128" cy="96" r="48"/><path d="M40,216c16-40,48-56,88-56s72,16,88,56"/>'),
  luna: tratto('<path d="M200,152A88,88,0,0,1,104,56,88,88,0,1,0,200,152Z"/>')
}
function ic (nome, classe = '') {
  if (!PROPRIE[nome]) return icona(nome, { classe })
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 256 256'); s.setAttribute('class', 'ic ' + classe); s.setAttribute('aria-hidden', 'true'); s.innerHTML = PROPRIE[nome]; return s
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
const minuscola = t => t.charAt(0).toLowerCase() + t.slice(1)
const aspetta = ms => new Promise(r => setTimeout(r, ms))
const lento = matchMedia('(prefers-reduced-motion: reduce)').matches

// ---------- lo stato ----------
const nuovo = () => ({ settore: null, nome: '', dolori: [], interessa: {}, collegati: {}, accese: {}, mie: [], chieste: {}, copione: true, copionePiccolo: false })
let S
try { S = { ...nuovo(), ...JSON.parse(localStorage.getItem(CHIAVE) ?? '{}') } } catch { S = nuovo() }
// i contatti raccolti stanno a parte: «Nuovo cliente» ricomincia il giro ma non li cancella
const CHIAVE_C = 'mirion-demo:funzioni-contatti'
let CONTATTI; try { CONTATTI = JSON.parse(localStorage.getItem(CHIAVE_C) ?? '[]') } catch { CONTATTI = [] }
const salva = () => { try { localStorage.setItem(CHIAVE, JSON.stringify(S)); localStorage.setItem(CHIAVE_C, JSON.stringify(CONTATTI)) } catch {} }
const SET = () => SETTORI[S.settore] ?? SETTORI.negozio
const nomeAtt = () => S.nome.trim() || SET().attivita
let avvisoT
function avviso (testo) { const a = document.getElementById('avviso'); a.textContent = testo; a.hidden = false; clearTimeout(avvisoT); avvisoT = setTimeout(() => { a.hidden = true }, 3200) }

// ---------- le tappe ----------
const tappa = () => { const t = location.hash.replace(/^#\/?/, ''); return TAPPE.some(x => x.id === t) ? t : 'inizio' }
const vai = id => { if (location.hash !== '#' + id) location.hash = id; else disegna() }

// «Mi interessa»: una stella su ogni funzione, finisce nel riepilogo e nel contatto
function stella (chiave, testo) {
  const b = h('button', { class: 'stella', type: 'button', 'aria-pressed': String(Boolean(S.interessa[chiave])) }, ic('stella'), h('span', {}, S.interessa[chiave] ? 'Vi interessa' : 'Mi interessa'))
  b.onclick = () => {
    if (S.interessa[chiave]) delete S.interessa[chiave]; else S.interessa[chiave] = testo
    salva(); b.setAttribute('aria-pressed', String(Boolean(S.interessa[chiave]))); b.lastChild.textContent = S.interessa[chiave] ? 'Vi interessa' : 'Mi interessa'
    if (S.interessa[chiave]) avviso('Segnato nel vostro riepilogo.')
  }
  return b
}

// ---------- 1. il vostro lavoro ----------
function pInizio () {
  const nome = h('input', { class: 'casella', id: 'nome-att', placeholder: 'Per esempio: Bar Centrale', value: S.nome, autocomplete: 'off', maxlength: '50' })
  nome.oninput = () => { S.nome = nome.value; salva(); document.querySelectorAll('[data-att]').forEach(e => { e.textContent = nomeAtt() }) }
  const avanti = h('button', { class: 'bot grande', type: 'button', disabled: !S.settore, onclick: () => vai('domande') }, 'Iniziamo', ic('arrow-right'))
  return [
    h('div', { class: 'eroe' },
      h('p', { class: 'sopra' }, 'Mirion'),
      h('h1', {}, 'Il software costruito attorno a come lavorate'),
      h('p', { class: 'sotto' }, 'Agenti IA che preparano il lavoro, collegamenti ai programmi che usate già, automazioni che fanno da sole le cose sempre uguali. In dieci minuti vediamo cosa farebbero per voi.'),
      h('div', { class: 'tre-pilastri' },
        [['scintilla', 'Agenti IA', 'Leggono, scrivono e preparano. Voi approvate.'], ['presa', 'Collegamenti', 'Agenda, posta, WhatsApp, social, pagamenti: in un posto solo.'], ['ingranaggi', 'Automazioni', 'Quando succede questo, Mirion fa quello.']]
          .map(([i, t, s], k) => h('div', { class: 'pilastro', style: { animationDelay: (k * 0.08) + 's' } }, h('span', { class: 'tondo' }, ic(i)), h('b', {}, t), h('span', {}, s))))),
    h('div', { class: 'sez' }, h('h2', {}, 'Che lavoro fate?'),
      h('div', { class: 'settori' }, Object.entries(SETTORI).map(([k, x]) => h('button', {
        class: 'settore', type: 'button', 'aria-pressed': String(S.settore === k),
        onclick: e => { S.settore = k; salva(); document.querySelectorAll('.settore').forEach(b => b.setAttribute('aria-pressed', String(b === e.currentTarget))); avanti.disabled = false; aggiornaCopione() }
      }, h('span', { class: 'tondo' }, ic(x.ic)), h('b', {}, x.nome))))),
    h('label', { class: 'campo nome-att' }, h('span', {}, 'Come si chiama la vostra attività? (facoltativo)'), nome),
    h('div', { class: 'piede-p' }, h('span', { class: 'piccolo' }, ic('lucchetto'), ' Demo con dati inventati: niente parte e niente si collega davvero.'), avanti)
  ]
}

// ---------- 2. il tempo ----------
function pDomande () {
  const conto = h('b', {}), barra = h('i', {}), frase = h('p', { class: 'piccolo' })
  const aggiorna = () => {
    const ore = DOLORI.filter(d => S.dolori.includes(d.id)).reduce((a, d) => a + d.ore, 0)
    conto.textContent = ore ? `circa ${String(ore).replace('.', ',')} ore a settimana` : 'toccate le voci'
    barra.style.width = Math.min(100, ore / 17 * 100) + '%'
    frase.textContent = ore ? `Sono circa ${Math.round(ore * 46)} ore in un anno. Stima indicativa: ditemi voi se vi torna.` : 'Toccate solo quello che vi riconoscete.'
  }
  const vista = [
    h('div', { class: 'testa' }, h('div', {}, h('p', { class: 'sopra' }, h('span', { 'data-att': '' }, nomeAtt())), h('h1', {}, 'Dove se ne va il tempo?'), h('p', {}, 'Le cose che rubano tempo ogni settimana. Toccate quelle che vi riguardano.'))),
    h('div', { class: 'dolori' }, DOLORI.map((d, k) => h('button', {
      class: 'dolore', type: 'button', 'aria-pressed': String(S.dolori.includes(d.id)), style: { animationDelay: (k * 0.04) + 's' },
      onclick: e => { S.dolori = S.dolori.includes(d.id) ? S.dolori.filter(x => x !== d.id) : [...S.dolori, d.id]; salva(); e.currentTarget.setAttribute('aria-pressed', String(S.dolori.includes(d.id))); aggiorna() }
    }, h('span', { class: 'tondo' }, ic(d.ic)), h('span', { class: 't' }, h('b', {}, d.t), h('small', {}, d.s)), h('span', { class: 'spunta-t' }, ic('check'))))),
    h('div', { class: 'stima' }, h('div', { class: 'riga-t' }, h('span', { class: 'sopra' }, 'Tempo speso su queste cose'), conto), h('div', { class: 'barretta' }, barra), frase),
    piede('ia')
  ]
  aggiorna(); return vista
}

// ---------- 3. gli agenti IA ----------
let agente = 'messaggi'
function pIA () {
  const X = SET(), palco = h('div', { class: 'palco' })
  const schede = [['messaggi', 'chat', 'Risponde ai messaggi', [...new Set([X.messaggio.canale, 'WhatsApp', 'mail'])].join(', ')], ['lavoro', 'foglio', 'Il lavoro noioso', X.lavoro.titolo], ['mattino', 'luna', 'Il riassunto del mattino', 'Pronto prima che apriate']]
  const tasti = schede.map(([k, i, t, s]) => h('button', { class: 'agente', type: 'button', 'aria-pressed': String(agente === k), onclick: () => { agente = k; tasti.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.k === k))); recita() }, 'data-k': k }, h('span', { class: 'tondo' }, ic(i)), h('span', { class: 't' }, h('b', {}, t), h('small', {}, s))))
  const recita = () => { palco.replaceChildren(); const f = { messaggi: agMessaggi, lavoro: agLavoro, mattino: agMattino }[agente]; f(palco, X) }
  setTimeout(recita, 0)
  return [
    h('div', { class: 'testa' }, h('div', {}, h('p', { class: 'sopra' }, 'Agenti IA'), h('h1', {}, 'Un collaboratore che prepara tutto'), h('p', {}, 'Legge, scrive e mette in ordine, anche di notte. Voi guardate e decidete.'))),
    h('div', { class: 'agenti' }, tasti),
    palco,
    h('div', { class: 'patto' }, ic('lucchetto'), h('span', {}, h('b', {}, 'Nulla parte senza il vostro sì. '), 'L\'IA prepara, voi approvate con un tocco. Più la usate, più scrive come voi.')),
    piede('collegamenti')
  ]
}
// scrive un testo lettera per lettera dentro el (si ferma se la pagina cambia)
async function scrivi (el, testo, vel = 14) {
  if (lento) { el.textContent = testo; return }
  const cur = h('span', { class: 'cursore' }); el.textContent = ''; el.after(cur)
  for (let i = 0; i < testo.length && el.isConnected; i += 2) { el.textContent = testo.slice(0, i + 2); await aspetta(vel) }
  cur.remove()
}
async function agMessaggi (palco, X) {
  const M = X.messaggio
  const conv = h('div', { class: 'conv' })
  palco.append(h('div', { class: 'blocco' }, h('div', { class: 'riga-t' }, h('h2', {}, ic('chat'), 'Arriva un messaggio'), stella('ia-messaggi', 'Agente che risponde ai messaggi')), conv))
  conv.append(h('div', { class: 'fumetto lui entra' }, h('small', {}, h('b', {}, M.da), ' · ', M.canale, ' · adesso'), M.testo))
  await aspetta(lento ? 0 : 700); if (!conv.isConnected) return
  const pensa = h('div', { class: 'fumetto ia pensa entra' }, h('small', {}, ic('scintilla'), ' L\'IA sta scrivendo'), h('span', { class: 'puntini' }, h('i'), h('i'), h('i')))
  conv.append(pensa); await aspetta(lento ? 0 : 1300); if (!conv.isConnected) return
  const testo = h('span', {}), azioni = h('div', { class: 'azioni' })
  const bozza = h('div', { class: 'fumetto ia entra' }, h('small', {}, ic('scintilla'), ' Bozza dell\'IA · da approvare'), testo, azioni)
  pensa.replaceWith(bozza)
  let breve = false
  const mostra = async () => {
    azioni.replaceChildren()
    const t = breve ? X.risposta.split(/(?<=[.!?])\s+/).slice(0, 2).join(' ') : X.risposta
    await scrivi(testo, t); if (!conv.isConnected) return
    azioni.append(
      h('button', { class: 'bot', type: 'button', onclick: () => { bozza.classList.add('inviata'); bozza.firstChild.replaceChildren(ic('check'), ' Inviata da voi · adesso'); azioni.remove(); conv.append(h('p', { class: 'nota-ok entra' }, ic('check'), ' Risposto in meno di un minuto. In agenda, se serve, c\'è già tutto.')); avviso('Inviata (nella demo non parte niente davvero).') } }, ic('paper-plane-tilt'), 'Approva e invia'),
      h('button', { class: 'quieto', type: 'button', onclick: () => { breve = !breve; mostra() } }, ic('pencil-simple'), breve ? 'Più completa' : 'Più breve'))
  }
  mostra()
}
async function agLavoro (palco, X) {
  const L = X.lavoro, lista = h('div', { class: 'passi-ia' })
  const via = h('button', { class: 'bot', type: 'button' }, ic('scintilla'), 'Fallo adesso')
  palco.append(h('div', { class: 'blocco' }, h('div', { class: 'riga-t' }, h('h2', {}, ic('foglio'), L.titolo), stella('ia-lavoro', 'Agente: ' + L.titolo.toLowerCase())), h('p', { class: 'piccolo' }, L.cosa + '.'), via, lista))
  via.onclick = async () => {
    via.disabled = true; lista.replaceChildren()
    for (const [k, r] of L.righe.entries()) {
      const riga = h('div', { class: 'passo-ia entra' }, h('span', { class: 'tondo piccolo-t gira' }), h('span', {}, r)); lista.append(riga)
      await aspetta(lento ? 0 : 750); if (!lista.isConnected) return
      riga.firstChild.replaceWith(h('span', { class: 'tondo piccolo-t ok' }, ic('check')))
      if (k === L.righe.length - 1) lista.append(h('div', { class: 'azioni entra', style: { justifyContent: 'flex-start', marginTop: '10px' } }, h('button', { class: 'bot', type: 'button', onclick: e => { e.currentTarget.parentElement.replaceWith(h('p', { class: 'nota-ok entra' }, ic('check'), ' Approvato. Fatto in un minuto quello che a mano richiede un\'ora.')) } }, ic('check'), 'Approva tutto'), h('button', { class: 'quieto', type: 'button', onclick: () => avviso('Si apre la bozza e la cambiate come volete.') }, ic('eye'), 'Guarda una per una')))
    }
    via.disabled = false; via.lastChild.textContent = 'Rifallo'
  }
}
async function agMattino (palco, X) {
  const lista = h('div', { class: 'mattino' })
  const ora = new Date().getHours(), saluto = ora < 13 ? 'Buongiorno' : ora < 18 ? 'Buon pomeriggio' : 'Buonasera'
  palco.append(h('div', { class: 'blocco' }, h('div', { class: 'riga-t' }, h('h2', {}, ic('luna'), 'Pronto alle 7, sul telefono'), stella('ia-mattino', 'Riassunto del mattino')),
    h('div', { class: 'notifica entra' }, h('span', { class: 'tondo' }, ic('campana')), h('div', {}, h('b', {}, `${saluto} ${X.titolare}, ecco la giornata`), lista))))
  for (const r of X.mattino) { await aspetta(lento ? 0 : 600); if (!lista.isConnected) return; lista.append(h('p', { class: 'entra' }, ic('check'), ' ', r)) }
}

// ---------- 4. i collegamenti ----------
function pCollegamenti () {
  const X = SET(), ids = X.collegamenti
  const conta = h('span', { class: 'pill tema' })
  const svg = hub(ids), griglia = h('div', { class: 'servizi' })
  const aggiorna = () => {
    const n = ids.filter(i => S.collegati[i]).length
    conta.textContent = `${n} di ${ids.length} collegati`
    svg.querySelectorAll('[data-id]').forEach(g => g.classList.toggle('acceso', Boolean(S.collegati[g.dataset.id])))
    svg.classList.toggle('vivo', n > 0)
    griglia.replaceChildren(...ids.map(i => servizio(i, aggiorna)))
  }
  svg.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (g) collega(g.dataset.id, aggiorna) })
  aggiorna()
  return [
    h('div', { class: 'testa' }, h('div', {}, h('p', { class: 'sopra' }, 'Collegamenti'), h('h1', {}, 'I programmi che usate già, insieme'), h('p', {}, 'Niente da cambiare: Mirion si collega a quello che avete e lo mette in una schermata sola.')), conta),
    h('div', { class: 'hub-box' }, svg),
    griglia,
    h('div', { class: 'patto' }, ic('lucchetto'), h('span', {}, h('b', {}, 'Le password non le vediamo mai. '), 'Si accede con il vostro account e si toglie il permesso quando volete.')),
    piede('automazioni')
  ]
}
function hub (ids) {
  const NS = 'http://www.w3.org/2000/svg', W = 680, H = 330, cx = W / 2, cy = H / 2 - 12
  const s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', `0 0 ${W} ${H}`); s.setAttribute('class', 'hub'); s.setAttribute('role', 'img'); s.setAttribute('aria-label', 'Mirion al centro, collegato ai vostri programmi')
  let fili = '', nodi = ''
  ids.forEach((id, k) => {
    const a = -Math.PI / 2 + (k + 0.5) * 2 * Math.PI / ids.length, x = cx + Math.cos(a) * 270, y = cy + Math.sin(a) * 112
    fili += `<path data-id="${id}" class="filo" d="M${cx},${cy} L${x.toFixed(1)},${y.toFixed(1)}"/>`
    nodi += `<g data-id="${id}" class="nodo" tabindex="0" role="button" aria-label="Collega ${COLLEGAMENTI[id].nome}"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="25"/><text x="${x.toFixed(1)}" y="${(y + 42).toFixed(1)}" text-anchor="middle" class="etich">${COLLEGAMENTI[id].corto}</text><svg x="${(x - 12).toFixed(1)}" y="${(y - 12).toFixed(1)}" width="24" height="24" viewBox="0 0 256 256">${PROPRIE[COLLEGAMENTI[id].ic]}</svg></g>`
  })
  s.innerHTML = `<defs><linearGradient id="g-filo" x1="0" x2="1"><stop offset="0" stop-color="var(--t)"/><stop offset="1" stop-color="var(--t2)"/></linearGradient><radialGradient id="g-cuore"><stop offset="0" stop-color="var(--t2)"/><stop offset="1" stop-color="var(--t)"/></radialGradient></defs>${fili}<circle class="alone" cx="${cx}" cy="${cy}" r="58"/><circle class="cuore" cx="${cx}" cy="${cy}" r="44"/><text x="${cx}" y="${cy + 6}" text-anchor="middle" class="marchio">Mirion</text>${nodi}`
  return s
}
function servizio (id, aggiorna) {
  const C = COLLEGAMENTI[id], on = Boolean(S.collegati[id])
  return h('div', { class: 'srv' + (on ? ' acceso' : '') },
    h('div', { class: 'riga-t' }, h('span', { class: 'tondo' }, ic(C.ic)), h('span', { class: 't' }, h('b', {}, C.nome), h('small', {}, C.marca))),
    on ? h('ul', { class: 'porta' }, C.porta.map(p => h('li', {}, ic('check'), ' ', p))) : h('p', { class: 'piccolo' }, C.facile ? 'Lo collegate voi, con un tocco.' : 'Lo installiamo noi, quando veniamo da voi.'),
    h('div', { class: 'azioni', style: { justifyContent: 'flex-start' } }, on
      ? h('button', { class: 'quieto', type: 'button', onclick: () => { delete S.collegati[id]; salva(); aggiorna(); avviso(`${C.nome}: scollegato. Il permesso si toglie quando volete.`) } }, ic('x'), 'Scollega')
      : h('button', { class: 'bot piccolo-b', type: 'button', onclick: () => collega(id, aggiorna) }, ic('presa'), 'Collega')))
}
// la finestra del consenso, finta: com'è quando si collega un servizio vero
function collega (id, aggiorna) {
  const C = COLLEGAMENTI[id]
  if (S.collegati[id]) return avviso(`${C.nome} è già collegato.`)
  const corpo = h('div', { class: 'consenso' })
  const chiudi = () => velo.remove()
  const velo = h('div', { class: 'velo', onclick: e => { if (e.target === velo) chiudi() } }, h('div', { class: 'card finestra', role: 'dialog', 'aria-label': 'Collega ' + C.nome }, corpo))
  const passo1 = () => corpo.replaceChildren(
    h('div', { class: 'riga-t' }, h('span', { class: 'tondo' }, ic(C.ic)), h('div', { class: 't' }, h('b', {}, `Collega ${C.nome}`), h('small', {}, C.marca))),
    h('p', {}, 'Si apre la pagina del servizio: accedete con il vostro account e toccate «Consenti». Mirion potrà:'),
    h('ul', { class: 'porta' }, C.porta.map(p => h('li', {}, ic('check'), ' ', p))),
    h('p', { class: 'piccolo' }, ic('lucchetto'), ' La password resta vostra: Mirion riceve solo il permesso, che togliete quando volete.'),
    h('div', { class: 'azioni' }, h('button', { class: 'quieto', type: 'button', onclick: chiudi }, 'Non ora'), h('button', { class: 'bot', type: 'button', onclick: passo2 }, ic('check'), 'Consenti')))
  const passo2 = async () => {
    corpo.replaceChildren(h('div', { class: 'attesa-giro' }), h('p', { style: { textAlign: 'center' } }, `Collego ${C.nome}…`))
    await aspetta(lento ? 0 : 1200)
    S.collegati[id] = true; S.interessa['col-' + id] = 'Collegamento: ' + C.nome; salva()
    corpo.replaceChildren(h('div', { class: 'fatto-grande' }, ic('check')), h('p', { style: { textAlign: 'center' } }, h('b', {}, `${C.nome} collegato.`), h('br'), 'Da adesso arriva tutto in Mirion.'), h('div', { class: 'azioni', style: { justifyContent: 'center' } }, h('button', { class: 'bot', type: 'button', onclick: () => { chiudi(); aggiorna() } }, 'Bene')))
    setTimeout(() => { if (velo.isConnected) { chiudi(); aggiorna() } }, 2400)
  }
  passo1(); document.body.append(velo)
}

// ---------- 5. le automazioni ----------
let q = 'messaggio', a = 'risposta'
function pAutomazioni () {
  const X = SET()
  const tutte = [...X.automazioni, ...S.mie]
  const mia = h('div', { class: 'blocco mia' })
  const disegnaMia = () => {
    const Q = QUANDO.find(x => x.id === q), A = ALLORA.find(x => x.id === a), scena = h('div', {})
    mia.replaceChildren(
      h('div', { class: 'riga-t' }, h('h2', {}, ic('pencil-simple'), 'Fatela voi'), h('span', { class: 'piccolo' }, 'Scegliete il «quando» e il «cosa»')),
      h('p', { class: 'sopra' }, 'Quando'), h('div', { class: 'chips' }, QUANDO.map(x => h('button', { class: 'chip', type: 'button', 'aria-pressed': String(q === x.id), onclick: () => { q = x.id; disegnaMia() } }, x.t))),
      h('p', { class: 'sopra', style: { marginTop: '12px' } }, 'Mirion'), h('div', { class: 'chips' }, ALLORA.map(x => h('button', { class: 'chip', type: 'button', 'aria-pressed': String(a === x.id), onclick: () => { a = x.id; disegnaMia() } }, x.t))),
      h('p', { class: 'frase-regola' }, h('span', {}, 'Quando '), h('b', {}, minuscola(Q.t)), h('span', {}, ', Mirion: '), h('b', {}, minuscola(A.t))),
      h('div', { class: 'azioni', style: { justifyContent: 'flex-start' } },
        h('button', { class: 'bot', type: 'button', onclick: () => recita(scena, Q.passo, [A.passo, 'Voi lo vedete e approvate con un tocco']) }, ic('fulmine'), 'Provala'),
        h('button', { class: 'quieto', type: 'button', onclick: () => { const t = `${Q.t}: ${minuscola(A.t)}`; if (S.mie.some(m => m.t === t)) return avviso('Questa regola c\'è già.'); const id = 'm' + Date.now().toString(36); S.mie.push({ id, t, q: Q.passo, passi: [A.passo, 'Voi lo vedete e approvate con un tocco'] }); S.accese[id] = true; S.interessa['aut-' + id] = 'Automazione: ' + t; salva(); avviso('Regola salvata e accesa: la trovate in «Tutto insieme».'); disegna() } }, ic('plus'), 'Salva la regola')),
      scena)
  }
  disegnaMia()
  return [
    h('div', { class: 'testa' }, h('div', {}, h('p', { class: 'sopra' }, 'Automazioni'), h('h1', {}, 'Quando succede questo, Mirion fa quello'), h('p', {}, 'Le cose sempre uguali le fa Mirion. Quelle che scrivono ai clienti aspettano il vostro ok.'))),
    h('div', { class: 'regole' }, tutte.map(r => regola(r))),
    mia,
    piede('adesso')
  ]
}
function regola (r) {
  const scena = h('div', {}), on = Boolean(S.accese[r.id])
  const int = h('button', { class: 'interruttore', type: 'button', role: 'switch', 'aria-checked': String(on), 'aria-label': (on ? 'Spegni ' : 'Accendi ') + r.t }, h('i'))
  int.onclick = () => { S.accese[r.id] = !S.accese[r.id]; if (S.accese[r.id]) S.interessa['aut-' + r.id] = 'Automazione: ' + r.t; salva(); int.setAttribute('aria-checked', String(Boolean(S.accese[r.id]))); avviso(S.accese[r.id] ? `«${r.t}» accesa.` : `«${r.t}» spenta.`) }
  return h('div', { class: 'regola-g' },
    h('div', { class: 'riga-t' }, h('div', { class: 't' }, h('b', {}, r.t), h('small', {}, 'Quando: ', minuscola(r.q))),
      h('div', { class: 'azioni' }, h('button', { class: 'quieto', type: 'button', onclick: () => recita(scena, r.q, r.passi) }, ic('fulmine'), 'Prova'), int)),
    scena)
}
// la regola che lavora, passo per passo; dove serve il vostro ok si ferma e aspetta il tocco
async function recita (scena, quando, passi) {
  const linea = h('ol', { class: 'linea' }); scena.replaceChildren(linea)
  const tutti = [{ t: quando, tipo: 'quando' }, ...passi.map(t => ({ t, tipo: /approv|vostro ok|decidete|accendete/i.test(t) ? 'tu' : 'mirion' })), { t: 'Fatto. Resta tutto scritto in Mirion.', tipo: 'fatto' }]
  for (const p of tutti) {
    if (!linea.isConnected) return
    const li = h('li', { class: 'entra ' + p.tipo }, h('span', { class: 'tondo piccolo-t' }, ic({ quando: 'fulmine', mirion: 'ingranaggi', tu: 'persona', fatto: 'check' }[p.tipo])), h('span', {}, p.t))
    linea.append(li)
    if (p.tipo === 'tu') {
      await new Promise(ok => li.append(h('button', { class: 'bot piccolo-b', type: 'button', onclick: e => { e.currentTarget.replaceWith(h('span', { class: 'pill ok' }, ic('check'), 'approvato')); ok() } }, ic('check'), 'Approva')))
    } else await aspetta(lento ? 0 : 800)
  }
}

// ---------- 6. tutto insieme ----------
function pAdesso () {
  const X = SET(), A = X.adesso
  const ora = new Date().getHours(), saluto = ora < 13 ? 'Buongiorno' : ora < 18 ? 'Buon pomeriggio' : 'Buonasera'
  const oggi = new Date().toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long' })
  const collegati = X.collegamenti.filter(i => S.collegati[i])
  const accese = [...X.automazioni, ...S.mie].filter(r => S.accese[r.id])
  const daFare = [
    { t: `Risposta a ${X.messaggio.da}`, s: X.messaggio.canale, ic: 'chat' },
    { t: X.lavoro.titolo, s: X.lavoro.righe[2], ic: 'foglio' },
    { t: 'Risposta alla recensione nuova', s: 'Recensioni Google', ic: 'stella' }
  ]
  return [
    h('div', { class: 'testa' }, h('div', {}, h('p', { class: 'sopra' }, h('span', { 'data-att': '' }, nomeAtt()), ' · ', oggi), h('h1', {}, `${saluto}, ${X.titolare}`), h('p', {}, 'Una schermata sola, con quello che conta oggi.')), stella('adesso', 'La schermata del mattino')),
    h('div', { class: 'numeri' }, A.numeri.map(([t, n], k) => h('div', { class: 'numero', style: { animationDelay: (k * 0.06) + 's' } }, h('b', {}, n), h('span', {}, t)))),
    h('div', { class: 'due-col' },
      h('div', { class: 'blocco' }, h('h2', {}, ic('agenda'), 'Oggi'), h('div', { class: 'lista' }, A.agenda.map(([o, t]) => h('div', { class: 'voce' }, h('span', { class: 'ora' }, o), h('span', { class: 't' }, h('b', {}, t)))))),
      h('div', { class: 'blocco' }, h('h2', {}, ic('scintilla'), 'Da approvare'), h('div', { class: 'lista' }, daFare.map(d => {
        const az = h('div', { class: 'azioni' }, h('button', { class: 'bot piccolo-b', type: 'button', onclick: e => { e.currentTarget.parentElement.replaceChildren(h('span', { class: 'pill ok' }, ic('check'), 'fatto')); avviso('Approvato.') } }, 'Approva'))
        return h('div', { class: 'voce' }, h('span', { class: 'tondo' }, ic(d.ic)), h('span', { class: 't' }, h('b', {}, d.t), h('small', {}, d.s)), az)
      })))),
    h('div', { class: 'due-col' },
      h('div', { class: 'blocco' }, h('h2', {}, ic('luna'), 'Stanotte hanno lavorato'), accese.length
        ? h('div', { class: 'lista' }, accese.map(r => h('div', { class: 'voce' }, h('span', { class: 'tondo' }, ic('ingranaggi')), h('span', { class: 't' }, h('b', {}, r.t), h('small', {}, r.passi[0])), h('span', { class: 'pill ok' }, ic('check'), 'fatto'))))
        : h('p', { class: 'piccolo' }, 'Nessuna regola accesa. ', h('a', { href: '#automazioni' }, 'Accendetene una in Automazioni'), '.')),
      h('div', { class: 'blocco' }, h('h2', {}, ic('presa'), 'Collegati'), collegati.length
        ? h('div', { class: 'chips' }, collegati.map(i => h('span', { class: 'pill tema' }, ic(COLLEGAMENTI[i].ic), COLLEGAMENTI[i].nome)))
        : h('p', { class: 'piccolo' }, 'Ancora niente. ', h('a', { href: '#collegamenti' }, 'Collegate un programma'), ' e qui arrivano i suoi dati.'))),
    gestionale(),
    h('div', { class: 'patto' }, ic('cruscotto'), h('span', {}, h('b', {}, 'Funziona anche senza IA. '), 'Ogni cosa si fa anche a mano, da qui: l\'IA aiuta, ma non è indispensabile.')),
    piede('fine')
  ]
}

// il gestionale completo del settore, quando c'è (le demo della tessera, telefono/demo/nicchie: Marco 1-12, «mettili anche sulla
// demo del tablet di Sava»): si apre senza codice con ?n=
const GESTIONALI = { ospitalita: ['bb', 'B&B, case vacanza e Airbnb'], artigiano: ['ar', 'artigiani e imprese'], estetica: ['be', 'estetica e parrucchieri'], palestra: ['pa', 'palestre e centri fitness'] }
function gestionale () {
  const g = GESTIONALI[S.settore]
  if (!g) return null
  return h('div', { class: 'blocco gestionale' }, h('div', { class: 'riga-t' },
    h('div', { class: 't' }, h('h2', {}, ic('cruscotto'), 'Il gestionale completo per ' + g[1]), h('small', {}, 'La demo guidata del vostro settore, con tutte le pagine: si tocca tutto.')),
    h('a', { class: 'bot', href: '../tessera/?n=' + g[0] }, 'Apri il gestionale', ic('arrow-right'))))
}

// ---------- 7. il prossimo passo ----------
function riepilogo () {
  const X = SET()
  return { attivita: nomeAtt(), settore: X.nome, dolori: DOLORI.filter(d => S.dolori.includes(d.id)).map(d => d.t), interessi: Object.values(S.interessa) }
}
function pFine () {
  const R = riepilogo()
  const campo = (nome, et, tipo = 'text', extra = {}) => h('label', { class: 'campo' }, h('span', {}, et), h('input', { class: 'casella', name: nome, type: tipo, autocomplete: 'off', ...extra }))
  let quando = 'Mattina'
  const quandoChips = h('div', { class: 'chips' }, ['Mattina', 'Pomeriggio', 'Sera'].map(x => h('button', { class: 'chip', type: 'button', 'aria-pressed': String(quando === x), onclick: e => { quando = x; quandoChips.querySelectorAll('.chip').forEach(c => c.setAttribute('aria-pressed', String(c === e.currentTarget))) } }, x)))
  const ok = h('input', { type: 'checkbox', name: 'ok' })
  const form = h('form', { class: 'contatto', onsubmit: e => {
    e.preventDefault(); const f = new FormData(form)
    const nome = String(f.get('nome') ?? '').trim(), tel = String(f.get('tel') ?? '').trim(), mail = String(f.get('mail') ?? '').trim()
    if (!nome || (!tel && !mail)) return avviso('Servono il nome e un telefono o una mail.')
    if (!ok.checked) return avviso('Serve il consenso per essere ricontattati.')
    CONTATTI.unshift({ quando: new Date().toISOString(), nome, tel, mail, richiamare: quando, note: String(f.get('note') ?? '').trim(), ...R, attivita: String(f.get('att') ?? '').trim() || R.attivita }); salva()
    form.replaceWith(h('div', { class: 'grazie entra' }, h('div', { class: 'fatto-grande' }, ic('check')), h('h2', {}, `Grazie, ${nome.split(' ')[0]}.`), h('p', {}, `Vi richiamiamo noi, di ${quando.toLowerCase()}, per capire insieme cosa serve davvero a ${R.attivita}.`), h('p', { class: 'piccolo' }, 'Se volete scriverci prima: Marco, ', h('a', { href: 'tel:+39' + MARCO.tel.replace(/\s/g, '') }, MARCO.tel), '.'),
      h('div', { class: 'azioni', style: { justifyContent: 'center' } }, h('button', { class: 'quieto', type: 'button', onclick: nuovoCliente }, ic('arrow-counter-clockwise'), 'Nuovo cliente'))))
    aggiornaCopione()
  } },
  h('div', { class: 'due-campi' }, campo('nome', 'Nome e cognome', 'text', { required: true, maxlength: '60' }), campo('att', 'Attività', 'text', { value: R.attivita, maxlength: '60' })),
  h('div', { class: 'due-campi' }, campo('tel', 'Telefono', 'tel', { inputmode: 'tel', maxlength: '20' }), campo('mail', 'Mail', 'email', { maxlength: '80' })),
  h('div', { class: 'campo' }, h('span', {}, 'Quando vi richiamiamo?'), quandoChips),
  h('label', { class: 'campo' }, h('span', {}, 'Una cosa che vorreste partisse per prima (facoltativo)'), h('textarea', { class: 'casella', name: 'note', rows: '2', maxlength: '300' })),
  h('label', { class: 'consenso-riga' }, ok, h('span', {}, 'Acconsento a essere ricontattato da Mirion solo per questa richiesta. I dati restano su questo tablet e a Mirion, non vanno a nessun altro, e si cancellano quando lo chiedete.')),
  h('div', { class: 'azioni' }, h('button', { class: 'bot grande', type: 'submit' }, ic('check'), 'Salva sul tablet')))
  return [
    h('div', { class: 'testa' }, h('div', {}, h('p', { class: 'sopra' }, 'Prossimo passo'), h('h1', {}, 'Cosa serve davvero a voi'), h('p', {}, 'Quello che avete segnato oggi. Lasciateci un contatto: vi richiamiamo noi, senza impegno.'))),
    h('div', { class: 'due-col' },
      h('div', { class: 'blocco' }, h('h2', {}, ic('stella'), R.attivita),
        h('p', { class: 'sopra' }, 'Dove se ne va il tempo'), R.dolori.length ? h('ul', { class: 'porta' }, R.dolori.map(d => h('li', {}, ic('orologio'), ' ', d))) : h('p', { class: 'piccolo' }, 'Niente segnato.'),
        h('p', { class: 'sopra', style: { marginTop: '12px' } }, 'Vi interessa'), R.interessi.length ? h('ul', { class: 'porta' }, R.interessi.map(d => h('li', {}, ic('check'), ' ', d))) : h('p', { class: 'piccolo' }, 'Toccate «Mi interessa» nelle pagine, o accendete regole e collegamenti.')),
      h('div', { class: 'blocco' }, h('h2', {}, ic('stretta'), 'Vi richiamiamo noi'), form))
  ]
}
function nuovoCliente () { const c = S.copione, p = S.copionePiccolo; S = { ...nuovo(), copione: c, copionePiccolo: p }; salva(); agente = 'messaggi'; vai('inizio'); avviso('Pronto per il prossimo cliente. I contatti raccolti restano nel copione.') }

function piede (dopo) {
  const i = TAPPE.findIndex(t => t.id === dopo), prima = TAPPE[i - 2]
  return h('div', { class: 'piede-p' },
    prima ? h('button', { class: 'quieto', type: 'button', onclick: () => vai(prima.id) }, ic('arrow-left'), prima.nome) : h('span'),
    h('button', { class: 'bot grande', type: 'button', onclick: () => vai(dopo) }, TAPPE[i].nome, ic('arrow-right')))
}

// ---------- il copione di Sava ----------
// il copione si può riscrivere dal tablet (Marco, 1-12: «rendi il testo personalizzabile sulle cose che deve dire lui»): le modifiche
// stanno sotto «mirion-demo:funzioni-copione», per tappa; le domande di «Il vostro lavoro» e «Il tempo» anche per settore.
// «Nuovo cliente» non le tocca; «Testi originali» rimette quelli di partenza di quella tappa.
const CHIAVE_P = 'mirion-demo:funzioni-copione'
let MIO; try { MIO = JSON.parse(localStorage.getItem(CHIAVE_P) ?? '{}') } catch { MIO = {} }
const salvaMio = () => { try { localStorage.setItem(CHIAVE_P, JSON.stringify(MIO)) } catch {} }
const chiaveDom = t => (t === 'inizio' || t === 'domande') && S.settore ? t + ':' + S.settore : t
function testi (t) {
  const C = COPIONE[t], X = SET(), m = MIO[t] ?? {}
  const base = [...C.chiedi, ...(t === 'inizio' || t === 'domande' ? (S.settore ? X.domande : []) : [])]
  return { apri: m.apri ?? C.apri, mostra: m.mostra ?? C.mostra, obiezioni: m.obiezioni ?? C.obiezioni, chiedi: MIO[chiaveDom(t)]?.chiedi ?? base, mio: Boolean(MIO[t] || MIO[chiaveDom(t)]?.chiedi) }
}
let modifica = false
const area = (valore, righe = 3) => { const a = h('textarea', { class: 'casella mod', rows: String(Math.max(righe, Math.ceil(valore.length / 38))) }); a.value = valore; return a }
function copione () {
  const t = tappa(), T = testi(t)
  const chiesta = (k, d) => {
    const b = h('button', { class: 'domanda', type: 'button', 'aria-pressed': String(Boolean(S.chieste[k])) }, h('span', { class: 'spunta-t' }, ic('check')), h('span', {}, d))
    b.onclick = () => { S.chieste[k] = !S.chieste[k]; salva(); b.setAttribute('aria-pressed', String(S.chieste[k])) }
    return b
  }
  const testa = h('div', { class: 'riga-t testa-c' }, h('span', { class: 'pill tema' }, ic('copione'), 'Copione · ', TAPPE.find(x => x.id === t).nome),
    h('div', { class: 'azioni' },
      T.mio && !modifica ? h('span', { class: 'pill mio' }, 'vostro') : null,
      modifica ? null : h('button', { class: 'quieto tondo-b', type: 'button', 'aria-label': 'Modifica il copione', title: 'Modifica il copione', onclick: () => { modifica = true; S.copionePiccolo = false; aggiornaCopione() } }, ic('pencil-simple')),
      h('button', { class: 'quieto tondo-b', type: 'button', 'aria-label': S.copionePiccolo ? 'Apri il copione' : 'Riduci il copione', onclick: () => { S.copionePiccolo = !S.copionePiccolo; salva(); aggiornaCopione() } }, ic(S.copionePiccolo ? 'caret-up' : 'caret-down'))))
  if (modifica) return h('aside', { class: 'copione card in-modifica', 'aria-label': 'Copione per Sava, in modifica' }, testa, corpoModifica(t, T))
  return h('aside', { class: 'copione card' + (S.copionePiccolo ? ' piccolo' : ''), 'aria-label': 'Copione per Sava' }, testa,
    h('div', { class: 'corpo-c' },
      h('p', { class: 'sopra' }, 'Apri così'), h('blockquote', {}, T.apri),
      h('p', { class: 'sopra' }, 'Chiedi'), h('div', { class: 'domande' }, T.chiedi.map((d, k) => chiesta(t + k + d.length, d))),
      h('p', { class: 'sopra' }, 'Fai toccare'), h('p', { class: 'mostra' }, ic('target'), ' ', T.mostra),
      h('p', { class: 'sopra' }, 'Se dice…'), h('div', { class: 'obiezioni' }, T.obiezioni.map(([o, r]) => h('details', {}, h('summary', {}, '«', o, '»'), h('p', {}, r)))),
      h('div', { class: 'azioni', style: { justifyContent: 'flex-start', marginTop: '14px' } },
        h('button', { class: 'quieto', type: 'button', onclick: mostraContatti }, ic('users-three'), `Contatti raccolti (${CONTATTI.length})`),
        h('button', { class: 'quieto', type: 'button', onclick: nuovoCliente }, ic('arrow-counter-clockwise'), 'Nuovo cliente'),
        h('button', { class: 'quieto', type: 'button', onclick: () => copia(copioneIntero()) }, ic('copy'), 'Copia il copione'),
        window.top === window ? h('a', { class: 'quieto', href: '../' }, ic('squares-four'), 'Tutte le demo') : null)))
}
// il copione in modifica: ogni frase è una casella; domande e risposte si aggiungono e si tolgono
function corpoModifica (t, T) {
  const apri = area(T.apri, 4), mostra = area(T.mostra, 3)
  const domande = h('div', { class: 'domande' }), obiez = h('div', { class: 'obiezioni' })
  const rigaDomanda = d => { const i = area(d, 1); i.maxLength = 200; const r = h('div', { class: 'riga-mod' }, i, h('button', { class: 'quieto tondo-b', type: 'button', 'aria-label': 'Togli la domanda', onclick: () => r.remove() }, ic('x'))); return r }
  const rigaObiezione = ([o, risp]) => { const i = h('input', { class: 'casella mod', maxlength: '120', placeholder: 'Il cliente dice…' }); i.value = o; const a = area(risp, 3); a.placeholder = 'Voi rispondete…'; const r = h('div', { class: 'ob-mod' }, h('div', { class: 'riga-mod' }, i, h('button', { class: 'quieto tondo-b', type: 'button', 'aria-label': 'Togli la risposta', onclick: () => r.remove() }, ic('x'))), a); return r }
  domande.append(...T.chiedi.map(rigaDomanda)); obiez.append(...T.obiezioni.map(rigaObiezione))
  const fine = () => { modifica = false; aggiornaCopione() }
  const salvaTutto = () => {
    const pulito = x => x.replace(/\s+/g, ' ').trim()
    MIO[t] = { apri: pulito(apri.value), mostra: pulito(mostra.value), obiezioni: [...obiez.querySelectorAll('.ob-mod')].map(r => [pulito(r.querySelector('input').value), pulito(r.querySelector('textarea').value)]).filter(([o]) => o) }
    MIO[chiaveDom(t)] = { ...(chiaveDom(t) === t ? MIO[t] : MIO[chiaveDom(t)]), chiedi: [...domande.querySelectorAll('textarea')].map(i => pulito(i.value)).filter(Boolean) }
    salvaMio(); fine(); avviso('Copione salvato su questo tablet.')
  }
  const originali = e => {
    const b = e.currentTarget
    if (!b.dataset.sicuro) { b.dataset.sicuro = '1'; b.lastChild.textContent = 'Tocca ancora per confermare'; return }
    delete MIO[t]; delete MIO[chiaveDom(t)]; salvaMio(); fine(); avviso('Rimessi i testi originali di questa tappa.')
  }
  return h('div', { class: 'corpo-c' },
    h('p', { class: 'piccolo nota-mod' }, 'Scrivete come parlate voi. Si salva solo su questo tablet, tappa per tappa.'),
    h('p', { class: 'sopra' }, 'Apri così'), apri,
    h('p', { class: 'sopra' }, 'Chiedi'), domande,
    h('button', { class: 'quieto', type: 'button', onclick: () => { const r = rigaDomanda(''); domande.append(r); r.querySelector('textarea').focus() } }, ic('plus'), 'Aggiungi una domanda'),
    h('p', { class: 'sopra' }, 'Fai toccare'), mostra,
    h('p', { class: 'sopra' }, 'Se dice…'), obiez,
    h('button', { class: 'quieto', type: 'button', onclick: () => { const r = rigaObiezione(['', '']); obiez.append(r); r.querySelector('input').focus() } }, ic('plus'), 'Aggiungi una risposta'),
    h('div', { class: 'azioni salva-mod' },
      h('button', { class: 'quieto pericolo', type: 'button', onclick: originali }, ic('arrow-counter-clockwise'), 'Testi originali'),
      h('button', { class: 'quieto', type: 'button', onclick: fine }, 'Annulla'),
      h('button', { class: 'bot piccolo-b', type: 'button', onclick: salvaTutto }, ic('check'), 'Salva')))
}
// tutto il copione in testo, per mandarlo a Marco o tenerlo da parte
function copioneIntero () {
  return TAPPE.map((x, i) => { const T = testi(x.id); return [`${i + 1}. ${x.nome.toUpperCase()}`, `Apri così: ${T.apri}`, 'Chiedi:', ...T.chiedi.map(d => '- ' + d), `Fai toccare: ${T.mostra}`, 'Se dice:', ...T.obiezioni.map(([o, r]) => `- «${o}» ${r}`)].join('\n') }).join('\n\n')
}
function aggiornaCopione () {
  const vecchio = document.querySelector('.copione'); document.body.classList.toggle('senza-copione', !S.copione)
  if (!S.copione) { vecchio?.remove(); return }
  const c = copione(); if (vecchio) vecchio.replaceWith(c); else document.querySelector('.corpo')?.append(c)
}
// i contatti presi sul tablet: Sava li manda a Marco (WhatsApp o mail) o li copia
function testoContatto (c) {
  return [`Contatto dalla demo di Sava (${new Date(c.quando).toLocaleString('it-IT', { dateStyle: 'short', timeStyle: 'short' })})`, `${c.nome} · ${c.attivita} (${c.settore})`, c.tel && `Telefono: ${c.tel}`, c.mail && `Mail: ${c.mail}`, `Richiamare: ${c.richiamare.toLowerCase()}`,
    c.dolori.length && `Tempo perso su: ${c.dolori.join('; ')}`, c.interessi.length && `Interessa: ${c.interessi.join('; ')}`, c.note && `Note: ${c.note}`].filter(Boolean).join('\n')
}
function mostraContatti () {
  const chiudi = () => velo.remove()
  const lista = h('div', { class: 'lista' })
  const riempi = () => lista.replaceChildren(...(CONTATTI.length ? CONTATTI.map((c, k) => h('div', { class: 'contatto-r' },
    h('div', { class: 't' }, h('b', {}, c.nome, ' · ', c.attivita), h('small', {}, [c.tel, c.mail, 'richiamare di ' + c.richiamare.toLowerCase()].filter(Boolean).join(' · '))),
    h('div', { class: 'azioni', style: { justifyContent: 'flex-start' } },
      h('a', { class: 'quieto', href: `https://wa.me/${MARCO.wa}?text=${encodeURIComponent(testoContatto(c))}`, target: '_blank', rel: 'noopener' }, ic('chat'), 'WhatsApp a Marco'),
      h('a', { class: 'quieto', href: `mailto:${MARCO.mail}?subject=${encodeURIComponent('Contatto dalla demo: ' + c.attivita)}&body=${encodeURIComponent(testoContatto(c))}` }, ic('busta'), 'Mail a Marco'),
      h('button', { class: 'quieto', type: 'button', onclick: () => copia(testoContatto(c)) }, ic('copy'), 'Copia'),
      h('button', { class: 'quieto pericolo', type: 'button', onclick: e => { if (e.currentTarget.dataset.sicuro) { CONTATTI.splice(k, 1); salva(); riempi(); aggiornaCopione() } else { e.currentTarget.dataset.sicuro = '1'; e.currentTarget.lastChild.textContent = 'Tocca ancora per togliere' } } }, ic('trash'), 'Togli'))))
    : [h('p', { class: 'vuoto' }, 'Ancora nessun contatto. Si raccolgono nell\'ultima tappa, «Prossimo passo».')]))
  riempi()
  const velo = h('div', { class: 'velo', onclick: e => { if (e.target === velo) chiudi() } }, h('div', { class: 'card finestra larga', role: 'dialog', 'aria-label': 'Contatti raccolti' },
    h('div', { class: 'riga-t' }, h('h2', {}, ic('users-three'), 'Contatti raccolti'), h('button', { class: 'quieto tondo-b', type: 'button', 'aria-label': 'Chiudi', onclick: chiudi }, ic('x'))),
    h('p', { class: 'piccolo' }, 'Restano solo su questo tablet. Mandateli a Marco la sera stessa, poi toglieteli.'),
    lista,
    CONTATTI.length > 1 ? h('div', { class: 'azioni', style: { marginTop: '10px' } }, h('button', { class: 'quieto', type: 'button', onclick: () => copia(CONTATTI.map(testoContatto).join('\n\n')) }, ic('copy'), 'Copia tutti')) : null))
  document.body.append(velo)
}
async function copia (t) { try { await navigator.clipboard.writeText(t); avviso('Copiato.') } catch { avviso('Non riesco a copiare da qui: usate WhatsApp o mail.') } }

// ---------- la pagina ----------
const PAGINE = { inizio: pInizio, domande: pDomande, ia: pIA, collegamenti: pCollegamenti, automazioni: pAutomazioni, adesso: pAdesso, fine: pFine }
function disegna () {
  let t = tappa()
  if (!S.settore && t !== 'inizio') { t = 'inizio'; history.replaceState(null, '', '#inizio') }
  const k = TAPPE.findIndex(x => x.id === t)
  const testata = h('header', { class: 'testata card' },
    h('div', { class: 'marchio-r' }, h('div', { class: 'logo' }, h('span', {}, 'M')), h('div', {}, h('b', {}, 'Mirion'), h('small', { 'data-att': '' }, S.settore ? nomeAtt() : 'Il giro delle funzioni'))),
    h('nav', { class: 'tappe', 'aria-label': 'Le tappe' }, TAPPE.map((x, i) => h('a', { href: '#' + x.id, class: 'tappa' + (i < k ? ' fatta' : ''), 'aria-current': i === k ? 'step' : null, 'aria-disabled': !S.settore && i > 0 ? 'true' : null, onclick: e => { if (!S.settore && i > 0) { e.preventDefault(); avviso('Prima scegliete il vostro lavoro.') } } }, h('span', { class: 'n' }, String(i + 1)), h('span', { class: 'nome' }, x.nome)))),
    h('button', { class: 'quieto', type: 'button', 'aria-pressed': String(S.copione), title: S.copione ? 'Nascondi il copione (quando passate il tablet al cliente)' : 'Mostra il copione', onclick: () => { S.copione = !S.copione; salva(); disegna() } }, ic(S.copione ? 'eye-slash' : 'copione'), S.copione ? 'Nascondi copione' : 'Copione'))
  const pagina = h('main', { class: 'pagina card', 'aria-live': 'polite' }, PAGINE[t]())
  document.getElementById('radice').replaceChildren(h('div', { class: 'giro' }, testata, h('div', { class: 'corpo' }, pagina)))
  aggiornaCopione()
  document.querySelector('.tappa[aria-current]')?.scrollIntoView({ block: 'nearest', inline: 'center' })
  scrollTo({ top: 0 })
}
addEventListener('hashchange', () => { modifica = false; disegna() })
disegna()
