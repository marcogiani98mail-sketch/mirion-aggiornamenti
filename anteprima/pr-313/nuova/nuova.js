// Il guscio della Mirion nuova: le schede a sinistra (in alto sul telefono), il tema del kit, e la prima funzione rifatta,
// «API e uso». Le altre schede rifatte stanno ognuna nel suo file, in schede/ (Prodotti, Persone e accessi, Estensioni,
// Anteprime, Prove e demo). Parla solo con il server nuovo (/api/…) e prende l'aspetto dal kit comune (./kit/…). Le chiavi si
// incollano e partono verso il server: la pagina non le rilegge mai, il server dice solo se ci sono.
import { applica, leggiScelta, salvaScelta, TEMI, icona, calcolaTema, coloreDaTonalita, tonalitaDi, TUO_DI_PARTENZA } from './kit/temi.js'
import { chiedi, esc } from './schede/comune.js'
import * as adesso from './schede/adesso.js'
import * as alpha from './schede/alpha.js'
import * as passaggio from './schede/passaggio.js'
import * as trainer from './schede/trainer.js'
import * as prodotti from './schede/prodotti.js'
import * as persone from './schede/persone.js'
import * as estensioni from './schede/estensioni.js'
import * as anteprime from './schede/anteprime.js'
import * as prove from './schede/prove.js'
import * as numeri from './schede/numeri.js'
import * as versioni from './schede/versioni.js'
import * as cervello from './schede/cervello.js'
import * as lavoro from './schede/lavoro.js'
import * as flussi from './schede/flussi.js'
import * as squadra from './schede/squadra.js'
import * as lavagne from './schede/lavagne.js'
import * as diario from './schede/diario.js'
import * as calendario from './schede/calendario.js'
import * as notizie from './schede/notizie.js'
import * as importa from './schede/importa.js'
import * as bank from './schede/bank.js'
import * as mail from './schede/mail.js'
import * as messaggi from './schede/messaggi.js'
import * as agenda from './schede/agenda.js'
import * as social from './schede/social.js'
import * as turism from './schede/turism.js'
import * as spedizioni from './schede/spedizioni.js'
import * as fatture from './schede/fatture.js'
import * as pagamenti from './schede/pagamenti.js'
import * as imprese from './schede/imprese.js'
import * as firma from './schede/firma.js'
import * as ia from './schede/ia.js'
import { schedeConEstensioni, EVENTO_ESTENSIONI } from './schede/accese.js'

const $ = s => document.querySelector(s)
const numero = n => new Intl.NumberFormat('it-IT').format(n ?? 0)

// ── il tema ──────────────────────────────────────────────────────────────────────────────────────────────────────────────────
let scelta = leggiScelta()
applica(scelta)

function disegnaColori () {
  const su = $('#colori')
  const voci = Object.entries(TEMI).map(([id, t]) => `
    <button class="voce" role="menuitemradio" data-tema="${id}" aria-checked="${scelta.tema === id}">
      <span class="campione" data-campione="${id}"></span>${esc(t.nome)}<span class="spunta">${icona('spunta')}</span>
    </button>`).join('')
  const tua = scelta.tema === 'tuo' ? scelta.colore : TUO_DI_PARTENZA
  su.innerHTML = `
    <button class="chip" id="apriColori" aria-haspopup="menu" aria-expanded="false" aria-controls="tendinaColori">${icona('colori')} Colori ${icona('giu', { classe: 'ic giu' })}</button>
    <div class="tendina destra" id="tendinaColori" role="menu" hidden>
      <p class="sopra">Colori</p>
      ${voci}
      <button class="voce" role="menuitemradio" data-tema="tuo" aria-checked="${scelta.tema === 'tuo'}">
        <span class="campione" data-campione="tuo"></span>La tua<span class="spunta">${icona('spunta')}</span>
      </button>
      <input class="tonalita" type="range" min="0" max="359" value="${tonalitaDi(tua)}" aria-label="Tonalità di «La tua»">
    </div>`
  for (const el of su.querySelectorAll('[data-campione]')) {
    const id = el.dataset.campione
    el.style.background = id === 'tuo' ? calcolaTema({ tema: 'tuo', colore: tua }).variabili['--accento'] : TEMI[id].colori[0]
  }
  const tasto = $('#apriColori'), tendina = $('#tendinaColori')
  const apri = si => { tendina.hidden = !si; tasto.setAttribute('aria-expanded', String(si)) }
  tasto.addEventListener('click', e => { e.stopPropagation(); apri(tendina.hidden) })
  document.addEventListener('click', e => { if (!su.contains(e.target)) apri(false) })
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !tendina.hidden) { apri(false); tasto.focus() } })
  const scegli = s => {
    scelta = salvaScelta(s)
    applica(scelta)
    for (const v of su.querySelectorAll('[data-tema]')) v.setAttribute('aria-checked', String(v.dataset.tema === scelta.tema))
  }
  for (const v of su.querySelectorAll('[data-tema]')) {
    v.addEventListener('click', () => scegli(v.dataset.tema === 'tuo' ? { tema: 'tuo', colore: coloreDaTonalita(su.querySelector('.tonalita').value) } : v.dataset.tema))
  }
  su.querySelector('.tonalita').addEventListener('input', e => {
    const colore = coloreDaTonalita(e.target.value)
    su.querySelector('[data-campione="tuo"]').style.background = calcolaTema({ tema: 'tuo', colore }).variabili['--accento']
    scegli({ tema: 'tuo', colore })
  })
}

