// I patti di Mirion Alpha (7-12-2026, Marco: «troviamo più soluzioni per far sì che firmi e poi dichiariamo quello che è vero,
// cioè che i dati non li leggiamo… deve essere fatta proprio bene»). Il titolare li legge e li accetta al primo ingresso, con
// una spunta in più per le due clausole degli articoli 1341-1342 del Codice civile; il server segna versione, giorno e mail
// (server/nucleo.mjs, /patti) e il titolare ne scarica una copia. Ogni frase di «Cosa fa Mirion con i tuoi dati» ha la sua prova
// nel codice o in prova/dati-veri.prova.mjs: se il codice cambia, questo testo cambia con lui e con lui la versione.
// Il testo è la fonte: la nota del cervello di Mirion (Documenti legali, 23) si rifà da qui con prova/patti-nota.mjs.

export const PATTI = {
  versione: '2026-12-09',
  fornitore: 'Marco Gianì, che gestisce Mirion',
  contatto: 'mirion.exe.mail@gmail.com',
  parti: [
    {
      id: 'dati', titolo: 'Cosa fa Mirion con i tuoi dati, detto semplice',
      punti: [
        ['I dati sono tuoi', 'Quello che scrivi in Mirion (task, clienti, conti, note, prenotazioni, ospiti, file) è della tua attività. Mirion lo tiene per fartelo usare e per nient\'altro: non lo vende, non lo usa per la pubblicità, non lo dà ad altri.'],
        ['Dove stanno', 'Su un server di Supabase in Irlanda, nell\'Unione europea. Il programma che apri nel browser arriva da GitHub Pages, che non riceve i tuoi dati. Mirion non fa copie dei tuoi dati in altri posti: per averne una tua c\'è «Scarica i tuoi dati» nel Profilo.'],
        ['Chi di Mirion li guarda', 'Nessuno, nel lavoro di tutti i giorni. Li guardiamo solo se apri tu l\'assistenza (Profilo → «Fai entrare l\'assistenza»): vale 24 ore, si guarda soltanto senza cambiare niente, senza i documenti e la residenza degli ospiti, senza file, posta e account collegati. Ogni ingresso resta scritto nel registro che vedi tu.'],
        ['Cosa vede sempre Mirion', 'Per far funzionare il servizio: il tuo nome, la mail e il nome dell\'attività; quando entri e quante volte; quante richieste fai all\'IA e quanto costano; quanto spazio usi; quali servizi hai collegato; per i B&B alcuni numeri (per esempio quante schedine mancano), mai i nomi degli ospiti.'],
        ['Detto con onestà', 'Chi gestisce il server potrebbe tecnicamente arrivare al database. I documenti d\'identità degli ospiti e le chiavi dei servizi collegati sono cifrati con una chiave tenuta a parte; gli altri dati stanno sul server leggibili, come nella maggior parte dei programmi online. Mirion si impegna a non aprirli fuori dall\'assistenza: farlo sarebbe una violazione di questo accordo, e te lo diremmo.'],
        ['Il tuo codice d\'accesso', 'Dopo il primo ingresso Mirion ne tiene solo un\'impronta: nessuno lo può rileggere. Se lo perdi, Mirion te ne fa uno nuovo, il vecchio smette di valere e lo trovi scritto nel registro.'],
        ['L\'intelligenza artificiale', 'Parte solo quando premi una card dell\'IA e manda solo quello che serve a quella card. I nomi degli ospiti diventano «un ospite» prima di partire. L\'IA è Claude di Anthropic, negli Stati Uniti, con le clausole contrattuali standard dell\'Unione europea; per le regole di Anthropic, quello che le mandiamo non serve ad addestrare i modelli. Quello che l\'IA scrive lo rileggi tu prima di usarlo.'],
        ['I servizi che colleghi tu', 'Google (posta e calendario), Telegram, Stripe, Cal.com e i calendari di Airbnb, Booking e Vrbo: Mirion li usa solo se li colleghi, solo per quello che c\'è scritto accanto, e li scolleghi quando vuoi. Con le task dalla cartella, dal tuo computer arrivano il testo delle caselle e il nome della nota, mai il resto dei file.'],
        ['Alloggiati Web', 'Se mandi le schedine da Mirion, partono verso il servizio della Polizia di Stato solo quando premi «Manda alla Questura», con il tuo utente. La password la scrivi ogni volta: Mirion non la tiene e non la scrive da nessuna parte. L\'utente e la WSKEY li ricorda, cifrati, solo se lo scegli. «Prova, senza mandare» controlla le schedine e non registra niente.'],
        ['Quanto restano', 'Il documento d\'identità di un ospite: fino a quando la schedina è caricata, al massimo due giorni dopo l\'arrivo. I dati degli ospiti: 13 mesi dopo la partenza, poi resta solo il numero delle persone. Il registro degli accessi: 400 giorni. Un accesso dura 60 giorni, poi si rientra con mail e codice. Una pulizia passa ogni giorno.'],
        ['Quando vuoi andartene', 'Nel Profilo: prima «Scarica i tuoi dati», poi «Cancella tutto», che cancella subito dati, file, collegamenti, squadra e registro. Se è Mirion a chiudere il tuo accesso, i dati restano 30 giorni per un ripensamento, poi si cancellano da soli.'],
        ['Se qualcosa va storto', 'Se scopriamo che i tuoi dati sono finiti dove non dovevano, te lo diciamo entro 48 ore, con quello che sappiamo e quello che facciamo.']
      ]
    },
    {
      id: 'condizioni', titolo: 'Le condizioni di Mirion Alpha',
      punti: [
        ['Chi', 'Mirion Alpha è dato da Marco Gianì, che gestisce Mirion (mirion.exe.mail@gmail.com). Chi accetta lo fa per la sua attività: B&B, artigiano, studio, negozio o altro lavoro.'],
        ['Cos\'è l\'Alpha', 'Una versione in prova del programma, che cresce mentre la usi. Può avere errori e cambiare; le novità si annunciano nel programma.'],
        ['Il prezzo', 'Fino al 31 dicembre 2026 l\'Alpha è gratis. Dal 2027 un pacchetto a pagamento parte solo se lo scegli tu, con il prezzo scritto prima: senza la tua scelta non paghi niente.'],
        ['Cosa fai tu', 'Usi Mirion per la tua attività e in modo lecito; inserisci dati veri e solo quelli che servono; dai ai tuoi ospiti e clienti le informazioni sulla privacy (per gli ospiti Mirion ti dà il testo); rileggi quello che l\'IA prepara. Quello che mandi alle autorità (Questura, ISTAT, Comune) lo mandi tu, e la sua correttezza resta tua.'],
        ['Sospensione e fine (da approvare a parte)', 'Mirion può sospendere l\'accesso subito se viene usato in modo illecito o mette a rischio gli altri, e può chiudere l\'Alpha con 30 giorni di preavviso. In tutti e due i casi puoi scaricare i tuoi dati.'],
        ['I dati', 'Sono tuoi: valgono «Cosa fa Mirion con i tuoi dati» e l\'accordo sui dati qui sotto.'],
        ['Responsabilità (da approvare a parte)', 'L\'Alpha è gratis e in prova: salvo dolo o colpa grave, Mirion non risponde dei danni indiretti, del mancato guadagno, né dei dati persi se non ne hai scaricato una copia. Restano le responsabilità che la legge non permette di escludere.'],
        ['Se cambiano', 'Se queste condizioni cambiano, Mirion te le mostra all\'ingresso e le riaccetti; se non sei d\'accordo puoi andartene con i tuoi dati.'],
        ['Legge', 'Si applica la legge italiana.']
      ]
    },
    {
      id: 'accordo', titolo: 'L\'accordo sui dati (articolo 28 del GDPR)',
      punti: [
        ['Le parti', 'Tu sei il titolare dei dati della tua attività, dei tuoi clienti e dei tuoi ospiti. Mirion è responsabile del trattamento: li tratta solo per conto tuo e secondo le tue istruzioni, che sono questo accordo e quello che fai nel programma.'],
        ['Cosa, di chi, perché, per quanto', 'I dati che inserisci o colleghi: contatti dei clienti, prenotazioni, ospiti con i dati per la Questura e l\'ISTAT, conti e incassi, note, file e task. Le persone: i tuoi clienti, i tuoi ospiti, la tua squadra, i tuoi fornitori. Lo scopo: far funzionare Mirion per te. La durata: finché usi Mirion, con i tempi di «Quanto restano».'],
        ['Riservatezza', 'Ai dati accede solo chi lavora per Mirion e ne ha bisogno, nell\'assistenza che apri tu, con l\'obbligo di riservatezza.'],
        ['Sicurezza', 'Collegamento cifrato; documenti degli ospiti e chiavi dei servizi collegati cifrati; codici d\'accesso tenuti come impronta; accessi che scadono; il registro di chi apre i dati degli ospiti; la pulizia di ogni giorno; il programma provato a ogni cambio.'],
        ['Altri fornitori (sub-responsabili)', 'Mirion si serve di Supabase (server e database, Irlanda) e di Anthropic (l\'IA, Stati Uniti, clausole contrattuali standard UE); GitHub pubblica il programma e non riceve i tuoi dati. Google, Telegram, Stripe e Cal.com entrano solo se li colleghi tu. Se Mirion ne aggiunge uno, te lo dice prima nel programma, e se non sei d\'accordo puoi andartene con i tuoi dati.'],
        ['Ti aiutiamo', 'Se un ospite o un cliente chiede di vedere, correggere o cancellare i suoi dati, li trovi e li cambi in Mirion; se serve, Mirion ti aiuta. Ti aiuta anche nelle verifiche e con le domande del Garante che riguardano Mirion.'],
        ['Violazioni', 'Mirion te le dice entro 48 ore da quando le scopre.'],
        ['Alla fine', 'Scegli tu: scarichi i dati e li cancelli, oppure si cancellano da soli 30 giorni dopo la chiusura dell\'accesso.'],
        ['Controlli', 'Puoi chiedere a Mirion le informazioni che servono a dimostrare che rispetta questo accordo: risponde per scritto. Se una tua istruzione va contro la legge, Mirion te lo dice.']
      ]
    }
  ],
  spunte: [
    'Ho letto e accetto le condizioni di Mirion Alpha, «Cosa fa Mirion con i tuoi dati» e l\'accordo sui dati, anche a nome della mia attività.',
    'Approvo in modo specifico, ai sensi degli articoli 1341 e 1342 del Codice civile, i punti «Sospensione e fine» e «Responsabilità» delle condizioni.'
  ]
}

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))
// la copia da tenere: una pagina che si apre con qualsiasi browser e si stampa in PDF. Con «accettati» porta chi, quando e quale versione.
export function copiaPatti (accettati = null, attivita = '') {
  const quando = accettati?.quando ? new Date(accettati.quando).toLocaleString('it-IT', { timeZone: 'Europe/Rome', dateStyle: 'long', timeStyle: 'short' }) : ''
  return `<!DOCTYPE html><html lang="it"><head><meta charset="utf-8"><title>Mirion Alpha - i patti, versione ${PATTI.versione}</title>
<style>body{font:16px/1.55 system-ui,sans-serif;max-width:760px;margin:40px auto;padding:0 20px;color:#1d1d1f}h1{font-size:26px}h2{font-size:19px;margin-top:32px}li{margin:8px 0}.firma{border:1px solid #999;border-radius:8px;padding:14px 18px;margin-top:32px}</style></head><body>
<h1>Mirion Alpha: i patti</h1><p>Versione ${esc(PATTI.versione)} · ${esc(PATTI.fornitore)} · ${esc(PATTI.contatto)}</p>
${PATTI.parti.map(p => `<h2>${esc(p.titolo)}</h2><ol>${p.punti.map(([t, x]) => `<li><b>${esc(t)}.</b> ${esc(x)}</li>`).join('')}</ol>`).join('\n')}
<div class="firma">${accettati ? `<p><b>Accettati</b> da ${esc(accettati.mail)}${attivita ? ' per ' + esc(attivita) : ''}, il ${esc(quando)}, versione ${esc(accettati.versione)}, con queste due spunte:</p>` : '<p><b>Non ancora accettati.</b> Le spunte da mettere:</p>'}<ul>${PATTI.spunte.map(s => `<li>${esc(s)}</li>`).join('')}</ul></div>
</body></html>`
}
