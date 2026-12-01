// La scrivania, a riquadri che si spostano e si allargano come widget (Marco, 20-11); di partenza a fasce una sotto l'altra (Marco, 19-11: «un banner bello lungo… sotto solo orizzontali»):
// 1. il banner «Adesso», da un capo all'altro, con «Fallo con…» le IA che usi e «Apri in Obsidian»;
// 2. i prossimi giorni: le caselle dei giorni a sinistra, le cose del giorno scelto in fila accanto;
// 3. oggi nel cervello e in tutto, in una riga; 4. i progetti in fila (un clic: il resoconto); 5. le cose senza data.
import { sinergieInAdesso } from './sinergie.js'
import { el, api, STATO, quando, nomeNota, notifica, festa } from './base.js'
import { ic } from './icone.js'
import { casella } from './casella.js'
import { bollino, avvisaCalendario } from './app.js'
import { conIA, pulsantiIA, obsidian } from './ia.js'
import { griglia, mostraCasella, TITOLI, iconeCard, segniAggiunti } from './riquadri.js'
import { cornice } from './widget.js'
import * as extra from './caselle-extra.js'
import { barraScrivanie } from './scrivanie.js'
import { progetti, progettiPiccoli, sfoglia } from './progetti.js'
import { programmi, daChiudere, nascosteNelleNote } from './caselle-nuove.js'
import { casellaTelefoni } from './telefoni.js' // Mirion Fit e Mirion Trainer come sul telefono (25-11)
import { strisciaCosaManca } from './cosa-manca.js'
import { MISURA, salva, ordinabile, pulsanteAnnulla, scrivania as scrivaniaAttiva } from './su-misura.js'
import * as software from './prodotto.js'
import { macroBeta, macroDi, sezioniBeta, TITOLI_BETA } from './alpha.js'
import { CARTE_BANK, bankSullaScrivania } from './bank.js'
import { cartaMail } from './estensioni/mail.js'
import { accesa, cambia as cambiaEstensione, estensioneDi } from './estensioni.js'
import { CATALOGO, carteDi, sottoDi, ordineDi } from './catalogo-estensioni.js'
import { casellaEdizioni } from './edizioni.js'
import { apriCifra } from './dentro-cervello.js'
// import { casellaGestionali } from './gestionali.js' — la card «I gestionali» è stata eliminata (29-11)
import { casellaConti } from './conti.js'
import { centroDi, cartaEstensione, puntoTask } from './estensione.js'
import { datiCervello, numeriDi, PAROLE } from './estensioni-cervello.js'
import { diChi } from './per-persona.js'
import { ELIMINATE } from './libreria.js'
import { tastoNotizie, tastoLavagne, tastoDaChiudere, tastoNascoste, tastoDiario, tastoApi } from './campanella.js'
import { casellaStudioPT, casellaNotizie, casellaNotifiche } from './caselle-studio-notizie.js'

// la Squadra dentro la scrivania (Marco, 23-11: «la squadra mi fa una sezione dedicata dentro alla scrivania, così che uno dalla
// scrivania possa vedere la chat, il tuo lavoro, le tue squadre e lo storico, ed elimini squadra dalla dashboard»): nella fila in
// cima, accanto ai nomi delle scrivanie, «Squadra» apre la sezione (#scrivania?sezione=squadra) con le caselle di squadra.js
let sezione = null
const pillSquadra = dentro => el('a', { class: 'scrivania-pill squadra-pill' + (dentro ? ' attiva' : ''), href: dentro ? '#scrivania' : '#scrivania?sezione=squadra', 'aria-current': dentro ? 'page' : null,
  title: dentro ? 'Torna alle caselle della scrivania' : 'La chat, il lavoro degli altri, il tuo lavoro, le squadre e lo storico' },
ic('users-three'), el('span', { testo: 'Squadra' }), el('b', { class: 'bollino', 'data-bollino-squadra': '', hidden: dentro || !STATO.novitaSquadra, testo: STATO.novitaSquadra > 99 ? '99+' : STATO.novitaSquadra ?? '' }))
async function mostraSquadra (stanza) {
  // la prima volta si svuota la scrivania; dopo (le novità arrivate, un messaggio) si ridisegna dentro, senza sfarfallare
  let box = stanza.querySelector(':scope > .scrivania-squadra')
  if (!box) { box = el('div', { class: 'scrivania-squadra' }, el('p', { class: 'vuoto caricamento', testo: 'Leggo la squadra…' })); stanza.replaceChildren(box) }
  await (await import('./squadra.js')).mostra(box)
  const fila = barraScrivanie(disegna, { fuori: true }); fila.append(pillSquadra(true)) // «Aggiornami» è nella barra in alto, in ogni pagina (24-11)
  stanza.querySelector(':scope > .scrivanie')?.remove(); box.before(fila)
}

const saluto = () => { const h = new Date().getHours(); return h < 5 ? 'Buonanotte' : h < 13 ? 'Buongiorno' : h < 18 ? 'Buon pomeriggio' : 'Buonasera' }
const pulito = t => t.replace(/📅\s*\S+/, '').replace(/\s?⏰\s*(?:\d{4}-\d{2}-\d{2}\s+)?\d{1,2}[:.]\d{2}/u, '').trim()
let giornoScelto = null
// «Adesso» (Marco, 20-11: «se spunto la nota di adesso… farne arrivare un'altra in poco tempo, o almeno passare alla prossima»):
// la coda è prima le cose con la data, poi quelle senza; «Passa alla prossima» la salta finché Delion resta aperta.
// Un clic su una cosa dei prossimi giorni la porta in «Adesso», pronta per «Fallo con Claude» (Marco, 20-11).
const saltate = new Set(), chiave = k => `${k.nota}#${k.riga}`
let scelta = null
// «Torna alla precedente» (Marco, 24-11 sera: «nella card principale oltre a farmi passare alla prossima fammi anche tornare
// indietro»): le saltate, in ordine; tornare indietro riporta in «Adesso» l'ultima saltata
const indietro = []

let paginaVista = null // la pagina completa aperta l'ultima volta: ridisegnandola non si torna in cima
export async function mostra (stanza, params) {
  if (params) { sezione = params.get('sezione') === 'squadra' ? 'squadra' : null; pagina = params.get('pagina') || null; widget = params.get('widget') || null; vista = params.get('est') || null }
  if (sezione === 'squadra') return mostraSquadra(stanza)
  const [s, manca] = await Promise.all([api('/api/scrivania'), strisciaCosaManca().catch(() => null)])
  const ricarica = () => mostra(stanza).then(bollino)
  // se il vault è cambiato ma la scrivania no (Claude scrive una nota che qui non si vede, git), non si ridisegna niente
  // (Marco, 25-11 notte: «continua ad aggiornarsi la pagina»): stessi dati, stessa stanza già disegnata, stessa pagina
  const firma = JSON.stringify([s, manca ? manca.textContent : null, pagina, widget, location.hash])
  // solo se quello che c'è è ancora quello disegnato da qui: tornando dalla Squadra (o da un'altra vista) si ridisegna
  if (ultima?.stanza === stanza && ultima.firma === firma && stanza.isConnected && ultima.disegnato?.parentNode === stanza) return
  avvisaCalendario(s)
  ultima = { stanza, s, ricarica, manca, firma }
  disegna()
}

// i riquadri come widget (riquadri.js): si spostano, si allargano, si rimpiccioliscono; ridisegnare non richiede il server
let ultima = null
// la pagina completa di ogni card, dove portano ⛶ e il doppio clic (Marco, 23-11: «mettere card tipo widget per ogni cosa e poi
// farle aprire a schermo intero con un apparato dedicato… deve essere tutto widget e apribile per la vera pagina, completa»):
// la sua stanza se ce l'ha; se no la sua pagina dentro la scrivania (#scrivania?pagina=…), con tutto lo spazio
const SPAZI = { conti: '#conti', adesso: '#scadute', giorni: '#calendario', scadute: '#scadute', 'senza-data': '#scadute?vista=senzadata', accessi: '#lavoro', lavagne: '#lavagne', cerca: '#cerca', diario: '#diario', 'studio-pt': '#gestionale?id=studio-pt', notizie: '#notizie',
  notifiche: '#scrivania?pagina=notifiche', versioni: '#scrivania?pagina=versioni', programmi: '#scrivania?pagina=programmi', cervello: '#scrivania?pagina=cervello', progetti: '#scrivania?pagina=progetti', gestionali: '#scrivania?pagina=gestionali' }
