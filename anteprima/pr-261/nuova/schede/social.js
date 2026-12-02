// La scheda «Mirion Social»: i profili social, a mano. C'è solo quando l'estensione Social è accesa (scheda Estensioni).
// Il piano dei post (idea, giorno, rete, testo, stato bozza / pronto / pubblicato, segnato da te: da qui non si pubblica niente),
// i numeri scritti a mano per rete (follower, post, interazioni) con la striscia di 30 giorni, «Idee per i post» (con Claude se
// c'è, altrimenti idee fisse), e i collegamenti facoltativi (Meta, Instagram, TikTok, LinkedIn): con il token di Meta si leggono
// i follower delle pagine e dei profili Instagram. Scrive solo il proprietario; il socio guarda. I dati: nuova/server/social.mjs.
import { chiedi, el, ic, titolo, vuoto, riga, avviso, conferma } from './comune.js'
import { giorno, campo, input, area, scelta, valori, metti, piccolo, aggiungi, esitoDi, copia, etichetta, cartaCollegamenti } from './a-mano.js'

const TONI = { bozza: '', pronto: 'attesa', pubblicato: 'bene' }
const numero = n => (n == null ? '—' : new Intl.NumberFormat('it-IT').format(n))
const segno = n => (n == null ? '' : n > 0 ? `+${numero(n)}` : numero(n))

