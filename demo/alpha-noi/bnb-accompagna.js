// Mirion per B&B: la guida dei primi giorni (Marco, 3-12-2026: «l'obiettivo è guidarla il più possibile perché poi funzioni da sola»).
// Finita l'installazione («Prima di cominciare» e «Per partire»), per 14 giorni in cima a Prenotazioni c'è «Mirion ti accompagna»:
// non una lista da leggere, ma il prossimo passo quando succede qualcosa di vero (la prima prenotazione arrivata da sola, il primo
// messaggio da mandare, il primo ospite partito, un calendario che non si legge). Ogni consiglio compare una volta e sparisce quando
// l'host l'ha fatto, o quando preme «Capito».
// Accanto c'è «Il tuo primo ospite»: la prima prenotazione seguita passo per passo, dal link del modulo alla schedina caricata su
// Alloggiati Web, fino alle istruzioni e alla recensione. Resta finché il primo ospite non ha fatto tutto il giro, anche dopo i 14 giorni.
// In DATI.bnb.accompagna: { visti: { <id consiglio>: data }, chiuso: data, primo: 'fatto' | data in cui l'host l'ha nascosto }.
// Qui i conti (si provano in alpha/prova/bnb-accompagna.prova.mjs) e il disegno; le azioni le passa bnb.js (apri).

import { daMandare, TIPI, LINGUE } from './bnb-messaggi.js?v=mx8s2cbz'

export const GIORNI_GUIDA = 14
const piu = (iso, n) => { const d = new Date(iso + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10) }
const tra = (a, b) => Math.round((Date.parse(b + 'T12:00:00Z') - Date.parse(a + 'T12:00:00Z')) / 86400_000)
const vera = a => a?.arrivo && a?.partenza && a.tipo !== 'blocco' && a.stato !== 'cancellata'
const FONTI = { airbnb: 'Airbnb', booking: 'Booking', vrbo: 'Vrbo', smoobu: 'Smoobu', google: 'Google' }
const giorno = iso => new Date(iso + 'T12:00:00Z').toLocaleDateString('it-IT', { day: 'numeric', month: 'long', timeZone: 'UTC' })
const nome = a => String(a?.ospiti?.[0]?.nome || a?.ospite || 'l\'ospite').replace(/^Famiglia\s+/i, '')

// il primo giorno della guida: quando l'host ha finito (o saltato) «Prima di cominciare», se no quando Mirion è stato acceso per lui
export function inizioGuida (DATI) {
  const avvio = DATI?.bnb?.avvio
  if (!avvio) return null
  const m = String(avvio.guidato ?? '').match(/\d{4}-\d{2}-\d{2}/) ?? String(avvio.iniziato ?? '').match(/\d{4}-\d{2}-\d{2}/)
  return m ? m[0] : null
}

// a che giorno della guida siamo (1 = il primo); null se la guida non c'è o è finita
export function giornoGuida (DATI, oggi) {
  const inizio = inizioGuida(DATI)
  if (!inizio || DATI?.bnb?.accompagna?.chiuso || DATI?.bnb?.avvio?.passo) return null
  const n = tra(inizio, oggi) + 1
  return n >= 1 && n <= GIORNI_GUIDA ? n : null
}

