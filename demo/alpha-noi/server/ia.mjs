// L'IA di Mirion Alpha: solo «card» che servono a qualcosa, niente chat (Marco, 28-11-2026: «fargliela usare solo dove serve, per
// il resto c'è Claude che possono scaricarsi liberamente»). Ogni card ha qui il suo prompt e la forma della risposta: il browser
// manda solo il nome della card e i suoi dati, mai il prompt. Così la chiave non diventa un Claude gratis, e i consumi si contano
// card per card nella casella «Alpha» di Marco.
// Per aggiungere una card: una voce in CARTE (sistema, schema della risposta, come si prepara l'input) e il suo pezzo nella web app.
// Modello: Claude Haiku 5.5 (il più economico, scelto da Marco), una sola chiamata per uso, con risposta in JSON validato.
export const MODELLO = 'claude-haiku-5-5'

// prezzi di listino di Haiku 5.5 (dollari per milione di token, richieste sotto i 100 mila token); i token in cache costano il 10%
// letti e il 125% scritti. È una stima per la casella di Marco: il conto vero è nella Console di Anthropic.
const PREZZO = { input: 0.10, output: 0.50 }
export function costoStimato (u = {}) {
  const M = 1_000_000
  return ((u.input_tokens ?? 0) * PREZZO.input + (u.cache_read_input_tokens ?? 0) * PREZZO.input * 0.1 +
    (u.cache_creation_input_tokens ?? 0) * PREZZO.input * 1.25 + (u.output_tokens ?? 0) * PREZZO.output) / M
}

const COMUNE = 'Lavori dentro Mirion, il gestionale di una piccola attività italiana. Rispondi in italiano semplice, frasi brevi, ' +
  'senza emoji. Usi solo i dati che ti vengono dati e non inventi nomi, importi o date.'

