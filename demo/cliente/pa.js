// L'app dell'iscritto di una palestra (3-12-2026): la palestra inventata della demo, Officina Fitness. L'iscritta (Giulia) prenota i
// corsi, entra in lista d'attesa quando sono pieni, entra con il codice, rinnova l'abbonamento e apre la scheda su Mirion Fit (l'app
// degli allenamenti che c'è già: qui si vede solo il collegamento). I prezzi sono quelli inventati della palestra.
export default {
  k: 'pa', attivita: 'Officina Fitness', sotto: 'La tua palestra', icona: 'manubrio', colori: ['#e0592a', '#f0a03a'],
  titolo: 'L\'app dell\'iscritto della palestra',
  spiega: 'L\'iscritto prenota i corsi e la lista d\'attesa, entra con il codice sul telefono, rinnova l\'abbonamento prima che scada e apre la scheda del trainer su Mirion Fit.',
  inizio: () => ({ g: 0, pren: { 'f-0-19': 'attesa' }, rinnovo: false }),
  notifiche: () => [{ t: 'Abbonamento in scadenza', s: 'Il tuo trimestrale scade tra 9 giorni. Rinnova dall\'app.', quando: 'stamattina' }],
  ciao: () => 'Ciao Giulia, oggi ci vediamo?',
  guida: [
    { scheda: 'corsi', t: 'I corsi della settimana', d: 'L\'iscritto vede i posti liberi e prenota. Se è pieno, entra in lista d\'attesa.', fai: 'Toccate «Prenota» sullo yoga.' },
    { scheda: 'corsi', t: 'La lista d\'attesa che si muove da sola', d: 'Quando qualcuno lascia il posto, va al primo in attesa, che riceve l\'avviso.', fai: 'Toccate «Simula: si libera un posto».' },
    { scheda: 'ingresso', t: 'L\'ingresso e l\'abbonamento', d: 'Si entra con il codice sul telefono. L\'abbonamento in scadenza si rinnova dall\'app.', fai: 'Toccate «Rinnova».' },
    { scheda: 'allena', t: 'La scheda su Mirion Fit', d: 'La scheda del trainer si apre su Mirion Fit, con le animazioni degli esercizi.' }
  ],
  schede: [
    { id: 'corsi', nome: 'Corsi', icona: 'calendar-dots', vista: corsi },
    { id: 'ingresso', nome: 'Ingresso', icona: 'qr', vista: ingresso },
    { id: 'allena', nome: 'Allenati', icona: 'manubrio', vista: allenati }
  ]
}

const CORSI = [['p', '9:30', 'Pilates', 'Sara', 14], ['s', '18:30', 'Spinning', 'Davide', 16], ['f', '19:00', 'Functional', 'Luca', 20], ['y', '20:15', 'Yoga', 'Sara', 18]]
// posti presi, fissi per giorno e corso; oggi il functional delle 19 è pieno (come nella demo del gestionale)
const presi = (g, c) => g === 0 && c[0] === 'f' ? c[4] : g === 0 && (c[0] === 'p' || c[0] === 's') ? c[4] : Math.min(c[4], 6 + ((g * 5 + c[4]) % 11))

