// L'andamento delle prenotazioni, in Analisi (Marco, 7-12-2026: «Bello, facciamolo, facciamolo, facciamolo»). Niente API di Booking:
// i numeri vengono dalle prenotazioni che Mirion ha già, lette dai calendari iCal di Airbnb, Booking e Vrbo e da quelle scritte a mano.
// Quindi valgono da quando i calendari sono collegati: i mesi prima possono essere vuoti, e lo diciamo. Le chiusure («blocco») e le
// cancellate non contano. I soldi per canale arriveranno con Smoobu e Beds24, che li hanno; l'iCal no.
// Qui i conti (si provano in prova/andamento.prova.mjs) e il disegno; i colori dei canali sono validati per chi non distingue i colori.
export const CANALI = [ // ordine fisso: il colore segue il canale, mai la posizione
  { id: 'airbnb', nome: 'Airbnb' }, { id: 'booking', nome: 'Booking' }, { id: 'vrbo', nome: 'Vrbo' }, { id: 'mano', nome: 'Dirette' }, { id: 'altro', nome: 'Altro' }
]
const canaleDi = f => CANALI.some(c => c.id === f) ? f : 'altro'
const MESI_INDIETRO = 11, MESI_AVANTI = 3
const NOMI_MESE = ['gen', 'feb', 'mar', 'apr', 'mag', 'giu', 'lug', 'ago', 'set', 'ott', 'nov', 'dic']

const giorno = iso => Date.parse(iso + 'T12:00:00Z')
const piu = (iso, n) => new Date(giorno(iso) + n * 864e5).toISOString().slice(0, 10)
const tra = (a, b) => Math.round((giorno(b) - giorno(a)) / 864e5)
const meseDi = (iso, n = 0) => { const d = new Date(giorno(iso.slice(0, 7) + '-15')); d.setUTCMonth(d.getUTCMonth() + n); return d.toISOString().slice(0, 7) }
const valida = a => a && a.tipo !== 'blocco' && a.stato !== 'cancellata' && /^\d{4}-\d{2}-\d{2}$/.test(a.arrivo ?? '') && /^\d{4}-\d{2}-\d{2}$/.test(a.partenza ?? '') && a.partenza > a.arrivo
// le notti di una prenotazione dentro [da, a): la notte del giorno g conta se da <= g < a
const nottiDentro = (x, da, a) => Math.max(0, tra(x.arrivo < da ? da : x.arrivo, x.partenza > a ? a : x.partenza))