// ── le schede ────────────────────────────────────────────────────────────────────────────────────────────────────────────────
// Le schede rifatte hanno «apri»; le altre arrivano nell'ordine scritto in nuova/LEGGIMI.md.
// in cima, sciolte, solo le pagine che servono davvero adesso (Marco, 4-12: «archivia tutte le cose che non abbiamo mai usato e
// fammelo partire con quello che serve realmente ora»); il resto sta chiuso nella cartella «Archivio», niente è cancellato
const SCHEDE = [
  { id: 'adesso', nome: 'Adesso', icona: 'adesso', apri: adesso.apri }, // la prima pagina, come il banner «Adesso» di oggi
  { id: 'clienti', nome: 'Clienti', icona: 'persone', apri: alpha.apri }, // le caselle di Alpha, Pulizie e il lavoro di Sava
  { id: 'calendario', nome: 'Calendario', icona: 'calendario', apri: calendario.apri },
  { id: 'diario', nome: 'Diario', icona: 'diario', apri: diario.apri },
  { id: 'cervello', nome: 'Cervello', icona: 'cervello', apri: cervello.apri },
  { id: 'squadra', nome: 'Con Sava', icona: 'squadra', apri: squadra.apri },
  { id: 'estensioni', nome: 'Estensioni', icona: 'estensioni', apri: estensioni.apri }, // le estensioni accese arrivano subito dopo
  { id: 'api', nome: 'API e uso', icona: 'api', apri: () => apriApi() },
  { id: 'prodotti', nome: 'Prodotti', icona: 'prodotti', apri: prodotti.apri },
  { id: 'trainer', nome: 'Clienti di Trainer', icona: 'trainer', apri: trainer.apri }, // le card dei clienti di Mirion Trainer (Marco, 2-12)
  { id: 'persone', nome: 'Persone e accessi', icona: 'persone', apri: persone.apri },
  { id: 'numeri', nome: 'Numeri e costi', icona: 'numeri', apri: numeri.apri },
  { id: 'versioni', nome: 'Versioni', icona: 'versioni', apri: versioni.apri },
  { id: 'anteprime', nome: 'Anteprime', icona: 'anteprime', apri: anteprime.apri },
  { id: 'prove', nome: 'Prove e demo', icona: 'prove', apri: prove.apri },
  { id: 'flussi', nome: 'Flussi', icona: 'flussi', apri: flussi.apri },
  { id: 'lavoro', nome: 'Banco di lavoro', icona: 'lavoro', apri: lavoro.apri },
  { id: 'notizie', nome: 'Notizie', icona: 'notizie', apri: notizie.apri },
  { id: 'importa', nome: 'Importa', icona: 'importa', apri: importa.apri },
  { id: 'lavagne', nome: 'Lavagne', icona: 'lavagne', apri: lavagne.apri },
  { id: 'passaggio', nome: 'Dalla Mirion di oggi', icona: 'importa', apri: passaggio.apri }
]

