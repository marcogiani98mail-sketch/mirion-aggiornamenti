// Numeri e contenuti in Adesso (Marco, 29-11: «ora dobbiamo pensare al comparto grafico dei KPI e di programmazione dei
// contenuti»; «sì» alla proposta). Una vista sola, in tre parti: in alto i KPI con la freccia rispetto a prima, sotto un grafico
// unico dei 30 giorni (una chip sceglie cosa vedere), in fondo il calendario dei contenuti delle prossime due settimane: tocchi un
// giorno e sotto scende cosa c'è e «Programma». L'orario lo propone Mirion dai tuoi post; Claude scrive il testo se vuoi (un di più).
// I dati: /api/numeri e /api/contenuti (server/estensioni/numeri.mjs). Mirion non pubblica da sola: il giorno del post è in «Ti aspetta».
import { el, api, notifica } from './base.js'
import { ic } from './icone.js'

const DOVE = ['Instagram', 'Facebook', 'TikTok', 'YouTube', 'LinkedIn', 'Google']
const vecchia = e => /404|illeggibile|non trovato/i.test(e?.message ?? '')
const euro = v => v.toLocaleString('it-IT', { style: 'currency', currency: 'EUR', maximumFractionDigits: v >= 1000 ? 0 : 2 })
const num = (v, formato) => v == null ? '–' : formato === 'euro' ? euro(v) : formato === 'stelle' ? v.toLocaleString('it-IT', { minimumFractionDigits: 1 }) + ' su 5' : v.toLocaleString('it-IT')
const giornoDi = t => { const d = new Date(t); return new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 10) }
const etichetta = g => new Date(g + 'T12:00').toLocaleDateString('it-IT', { weekday: 'short', day: 'numeric' })
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))

// la freccia del KPI: su o giù rispetto a prima, verde se va bene (per «Ti aspettano» va bene se scende)
function freccia (k) {
  if (k.prima == null || k.valore == null) return k.nota ? el('small', { class: 'numeri-nota', testo: k.nota }) : null
  const diff = k.valore - k.prima
  if (diff === 0) return el('small', { class: 'numeri-nota', testo: `uguale a ${k.confronto}` })
  const bene = k.meglioGiu ? diff < 0 : diff > 0
  const quanto = k.prima ? `${diff > 0 ? '+' : ''}${Math.round(diff / k.prima * 100)}%` : `${diff > 0 ? '+' : ''}${num(diff, k.formato)}`
  return el('small', { class: 'numeri-freccia ' + (bene ? 'bene' : 'male'), title: `prima: ${num(k.prima, k.formato)}` }, ic(diff > 0 ? 'arrow-up-right' : 'arrow-down'), ` ${quanto} `, el('span', { testo: k.confronto }))
}

// il grafico: barre per i numeri del giorno, una linea per quelli che si accumulano (i follower); SVG semplice, senza librerie
function grafico (s, giorni) {
  const L = 600, A = 150, basso = 18, alto = 8
  const valori = s.valori.map(v => v ?? null), noti = valori.filter(v => v != null)
  const max = Math.max(...noti, 0), min = s.linea ? Math.min(...noti) : 0
  const y = v => alto + (A - basso - alto) * (1 - (max === min ? 0.5 : (v - min) / (max - min)))
  const passo = L / giorni.length
  let corpo = ''
  if (s.linea) {
    const punti = valori.map((v, i) => v == null ? null : [i * passo + passo / 2, y(v)]).filter(Boolean)
    corpo = `<polyline class="numeri-linea" vector-effect="non-scaling-stroke" points="${punti.map(p => p.join(',')).join(' ')}"/>`
  } else {
    corpo = valori.map((v, i) => {
      const h = max ? (A - basso - alto) * (v / max) : 0, hh = Math.max(h, v ? 2 : 0)
      return `<rect class="numeri-barra${i === giorni.length - 1 ? ' oggi' : ''}" x="${i * passo + passo * 0.18}" y="${A - basso - hh}" width="${passo * 0.64}" height="${hh}" rx="2"><title>${esc(etichetta(giorni[i]))}: ${esc(num(v, s.formato))}</title></rect>`
    }).join('')
  }
  const box = el('div', { class: 'numeri-grafico-svg' })
  box.innerHTML = `<svg viewBox="0 0 ${L} ${A - basso}" preserveAspectRatio="none" role="img" aria-label="${esc(s.nome)} negli ultimi 30 giorni"><line class="numeri-base" vector-effect="non-scaling-stroke" x1="0" x2="${L}" y1="${A - basso}" y2="${A - basso}"/>${corpo}</svg>`
  const asse = el('div', { class: 'numeri-asse' }, el('span', { testo: etichetta(giorni[0]) }), el('span', { testo: noti.length ? 'il giorno più alto: ' + num(max, s.formato) : '' }), el('span', { testo: 'oggi' }))
  const totale = s.linea ? null : noti.reduce((t, v) => t + v, 0)
  return el('div', { class: 'numeri-grafico' }, box, asse, el('p', { class: 'sopra numeri-grafico-sotto', testo: s.linea ? `${s.nome}: da ${num(noti[0])} a ${num(noti.at(-1))} nei giorni segnati` : `${s.nome} in 30 giorni: ${num(totale, s.formato)}` }))
}

