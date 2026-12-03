// La scheda «Numeri e costi»: quanto costa Claude in questo mese (in dollari, dal registro del server nuovo: una riga per
// chiamata, con i token e il costo dai prezzi del kit), la stima di fine mese al ritmo di adesso, il tetto, per funzione e per
// giorno; e i costi del mese di Mirion Alpha, se è collegata (dal suo pannello, GET /api/prodotti). Solo numeri veri: se una
// cosa non c'è, si dice che non c'è.
import { chiedi, el, ic, titolo, carta, vuoto, riga, avviso } from './comune.js'

const numero = n => new Intl.NumberFormat('it-IT').format(n ?? 0)
// dollari: con due decimali, o con quattro quando la cifra è piccola (una chiamata di Haiku costa frazioni di centesimo)
export const dollari = v => {
  const n = Number(v) || 0
  const cifre = n !== 0 && Math.abs(n) < 1 ? 4 : 2
  return new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'USD', currencyDisplay: 'narrowSymbol', minimumFractionDigits: 2, maximumFractionDigits: cifre }).format(n)
}
const euro = v => new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR', minimumFractionDigits: 2 }).format(Number(v) || 0)
const giornoBreve = g => new Date(g + 'T12:00:00').toLocaleDateString('it-IT', { day: 'numeric', month: 'short' })
const ora = q => new Date(q).toLocaleString('it-IT', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
const nomeMese = m => new Date(m + '-15T12:00:00').toLocaleDateString('it-IT', { month: 'long', year: 'numeric' })

const cifra = (valore, nome) => el('div', {}, el('b', {}, valore), el('span', {}, nome))

function cartaMese (c) {
  const quota = c.tetto > 0 ? Math.min(1, c.delMese.costo / c.tetto) : 1
  const tono = c.tetto === 0 || quota >= 1 ? 'male' : quota >= 0.8 ? 'attesa' : 'bene'
  const stato = c.tetto === 0 ? 'Claude spento' : quota >= 1 ? 'Tetto raggiunto' : quota >= 0.8 ? 'Vicino al tetto' : 'Sotto il tetto'
  return el('article', { class: 'carta costi-mese' },
    el('h2', {}, ic('numeri'), `Claude a ${nomeMese(c.mese)}`, el('span', { class: 'etichetta ' + tono }, stato)),
    riga(c.pronto ? `Modello: ${c.modelloNome}. Il conto vero è nella Console di Anthropic: qui ci sono le stime dai token di ogni chiamata.` : 'Manca la chiave di Claude: mettila in «API e uso». Senza chiave le funzioni vanno senza IA.'),
    el('div', { class: 'numeri' },
      cifra(dollari(c.delMese.costo), 'speso nel mese'),
      cifra(dollari(c.stimaFineMese), 'a fine mese'),
      cifra(c.tetto === 0 ? 'spento' : dollari(c.tetto), 'tetto')),
    el('div', { class: 'barra', role: 'img', 'aria-label': `Speso il ${Math.round(quota * 100)}% del tetto` }, el('span', { style: `width:${Math.round(quota * 100)}%` })),
    el('p', { class: 'sotto-striscia' },
      el('span', {}, `${numero(c.delMese.chiamate)} chiamate${c.delMese.errori ? `, ${numero(c.delMese.errori)} con errore` : ''}`),
      el('span', {}, `oggi ${dollari(c.oggi.costo)}`)),
    el('p', { class: 'riga-carta piccola' }, `Token: ${numero(c.delMese.entrata)} in entrata, ${numero(c.delMese.uscita)} in uscita. La stima di fine mese segue il ritmo dei primi ${c.giorniPassati} giorni su ${c.giorniDelMese}.`))
}

function tabella (titoloCarta, righe, vuota) {
  if (!righe.length) return carta(titoloCarta, vuoto(vuota))
  return carta(titoloCarta, el('ul', { class: 'righe-costi' }, righe.map(r =>
    el('li', {}, el('span', { class: 'chi' }, r.nome), el('span', { class: 'quanti' }, `${numero(r.chiamate)} chiamate`), el('b', {}, dollari(r.costo))))))
}

function cartaGiorni (giorni) {
  const massimo = Math.max(...giorni.map(g => g.costo), 0)
  const totale = giorni.reduce((n, g) => n + g.costo, 0)
  const barre = giorni.map((g, i) => el('span', {
    class: (g.costo ? '' : 'zero') + (i === giorni.length - 1 ? ' oggi' : ''),
    style: `height:${g.costo && massimo ? Math.max(6, Math.round(g.costo / massimo * 100)) : 4}%`,
    title: `${giornoBreve(g.giorno)}: ${dollari(g.costo)}, ${numero(g.chiamate)} chiamate`
  }))
  return carta('Per giorno',
    riga(totale ? `Negli ultimi 30 giorni: ${dollari(totale)}. Il giorno più caro: ${dollari(massimo)}.` : 'Negli ultimi 30 giorni Claude non è stato chiamato.'),
    el('div', { class: 'striscia', role: 'img', 'aria-label': 'Spesa di Claude negli ultimi 30 giorni' }, barre),
    el('div', { class: 'sotto-striscia' }, el('span', {}, '30 giorni fa'), el('span', {}, 'oggi')))
}

function cartaUltime (ultime) {
  if (!ultime.length) return carta('Ultime chiamate', vuoto('Nessuna chiamata in questo mese.'))
  return carta('Ultime chiamate', el('ul', { class: 'righe-costi' }, ultime.map(u =>
    el('li', {}, el('span', { class: 'chi' }, `${u.funzione} · ${u.modello}`, el('small', {}, ora(u.quando) + (u.errore ? ` · ${u.errore}` : ''))),
      el('b', { class: u.errore ? 'male' : '' }, dollari(u.costo))))))
}

function cartaAlpha (prodotti) {
  const alpha = prodotti?.find(p => p.id === 'alpha')
  if (!alpha?.collegato) return carta('Mirion Alpha', riga('Alpha non è collegata: i suoi costi del mese arrivano qui quando la colleghi in «Prodotti».'))
  const c = alpha.pannello.costi ?? {}
  const voci = c.voci ?? []
  return carta('Mirion Alpha',
    riga(`I costi del mese${c.mese ? ` (${nomeMese(c.mese)})` : ''}, come li manda Alpha, in euro.`),
    el('div', { class: 'numeri uno' }, cifra(c.totale == null ? '—' : euro(c.totale), 'nel mese')),
    voci.length ? el('ul', { class: 'righe-costi' }, voci.map(v => el('li', {}, el('span', { class: 'chi' }, v.nome), el('b', {}, euro(v.euro))))) : null)
}

// tetto e modello: solo il proprietario
function cartaScelte (c, ridisegna) {
  const tetto = el('input', { class: 'campo', type: 'number', name: 'tetto', min: '0', max: '10000', step: '0.5', value: String(c.tetto), 'aria-label': 'Tetto del mese in dollari' })
  const modello = el('select', { class: 'campo', name: 'modello', 'aria-label': 'Modello di Claude' },
    c.modelli.map(m => el('option', { value: m.id, selected: m.id === c.modello }, `${m.nome} · ${dollari(m.entrata)} / ${dollari(m.uscita)} per M token`)))
  const esito = el('p', { class: 'errore', role: 'status', 'aria-live': 'polite' })
  const salva = el('button', { class: 'tasto', type: 'submit' }, ic('spunta'), 'Salva')
  const modulo = el('form', { class: 'modulo', autocomplete: 'off' },
    el('label', { class: 'sopra' }, 'Tetto del mese, in dollari (0 = Claude spento)'), tetto,
    el('label', { class: 'sopra' }, 'Modello'), modello, esito, el('div', { class: 'tasti' }, salva))
  modulo.onsubmit = async e => {
    e.preventDefault()
    salva.disabled = true; esito.textContent = ''
    try { await chiedi('/api/claude/impostazioni', { tetto: tetto.value, modello: modello.value }); await ridisegna() } catch (err) { esito.textContent = err.message; salva.disabled = false }
  }
  return carta('Tetto e modello', riga('Oltre il tetto Claude non parte più fino al mese dopo: le funzioni vanno avanti senza IA.'), modulo)
}

export async function apri (main) {
  titolo(main, 'Numeri e costi', 'numeri', 'Quanto costa Claude in questo mese, chiamata per chiamata, e i costi dei prodotti collegati. Solo numeri veri.')
  const g = el('div', { class: 'griglia costi' }, vuoto('Carico…'))
  main.append(g)
  const ridisegna = async () => {
    try {
      const [c, p, chi] = await Promise.all([
        chiedi('/api/claude'),
        chiedi('/api/prodotti').catch(() => ({ prodotti: [] })),
        chiedi('/api/persone').catch(() => ({ capo: false }))
      ])
      c.modelloNome = c.modelli.find(m => m.id === c.modello)?.nome ?? c.modello
      g.replaceChildren(
        cartaMese(c),
        tabella('Per funzione', c.perFunzione, 'Nessuna funzione ha chiamato Claude in questo mese.'),
        cartaGiorni(c.giorni),
        tabella('Per modello', c.perModello, 'Nessun modello usato in questo mese.'),
        cartaAlpha(p.prodotti),
        chi.capo ? cartaScelte(c, ridisegna) : avviso('Il tetto e il modello di Claude li cambia solo il proprietario.'),
        cartaUltime(c.ultime))
    } catch (e) { g.replaceChildren(carta('Numeri e costi', vuoto(e.message))) }
  }
  await ridisegna()
}
