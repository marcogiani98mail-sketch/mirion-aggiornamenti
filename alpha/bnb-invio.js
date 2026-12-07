// L'invio diretto ad Alloggiati Web, dentro «Schedine per la Questura» (Marco, 7-12-2026: «Va bene, facciamolo» e «Va benissimo» alla
// password chiesta ogni volta). Il server parla con la Polizia (server/alloggiati-ws.mjs, /bnb/alloggiati):
//   «Prova, senza mandare» → il metodo Test del servizio: controlla le righe e NON registra niente
//   «Manda alla Questura»  → Send: le schedine accettate diventano caricate e i documenti si cancellano
//   «Scarica la ricevuta»  → il PDF del portale di un giorno (dal giorno dopo, per 30 giorni), salvato anche nei File
// La password si scrive ogni volta: il browser può ricordarla (è un modulo vero, con utente e password), Mirion no.
let STATO = null // { utente, wskey, puoRicordare } dal server, chiesto la prima volta che si apre
let ESITI = null // l'ultimo esito, finché la pagina è aperta
let LAVORA = false

const ieri = () => { const d = new Date(); d.setDate(d.getDate() - 1); return d.toLocaleDateString('sv-SE') }
const giorniFa = n => { const d = new Date(); d.setDate(d.getDate() - n); return d.toLocaleDateString('sv-SE') }