// ── «Il tuo primo ospite» ──
// La prenotazione da seguire: quella già cominciata (modulo mandato o dati arrivati), se no la prima che arriva nei prossimi 14 giorni.
// Niente, se un ospite ha già fatto tutto il giro (schedina caricata) prima di questa guida o se l'host l'ha nascosta.
export function primoOspite (DATI, oggi) {
  const acc = DATI?.bnb?.accompagna ?? {}
  if (!DATI?.bnb?.avvio || acc.primo) return null
  const arrivi = (DATI?.raccolte?.arrivi ?? []).filter(vera)
  const cominciate = arrivi.filter(a => a.modulo?.mandato || a.ospiti?.length || a.schedina?.stato).sort((p, q) => p.arrivo.localeCompare(q.arrivo))
  // il giro è finito quando la recensione è partita (o non serve) o sono passati 5 giorni dalla partenza: allora la guida si chiude da sola
  const finito = a => a.schedina?.stato === 'caricata' && (a.messaggi?.recensione || a.partenza < piu(oggi, -5))
  if (cominciate.some(finito)) return null
  const a = cominciate.find(a => a.partenza >= piu(oggi, -5)) ??
    arrivi.filter(a => a.arrivo >= oggi && a.arrivo <= piu(oggi, 14)).sort((p, q) => p.arrivo.localeCompare(q.arrivo))[0]
  if (!a) return null
  const caricata = a.schedina?.stato === 'caricata'
  const dati = Boolean(a.ospiti?.length) || ['pronta', 'caricata'].includes(a.schedina?.stato)
  const tre = piu(a.arrivo, -3)
  const passi = [
    { id: 'modulo', fatto: Boolean(a.modulo?.mandato) || dati, titolo: `Manda a ${nome(a)} il link del modulo`, testo: oggi < tre ? `Dal ${giorno(tre)}, 3 giorni prima dell'arrivo (anche prima, se vuoi). Apri la sua schedina, «Prendi il link», «Manda con WhatsApp».` : 'Apri la sua schedina, premi «Prendi il link» e poi «Manda con WhatsApp»: l\'ospite scrive da solo nome, nascita e documento.', azione: 'schedina' },
    { id: 'dati', fatto: dati, titolo: 'Aspetta che compili il modulo', testo: 'Quando lo compila, i dati compaiono nella sua schedina. Se il giorno prima manca ancora, Mirion ti prepara il promemoria da mandargli.', azione: null },
    { id: 'file', fatto: ['pronta', 'caricata'].includes(a.schedina?.stato), titolo: 'Controlla i dati e prepara il file', testo: 'Guarda che nomi e documenti siano giusti, poi «Prepara il file»: è il file che chiede la Questura.', azione: 'schedina' },
    { id: 'caricata', fatto: caricata, titolo: 'Caricalo su Alloggiati Web', testo: `Entro 24 ore dall'arrivo, quindi entro il ${giorno(piu(a.arrivo, 1))}. Entri con il tuo accesso, «Invio file», scegli il file, salvi la ricevuta. Poi in Mirion «L'ho caricata».`, azione: 'schedina' },
    { id: 'istruzioni', fatto: Boolean(a.messaggi?.istruzioni), titolo: 'Mandagli le istruzioni per entrare', testo: `Il ${giorno(piu(a.arrivo, -1))} dalle 10 Mirion le prepara in «Messaggi agli ospiti», nella sua lingua: indirizzo, orari, chiavi, wifi.`, azione: 'istruzioni' },
    { id: 'recensione', fatto: Boolean(a.messaggi?.recensione), titolo: 'Chiedigli la recensione', testo: `Il ${giorno(piu(a.partenza, 1))} dalle 11 Mirion prepara il messaggio con il tuo link. Poi segna in Incassi quanto ha pagato.`, azione: 'recensione' }
  ]
  const prossimo = passi.find(p => !p.fatto)
  return { arrivo: a, passi, prossimo: prossimo?.id ?? null, fatti: passi.filter(p => p.fatto).length }
}

