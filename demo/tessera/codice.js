// Il codice della tessera del volantino (1-12-2026): PP-XXXX-XXXC. PP dice il settore, C è un carattere di controllo così un errore
// di battitura si vede subito. Niente 0/O/1/I, che si confondono. Dal 1-12 sera (Marco: «sì», solo i codici veri) apre la demo solo
// un codice che sta nell'elenco delle tessere: codici-validi.js, fatto da validi.mjs, con le sole impronte (i codici non sono online).
export const ALFA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
export const PREFISSI = { BB: 'bb', AR: 'ar', BE: 'be', PA: 'pa', GA: 'ga', SG: 'bb' } // 2-12: PA (palestre) al posto di RI (ristoranti)
// 3-12: SG = il codice personale di un segnalatore (un amico che porta clienti): apre la demo B&B e Pulizie e arriva fino a Prenota,
// così si sa chi ha portato chi. I codici SG li fa segnalatori.mjs (Cervello, «Segnalatori»).
export const controllo = s => ALFA[[...s].reduce((a, c, i) => a + ALFA.indexOf(c) * (i + 1), 0) % 32]
export function leggiCodice (testo) {
  const p = String(testo ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '')
  if (!/^[A-Z]{2}[A-HJ-NP-Z2-9]{8}$/.test(p) || !PREFISSI[p.slice(0, 2)]) return null
  if (controllo(p.slice(0, 9)) !== p[9]) return null
  return { nicchia: PREFISSI[p.slice(0, 2)], codice: `${p.slice(0, 2)}-${p.slice(2, 6)}-${p.slice(6)}` }
}
export const SALE = 'mirion-tessera:'
// true solo se il codice è di una tessera vera (o di quelle di prova di Marco)
export async function codiceVero (c) {
  if (!c?.codice) return false
  try {
    const { VALIDI } = await import('./codici-validi.js')
    const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(SALE + c.codice))
    return VALIDI.has([...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('').slice(0, 24))
  } catch { return false }
}
