// Il codice della tessera del volantino (1-12-2026): PP-XXXX-XXXC. PP dice il settore, C è un carattere di controllo così un errore
// di battitura si vede subito. Niente 0/O/1/I, che si confondono. Non è un segreto: le demo sono pubbliche, il codice serve ad aprire
// la demo giusta e a sapere da quale volantino arriva chi ci scrive.
export const ALFA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
export const PREFISSI = { BB: 'bb', AR: 'ar', BE: 'be', PA: 'pa', GA: 'ga' } // 2-12: PA (palestre) al posto di RI (ristoranti)
export const controllo = s => ALFA[[...s].reduce((a, c, i) => a + ALFA.indexOf(c) * (i + 1), 0) % 32]
export function leggiCodice (testo) {
  const p = String(testo ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '')
  if (!/^[A-Z]{2}[A-HJ-NP-Z2-9]{8}$/.test(p) || !PREFISSI[p.slice(0, 2)]) return null
  if (controllo(p.slice(0, 9)) !== p[9]) return null
  return { nicchia: PREFISSI[p.slice(0, 2)], codice: `${p.slice(0, 2)}-${p.slice(2, 6)}-${p.slice(6)}` }
}