// ── «Mirion ti accompagna»: i consigli di oggi ──
// Ognuno: { id, icona, titolo, testo, azione: { testo, dove, id? }, una: true se si spunta con «Capito» }. Al massimo 3, i più utili prima.
export function consigli (DATI, oggi, ora = 12) {
  const n = giornoGuida(DATI, oggi)
  if (!n) return []
  const visti = DATI?.bnb?.accompagna?.visti ?? {}
  const alloggi = DATI?.raccolte?.alloggi ?? []
  const arrivi = (DATI?.raccolte?.arrivi ?? []).filter(vera)
  const primo = primoOspite(DATI, oggi)
  const fuori = []
  const metti = c => { if (!visti[c.id]) fuori.push(c) }

  // un calendario che non si legge: va prima di tutto, finché non si sistema (non si spunta)
  for (const al of alloggi) for (const c of al.ical ?? []) if (c.errore) fuori.push({ id: 'errore-' + al.id + '-' + c.fonte, icona: 'warning', urgente: true, titolo: `Il calendario di ${FONTI[c.fonte] ?? 'un portale'} di ${al.nome} non si legge`, testo: 'Succede quando il portale cambia il link. Ricopialo dal portale (in «Dove trovo il link?» c\'è come) e incollalo di nuovo: quello vecchio toglilo.', azione: { testo: 'Apri l\'alloggio', dove: 'alloggio', id: al.id } })

  // la prima prenotazione arrivata da sola da un portale
  const daPortale = arrivi.filter(a => a.fonte && a.fonte !== 'mano').sort((p, q) => String(p.creato ?? '').localeCompare(String(q.creato ?? '')))
  if (daPortale.length) {
    const a = daPortale[0]
    metti({ id: 'prima-prenotazione', icona: 'calendar-dots', una: true, titolo: `Le prenotazioni arrivano da sole: ${daPortale.length === 1 ? `c'è quella di ${nome(a)} da ${FONTI[a.fonte] ?? 'un portale'}` : `ne ho lette ${daPortale.length}`}`, testo: 'Non serve più guardare Airbnb e Booking uno per uno: ogni volta che apri Mirion, se è passata mezz\'ora, li rileggo io. Se due prenotazioni si accavallano te lo dico qui in rosso.' })
  } else if (alloggi.some(al => al.ical?.length) && n >= 2) {
    metti({ id: 'nessuna-prenotazione', icona: 'calendar-dots', una: true, titolo: 'I calendari sono collegati, aspetto la prima prenotazione', testo: 'Appena qualcuno prenota su un portale, la vedi qui senza fare niente. Per provare, puoi scrivere a mano una prenotazione diretta.' })
  }

  // il primo messaggio di ogni tipo: spiegato la prima volta, poi non serve più
  const giaMandati = tipo => arrivi.some(a => a.messaggi?.[tipo] && a.messaggi[tipo] !== 'saltato')
  const SPIEGA = {
    benvenuto: 'è già scritto nella sua lingua. Aprilo, premi «Manda con WhatsApp» (o «Copia» e incollalo nella chat di Airbnb o Booking), poi «L\'ho mandato».',
    istruzioni: 'domani arriva: Mirion ha messo insieme indirizzo, orari, come si entra e wifi. Mandalo oggi, così non ti chiama per strada.',
    recensione: 'è partito: è il momento migliore per chiedere una recensione, con il tuo link già dentro.'
  }
  for (const v of daMandare(DATI, oggi, ora)) {
    if (!SPIEGA[v.tipo] || giaMandati(v.tipo) || fuori.some(c => c.id === 'primo-' + v.tipo)) continue
    if (primo && primo.arrivo.id === v.arrivo.id && v.tipo !== 'benvenuto') continue // lo segue già «Il tuo primo ospite»
    metti({ id: 'primo-' + v.tipo, icona: 'paper-plane-tilt', titolo: `Il primo messaggio di ${TIPI[v.tipo].nome.toLowerCase()} a ${nome(v.arrivo)}`, testo: `${nome(v.arrivo)} (${LINGUE[v.lingua]}): ${SPIEGA[v.tipo]}`, azione: { testo: 'Aprilo', dove: 'messaggio', id: v.id } })
  }

  // il primo ospite partito: gli incassi e la tassa
  const partiti = arrivi.filter(a => a.partenza < oggi && a.partenza >= piu(oggi, -14)).sort((p, q) => p.partenza.localeCompare(q.partenza))
  if (partiti.length && !arrivi.some(a => a.incassi?.length)) {
    metti({ id: 'primo-incasso', icona: 'check-circle', una: true, titolo: `${nome(partiti[0])} è partito: segna quanto ha pagato`, testo: 'In Incassi scrivi l\'importo e come ha pagato: Mirion calcola la tassa di soggiorno, fa la ricevuta e a fine mese ti dà il riepilogo per il Comune.', azione: { testo: 'Vai a Incassi', dove: 'incassi' } })
  }

  // il telefono: Mirion sul telefono come un'app (dal terzo giorno)
  if (n >= 3) metti({ id: 'telefono', icona: 'device-mobile', una: true, titolo: 'Mettilo sul telefono come un\'app', testo: 'Apri questo stesso indirizzo dal telefono: su Android «Installa app», su iPhone Condividi → «Aggiungi a Home». Così i messaggi agli ospiti li mandi da lì, con WhatsApp.' })

  // l'ultimo giorno: com'è andata
  if (n >= GIORNI_GUIDA - 1) {
    const mandati = arrivi.reduce((s, a) => s + Object.values(a.messaggi ?? {}).filter(v => v && v !== 'saltato').length, 0)
    const caricate = arrivi.filter(a => a.schedina?.stato === 'caricata').length
    metti({ id: 'fine', icona: 'sparkle', una: true, titolo: 'Due settimane con Mirion: da qui va da solo', testo: `${arrivi.length} ${arrivi.length === 1 ? 'prenotazione' : 'prenotazioni'} in un calendario solo, ${mandati} ${mandati === 1 ? 'messaggio mandato' : 'messaggi mandati'}, ${caricate} ${caricate === 1 ? 'schedina caricata' : 'schedine caricate'}. Da domani questo riquadro sparisce: Mirion ti mette davanti le cose quando servono. Per qualsiasi dubbio, «Fai entrare Marco» in Impostazioni.` })
  }

  return fuori.sort((p, q) => (q.urgente ? 1 : 0) - (p.urgente ? 1 : 0)).slice(0, 3)
}

