// Mirion Fatture: le sue card nel registro (carte-registro.js). «prova»: le righe di prova finché l'API non c'è; «veri»: le
// stesse righe coi dati veri dell'API (null se non c'è: si torna alla prova). Ristrutturazione del 29-11.
import { quando } from '../base.js'
import { registra, euro, g, ora, prova } from '../carte-registro.js'

registra('fatture', {
  prova: {
      emettere: ext => ({
        riassunto: [[euro(2140), 'da emettere'], ['3', 'pronte']],
        righe: [
          { icona: 'pencil-simple-line', titolo: 'Studio Ferri · sito e manutenzione', sotto: 'dal preventivo P-2026-031 accettato', stato: [euro(1220), ''], dettagli: [['Cliente', 'Studio Ferri Srl · P.IVA 01234567897'], ['Righe', 'Sito vetrina 900 € · Manutenzione 6 mesi 320 €'], ['Regime', 'Forfettario, senza IVA, bollo 2 €']], azioni: [['Manda al SDI', prova(ext), true], ['Modifica', prova(ext)]] },
          { icona: 'pencil-simple-line', titolo: 'B&B La Corte · consulenza', sotto: "dall'incasso del " + quando(g(-2)), stato: [euro(620), ''], dettagli: [['Cliente', 'La Corte di Anna Rossi'], ['Righe', 'Consulenza marketing 4 ore']], azioni: [['Manda al SDI', prova(ext), true], ['Modifica', prova(ext)]] },
          { icona: 'pencil-simple-line', titolo: 'Palestra Move · Mirion Fit', sotto: 'abbonamento di dicembre', stato: [euro(300), ''], dettagli: [['Cliente', 'Move Asd'], ['Righe', 'Licenza Mirion Fit, 1 mese']], azioni: [['Manda al SDI', prova(ext), true]] },
        ],
      }),
      inviate: ext => ({
        riassunto: [['12', 'nel mese'], ['1', 'scartata']],
        righe: [
          { icona: 'warning', titolo: 'FT 2026/041 · Bottega Verde', sotto: 'mandata ' + quando(g(-1)), stato: ['Scartata', 'attento'], dettagli: [['Motivo del SDI', '00305: il codice destinatario non è valido'], ['Cosa fare', 'Chiedi il codice o la PEC al cliente, poi rimandala']], azioni: [['Correggi e rimanda', prova(ext), true]] },
          { icona: 'paper-plane-tilt', titolo: 'FT 2026/042 · Studio Ferri', sotto: 'mandata oggi', stato: ['In attesa', ''], dettagli: [['Stato', 'Il SDI risponde di solito entro qualche ora']], azioni: [] },
          { icona: 'check-circle', titolo: 'FT 2026/040 · Palestra Move', sotto: 'mandata ' + quando(g(-3)), stato: ['Consegnata', 'bene'], dettagli: [['Consegnata', quando(g(-3)) + ' alle 11:42'], ['Importo', euro(300)]], azioni: [['Scarica il PDF', prova(ext)]] },
        ],
      }),
      ricevute: ext => ({
        riassunto: [[euro(486.4), 'da pagare'], ['2', 'nuove']],
        righe: [
          { icona: 'download-simple', titolo: 'Aruba Spa', sotto: 'dominio e hosting', stato: [euro(48.8), ''], dettagli: [['Arrivata', quando(g(-1))], ['Scadenza', quando(g(14))], ['Categoria', 'Servizi web']], azioni: [['Segna pagata', prova(ext), true], ['Apri il PDF', prova(ext)]] },
          { icona: 'download-simple', titolo: 'Enel Energia', sotto: 'bolletta ufficio', stato: [euro(137.6), 'attento'], dettagli: [['Arrivata', quando(g(-6))], ['Scadenza', quando(g(2))]], azioni: [['Segna pagata', prova(ext), true]] },
          { icona: 'download-simple', titolo: 'Anthropic', sotto: 'API di Claude, novembre', stato: [euro(300), ''], dettagli: [['Arrivata', quando(g(-8))], ['Nota', 'Fattura estera: va nel reverse charge']], azioni: [['Segna pagata', prova(ext), true]] },
        ],
      }),
      corrispettivi: ext => ({
        riassunto: [[euro(845), 'questa settimana']],
        righe: [0, -1, -2].map((n, i) => ({ icona: 'check-circle', titolo: quando(g(n)), sotto: [18, 23, 14][i] + ' scontrini', stato: [euro([310, 385, 150][i]), n === 0 ? '' : 'bene'], dettagli: [['Contanti', euro([120, 140, 60][i])], ['Carta', euro([190, 245, 90][i])], ['Trasmessi', n === 0 ? 'stasera alla chiusura' : 'sì, al SDI']], azioni: [] })),
      }),
  },
})
