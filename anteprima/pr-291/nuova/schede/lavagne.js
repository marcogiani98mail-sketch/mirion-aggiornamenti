// La scheda «Lavagne»: i disegni di Excalidraw che stanno nel Cervello, in Lavagne/<nome>.excalidraw (nuova/server/lavagne.mjs).
//   - l'elenco, la più nuova per prima: si apre, si rinomina; una lavagna nuova con il suo nome;
//   - aperta, si disegna con Excalidraw (servito dal server nuovo, /vendor/…) e si salva con «Salva» (o Ctrl+S). Il server
//     controlla che il file non sia cambiato da quando l'hai aperto: se è cambiato non scrive e lo dice, e il disegno di qui resta;
//   - sul telefono si apre da guardare; «Modifica» la rende disegnabile;
//   - i colori di Excalidraw seguono il tema del kit (chiaro o scuro dal fondo, l'accento del tema).
// Se si cambia scheda con modifiche non salvate, il disegno resta qui e si ritrova tornando su «Lavagne».
import { CHIAVE_PERSONA, chiedi, el, ic, titolo, vuoto, giorno, conferma, tastoElimina } from './comune.js'

const LIBRERIE = ['../vendor/react/react.production.min.js', '../vendor/react-dom/react-dom.production.min.js', '../vendor/excalidraw/excalidraw.production.min.js']
const telefono = () => globalThis.matchMedia?.('(max-width: 760px)').matches ?? false
const ora = d => new Date(d).toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' })

// la lavagna aperta resta qui anche se si cambia scheda: nome, versione letta dal server, l'ultimo disegno, se ci sono modifiche
let aperta = null
let caricate = null

// le librerie si caricano una volta sola, solo quando si apre una lavagna (sono grandi)
function caricaLibrerie () {
  if (globalThis.ExcalidrawLib) return Promise.resolve(globalThis.ExcalidrawLib)
  if (caricate) return caricate
  globalThis.EXCALIDRAW_ASSET_PATH = '../vendor/excalidraw/'
  caricate = LIBRERIE.reduce((prima, src) => prima.then(() => new Promise((ok, no) => {
    const s = document.createElement('script')
    s.src = src
    s.onload = ok
    s.onerror = () => no(new Error('L\'editor delle lavagne non si è caricato: riprova.'))
    document.head.append(s)
  })), Promise.resolve()).then(() => {
    if (!globalThis.ExcalidrawLib) throw new Error('L\'editor delle lavagne non si è caricato: riprova.')
    return globalThis.ExcalidrawLib
  })
  caricate.catch(() => { caricate = null })
  return caricate
}

// chiedi() con lo stato della risposta: serve per riconoscere il conflitto (409)
async function manda (percorso, corpo) {
  let persona = ''
  try { persona = localStorage.getItem(CHIAVE_PERSONA) || '' } catch { /* senza memoria */ }
  const headers = { 'content-type': 'application/json', ...(persona ? { 'x-mirion-persona': persona } : {}) }
  const r = await fetch(percorso, { method: 'POST', headers, body: JSON.stringify(corpo) })
  let dati = {}
  try { dati = await r.json() } catch { /* risposta vuota */ }
  if (!r.ok) throw Object.assign(new Error(dati.errore || 'Il server non ha risposto bene.'), { stato: r.status })
  return dati
}

// il tema del kit per Excalidraw: scuro se il fondo è scuro
function temaKit () {
  const fondo = getComputedStyle(document.documentElement).getPropertyValue('--fondo').trim()
  const m = fondo.match(/^#([0-9a-f]{6})$/i)
  if (!m) return 'dark'
  const n = parseInt(m[1], 16)
  const lum = (0.2126 * (n >> 16) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255)) / 255
  return lum < 0.5 ? 'dark' : 'light'
}

