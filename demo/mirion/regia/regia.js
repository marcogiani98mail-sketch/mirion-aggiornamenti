// La regia nuova di Mirion (ricostruzione, 30-11-2026; Marco: «mirion serve per gestire le cose che creo per gli altri… è il mio
// gestionale per i gestionali», «quindi la voglio pulita»). Solo l'essenziale: una scheda per parte della regia. Le parti non
// ancora rifatte portano alla stanza della Mirion di oggi, che resta accesa finché la nuova non fa le stesse cose.
import { creaPannello, riassunto } from '../kit/pannello.js'
import { pannelloAlpha } from '../kit/adattatori/alpha.js'
import { RUOLI, PERSONE_DI_PARTENZA } from '../kit/ruoli.js'
import { schedaApi } from './api.js'
import { TEMI, TUO_DI_PARTENZA, applica, calcolaTema, leggiScelta, salvaScelta, coloreDaTonalita, tonalitaDi, icona } from '../kit/temi.js'

const SCHEDE = [
  { id: 'prodotti', nome: 'Prodotti', icona: 'prodotti' },
  { id: 'persone', nome: 'Persone e accessi', icona: 'persone', vecchia: '../index.html#alpha' },
  { id: 'numeri', nome: 'Numeri e costi', icona: 'numeri', vecchia: '../index.html#claude' },
  { id: 'api', nome: 'API e uso', icona: 'api' },
  { id: 'versioni', nome: 'Versioni', icona: 'versioni', vecchia: '../index.html#impostazioni' },
  { id: 'anteprime', nome: 'Anteprime', icona: 'anteprime' },
  { id: 'prove', nome: 'Prove e demo', icona: 'prove', vecchia: '../index.html#prove' },
  { id: 'squadra', nome: 'Squadra', icona: 'squadra', vecchia: '../index.html#scrivania?sezione=squadra' },
  { id: 'flussi', nome: 'Flussi', icona: 'flussi', vecchia: '../index.html#flussi' },
  { id: 'lavoro', nome: 'Banco di lavoro', icona: 'lavoro', vecchia: '../index.html#task' }
]

// I prodotti di oggi. Ognuno, quando avrà il suo adattatore, manda il suo pannello; finché no, la carta lo dice e porta alla stanza di oggi.
// Le tre fasi di ogni prodotto: in sviluppo lo vedono solo Marco e Sava (anteprime delle PR e prove con dati inventati); in beta lo
// usano tester e clienti beta con dati veri (Alpha è il prodotto dei clienti beta); pubblico quando si vende a tutti.
const FASI = { sviluppo: 'Solo Marco e Sava: anteprime e prove con dati inventati', beta: 'Tester e clienti beta, con dati veri', pubblico: 'In vendita a tutti' }
const ANTEPRIME = 'https://marcogiani98mail-sketch.github.io/mirion-aggiornamenti/anteprima/'
const PROVE = 'https://marcogiani98mail-sketch.github.io/mirion-aggiornamenti/demo/'
const PRODOTTI = [
  { id: 'alpha', nome: 'Mirion Alpha', fase: 'beta', leggi: leggiAlpha, vecchia: '../index.html#alpha' },
  { id: 'fit', nome: 'Mirion Fit', fase: 'beta', vecchia: '../index.html#clienti', prova: PROVE },
  { id: 'trainer', nome: 'Mirion Trainer', fase: 'beta', vecchia: '../index.html#clienti', prova: PROVE },
  { id: 'uno-case', nome: 'Uno Case', fase: 'sviluppo', prova: 'https://marcogiani98mail-sketch.github.io/mirion-aggiornamenti/demo/uno-case/' }
]

const $ = s => document.querySelector(s)
const el = (tag, attr = {}, ...figli) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(attr)) e.setAttribute(k, v); e.append(...figli.filter(f => f != null)); return e }
// le icone del kit arrivano come SVG in linea: qui diventano elementi
const ic = (nome, classe) => { const t = document.createElement('template'); t.innerHTML = icona(nome, classe ? { classe: 'ic ' + classe } : {}); return t.content.firstChild }
const leggiSalvato = k => { try { return localStorage.getItem(k) } catch { return null } }

