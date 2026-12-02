// Mirion per B&B, pezzo 5: i soldi delle prenotazioni (Marco, 2-12-2026, ordine approvato: «incassi, ricevute, tassa, ISTAT, resoconto»).
// Solo conti, senza pagina e senza rete: li usa la pagina «Incassi» (bnb.js) e le prove (alpha/prova/bnb-soldi.prova.mjs).
// Niente si inventa: le regole della tassa di soggiorno le scrive l'host dal regolamento del suo Comune; i testi fiscali della ricevuta
// e il modo di contare per la tassa e per l'ISTAT sono DA VERIFICARE con il commercialista prima dell'8-1-2027.
//
// Sulla prenotazione (raccolte.arrivi[]):  importo (il totale del soggiorno, €)   incassi: [{ id, importo, giorno, metodo, nota }]
//   tassa: { esenti, incassata }   ricevuta: { numero, anno, giorno, importo, bollo }
// In DATI.bnb:  tassa: { '<COMUNE>': { euro, maxNotti, sottoEta, mesi: [1..12] } | { nessuna: true } (nel Comune non c'è la tassa) }   intestazione: { nome, indirizzo, cf }   ricevute: { '<anno>': ultimo }

export const METODI = { contanti: 'Contanti', bonifico: 'Bonifico', carta: 'Carta o POS', portale: 'Dal portale', altro: 'Altro' }
export const BOLLO_SOPRA = 77.47 // sopra questa cifra la ricevuta senza IVA vuole la marca da bollo da 2 € (DA VERIFICARE con il commercialista)

const piu = (iso, n) => { const d = new Date(iso + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10) }
export const notti = (a, p) => Math.round((Date.parse(p + 'T12:00:00Z') - Date.parse(a + 'T12:00:00Z')) / 86400_000)
export const tondo = n => Math.round((Number(n) || 0) * 100) / 100
export const chiaveComune = s => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase().replace(/\s+/g, ' ').trim()
export function eta (nascita, giorno) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(nascita ?? '')) return null
  let e = Number(giorno.slice(0, 4)) - Number(nascita.slice(0, 4))
  if (giorno.slice(5) < nascita.slice(5)) e--
  return e
}
const vera = a => a && a.tipo !== 'blocco' && a.stato !== 'cancellata' && a.arrivo && a.partenza

// la tassa di una prenotazione con la regola del suo Comune
export function tassaDi (a, regola) {
  if (regola?.nessuna) return { dovuta: 0, nessuna: true, notti: 0, persone: 0, paganti: 0, piccoli: 0, altri: 0, spiegazione: 'Nel Comune non c\'è la tassa di soggiorno' }
  if (!regola || !(Number(regola.euro) > 0)) return { dovuta: null, motivo: 'Manca la regola del Comune' }
  const mesi = Array.isArray(regola.mesi) && regola.mesi.length ? regola.mesi : null
  let n = 0
  for (let g = a.arrivo; g < a.partenza; g = piu(g, 1)) if (!mesi || mesi.includes(Number(g.slice(5, 7)))) n++
  if (Number(regola.maxNotti) > 0) n = Math.min(n, Number(regola.maxNotti))
  const ospiti = a.ospiti?.length ? a.ospiti : null
  const persone = ospiti ? ospiti.length : Math.max(1, Number(a.persone) || 1)
  const piccoli = ospiti && Number(regola.sottoEta) > 0 ? ospiti.filter(o => { const e = eta(o.nascita, a.arrivo); return e != null && e < Number(regola.sottoEta) }).length : 0
  const altri = Math.max(0, Math.round(Number(a.tassa?.esenti) || 0))
  const paganti = Math.max(0, persone - piccoli - altri)
  const dovuta = tondo(Number(regola.euro) * n * paganti)
  const parti = [`${paganti} ${paganti === 1 ? 'persona' : 'persone'} × ${n} ${n === 1 ? 'notte' : 'notti'} × ${Number(regola.euro).toFixed(2).replace('.', ',')} €`]
  if (piccoli) parti.push(`${piccoli} sotto i ${regola.sottoEta} anni ${piccoli === 1 ? 'non paga' : 'non pagano'}`)
  if (altri) parti.push(`${altri} ${altri === 1 ? 'esente' : 'esenti'} per altri motivi`)
  if (!ospiti && Number(regola.sottoEta) > 0) parti.push('età non note: arrivano con il modulo dell\'ospite')
  return { dovuta, notti: n, persone, paganti, piccoli, altri, spiegazione: parti.join(' · ') }
}