export async function apri (main) {
  titolo(main, 'Mirion Social', 'social', 'I profili social, a mano: il piano dei post con lo stato, i numeri che scrivi tu con la striscia di 30 giorni, e le idee per i post. Da qui non si pubblica niente; collegare i profili è facoltativo.')
  let d
  const { esito, dici, fai } = esitoDi(chiedi, () => carica())
  const corpo = el('div', { class: 'bk' }, vuoto('Carico…'))
  const meta = el('article', { class: 'carta' }, el('h2', {}, ic('social'), 'Meta'), vuoto('Guardo se Meta è collegato…'))
  const idee = el('div')
  main.append(esito, corpo)

  async function carica () {
    try { d = await chiedi('/api/social') } catch (e) { corpo.replaceChildren(vuoto(e.message)); return false }
    disegna()
    return true
  }

  function moduloPost (p, prima = {}) {
    const v = { ...prima, ...(p ?? {}) }
    const f = el('form', { class: 'modulo', autocomplete: 'off' },
      campo('Idea', input('idea', { required: true, maxlength: 200, value: v.idea ?? '', placeholder: 'Dietro le quinte del laboratorio' })),
      el('div', { class: 'bk-due' }, campo('Giorno', input('giorno', { type: 'date', value: v.giorno ?? '' })), campo('Rete', scelta('rete', d.reti, v.rete ?? 'instagram'))),
      campo('Testo', area('testo', { rows: 4, maxlength: 3000 }, v.testo ?? '')),
      campo('Stato', scelta('stato', d.stati, v.stato ?? 'bozza')),
      el('div', { class: 'tasti' }, el('button', { class: 'tasto', type: 'submit' }, p ? 'Salva' : 'Aggiungi al piano')))
    f.onsubmit = async e => { e.preventDefault(); await fai('/api/social/post', { ...valori(f), ...(p ? { id: p.id } : {}) }, p ? 'Post salvato.' : 'Aggiunto al piano.', f.querySelector('[type=submit]')) }
    return f
  }

  // «pubblicato» si segna a mano, dopo averlo pubblicato davvero
  const segnaStato = async (p, stato, b) => {
    if (stato === 'pubblicato' && !(await conferma('L\'hai pubblicato davvero? Da qui non parte niente: lo segni soltanto.', { si: 'Sì, pubblicato', pericolo: false }))) return
    fai('/api/social/post/stato', { id: p.id, stato }, `«${p.idea}»: ${d.stati[stato].toLowerCase()}.`, b)
  }
  function vocePost (p) {
    return el('li', { class: 'ml-messaggio' },
      el('div', { class: 'casella-testo' },
        el('b', {}, p.idea),
        el('span', { class: 'dove' + (p.passato ? ' so-passato' : '') }, [d.reti[p.rete], p.giorno ? giorno(p.giorno) + (p.passato ? ' (passato)' : '') : 'senza giorno', p.stato === 'pubblicato' && p.pubblicatoIl ? `segnato il ${giorno(p.pubblicatoIl)}` : null].filter(Boolean).join(' · ')),
        p.testo ? el('pre', { class: 'citazione' }, p.testo) : null,
        d.scrive ? el('details', { class: 'aggiungi' }, el('summary', {}, 'Modifica'), moduloPost(p)) : null),
      el('span', { class: 'bk-tasti' },
        el('span', { class: 'etichetta ' + TONI[p.stato] }, d.stati[p.stato]),
        p.testo ? piccolo('Copia', () => copia(p.testo, dici)) : null,
        d.scrive && p.stato === 'bozza' ? piccolo('Pronto', b => segnaStato(p, 'pronto', b), false) : null,
        d.scrive && p.stato === 'pronto' ? piccolo('Pubblicato', b => segnaStato(p, 'pubblicato', b), false) : null,
        d.scrive && p.stato !== 'bozza' ? piccolo('Torna bozza', b => segnaStato(p, 'bozza', b)) : null,
        d.scrive ? piccolo('Togli', async b => { if (await conferma(`Togliere «${p.idea}» dal piano?`, { si: 'Togli' })) fai('/api/social/post/togli', { id: p.id }, 'Tolto dal piano.', b) }) : null))
  }

  function cartaStriscia (s) {
    const noti = s.valori.filter(v => v != null)
    const min = Math.min(...noti), max = Math.max(...noti)
    const alto = v => (v == null ? 4 : max === min ? 60 : Math.round(15 + (v - min) / (max - min) * 85))
    return el('div', { class: 'so-rete' },
      el('div', { class: 'so-rete-testa' }, el('b', {}, d.reti[s.rete]), el('span', {}, numero(s.ultimo), ' follower'), s.differenza != null ? el('span', { class: s.differenza >= 0 ? 'bk-entrata' : 'bk-uscita' }, segno(s.differenza) + ' in 30 giorni') : null),
      el('div', { class: 'striscia', role: 'img', 'aria-label': `${d.reti[s.rete]}: follower degli ultimi 30 giorni, ultimo ${numero(s.ultimo)}` },
        s.valori.map((v, i) => el('span', { class: (v == null ? 'zero' : '') + (i === 29 ? ' oggi' : ''), style: `height:${alto(v)}%`, title: `${giorno(s.giorni[i])}: ${v == null ? 'nessun numero' : numero(v)}` }))),
      el('div', { class: 'sotto-striscia' }, el('span', {}, giorno(s.giorni[0])), el('span', {}, 'oggi')))
  }

  function cartaNumeri () {
    const f = el('form', { class: 'modulo', autocomplete: 'off' },
      el('div', { class: 'bk-due' }, campo('Giorno', input('giorno', { type: 'date', value: d.oggi })), campo('Rete', scelta('rete', d.reti, 'instagram'))),
      el('div', { class: 'so-tre' }, campo('Follower', input('follower', { inputmode: 'numeric', maxlength: 14 })), campo('Post', input('post', { inputmode: 'numeric', maxlength: 14 })), campo('Interazioni', input('interazioni', { inputmode: 'numeric', maxlength: 14 }))),
      el('div', { class: 'tasti' }, el('button', { class: 'tasto', type: 'submit' }, 'Segna')))
    f.onsubmit = async e => { e.preventDefault(); await fai('/api/social/numeri', valori(f), 'Numeri segnati.', f.querySelector('[type=submit]')) }
    return el('article', { class: 'carta' },
      el('h2', {}, ic('numeri'), 'I numeri, a mano'),
      d.strisce.length ? d.strisce.map(cartaStriscia) : vuoto('Ancora nessun numero. Una volta alla settimana basta: follower, post, interazioni.'),
      d.scrive ? aggiungi('Segna i numeri di oggi', f) : null,
      d.numeri.length ? el('details', { class: 'aggiungi' }, el('summary', {}, ic('diario'), `Numeri segnati (${d.numeri.length})`),
        el('ul', { class: 'ml-lista' }, d.numeri.map(x => el('li', { class: 'ml-messaggio' },
          el('div', { class: 'casella-testo' }, el('b', {}, `${d.reti[x.rete]} · ${giorno(x.giorno)}`), el('span', { class: 'dove' }, [x.follower != null ? `${numero(x.follower)} follower` : null, x.post != null ? `${numero(x.post)} post` : null, x.interazioni != null ? `${numero(x.interazioni)} interazioni` : null].filter(Boolean).join(' · '))),
          d.scrive ? el('span', { class: 'bk-tasti' }, piccolo('Togli', async b => { if (await conferma('Togliere questa riga? Non si riprende.', { si: 'Togli' })) fai('/api/social/numeri/togli', { id: x.id }, 'Riga tolta.', b) })) : null)))) : null)
  }

  function cartaIdee () {
    const lista = el('div')
    const f = el('form', { class: 'modulo', autocomplete: 'off' },
      campo('Di cosa parli', input('tema', { maxlength: 300, placeholder: 'Il laboratorio di ceramica' })),
      el('div', { class: 'bk-due' }, campo('Rete', scelta('rete', d.reti, 'instagram')), campo('Quante', input('quante', { type: 'number', min: 1, max: 7, value: 5 }))),
      el('div', { class: 'tasti' }, el('button', { class: 'tasto', type: 'submit' }, 'Dammi le idee')))
    f.onsubmit = async e => {
      e.preventDefault()
      const b = f.querySelector('[type=submit]'); b.disabled = true
      try {
        const r = await chiedi('/api/social/idee', { ...valori(f), quante: Number(f.quante.value) })
        metti(lista,
          el('p', { class: 'riga-carta piccola' }, r.via === 'ia' ? 'Scritte da Claude: rileggile prima di usarle.' : (r.perche ?? 'Idee fatte senza IA.')),
          el('ul', { class: 'ml-lista' }, r.idee.map(x => el('li', { class: 'ml-messaggio' },
            el('div', { class: 'casella-testo' }, el('b', {}, x.titolo), el('span', { class: 'ml-nota' }, x.testo)),
            el('span', { class: 'bk-tasti' }, piccolo('Nel piano', t => fai('/api/social/post', { idea: x.titolo, testo: x.testo, rete: x.rete, stato: 'bozza' }, `«${x.titolo}» è nel piano, come bozza.`, t), false))))))
      } catch (x) { dici(x.message, 'male') }
      b.disabled = false
    }
    return el('article', { class: 'carta' }, el('h2', {}, ic('social'), 'Idee per i post'),
      riga('Con la chiave di Claude le scrive Claude (costa pochi centesimi); senza, ti do idee fisse da riempire.'), f, lista)
  }

  function disegna () {
    const c = d.conti
    const parti = []
    if (!d.scrive) parti.push(avviso(`Stai guardando come ${d.chi.nome}. In Mirion Social scrive solo il proprietario: tu puoi guardare.`))
    parti.push(el('div', { class: 'numeri so-conti' },
      el('div', {}, el('b', {}, String(c.bozza)), el('span', {}, 'bozze')),
      el('div', {}, el('b', {}, String(c.pronto)), el('span', {}, 'pronti')),
      el('div', {}, el('b', {}, String(c.settimana)), el('span', {}, 'in questi 7 giorni')),
      el('div', {}, el('b', {}, String(c.pubblicato)), el('span', {}, 'pubblicati'))))
    const piano = el('article', { class: 'carta' },
      el('h2', {}, ic('calendario'), 'Il piano dei post', el('span', { class: 'quanti' }, String(d.piano.length))),
      riga('Lo stato lo segni tu: bozza, pronto, pubblicato (dopo averlo pubblicato davvero sul profilo).'),
      d.piano.length ? el('ul', { class: 'ml-lista' }, d.piano.map(vocePost)) : vuoto('Il piano è vuoto. Aggiungi un\'idea, o fattene dare qualcuna.'),
      d.scrive ? aggiungi('Aggiungi un post al piano', moduloPost(null)) : null,
      d.pubblicati.length ? el('details', { class: 'aggiungi' }, el('summary', {}, ic('spunta'), `Pubblicati (${d.pubblicati.length})`), el('ul', { class: 'ml-lista' }, d.pubblicati.map(vocePost))) : null)
    if (d.idee) metti(idee, cartaIdee()); else idee.replaceChildren()
    parti.push(el('div', { class: 'ml' },
      el('div', { class: 'ml-centro' }, piano, cartaNumeri()),
      el('div', { class: 'ml-lato' }, idee, meta, cartaCollegamenti(d.collegamenti, 'Senza collegamenti tutto funziona a mano. I token si mettono in «API e uso» e non si vedono mai qui. Nessuna pubblicazione parte da qui.'))))
    metti(corpo, parti)
  }

  async function caricaMeta () {
    let m
    try { m = await chiedi('/api/social/meta') } catch (e) { m = { stato: 'errore', motivo: e.message, pagine: [], instagram: [] } }
    const testa = el('h2', {}, ic('social'), 'Meta', etichetta(m.stato))
    if (m.stato !== 'collegato') { metti(meta, testa, riga(m.motivo)); return }
    const voce = (nome, dove, x) => el('li', { class: 'ml-messaggio' }, el('div', { class: 'casella-testo' }, el('b', {}, x.nome), el('span', { class: 'dove' }, dove)),
      el('span', { class: 'bk-tasti' }, el('span', { class: 'etichetta' }, `${numero(x.follower)} follower`), x.post != null ? el('span', { class: 'etichetta' }, `${numero(x.post)} post`) : null))
    metti(meta, testa, riga(m.motivo),
      el('ul', { class: 'ml-lista' }, m.pagine.map(p => voce(p.nome, 'Pagina Facebook', p)), m.instagram.map(p => voce(p.nome, 'Instagram', p))),
      el('p', { class: 'riga-carta piccola' }, 'Solo lettura: se vuoi tenerli nella striscia, segnali fra i numeri.'))
  }

  if (await carica()) caricaMeta()
}
