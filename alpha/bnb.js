// Mirion per B&B, affittacamere, case vacanza e Airbnb: la pagina «Prenotazioni» (Marco, 2-12-2026: il prodotto vero, pezzo 1).
// Mirion si mette sopra quello che l'host usa già: per ogni alloggio si incollano i link iCal di Airbnb, Booking (e degli altri portali);
// Mirion li legge (server: /bnb/sincronizza, alpha/server/bnb.mjs), mette tutto in un calendario solo, avvisa delle doppie prenotazioni
// e dà un link suo da incollare nei portali. Le prenotazioni scritte a mano restano come sono.
// La pagina riceve gli attrezzi di app.js (x): el, ic, testa, sez, vuoto, avviso, copia, dataBella, oggiISO, server, DATI, cambia,
// ricarica (rilegge i dati dal server), disegna, api (l'indirizzo del server), prova (true nella prova), tit (può cambiare).

import { METODI, BOLLO_SOPRA, mese as conti, istat, resocontoCsv, istatCsv, tassaDi, contiDi, chiaveComune, tondo, prossimaRicevuta } from './bnb-soldi.js'
import { LINGUE, TIPI, TESTI, daMandare, messaggio, mancaAlloggio, riepilogo } from './bnb-messaggi.js'
import { rifaiPrimiPassi } from './bnb-avvio.js'
import { riquadriGuida } from './bnb-accompagna.js'
import { FUORI, apri as apriFuori } from './pagine-fuori.js'
import { pannelloInvio } from './bnb-invio.js'
import { leggiEsportazione, abbina } from './bnb-importa.js'

const FONTE = { airbnb: ['Airbnb', 'airbnb'], booking: ['Booking', 'booking'], vrbo: ['Vrbo', 'vrbo'], smoobu: ['Smoobu', 'altro'], google: ['Google', 'altro'], altro: ['Altro', 'altro'], mano: ['Diretta', 'mano'] }
const nomeFonte = f => (FONTE[f] ?? FONTE.altro)[0]
const GIORNI = 14
const AUTOMATICO = 30 * 60_000 // aprendo la pagina, se l'ultima lettura è più vecchia di mezz'ora Mirion rilegge da solo
const piu = (iso, n) => { const d = new Date(iso + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10) }
const notti = (a, p) => Math.round((Date.parse(p + 'T12:00:00Z') - Date.parse(a + 'T12:00:00Z')) / 86400_000)
const fonteDaUrl = u => { try { const h = new URL(u).hostname; return /airbnb\./.test(h) ? 'airbnb' : /booking\.com$/.test(h) ? 'booking' : /(vrbo|homeaway)\./.test(h) ? 'vrbo' : /smoobu\.com$/.test(h) ? 'smoobu' : 'altro' } catch { return 'altro' } }
const fa = iso => { if (!iso) return 'mai'; const m = Math.round((Date.now() - Date.parse(iso)) / 60_000); return m < 1 ? 'adesso' : m < 60 ? `${m} min fa` : m < 1440 ? `${Math.round(m / 60)} ore fa` : new Date(iso).toLocaleDateString('it-IT', { day: 'numeric', month: 'short' }) }

let ULTIMO = null // il resoconto dell'ultima lettura, finché la pagina è aperta
let LEGGE = false
let LINK = {} // i link del calendario di Mirion già chiesti, per alloggio
let LINK_PUL = {} // i link del calendario per la ditta delle pulizie, per alloggio
let APERTO = null // l'alloggio aperto in «I tuoi alloggi»
let SCHEDA = null // la prenotazione aperta in «Schedine per la Questura»
let LINK_OSP = {} // i link del modulo per l'ospite già chiesti, per prenotazione
let MANCANO = null // i codici che mancavano all'ultimo «Prepara il file»
let MANCANO_DA = 'schedine' // per quale file mancano: «schedine» (Alloggiati Web) o «ross» (ISTAT del Piemonte)
let ROSS = null // l'esito dell'ultimo file per Ross1000
let PREPARA = false
let MSG = null // il messaggio aperto in «Messaggi agli ospiti»
let MSG_LINGUA = {} // la lingua scelta a mano per un messaggio, finché la pagina è aperta
let TESTO_TIPO = 'benvenuto', TESTO_LINGUA = 'it' // il testo aperto in «I tuoi testi»

export const vedePrenotazioni = (DATI, ruolo) => DATI?.cervello?.settore === 'bnb' && ruolo !== 'collaboratore'

export async function leggiCalendari (x, { muto = false } = {}) {
  if (LEGGE) return
  LEGGE = true; x.disegna()
  try {
    await x.salvaOra()
    const r = await x.server('POST', '/bnb/sincronizza')
    ULTIMO = { ...r, quando: new Date().toISOString() }
    await x.ricarica()
    if (!muto || r.nuove.length || r.cancellate.length || r.doppie.length) x.avviso(r.calendari ? `Letti ${r.calendari} calendari: ${r.nuove.length} prenotazioni nuove${r.cancellate.length ? `, ${r.cancellate.length} cancellate` : ''}.` : 'Nessun calendario collegato: incolla i link negli alloggi qui sotto.')
  } catch (e) { if (!muto) x.avviso(e.message, 'no') } finally { LEGGE = false; x.disegna() }
}

export function pPrenotazioni (x) {
  const { el, ic, testa, sez, vuoto, DATI, dataBella, oggiISO, tit } = x
  const oggi = oggiISO()
  const alloggi = DATI.raccolte?.alloggi ?? []
  const tutte = (DATI.raccolte?.arrivi ?? []).filter(a => a?.arrivo && a?.partenza)
  const vive = tutte.filter(a => a.stato !== 'cancellata' && a.partenza >= oggi)
  const doppie = DATI.bnb?.doppie ?? []
  const quando = DATI.bnb?.sincronizzato
  const collegati = alloggi.reduce((s, a) => s + (a.ical?.length ?? 0), 0)
  if (tit && !x.assist && !alloggi.length && !DATI.bnb?.pronto) setTimeout(() => { const nuovoId = Date.now().toString(36); x.cambia(d => { d.raccolte ??= {}; (d.raccolte.alloggi ??= []).push({ id: nuovoId, nome: 'Alloggio 1', posti: 2, ical: [], creato: new Date().toISOString() }); (d.bnb ??= {}).pronto = true }); APERTO = nuovoId; x.disegna() }, 0)
  if (collegati && !LEGGE && !x.assist && (!quando || Date.now() - Date.parse(quando) > AUTOMATICO)) setTimeout(() => leggiCalendari(x, { muto: true }), 0)

  const perId = Object.fromEntries(tutte.map(a => [a.id, a]))
  const fine = piu(oggi, GIORNI)
  const notteOccupata = vive.filter(a => a.tipo !== 'blocco' && a.arrivo < fine).reduce((s, a) => s + notti(a.arrivo < oggi ? oggi : a.arrivo, a.partenza > fine ? fine : a.partenza), 0)
  const occ = alloggi.length ? Math.round(notteOccupata / (alloggi.length * GIORNI) * 100) : 0

  // ── il planning: una riga per alloggio, una colonna per giorno ──
  const giorni = Array.from({ length: GIORNI }, (_, i) => piu(oggi, i))
  const planning = el('div', { class: 'bnb-planning', role: 'table', 'aria-label': 'Le prenotazioni dei prossimi 14 giorni', style: { '--giorni': GIORNI } },
    el('div', { class: 'bnb-riga bnb-testata', role: 'row' }, el('div', { class: 'bnb-nome', role: 'columnheader' }, 'Alloggio'),
      giorni.map(g => el('div', { class: 'bnb-giorno' + (g === oggi ? ' oggi' : '') + ([0, 6].includes(new Date(g + 'T12:00').getDay()) ? ' festa' : ''), role: 'columnheader' }, el('small', { testo: new Date(g + 'T12:00').toLocaleDateString('it-IT', { weekday: 'short' }).slice(0, 3) }), el('b', { testo: String(Number(g.slice(8))) })))),
    alloggi.map(al => {
      const sue = vive.filter(a => a.alloggio === al.nome && a.arrivo < fine && a.partenza > oggi).sort((p, q) => (p.tipo === 'blocco' ? 0 : 1) - (q.tipo === 'blocco' ? 0 : 1)) // le chiusure sotto
      const doppia = new Set(doppie.filter(d => d.alloggio === al.nome).flatMap(d => [d.a, d.b]))
      return el('div', { class: 'bnb-riga', role: 'row' },
        el('div', { class: 'bnb-nome', role: 'rowheader' }, el('b', { testo: al.nome }), el('small', { testo: al.ical?.length ? al.ical.map(c => nomeFonte(c.fonte)).join(' · ') : 'nessun calendario' })),
        el('div', { class: 'bnb-strada' }, giorni.map(g => el('div', { class: 'bnb-cella' + (g === oggi ? ' oggi' : '') })),
          sue.map(a => {
            const da = Math.max(0, notti(oggi, a.arrivo)), a2 = Math.min(GIORNI, notti(oggi, a.partenza))
            const f = a.tipo === 'blocco' ? 'blocco' : (FONTE[a.fonte] ?? FONTE.mano)[1]
            // la barra va da metà del giorno d'arrivo a metà di quello di partenza, come nei portali
            return el('div', { class: `bnb-barra f-${f}${doppia.has(a.id) ? ' doppia' : ''}${a.arrivo < oggi ? ' prima' : ''}`, title: `${a.ospite} · ${dataBella(a.arrivo)} → ${dataBella(a.partenza)} · ${a.tipo === 'blocco' ? 'chiuso' : nomeFonte(a.fonte ?? 'mano')}`, style: { '--da': da + (a.arrivo < oggi ? 0 : .5), '--a': a2 + (a.partenza > fine ? 0 : .5) } },
              el('span', { testo: a.tipo === 'blocco' ? 'Chiuso' : a.ospite }))
          })))
    }))

  // ── arrivi e partenze dei prossimi giorni ──
  const sette = piu(oggi, 7)
  const movimenti = [
    ...vive.filter(a => a.tipo !== 'blocco' && a.arrivo >= oggi && a.arrivo < sette).map(a => ({ g: a.arrivo, v: 'arrivo', a })),
    ...vive.filter(a => a.tipo !== 'blocco' && a.partenza >= oggi && a.partenza < sette).map(a => ({ g: a.partenza, v: 'partenza', a }))
  ].sort((p, q) => p.g.localeCompare(q.g) || (p.v === 'partenza' ? -1 : 1))

  const resoconto = ULTIMO && (ULTIMO.nuove.length || ULTIMO.cambiate.length || ULTIMO.cancellate.length || ULTIMO.errori.length)
    ? el('details', { class: 'bnb-resoconto', open: ULTIMO.errori.length || (ULTIMO.nuove.length + ULTIMO.cambiate.length + ULTIMO.cancellate.length) <= 3 },
      el('summary', { testo: ['Dall\'ultima lettura:', ULTIMO.nuove.length ? `${ULTIMO.nuove.length} ${ULTIMO.nuove.length === 1 ? 'nuova' : 'nuove'}` : null, ULTIMO.cambiate.length ? `${ULTIMO.cambiate.length} ${ULTIMO.cambiate.length === 1 ? 'cambiata' : 'cambiate'}` : null, ULTIMO.cancellate.length ? `${ULTIMO.cancellate.length} ${ULTIMO.cancellate.length === 1 ? 'cancellata' : 'cancellate'}` : null, ULTIMO.errori.length ? `${ULTIMO.errori.length} da guardare` : null].filter(Boolean).join(' ') }),
      ULTIMO.nuove.map(a => riga(x, 'plus', `Nuova: ${a.ospite}`, `${a.alloggio} · ${dataBella(a.arrivo)} → ${dataBella(a.partenza)} · ${nomeFonte(a.fonte)}`, 'ok', 'Nuova')),
      ULTIMO.cambiate.map(a => riga(x, 'pencil-simple', `Date cambiate: ${a.ospite}`, `${a.alloggio} · ora ${dataBella(a.arrivo)} → ${dataBella(a.partenza)}`, 'att', 'Cambiata')),
      ULTIMO.cancellate.map(a => riga(x, 'x', `Cancellata: ${a.ospite}`, `${a.alloggio} · era ${dataBella(a.arrivo)} → ${dataBella(a.partenza)} · ${nomeFonte(a.fonte)}`, 'no', 'Cancellata')),
      ULTIMO.errori.filter(e => alloggi.some(al => al.nome === e.alloggio)).map(e => riga(x, 'warning', `${e.alloggio}: il calendario di ${nomeFonte(e.fonte)} non si legge`, e.errore, 'no', 'Da guardare')))
    : null

  return [
    testa('Prenotazioni', `Tutti i portali in un calendario solo · letto ${fa(quando)}`,
      x.assist ? null : el('button', { class: 'quieto', type: 'button', disabled: LEGGE || !collegati, onclick: () => leggiCalendari(x) }, ic('arrows-clockwise'), LEGGE ? 'Leggo i calendari…' : 'Aggiorna adesso')),
    avvioGuidato(x),
    riquadriGuida(x, apriDa(x)),
    doppie.map(d => {
      const a = perId[d.a], b = perId[d.b]
      return el('div', { class: 'bnb-doppia', role: 'alert' }, el('div', { class: 'icona-tonda' }, ic('warning')),
        el('div', {}, el('b', { testo: `Doppia prenotazione: ${d.alloggio}, ${notti(d.dal, d.al) > 1 ? `dal ${dataBella(d.dal)} al ${dataBella(d.al)}` : `la notte del ${dataBella(d.dal)}`}` }),
          el('small', { testo: `${a ? `${a.ospite} (${nomeFonte(a.fonte ?? 'mano')})` : '?'} e ${b ? `${b.ospite} (${nomeFonte(b.fonte ?? 'mano')})` : '?'} si accavallano. Sposta uno dei due in un altro alloggio o chiedi al portale di annullare, prima che arrivino.` })))
    }),
    el('div', { class: 'bnb-numeri' },
      numero(x, vive.filter(a => a.tipo !== 'blocco' && a.arrivo === oggi).length, 'Arrivi oggi', 'arrow-right'),
      numero(x, vive.filter(a => a.tipo !== 'blocco' && a.partenza === oggi).length, 'Partenze oggi', 'arrow-left'),
      numero(x, occ + '%', 'Occupato nei prossimi 14 giorni', 'calendar-dots'),
      numero(x, doppie.length, 'Doppie prenotazioni', 'warning', doppie.length > 0)),
    resoconto,
    alloggi.length ? el('div', { class: 'bnb-scorre' }, planning) : vuoto('Aggiungi il primo alloggio qui sotto: poi incolla i link dei calendari di Airbnb e Booking.'),
    el('div', { class: 'bnb-legenda' }, [['airbnb', 'Airbnb'], ['booking', 'Booking'], ['vrbo', 'Vrbo'], ['mano', 'Dirette e a mano'], ['altro', 'Altri calendari'], ['blocco', 'Chiuso']].map(([k, t]) => el('span', {}, el('i', { class: 'f-' + k }), t))),
    sezMessaggi(x, oggi),
    sezSchedine(x, oggi, tutte),
    sez('I prossimi 7 giorni', movimenti.length
      ? movimenti.map(({ g, v, a }) => riga(x, v === 'arrivo' ? 'arrow-right' : 'arrow-left', `${dataBella(g)} · ${v === 'arrivo' ? 'arriva' : 'parte'} ${a.ospite}`, `${a.alloggio} · ${notti(a.arrivo, a.partenza) === 1 ? '1 notte' : notti(a.arrivo, a.partenza) + ' notti'} · ${nomeFonte(a.fonte ?? 'mano')}${a.persone ? ` · ${a.persone} persone` : ''}`, v === 'arrivo' ? 'ok' : 'att', v === 'arrivo' ? 'Arrivo' : 'Partenza'))
      : vuoto('Nessun arrivo né partenza nei prossimi 7 giorni.')),
    sez('I tuoi alloggi e i loro calendari', alloggi.map(al => schedaAlloggio(x, al)), tit ? daiLink(x, alloggi) : null,
      tit ? el('button', { class: 'quieto', type: 'button', onclick: () => { const nome = `Alloggio ${alloggi.length + 1}`; x.cambia(d => { d.raccolte ??= {}; (d.raccolte.alloggi ??= []).push({ id: Date.now().toString(36), nome, posti: 2, ical: [], creato: new Date().toISOString() }) }); APERTO = null } }, ic('plus'), 'Aggiungi un alloggio') : null)
  ]
}