// Alpha: lo stesso accesso della casella «Alpha» della Mirion di oggi (app/js/alpha.js), che resta chi entra e ne tiene la chiave.
async function leggiAlpha () {
  const token = leggiSalvato('mirion-alpha:token')
  if (!token) return { manca: 'Entra prima nella casella Alpha della Mirion di oggi: la regia usa lo stesso accesso.' }
  let api = leggiSalvato('mirion-alpha:api')
  if (!api) { const r = await fetch('https://marcogiani98mail-sketch.github.io/mirion-aggiornamenti/alpha/config.json?t=' + Date.now(), { cache: 'no-store' }); api = r.ok ? (await r.json()).api : null }
  if (!api) return { pannello: pannelloAlpha(null) }
  const r = await fetch(api + '/admin/clienti', { headers: { authorization: 'Bearer ' + token } })
  if (r.status === 401) return { manca: 'L\'accesso ad Alpha è scaduto: rientra dalla casella Alpha della Mirion di oggi.' }
  const admin = r.ok ? await r.json() : null
  return { pannello: pannelloAlpha(admin), admin }
}

function cartaProdotto (p, { pannello, manca } = {}) {
  const pan = pannello ?? creaPannello({ prodotto: p.id, nome: p.nome, prova: p.prova ? { link: p.prova } : null })
  const n = v => (v == null ? '—' : String(v))
  const tasti = el('div', { class: 'tasti' })
  if (pan.prova) tasti.append(el('a', { href: pan.prova.link, target: '_blank', rel: 'noopener' }, ic('prove'), 'Provalo'))
  if (p.vecchia) tasti.append(el('a', { href: p.vecchia }, ic('apri'), 'Apri nella Mirion di oggi'))
  const eventi = pan.eventi.length ? el('ul', { class: 'eventi' }, ...pan.eventi.slice(0, 4).map(e => el('li', {}, e.testo))) : null
  return el('article', { class: 'carta' },
    el('h2', {}, el('span', { class: 'punto' + (pan.stato.acceso ? ' acceso' : '') }), pan.nome, p.fase ? el('span', { class: 'fase ' + p.fase, title: FASI[p.fase] }, p.fase === 'sviluppo' ? 'in sviluppo' : p.fase) : null),
    el('p', { class: 'riga' }, manca ?? (pannello ? riassunto(pan) : 'Il pannello di questo prodotto non è ancora collegato.')),
    el('div', { class: 'numeri' },
      el('div', {}, el('b', {}, n(pan.persone.attivi)), el('span', {}, 'attivi')),
      el('div', {}, el('b', {}, n(pan.persone.inAttesa)), el('span', {}, 'in attesa')),
      el('div', {}, el('b', {}, pan.costi.totale == null ? '—' : pan.costi.totale.toFixed(2).replace('.', ',')), el('span', {}, '€ nel mese'))),
    eventi, tasti)
}

async function prodotti (pagina) {
  pagina.append(el('h1', {}, 'Prodotti'), el('p', { class: 'guida' }, 'Come stanno le cose che hai creato per gli altri. Ogni prodotto passa da tre fasi: in sviluppo (lo vedete solo tu e Sava, nelle Anteprime e nelle Prove), beta (tester e clienti beta, con dati veri), pubblico.'))
  const griglia = el('div', { class: 'griglia' }); pagina.append(griglia)
  for (const p of PRODOTTI) {
    const posto = el('div'); griglia.append(posto)
    const r = p.leggi ? await p.leggi().catch(e => ({ manca: 'Non riesco a leggerlo: ' + e.message })) : {}
    posto.replaceWith(cartaProdotto(p, r))
  }
}

// ── le altre schede: leggono quello che il server di Mirion dà già; i gesti completi restano nella stanza di oggi ──
const mirion = async p => { const r = await fetch('/api/' + p); const d = await r.json(); if (!r.ok || d?.errore) throw new Error(d?.errore || 'non risponde'); return d }
const titolo = (pagina, s, guida) => pagina.append(el('h1', {}, s.nome), el('p', { class: 'guida' }, guida))
const carta = (nome, ...figli) => el('article', { class: 'carta' }, el('h2', {}, nome), ...figli)
const vuoto = t => el('p', { class: 'vuoto' }, t)
const lista = (voci, max = 8) => voci.length ? el('ul', { class: 'eventi' }, ...voci.slice(0, max).map(v => el('li', {}, v))) : null
const quando = q => q ? new Date(q).toLocaleDateString('it-IT', { day: 'numeric', month: 'short' }) : ''
const usd = v => '$' + (v ?? 0).toFixed(2).replace('.', ',') // Claude conta in dollari, come la stanza Claude
const tastoVecchia = s => el('div', { class: 'tasti' }, el('a', { href: s.vecchia }, ic('apri'), 'Apri nella Mirion di oggi'))
const prova = async (f, posto) => { try { await f() } catch (e) { posto.append(vuoto('Non riesco a leggerlo: ' + e.message)) } }

