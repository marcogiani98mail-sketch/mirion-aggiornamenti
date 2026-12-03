// La scheda «Mirion Messaggi»: WhatsApp, Telegram e gli SMS, a mano. C'è solo quando l'estensione Messaggi è accesa (scheda
// Estensioni). Le chat da rispondere (le aggiungi tu, con la bozza della risposta da copiare) e i promemoria con il giorno (il
// testo da mandare si copia: nessun promemoria parte da solo). WhatsApp Business, Telegram e SMS sono facoltativi: qui si vede
// solo se sono collegati. Con Telegram collegato si leggono gli ultimi messaggi arrivati al bot; una risposta parte solo dopo
// «Controlla», «Manda» e la conferma. Le chat sono personali: solo il proprietario. I dati: nuova/server/messaggi.mjs.
import { chiedi, el, ic, titolo, vuoto, riga, conferma as chiediSi } from './comune.js'
import { giorno, quando, campo, input, area, scelta, valori, metti, piccolo, aggiungi, esitoDi, copia, etichetta, cartaCollegamenti } from './a-mano.js'

const QUANDO = { scaduto: ['scaduto', 'male'], oggi: ['oggi', 'attesa'], 'in-arrivo': ['in arrivo', ''] }

export async function apri (main) {
  titolo(main, 'Mirion Messaggi', 'messaggi', 'WhatsApp, Telegram e gli SMS, a mano: le chat a cui rispondere, con la bozza pronta, e i promemoria con il giorno. Collegare i servizi è facoltativo, e da qui non parte niente senza il tuo clic.')
  let d
  const { esito, dici, fai } = esitoDi(chiedi, () => carica())
  const numeri = el('div', { class: 'numeri' })
  const chat = el('article', { class: 'carta' }, vuoto('Carico…'))
  const promemoria = el('article', { class: 'carta' })
  const telegram = el('article', { class: 'carta' }, el('h2', {}, ic('messaggi'), 'Telegram'), vuoto('Guardo se Telegram è collegato…'))
  const collegamenti = el('div')
  main.append(esito, numeri, el('div', { class: 'ml' }, el('div', { class: 'ml-centro' }, chat, telegram), el('div', { class: 'ml-lato' }, promemoria, collegamenti)))

  async function carica () {
    try { d = await chiedi('/api/messaggi') } catch (e) { chat.replaceChildren(vuoto(e.message)); for (const x of [promemoria, telegram, numeri]) x.remove(); return false }
    metti(numeri,
      el('div', {}, el('b', {}, String(d.numeri.daRispondere)), el('span', {}, 'chat da rispondere')),
      el('div', {}, el('b', {}, String(d.numeri.promemoriaOggi)), el('span', {}, 'promemoria di oggi')),
      el('div', {}, el('b', { class: d.numeri.scaduti ? 'bk-uscita' : '' }, String(d.numeri.scaduti)), el('span', {}, 'promemoria scaduti')))
    disegnaChat(); disegnaPromemoria()
    metti(collegamenti, cartaCollegamenti(d.collegamenti, 'Senza collegamenti tutto funziona a mano. Le chiavi si mettono in «API e uso» e non si vedono mai qui.'))
    return true
  }

  // ── le chat da rispondere ──
  function disegnaChat () {
    const f = el('form', { class: 'modulo', autocomplete: 'off' },
      campo('Chi ha scritto', input('chi', { required: true, maxlength: 200, placeholder: 'Nome' })),
      el('div', { class: 'bk-due' }, campo('Canale', scelta('canale', d.canali, 'whatsapp')), campo('Arrivato il', input('arrivato', { type: 'date' }))),
      campo('Contatto', input('contatto', { maxlength: 200, placeholder: 'Numero o nome utente' })),
      campo('Cosa chiede', area('testo', { rows: 2, maxlength: 2000 })),
      campo('Bozza della risposta', area('bozza', { rows: 3, maxlength: 4000 })),
      el('div', { class: 'tasti' }, el('button', { class: 'tasto', type: 'submit' }, 'Aggiungi')))
    f.onsubmit = async e => { e.preventDefault(); await fai('/api/messaggi/chat', valori(f), 'Aggiunta fra le chat da rispondere.', f.querySelector('[type=submit]')) }
    const voce = (x, fatta) => {
      const bozza = area('bozza', { rows: 3, maxlength: 4000, 'aria-label': `Bozza per ${x.chi}` }, x.bozza ?? '')
      const salva = el('form', { class: 'modulo' }, bozza, el('div', { class: 'tasti' }, el('button', { class: 'tasto quieto bk-piccolo', type: 'submit' }, 'Salva la bozza')))
      salva.onsubmit = async e => { e.preventDefault(); await fai('/api/messaggi/chat/bozza', { id: x.id, bozza: bozza.value }, 'Bozza salvata.', salva.querySelector('[type=submit]')) }
      return el('li', { class: 'ml-messaggio' },
        el('div', { class: 'casella-testo' },
          el('b', {}, x.chi), el('span', { class: 'dove' }, [d.canali[x.canale] ?? x.canale, x.contatto, fatta ? `risposto ${quando(x.quandoFatto)}` : x.arrivato ? `arrivato il ${giorno(x.arrivato)}` : `segnato il ${giorno(x.creato)}`].filter(Boolean).join(' · ')),
          x.testo ? el('span', { class: 'ml-nota' }, x.testo) : null,
          x.bozza ? el('pre', { class: 'citazione' }, x.bozza) : null,
          fatta ? null : el('details', { class: 'aggiungi' }, el('summary', {}, x.bozza ? 'Cambia la bozza' : 'Scrivi la bozza'), salva)),
        el('span', { class: 'bk-tasti' },
          !fatta && x.bozza ? piccolo('Copia la bozza', () => copia(x.bozza, dici), false) : null,
          fatta ? piccolo('Riapri', b => fai('/api/messaggi/chat/fatto', { id: x.id, fatto: false }, 'Riaperta.', b))
            : piccolo('Risposto', b => fai('/api/messaggi/chat/fatto', { id: x.id, fatto: true }, `Risposto a ${x.chi}.`, b)),
          piccolo('Togli', async b => { if (await chiediSi(`Togliere la chat di ${x.chi}?`, { si: 'Togli' })) fai('/api/messaggi/chat/togli', { id: x.id }, 'Tolta.', b) })))
    }
    metti(chat,
      el('h2', {}, ic('notizie'), 'Chat da rispondere', el('span', { class: 'quanti' }, String(d.chat.length))),
      d.chat.length ? el('ul', { class: 'ml-lista' }, d.chat.map(x => voce(x, false))) : vuoto('Nessuno aspetta una risposta. Quando qualcuno ti scrive, segnalo qui.'),
      aggiungi('Aggiungi una chat da rispondere', f),
      d.risposte.length ? el('details', { class: 'aggiungi' }, el('summary', {}, ic('spunta'), `Risposte di recente (${d.risposte.length})`), el('ul', { class: 'ml-lista' }, d.risposte.map(x => voce(x, true)))) : null)
  }

  // ── i promemoria ──
  function disegnaPromemoria () {
    const f = el('form', { class: 'modulo', autocomplete: 'off' },
      campo('Cosa ricordare', input('cosa', { required: true, maxlength: 300, placeholder: 'Conferma dell\'appuntamento' })),
      el('div', { class: 'bk-due' }, campo('Giorno', input('giorno', { type: 'date', required: true, value: d.oggi })), campo('Ora', input('ora', { type: 'time' }))),
      el('div', { class: 'bk-due' }, campo('A chi', input('chi', { maxlength: 200 })), campo('Canale', scelta('canale', d.canali, 'whatsapp'))),
      campo('Testo da mandare', area('messaggio', { rows: 3, maxlength: 4000, placeholder: 'Ciao, ti ricordo l\'appuntamento di domani alle…' })),
      el('div', { class: 'tasti' }, el('button', { class: 'tasto', type: 'submit' }, 'Aggiungi')))
    f.onsubmit = async e => { e.preventDefault(); await fai('/api/messaggi/promemoria', valori(f), 'Promemoria aggiunto.', f.querySelector('[type=submit]')) }
    const voce = (p, fatto) => el('li', { class: 'ml-messaggio' },
      el('div', { class: 'casella-testo' },
        el('b', {}, p.cosa),
        el('span', { class: 'dove' }, [`${giorno(p.giorno)}${p.ora ? ' alle ' + p.ora : ''}`, p.chi, d.canali[p.canale]].filter(Boolean).join(' · ')),
        p.messaggio ? el('pre', { class: 'citazione' }, p.messaggio) : null),
      el('span', { class: 'bk-tasti' },
        fatto ? null : el('span', { class: 'etichetta ' + QUANDO[p.quando][1] }, QUANDO[p.quando][0]),
        !fatto && p.messaggio ? piccolo('Copia il testo', () => copia(p.messaggio, dici), false) : null,
        fatto ? piccolo('Riapri', b => fai('/api/messaggi/promemoria/fatto', { id: p.id, fatto: false }, 'Riaperto.', b))
          : piccolo('Fatto', b => fai('/api/messaggi/promemoria/fatto', { id: p.id, fatto: true }, 'Promemoria fatto.', b)),
        piccolo('Togli', async b => { if (await chiediSi(`Togliere il promemoria «${p.cosa}»?`, { si: 'Togli' })) fai('/api/messaggi/promemoria/togli', { id: p.id }, 'Tolto.', b) })))
    metti(promemoria,
      el('h2', {}, ic('calendario'), 'Promemoria', el('span', { class: 'quanti' }, String(d.promemoria.length))),
      riga('Non partono da soli: il giorno giusto copi il testo e lo mandi tu, poi lo segni fatto.'),
      d.promemoria.length ? el('ul', { class: 'ml-lista' }, d.promemoria.map(p => voce(p, false))) : vuoto('Nessun promemoria in arrivo.'),
      aggiungi('Aggiungi un promemoria', f),
      d.fatti.length ? el('details', { class: 'aggiungi' }, el('summary', {}, ic('spunta'), `Fatti di recente (${d.fatti.length})`), el('ul', { class: 'ml-lista' }, d.fatti.map(p => voce(p, true)))) : null)
  }

  // ── Telegram, facoltativo: i messaggi arrivati al bot, e una risposta solo con la conferma ──
  function rispondi (c) {
    const testo = area('testo', { rows: 3, maxlength: 4000, required: true, 'aria-label': `Risposta a ${c.chi}` })
    const controlla = el('button', { class: 'tasto quieto bk-piccolo', type: 'submit' }, 'Controlla')
    const conferma = el('div', { class: 'conferma', hidden: true })
    const f = el('form', { class: 'modulo' }, testo, el('div', { class: 'tasti' }, controlla), conferma)
    f.onsubmit = async e => {
      e.preventDefault()
      let r
      try { r = await chiedi('/api/messaggi/telegram/manda', { chat: c.chat, testo: testo.value }) } catch (x) { dici(x.message, 'male'); return }
      const manda = el('button', { class: 'tasto bk-piccolo', type: 'button' }, 'Manda')
      manda.onclick = async () => {
        if (!(await chiediSi(`Mandare davvero questa risposta a ${c.chi} su Telegram?`, { si: 'Manda', pericolo: false }))) return
        manda.disabled = true
        try { await chiedi('/api/messaggi/telegram/manda', { chat: c.chat, testo: r.testo, conferma: true }); dici(`Risposta mandata a ${c.chi} su Telegram.`, 'bene'); testo.value = ''; conferma.hidden = true } catch (x) { dici(x.message, 'male'); manda.disabled = false }
      }
      metti(conferma, el('p', { class: 'sopra' }, 'Partirebbe questo'), el('pre', { class: 'citazione' }, r.testo), riga(r.motivo), el('div', { class: 'tasti' }, manda, piccolo('Non ancora', () => { conferma.hidden = true })))
      conferma.hidden = false
    }
    return el('details', { class: 'aggiungi' }, el('summary', {}, 'Rispondi da qui'), f)
  }
  async function caricaTelegram () {
    let g
    try { g = await chiedi('/api/messaggi/telegram') } catch (e) { g = { stato: 'errore', motivo: e.message, chat: [] } }
    const testa = el('h2', {}, ic('messaggi'), 'Telegram', etichetta(g.stato))
    if (g.stato !== 'collegato') { metti(telegram, testa, riga(g.motivo), el('p', { class: 'riga-carta piccola' }, 'Facoltativo: con il token del bot in «API e uso» qui si leggono i messaggi arrivati al bot.')); return }
    metti(telegram, testa, riga(g.motivo),
      g.chat.length ? el('ul', { class: 'ml-lista' }, g.chat.map(c => el('li', { class: 'ml-messaggio' },
        el('div', { class: 'casella-testo' },
          el('b', {}, c.chi), el('span', { class: 'dove' }, quando(c.ultimo)),
          c.messaggi.map(m => el('span', { class: 'ml-nota' }, m.testo)),
          rispondi(c)),
        el('span', { class: 'bk-tasti' }, piccolo('Da rispondere', b => fai('/api/messaggi/chat', { chi: c.chi, canale: 'telegram', testo: c.messaggi.at(-1)?.testo ?? '', arrivato: c.ultimo ? c.ultimo.slice(0, 10) : '', telegram: c.chat }, `${c.chi} è fra le chat da rispondere.`, b), false))))) : null)
  }

  if (await carica()) caricaTelegram()
}
