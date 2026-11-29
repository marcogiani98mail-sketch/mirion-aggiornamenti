// Mirion Bank, la prima estensione di Mirion (Marco, 28-11-2026: «sostituire Mirion Alpha con la Mirion che c'è già, con la funzione
// delle card singole e di una card come quella che c'è sopra [Adesso], così da avere le estensioni… che funzionino divise e
// singolarmente sull'app desktop»). Un'estensione è: un selettore suo fra le icone in cima (scrivania.js, cartellaDi), una card
// principale come «Adesso» (in cima i numeri, a sinistra il saluto, a destra la cosa da fare adesso con i suoi bottoni) e le card
// singole. Si accende e si spegne da sola (estensioni.js): spenta, le sue card non si disegnano e il selettore resta, attenuato.
// I dati sono quelli di «Clienti e conti» (server/nucleo.mjs, /api/nucleo): niente di nuovo nel server, arriva con le pagine dal web.
import { el, api, notifica, oggiISO, quando, festa } from './base.js'
import { obsidian } from './ia.js'
import { ic } from './icone.js'
import { API_ESTENSIONI, apiScelta, scegliApi } from './estensioni.js'
import { listaIncassare, listaRinnovi, listaPreventivi, cifre, fisco, moduloIncasso, ultimiIncassi, elencoClienti } from './conti.js'

export const BANK = { chiave: 'bank', nome: 'Mirion Bank', icona: 'briefcase' }
// le card: id «p.bank.<card>» → [titolo, icona, parola sotto l'icona, sottocategoria, larghezza]
export const CARTE_BANK = {
  principale: ['Mirion Bank', 'target', 'Principale', 'La card principale', 12],
  incassare: ['Da incassare', 'briefcase', 'Incassare', 'I soldi che arrivano', 6],
  incassi: ['Ultimi incassi', 'check-circle', 'Incassi', 'I soldi che arrivano', 6],
  registra: ['Registra un incasso', 'plus', 'Registra', 'I soldi che arrivano', 6],
  rinnovi: ['Rinnovi', 'arrows-clockwise', 'Rinnovi', 'I clienti', 6],
  preventivi: ['Preventivi aperti', 'pencil-simple-line', 'Preventivi', 'I clienti', 6],
  clienti: ['Clienti', 'users-three', 'Clienti', 'I clienti', 6],
  fisco: ['Tasse e soglia', 'target', 'Fisco', 'Il fisco', 6],
  banca: ['La banca', 'lock', 'Banca', 'Il collegamento', 6],
}
export const ORDINE_BANK = ['La card principale', 'I soldi che arrivano', 'I clienti', 'Il fisco', 'Il collegamento']
const euro = n => (Number(n) || 0).toLocaleString('it-IT', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 })
const vuoto = t => el('p', { class: 'vuoto', testo: t })

// una volta sola le card di Mirion Bank entrano nella scrivania principale, tutte nel selettore (le metti tu con un clic)
export function bankSullaScrivania (s) {
  // in ogni scrivania che apri, una volta sola (prima solo in quella con id «principale»: la scrivania di Marco ha un altro id e il
  // selettore non compariva, 29-11)
  if (!s?.riquadri) return false
  const flag = 'mirion:bank-sulla-scrivania:2:' + s.id
  let fatto = false; try { fatto = localStorage.getItem(flag) === '1' } catch { }
  if (fatto) return false
  try { localStorage.setItem(flag, '1') } catch { }
  const nuove = Object.entries(CARTE_BANK).map(([k, c]) => ({ id: 'p.bank.' + k, larghezza: c[4], altezza: null, piccolo: false, nascosto: true, gruppo: null, colore: null }))
    .filter(r => !s.riquadri.some(x => x.id === r.id))
  if (!nuove.length) return false
  s.riquadri = [...s.riquadri, ...nuove]
  return true
}