export async function apri (main) {
  titolo(main, 'Lavagne', 'lavagne', 'I disegni di Excalidraw nel Cervello, nella cartella Lavagne. Si salva solo se il file non è cambiato da quando l\'hai aperto.')
  const box = el('div', { class: 'lavagne' })
  main.append(box)
  if (aperta) return editor(box)
  return elenco(box)
}

// ── l'elenco ─────────────────────────────────────────────────────────────────────────────────────────────────────────────────
async function elenco (box, messaggio) {
  const nome = el('input', { class: 'campo', type: 'text', name: 'nome', placeholder: 'Il nome della lavagna nuova', 'aria-label': 'Nome della lavagna nuova', maxlength: '80', autocomplete: 'off' })
  const errore = el('p', { class: 'errore', role: 'alert' })
  const crea = el('button', { class: 'tasto', type: 'submit' }, 'Lavagna nuova')
  const modulo = el('form', { class: 'lavagna-nuova', autocomplete: 'off' }, nome, crea)
  const lista = el('div', { class: 'lavagne-lista' }, vuoto('Carico…'))
  box.replaceChildren(modulo, errore, messaggio ? el('p', { class: 'nota' }, messaggio) : '', lista)

  modulo.addEventListener('submit', async e => {
    e.preventDefault()
    errore.textContent = ''
    crea.disabled = true
    try {
      const r = await manda('/api/lavagne/nuova', { nome: nome.value })
      await apriLavagna(box, r.nome)
    } catch (err) { errore.textContent = err.message; crea.disabled = false }
  })

  try {
    const { lavagne } = await chiedi('/api/lavagne')
    if (!lavagne.length) { lista.replaceChildren(vuoto('Nel Cervello non ci sono ancora lavagne: dagli un nome e creane una.')); return }
    lista.replaceChildren(...lavagne.map(l => voce(box, l)))
  } catch (e) { lista.replaceChildren(vuoto(e.message)) }
}

function voce (box, l) {
  const c = el('article', { class: 'carta lavagna-voce' })
  const mostra = () => {
    const apriB = el('button', { class: 'tasto', type: 'button' }, 'Apri')
    const rinominaB = el('button', { class: 'tasto quieto', type: 'button' }, 'Rinomina')
    apriB.onclick = e => { e.stopPropagation(); apriLavagna(box, l.nome) }
    rinominaB.onclick = e => { e.stopPropagation(); rinomina() }
    const eliminaB = tastoElimina(`Eliminare la lavagna «${l.nome}»? Va nel cestino (Lavagne/.cestino): da lì si può riprendere.`, async () => {
      try { await manda('/api/lavagne/elimina', { nome: l.nome }); await elenco(box, `«${l.nome}» è nel cestino (Lavagne/.cestino).`) } catch (err) { await elenco(box, err.message) }
    })
    // tutta la carta si tocca per aprirla
    c.classList.add('si-tocca'); c.tabIndex = 0
    c.onclick = () => apriLavagna(box, l.nome)
    c.onkeydown = e => { if (e.key === 'Enter' && e.target === c) apriLavagna(box, l.nome) }
    c.replaceChildren(
      el('h2', {}, ic('lavagne'), el('span', { class: 'lavagna-nome' }, l.nome)),
      el('p', { class: 'dove' }, `Cambiata ${giorno(l.modificata)} alle ${ora(l.modificata)} · ${Math.max(1, Math.round(l.grande / 1024))} kB`),
      el('div', { class: 'tasti' }, apriB, rinominaB, eliminaB))
  }
  const rinomina = () => {
    const campo = el('input', { class: 'campo', type: 'text', value: l.nome, maxlength: '80', 'aria-label': `Nuovo nome di «${l.nome}»`, autocomplete: 'off' })
    const errore = el('p', { class: 'errore', role: 'alert' })
    const annulla = el('button', { class: 'tasto quieto', type: 'button' }, 'Annulla')
    annulla.onclick = mostra
    const modulo = el('form', { class: 'modulo', autocomplete: 'off' }, campo, errore, el('div', { class: 'tasti' }, el('button', { class: 'tasto', type: 'submit' }, 'Cambia il nome'), annulla))
    modulo.addEventListener('submit', async e => {
      e.preventDefault()
      errore.textContent = ''
      try {
        const r = await manda('/api/lavagne/rinomina', { nome: l.nome, nuovo: campo.value })
        if (aperta?.nome === l.nome) aperta.nome = r.nome
        await elenco(box, `«${l.nome}» ora si chiama «${r.nome}».`)
      } catch (err) { errore.textContent = err.message }
    })
    c.onclick = null; c.classList.remove('si-tocca')
    c.replaceChildren(el('h2', {}, ic('lavagne'), el('span', { class: 'lavagna-nome' }, l.nome)), modulo)
    campo.focus()
    campo.select()
  }
  mostra()
  return c
}

