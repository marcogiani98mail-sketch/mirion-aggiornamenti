// I pacchetti di Mirion, per ogni micro area: le sezioni che si comprano una per una e i bundle che le mettono insieme a meno.
// Marco, 6-12-2026: «dividimi le cose in sezioni e poi in base al prezzo creiamo il bundle: il prezzo singolo deve essere
// maggiore del bundle», poi «non solo i B&B ma per tutte le micro aree scelte». I prezzi delle sezioni del B&B li ha decisi Marco
// («va bene»); quelli delle altre aree e i giorni di prova sono PROPOSTE DI CODE (cervello di Mirion, «Pacchetti e sezioni»).
// Qui ci sono solo i numeri e le liste; la logica sta in fondo e non va toccata per cambiare un prezzo.

// La base c'è sempre, in ogni area e anche nel gratis: il lavoro di ogni giorno e il Cervello.
export const BASE = ['oggi', 'task', 'calendario', 'note', 'file', 'cervello', 'impostazioni', 'installazione', 'primi-passi', 'benvenuto']

// Le prove gratuite (Marco, 6-12: «mettiamo anche delle prove gratuite»): giorni sul pacchetto e sulla singola sezione.
export const PROVA_GIORNI = { pacchetto: 30, sezione: 14 }

// Le sezioni uguali per tutte le aree. euro = al mese, comprata da sola, per 1 attività.
const SOLDI = { id: 'soldi', nome: 'Soldi', euro: 15, icona: 'briefcase', pagine: ['conti', 'analisi'],
  cosa: 'Entrate, uscite, da incassare, la soglia del forfettario e il riassunto del mese.' }
const SQUADRA = { id: 'squadra', nome: 'Clienti e squadra', euro: 12, icona: 'squadra', pagine: ['clienti', 'preventivi', 'squadra'],
  cosa: 'La rubrica dei clienti, i preventivi, la squadra con i suoi permessi.' }
const IA = { id: 'ia', nome: 'IA e messaggi', euro: 25, icona: 'sparkle', pagine: ['automatico'], ia: true,
  cosa: '«Cosa fare prima», risposte e solleciti scritti con l\'IA, riordino dei file, riassunti, le regole automatiche.' }

// Le micro aree: il nome, la sezione del mestiere e i bundle. I bundle «senza-ia» e «con-ia» ci sono in tutte.
export const AREE = {
  bnb: {
    nome: 'B&B, case vacanza e gestori di affitti brevi',
    mestiere: { id: 'ospiti', nome: 'Prenotazioni e ospiti', euro: 19, icona: 'letto', pagine: ['prenotazioni', 'r-arrivi', 'r-alloggi'], soloInBundle: true,
      cosa: 'Airbnb e Booking in un calendario, avviso delle doppie, modulo online per l\'ospite, file per Alloggiati Web, CIN degli alloggi.' },
    soldi: { ...SOLDI, nome: 'Soldi e Comune', pagine: ['incassi', 'conti', 'analisi'],
      cosa: 'Incassi, ricevute, tassa di soggiorno per Comune, file ISTAT, resoconto del mese per il commercialista, conti e soglia del forfettario.' },
    squadra: { ...SQUADRA, cosa: 'Rubrica degli ospiti e dei fornitori, preventivi, la squadra delle pulizie con i suoi permessi.' },
    ia: { ...IA, cosa: 'Messaggi all\'ospite nella sua lingua, «Cosa fare prima», riordino dei file, risposte e riassunti con l\'IA, le regole automatiche.' },
    pacchetti: [
      { id: 'gratis', nome: 'Schedina', euro: 0, sezioni: [], parziale: ['ospiti'], limite: '1 alloggio; dentro Prenotazioni e ospiti solo il modulo e il file per la Questura' },
      { id: 'sopra-smoobu', nome: 'Sopra Smoobu', euro: 19, sezioni: ['soldi', 'squadra'], limite: 'per chi ha già un channel manager' },
      { id: 'senza-ia', nome: 'Senza IA', euro: 39, sezioni: ['ospiti', 'soldi', 'squadra'] },
      { id: 'con-ia', nome: 'Con IA', euro: 59, sezioni: ['ospiti', 'soldi', 'squadra', 'ia'] }
    ]
  },
  artigiani: {
    nome: 'Artigiani: idraulici, caldaisti, elettricisti',
    mestiere: { id: 'cantieri', nome: 'Cantieri e rapportini', euro: 15, icona: 'martello', pagine: ['r-cantieri', 'r-rapportini'],
      cosa: 'I cantieri con cliente e indirizzo, i rapportini di ore e materiali, le scadenze dei lavori.' },
    pacchetti: [
      { id: 'gratis', nome: 'Base', euro: 0, sezioni: [], limite: 'task, calendario, note e file' },
      { id: 'senza-ia', nome: 'Senza IA', euro: 39, sezioni: ['cantieri', 'soldi', 'squadra'] },
      { id: 'con-ia', nome: 'Con IA', euro: 59, sezioni: ['cantieri', 'soldi', 'squadra', 'ia'] }
    ]
  },
  studio: {
    nome: 'Studi e professionisti',
    mestiere: { id: 'pratiche', nome: 'Pratiche e scadenze', euro: 15, icona: 'folder-simple', pagine: ['r-pratiche'],
      cosa: 'Le pratiche di ogni cliente, con scadenza e stato.' },
    pacchetti: [
      { id: 'gratis', nome: 'Base', euro: 0, sezioni: [], limite: 'task, calendario, note e file' },
      { id: 'senza-ia', nome: 'Senza IA', euro: 39, sezioni: ['pratiche', 'soldi', 'squadra'] },
      { id: 'con-ia', nome: 'Con IA', euro: 59, sezioni: ['pratiche', 'soldi', 'squadra', 'ia'] }
    ]
  },
  negozio: {
    nome: 'Negozi e ristorazione',
    mestiere: { id: 'fornitori', nome: 'Fornitori e ordini', euro: 12, icona: 'negozio', pagine: ['r-fornitori'],
      cosa: 'I fornitori, cosa portano e il giorno d\'ordine.' },
    pacchetti: [
      { id: 'gratis', nome: 'Base', euro: 0, sezioni: [], limite: 'task, calendario, note e file' },
      { id: 'senza-ia', nome: 'Senza IA', euro: 35, sezioni: ['fornitori', 'soldi', 'squadra'] },
      { id: 'con-ia', nome: 'Con IA', euro: 55, sezioni: ['fornitori', 'soldi', 'squadra', 'ia'] }
    ]
  },
  freelance: {
    nome: 'Freelance e creativi',
    mestiere: { id: 'progetti', nome: 'Progetti e consegne', euro: 12, icona: 'squares-four', pagine: ['r-progetti'],
      cosa: 'I progetti di ogni cliente, con la consegna e lo stato.' },
    pacchetti: [
      { id: 'gratis', nome: 'Base', euro: 0, sezioni: [], limite: 'task, calendario, note e file' },
      { id: 'senza-ia', nome: 'Senza IA', euro: 35, sezioni: ['progetti', 'soldi', 'squadra'] },
      { id: 'con-ia', nome: 'Con IA', euro: 55, sezioni: ['progetti', 'soldi', 'squadra', 'ia'] }
    ]
  },
  altro: {
    nome: 'Un\'altra attività',
    mestiere: null,
    pacchetti: [
      { id: 'gratis', nome: 'Base', euro: 0, sezioni: [], limite: 'task, calendario, note e file' },
      { id: 'senza-ia', nome: 'Senza IA', euro: 24, sezioni: ['soldi', 'squadra'] },
      { id: 'con-ia', nome: 'Con IA', euro: 45, sezioni: ['soldi', 'squadra', 'ia'] }
    ]
  }
}
// Fuori da qui, con app e prezzi loro: Mirion Pulizie (prezzo da confermare) e Mirion Fit / Trainer (il trainer paga a cliente).
// «Con agenti» (99 €) si aggiunge quando gli agenti escono dalla bozza (PR 287).

