// La scheda «Squadra»: lavorare insieme al socio (e ai collaboratori che verranno) su una cartella condivisa, una copia di lavoro
// git. Lo stato (ramo, invii da mandare e da prendere, file cambiati qui), «Controlla» (guarda se la squadra ha mandato qualcosa),
// «Aggiorna» (prende le novità solo andando avanti dritti, mai forzando), «Manda» con un messaggio (solo proprietario e socio),
// gli ultimi 30 invii messi insieme per persona e la tabella dei ruoli (chi vede cosa, dal kit). Tutto il lavoro con git lo fa il
// server nuovo (nuova/server/squadra.mjs): la pagina chiede e mostra, e il server controlla di nuovo chi può fare cosa.
import { chiedi, el, ic, titolo, carta, vuoto, riga, avviso } from './comune.js'

const quando = q => (q ? new Date(q).toLocaleString('it-IT', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '')
const invii = n => `${n} ${n === 1 ? 'invio' : 'invii'}`
const ENTRA = { mirion: 'Mirion', prodotto: 'Solo il suo prodotto' }
const VEDE = { tutto: 'Tutto', assegnati: 'Solo quello che gli è dato' }
const GESTI = {
  vedere: 'vede', lavorare: 'lavora', assegnare: 'assegna', conti: 'vede i conti', pubblicare: 'pubblica',
  'dare-accessi': 'dà gli accessi', condividere: 'condivide', 'note-prova': 'note di prova'
}
const TONO_FILE = { nuovo: 'bene', tolto: 'male', 'in conflitto': 'male' }

function cifra (valore, nome) { return el('div', {}, el('b', {}, String(valore)), el('span', {}, nome)) }

function cartaStato (r, { esito, tono, azioni }) {
  const s = r.stato
  if (!s.configurata) return carta('La cartella della squadra', riga('Non c\'è ancora una cartella della squadra.'), vuoto(r.puoScegliere ? 'Scegline una qui sotto: una copia di lavoro git del repository che condividi con il socio.' : 'La sceglie il proprietario.'))
  if (!s.pronta) return carta('La cartella della squadra', riga(s.cartella), avviso(s.motivo))
  const tonoStato = s.conflitti ? 'male' : s.indietro ? 'attesa' : s.avanti || s.quantiCambiati ? 'attesa' : 'bene'
  const testoStato = s.conflitti ? 'Conflitto' : s.indietro ? 'Da aggiornare' : s.avanti || s.quantiCambiati ? 'Da mandare' : 'In pari'
  const file = s.cambiati.slice(0, 8)
  return el('article', { class: 'carta squadra-stato' },
    el('h2', {}, ic('versioni'), s.ramo ? `Ramo ${s.ramo}` : 'Nessun ramo', el('span', { class: 'etichetta ' + tonoStato }, testoStato)),
    el('p', { class: 'riga-carta piccola' }, s.cartella),
    el('div', { class: 'numeri' }, cifra(s.avanti, 'da mandare'), cifra(s.indietro, 'da prendere'), cifra(s.quantiCambiati, 'file cambiati')),
    riga(s.segue ? `Segue ${s.segue}.${s.ultimoInvio ? ` Ultimo invio qui: ${quando(s.ultimoInvio)}.` : ''} I numeri valgono dall'ultimo controllo.` : 'Questo ramo non segue nessun ramo della squadra: collegalo una volta con git (git push -u).'),
    file.length ? el('ul', { class: 'file-cambiati' }, file.map(f => el('li', {}, el('span', { class: 'etichetta ' + (TONO_FILE[f.cosa] ?? '') }, f.cosa), el('span', { class: 'nome-file' }, f.file)))) : null,
    s.quantiCambiati > file.length ? el('p', { class: 'riga-carta piccola' }, `e altri ${s.quantiCambiati - file.length} file`) : null,
    azioni,
    el('p', { class: 'avviso ' + (tono ?? ''), role: 'status', 'aria-live': 'polite' }, esito ?? ''))
}

function cartaManda (r, manda) {
  const s = r.stato
  const messaggio = el('textarea', { class: 'campo', rows: '3', maxlength: '2000', placeholder: 'Cosa mandi? (per esempio: sistemate le note del progetto)', 'aria-label': 'Messaggio dell\'invio' })
  const tasto = el('button', { class: 'tasto', type: 'submit' }, ic('freccia'), 'Manda')
  const errore = el('p', { class: 'errore', role: 'alert' })
  const pronto = s.pronta && (s.quantiCambiati || s.avanti)
  if (!pronto) tasto.disabled = true
  const modulo = el('form', { class: 'modulo' }, messaggio, errore, el('div', { class: 'tasti' }, tasto))
  modulo.onsubmit = async e => {
    e.preventDefault(); errore.textContent = ''
    if (!messaggio.value.trim()) { errore.textContent = 'Scrivi due parole su cosa mandi.'; messaggio.focus(); return }
    tasto.disabled = true
    try { await manda(messaggio.value) } catch (err) { errore.textContent = err.message; tasto.disabled = false }
  }
  return carta('Manda il tuo lavoro', riga(pronto
    ? `Manda alla squadra ${s.quantiCambiati ? `i ${s.quantiCambiati} file cambiati` : 'gli invii pronti'}, con due parole su cosa hai fatto.`
    : 'Niente da mandare: quando cambi qualcosa nella cartella, lo trovi qui.'), modulo)
}

// la cartella della squadra: Mirion propone le copie che trova sul computer, «Scegli cartella» apre la finestra del sistema,
// «Scaricala per me» la scarica da GitHub; il percorso a mano resta, piegato sotto «Scrivi il percorso»
function cartaCartella (r, salva, rifai) {
  const s = r.stato
  const errore = el('p', { class: 'errore', role: 'alert' })
  const stato = el('p', { class: 'avviso', role: 'status', 'aria-live': 'polite' })
  const proposte = el('div', { class: 'proposte-cartella' })
  const prova = async (tasto, fai, attesa) => {
    errore.textContent = ''; tasto.disabled = true; stato.textContent = attesa ?? ''
    try { await fai() } catch (err) { errore.textContent = err.message; stato.textContent = '' } finally { if (tasto.isConnected) tasto.disabled = false }
  }
  const sfoglia = el('button', { class: 'tasto', type: 'button' }, ic('apri'), 'Scegli cartella')
  sfoglia.onclick = () => prova(sfoglia, async () => { const x = await chiedi('/api/squadra/sfoglia', {}); if (x.scelta) await rifai('Cartella scelta: ' + x.scelta); else stato.textContent = 'Nessuna cartella scelta.' }, 'Si apre la finestra per scegliere la cartella…')
  const scarica = el('button', { class: 'tasto quieto', type: 'button' }, ic('scarica'), 'Scaricala per me')
  scarica.onclick = () => prova(scarica, async () => { const x = await chiedi('/api/squadra/scarica', {}); await rifai('Scaricata e scelta: ' + x.scaricata) }, 'Scarico la cartella della squadra da GitHub: può volerci qualche minuto. Se GitHub chiede di entrare, accedi nella finestra che si apre.')
  const campo = el('input', { class: 'campo', type: 'text', autocomplete: 'off', spellcheck: 'false', placeholder: 'Per esempio C:\\Users\\marco\\Desktop\\Lavoro\\Mirion', 'aria-label': 'Cartella della squadra', maxlength: '1024', value: s.cartella ?? '' })
  const modulo = el('form', { class: 'modulo' }, campo, el('div', { class: 'tasti' }, el('button', { class: 'tasto quieto', type: 'submit' }, ic('spunta'), 'Usa questa cartella')))
  modulo.onsubmit = async e => {
    e.preventDefault(); errore.textContent = ''
    try { await salva(campo.value) } catch (err) { errore.textContent = err.message }
  }
  chiedi('/api/squadra/proposte').then(x => {
    const buone = x.proposte.filter(p => p.percorso !== s.cartella)
    if (!buone.length) { if (!s.cartella) proposte.append(riga('Sul computer non trovo ancora una copia della cartella della squadra: «Scaricala per me» la mette in ' + x.dove + '.')); return }
    proposte.append(el('p', { class: 'sopra' }, s.cartella ? 'Altre copie trovate' : 'Trovata sul tuo computer'),
      ...buone.map(p => {
        const usa = el('button', { class: 'tasto piccolo', type: 'button' }, ic('spunta'), 'Usa questa')
        usa.onclick = () => prova(usa, () => salva(p.percorso))
        return el('div', { class: 'proposta' }, el('span', { class: 'casella-testo' }, el('b', {}, p.percorso), el('span', { class: 'dove' }, p.giusta ? 'È la copia del cervello condiviso (Mirion su GitHub).' : 'Una copia di lavoro git.')), usa)
      }))
  }).catch(() => {})
  return carta('Cartella della squadra',
    riga(s.cartella ? `Adesso: ${s.cartella}` : 'La cartella dove tu e Sava lavorate insieme: la copia del cervello condiviso (Mirion su GitHub).'),
    proposte,
    el('div', { class: 'tasti' }, sfoglia, scarica),
    stato, errore,
    el('details', { class: 'piu' }, el('summary', {}, 'Scrivi il percorso a mano'), modulo))
}

function cartaPersona (g) {
  const testa = el('h2', {}, ic('persone'), el('span', { class: 'nome-persona' }, g.nome),
    el('span', { class: 'etichetta' + (g.ruolo ? ' bene' : '') }, g.ruoloNome ?? 'Non riconosciuto'))
  const altri = g.persona && g.autori.some(a => a !== g.nome) ? riga(`In git: ${g.autori.join(', ')}`) : null
  return el('article', { class: 'carta' }, testa, altri,
    el('p', { class: 'riga-carta piccola' }, `${invii(g.invii.length)} fra gli ultimi 30`),
    el('ol', { class: 'invii' }, g.invii.map(i => el('li', {},
      el('p', { class: 'messaggio' }, i.messaggio || '(senza messaggio)'),
      el('p', { class: 'riga-carta piccola' }, `${quando(i.quando)} · ${i.quantiFile} file`),
      i.file.length ? el('details', {}, el('summary', {}, 'Quali file'), el('ul', { class: 'file-invio' }, i.file.map(f => el('li', {}, f)))) : null))))
}

function cartaRuoli (ruoli) {
  return el('article', { class: 'carta ruoli-carta' },
    el('h2', {}, ic('persone'), 'Chi vede cosa'),
    riga('I ruoli del kit. Il ruolo di una persona lo dà il proprietario in «Persone e accessi».'),
    el('ul', { class: 'ruoli' }, ruoli.map(r => el('li', {},
      el('div', { class: 'testa' }, el('b', {}, r.nome), el('span', { class: 'etichetta' + (r.entra === 'mirion' ? ' bene' : r.entra ? ' attesa' : '') }, r.entra ? ENTRA[r.entra] : 'Non entra')),
      el('p', { class: 'riga-carta piccola' }, `Vede: ${r.vede ? VEDE[r.vede] : 'niente'}${r.manda ? ' · manda il lavoro alla squadra' : ''}`),
      r.gesti.length ? el('div', { class: 'prodotti-di' }, r.gesti.map(g => el('span', { class: 'etichetta' }, GESTI[g] ?? g))) : null))))
}

export async function apri (main) {
  titolo(main, 'Squadra', 'squadra', 'Il lavoro in comune con il socio: una cartella condivisa con git. Aggiorna prende le novità senza mai forzare; Manda spedisce il tuo lavoro con due parole.')
  const sopra = el('div')
  const g = el('div', { class: 'griglia squadra-griglia' }, vuoto('Carico…'))
  const titoloAttivita = el('h2', { class: 'sopra-griglia' }, 'Chi ha fatto cosa')
  const persone = el('div', { class: 'griglia' })
  main.append(sopra, g, titoloAttivita, persone)

  let ultimo = { esito: null, tono: null }
  const fai = async (tasto, percorso, corpo) => {
    tasto.disabled = true
    try {
      const r = await chiedi(percorso, corpo ?? {})
      ultimo = { esito: r.esito ?? 'Controllato.', tono: r.mandato === false ? 'male' : 'bene' }
    } catch (e) { ultimo = { esito: e.message, tono: 'male' } }
    await disegna()
  }

  async function disegna () {
    let r
    try { r = await chiedi('/api/squadra') } catch (e) { g.replaceChildren(carta('Squadra', vuoto(e.message))); titoloAttivita.hidden = true; persone.replaceChildren(); return }
    sopra.replaceChildren()
    if (r.chi.id !== 'proprietario') sopra.append(avviso(`Guardi come ${r.chi.nome}${r.puoMandare ? '.' : ': puoi guardare, ma il lavoro alla squadra lo mandano solo il proprietario e il socio.'}`))
    const s = r.stato
    let azioni = null
    if (s.pronta) {
      const controlla = el('button', { class: 'tasto quieto', type: 'button' }, ic('anteprime'), 'Controlla')
      const aggiorna = el('button', { class: 'tasto', type: 'button' }, ic('giu'), 'Aggiorna')
      controlla.onclick = () => fai(controlla, '/api/squadra/controlla')
      aggiorna.onclick = () => fai(aggiorna, '/api/squadra/aggiorna')
      if (!r.puoAggiornare) aggiorna.disabled = true
      azioni = el('div', { class: 'tasti' }, controlla, aggiorna)
    }
    const carte = [cartaStato(r, { ...ultimo, azioni })]
    if (r.puoMandare && s.pronta) carte.push(cartaManda(r, async messaggio => { const x = await chiedi('/api/squadra/manda', { messaggio }); ultimo = { esito: x.esito, tono: x.mandato ? 'bene' : 'male' }; await disegna() }))
    if (r.puoScegliere && !s.fissa) carte.push(cartaCartella(r, async percorso => { await chiedi('/api/squadra/cartella', { percorso }); ultimo = { esito: 'Cartella scelta.', tono: 'bene' }; await disegna() }, async esito => { ultimo = { esito, tono: 'bene' }; await disegna() }))
    carte.push(cartaRuoli(r.ruoli))
    g.replaceChildren(...carte)
    titoloAttivita.hidden = false
    persone.replaceChildren(...(r.attivita.length ? r.attivita.map(cartaPersona) : [carta('Ancora niente', vuoto(s.configurata ? 'Nessun invio nella cartella della squadra.' : 'Quando c\'è la cartella della squadra, qui si vede chi ha mandato cosa.'))]))
  }
  await disegna()
}
