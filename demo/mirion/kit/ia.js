// L'IA del kit, in un punto solo (piano del 30-11-2026). Regola del proprietario: tutto funziona anche SENZA IA; l'IA (Claude Haiku) è
// un di più. Per questo ogni «card IA» ha per forza il suo `senzaIA(input)`, che dà un risultato utile senza chiamare il modello:
// si usa quando l'IA è spenta, quando il cliente o il mese hanno finito il tetto, o quando il modello non risponde bene.
// Il modulo è puro: gira in Node e nel browser, non importa niente di node:, non va in rete. La chiamata vera la fa chi lo usa
// (il server del prodotto, con la chiave che non passa mai dal browser) e la passa qui come funzione `modello(richiesta)`.
// La forma delle card è quella di CARTE di Alpha (alpha/server/ia.mjs); i consumi hanno la forma di «uso:<id>:<mese>» di Alpha.

// ── il modello e i prezzi: solo qui ──────────────────────────────────────────
export const MODELLO = 'claude-haiku-5-5'

// dollari per milione di token (listino API del 25-11-2026, come server/claude.mjs): entrata, uscita, entrata letta dalla cache.
// La scrittura nella cache costa 1,25 volte l'entrata. Haiku 5.5 oltre 100.000 token di entrata costa di più (lungo).
// Sono stime per i numeri della regia: il conto vero è nella Console di Anthropic.
export const PREZZI = {
  'claude-haiku-5-5': { nome: 'Haiku 5.5', entrata: 0.10, uscita: 0.50, cache: 0.01, lungo: { oltre: 100_000, entrata: 0.50, uscita: 2.50, cache: 0.05 } },
  'claude-sonnet-5-5': { nome: 'Sonnet 5.5', entrata: 2, uscita: 10, cache: 0.10 },
  'claude-opus-5-5': { nome: 'Opus 5.5', entrata: 4, uscita: 20, cache: 0.20 }
}
export const DOLLARO_IN_EURO = 0.93 // stima per scrivere i costi in euro nel pannello

const tondo = n => Math.round(n * 1e6) / 1e6

// il costo stimato di una chiamata, in dollari, dall'«usage» della risposta dell'API
export function costoStimato (u = {}, modello = MODELLO) {
  const p = PREZZI[modello] ?? PREZZI['claude-opus-5-5'] // un modello che non conosciamo: al prezzo di Opus, per non stimare poco
  const entrata = u.input_tokens ?? 0, scritti = u.cache_creation_input_tokens ?? 0, letti = u.cache_read_input_tokens ?? 0, uscita = u.output_tokens ?? 0
  const t = p.lungo && entrata + scritti + letti > p.lungo.oltre ? { ...p, ...p.lungo } : p
  return tondo((entrata * t.entrata + scritti * t.entrata * 1.25 + letti * t.cache + uscita * t.uscita) / 1e6)
}

// ── la card IA ───────────────────────────────────────────────────────────────
// { id, nome, max, sistema (il prompt fisso), schema (la forma della risposta, JSON Schema), prepara(input) → testo o null se
//   non c'è niente da dare all'IA, controlla(risposta, input) → risultato pulito, senzaIA(input) → lo stesso risultato senza IA }
// Il browser manda solo l'id della card e i suoi dati, mai il prompt: così la chiave non diventa un Claude gratis.
export function definisciCarta (c = {}) {
  if (!/^[a-z0-9-]{2,40}$/.test(c.id ?? '')) throw new Error('La card IA ha bisogno di un id (minuscole, cifre, trattini).')
  if (!c.nome || typeof c.sistema !== 'string' || !c.sistema.trim()) throw new Error(`La card «${c.id}» ha bisogno di nome e prompt fisso.`)
  if (!c.schema || typeof c.schema !== 'object') throw new Error(`La card «${c.id}» ha bisogno dello schema della risposta.`)
  for (const f of ['prepara', 'controlla']) if (typeof c[f] !== 'function') throw new Error(`La card «${c.id}» ha bisogno di ${f}(input).`)
  if (typeof c.senzaIA !== 'function') throw new Error(`La card «${c.id}» ha bisogno di senzaIA(input): tutto deve funzionare anche senza IA.`)
  return Object.freeze({ max: 2000, ...c, nome: String(c.nome).slice(0, 60) })
}