// la coda di «Adesso» dei soldi: prima le fatture scadute, poi i rinnovi passati, le fatture che scadono, i rinnovi in arrivo,
// i preventivi scaduti da richiamare
const chiave = x => x.tipo + ':' + x.nota
let saltate = new Set()
function coda (d) {
  const f = d.daIncassare?.voci ?? [], r = d.rinnovi?.voci ?? [], p = d.preventivi?.voci ?? []
  const tutte = [
    ...f.filter(x => x.scaduta).map(x => ({ tipo: 'fattura', x, nota: x.nota, titolo: `Incassare la fattura ${x.numero} di ${x.cliente || 'un cliente'}`, sotto: `scaduta ${quando(x.scadenza)} · ${euro(x.totale)}`, attento: true })),
    ...r.filter(x => x.passato).map(x => ({ tipo: 'rinnovo', x, nota: x.nota, titolo: `Rinnovare «${x.servizio}» per ${x.cliente || 'un cliente'}`, sotto: `scaduto ${quando(x.rinnovo)} · ${euro(x.canone)} ogni ${x.periodo}`, attento: true })),
    ...f.filter(x => !x.scaduta).map(x => ({ tipo: 'fattura', x, nota: x.nota, titolo: `Fattura ${x.numero} di ${x.cliente || 'un cliente'} da incassare`, sotto: `${x.scadenza ? 'scade ' + quando(x.scadenza) : 'senza scadenza'} · ${euro(x.totale)}` })),
    ...r.filter(x => !x.passato).map(x => ({ tipo: 'rinnovo', x, nota: x.nota, titolo: `«${x.servizio}» di ${x.cliente || 'un cliente'} si rinnova`, sotto: `${quando(x.rinnovo)} · ${euro(x.canone)}` })),
    ...p.filter(x => x.scaduto).map(x => ({ tipo: 'preventivo', x, nota: x.nota, titolo: `Richiamare ${x.cliente || 'il cliente'} per il preventivo ${x.numero}`, sotto: `scaduto ${quando(x.valido_fino)} · ${euro(x.totale)}` })),
  ]
  if (tutte.length && tutte.every(t => saltate.has(chiave(t)))) saltate = new Set()
  return tutte.filter(t => !saltate.has(chiave(t)))
}