export const TUTTO = 'tutto' // la versione di Marco: tutte le sezioni, più la barra per guardare ogni pacchetto

// ── la logica ─────────────────────────────────────────────────────────────────────────────────────────────────────
// le sezioni in prova ancora valide: { ia: '2026-12-20' } → ['ia'] fino a quel giorno compreso
export const proveAttive = (prove, oggi) => Object.entries(prove ?? {}).filter(([, fino]) => fino >= oggi).map(([s]) => s)
export const fineProva = (oggi, giorni) => new Date(Date.parse(oggi + 'T12:00:00Z') + giorni * 864e5).toISOString().slice(0, 10)

// tutto quello che serve di un'area, con lo stesso nome per ognuna; un settore sconosciuto vale «altro»
export function area (settore) {
  const a = AREE[settore] ?? AREE.altro, id = AREE[settore] ? settore : 'altro'
  const SEZIONI = [a.mestiere, a.soldi ?? SOLDI, a.squadra ?? SQUADRA, a.ia ?? IA].filter(Boolean)
  const PACCHETTI = a.pacchetti
  const pacchettoDi = p => PACCHETTI.find(x => x.id === p) ?? null
  const sezioneDi = s => SEZIONI.find(x => x.id === s) ?? null
  const sezioniDi = (p, prove = []) => p === TUTTO ? SEZIONI.map(s => s.id) : [...(pacchettoDi(p)?.sezioni ?? []), ...(pacchettoDi(p)?.parziale ?? []), ...prove]
  const sommaSingole = b => b.sezioni.reduce((s, x) => s + (sezioneDi(x)?.euro ?? 0), 0)
  const sezioneDellaPagina = pg => SEZIONI.find(x => x.pagine.includes(pg)) ?? null
  // la pagina è nel pacchetto? quelle che non sono di nessuna sezione restano sempre
  const pagina = (pg, p, prove = []) => {
    if (p === TUTTO || BASE.includes(pg)) return true
    const s = sezioneDellaPagina(pg)
    return !s || sezioniDi(p, prove).includes(s.id)
  }
  const conIA = (p, prove = []) => p === TUTTO || sezioniDi(p, prove).includes('ia')
  // il bundle più piccolo che contiene questa sezione
  const pacchettoPer = s => PACCHETTI.filter(x => x.sezioni.includes(s)).sort((x, y) => x.euro - y.euro)[0] ?? null
  return { id, nome: a.nome, SEZIONI, PACCHETTI, pacchettoDi, sezioneDi, sezioniDi, sommaSingole, sezioneDellaPagina, pagina, conIA, pacchettoPer }
}

// i nomi dei pacchetti che il server accetta, in qualunque area (Marco li mette dalla casella Alpha)
export const PACCHETTO_VALIDO = p => p === TUTTO || Object.values(AREE).some(a => a.pacchetti.some(x => x.id === p))
// le sezioni che si possono provare, in qualunque area
export const SEZIONE_VALIDA = s => ['soldi', 'squadra', 'ia', ...Object.values(AREE).map(a => a.mestiere?.id).filter(Boolean)].includes(s)
