// Il Diario (7-12-2026, Marco: «fai segnare quello che il cervello impara… se lui fa qualsiasi cosa con la task o con un'azione,
// mettile in note… chiamalo diario»). Si scrive da solo: a ogni cambiamento dei dati (cambia in app.js) si confronta com'era prima
// con com'è dopo e si scrive una riga per ogni cosa nuova, fatta, cambiata o tolta, e per ogni cosa che il Cervello ha imparato.
// Nessuno deve ricordarsene. Lo vede solo il titolare (nucleo.mjs lo toglie a responsabili e collaboratori, perché dice anche i soldi).
// Righe uguali a pochi minuti di distanza diventano una sola (chi scrive nel Cervello cambia i dati a ogni lettera).

const TETTO = 600 // le righe tenute; le più vecchie escono
const UNISCI_MS = 10 * 60 * 1000

const nomeDi = x => String(x?.titolo || x?.nome || x?.ospite || x?.descrizione || x?.oggetto || 'senza nome').slice(0, 80)
const mappa = l => new Map((Array.isArray(l) ? l : []).filter(x => x && x.id).map(x => [x.id, x]))
const euro = n => Number(n || 0).toLocaleString('it-IT', { style: 'currency', currency: 'EUR' })

// i nomi delle raccolte dei settori, per dire «Nuova prenotazione» e non «Nuovo arrivi»
const RACCOLTE = { arrivi: ['Nuova prenotazione', 'Prenotazione tolta'], alloggi: ['Nuovo alloggio', 'Alloggio tolto'] }
const CERVELLO = { attivita: 'cosa fai', servizi: 'i servizi', tono: 'il tono', fonti: 'le fonti', settore: 'il settore', regole: 'le regole', note: 'le note', chi: 'chi sei' }

export function fotoDiario (d) {
  return {
    task: new Map([...mappa(d.task)].map(([k, t]) => [k, { nome: nomeDi(t), fatta: Boolean(t.fatta) }])),
    eventi: new Map([...mappa(d.eventi)].map(([k, e]) => [k, nomeDi(e) + (e.giorno ? ` (${e.giorno.split('-').reverse().join('-')})` : '')])),
    clienti: new Map([...mappa(d.clienti)].map(([k, c]) => [k, nomeDi(c)])),
    movimenti: new Map([...mappa(d.movimenti)].map(([k, m]) => [k, { nome: nomeDi(m), importo: m.importo, tipo: m.tipo, incassato: Boolean(m.incassato) }])),
    note: new Map([...mappa(d.note)].map(([k, n]) => [k, nomeDi(n)])),
    raccolte: Object.fromEntries(Object.entries(d.raccolte ?? {}).map(([r, l]) => [r, new Map([...mappa(l)].map(([k, x]) => [k, nomeDi(x)]))])),
    cervello: Object.fromEntries(Object.entries(d.cervello ?? {}).filter(([k]) => k in CERVELLO).map(([k, v]) => [k, JSON.stringify(v)]))
  }
}

// le righe nuove fra due fotografie
export function differenze (a, b) {
  const r = []
  const giro = (pa, pb, nuovo, tolto, nome = x => x) => {
    for (const [k, v] of pb) if (!pa.has(k)) r.push(`${nuovo}: ${nome(v)}`)
    for (const [k, v] of pa) if (!pb.has(k)) r.push(`${tolto}: ${nome(v)}`)
  }
  giro(a.task, b.task, 'Nuova task', 'Task tolta', t => t.nome)
  for (const [k, t] of b.task) { const p = a.task.get(k); if (p && !p.fatta && t.fatta) r.push(`Task fatta: ${t.nome}`); if (p && p.fatta && !t.fatta) r.push(`Task riaperta: ${t.nome}`) }
  giro(a.eventi, b.eventi, 'Nuovo appuntamento', 'Appuntamento tolto')
  giro(a.clienti, b.clienti, 'Nuovo cliente', 'Cliente tolto')
  giro(a.movimenti, b.movimenti, 'Nuovo movimento', 'Movimento tolto', m => `${m.nome}, ${m.tipo === 'uscita' ? '−' : ''}${euro(m.importo)}`)
  for (const [k, m] of b.movimenti) { const p = a.movimenti.get(k); if (p && !p.incassato && m.incassato) r.push(`Incassato: ${m.nome}, ${euro(m.importo)}`) }
  giro(a.note, b.note, 'Nuova nota', 'Nota tolta')
  for (const nome of new Set([...Object.keys(a.raccolte), ...Object.keys(b.raccolte)])) {
    const [n, t] = RACCOLTE[nome] ?? [`Nuovo in ${nome}`, `Tolto da ${nome}`]
    giro(a.raccolte[nome] ?? new Map(), b.raccolte[nome] ?? new Map(), n, t)
  }
  for (const k of Object.keys(CERVELLO)) if ((a.cervello[k] ?? '') !== (b.cervello[k] ?? '') && b.cervello[k] !== undefined) r.push(`Il Cervello ha imparato: ${CERVELLO[k]}`)
  return r.slice(0, 30)
}

// scrive le righe nel diario dei dati (d.diario), con chi le ha fatte
export function scriviDiario (d, prima, chi, ora = new Date()) {
  const righe = differenze(prima, fotoDiario(d))
  if (!righe.length) return
  const l = (d.diario ??= [])
  for (const testo of righe) {
    const ultima = l[0]
    if (ultima && ultima.testo === testo && ora - Date.parse(ultima.quando) < UNISCI_MS) { ultima.quando = ora.toISOString(); continue }
    l.unshift({ quando: ora.toISOString(), testo, chi: chi ?? null })
  }
  if (l.length > TETTO) l.length = TETTO
}

// la vista del Diario, dentro le Note: un giorno sotto l'altro
export function vistaDiario ({ el, vuoto, dataBella, nomeChi, conSquadra }, diario) {
  const l = Array.isArray(diario) ? diario : []
  if (!l.length) return vuoto('Il Diario si scrive da solo: ogni task, cliente, incasso o prenotazione, e quello che il Cervello impara, finisce qui con l\'ora.')
  const giorni = new Map()
  for (const v of l) { const g = v.quando.slice(0, 10); if (!giorni.has(g)) giorni.set(g, []); giorni.get(g).push(v) }
  return el('div', { class: 'diario' }, [...giorni].map(([g, righe]) => el('section', { class: 'diario-giorno' },
    el('span', { class: 'sopra', testo: dataBella(g, { weekday: 'long', day: 'numeric', month: 'long' }) }),
    el('div', { class: 'elenco' }, righe.map(v => el('div', { class: 'voce-riga' },
      el('span', { class: 'ora', testo: new Date(v.quando).toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' }) }),
      el('div', { class: 'testo' }, el('b', { testo: v.testo }), conSquadra() && v.chi ? el('small', { testo: nomeChi(v.chi) }) : null)))))))
}
