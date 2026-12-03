// Le card di un'estensione del catalogo (catalogo-estensioni.js): la principale come «Adesso» e le singole. Lavorano già sul
// Cervello (Marco, 29-11-2026: «bypassa anche l'installazione, devono funzionare già sul vault»): i numeri, la cosa da fare adesso e
// le liste vengono dalle task del vault e da «Clienti e conti» (estensioni-cervello.js). L'API esterna resta un di più, da collegare
// quando la paghi (Marco, 28-11: «l'obiettivo è usare Mirion, connubio di IA con API, per la dashboard ultimate»). Mirion Bank ha le sue (bank.js).
import { el, api, notifica, quando, festa } from './base.js'
import { ic } from './icone.js'
import { obsidian } from './ia.js'
import { CATALOGO } from './catalogo-estensioni.js'
import { apiScelta, scegliApi } from './estensioni.js'
import { datiCervello, taskDi, numeriDi, giorniDa } from './estensioni-cervello.js'
import { cartaProva, cartaVera, NUMERI_PROVA, ADESSO_PROVA } from './estensione-carte.js'
import { propriaDi, sopraDi } from './carte-registro.js'
import { cartaMail } from './estensioni/mail.js'

const vuoto = t => el('p', { class: 'vuoto', testo: t })
const notaBreve = n => String(n ?? '').split('/').pop().replace(/\.md$/, '')
const chiave = k => k.nota + ':' + k.riga
const saltate = {}

// il collegamento: un di più. L'estensione lavora già sul Cervello; l'API porta quello che nel vault non c'è (la chiave vera non
// passa mai da qui: andrà nel server di Mirion)
export function collegamento (ext, rifai, intera = false) {
  const e = CATALOGO[ext], scelta = apiScelta(ext), s = e.api.find(([k]) => k === scelta)
  return el('div', { class: 'est-api' + (intera ? ' intera' : '') },
    el('span', { class: 'est-api-segno' }, ic('lock')),
    el('div', {}, el('b', { testo: s ? `In più: ${s[1]}` : 'Lavora già sul tuo Cervello' }),
      el('small', { class: 'sopra', testo: s ? `Scelto ${s[1]} (${s[2]}): si aggiunge quando la sua API è nel server di Mirion. La paghi e la colleghi tu, la chiave non passa da qui.`
        : `Legge le task e le note del vault. In più, quando vuoi, colleghi ${e.cosa}: porta i dati che nel vault non ci sono.` })),
    intera ? el('div', { class: 'est-api-scelte', role: 'group', 'aria-label': 'Con cosa collegare ' + e.cosa }, ...e.api.map(([k, n, costo]) =>
      el('button', { type: 'button', class: 'secondario piccolo', 'aria-pressed': String(k === scelta), title: costo, onclick: () => { scegliApi(ext, k === scelta ? null : k); rifai() } }, n, el('small', { testo: ' · ' + costo })))) : null)
}

// segna fatta una task del vault (la stessa mossa di «Adesso»)
async function fatta (k, e, rifai) {
  const b = e.currentTarget; b.disabled = true
  try { await api('/api/casella', { nota: k.nota, riga: k.riga, testo: k.testo, stato: 'fatta' }); festa(e.clientX, e.clientY); notifica('Fatta: segnata anche nel Cervello.'); await datiCervello(true); rifai() } catch (err) { b.disabled = false; notifica(err.message, { tipo: 'sempre' }) }
}