// le azioni della guida dei primi giorni (bnb-accompagna.js): aprono la schedina, il messaggio o l'alloggio qui sotto e ci portano lì
const scorri = id => setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 60)
const apriDa = x => ({
  schedina: id => { SCHEDA = id; x.disegna(); scorri('schedina-' + id) },
  messaggio: id => { MSG = id; const v = daMandare(x.DATI, x.oggiISO(), new Date().getHours()).find(y => y.id === id); if (v && ['schedina', 'promemoria'].includes(v.tipo) && !LINK_OSP[v.arrivo.id]) chiediLink(x, v.arrivo); x.disegna(); scorri('msg-' + id) },
  alloggio: id => { APERTO = id; x.disegna(); scorri('alloggio-' + id) },
  incassi: () => { location.hash = 'incassi' }
})

const numero = (x, n, t, i, attenzione = false) => x.el('div', { class: 'bnb-numero' + (attenzione ? ' attenzione' : '') }, x.ic(i), x.el('b', { testo: String(n) }), x.el('span', { testo: t }))
const riga = (x, i, t, s, colore, pill) => x.el('div', { class: 'voce-riga' }, x.el('div', { class: 'icona-tonda' }, x.ic(i)), x.el('div', { class: 'testo' }, x.el('b', { testo: t }), x.el('small', { testo: s })), pill ? x.el('span', { class: 'etichetta ' + colore, testo: pill }) : null)

function schedaAlloggio (x, al) {
  const { el, ic, tit } = x
  const aperto = APERTO === al.id
  const cambiaAl = fn => x.cambia(d => { const a = d.raccolte.alloggi.find(y => y.id === al.id); if (a) fn(a) })
  const scrivi = (k, v) => { const a = x.DATI.raccolte.alloggi.find(y => y.id === al.id); if (a) { a[k] = v; clearTimeout(scrivi.t); scrivi.t = setTimeout(x.salva, 400) } }
  const casella = (k, t, attr = {}) => el('label', { class: 'campo' }, el('span', { testo: t }), el('input', { class: 'casella', value: al[k] ?? '', disabled: !tit, oninput: e => scrivi(k, attr.numero ? Number(e.target.value) || null : e.target.value), ...attr }))
  const nuovo = el('input', { class: 'casella', placeholder: 'Incolla il link iCal (https://…)', 'aria-label': 'Link del calendario', inputmode: 'url' })
  const aggiungi = () => {
    const u = nuovo.value.trim()
    if (!/^https:\/\/[^\s]+\.[^\s]+/.test(u)) return x.avviso('Il link deve iniziare con https:// (lo copi dal portale, vedi sotto come).', 'no')
    if ((al.ical ?? []).some(c => c.url === u)) return x.avviso('Questo link c\'è già.', 'no')
    cambiaAl(a => { (a.ical ??= []).push({ fonte: fonteDaUrl(u), url: u, aggiunto: new Date().toISOString() }) })
    setTimeout(() => leggiCalendari(x), 0)
  }
  const link = LINK[al.id]
  const indirizzo = link ? (x.api ?? '') + link : null
  return el('div', { class: 'bnb-alloggio' + (aperto ? ' aperto' : ''), id: 'alloggio-' + al.id },
    el('button', { class: 'bnb-alloggio-cima', type: 'button', 'aria-expanded': String(aperto), onclick: () => { APERTO = aperto ? null : al.id; x.disegna() } },
      el('div', { class: 'icona-tonda' }, ic('letto')),
      el('div', { class: 'testo' }, el('b', { testo: al.nome }), el('small', { testo: [al.posti ? `${al.posti} posti` : null, al.comune, al.cin ? 'CIN ' + al.cin : 'CIN da scrivere', `${al.ical?.length ?? 0} calendari`].filter(Boolean).join(' · ') })),
      (al.ical ?? []).some(c => c.errore) ? el('span', { class: 'etichetta no', testo: 'Da guardare' }) : null,
      ic(aperto ? 'caret-up' : 'caret-down')),
    aperto ? el('div', { class: 'bnb-alloggio-corpo' },
      el('div', { class: 'bnb-campi' }, casella('nome', 'Nome'), casella('posti', 'Posti letto', { inputmode: 'numeric', numero: true }), casella('comune', 'Comune'), casella('indirizzo', 'Indirizzo'),
        casella('cin', 'CIN (codice identificativo nazionale)', { placeholder: 'Es. IT001272C2XXXXXXXX', maxlength: 30 }),
        casella('idAlloggiati', 'ID appartamento su Alloggiati Web (solo se usi «Gestione appartamenti»)', { placeholder: 'Dall\'elenco appartamenti del portale', maxlength: 6 })),
      el('label', { class: 'campo' }, el('span', { testo: 'Descrizione (due righe: cosa c\'è, per chi è, cosa c\'è vicino)' }),
        el('textarea', { class: 'casella', rows: 3, maxlength: 600, disabled: !tit, testo: al.descrizione ?? '', placeholder: 'Es. Bilocale al primo piano con balcone, per due persone; a 5 minuti a piedi dal centro e dalla stazione.', oninput: e => scrivi('descrizione', e.target.value) })),
      el('span', { class: 'sopra', testo: 'Per i messaggi agli ospiti' }),
      el('p', { class: 'piccolo', testo: 'Le scrivi una volta: Mirion le mette nei messaggi. Una parte lasciata vuota non compare. La password del wifi e il modo di entrare vanno solo nelle istruzioni del giorno prima.' }),
      el('div', { class: 'bnb-campi' },
        casella('oraCheckin', 'Orario di arrivo', { placeholder: 'Es. 15:00–20:00' }), casella('oraCheckout', 'Orario di partenza', { placeholder: 'Es. entro le 10:00' }),
        casella('chiavi', 'Come si entra', { placeholder: 'Es. cassetta a destra del portone, codice 4821' }), casella('telefono', 'Il tuo telefono per le urgenze', { inputmode: 'tel' }),
        casella('wifi', 'Nome del wifi'), casella('wifiPassword', 'Password del wifi'),
        casella('parcheggio', 'Parcheggio', { placeholder: 'Es. gratuito in Piazza Ottinetti' }), casella('mappa', 'Link della mappa (se vuoto, lo fa Mirion dall\'indirizzo)', { inputmode: 'url' }),
        casella('recensione', 'Link per la recensione (Google o il portale)', { inputmode: 'url' })),
      el('span', { class: 'sopra', testo: 'I calendari dei portali' }),
      (al.ical ?? []).length ? al.ical.map((c, i) => el('div', { class: 'voce-riga' }, el('div', { class: 'icona-tonda' }, ic('calendar-dots')),
        el('div', { class: 'testo' }, el('b', { testo: nomeFonte(c.fonte) }), el('small', { testo: c.errore ? 'Non si legge: ' + c.errore : `letto ${fa(c.letto)} · ${(() => { try { return new URL(c.url).hostname } catch { return '' } })()}` })),
        c.errore ? el('span', { class: 'etichetta no', testo: 'Errore' }) : el('span', { class: 'etichetta ok', testo: 'Collegato' }),
        tit ? el('button', { class: 'quieto pericolo', type: 'button', 'aria-label': 'Togli questo calendario', onclick: async () => { if (await x.conferma({ titolo: `Togliere il calendario di ${nomeFonte(c.fonte)}?`, testo: 'Le prenotazioni già lette restano. Da adesso Mirion non lo legge più.', si: 'Togli', pericolo: true })) cambiaAl(a => { a.ical.splice(i, 1) }) } }, ic('trash')) : null))
        : el('p', { class: 'piccolo', testo: 'Nessun calendario ancora: incolla qui il link iCal di Airbnb, di Booking o del channel manager.' }),
      tit ? el('div', { class: 'riga' }, nuovo, el('button', { class: 'bot', type: 'button', onclick: aggiungi }, ic('plus'), 'Collega')) : null,
      el('details', { class: 'bnb-come' }, el('summary', { testo: 'Dove trovo il link?' }),
        el('p', {}, el('b', { testo: 'Airbnb: ' }), 'Calendario → scegli l\'annuncio → Disponibilità → Collega calendari → Esporta calendario. Copia il link.', ' ', apriFuori(el, FUORI.airbnbCalendario, 'Apri il calendario di Airbnb')),
        el('p', {}, el('b', { testo: 'Booking: ' }), 'Extranet → Tariffe e disponibilità → Sincronizza calendari → Aggiungi connessione calendario → Esporta. Copia il link.', ' ', apriFuori(el, FUORI.bookingExtranet, 'Apri l\'Extranet di Booking')),
        el('p', {}, el('b', { testo: 'Smoobu, Krossbooking, Octorate: ' }), 'nelle impostazioni dell\'alloggio c\'è il link iCal da esportare.')),
      el('span', { class: 'sopra', testo: 'Il calendario di Mirion, da dare ai portali' }),
      el('p', { class: 'piccolo', testo: 'Incollalo su Airbnb (Collega calendari → Importa) e su Booking (Sincronizza calendari → Importa): così una notte presa su un portale si chiude anche sugli altri. Dice solo «Occupato», mai i nomi degli ospiti.' }),
      indirizzo ? el('div', { class: 'riga' }, el('code', { class: 'indirizzo', testo: indirizzo }), el('button', { class: 'quieto', type: 'button', onclick: () => x.copia(indirizzo) }, ic('copy'), 'Copia')) : null,
      x.prova && indirizzo ? el('p', { class: 'piccolo', testo: 'Nella prova il link è d\'esempio: funziona quando Mirion è acceso per te.' }) : null,
      tit ? el('div', { class: 'riga' },
        indirizzo ? null : el('button', { class: 'quieto', type: 'button', onclick: async () => { try { LINK[al.id] = (await x.server('POST', '/bnb/uscita', { alloggio: al.id })).percorso; x.disegna() } catch (e) { x.avviso(e.message, 'no') } } }, ic('calendar-plus'), 'Prendi il link'),
        indirizzo ? el('button', { class: 'quieto', type: 'button', onclick: async () => { if (!await x.conferma({ titolo: 'Fare un link nuovo?', testo: 'Il link vecchio smette di funzionare: dovrai incollare quello nuovo su Airbnb e Booking.', si: 'Fai il link nuovo' })) return; try { LINK[al.id] = (await x.server('POST', '/bnb/uscita', { alloggio: al.id, rigenera: true })).percorso; x.disegna() } catch (e) { x.avviso(e.message, 'no') } } }, ic('arrows-clockwise'), 'Link nuovo') : null) : null,
      perPulizie(x, al),
      tit ? el('div', { class: 'riga', style: { 'margin-top': '14px' } }, el('button', { class: 'quieto pericolo', type: 'button', onclick: async () => {
        if (!await x.conferma({ titolo: `Togliere ${al.nome}?`, testo: 'Spariscono la carta e i suoi calendari. Le prenotazioni già registrate restano nell\'elenco, con il nome dell\'alloggio.', si: 'Togli l\'alloggio', pericolo: true })) return
        x.cambia(d => { d.raccolte.alloggi = d.raccolte.alloggi.filter(y => y.id !== al.id) }); APERTO = null
      } }, ic('trash'), 'Togli l\'alloggio')) : null)
      : null)
}