// la richiesta per l'API (Messages), o { vuota: true } se l'input non dà niente da dire. Il Cervello dell'attività, se c'è,
// va in testa (come in Alpha).
export function richiestaCarta (carta, input = {}) {
  let testo = carta.prepara(input)
  if (!testo) return { vuota: true }
  const cervello = typeof input?.cervello === 'string' ? input.cervello.trim().slice(0, 2500) : ''
  if (cervello) testo = `L'attività, dal suo Cervello:\n${cervello}\n\n${testo}`
  return {
    model: MODELLO, max_tokens: carta.max, system: carta.sistema,
    messages: [{ role: 'user', content: testo }],
    output_config: { effort: 'low', format: { type: 'json_schema', schema: carta.schema } }
  }
}

// ── il registro: le card di ogni prodotto o estensione ──────────────────────
export function creaRegistro () {
  const per = new Map() // prodotto → Map(id → carta)
  return {
    registra (prodotto, carta) {
      if (!/^[a-z0-9-]{2,30}$/.test(prodotto ?? '')) throw new Error('Il registro ha bisogno dell\'id del prodotto (minuscole, cifre, trattini).')
      const c = definisciCarta(carta) // ricontrolla sempre: una card senza senzaIA non entra
      if (!per.has(prodotto)) per.set(prodotto, new Map())
      if (per.get(prodotto).has(c.id)) throw new Error(`La card «${c.id}» c'è già in ${prodotto}.`)
      per.get(prodotto).set(c.id, c)
      return c
    },
    carta: (prodotto, id) => per.get(prodotto)?.get(id) ?? null,
    carte: prodotto => [...(per.get(prodotto)?.values() ?? [])].map(c => ({ id: c.id, nome: c.nome })),
    prodotti: () => [...per.keys()]
  }
}

// ── i consumi: la stessa forma di «uso:<id>:<mese>» di Alpha ────────────────
export const meseDi = (d = new Date()) => d.toISOString().slice(0, 7)
export const chiaveUso = (id, mese = meseDi()) => `uso:${id}:${mese}`
export const usoVuoto = () => ({ richieste: 0, input: 0, output: 0, cacheLetti: 0, cacheScritti: 0, costo: 0, carte: {}, giorni: {} })

// un uso in più di una card: ridà un oggetto nuovo, quello vecchio non cambia
export function aggiungiUso (u, carta, usage = {}, quando = new Date(), modello = MODELLO) {
  const v = { ...usoVuoto(), ...(u ?? {}) }
  const g = quando.toISOString().slice(8, 10)
  return {
    ...v,
    richieste: v.richieste + 1,
    input: v.input + (usage.input_tokens ?? 0),
    output: v.output + (usage.output_tokens ?? 0),
    cacheLetti: v.cacheLetti + (usage.cache_read_input_tokens ?? 0),
    cacheScritti: v.cacheScritti + (usage.cache_creation_input_tokens ?? 0),
    costo: tondo(v.costo + costoStimato(usage, modello)),
    carte: { ...v.carte, [carta]: (v.carte?.[carta] ?? 0) + 1 },
    giorni: { ...v.giorni, [g]: (v.giorni?.[g] ?? 0) + 1 }
  }
}

// ── i tetti ──────────────────────────────────────────────────────────────────
// richieste: usi delle card al mese per cliente (300 come Alpha); spesaCliente: dollari al mese per cliente; spesaMese: dollari
// al mese per tutti (30 come la dashboard di Claude). null = nessun tetto; 0 = IA spenta.
export const TETTI = Object.freeze({ richieste: 300, spesaCliente: null, spesaMese: 30 })

