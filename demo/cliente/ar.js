// L'app del cliente di un idraulico o di un elettricista (3-12-2026): l'impresa inventata della demo, Termoidraulica Gallo. La cliente
// è la signora Ferrero della demo del gestionale: ha il preventivo della caldaia da accettare. Si chiede un intervento con le foto,
// si accetta il preventivo, si segue lo stato e si vede quando arriva il tecnico; il libretto dell'impianto ricorda la manutenzione.
export default {
  k: 'ar', attivita: 'Termoidraulica Gallo', sotto: 'Interventi e preventivi', icona: 'attrezzo', colori: ['#1f6fd1', '#2fa4c7'],
  titolo: 'L\'app del cliente dell\'idraulico e dell\'elettricista',
  spiega: 'Il cliente chiede un intervento con le foto, riceve il preventivo e lo accetta con un tocco, vede quando arriva il tecnico e trova il libretto dell\'impianto con la prossima manutenzione.',
  inizio: () => ({ prev: 'nuovo', richieste: [], tipo: 'guasto', urg: 'settimana', foto: 0, arriva: false, manut: false }),
  notifiche: () => [{ t: 'Nuovo preventivo', s: 'Caldaia a condensazione: guardalo e accettalo nell\'app.', quando: 'ieri, 18:40' }],
  ciao: () => 'Buongiorno signora Ferrero. Ha un preventivo da guardare.',
  guida: [
    { scheda: 'casa', t: 'Il lavoro a che punto è', d: 'Il cliente vede da solo dove siete arrivati: sopralluogo, preventivo, lavori. Meno telefonate per chiedere.' },
    { scheda: 'prev', t: 'Il preventivo da accettare', d: 'Il preventivo arriva nell\'app, chiaro, riga per riga. Il cliente lo accetta e sceglie il giorno.', fai: 'Toccate «Accetta» e poi «Accetto e fisso i lavori».' },
    { scheda: 'casa', t: 'Il tecnico sta arrivando', d: 'Il giorno dei lavori il cliente sa quando arrivate.', fai: 'Toccate «Simula: il tecnico sta arrivando».' },
    { scheda: 'chiedi', t: 'Una richiesta nuova', d: 'Il cliente sceglie il tipo di problema, aggiunge le foto e l\'urgenza. A voi arriva tutto in una casella.', fai: 'Scegliete «Perdita d\'acqua» e toccate «Manda la richiesta».' },
    { scheda: 'impianto', t: 'Il libretto dell\'impianto', d: 'Caldaia, documenti e manutenzione annuale, che il cliente prenota da solo quando glielo ricordate.' }
  ],
  schede: [
    { id: 'casa', nome: 'Home', icona: 'house', vista: home },
    { id: 'chiedi', nome: 'Chiedi', icona: 'plus', vista: chiedi },
    { id: 'prev', nome: 'Preventivi', icona: 'documento', punto: S => S.prev === 'nuovo' ? 1 : null, vista: preventivo },
    { id: 'impianto', nome: 'Impianto', icona: 'fuoco', vista: impianto }
  ]
}

const STATI = [['Richiesta ricevuta', 'Ci avete scritto il 28 novembre'], ['Sopralluogo', 'Fatto ieri da Paolo'], ['Preventivo', 'Da accettare'], ['Lavori fissati', 'Il giorno lo scegliete voi'], ['Lavoro finito', 'Con la fattura e il libretto aggiornato']]
const nStato = s => s.prev === 'nuovo' ? 2 : s.prev === 'ok' ? (s.arriva ? 4 : 3) : 2