let pagina = null // la card aperta come pagina completa, se c'è
// La scrivania di un selettore (Marco, 29-11: «quelle diventano scrivanie default: se le clicco mi esce la scrivania apposta con
// tutte le card… tutte le card già accese»): #scrivania?est=<selettore>. Le sue card sono tutte quelle del selettore, accese;
// la disposizione (posti, larghezze, quelle che spegni) resta su questo computer, perché il server della 0.1.60 non la conosce
let vista = null
const chiaveVista = k => 'mirion:scrivania-est:' + k
function scrivaniaDiVista (k, contenuti) {
  let lay = null; try { lay = JSON.parse(localStorage.getItem(chiaveVista(k))) } catch { }
  if (!lay?.riquadri) lay = { id: 'est-' + k, riquadri: [] }
  // tutte le card del selettore: quelle della scrivania principale (anche spente) e, per le estensioni, tutto il catalogo
  const ids = new Set((scrivaniaAttiva()?.riquadri ?? []).map(r => r.id).filter(id => contenuti[id] && cartellaDi(id)?.chiave === k))
  if (CATALOGO[k]) for (const c of carteDi(k)) ids.add(`p.${k}.${c}`)
  for (const [id, x] of Object.entries(SEPARATE)) if (x.chiave === k) ids.add(id); else ids.delete(id) // le card spostate in un'altra scrivania
  if (k === 'da-guardare') for (const c of Object.keys(CARTE_BANK)) ids.add('p.bank.' + c)
  // in Fase 2 solo la dashboard integrata «Adesso» (Marco, 29-11: «le singole card togliele», «dashboard integrata»): le card
  // singole di Mirion Social escono, anche da chi le aveva già messe; le loro funzioni sono nelle tendine di Social, dentro Adesso
  if (k === 'fase-2') for (const id of [...ids]) if (id.startsWith('p.social.')) ids.delete(id)
  for (const id of ELIMINATE) ids.delete(id)
  lay.riquadri = lay.riquadri.filter(r => !ELIMINATE.has(r.id) && !(SEPARATE[r.id] && SEPARATE[r.id].chiave !== k) && !(k === 'fase-2' && r.id.startsWith('p.social.')))
  for (const id of ids) if (!lay.riquadri.some(r => r.id === id)) lay.riquadri.push({ id, larghezza: /\.principale$|^adesso$/.test(id) ? 12 : 6, altezza: null, piccolo: false, nascosto: false, gruppo: null, colore: null })
  return lay
}
const ricordaVista = (k, lay) => { try { localStorage.setItem(chiaveVista(k), JSON.stringify(lay)) } catch { } }
let widget = null // la card aperta da sola, come widget del telefono (widget.js)
const tutta = () => disegna() // per chi sta dentro una casella e ha un suo «disegna»
function disegna () {
  if (!ultima || sezione === 'squadra') return
  const { stanza, s, ricarica, manca } = ultima
  // ogni casella si costruisce solo se è sulla scrivania
  // Task, Lavoro e la Mappa sono widget (Marco, 21-11 sera: «le caselle falle diventare widget, a parte il calendario»):
  // in cima restano Aggiornami, il Calendario e la Libreria dei widget
  // Marco, 22-11: in alto non ci sono più Calendario (lo apre il doppio clic sui prossimi giorni) e Libreria (sta in Personalizza):
  // Aggiornami prende il posto della Libreria
  const fila = barraScrivanie(disegna); fila.querySelector('.scrivania-nuova')?.before(pillSquadra(false)); fila.append(sceltaOrdine(), pulsanteAnnulla())
  // le card dei software messe qui con «Metti sulla scrivania» (prodotto.js, 23-11)
  const deiSoftware = {}, spaziSoftware = {}
  if (software.insiemeSullaScrivania(scrivaniaAttiva())) salva({ subito: true })
  if (bankSullaScrivania(scrivaniaAttiva())) salva({ subito: true }) // Mirion Bank, la prima estensione (bank.js, 28-11 sera)
  if (estensioniSullaScrivania(scrivaniaAttiva())) salva({ subito: true }) // tutte le altre estensioni, nei loro selettori (catalogo-estensioni.js)
  if (separateFuori(scrivaniaAttiva())) salva({ subito: true })
  if (cervelloSotto(scrivaniaAttiva())) salva({ subito: true }) // «Oggi nel cervello» subito sotto «Adesso» // Notizie e Lavagna nelle loro scrivanie, News e Draw
  // Mirion Beta staccata da Mirion (Marco, 29-11: «staccalo», «l'installazione seguiamo quella di Mirion», le task stanno in Mirion Task):
  // le sue card non si disegnano più e il suo selettore sparisce; la web app alpha-noi resta a sé
  for (const r of scrivaniaAttiva()?.riquadri ?? []) if (/^p\./.test(r.id) && !r.id.startsWith('p.beta.')) { deiSoftware[r.id] = () => software.cartaPerScrivania(r.id, ricarica); spaziSoftware[r.id] = () => software.paginaCompleta(r.id) }
  // (28-11 notte, Marco: «la ricerca di cose nascoste sospendila e togli la card, o mettila con un avviso che può sovraffollare le
  // cose»): una volta sola la card «Nascoste» esce da tutte le scrivanie; resta nella Libreria, con l'avviso, per chi la rivuole
  try { if (MISURA.d && !localStorage.getItem('mirion:nascoste-sospese')) { localStorage.setItem('mirion:nascoste-sospese', '1'); for (const sc of MISURA.d.scrivanie ?? []) for (const r of sc.riquadri ?? []) if (r.id === 'nascoste' && !r.nascosto) { r.nascosto = true; r.gruppo = null } salva({ subito: true }) } } catch { /* senza memoria del browser resta com'è */ }
  const contenuti = { ...deiSoftware, adesso: () => banner(s, ricarica), giorni: () => giorni(s, ricarica), cervello: () => cervello(s), progetti: () => progetti(s.progetti, stanza, { completa: pagina === 'progetti', task: [...s.prossime, ...s.senzaData] }),
    scadute: () => extra.scadute(ricarica), accessi: extra.accessi, lavagne: extra.lavagne, diario: extra.diario, conti: casellaConti, // «I gestionali» e «Cerca» eliminate (Marco, 29-11: «la elimini», «c'è già qui»: la ricerca in alto, Ctrl K)
    // Claudio, per ora, non c'è (Marco, 23-11 sera: «per ora Claudio e Turni pulizie toglieli»): la sua card non si disegna
    edizioni: casellaEdizioni, // le edizioni da vendere, composte dalla tua Mirion (edizioni.js)
    notizie: casellaNotizie, versioni: () => extra.versioni(pagina === 'versioni'), notifiche: () => casellaNotifiche(s, { tutte: pagina === 'notifiche' }),
    programmi: () => programmi(pagina === 'programmi'), 'da-chiudere': () => daChiudere(), nascoste: () => nascosteNelleNote(), telefoni: casellaTelefoni }
  // il widget: la card da sola, a tutto schermo (widget.js)
  const metti = nodo => { stanza.replaceChildren(nodo); if (ultima) ultima.disegnato = nodo }
  if (widget && contenuti[widget]) return metti(cornice(el('div', { class: 'riquadro widget-riquadro' }, el('div', { class: 'riquadro-corpo' }, contenuti[widget]())), '#scrivania'))
  // la pagina completa di una card che non ha una stanza sua: la card da sola, con tutto lo spazio, e «← Scrivania» per tornare
  if (pagina && contenuti[pagina] && !/^p\./.test(pagina)) {
    if (paginaVista !== pagina) scrollTo(0, 0) // in cima solo quando la apri, non quando si ridisegna da sola
    paginaVista = pagina
    return metti(el('div', { class: 'pagina-completa', 'data-pagina': pagina },
      el('header', { class: 'pagina-cima' }, el('a', { class: 'secondario piccolo', href: '#scrivania' }, ic('arrow-left'), 'Scrivania'), el('h1', { testo: TITOLI[pagina] ?? pagina })),
      el('div', { class: 'pagina-corpo' }, contenuti[pagina]())))
  }
  paginaVista = null
  // le card che non sono sulla scrivania: icone in cima, un clic e si aprono (Marco, 25-11 sera)
  const spazi = { ...SPAZI, ...spaziSoftware }
  // le card delle estensioni spente non si disegnano (estensioni.js); il selettore resta, con l'interruttore
  const accese = Object.fromEntries(Object.entries(contenuti).filter(([id]) => { const e = estensioneDi(id); return !ELIMINATE.has(id) && (!e || accesa(e)) && (!/^p\./.test(id) || SCRIVANIE_VISIBILI.has(cartellaDi(id)?.chiave)) })) // le card delle estensioni nascoste non stanno sulla principale
  const apriScrivania = k => { location.hash = k === vista ? '#scrivania' : '#scrivania?est=' + encodeURIComponent(k) }
  // le card tolte del tutto (Marco, 29-11: «leva anche la card delle notifiche, tanto ci sono» nella campanella; la card Task, i suoi
  // numeri sono in «Adesso»): non stanno più nemmeno nelle tendine dei selettori. La pagina delle notifiche resta, per i link
  const tolte = ELIMINATE // (libreria.js)
  // per ora si vedono solo le scrivanie «Fase 2» e «Mirion Fit» (Marco, 29-11: «togli tutte le scrivanie a parte quelle in Fase 2 e
  // Mirion Fit, le implementiamo mano a mano che abbiamo le API»): le altre restano nel codice, nascoste; si riaccendono in SCRIVANIE_VISIBILI
  const visibile = id => SCRIVANIE_VISIBILI.has(cartellaDi(id)?.chiave)
  const selettori = () => iconeCard(Object.fromEntries(Object.entries(contenuti).filter(([id]) => !tolte.has(id) && visibile(id))), disegna, { cartelle: id => cartellaDi(id, disegna), apriScrivania, vista })
  if (vista) {
    // la scrivania del selettore: tutte le sue card, accese; ogni cambio si ricorda qui
    const k = vista, lay = scrivaniaDiVista(k, { ...contenuti, ...Object.fromEntries([...(CATALOGO[k] ? carteDi(k).map(c => `p.${k}.${c}`) : []), ...(k === 'da-guardare' ? Object.keys(CARTE_BANK).map(c => 'p.bank.' + c) : [])].map(id => [id, () => software.cartaPerScrivania(id, ricarica)])) })
    for (const r of lay.riquadri) if (/^p\./.test(r.id) && !contenuti[r.id]) contenuti[r.id] = () => software.cartaPerScrivania(r.id, ricarica)
    ricordaVista(k, lay)
    const rifaiVista = () => { ricordaVista(k, lay); disegna() }
    const nome = TITOLI[`p.${k}.principale`] ?? Object.values(SEPARATE).find(x => x.chiave === k)?.nome ?? (k === 'task' ? 'Mirion Task' : k === 'fit' ? 'Mirion Fit' : k === 'bank' ? 'Mirion Bank' : k)
    const cima = el('header', { class: 'pagina-cima scrivania-vista-cima' }, el('a', { class: 'secondario piccolo', href: '#scrivania' }, ic('arrow-left'), 'Scrivania'), el('h1', { testo: String(nome).split(' · ')[0] }))
    const gv = griglia(contenuti, rifaiVista, { dove: () => lay, titoli: TITOLI, spazi })
    stanza.replaceChildren(manca ?? '', fila, selettori(), cima, gv)
    if (ultima) ultima.disegnato = gv
    return
  }
  const g = griglia(accese, disegna, { spazi })
  if (ordineCard === 'urgenza') perUrgenza(g, s)
  stanza.replaceChildren(manca ?? '', fila, selettori(), g)
  if (ultima) ultima.disegnato = g
}
addEventListener('su-misura', () => { if (ultima && !ultima.stanza.hidden && sezione !== 'squadra') disegna() })

