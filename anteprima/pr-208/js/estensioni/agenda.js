// Mirion Agenda: le sue card nel registro (carte-registro.js). «prova»: le righe di prova finché l'API non c'è; «veri»: le
// stesse righe coi dati veri dell'API (null se non c'è: si torna alla prova). Ristrutturazione del 29-11.
import { el, notifica, quando } from '../base.js'
import { ic } from '../icone.js'
import { registra, g, ora, prova, prendi, giorno } from '../carte-registro.js'

registra('agenda', {
  prova: {
      prenotazioni: ext => ({
        riassunto: [['2', 'nuove'], ['5', 'in settimana']],
        extra: () => el('div', { class: 'est-link' }, ic('arrow-square-out'), el('code', { testo: 'mirionsoftware.com/prenota/marco' }),
          el('button', { type: 'button', class: 'secondario piccolo', onclick: () => navigator.clipboard?.writeText('https://mirionsoftware.com/prenota/marco').then(() => notifica('Link copiato: è quello di prova, il tuo arriva con Cal.com.'), () => notifica('Non riesco a copiare il link.')) }, ic('copy'), 'Copia')),
        righe: [
          { icona: 'calendar-plus', titolo: 'Elena Galli · ' + quando(g(1)) + ' ' + ora(10), sotto: 'Prima consulenza, 45 min', stato: ['Nuova', 'attento'], dettagli: [['Telefono', '+39 347 *** 2201'], ['Nota del cliente', 'Vorrei capire come gestire le prenotazioni del mio studio']], azioni: [['Conferma', prova(ext), true], ['Proponi un altro orario', prova(ext)]] },
          { icona: 'calendar-plus', titolo: 'Andrea Fontana · ' + quando(g(3)) + ' ' + ora(16, 30), sotto: 'Allenamento di prova, 60 min', stato: ['Nuova', 'attento'], dettagli: [['Email', 'andrea.f…@gmail.com']], azioni: [['Conferma', prova(ext), true], ['Proponi un altro orario', prova(ext)]] },
          { icona: 'calendar-dots', titolo: 'Chiara Villa · ' + quando(g(4)) + ' ' + ora(9), sotto: 'Controllo mensile, 30 min', stato: ['Confermata', 'bene'], dettagli: [['Promemoria', 'parte il giorno prima']], azioni: [['Sposta', prova(ext)]] },
        ],
      }),
  },
  veri: {
      prenotazioni: async () => { const l = await prendi('/api/calcom/prenotazioni'); return Array.isArray(l) ? { fonte: 'Cal.com', riassunto: [[String(l.length), 'prenotazioni']], righe: l.map(x => ({ icona: 'calendar-plus', titolo: [x.chi, x.titolo].filter(Boolean).join(' · '), sotto: giorno(x.inizio) + ' ' + String(x.inizio ?? '').slice(11, 16), stato: null, dettagli: x.email ? [['Email', x.email]] : [], azioni: [] })) } : null },
  },
})
