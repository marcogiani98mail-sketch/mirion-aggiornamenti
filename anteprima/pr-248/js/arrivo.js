// L'arrivo unico in Adesso (Marco, 29-11: «non importa se non ci sono le card, l'importante è che facciamo una cosa completamente
// integrata e semplice»). Una lista sola di tutto quello che ti aspetta: mail, commenti, recensioni, messaggi, prenotazioni,
// incassi (server/estensioni/arrivo.mjs). Tocchi una voce e sotto scende la risposta: la scrivi tu, o la fa Claude se vuoi
// (un di più: tutto funziona anche senza IA). In cima, in piccolo, cosa è collegato.
import { el, api, notifica } from './base.js'
import { ic } from './icone.js'
import { pilaDi } from './estensioni/mail.js'

const ICONE = { mail: 'paper-plane-tilt', commento: 'eye', recensione: 'sparkle', messaggio: 'device-mobile', appuntamento: 'calendar-dots', incasso: 'check-circle', contenuto: 'calendar-plus' }
const NOMI = { mail: 'Mail', commento: 'Commenti', recensione: 'Recensioni', messaggio: 'Messaggi', appuntamento: 'Appuntamenti', incasso: 'Incassi', contenuto: 'Da pubblicare' }
const vecchia = e => /404|illeggibile|non trovato/i.test(e?.message ?? '')
const quando = (q, futuro) => {
  if (!q) return ''
  const d = new Date(q), oggi = new Date(), min = Math.round((Date.now() - d) / 60000)
  if (futuro) return d.toLocaleString('it-IT', { weekday: 'short', hour: '2-digit', minute: '2-digit' })
  if (min < 60) return min <= 1 ? 'ora' : `${min} min fa`
  if (d.toDateString() === oggi.toDateString()) return d.toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' })
  return d.toLocaleDateString('it-IT', { day: 'numeric', month: 'short' })
}