export const CARTE = {
  // File → «Riordina con l'IA»: guarda i nomi dei file di una cartella (nello spazio Mirion o sul computer) e propone dove metterli.
  // Non sposta niente: le proposte le conferma il cliente una per una, e lo spostamento lo fa il browser.
  'riordina-file': {
    nome: 'Riordina i file',
    max: 4000,
    sistema: COMUNE + ' Ti do l\'elenco dei file e delle cartelle di una cartella. Proponi come ordinarli in poche cartelle chiare ' +
      '(per esempio per cliente, per anno, per tipo: Fatture, Preventivi, Foto, Documenti). Puoi proporre anche un nome più chiaro ' +
      'per un file, tenendo la stessa estensione. Usa le cartelle che ci sono già quando vanno bene. Non proporre di spostare le ' +
      'cartelle che ci sono già e non toccare i file che stanno già bene. Al massimo 60 proposte. «da» è il nome esatto del file ' +
      'nell\'elenco; «a» è il percorso nuovo relativo alla stessa cartella (es. «Fatture/2026/fattura-rossi.pdf»).',
    schema: {
      type: 'object', additionalProperties: false, required: ['riassunto', 'proposte'],
      properties: {
        riassunto: { type: 'string', description: 'una frase su come verranno ordinati i file' },
        proposte: {
          type: 'array',
          items: { type: 'object', additionalProperties: false, required: ['da', 'a', 'perche'], properties: { da: { type: 'string' }, a: { type: 'string' }, perche: { type: 'string' } } }
        }
      }
    },
    // input: { voci: [{ nome, tipo: 'file'|'cartella', byte? }] }
    prepara (input) {
      const voci = Array.isArray(input?.voci) ? input.voci.slice(0, 400) : []
      if (!voci.length) return null
      const righe = voci.map(v => `${v.tipo === 'cartella' ? '[cartella]' : '[file]'} ${String(v.nome).slice(0, 160)}${v.byte ? ` (${Math.round(v.byte / 1024)} KB)` : ''}`)
      return 'Ecco la cartella:\n' + righe.join('\n')
    },
    // tiene solo le proposte che partono da un file dell'elenco e arrivano in un percorso pulito
    controlla (r, input) {
      const nomi = new Set((input.voci ?? []).filter(v => v.tipo !== 'cartella').map(v => String(v.nome)))
      const proposte = (r.proposte ?? []).filter(x => nomi.has(x.da) && typeof x.a === 'string' && x.a && x.a !== x.da &&
        !x.a.split('/').some(p => !p || p === '.' || p === '..')).slice(0, 60)
      return { riassunto: String(r.riassunto ?? ''), proposte }
    }
  },
  // Preventivi → «Scrivi il preventivo»: due righe di richiesta (e il listino, se c'è) diventano voci con quantità e prezzo.
  // È una bozza: il cliente la corregge e la salva lui. I prezzi che non conosce l'IA li lascia a 0, da riempire.
  preventivo: {
    nome: 'Scrivi il preventivo',
    max: 2500,
    sistema: COMUNE + ' Scrivi la bozza di un preventivo a partire dalla richiesta del cliente. Dividi il lavoro in voci chiare ' +
      '(al massimo 12), ognuna con quantità, unità (ore, pezzi, giorni, a corpo) e prezzo unitario in euro senza IVA. Usa i prezzi ' +
      'del listino o quelli scritti nella richiesta; se un prezzo non c\'è, metti 0: lo completa la persona. Non aggiungere voci ' +
      'che non c\'entrano. Nelle note scrivi in 1-3 frasi cosa è escluso o cosa va chiarito.',
    schema: {
      type: 'object', additionalProperties: false, required: ['oggetto', 'voci', 'note'],
      properties: {
        oggetto: { type: 'string', description: 'titolo breve del preventivo' },
        voci: { type: 'array', items: { type: 'object', additionalProperties: false, required: ['descrizione', 'quantita', 'unita', 'prezzo'], properties: { descrizione: { type: 'string' }, quantita: { type: 'number' }, unita: { type: 'string' }, prezzo: { type: 'number' } } } },
        note: { type: 'string' }
      }
    },
    // input: { cliente, richiesta, listino? }
    prepara (input) {
      const richiesta = String(input?.richiesta ?? '').trim().slice(0, 3000)
      if (!richiesta) return null
      const listino = String(input?.listino ?? '').trim().slice(0, 3000)
      return `Cliente: ${String(input?.cliente || 'non indicato').slice(0, 120)}\nRichiesta: ${richiesta}` + (listino ? `\nListino:\n${listino}` : '')
    },
    controlla (r) {
      const voci = (r.voci ?? []).slice(0, 12).map(v => ({
        descrizione: String(v.descrizione ?? '').slice(0, 200), unita: String(v.unita ?? '').slice(0, 20),
        quantita: Math.max(0, Number(v.quantita) || 0), prezzo: Math.max(0, Math.round((Number(v.prezzo) || 0) * 100) / 100)
      })).filter(v => v.descrizione)
      return { oggetto: String(r.oggetto ?? '').slice(0, 140), voci, note: String(r.note ?? '').slice(0, 600) }
    }
  },

  // Clienti → «Rispondi a questo messaggio»: il cliente incolla una mail o un WhatsApp e sceglie il tono; tornano 2 risposte da copiare.
  rispondi: {
    nome: 'Rispondi al messaggio',
    max: 1500,
    sistema: COMUNE + ' Ti incollo un messaggio ricevuto (mail o WhatsApp). Scrivi due risposte diverse, pronte da copiare, nel tono ' +
      'chiesto e nella lingua del messaggio. Non promettere date, prezzi o cose che il messaggio non dice: dove servono, lascia ' +
      '[da completare]. Niente oggetto della mail, niente firma inventata.',
    schema: {
      type: 'object', additionalProperties: false, required: ['risposte'],
      properties: { risposte: { type: 'array', items: { type: 'object', additionalProperties: false, required: ['titolo', 'testo'], properties: { titolo: { type: 'string', description: 'due o tre parole, es. «Più breve»' }, testo: { type: 'string' } } } } }
    },
    // input: { testo, tono: 'cortese'|'breve'|'formale', firma? }
    prepara (input) {
      const testo = String(input?.testo ?? '').trim().slice(0, 4000)
      if (!testo) return null
      const tono = { breve: 'breve e diretto', formale: 'formale' }[input?.tono] ?? 'cortese e caldo'
      return `Tono: ${tono}.` + (input?.firma ? ` Firma: ${String(input.firma).slice(0, 80)}.` : '') + `\nMessaggio ricevuto:\n${testo}`
    },
    controlla (r) {
      return { risposte: (r.risposte ?? []).slice(0, 2).map(x => ({ titolo: String(x.titolo ?? '').slice(0, 40), testo: String(x.testo ?? '').slice(0, 3000) })).filter(x => x.testo) }
    }
  },

  // Conti → «Sollecita chi non ha pagato»: un messaggio gentile per ogni cliente con fatture da incassare.
  sollecita: {
    nome: 'Sollecita chi non ha pagato',
    max: 3000,
    sistema: COMUNE + ' Ti do l\'elenco dei clienti che devono ancora pagare, con importi e da quanti giorni. Scrivi per ognuno un ' +
      'messaggio breve e gentile (mail o WhatsApp) che ricorda il pagamento, con l\'importo esatto e la descrizione. Più giorni sono ' +
      'passati, più il messaggio è chiaro, ma sempre cortese e senza minacce. Lascia [IBAN] dove servono i dati per pagare.',
    schema: {
      type: 'object', additionalProperties: false, required: ['messaggi'],
      properties: { messaggi: { type: 'array', items: { type: 'object', additionalProperties: false, required: ['cliente', 'testo'], properties: { cliente: { type: 'string' }, testo: { type: 'string' } } } } }
    },
    // input: { insoluti: [{ cliente, importo, descrizione, giorni }] } (già raggruppati per cliente dal browser)
    prepara (input) {
      const v = Array.isArray(input?.insoluti) ? input.insoluti.slice(0, 20) : []
      if (!v.length) return null
      return 'Da sollecitare:\n' + v.map(x => `- ${String(x.cliente).slice(0, 120)}: ${Number(x.importo).toFixed(2)} euro per «${String(x.descrizione || 'fattura').slice(0, 160)}», da ${Math.max(0, Math.round(Number(x.giorni) || 0))} giorni`).join('\n')
    },
    controlla (r, input) {
      const nomi = new Set((input.insoluti ?? []).map(x => String(x.cliente)))
      return { messaggi: (r.messaggi ?? []).filter(m => nomi.has(m.cliente) && m.testo).slice(0, 20).map(m => ({ cliente: m.cliente, testo: String(m.testo).slice(0, 2000) })) }
    }
  },

  // Oggi → «Incasella» (Marco, 28-11: «il cervello li legge, incasella i dati bene e già predisposti in base al cervello»): il
  // cliente butta dentro quello che ha (mail, appunti, un vocale trascritto, il testo di una bolla) e l'IA, leggendo il Cervello
  // dell'attività, propone dove va ogni cosa. Non salva niente: le proposte le approva il cliente una per una.
  incasella: {
    nome: 'Incasella',
    max: 3000,
    sistema: COMUNE + ' Ti do un testo buttato lì dal titolare di una piccola attività (mail, appunti, messaggi, bolle) e le caselle ' +
      'di Mirion in cui può andare. Dividi il testo in cose da fare e proponi per ognuna la casella giusta, con i campi riempiti. ' +
      'Caselle base: task (titolo, scadenza AAAA-MM-GG, chi), evento (titolo, giorno, ora HH:MM, luogo, chi), cliente (nome, mail, ' +
      'telefono), movimento (tipo entrata o uscita, importo, descrizione, cliente, incassato sì/no), nota (titolo, testo). In più le ' +
      'raccolte del suo settore, con i loro campi. «chi» è il nome di una persona della squadra, se il testo lo dice. Le date relative ' +
      '(domani, lunedì) calcolale da oggi. Non inventare: un campo che non c\'è resta vuoto. Al massimo 20 proposte.',
    schema: {
      type: 'object', additionalProperties: false, required: ['proposte'],
      properties: {
        proposte: {
          type: 'array',
          items: {
            type: 'object', additionalProperties: false, required: ['casella', 'campi', 'perche'],
            properties: {
              casella: { type: 'string', description: 'task, evento, cliente, movimento, nota, oppure l\'id di una raccolta' },
              campi: { type: 'array', items: { type: 'object', additionalProperties: false, required: ['nome', 'valore'], properties: { nome: { type: 'string' }, valore: { type: 'string' } } } },
              perche: { type: 'string' }
            }
          }
        }
      }
    },
    // input: { testo, oggi, clienti: [nomi], squadra: [nomi], raccolte: [{ id, nome, campi: [nomi] }] } (+ cervello, aggiunto a tutte)
    prepara (input) {
      const testo = String(input?.testo ?? '').trim().slice(0, 6000)
      if (!testo) return null
      const lista = (x, n) => (Array.isArray(x) ? x : []).slice(0, n).map(v => String(v).slice(0, 80)).join(', ')
      const racc = (Array.isArray(input.raccolte) ? input.raccolte : []).slice(0, 8).map(r => `- ${String(r.id).slice(0, 30)} («${String(r.nome).slice(0, 40)}»): ${lista(r.campi, 10)}`).join('\n')
      return `Oggi è ${String(input.oggi ?? '').slice(0, 10)}.\nClienti già in Mirion: ${lista(input.clienti, 80) || 'nessuno'}\nSquadra: ${lista(input.squadra, 12) || 'solo il titolare'}\n` +
        (racc ? `Raccolte del suo settore:\n${racc}\n` : '') + `Testo da incasellare:\n${testo}`
    },
    controlla (r, input) {
      const ok = new Set(['task', 'evento', 'cliente', 'movimento', 'nota', ...(input.raccolte ?? []).map(x => String(x.id))])
      return {
        proposte: (r.proposte ?? []).filter(p => ok.has(p.casella)).slice(0, 20).map(p => ({
          casella: p.casella, perche: String(p.perche ?? '').slice(0, 200),
          campi: Object.fromEntries((p.campi ?? []).slice(0, 12).map(c => [String(c.nome).slice(0, 30), String(c.valore ?? '').slice(0, 400)]).filter(([, v]) => v))
        }))
      }
    }
  },

  // Preventivi → «Collega i file»: l'IA legge i nomi dei file (mai il contenuto), riconosce cosa sono (richiesta del cliente, foto,
  // preventivo firmato, fattura, contratto...) e a quale preventivo vanno. Si sposta e si collega solo quello che il cliente approva.
  'collega-file': {
    nome: 'Collega i file ai preventivi',
    max: 3000,
    sistema: COMUNE + ' Ti do i nomi di alcuni file e l\'elenco dei preventivi di una piccola attività. Per ogni file di cui sei ' +
      'ragionevolmente sicuro dì cos\'è (tipo: richiesta, foto, preventivo, contratto, fattura, capitolato, documento) e a quale ' +
      'preventivo va, usando il cliente e l\'oggetto. «preventivo» è l\'id dell\'elenco, oppure vuoto se non lo sai: non tirare a ' +
      'indovinare. Al massimo 40 righe.',
    schema: {
      type: 'object', additionalProperties: false, required: ['collegamenti'],
      properties: {
        collegamenti: {
          type: 'array',
          items: { type: 'object', additionalProperties: false, required: ['file', 'preventivo', 'tipo', 'perche'], properties: { file: { type: 'string' }, preventivo: { type: 'string' }, tipo: { type: 'string', enum: ['richiesta', 'foto', 'preventivo', 'contratto', 'fattura', 'capitolato', 'documento'] }, perche: { type: 'string' } } }
        }
      }
    },
    // input: { file: [nomi], preventivi: [{ id, numero, oggetto, cliente }] }
    prepara (input) {
      const file = (Array.isArray(input?.file) ? input.file : []).slice(0, 200).map(x => String(x).slice(0, 160))
      const pv = (Array.isArray(input?.preventivi) ? input.preventivi : []).slice(0, 100)
      if (!file.length || !pv.length) return null
      return 'Preventivi:\n' + pv.map(p => `- id ${String(p.id).slice(0, 30)}: n. ${String(p.numero ?? '').slice(0, 20)}, «${String(p.oggetto ?? '').slice(0, 80)}», cliente ${String(p.cliente ?? '—').slice(0, 80)}`).join('\n') +
        '\n\nFile:\n' + file.map(f => '- ' + f).join('\n')
    },
    controlla (r, input) {
      const file = new Set((input.file ?? []).map(String)), pv = new Set((input.preventivi ?? []).map(p => String(p.id)))
      return { collegamenti: (r.collegamenti ?? []).filter(c => file.has(c.file)).slice(0, 40).map(c => ({ file: c.file, preventivo: pv.has(c.preventivo) ? c.preventivo : '', tipo: c.tipo, perche: String(c.perche ?? '').slice(0, 200) })) }
    }
  },

  // Analisi → «I consigli dell'IA»: i numeri li calcola il browser (niente dati dei clienti uno per uno); l'IA dice cosa migliorare.
  analisi: {
    nome: 'Analisi e consigli',
    max: 1600,
    sistema: COMUNE + ' Ti do i numeri di una piccola attività (conti, preventivi, clienti, calendario, task, listino). Scrivi una sintesi ' +
      'di due frasi e da 3 a 6 consigli pratici per migliorare, i più utili per primi. Ogni consiglio: l\'area, un titolo breve, perché ' +
      '(con i numeri dati, scritti all\'italiana) e una cosa concreta da fare questa settimana. Usa solo i numeri dati; niente consigli fiscali o legali.',
    schema: {
      type: 'object', additionalProperties: false, required: ['sintesi', 'consigli'],
      properties: {
        sintesi: { type: 'string' },
        consigli: { type: 'array', items: { type: 'object', additionalProperties: false, required: ['area', 'titolo', 'perche', 'azione'], properties: { area: { type: 'string', enum: ['preventivi', 'clienti', 'conti', 'calendario', 'task', 'listino', 'settore'] }, titolo: { type: 'string' }, perche: { type: 'string' }, azione: { type: 'string' } } } }
      }
    },
    // input: { settore, numeri: { nome: valore }, speseFisse: [testo], migliori: [testo] }
    prepara (input) {
      const n = input?.numeri && typeof input.numeri === 'object' ? Object.entries(input.numeri).slice(0, 40) : []
      if (!n.length) return null
      const lista = x => (Array.isArray(x) ? x : []).slice(0, 10).map(v => String(v).slice(0, 120))
      return `Settore: ${String(input.settore ?? '').slice(0, 60) || 'non detto'}\nNumeri:\n` + n.map(([k, v]) => `- ${String(k).slice(0, 40)}: ${v == null ? 'non si sa' : String(v).slice(0, 40)}`).join('\n') +
        `\nSpese fisse: ${lista(input.speseFisse).join('; ') || 'nessuna'}\nClienti migliori: ${lista(input.migliori).join('; ') || 'nessuno'}`
    },
    controlla (r) {
      const aree = ['preventivi', 'clienti', 'conti', 'calendario', 'task', 'listino', 'settore']
      return { sintesi: String(r.sintesi ?? '').slice(0, 400), consigli: (r.consigli ?? []).slice(0, 6).map(c => ({ area: aree.includes(c.area) ? c.area : 'settore', titolo: String(c.titolo ?? '').slice(0, 90), perche: String(c.perche ?? '').slice(0, 300), azione: String(c.azione ?? '').slice(0, 200) })).filter(c => c.titolo) }
    }
  },

  // Oggi → «Cosa fare prima» (come in Adesso del Mirion di Marco, 29-11): task, appuntamenti, posta e prenotazioni di oggi in un
  // ordine ragionato. Senza IA la pagina mette già un ordine fisso (scadute, oggi, appuntamenti per ora): Haiku aiuta, non serve.
  'cosa-fare-prima': {
    nome: 'Cosa fare prima',
    max: 900,
    sistema: COMUNE + ' Ti do quello che il titolare ha oggi: task, appuntamenti, mail da leggere e prenotazioni. Metti in ordine le ' +
      'cose da fare per prime (al massimo 5), con un perché di poche parole, e scrivi una frase sola che dice com\'è la giornata. ' +
      '«cosa» è il testo esatto di una voce dell\'elenco.',
    schema: {
      type: 'object', additionalProperties: false, required: ['frase', 'ordine'],
      properties: {
        frase: { type: 'string' },
        ordine: { type: 'array', items: { type: 'object', additionalProperties: false, required: ['cosa', 'perche'], properties: { cosa: { type: 'string' }, perche: { type: 'string' } } } }
      }
    },
    // input: { oggi, voci: [testo] } (le voci le prepara il browser: «task scaduta: …», «alle 10:00: …», «mail da …: oggetto»)
    prepara (input) {
      const voci = (Array.isArray(input?.voci) ? input.voci : []).slice(0, 40).map(v => String(v).slice(0, 200)).filter(Boolean)
      if (!voci.length) return null
      return `Oggi è ${String(input.oggi ?? '').slice(0, 10)}.\nLe voci:\n` + voci.map(v => '- ' + v).join('\n')
    },
    controlla (r, input) {
      const voci = new Set((input.voci ?? []).map(String))
      return { frase: String(r.frase ?? '').slice(0, 240), ordine: (r.ordine ?? []).filter(x => voci.has(x.cosa)).slice(0, 5).map(x => ({ cosa: x.cosa, perche: String(x.perche ?? '').slice(0, 120) })) }
    }
  },

  // Oggi → «La posta in breve» (come il riassunto delle mail in Mirion Mail, 29-11): mittente, oggetto e prime righe delle mail da
  // leggere (Gmail collegato); Haiku dice in una riga cosa vuole ognuna e se serve rispondere. Il testo intero delle mail non arriva.
  'posta-in-breve': {
    nome: 'La posta in breve',
    max: 1500,
    sistema: COMUNE + ' Ti do le mail da leggere di una piccola attività (mittente, oggetto, prime righe). Per ognuna scrivi in poche ' +
      'parole cosa vuole e se serve rispondere, leggere o niente (pubblicità, avvisi automatici). Poi una frase sola di riassunto. ' +
      '«id» è quello dell\'elenco.',
    schema: {
      type: 'object', additionalProperties: false, required: ['riassunto', 'mail'],
      properties: {
        riassunto: { type: 'string' },
        mail: { type: 'array', items: { type: 'object', additionalProperties: false, required: ['id', 'cosa', 'serve'], properties: { id: { type: 'string' }, cosa: { type: 'string' }, serve: { type: 'string', enum: ['rispondere', 'leggere', 'niente'] } } } }
      }
    },
    // input: { mail: [{ id, da, oggetto, anteprima }] }
    prepara (input) {
      const m = (Array.isArray(input?.mail) ? input.mail : []).slice(0, 15)
      if (!m.length) return null
      return 'Mail da leggere:\n' + m.map(x => `- id ${String(x.id).slice(0, 40)} · da ${String(x.da ?? '').slice(0, 80)} · «${String(x.oggetto ?? '').slice(0, 140)}» · ${String(x.anteprima ?? '').slice(0, 240)}`).join('\n')
    },
    controlla (r, input) {
      const ids = new Set((input.mail ?? []).map(x => String(x.id)))
      return { riassunto: String(r.riassunto ?? '').slice(0, 300), mail: (r.mail ?? []).filter(x => ids.has(x.id)).slice(0, 15).map(x => ({ id: x.id, cosa: String(x.cosa ?? '').slice(0, 160), serve: ['rispondere', 'leggere', 'niente'].includes(x.serve) ? x.serve : 'leggere' })) }
    }
  },

  // Conti → «Riassumi il mese»: i numeri li calcola il browser; l'IA li mette in 5 righe chiare e dice chi sollecitare.
  'riassumi-mese': {
    nome: 'Riassumi il mese',
    max: 1200,
    sistema: COMUNE + ' Ti do i conti di un mese di una piccola attività in regime forfettario. Scrivi al massimo 5 righe brevi: ' +
      'quanto è entrato, quanto è uscito, le spese più grosse, chi deve ancora pagare, e una cosa da fare. Usa solo le cifre date, ' +
      'scritte all\'italiana (1.250 €). Non dare consigli fiscali.',
    schema: {
      type: 'object', additionalProperties: false, required: ['righe'],
      properties: { righe: { type: 'array', items: { type: 'string' } } }
    },
    // input: { mese, entrate, uscite, daIncassare, movimenti: [{ tipo, importo, descrizione, cliente, incassato }] }
    prepara (input) {
      const mov = Array.isArray(input?.movimenti) ? input.movimenti.slice(0, 150) : []
      if (!mov.length) return null
      const n = x => (Number(x) || 0).toFixed(2)
      return `Mese: ${String(input.mese ?? '').slice(0, 30)}\nIncassato: ${n(input.entrate)} euro\nUscite: ${n(input.uscite)} euro\nDa incassare (tutti i mesi): ${n(input.daIncassare)} euro\nMovimenti:\n` +
        mov.map(m => `- ${m.tipo === 'uscita' ? 'uscita' : m.incassato ? 'entrata incassata' : 'entrata da incassare'} ${n(m.importo)} euro · ${String(m.descrizione || '').slice(0, 100)}${m.cliente ? ' · ' + String(m.cliente).slice(0, 80) : ''}`).join('\n')
    },
    controlla (r) { return { righe: (r.righe ?? []).slice(0, 5).map(x => String(x).slice(0, 300)).filter(Boolean) } }
  }
}

export function richiestaCarta (nome, input) {
  const c = CARTE[nome]
  if (!c) return null
  let testo = c.prepara(input)
  if (!testo) return { vuota: true }
  // il Cervello dell'attività (chi è, cosa fa, listino, tono, regole): lo manda il browser in breve e vale per tutte le card
  const cervello = typeof input?.cervello === 'string' ? input.cervello.trim().slice(0, 2500) : ''
  if (cervello) testo = `L'attività, dal suo Cervello:\n${cervello}\n\n${testo}`
  return {
    carta: c,
    richiesta: {
      model: MODELLO, max_tokens: c.max, system: c.sistema,
      messages: [{ role: 'user', content: testo }],
      output_config: { effort: 'low', format: { type: 'json_schema', schema: c.schema } }
    }
  }
}
