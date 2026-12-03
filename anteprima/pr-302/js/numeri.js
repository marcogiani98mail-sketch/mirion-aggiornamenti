// Numeri e contenuti in Adesso (Marco, 29-11: «ora dobbiamo pensare al comparto grafico dei KPI e di programmazione dei
// contenuti»; «sì» alla proposta). Una vista sola, in tre parti: in alto i KPI con la freccia rispetto a prima, sotto un grafico
// unico dei 30 giorni (una chip sceglie cosa vedere), in fondo il calendario dei contenuti delle prossime due settimane: tocchi un
// giorno e sotto scende cosa c'è e «Programma». L'orario lo propone Mirion dai tuoi post; Claude scrive il testo se vuoi (un di più).
// I dati: /api/numeri e /api/contenuti (server/estensioni/numeri.mjs). Mirion non pubblica da sola: il giorno del post è in «Ti aspetta».
import { el, api, notifica } from './base.js'
import { ic } from './icone.js'
import { haiku, percheNoHaiku } from './sinergie.js'

const DOVE = ['Instagram', 'Facebook', 'TikTok', 'YouTube', 'LinkedIn', 'Google']
const vecchia = e => /404|illeggibile|non trovato/i.test(e?.message ?? '')
const euro = v => v.toLocaleString('it-IT', { style: 'currency', currency: 'EUR', maximumFractionDigits: v >= 1000 ? 0 : 2 })
const num = (v, formato) => v == null ? '–' : formato === 'euro' ? euro(v) : formato === 'stelle' ? v.toLocaleString('it-IT', { minimumFractionDigits: 1 }) + ' su 5' : v.toLocaleString('it-IT')
const giornoDi = t => { const d = new Date(t); return new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 10) }
const etichetta = g => new Date(g + 'T12:00').toLocaleDateString('it-IT', { weekday: 'short', day: 'numeric' })
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))

// la freccia del KPI: su o giù rispetto a prima, verde se va bene (per «Ti aspettano» va bene se scende)
function freccia (k) {
  if (k.prima == null || k.valore == null || (k.prima === 0 && k.nota)) return k.nota ? el('small', { class: 'numeri-nota', testo: k.nota }) : null
  const diff = k.valore - k.prima
  if (diff === 0) return el('small', { class: 'numeri-nota', testo: `uguale a ${k.confronto}` })
  const bene = k.meglioGiu ? diff < 0 : diff > 0
  const quanto = k.prima ? `${diff > 0 ? '+' : ''}${Math.round(diff / k.prima * 100)}%` : `${diff > 0 ? '+' : ''}${num(diff, k.formato)}`
  return el('small', { class: 'numeri-freccia ' + (bene ? 'bene' : 'male'), title: `prima: ${num(k.prima, k.formato)}` }, ic(diff > 0 ? 'arrow-up-right' : 'arrow-down'), ` ${quanto} `, el('span', { testo: k.confronto }))
}