export function calcolaAndamento (arrivi, alloggi, oggi) {
  const pren = (arrivi ?? []).filter(valida)
  const nAll = Math.max(1, (alloggi ?? []).length)
  // le notti per mese e per canale: 11 mesi indietro, questo, 3 avanti (quelli avanti sono «già prenotate»)
  const mesi = []
  for (let i = -MESI_INDIETRO; i <= MESI_AVANTI; i++) {
    const m = meseDi(oggi, i), da = m + '-01', a = meseDi(m, 1) + '-01'
    const per = Object.fromEntries(CANALI.map(c => [c.id, 0]))
    for (const x of pren) per[canaleDi(x.fonte)] += nottiDentro(x, da, a)
    const totale = Object.values(per).reduce((s, n) => s + n, 0)
    mesi.push({ mese: m, nome: NOMI_MESE[Number(m.slice(5)) - 1], anno: m.slice(0, 4), per, totale, futuro: i > 0, corrente: i === 0, occupazione: Math.round(totale / (nAll * tra(da, a)) * 100) })
  }
  // gli ultimi 12 mesi chiusi fino a oggi
  const da12 = piu(oggi, -365)
  const passate = pren.filter(x => x.partenza > da12 && x.arrivo < oggi)
  const notti12 = passate.reduce((s, x) => s + nottiDentro(x, da12, oggi), 0)
  // il soggiorno medio: le prenotazioni dell'ultimo anno e quelle già prese per i prossimi 90 giorni
  const vicine = pren.filter(x => x.partenza > da12 && x.arrivo < piu(oggi, 90))
  const durata = vicine.length ? Math.round(vicine.reduce((s, x) => s + tra(x.arrivo, x.partenza), 0) / vicine.length * 10) / 10 : null
  const avanti90 = pren.reduce((s, x) => s + nottiDentro(x, oggi, piu(oggi, 90)), 0)
  // gli ultimi 90 giorni contro gli stessi 90 giorni di un anno prima: solo se un anno fa Mirion aveva già prenotazioni
  const da90 = piu(oggi, -90)
  const ora90 = pren.reduce((s, x) => s + nottiDentro(x, da90, oggi), 0)
  const prima90 = pren.reduce((s, x) => s + nottiDentro(x, piu(da90, -365), piu(oggi, -365)), 0)
  const primaVista = pren.reduce((m, x) => (m && m < x.arrivo ? m : x.arrivo), null)
  const confronto = primaVista && primaVista <= piu(da90, -365) ? { ora: ora90, prima: prima90, diff: prima90 ? Math.round((ora90 - prima90) / prima90 * 100) : null } : null
  // per alloggio: occupazione degli ultimi 90 giorni e dei prossimi 30
  const perAlloggio = (alloggi ?? []).map(al => {
    const sue = pren.filter(x => x.alloggio === al.nome)
    return {
      nome: al.nome,
      indietro: Math.round(sue.reduce((s, x) => s + nottiDentro(x, da90, oggi), 0) / 90 * 100),
      avanti: Math.round(sue.reduce((s, x) => s + nottiDentro(x, oggi, piu(oggi, 30)), 0) / 30 * 100)
    }
  })
  // i buchi: 1 o 2 notti libere fra due prenotazioni nei prossimi 60 giorni, difficili da vendere. Un'idea: uno sconto o il soggiorno minimo.
  const buchi = []
  for (const al of alloggi ?? []) {
    const sue = (arrivi ?? []).filter(x => x && x.alloggio === al.nome && x.stato !== 'cancellata' && x.partenza > oggi && x.arrivo < piu(oggi, 60)).sort((p, q) => p.arrivo.localeCompare(q.arrivo))
    for (let i = 1; i < sue.length; i++) {
      const libere = tra(sue[i - 1].partenza, sue[i].arrivo)
      if (libere >= 1 && libere <= 2 && sue[i - 1].partenza >= oggi) buchi.push({ alloggio: al.nome, da: sue[i - 1].partenza, a: sue[i].arrivo, notti: libere })
    }
  }
  // da quando Mirion vede le prenotazioni: prima di quel mese le barre non dicono niente
  return { mesi, notti12, prenotazioni12: passate.length, durata, avanti90, confronto, perAlloggio, buchi, primaVista, canaliUsati: CANALI.filter(c => mesi.some(m => m.per[c.id])).map(c => c.id) }
}

// ── il disegno ───────────────────────────────────────────────────────────────
// Barre impilate per canale (notti al mese), una scala sola, griglia leggera, legenda sempre, il dettaglio al passaggio e ai tasti,
// la tabella con i numeri sotto. I mesi futuri sono più chiari: sono le notti già prenotate, non il mese finito.
const NS = 'http://www.w3.org/2000/svg'
const sv = (tag, attr = {}, ...figli) => { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(attr)) if (v != null) e.setAttribute(k, v); for (const f of figli.flat()) if (f) e.append(f); return e }
// un rettangolo con gli angoli di sopra tondi (4px): la punta della barra; la base resta dritta sulla linea dello zero
const puntaTonda = (x, y, w, h, r = 4) => { r = Math.min(r, h, w / 2); return `M${x},${y + h}V${y + r}Q${x},${y} ${x + r},${y}H${x + w - r}Q${x + w},${y} ${x + w},${y + r}V${y + h}Z` }
const tetto = n => { const passi = [5, 10, 20, 25, 50, 100, 200, 250, 500]; return passi.find(p => p * 4 >= n) * 4 || Math.ceil(n / 100) * 100 }

