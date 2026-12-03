// Mirion Turism: le sue card nel registro (carte-registro.js). «prova»: le righe di prova finché l'API non c'è; «veri»: le
// stesse righe coi dati veri dell'API (null se non c'è: si torna alla prova). Ristrutturazione del 29-11.
import { quando } from '../base.js'
import { registra, euro, g, ora, prova, fatte } from '../carte-registro.js'

registra('turism', {
  prova: {
      arrivi: ext => ({
        riassunto: [['2', 'oggi'], ['1', 'domani']],
        righe: [
          { icona: 'arrow-right', titolo: 'Famiglia Weber · Camera Glicine', sotto: 'oggi, check-in ' + ora(15) + ' · 2 adulti, 1 bambino', stato: ['Booking', ''], dettagli: [['Notti', '3 (fino a ' + quando(g(3)) + ')'], ['Pagato', '420 € su 420 €'], ['Documenti', 'da chiedere all\'arrivo'], ['Nota', 'Arrivano in auto, serve il parcheggio']], azioni: [['Manda le istruzioni', prova(ext), true], ['Apri la prenotazione', prova(ext)]] },
          { icona: 'arrow-right', titolo: 'Luca e Marta · Camera Ulivo', sotto: 'oggi, check-in ' + ora(18, 30) + ' · 2 adulti', stato: ['Airbnb', 'attento'], dettagli: [['Notti', '2'], ['Pagato', 'acconto 80 € su 190 €'], ['Da fare', 'Saldo all\'arrivo']], azioni: [['Manda le istruzioni', prova(ext), true]] },
          { icona: 'arrow-right', titolo: 'Sig. Tanaka · Camera Glicine', sotto: quando(g(3)) + ', check-in ' + ora(14), stato: ['Diretta', ''], dettagli: [['Notti', '5'], ['Pagato', 'bonifico ricevuto']], azioni: [] },
        ],
      }),
      partenze: ext => ({
        riassunto: [['1', 'oggi'], ['2', 'domani']],
        righe: [
          { icona: 'arrow-left', titolo: 'Coppia Martin · Camera Ulivo', sotto: 'oggi, check-out entro ' + ora(10, 30), stato: ['Pulizia creata', 'bene'], dettagli: [['Tassa di soggiorno', '8 € incassati'], ['Recensione', 'la richiesta parte domani']], azioni: [['Segna partiti', prova(ext), true]] },
          { icona: 'arrow-left', titolo: 'Sig.ra Ricci · Camera Mirto', sotto: quando(g(1)) + ', check-out ' + ora(11), stato: ['Booking', ''], dettagli: [['Pagato', 'tutto']], azioni: [] },
        ],
      }),
      pulizie: () => ({
        riassunto: [['3', 'oggi']],
        righe: [['Camera Ulivo', 'cambio completo, prima delle ' + ora(15), 'Rosa'], ['Camera Glicine', 'rinfrescare, ospiti fermi', 'Rosa'], ['Bagno comune', 'pulizia di metà giornata', 'Ivan']].map(([titolo, sotto, chi]) => {
          const fatta = fatte.has(titolo)
          return { icona: fatta ? 'check-circle' : 'check-square', titolo, sotto: sotto + ' · ' + chi, stato: fatta ? ['Fatta', 'bene'] : ['Da fare', ''], dettagli: [['Assegnata a', chi]], azioni: [[fatta ? 'Rimetti da fare' : 'Segna fatta', rifai => { fatta ? fatte.delete(titolo) : fatte.add(titolo); rifai() }, true]] }
        }),
      }),
      alloggiati: ext => ({
        riassunto: [['2', 'da comunicare'], ['entro domani ' + ora(15), 'la prima']],
        righe: [
          { icona: 'lock', titolo: 'Famiglia Weber (3 persone)', sotto: 'arrivati oggi · entro 24 ore', stato: ['Da mandare', 'attento'], dettagli: [['Capofamiglia', 'Jonas Weber · passaporto tedesco'], ['Manca', 'il documento del bambino']], azioni: [['Manda alla Questura', prova(ext), true]] },
          { icona: 'lock', titolo: 'Luca e Marta (2 persone)', sotto: 'arrivano oggi · entro 24 ore', stato: ['Aspetta i documenti', ''], dettagli: [], azioni: [] },
          { icona: 'check-circle', titolo: 'Coppia Martin (2 persone)', sotto: 'mandata ' + quando(g(-2)), stato: ['Ricevuta', 'bene'], dettagli: [['Ricevuta', 'scaricata e salvata nella nota']], azioni: [] },
        ],
      }),
      soggiorno: ext => ({
        riassunto: [[euro(186), 'raccolti nel mese'], [quando(g(16)), 'versare al Comune']],
        righe: [
          { icona: 'briefcase', titolo: 'Novembre', sotto: '62 notti tassabili · 3 € a notte', stato: [euro(186), ''], dettagli: [['Esenti', '4 notti (bambini sotto i 12 anni)'], ['Da versare entro', quando(g(16))], ['Dichiarazione', 'pronta da mandare al Comune']], azioni: [['Prepara il versamento', prova(ext), true]] },
          { icona: 'check-circle', titolo: 'Ottobre', sotto: '80 notti tassabili', stato: [euro(240), 'bene'], dettagli: [['Versata', quando(g(-14))]], azioni: [] },
        ],
      }),
      recensioni: ext => ({
        riassunto: [['4,8', 'media'], ['2', 'da rispondere']],
        righe: [
          { icona: 'sparkle', titolo: 'Jonas · 5 stelle', sotto: '«Colazione fantastica, Anna gentilissima» · Booking', stato: ['Da rispondere', 'attento'], bozza: 'Grazie Jonas! È stato un piacere avervi qui, vi aspettiamo per la prossima vacanza.', azioni: [['Pubblica', prova(ext), true]] },
          { icona: 'sparkle', titolo: 'Claire · 4 stelle', sotto: '«Bella camera, un po\' di rumore la sera» · Airbnb', stato: ['Da rispondere', 'attento'], bozza: 'Grazie Claire per il consiglio: abbiamo già messo tende più spesse sul lato strada. Speriamo di rivederti!', azioni: [['Pubblica', prova(ext), true]] },
        ],
      }),
  },
  numeri: [['arrow-right', '2', 'arrivi oggi'], ['arrow-left', '1', 'partenze oggi'], ['check-square', '3', 'pulizie da fare'], ['lock', '2', 'ospiti da comunicare', true]],
  adesso: ['Comunicare la famiglia Weber ad Alloggiati Web', 'arrivati oggi, entro 24 ore · poi 2 arrivi e 3 pulizie', true],
})