// l'ordine delle card (Marco, 27-11-2026: «dammi un selettore che nella dashboard mi può fare ordinare le caselle per urgenza»):
// «Come le hai messe» è la scrivania di sempre; «Per urgenza» mette in cima le card che chiedono qualcosa adesso (le scadute, le
// cose di oggi e di domani), poi le altre nel tuo ordine. Si vede soltanto: la disposizione salvata non cambia, e tornando a «Come
// le hai messe» è quella di prima. Per urgenza le card non si trascinano (l'ordine lo decidono le cose da fare). La scelta resta su
// questo computer
const ORDINE_CHIAVE = 'mirion-ordine-card'
let ordineCard = (() => { try { return localStorage.getItem(ORDINE_CHIAVE) === 'urgenza' ? 'urgenza' : 'mano' } catch { return 'mano' } })()
// il menu è di Mirion, non quello bianco del sistema (Marco, 27-11-2026: «mettila con la dashboard di Mirion»): un pulsante a pillola
// e sotto un menu scuro con le due voci; si chiude scegliendo, con Esc o cliccando fuori
const ORDINI = [['mano', 'Come le hai messe', 'come le hai disposte tu'], ['urgenza', 'Per urgenza', 'in cima quello che scade']]
function sceltaOrdine () {
  const scegli = v => { ordineCard = v; try { localStorage.setItem(ORDINE_CHIAVE, ordineCard) } catch { /* resta per adesso */ } disegna() }
  const menu = el('div', { class: 'ordine-menu', role: 'listbox', 'aria-label': 'Ordine delle card', hidden: true },
    ...ORDINI.map(([v, nome, sotto]) => el('button', { type: 'button', role: 'option', class: 'ordine-voce' + (v === ordineCard ? ' scelta' : ''), 'aria-selected': String(v === ordineCard),
      onclick: e => { e.stopPropagation(); chiudi(); if (v !== ordineCard) scegli(v) } },
    el('span', {}, el('strong', { testo: nome }), el('small', { testo: sotto })), v === ordineCard ? ic('check') : null)))
  const fuori = e => { if (!box.contains(e.target)) chiudi() }
  const esc = e => { if (e.key === 'Escape') { chiudi(); tasto.focus() } }
  function chiudi () { menu.hidden = true; tasto.setAttribute('aria-expanded', 'false'); removeEventListener('pointerdown', fuori, true); removeEventListener('keydown', esc) }
  const tasto = el('button', { type: 'button', class: 'ordine-tasto', 'aria-haspopup': 'listbox', 'aria-expanded': 'false',
    onclick: () => { if (!menu.hidden) return chiudi(); menu.hidden = false; tasto.setAttribute('aria-expanded', 'true'); addEventListener('pointerdown', fuori, true); addEventListener('keydown', esc) } },
  ic('sort-descending'), el('span', { testo: ORDINI.find(([v]) => v === ordineCard)[1] }), ic('caret-down'))
  const box = el('div', { class: 'ordine-card' + (ordineCard === 'urgenza' ? ' acceso' : ''), title: 'In che ordine stanno le card della scrivania' }, tasto, menu)
  return box
}
// quanto chiede una card adesso: più è alto, più sta in cima. Le cose da fare sono le tue (o di nessuno), non quelle degli altri
export function puntiUrgenza (id, s) {
  const mie = (s.prossime ?? []).filter(t => t.mia !== false), domani = new Date(Date.parse(s.oggi) + 86400_000).toISOString().slice(0, 10)
  const scadute = +s.scadute || 0, oggi = mie.filter(t => t.data && t.data <= s.oggi).length, poi = mie.filter(t => t.data === domani).length
  if (id === 'adesso') return scadute || oggi ? 1000 + scadute + oggi : 500
  if (id === 'scadute') return scadute ? 900 + scadute : oggi ? 800 + oggi : 150
  if (id === 'giorni') return oggi || poi ? 700 + oggi + poi : 200
  return { notifiche: 600, conti: 400, progetti: 300, 'da-chiudere': 250 }[id] ?? (/^p\./.test(id) ? 220 : 100)
}
function perUrgenza (g, s) {
  const riq = scrivaniaAttiva()?.riquadri ?? []
  // una cartella vale quanto la sua card più urgente, e una sezione (Mirion Fit) quanto la sua card più urgente
  const punti = id => Math.max(puntiUrgenza(id, s), ...riq.filter(r => r.gruppo === id).map(r => puntiUrgenza(r.id, s)))
  const puntiDi = b => b.dataset.id ? punti(b.dataset.id) : Math.max(0, ...[...b.querySelectorAll('.griglia-riquadri > .riquadro')].map(x => punti(x.dataset.id)))
  const box = [...g.querySelectorAll(':scope > .riquadro, :scope > .sezione-riquadri')]
  box.map((b, i) => ({ b, i, p: puntiDi(b) })).sort((x, y) => y.p - x.p || x.i - y.i).forEach(({ b }) => { b.style.removeProperty('--colonna'); b.dataset.nonTrascinare = ''; g.append(b) })
  g.classList.add('per-urgenza')
}

