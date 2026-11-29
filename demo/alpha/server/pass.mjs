// I pass del volantino di Mirion Alpha (Marco, 29-11-2026: «accessibile solo con uno dei codici del volantino: prepara una trentina
// di codici, così su tutti viene diverso; poi se li immettono hanno accesso con "Attiva il mio pass"»).
// Ogni volantino ha un codice suo, MA<numero>-<8 lettere> (es. MA07-K4PQ2MXZ). Qui NON c'è il codice: c'è solo la sua impronta
// PBKDF2 (100.000 giri, sale per codice), così anche chi legge questo file non può ricavarlo. I codici veri stanno solo sui
// volantini e nella lista di Marco (project-files volantini/alpha-pass).
// Il numero nel codice dice quale impronta controllare: un controllo solo per tentativo.
export const PASS = []
export const ITERAZIONI = 100_000
// I numeri semplici (es. scritti a mano su una brochure): oggi nessuno. Marco, 29-11: l'accesso si fa con i codici dei biglietti.
export const NUMERI_INVITO = []
// Il pass di prova (Marco: «1 lo facciamo di prova»): si apre e si attiva quante volte serve, non resta mai «già attivo».
export const PASS_PROVA = [1]
// «ma07 k4pq-2mxz» → { n: 7, piatto: 'MA07K4PQ2MXZ', codice: 'MA07-K4PQ2MXZ' }; «27» → { numero: 27, codice: 'INVITO-27' };
// null se non ha la forma giusta
export function leggiPass (s) {
  const piatto = String(s ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/^(INVITO|N)(?=\d+$)/, '')
  if (/^\d{1,4}$/.test(piatto)) { const numero = Number(piatto); return { numero, chiave: 'inv' + numero, codice: `INVITO-${numero}` } }
  const m = /^MA(\d{2})([A-HJ-NP-Z2-9]{8})$/.exec(piatto)
  if (!m) return null
  return { n: Number(m[1]), chiave: String(Number(m[1])), piatto, codice: `MA${m[1]}-${m[2]}` }
}
