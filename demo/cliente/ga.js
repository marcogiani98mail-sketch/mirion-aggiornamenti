// L'app di chi va in montagna con le guide (3-12-2026): l'ufficio inventato della demo, Guide della Valle Orco a Ceresole Reale.
// Il cliente (famiglia Keller, ciaspolata di sabato come nella demo del gestionale) prenota un'uscita o una lezione, paga la caparra,
// firma la liberatoria, controlla l'attrezzatura e riceve la conferma con il meteo la sera prima. I prezzi sono quelli inventati.
export default {
  k: 'ga', attivita: 'Guide della Valle Orco', sotto: 'Uscite e lezioni', icona: 'montagna', colori: ['#2f7d5b', '#4aa3a0'],
  titolo: 'L\'app di chi va in montagna con voi',
  spiega: 'Il cliente prenota uscite e lezioni, paga la caparra, firma la liberatoria dal telefono, vede l\'attrezzatura da portare e riceve la conferma con il meteo la sera prima.',
  inizio: () => ({ caparra: false, firma: false, zaino: {}, mie: [], scelta: null, persone: 2, meteo: false }),
  notifiche: () => [{ t: 'Prenotazione ricevuta', s: 'Ciaspolata di sabato, 4 persone. Manca la caparra.', quando: 'ieri' }],
  ciao: () => 'Ciao famiglia Keller, sabato si va sulla neve!',
  guida: [
    { scheda: 'mia', t: 'L\'uscita prenotata', d: 'Data, ritrovo, guida e quello che manca, in una pagina.' },
    { scheda: 'mia', t: 'Caparra e liberatoria', d: 'Il cliente paga la caparra e firma la liberatoria con il dito. A voi arriva tutto nella prenotazione.', fai: 'Toccate «Firma» e firmate nel riquadro.' },
    { scheda: 'mia', t: 'La conferma con il meteo', d: 'La sera prima confermate o annullate in base al meteo: il cliente riceve l\'avviso.', fai: 'Toccate «Simula: la conferma della sera prima».' },
    { scheda: 'uscite', t: 'Prenotare un\'altra uscita', d: 'Uscite, corsi e lezioni con i posti liberi: si prenota e si paga la caparra in un passo.', fai: 'Scegliete un\'uscita e toccate «Prenota».' },
    { scheda: 'msg', t: 'I messaggi', d: 'Le domande di sempre hanno la risposta pronta, anche mentre siete in montagna.' }
  ],
  schede: [
    { id: 'mia', nome: 'La mia uscita', icona: 'montagna', punto: S => (!S.caparra || !S.firma) ? 1 : null, vista: mia },
    { id: 'uscite', nome: 'Prenota', icona: 'calendar-plus', vista: uscite },
    { id: 'msg', nome: 'Messaggi', icona: 'chat', vista: messaggi }
  ]
}

const sabato = X => { for (let g = 1; g <= 7; g++) if (X.data(g).getDay() === 6) return g; return 3 }
const ZAINO = [['scarpe', 'Scarponi impermeabili'], ['strati', 'Vestiti a strati, giacca a vento'], ['guanti', 'Guanti e berretto'], ['occhiali', 'Occhiali da sole e crema'], ['acqua', 'Acqua e qualcosa da mangiare']]

