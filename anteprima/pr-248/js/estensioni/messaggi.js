// Mirion Messaggi: le sue card nel registro (carte-registro.js). «prova»: le righe di prova finché l'API non c'è; «veri»: le
// stesse righe coi dati veri dell'API (null se non c'è: si torna alla prova). Ristrutturazione del 29-11.
import { registra, ora, prova, prendi } from '../carte-registro.js'

registra('messaggi', {
  prova: {
      chat: ext => ({
        riassunto: [['3', 'da rispondere']],
        righe: [
          { icona: 'device-mobile', titolo: 'Giulia Neri', sotto: '«Ciao! Domani alle 18 confermato?» · 10 min fa', stato: ['WhatsApp', 'attento'], bozza: 'Ciao Giulia, sì confermato: ci vediamo domani alle 18. A domani!', azioni: [['Manda', prova(ext), true]] },
          { icona: 'device-mobile', titolo: 'Marco Bianchi', sotto: '«Quanto costa il pacchetto da 10?» · 1 ora fa', stato: ['WhatsApp', ''], bozza: 'Ciao Marco! Il pacchetto da 10 lezioni costa 350 €, valido 3 mesi. Vuoi che ti fissi la prima?', azioni: [['Manda', prova(ext), true]] },
          { icona: 'device-mobile', titolo: '+39 333 *** 4410', sotto: '«Avete posto sabato?» · ieri', stato: ['SMS', ''], bozza: 'Buongiorno, sabato abbiamo posto alle 10 e alle 16. Quale preferisce?', azioni: [['Manda', prova(ext), true]] },
        ],
      }),
      promemoria: ext => ({
        riassunto: [['4', 'domani'], ['2', 'confermati']],
        righe: [
          { icona: 'clock', titolo: 'Giulia Neri · domani ' + ora(18), sotto: 'parte oggi alle 18', stato: ['Confermato', 'bene'], dettagli: [['Messaggio', 'Ciao Giulia, ti ricordo l\'appuntamento di domani alle 18. Rispondi SÌ per confermare.'], ['Risposta', 'SÌ · ' + ora(9, 14)]], azioni: [] },
          { icona: 'clock', titolo: 'Luca Moretti · domani ' + ora(9, 30), sotto: 'parte oggi alle 9:30', stato: ['Confermato', 'bene'], dettagli: [['Risposta', 'Sì grazie · ' + ora(10, 2)]], azioni: [] },
          { icona: 'clock', titolo: 'Sara Conti · domani ' + ora(11), sotto: 'mandato, nessuna risposta', stato: ['In attesa', 'attento'], dettagli: [['Cosa fare', 'Se non risponde entro sera, una chiamata veloce']], azioni: [['Richiama', prova(ext), true], ['Rimanda il promemoria', prova(ext)]] },
          { icona: 'clock', titolo: 'Paolo Russo · domani ' + ora(15), sotto: 'parte oggi alle 15', stato: ['Da mandare', ''], dettagli: [], azioni: [['Mandalo adesso', prova(ext), true]] },
        ],
      }),
  },
  veri: {
      chat: async () => {
        const l = await prendi('/api/telegram/messaggi')
        if (!Array.isArray(l) || !l.length) return null
        return { fonte: 'Telegram', riassunto: [[String(l.length), 'chat']], righe: l.slice(0, 8).map(x => ({ icona: 'device-mobile', titolo: x.chi || 'Chat', sotto: x.messaggi?.length ? '«' + String(x.messaggi.at(-1).testo ?? x.messaggi.at(-1)).slice(0, 80) + '»' : '', stato: ['Telegram', ''], dettagli: (x.messaggi ?? []).slice(-3).map(m => ['', typeof m === 'string' ? m : m.testo ?? '']),
          risposta: { chat: x.chat }, azioni: [] })) }
      },
  },
  numeri: [['bell', '3', 'chat da rispondere', true], ['clock', '4', 'promemoria domani'], ['check-circle', '2', 'conferme ricevute']],
  adesso: ['Rispondere a Giulia Neri su WhatsApp', 'chiede conferma per domani alle 18, la risposta è pronta in «Chat da rispondere»', true],
})