function grafico (x, a) {
  const { el } = x
  const W = 640, H = 220, sx = 34, sy = 12, gy = 26, ph = H - sy - gy, colW = (W - sx) / a.mesi.length, bw = Math.min(26, colW - 10)
  const max = tetto(Math.max(4, ...a.mesi.map(m => m.totale)))
  const y = n => sy + ph - n / max * ph
  const usati = CANALI.filter(c => a.canaliUsati.includes(c.id))
  const svg = sv('svg', { viewBox: `0 0 ${W} ${H}`, class: 'andamento-svg', role: 'img', 'aria-label': `Notti prenotate al mese, per canale, da ${a.mesi[0].nome} ${a.mesi[0].anno} a ${a.mesi.at(-1).nome} ${a.mesi.at(-1).anno}` })
  for (let i = 0; i <= 4; i++) { const v = max / 4 * i; svg.append(sv('line', { x1: sx, x2: W, y1: y(v), y2: y(v), class: i ? 'griglia' : 'zero' }), sv('text', { x: sx - 6, y: y(v) + 4, class: 'asse', 'text-anchor': 'end' }, String(v))) }
  const fumetto = el('div', { class: 'andamento-fumetto', role: 'status', hidden: true })
  const mostra = (m, cx) => {
    fumetto.replaceChildren(el('b', { testo: `${m.nome} ${m.anno}${m.futuro ? ' · già prenotate' : m.corrente ? ' · finora e già prenotate' : ''}` }),
      ...usati.map(c => el('div', { class: 'riga-fumetto' }, el('i', { class: 'pallino c-' + c.id }), el('span', { testo: c.nome }), el('b', { testo: String(m.per[c.id]) }))),
      el('div', { class: 'riga-fumetto totale' }, el('span', { testo: 'Notti' }), el('b', { testo: String(m.totale) })), el('small', { testo: `Occupazione ${m.occupazione}%` }))
    fumetto.hidden = false; fumetto.style.left = (cx / W * 100) + '%'
    fumetto.style.transform = cx > W / 2 ? 'translateX(calc(-100% - 22px))' : 'translateX(22px)' // di lato: la barra resta visibile
  }
  a.mesi.forEach((m, i) => {
    const cx = sx + colW * i + colW / 2, x0 = cx - bw / 2
    const g = sv('g', { class: 'colonna' + (m.futuro ? ' futuro' : ''), tabindex: '0', role: 'listitem', 'aria-label': `${m.nome} ${m.anno}: ${m.totale} notti${m.futuro ? ', già prenotate' : ''}` })
    let base = 0
    const pezzi = usati.filter(c => m.per[c.id])
    pezzi.forEach((c, k) => {
      const v = m.per[c.id], top = y(base + v), bot = y(base), h = Math.max(1, bot - top - (k ? 2 : 0)) // 2px di stacco fra i pezzi
      g.append(k === pezzi.length - 1 ? sv('path', { d: puntaTonda(x0, top, bw, h), class: 'c-' + c.id }) : sv('rect', { x: x0, y: top, width: bw, height: h, class: 'c-' + c.id }))
      base += v
    })
    g.prepend(sv('rect', { x: sx + colW * i, y: sy, width: colW, height: ph, class: 'presa' })) // la presa: più grande della barra, dietro
    g.append(sv('text', { x: cx, y: H - 8, class: 'asse' + (m.corrente ? ' oggi' : ''), 'text-anchor': 'middle' }, m.nome))
    const su = () => mostra(m, cx), giu = () => { fumetto.hidden = true }
    g.addEventListener('mouseenter', su); g.addEventListener('focus', su); g.addEventListener('mouseleave', giu); g.addEventListener('blur', giu)
    svg.append(g)
  })
  const legenda = el('div', { class: 'andamento-legenda' }, usati.map(c => el('span', {}, el('i', { class: 'pallino c-' + c.id }), c.nome)), el('span', { class: 'piccolo' }, el('i', { class: 'pallino futuro' }), 'più chiaro: già prenotate'))
  const tabella = el('details', { class: 'bnb-come' }, el('summary', { testo: 'Vedi i numeri' }),
    el('table', { class: 'andamento-tabella' }, el('thead', {}, el('tr', {}, el('th', { testo: 'Mese' }), usati.map(c => el('th', { testo: c.nome })), el('th', { testo: 'Notti' }), el('th', { testo: 'Occupazione' }))),
      el('tbody', {}, a.mesi.map(m => el('tr', {}, el('td', { testo: `${m.nome} ${m.anno}${m.futuro ? ' (prenotate)' : ''}` }), usati.map(c => el('td', { testo: String(m.per[c.id]) })), el('td', { testo: String(m.totale) }), el('td', { testo: m.occupazione + '%' }))))))
  return el('div', { class: 'andamento' }, el('b', { class: 'andamento-titolo', testo: 'Notti prenotate al mese, per canale' }), legenda, el('div', { class: 'andamento-tela' }, svg, fumetto), tabella)
}