// «Hai più alloggi?»: si incollano i link iCal, uno per riga, e ogni link diventa un alloggio (nome «Alloggio N · Airbnb», da
// cambiare). Un link già collegato a un alloggio si salta. Lo stesso alloggio su due portali: si aggiunge il secondo link nella sua carta.
function daiLink (x, alloggi) {
  const { el, ic } = x
  const area = el('textarea', { class: 'casella', rows: 3, placeholder: 'https://www.airbnb.it/calendar/ical/…\nhttps://admin.booking.com/hotel/hoteladmin/ical.html?t=…', 'aria-label': 'I link iCal, uno per riga' })
  const crea = () => {
    const gia = new Set(alloggi.flatMap(a => (a.ical ?? []).map(c => c.url)))
    const link = [...new Set(area.value.split(/\s+/).map(s => s.trim()).filter(u => /^https:\/\/[^\s]+\.[^\s]+/.test(u)))].filter(u => !gia.has(u))
    if (!link.length) return x.avviso('Nessun link nuovo: ogni riga deve iniziare con https:// (e non essere già collegata).', 'no')
    x.cambia(d => { d.raccolte ??= {}; const l = (d.raccolte.alloggi ??= []); link.forEach((u, i) => l.push({ id: Date.now().toString(36) + i, nome: `Alloggio ${l.length + 1} · ${nomeFonte(fonteDaUrl(u))}`, posti: 2, ical: [{ fonte: fonteDaUrl(u), url: u, aggiunto: new Date().toISOString() }], creato: new Date().toISOString() })) })
    x.avviso(link.length === 1 ? 'Un alloggio nuovo: dagli il nome giusto nella sua carta.' : `${link.length} alloggi nuovi: dai a ognuno il nome giusto nella sua carta.`)
    setTimeout(() => leggiCalendari(x), 0)
  }
  return el('details', { class: 'bnb-come' }, el('summary', { testo: 'Hai più alloggi? Incolla tutti i link insieme' }),
    el('p', { class: 'piccolo', testo: 'Un link per riga, uno per alloggio: Mirion fa una carta per ognuno e ci legge dentro le prenotazioni. Se un alloggio è su due portali, il secondo link lo aggiungi poi nella sua carta.' }),
    area, el('div', { class: 'riga', style: { 'margin-top': '8px' } }, el('button', { class: 'bot', type: 'button', onclick: crea }, ic('plus'), 'Crea gli alloggi')))
}

// il calendario per la ditta delle pulizie: la ditta lo incolla una volta in Mirion Pulizie e vede tutte le partenze di questo
// alloggio, da tutti i portali insieme, con quante persone arrivano. Niente nomi degli ospiti né codici della porta.
function perPulizie (x, al) {
  const { el, ic, tit } = x
  const link = LINK_PUL[al.id]
  const indirizzo = link ? (x.api ?? '') + link : null
  const prendi = async rigenera => {
    if (rigenera && !await x.conferma({ titolo: 'Fare un link nuovo per la ditta?', testo: 'Il link vecchio smette di funzionare: la ditta dovrà incollare quello nuovo in Mirion Pulizie.', si: 'Fai il link nuovo' })) return
    try { LINK_PUL[al.id] = (await x.server('POST', '/bnb/uscita', { alloggio: al.id, per: 'pulizie', rigenera })).percorso; x.disegna() } catch (e) { x.avviso(e.message, 'no') }
  }
  const messaggio = indirizzo && `Ciao! Questo è il calendario di ${al.nome} per le pulizie: incollalo in Mirion Pulizie, nell'alloggio, alla voce dei calendari. Ci sono tutte le prenotazioni, da tutti i portali, con quante persone arrivano.\n${indirizzo}`
  return [
    el('span', { class: 'sopra', testo: 'Per la ditta delle pulizie' }),
    el('p', { class: 'piccolo', testo: 'Un link solo al posto di quelli di Airbnb e Booking: la ditta lo incolla una volta in Mirion Pulizie e vede le partenze, con quante persone arrivano (per la biancheria). Non ci sono i nomi degli ospiti né il modo di entrare.' }),
    indirizzo ? el('div', { class: 'riga' }, el('code', { class: 'indirizzo', testo: indirizzo }), el('button', { class: 'quieto', type: 'button', onclick: () => x.copia(indirizzo) }, ic('copy'), 'Copia')) : null,
    tit ? el('div', { class: 'riga' },
      indirizzo ? null : el('button', { class: 'quieto', type: 'button', onclick: () => prendi(false) }, ic('calendar-plus'), 'Prendi il link per la ditta'),
      indirizzo ? el('a', { class: 'quieto', href: 'https://wa.me/?text=' + encodeURIComponent(messaggio), target: '_blank', rel: 'noopener' }, ic('paper-plane-tilt'), 'Mandalo alla ditta') : null,
      indirizzo ? el('button', { class: 'quieto', type: 'button', onclick: () => prendi(true) }, ic('arrows-clockwise'), 'Link nuovo') : null) : null
  ]
}

// ── pezzo 2: le schedine per la Questura (Alloggiati Web) ──────────────────────
// L'host manda all'ospite il link del modulo (ospite.html), l'ospite scrive i dati, l'host li guarda e con un tocco ha il file da
// caricare lui su Alloggiati Web con le sue credenziali. Il server fa il file (/bnb/schedine, bnb-ospiti.mjs). Dal 7-12-2026 il titolare
// può anche mandarle da qui con il servizio della Polizia (bnb-invio.js): la password la scrive ogni volta, Mirion non la tiene.
const ALLOGGIATI = 'https://alloggiatiweb.poliziadistato.it/'
const chiaveCod = s => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9' -]/g, ' ').toUpperCase().replace(/\s+/g, ' ').trim()
const COSA = { stati: 'dello Stato', comuni: 'del Comune', documenti: 'del documento', rilascio: 'del luogo di rilascio', appartamento: 'dell\'appartamento (ID dell\'elenco appartamenti)' }

function statoSchedina (a, oggi) {
  if (a.schedina?.stato === 'pronta') return ['File pronto', 'ok']
  if (a.ospiti?.length) return ['Da controllare', 'att']
  return a.modulo?.mandato ? ['Modulo mandato', 'att'] : ['Manca il modulo', 'no']
}

function sezSchedine (x, oggi, tutte) {
  const { el, ic, vuoto, dataBella, tit } = x
  if (!tit) return null
  const lista = tutte.filter(a => a.tipo !== 'blocco' && a.stato !== 'cancellata' && a.schedina?.stato !== 'caricata' && notti(a.arrivo, oggi) <= 2 && notti(oggi, a.arrivo) <= 14)
    .sort((p, q) => p.arrivo.localeCompare(q.arrivo))
  const conDati = lista.filter(a => a.ospiti?.length)
  const pronte = lista.filter(a => a.schedina?.stato === 'pronta')
  return x.sez('Schedine per la Questura', [
    el('p', { class: 'piccolo', testo: 'Entro 24 ore dall\'arrivo vanno comunicati gli ospiti alla Polizia di Stato. Manda all\'ospite il link del modulo: scrive lui i dati prima di partire. Tu li guardi, poi li mandi da qui ad Alloggiati Web, oppure prepari il file e lo carichi tu sul portale.' }),
    MANCANO && MANCANO_DA === 'schedine' ? boxCodici(x) : null,
    lista.length ? lista.map(a => rigaSchedina(x, a, oggi)) : vuoto('Nessuna schedina da fare nelle prossime due settimane.'),
    el('div', { class: 'riga', style: { marginTop: '10px' } },
      el('button', { class: 'bot', type: 'button', disabled: PREPARA || !conDati.length, onclick: () => preparaFile(x, conDati.map(a => a.id)) }, ic('download-simple'), PREPARA ? 'Preparo…' : conDati.length > 1 ? `Prepara il file (${conDati.length} prenotazioni)` : 'Prepara il file'),
      pronte.length ? el('button', { class: 'quieto', type: 'button', onclick: () => caricate(x, pronte) }, ic('check-circle'), pronte.length > 1 ? `Le ho caricate (${pronte.length})` : 'L\'ho caricata') : null,
      el('a', { class: 'quieto', href: ALLOGGIATI, target: '_blank', rel: 'noopener' }, ic('arrow-square-out'), 'Apri Alloggiati Web')),
    pannelloInvio(x, conDati),
    x.prova ? el('p', { class: 'piccolo', testo: 'Nella prova i codici di Stati, Comuni e documenti sono finti: il file serve solo a vedere com\'è fatto.' }) : null,
    x.titolare ? registroOspiti(x) : null
  ])
}