// Le cartelle piccole delle estensioni, nella fila delle icone in cima (Marco, 27-11-2026: «le cartelle che hai creato non mi
// piacciono, piuttosto apri delle cartelle più piccoline che tengono l'estensione» · «quelle libere le metti come Mirion Task come
// estensione»). Al posto delle sezioni grandi sulla scrivania: le card di Mirion stanno nella cartella «Mirion Task», quelle di
// Mirion Fit e di Mirion Trainer nella cartella «Mirion Fit», divise dentro per categoria; ogni altro software ha la sua
const SOTTO_FIT = { 'fit-oggi': 'Il quadro', 'fit-cibo': 'Alimentazione', 'fit-corpo': 'Il corpo', 'fit-movimento': 'Allenamento' }
const ORDINE_FIT = ['Il quadro', 'Mirion Trainer', 'Alimentazione', 'Il corpo', 'Allenamento', 'Il lavoro sul software']
const CATEGORIA_FIT = {
  oggi: 'fit-oggi', settimana: 'fit-oggi', check: 'fit-oggi',
  cibo: 'fit-cibo', colazione: 'fit-cibo', pranzo: 'fit-cibo', cena: 'fit-cibo', spuntini: 'fit-cibo', pasti: 'fit-cibo', acqua: 'fit-cibo', integratori: 'fit-cibo',
  peso: 'fit-corpo', misure: 'fit-corpo', sonno: 'fit-corpo',
  allenamento: 'fit-movimento', attivita: 'fit-movimento', scheda: 'fit-movimento', percorso: 'fit-movimento', libreria: 'fit-movimento', esercizi: 'fit-movimento', prestazioni: 'fit-movimento',
}
for (const x of sezioniBeta()) TITOLI['p.beta.' + x.id] ??= x.nome
Object.assign(TITOLI, TITOLI_BETA) // i nomi delle card di Mirion Beta
for (const [k, c] of Object.entries(CARTE_BANK)) TITOLI['p.bank.' + k] = c[0] // i nomi delle card di Mirion Bank
TITOLI.edizioni = 'Le edizioni'
for (const [k, e] of Object.entries(CATALOGO)) { TITOLI[`p.${k}.principale`] = e.nome; TITOLI[`p.${k}.api`] = 'Collegamento · ' + e.nome; for (const [c, v] of Object.entries(e.carte)) TITOLI[`p.${k}.${c}`] = v[0] }
// una volta per estensione (se ne arriva una nuova, entra anche lei): le sue card nella scrivania principale, tutte nel selettore
function estensioniSullaScrivania (s) {
  // in ogni scrivania che apri, una volta sola per estensione (prima solo in quella con id «principale», 29-11)
  if (!s?.riquadri) return false
  const flag = 'mirion:estensioni-messe:2:' + s.id
  let fatte = {}; try { fatte = JSON.parse(localStorage.getItem(flag)) ?? {} } catch { }
  let cambiata = false
  for (const k of Object.keys(CATALOGO)) {
    if (fatte[k]) continue
    fatte[k] = 1
    const nuove = carteDi(k).map(c => `p.${k}.${c}`).filter(id => !s.riquadri.some(r => r.id === id))
      .map(id => ({ id, larghezza: id.endsWith('.principale') ? 12 : 6, altezza: null, piccolo: false, nascosto: true, gruppo: null, colore: null }))
    if (nuove.length) { s.riquadri = [...s.riquadri, ...nuove]; cambiata = true }
  }
  if (!fatte.edizioni && !s.riquadri.some(r => r.id === 'edizioni')) { s.riquadri.push({ id: 'edizioni', larghezza: 12, altezza: null, piccolo: false, nascosto: true, gruppo: null, colore: null }); cambiata = true }
  fatte.edizioni = 1
  try { localStorage.setItem(flag, JSON.stringify(fatte)) } catch { }
  return cambiata
}
{ // le icone e le parole sotto le icone dei selettori (senza cambiare quelle di Mirion)
  const segni = { 'macro-tutto': 'squares-four' }, parole = { 'macro-tutto': 'Tutto' }
  for (const x of sezioniBeta()) { if (x.id.startsWith('macro-')) { segni[x.id] ??= 'target'; parole[x.id] ??= x.nome.replace(/^Mirion /, '') } else if (x.icona) segni[x.id] = x.icona }
  for (const [k, c] of Object.entries(CARTE_BANK)) { segni[k] ??= c[1]; parole[k] ??= c[2] }
  segni.api ??= 'lock'; parole.api ??= 'API'; segni.edizioni ??= 'squares-four'; parole.edizioni ??= 'Edizioni'
  for (const e of Object.values(CATALOGO)) for (const [c, v] of Object.entries(e.carte)) { segni[c] ??= v[1]; parole[c] ??= v[2] }
  segniAggiunti(segni, parole)
}
// le card di Mirion Task divise per sottocategoria (Marco, 28-11 sera: «anche quelle già presenti… ordinale meglio, non dimenticarti
// le sottocategorie»): la giornata, il lavoro, il cervello, la squadra, Mirion stessa
const SOTTO_TASK = { adesso: 'La giornata', giorni: 'La giornata', scadute: 'La giornata', 'senza-data': 'La giornata', diario: 'La giornata', notifiche: 'La giornata',
  progetti: 'Il lavoro', accessi: 'Il lavoro', 'da-chiudere': 'Il lavoro', lavagne: 'Il lavoro', gestionali: 'Il lavoro', conti: 'Il lavoro',
  cervello: 'Il cervello', cerca: 'Il cervello', nascoste: 'Il cervello', notizie: 'Il cervello',
  'studio-pt': 'Squadra e accessi', beta: 'Squadra e accessi', telefoni: 'Squadra e accessi',
  versioni: 'Mirion', programmi: 'Mirion', edizioni: 'Mirion' }
const ORDINE_TASK = ['La giornata', 'Il lavoro', 'Il cervello', 'Squadra e accessi', 'Mirion', 'Altre']
const TASK = { chiave: 'task', nome: 'Mirion Task', img: './marchio.svg', ordine: ORDINE_TASK }
// le card che hanno una scrivania tutta loro (Marco, 29-11: «spostala in una scrivania apposta che chiami News», «la lavagna pure
// in una che si chiama Draw»): un selettore loro, e il clic apre la loro scrivania; dalla scrivania principale escono una volta sola
const SEPARATE = { notizie: { chiave: 'news', nome: 'News', icona: 'book-open-text', sotto: 'Le notizie' }, lavagne: { chiave: 'draw', nome: 'Draw', icona: 'pencil-simple', sotto: 'Le lavagne' },
  // «Prenotazioni online» di Mirion Agenda in una scrivania sua (Marco, 29-11: «spostala in un desk che si chiama da guardare e implementare»)
  'p.agenda.prenotazioni': { chiave: 'da-guardare', nome: 'Da guardare e implementare', icona: 'eye', sotto: 'Da guardare' },
  // Mirion Task è tutta dentro «Adesso», pronta per la grafica (Marco, 29-11: «spostala in una casella Fase 2»)
  adesso: { chiave: 'fase-2', nome: 'Fase 2', icona: 'sparkle', sotto: 'Mirion Task' } }
function separateFuori (s) {
  if (!s?.riquadri) return false
  const flag = 'mirion:separate-fuori:' + s.id
  let fatto = false; try { fatto = localStorage.getItem(flag) === '1' } catch { }
  if (fatto) return false
  try { localStorage.setItem(flag, '1') } catch { }
  let cambiata = false
  // anche le Notifiche (nella campanella in alto, campanella.js) I programmi (in Flussi, flussi.js), i Conti (in Mirion Bank) e il Diario (in Mirion Agenda) escono
  for (const r of s.riquadri) if (((SEPARATE[r.id] && r.id !== 'adesso') || ['programmi', 'conti'].includes(r.id) || ELIMINATE.has(r.id)) && !r.nascosto) { r.nascosto = true; r.gruppo = null; cambiata = true }
  return cambiata
}
// «Oggi nel cervello» sulla scrivania, subito sotto «Adesso», larga tutta (Marco, 29-11: «mettila qui sotto», al posto di Lavagna e
// Lavoro). Una volta sola: dopo la sposti dove vuoi
function cervelloSotto (s) {
  if (!s?.riquadri) return false
  const flag = 'mirion:cervello-sotto:' + s.id
  try { if (localStorage.getItem(flag) === '1') return false; localStorage.setItem(flag, '1') } catch { return false }
  let r = s.riquadri.find(x => x.id === 'cervello')
  if (r) s.riquadri.splice(s.riquadri.indexOf(r), 1)
  else r = { id: 'cervello', altezza: null, piccolo: false, colore: null }
  Object.assign(r, { nascosto: false, gruppo: null, larghezza: 12 })
  const i = s.riquadri.findIndex(x => x.id === 'adesso')
  s.riquadri.splice(i < 0 ? 0 : i + 1, 0, r)
  return true
}
const SCRIVANIE_VISIBILI = new Set(['fase-2', 'fit']) // le scrivanie che si vedono adesso (29-11); le altre si aggiungono con le loro API
const DA_GUARDARE = { chiave: 'da-guardare', nome: 'Da guardare e implementare', icona: 'eye' }
export function cartellaDi (id, ridisegna) {
  const m = /^p\.([^.]+)\.(.+)$/.exec(id)
  if (SEPARATE[id]) return { ...SEPARATE[id] }
  // il Diario non sta più in Mirion Agenda: è un'icona nella card «Adesso», accanto alle Notizie (Marco, 29-11)
  // la card «Conti» sta in Mirion Bank (Marco, 29-11: «su Mirion Bank questa»)
  if (id === 'conti') return { ...DA_GUARDARE, sotto: 'Mirion Bank' } // Mirion Bank in «Da guardare e implementare» (Marco, 29-11: «Mirion Bank sposti tutto su da guardare»)
  if (!m) return { ...TASK, sotto: SOTTO_TASK[id] ?? 'Altre' }
  const [, pid, carta] = m
  // Mirion Social in «Fase 2», accanto a Mirion Task (Marco, 29-11: «metti social in fase 2 e adesso li settiamo bene»)
  if (pid === 'social') return { ...SEPARATE.adesso, sotto: 'Mirion Social' }
  // Mirion Bank, la prima estensione vera (bank.js): selettore suo, sottocategorie, interruttore per accenderla e spegnerla
  if (CATALOGO[pid]) { const e = CATALOGO[pid]; return { chiave: pid, nome: e.nome, icona: e.icona, sotto: sottoDi(pid, carta), ordine: ordineDi(pid), interruttore: { acceso: accesa(pid), cambia: si => { cambiaEstensione(pid, si); ridisegna?.() } } } }
  if (pid === 'bank') return { ...DA_GUARDARE, sotto: 'Mirion Bank' }
  // Mirion Beta resta una prova (le sezioni di Alpha): un selettore solo, diviso per gruppo
  if (pid === 'beta') { const k = macroDi(carta), m = macroBeta(k); return { chiave: 'beta', nome: 'Mirion Beta · prova', icona: 'squares-four', sotto: carta === 'macro-tutto' ? 'Tutto in una card' : m.nome } }
  if (pid === 'trainer') return { chiave: 'fit', nome: 'Mirion Fit', img: './mirion-fit.svg', sotto: 'Mirion Trainer', ordine: ORDINE_FIT }
  if (pid === 'piatto') return { chiave: 'fit', nome: 'Mirion Fit', img: './mirion-fit.svg', sotto: SOTTO_FIT[CATEGORIA_FIT[carta]] ?? 'Il lavoro sul software', ordine: ORDINE_FIT }
  return { chiave: 'p.' + pid, nome: (TITOLI[id] ?? pid).split(' · ')[0], icona: 'briefcase' }
}