// i conti di una prenotazione
export function contiDi (a) {
  const incassato = tondo((a.incassi ?? []).reduce((s, i) => s + (Number(i.importo) || 0), 0))
  const importo = a.importo == null || a.importo === '' ? null : tondo(a.importo)
  return { importo, incassato, resta: importo == null ? null : tondo(Math.max(0, importo - incassato)) }
}

// il mese: le prenotazioni che arrivano nel mese, gli incassi fatti nel mese, la tassa per Comune
export function mese (dati, m) {
  const arrivi = (dati.raccolte?.arrivi ?? []).filter(vera)
  const alloggi = dati.raccolte?.alloggi ?? []
  const regole = dati.bnb?.tassa ?? {}
  const comuneDi = a => alloggi.find(x => x.nome === a.alloggio)?.comune ?? ''
  const righe = arrivi.filter(a => a.arrivo.startsWith(m)).sort((p, q) => p.arrivo.localeCompare(q.arrivo)).map(a => {
    const comune = comuneDi(a)
    return { a, comune, notti: notti(a.arrivo, a.partenza), conti: contiDi(a), tassa: tassaDi(a, regole[chiaveComune(comune)]) }
  })
  const incassi = arrivi.flatMap(a => (a.incassi ?? []).filter(i => String(i.giorno ?? '').startsWith(m)).map(i => ({ ...i, arrivo: a.id, ospite: a.ospite })))
  const perMetodo = {}
  for (const i of incassi) perMetodo[i.metodo ?? 'altro'] = tondo((perMetodo[i.metodo ?? 'altro'] ?? 0) + Number(i.importo || 0))
  const perComune = {}
  for (const r of righe) {
    if (r.tassa.nessuna) continue // Comune senza tassa: non compare
    const k = r.comune || 'Comune non scritto'
    const c = (perComune[k] ??= { comune: k, dovuta: 0, incassata: 0, senzaRegola: 0, prenotazioni: 0, presenze: 0 })
    c.prenotazioni++
    if (r.tassa.dovuta == null) c.senzaRegola++
    else { c.dovuta = tondo(c.dovuta + r.tassa.dovuta); c.presenze += r.tassa.paganti * r.tassa.notti; if (r.a.tassa?.incassata) c.incassata = tondo(c.incassata + r.tassa.dovuta) }
  }
  return {
    righe, incassi, perMetodo, perComune: Object.values(perComune),
    incassato: tondo(incassi.reduce((s, i) => s + Number(i.importo || 0), 0)),
    venduto: tondo(righe.reduce((s, r) => s + (r.conti.importo ?? 0), 0)),
    daIncassare: tondo(righe.reduce((s, r) => s + (r.conti.resta ?? 0), 0)),
    senzaImporto: righe.filter(r => r.conti.importo == null).length,
    notti: righe.reduce((s, r) => s + r.notti, 0)
  }
}

// la provenienza per l'ISTAT: italiani per provincia di residenza, stranieri per Stato di residenza (se manca, la cittadinanza: da confermare)
export function provenienza (a) {
  const o = a.ospiti?.[0]
  if (!o) return { nome: 'Non si sa ancora', certa: false }
  const stato = o.residenza || o.cittadinanza || ''
  if (/^ital/i.test(stato)) return { nome: o.provinciaResidenza ? `Italia · ${o.provinciaResidenza}` : 'Italia · provincia da chiedere', certa: Boolean(o.residenza && o.provinciaResidenza) }
  return { nome: stato || 'Non si sa ancora', certa: Boolean(o.residenza) }
}

