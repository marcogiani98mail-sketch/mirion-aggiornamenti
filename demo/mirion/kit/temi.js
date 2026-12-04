// L'aspetto unico del kit: i colori (4 proposte + «La tua») e le icone a tema. Va con aspetto.css, che legge solo variabili.
// Regola del proprietario: si personalizzano solo i colori. Un tema è sempre la stessa scheda di variabili, così tutte le pagine del kit
// (la regia e i prodotti) si colorano allo stesso modo. «La tua» parte da un colore solo e ricava il resto, controllando che
// ogni testo si legga sul fondo (contrasto almeno 4,5:1, WCAG AA).
//   calcolaTema(scelta)  scelta = 'sito' | 'prugna' | 'mare' | 'salvia' | 'ambra' | { tema: 'tuo', colore: '#rrggbb' }  → { nome, variabili }
//   applica(scelta)      mette le variabili sul :root (e il colore della barra del telefono)
//   leggiScelta() / salvaScelta(scelta)   nel browser, con try/catch (in privato o senza memoria si torna a Prugna)
//   coloreDaTonalita(h) / tonalitaDi(hex)   per la barra delle tonalità di «La tua»
//   icona(nome)          SVG in linea, prende il colore del testo

// le 4 proposte: [accento, secondo accento, fondo], le stesse di Mirion Alpha (alpha/app/app.js)
export const TEMI = {
  // Marco 3-12-2026: «tutto con lo stile mirion del sito»: Sito (i colori di mirionsoftware.com) è il tema di partenza
  sito: { nome: 'Sito', colori: ['#ebacff', '#ffa364', '#0f0a11'] },
  prugna: { nome: 'Prugna', colori: ['#c58cff', '#ff9ec7', '#2a1736'] },
  mare: { nome: 'Mare', colori: ['#7cc4ff', '#9b8cff', '#16213a'] },
  salvia: { nome: 'Salvia', colori: ['#8fdcb4', '#d7e98a', '#16281f'] },
  ambra: { nome: 'Ambra', colori: ['#ffc37a', '#ff8f8f', '#2e1a1a'] }
}
export const TUO_DI_PARTENZA = '#7fd1c7'
const CHIAVE = 'mirion-kit:tema-2' // nuova chiave il 3-12: chi aveva Prugna perché era il tema di prima riparte da Sito