// chi ha guardato e cambiato i dati degli ospiti (lo tiene il server, lo vede solo il titolare). I documenti sono cifrati sul server
// e si cancellano da soli: quando la schedina è caricata, e comunque 2 giorni dopo l'arrivo.
let REGISTRO = null
function registroOspiti (x) {
  const { el, dataBella } = x
  const apri = async e => {
    if (!e.target.open || REGISTRO) return
    try { REGISTRO = (await x.server('GET', '/bnb/registro')).voci } catch (err) { REGISTRO = []; x.avviso(err.message, 'no') }
    x.disegna()
  }
  const ora = q => new Date(q).toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' })
  return el('details', { class: 'bnb-come', open: REGISTRO ? true : undefined, ontoggle: apri }, el('summary', { testo: 'Chi ha guardato i dati degli ospiti' }),
    el('p', { class: 'piccolo', testo: 'I documenti degli ospiti sono cifrati sul server e si cancellano da soli quando segni la schedina caricata, e comunque 2 giorni dopo l\'arrivo. Gli altri dati degli ospiti restano 13 mesi per la tassa di soggiorno e l\'ISTAT.' }),
    REGISTRO == null ? el('p', { class: 'piccolo', testo: 'Apro il registro…' })
      : REGISTRO.length ? el('div', {}, REGISTRO.slice(0, 50).map(v => el('p', { class: 'piccolo', testo: `${dataBella(v.quando.slice(0, 10))} ${ora(v.quando)} · ${v.chi} · ${v.cosa}` })))
        : el('p', { class: 'piccolo', testo: 'Ancora niente.' }))
}

function rigaSchedina (x, a, oggi) {
  const { el, ic, dataBella } = x
  const aperta = SCHEDA === a.id
  const [st, col] = statoSchedina(a, oggi)
  const urgente = a.arrivo <= oggi
  const scade = piu(a.arrivo, 1)
  const persone = a.ospiti?.length ? `${a.ospiti.length} ${a.ospiti.length === 1 ? 'ospite scritto' : 'ospiti scritti'}` : a.persone ? `${a.persone} persone` : null
  return el('div', { class: 'bnb-schedina', id: 'schedina-' + a.id },
    el('div', { class: 'voce-riga', role: 'button', tabindex: '0', 'aria-expanded': String(aperta), onclick: () => { SCHEDA = aperta ? null : a.id; x.disegna() }, onkeydown: e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); SCHEDA = aperta ? null : a.id; x.disegna() } } },
      el('div', { class: 'icona-tonda' }, ic(a.ospiti?.length ? 'users-three' : 'paper-plane-tilt')),
      el('div', { class: 'testo' }, el('b', { testo: a.ospite }), el('small', { testo: [a.alloggio, `arriva ${dataBella(a.arrivo)}`, persone].filter(Boolean).join(' · ') })),
      el('div', { class: 'bnb-pill' }, urgente ? el('span', { class: 'etichetta no', testo: oggi > scade ? 'In ritardo' : `Entro ${scade === oggi ? 'oggi' : 'domani'}` }) : null,
        el('span', { class: 'etichetta ' + col, testo: st }))),
    aperta ? corpoSchedina(x, a) : null)
}

function corpoSchedina (x, a) {
  const { el, ic, dataBella } = x
  const link = LINK_OSP[a.id]
  const nome = (a.ospiti?.[0]?.nome || a.ospite || '').replace(/^Famiglia\s+/i, '')
  const it = /^it/i.test(a.lingua ?? 'it')
  const messaggio = link && (it
    ? `Ciao ${nome}! Per la registrazione degli ospiti che la legge ci chiede, ti chiedo di compilare questo modulo prima dell'arrivo (due minuti): ${link}`
    : `Hi ${nome}! Italian law asks us to register every guest: please fill in this short form before you arrive (two minutes): ${link}`)
  const luogo = o => /^ital/i.test(o.statoNascita) ? `a ${o.comuneNascita}${o.provinciaNascita ? ` (${o.provinciaNascita})` : ''}` : `in ${o.statoNascita}`
  return el('div', { class: 'bnb-schedina-corpo' },
    a.ospiti?.length
      ? el('div', { class: 'bnb-ospiti' }, a.ospiti.map((o, i) => el('div', {},
        el('b', { testo: `${o.nome} ${o.cognome}${i === 0 ? ' · registra il soggiorno' : ''}` }),
        el('small', { testo: `${o.sesso === 'F' ? 'F' : 'M'} · nat${o.sesso === 'F' ? 'a' : 'o'} il ${dataBella(o.nascita, { day: 'numeric', month: 'short', year: 'numeric' })} ${luogo(o)} · cittadinanza ${o.cittadinanza}${o.documento ? ` · ${o.documento.tipo} ${o.documento.numero}, rilasciato da ${o.documento.rilascio}` : ''}` }))),
        el('small', { class: 'piccolo', testo: `${a.gruppo === 'gruppo' ? 'Gruppo' : a.gruppo === 'famiglia' ? 'Famiglia' : 'Ospite singolo'} · modulo ricevuto ${a.modulo?.ricevuto ? new Date(a.modulo.ricevuto).toLocaleString('it-IT', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : ''}` }))
      : el('p', { class: 'piccolo', testo: a.modulo?.mandato ? 'Il modulo è stato mandato: appena l\'ospite lo compila, i dati compaiono qui.' : 'L\'ospite non ha ancora il modulo: prendi il link e mandaglielo.' }),
    link
      ? el('div', { class: 'bnb-link' },
        el('small', { class: 'piccolo', testo: 'Il link del modulo (vale fino al giorno dopo la partenza):' }),
        el('code', { class: 'indirizzo', testo: link }),
        el('div', { class: 'riga' },
          el('a', { class: 'bot', href: 'https://wa.me/?text=' + encodeURIComponent(messaggio), target: '_blank', rel: 'noopener' }, ic('paper-plane-tilt'), 'Manda con WhatsApp'),
          el('button', { class: 'quieto', type: 'button', onclick: () => x.copia(messaggio) }, ic('copy'), 'Copia il messaggio'),
          el('a', { class: 'quieto', href: link, target: '_blank', rel: 'noopener' }, ic('eye'), 'Vedi il modulo')))
      : el('div', { class: 'riga' }, el('button', { class: a.ospiti?.length ? 'quieto' : 'bot', type: 'button', onclick: () => prendiLink(x, a) }, ic('paper-plane-tilt'), a.modulo?.mandato || a.ospiti?.length ? 'Il link del modulo' : 'Manda il modulo all\'ospite')),
    a.ospiti?.length ? el('div', { class: 'riga' },
      el('button', { class: a.schedina?.stato === 'pronta' ? 'quieto' : 'bot', type: 'button', disabled: PREPARA, onclick: () => preparaFile(x, [a.id]) }, ic('download-simple'), a.schedina?.stato === 'pronta' ? 'Rifai il file' : 'Va bene, prepara il file'),
      a.schedina?.stato === 'pronta' ? el('button', { class: 'bot', type: 'button', onclick: () => caricate(x, [a]) }, ic('check-circle'), 'Caricata su Alloggiati Web') : null) : null)
}

async function prendiLink (x, a) {
  try {
    await x.salvaOra()
    const { chiave } = await x.server('POST', '/bnb/modulo', { arrivo: a.id })
    LINK_OSP[a.id] = new URL('ospite.html#' + chiave, location.href).href
    x.cambia(d => { const b = d.raccolte.arrivi.find(y => y.id === a.id); if (b) b.modulo = { ...(b.modulo ?? {}), mandato: b.modulo?.mandato ?? new Date().toISOString() } })
  } catch (e) { x.avviso(e.message, 'no') }
}

async function preparaRoss (x) {
  PREPARA = true; x.disegna()
  try {
    await x.salvaOra()
    const r = await x.server('POST', '/bnb/ross1000', { mese: MESE })
    ROSS = r; MANCANO = r.mancano.length ? r.mancano : null; MANCANO_DA = 'ross'
    if (r.righe) scaricaTesto(r.file, `ross1000-${MESE}.txt`, 'text/plain;charset=utf-8')
    x.avviso(r.righe ? `File per Ross1000 pronto: ${r.righe === 1 ? '1 ospite' : r.righe + ' ospiti'}. Caricalo su Piemonte Dati Turismo (Importazione file).${MANCANO ? ' Per altri mancano dei codici: scrivili qui sotto.' : ''}` : MANCANO ? 'Mancano dei codici: scrivili nel riquadro giallo e rifai il file.' : 'In questo mese non ci sono ospiti con il modulo compilato.', r.righe ? 'ok' : 'no')
  } catch (e) { x.avviso(e.message, 'no') } finally { PREPARA = false; x.disegna() }
}

async function preparaFile (x, ids) {
  PREPARA = true; x.disegna()
  try {
    await x.salvaOra()
    const r = await x.server('POST', '/bnb/schedine', { ids })
    MANCANO = r.mancano.length ? r.mancano : null; MANCANO_DA = 'schedine'
    if (r.file) {
      const a = document.createElement('a')
      a.href = URL.createObjectURL(new Blob([r.file], { type: 'text/plain;charset=utf-8' }))
      a.download = `alloggiati-${new Date().toISOString().slice(0, 10)}.txt`
      document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000)
    }
    await x.ricarica()
    // il portale accetta solo gli arrivi di oggi o di ieri (manuale di Alloggiati Web)
    const quando = r.tardi?.length ? ` Attenzione: per ${r.tardi.join(', ')} sono passati più di un giorno dall'arrivo e il portale non accetta più il file: senti la Questura.`
      : r.presto?.length ? ` Caricalo il giorno dell'arrivo o il giorno dopo: prima il portale non lo accetta (${r.presto.join(', ')}).` : ''
    x.avviso(r.pronte.length ? `File pronto con ${r.pronte.length === 1 ? '1 prenotazione' : r.pronte.length + ' prenotazioni'}: caricalo su Alloggiati Web (Schedine → Invio file).${quando}${MANCANO ? ' Per le altre mancano dei codici: scrivili qui sopra.' : ''}` : 'Mancano dei codici: scrivili nel riquadro giallo e rifai il file.', r.pronte.length ? (r.tardi?.length ? 'no' : 'ok') : 'no')
  } catch (e) { x.avviso(e.message, 'no') } finally { PREPARA = false; x.disegna() }
}

// i codici che le tabelle di Alloggiati Web non hanno dato: l'host li scrive una volta, Mirion se li ricorda (DATI.bnb.codici)
function boxCodici (x) {
  const { el, ic } = x
  const visti = new Map()
  for (const p of MANCANO) for (const m of p.mancano) { const k = `${m.tipo}|${chiaveCod(m.nome)}|${chiaveCod(m.provincia)}`; if (!visti.has(k)) visti.set(k, { ...m, valore: '' }) }
  const voci = [...visti.values()]
  const salva = () => {
    const piene = voci.filter(v => v.valore.trim())
    if (!piene.length) return x.avviso('Scrivi almeno un codice.', 'no')
    x.cambia(d => {
      const c = ((d.bnb ??= {}).codici ??= {})
      for (const v of piene) {
        const tab = v.tipo === 'rilascio' ? 'comuni' : v.tipo
        const k = tab === 'comuni' ? `${chiaveCod(v.nome)}|${chiaveCod(v.provincia)}` : chiaveCod(v.nome)
        ;(c[tab] ??= {})[k] = v.valore.trim().toUpperCase()
      }
    })
    const ids = MANCANO.map(p => p.id); MANCANO = null
    if (MANCANO_DA === 'ross') preparaRoss(x); else preparaFile(x, ids)
  }
  return el('div', { class: 'bnb-codici', role: 'alert' },
    el('b', { testo: 'Mancano dei codici di Alloggiati Web' }),
    el('small', { testo: 'Il file vuole i codici delle tabelle ufficiali. Li trovi su Alloggiati Web, nella sezione Supporto (tabelle di Stati, Comuni e Documenti). Li scrivi una volta sola: Mirion se li ricorda.' }), apriFuori(el, FUORI.alloggiatiTabelle, 'Apri le tabelle di Alloggiati Web'),
    voci.map(v => el('label', { class: 'campo' }, el('span', { testo: `Codice ${COSA[v.tipo] ?? ''}: ${v.nome}${v.provincia ? ` (${v.provincia})` : ''}${v.ospite ? ` · ${v.ospite}` : ''}` }),
      el('input', { class: 'casella', maxlength: v.tipo === 'documenti' ? 5 : v.tipo === 'appartamento' ? 6 : 9, autocomplete: 'off', oninput: e => { v.valore = e.target.value } }))),
    el('div', { class: 'riga' }, el('button', { class: 'bot', type: 'button', onclick: salva }, ic('check'), 'Salva e rifai il file'),
      el('button', { class: 'quieto', type: 'button', onclick: () => { MANCANO = null; x.disegna() } }, 'Dopo')))
}

