// «Prima di cominciare»: la procedura guidata che l'host fa da solo la prima volta che entra (Marco, 3-12-2026: «quarda cosa possiamo
// fare per renderla istallabile in poco tempo, così espandiamo dove vogliamo»). Sei schermate brevi: la struttura, gli alloggi, i
// calendari di Airbnb e Booking, la tassa di soggiorno, l'arrivo degli ospiti, e alla fine cosa resta. Ogni schermata si può saltare;
// quello che manca lo ritrova poi nel riquadro «Per partire» di Prenotazioni. Così la chiamata con Marco scende a 15-20 minuti: restano
// il calendario di Mirion nei portali, il primo modulo e la prima schedina.
// Riceve gli stessi attrezzi di bnb.js (x). Scrive solo nei dati del cliente, come le altre pagine.

import { chiaveComune } from './bnb-soldi.js'
import { leggiCalendari } from './bnb.js'
import { FUORI, apri as apriFuori } from './pagine-fuori.js'

const PASSI = [
  { id: 'ciao', titolo: 'Benvenuto' },
  { id: 'tu', titolo: 'La tua struttura' },
  { id: 'alloggi', titolo: 'I tuoi alloggi' },
  { id: 'calendari', titolo: 'I calendari dei portali' },
  { id: 'tassa', titolo: 'La tassa di soggiorno' },
  { id: 'arrivo', titolo: 'L\'arrivo degli ospiti' },
  { id: 'fine', titolo: 'Fatto' }
]
const fonteDaUrl = u => { try { const h = new URL(u).hostname; return /airbnb\./.test(h) ? 'airbnb' : /booking\.com$/.test(h) ? 'booking' : /(vrbo|homeaway)\./.test(h) ? 'vrbo' : /smoobu\.com$/.test(h) ? 'smoobu' : 'altro' } catch { return 'altro' } }
const linkBuono = u => /^https:\/\/[^\s]+\.[^\s]+$/.test(u)
const nuovoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6)

let B = null // la bozza: quello che l'host sta scrivendo, prima di «Avanti»
let ERRORE = ''

// la procedura si apre da sola al primo ingresso del titolare di un B&B, finché non la finisce o la salta
export function vedePrimiPassi (DATI, ruolo, assist) {
  const a = DATI?.bnb?.avvio
  if (assist || ruolo !== 'titolare' || DATI?.cervello?.settore !== 'bnb' || !a || a.guidato || a.chiuso) return false
  return !(DATI.raccolte?.alloggi ?? []).length || a.passo != null
}

function bozza (DATI) {
  const i = DATI.bnb?.intestazione ?? {}
  const alloggi = (DATI.raccolte?.alloggi ?? []).map(a => ({
    id: a.id, nome: a.nome ?? '', posti: a.posti ?? 2, comune: a.comune ?? '', indirizzo: a.indirizzo ?? '', cin: a.cin ?? '',
    airbnb: '', booking: '', altro: '', collegati: (a.ical ?? []).map(c => c.fonte),
    oraCheckin: a.oraCheckin ?? '', oraCheckout: a.oraCheckout ?? '', chiavi: a.chiavi ?? '', wifi: a.wifi ?? '', wifiPassword: a.wifiPassword ?? '', telefono: a.telefono ?? ''
  }))
  return {
    attivita: DATI.cervello?.attivita ?? '', nome: i.nome ?? '', cf: i.cf ?? '', telefono: alloggi.find(a => a.telefono)?.telefono ?? '', firma: DATI.bnb?.messaggi?.firma ?? '',
    alloggi: alloggi.length ? alloggi : [vuoto(1)],
    tassa: structuredClone(DATI.bnb?.tassa ?? {}),
    uguali: true
  }
}
const vuoto = n => ({ id: nuovoId(), nuovo: true, nome: n === 1 ? '' : `Alloggio ${n}`, posti: 2, comune: '', indirizzo: '', cin: '', airbnb: '', booking: '', altro: '', collegati: [], oraCheckin: '15:00–20:00', oraCheckout: 'entro le 10:00', chiavi: '', wifi: '', wifiPassword: '', telefono: '' })
const comuni = () => [...new Set(B.alloggi.map(a => a.comune.trim()).filter(Boolean))]