function home (X) {
  const { h, S, riq, evid, voce, pill, bot, giorno } = X; const s = S()
  return [
    s.prev === 'ok' && !s.arriva
      ? evid('Lavori fissati', 'calendar-dots', h('p', {}, `Paolo arriva ${giorno(2)} alle 8:00 per la caldaia. Due giorni di lavoro.`),
          bot('Simula: il tecnico sta arrivando', 'auto', () => { X.cambia(z => { z.arriva = true }); X.notifica(X.A, 'Paolo è partito: arriva tra 20 minuti.', 300) }, 'chiaro pieno'))
      : s.arriva ? evid('Paolo sta arrivando', 'auto', h('p', {}, 'Arriva tra 20 minuti, con il furgone bianco Gallo.'), h('div', { class: 'barretta' }, h('i', { style: { width: '70%' } })), pill('ok', 'In viaggio'))
        : evid('Caldaia: preventivo da guardare', 'documento', h('p', {}, 'Paolo ha fatto il sopralluogo ieri. Il preventivo è pronto: lo potete accettare qui.'), bot('Guarda il preventivo', 'arrow-right', () => X.vai('prev'), 'pieno')),
    riq('Caldaia nuova', 'fuoco', X.passi(STATI, nStato(s))),
    s.richieste.length ? riq('Le vostre richieste', 'lista', s.richieste.map(r => voce(r.i, r.t, r.s, pill(r.ok ? 'ok' : 'att', r.ok ? 'Fissato' : 'Ricevuta')))) : null,
    riq(null, null, voce('telefono', 'Per un\'urgenza', 'Reperibili anche il sabato mattina', bot('Chiama', 'telefono', () => X.avviso('Nella vera app parte la chiamata all\'impresa.'), 'chiaro')))
  ]
}
const TIPI = [['guasto', 'Guasto caldaia', 'fuoco'], ['perdita', 'Perdita d\'acqua', 'goccia'], ['elettrico', 'Impianto elettrico', 'fulmine'], ['scarico', 'Scarico intasato', 'goccia'], ['altro', 'Altro', 'attrezzo']]
function chiedi (X) {
  const { h, S, riq } = X; const s = S()
  const testo = h('textarea', { class: 'casella', placeholder: 'Es. la caldaia si blocca e il display dice E10', 'aria-label': 'Cosa succede' })
  return [
    riq('Chiedete un intervento', 'plus', h('p', { class: 'piccolo' }, 'Arriva subito all\'impresa, con le foto. Vi rispondiamo con il giorno del sopralluogo.'),
      X.scelte(TIPI.map(([k, t]) => [k, t]), s.tipo, id => X.cambia(z => { z.tipo = id })),
      h('label', { class: 'campo' }, 'Cosa succede', testo),
      h('div', { class: 'riga' }, X.bot(s.foto ? `${s.foto} foto aggiunte` : 'Aggiungi foto o video', 'foto', () => X.cambia(z => { z.foto = Math.min(3, z.foto + 1) }), 'chiaro'), h('span', { class: 'piccolo' }, 'Aiutano a capire prima')),
      h('span', { class: 'piccolo' }, 'Quanto è urgente?'),
      X.scelte([['oggi', 'Oggi'], ['settimana', 'In settimana'], ['quando', 'Quando potete']], s.urg, id => X.cambia(z => { z.urg = id })),
      X.bot('Manda la richiesta', 'paper-plane-right', () => {
        const t = TIPI.find(x => x[0] === s.tipo); const d = testo.value.trim()
        X.cambia(z => { z.richieste.unshift({ i: t[2], t: t[1], s: (d || 'Senza descrizione') + (z.foto ? ` · ${z.foto} foto` : ''), ok: false }); z.foto = 0; z.scheda = 'casa' })
        X.avviso('Richiesta mandata a ' + X.A + '.')
        X.aGestionale(`Richiesta dall'app della signora Ferrero: ${t[1].toLowerCase()}${d ? `, «${d}»` : ''}. Mirion propone il sopralluogo ${X.giorno(1)} alle 14.`, 'Richieste')
        setTimeout(() => X.cambia(z => { if (z.richieste[0]) { z.richieste[0].ok = true; z.richieste[0].s = `Sopralluogo ${X.giorno(1)} alle 14 con Paolo` } }), 2600)
        X.notifica(X.A, `Sopralluogo fissato ${X.giorno(1)} alle 14 con Paolo.`, 2600)
      }, 'pieno'))
  ]
}
const RIGHE = [['Caldaia a condensazione 25 kW', 1650], ['Scarico fumi nuovo', 380], ['Smaltimento della vecchia caldaia', 90], ['Manodopera, 2 giorni', 560]]
function preventivo (X) {
  const { h, S, riq, evid, pill } = X; const s = S()
  const tot = RIGHE.reduce((a, r) => a + r[1], 0)
  return [
    evid('Caldaia a condensazione', 'documento', h('div', { class: 'riga spazio' }, h('span', { class: 'piccolo' }, 'Preventivo n. 2026/118 · valido 30 giorni'), pill(s.prev === 'ok' ? 'ok' : s.prev === 'mod' ? 'att' : '', s.prev === 'ok' ? 'Accettato' : s.prev === 'mod' ? 'Modifica chiesta' : 'Da accettare')),
      h('div', { class: 'doc' }, RIGHE.map(([t, e]) => h('div', { class: 'r' }, h('span', {}, t), h('span', {}, X.euro(e)))), h('div', { class: 'r tot' }, h('span', {}, 'Totale, IVA esclusa'), h('span', {}, X.euro(tot)))),
      h('p', { class: 'piccolo' }, 'Si può detrarre: vi mandiamo le carte per la detrazione a fine lavori.'),
      s.prev === 'ok' ? h('p', { class: 'piccolo' }, `Accettato. Lavori ${X.giorno(2)} e ${X.giorno(3)}, con Paolo.`)
        : h('div', { class: 'fila', style: { gridTemplateColumns: '1fr 1fr' } },
          X.bot('Chiedi una modifica', null, () => { X.cambia(z => { z.prev = 'mod' }); X.avviso('Richiesta di modifica mandata.'); X.aGestionale('La signora Ferrero chiede una modifica al preventivo della caldaia.', 'Preventivi') }, 'bordo'),
          X.bot('Accetta', 'check', () => accetta(X)))),
    riq('Pagamento', 'euro', h('p', { class: 'piccolo' }, 'Acconto del 30% alla conferma, il resto a fine lavori. Con il bonifico o con la carta, dall\'app.'))
  ]
}
function accetta (X) {
  X.foglio('Accettare il preventivo?', X.h('p', {}, 'Scegliete il giorno dei lavori. Paolo vi conferma il giorno prima.'),
    X.scelte([[2, X.giorno(2)], [3, X.giorno(3)], [6, X.giorno(6)]], 2, () => {}),
    X.bot('Accetto e fisso i lavori', 'check', () => { X.chiudi(); X.cambia(z => { z.prev = 'ok' }); X.avviso('Preventivo accettato.')
      X.aGestionale(`La signora Ferrero ha accettato il preventivo della caldaia (2.680 €). Lavori in agenda ${X.giorno(2)} con Paolo; la caldaia è da ordinare.`, 'Cantieri')
      X.notifica(X.A, `Grazie! Lavori ${X.giorno(2)} alle 8 con Paolo.`) }, 'pieno'))
}
function impianto (X) {
  const { h, S, riq, voce, pill } = X; const s = S()
  return [
    riq('Il vostro impianto', 'fuoco', voce('fuoco', 'Caldaia murale, 2008', 'Da sostituire: preventivo in corso'), voce('goccia', 'Scaldabagno elettrico', 'Bagno di servizio'), voce('fulmine', 'Quadro elettrico', 'Controllato nel 2025')),
    riq('Manutenzione', 'calendar-dots', voce('check-circle', 'Ultima manutenzione', 'Ottobre 2025 · fumi a posto'), voce('calendar-dots', 'Prossima', 'Ottobre 2026: ve lo ricordiamo noi un mese prima', s.manut ? pill('ok', 'Prenotata') : null),
      s.manut ? null : X.bot('Prenota la manutenzione', 'calendar-plus', () => { X.cambia(z => { z.manut = true }); X.avviso('Manutenzione prenotata.'); X.aGestionale('La signora Ferrero ha prenotato la manutenzione annuale dall\'app.', 'Manutenzioni') }, 'chiaro pieno')),
    riq('Documenti', 'documento', voce('documento', 'Libretto d\'impianto', 'PDF'), voce('documento', 'Fattura 2025/412', 'Manutenzione · pagata'), voce('documento', 'Dichiarazione di conformità', 'Impianto elettrico'))
  ]
}
