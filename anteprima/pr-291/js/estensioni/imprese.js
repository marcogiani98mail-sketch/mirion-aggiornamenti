// Mirion Imprese: le sue card nel registro (carte-registro.js). «prova»: le righe di prova finché l'API non c'è; «veri»: le
// stesse righe coi dati veri dell'API (null se non c'è: si torna alla prova). Ristrutturazione del 29-11.
import { quando } from '../base.js'
import { registra, g, prova } from '../carte-registro.js'

registra('imprese', {
  prova: {
      visure: ext => ({
        riassunto: [['2', 'salvate']],
        righe: [
          { icona: 'file', titolo: 'Studio Ferri Srl', sotto: 'visura ordinaria · ' + quando(g(-12)), stato: ['Attiva', 'bene'], dettagli: [['Sede', 'Via Roma 12, Bergamo'], ['Attività', '71.11 · Studi di architettura'], ['Amministratore', 'Paolo Ferri']], azioni: [['Aggiorna la visura', prova(ext)]] },
          { icona: 'file', titolo: 'Bottega Verde Snc', sotto: 'nessuna visura ancora', stato: ['—', ''], dettagli: [['Costo', 'circa 2,30-5,90 € con Openapi']], azioni: [['Chiedi la visura', prova(ext), true]] },
        ],
      }),
  },
})