// il grafico: con una serie sola barre (o una linea per quello che si accumula, come i follower); con più serie insieme (Marco,
// 29-11: «più visualizzazioni insieme») una linea per ognuna, ciascuna sulla sua scala, perché euro, post e mail non si
// confrontano a numero: si guarda la forma. Passando sul giorno si leggono tutti i valori. SVG semplice, senza librerie.
const COLORI = ['var(--accento, #8b7cf6)', '#4fd1c5', '#f6ad55', '#f687b3', '#90cdf4', '#c6f6d5', '#fbd38d', '#e9d8fd']
function grafico (scelte, giorni) {
  const L = 600, A = 132, alto = 6, passo = L / giorni.length
  const sola = scelte.length === 1 ? scelte[0] : null
  const scala = s => { const noti = s.valori.filter(v => v != null), max = Math.max(...noti, 0), min = s.linea ? Math.min(...noti) : 0; return v => alto + (A - alto) * (1 - (max === min ? (max ? 0.5 : 1) : (v - min) / (max - min))) }
  let corpo = ''
  if (sola && !sola.linea) {
    const max = Math.max(...sola.valori.map(v => v ?? 0), 0)
    corpo = sola.valori.map((v, i) => { const hh = Math.max(max ? (A - alto) * ((v ?? 0) / max) : 0, v ? 2 : 0); return `<rect class="numeri-barra${i === giorni.length - 1 ? ' oggi' : ''}" x="${i * passo + passo * 0.18}" y="${A - hh}" width="${passo * 0.64}" height="${hh}" rx="2"/>` }).join('')
  } else {
    corpo = scelte.map((s, n) => { const y = scala(s); const punti = s.valori.map((v, i) => v == null ? null : `${i * passo + passo / 2},${y(v)}`).filter(Boolean); return `<polyline class="numeri-linea" style="stroke:${COLORI[n % COLORI.length]}" vector-effect="non-scaling-stroke" points="${punti.join(' ')}"/>` }).join('')
  }
  // le colonne trasparenti per leggere il giorno
  corpo += giorni.map((g, i) => `<rect class="numeri-colonna" x="${i * passo}" y="0" width="${passo}" height="${A}"><title>${esc(etichetta(g))}\n${scelte.map(s => `${esc(s.nome)}: ${esc(num(s.valori[i], s.formato))}`).join('\n')}</title></rect>`).join('')
  const box = el('div', { class: 'numeri-grafico-svg' })
  box.innerHTML = `<svg viewBox="0 0 ${L} ${A}" preserveAspectRatio="none" role="img" aria-label="${esc(scelte.map(s => s.nome).join(', '))} negli ultimi 30 giorni"><line class="numeri-base" vector-effect="non-scaling-stroke" x1="0" x2="${L}" y1="${A}" y2="${A}"/>${corpo}</svg>`
  const asse = el('div', { class: 'numeri-asse' }, el('span', { testo: etichetta(giorni[0]) }), el('span', { testo: 'oggi' }))
  const riassunto = s => { const noti = s.valori.filter(v => v != null); return s.linea ? `${s.nome}: da ${num(noti[0], s.formato)} a ${num(noti.at(-1), s.formato)}` : `${s.nome}: ${num(noti.reduce((t, v) => t + v, 0), s.formato)} in 30 giorni` }
  return el('div', { class: 'numeri-grafico' }, box, asse,
    el('div', { class: 'numeri-legenda' }, ...scelte.map((s, n) => el('span', {}, sola ? null : el('i', { style: { background: COLORI[n % COLORI.length] } }), riassunto(s)))))
}