// ── il disegno ──
// x: gli attrezzi di bnb.js; apri: { schedina(id), messaggio(id), alloggio(id), incassi() }
export function riquadriGuida (x, apri) {
  const { el, ic, DATI, oggiISO, dataBella } = x
  if (!x.titolare && !x.assist) return null
  const oggi = oggiISO()
  const ora = new Date().getHours()
  const n = giornoGuida(DATI, oggi)
  const lista = consigli(DATI, oggi, ora)
  const primo = primoOspite(DATI, oggi)
  const scrivi = fn => x.cambia(d => { d.bnb ??= {}; d.bnb.accompagna ??= {}; fn(d.bnb.accompagna) })
  const vai = az => az && (az.dove === 'incassi' ? apri.incassi() : apri[az.dove]?.(az.id))
  const fuori = []

  if (primo) {
    const a = primo.arrivo
    const tutto = !primo.prossimo
    const versoMsg = tipo => daMandare(DATI, oggi, ora).find(v => v.arrivo.id === a.id && v.tipo === tipo)
    fuori.push(el('div', { class: 'bnb-avvio bnb-guida' },
      el('div', { class: 'bnb-avvio-cima' },
        el('div', {}, el('b', { testo: tutto ? `${nome(a)} ha fatto tutto il giro` : `Il tuo primo ospite: ${a.ospite}` }),
          el('small', { testo: tutto ? 'Da adesso con ogni ospite è così: Mirion ti mette davanti il passo giusto al momento giusto.' : `${a.alloggio} · arriva ${dataBella(a.arrivo)} · ${primo.fatti} passi su ${primo.passi.length}. Ti accompagno io, un passo alla volta.` })),
        x.assist ? null : el('button', { class: 'quieto', type: 'button', onclick: () => scrivi(acc => { acc.primo = tutto ? 'fatto' : new Date().toISOString() }) }, ic(tutto ? 'check' : 'x'), tutto ? 'Chiudi' : 'Lo so già fare')),
      el('div', { class: 'barretta' }, el('i', { style: { width: Math.round(primo.fatti / primo.passi.length * 100) + '%' } })),
      el('ol', { class: 'bnb-avvio-passi' }, primo.passi.map(p => {
        const adesso = p.id === primo.prossimo
        const msg = ['istruzioni', 'recensione'].includes(p.azione) ? versoMsg(p.azione) : null
        const bottone = !adesso || x.assist ? null
          : p.azione === 'schedina' ? el('button', { class: 'bot', type: 'button', onclick: () => apri.schedina(a.id) }, ic('arrow-right'), 'Apri la schedina')
            : msg ? el('button', { class: 'bot', type: 'button', onclick: () => apri.messaggio(msg.id) }, ic('arrow-right'), 'Apri il messaggio') : null
        return el('li', { class: (p.fatto ? 'fatto' : '') + (adesso ? ' adesso' : '') },
          el('span', { class: 'bnb-avvio-segno' }, p.fatto ? ic('check') : null),
          el('div', { class: 'testo' }, el('b', { testo: p.titolo }), p.fatto || !adesso ? null : el('small', { testo: p.testo })),
          bottone ? el('div', { class: 'azioni' }, bottone) : null)
      }))))
  }

  if (n) {
    fuori.push(el('div', { class: 'bnb-guida-consigli' },
      el('div', { class: 'bnb-guida-cima' },
        el('span', { class: 'sopra', testo: `Mirion ti accompagna · giorno ${n} di ${GIORNI_GUIDA}` }),
        x.assist ? null : el('button', { class: 'quieto piccolo', type: 'button', onclick: () => scrivi(acc => { acc.chiuso = new Date().toISOString() }) }, 'Non mi serve più')),
      lista.length
        ? lista.map(c => el('div', { class: 'bnb-consiglio' + (c.urgente ? ' urgente' : '') },
          el('div', { class: 'icona-tonda' }, ic(c.icona)),
          el('div', { class: 'testo' }, el('b', { testo: c.titolo }), el('small', { testo: c.testo })),
          x.assist ? null : el('div', { class: 'azioni' },
            c.azione ? el('button', { class: 'bot', type: 'button', onclick: () => vai(c.azione) }, c.azione.testo, ic('arrow-right')) : null,
            c.una || (c.azione && !c.urgente) ? el('button', { class: 'quieto', type: 'button', onclick: () => scrivi(acc => { (acc.visti ??= {})[c.id] = new Date().toISOString() }) }, ic('check'), 'Capito') : null)))
        : el('p', { class: 'piccolo', testo: primo ? 'Per oggi basta il primo ospite qui sopra. Quando succede qualcosa di nuovo te lo dico qui.' : 'Per oggi niente di nuovo. Quando arriva una prenotazione, un messaggio da mandare o un ospite da registrare, te lo dico qui con il passo da fare.' })))
  }
  return fuori.length ? fuori : null
}