// mette la bozza nei dati del cliente (una volta per «Avanti»)
function metti (x, passo) {
  const b = B
  x.cambia(d => {
    d.cervello ??= {}; if (b.attivita.trim()) d.cervello.attivita = b.attivita.trim()
    d.bnb ??= {}
    d.bnb.intestazione = { ...(d.bnb.intestazione ?? {}), nome: b.nome.trim(), cf: b.cf.trim().toUpperCase() }
    d.bnb.messaggi = { ...(d.bnb.messaggi ?? {}), firma: b.firma.trim() || b.nome.trim().split(' ')[0] || '' }
    d.raccolte ??= {}; d.raccolte.alloggi ??= []
    const vivi = new Set(b.alloggi.map(a => a.id))
    // un alloggio tolto qui sparisce solo se non ha prenotazioni
    d.raccolte.alloggi = d.raccolte.alloggi.filter(a => vivi.has(a.id) || (d.raccolte.arrivi ?? []).some(p => p.alloggio === a.nome))
    for (const a of b.alloggi) {
      let al = d.raccolte.alloggi.find(y => y.id === a.id)
      if (!al) { al = { id: a.id, ical: [], creato: new Date().toISOString() }; d.raccolte.alloggi.push(al) }
      Object.assign(al, { nome: a.nome.trim() || al.nome || 'Alloggio', posti: Number(a.posti) || 2, comune: a.comune.trim(), indirizzo: a.indirizzo.trim(), cin: a.cin.trim().toUpperCase() })
      const primo = b.alloggi[0]
      const src = b.uguali ? primo : a
      for (const k of ['oraCheckin', 'oraCheckout', 'wifi']) al[k] = String(src[k] ?? '').trim()
      for (const k of ['chiavi', 'wifiPassword']) al[k] = String(a[k] ?? '').trim() // la porta e la password cambiano da alloggio ad alloggio
      al.telefono = String(a.telefono || b.telefono || '').trim()
      al.ical ??= []
      for (const k of ['airbnb', 'booking', 'altro']) {
        const u = a[k].trim()
        if (u && linkBuono(u) && !al.ical.some(c => c.url === u)) { al.ical.push({ fonte: fonteDaUrl(u), url: u, aggiunto: new Date().toISOString() }); a.collegati.push(fonteDaUrl(u)); a[k] = '' }
      }
    }
    d.bnb.tassa = { ...(d.bnb.tassa ?? {}), ...b.tassa }
    d.bnb.avvio = { ...(d.bnb.avvio ?? {}), passo }
  })
}