export function numeriEContenuti () {
  const box = el('section', { class: 'numeri', 'aria-label': 'Numeri e contenuti' }, el('p', { class: 'sopra', testo: 'Leggo i numeri…' }))
  let dati = null, serieScelta = null, giornoAperto = null, claude = false, modifica = null

  const disegna = () => {
    const serie = dati.serie.find(s => s.id === serieScelta) ?? dati.serie[0]
    const collegate = dati.fonti.filter(f => f.stato === 'ok' && f.nome !== 'Ti aspetta')
    box.replaceChildren(...[
      el('header', { class: 'arrivo-cima' },
        el('h3', { testo: 'Numeri e contenuti' }),
        el('button', { type: 'button', class: 'quieto', title: 'Rileggi i numeri adesso', onclick: () => carica(true) }, ic('arrows-clockwise'))),
      dati.kpi.length
        ? el('div', { class: 'numeri-kpi' }, ...dati.kpi.map(k => el('div', { class: 'numeri-tessera' },
          el('span', { class: 'numeri-tessera-nome' }, ic(k.icona), ' ' + k.nome),
          el('strong', { class: 'numeri-valore', testo: num(k.valore, k.formato) }),
          freccia(k))))
        : null,
      serie
        ? el('div', { class: 'numeri-andamento' },
          dati.serie.length > 1 ? el('div', { class: 'social-scelte' }, ...dati.serie.map(s => el('button', { type: 'button', class: 'social-chip' + (s === serie ? ' su' : ''), onclick: () => { serieScelta = s.id; disegna() } }, s.nome))) : el('p', { class: 'sopra', testo: serie.nome + ' negli ultimi 30 giorni' }),
          grafico(serie, dati.giorni))
        : null,
      !collegate.length ? el('p', { class: 'sopra', testo: 'Collega le tue API (Flussi → Le API) e qui vedi follower, post, interazioni, recensioni e incassi, con la freccia rispetto a prima. Il calendario qui sotto funziona già.' }) : null,
      calendario()].filter(Boolean))
  }

  // il calendario: le prossime due settimane, un giorno per casella; tocchi un giorno e sotto scende cosa c'è
  const calendario = () => {
    const giorni = Array.from({ length: 14 }, (_, i) => giornoDi(Date.now() + i * 864e5))
    const perGiorno = g => dati.contenuti.filter(c => c.giorno === g)
    const indietro = dati.contenuti.filter(c => !c.fatto && c.giorno < giorni[0])
    return el('div', { class: 'numeri-calendario' },
      el('div', { class: 'numeri-cal-cima' }, el('b', { testo: 'Contenuti delle prossime due settimane' }),
        el('button', { type: 'button', class: 'secondario', onclick: () => { giornoAperto = giorni[0]; modifica = {}; disegna() } }, ic('calendar-plus'), ' Programma')),
      indietro.length ? el('p', { class: 'sopra attenzione', testo: `${indietro.length === 1 ? 'Un post è rimasto' : indietro.length + ' post sono rimasti'} indietro: li trovi in «Ti aspetta».` }) : null,
      el('div', { class: 'numeri-giorni' }, ...giorni.map(g => {
        const cc = perGiorno(g)
        return el('button', { type: 'button', class: 'numeri-giorno' + (g === giornoAperto ? ' su' : '') + (cc.length ? ' pieno' : ''), 'aria-expanded': String(g === giornoAperto), onclick: () => { giornoAperto = g === giornoAperto ? null : g; modifica = null; disegna() } },
          el('span', { class: 'numeri-giorno-nome', testo: g === giorni[0] ? 'oggi' : etichetta(g) }),
          ...cc.slice(0, 3).map(c => el('span', { class: 'numeri-giorno-post' + (c.fatto ? ' fatto' : ''), title: c.testo }, el('i', { testo: c.ora }), ' ' + c.dove)),
          cc.length > 3 ? el('span', { class: 'numeri-giorno-post', testo: `+${cc.length - 3}` }) : null)
      })),
      giornoAperto ? tendinaGiorno(giornoAperto, perGiorno(giornoAperto)) : null)
  }

  const tendinaGiorno = (g, cc) => el('div', { class: 'arrivo-tendina numeri-tendina' },
    el('b', { testo: new Date(g + 'T12:00').toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long' }) }),
    cc.length ? el('ul', { class: 'numeri-post' }, ...cc.map(c => el('li', { class: c.fatto ? 'fatto' : '' },
      el('span', { class: 'numeri-post-cima' }, el('b', { testo: `${c.ora} · ${c.dove}` }), c.fatto ? el('small', { testo: ' pubblicato' }) : null),
      el('p', { class: 'arrivo-intero', testo: c.testo }),
      el('div', { class: 'bottoni arrivo-altro' },
        el('button', { type: 'button', class: 'quieto', onclick: () => navigator.clipboard?.writeText(c.testo).then(() => notifica('Testo copiato.', { tipo: 'sempre' })) }, ic('copy'), ' Copia'),
        el('button', { type: 'button', class: 'quieto', onclick: () => { modifica = c; disegna() } }, ic('pencil-simple'), ' Cambia'),
        el('button', { type: 'button', class: 'quieto', onclick: () => azione('/api/contenuti/fatto', { id: c.id, fatto: !c.fatto }) }, ic('check'), c.fatto ? ' Non ancora' : ' Pubblicato'),
        el('button', { type: 'button', class: 'quieto', onclick: () => azione('/api/contenuti/togli', { id: c.id }) }, ic('trash'), ' Togli'))))) : null,
    modifica ? modulo(g, modifica) : el('button', { type: 'button', class: 'secondario numeri-aggiungi', onclick: () => { modifica = {}; disegna() } }, ic('plus'), ' Programma un post'))

  // il modulo: dove, giorno, ora (Mirion propone la migliore), testo; Claude scrive dall'idea se c'è la chiave
  const modulo = (g, c) => {
    let dove = c.dove ?? 'Instagram'
    const giorno = el('input', { type: 'date', value: c.giorno ?? g })
    const ora = el('input', { type: 'time', value: c.ora ?? dati.orari[dove]?.ora ?? '18:00' })
    const perche = el('small', { class: 'sopra', testo: c.ora ? '' : 'Ora proposta: ' + (dati.orari[dove]?.perche ?? '') })
    const testo = el('textarea', { rows: 4, placeholder: claude ? 'Scrivi il post, o solo l’idea e premi «Scrivi con Claude»' : 'Scrivi il testo del post' })
    testo.value = c.testo ?? ''
    const scelte = el('div', { class: 'social-scelte' })
    const chips = () => scelte.replaceChildren(...DOVE.map(d => el('button', { type: 'button', class: 'social-chip' + (d === dove ? ' su' : ''), onclick: () => {
      dove = d; chips()
      if (!c.ora) { ora.value = dati.orari[d]?.ora ?? ora.value; perche.textContent = 'Ora proposta: ' + (dati.orari[d]?.perche ?? '') }
    } }, d)))
    chips()
    return el('form', { class: 'numeri-modulo', onsubmit: async e => {
      e.preventDefault()
      try { await api('/api/contenuti', { id: c.id, giorno: giorno.value, ora: ora.value, dove, testo: testo.value }); notifica('Post programmato: il giorno lo trovi in «Ti aspetta».', { tipo: 'sempre' }); giornoAperto = giorno.value; modifica = null; await carica(true) } catch (err) { notifica(err.message, { tipo: 'sempre' }) }
    } },
      scelte,
      el('div', { class: 'riga-form' }, giorno, ora),
      perche, testo,
      el('div', { class: 'bottoni' },
        claude ? el('button', { type: 'button', class: 'secondario', onclick: async e => {
          const b = e.currentTarget
          if (!testo.value.trim()) return notifica('Scrivi prima l’idea del post.', { tipo: 'sempre' })
          b.disabled = true
          try { testo.value = (await api('/api/contenuti/scrivi', { idea: testo.value, dove })).testo } catch (err) { notifica(err.message, { tipo: 'sempre' }) } finally { b.disabled = false }
        } }, ic('sparkle'), ' Scrivi con Claude') : null,
        el('button', { type: 'submit', class: 'primario' }, ic('calendar-plus'), c.id ? ' Salva' : ' Programma'),
        el('button', { type: 'button', class: 'quieto', onclick: () => { modifica = null; disegna() } }, 'Annulla')))
  }

  const azione = async (rotta, corpo) => { try { await api(rotta, corpo); await carica(true) } catch (err) { notifica(err.message, { tipo: 'sempre' }) } }

  const carica = async (forza = false) => {
    try { dati = await api('/api/numeri' + (forza ? '?forza=1' : '')) } catch (e) {
      return box.replaceChildren(el('p', { class: 'sopra', testo: vecchia(e) ? 'Numeri e contenuti (KPI, andamento di 30 giorni e calendario dei post) lavora con la versione nuova di Mirion.' : 'Non riesco a leggere i numeri: ' + e.message }))
    }
    claude = await api('/api/impostazioni').then(l => l.some(c => c.nome === 'ANTHROPIC_API_KEY' && c.presente), () => false)
    disegna()
  }
  carica()
  return box
}
