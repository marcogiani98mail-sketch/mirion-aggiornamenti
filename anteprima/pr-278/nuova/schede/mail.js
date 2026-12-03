// La scheda «Mirion Mail»: la posta, a mano. C'è solo quando l'estensione Mail è accesa (scheda Estensioni).
// Senza un account collegato non c'è niente da leggere: si tiene la lista dei messaggi a cui rispondere (li aggiungi tu) e le
// risposte pronte, scritte da te, da copiare. Gmail è facoltativo: con il token di Google di «API e uso» si vedono le mail non
// lette della posta in arrivo e si segnano lette; da qui non parte nessuna mail. La posta è personale: solo il proprietario.
// I dati stanno nel server nuovo (nuova/server/mail.mjs).
import { chiedi, el, ic, titolo, vuoto, riga, conferma } from './comune.js'

const giorno = iso => (iso ? new Date(iso.length === 10 ? iso + 'T12:00:00' : iso).toLocaleDateString('it-IT', { day: 'numeric', month: 'short' }) : '')
const quando = iso => (iso ? new Date(iso).toLocaleString('it-IT', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '')
const campo = (nome, input) => el('label', { class: 'bk-campo' }, el('span', { class: 'sopra' }, nome), input)
const input = (nome, attr = {}) => el('input', { class: 'campo', name: nome, autocomplete: 'off', ...attr })
const valori = f => Object.fromEntries(new FormData(f).entries())
// replaceChildren non salta i null (li scriverebbe come testo): qui si tolgono prima
const metti = (dove, ...figli) => dove.replaceChildren(...figli.filter(x => x != null && x !== false))

export async function apri (main) {
  titolo(main, 'Mirion Mail', 'mail', 'La posta, a mano: i messaggi a cui rispondere e le tue risposte pronte da copiare. Collegare Gmail è facoltativo.')
  const esito = el('p', { class: 'avviso', role: 'status', 'aria-live': 'polite' })
  const posta = el('article', { class: 'carta ml-gmail' }, el('h2', {}, ic('mail'), 'Gmail'), vuoto('Guardo se Gmail è collegato…'))
  const daRispondere = el('article', { class: 'carta' }, vuoto('Carico…'))
  const risposte = el('article', { class: 'carta' })
  main.append(esito, el('div', { class: 'ml' }, el('div', { class: 'ml-centro' }, daRispondere, posta), el('div', { class: 'ml-lato' }, risposte)))

  const dici = (t, tono = '') => { esito.className = 'avviso ' + tono; esito.textContent = t }
  let d
  async function carica () {
    try { d = await chiedi('/api/mail') } catch (e) { daRispondere.replaceChildren(vuoto(e.message)); risposte.remove(); posta.remove(); return false }
    disegnaMessaggi(); disegnaRisposte()
    return true
  }
  async function fai (percorso, dati, bene, tasto) {
    if (tasto) tasto.disabled = true
    try { const r = await chiedi(percorso, dati); await carica(); dici(bene, 'bene'); return r } catch (e) { dici(e.message, 'male'); if (tasto) tasto.disabled = false; return null }
  }
  const piccolo = (testo, azione, quieto = true) => { const b = el('button', { type: 'button', class: 'tasto bk-piccolo' + (quieto ? ' quieto' : '') }, testo); b.onclick = () => azione(b); return b }

  // ── Da rispondere ──
  function disegnaMessaggi () {
    const f = el('form', { class: 'modulo', autocomplete: 'off' },
      campo('Chi ha scritto', input('chi', { required: true, maxlength: 200, placeholder: 'Nome o indirizzo' })),
      campo('Oggetto', input('oggetto', { maxlength: 300 })),
      el('div', { class: 'bk-due' }, campo('Arrivato il', input('arrivato', { type: 'date' })), el('span')),
      campo('Nota', el('textarea', { class: 'campo', name: 'nota', rows: 2, maxlength: 2000, placeholder: 'Cosa chiede, cosa rispondere' })),
      el('div', { class: 'tasti' }, el('button', { class: 'tasto', type: 'submit' }, 'Aggiungi')))
    f.onsubmit = async e => { e.preventDefault(); await fai('/api/mail/messaggio', valori(f), 'Aggiunto fra i messaggi da rispondere.', f.querySelector('[type=submit]')) }
    const voce = (x, fatto) => el('li', { class: 'ml-messaggio' },
      el('div', { class: 'casella-testo' },
        el('b', {}, x.chi), x.oggetto ? el('span', {}, x.oggetto) : null,
        x.nota ? el('span', { class: 'ml-nota' }, x.nota) : null,
        el('span', { class: 'dove' }, fatto ? `risposto ${quando(x.quandoFatto)}` : x.arrivato ? `arrivato il ${giorno(x.arrivato)}` : `segnato il ${giorno(x.creato)}`)),
      el('span', { class: 'bk-tasti' },
        fatto ? piccolo('Riapri', b => fai('/api/mail/messaggio/fatto', { id: x.id, fatto: false }, 'Riaperto.', b))
          : piccolo('Risposto', b => fai('/api/mail/messaggio/fatto', { id: x.id, fatto: true }, `Risposto a ${x.chi}.`, b), false),
        piccolo('Togli', async b => { if (await conferma('Togliere questa riga? Non si riprende.', { si: 'Togli' })) fai('/api/mail/messaggio/togli', { id: x.id }, 'Tolto.', b) })))
    metti(daRispondere,
      el('h2', {}, ic('notizie'), 'Da rispondere', el('span', { class: 'quanti' }, String(d.messaggi.length))),
      d.messaggi.length ? el('ul', { class: 'ml-lista' }, d.messaggi.map(x => voce(x, false))) : vuoto('Nessuno aspetta una risposta. Quando qualcuno ti scrive, segnalo qui sotto.'),
      el('details', { class: 'aggiungi' }, el('summary', {}, ic('freccia'), 'Aggiungi un messaggio da rispondere'), f),
      d.fatti.length ? el('details', { class: 'aggiungi' }, el('summary', {}, ic('spunta'), `Risposti di recente (${d.fatti.length})`), el('ul', { class: 'ml-lista' }, d.fatti.map(x => voce(x, true)))) : null)
  }

  // ── Risposte pronte ──
  function modulo (r) {
    const f = el('form', { class: 'modulo', autocomplete: 'off' },
      campo('Nome', input('nome', { required: true, maxlength: 80, placeholder: 'Preventivo in arrivo', value: r?.nome ?? '' })),
      campo('Testo', el('textarea', { class: 'campo', name: 'testo', rows: 5, required: true, maxlength: 5000 }, r?.testo ?? '')),
      el('div', { class: 'tasti' }, el('button', { class: 'tasto', type: 'submit' }, r ? 'Salva' : 'Aggiungi')))
    f.onsubmit = async e => { e.preventDefault(); await fai('/api/mail/risposta', { ...valori(f), ...(r ? { id: r.id } : {}) }, r ? 'Risposta salvata.' : 'Risposta pronta aggiunta.', f.querySelector('[type=submit]')) }
    return f
  }
  async function copia (t, b) {
    try { await navigator.clipboard.writeText(t); dici('Copiata: incollala nella risposta.', 'bene') } catch {
      const a = el('textarea', { class: 'sr', 'aria-hidden': 'true' }, t); document.body.append(a); a.select()
      const ok = document.execCommand?.('copy'); a.remove()
      dici(ok ? 'Copiata: incollala nella risposta.' : 'Non riesco a copiarla da qui: selezionala e copiala a mano.', ok ? 'bene' : 'male')
    }
    b.focus()
  }
  function disegnaRisposte () {
    metti(risposte,
      el('h2', {}, ic('copia'), 'Risposte pronte', el('span', { class: 'quanti' }, String(d.risposte.length))),
      riga('Le scrivi una volta e le copi quando servono.'),
      d.risposte.length
        ? el('ul', { class: 'ml-lista' }, d.risposte.map(r => {
          const modifica = el('details', { class: 'aggiungi' }, el('summary', {}, 'Modifica'), modulo(r))
          return el('li', { class: 'ml-risposta' }, el('b', {}, r.nome), el('pre', { class: 'citazione' }, r.testo),
            el('span', { class: 'bk-tasti' }, piccolo('Copia', b => copia(r.testo, b), false), piccolo('Togli', async b => { if (await conferma(`Togliere la risposta «${r.nome}»?`, { si: 'Togli' })) fai('/api/mail/risposta/togli', { id: r.id }, 'Risposta tolta.', b) })),
            modifica)
        }))
        : vuoto('Ancora nessuna risposta pronta.'),
      el('details', { class: 'aggiungi' }, el('summary', {}, ic('freccia'), 'Scrivi una risposta pronta'), modulo(null)))
  }

  // ── Gmail, facoltativo ──
  async function caricaGmail () {
    let g
    try { g = await chiedi('/api/mail/gmail') } catch (e) { g = { stato: 'errore', motivo: e.message, messaggi: [] } }
    const etichetta = { collegato: ['Collegato', 'bene'], 'non-collegato': ['Non collegato', ''], errore: ['Non risponde', 'male'] }[g.stato] ?? ['', '']
    const testa = el('h2', {}, ic('mail'), 'Gmail', el('span', { class: 'etichetta ' + etichetta[1] }, etichetta[0]))
    if (g.stato !== 'collegato') {
      posta.replaceChildren(testa, riga(g.motivo), el('p', { class: 'riga-carta piccola' }, 'Facoltativo: senza Gmail tutto funziona a mano. Per collegarlo serve un token di accesso di Google in «API e uso».'))
      return
    }
    metti(posta, testa, riga(g.motivo),
      g.messaggi.length ? el('ul', { class: 'ml-lista' }, g.messaggi.map(m => {
        const li = el('li', { class: 'ml-messaggio' },
          el('div', { class: 'casella-testo' }, el('b', {}, m.oggetto), el('span', {}, m.da + (m.indirizzo && m.indirizzo !== m.da ? ` <${m.indirizzo}>` : '')), m.anteprima ? el('span', { class: 'ml-nota' }, m.anteprima) : null, el('span', { class: 'dove' }, quando(m.quando))),
          el('span', { class: 'bk-tasti' },
            piccolo('Da rispondere', b => fai('/api/mail/messaggio', { chi: m.da, oggetto: m.oggetto, arrivato: m.quando ? m.quando.slice(0, 10) : '', gmail: m.id }, `«${m.oggetto}» è fra i messaggi da rispondere.`, b), false),
            piccolo('Segna letta', async b => {
              b.disabled = true
              try { await chiedi('/api/mail/gmail/letta', { id: m.id }); li.remove(); dici('Segnata letta su Gmail.', 'bene') } catch (e) { dici(e.message, 'male'); b.disabled = false }
            })))
        return li
      })) : null)
  }

  if (await carica()) caricaGmail()
}