// i numeri del mese per l'ISTAT (in Piemonte si scrivono su Ross1000): per giorno arrivi, partenze, presenti e camere occupate;
// per provenienza arrivi e presenze (le notti passate nel mese). Il formato del file di Ross1000 è DA VERIFICARE: per ora si copiano
// i numeri o si scarica il CSV.
export function istat (dati, m) {
  const arrivi = (dati.raccolte?.arrivi ?? []).filter(vera)
  const persone = a => a.ospiti?.length || Math.max(1, Number(a.persone) || 1)
  const giorni = []
  const ultimo = new Date(Date.UTC(Number(m.slice(0, 4)), Number(m.slice(5, 7)), 0)).getUTCDate()
  for (let d = 1; d <= ultimo; d++) {
    const g = `${m}-${String(d).padStart(2, '0')}`
    const dentro = arrivi.filter(a => a.arrivo <= g && a.partenza > g)
    giorni.push({ giorno: g, arrivi: arrivi.filter(a => a.arrivo === g).reduce((s, a) => s + persone(a), 0), partenze: arrivi.filter(a => a.partenza === g).reduce((s, a) => s + persone(a), 0), presenti: dentro.reduce((s, a) => s + persone(a), 0), camere: new Set(dentro.map(a => a.alloggio)).size })
  }
  const prov = {}
  let daConfermare = 0
  for (const a of arrivi) {
    const dal = a.arrivo > `${m}-01` ? a.arrivo : `${m}-01`
    const al = a.partenza < piu(`${m}-${String(ultimo).padStart(2, '0')}`, 1) ? a.partenza : piu(`${m}-${String(ultimo).padStart(2, '0')}`, 1)
    const n = notti(dal, al)
    if (n <= 0 && !a.arrivo.startsWith(m)) continue
    const p = provenienza(a)
    if (!p.certa) daConfermare++
    const x = (prov[p.nome] ??= { provenienza: p.nome, arrivi: 0, presenze: 0 })
    if (a.arrivo.startsWith(m)) x.arrivi += persone(a)
    x.presenze += Math.max(0, n) * persone(a)
  }
  return { giorni, provenienze: Object.values(prov).sort((p, q) => q.presenze - p.presenze), daConfermare, arrivi: giorni.reduce((s, g) => s + g.arrivi, 0), presenze: giorni.reduce((s, g) => s + g.presenti, 0) }
}

// CSV (punto e virgola, come lo apre Excel in italiano)
const cella = v => { const s = v == null ? '' : typeof v === 'number' ? String(v).replace('.', ',') : String(v); return /[;"\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s }
export const csv = righe => '﻿' + righe.map(r => r.map(cella).join(';')).join('\r\n') + '\r\n'

// il resoconto del mese per il commercialista: una riga per prenotazione arrivata nel mese, poi gli incassi del mese
export function resocontoCsv (dati, m) {
  const x = mese(dati, m)
  return csv([
    ['Arrivo', 'Partenza', 'Notti', 'Ospite', 'Alloggio', 'Comune', 'Canale', 'Persone', 'Importo soggiorno', 'Incassato', 'Da incassare', 'Ricevuta', 'Tassa di soggiorno', 'Tassa incassata'],
    ...x.righe.map(r => [r.a.arrivo, r.a.partenza, r.notti, r.a.ospite, r.a.alloggio, r.comune, r.a.fonte ?? 'diretta', r.a.ospiti?.length || r.a.persone || '', r.conti.importo, r.conti.incassato, r.conti.resta, r.a.ricevuta ? `${r.a.ricevuta.numero}/${r.a.ricevuta.anno}` : '', r.tassa.dovuta, r.a.tassa?.incassata ? 'sì' : 'no']),
    [],
    ['Incassi del mese', 'Giorno', 'Ospite', 'Metodo', 'Importo', 'Nota'],
    ...x.incassi.map(i => ['', i.giorno, i.ospite, METODI[i.metodo] ?? i.metodo, Number(i.importo), i.nota ?? '']),
    [],
    ['Totale incassato', '', '', '', x.incassato]
  ])
}

export function istatCsv (dati, m) {
  const x = istat(dati, m)
  return csv([['Giorno', 'Arrivi', 'Partenze', 'Presenti', 'Camere occupate'], ...x.giorni.map(g => [g.giorno, g.arrivi, g.partenze, g.presenti, g.camere]), [], ['Provenienza', 'Arrivi', 'Presenze'], ...x.provenienze.map(p => [p.provenienza, p.arrivi, p.presenze])])
}

// il numero della ricevuta: progressivo per anno, non si riusa
export function prossimaRicevuta (dati, anno) { return (Number(dati.bnb?.ricevute?.[anno]) || 0) + 1 }
