// La scheda «Clienti di Trainer»: una card per cliente, come la stanza «clienti» della Mirion di oggi. Le calorie di oggi in un
// anello, l'acqua, il peso con la sua linea, gli allenamenti degli ultimi 7 giorni e l'ultimo messaggio; un clic apre il cliente,
// con i messaggi (si risponde da qui: arriva al cliente in Mirion Fit) e i progressi. I dati arrivano da Mirion Fit online con
// l'accesso del titolare (nuova/server/trainer.mjs) e non si salvano su questo computer.
import { chiedi, el, ic, titolo, carta, vuoto, riga } from './comune.js'

const NS = 'http://www.w3.org/2000/svg'
const svg = (tag, attr = {}, ...figli) => { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(attr)) e.setAttribute(k, v); e.append(...figli); return e }
const virgola = n => (n == null ? '—' : String(Math.round(n * 10) / 10).replace('.', ','))
const intero = n => (n == null ? '—' : new Intl.NumberFormat('it-IT').format(Math.round(n)))
const quando = q => { if (!q) return ''; const d = new Date(q); return isNaN(d) ? '' : d.toLocaleString('it-IT', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) }
const iniziali = n => String(n).split(/\s+/).filter(Boolean).slice(0, 2).map(p => p[0].toUpperCase()).join('')

// l'anello delle calorie: quanto ha mangiato sull'obiettivo
function anello (fatto, obiettivo) {
  const r = 30, giro = 2 * Math.PI * r
  const parte = obiettivo ? Math.min(1, (fatto ?? 0) / obiettivo) : 0
  const pieno = svg('circle', { cx: 38, cy: 38, r, class: 'anello-pieno', 'stroke-dasharray': `${giro}`, 'stroke-dashoffset': `${giro * (1 - parte)}` })
  return el('div', { class: 'trainer-anello', role: 'img', 'aria-label': `Calorie: ${intero(fatto)} di ${intero(obiettivo)}` },
    svg('svg', { viewBox: '0 0 76 76' }, svg('circle', { cx: 38, cy: 38, r, class: 'anello-fondo' }), pieno),
    el('div', { class: 'anello-dentro' }, el('b', {}, intero(fatto)), el('small', {}, obiettivo ? `di ${intero(obiettivo)} kcal` : 'kcal')))
}

// la linea del peso
function lineaPeso (pesi) {
  if (pesi.length < 2) return null
  const kg = pesi.map(p => p.kg), min = Math.min(...kg), max = Math.max(...kg), alto = max - min || 1
  const punti = kg.map((v, i) => `${(i / (kg.length - 1)) * 100},${28 - ((v - min) / alto) * 24}`).join(' ')
  return svg('svg', { class: 'trainer-linea', viewBox: '0 0 100 30', preserveAspectRatio: 'none', role: 'img', 'aria-label': `Peso da ${virgola(kg[0])} a ${virgola(kg.at(-1))} kg` }, svg('polyline', { points: punti }))
}

const faccia = c => c.foto ? el('img', { class: 'trainer-faccia', src: c.foto, alt: '' }) : el('span', { class: 'trainer-faccia' }, iniziali(c.nome))

function cartaCliente (c, apri) {
  const o = c.oggi
  const etichette = [
    c.daRispondere ? el('span', { class: 'etichetta attesa' }, 'Da rispondere') : null,
    c.progressiDaCommentare ? el('span', { class: 'etichetta' }, c.progressiDaCommentare === 1 ? '1 progresso da commentare' : `${c.progressiDaCommentare} progressi da commentare`) : null,
    c.bloccato ? el('span', { class: 'etichetta male' }, 'In pausa') : null,
    !c.collegato ? el('span', { class: 'etichetta' }, 'Non ha ancora mandato dati') : null
  ]
  const b = el('button', { class: 'carta trainer-cliente', type: 'button', 'aria-label': `Apri ${c.nome}` },
    el('div', { class: 'trainer-testa' }, faccia(c), el('div', {}, el('h2', {}, c.nome), el('p', { class: 'dove' }, c.ultimo ? 'visto ' + quando(c.ultimo) : 'mai visto')), ic('avanti')),
    el('div', { class: 'trainer-etichette' }, etichette),
    o ? el('div', { class: 'trainer-corpo' },
      anello(o.kcal, o.kcalObiettivo),
      el('div', { class: 'trainer-numeri' },
        el('div', {}, el('small', {}, 'Acqua'), el('div', { class: 'trainer-barra' }, el('i', { style: `width:${Math.min(100, Math.round(((o.acqua ?? 0) / (o.acquaObiettivo || 2000)) * 100))}%` })), el('span', {}, `${virgola((o.acqua ?? 0) / 1000)} di ${virgola((o.acquaObiettivo || 2000) / 1000)} l`)),
        el('div', {}, el('small', {}, 'Peso'), el('b', {}, o.peso != null ? `${virgola(c.pesi.at(-1)?.kg ?? o.peso)} kg` : '—'), lineaPeso(c.pesi)),
        el('div', {}, el('small', {}, 'Allenamenti, ultimi 7 giorni'), el('div', { class: 'trainer-giorni' }, c.allenati7.map(si => el('i', { class: si ? 'si' : '' })))))) : null,
    c.ultimoMessaggio ? el('p', { class: 'trainer-messaggio' }, el('b', {}, c.ultimoMessaggio.da === 'trainer' ? 'Tu: ' : 'Cliente: '), c.ultimoMessaggio.testo) : null)
  b.onclick = () => apri(c.id)
  return b
}

