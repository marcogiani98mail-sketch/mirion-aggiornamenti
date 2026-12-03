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

// ---- la domanda di conferma a tema (mai la finestrella del sistema): conferma('Togliere…?') → true / false ----
// Il tasto che non fa danni ha il fuoco; Esc o un tocco fuori vuol dire no.
export function conferma (domanda, { si = 'Elimina', no = 'Annulla', pericolo = true } = {}) {
  return new Promise(risolvi => {
    const prima = document.activeElement
    const tastoNo = el('button', { class: 'tasto quieto', type: 'button' }, no)
    const tastoSi = el('button', { class: 'tasto' + (pericolo ? ' pericolo' : ''), type: 'button' }, pericolo ? ic('cestino') : ic('spunta'), si)
    const finestra = el('div', { class: 'domanda-finestra', role: 'alertdialog', 'aria-modal': 'true', 'aria-label': domanda },
      el('p', { class: 'domanda-testo' }, domanda), el('div', { class: 'tasti' }, tastoNo, tastoSi))
    const velo = el('div', { class: 'domanda-velo' }, finestra)
    const chiudi = esito => { document.removeEventListener('keydown', tasti, true); velo.classList.add('via'); setTimeout(() => velo.remove(), 160); prima?.focus?.(); risolvi(esito) }
    const tasti = e => {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); chiudi(false) }
      if (e.key === 'Tab') { e.preventDefault(); (document.activeElement === tastoNo ? tastoSi : tastoNo).focus() }
    }
    tastoNo.onclick = () => chiudi(false)
    tastoSi.onclick = () => chiudi(true)
    velo.onclick = e => { if (e.target === velo) chiudi(false) }
    document.addEventListener('keydown', tasti, true)
    document.body.append(velo)
    tastoNo.focus()
  })
}

// un tasto piccolo «Elimina» con la conferma a tema: fai() parte solo dopo il sì
export function tastoElimina (domanda, fai, { testo = 'Elimina', si = 'Elimina' } = {}) {
  const b = el('button', { class: 'tasto piccolo quieto elimina', type: 'button', title: testo }, ic('cestino'), testo)
  b.onclick = async e => { e.stopPropagation(); if (await conferma(domanda, { si })) { b.disabled = true; try { await fai(b) } finally { if (b.isConnected) b.disabled = false } } }
  return b
}

// ---- le tendine a tema al posto dei menu del sistema ----
// Ogni <select class="campo"> diventa un tasto che apre una tendina a tema (vetro, altezza giusta, scorrimento in tema);
// il <select> resta nascosto nel modulo, così il valore si salva come prima e «change» arriva a chi lo ascolta.
// Ogni <input list="…"> (i suggerimenti) mostra i suoi suggerimenti in una tendina a tema mentre si scrive.
let aperta = null
const chiudiAperta = () => { if (aperta) { aperta.chiudi(); aperta = null } }
document.addEventListener('pointerdown', e => { if (aperta && !aperta.contiene(e.target)) chiudiAperta() }, true)
document.addEventListener('keydown', e => { if (e.key === 'Escape' && aperta) { const t = aperta.tasto; chiudiAperta(); t?.focus() } })
addEventListener('resize', chiudiAperta)
addEventListener('scroll', e => { if (aperta && Date.now() - aperta.da > 300 && !aperta.contiene(e.target)) chiudiAperta() }, true)

// la tendina va sotto, o sopra se sotto non c'è posto; alta al massimo quanto lo spazio che resta
function metti (tendina, sotto) {
  const r = sotto.getBoundingClientRect()
  const giu = innerHeight - r.bottom - 12, su = r.top - 12
  const versoSu = giu < 220 && su > giu
  // fissa sullo schermo: nessuna carta la taglia; si chiude se la pagina scorre
  tendina.classList.add('fissa')
  const largo = Math.min(Math.max(r.width, 200), innerWidth - 24)
  tendina.style.width = largo + 'px'
  tendina.style.left = Math.max(12, Math.min(r.left, innerWidth - largo - 12)) + 'px'
  tendina.style.maxHeight = Math.max(140, Math.min(360, versoSu ? su - 8 : giu - 8)) + 'px'
  tendina.style.top = versoSu ? 'auto' : r.bottom + 6 + 'px'
  tendina.style.bottom = versoSu ? innerHeight - r.top + 6 + 'px' : 'auto'
  tendina.classList.toggle('sopra-casella', versoSu)
}