// ── i conti dei colori ──
const limita = (v, a, b) => Math.min(b, Math.max(a, v))
const daHex = hex => { const n = parseInt(String(hex).replace('#', '').padEnd(6, '0').slice(0, 6), 16); return [n >> 16, (n >> 8) & 255, n & 255] }
const aHex = rgb => '#' + rgb.map(x => Math.round(limita(x, 0, 255)).toString(16).padStart(2, '0')).join('')
function aHsl ([r, g, b]) {
  r /= 255; g /= 255; b /= 255
  const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2, d = max - min
  if (!d) return [0, 0, l]
  const s = d / (1 - Math.abs(2 * l - 1))
  const h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4
  return [(h * 60 + 360) % 360, s, l]
}
function daHsl (h, s, l) {
  h = ((h % 360) + 360) % 360; s = limita(s, 0, 1); l = limita(l, 0, 1)
  const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = l - c / 2
  const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x]
  return aHex([r, g, b].map(v => (v + m) * 255))
}
const luminanza = hex => { const [r, g, b] = daHex(hex).map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 }); return 0.2126 * r + 0.7152 * g + 0.0722 * b }
export const contrasto = (a, b) => { const [x, y] = [luminanza(a), luminanza(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05) }
const rgba = (hex, a) => `rgba(${daHex(hex).join(', ')}, ${a})`
// schiarisce un colore finché non si legge sul fondo (o arriva al bianco)
function leggibile (h, s, l, fondo, minimo = 4.5) {
  let c = daHsl(h, s, l)
  while (contrasto(c, fondo) < minimo && l < 0.97) { l += 0.02; c = daHsl(h, s, l) }
  return c
}

// Le variabili di un tema: aspetto.css non scrive altri colori che queste.
function variabili (accento, accento2, fondo) {
  const [h] = aHsl(daHex(fondo))
  const testo = leggibile(h, 0.45, 0.95, fondo, 12)
  const [ha, sa, la] = aHsl(daHex(accento)), [h2, s2, l2] = aHsl(daHex(accento2))
  const t = leggibile(ha, sa, la, fondo), t2 = leggibile(h2, s2, l2, fondo)
  return {
    '--fondo': fondo,
    '--fondo-alto': daHsl(h, aHsl(daHex(fondo))[1], aHsl(daHex(fondo))[2] + 0.05),
    '--accento': t, '--accento-2': t2,
    '--su-accento': fondo, // sul tasto pieno si scrive col colore del fondo: è già leggibile (accento ≥ 4,5:1 sul fondo)
    '--testo': testo,
    '--testo-2': leggibile(h, 0.3, 0.8, fondo, 7),
    '--tenue': leggibile(h, 0.18, 0.66, fondo, 4.5),
    '--vetro': rgba(testo, 0.07), '--vetro-forte': rgba(testo, 0.12), '--bordo': rgba(testo, 0.14), '--bordo-forte': rgba(testo, 0.24),
    '--luce-1': rgba(t, 0.55), '--luce-2': rgba(t2, 0.42), '--luce-3': rgba(daHsl((ha + h2) / 2, 0.7, 0.62), 0.3),
    '--velo': rgba(daHsl(h, 0.5, 0.04), 0.55)
  }
}

// «La tua» da una tonalità (0-360), per chi sceglie con la barra dei colori; e il contrario
export const coloreDaTonalita = h => daHsl(Number(h) || 0, 0.7, 0.72)
export const tonalitaDi = hex => Math.round(aHsl(daHex(hex))[0])

export function calcolaTema (scelta) {
  const s = typeof scelta === 'string' ? { tema: scelta } : (scelta ?? {})
  if (s.tema === 'tuo') {
    const colore = /^#[0-9a-f]{6}$/i.test(s.colore ?? '') ? s.colore.toLowerCase() : TUO_DI_PARTENZA
    const [h, sat] = aHsl(daHex(colore))
    const fondo = daHsl(h, Math.min(sat, 0.5) * 0.85, 0.11) // il fondo «prugna» del colore scelto: scuro, appena tinto
    const vivo = sat < 0.1 ? sat : limita(sat, 0.35, 0.9) // un grigio resta grigio
    const accento = daHsl(h, vivo, limita(aHsl(daHex(colore))[2], 0.62, 0.8))
    const accento2 = daHsl(h + 32, vivo, 0.78)
    return { tema: 'tuo', colore, nome: 'La tua', variabili: variabili(accento, accento2, fondo) }
  }
  const id = TEMI[s.tema] ? s.tema : 'sito'
  const v = variabili(...TEMI[id].colori)
  // Sito: le luci tenui del sito (viola, arancio, azzurro) e i grigi caldi delle sue pagine
  if (id === 'sito') Object.assign(v, { '--fondo-alto': '#1b151d', '--testo': '#f4eef6', '--testo-2': '#c9bfcd', '--tenue': '#9a8f9e', '--su-accento': '#1a0f1c',
    '--vetro': 'rgba(27, 21, 29, .72)', '--vetro-forte': 'rgba(61, 52, 64, .55)', '--bordo': '#3d3440', '--bordo-forte': '#574b5b',
    '--luce-1': 'rgba(182, 102, 206, .34)', '--luce-2': 'rgba(255, 163, 100, .12)', '--luce-3': 'rgba(72, 160, 244, .14)' })
  return { tema: id, nome: TEMI[id].nome, variabili: v }
}

export function applica (scelta, radice = globalThis.document?.documentElement) {
  const t = calcolaTema(scelta)
  if (radice) {
    for (const [k, v] of Object.entries(t.variabili)) radice.style.setProperty(k, v)
    radice.dataset.tema = t.tema
    globalThis.document?.querySelector('meta[name=theme-color]')?.setAttribute('content', t.variabili['--fondo'])
  }
  return t
}

export function leggiScelta () {
  try { const s = JSON.parse(globalThis.localStorage?.getItem(CHIAVE) ?? 'null'); return s && (TEMI[s.tema] || s.tema === 'tuo') ? s : { tema: 'sito' } } catch { return { tema: 'sito' } }
}
export function salvaScelta (scelta) {
  const s = typeof scelta === 'string' ? { tema: scelta } : scelta
  try { globalThis.localStorage?.setItem(CHIAVE, JSON.stringify(s)) } catch { /* senza memoria vale solo per questa visita */ }
  return s
}

// ── le icone a tema: tratto morbido, prendono il colore del testo ──
const TRATTI = {
  prodotti: '<path d="M12 3 20 7.5v9L12 21l-8-4.5v-9z"/><path d="m4 7.5 8 4.5 8-4.5M12 12v9"/>',
  persone: '<circle cx="9" cy="8" r="3.2"/><path d="M3.5 19c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5"/><circle cx="17" cy="9" r="2.4"/><path d="M16.2 14.2c2.3-.2 3.9 1.3 4.3 4"/>',
  numeri: '<path d="M4 20h16"/><rect x="5.5" y="11" width="3" height="6" rx="1"/><rect x="10.5" y="7" width="3" height="10" rx="1"/><rect x="15.5" y="4" width="3" height="13" rx="1"/>',
  versioni: '<circle cx="6" cy="5.5" r="2"/><circle cx="6" cy="18.5" r="2"/><circle cx="18" cy="8" r="2"/><path d="M6 7.5v9M18 10c0 4-6 3-11 7"/>',
  anteprime: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
  prove: '<path d="M9.5 3h5M10.5 3v6L5 18.5A1.7 1.7 0 0 0 6.5 21h11a1.7 1.7 0 0 0 1.5-2.5L13.5 9V3"/><path d="M7.5 15h9"/>',
  squadra: '<circle cx="12" cy="7.5" r="2.8"/><path d="M7 19c.4-3 2.4-5 5-5s4.6 2 5 5"/><circle cx="5" cy="10" r="2"/><circle cx="19" cy="10" r="2"/><path d="M2.5 18c.2-1.8 1.2-3 2.8-3.2M21.5 18c-.2-1.8-1.2-3-2.8-3.2"/>',
  flussi: '<rect x="3" y="4" width="6" height="5" rx="1.6"/><rect x="15" y="4" width="6" height="5" rx="1.6"/><rect x="9" y="15" width="6" height="5" rx="1.6"/><path d="M9 6.5h6M18 9v2.5a1.5 1.5 0 0 1-1.5 1.5H12v2"/>',
  lavoro: '<rect x="5" y="4" width="14" height="17" rx="2.4"/><path d="M9 3h6v3H9z"/><path d="m8.5 12 2 2 4-4M8.5 17.5h7"/>',
  cervello: '<path d="M12 5.5C10.5 3.6 7 3.8 6.2 6.4 4 6.8 3.2 9.4 4.6 11 3.3 12.8 4.2 15.6 6.5 15.9c.4 2.5 3.6 3.6 5.5 1.6"/><path d="M12 5.5c1.5-1.9 5-1.7 5.8.9 2.2.4 3 3 1.6 4.6 1.3 1.8.4 4.6-1.9 4.9-.4 2.5-3.6 3.6-5.5 1.6"/><path d="M12 5.5V20M9 9.5c1 0 2 .6 3 1.5M15 9.5c-1 0-2 .6-3 1.5"/>',
  lavagne: '<rect x="3" y="4" width="18" height="12.5" rx="2"/><path d="M12 16.5V20M8.5 20.5h7"/><path d="m7 12.5 3-3 2.2 2.2L17 7"/>',
  cerca: '<circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5.5 5.5"/>',
  apri: '<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4"/>',
  freccia: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  giu: '<path d="m6 9 6 6 6-6"/>',
  colori: '<path d="M12 3a9 9 0 1 0 0 18c1.4 0 2-1 2-2 0-1.3-1-1.6-1-2.8 0-1 .8-1.7 1.8-1.7H17a4 4 0 0 0 4-4C21 6.6 17 3 12 3z"/><circle cx="7.5" cy="11" r="1.2"/><circle cx="10" cy="7" r="1.2"/><circle cx="15" cy="7.5" r="1.2"/>',
  api: '<path d="M9 3v4M15 3v4"/><path d="M6.5 7h11v3.5a5.5 5.5 0 0 1-11 0z"/><path d="M12 16v5"/>',
  spunta: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  adesso: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  ingranaggio: '<circle cx="12" cy="12" r="3"/><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M5.5 18.5l1.7-1.7M16.8 7.2l1.7-1.7"/><circle cx="12" cy="12" r="6.6"/>',
  trainer: '<path d="M6.5 8v8M17.5 8v8M3.5 10.5v3M20.5 10.5v3M6.5 12h11"/>',
  gruppo: '<path d="M12 3.5 20.5 8 12 12.5 3.5 8z"/><path d="m3.5 12 8.5 4.5 8.5-4.5"/><path d="m3.5 16 8.5 4.5 8.5-4.5"/>',
  scarica: '<path d="M12 4v11"/><path d="m7 10 5 5 5-5"/><path d="M5 19.5h14"/>',
  estensioni: '<rect x="4" y="4" width="7" height="7" rx="1.6"/><rect x="13" y="4" width="7" height="7" rx="1.6"/><rect x="4" y="13" width="7" height="7" rx="1.6"/><path d="M16.5 13.5v6M13.5 16.5h6"/>',
  diario: '<path d="M6 3.5h11a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H6z"/><path d="M6 3.5v17M9.5 8h6M9.5 11.5h6M9.5 15h3.5"/>',
  calendario: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.4"/><path d="M3.5 10h17M8 3v4M16 3v4"/><path d="M8 14h2M14 14h2M8 17h2"/>',
  notizie: '<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
  importa: '<path d="M12 3.5v11M7.5 10l4.5 4.5 4.5-4.5"/><path d="M4 15.5v2.5a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2.5"/>',
  bank: '<path d="M3.5 9.5 12 4.5l8.5 5"/><path d="M5 10v7M9.5 10v7M14.5 10v7M19 10v7"/><path d="M3.5 19.5h17"/>',
  mail: '<rect x="3.5" y="5.5" width="17" height="13" rx="2.4"/><path d="m4.5 7.5 7.5 5.5 7.5-5.5"/>',
  messaggi: '<path d="M4.5 6.5A2.5 2.5 0 0 1 7 4h10a2.5 2.5 0 0 1 2.5 2.5v7A2.5 2.5 0 0 1 17 16h-6l-4.5 4v-4H7a2.5 2.5 0 0 1-2.5-2.5z"/><path d="M8.5 8.5h7M8.5 11.5h4.5"/>',
  agenda: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.4"/><path d="M3.5 10h17M8 3v4M16 3v4"/><path d="m9 15 2 2 4-4"/>',
  social: '<circle cx="6.5" cy="12" r="2.3"/><circle cx="17.5" cy="6" r="2.3"/><circle cx="17.5" cy="18" r="2.3"/><path d="m8.6 10.9 6.8-3.8M8.6 13.1l6.8 3.8"/>',
  turism: '<path d="M3.5 11 12 4l8.5 7"/><path d="M5.5 9.5v11h13v-11"/><path d="M8.5 20.5v-4.5a1.5 1.5 0 0 1 1.5-1.5h4a1.5 1.5 0 0 1 1.5 1.5v4.5"/><path d="M8.5 14.5h7"/>',
  spedizioni: '<path d="M3.5 7.5 12 3.5l8.5 4v9L12 20.5l-8.5-4z"/><path d="m3.5 7.5 8.5 4 8.5-4M12 11.5v9"/><path d="m7.75 5.5 8.5 4"/>',
  copia: '<rect x="8.5" y="8.5" width="11" height="11" rx="2"/><path d="M15.5 8.5V6a1.5 1.5 0 0 0-1.5-1.5H6A1.5 1.5 0 0 0 4.5 6v8A1.5 1.5 0 0 0 6 15.5h2.5"/>',
  indietro: '<path d="m15 6-6 6 6 6"/>',
  avanti: '<path d="m9 6 6 6-6 6"/>',
  cestino: '<path d="M4 7h16M9.5 7V5h5v2M6.5 7l1 12.5h9L17.5 7M10 11v5.5M14 11v5.5"/>',
  chiudi: '<path d="m6.5 6.5 11 11M17.5 6.5l-11 11"/>',
  fatture: '<path d="M6.5 3.5h8l3 3v14h-11z"/><path d="M14.5 3.5v3h3"/><path d="M9 11h6M9 14.5h6M9 18h3.5"/>',
  pagamenti: '<rect x="3" y="6" width="18" height="12.5" rx="2.4"/><path d="M3 10.5h18"/><path d="M7 15h3.5"/>',
  imprese: '<path d="M4 20.5V8.5l6-3v15"/><path d="M10 20.5V10.5l10 3v7"/><path d="M3 20.5h18"/><path d="M7 11v.01M7 14.5v.01M13.5 15.5v.01M16.5 16.5v.01"/>',
  firma: '<path d="M14.5 4.5 19.5 9.5 10 19H5v-5z"/><path d="m12.5 6.5 5 5"/><path d="M4 21.5h16"/>',
  ia: '<path d="M11 3.5 12.6 8a3 3 0 0 0 1.9 1.9l4.5 1.6-4.5 1.6a3 3 0 0 0-1.9 1.9L11 19.5 9.4 15a3 3 0 0 0-1.9-1.9L3 11.5l4.5-1.6A3 3 0 0 0 9.4 8z"/><path d="M18.5 3v4M16.5 5h4"/>'
}
export const ICONE = Object.keys(TRATTI)
export function icona (nome, { classe = 'ic', titolo } = {}) {
  const tratti = TRATTI[nome]
  if (!tratti) return ''
  const t = titolo ? `<title>${String(titolo).replace(/[<&>"]/g, '')}</title>` : ''
  return `<svg class="${classe}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" ${titolo ? 'role="img"' : 'aria-hidden="true"'} focusable="false">${t}${tratti}</svg>`
}
