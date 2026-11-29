// Le estensioni di Mirion si accendono e si spengono una per una (Marco, 28-11-2026: «così che possano funzionare bene divisi e
// singolarmente sull'app desktop»): Mirion Bank per prima. Spenta, le sue card non si disegnano sulla scrivania; il selettore resta
// fra le icone, attenuato, e dentro c'è l'interruttore per riaccenderla. La scelta resta su questo computer.
import { CATALOGO } from './catalogo-estensioni.js'

const CHIAVE = 'mirion:estensioni'
const leggi = () => { try { return JSON.parse(localStorage.getItem(CHIAVE)) ?? {} } catch { return {} } }
export const accesa = k => leggi()[k] !== false
export function cambia (k, si) { const s = leggi(); s[k] = Boolean(si); try { localStorage.setItem(CHIAVE, JSON.stringify(s)) } catch { } }
// l'estensione di una card, dal suo id («p.bank.incassare» → «bank»); le card di Mirion stessa non ne hanno
export const estensioneDi = id => { const k = (/^p\.([a-z]+)\./.exec(id) ?? [])[1]; return k === 'bank' || CATALOGO[k] ? k : null }

// ogni estensione ha la sua API (Marco, 28-11 sera: «mettile in concomitanza del fatto che io abbia un'API apposta»): Bank la banca,
// Mail la posta. Finché non c'è, l'estensione lavora con i dati di Mirion (Bank con i Conti) e la card principale dice cosa manca.
// Qui si tiene solo quale servizio hai scelto: la chiave vera non passa mai da qui (andrà nel server, come quella di Anthropic).
export const API_ESTENSIONI = {
  bank: { cosa: 'la banca', servizi: [['enable', 'Enable Banking'], ['qonto', 'Qonto'], ['revolut', 'Revolut Business'], ['csv', 'Estratto conto CSV, senza API']] }, // Enable Banking per primo: è quella che Marco sta registrando (28-11 sera)
}
const CHIAVE_API = 'mirion:estensioni-api'
const leggiApi = () => { try { return JSON.parse(localStorage.getItem(CHIAVE_API)) ?? {} } catch { return {} } }
export const apiScelta = k => leggiApi()[k] ?? null
export function scegliApi (k, servizio) { const s = leggiApi(); s[k] = servizio; try { localStorage.setItem(CHIAVE_API, JSON.stringify(s)) } catch { } }
