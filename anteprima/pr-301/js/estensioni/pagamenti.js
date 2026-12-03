// Mirion Pagamenti: le sue card nel registro (carte-registro.js). «prova»: le righe di prova finché l'API non c'è; «veri»: le
// stesse righe coi dati veri dell'API (null se non c'è: si torna alla prova). Ristrutturazione del 29-11.
import { quando } from '../base.js'
import { registra, euro, g, prova, prendi, giorno, soldi } from '../carte-registro.js'

registra('pagamenti', {
  prova: {
      link: ext => ({
        riassunto: [['3', 'mandati'], ['1', 'pagato']],
        righe: [
          { icona: 'check-circle', titolo: 'Studio Ferri · acconto sito', sotto: 'pagato ' + quando(g(-1)), stato: [euro(450), 'bene'], dettagli: [['Con', 'carta, commissione 6,55 €'], ['Fattura', 'segnata pagata da sola']], azioni: [] },
          { icona: 'arrow-square-out', titolo: 'Palestra Move · dicembre', sotto: 'mandato ' + quando(g(-3)) + ' · aperto', stato: [euro(300), 'attento'], dettagli: [['Scade', quando(g(4))]], azioni: [['Sollecita', prova(ext), true], ['Copia il link', prova(ext)]] },
          { icona: 'arrow-square-out', titolo: 'Giulia Neri · pacchetto 10 lezioni', sotto: 'mandato oggi', stato: [euro(350), ''], dettagli: [], azioni: [['Copia il link', prova(ext)]] },
        ],
      }),
      abbonamenti: ext => ({
        riassunto: [[euro(1180), 'al mese'], ['1', 'in ritardo']],
        righe: [
          { icona: 'warning', titolo: 'Bottega Verde · manutenzione', sotto: 'carta rifiutata ' + quando(g(-2)), stato: [euro(80), 'attento'], dettagli: [['Tentativi', '2 su 3, il prossimo ' + quando(g(1))]], azioni: [['Manda il link per aggiornare la carta', prova(ext), true]] },
          { icona: 'arrows-clockwise', titolo: 'Palestra Move · Mirion Fit', sotto: 'si rinnova ' + quando(g(4)), stato: [euro(300), 'bene'], dettagli: [], azioni: [] },
          { icona: 'arrows-clockwise', titolo: 'Studio Ferri · hosting', sotto: 'si rinnova ' + quando(g(11)), stato: [euro(25), 'bene'], dettagli: [], azioni: [] },
        ],
      }),
  },
  veri: {
      link: async () => { const l = await prendi('/api/stripe/incassi'); return Array.isArray(l) && l.length ? { fonte: 'Stripe', riassunto: [[String(l.filter(x => x.pagato).length), 'pagati'], [String(l.length), 'ultimi']], righe: l.slice(0, 8).map(x => ({ icona: x.rimborsato ? 'arrow-counter-clockwise' : x.pagato ? 'check-circle' : 'arrow-square-out', titolo: [x.chi, x.cosa].filter(Boolean).join(' · ') || 'Pagamento', sotto: giorno(x.quando), stato: [soldi(x.importo, x.valuta), x.rimborsato ? '' : x.pagato ? 'bene' : 'attento'], dettagli: [['Stato', x.rimborsato ? 'rimborsato' : x.pagato ? 'pagato' : 'non ancora pagato']], azioni: [] })) } : null },
      abbonamenti: async () => { const l = await prendi('/api/stripe/abbonamenti'); return Array.isArray(l) && l.length ? { fonte: 'Stripe', riassunto: [[String(l.length), 'attivi']], righe: l.map(x => ({ icona: 'arrows-clockwise', titolo: x.chi || 'Abbonamento', sotto: x.rinnovo ? 'si rinnova ' + giorno(x.rinnovo) : '', stato: [soldi(x.importo) + (x.ogni ? ' / ' + x.ogni : ''), 'bene'], dettagli: [], azioni: [] })) } : null },
  },
})