export function sezAndamento (x, dati, oggi) {
  const { el, sez, numero } = x
  const alloggi = dati?.raccolte?.alloggi ?? []
  if (!alloggi.length) return null
  const a = calcolaAndamento(dati?.raccolte?.arrivi, alloggi, oggi)
  if (!a.mesi.some(m => m.totale)) return sez('Andamento delle prenotazioni', x.vuoto('Appena i calendari di Airbnb, Booking o Vrbo portano le prime prenotazioni, qui c\'è l\'andamento mese per mese.'))
  const dal = a.primaVista ? new Date(giorno(a.primaVista)).toLocaleDateString('it-IT', { month: 'long', year: 'numeric' }) : ''
  return sez('Andamento delle prenotazioni', [
    el('div', { class: 'tre analisi-numeri' },
      numero('Notti, ultimi 12 mesi', String(a.notti12)),
      numero('Già prenotate, prossimi 90 giorni', a.avanti90 === 1 ? '1 notte' : a.avanti90 + ' notti'),
      a.confronto?.diff != null ? numero('Ultimi 90 giorni, rispetto a un anno fa', (a.confronto.diff > 0 ? '+' : '') + a.confronto.diff + '%') : numero('Soggiorno medio', a.durata == null ? '—' : String(a.durata).replace('.', ',') + ' notti')),
    grafico(x, a),
    a.perAlloggio.length > 1 ? el('div', { class: 'andamento-alloggi' }, el('b', { class: 'andamento-titolo', testo: 'Occupazione per alloggio' }),
      a.perAlloggio.map(p => el('div', { class: 'riga-alloggio' }, el('span', { testo: p.nome }),
        el('div', { class: 'barra-occ', role: 'img', 'aria-label': `${p.nome}: ${p.indietro}% negli ultimi 90 giorni` }, el('i', { style: { width: Math.min(100, p.indietro) + '%' } })),
        el('small', { testo: `${p.indietro}% ultimi 90 giorni · ${p.avanti}% prossimi 30` })))) : null,
    a.buchi.length ? el('div', { class: 'andamento-buchi' }, el('b', { class: 'andamento-titolo', testo: 'Notti sole fra due prenotazioni, prossimi 60 giorni' }),
      el('p', { class: 'piccolo', testo: 'Sono difficili da vendere: uno sconto, o un soggiorno minimo più basso per quelle date.' }),
      el('ul', { class: 'andamento-lista' }, a.buchi.slice(0, 8).map(b => el('li', { testo: `${b.alloggio}: ${b.notti === 1 ? '1 notte' : '2 notti'} dal ${x.dataBella(b.da)}` })))) : null,
    el('p', { class: 'piccolo', testo: `Dai calendari collegati${dal ? `, da ${dal}` : ''}: prima Mirion non vedeva le prenotazioni. I soldi per canale arrivano con Smoobu o Beds24; dai calendari iCal i portali non li danno.` })
  ])
}