async function caricate (x, lista) {
  const n = lista.length
  if (!await x.conferma({ titolo: n === 1 ? 'Schedina caricata su Alloggiati Web?' : `${n} schedine caricate su Alloggiati Web?`, testo: 'Conferma solo dopo aver caricato il file e salvato la ricevuta del portale. Per la privacy Mirion cancella subito i dati dei documenti: se serve rifare il file, l\'ospite dovrà rimandare il modulo.', si: 'Sì, caricate' })) return
  const quando = new Date().toISOString()
  x.cambia(d => {
    for (const a of d.raccolte.arrivi) if (lista.some(y => y.id === a.id)) {
      a.schedina = { ...(a.schedina ?? {}), stato: 'caricata', caricata: quando }
      for (const o of a.ospiti ?? []) delete o.documento
    }
  })
  x.avviso(n === 1 ? 'Segnata come caricata.' : `${n} schedine segnate come caricate.`)
}

// ── pezzo 4: i messaggi agli ospiti ─────────────────────────────────────────────
// Mirion sa quando va mandato ogni messaggio (bnb-messaggi.js) e lo prepara nella lingua dell'ospite; l'host lo manda con un tocco:
// WhatsApp, o copia e incolla nella chat di Airbnb e Booking (i portali non lasciano scrivere agli ospiti ai programmi come Mirion).
const CANALE = 'Su Airbnb e Booking incollalo nella chat della prenotazione; per le prenotazioni dirette usa WhatsApp: si apre già scritto, scegli la chat e mandi. Presto partirà da solo, dal tuo numero WhatsApp Business.'

function sezMessaggi (x, oggi) {
  const { el, ic, vuoto, DATI, tit } = x
  if (!tit) return null
  const lista = daMandare(DATI, oggi, new Date().getHours())
  const firma = DATI.bnb?.messaggi?.firma ?? ''
  const telegram = !x.prova && lista.length ? el('button', { class: 'quieto', type: 'button', onclick: async () => { try { await x.server('POST', '/collegamenti/telegram/invia', { testo: riepilogo(lista) }); x.avviso('Mandato su Telegram.') } catch (e) { x.avviso(/non è collegato/i.test(e.message) ? 'Collega Telegram in Impostazioni → Collegamenti: poi Mirion ti manda la lista lì.' : e.message, 'no') } } }, ic('paper-plane-tilt'), 'Mandami la lista su Telegram') : null
  return x.sez('Messaggi agli ospiti', [
    el('p', { class: 'piccolo', testo: 'Mirion prepara ogni messaggio al momento giusto, già scritto nella lingua dell\'ospite: benvenuto, link della schedina, istruzioni del giorno prima, recensione. Tu lo guardi e lo mandi con un tocco.' }),
    firma ? null : el('label', { class: 'campo bnb-firma' }, el('span', { testo: 'Come firmi i messaggi (il tuo nome, o «Paola del Glicine»)' }),
      el('input', { class: 'casella', value: firma, onchange: e => x.cambia(d => { d.bnb ??= {}; d.bnb.messaggi = { ...(d.bnb.messaggi ?? {}), firma: e.target.value.trim() } }) })),
    lista.length ? lista.map(v => rigaMessaggio(x, v, oggi)) : vuoto('Oggi nessun messaggio da mandare. Mirion te li mette qui quando è il momento.'),
    telegram ? el('div', { class: 'riga', style: { 'margin-top': '10px' } }, telegram) : null,
    testiHost(x)
  ])
}

function rigaMessaggio (x, v, oggi) {
  const { el, ic, dataBella } = x
  const a = v.arrivo
  const aperto = MSG === v.id
  const quando = v.tipo === 'recensione' ? `partito ${dataBella(a.partenza)}` : a.arrivo === oggi ? 'arriva oggi' : `arriva ${dataBella(a.arrivo)}`
  const urgente = ['istruzioni', 'promemoria'].includes(v.tipo) || (v.tipo === 'schedina' && a.arrivo <= oggi)
  const apri = () => { MSG = aperto ? null : v.id; if (MSG && ['schedina', 'promemoria'].includes(v.tipo) && !LINK_OSP[a.id]) chiediLink(x, a); x.disegna() }
  return el('div', { class: 'bnb-schedina bnb-msg', id: 'msg-' + v.id },
    el('div', { class: 'voce-riga', role: 'button', tabindex: '0', 'aria-expanded': String(aperto), onclick: apri, onkeydown: e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); apri() } } },
      el('div', { class: 'icona-tonda' }, ic({ benvenuto: 'messaggio', schedina: 'paper-plane-tilt', promemoria: 'bell', istruzioni: 'lock-open', recensione: 'sparkle' }[v.tipo] ?? 'messaggio')),
      el('div', { class: 'testo' }, el('b', { testo: `${TIPI[v.tipo].nome} · ${a.ospite}` }), el('small', { testo: [a.alloggio, quando, LINGUE[MSG_LINGUA[v.id] ?? v.lingua]].join(' · ') })),
      el('div', { class: 'bnb-pill' }, el('span', { class: 'etichetta ' + (urgente ? 'att' : 'ok'), testo: urgente ? 'Oggi' : 'Da mandare' }))),
    aperto ? corpoMessaggio(x, v) : null)
}

function corpoMessaggio (x, v) {
  const { el, ic, DATI } = x
  const a = v.arrivo
  const l = MSG_LINGUA[v.id] ?? v.lingua
  const conLink = ['schedina', 'promemoria'].includes(v.tipo)
  const link = LINK_OSP[a.id] ?? ''
  const testo = messaggio(DATI, v, { link, lingua: l })
  const al = (DATI.raccolte?.alloggi ?? []).find(y => y.nome === a.alloggio)
  const manca = v.tipo === 'istruzioni' ? mancaAlloggio(al) : []
  const segna = stato => x.cambia(d => {
    const b = d.raccolte.arrivi.find(y => y.id === a.id); if (!b) return
    b.messaggi = { ...(b.messaggi ?? {}), [v.tipo]: stato }
    if (v.tipo === 'schedina' && stato !== 'saltato') b.modulo = { ...(b.modulo ?? {}), mandato: b.modulo?.mandato ?? stato }
    if (MSG_LINGUA[v.id] && !b.lingua) b.lingua = MSG_LINGUA[v.id]
  })
  return el('div', { class: 'bnb-schedina-corpo' },
    el('div', { class: 'bnb-lingue', role: 'group', 'aria-label': 'Lingua del messaggio' }, Object.entries(LINGUE).map(([k, n]) => el('button', { class: 'chip', type: 'button', lang: k, 'aria-pressed': String(l === k), onclick: () => { MSG_LINGUA[v.id] = k; x.disegna() } }, n))),
    manca.length ? el('p', { class: 'bnb-manca', testo: `Nelle istruzioni manca ${manca.join(', ')}: scrivilo nell'alloggio (I tuoi alloggi, qui sotto) e il messaggio si completa.` }) : null,
    conLink && !link ? el('p', { class: 'piccolo', testo: 'Preparo il link del modulo…' }) : el('div', { class: 'bnb-testo', lang: l, testo }),
    el('small', { class: 'piccolo', testo: CANALE }),
    conLink && !link ? null : el('div', { class: 'riga' },
      el('a', { class: 'bot', href: 'https://wa.me/?text=' + encodeURIComponent(testo), target: '_blank', rel: 'noopener' }, ic('paper-plane-tilt'), 'Manda con WhatsApp'),
      el('button', { class: 'quieto', type: 'button', onclick: () => x.copia(testo) }, ic('copy'), 'Copia per Airbnb o Booking')),
    el('div', { class: 'riga' },
      el('button', { class: 'bot', type: 'button', onclick: () => { MSG = null; segna(new Date().toISOString()); x.avviso(`${TIPI[v.tipo].nome}: segnato come mandato.`) } }, ic('check'), 'L\'ho mandato'),
      el('button', { class: 'quieto', type: 'button', onclick: () => { MSG = null; segna('saltato') } }, 'Non serve')))
}

async function chiediLink (x, a) {
  try {
    await x.salvaOra()
    const { chiave } = await x.server('POST', '/bnb/modulo', { arrivo: a.id })
    LINK_OSP[a.id] = new URL('ospite.html#' + chiave, location.href).href
    x.disegna()
  } catch (e) { x.avviso(e.message, 'no') }
}

// i testi: quelli di Mirion in 5 lingue, che l'host può cambiare (DATI.bnb.messaggi.testi)
function testiHost (x) {
  const { el, ic, DATI } = x
  const mio = DATI.bnb?.messaggi?.testi?.[TESTO_LINGUA]?.[TESTO_TIPO]
  const scrivi = val => x.cambia(d => {
    d.bnb ??= {}; const m = (d.bnb.messaggi ??= {}); const t = ((m.testi ??= {})[TESTO_LINGUA] ??= {})
    if (val == null || val.trim() === TESTI[TESTO_LINGUA][TESTO_TIPO]) delete t[TESTO_TIPO]; else t[TESTO_TIPO] = val
  })
  const firma = DATI.bnb?.messaggi?.firma ?? ''
  return el('details', { class: 'bnb-come bnb-testi' }, el('summary', { testo: 'I tuoi testi e la firma' }),
    el('label', { class: 'campo' }, el('span', { testo: 'Come firmi i messaggi' }), el('input', { class: 'casella', value: firma, onchange: e => x.cambia(d => { d.bnb ??= {}; d.bnb.messaggi = { ...(d.bnb.messaggi ?? {}), firma: e.target.value.trim() } }) })),
    el('div', { class: 'bnb-lingue', role: 'group', 'aria-label': 'Quale messaggio' }, Object.entries(TIPI).map(([k, t]) => el('button', { class: 'chip', type: 'button', 'aria-pressed': String(TESTO_TIPO === k), onclick: () => { TESTO_TIPO = k; x.disegna() } }, t.nome))),
    el('div', { class: 'bnb-lingue', role: 'group', 'aria-label': 'Lingua' }, Object.entries(LINGUE).map(([k, n]) => el('button', { class: 'chip', type: 'button', lang: k, 'aria-pressed': String(TESTO_LINGUA === k), onclick: () => { TESTO_LINGUA = k; x.disegna() } }, n))),
    el('small', { class: 'piccolo', testo: `${TIPI[TESTO_TIPO].quando}. Le parti fra graffe le riempie Mirion: {ospite}, {struttura}, {arrivo}, {partenza}, {ora_checkin}, {ora_checkout}, {indirizzo}, {mappa}, {chiavi}, {wifi_nome}, {wifi_password}, {parcheggio}, {telefono}, {tassa}, {link_schedina}, {link_recensione}, {host}. Niente premi in cambio di recensioni: i portali lo vietano.` }),
    el('textarea', { class: 'casella bnb-testo-edit', rows: 8, lang: TESTO_LINGUA, testo: mio ?? TESTI[TESTO_LINGUA][TESTO_TIPO], onchange: e => scrivi(e.target.value) }),
    mio ? el('button', { class: 'quieto', type: 'button', onclick: () => scrivi(null) }, ic('arrows-clockwise'), 'Torna al testo di Mirion') : null)
}

// ── pezzo 5: la pagina «Incassi» (incassi, ricevute, tassa di soggiorno, ISTAT, resoconto per il commercialista) ────────────────
// I conti stanno in bnb-soldi.js. Le regole della tassa le scrive l'host dal regolamento del suo Comune; i testi della ricevuta e il modo
// di contare tassa e ISTAT sono DA VERIFICARE con il commercialista prima dell'8-1-2027.
let MESE = null
let APERTA_INC = null
let ISTAT_GIORNI = false
let IMPORTA = null // l'ultimo file dei portali letto: { nome, portale, abbinate, nuove, diverse, senza, scartate } o { nome, errore }
let IMPORTA_SOSTITUISCI = false
const euro = n => n == null ? '—' : new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR', minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }).format(n)
const nomeMese = m => new Date(m + '-15T12:00:00').toLocaleDateString('it-IT', { month: 'long', year: 'numeric' })
const meseVicino = (m, n) => { const d = new Date(m + '-15T12:00:00Z'); d.setUTCMonth(d.getUTCMonth() + n); return d.toISOString().slice(0, 7) }
const scaricaTesto = (testo, nome, tipo = 'text/csv;charset=utf-8') => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([testo], { type: tipo })); a.download = nome; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000) }

export const vedeIncassi = (DATI, ruolo) => DATI?.cervello?.settore === 'bnb' && ruolo === 'titolare'