// le schede delle estensioni accese: ci sono solo da accese, subito dopo «Estensioni»
const PAGINE_ESTENSIONI = { bank: bank.apri, mail: mail.apri, messaggi: messaggi.apri, agenda: agenda.apri, social: social.apri, fatture: fatture.apri, pagamenti: pagamenti.apri, imprese: imprese.apri, firma: firma.apri, ia: ia.apri, turism: turism.apri, spedizioni: spedizioni.apri }
let accese = new Set()
async function leggiAccese () {
  try { accese = new Set((await chiedi('/api/estensioni')).estensioni.filter(d => d.accesa).map(d => d.id)) } catch { accese = new Set() }
}
const tutteLeSchede = () => schedeConEstensioni(SCHEDE, accese).map(s => s.apri ? s : { ...s, apri: PAGINE_ESTENSIONI[s.id] })
let schedaAttiva = ''

// il menu a cartelle (Marco, 2-12: «mettili in una singola raggruppazione», poi «raggruppa anche le altre sezioni in cartelle in
// modo intelligente»): «Adesso» resta sola in cima, il resto sta in cartelle per argomento che si aprono e si chiudono. Le Mirion
// accese vanno tutte in «Le mie Mirion». Aperte o chiuse lo ricorda la pagina; la cartella della scheda aperta si apre da sola.
// Dal 4-12 (Marco): Adesso, Clienti, Calendario, Diario, Cervello, Con Sava e le estensioni accese che servono (Social) stanno sciolte in
// cima; poi «Impostazioni» e in fondo «Archivio», chiusa, con tutto quello che non si usa. Riaprire una scheda dall'archivio basta
// un clic; un'estensione si spegne o si riaccende dalla scheda Estensioni.
const IN_VISTA = new Set(['social'])
const CARTELLE = [
  { id: 'regia', nome: 'Impostazioni', icona: 'ingranaggio', schede: ['estensioni', 'api', 'versioni', 'persone', 'passaggio'] },
  { id: 'archivio', nome: 'Archivio', icona: 'gruppo', conta: true, schede: id => ['lavoro', 'notizie', 'flussi', 'lavagne', 'importa', 'prodotti', 'trainer', 'prove', 'anteprime', 'numeri'].includes(id) || (Object.hasOwn(PAGINE_ESTENSIONI, id) && !IN_VISTA.has(id)) }
]
const telefono = () => matchMedia('(max-width: 760px)').matches
const dentroCartella = (c, id) => typeof c.schede === 'function' ? c.schede(id) : c.schede.includes(id)
const CHIAVE_CARTELLE = 'mirion-nuova:cartelle-aperte'
let cartelleAperte = (() => { try { return new Set(JSON.parse(localStorage.getItem(CHIAVE_CARTELLE) ?? '[]')) } catch { return new Set() } })()
const salvaCartelle = () => { try { localStorage.setItem(CHIAVE_CARTELLE, JSON.stringify([...cartelleAperte])) } catch { /* vale solo per questa visita */ } }

const voce = (s, attiva) => s.apri
  ? `<a class="scheda" href="#${s.id}" ${s.id === attiva ? 'aria-current="page"' : ''}>${icona(s.icona)}<span class="nome">${esc(s.nome)}</span></a>`
  : `<span class="scheda" aria-disabled="true" title="Da rifare">${icona(s.icona)}<span class="nome">${esc(s.nome)}</span><span class="etichetta">Da rifare</span></span>`

function disegnaSchede (attiva) {
  schedaAttiva = attiva
  const tutte = tutteLeSchede()
  const sciolte = tutte.filter(s => !CARTELLE.some(c => dentroCartella(c, s.id)))
  const cartelle = CARTELLE.map(c => {
    const sue = typeof c.schede === 'function' ? tutte.filter(s => c.schede(s.id)) : c.schede.map(id => tutte.find(s => s.id === id)).filter(Boolean)
    if (!sue.length) return ''
    const dentro = sue.some(s => s.id === attiva)
    // sul telefono la cartella della pagina aperta resta chiusa (si vede il contenuto, non il menu); sul computer resta aperta
    const aperta = cartelleAperte.has(c.id) || (dentro && !telefono())
    const qui = dentro ? sue.find(s => s.id === attiva) : null
    return `
    <div class="gruppo${aperta ? ' aperto' : ''}${dentro ? ' dentro' : ''}" data-cartella="${c.id}">
      <button class="scheda gruppo-testa" type="button" aria-expanded="${aperta}" aria-controls="cartella-${c.id}">${icona(c.icona)}<span class="nome">${esc(c.nome)}${qui ? `<small class="qui"> · ${esc(qui.nome)}</small>` : ''}</span>${c.conta ? `<span class="conta">${sue.length}</span>` : ''}${icona('giu', { classe: 'ic giu' })}</button>
      <div class="gruppo-dentro" id="cartella-${c.id}" role="group" aria-label="${esc(c.nome)}"${aperta ? '' : ' hidden'}>${sue.map(s => voce(s, attiva)).join('')}</div>
    </div>`
  })
  $('#schede').innerHTML = sciolte.map(s => voce(s, attiva)).join('') + cartelle.join('')
  for (const g of $('#schede').querySelectorAll('.gruppo')) {
    g.querySelector('.gruppo-testa').addEventListener('click', () => {
      const d = g.querySelector('.gruppo-dentro'), aperta = d.hidden
      // una cartella aperta alla volta: il menu resta corto e si legge con calma
      if (aperta) {
        cartelleAperte = new Set([g.dataset.cartella])
        for (const altra of $('#schede').querySelectorAll('.gruppo.aperto')) {
          if (altra === g) continue
          altra.classList.remove('aperto'); altra.querySelector('.gruppo-dentro').hidden = true
          altra.querySelector('.gruppo-testa').setAttribute('aria-expanded', 'false')
        }
      } else cartelleAperte.delete(g.dataset.cartella)
      salvaCartelle()
      d.hidden = !aperta
      g.classList.toggle('aperto', aperta)
      g.querySelector('.gruppo-testa').setAttribute('aria-expanded', String(aperta))
      if (aperta) d.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
    })
  }
}