const PARTI = {
  async api (pagina, s) {
    titolo(pagina, s, 'Le API collegate: se funzionano adesso e quanto si usano, giorno per giorno. Le chiavi non si vedono mai, solo sì o no.')
    await schedaApi(pagina, { el, carta, vuoto, mirion })
  },
  async persone (pagina, s) {
    titolo(pagina, s, 'Chi entra e con quali accessi. Sava lavora con te su tutto; tester e clienti entrano solo nel loro prodotto; le opportunità sono contatti da seguire.')
    const g = el('div', { class: 'griglia' }); pagina.append(g, tastoVecchia(s))
    g.append(carta('In Mirion', lista(PERSONE_DI_PARTENZA.map(p => `${p.nome}: ${RUOLI[p.ruolo].nome}${p.prodotti ? ' (' + p.prodotti.join(', ') + ')' : ''}`))))
    const a = await leggiAlpha().catch(() => ({}))
    const cl = a.admin?.clienti ?? []
    g.append(carta('Clienti di Mirion Alpha', cl.length ? lista(cl.map(c => `${c.nome}${c.azienda ? ' · ' + c.azienda : ''}: ${c.stato}`), 12) : vuoto(a.manca ?? 'Nessun cliente.')))
    g.append(carta('Tester e opportunità', vuoto('Arrivano qui con la scheda contatto: da un contatto si passa a tester o cliente senza rifare nulla.')))
  },
  async numeri (pagina, s) {
    titolo(pagina, s, 'Quanto costano Mirion e i prodotti questo mese. Si guardano i numeri veri, niente stime inventate.')
    const g = el('div', { class: 'griglia' }); pagina.append(g, tastoVecchia(s))
    await prova(async () => {
      const c = await mirion('claude')
      g.append(carta('Claude nella tua Mirion', el('div', { class: 'numeri' },
        el('div', {}, el('b', {}, usd(c.mese?.costo)), el('span', {}, 'nel mese')),
        el('div', {}, el('b', {}, usd(c.stimaFineMese)), el('span', {}, 'a fine mese')),
        el('div', {}, el('b', {}, usd(c.tetto)), el('span', {}, 'tetto'))),
        lista((c.perFunzione ?? []).map(f => `${f.nome ?? f.funzione ?? f.id}: ${usd(f.costo)}`))))
    }, g)
    const a = await leggiAlpha().catch(() => ({}))
    g.append(carta('Mirion Alpha', a.pannello ? el('p', { class: 'riga' }, riassunto(a.pannello)) : vuoto(a.manca ?? '—')))
  },
  async versioni (pagina, s) {
    titolo(pagina, s, 'Cosa gira e dove. Si pubblica solo quando lo dici tu.')
    const g = el('div', { class: 'griglia' }); pagina.append(g, tastoVecchia(s))
    await prova(async () => {
      const v = await mirion('aggiornamenti')
      g.append(carta('Mirion ' + v.versione, el('p', { class: 'riga' }, v.nuova ? `C'è la ${v.ultima} da installare` : 'È l\'ultima versione'), lista(String(v.note ?? '').split(/\\n|\n/).filter(Boolean))))
      const p = await mirion('programmi')
      g.append(carta('Dove girano i programmi', lista(p.programmi.map(x => `${x.nome}${x.versione ? ' ' + x.versione : ''}: ${x.stato} · ${x.dove.map(d => d.testo).join(', ')}`), 12)))
    }, g)
  },
  async anteprime (pagina, s) {
    titolo(pagina, s, 'Ogni modifica di Mirion si vede qui prima di pubblicarla: una pagina per PR, con i dati di esempio.')
    const g = el('div', { class: 'griglia' }); pagina.append(g)
    await prova(async () => {
      const r = await fetch('https://api.github.com/repos/marcogiani98mail-sketch/mirion-aggiornamenti/contents/anteprima?ref=anteprime')
      if (!r.ok) throw new Error('GitHub non risponde (' + r.status + ')')
      const cartelle = (await r.json()).filter(x => x.type === 'dir').map(x => x.name)
        .sort((a, b) => (b === 'main') - (a === 'main') || Number(b.slice(3)) - Number(a.slice(3)))
      if (!cartelle.length) return g.append(carta('Anteprime', vuoto('Nessuna anteprima aperta.')))
      for (const c of cartelle) {
        const pr = c.startsWith('pr-') ? c.slice(3) : null
        g.append(carta(pr ? 'PR #' + pr : 'Mirion di main', el('div', { class: 'tasti' },
          el('a', { href: `${ANTEPRIME}${c}/`, target: '_blank', rel: 'noopener' }, 'Apri l\'anteprima'),
          Number(pr) >= 235 ? el('a', { href: `${ANTEPRIME}${c}/regia/index.html`, target: '_blank', rel: 'noopener' }, 'La regia') : null,
          pr ? el('a', { href: 'https://github.com/marcogiani98mail-sketch/mirion-codice/pull/' + pr, target: '_blank', rel: 'noopener' }, 'La PR') : null)))
      }
    }, g)
  },
  async prove (pagina, s) {
    titolo(pagina, s, 'Ogni prodotto con dati inventati, per provarlo o mostrarlo senza toccare i dati veri.')
    const D = 'https://marcogiani98mail-sketch.github.io/mirion-aggiornamenti/demo/'
    const g = el('div', { class: 'griglia' }); pagina.append(g)
    for (const [nome, link, cosa] of [['Demo del tablet', D, 'Fit, Trainer e Mirion con dati inventati'], ['Mirion Alpha in prova', D + 'alpha/', 'la web app dei clienti, senza server'], ['Uno Case', D + 'uno-case/', 'il gestionale immobiliare con la guida e le scelte V/X']])
      g.append(carta(nome, el('p', { class: 'riga' }, cosa), el('div', { class: 'tasti' }, el('a', { href: link, target: '_blank', rel: 'noopener' }, 'Apri'))))
    g.append(carta('Le prove dentro Mirion', el('p', { class: 'riga' }, 'Mirion Fit e Trainer accanto, con dati inventati'), tastoVecchia(s)))
  },
  async squadra (pagina, s) {
    titolo(pagina, s, 'Il lavoro con Sava e con chi entrerà: chi ha fatto cosa, le task chiuse e quelle nuove.')
    const g = el('div', { class: 'griglia' }); pagina.append(g, tastoVecchia(s))
    await prova(async () => {
      const sq = await mirion('squadra')
      if (!sq.attiva) return g.append(carta('Squadra', vuoto('Nessuna area di gruppo aperta su questo computer.')))
      const n = await mirion('squadra/novita?tutte=1')
      g.append(carta('Le ultime della squadra', n.novita.length ? lista(n.novita.map(c => `${quando(c.quando)} · ${c.persona ?? c.autore}: ${c.titolo}${c.chiuse.length ? ' (' + c.chiuse.length + ' chiuse)' : ''}`), 10) : vuoto('Niente di nuovo.')))
    }, g)
  },
  async flussi (pagina, s) {
    titolo(pagina, s, 'I lavori in corso, passo per passo, e la mappa di come è fatto tutto.')
    const g = el('div', { class: 'griglia' }); pagina.append(g, tastoVecchia(s))
    await prova(async () => {
      const f = await mirion('flussi')
      if (!f.length) g.append(carta('Lavori', vuoto('Nessun lavoro in corso.')))
      for (const x of f) {
        const fatti = x.passi.filter(p => p.stato === 'fatto').length, ora = x.passi.find(p => p.stato === 'in corso')
        g.append(carta(x.titolo, el('p', { class: 'riga' }, x.richiesta),
          el('div', { class: 'barra' }, el('span', { style: `width:${x.passi.length ? Math.round(fatti / x.passi.length * 100) : 0}%` })),
          el('p', { class: 'riga' }, `${fatti} passi fatti su ${x.passi.length}${ora ? ' · ora: ' + ora.titolo : ''}`)))
      }
      const m = await mirion('flussi/mappa').catch(() => null)
      if (m) g.append(carta('La mappa', el('p', { class: 'riga' }, `${m.nodi.length} schede in ${m.corsie.length} corsie, aggiornata il ${quando(m.aggiornato)}`),
        m.primo ? el('p', { class: 'riga' }, m.primo.testo) : null, lista((m.domande ?? []).map(d => 'Da decidere: ' + d.testo))))
    }, g)
  },
  async lavoro (pagina, s) {
    titolo(pagina, s, 'Quello che serve a te per costruire: le task del Cervello e le notifiche.')
    const g = el('div', { class: 'griglia' }); pagina.append(g, tastoVecchia(s))
    await prova(async () => {
      const t = await mirion('task')
      g.append(carta('Scadute', el('p', { class: 'riga' }, `${t.scadute.length} da recuperare`), lista(t.scadute.map(x => `${quando(x.data)} · ${x.testo}`))))
      g.append(carta('Da fare', el('p', { class: 'riga' }, `${t.dafare.length} in lista`), lista(t.dafare.map(x => x.testo))))
      const n = await mirion('notifiche')
      g.append(carta('Notifiche', el('p', { class: 'riga' }, `${n.nonLette} da leggere`), lista(n.voci.map(v => v.testo ?? v.titolo ?? ''))))
    }, g)
  }
}

