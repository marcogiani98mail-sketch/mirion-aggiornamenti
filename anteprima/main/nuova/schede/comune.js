// Gli attrezzi comuni delle schede della Mirion nuova: parlare con il server nuovo (/api/…), fare elementi, le icone del kit.
// Le schede non usano mai innerHTML con dati che arrivano da fuori: i testi entrano come testo.
import { icona } from '../kit/temi.js'

// Chi guarda: di solito il proprietario. Per vedere la pagina con gli occhi di un altro si scrive nel browser
// localStorage['mirion-nuova:persona'] = l'id di una persona o di un contatto, o il nome di un ruolo ('socio', 'tester'…).
// Il server lo riceve come intestazione e applica i permessi di quella persona (nuova/server/persone.mjs).
export const CHIAVE_PERSONA = 'mirion-nuova:persona'
const persona = () => { try { return localStorage.getItem(CHIAVE_PERSONA) || '' } catch { return '' } }

export async function chiedi (percorso, corpo) {
  const headers = {}
  const p = persona()
  if (p) headers['x-mirion-persona'] = p
  const opzioni = corpo === undefined ? { headers } : { method: 'POST', headers: { ...headers, 'content-type': 'application/json' }, body: JSON.stringify(corpo) }
  const r = await fetch(percorso, opzioni)
  let dati = {}
  try { dati = await r.json() } catch { /* risposta vuota */ }
  if (!r.ok) throw new Error(dati.errore || 'Il server non ha risposto bene.')
  return dati
}

export const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])

export const el = (tag, attr = {}, ...figli) => {
  const e = document.createElement(tag)
  for (const [k, v] of Object.entries(attr)) if (v != null && v !== false) e.setAttribute(k, v === true ? '' : v)
  e.append(...figli.flat().filter(f => f != null && f !== false))
  return e
}
// le icone del kit arrivano come SVG in linea: qui diventano elementi
export const ic = (nome, classe) => { const t = document.createElement('template'); t.innerHTML = icona(nome, classe ? { classe: 'ic ' + classe } : {}); return t.content.firstChild }

export const titolo = (main, nome, nomeIcona, guida) => main.append(el('div', { class: 'titolo' }, el('h1', {}, ic(nomeIcona), nome), el('p', { class: 'sotto' }, guida)))
export const carta = (nome, ...figli) => el('article', { class: 'carta' }, el('h2', {}, nome), ...figli)
export const vuoto = t => el('p', { class: 'vuoto' }, t)
export const riga = t => el('p', { class: 'riga-carta' }, t)
export const fuori = (href, ...figli) => el('a', { href, target: '_blank', rel: 'noopener noreferrer' }, ...figli)
export const giorno = q => (q ? new Date(q).toLocaleDateString('it-IT', { day: 'numeric', month: 'short' }) : '')
export const avviso = t => el('p', { class: 'nota' }, t)