export function pannelloInvio (x, conDati) {
  const { el, ic } = x
  if (!x.titolare) return null
  const apri = async e => {
    if (!e.target.open || STATO || x.prova) return
    try { STATO = await x.server('GET', '/bnb/alloggiati') } catch (err) { STATO = { utente: '', wskey: false, puoRicordare: false }; x.avviso(err.message, 'no') }
    x.disegna()
  }
  const campi = {}
  const casella = (nome, etichetta, attr) => el('label', { class: 'campo' }, el('span', { testo: etichetta }), campi[nome] = el('input', { class: 'casella', name: nome, ...attr }))
  const leggi = () => ({ utente: campi.username.value.trim(), password: campi.password.value, wskey: campi.wskey?.value.trim() || undefined, ricorda: campi.ricorda?.checked })
  const manda = async modo => {
    const c = leggi()
    if (!c.password) return x.avviso('Scrivi la password di Alloggiati Web.', 'no')
    if (modo === 'invio' && !await x.conferma({ titolo: conDati.length === 1 ? 'Mandare la schedina alla Questura?' : `Mandare ${conDati.length} prenotazioni alla Questura?`, testo: 'Le schedine giuste vengono registrate su Alloggiati Web e qui diventano caricate; i documenti degli ospiti si cancellano. Se vuoi, prima fai la prova: non manda niente.', si: 'Sì, manda' })) return
    LAVORA = true; x.disegna()
    try {
      await x.salvaOra()
      ESITI = await x.server('POST', '/bnb/alloggiati', { ids: conDati.map(a => a.id), modo, ...c })
      STATO = { ...STATO, utente: c.utente || STATO?.utente, wskey: c.ricorda === false ? false : (STATO?.wskey || (c.ricorda && Boolean(c.wskey))) }
      const giuste = ESITI.esiti.filter(e => e.ok).length
      if (modo === 'invio') await x.ricarica()
      if (!ESITI.esiti.length) return x.avviso('Niente è partito: alle schedine mancano dei codici. Premi «Prepara il file» per vedere quali e scriverli.', 'no')
      x.avviso(modo === 'invio'
        ? `Alloggiati Web ha registrato ${giuste} ${giuste === 1 ? 'prenotazione' : 'prenotazioni'} su ${ESITI.esiti.length}. La ricevuta si scarica da domani.`
        : `Prova fatta, niente è stato mandato: ${giuste} su ${ESITI.esiti.length} sono giuste.`, giuste === ESITI.esiti.length && giuste ? 'ok' : 'no')
    } catch (err) { x.avviso(err.message, 'no') } finally { LAVORA = false; x.disegna() }
  }
  const ricevuta = async () => {
    const c = leggi()
    if (!c.password) return x.avviso('Scrivi la password di Alloggiati Web.', 'no')
    LAVORA = true; x.disegna()
    try {
      const giorno = campi.giorno.value
      const r = await x.server('POST', '/bnb/alloggiati/ricevuta', { giorno, ...c })
      const byte = Uint8Array.from(atob(r.pdf), y => y.charCodeAt(0))
      const a = el('a', { href: URL.createObjectURL(new Blob([byte], { type: 'application/pdf' })), download: `ricevuta-alloggiati-${giorno}.pdf` })
      document.body.append(a); a.click(); a.remove()
      x.avviso(r.salvata ? `Ricevuta scaricata e salvata nei File (${r.salvata}). Va tenuta 5 anni.` : 'Ricevuta scaricata. Va tenuta 5 anni.', 'ok')
    } catch (err) { x.avviso(err.message, 'no') } finally { LAVORA = false; x.disegna() }
  }
  const nessuna = !conDati.length
  return el('details', { class: 'bnb-come', open: ESITI || STATO ? true : undefined, ontoggle: apri },
    el('summary', { testo: 'Manda da Mirion, senza caricare il file' }),
    el('p', { class: 'piccolo', testo: 'Mirion manda le schedine ad Alloggiati Web con il servizio della Polizia di Stato. Serve la WSKEY: la generi una volta sul portale (Profilo → Chiave Web Service). La password la scrivi ogni volta: Mirion non la tiene, il tuo browser può ricordarla.' }),
    x.prova ? el('p', { class: 'piccolo', testo: 'Nella prova l\'invio non parte: i dati e i codici sono finti.' }) : null,
    el('form', { class: 'bnb-invio', autocomplete: 'on', onsubmit: e => { e.preventDefault(); manda('prova') } },
      casella('username', 'Utente di Alloggiati Web', { autocomplete: 'username', value: STATO?.utente ?? '', placeholder: 'Per esempio XX002458', maxlength: 40 }),
      casella('password', 'Password', { type: 'password', autocomplete: 'current-password', maxlength: 200 }),
      STATO?.wskey ? el('p', { class: 'piccolo', testo: 'La WSKEY è ricordata, cifrata.' })
        : casella('wskey', 'WSKEY', { autocomplete: 'off', spellcheck: 'false', maxlength: 200, placeholder: 'Dal portale: Profilo → Chiave Web Service' }),
      STATO?.puoRicordare ? el('label', { class: 'riga', style: { gap: '8px', margin: '6px 0' } }, campi.ricorda = el('input', { type: 'checkbox', checked: true }), el('span', { testo: 'Ricorda utente e WSKEY (cifrati). La password mai.' })) : null,
      el('div', { class: 'riga' },
        el('button', { class: 'quieto', type: 'submit', disabled: LAVORA || nessuna || x.prova }, ic('check'), LAVORA ? 'Un momento…' : 'Prova, senza mandare'),
        el('button', { class: 'bot', type: 'button', disabled: LAVORA || nessuna || x.prova, onclick: () => manda('invio') }, ic('paper-plane-tilt'), conDati.length > 1 ? `Manda alla Questura (${conDati.length})` : 'Manda alla Questura')),
      nessuna ? el('p', { class: 'piccolo', testo: 'Quando un ospite ha compilato il modulo, qui si manda.' }) : null,
      ESITI ? el('div', { class: 'bnb-esiti', role: 'status' },
        el('b', { testo: ESITI.modo === 'invio' ? 'Com\'è andato l\'invio' : 'Com\'è andata la prova (niente mandato)' }),
        ESITI.esiti.map(e => el('p', { class: 'piccolo', testo: e.ok ? `✓ ${e.ospite}: giusta` : `✗ ${e.ospite}: ${e.errori.map(r => `riga ${r.riga}, ${r.testo}`).join('; ')}` })),
        ESITI.mancano?.length ? el('p', { class: 'piccolo', testo: `Fuori perché mancano dei codici: ${ESITI.mancano.map(m => m.ospite).join(', ')}. Prepara il file per vedere quali.` }) : null) : null,
      el('div', { class: 'riga', style: { marginTop: '10px', alignItems: 'flex-end' } },
        casella('giorno', 'La ricevuta del giorno', { type: 'date', value: ieri(), max: ieri(), min: giorniFa(30) }),
        el('button', { class: 'quieto', type: 'button', disabled: LAVORA || x.prova, onclick: ricevuta }, ic('download-simple'), 'Scarica la ricevuta'))))
}