// IA o senzaIA? Ridà { via: 'ia' } oppure { via: 'senzaIA', perche } con il motivo detto in italiano.
export function scegliVia ({ modello, uso, spesaMese = 0, tetti = {} } = {}) {
  const t = { ...TETTI, ...tetti }, u = { ...usoVuoto(), ...(uso ?? {}) }
  const no = perche => ({ via: 'senzaIA', perche })
  if (typeof modello !== 'function') return no('L\'IA non è accesa: il risultato è fatto senza IA.')
  if (t.richieste != null && u.richieste >= t.richieste) return no(`Hai usato tutte le ${t.richieste} richieste all'IA di questo mese: il risultato è fatto senza IA.`)
  if (t.spesaCliente != null && u.costo >= t.spesaCliente) return no('Hai raggiunto la spesa IA di questo mese: il risultato è fatto senza IA.')
  if (t.spesaMese != null && spesaMese >= t.spesaMese) return no('L\'IA ha raggiunto il tetto di spesa del mese: il risultato è fatto senza IA.')
  return { via: 'ia' }
}

// Usa una card: chiama il modello se si può, altrimenti (o se il modello risponde male) usa senzaIA. Non lancia mai per colpa
// dell'IA: il risultato c'è sempre. Il conto dei token si aggiorna solo se il modello ha risposto (il costo c'è stato).
//   modello: async (richiesta) → risposta dell'API Messages ({ content, usage, stop_reason }), o null se l'IA è spenta
//   uso: l'uso del cliente in questo mese; spesaMese: dollari già spesi nel mese da tutti; tetti: come TETTI
// Ridà { risultato, via: 'ia'|'senzaIA', perche?, uso } dove uso è il nuovo uso da salvare in chiaveUso(cliente, mese).
export async function usaCarta (carta, input = {}, { modello = null, uso = null, spesaMese = 0, tetti = {}, quando = new Date() } = {}) {
  const prima = { ...usoVuoto(), ...(uso ?? {}) }
  const senza = perche => ({ risultato: carta.controlla(carta.senzaIA(input), input), via: 'senzaIA', perche, uso: prima })
  const scelta = scegliVia({ modello, uso: prima, spesaMese, tetti })
  if (scelta.via !== 'ia') return senza(scelta.perche)
  const richiesta = richiestaCarta(carta, input)
  if (richiesta.vuota) return senza('Non c\'è niente da dare all\'IA.')
  let r
  try { r = await modello(richiesta) } catch { return senza('L\'IA non ha risposto: il risultato è fatto senza IA.') }
  const dopo = r?.usage ? aggiungiUso(prima, carta.id, r.usage, quando, r.model ?? MODELLO) : prima
  if (r?.stop_reason === 'refusal' || r?.stop_reason === 'max_tokens') return { ...senza('L\'IA non ha dato una risposta completa: il risultato è fatto senza IA.'), uso: dopo }
  try {
    const testo = (r?.content ?? []).filter(b => b.type === 'text').map(b => b.text).join('')
    return { risultato: carta.controlla(JSON.parse(testo), input), via: 'ia', uso: dopo }
  } catch {
    return { ...senza('L\'IA ha risposto in modo strano: il risultato è fatto senza IA.'), uso: dopo }
  }
}

// ── i consumi nel pannello (costi di app/kit/pannello.js) ────────────────────
// righe: [{ nome (il cliente), uso }] dello stesso mese. Ridà { mese, totale, voci: [{ nome, euro }] } in euro, una voce per
// cliente che ha usato l'IA, dalla più cara.
export function costiPerPannello (mese, righe = [], { cambio = DOLLARO_IN_EURO } = {}) {
  const euro = d => Math.round(d * cambio * 100) / 100
  const voci = righe.filter(r => (r?.uso?.richieste ?? 0) > 0)
    .map(r => ({ nome: `IA · ${String(r.nome ?? '—').slice(0, 50)}`, dollari: r.uso.costo ?? 0 }))
    .sort((a, b) => b.dollari - a.dollari)
  const totale = euro(voci.reduce((t, v) => t + v.dollari, 0))
  return { mese: mese ?? null, totale, voci: voci.map(v => ({ nome: v.nome, euro: euro(v.dollari) })) }
}