async function apriLavagna (box, nome) {
  box.replaceChildren(vuoto('Apro la lavagna…'))
  try {
    const r = await chiedi('/api/lavagne/una?nome=' + encodeURIComponent(nome))
    aperta = { nome: r.nome, versione: r.versione, modificata: r.modificata, scena: r.scena, sporca: false, salvataAlle: null }
    await editor(box)
  } catch (e) { await elenco(box, `Non apro «${nome}»: ${e.message}`) }
}

// ── l'editor ─────────────────────────────────────────────────────────────────────────────────────────────────────────────────
async function editor (box) {
  let X
  box.replaceChildren(vuoto('Carico l\'editor…'))
  try { X = await caricaLibrerie() } catch (e) {
    const torna = el('button', { class: 'tasto quieto', type: 'button' }, 'Le lavagne')
    torna.onclick = () => { aperta = null; elenco(box) }
    box.replaceChildren(el('p', { class: 'errore' }, e.message), el('div', { class: 'tasti' }, torna))
    return
  }
  const lav = aperta
  let api = null
  let guarda = telefono()
  let tema = temaKit()
  let base = X.getSceneVersion(lav.scena.elements ?? [])
  if (lav.sporca) base = -1

  const stato = el('span', { class: 'lavagna-stato', role: 'status', 'aria-live': 'polite' })
  const avviso = el('div', { class: 'lavagna-avviso' })
  const indietro = el('button', { class: 'tasto quieto', type: 'button', title: 'Torna all\'elenco delle lavagne' }, ic('freccia', 'indietro'), 'Le lavagne')
  const modo = el('button', { class: 'tasto quieto', type: 'button', 'aria-pressed': 'false' })
  const salvaB = el('button', { class: 'tasto', type: 'button' }, 'Salva')
  const nome = el('h2', { class: 'lavagna-nome' }, lav.nome)
  const tela = el('div', { class: 'lavagna-tela' })
  box.replaceChildren(el('div', { class: 'lavagna-barra' }, indietro, nome, stato, el('span', { class: 'spazio' }), modo, salvaB), avviso, tela)

  const scriviStato = () => {
    stato.textContent = lav.sporca ? 'Modifiche non salvate' : lav.salvataAlle ? `Salvata alle ${lav.salvataAlle}` : 'Come sul disco'
    stato.dataset.sporca = String(lav.sporca)
  }
  const scriviModo = () => {
    modo.replaceChildren(guarda ? 'Modifica' : 'Solo guardare')
    modo.setAttribute('aria-pressed', String(!guarda))
    modo.title = guarda ? 'Disegna su questa lavagna' : 'Blocca la lavagna: si guarda e si sposta, senza cambiarla'
  }

  const radice = globalThis.ReactDOM.createRoot(tela)
  const scena = lav.scena
  const iniziali = {
    elements: scena.elements ?? [],
    files: scena.files ?? {},
    appState: { ...(scena.appState ?? {}), collaborators: new Map() },
    scrollToContent: true
  }
  const disegna = () => radice.render(globalThis.React.createElement(X.Excalidraw, {
    initialData: iniziali,
    theme: tema,
    langCode: 'it-IT',
    viewModeEnabled: guarda,
    excalidrawAPI: a => { api = a },
    onChange: (elementi, appState, files) => {
      // l'ultimo disegno resta qui: se si cambia scheda e si torna, si ritrova
      lav.scena = { ...lav.scena, elements: elementi, appState: { ...appState, collaborators: undefined }, files }
      const sporca = X.getSceneVersion(elementi) !== base
      if (sporca !== lav.sporca) { lav.sporca = sporca; scriviStato() }
    },
    UIOptions: { canvasActions: { loadScene: false, saveToActiveFile: false, toggleTheme: false, export: { saveFileToDisk: true } } }
  }))

  // il tema del kit cambia → Excalidraw cambia con lui
  const osserva = new MutationObserver(() => { const t = temaKit(); if (t !== tema) { tema = t; disegna() } })
  osserva.observe(document.documentElement, { attributes: true, attributeFilter: ['style', 'data-tema'] })

  let salvando = false
  const salva = async () => {
    if (!api || salvando) return
    salvando = true
    salvaB.disabled = true
    avviso.replaceChildren()
    const elementi = api.getSceneElements()
    try {
      const testo = X.serializeAsJSON(elementi, api.getAppState(), api.getFiles(), 'local')
      const r = await manda('/api/lavagne/salva', { nome: lav.nome, versione: lav.versione, scena: JSON.parse(testo) })
      lav.versione = r.versione
      lav.salvataAlle = ora(r.modificata)
      base = X.getSceneVersion(elementi)
      lav.sporca = X.getSceneVersion(api.getSceneElements()) !== base
      scriviStato()
    } catch (e) {
      stato.textContent = 'Non salvata'
      stato.dataset.sporca = 'true'
      const ricarica = el('button', { class: 'tasto quieto', type: 'button' }, 'Ricarica dal disco')
      ricarica.onclick = async () => {
        if (lav.sporca && !(await conferma('Ricaricando perdi le modifiche fatte qui. Vuoi ricaricare?', { si: 'Ricarica', pericolo: false }))) return
        chiudi()
        apriLavagna(box, lav.nome)
      }
      avviso.replaceChildren(el('p', { class: 'errore' }, e.message), e.stato === 409 ? el('p', { class: 'dove' }, 'Il disegno di qui non è perso: puoi esportarlo dal menu di Excalidraw, oppure ricaricare la versione del disco.') : '', e.stato === 409 ? el('div', { class: 'tasti' }, ricarica) : '')
    } finally { salvando = false; salvaB.disabled = false }
  }

  const tasti = e => {
    if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === 's') { e.preventDefault(); salva() }
  }
  const primaDiUscire = e => { if (lav.sporca) { e.preventDefault(); e.returnValue = '' } }
  // si esce dalla scheda: l'editor si smonta, la lavagna (con le modifiche) resta in «aperta»
  const altrove = () => { if (location.hash.slice(1) !== 'lavagne') chiudi() }
  function chiudi () {
    osserva.disconnect()
    document.removeEventListener('keydown', tasti)
    removeEventListener('beforeunload', primaDiUscire)
    removeEventListener('hashchange', altrove)
    try { radice.unmount() } catch { /* già smontata */ }
  }
  document.addEventListener('keydown', tasti)
  addEventListener('beforeunload', primaDiUscire)
  addEventListener('hashchange', altrove)

  indietro.onclick = async () => {
    if (lav.sporca && !(await conferma('Ci sono modifiche non salvate: se torni all\'elenco le perdi. Vuoi tornare lo stesso?', { si: 'Torna lo stesso', pericolo: false }))) return
    chiudi()
    aperta = null
    elenco(box)
  }
  modo.onclick = () => { guarda = !guarda; scriviModo(); disegna() }
  salvaB.onclick = salva

  scriviStato()
  scriviModo()
  disegna()
}