// il centro «Adesso» di un'estensione: la prima cosa da fare, ✓ Fatta, Passa alla prossima, Obsidian
export function centroDi (ext, d, rifai) {
  const e = CATALOGO[ext], salta = saltate[ext] ??= new Set()
  let fila = taskDi(d, ext)
  if (fila.length && fila.every(k => salta.has(chiave(k)))) salta.clear()
  fila = fila.filter(k => !salta.has(chiave(k)))
  const prima = fila[0]
  const centro = el('div', { class: 'banner-adesso' }, el('h2', { testo: 'Adesso' }))
  const ap = ADESSO_PROVA[ext]
  if (!prima && ap) centro.append(el('p', { class: 'grande' + (ap[2] ? ' attenzione' : ''), testo: ap[0] }), el('p', { class: 'sopra', testo: ap[1] + ' · prova: il dato vero arriva con l\'API' }))
  else if (!prima) centro.append(el('p', { class: 'grande', testo: `Niente da fare per ${e.nome} nel Cervello.` }), el('p', { class: 'sopra', testo: `Le task che parlano di ${e.cosa} arrivano qui da sole, appena le scrivi in Obsidian.` }))
  else centro.append(el('p', { class: 'grande' + (prima.scaduta ? ' attenzione' : ''), testo: prima.testo.replace(/📅\s*\S+/g, '').trim() }),
    el('p', { class: 'sopra', testo: `${notaBreve(prima.nota)}${prima.data ? (prima.scaduta ? ' · scaduta ' : ' · ') + quando(prima.data) : ''}${fila.length > 1 ? ` · poi altre ${fila.length - 1}` : ''}` }),
    el('div', { class: 'bottoni' }, obsidian(prima.nota)),
    el('div', { class: 'avanti' },
      el('button', { type: 'button', class: 'secondario fatta', onclick: ev => fatta(prima, ev, rifai) }, '✓ Fatta'),
      el('button', { type: 'button', class: 'secondario', onclick: () => { salta.add(chiave(prima)); rifai() } }, 'Passa alla prossima')))
  centro.append(el('p', { class: 'sopra est-con-ia' }, ic('sparkle'), ' Con Mirion IA: ogni cosa che arriva da qui ha la risposta o il passo dopo già pronto, e tu approvi.'))
  return { centro, fila }
}