export function arrivoUnico ({ conta = null } = {}) {
  const box = el('section', { class: 'arrivo', 'aria-label': 'Quello che ti aspetta' }, el('p', { class: 'sopra', testo: 'Guardo cosa ti aspetta…' }))
  let filtro = null, aperta = null, dati = null, claude = false
  const disegna = () => {
    const tipi = [...new Set(dati.voci.map(v => v.tipo))]
    const voci = dati.voci.filter(v => !filtro || v.tipo === filtro)
    const collegate = dati.fonti.filter(f => f.stato === 'ok')
    box.replaceChildren(
      el('header', { class: 'arrivo-cima' },
        el('h3', {}, 'Ti aspetta', el('span', { class: 'arrivo-conta', testo: String(dati.voci.filter(v => !v.futuro).length) })),
        el('div', { class: 'social-scelte' }, ...[[null, 'Tutto'], ...tipi.map(t => [t, NOMI[t] ?? t])].map(([t, n]) => el('button', { type: 'button', class: 'social-chip' + (t === filtro ? ' su' : ''), onclick: () => { filtro = t; disegna() } }, n))),
        el('button', { type: 'button', class: 'quieto', title: 'Rileggi tutto adesso', onclick: () => carica(true) }, ic('arrows-clockwise'))),
      voci.length ? el('ul', { class: 'arrivo-lista' }, ...voci.map(voce)) : el('p', { class: 'sopra arrivo-vuoto', testo: collegate.length ? 'Niente ti aspetta. Bel lavoro.' : 'Collega le tue API (Flussi → Le API): qui arriva tutto quello che ti aspetta, in una lista sola.' }),
      el('p', { class: 'sopra arrivo-fonti' }, ...dati.fonti.filter(f => f.stato !== 'assente').map(f => el('span', { class: 'arrivo-fonte ' + (f.stato === 'ok' ? 'si' : f.stato === 'errore' ? 'no' : ''), title: f.errore ?? (f.stato === 'ok' ? 'collegato' : f.stato) }, ic(f.stato === 'ok' ? 'check' : f.stato === 'errore' ? 'warning' : 'clock'), ' ' + f.nome))))
    if (conta) conta(dati.voci.filter(v => !v.futuro).length)
  }
  const voce = v => {
    const su = aperta === v.id
    const riga = el('li', { class: 'arrivo-voce' + (su ? ' aperta' : '') + (v.urgente ? ' urgente' : '') },
      el('button', { type: 'button', class: 'arrivo-testa', 'aria-expanded': String(su), onclick: () => { aperta = su ? null : v.id; disegna() } },
        el('span', { class: 'arrivo-segno', 'data-tipo': v.tipo }, ic(ICONE[v.tipo] ?? 'bell')),
        el('span', { class: 'arrivo-testo' }, el('span', { class: 'arrivo-riga1' }, el('b', { testo: v.chi || v.fonte }), el('small', { testo: ` · ${v.fonte} · ${v.titolo ?? ''}` })), el('span', { class: 'arrivo-riga2', testo: v.testo || '' })),
        el('small', { class: 'arrivo-quando', testo: quando(v.quando, v.futuro) }),
        el('span', { class: 'est-riga-freccia' }, ic('caret-down'))),
      su ? tendina(v) : null)
    return riga
  }
  const tendina = v => {
    const pezzi = []
    if (v.testo) pezzi.push(el('p', { class: 'arrivo-intero', testo: v.testo }))
    if (v.rispondi) {
      const testo = el('textarea', { rows: 3, placeholder: 'Scrivi la risposta' })
      const bottoni = [
        v.bozza && claude ? el('button', { type: 'button', class: 'secondario', onclick: async e => {
          const b = e.currentTarget; b.disabled = true
          try { testo.value = (await api(v.bozza.rotta, v.bozza.corpo)).testo; testo.focus() } catch (err) { notifica(err.message, { tipo: 'sempre' }) } finally { b.disabled = false }
        } }, ic('sparkle'), ' Scrivi con Claude') : null,
        el('button', { type: 'button', class: 'primario', onclick: async () => {
          if (!testo.value.trim()) return notifica('Scrivi prima la risposta.', { tipo: 'sempre' })
          try { await api(v.rispondi.rotta, { ...v.rispondi.corpo, testo: testo.value }); notifica(`Risposta mandata a ${v.chi}.`, { tipo: 'sempre' }); togli(v) } catch (err) { notifica(err.message, { tipo: 'sempre' }) }
        } }, ic('paper-plane-right'), ' Manda')]
      pezzi.push(testo, el('div', { class: 'bottoni' }, ...bottoni.filter(Boolean)))
    }
    pezzi.push(el('div', { class: 'bottoni arrivo-altro' },
      v.contenuto ? el('button', { type: 'button', class: 'quieto', onclick: () => navigator.clipboard?.writeText(v.testo).then(() => notifica('Testo copiato: incollalo nel post.', { tipo: 'sempre' })) }, ic('copy'), ' Copia il testo') : null,
      v.chiudi ? el('button', { type: 'button', class: 'quieto', onclick: async () => { try { await api(v.chiudi.rotta, v.chiudi.corpo); togli(v) } catch (err) { notifica(err.message, { tipo: 'sempre' }) } } }, ic(v.contenuto ? 'check-circle' : 'download-simple'), ' ' + v.chiudi.nome) : null,
      el('button', { type: 'button', class: 'quieto', title: 'Toglila dalla lista finché non la rileggi', onclick: () => togli(v) }, ic('check'), ' Fatto'),
      v.link ? el('a', { class: 'quieto', href: v.link, target: '_blank', rel: 'noopener' }, ic('arrow-square-out'), ' Apri in ' + v.fonte) : null))
    return el('div', { class: 'arrivo-tendina' }, ...pezzi)
  }
  const togli = v => { dati.voci = dati.voci.filter(x => x.id !== v.id); aperta = null; disegna() }
  const carica = async (forza = false) => {
    try { dati = await api('/api/arrivo' + (forza ? '?forza=1' : '')) } catch (e) {
      return box.replaceChildren(el('p', { class: 'sopra', testo: vecchia(e) ? 'L’arrivo unico (mail, messaggi, commenti, recensioni, prenotazioni e incassi in una lista sola) lavora con la versione nuova di Mirion.' : 'Non riesco a leggere: ' + e.message }))
    }
    // le mail che non servono al progetto (pubblicità, annunci, svago) non entrano in «Ti aspetta»: le stesse pile di Mirion Mail,
    // con regole fisse e senza IA (estensioni/mail.js, Marco 29-11: «togli tutto quello che non serve a questo progetto»)
    dati.voci = dati.voci.filter(v => v.tipo !== 'mail' || pilaDi({ indirizzo: v.indirizzo ?? '', da: v.chi, oggetto: v.titolo, nuova: true, importante: v.urgente }) !== 'fuori')
    claude = await api('/api/impostazioni').then(l => l.some(c => c.nome === 'ANTHROPIC_API_KEY' && c.presente), () => false)
    disegna()
  }
  carica()
  return box
}
