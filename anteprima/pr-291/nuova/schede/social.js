// La scheda «Mirion Social»: i profili social, a mano. C'è solo quando l'estensione Social è accesa (scheda Estensioni).
// Il piano dei post (idea, giorno, rete, testo, stato bozza / pronto / pubblicato, segnato da te per le reti senza API),
// i numeri scritti a mano per rete (follower, post, interazioni) con la striscia di 30 giorni, «Idee per i post» (con Claude se
// c'è, altrimenti idee fisse), e i collegamenti facoltativi (Meta, Instagram, TikTok, LinkedIn): con il token di Meta si leggono
// i follower delle pagine e dei profili Instagram. Scrive solo il proprietario; il socio guarda. I dati: nuova/server/social.mjs.
// Dal 3-12-2026, con Meta collegato, un post per Instagram o per la pagina Facebook porta le sue foto e i suoi video (caricati a
// pezzi) e si pubblica davvero: «Pubblica ora» (con la conferma) o «Programma» con giorno e ora. Niente parte senza uno dei due.
import { chiedi, el, ic, titolo, vuoto, riga, avviso, conferma } from './comune.js'
import { giorno, quando, campo, input, area, scelta, valori, metti, piccolo, aggiungi, esitoDi, copia, etichetta, cartaCollegamenti } from './a-mano.js'

const TONI = { bozza: '', pronto: 'attesa', pubblicato: 'bene' }
const TONI_PROGRAMMA = { attesa: 'attesa', 'in-corso': 'attesa', fatto: 'bene', errore: 'male', saltato: 'male' }
const ACCETTA = 'image/jpeg,image/png,video/mp4,video/quicktime'
const mb = b => (b / 1024 / 1024).toLocaleString('it-IT', { maximumFractionDigits: 1 }) + ' MB'
// un file in base64, a pezzi (il server ne prende uno alla volta)
const base64 = async blob => { const b = new Uint8Array(await blob.arrayBuffer()); let s = ''; for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000)); return btoa(s) }
async function caricaFile (file, pezzo, avanti) {
  let id = null
  for (let da = 0; da < file.size; da += pezzo) {
    const dati = await base64(file.slice(da, da + pezzo))
    const r = await chiedi('/api/social/media', id ? { id, da, dati } : { nome: file.name, mime: file.type, byte: file.size, dati })
    id = r.media.id
    avanti(Math.min(file.size, da + pezzo) / file.size)
  }
  return id
}
// le anteprime delle foto, chieste una volta sola
const viste = new Map()
function miniatura (m) {
  const box = el('span', { class: 'so-mini', title: `${m.nome} · ${mb(m.byte)}` }, m.tipo === 'video' ? el('small', {}, 'video') : null)
  if (m.tipo === 'foto') {
    if (!viste.has(m.id)) viste.set(m.id, chiedi('/api/social/media/vedi?id=' + encodeURIComponent(m.id)).then(r => `data:${r.mime};base64,${r.dati}`).catch(() => null))
    viste.get(m.id).then(src => { if (src) box.append(el('img', { src, alt: m.nome })) })
  }
  return box
}
const numero = n => (n == null ? '—' : new Intl.NumberFormat('it-IT').format(n))
const segno = n => (n == null ? '' : n > 0 ? `+${numero(n)}` : numero(n))