export function numeriEContenuti () {
  const box = el('section', { class: 'numeri', 'aria-label': 'Numeri e contenuti' }, el('p', { class: 'sopra', testo: 'Leggo i numeri…' }))
  let dati = null, scelte = null, giornoAperto = null, claude = false, modifica = null, lettura = null, idee = null

  // ---- cosa dicono i numeri: senza IA la frase fissa (cosa sale, cosa scende rispetto a prima); Haiku, se vuoi, li legge e
  // propone una cosa da fare questa settimana (Marco, 29-11: Haiku aiuta, mai indispensabile) ----
  const cambi = () => dati.kpi.filter(k => k.prima != null && k.valore != null && k.valore !== k.prima).map(k => ({ k, bene: k.meglioGiu ? k.valore < k.prima : k.valore > k.prima }))
  const letturaFissa = () => {
    const c = cambi(), su = c.filter(x => x.bene).map(x => x.k.nome.toLowerCase()), giu = c.filter(x => !x.bene).map(x => x.k.nome.toLowerCase())
    if (!c.length) return 'Rispetto a prima i numeri sono fermi.'
    return [su.length ? `Va meglio: ${su.join(', ')}.` : null, giu.length ? `Da guardare: ${giu.join(', ')}.` : null].filter(Boolean).join(' ')
  }
  const cosaDicono = () => {
    if (!dati.kpi.length) return null
    const b = claude ? el('button', { type: 'button', class: 'quieto piccolo', title: 'Haiku legge i numeri e ti dice cosa fare questa settimana', onclick: async () => {
      b.disabled = true; b.textContent = 'Haiku legge…'
      const t = await haiku('numeri', dati.kpi.map(k => `${k.nome}: ${num(k.valore, k.formato)}${k.prima != null ? ` (prima ${num(k.prima, k.formato)}, ${k.confronto ?? ''}${k.meglioGiu ? ', meglio se scende' : ''})` : ''}`).join('\n'))
      if (t) { lettura = t; disegna() } else { b.disabled = false; b.replaceChildren(ic('sparkle'), ' Leggili con Haiku'); notifica(percheNoHaiku() + ' Resta la lettura fissa.', { tipo: 'sempre' }) }
    } }, ic('sparkle'), lettura ? ' Rifai con Haiku' : ' Leggili con Haiku') : null
    return el('p', { class: 'sopra numeri-lettura' }, ic(lettura ? 'sparkle' : 'target'), el('span', { testo: ' ' + (lettura ?? letturaFissa()) + ' ' }), b)
  }

  // ---- idee per i prossimi post: solo con Haiku (senza, il calendario funziona uguale). Un tocco su un'idea la mette nel modulo ----
  const ideeHaiku = giorni => {
    if (!claude) return null
    const b = el('button', { type: 'button', class: 'secondario', title: 'Haiku propone 3 post per i giorni liberi, partendo da quelli che hai già', onclick: async () => {
      b.disabled = true; b.textContent = 'Haiku pensa…'
      const fatti = dati.contenuti.slice(-10).map(c => `${c.giorno} ${c.dove}: ${String(c.testo).slice(0, 140)}`)
      const liberi = giorni.filter(g => !dati.contenuti.some(c => c.giorno === g)).map(etichetta)
      const t = await haiku('idee-post', `Post già programmati o fatti:\n${fatti.join('\n') || '(nessuno)'}\n\nGiorni liberi: ${liberi.join(', ')}`)
      if (t) { idee = t.split('\n').map(r => r.trim()).filter(Boolean).slice(0, 3); disegna() } else { b.disabled = false; b.replaceChildren(ic('sparkle'), ' Idee con Haiku'); notifica(percheNoHaiku(), { tipo: 'sempre' }) }
    } }, ic('sparkle'), ' Idee con Haiku')
    return b
  }
  const listaIdee = () => idee ? el('ul', { class: 'numeri-idee' }, ...idee.map(r => el('li', {}, el('button', { type: 'button', class: 'quieto', title: 'Mettila nel modulo: poi scegli giorno, ora e testo', onclick: () => { giornoAperto = giornoAperto ?? giornoDi(Date.now()); modifica = { testo: r.replace(/^[^:]{1,25}:\s*/, '') }; disegna() } }, ic('sparkle'), ' ' + r))), el('li', {}, el('button', { type: 'button', class: 'quieto piccolo', onclick: () => { idee = null; disegna() } }, 'Togli le idee'))) : null

  const disegna = () => {
    const ids = dati.serie.map(s => s.id)
    scelte = (scelte ?? leggiScelte()).filter(id => ids.includes(id))
    if (!scelte.length && ids.length) scelte = [ids[0]]
    const serie = dati.serie.filter(s => scelte.includes(s.id))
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
      cosaDicono(),
      serie.length
        ? el('div', { class: 'numeri-andamento' },
          dati.serie.length > 1 ? el('div', { class: 'social-scelte', title: 'Tocca più chip per vederle insieme' }, ...dati.serie.map(s => el('button', { type: 'button', class: 'social-chip' + (scelte.includes(s.id) ? ' su' : ''), 'aria-pressed': String(scelte.includes(s.id)), onclick: () => {
            scelte = scelte.includes(s.id) ? scelte.filter(x => x !== s.id) : [...scelte, s.id]
            if (!scelte.length) scelte = [s.id]
            try { localStorage.setItem('mirion:numeri-serie', JSON.stringify(scelte)) } catch { /* resta per questa volta */ }
            disegna()
          } }, s.nome)), el('small', { class: 'sopra', testo: 'tocca più chip per vederle insieme' })) : null,
          grafico(serie, dati.giorni))
        : null,
      fontiRiga(),
      !collegate.length ? el('p', { class: 'sopra', testo: 'Collega le tue API (Flussi → Le API) e qui vedi follower, post, visualizzazioni, recensioni, incassi, abbonamenti, mail, messaggi e appuntamenti, con la freccia rispetto a prima. Il calendario qui sotto funziona già.' }) : null,
      calendario()].filter(Boolean))
  }

  // in piccolo, cosa legge la vista: collegato, da collegare, solo pubblicazione
  const fontiRiga = () => el('p', { class: 'sopra arrivo-fonti' }, ...dati.fonti.filter(f => f.stato !== 'assente' && f.nome !== 'Ti aspetta').map(f => el('span', { class: 'arrivo-fonte ' + (f.stato === 'ok' ? 'si' : f.stato === 'errore' ? 'no' : ''), title: f.errore ?? (f.stato === 'ok' ? 'collegato' : f.stato) }, ic(f.stato === 'ok' ? 'check' : f.stato === 'errore' ? 'warning' : 'clock'), ' ' + f.nome)))
  const leggiScelte = () => { try { return JSON.parse(localStorage.getItem('mirion:numeri-serie')) ?? [] } catch { return [] } }

  // il calendario: le prossime due settimane, un giorno per casella; tocchi un giorno e sotto scende cosa c'è
  const calendario = () => {
    const giorni = Array.from({ length: 14 }, (_, i) => giornoDi(Date.now() + i * 864e5))
    const perGiorno = g => dati.contenuti.filter(c => c.giorno === g)
    const impegniDi = g => (dati.impegni ?? []).filter(e => e.giorno === g)
    const indietro = dati.contenuti.filter(c => !c.fatto && c.giorno < giorni[0])
    return el('div', { class: 'numeri-calendario' },
      el('div', { class: 'numeri-cal-cima' }, el('b', { testo: (dati.impegni ?? []).length ? 'Contenuti e appuntamenti delle prossime due settimane' : 'Contenuti delle prossime due settimane' }),
        el('span', { class: 'bottoni' }, ideeHaiku(giorni), el('button', { type: 'button', class: 'secondario', onclick: () => { giornoAperto = giorni[0]; modifica = {}; disegna() } }, ic('calendar-plus'), ' Programma'))),
      listaIdee(),
      indietro.length ? el('p', { class: 'sopra attenzione', testo: `${indietro.length === 1 ? 'Un post è rimasto' : indietro.length + ' post sono rimasti'} indietro: li trovi in «Ti aspetta».` }) : null,
      el('div', { class: 'numeri-giorni' }, ...giorni.map(g => {
        const cc = perGiorno(g), ii = impegniDi(g)
        return el('button', { type: 'button', class: 'numeri-giorno' + (g === giornoAperto ? ' su' : '') + (cc.length ? ' pieno' : ''), 'aria-expanded': String(g === giornoAperto), onclick: () => { giornoAperto = g === giornoAperto ? null : g; modifica = null; disegna() } },
          el('span', { class: 'numeri-giorno-nome', testo: g === giorni[0] ? 'oggi' : etichetta(g) }),
          ...cc.slice(0, 3).map(c => el('span', { class: 'numeri-giorno-post' + (c.fatto ? ' fatto' : ''), title: c.testo }, el('i', { testo: c.ora }), ' ' + c.dove)),
          cc.length > 3 ? el('span', { class: 'numeri-giorno-post', testo: `+${cc.length - 3}` }) : null,
          ...ii.slice(0, 2).map(e => el('span', { class: 'numeri-giorno-impegno', title: `${e.titolo} (${e.fonte})` }, el('i', { testo: e.ora ?? '' }), ' ' + e.titolo)),
          ii.length > 2 ? el('span', { class: 'numeri-giorno-impegno', testo: `+${ii.length - 2} appuntamenti` }) : null)
      })),
      giornoAperto ? tendinaGiorno(giornoAperto, perGiorno(giornoAperto), impegniDi(giornoAperto)) : null)
  }

  const tendinaGiorno = (g, cc, ii = []) => el('div', { class: 'arrivo-tendina numeri-tendina' },
    el('b', { testo: new Date(g + 'T12:00').toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long' }) }),
    ii.length ? el('ul', { class: 'numeri-impegni' }, ...ii.map(e => el('li', {}, ic('calendar-dots'), el('b', { testo: e.ora ?? 'tutto il giorno' }), ' ' + e.titolo + ' ', el('small', { class: 'sopra', testo: e.fonte }), e.link ? el('a', { class: 'quieto', href: e.link, target: '_blank', rel: 'noopener', title: 'Apri in ' + e.fonte }, ic('arrow-square-out')) : null))) : null,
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