// la coda di «Adesso», senza le saltate; se le hai saltate tutte si ricomincia dalla prima
function coda (s) {
  const tutte = [...s.prossime, ...s.senzaData]
  if (tutte.length && tutte.every(k => saltate.has(chiave(k)))) saltate.clear()
  const fila = tutte.filter(k => !saltate.has(chiave(k))), i = fila.findIndex(k => chiave(k) === scelta)
  if (i > 0) fila.unshift(...fila.splice(i, 1))
  return fila
}

// ridisegna solo il banner, con la cosa nuova che arriva da destra
function rimetti (s, ricarica) {
  const nuovo = banner(s, ricarica)
  document.querySelector('.banner')?.replaceWith(nuovo)
  nuovo.querySelector('.banner-adesso').classList.add('arriva')
  return nuovo
}

// Mirion Agenda dentro Mirion Task (Marco, 29-11: «Mirion Agenda integrala in Mirion Task: dai una selezione per l'agenda e una per
// le task»): sopra il saluto due schede, Task e Agenda; con Agenda «Adesso» mostra le cose con una data (appuntamenti, prossimi
// 7 giorni) come la card principale di Mirion Agenda. La scelta resta su questo computer
const CHIAVE_BANNER = 'mirion:banner-vista'
// Notizie, Diario e la pagina delle API in alto a destra di «Adesso» (Marco, 29-11: «spostale qui»), uguali in Task, Agenda e Social
const iconeAlto = (social = false) => el('div', { class: 'banner-icone-alto' }, tastoNotizie(), tastoDiario(), social ? tastoApi() : null) // le API solo in Social (Marco, 29-11)
// l'agenda sta dentro Task (Marco, 29-11: «task e agenda mettile in task, lascia accanto social»)
let vistaBanner = (() => { try { const v = localStorage.getItem(CHIAVE_BANNER); return v === 'social' || v === 'mail' ? v : 'task' } catch { return 'task' } })()

// «Oggi nel cervello» eliminato del tutto (Marco, 29-11: «elimina la cosa e togli la card»)

// la giornata sotto il saluto, al posto della riga delle scadenze (Marco, 29-11: «la giornata mettila qui al posto delle
// scadenze»): le cose di oggi e gli impegni del calendario, ognuna si spunta o sale in «Adesso». La card «La giornata» di Mirion
// Agenda è eliminata (libreria.js)
function laGiornata (s, ricarica, solo = null) { // solo: un filtro sulle task (in Social, solo quelle dei social)
  const cose = s.prossime.filter(k => k.data === s.oggi && (!solo || solo(k))).sort((a, b) => (a.ora ?? '99').localeCompare(b.ora ?? '99'))
  const impegni = solo ? [] : (s.calendario?.eventi ?? []).filter(e => e.giorno === s.oggi)
  const sali = k => { scelta = chiave(k); saltate.delete(scelta); rimetti(s, ricarica) }
  return el('div', { class: 'banner-giornata' }, el('p', { class: 'sopra piccolo', testo: 'La giornata' }),
    cose.length || impegni.length ? el('ul', { class: 'caselle in-fila' },
      ...impegni.map(e => el('li', { class: 'impegno' }, el('b', { testo: e.ora ?? 'tutto il giorno' }), el('span', { testo: e.titolo ?? 'Impegno' }))),
      ...cose.slice(0, 6).map(k => casella(k, { mostraData: false, dopo: ricarica, scegli: sali })),
      cose.length > 6 ? el('li', { class: 'sopra piccolo', testo: `e altre ${cose.length - 6}` }) : '')
      : el('p', { class: 'sopra', testo: 'Niente in programma oggi.' }))
}