function principale (ext, d, rifai) {
  const e = CATALOGO[ext], { centro, fila } = centroDi(ext, d, rifai)
  const punto = el('nav', { class: 'il-punto', 'aria-label': 'I numeri di ' + e.nome })
  const sotto = puntoTask(punto, d, ext, rifai, NUMERI_PROVA[ext] ? 1 : 9)
  // i numeri di prova di quello che porterà l'API (estensione-carte.js), segnati come prova
  punto.append(...(NUMERI_PROVA[ext] ?? []).map(([icona, v, nome, attento]) => el('span', { class: 'punto-voce prova' + (attento ? ' attento' : ''), title: 'Prova: il numero vero arriva con l\'API' }, ic(icona), el('b', { testo: v }), el('span', { testo: nome }))))
  return el('section', { class: 'banner banner-estensione', 'aria-label': e.nome },
    punto, sotto,
    el('div', { class: 'banner-saluto' },
      el('p', { class: 'sopra', testo: new Date().toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long' }) }),
      el('h1', { testo: e.nome }),
      el('p', { class: 'sopra', testo: `${fila.length} ${fila.length === 1 ? 'cosa' : 'cose'} dal Cervello per ${e.cosa}` })),
    centro) // il collegamento sta in Impostazioni (Marco, 29-11: «mettilo in impostazioni»)
}

// i numeri delle task cliccabili (Marco, 29-11: «falli cliccabili», sui contatori «61 da fare · 1 scadute · 1 per oggi»): un clic
// sul numero fa scendere sotto la riga la lista di quelle task (tutte, solo le scadute, solo quelle di oggi…), con la spunta e
// Obsidian; un altro clic la richiude. Gli altri numeri (euro, clienti, richieste a Claude) restano come sono.
// Riempie la riga «punto» e restituisce la tendina, da mettere subito sotto la riga.
const FILTRI_PUNTO = {
  'da fare': [() => true, '#scadute?vista=dafare'],
  scadute: [k => k.scaduta, '#scadute?vista=scadute'],
  'per oggi': [(k, d) => k.data === d.oggi],
  'nei prossimi 7 giorni': [(k, d) => Boolean(k.data && k.data <= giorniDa(d.oggi, 7))],
  'task sui dati': [() => true],
}
export function puntoTask (punto, d, ext, rifai, quante = 9) {
  const sotto = el('div', { class: 'punto-tendina', hidden: true })
  let aperta = null
  const tasti = numeriDi(d, ext).slice(0, quante).map(([icona, v, nome, attento]) => {
    const dentro = [ic(icona), el('b', { testo: v }), el('span', { testo: nome })]
    if (!FILTRI_PUNTO[nome]) return el('span', { class: 'punto-voce' + (attento ? ' attento' : '') }, ...dentro)
    return el('button', { type: 'button', class: 'punto-voce' + (attento ? ' attento' : ''), 'aria-expanded': 'false', 'data-nome': nome, title: 'Mostra: ' + nome, onclick: () => apri(aperta === nome ? null : nome) }, ...dentro)
  })
  const apri = nome => {
    aperta = nome
    tasti.forEach(t => { if (t.dataset?.nome) { const su = t.dataset.nome === nome; t.classList.toggle('aperta', su); t.setAttribute('aria-expanded', String(su)) } })
    if (!nome) { sotto.hidden = true; return sotto.replaceChildren() }
    const [tiene, stanza] = FILTRI_PUNTO[nome]
    const lista = taskDi(d, ext).filter(k => tiene(k, d))
    const t = tasti.find(x => x.dataset?.nome === nome)
    sotto.style.setProperty('--da', `${t.offsetLeft + t.offsetWidth / 2}px`) // la tendina parte dal numero toccato
    sotto.replaceChildren(
      el('header', { class: 'punto-tendina-cima' }, el('b', { testo: `${lista.length} ${nome}` }),
        stanza ? el('a', { class: 'quieto piccolo', href: stanza, testo: 'Apri in Task' }) : null,
        el('button', { type: 'button', class: 'quieto piccolo', 'aria-label': 'Chiudi', onclick: () => apri(null) }, ic('x'))),
      lista.length ? listaTask(lista, rifai, 30) : vuoto('Nessuna task qui.'))
    sotto.hidden = false
    sotto.classList.remove('scende'); void sotto.offsetWidth; sotto.classList.add('scende')
  }
  punto.replaceChildren(...tasti)
  return sotto
}

// una lista di task del vault, con la spunta e Obsidian
function listaTask (lista, rifai, quante = 8) {
  return el('ul', { class: 'est-lista' }, ...lista.slice(0, quante).map(k => el('li', { class: k.scaduta ? 'scaduta' : '' },
    el('button', { type: 'button', class: 'quieto piccolo', title: 'Segna fatta', 'aria-label': 'Segna fatta: ' + k.testo, onclick: ev => fatta(k, ev, rifai) }, ic('check')),
    el('span', {}, el('span', { testo: k.testo.replace(/📅\s*\S+/g, '').trim() }), el('small', { class: 'sopra', testo: ` · ${notaBreve(k.nota)}${k.data ? ' · ' + quando(k.data) : ''}` })),
    obsidian(k.nota, ''))),
  lista.length > quante ? el('li', { class: 'sopra' }, el('small', { testo: `e altre ${lista.length - quante}` })) : null)
}

async function singola (ext, quale, d, rifai) {
  const c = CATALOGO[ext].carte[quale]
  const cima = el('div', { class: 'est-carta-cima' }, el('span', { class: 'est-api-segno' }, ic(c[1])), el('b', { testo: c[0] }))
  // le card che si disegnano da sole (le API di Social…): niente lista del Cervello
  const propria = propriaDi(ext, quale)
  if (propria) return el('div', { class: 'est-carta' }, cima, await propria(rifai), el('p', { class: 'sopra', testo: c[4] }))
  // i dati veri che ci sono già (Clienti e conti, la verifica P.IVA), poi la card sviluppata: le righe vere dell'API se c'è,
  // se no quelle di prova con la tendina; sotto, le task del Cervello che parlano di questa card (carte-registro.js)
  const sopra = await sopraDi(ext, quale)?.(d, rifai) ?? null
  const lista = taskDi(d, ext, quale)
  const sviluppata = await cartaVera(ext, quale, rifai) ?? (sopra ? null : cartaProva(ext, quale, rifai))
  return el('div', { class: 'est-carta' }, cima,
    sopra, sviluppata,
    lista.length ? [sviluppata ? el('p', { class: 'sopra est-dal-cervello', testo: 'Dal tuo Cervello' }) : null, listaTask(lista, rifai)] : sopra || sviluppata ? null : vuoto(`Niente nel Cervello per ora: le task che parlano di questo arrivano qui da sole.`),
    sviluppata ? null : el('p', { class: 'sopra', testo: c[4] }))
}

export function cartaEstensione (ext, quale) {
  // Mirion Mail ha la sua card principale, con la posta di Gmail (estensioni/mail.js, 29-11); le singole sono nel registro
  if (ext === 'mail' && quale === 'principale') return cartaMail()
  const box = el('div', { class: 'est-box' }, vuoto('Leggo il Cervello…'))
  const rifai = () => disegna().then(n => box.replaceChildren(n), err => box.replaceChildren(vuoto('Non riesco a leggere il Cervello: ' + err.message)))
  const disegna = async () => {
    if (!CATALOGO[ext]) return vuoto('Questa estensione non c\'è più: togli la card con la ✕.')
    if (quale === 'api') return collegamento(ext, rifai, true)
    const d = await datiCervello()
    if (quale === 'principale') return principale(ext, d, rifai)
    return CATALOGO[ext].carte[quale] ? singola(ext, quale, d, rifai) : vuoto('Questa card non c\'è più: toglila con la ✕.')
  }
  rifai()
  return box
}
