// Mirion IA: le sue card nel registro (carte-registro.js). «prova»: le righe di prova finché l'API non c'è; «veri»: le
// stesse righe coi dati veri dell'API (null se non c'è: si torna alla prova). Ristrutturazione del 29-11.
import { registra, carteIA } from '../carte-registro.js'

registra('ia', {
  prova: {
      preventivo: ext => carteIA(ext, 'Scrivi due righe sul lavoro', 'Sito vetrina per un B&B, 5 pagine, con prenotazioni', 'Preventivo pronto: Sito vetrina 5 pagine 900 € · Modulo prenotazioni 250 € · Totale 1.150 € (forfettario, senza IVA). Valido 30 giorni.'),
      risposta: ext => carteIA(ext, 'Incolla il messaggio del cliente', '«Buongiorno, posso spostare l\'appuntamento di giovedì?»', 'Buongiorno! Certo, giovedì si libera: le va bene venerdì alle 10 o lunedì alle 15? Mi dica lei.'),
      sollecito: ext => carteIA(ext, 'Quale fattura?', 'FT 2026/038 · Bottega Verde · 320 € scaduta da 12 giorni', 'Ciao! Ti scrivo per la fattura 2026/038 da 320 €, scaduta il mese scorso: forse ti è sfuggita. Ti rimando i dati per il bonifico. Grazie!'),
      riassunto: ext => carteIA(ext, 'Quale mese?', 'Novembre 2026', 'Novembre: incassati 3.240 € (+18% su ottobre), spese 486 €. Due clienti nuovi (Studio Ferri, Palestra Move). Una fattura scaduta da 320 €. Da mettere da parte per le tasse circa 760 €.'),
  },
})
