// Il gestionale dei segnalatori di Sava (Marco, 4-12-2026: «la parte dei giri dividila dal gestionale dei segnalatori, e danne uno
// a Sava con il pieno controllo dei segnalatori»; «fargli vedere professionalità e controllo»). Pagina a sé, accanto ai giri:
// stessa parola d'accesso, stesso server (sincro.js con il suo segno, «segnalatori»), solo le voci s: (schede), r: (richieste), m: (bacheca).
import { h, ic } from './base.js?v=2026-12-04t'
import { segnalatori } from './segnalatori.js?v=2026-12-04t'
import { avvia, quandoCambia } from './sincro.js?v=2026-12-04t'

const R = document.getElementById('radice')
function disegna () {
  const sg = location.hash.match(/^#sg\/(.+)$/)
  R.replaceChildren(segnalatori({ h, ic, ridisegna: disegna, sid: sg?.[1] }))
}
addEventListener('hashchange', () => { disegna(); scrollTo(0, 0) })
quandoCambia(disegna)
disegna()
avvia()