function corsi (X) {
  const { h, S, riq } = X; const s = S()
  return [
    X.scelte([0, 1, 2, 3, 4, 5].map(g => { const [a, b] = X.giornoBreve(g); return [g, g === 0 ? 'oggi' : a, b] }), s.g, id => X.cambia(z => { z.g = id }), { scorre: true }),
    riq('I corsi di ' + X.giorno(s.g), 'manubrio', CORSI.map(c => {
      const k = `${c[0]}-${s.g}-${c[1].split(':')[0]}`; const st = s.pren[k]; const p = presi(s.g, c) + (st === 'ok' ? 1 : 0); const pieno = p >= c[4]
      const destra = st === 'ok' ? h('button', { class: 'chip', type: 'button', 'aria-pressed': 'true', onclick: () => { X.cambia(z => { delete z.pren[k] }); X.avviso('Prenotazione tolta: il posto va a chi è in attesa.'); X.aGestionale(`Giulia Rosso ha lasciato il posto a ${c[2].toLowerCase()} delle ${c[1]}: Mirion lo dà al primo in lista d'attesa.`, 'Corsi') } }, 'Prenotato')
        : st === 'attesa' ? X.pill('att', 'In attesa, 2ª')
          : h('button', { class: 'chip', type: 'button', onclick: () => {
            if (pieno) { X.cambia(z => { z.pren[k] = 'attesa' }); X.avviso('Sei in lista d\'attesa: se si libera un posto ti avvisiamo.'); X.aGestionale(`Giulia Rosso in lista d'attesa per ${c[2].toLowerCase()} delle ${c[1]}.`, 'Corsi'); return }
            X.cambia(z => { z.pren[k] = 'ok' }); X.avviso(`Prenotato: ${c[2]} ${X.giorno(s.g)} alle ${c[1]}.`)
            X.aGestionale(`Giulia Rosso ha prenotato ${c[2].toLowerCase()} ${X.giorno(s.g)} alle ${c[1]} (${p + 1}/${c[4]}).`, 'Corsi') } }, pieno ? 'Lista d\'attesa' : 'Prenota')
      return X.voce('manubrio', `${c[1]} · ${c[2]}`, `${c[3]} · ${Math.min(p, c[4])} su ${c[4]}${pieno && st !== 'ok' ? ' · pieno' : ''}`, destra)
    })),
    s.pren['f-0-19'] === 'attesa' ? X.bot('Simula: si libera un posto', 'bell', () => { X.cambia(z => { z.pren['f-0-19'] = 'ok' }); X.notifica(X.A, 'Si è liberato un posto a functional delle 19: è tuo!', 300)
      X.aGestionale('Un posto libero a functional delle 19: Mirion l\'ha dato a Giulia Rosso, prima in lista d\'attesa, e l\'ha avvisata.', 'Corsi') }, 'bordo pieno') : null
  ]
}
function ingresso (X) {
  const { h, S, evid, riq, voce, pill } = X; const s = S()
  return [
    evid('Il tuo ingresso', 'qr', X.qr('officina-giulia'), h('p', { class: 'piccolo', style: { textAlign: 'center' } }, 'Avvicina il telefono al lettore all\'ingresso.')),
    riq('Abbonamento', 'documento', voce('calendar-dots', s.rinnovo ? 'Trimestrale, rinnovato' : 'Trimestrale', s.rinnovo ? 'Fino a marzo' : 'Scade tra 9 giorni', pill(s.rinnovo ? 'ok' : 'att', s.rinnovo ? 'Attivo' : 'In scadenza')),
      voce('check-circle', 'Certificato medico', 'Valido fino a settembre 2027'),
      s.rinnovo ? null : X.bot('Rinnova: trimestrale 165 €', 'euro', () => { X.cambia(z => { z.rinnovo = true }); X.avviso('Rinnovato! Ricevuta nella mail.'); X.aGestionale('Giulia Rosso ha rinnovato il trimestrale dall\'app (165 €, pagato con la carta).', 'Incassi') }, 'pieno')),
    riq('Questo mese', 'grafico', h('div', { class: 'fila' }, h('div', {}, h('b', {}, '9'), h('span', {}, 'ingressi')), h('div', {}, h('b', {}, '4'), h('span', {}, 'corsi')), h('div', {}, h('b', {}, '3'), h('span', {}, 'settimane di fila'))))
  ]
}
function allenati (X) {
  const { h, evid, riq, voce } = X
  return [
    evid('La tua scheda su Mirion Fit', 'manubrio', h('p', { class: 'piccolo' }, 'Luca ti ha mandato la scheda nuova lunedì. Gli allenamenti li segui su Mirion Fit, con le animazioni degli esercizi.'),
      voce('manubrio', 'Giorno A · gambe e glutei', '6 esercizi · 50 minuti'), voce('manubrio', 'Giorno B · parte alta', '7 esercizi · 45 minuti'),
      X.bot('Apri in Mirion Fit', 'arrow-square-out', () => X.avviso('Nella vera app si apre Mirion Fit, già collegata al tuo trainer.'), 'pieno')),
    riq('Scrivi al tuo trainer', 'chat', voce('chat', 'Luca', 'Risponde in giornata, di solito la sera', X.bot('Scrivi', null, () => { X.avviso('Messaggio mandato a Luca.'); X.aGestionale('Giulia Rosso ha scritto a Luca dall\'app.', 'Trainer') }, 'chiaro')))
  ]
}