function vai () {
  const id = location.hash.slice(1) || 'prodotti', s = SCHEDE.find(x => x.id === id) ?? SCHEDE[0]
  $('#schede').replaceChildren(...SCHEDE.map(x => el('a', { href: '#' + x.id, ...(x === s ? { 'aria-current': 'page' } : {}) }, ic(x.icona), x.nome)))
  const pagina = $('#pagina'); pagina.replaceChildren()
  if (s.id === 'prodotti') prodotti(pagina); else PARTI[s.id](pagina, s)
}
// ── il tema: un chip in alto a destra, la tendina scende da lì (4 proposte + «La tua» con la barra delle tonalità) ──
let SCELTA = leggiScelta()
function selettoreTema (aperta = false) {
  const posto = $('#tema'), t = calcolaTema(SCELTA)
  const campione = tema => el('span', { class: 'campione', style: `background: linear-gradient(135deg, ${tema.variabili['--accento']}, ${tema.variabili['--accento-2']})` })
  const chip = el('button', { class: 'chip', type: 'button', 'aria-haspopup': 'menu', 'aria-expanded': 'false', 'aria-label': 'Colori: ' + t.nome },
    campione(t), el('span', { class: 'nome-tema' }, t.nome), ic('giu', 'giu'))
  const tendina = el('div', { class: 'tendina destra', role: 'menu', hidden: '' }, el('p', { class: 'sopra' }, 'Colori'))
  const scegli = scelta => { SCELTA = salvaScelta(scelta); applica(SCELTA); selettoreTema(); $('#tema .chip').focus() }
  for (const id of Object.keys(TEMI)) {
    const voce = el('button', { class: 'voce', type: 'button', role: 'menuitemradio', 'aria-checked': String(t.tema === id) }, campione(calcolaTema(id)), TEMI[id].nome, ic('spunta', 'spunta'))
    voce.onclick = () => scegli(id); tendina.append(voce)
  }
  const tuo = SCELTA.colore ?? TUO_DI_PARTENZA
  const voceTua = el('button', { class: 'voce', type: 'button', role: 'menuitemradio', 'aria-checked': String(t.tema === 'tuo') }, campione(calcolaTema({ tema: 'tuo', colore: tuo })), 'La tua', ic('spunta', 'spunta'))
  voceTua.onclick = () => scegli({ tema: 'tuo', colore: tuo })
  const barra = el('input', { class: 'tonalita', type: 'range', min: '0', max: '360', value: String(tonalitaDi(tuo)), 'aria-label': 'La tua tonalità', style: '--pollice: ' + tuo })
  barra.oninput = () => { barra.style.setProperty('--pollice', coloreDaTonalita(barra.value)); SCELTA = salvaScelta({ tema: 'tuo', colore: coloreDaTonalita(barra.value) }); applica(SCELTA); voceTua.setAttribute('aria-checked', 'true'); tendina.querySelectorAll('.voce').forEach(v => v !== voceTua && v.setAttribute('aria-checked', 'false')) }
  barra.onchange = () => selettoreTema(true) // ridisegna i campioni e lascia la tendina aperta
  tendina.append(voceTua, barra)
  const apri = si => { chip.setAttribute('aria-expanded', String(si)); tendina.hidden = !si }
  chip.onclick = () => apri(tendina.hidden)
  posto.replaceChildren(chip, tendina)
  apri(aperta); chiudiTema = fuoco => { if (!tendina.hidden) { apri(false); if (fuoco) chip.focus() } }
}
let chiudiTema = () => {}
addEventListener('click', e => { if (!e.target.closest('#tema')) chiudiTema() })
addEventListener('keydown', e => { if (e.key === 'Escape') chiudiTema(true) })

applica(SCELTA)
selettoreTema()
addEventListener('hashchange', vai)
vai()