export function pPrimiPassi (x) {
  const { el, ic, DATI } = x
  B ??= bozza(DATI)
  const i = Math.min(Math.max(Number(DATI.bnb?.avvio?.passo ?? 0), 0), PASSI.length - 1)
  const P = PASSI[i]
  const vai = n => { ERRORE = ''; metti(x, n); window.scrollTo({ top: 0, behavior: 'smooth' }) }
  const salta = () => x.cambia(d => { d.bnb ??= {}; d.bnb.avvio = { ...(d.bnb.avvio ?? {}), guidato: 'saltato ' + new Date().toISOString(), passo: undefined } })
  const casella = (o, k, t, attr = {}) => el('label', { class: 'campo' }, el('span', { testo: t }),
    el('input', { class: 'casella', value: o[k] ?? '', oninput: e => { o[k] = e.target.value }, ...attr }))
  const errore = ERRORE ? el('p', { class: 'errore', role: 'alert', testo: ERRORE }) : null
  const avanti = (testo = 'Avanti', controlla = () => '') => el('button', { class: 'bot', type: 'button', onclick: () => { const e = controlla(); if (e) { ERRORE = e; x.disegna(); return } vai(i + 1) } }, testo, ic('arrow-right'))
  const indietro = i > 0 ? el('button', { class: 'quieto', type: 'button', onclick: () => vai(i - 1) }, ic('arrow-left'), 'Indietro') : null
  const piede = (...destra) => el('div', { class: 'pp-piede' }, indietro ?? el('span'), el('div', { class: 'riga' }, destra))

  let corpo
  if (P.id === 'ciao') {
    corpo = [
      el('p', { class: 'pp-grande', testo: `Ciao${DATI.bnb?.intestazione?.nome ? ' ' + DATI.bnb.intestazione.nome.split(' ')[0] : ''}! Prepariamo Mirion per ${DATI.cervello?.attivita || 'il tuo B&B'}.` }),
      el('p', { testo: 'Cinque domande, circa 10 minuti. Tieni a portata di mano:' }),
      el('ul', { class: 'pp-lista' },
        el('li', { testo: 'il CIN di ogni camera o appartamento;' }),
        el('li', { testo: 'l\'accesso ad Airbnb e a Booking (per copiare il link del calendario);' }),
        el('li', { testo: 'quanto si paga di tassa di soggiorno nel tuo Comune, se c\'è.' })),
      el('p', { class: 'piccolo', testo: 'Puoi fermarti quando vuoi: quello che scrivi resta, e quello che salti lo ritrovi in «Per partire».' }),
      el('div', { class: 'pp-piede' }, el('button', { class: 'quieto', type: 'button', onclick: salta }, 'Lo faccio dopo'), avanti('Cominciamo'))
    ]
  } else if (P.id === 'tu') {
    corpo = [
      el('div', { class: 'pp-campi' },
        casella(B, 'attivita', 'Il nome della struttura', { placeholder: 'Es. B&B Il Glicine' }),
        casella(B, 'nome', 'Il tuo nome e cognome (o la ragione sociale)', { autocomplete: 'name' }),
        casella(B, 'cf', 'Codice fiscale o partita IVA, per le ricevute', { maxlength: 16, style: { textTransform: 'uppercase' } }),
        casella(B, 'telefono', 'Il telefono che dai agli ospiti per le urgenze', { inputmode: 'tel', autocomplete: 'tel' }),
        casella(B, 'firma', 'Come firmi i messaggi agli ospiti', { placeholder: 'Es. Paola, B&B Il Glicine' })),
      piede(avanti('Avanti', () => B.nome.trim() ? '' : 'Scrivi almeno il tuo nome: va sulle ricevute.'))
    ]
  } else if (P.id === 'alloggi') {
    corpo = [
      el('p', { class: 'piccolo' }, 'Una scheda per ogni camera o appartamento che affitti. Il CIN lo trovi nella BDSR del Ministero o nell\'annuncio di Airbnb; se non lo hai sotto mano, lo scrivi dopo. ', apriFuori(el, FUORI.bdsr, 'Apri la BDSR')),
      B.alloggi.map((a, n) => el('div', { class: 'pp-alloggio' },
        el('div', { class: 'pp-alloggio-cima' }, el('b', { testo: `Alloggio ${n + 1}` }),
          B.alloggi.length > 1 ? el('button', { class: 'quieto pericolo', type: 'button', onclick: () => { B.alloggi.splice(n, 1); x.disegna() } }, ic('trash'), 'Togli') : null),
        el('div', { class: 'pp-campi' },
          casella(a, 'nome', 'Nome', { placeholder: 'Es. Camera Glicine' }),
          casella(a, 'posti', 'Posti letto', { inputmode: 'numeric' }),
          casella(a, 'comune', 'Comune', { placeholder: 'Es. Ivrea' }),
          casella(a, 'indirizzo', 'Indirizzo', { placeholder: 'Via e numero' }),
          casella(a, 'cin', 'CIN', { placeholder: 'Es. IT001125C2XXXXXXXX', maxlength: 30, style: { textTransform: 'uppercase' } })))),
      el('button', { class: 'quieto', type: 'button', onclick: () => { B.alloggi.push(vuoto(B.alloggi.length + 1)); x.disegna() } }, ic('plus'), 'Aggiungi un alloggio'),
      piede(avanti('Avanti', () => B.alloggi.some(a => !a.nome.trim() || !a.comune.trim()) ? 'Per ogni alloggio servono almeno il nome e il Comune.' : ''))
    ]
  } else if (P.id === 'calendari') {
    const riga = (a, k, t, segnaposto) => {
      const gia = a.collegati.includes(k)
      return gia ? el('div', { class: 'voce-riga' }, el('div', { class: 'icona-tonda' }, ic('check')), el('div', { class: 'testo' }, el('b', { testo: t }), el('small', { testo: 'Già collegato' })))
        : casella(a, k, t, { placeholder: segnaposto, inputmode: 'url' })
    }
    corpo = [
      el('p', { class: 'piccolo', testo: 'Incolla il link del calendario (iCal) di ogni portale: da qui in poi le prenotazioni arrivano in Mirion da sole. Se un alloggio non è su un portale, lascia vuoto.' }),
      el('details', { class: 'bnb-come' }, el('summary', { testo: 'Dove trovo il link?' }),
        el('p', {}, el('b', { testo: 'Airbnb: ' }), 'Calendario → scegli l\'annuncio → Disponibilità → Collega calendari → Esporta calendario. Copia il link.', ' ', apriFuori(el, FUORI.airbnbCalendario, 'Apri il calendario di Airbnb')),
        el('p', {}, el('b', { testo: 'Booking: ' }), 'Extranet → Tariffe e disponibilità → Sincronizza calendari → Aggiungi connessione calendario → Esporta. Copia il link.', ' ', apriFuori(el, FUORI.bookingExtranet, 'Apri l\'Extranet di Booking')),
        el('p', {}, el('b', { testo: 'Vrbo, Smoobu, Octorate e gli altri: ' }), 'nelle impostazioni dell\'alloggio c\'è il link iCal da esportare.')),
      B.alloggi.map(a => el('div', { class: 'pp-alloggio' }, el('b', { testo: a.nome || 'Alloggio' }),
        el('div', { class: 'pp-campi uno' }, riga(a, 'airbnb', 'Airbnb', 'https://www.airbnb.it/calendar/ical/…'), riga(a, 'booking', 'Booking', 'https://ical.booking.com/v1/export?t=…'), casella(a, 'altro', 'Un altro portale (facoltativo)', { placeholder: 'https://…', inputmode: 'url' })))),
      piede(el('button', { class: 'quieto', type: 'button', onclick: () => vai(i + 1) }, 'Lo faccio dopo'),
        avanti('Avanti', () => B.alloggi.some(a => ['airbnb', 'booking', 'altro'].some(k => a[k].trim() && !linkBuono(a[k].trim()))) ? 'Un link non va: deve iniziare con https:// (copialo dal portale come spiegato sopra).' : ''))
    ]
  } else if (P.id === 'tassa') {
    const lista = comuni()
    corpo = [
      el('p', { class: 'piccolo', testo: 'Le regole le trovi sul sito del tuo Comune («imposta di soggiorno») o all\'ufficio tributi. Mirion poi conta la tassa di ogni soggiorno e la mette nelle ricevute e nei messaggi.' }),
      lista.length ? lista.map(c => {
        const k = chiaveComune(c), r = (B.tassa[k] ??= {})
        const c_e = r.nessuna ? false : r.si || r.euro ? true : null
        const num = (campo, t, ph) => el('label', { class: 'campo' }, el('span', { testo: t }), el('input', { class: 'casella', inputmode: 'decimal', value: r[campo] ?? '', placeholder: ph, oninput: e => { const v = e.target.value.trim(); r[campo] = v === '' ? null : Number(v.replace(',', '.')) || null } }))
        return el('div', { class: 'pp-alloggio' }, el('b', { testo: `A ${c} c'è la tassa di soggiorno?` }),
          el('div', { class: 'chips' },
            el('button', { class: 'chip', type: 'button', 'aria-pressed': String(c_e === true), onclick: () => { B.tassa[k] = { ...r, nessuna: undefined, si: true }; x.disegna() } }, 'Sì'),
            el('button', { class: 'chip', type: 'button', 'aria-pressed': String(c_e === false), onclick: () => { B.tassa[k] = { nessuna: true }; x.disegna() } }, 'No'),
            el('button', { class: 'chip', type: 'button', 'aria-pressed': String(c_e === null), onclick: () => { delete B.tassa[k]; x.disegna() } }, 'Non lo so ancora')),
          c_e ? el('div', { class: 'pp-campi' }, num('euro', 'Euro a persona a notte', 'Es. 1,50'), num('maxNotti', 'Al massimo quante notti', 'Vuoto: tutte'), num('sottoEta', 'Non paga chi ha meno di (anni)', 'Vuoto: pagano tutti')) : null)
      }) : el('p', { testo: 'Prima scrivi il Comune degli alloggi.' }),
      piede(avanti('Avanti', () => Object.entries(B.tassa).some(([, r]) => r?.si && !(Number(r.euro) > 0)) ? 'Dove c\'è la tassa, scrivi quanti euro a persona a notte (o scegli «Non lo so ancora»).' : ''))
    ]
  } else if (P.id === 'arrivo') {
    const primo = B.alloggi[0]
    corpo = [
      el('p', { class: 'piccolo', testo: 'Lo scrivi una volta: Mirion lo mette nei messaggi agli ospiti, nella loro lingua. La password del wifi e il modo di entrare vanno solo nelle istruzioni del giorno prima.' }),
      B.alloggi.length > 1 ? el('label', { class: 'pp-spunta' }, el('input', { type: 'checkbox', checked: B.uguali, onchange: e => { B.uguali = e.target.checked; x.disegna() } }), 'Orari e wifi uguali per tutti gli alloggi') : null,
      B.alloggi.map((a, n) => el('div', { class: 'pp-alloggio' }, el('b', { testo: a.nome || 'Alloggio' }),
        el('div', { class: 'pp-campi' },
          !B.uguali || n === 0 ? [casella(a, 'oraCheckin', 'Orario di arrivo', { placeholder: 'Es. 15:00–20:00' }), casella(a, 'oraCheckout', 'Orario di partenza', { placeholder: 'Es. entro le 10:00' }), casella(a, 'wifi', 'Nome del wifi')] : null,
          casella(a, 'chiavi', 'Come si entra', { placeholder: 'Es. cassetta a destra del portone, codice 4821' }),
          casella(a, 'wifiPassword', 'Password del wifi')))),
      B.uguali && B.alloggi.length > 1 ? el('p', { class: 'piccolo', testo: `Gli orari e il wifi di ${primo.nome || 'Alloggio 1'} valgono per tutti.` }) : null,
      piede(el('button', { class: 'quieto', type: 'button', onclick: () => vai(i + 1) }, 'Lo faccio dopo'), avanti())
    ]
  } else {
    // la fine: cosa è pronto, cosa resta (con Marco o da soli), e l'assistenza
    const al = DATI.raccolte?.alloggi ?? []
    const conCal = al.filter(a => a.ical?.length).length
    if (conCal && !pPrimiPassi.letti) { pPrimiPassi.letti = true; setTimeout(() => leggiCalendari(x, { muto: true }), 0) }
    const fatto = (ok, t) => el('li', { class: ok ? 'fatto' : '' }, el('span', { class: 'bnb-avvio-segno' }, ok ? ic('check') : null), el('div', { class: 'testo' }, el('b', { testo: t })))
    const apriAssistenza = async () => { try { await x.server('POST', '/assistenza/apri'); x.avviso('Fatto: l\'assistenza di Mirion può guardare il tuo Mirion per 24 ore. Ti chiamiamo noi.') } catch (e) { x.avviso(e.message, 'no') } }
    corpo = [
      el('p', { class: 'pp-grande', testo: 'Mirion è quasi pronto.' }),
      el('ol', { class: 'bnb-avvio-passi' },
        fatto(al.length > 0, `${al.length} ${al.length === 1 ? 'alloggio' : 'alloggi'}${al.some(a => !a.cin) ? ' (manca qualche CIN)' : ''}`),
        fatto(conCal > 0, conCal ? `Calendari collegati per ${conCal} ${conCal === 1 ? 'alloggio' : 'alloggi'}: le prenotazioni arrivano da sole` : 'I calendari dei portali: li colleghi in Prenotazioni'),
        fatto(comuni().every(c => { const r = DATI.bnb?.tassa?.[chiaveComune(c)]; return r?.nessuna || Number(r?.euro) > 0 }), 'La tassa di soggiorno'),
        fatto(Boolean(DATI.bnb?.intestazione?.nome && DATI.bnb?.intestazione?.cf), 'Chi firma le ricevute')),
      el('p', { testo: 'Restano tre cose, che si fanno meglio insieme (15-20 minuti, anche al telefono): mettere il calendario di Mirion su Airbnb e Booking, mandare il modulo al primo ospite e preparare la prima schedina per la Questura.' }),
      el('div', { class: 'pp-alloggio' }, el('b', { testo: 'Vuoi che l\'assistenza ti guidi a distanza?' }),
        el('p', { class: 'piccolo', testo: 'Fallo entrare per 24 ore: vede il tuo Mirion, guarda soltanto, non vede i documenti degli ospiti. Lo chiudi quando vuoi da Profilo.' }),
        el('div', { class: 'riga' }, el('button', { class: 'quieto', type: 'button', disabled: x.prova, onclick: apriAssistenza }, ic('users-three'), 'Fai entrare l\'assistenza per 24 ore'))),
      el('div', { class: 'pp-alloggio' }, el('b', { testo: 'Mirion come app' }),
        el('p', { class: 'piccolo', testo: 'Sul telefono: Chrome o Safari → «Aggiungi alla schermata Home». Sul computer: Chrome o Edge → l\'icona di installazione nella barra dell\'indirizzo.' })),
      piede(el('button', { class: 'bot', type: 'button', onclick: () => { B = null; x.cambia(d => { d.bnb.avvio = { ...(d.bnb.avvio ?? {}), guidato: new Date().toISOString(), passo: undefined } }); location.hash = 'prenotazioni' } }, 'Apri Mirion', ic('arrow-right')))
    ]
  }

  return el('div', { class: 'primi-passi' },
    el('header', { class: 'pp-testa' },
      el('small', { class: 'sopra', testo: i === 0 || i === PASSI.length - 1 ? 'Prima di cominciare' : `Passo ${i} di ${PASSI.length - 2}` }),
      el('h1', { testo: P.titolo }),
      el('div', { class: 'barretta' }, el('i', { style: { width: Math.round(i / (PASSI.length - 1) * 100) + '%' } }))),
    corpo, errore)
}

// «Rifai la procedura guidata», dal riquadro «Per partire»
export const rifaiPrimiPassi = x => { B = null; ERRORE = ''; x.cambia(d => { d.bnb ??= {}; d.bnb.avvio = { ...(d.bnb.avvio ?? {}), guidato: undefined, chiuso: undefined, passo: 1 } }) }