function tendinaPerSelect (sel) {
  if (sel.dataset.aTema || sel.multiple) return
  sel.dataset.aTema = '1'
  const su = el('div', { class: 'tendina-su scelta-a-tema' })
  const etichetta = el('span', { class: 'scelta-testo' })
  const tasto = el('button', { class: 'campo scelta-tasto', type: 'button', 'aria-haspopup': 'listbox', 'aria-expanded': 'false', 'aria-label': sel.getAttribute('aria-label') || sel.name || 'Scegli' }, etichetta, ic('giu', 'giu'))
  const lista = el('div', { class: 'tendina scorre', role: 'listbox', hidden: true })
  sel.parentNode.insertBefore(su, sel)
  su.append(tasto, lista, sel)
  sel.classList.add('scelta-nascosta'); sel.tabIndex = -1; sel.setAttribute('aria-hidden', 'true')
  const scritta = () => { const o = sel.selectedOptions[0]; etichetta.textContent = o?.textContent || 'Scegli…'; tasto.classList.toggle('vuota', !o?.value) }
  scritta()
  sel.addEventListener('change', scritta)
  new MutationObserver(scritta).observe(sel, { childList: true, subtree: true, attributes: true })
  const voci = () => [...lista.querySelectorAll('.voce')]
  const chiudi = () => { lista.hidden = true; tasto.setAttribute('aria-expanded', 'false'); su.append(lista) }
  const scegli = v => { if (sel.value !== v) { sel.value = v; sel.dispatchEvent(new Event('input', { bubbles: true })); sel.dispatchEvent(new Event('change', { bubbles: true })) } scritta(); chiudiAperta(); tasto.focus() }
  const apri = () => {
    chiudiAperta()
    lista.replaceChildren(...[...sel.options].map(o => {
      const v = el('button', { class: 'voce', type: 'button', role: 'option', 'aria-selected': String(o.selected), 'aria-checked': String(o.selected), disabled: o.disabled || null }, el('span', { class: 'nome' }, o.textContent), el('span', { class: 'spunta' }, ic('spunta')))
      v.onclick = () => scegli(o.value)
      return v
    }))
    document.body.append(lista) // sopra a tutto: nessuna carta (vetro, animazioni) la tiene dentro di sé
    lista.hidden = false; tasto.setAttribute('aria-expanded', 'true'); metti(lista, tasto)
    aperta = { chiudi, contiene: t => su.contains(t) || lista.contains(t), tasto, da: Date.now() }
    const scelta = lista.querySelector('[aria-selected="true"]') ?? voci()[0]
    if (scelta) { lista.scrollTop = Math.max(0, scelta.offsetTop - lista.clientHeight / 2); scelta.focus({ preventScroll: true }) }
  }
  tasto.onclick = () => (lista.hidden ? apri() : chiudiAperta())
  tasto.disabled = sel.disabled
  tasto.addEventListener('keydown', e => { if (['ArrowDown', 'ArrowUp'].includes(e.key)) { e.preventDefault(); apri() } })
  lista.addEventListener('keydown', e => {
    const tutte = voci(), i = tutte.indexOf(document.activeElement)
    if (e.key === 'ArrowDown') { e.preventDefault(); tutte[Math.min(tutte.length - 1, i + 1)]?.focus() }
    if (e.key === 'ArrowUp') { e.preventDefault(); tutte[Math.max(0, i - 1)]?.focus() }
    if (e.key === 'Tab') chiudiAperta()
  })
}

function tendinaPerSuggerimenti (input) {
  if (input.dataset.aTema) return
  const id = input.getAttribute('list')
  const fonte = id && document.getElementById(id)
  if (!fonte) return
  input.dataset.aTema = '1'
  input.removeAttribute('list') // niente menu del sistema
  input.setAttribute('autocomplete', 'off')
  const su = el('div', { class: 'tendina-su scelta-a-tema' })
  const lista = el('div', { class: 'tendina scorre', role: 'listbox', hidden: true })
  input.parentNode.insertBefore(su, input)
  su.append(input, lista)
  const chiudi = () => { lista.hidden = true; su.append(lista) }
  const mostra = () => {
    const q = input.value.trim().toLowerCase()
    const tutte = [...new Set([...fonte.querySelectorAll('option')].map(o => o.value).filter(Boolean))]
    const buone = tutte.filter(v => v.toLowerCase().includes(q) && v.toLowerCase() !== q).slice(0, 50)
    if (!buone.length) { if (aperta?.lista === lista) chiudiAperta(); else chiudi(); return }
    lista.replaceChildren(...buone.map(v => { const b = el('button', { class: 'voce', type: 'button', role: 'option', tabindex: '-1' }, el('span', { class: 'nome' }, v)); b.onpointerdown = e => { e.preventDefault(); input.value = v; input.dispatchEvent(new Event('input', { bubbles: true })); input.dispatchEvent(new Event('change', { bubbles: true })); chiudiAperta() }; return b }))
    if (aperta?.lista !== lista) { chiudiAperta(); aperta = { chiudi, contiene: t => su.contains(t) || lista.contains(t), lista, da: Date.now() } }
    document.body.append(lista)
    lista.hidden = false; metti(lista, input)
  }
  input.addEventListener('focus', mostra)
  input.addEventListener('input', () => { if (aperta?.lista === lista || document.activeElement === input) mostra() })
  input.addEventListener('blur', () => setTimeout(() => { if (aperta?.lista === lista) chiudiAperta() }, 120))
}

export function tendineATema (radice = document) {
  for (const s of radice.querySelectorAll('select.campo, select')) tendinaPerSelect(s)
  for (const i of radice.querySelectorAll('input[list]')) tendinaPerSuggerimenti(i)
}
// le schede disegnano e ridisegnano da sole: si guarda la pagina e si cambia ogni menu del sistema appena compare
new MutationObserver(lista => { for (const m of lista) for (const n of m.addedNodes) if (n.nodeType === 1) tendineATema(n.matches?.('select, input[list]') ? n.parentNode ?? n : n) })
  .observe(document.documentElement, { childList: true, subtree: true })