let giro = 0 // se si cambia scheda mentre una sta ancora caricando, quella vecchia non scrive sopra la nuova
async function vai () {
  const id = location.hash.slice(1)
  const scheda = tutteLeSchede().find(s => s.id === id && s.apri) ?? SCHEDE[0]
  if (telefono()) { cartelleAperte = new Set(); salvaCartelle() } // sul telefono, scelta la pagina, il menu si richiude
  disegnaSchede(scheda.id)
  const mio = ++giro
  const main = $('#contenuto')
  if (scheda.id === 'api') return scheda.apri()
  const pagina = document.createElement('div')
  pagina.className = 'pagina'
  main.replaceChildren(pagina)
  try { await scheda.apri(pagina) } catch (e) { if (mio === giro) pagina.append(Object.assign(document.createElement('p'), { className: 'vuoto', textContent: e.message })) }
}

// ── API e uso ────────────────────────────────────────────────────────────────────────────────────────────────────────────────
const STATI = {
  'non-collegato': { testo: 'Non collegato', punto: '', etichetta: '' },
  collegato: { testo: 'Collegato', punto: 'acceso', etichetta: 'bene' },
  'non-risponde': { testo: 'Collegato ma non risponde', punto: 'male', etichetta: 'male' }
}
const quando = iso => iso ? new Date(iso).toLocaleString('it-IT', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : ''

function cartaServizio (s, u) {
  const st = STATI[s.stato] ?? STATI['non-collegato']
  const massimo = Math.max(1, ...u.striscia)
  const barre = u.striscia.map((n, i) => `<span class="${n ? '' : 'zero'}${i === 29 ? ' oggi' : ''}" style="height:${n ? Math.max(6, Math.round(n / massimo * 100)) : 4}%" title="${numero(n)} chiamate"></span>`).join('')
  const errori = u.trenta.errori ? ` · <span class="errori">${numero(u.trenta.errori)} errori</span>` : ''
  const media = u.trenta.chiamate ? ` · media ${numero(Math.round(u.trenta.ms / u.trenta.chiamate))} ms` : ''
  return `
  <article class="carta servizio" data-servizio="${esc(s.id)}">
    <h2><span class="punto ${st.punto}" aria-hidden="true"></span>${esc(s.nome)}<span class="etichetta ${st.etichetta}">${esc(st.testo)}</span></h2>
    <p class="motivo">${esc(s.motivo)}</p>
    <p class="riga"><span>Chiave presente: <b>${s.presente ? 'sì' : 'no'}</b></span><span>${s.aggiornata ? 'salvata ' + esc(quando(s.aggiornata)) : ''}</span></p>
    <form class="metti" autocomplete="off">
      <input type="password" name="valore" autocomplete="off" spellcheck="false" placeholder="${s.presente ? 'Incolla una chiave nuova' : 'Incolla la chiave'}" aria-label="Chiave di ${esc(s.nome)}">
      <button class="tasto" type="submit">Salva</button>
    </form>
    <div class="tasti azioni">
      ${s.oauth ? '' : `<button class="tasto quieto" type="button" data-fai="prova" ${s.presente ? '' : 'disabled'}>Prova</button>`}
      ${s.presente ? '<button class="tasto quieto" type="button" data-fai="togli">Togli la chiave</button>' : ''}
    </div>
    <div class="numeri">
      <div><b>${numero(u.oggi.chiamate)}</b><span>oggi</span></div>
      <div><b>${numero(u.sette.chiamate)}</b><span>7 giorni</span></div>
      <div><b>${numero(u.trenta.chiamate)}</b><span>30 giorni</span></div>
    </div>
    <div class="striscia" role="img" aria-label="Chiamate degli ultimi 30 giorni">${barre}</div>
    <div class="sotto-striscia"><span>30 giorni fa</span><span>${numero(u.trenta.chiamate)} chiamate${errori}${media}</span><span>oggi</span></div>
    <p class="avviso" role="status" aria-live="polite"></p>
  </article>`
}

async function apriApi () {
  const main = $('#contenuto')
  main.innerHTML = `
    <div class="titolo"><h1>${icona('api')} API e uso</h1><p class="sotto">Le chiavi restano cifrate su questo computer. Si contano solo chiamate, errori, ore e tempi: mai indirizzi o contenuti.</p></div>
    <div class="griglia servizi" id="servizi"><p class="vuoto">Carico…</p></div>`
  await ricarica()
}

async function ricarica (avvisi = {}) {
  const box = $('#servizi')
  if (!box) return
  try {
    const [{ servizi }, uso] = await Promise.all([chiedi('/api/api'), chiedi('/api/api/uso')])
    box.innerHTML = servizi.map(s => cartaServizio(s, uso.servizi[s.id])).join('')
    for (const [id, [testo, tono]] of Object.entries(avvisi)) avviso(id, testo, tono)
  } catch (e) {
    box.innerHTML = `<p class="vuoto">${esc(e.message)}</p>`
  }
}

function avviso (id, testo, tono = '') {
  const el = document.querySelector(`[data-servizio="${CSS.escape(id)}"] .avviso`)
  if (el) { el.textContent = testo; el.className = `avviso ${tono}` }
}

document.addEventListener('submit', async e => {
  const form = e.target.closest('.metti')
  if (!form) return
  e.preventDefault()
  const id = form.closest('[data-servizio]').dataset.servizio
  const campo = form.elements.valore
  const valore = campo.value
  campo.value = '' // la chiave non resta nella pagina
  if (!valore.trim()) return avviso(id, 'Incolla prima la chiave.', 'male')
  form.querySelector('button').disabled = true
  try {
    await chiedi('/api/chiavi', { servizio: id, valore })
    const carta = document.querySelector(`[data-servizio="${CSS.escape(id)}"]`)
    if (carta?.querySelector('[data-fai="prova"]')) {
      avviso(id, 'Salvata. La provo…')
      const r = await chiedi('/api/api/prova', { servizio: id })
      await ricarica({ [id]: [r.stato === 'collegato' ? 'Salvata e provata.' : 'Salvata, ma la prova non è andata.', r.stato === 'collegato' ? 'bene' : 'male'] })
    } else {
      await ricarica({ [id]: ['Salvata.', 'bene'] })
    }
  } catch (err) {
    avviso(id, err.message, 'male')
    form.querySelector('button').disabled = false
  }
})

document.addEventListener('click', async e => {
  const b = e.target.closest('[data-fai]')
  if (!b) return
  const id = b.closest('[data-servizio]').dataset.servizio
  b.disabled = true
  try {
    if (b.dataset.fai === 'prova') {
      avviso(id, 'Provo…')
      const r = await chiedi('/api/api/prova', { servizio: id })
      await ricarica({ [id]: [r.motivo, r.stato === 'collegato' ? 'bene' : 'male'] })
    } else if (b.dataset.fai === 'togli') {
      await chiedi('/api/chiavi/togli', { servizio: id })
      await ricarica({ [id]: ['Chiave tolta.', ''] })
    }
  } catch (err) {
    avviso(id, err.message, 'male')
    b.disabled = false
  }
})

disegnaColori()
addEventListener('hashchange', vai)
// un'estensione accesa o spenta nella scheda «Estensioni»: la sua scheda compare o sparisce subito
document.addEventListener(EVENTO_ESTENSIONI, e => {
  const { id, accesa } = e.detail ?? {}
  if (accesa) accese.add(id); else accese.delete(id)
  disegnaSchede(schedaAttiva)
})
leggiAccese().then(vai)
