// Mirion Firma: le sue card nel registro (carte-registro.js). «prova»: le righe di prova finché l'API non c'è; «veri»: le
// stesse righe coi dati veri dell'API (null se non c'è: si torna alla prova). Ristrutturazione del 29-11.
import { quando } from '../base.js'
import { registra, euro, g, prova } from '../carte-registro.js'

registra('firma', {
  prova: {
      dafirmare: ext => ({
        riassunto: [['2', 'in attesa']],
        righe: [
          { icona: 'pencil-simple', titolo: 'Preventivo P-2026-033 · Bottega Verde', sotto: 'mandato ' + quando(g(-4)) + ' · aperto 2 volte', stato: ['Da firmare', 'attento'], dettagli: [['Importo', euro(1500)], ['Firma', 'semplice (SES), dal telefono del cliente']], azioni: [['Sollecita', prova(ext), true], ['Annulla', prova(ext)]] },
          { icona: 'pencil-simple', titolo: 'Contratto Mirion Fit · Palestra Move', sotto: 'mandato ieri · non ancora aperto', stato: ['Da firmare', ''], dettagli: [['Durata', '12 mesi']], azioni: [['Sollecita', prova(ext), true]] },
        ],
      }),
      firmati: ext => ({
        riassunto: [['5', 'nel mese']],
        righe: [
          { icona: 'check-circle', titolo: 'Preventivo P-2026-031 · Studio Ferri', sotto: 'firmato ' + quando(g(-1)), stato: ['Firmato', 'bene'], dettagli: [['Salvato', 'nella nota del cliente'], ['Dopo', 'la fattura è in «Da emettere»']], azioni: [['Apri il PDF firmato', prova(ext)]] },
          { icona: 'check-circle', titolo: 'Accordo trainer · Claudio', sotto: 'firmato ' + quando(g(-6)), stato: ['Firmato', 'bene'], dettagli: [], azioni: [['Apri il PDF firmato', prova(ext)]] },
        ],
      }),
  },
  numeri: [['pencil-simple', '2', 'da firmare', true], ['check-circle', '5', 'firmati nel mese']],
  adesso: ['Sollecitare la firma di Bottega Verde', 'preventivo da 1.500 € aperto 2 volte, non ancora firmato', true],
})