// 1. il banner: il saluto, la cosa da fare adesso e i pulsanti per farla
function banner (s, ricarica) {
  const fila = coda(s), prima = fila[0], nome = s.operatore ?? STATO.preset?.attivo?.nome // il nome di chi usa Mirion (Marco, 22-11)
  // Task (con dentro l'agenda) e Social, due tasti staccati (Marco, 29-11)
  const schede = el('div', { class: 'banner-schede staccate', role: 'tablist', 'aria-label': 'Task, social o mail' },
    ...[['task', 'Task', 'check-square'], ['social', 'Social', 'sparkle'], ['mail', 'Mail', 'paper-plane-tilt']].map(([k, n, i]) => el('button', { type: 'button', role: 'tab', 'aria-selected': String(vistaBanner === k), class: vistaBanner === k ? 'attiva' : '',
      onclick: () => { if (vistaBanner === k) return; vistaBanner = k; try { localStorage.setItem(CHIAVE_BANNER, k) } catch { } rimetti(s, ricarica) } }, ic(i), n)))
  const sinistra = el('div', { class: 'banner-saluto' }, el('div', { class: 'banner-schede-fila' }, schede),
    el('p', { class: 'sopra', testo: new Date().toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long' }) }),
    el('h1', { testo: `${saluto()}${nome ? ', ' + nome : ''}` }),
    laGiornata(s, ricarica, vistaBanner === 'social' ? k => PAROLE.social.test(k.testo) : null))
  const centro = el('div', { class: 'banner-adesso' }, iconeAlto(), el('h2', { testo: 'Adesso' }))
  if (prima) {
    const altre = fila.length - 1
    // la prossima arriva subito: il banner si ridisegna da solo, il resto della scrivania si aggiorna dopo
    const cambia = () => { if (scelta === chiave(prima)) scelta = null; rimetti(s, ricarica).querySelector('.avanti button')?.focus() }
    const fatta = async e => {
      const b = e.currentTarget; b.disabled = true
      try {
        await api('/api/casella', { nota: prima.nota, riga: prima.riga, testo: prima.testo, stato: 'fatta' })
        festa(e.clientX, e.clientY)
        // cliccata per sbaglio (Marco, 22-11: «devi darmi la possibilità di tornare indietro rigenerando la task»): «Annulla» la riapre
        // nella nota, così torna da fare anche in Obsidian e per Claude, e la riporta in «Adesso»
        const torna = async () => { try { await api('/api/casella', { nota: prima.nota, riga: prima.riga, testo: prima.testo, stato: 'riapri' }); scelta = chiave(prima); notifica('Tornata da fare, anche nella nota.'); ricarica() } catch (err) { notifica(err.message, { tipo: 'sempre' }) } }
        notifica(altre ? 'Fatta. Ecco la prossima.' : 'Fatta. Non c\'è altro in coda.', { azione: { testo: 'Annulla', fai: torna }, durata: 9000 })
        s.prossime = s.prossime.filter(k => k !== prima); s.senzaData = s.senzaData.filter(k => k !== prima)
        cambia(); ricarica()
      } catch (err) { b.disabled = false; notifica(err.message, { tipo: 'sempre' }) }
    }
    const salta = () => { saltate.add(chiave(prima)); indietro.push(chiave(prima)); cambia() }
    const torna = () => { const k = indietro.pop(); if (!k) return; saltate.delete(k); scelta = k; rimetti(s, ricarica).querySelector('.avanti button')?.focus() }
    // «La faccio io» (Marco, 24-11 sera: «dammi la possibilità di eseguire le task manualmente e di appuntarle così sono fatte»): un
    // appunto facoltativo su cosa hai fatto, che va nel diario di oggi con il link alla nota, e la cosa si spunta come con «Fatta»
    const aMano = e => {
      const avanti = e.currentTarget.closest('.avanti')
      const campo = el('input', { type: 'text', placeholder: 'Cosa hai fatto (facoltativo): va nel diario di oggi', maxlength: 300, 'aria-label': 'Cosa hai fatto' })
      const ok = el('button', { type: 'submit', class: 'primario fatta-adesso', testo: altre ? '✓ Fatta, la prossima' : '✓ Fatta' })
      const modulo = el('form', { class: 'bottoni avanti a-mano', onsubmit: async ev => {
        ev.preventDefault(); ok.disabled = true
        const appunto = campo.value.trim(), r = ok.getBoundingClientRect()
        try { await api('/api/diario', { testo: `Fatta a mano: ${pulito(prima.testo)}${appunto ? ' — ' + appunto : ''}, in [[${nomeNota(prima.nota)}]]` }) } catch (err) { notifica('Il diario non si è scritto: ' + err.message, { tipo: 'sempre' }) }
        await fatta({ currentTarget: ok, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 })
      } }, campo, ok, el('button', { type: 'button', class: 'quieto', testo: 'Annulla', onclick: () => modulo.replaceWith(avanti) }))
      avanti.replaceWith(modulo); campo.focus()
    }
    // gli altri gesti, come sulle altre caselle (Marco, 23-11: «dammi la possibilità di mettere in pausa, archiviare o con le
    // possibilità disponibili sulla nota nella prima card»): rimanda, in pausa, non serve più, archivia, sotto task, prendi o lascia.
    // Il menu è quello di casella.js; quando la cosa esce dalla coda arriva la prossima, come con «Fatta»
    const esci = () => { s.prossime = s.prossime.filter(k => k !== prima); s.senzaData = s.senzaData.filter(k => k !== prima); cambia(); ricarica() }
    const gesti = casella(prima, { dopo: ricarica, esci })
    centro.append(el('p', { class: 'grande', testo: pulito(prima.testo) }), el('p', { class: 'sopra', testo: `${scelta === chiave(prima) ? 'scelta da te · ' : ''}${prima.data ? quando(prima.data) + ' · ' : ''}${nomeNota(prima.nota)}${altre ? ` · poi altre ${altre}` : ''}` }),
      el('div', { class: 'bottoni' }, ...pulsantiIA(ia => conIA.compito(prima, ia)), obsidian(prima.nota), el('span', { class: 'banner-da-chiudere' }, tastoDaChiudere(), tastoNascoste())),
      el('div', { class: 'bottoni avanti' },
        el('button', { type: 'button', class: 'secondario fatta-adesso', testo: altre ? '✓ Fatta, la prossima' : '✓ Fatta', onclick: fatta }),
        el('button', { type: 'button', class: 'secondario', testo: 'La faccio io', title: 'Fatta a mano: scrivi due righe su cosa hai fatto (vanno nel diario) e si spunta', onclick: aMano }),
        indietro.length ? el('button', { type: 'button', class: 'secondario', title: 'Riporta qui la cosa che hai appena saltato', onclick: torna }, ic('arrow-left'), 'Torna alla precedente') : null,
        altre ? el('button', { type: 'button', class: 'secondario', testo: 'Passa alla prossima', title: 'Resta da fare: torna in coda finché Mirion è aperta', onclick: salta }) : null,
        el('button', { type: 'button', class: 'secondario altro-adesso', title: 'Rimandala, mettila in pausa, archiviala, segnala come «non serve più», aggiungi una sotto task', 'aria-haspopup': 'menu',
          onclick: e => { e.stopPropagation(); gesti.apriMenu(e.currentTarget) } }, ic('dots-three'), 'Altro'), el('span', { class: 'banner-lavagne' }, tastoLavagne())))
  } else centro.append(el('p', { class: 'grande', testo: 'Niente in coda.' }), el('p', { class: 'sopra', testo: 'Quando scrivi «- [ ]» in una nota, la cosa da fare compare qui.' }))
  // in cima, fissi, su tutta la larghezza, i prossimi giorni in piccolo (Marco, 25-11 sera: «i numeri del cervello mettimeli dentro
  // la card principale in modo permanente, in alto» · poi «oggi nel cervello lo sostituisci con i prossimi giorni: fammi in piccolo
  // i giorni e la fai funzionare da lì»): un clic su un giorno apre sotto le sue cose, un altro clic lo richiude
  // le cose del giorno toccato vanno sotto la task da fare (Marco, 25-11 sera: «se tocco una casella del calendario dammi anche le task
  // che ho quel giorno lì, sotto la task da fare»)
  const giorniPiccoli = giorni(s, ricarica, { compatta: true }) // lo stesso calendario in Task e in Agenda (Marco, 29-11: «agenda e task non deve cambiare il calendario, metti tutto in un posto solo»)
  // Mirion Social come terza scelta accanto a Task e Agenda, nella stessa card (Marco, 29-11: «con la stessa interfaccia di agenda e
  // task, deve aprirsi nella stessa dashboard»): la cosa da fare, i suoi numeri e sotto le sue card (post, recensioni)
  // Mirion Mail accanto a Task e Social (29-11): la sua card principale, con le schede in cima per tornare indietro
  if (vistaBanner === 'mail') {
    return cartaMail({ sopra: el('div', { class: 'banner-schede-fila' }, schede) })
  }
  if (vistaBanner === 'social') {
    const attesa = el('div', { class: 'banner-adesso' }, iconeAlto(true), el('h2', { testo: 'Adesso' }), el('p', { class: 'sopra', testo: 'Leggo Mirion Social dal Cervello…' }), giorniPiccoli.listaGiorno)
    const punto = el('nav', { class: 'il-punto', 'aria-label': 'I numeri di Mirion Social' })
    let sottoPunto = el('div', { hidden: true })
    // niente card singole sotto (Marco, 29-11: «le singole card togliele», «dashboard integrata»): resta solo la dashboard di Social,
    // con le tendine (centro-api.js), dove ci sono anche le cose che prima stavano nelle card di ogni API
    const carte = el('div', { class: 'banner-social-carte' })
    import('./centro-api.js').then(m => carte.prepend(m.socialDalVivo({ punto }))) // Mirion Social che funziona: stato, tendine, dati veri di Meta e Claude (29-11)
    datiCervello().then(d => {
      const { centro: c } = centroDi('social', d, () => rimetti(s, ricarica))
      c.append(giorniPiccoli.listaGiorno); attesa.replaceChildren(iconeAlto(true), ...c.childNodes)
      sottoPunto.replaceWith(sottoPunto = puntoTask(punto, d, 'social', () => rimetti(s, ricarica))) // i numeri cliccabili (Marco, 29-11)
      if (punto._vivi) punto.prepend(...punto._vivi)
    }, err => attesa.replaceChildren(el('h2', { testo: 'Adesso' }), el('p', { class: 'sopra', testo: 'Non riesco a leggere Mirion Social: ' + err.message })))
    return el('section', { class: 'banner banner-agenda banner-social', 'aria-label': 'Adesso: Mirion Social' }, giorniPiccoli, punto, sottoPunto, sinistra, attesa, carte)
  }
  centro.append(giorniPiccoli.listaGiorno, sinergieInAdesso()) // le estensioni che lavorano insieme, con il riassunto del mattino (sinergie.js)
  // l'arrivo unico in fondo ad Adesso (Marco, 29-11: «una cosa completamente integrata e semplice»): mail, commenti, recensioni,
  // messaggi, prenotazioni e incassi di tutte le API in una lista sola, con la risposta che scende dalla voce (arrivo.js)
  const arrivo = el('div', { class: 'banner-arrivo' })
  import('./arrivo.js').then(m => arrivo.replaceChildren(m.arrivoUnico()))
  // numeri e contenuti sotto «Ti aspetta» (Marco, 29-11: «il comparto grafico dei KPI e di programmazione dei contenuti»): i KPI
  // con la freccia, il grafico dei 30 giorni e il calendario dei post (numeri.js)
  const numeri = el('div', { class: 'banner-arrivo banner-numeri' })
  import('./numeri.js').then(m => numeri.replaceChildren(m.numeriEContenuti()))
  return el('section', { class: 'banner', 'aria-label': 'Adesso' }, giorniPiccoli, ilPunto(s), sinistra, centro, arrivo, numeri)
}

// il punto (Marco, 25-11 sera: «l'idea è implementare tutto nella card principale, in modo tale che da lì si sappia tutto, e poi si
// possono avere le card singole più specifiche»): in «Adesso» una riga con un numero per ogni cosa (task, notifiche, conti, rinnovi,
// progetti, cervello); ognuno porta alla sua pagina, e la card singola resta per chi la vuole più grande. I conti e le notifiche
// arrivano dopo, con la loro richiesta: se non rispondono, quel numero non c'è.
// i numeri dell'agenda, al posto di quelli delle task (Marco, 29-11: «cambia anche i parametri sovrastanti… con le cose dell'agenda»)
// Task e Agenda insieme (Marco, 29-11: «task e agenda mettile in task, unisci le cose»): in fondo ai numeri delle task, quelli
// dell'agenda che le task non dicono già (i prossimi 7 giorni, gli appuntamenti, gli impegni del calendario)
function vociAgenda (s, d) {
  const fine = new Date(s.oggi + 'T12:00'); fine.setDate(fine.getDate() + 7)
  const impegni = (s.calendario?.eventi ?? []).filter(e => e.giorno >= s.oggi && e.giorno <= fine.toISOString().slice(0, 10)).length
  const appuntamenti = d.dafare.filter(k => PAROLE.agenda.test(k.testo) || PAROLE.agenda.test(k.nota)).length
  const sette = numeriDi(d, 'agenda').find(v => /7 giorni/.test(v[2]))
  return [...(sette ? [['calendar-dots', sette[1], 'in 7 giorni']] : []), ['users-three', String(appuntamenti), appuntamenti === 1 ? 'appuntamento' : 'appuntamenti'], ['calendar-dots', String(impegni), 'in calendario']]
}
const VISTE_TASK = { scadute: ['scadute', 'warning'], dafare: ['da fare', 'target'], senzadata: ['senza data', 'notebook'], pausa: ['in pausa', 'eye-slash'], valutare: ['da valutare', 'clock'], archiviate: ['archiviate', 'folder-simple'], svolte: ['fatte', 'check-circle'] }
function ilPunto (s) {
  const voce = (icona, numero, nome, dove, { attento = false, titolo } = {}) => el('a', { class: 'punto-voce' + (attento ? ' attento' : ''), href: dove, title: titolo ?? `Apri: ${nome}` },
    ic(icona), el('b', { testo: numero }), el('span', { testo: nome }))
  const n = s.notiziario ?? {}
  const riga = el('nav', { class: 'il-punto', 'aria-label': 'Il punto' },
    voce('check-square', String(s.scadute ?? 0), s.scadute === 1 ? 'task scaduta' : 'task scadute', '#scadute', { attento: s.scadute > 0 }),
    // «progetti aperti» tolto (Marco, 29-11: «non serve»)
    voce('notebook', String(n.aggiornate ?? 0), 'note di oggi', '#scrivania?pagina=cervello'))
  // «notifiche da leggere» tolto (Marco, 29-11: «non serve», c'è la campanella in alto)
  // «da incassare» e «rinnovi» tolti da qui (Marco, 29-11: «non serve qui», «neanche questa»): stanno in Mirion Bank
  // i numeri delle task (Marco, 29-11: «metti queste piuttosto lì sopra così la card la possiamo levare»): gli stessi della card
  // Task, le tue; ognuno apre la stanza Task su quella vista. La card Task esce dalla scrivania (separateFuori)
  const note = riga.lastElementChild
  let delleTask = [...riga.children].slice(0, -1), agenda = []
  const rifai = () => riga.replaceChildren(...delleTask, note, ...agenda)
  api('/api/task').then(t => {
    if (!t) return
    const mie = diChi('mie')
    delleTask = Object.entries(VISTE_TASK).map(([id, [nome, icona]]) => { const q = (t[id] ?? []).filter(mie).length
      return voce(icona, String(q), nome, '#scadute?vista=' + id, { attento: id === 'scadute' && q > 0 }) }); rifai()
  }).catch(() => {})
  datiCervello().then(d => { agenda = vociAgenda(s, d).map(([icona, v, nome]) => voce(icona, v, nome, '#calendario', { titolo: 'Apri il calendario' })); rifai() }).catch(() => {})
  return riga
}

// l'ultima notifica, in mezzo fra il calendario e i progetti (Marco, 25-11 sera: «in mezzo allo spazio visualizza l'ultima notifica»):
// una riga sola; un clic porta dove dice la notifica, o a tutte le notifiche
// le ultime notifiche, una alla volta con le frecce (Marco, 25-11 notte: «non darmi la possibilità di annullare le notifiche e
// dammi la possibilità di scorrerle verso un massimale, non farle ricominciare… dagli una lunghezza limite sempre uguale e centrali,
// in caso sia la scritta più piccoli, così hanno sempre la stessa posizione»): le ultime 20, lette e da leggere; le frecce si fermano
// alla prima e all'ultima; il riquadro è largo sempre uguale, il testo centrato, più piccolo se è lungo
const MAX_NOTIFICHE = 20
let notificaVista = 0
function ultimaNotifica () {
  const posto = el('div', { class: 'ultima-notifica', role: 'status', 'aria-label': 'Le ultime notifiche' })
  api('/api/notifiche?quante=' + MAX_NOTIFICHE).then(r => {
    const voci = r?.voci ?? []
    if (!voci.length) return posto.replaceChildren(el('a', { class: 'ultima-notifica-voce vuota', href: '#scrivania?pagina=notifiche' }, ic('bell'), el('span', { testo: 'Nessuna notifica' })))
    if (notificaVista >= voci.length) notificaVista = 0
    const voce = n => {
      const d = new Date(n.quando), oggi = d.toDateString() === new Date().toDateString()
      const ora = oggi ? d.toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' }) : d.toLocaleDateString('it-IT', { day: 'numeric', month: 'short' })
      const lunga = n.testo.length > 70 ? ' molto-lunga' : n.testo.length > 40 ? ' lunga' : ''
      return el('a', { class: 'ultima-notifica-voce' + (n.letta ? '' : ' da-leggere') + lunga, href: n.dove || '#scrivania?pagina=notifiche', title: n.testo },
        ic('bell'), el('small', { testo: ora }), el('span', { testo: n.testo }))
    }
    posto.replaceChildren(sfoglia(voci, voce, { prima: 'La notifica più nuova', dopo: 'La notifica più vecchia', gira: false, indice: () => notificaVista, scegli: i => { notificaVista = i } }))
  }).catch(() => {})
  return posto
}

let giornoAperto = null // nella fila piccola in cima ad «Adesso»: il giorno aperto, o nessuno
function giorni (s, ricarica, { compatta = false, agenda = false } = {}) {
  const elenco = []
  for (let d = new Date(s.oggi + 'T12:00'); d.toISOString().slice(0, 10) <= s.fine; d.setDate(d.getDate() + 1)) elenco.push(d.toISOString().slice(0, 10))
  if (!elenco.includes(giornoScelto)) giornoScelto = s.oggi
  // con la scheda Agenda (banner) i giorni contano solo le cose dell'agenda: appuntamenti, riunioni, visite… e gli impegni del calendario
  const prossime = agenda ? s.prossime.filter(k => PAROLE.agenda.test(k.testo) || PAROLE.agenda.test(k.nota)) : s.prossime
  const eventi = s.calendario?.eventi ?? [], conta = g => prossime.filter(k => k.data === g).length + eventi.filter(e => e.giorno === g).length
  const lista = el('div', { class: 'giorno-lista' }), schede = el('div', { class: 'giorni-schede', role: 'tablist', 'aria-label': 'Scegli il giorno' })
  // il clic sul testo: la cosa sale in «Adesso», la pagina torna su e il primo «Fallo con…» è già sotto il dito
  const inAdesso = (k, riga) => {
    scelta = chiave(k); saltate.delete(scelta)
    lista.querySelectorAll('.in-adesso').forEach(r => r.classList.remove('in-adesso')); riga.classList.add('in-adesso')
    // «Adesso» dietro un'altra scheda della cartella, rimpicciolito o tolto: torna davanti e la scrivania si ridisegna
    // dentro la card unica «Adesso» è già lì: si ridisegna solo il banner (mostraCasella accenderebbe la card «Adesso» spenta)
    if ((mostraCasella('adesso') || !document.querySelector('.banner'))) tutta() // la scelta è già in «Adesso» quando si ridisegna
    else rimetti(s, ricarica)
    const visto = document.querySelector('.banner')
    if (!visto) return
    visto.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' })
    visto.querySelector('.banner-adesso .ia')?.focus({ preventScroll: true })
  }
  const disegna = () => {
    const scelto = compatta ? giornoAperto : giornoScelto
    schede.replaceChildren(...elenco.map(g => el('button', { type: 'button', role: 'tab', 'aria-selected': String(g === scelto), onclick: () => { if (compatta) giornoAperto = giornoAperto === g ? null : g; else giornoScelto = g; disegna() } },
      el('span', { testo: g === s.oggi ? 'Oggi' : quando(g) === 'domani' ? 'Domani' : new Date(g + 'T12:00').toLocaleDateString('it-IT', { weekday: 'short' }) }),
      el('b', { testo: new Date(g + 'T12:00').getDate() }), conta(g) ? el('i', { testo: conta(g) }) : null)))
    lista.hidden = !scelto
    if (!scelto) return lista.replaceChildren()
    // tutta la settimana (Marco, 29-11: «la settimana mettila qui»): un clic su «I prossimi giorni» apre sotto tutte le cose dei
    // prossimi giorni, per giorno, al posto della card «La settimana» (eliminata, libreria.js)
    const settimana = scelto === 'settimana'
    const cose = (settimana ? prossime.filter(k => k.data && k.data >= s.oggi && k.data <= elenco[elenco.length - 1]) : prossime.filter(k => k.data === scelto)).sort((a, b) => (a.data ?? '').localeCompare(b.data ?? '') || (a.ora ?? '99').localeCompare(b.ora ?? '99'))
    const impegni = settimana ? eventi.filter(e => elenco.includes(e.giorno)) : eventi.filter(e => e.giorno === scelto)
    const nomeGiorno = settimana ? 'La settimana' : scelto === s.oggi ? 'Oggi' : quando(scelto) === 'domani' ? 'Domani' : new Date(scelto + 'T12:00').toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long' })
    lista.replaceChildren(compatta ? el('div', { class: 'giorno-lista-cima' }, el('span', { class: 'sopra piccolo', testo: nomeGiorno }),
      el('button', { type: 'button', class: 'riquadro-tasto', title: 'Chiudi il giorno', 'aria-label': 'Chiudi il giorno', onclick: () => { giornoAperto = null; disegna() } }, ic('x'))) : '',
    el('ul', { class: 'caselle in-fila' },
      ...impegni.map(e => el('li', { class: 'impegno' }, el('b', { testo: (settimana ? quando(e.giorno) + ' · ' : '') + (e.ora ?? 'tutto il giorno') }), el('span', { testo: e.titolo ?? 'Impegno' }))),
      ...cose.map(k => { const r = casella(k, { mostraData: settimana, dopo: ricarica, scegli: inAdesso }); r.classList.toggle('in-adesso', chiave(k) === scelta); return r }),
      !cose.length && !impegni.length && el('li', { class: 'vuoto', testo: 'Niente in programma.' })))
  }
  disegna()
  if (compatta) {
    // la lista del giorno la mette il banner dove serve: sotto la task da fare
    lista.classList.add('giorno-in-adesso')
    return Object.assign(el('div', { class: 'giorni-piccoli', role: 'group', 'aria-label': 'I prossimi giorni e i progetti' },
      el('div', { class: 'giorni-piccoli-fila' }, el('button', { type: 'button', class: 'giorni-etichetta sopra piccolo', 'aria-pressed': String(giornoAperto === 'settimana'), title: 'Tutta la settimana, qui sotto', onclick: () => { giornoAperto = giornoAperto === 'settimana' ? null : 'settimana'; disegna() } }, agenda ? 'L\'agenda' : 'I prossimi giorni'), schede,
        el('a', { class: 'quieto piccolo', href: '#calendario', title: 'Il mese, con le task' }, ic('calendar-dots'))),
      ultimaNotifica(), progettiPiccoli(s.progetti)), { listaGiorno: lista })
  }
  return el('section', { class: 'fascia giorni', 'aria-labelledby': 'giorni-t' },
    // il giorno scelto si apre in Google Calendar (Marco, 21-11: «sui giorni dammi modo di poterlo aprire con Google Calendar»)
    el('header', {}, el('h2', { id: 'giorni-t', testo: 'I prossimi giorni' }), !s.calendario?.collegato && el('a', { class: 'sopra piccolo', href: '#impostazioni', testo: 'Collega il calendario di Google' }),
      el('span', { class: 'bottoni' }, el('button', { type: 'button', class: 'secondario piccolo', title: 'Apri il giorno scelto in Google Calendar', onclick: () => apriGoogle(giornoScelto) }, ic('calendar-dots'), 'Apri in Google Calendar'),
        el('a', { class: 'secondario piccolo', href: '#calendario', title: 'Il mese, con le task: si aggiungono e si assegnano' }, 'Il calendario di Mirion'))),
    el('div', { class: 'giorni-corpo' }, schede, lista))
}

// Google Calendar sul giorno: si apre nel browser (main.cjs manda fuori i link https)
export const apriGoogle = g => { const [a, m, d] = String(g).split('-'); window.open(`https://calendar.google.com/calendar/r/day/${a}/${+m}/${+d}`, '_blank', 'noopener') }

// 3. oggi nel cervello e la manutenzione, in una riga sola. Ogni cifra si apre: cosa c'è dentro e, per quelle del giorno, lo storico
// (dentro-cervello.js). Le cifre si spostano trascinandole e si tolgono con ✕, come le caselle; quelle tolte si rimettono sotto (Marco, 22-11)
const NOMI_CIFRE = { toccate: 'note toccate oggi', nuove: 'note nuove oggi', chiuse: 'cose chiuse oggi', ia: 'lavori con l’IA oggi', note: 'note in tutto', aperte: 'cose aperte', lavagne: 'lavagne', scadute: 'scadute', rotti: 'collegamenti rotti', ferme: 'note ferme da 3 mesi' }
const DEL_GIORNO = new Set(['toccate', 'nuove', 'chiuse', 'ia'])
function cervello (s) {
  const n = s.notiziario ?? {}, a = n.azioni ?? {}, t = s.totali ?? {}
  const valori = { toccate: n.aggiornate ?? 0, nuove: n.nuove ?? 0, chiuse: a.fatta ?? 0, ia: a.ia ?? 0, note: t.note ?? 0, aperte: t.caselle ?? 0, lavagne: t.lavagne ?? 0, scadute: t.scadute ?? 0, rotti: t.rotti ?? 0, ferme: t.ferme ?? 0 }
  const attente = { scadute: t.scadute, rotti: t.rotti }
  const c = MISURA.d?.cifre ?? { ordine: Object.keys(NOMI_CIFRE), nascoste: [] }
  const fila = el('div', { class: 'cifre in-fila', 'data-non-trascinare': '' }) // le cifre si spostano fra loro, la casella resta ferma
  for (const id of c.ordine) if (!c.nascoste.includes(id) && NOMI_CIFRE[id]) fila.append(el('div', { class: 'cifra-posto', 'data-id': id },
    el('button', { type: 'button', class: 'cifra' + (attente[id] ? ' attento' : '') + (DEL_GIORNO.has(id) ? ' del-giorno' : ''), title: DEL_GIORNO.has(id) ? 'Apri: cosa c’è dentro, e i giorni passati' : 'Apri: cosa c’è dentro', onclick: () => apriCifra(id) },
      el('b', { testo: Number(valori[id]).toLocaleString('it-IT') }), el('span', { testo: NOMI_CIFRE[id] })),
    el('button', { type: 'button', class: 'cifra-togli', title: 'Togli questa cifra', 'aria-label': `Togli «${NOMI_CIFRE[id]}»`, onclick: () => { c.nascoste.push(id); salva({ subito: true }) } }, ic('x'))))
  ordinabile(fila, { fatto: ids => { c.ordine = [...ids, ...c.ordine.filter(x => !ids.includes(x))]; salva() } })
  const tolte = c.nascoste.filter(id => NOMI_CIFRE[id])
  return el('section', { class: 'fascia cervello', 'aria-labelledby': 'cerv-t' },
    el('header', {}, el('h2', { id: 'cerv-t', testo: 'Oggi nel cervello' }), el('span', { class: 'sopra piccolo', testo: 'un clic su una cifra: cosa c’è dentro · trascinale per spostarle' })),
    // la scansione la fa Mirion con «Aggiornami», in alto (Marco, 21-11: «togli solo la scansione con Claude»)
    fila,
    tolte.length ? el('div', { class: 'cifre-tolte' }, el('span', { class: 'sopra piccolo', testo: 'Tolte:' }), ...tolte.map(id => el('button', { type: 'button', class: 'quieto piccolo', title: 'Rimettila', onclick: () => { c.nascoste = c.nascoste.filter(x => x !== id); salva({ subito: true }) } }, ic('plus'), NOMI_CIFRE[id]))) : null,
    n.esempi?.length ? el('ul', { class: 'toccate' }, el('li', { class: 'sopra piccolo', testo: 'Toccate oggi:' }), ...n.esempi.slice(0, 6).map(f => el('li', {}, el('a', { href: '#cerca?n=' + encodeURIComponent(f), testo: nomeNota(f) }), obsidian(f, '')))) : null)
}

// 5. le cose senza data, in colonne che scorrono
function senzaData (s, ricarica) {
  return el('section', { class: 'fascia senza-data', 'aria-labelledby': 'sd-t' },
    el('header', {}, el('h2', { id: 'sd-t', testo: `Senza data (${s.quanteSenzaData})` }), s.quanteSenzaData > s.senzaData.length && el('span', { class: 'sopra piccolo', testo: `qui le prime ${s.senzaData.length}; le altre con Ctrl+K` })),
    el('ul', { class: 'caselle in-fila' }, ...s.senzaData.map(k => casella(k, { dopo: ricarica }))))
}
