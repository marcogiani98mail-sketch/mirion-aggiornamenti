// Mirion Spedizioni: le sue card nel registro (carte-registro.js). «prova»: le righe di prova finché l'API non c'è; «veri»: le
// stesse righe coi dati veri dell'API (null se non c'è: si torna alla prova). Ristrutturazione del 29-11.
import { quando } from '../base.js'
import { registra, euro, g, ora, prova } from '../carte-registro.js'

registra('spedizioni', {
  prova: {
      spedire: ext => ({
        riassunto: [['3', 'da spedire'], [ora(16), 'ritiro oggi']],
        righe: [
          { icona: 'upload-simple', titolo: 'Ordine #1042 · Francesca B.', sotto: 'Milano · 1 pacco, 1,2 kg', stato: ['Pronto', ''], dettagli: [['Corriere', 'BRT, consegna in 24/48 ore'], ['Costo', euro(6.9)]], azioni: [['Stampa etichetta', prova(ext), true], ['Prenota il ritiro', prova(ext)]] },
          { icona: 'upload-simple', titolo: 'Ordine #1043 · Davide P.', sotto: 'Bari · 2 pacchi, 4 kg', stato: ['Pronto', ''], dettagli: [['Corriere', 'GLS']], azioni: [['Stampa etichetta', prova(ext), true]] },
          { icona: 'warning', titolo: 'Ordine #1044 · Irene T.', sotto: 'indirizzo senza numero civico', stato: ['Da controllare', 'attento'], dettagli: [['Cosa fare', 'Chiedi il civico al cliente prima di spedire']], azioni: [['Scrivi al cliente', prova(ext), true]] },
        ],
      }),
      viaggio: ext => ({
        riassunto: [['5', 'in viaggio'], ['1', 'in ritardo']],
        righe: [
          { icona: 'warning', titolo: 'Ordine #1038 · Roberto M.', sotto: 'fermo a Bologna da 2 giorni', stato: ['In ritardo', 'attento'], dettagli: [['Tracking', 'BRT 0581…2234'], ['Ultimo passaggio', 'Hub di Bologna · ' + quando(g(-2))]], azioni: [['Apri un reclamo', prova(ext), true], ['Avvisa il cliente', prova(ext)]] },
          { icona: 'arrows-horizontal', titolo: 'Ordine #1040 · Laura S.', sotto: 'in consegna oggi', stato: ['In consegna', 'bene'], dettagli: [['Tracking', 'GLS 6620…118']], azioni: [] },
          { icona: 'arrows-horizontal', titolo: 'Ordine #1041 · Nicola F.', sotto: 'partito ieri', stato: ['In viaggio', ''], dettagli: [['Arrivo previsto', quando(g(1))]], azioni: [] },
        ],
      }),
      resi: ext => ({
        riassunto: [['2', 'aperti'], [euro(74), 'da rimborsare']],
        righe: [
          { icona: 'arrow-counter-clockwise', titolo: 'Ordine #1031 · taglia sbagliata', sotto: 'il pacco è tornato ieri', stato: ['Da rimborsare', 'attento'], dettagli: [['Importo', euro(39)], ['Come', 'sulla carta usata per pagare']], azioni: [['Rimborsa', prova(ext), true]] },
          { icona: 'arrow-counter-clockwise', titolo: 'Ordine #1035 · non piace il colore', sotto: 'etichetta di reso mandata', stato: ['In viaggio', ''], dettagli: [['Importo', euro(35)]], azioni: [] },
        ],
      }),
  },
  numeri: [['upload-simple', '3', 'da spedire'], ['arrows-horizontal', '5', 'in viaggio'], ['warning', '1', 'in ritardo', true], ['arrow-counter-clockwise', '2', 'resi']],
  adesso: ['Controllare il pacco fermo a Bologna', 'ordine #1038 in ritardo da 2 giorni · poi 3 pacchi da spedire', true],
})