function mia (X) {
  const { h, S, evid, riq, pill, voce } = X; const s = S(); const g = sabato(X)
  const fatti = (s.caparra ? 1 : 0) + (s.firma ? 1 : 0)
  return [
    evid('Ciaspolata al Lago Serrù', 'montagna', h('div', { class: 'fila' }, h('div', {}, h('b', {}, X.giorno(g)), h('span', {}, 'ritrovo 9:30')), h('div', {}, h('b', {}, '4'), h('span', {}, 'persone')), h('div', {}, h('b', {}, 'Elisa'), h('span', {}, 'la vostra guida'))),
      voce('mappa', 'Ritrovo', 'Piazzale della funivia, Ceresole Reale'), pill(fatti === 2 ? 'ok' : 'att', fatti === 2 ? 'Tutto pronto' : `Mancano ${2 - fatti} cose`)),
    riq('Prima di partire', 'check-square',
      voce('euro', 'Caparra del 30%', '4 × 35 € · caparra 42 €', s.caparra ? pill('ok', 'Pagata') : X.bot('Paga', null, () => { X.cambia(z => { z.caparra = true }); X.avviso('Caparra pagata. Ricevuta nella mail.'); X.aGestionale('La famiglia Keller ha pagato la caparra della ciaspolata di sabato (42 €). L\'uscita è confermata.', 'Prenotazioni') }, 'chiaro')),
      voce('firma', 'Liberatoria', 'Una per ogni adulto', s.firma ? pill('ok', 'Firmata') : X.bot('Firma', null, () => firma(X), 'chiaro')),
      voce('auto', 'Noleggio ciaspole e bastoncini', '2 paia, già messi da parte', pill('ok', 'Pronto'))),
    riq('Lo zaino', 'check-circle', ZAINO.map(([k, t]) => h('label', { class: 'voce', style: { cursor: 'pointer' } }, h('span', { class: 'tondo' }, X.ic(s.zaino[k] ? 'check' : 'check-circle')), h('b', {}, t),
      h('input', { type: 'checkbox', checked: s.zaino[k] || null, onchange: () => X.cambia(z => { z.zaino[k] = !z.zaino[k] }) })))),
    riq('Il meteo', 'sole', h('div', { class: 'meteo' }, [['oggi', 'nuvola', '-2°'], [X.giornoBreve(1)[0], 'fiocco', '-5°'], [X.giornoBreve(2)[0], 'sole', '-3°'], [X.giornoBreve(g)[0], 'sole', '-1°']].map(([d, i, t]) => h('div', {}, X.ic(i), h('b', {}, t), d))),
      h('p', { class: 'piccolo' }, 'La sera prima, alle 18, Elisa vi conferma l\'uscita guardando il meteo e il bollettino valanghe. Se si annulla per il meteo, la caparra torna indietro.'),
      s.meteo ? null : X.bot('Simula: la conferma della sera prima', 'bell', () => { X.cambia(z => { z.meteo = true }); X.notifica(X.A, 'Domani si va! Sole, -1°, neve ottima. Ritrovo alle 9:30 alla funivia.', 300) }, 'bordo pieno'))
  ]
}
function firma (X) {
  const { h } = X
  const tela = h('canvas', { width: 600, height: 200, style: { width: '100%', height: '110px', border: '1px dashed var(--bordo)', borderRadius: '14px', background: '#fbfafc', touchAction: 'none' } })
  const ctx = tela.getContext('2d'); ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.strokeStyle = '#1d1722'
  let giu = false; let fatta = false
  const pos = e => { const r = tela.getBoundingClientRect(); return [(e.clientX - r.left) * tela.width / r.width, (e.clientY - r.top) * tela.height / r.height] }
  tela.addEventListener('pointerdown', e => { giu = true; ctx.beginPath(); ctx.moveTo(...pos(e)) })
  tela.addEventListener('pointermove', e => { if (!giu) return; ctx.lineTo(...pos(e)); ctx.stroke(); fatta = true })
  addEventListener('pointerup', () => { giu = false })
  X.foglio('Liberatoria', h('p', { class: 'piccolo' }, 'Dichiaro di essere in buona salute, di aver letto i rischi dell\'attività in montagna e di seguire le indicazioni della guida. (Testo di esempio: quello vero lo scrivete voi.)'),
    h('label', { class: 'campo' }, 'Firma qui con il dito', tela),
    X.bot('Firma la liberatoria', 'check', () => { if (!fatta) return X.avviso('Firma nel riquadro, con il dito o il mouse.')
      X.chiudi(); X.cambia(z => { z.firma = true }); X.avviso('Liberatoria firmata.'); X.aGestionale('La famiglia Keller ha firmato la liberatoria dall\'app: salvata nella prenotazione.', 'Prenotazioni') }, 'pieno'))
}
const USCITE = [['cia', 'Ciaspolata al tramonto', 'Facile · 3 ore · con la cena in rifugio', 45, 'montagna', 3], ['sci', 'Lezione di sci per bambini', 'Corso collettivo · 3 mattine', 120, 'fiocco', 5], ['ghi', 'Cascate di ghiaccio', 'Prima volta · attrezzatura compresa', 150, 'montagna', 2], ['val', 'Corso valanghe', 'ARTVA, pala e sonda · 1 giorno', 90, 'warning', 6]]
function uscite (X) {
  const { h, S, riq, evid } = X; const s = S()
  const u = USCITE.find(x => x[0] === s.scelta)
  return [
    riq('Le prossime uscite', 'calendar-plus', USCITE.map(([k, t, sotto, e, i, g]) => X.voce(i, t, `${X.giorno(g)} · ${sotto} · ${X.euro(e)} a persona`,
      s.mie.includes(k) ? X.pill('ok', 'Prenotata') : h('button', { class: 'chip', type: 'button', 'aria-pressed': String(s.scelta === k), onclick: () => X.cambia(z => { z.scelta = k }) }, 'Scegli')))),
    u && !s.mie.includes(u[0]) ? evid(u[1], u[4], h('p', { class: 'piccolo' }, `${X.giorno(u[5])} · ${u[2]}`),
      h('div', { class: 'riga spazio' }, h('span', {}, 'Persone'), h('div', { class: 'riga' }, X.bot('−', null, () => X.cambia(z => { z.persone = Math.max(1, z.persone - 1) }), 'bordo'), h('b', {}, s.persone), X.bot('+', null, () => X.cambia(z => { z.persone = Math.min(8, z.persone + 1) }), 'bordo'))),
      h('div', { class: 'riga spazio' }, h('span', {}, 'Totale · caparra 30%'), h('b', {}, `${X.euro(u[3] * s.persone)} · ${X.euro(Math.round(u[3] * s.persone * 0.3))}`)),
      X.bot('Prenota e paga la caparra', 'check', () => { X.cambia(z => { z.mie.push(u[0]); z.scelta = null }); X.avviso('Prenotato! La conferma arriva con il meteo, la sera prima.')
        X.aGestionale(`La famiglia Keller ha prenotato ${u[1].toLowerCase()} per ${s.persone} persone (${X.giorno(u[5])}) e pagato la caparra.`, 'Prenotazioni') }, 'pieno')) : null
  ]
}
function messaggi (X) {
  const { S } = X; const s = S(); s.msg ??= [{ t: 'Ciao! Sabato ciaspolata con Elisa. Ci sono ciaspole per i bambini?', mio: true, quando: 'ieri' }, { t: 'Certo, abbiamo le misure da bambino. Le metto da parte: scrivetemi il numero di scarpe.', quando: 'ieri' }]
  const RISP = [[/(bambin|anni|età)/i, 'Sì, va bene dai 6 anni: il giro è corto e c\'è il rifugio a metà.'], [/(annull|meteo|tempo)/i, 'Se il meteo non va, vi scriviamo la sera prima e la caparra torna indietro, oppure spostiamo.'], [/./, 'Grazie! Elisa vi risponde appena rientra dall\'uscita.']]
  return X.riq('Guide della Valle Orco', 'chat', ...X.chat(s.msg, t => {
    X.cambia(z => { z.msg.push({ t, mio: true, quando: X.ora() }) })
    X.aGestionale(`Messaggio della famiglia Keller: «${t}». Risposta automatica mandata.`, 'Messaggi')
    setTimeout(() => X.cambia(z => { z.msg.push({ t: RISP.find(([r]) => r.test(t))[1], auto: true, quando: X.ora() }) }), 1200)
  }, ['Va bene per bambini di 7 anni?', 'E se c\'è brutto tempo?']))
}