// ---- la card principale, come «Adesso» ----
function principale (d, rifai) {
  const s = d.soglia ?? {}, fila = coda(d), prima = fila[0]
  const voce = (icona, numero, nome, dove, attento = false) => el('a', { class: 'punto-voce' + (attento ? ' attento' : ''), href: dove, title: 'Apri: ' + nome }, ic(icona), el('b', { testo: numero }), el('span', { testo: nome }))
  const punto = el('nav', { class: 'il-punto', 'aria-label': 'I numeri di Mirion Bank' },
    voce('check-circle', euro(d.mese?.incassato), 'incassato nel mese', '#conti'),
    voce('briefcase', euro(d.daIncassare?.totale), 'da incassare', '#conti', (d.daIncassare?.scadute ?? 0) > 0),
    voce('arrows-clockwise', euro(d.mese?.ricorrente), 'ricorrente al mese', '#conti'),
    voce('pencil-simple-line', String(d.preventivi?.voci?.length ?? 0), 'preventivi aperti', '#conti'),
    s.usata != null ? voce('target', Math.round(s.usata * 100) + '%', 'della soglia forfettario', '#conti', s.usata >= 0.85) : null,
    d.fiscale?.pronta ? voce('notebook', euro(d.fiscale.totale), 'da mettere da parte', '#conti') : null)
  const sinistra = el('div', { class: 'banner-saluto' },
    el('p', { class: 'sopra', testo: new Date().toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long' }) }),
    el('h1', { testo: 'I tuoi soldi' }),
    el('p', { class: 'sopra', testo: `${euro(d.mese?.anno)} incassati nell'anno · ${d.clienti?.attivi ?? 0} ${d.clienti?.attivi === 1 ? 'cliente attivo' : 'clienti attivi'}${d.daIncassare?.scadute ? ` · ${d.daIncassare.scadute} ${d.daIncassare.scadute === 1 ? 'fattura scaduta' : 'fatture scadute'}` : ''}` }))
  const centro = el('div', { class: 'banner-adesso' }, el('h2', { testo: 'Adesso' }))
  if (!prima) centro.append(el('p', { class: 'grande', testo: 'Niente da incassare né da rinnovare. I conti sono in pari.' }), el('p', { class: 'sopra', testo: 'Le fatture, i rinnovi e i preventivi arrivano qui appena ci sono.' }))
  else {
    const altre = fila.length - 1
    const salta = () => { saltate.add(chiave(prima)); rifai() }
    const pagata = async e => {
      const b = e.currentTarget; b.disabled = true
      try { await api('/api/nucleo/pagata', { nota: prima.nota, data: oggiISO() }); festa(e.clientX, e.clientY); notifica(`Fattura ${prima.x.numero} pagata: è negli incassi del mese.`); rifai() } catch (err) { b.disabled = false; notifica(err.message, { tipo: 'sempre' }) }
    }
    centro.append(el('p', { class: 'grande' + (prima.attento ? ' attenzione' : ''), testo: prima.titolo }),
      el('p', { class: 'sopra', testo: prima.sotto + (altre ? ` · poi altre ${altre}` : '') }),
      el('div', { class: 'bottoni' }, obsidian(prima.nota)),
      el('div', { class: 'avanti' },
        prima.tipo === 'fattura' ? el('button', { type: 'button', class: 'secondario fatta', onclick: pagata }, '✓ Pagata oggi') : null,
        el('button', { type: 'button', class: 'secondario', onclick: salta }, 'Passa alla prossima'),
        el('a', { class: 'secondario', href: '#conti' }, 'Apri i conti')))
  }
  return el('section', { class: 'banner banner-estensione', 'aria-label': 'Mirion Bank' }, punto, sinistra, centro, statoApi(rifai))
}

// ---- il collegamento con la banca (estensioni.js): quale servizio, e se è già collegato ----
function statoApi (rifai, intera = false) {
  const a = API_ESTENSIONI.bank, scelta = apiScelta('bank'), nome = a.servizi.find(([k]) => k === scelta)?.[1]
  const scegli = el('div', { class: 'est-api-scelte', role: 'group', 'aria-label': 'Con cosa collegare la banca' }, ...a.servizi.map(([k, n]) =>
    el('button', { type: 'button', class: 'secondario piccolo', 'aria-pressed': String(k === scelta), onclick: () => { scegliApi('bank', k); rifai() } }, n)))
  return el('div', { class: 'est-api' + (intera ? ' intera' : '') },
    el('span', { class: 'est-api-segno' }, ic('lock')),
    el('div', {}, el('b', { testo: scelta ? `Banca: ${nome}` : 'Banca non collegata' }),
      el('small', { class: 'sopra', testo: scelta === 'csv' ? 'Importi l\'estratto conto CSV della banca: Mirion lo legge e mette gli incassi nei conti.'
        : scelta ? `Il collegamento con ${nome} si accende quando la sua API è nel server di Mirion (la chiave la metti tu, non passa da qui). Intanto Mirion Bank usa i Conti.`
          : 'Scegli con cosa collegarla: per ora Mirion Bank lavora con i Conti di Mirion.' })),
    intera || !scelta ? scegli : null)
}

// ---- una card di Mirion Bank sulla scrivania ----
export function cartaBank (quale) {
  const box = el('div', { class: 'bank-carta' }, vuoto('Leggo i conti…'))
  const rifai = () => disegna()
  const disegna = () => Promise.all([api('/api/nucleo'), quale === 'clienti' || quale === 'registra' ? api('/api/nucleo/clienti') : null]).then(([d, cl]) => {
    const clienti = cl?.clienti ?? []
    const dentro = {
      principale: () => principale(d, rifai),
      incassare: () => listaIncassare(d, rifai, 8),
      incassi: () => ultimiIncassi(d),
      registra: () => moduloIncasso(clienti, rifai),
      rinnovi: () => listaRinnovi(d, 8),
      preventivi: () => listaPreventivi(d, 8),
      clienti: () => elencoClienti(clienti),
      fisco: () => el('div', {}, cifre(d), fisco(d, rifai)),
      banca: () => statoApi(rifai, true),
    }[quale]
    box.replaceChildren(dentro ? dentro() : vuoto('Questa card di Mirion Bank non c\'è più: toglila con la ✕.'))
  }).catch(e => box.replaceChildren(vuoto('Non riesco a leggere i conti: ' + e.message)))
  disegna()
  return box
}