export async function apri (main) {
  titolo(main, 'Clienti di Trainer', 'trainer', 'I tuoi clienti di Mirion Fit, uno per card: calorie, acqua, peso, allenamenti e messaggi. Arrivano da Mirion Fit online solo quelli che hanno dato il consenso a te, e non si salvano su questo computer.')
  const esito = el('p', { class: 'avviso', role: 'status', 'aria-live': 'polite' })
  const corpo = el('div', {}, vuoto('Carico…'))
  main.append(esito, corpo)
  const scrivi = (t, tono) => { esito.className = 'avviso ' + tono; esito.textContent = t }

  async function tutti () {
    esito.textContent = ''
    let d
    try { d = await chiedi('/api/trainer-clienti') } catch (e) {
      corpo.replaceChildren(carta('Mirion Fit non collegata', riga(e.message), apriPacchetto(), el('div', { class: 'tasti' }, el('a', { href: '#prodotti' }, ic('prodotti'), 'Apri Prodotti'))))
      return
    }
    if (!d.clienti.length) { corpo.replaceChildren(carta('Nessun cliente', riga('Nessun cliente ha ancora dato il consenso. I clienti si invitano dalla web app Trainer.'))); return }
    corpo.replaceChildren(
      el('p', { class: 'riga-carta' }, `${d.club ? d.club + ' · ' : ''}${d.clienti.length} ${d.clienti.length === 1 ? 'cliente' : 'clienti'}`),
      el('div', { class: 'griglia trainer-griglia' }, d.clienti.map(c => cartaCliente(c, uno))))
  }

  // il pacchetto che Marco manda a un trainer (5-12-2026, nuova/server/pacchetto-trainer.mjs): si sceglie il file e la Mirion è
  // collegata. Il file si legge qui e va al server di questa Mirion, che lo salva cifrato; non va da nessun'altra parte
  function apriPacchetto () {
    const file = el('input', { type: 'file', accept: '.mirion-trainer,application/json', hidden: '', 'aria-label': 'Il pacchetto di Mirion Trainer' })
    const tasto = el('button', { class: 'tasto', type: 'button' }, ic('importa'), 'Apri il pacchetto')
    const errore = el('p', { class: 'errore', role: 'status', 'aria-live': 'polite' })
    tasto.onclick = () => file.click()
    file.onchange = async () => {
      const f = file.files?.[0]; file.value = ''
      if (!f) return
      tasto.disabled = true; errore.textContent = ''
      try {
        if (f.size > 8000) throw new Error('Questo non è un pacchetto di Mirion Trainer.')
        const s = await chiedi('/api/prodotti/fit/pacchetto', { pacchetto: await f.text() })
        await tutti()
        scrivi(`Fatto: Mirion è collegata come ${s.pacchetto?.nome ?? 'trainer'}.`, 'bene')
      } catch (err) { errore.textContent = err.message; tasto.disabled = false }
    }
    return el('div', {}, riga('Sei un trainer? Marco ti ha mandato un file che finisce con «.mirion-trainer»: aprilo qui e Mirion si collega da sola.'), file, errore, el('div', { class: 'tasti' }, tasto))
  }

  async function uno (id) {
    corpo.replaceChildren(vuoto('Carico…'))
    let c
    try { c = await chiedi('/api/trainer-clienti/uno?id=' + encodeURIComponent(id)) } catch (e) { scrivi(e.message, 'male'); return tutti() }
    const indietro = el('button', { class: 'tasto quieto', type: 'button' }, ic('indietro'), 'Tutti i clienti')
    indietro.onclick = tutti
    const area = el('textarea', { class: 'campo', rows: '3', maxlength: '2000', placeholder: `Scrivi a ${c.nome}`, 'aria-label': `Risposta a ${c.nome}` })
    const manda = el('button', { class: 'tasto', type: 'submit' }, ic('freccia'), 'Manda')
    const modulo = el('form', { class: 'modulo', autocomplete: 'off' }, area, el('div', { class: 'tasti' }, manda))
    modulo.onsubmit = async e => {
      e.preventDefault()
      if (!area.value.trim()) return
      manda.disabled = true
      try { await chiedi('/api/trainer-clienti/rispondi', { id: c.id, testo: area.value }); scrivi(`Mandato a ${c.nome}: lo trova in Mirion Fit.`, 'bene'); uno(c.id) } catch (err) { scrivi(err.message, 'male'); manda.disabled = false }
    }
    const messaggi = c.messaggi.length
      ? el('ul', { class: 'trainer-chat' }, c.messaggi.map(m => el('li', { class: m.da }, el('span', { class: 'dove' }, [m.da === 'trainer' ? 'Tu' : c.nome, m.tema, quando(m.quando)].filter(Boolean).join(' · ')), el('p', {}, m.testo))))
      : vuoto('Nessun messaggio.')
    const progressi = c.progressi.length
      ? el('ul', { class: 'eventi' }, c.progressi.map(p => el('li', {}, `${quando(p.quando)}: ${p.testo || 'una foto'}${p.commenti ? ` · ${p.commenti} commenti` : ' · da commentare'}`)))
      : vuoto('Nessun progresso condiviso.')
    corpo.replaceChildren(el('div', { class: 'tasti' }, indietro),
      el('div', { class: 'trainer-uno' },
        el('div', { class: 'trainer-sinistra' }, cartaCliente(c, () => {}), c.scheda ? carta('La scheda di oggi', riga(`${c.scheda.titolo}: ${c.scheda.fatti ?? 0} esercizi fatti su ${c.scheda.di ?? '—'}`)) : null, carta('I progressi', progressi)),
        carta('I messaggi', messaggi, modulo)))
  }

  await tutti()
}