// gli importi dal file di Airbnb o Booking (bnb-importa.js): il file si legge qui, nel browser; sulla prenotazione restano importo e commissione
async function testoDelFile (f) {
  const b = await f.arrayBuffer()
  const u = new TextDecoder('utf-8').decode(b)
  return u.includes('\uFFFD') ? new TextDecoder('windows-1252').decode(b) : u // Excel salva spesso in Windows-1252
}
function pannelloImporta (x) {
  const { el, ic, dataBella, oggiISO } = x
  const leggi = async e => {
    const f = e.target.files?.[0]; if (!f) return
    try {
      const r = leggiEsportazione(await testoDelFile(f))
      IMPORTA = r.errore ? { nome: f.name, errore: r.errore } : { nome: f.name, portale: r.portale, scartate: r.scartate, ...abbina(r.prenotazioni, x.DATI.raccolte?.arrivi, r.portale) }
    } catch (err) { IMPORTA = { nome: f.name, errore: 'Non riesco a leggere il file: ' + err.message } }
    e.target.value = ''; x.disegna()
  }
  const applica = () => {
    const quali = [...IMPORTA.nuove, ...(IMPORTA_SOSTITUISCI ? IMPORTA.diverse : [])]
    const da = `${IMPORTA.portale === 'airbnb' ? 'Airbnb' : IMPORTA.portale === 'booking' ? 'Booking' : 'il file'}, ${dataBella(oggiISO())}`
    x.cambia(d => { for (const q of quali) { const a = d.raccolte.arrivi.find(y => y.id === q.id); if (!a) continue; a.importo = q.importo; if (q.commissione != null) a.commissione = q.commissione; a.importoDa = da } })
    x.avviso(`Importo scritto su ${quali.length} ${quali.length === 1 ? 'prenotazione' : 'prenotazioni'}.`, 'ok')
    IMPORTA = null; IMPORTA_SOSTITUISCI = false; x.disegna()
  }
  const euroDi = q => euro(q.importo) + (q.commissione ? ` (commissione ${euro(q.commissione)})` : '') + (q.valuta && q.valuta !== 'EUR' ? ` ${q.valuta}` : '')
  const R = IMPORTA
  return el('details', { class: 'bnb-come', open: R ? true : undefined },
    el('summary', { testo: 'Prendi gli importi dal file di Airbnb o Booking' }),
    el('p', { class: 'piccolo', testo: 'Airbnb: Guadagni → esporta in un foglio di calcolo (CSV). Booking: Finanze → estratto conto delle prenotazioni → Download CSV. Il file si legge qui, sul tuo computer: Mirion tiene solo l\'importo di ogni prenotazione, non i nomi.' }),
    (scegli => el('div', { class: 'riga' }, scegli, el('button', { class: 'quieto', type: 'button', disabled: x.prova || undefined, onclick: () => scegli.click() }, ic('download-simple'), 'Scegli il file CSV')))(el('input', { type: 'file', accept: '.csv,text/csv,text/plain', hidden: true, onchange: leggi })),
    x.prova ? el('p', { class: 'piccolo', testo: 'Nella prova i dati sono finti: il file si può scegliere solo nel Mirion vero.' }) : null,
    R?.errore ? el('p', { class: 'piccolo att', role: 'alert', testo: `${R.nome}: ${R.errore}` }) : null,
    R && !R.errore ? el('div', { class: 'bnb-esiti', role: 'status' },
      el('b', { testo: `${R.nome}: ${R.abbinate.length} ${R.abbinate.length === 1 ? 'prenotazione trovata' : 'prenotazioni trovate'}` }),
      R.nuove.map(q => el('p', { class: 'piccolo', testo: `✓ ${q.alloggio}, ${dataBella(q.arrivo)} → ${dataBella(q.partenza)}: ${euroDi(q)}` })),
      R.diverse.length ? [el('p', { class: 'piccolo', testo: 'Hanno già un importo diverso:' }), R.diverse.map(q => el('p', { class: 'piccolo', testo: `• ${q.alloggio}, ${dataBella(q.arrivo)}: scritto ${euro(q.prima)}, nel file ${euroDi(q)}` })),
        el('label', { class: 'riga', style: { gap: '8px', margin: '6px 0' } }, el('input', { type: 'checkbox', checked: IMPORTA_SOSTITUISCI || undefined, onchange: e => { IMPORTA_SOSTITUISCI = e.target.checked; x.disegna() } }), el('span', { testo: 'Sostituisci anche questi con quelli del file' }))] : null,
      R.senza.length ? el('p', { class: 'piccolo', testo: `Non trovate in Mirion (${R.senza.length}): ${R.senza.slice(0, 6).map(q => `${dataBella(q.arrivo)}${q.codice ? ' ' + q.codice : ''}, ${q.motivo}`).join('; ')}${R.senza.length > 6 ? '…' : ''}. Scrivile a mano.` }) : null,
      R.scartate ? el('p', { class: 'piccolo', testo: `${R.scartate} ${R.scartate === 1 ? 'riga saltata' : 'righe saltate'} (versamenti, cancellate o senza data).` }) : null,
      el('div', { class: 'riga' },
        el('button', { class: 'bot', type: 'button', disabled: !(R.nuove.length + (IMPORTA_SOSTITUISCI ? R.diverse.length : 0)) || undefined, onclick: applica }, ic('check'), 'Scrivi gli importi'),
        el('button', { class: 'quieto', type: 'button', onclick: () => { IMPORTA = null; IMPORTA_SOSTITUISCI = false; x.disegna() } }, 'Annulla'))) : null)
}

export function pIncassi (x) {
  const { el, ic, testa, sez, vuoto, DATI, dataBella, oggiISO } = x
  const oggi = oggiISO()
  MESE ??= oggi.slice(0, 7)
  const m = conti(DATI, MESE)
  const st = istat(DATI, MESE)
  const alloggi = DATI.raccolte?.alloggi ?? []
  const comuni = [...new Set(alloggi.map(a => a.comune).filter(Boolean))]
  const cambiaArr = (id, fn) => x.cambia(d => { const a = d.raccolte.arrivi.find(y => y.id === id); if (a) fn(a, d) })
  // la tassa si vede solo se almeno un Comune la chiede (o se l'host non ha ancora risposto)
  const conTassa = !comuni.length || comuni.some(c => !DATI.bnb?.tassa?.[chiaveComune(c)]?.nessuna)

  return [
    testa('Incassi', 'Soldi, tassa di soggiorno, ISTAT e resoconto del mese',
      el('div', { class: 'riga inc-mese' },
        el('button', { class: 'quieto', type: 'button', 'aria-label': 'Mese prima', onclick: () => { MESE = meseVicino(MESE, -1); APERTA_INC = null; x.disegna() } }, ic('caret-left')),
        el('b', { testo: nomeMese(MESE) }),
        el('button', { class: 'quieto', type: 'button', 'aria-label': 'Mese dopo', onclick: () => { MESE = meseVicino(MESE, 1); APERTA_INC = null; x.disegna() } }, ic('caret-right')))),
    el('div', { class: 'bnb-numeri' },
      numero(x, euro(m.incassato), 'Incassato nel mese', 'check-circle'),
      numero(x, euro(m.daIncassare), 'Ancora da incassare', 'clock', m.daIncassare > 0),
      conTassa ? numero(x, euro(m.perComune.reduce((s, c) => s + c.dovuta, 0)), 'Tassa di soggiorno', 'briefcase') : null,
      numero(x, m.notti, 'Notti vendute', 'calendar-dots')),
    m.senzaImporto ? el('p', { class: 'piccolo', testo: `${m.senzaImporto === 1 ? '1 prenotazione non ha' : m.senzaImporto + ' prenotazioni non hanno'} ancora l'importo: i portali non lo mandano nel calendario. Scrivilo tu, o prendilo dal file di Airbnb o Booking qui sotto.` }) : null,
    pannelloImporta(x),

    sez('Le prenotazioni del mese', m.righe.length ? m.righe.map(r => rigaIncasso(x, r, cambiaArr)) : vuoto(`Nessun arrivo a ${nomeMese(MESE)}.`)),

    sez('Tassa di soggiorno',
      conTassa ? el('p', { class: 'piccolo', testo: 'La calcola Mirion con le regole del tuo Comune (le trovi nel suo regolamento). La tassa non è un tuo guadagno: la incassi per il Comune e gliela versi nei tempi che dice lui.' }) : null,
      m.perComune.map(c => riga(x, 'briefcase', `${c.comune}: ${euro(c.dovuta)} nel mese`, [`${c.presenze} pernottamenti che pagano`, c.incassata ? `${euro(c.incassata)} già incassata` : null, c.senzaRegola ? `${c.senzaRegola} senza regola` : null].filter(Boolean).join(' · '), c.senzaRegola ? 'att' : 'ok', c.senzaRegola ? 'Manca la regola' : 'Calcolata')),
      comuni.length ? comuni.map(c => regolaComune(x, c)) : el('p', { class: 'piccolo', testo: 'Scrivi il Comune degli alloggi in Prenotazioni → I tuoi alloggi.' })),

    sez('ISTAT',
      el('p', { class: 'piccolo', testo: 'I numeri del mese da dare alla Regione per le statistiche (in Piemonte con Ross1000). Arrivi e presenze per provenienza: gli italiani per provincia, gli stranieri per Stato in cui vivono.' }),
      st.provenienze.length ? el('div', { class: 'inc-tabella', role: 'table' },
        el('div', { class: 'inc-tr inc-th', role: 'row' }, ['Provenienza', 'Arrivi', 'Presenze'].map(t => el('span', { role: 'columnheader', testo: t }))),
        st.provenienze.map(p => el('div', { class: 'inc-tr', role: 'row' }, el('span', { testo: p.provenienza }), el('span', { testo: String(p.arrivi) }), el('span', { testo: String(p.presenze) }))),
        el('div', { class: 'inc-tr inc-tot', role: 'row' }, el('span', { testo: 'Totale' }), el('span', { testo: String(st.arrivi) }), el('span', { testo: String(st.presenze) })))
        : vuoto('Nessun ospite in questo mese.'),
      st.daConfermare ? el('p', { class: 'piccolo', testo: `${st.daConfermare === 1 ? '1 prenotazione ha' : st.daConfermare + ' prenotazioni hanno'} la provenienza da confermare: arriva con il modulo dell'ospite (Prenotazioni → Schedine).` }) : null,
      el('details', { class: 'bnb-resoconto', open: ISTAT_GIORNI, ontoggle: e => { ISTAT_GIORNI = e.target.open } }, el('summary', { testo: 'Giorno per giorno' }),
        el('div', { class: 'inc-tabella inc-giorni', role: 'table' },
          el('div', { class: 'inc-tr inc-th', role: 'row' }, ['Giorno', 'Arrivi', 'Partenze', 'Presenti', 'Camere'].map(t => el('span', { role: 'columnheader', testo: t }))),
          st.giorni.map(g => el('div', { class: 'inc-tr' + (g.presenti || g.arrivi || g.partenze ? '' : ' vuota'), role: 'row' }, el('span', { testo: dataBella(g.giorno, { weekday: 'short', day: 'numeric' }) }), [g.arrivi, g.partenze, g.presenti, g.camere].map(n => el('span', { testo: String(n) })))))),
      el('div', { class: 'riga' }, el('button', { class: 'quieto', type: 'button', onclick: () => scaricaTesto(istatCsv(DATI, MESE), `istat-${MESE}.csv`) }, ic('download-simple'), 'Scarica i numeri (CSV)')),
      el('div', { class: 'riga' }, el('button', { class: 'bot', type: 'button', disabled: PREPARA, onclick: () => preparaRoss(x) }, ic('download-simple'), 'Prepara il file per Ross1000')),
      el('p', { class: 'piccolo', testo: 'Su Piemonte Dati Turismo: Importazione file → scegli il file → Invia. Entro il 10 del mese dopo, anche se il mese è vuoto (lì si segna «movimento zero»). Se rifai il file e lo ricarichi, i dati di prima si aggiornano, non si doppiano.' }),
      MANCANO && MANCANO_DA === 'ross' ? boxCodici(x) : null,
      ROSS?.senzaModulo?.length ? el('p', { class: 'piccolo', testo: `Fuori dal file perché manca il modulo dell'ospite: ${ROSS.senzaModulo.map(a => a.ospite).join(', ')}. Mandagli il link da Prenotazioni → Schedine.` }) : null,
      ROSS?.daChiedere?.length ? el('p', { class: 'piccolo', testo: `Fuori dal file perché manca un dato: ${ROSS.daChiedere.map(v => `${v.cosa} (${v.ospite})`).join(', ')}. Chiedilo all'ospite e scrivilo nella sua schedina.` }) : null),

    sez('Per il commercialista',
      el('p', { class: 'piccolo', testo: 'Il resoconto del mese: tutte le prenotazioni con importi, incassi, ricevute e tassa di soggiorno. Si apre con Excel.' }),
      el('div', { class: 'riga' }, el('button', { class: 'bot', type: 'button', onclick: () => scaricaTesto(resocontoCsv(DATI, MESE), `resoconto-${MESE}.csv`) }, ic('download-simple'), `Scarica il resoconto di ${nomeMese(MESE)}`)),
      intestazione(x))
  ]
}