export async function apri (main) {
  titolo(main, 'Mirion Social', 'social', 'I profili social, a mano: il piano dei post con lo stato, i numeri che scrivi tu con la striscia di 30 giorni, e le idee per i post. Con Meta collegato pubblichi su Instagram e sulla pagina Facebook, subito o all\'ora che scegli.')
  let d
  const { esito, dici, fai } = esitoDi(chiedi, () => carica())
  const corpo = el('div', { class: 'bk' }, vuoto('Carico…'))
  const meta = el('article', { class: 'carta' }, el('h2', {}, ic('social'), 'Meta'), vuoto('Guardo se Meta è collegato…'))
  const idee = el('div')
  main.append(esito, corpo)

  let giro = null
  async function carica () {
    try { d = await chiedi('/api/social') } catch (e) { corpo.replaceChildren(vuoto(e.message)); return false }
    d.metaCollegato = d.collegamenti.some(c => c.id === 'meta' && c.stato === 'collegato')
    disegna()
    // mentre qualcosa si pubblica, la scheda si riguarda ogni 4 secondi (solo finché è aperta)
    clearTimeout(giro)
    if (d.piano.some(p => p.programma?.stato === 'in-corso' || (p.programma?.stato === 'attesa' && p.programma.subito))) giro = setTimeout(() => { if (main.isConnected) carica() }, 4000)
    return true
  }

  function moduloPost (p, prima = {}) {
    const v = { ...prima, ...(p ?? {}) }
    const f = el('form', { class: 'modulo', autocomplete: 'off' },
      campo('Idea', input('idea', { required: true, maxlength: 200, value: v.idea ?? '', placeholder: 'Dietro le quinte del laboratorio' })),
      el('div', { class: 'bk-due' }, campo('Giorno', input('giorno', { type: 'date', value: v.giorno ?? '' })), campo('Rete', scelta('rete', d.reti, v.rete ?? 'instagram'))),
      campo('Testo', area('testo', { rows: 4, maxlength: 3000 }, v.testo ?? '')),
      campo('Stato', scelta('stato', d.stati, v.stato ?? 'bozza')))
    // le foto e i video: quelli già nel post (si possono togliere) e quelli nuovi, caricati quando salvi
    let tenuti = (v.media ?? []).map(m => m.id)
    const gia = el('div', { class: 'so-media' })
    const disegnaGia = () => metti(gia, (v.media ?? []).filter(m => tenuti.includes(m.id)).map(m => el('span', { class: 'so-media-voce' }, miniatura(m),
      piccolo('Togli', () => { tenuti = tenuti.filter(x => x !== m.id); disegnaGia() }))))
    disegnaGia()
    const scegli = el('input', { type: 'file', class: 'campo', name: 'file', multiple: true, accept: ACCETTA })
    const barra = el('p', { class: 'riga-carta piccola', role: 'status' })
    const spunta = (nome, testo, acceso) => el('label', { class: 'so-spunta' }, el('input', { type: 'checkbox', name: nome, checked: Boolean(acceso) }), ' ', testo)
    f.append(
      campo('Foto e video, nell\'ordine (JPEG o PNG fino a 8 MB, MP4 o MOV fino a 300 MB, al massimo 10)', el('div', {}, gia, scegli)),
      el('div', { class: 'bk-due' }, spunta('storia', 'Come storia (solo Instagram)', v.storia), spunta('ancheFacebook', 'Anche sulla pagina Facebook', v.ancheFacebook)),
      barra,
      el('div', { class: 'tasti' }, el('button', { class: 'tasto', type: 'submit' }, p ? 'Salva' : 'Aggiungi al piano')))
    f.onsubmit = async e => {
      e.preventDefault()
      const b = f.querySelector('[type=submit]'); b.disabled = true
      const nuovi = [...scegli.files]
      try {
        if (tenuti.length + nuovi.length > 10) throw new Error('Al massimo 10 foto o video per post.')
        for (const [i, file] of nuovi.entries()) tenuti.push(await caricaFile(file, d.pezzo, x => { barra.textContent = `Carico ${file.name} (${i + 1} di ${nuovi.length}): ${Math.round(x * 100)}%` }))
      } catch (x) { barra.textContent = ''; dici(x.message, 'male'); b.disabled = false; return }
      barra.textContent = ''
      const { file: _, ...campi } = valori(f)
      await fai('/api/social/post', { ...campi, storia: Boolean(f.storia.checked), ancheFacebook: Boolean(f.ancheFacebook.checked), media: tenuti, ...(p ? { id: p.id } : {}) }, p ? 'Post salvato.' : 'Aggiunto al piano.', b)
    }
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
        p.media?.length ? el('div', { class: 'so-media' }, p.media.map(miniatura)) : null,
        rigaProgramma(p),
        d.scrive && p.stato !== 'pubblicato' && d.pubblicabili.includes(p.rete) ? cartaProgramma(p) : null,
        d.scrive ? el('details', { class: 'aggiungi' }, el('summary', {}, 'Modifica'), moduloPost(p)) : null),
      el('span', { class: 'bk-tasti' },
        el('span', { class: 'etichetta ' + TONI[p.stato] }, d.stati[p.stato]),
        p.formato ? el('span', { class: 'etichetta' }, d.formati[p.formato] + (p.ancheFacebook && !p.storia ? ' + Facebook' : '')) : null,
        p.testo ? piccolo('Copia', () => copia(p.testo, dici)) : null,
        d.scrive && p.stato === 'bozza' ? piccolo('Pronto', b => segnaStato(p, 'pronto', b), false) : null,
        d.scrive && p.stato === 'pronto' ? piccolo('Pubblicato', b => segnaStato(p, 'pubblicato', b), !(d.metaCollegato && d.pubblicabili.includes(p.rete))) : null,
        d.scrive && p.stato !== 'bozza' ? piccolo('Torna bozza', b => segnaStato(p, 'bozza', b)) : null,
        d.scrive ? piccolo('Togli', async b => { if (await conferma(`Togliere «${p.idea}» dal piano?`, { si: 'Togli' })) fai('/api/social/post/togli', { id: p.id }, 'Tolto dal piano.', b) }) : null))
  }

  // com'è messa la pubblicazione da Mirion: programmato, si pubblica, fatto (con i link), non riuscito, saltato
  function rigaProgramma (p) {
    const g = p.programma
    if (!g) return null
    const testo = g.stato === 'attesa' ? (g.subito ? 'Parte adesso…' : `Programmato per ${quando(g.quando)}. Mirion deve essere aperta a quell'ora.`)
      : g.stato === 'in-corso' ? 'Si sta pubblicando: per i video può volerci qualche minuto.'
        : g.stato === 'fatto' ? `Pubblicato da Mirion il ${quando(g.finito)}.`
          : g.motivo ?? ''
    return el('p', { class: 'riga-carta piccola' }, el('span', { class: 'etichetta ' + (TONI_PROGRAMMA[g.stato] ?? '') }, d.programmi[g.stato]), ' ', testo, ' ',
      (g.fatte ?? []).map(f => el('a', { href: f.link, target: '_blank', rel: 'noopener noreferrer' }, `Apri su ${d.reti[f.rete]}`, ' ')))
  }
  // «Pubblica ora» e «Programma»: solo per Instagram e la pagina Facebook, e solo se il post si può pubblicare
  function cartaProgramma (p) {
    if (p.programma?.stato === 'in-corso' || (p.programma?.stato === 'attesa' && p.programma.subito)) return null
    if (p.nonPubblicabile) return el('p', { class: 'riga-carta piccola' }, p.nonPubblicabile)
    if (!d.metaCollegato) return el('p', { class: 'riga-carta piccola' }, 'Per pubblicare da qui serve Meta collegato (token in «API e uso»).')
    const dove = p.rete === 'instagram' && p.ancheFacebook && !p.storia ? 'Instagram e la pagina Facebook' : d.reti[p.rete]
    const subito = piccolo('Pubblica ora', async b => {
      if (await conferma(`Pubblicare adesso «${p.idea}» su ${dove}? Parte davvero e da qui non si ritira.`, { si: 'Sì, pubblica', pericolo: false })) fai('/api/social/pubblica', { id: p.id }, 'Si pubblica: lo stato si aggiorna qui sotto.', b)
    }, false)
    if (p.programma?.stato === 'attesa') {
      return el('span', { class: 'bk-tasti' }, subito, piccolo('Togli la programmazione', b => fai('/api/social/programma/togli', { id: p.id }, 'Programmazione tolta: il post resta nel piano.', b)))
    }
    const domani = new Date(Date.now() + 86400000)
    const f = el('form', { class: 'modulo', autocomplete: 'off' },
      el('div', { class: 'bk-due' }, campo('Giorno', input('giorno', { type: 'date', required: true, value: p.giorno && p.giorno >= d.oggi ? p.giorno : `${domani.getFullYear()}-${String(domani.getMonth() + 1).padStart(2, '0')}-${String(domani.getDate()).padStart(2, '0')}` })), campo('Ora', input('ora', { type: 'time', required: true, value: '19:00' }))),
      el('div', { class: 'tasti' }, el('button', { class: 'tasto', type: 'submit' }, 'Programma')))
    f.onsubmit = async e => { e.preventDefault(); await fai('/api/social/programma', { id: p.id, ...valori(f) }, r => `Programmato per ${quando(r.post.programma.quando)}.`, f.querySelector('[type=submit]')) }
    return el('div', {}, el('span', { class: 'bk-tasti' }, subito), el('details', { class: 'aggiungi' }, el('summary', {}, ic('calendario'), 'Programma a un\'ora'), f))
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
      riga(d.metaCollegato ? 'Per Instagram e la pagina Facebook: «Pubblica ora» o «Programma». Per le altre reti lo stato lo segni tu, dopo aver pubblicato.' : 'Lo stato lo segni tu: bozza, pronto, pubblicato (dopo averlo pubblicato davvero sul profilo). Con Meta collegato si pubblica anche da qui.'),
      d.piano.length ? el('ul', { class: 'ml-lista' }, d.piano.map(vocePost)) : vuoto('Il piano è vuoto. Aggiungi un\'idea, o fattene dare qualcuna.'),
      d.scrive ? aggiungi('Aggiungi un post al piano', moduloPost(null)) : null,
      d.pubblicati.length ? el('details', { class: 'aggiungi' }, el('summary', {}, ic('spunta'), `Pubblicati (${d.pubblicati.length})`), el('ul', { class: 'ml-lista' }, d.pubblicati.map(vocePost))) : null)
    if (d.idee) metti(idee, cartaIdee()); else idee.replaceChildren()
    parti.push(el('div', { class: 'ml' },
      el('div', { class: 'ml-centro' }, piano, cartaNumeri()),
      el('div', { class: 'ml-lato' }, idee, meta, cartaCollegamenti(d.collegamenti, 'Senza collegamenti tutto funziona a mano. I token si mettono in «API e uso» e non si vedono mai qui. Con Meta collegato si pubblica su Instagram e sulla pagina solo con «Pubblica ora» o «Programma».'))))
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