// ── l'esempio: «Riordina i file» di Alpha, con il suo senzaIA ────────────────
const COMUNE = 'Lavori dentro Mirion, il gestionale di una piccola attività italiana. Rispondi in italiano semplice, frasi brevi, ' +
  'senza emoji. Usi solo i dati che ti vengono dati e non inventi nomi, importi o date.'

// senza IA i file si raggruppano per tipo, dall'estensione
const TIPI = {
  Documenti: ['pdf', 'doc', 'docx', 'odt', 'rtf', 'txt', 'md', 'pages'],
  Fogli: ['xls', 'xlsx', 'ods', 'csv', 'numbers'],
  Presentazioni: ['ppt', 'pptx', 'odp', 'key'],
  Foto: ['jpg', 'jpeg', 'png', 'gif', 'webp', 'heic', 'tif', 'tiff', 'bmp', 'svg'],
  Video: ['mp4', 'mov', 'avi', 'mkv', 'webm'],
  Audio: ['mp3', 'wav', 'm4a', 'ogg', 'opus'],
  Archivi: ['zip', 'rar', '7z', 'tar', 'gz']
}
const TIPO_DI = Object.fromEntries(Object.entries(TIPI).flatMap(([t, est]) => est.map(e => [e, t])))
export function cartellaPerTipo (nome) {
  const m = /\.([a-z0-9]{1,8})$/i.exec(String(nome))
  if (!m || m.index === 0) return 'Altro'
  return TIPO_DI[m[1].toLowerCase()] ?? m[1].toUpperCase()
}

export const riordinaFile = definisciCarta({
  id: 'riordina-file',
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
    const nomi = new Set((input?.voci ?? []).filter(v => v.tipo !== 'cartella').map(v => String(v.nome)))
    const proposte = (r?.proposte ?? []).filter(x => nomi.has(x.da) && typeof x.a === 'string' && x.a && x.a !== x.da &&
      !x.a.split('/').some(p => !p || p === '.' || p === '..')).slice(0, 60)
    return { riassunto: String(r?.riassunto ?? ''), proposte }
  },
  // senza IA: ogni file nella cartella del suo tipo (Documenti, Foto, Fogli…, o l'estensione in maiuscolo), usando la cartella
  // che c'è già se ha lo stesso nome; i file nascosti restano dove sono. Solo se ci sono almeno due tipi diversi o la cartella
  // del tipo esiste già: un solo tipo e nessuna cartella vuol dire che è già in ordine.
  senzaIA (input) {
    const voci = Array.isArray(input?.voci) ? input.voci : []
    const cartelle = new Map(voci.filter(v => v.tipo === 'cartella').map(v => [String(v.nome).toLowerCase(), String(v.nome)]))
    const file = voci.filter(v => v.tipo !== 'cartella' && v.nome && !String(v.nome).startsWith('.'))
    const tipi = new Set(file.map(v => cartellaPerTipo(v.nome)))
    const proposte = file.map(v => {
      const tipo = cartellaPerTipo(v.nome), cartella = cartelle.get(tipo.toLowerCase()) ?? tipo
      return { da: String(v.nome), a: `${cartella}/${v.nome}`, perche: `è un file ${tipo === 'Altro' ? 'senza estensione' : 'di tipo ' + tipo}`, tipo, c: cartelle.has(tipo.toLowerCase()) }
    }).filter(p => tipi.size > 1 || p.c).map(({ da, a, perche }) => ({ da, a, perche })).slice(0, 60)
    const usate = [...new Set(proposte.map(p => p.a.split('/')[0]))]
    return { riassunto: proposte.length ? `Raggruppati per tipo di file in ${usate.length} cartelle: ${usate.join(', ')}.` : 'I file sono già in ordine.', proposte }
  }
})