function rigaIncasso (x, r, cambiaArr) {
  const { el, ic, dataBella } = x
  const { a, conti: c, tassa: t } = r
  const aperta = APERTA_INC === a.id
  const stato = c.importo == null ? ['Manca l\'importo', 'att'] : c.resta > 0 ? [`Mancano ${euro(c.resta)}`, 'att'] : ['Incassato', 'ok']
  const apri = () => { APERTA_INC = aperta ? null : a.id; x.disegna() }
  return el('div', { class: 'bnb-schedina' },
    el('div', { class: 'voce-riga', role: 'button', tabindex: '0', 'aria-expanded': String(aperta), onclick: apri, onkeydown: e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); apri() } } },
      el('div', { class: 'icona-tonda' }, ic('letto')),
      el('div', { class: 'testo' }, el('b', { testo: a.ospite }), el('small', { testo: `${a.alloggio} · ${dataBella(a.arrivo)} → ${dataBella(a.partenza)} · ${nomeFonte(a.fonte ?? 'mano')}${c.importo != null ? ' · ' + euro(c.importo) : ''}` })),
      el('div', { class: 'bnb-pill' }, a.ricevuta ? el('span', { class: 'etichetta ok', testo: `Ricevuta ${a.ricevuta.numero}` }) : null, el('span', { class: 'etichetta ' + stato[1], testo: stato[0] }))),
    aperta ? corpoIncasso(x, r, cambiaArr) : null)
}

function corpoIncasso (x, r, cambiaArr) {
  const { el, ic, dataBella, oggiISO } = x
  const { a, conti: c, tassa: t } = r
  const nuovo = { importo: c.resta || '', metodo: a.fonte && a.fonte !== 'mano' ? 'portale' : 'contanti', giorno: oggiISO() }
  const scriviImporto = v => { const b = x.DATI.raccolte.arrivi.find(y => y.id === a.id); if (!b) return; b.importo = v === '' ? null : tondo(String(v).replace(',', '.')); clearTimeout(scriviImporto.t); scriviImporto.t = setTimeout(() => { x.salva(); x.disegna() }, 700) }
  const aggiungi = () => {
    const n = tondo(String(nuovo.importo).replace(',', '.'))
    if (!(n > 0)) return x.avviso('Scrivi quanto hai incassato.', 'no')
    const id = Date.now().toString(36)
    cambiaArr(a.id, (b, d) => {
      (b.incassi ??= []).push({ id, importo: n, giorno: nuovo.giorno || oggiISO(), metodo: nuovo.metodo })
      // anche nei Conti di Mirion, come entrata incassata
      ;(d.movimenti ??= []).push({ id: 'inc-' + id, tipo: 'entrata', importo: n, descrizione: `Soggiorno ${b.ospite} (${b.alloggio})`, giorno: nuovo.giorno || oggiISO(), cliente: null, incassato: true, arrivo: b.id })
    })
  }
  const metodi = el('div', { class: 'chips' }, Object.entries(METODI).map(([k, n]) => el('button', { class: 'chip', type: 'button', 'aria-pressed': String(nuovo.metodo === k), onclick: e => { nuovo.metodo = k; e.target.parentNode.querySelectorAll('.chip').forEach(b => b.setAttribute('aria-pressed', String(b === e.target))) } }, n)))
  return el('div', { class: 'bnb-schedina-corpo' },
    el('div', { class: 'inc-campi' },
      el('label', { class: 'campo' }, el('span', { testo: 'Importo del soggiorno (€)' }), el('input', { class: 'casella', inputmode: 'decimal', value: c.importo ?? '', placeholder: 'Es. 360', oninput: e => scriviImporto(e.target.value) })),
      el('div', { class: 'campo' }, el('span', { testo: 'Incassato' }), el('b', { class: 'inc-cifra', testo: `${euro(c.incassato)}${c.resta ? ` · mancano ${euro(c.resta)}` : ''}` }))),
    (a.incassi ?? []).length ? el('div', { class: 'bnb-ospiti' }, a.incassi.map(i => el('div', { class: 'inc-incasso' },
      el('span', {}, el('b', { testo: euro(Number(i.importo)) }), el('small', { testo: ` ${dataBella(i.giorno)} · ${METODI[i.metodo] ?? i.metodo}${i.nota ? ' · ' + i.nota : ''}` })),
      el('button', { class: 'quieto pericolo', type: 'button', 'aria-label': 'Togli questo incasso', onclick: async () => { if (await x.conferma({ titolo: 'Togliere questo incasso?', testo: `${euro(Number(i.importo))} del ${dataBella(i.giorno)}. Si toglie anche dai Conti.`, si: 'Togli', pericolo: true })) cambiaArr(a.id, (b, d) => { b.incassi = b.incassi.filter(y => y.id !== i.id); d.movimenti = (d.movimenti ?? []).filter(mv => mv.id !== 'inc-' + i.id) }) } }, ic('trash'))))) : null,
    el('span', { class: 'sopra', testo: 'Aggiungi un incasso' }),
    el('div', { class: 'inc-campi' },
      el('label', { class: 'campo' }, el('span', { testo: 'Quanto (€)' }), el('input', { class: 'casella', inputmode: 'decimal', value: nuovo.importo, oninput: e => { nuovo.importo = e.target.value } })),
      el('label', { class: 'campo' }, el('span', { testo: 'Quando' }), el('input', { class: 'casella', type: 'date', value: nuovo.giorno, oninput: e => { nuovo.giorno = e.target.value } }))),
    metodi,
    el('div', { class: 'riga' }, el('button', { class: 'bot', type: 'button', onclick: aggiungi }, ic('plus'), 'Segna incassato')),
    t.nessuna ? null : el('span', { class: 'sopra', testo: 'Tassa di soggiorno' }),
    t.nessuna ? null : t.dovuta == null
      ? el('p', { class: 'piccolo', testo: `Manca la regola del Comune${r.comune ? ' di ' + r.comune : ''}: scrivila qui sotto, in «Tassa di soggiorno».` })
      : el('div', { class: 'bnb-link' }, el('b', { testo: euro(t.dovuta) }), el('small', { class: 'piccolo', testo: t.spiegazione }),
        el('div', { class: 'riga' },
          el('label', { class: 'campo inc-stretto' }, el('span', { testo: 'Altri esenti (residenti, …)' }), el('input', { class: 'casella', inputmode: 'numeric', value: a.tassa?.esenti ?? '', oninput: e => { const v = Math.max(0, parseInt(e.target.value) || 0); clearTimeout(corpoIncasso.t); corpoIncasso.t = setTimeout(() => cambiaArr(a.id, b => { b.tassa = { ...(b.tassa ?? {}), esenti: v } }), 600) } })),
          el('button', { class: a.tassa?.incassata ? 'quieto' : 'bot', type: 'button', onclick: () => cambiaArr(a.id, b => { b.tassa = { ...(b.tassa ?? {}), incassata: !b.tassa?.incassata } }) }, ic(a.tassa?.incassata ? 'check-circle' : 'plus'), a.tassa?.incassata ? 'Tassa incassata' : 'Segna la tassa incassata'))),
    el('span', { class: 'sopra', testo: 'Ricevuta' }),
    el('div', { class: 'riga' },
      el('button', { class: 'quieto', type: 'button', disabled: !c.incassato, onclick: () => ricevuta(x, a, r) }, ic('file'), a.ricevuta ? `Ristampa la ricevuta ${a.ricevuta.numero}/${a.ricevuta.anno}` : 'Fai la ricevuta'),
      !c.incassato ? el('small', { class: 'piccolo', testo: 'Prima segna un incasso.' }) : null))
}

function regolaComune (x, comune) {
  const { el, DATI } = x
  const k = chiaveComune(comune)
  const ora = DATI.bnb?.tassa?.[k] ?? {}
  const suggerita = !ora.euro && DATI.cervello?.risposte?.imposta ? String(DATI.cervello.risposte.imposta) : ''
  const scrivi = (campo, v) => { x.DATI.bnb ??= {}; x.DATI.bnb.tassa ??= {}; const r = (x.DATI.bnb.tassa[k] ??= {}); r[campo] = v; clearTimeout(regolaComune.t); regolaComune.t = setTimeout(() => { x.salva(); x.disegna() }, 700) }
  const num = v => v === '' ? null : Number(String(v).replace(',', '.')) || null
  const mesi = ora.mesi ?? []
  // prima la domanda: a <Comune> c'è la tassa? Se no, la parte della tassa sparisce da Incassi, ricevute e messaggi
  const c_e = ora.nessuna ? false : ora.euro || ora.si ? true : null
  const rispondi = si => x.cambia(d => { d.bnb ??= {}; d.bnb.tassa ??= {}; const r = d.bnb.tassa[k] ?? {}; d.bnb.tassa[k] = si ? { ...r, nessuna: undefined, si: true } : { nessuna: true } })
  const domanda = el('div', { class: 'campo' }, el('span', { testo: `A ${comune} c'è la tassa di soggiorno?` }),
    el('div', { class: 'chips' },
      el('button', { class: 'chip', type: 'button', 'aria-pressed': String(c_e === true), onclick: () => rispondi(true) }, 'Sì'),
      el('button', { class: 'chip', type: 'button', 'aria-pressed': String(c_e === false), onclick: () => rispondi(false) }, 'No')),
    el('small', { class: 'piccolo', testo: 'Se non lo sai, cerca «imposta di soggiorno» sul sito del tuo Comune o chiedi all\'ufficio tributi.' }))
  return el('details', { class: 'bnb-alloggio inc-regola', open: c_e !== false && !ora.euro },
    el('summary', { class: 'bnb-alloggio-cima' }, el('div', { class: 'testo' }, el('b', { testo: `La tassa di ${comune}` }), el('small', { testo: c_e === false ? 'Nessuna tassa di soggiorno' : ora.euro ? `${Number(ora.euro).toFixed(2).replace('.', ',')} € a persona a notte${ora.maxNotti ? `, al massimo ${ora.maxNotti} notti` : ''}${ora.sottoEta ? `, sotto i ${ora.sottoEta} anni non si paga` : ''}${mesi.length ? `, solo in ${mesi.length} mesi` : ''}` : c_e === true ? 'Regole da scrivere' : 'Da rispondere' }))),
    c_e !== true ? el('div', { class: 'bnb-alloggio-corpo' }, domanda) : el('div', { class: 'bnb-alloggio-corpo' },
      domanda,
      el('div', { class: 'inc-campi' },
        el('label', { class: 'campo' }, el('span', { testo: 'Euro a persona a notte' }), el('input', { class: 'casella', inputmode: 'decimal', value: ora.euro ?? suggerita, placeholder: 'Es. 1,50', oninput: e => scrivi('euro', num(e.target.value)) })),
        el('label', { class: 'campo' }, el('span', { testo: 'Al massimo quante notti' }), el('input', { class: 'casella', inputmode: 'numeric', value: ora.maxNotti ?? '', placeholder: 'Vuoto: tutte', oninput: e => scrivi('maxNotti', num(e.target.value)) })),
        el('label', { class: 'campo' }, el('span', { testo: 'Non paga chi ha meno di (anni)' }), el('input', { class: 'casella', inputmode: 'numeric', value: ora.sottoEta ?? '', placeholder: 'Vuoto: pagano tutti', oninput: e => scrivi('sottoEta', num(e.target.value)) }))),
      el('div', { class: 'campo' }, el('span', { testo: 'Nei mesi (nessuno scelto: tutto l\'anno)' }),
        el('div', { class: 'chips' }, Array.from({ length: 12 }, (_, i) => i + 1).map(n => el('button', { class: 'chip', type: 'button', 'aria-pressed': String(mesi.includes(n)), onclick: () => { const l = new Set(mesi); l.has(n) ? l.delete(n) : l.add(n); x.cambia(d => { d.bnb ??= {}; d.bnb.tassa ??= {}; (d.bnb.tassa[k] ??= {}).mesi = [...l].sort((p, q) => p - q) }) } }, new Date(2026, n - 1, 15).toLocaleDateString('it-IT', { month: 'short' }))))),
      suggerita ? el('p', { class: 'piccolo', testo: `${suggerita} € l'avevi scritto nell'installazione: controlla che sia ancora giusto.` }) : null,
      x.prova ? el('p', { class: 'piccolo', testo: 'Nella prova le regole sono d\'esempio, non quelle vere del Comune.' }) : null))
}

