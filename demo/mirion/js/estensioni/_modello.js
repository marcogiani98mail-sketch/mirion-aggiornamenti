// Il modello delle card di un'estensione (copialo come app/js/estensioni/<ext>.js e aggiungilo in index.js). Le card stesse
// (nome, icona, gruppo, descrizione) stanno in catalogo-estensioni.js; qui c'è cosa mostrano.
import { registra, prova, prendi, giorno, euro } from '../carte-registro.js'

registra('nome-estensione', {
  // i dati veri dall'API (server/estensioni/<ext>.mjs); null se la Mirion è vecchia o manca la chiave → si vede la prova
  veri: {
    elenco: async () => {
      const l = await prendi('/api/modello/elenco')
      return Array.isArray(l) ? { fonte: 'Servizio', riassunto: [[String(l.length), 'cose']], righe: l.map(x => ({ icona: 'check-circle', titolo: x.nome, sotto: giorno(x.quando), stato: [euro(x.importo), 'bene'], dettagli: [], azioni: [] })) } : null
    },
  },
  // la stessa card con le righe di prova, finché l'API non c'è
  prova: {
    elenco: ext => ({ riassunto: [['2', 'cose']], righe: [{ icona: 'check-circle', titolo: 'Esempio', sotto: 'oggi', stato: ['Da fare', 'attento'], dettagli: [['Chi', 'Mario']], azioni: [['Fai', prova(ext), true]] }] }),
  },
  // numeri: [['bell', '2', 'da fare', true]], adesso: ['La cosa da fare', 'perché', true],
})
