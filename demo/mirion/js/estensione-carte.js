// Le card singole delle estensioni, sviluppate (Marco, 29-11-2026: «poi sviluppiamo le card»). Ogni card ha la sua forma vera: le
// righe di quello che porterà l'API (arrivi, chat, pacchi, firme…), e toccando una riga la sua tendina scende lì sotto con i dettagli
// e i gesti. Finché l'API non è collegata le righe sono DATI DI PROVA, segnati in cima alla card: si vede subito come sarà, e quando
// la colleghi le stesse righe si riempiono coi dati veri. I gesti sulla prova non mandano niente a nessuno (lo dice un avviso);
// quelli che si possono fare già senza API funzionano davvero (copiare il link delle prenotazioni, le pulizie fatte).
// Dal 29-11 (ristrutturazione) qui c'è solo il disegno: i dati di ogni card stanno nel file della sua estensione,
// app/js/estensioni/<ext>.js, registrati in carte-registro.js.
import { el, notifica } from './base.js'
import { ic } from './icone.js'
import { provaDi, veriDi, daApi } from './carte-registro.js'
import './estensioni/index.js' // ogni estensione registra le sue card (app/js/estensioni/)
export { NUMERI_PROVA, ADESSO_PROVA } from './carte-registro.js'

// quello che resta toccato tra un ridisegno e l'altro (le righe aperte, le bozze cambiate): solo in memoria
const aperte = {}, bozze = {}

// riga: { icona, titolo, sotto, stato: [testo, 'bene'|'attento'|''], dettagli: [[nome, valore]], bozza, azioni: [[nome, gesto, primario]] }

// ---- il disegno ----
function rigaDi (ext, quale, r, i, rifai) {
  const k = ext + '.' + quale, aperta = aperte[k] === i, id = `est-t-${ext}-${quale}-${i}`
  const [st, tipo] = r.stato ?? []
  const testa = el('button', { type: 'button', class: 'est-riga-testa', 'aria-expanded': String(aperta), 'aria-controls': id, onclick: () => { aperte[k] = aperta ? null : i; rifai() } },
    el('span', { class: 'est-riga-segno' + (tipo ? ' ' + tipo : '') }, ic(r.icona)),
    el('span', { class: 'est-riga-testo' }, el('b', { testo: r.titolo }), r.sotto ? el('small', { testo: r.sotto }) : null),
    st ? el('span', { class: 'est-stato' + (tipo ? ' ' + tipo : ''), testo: st }) : null,
    el('span', { class: 'est-riga-freccia' }, ic('caret-down')))
  let tendina = null
  if (aperta) {
    const bk = k + '.' + i
    const bozza = r.bozza ? (bozze[bk] ?? r.bozza) : null
    tendina = el('div', { class: 'est-tendina', id, role: 'region' },
      ...(r.dettagli ?? []).map(([n, v]) => el('div', { class: 'est-dettaglio' }, n ? el('span', { testo: n }) : null, el('b', { testo: v }))),
      bozza != null ? el('div', { class: 'est-bozza' }, el('small', { class: 'est-con-ia' }, ic('sparkle'), ' Pronta con Mirion IA'),
        bozze[bk + ':modifica'] ? el('textarea', { rows: '3', class: 'est-ia-campo', oninput: e => { bozze[bk] = e.target.value } }, bozza) : el('p', { testo: bozza })) : null,
      r.risposta ? rispondiVero(r) : null,
      el('div', { class: 'est-azioni' },
        ...(r.azioni ?? []).map(([n, gesto, primario]) => el('button', { type: 'button', class: (primario ? 'primario' : 'secondario') + ' piccolo', onclick: () => gesto(rifai) }, n)),
        bozza != null ? el('button', { type: 'button', class: 'secondario piccolo', onclick: () => { bozze[bk + ':modifica'] = !bozze[bk + ':modifica']; rifai() } }, bozze[bk + ':modifica'] ? 'Fatto' : 'Modifica') : null))
  }
  return el('li', { class: 'est-riga' + (aperta ? ' aperta' : '') }, testa, tendina)
}

// la card di prova di un'estensione, o null se questa card non ne ha (allora resta com'era)
export function cartaProva (ext, quale, rifai) {
  const fai = provaDi(ext, quale)
  if (!fai) return null
  const d = fai(ext)
  return el('div', { class: 'est-prova' },
    el('div', { class: 'est-prova-cima' },
      d.riassunto?.length ? el('div', { class: 'est-mini' }, ...d.riassunto.map(([v, n]) => el('span', {}, el('b', { testo: v }), el('small', { testo: n })))) : el('span'),
      el('span', { class: 'est-prova-segno', title: `Dati di prova: arrivano da ${daApi(ext)} quando la colleghi` }, 'Prova')),
    d.extra?.() ?? null,
    el('ul', { class: 'est-righe' }, ...d.righe.map((r, i) => rigaDi(ext, quale, r, i, rifai))))
}

// ---- i dati veri, quando l'API c'è (le «veri» del registro): stesse righe, stessa tendina, senza «Prova».
// Con una Mirion che non li ha ancora (404) o senza la chiave, si torna alla prova ----
// la risposta scritta da te, mandata davvero (Telegram)
function rispondiVero (r) {
  const campo = el('textarea', { rows: '2', class: 'est-ia-campo', placeholder: 'Scrivi la risposta…' })
  return el('div', { class: 'est-ia' }, campo, el('button', { type: 'button', class: 'primario piccolo', onclick: async e => {
    const testo = campo.value.trim(); if (!testo) return
    e.currentTarget.disabled = true
    try { const x = await fetch('/api/telegram/invia', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ chat: r.risposta.chat, testo }) }); if (!x.ok) throw new Error('errore ' + x.status); campo.value = ''; notifica('Mandato su Telegram.') } catch (err) { notifica('Non è partito: ' + err.message, { tipo: 'sempre' }) } finally { e.currentTarget.disabled = false }
  } }, ic('paper-plane-right'), 'Manda'))
}
export async function cartaVera (ext, quale, rifai) {
  const d = await veriDi(ext, quale)?.()
  if (!d) return null
  return el('div', { class: 'est-prova' },
    el('div', { class: 'est-prova-cima' },
      el('div', { class: 'est-mini' }, ...d.riassunto.map(([v, n]) => el('span', {}, el('b', { testo: v }), el('small', { testo: n })))),
      el('span', { class: 'est-prova-segno vero', title: 'Dati veri da ' + d.fonte }, d.fonte)),
    d.righe.length ? el('ul', { class: 'est-righe' }, ...d.righe.map((r, i) => rigaDi(ext, quale + ':vero', r, i, rifai))) : el('p', { class: 'vuoto', testo: 'Niente per ora.' }))
}
