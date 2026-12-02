// I pezzi comuni delle schede delle estensioni scritte a mano (Messaggi, Agenda, Social): campi dei moduli, tasti piccoli,
// «Copia», la carta dei collegamenti facoltativi (collegato / non collegato, mai la chiave). Niente innerHTML con dati da fuori.
import { el, ic, riga } from './comune.js'

export const giorno = iso => (iso ? new Date(iso.length === 10 ? iso + 'T12:00:00' : iso).toLocaleDateString('it-IT', { day: 'numeric', month: 'short' }) : '')
export const giornoLungo = iso => (iso ? new Date(iso + 'T12:00:00').toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long' }) : '')
export const quando = iso => (iso ? new Date(iso).toLocaleString('it-IT', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '')
export const campo = (nome, input) => el('label', { class: 'bk-campo' }, el('span', { class: 'sopra' }, nome), input)
export const input = (nome, attr = {}) => el('input', { class: 'campo', name: nome, autocomplete: 'off', ...attr })
export const area = (nome, attr = {}, valore = '') => el('textarea', { class: 'campo', name: nome, rows: 3, ...attr }, valore)
export const scelta = (nome, voci, valore) => el('select', { class: 'campo', name: nome }, Object.entries(voci).map(([k, v]) => el('option', { value: k, selected: k === valore }, v)))
export const valori = f => Object.fromEntries(new FormData(f).entries())
// replaceChildren non salta i null (li scriverebbe come testo): qui si tolgono prima
export const metti = (dove, ...figli) => dove.replaceChildren(...figli.flat().filter(x => x != null && x !== false))
export const piccolo = (testo, azione, quieto = true) => { const b = el('button', { type: 'button', class: 'tasto bk-piccolo' + (quieto ? ' quieto' : '') }, testo); b.onclick = () => azione(b); return b }
export const aggiungi = (testo, ...figli) => el('details', { class: 'aggiungi' }, el('summary', {}, ic('freccia'), testo), ...figli)

// l'esito delle azioni, in alto, e «fai»: chiede al server, ricarica, dice com'è andata
export function esitoDi (chiedi, ricarica) {
  const esito = el('p', { class: 'avviso', role: 'status', 'aria-live': 'polite' })
  const dici = (t, tono = '') => { esito.className = 'avviso ' + tono; esito.textContent = t }
  async function fai (percorso, dati, bene, tasto) {
    if (tasto) tasto.disabled = true
    try { const r = await chiedi(percorso, dati); await ricarica(); dici(typeof bene === 'function' ? bene(r) : bene, 'bene'); return r } catch (e) { dici(e.message, 'male'); if (tasto) tasto.disabled = false; return null }
  }
  return { esito, dici, fai }
}

// copia un testo negli appunti (o lo dice, se il browser non lascia)
export async function copia (t, dici) {
  try { await navigator.clipboard.writeText(t); dici('Copiato: incollalo dove serve.', 'bene') } catch {
    const a = el('textarea', { class: 'sr', 'aria-hidden': 'true' }, t); document.body.append(a); a.select()
    const ok = document.execCommand?.('copy'); a.remove()
    dici(ok ? 'Copiato: incollalo dove serve.' : 'Non riesco a copiarlo da qui: selezionalo e copialo a mano.', ok ? 'bene' : 'male')
  }
}

// lo stato di un collegamento: collegato, non collegato, non risponde
export const ETICHETTE = { collegato: ['Collegato', 'bene'], 'non-collegato': ['Non collegato', ''], errore: ['Non risponde', 'male'] }
export const etichetta = stato => { const [t, tono] = ETICHETTE[stato] ?? ['', '']; return el('span', { class: 'etichetta ' + tono }, t) }

// la carta dei collegamenti facoltativi
export function cartaCollegamenti (voci, nota) {
  return el('article', { class: 'carta' },
    el('h2', {}, ic('api'), 'Collegamenti', el('span', { class: 'quanti' }, 'facoltativi')),
    el('ul', { class: 'ml-lista' }, voci.map(c => el('li', { class: 'ml-messaggio' },
      el('div', { class: 'casella-testo' }, el('b', {}, c.nome), el('span', { class: 'dove' }, c.cosa)), etichetta(c.stato)))),
    riga(nota))
}