function intestazione (x) {
  const { el, DATI } = x
  const i = DATI.bnb?.intestazione ?? {}
  const scrivi = (k, v) => { x.DATI.bnb ??= {}; (x.DATI.bnb.intestazione ??= {})[k] = v; clearTimeout(intestazione.t); intestazione.t = setTimeout(x.salva, 600) }
  return el('details', { class: 'bnb-alloggio inc-regola', open: !i.nome },
    el('summary', { class: 'bnb-alloggio-cima' }, el('div', { class: 'testo' }, el('b', { testo: 'Chi firma le ricevute' }), el('small', { testo: i.nome ? [i.nome, i.cf ? 'CF ' + i.cf : 'codice fiscale da scrivere'].join(' · ') : 'Da scrivere' }))),
    el('div', { class: 'bnb-alloggio-corpo' },
      el('div', { class: 'inc-campi' },
        el('label', { class: 'campo' }, el('span', { testo: 'Nome e cognome (o ragione sociale)' }), el('input', { class: 'casella', value: i.nome ?? '', oninput: e => scrivi('nome', e.target.value) })),
        el('label', { class: 'campo' }, el('span', { testo: 'Codice fiscale o partita IVA' }), el('input', { class: 'casella', value: i.cf ?? '', maxlength: 16, style: { textTransform: 'uppercase' }, oninput: e => scrivi('cf', e.target.value.toUpperCase()) })),
        el('label', { class: 'campo' }, el('span', { testo: 'Indirizzo' }), el('input', { class: 'casella', value: i.indirizzo ?? '', oninput: e => scrivi('indirizzo', e.target.value) }))),
      el('p', { class: 'piccolo', testo: 'La ricevuta è per chi affitta senza partita IVA. Con la partita IVA serve la fattura elettronica: lo vediamo con il commercialista.' })))
}

// la ricevuta: un foglio da stampare o salvare in PDF. Il numero si dà la prima volta e non cambia più.
function ricevuta (x, a, r) {
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))
  let ric = a.ricevuta
  if (!ric) {
    const anno = x.oggiISO().slice(0, 4)
    const numero = prossimaRicevuta(x.DATI, anno)
    const importo = contiDi(a).incassato
    ric = { numero, anno, giorno: x.oggiISO(), importo, bollo: importo > BOLLO_SOPRA }
    x.cambia(d => { d.bnb ??= {}; (d.bnb.ricevute ??= {})[anno] = numero; const b = d.raccolte.arrivi.find(y => y.id === a.id); if (b) b.ricevuta = ric })
  }
  const i = x.DATI.bnb?.intestazione ?? {}
  const al = (x.DATI.raccolte?.alloggi ?? []).find(y => y.nome === a.alloggio) ?? {}
  const tassa = a.tassa?.incassata && r.tassa.dovuta ? r.tassa.dovuta : 0
  const gma = iso => iso.split('-').reverse().join('/')
  const html = `<!doctype html><html lang="it"><head><meta charset="utf-8"><title>Ricevuta ${ric.numero}/${ric.anno}</title><style>
body{font-family:Georgia,serif;color:#222;max-width:640px;margin:40px auto;padding:0 24px;line-height:1.5}h1{font-size:22px;margin:24px 0 4px}
.chi{font-size:14px;color:#444}.riga{display:flex;justify-content:space-between;border-bottom:1px solid #ddd;padding:8px 0}.tot{font-weight:bold;border-bottom:2px solid #222}
.nota{font-size:12.5px;color:#555;margin-top:18px}.bollo{border:1px dashed #999;width:110px;height:120px;font-size:11px;color:#888;display:grid;place-items:center;text-align:center;float:right;margin-left:20px}
.firma{margin-top:50px;text-align:right}@media print{.stampa{display:none}}</style></head><body>
${ric.bollo ? '<div class="bollo">Marca da bollo<br>da 2 €</div>' : ''}
<div class="chi"><b>${esc(i.nome || '[nome e cognome]')}</b><br>${esc(i.indirizzo || '[indirizzo]')}<br>${i.cf ? 'Codice fiscale ' + esc(i.cf) : '[codice fiscale]'}</div>
<h1>Ricevuta n. ${ric.numero}/${ric.anno}</h1><div class="chi">del ${gma(ric.giorno)}</div>
<p>Ricevuto da <b>${esc(a.ospite)}</b> per il soggiorno in ${esc(a.alloggio)}${al.comune ? ', ' + esc(al.comune) : ''} dal ${gma(a.arrivo)} al ${gma(a.partenza)} (${r.notti} ${r.notti === 1 ? 'notte' : 'notti'})${al.cin ? `, CIN ${esc(al.cin)}` : ''}.</p>
<div class="riga"><span>Soggiorno</span><span>${euro(ric.importo)}</span></div>
${tassa ? `<div class="riga"><span>Imposta di soggiorno, riscossa per conto del Comune${al.comune ? ' di ' + esc(al.comune) : ''}</span><span>${euro(tassa)}</span></div>` : ''}
<div class="riga tot"><span>Totale</span><span>${euro(tondo(ric.importo + tassa))}</span></div>
<p class="nota">Operazione fuori dal campo di applicazione dell'IVA: locazione breve non imprenditoriale.${ric.bollo ? ' Imposta di bollo assolta sull\'originale.' : ''}</p>
<p class="firma">Firma ____________________</p>
<p class="stampa"><button onclick="print()">Stampa o salva in PDF</button></p></body></html>`
  const w = window.open('', '_blank')
  if (!w) return x.avviso('Il browser ha bloccato la finestra della ricevuta: permetti le finestre per Mirion e riprova.', 'no')
  w.document.write(html); w.document.close()
}

// ── pezzo 6: l'avvio guidato (installazione dei clienti) ──────────────────────
// Un riquadro in cima a Prenotazioni con i passi per partire; ogni passo si spunta da solo quando Mirion vede che è fatto (solo il
// calendario di Mirion nei portali lo segna l'host, perché Mirion non lo può vedere). Sparisce quando l'host lo chiude.
export function passiAvvio (DATI) {
  const alloggi = DATI.raccolte?.alloggi ?? []
  const arrivi = DATI.raccolte?.arrivi ?? []
  const comuni = [...new Set(alloggi.map(a => a.comune).filter(Boolean))]
  const avvio = DATI.bnb?.avvio ?? {}
  const i = DATI.bnb?.intestazione ?? {}
  return [
    { id: 'alloggi', fatto: alloggi.length > 0 && alloggi.every(a => a.nome && a.comune && a.cin), titolo: 'Scrivi i tuoi alloggi', testo: 'Nome, posti letto, Comune e CIN di ogni camera o appartamento.', dove: 'alloggio' },
    { id: 'calendari', fatto: alloggi.some(a => a.ical?.length), titolo: 'Collega i calendari di Airbnb e Booking', testo: 'Incolla il link iCal di ogni portale: le prenotazioni arrivano da sole.', dove: 'alloggio' },
    { id: 'uscita', fatto: Boolean(avvio.uscita), titolo: 'Metti il calendario di Mirion nei portali', testo: 'Così una notte presa su Booking si chiude anche su Airbnb. Quando l\'hai incollato, segnalo fatto.', dove: 'alloggio', aMano: true },
    { id: 'tassa', fatto: comuni.length > 0 && comuni.every(c => { const r = DATI.bnb?.tassa?.[chiaveComune(c)]; return r?.nessuna || Number(r?.euro) > 0 }), titolo: 'La tassa di soggiorno', testo: 'Dì se nel tuo Comune c\'è; se sì, euro a notte, notti massime ed esenti dal suo regolamento.', dove: 'incassi' },
    { id: 'ricevute', fatto: Boolean(i.nome && i.cf), titolo: 'Chi firma le ricevute', testo: 'Nome e codice fiscale, una volta sola.', dove: 'incassi' },
    { id: 'messaggi', fatto: alloggi.length > 0 && alloggi.every(a => !mancaAlloggio(a).length) && Boolean(DATI.bnb?.messaggi?.firma), titolo: 'Prepara i messaggi agli ospiti', testo: 'Orari, come si entra, wifi e telefono di ogni alloggio, e il nome con cui firmi.', dove: 'alloggio' },
    { id: 'modulo', fatto: arrivi.some(a => a.modulo?.mandato), titolo: 'Manda il modulo al primo ospite', testo: 'In «Schedine per la Questura», qui sotto: un link su WhatsApp e l\'ospite scrive i suoi dati.', dove: 'schedine' },
    { id: 'schedina', fatto: arrivi.some(a => ['pronta', 'caricata'].includes(a.schedina?.stato)), titolo: 'Prepara la prima schedina', testo: 'Controlli i dati, scarichi il file e lo carichi su Alloggiati Web con il tuo accesso.', dove: 'schedine' }
  ]
}

function avvioGuidato (x) {
  const { el, ic, DATI, tit } = x
  const avvio = DATI.bnb?.avvio
  if (!tit || !avvio || avvio.chiuso) return null
  const passi = passiAvvio(DATI)
  const fatti = passi.filter(p => p.fatto).length
  const vai = p => {
    if (p.dove === 'incassi') { location.hash = 'incassi'; return }
    if (p.dove === 'alloggio') { const al = DATI.raccolte?.alloggi?.[0]; if (al) { APERTO = al.id; x.disegna() } setTimeout(() => document.getElementById(al ? 'alloggio-' + al.id : '')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50); if (!al) document.querySelector('.bnb-alloggio, .sez:last-of-type')?.scrollIntoView({ behavior: 'smooth' }); return }
    document.querySelector('.bnb-schedina, .sez')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }
  const segna = (k, v) => x.cambia(d => { d.bnb ??= {}; d.bnb.avvio = { ...(d.bnb.avvio ?? {}), [k]: v } })
  return el('div', { class: 'bnb-avvio' },
    el('div', { class: 'bnb-avvio-cima' },
      el('div', {}, el('b', { testo: fatti === passi.length ? 'Mirion è pronto per il tuo B&B' : 'Per partire' }), el('small', { testo: fatti === passi.length ? 'Hai fatto tutti i passi. Se ti serve una mano, scrivi all\'assistenza.' : `${fatti} passi su ${passi.length}. Mirion li spunta da solo quando li fai.` })),
      el('div', { class: 'riga' },
        fatti < passi.length ? el('button', { class: 'quieto', type: 'button', onclick: () => rifaiPrimiPassi(x) }, ic('sparkle'), 'Procedura guidata') : null,
        el('button', { class: 'quieto', type: 'button', onclick: () => segna('chiuso', new Date().toISOString()) }, fatti === passi.length ? ic('check') : ic('x'), fatti === passi.length ? 'Chiudi' : 'Nascondi'))),
    el('div', { class: 'barretta' }, el('i', { style: { width: Math.round(fatti / passi.length * 100) + '%' } })),
    el('ol', { class: 'bnb-avvio-passi' }, passi.map(p => el('li', { class: p.fatto ? 'fatto' : '' },
      el('span', { class: 'bnb-avvio-segno' }, p.fatto ? ic('check') : null),
      el('div', { class: 'testo' }, el('b', { testo: p.titolo }), p.fatto ? null : el('small', { testo: p.testo })),
      p.fatto ? null : el('div', { class: 'azioni' },
        p.aMano ? el('button', { class: 'quieto', type: 'button', onclick: () => segna('uscita', new Date().toISOString()) }, ic('check'), 'Fatto') : null,
        el('button', { class: 'quieto', type: 'button', onclick: () => vai(p) }, ic('arrow-right'), 'Vai'))))))
}
