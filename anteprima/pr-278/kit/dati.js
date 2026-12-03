// Dati in un posto solo (ricostruzione, passo 2; fotografia.md, sezione 6: oggi i dati stanno in quattro posti — il Cervello, la
// cartella dati, circa 35 chiavi del browser, Supabase). Il kit dà un «magazzino» con un contratto unico, uguale per tutti:
//   leggi(chiave) → valore o null      scrivi(chiave, valore, { versione }) → nuova versione
//   togli(chiave)                       lista(prefisso) → [{ chiave, valore, versione, quando }]
// Sotto ci va un adattatore, sempre con la forma del kv di Alpha ({ leggi, scrivi, togli, lista } con lista → [{ k, v }]):
//   - in memoria, per le prove;
//   - il kv di Supabase/Alpha (la tabella alpha_kv): si passa il kv già fatto, il kit non apre connessioni;
//   - le preferenze del browser (localStorage), solo per la comodità di chi guarda da quel browser: non vanno su altri computer
//     né ad altre persone, e se il browser non le tiene (finestra privata, dati bloccati) si va avanti in memoria.
// Versione e conflitti: ogni valore ha la sua versione (1, 2, 3…). Chi scrive dicendo la versione che ha letto riceve un errore
// «conflitto» se nel frattempo qualcun altro l'ha cambiata, invece di cancellare il suo lavoro. Il controllo è semplice: dentro lo
// stesso magazzino le scritture sulla stessa chiave vanno in fila; fra due computer diversi resta un attimo scoperto, che per due
// persone (il proprietario e il socio) basta.
// Gira sia in Node sia nel browser: niente import di node:.

// ── gli adattatori ────────────────────────────────────────────────────────────────────────────────────────────────────────────

const copia = v => (v == null ? v : typeof structuredClone === 'function' ? structuredClone(v) : JSON.parse(JSON.stringify(v)))

export function adattatoreInMemoria () {
  const m = new Map()
  return {
    nome: 'memoria',
    m,
    leggi: async k => (m.has(k) ? copia(m.get(k)) : null),
    scrivi: async (k, v) => { m.set(k, copia(v)) },
    togli: async k => { m.delete(k) },
    lista: async pre => [...m].filter(([k]) => k.startsWith(pre)).map(([k, v]) => ({ k, v: copia(v) }))
  }
}

// il kv di Alpha (alpha/server/nucleo.mjs, in Supabase la tabella alpha_kv): si usa così com'è, si controlla solo che abbia la forma
export function adattatoreKv (kv) {
  for (const f of ['leggi', 'scrivi', 'togli', 'lista']) if (typeof kv?.[f] !== 'function') throw new Error(`Il kv non ha «${f}»: serve { leggi, scrivi, togli, lista }.`)
  return { nome: 'kv', leggi: k => kv.leggi(k), scrivi: (k, v) => kv.scrivi(k, v), togli: k => kv.togli(k), lista: pre => kv.lista(pre) }
}

// le preferenze del browser: ogni chiave diventa «<radice><chiave>» in localStorage, con il valore in JSON. Ogni accesso è in
// try/catch; se il browser non tiene niente, i valori restano in memoria per questa visita (ricorda() dice se il browser tiene).
export function adattatoreBrowser ({ archivio, radice = 'mirion-dati:' } = {}) {
  let a = archivio
  if (a === undefined) { try { a = globalThis.localStorage ?? null } catch { a = null } }
  const riserva = new Map()
  let tiene = Boolean(a)
  const prova = (fai, altrimenti) => { if (!tiene) return altrimenti(); try { return fai() } catch { tiene = false; return altrimenti() } }
  const chiaviDelBrowser = () => {
    const tutte = []
    for (let i = 0; i < a.length; i++) { const k = a.key(i); if (k?.startsWith(radice)) tutte.push(k.slice(radice.length)) }
    return tutte
  }
  const leggiUna = k => prova(() => { const t = a.getItem(radice + k); return t == null ? null : JSON.parse(t) }, () => (riserva.has(k) ? copia(riserva.get(k)) : null))
  return {
    nome: 'browser',
    ricorda: () => tiene,
    leggi: async k => leggiUna(k),
    scrivi: async (k, v) => { riserva.set(k, copia(v)); prova(() => a.setItem(radice + k, JSON.stringify(v)), () => {}) },
    togli: async k => { riserva.delete(k); prova(() => a.removeItem(radice + k), () => {}) },
    lista: async pre => {
      const chiavi = prova(chiaviDelBrowser, () => [...riserva.keys()])
      return chiavi.filter(k => k.startsWith(pre)).sort().map(k => ({ k, v: leggiUna(k) })).filter(x => x.v != null)
    }
  }
}

// ── il magazzino ──────────────────────────────────────────────────────────────────────────────────────────────────────────────

// Come sta un valore nell'adattatore: in una busta con la sua versione. Un valore scritto prima del kit (per esempio da Alpha,
// senza busta) si legge lo stesso, con versione 0.
const BUSTA = 'magazzino'
const inBusta = (valore, versione, quando) => ({ [BUSTA]: 1, valore, versione, quando })
const apri = v => (v && typeof v === 'object' && v[BUSTA] === 1 ? { valore: v.valore, versione: v.versione, quando: v.quando } : v == null ? null : { valore: v, versione: 0, quando: null })

export class ConflittoDati extends Error {
  constructor (chiave, attesa, trovata) {
    super(`«${chiave}» è cambiata nel frattempo (avevi la versione ${attesa}, ora è la ${trovata}): rileggi prima di salvare.`)
    this.codice = 'conflitto'; this.chiave = chiave; this.attesa = attesa; this.trovata = trovata
  }
}

export function creaMagazzino (adattatore, { ora = () => new Date() } = {}) {
  if (!adattatore) throw new Error('Il magazzino ha bisogno di un adattatore.')
  const fila = new Map() // chiave → l'ultima scrittura in corso: quelle sulla stessa chiave vanno una dopo l'altra
  const inFila = (k, fai) => {
    const prima = fila.get(k) ?? Promise.resolve()
    const questa = prima.catch(() => {}).then(fai)
    fila.set(k, questa)
    questa.finally(() => { if (fila.get(k) === questa) fila.delete(k) }).catch(() => {})
    return questa
  }
  const controlla = k => { if (typeof k !== 'string' || !k) throw new Error('La chiave è un testo non vuoto.') }

  return {
    dove: adattatore.nome ?? 'altro',
    async leggi (chiave) { controlla(chiave); return apri(await adattatore.leggi(chiave))?.valore ?? null },
    // { valore, versione, quando } oppure null: serve a chi poi scrive con la versione attesa
    async leggiConVersione (chiave) { controlla(chiave); return apri(await adattatore.leggi(chiave)) },
    // { versione } = la versione letta prima (0 = «non deve esserci ancora»); senza, scrive e basta. Torna la versione nuova.
    scrivi (chiave, valore, { versione } = {}) {
      controlla(chiave)
      if (valore === undefined) return Promise.reject(new Error('Per togliere un valore si usa togli().'))
      return inFila(chiave, async () => {
        const ora_ = apri(await adattatore.leggi(chiave))
        const attuale = ora_?.versione ?? 0
        if (versione !== undefined && versione !== attuale) throw new ConflittoDati(chiave, versione, attuale)
        const nuova = attuale + 1
        await adattatore.scrivi(chiave, inBusta(valore, nuova, ora().toISOString()))
        return nuova
      })
    },
    togli (chiave, { versione } = {}) {
      controlla(chiave)
      return inFila(chiave, async () => {
        if (versione !== undefined) {
          const attuale = apri(await adattatore.leggi(chiave))?.versione ?? 0
          if (versione !== attuale) throw new ConflittoDati(chiave, versione, attuale)
        }
        await adattatore.togli(chiave)
      })
    },
    async lista (prefisso = '') {
      return (await adattatore.lista(prefisso)).map(({ k, v }) => ({ chiave: k, ...apri(v) })).sort((a, b) => a.chiave.localeCompare(b.chiave))
    }
  }
}

// ── le chiavi: uno spazio per prodotto e persona ─────────────────────────────────────────────────────────────────────────────

// dati:<prodotto>:<persona>:<nome>. Prodotto e persona come gli id del kit (minuscole, cifre, trattini; vedi pannello.js e
// ruoli.js); il nome può avere anche «:» per fare sottocartelle (es. «schede:2026-11»). «comune» al posto della persona = di tutti.
const ID = /^[a-z0-9][a-z0-9-]{0,39}$/
const NOME = /^[a-z0-9][a-z0-9:._-]{0,119}$/
export const COMUNE = 'comune'

export function chiaveDati ({ prodotto, persona = COMUNE, nome }) {
  if (!ID.test(prodotto ?? '')) throw new Error(`Prodotto non valido nella chiave: ${prodotto}`)
  if (!ID.test(persona ?? '')) throw new Error(`Persona non valida nella chiave: ${persona}`)
  if (!NOME.test(nome ?? '')) throw new Error(`Nome non valido nella chiave: ${nome}`)
  return `dati:${prodotto}:${persona}:${nome}`
}

export function leggiChiave (chiave) {
  const m = /^dati:([^:]+):([^:]+):(.+)$/.exec(chiave ?? '')
  return m && ID.test(m[1]) && ID.test(m[2]) && NOME.test(m[3]) ? { prodotto: m[1], persona: m[2], nome: m[3] } : null
}

// Lo stesso magazzino visto da dentro uno spazio: si usano solo i nomi, e non si esce dallo spazio.
export function spazio (magazzino, { prodotto, persona = COMUNE }) {
  const pieno = nome => chiaveDati({ prodotto, persona, nome })
  const radice = `dati:${prodotto}:${persona}:`
  chiaveDati({ prodotto, persona, nome: 'x' }) // controlla prodotto e persona subito
  return {
    prodotto, persona,
    leggi: nome => magazzino.leggi(pieno(nome)),
    leggiConVersione: nome => magazzino.leggiConVersione(pieno(nome)),
    scrivi: (nome, valore, opz) => magazzino.scrivi(pieno(nome), valore, opz),
    togli: (nome, opz) => magazzino.togli(pieno(nome), opz),
    lista: async (prefisso = '') => (await magazzino.lista(radice + prefisso)).map(x => ({ ...x, nome: x.chiave.slice(radice.length) }))
  }
}

// ── il registro delle chiavi del browser di oggi ─────────────────────────────────────────────────────────────────────────────

// Le chiavi che la Mirion di oggi tiene nel browser (app/js, prefissi «mirion:» e «mirion-»; 30-11-2026) e dove andranno:
//   cervello  il magazzino del proprietario (le note del Cervello e la cartella dati del server di Mirion): scelte e testi suoi
//   supabase  dati che servono su più computer o a più persone (il socio, i tester, i trainer): accanto a alpha_kv
//   browser   resta nel browser: è solo comodità di chi guarda (cosa è aperto, l'ordine, un segno «già visto», una copia veloce)
// variabile: la chiave continua con un pezzo che cambia (un id, un giorno). archivio: 'local' o 'session'.
const r = (chiave, dove, file, cosa, extra = {}) => ({ chiave, dove, file, cosa, archivio: 'local', variabile: false, ...extra })
const V = { variabile: true }

export const REGISTRO_BROWSER = [
  // Alpha e la beta
  r('mirion-alpha:token', 'browser', 'alpha.js', 'l\'accesso del proprietario ad Alpha (lo usa anche la regia): un accesso resta nel browser di chi entra'),
  r('mirion-alpha:api', 'browser', 'alpha.js', 'l\'indirizzo del server di Alpha scelto su questo computer'),
  r('mirion-beta:settore', 'supabase', 'alpha.js', 'il settore della beta «la vostra» del proprietario e del socio'),
  r('mirion-beta:titoli', 'supabase', 'alpha.js', 'i titoli delle pagine della beta'),
  r('mirion-beta:info', 'supabase', 'alpha.js', 'le informazioni della beta'),
  r('mirion-beta:misure', 'supabase', 'alpha.js', 'le misure delle card della beta sulla scrivania'),
  r('mirion-beta:tolte', 'supabase', 'alpha.js', 'le card della beta tolte'),
  r('mirion:beta-sulla-scrivania', 'browser', 'alpha.js', 'segno: la beta è già stata messa sulla scrivania'),
  // Mirion Trainer e Fit sul telefono
  r('mirion-trainer:chiave', 'browser', 'trainer-online.js', 'la chiave del trainer sul telefono (sta anche nell\'indirizzo)'),
  r('mirion-trainer:a', 'browser', 'trainer-online.js', 'il codice che apre Mirion Fit ai clienti invitati'),
  r('mirion-trainer:api', 'browser', 'trainer-online.js', 'l\'indirizzo di Mirion Fit online'),
  r('mirion-trainer:clienti', 'browser', 'trainer-telefono.js', 'copia veloce dei clienti del trainer (quelli veri stanno in Mirion Fit online)', V),
  r('mirion-trainer:mio-fit', 'browser', 'trainer-telefono.js', 'il link al Mirion Fit del trainer'),
  r('mirion-trainer:colori', 'browser', 'trainer-aspetto.js', 'i colori scelti dal trainer'),
  r('mirion-trainer:card', 'browser', 'trainer-aspetto.js', 'le card scelte dal trainer'),
  r('mirion-trainer:aggiornato', 'browser', 'trainer-telefono.js', 'segno: l\'app si è appena aggiornata', { archivio: 'session' }),
  r('mirion:schede-mie', 'supabase', 'schede-pronte.js', 'le schede salvate dal trainer (stanno già anche sul server di Mirion Fit online)'),
  r('mirion:schede-mie-quando', 'supabase', 'schede-pronte.js', 'quando sono cambiate le schede del trainer'),
  r('mirion:fit-trainer-insieme', 'browser', 'prodotto.js', 'segno: Fit e Trainer già messi insieme'),
  // persone, estensioni, edizioni
  r('mirion:accessi-servizi', 'supabase', 'accessi-servizi.js', 'chi ha accesso a quale servizio: serve alla regia «Persone e accessi», con il socio'),
  r('mirion:estensioni', 'cervello', 'estensioni.js', 'quali estensioni sono accese'),
  r('mirion:estensioni-api', 'cervello', 'estensioni.js', 'quale servizio ha scelto ogni estensione (senza chiavi vere)'),
  r('mirion:edizioni', 'cervello', 'edizioni.js', 'quali estensioni entrano nelle edizioni Azienda e Pubblico'),
  r('mirion:mail-modelli', 'cervello', 'estensioni/mail.js', 'le risposte pronte scritte dal proprietario'),
  r('mirion:fatte-no', 'cervello', 'fatte-diario.js', 'le proposte del diario a cui il proprietario ha detto «No»'),
  // la scrivania
  r('mirion:riquadri-locali', 'cervello', 'su-misura.js', 'le card che il server della 0.1.60 scartava: la disposizione va nel magazzino'),
  r('mirion:scrivania-est:', 'cervello', 'scrivania.js', 'la disposizione della scrivania di un selettore, che il server di oggi non conosce', V),
  r('mirion-ordine-card', 'browser', 'scrivania.js', 'l\'ordine delle card'),
  r('mirion:banner-vista', 'browser', 'scrivania.js', 'Task o Agenda in «Adesso»'),
  r('mirion:nascoste-sospese', 'browser', 'scrivania.js', 'segno: le card sospese già nascoste una volta'),
  r('mirion:estensioni-messe:2:', 'browser', 'scrivania.js', 'segno: le card delle estensioni già messe su questa scrivania', V),
  r('mirion:separate-fuori:', 'browser', 'scrivania.js', 'segno: le card separate già tolte da questa scrivania', V),
  r('mirion:cervello-sotto:', 'browser', 'scrivania.js', 'segno: il Cervello già spostato in fondo a questa scrivania', V),
  r('mirion:bank-sulla-scrivania:2:', 'browser', 'bank.js', 'segno: Mirion Bank già messa su questa scrivania', V),
  r('mirion:ordine-cartelle', 'browser', 'riquadri.js', 'l\'ordine delle cartelle'),
  r('mirion:dentro:', 'browser', 'riquadri.js', 'quali cartelle sono aperte', V),
  // il resto della Mirion di oggi
  r('mirion-task-ordine', 'browser', 'task.js', 'l\'ordine delle task'),
  r('mirion-manca-chiusa', 'browser', 'cosa-manca.js', 'la striscia «cosa manca» chiusa'),
  r('mirion-importa-visto', 'browser', 'app.js', 'segno: la pagina Importa già vista'),
  r('mirion:riassunto:', 'browser', 'sinergie.js', 'il riassunto del giorno già fatto (si rifà da solo)', V),
  r('mirion:numeri-serie', 'browser', 'numeri.js', 'quali serie si vedono nei Numeri'),
  r('mirion:notizie-quante', 'browser', 'caselle-studio-notizie.js', 'quante notizie vedere'),
  r('mirion:mail-tendina', 'browser', 'estensioni/mail.js', 'la tendina aperta o chiusa nella posta'),
  r('mirion:social-tendina', 'browser', 'centro-api.js', 'la tendina aperta o chiusa nelle API dei social'),
  // il kit
  r('mirion-dati:', 'browser', '../kit/dati.js', 'le comodità tenute dal magazzino del kit con l\'adattatore del browser', V),
  r('mirion-regia:nomi', 'browser', '../kit/ruoli.js', 'i nomi veri delle persone di partenza (proprietario, socio, fondatore): solo su questo computer, mai nel codice pubblico (li scrive la regia, «Persone e accessi»)')
]

// Testi che cominciano come le chiavi ma non sono chiavi del browser: il grep li trova, il registro li sa.
export const NON_CHIAVI = {
  'mirion-colori': 'il nome di un evento della pagina (colori.js), non una chiave',
  'mirion-516214': 'l\'id del progetto Google (accessi-servizi.js)',
  'mirion://lavagna/': 'un indirizzo interno delle lavagne (lavagne.js)'
}

export const DOVE = {
  cervello: 'nel magazzino del Cervello',
  supabase: 'su Supabase, accanto a alpha_kv',
  browser: 'resta nel browser: è solo comodità'
}

// Dove va una chiave vera trovata nel browser (anche con il pezzo variabile, es. «mirion:dentro:task»): la riga del registro o null.
export function doveVa (chiave) {
  const k = String(chiave ?? '')
  return REGISTRO_BROWSER.find(x => x.chiave === k) ??
    REGISTRO_BROWSER.filter(x => x.variabile && k.startsWith(x.chiave)).sort((a, b) => b.chiave.length - a.chiave.length)[0] ?? null
}

// Le chiavi «mirion:» e «mirion-» che un browser tiene davvero, ognuna con dove andrà (nuova = il registro non la conosce).
export function registroDelBrowser (archivio) {
  let a = archivio
  if (a === undefined) { try { a = globalThis.localStorage ?? null } catch { a = null } }
  const trovate = []
  try { for (let i = 0; i < (a?.length ?? 0); i++) { const k = a.key(i); if (/^mirion[:-]/.test(k ?? '')) trovate.push(k) } } catch { /* il browser non lascia guardare */ }
  return trovate.sort().map(k => { const x = doveVa(k); return { chiave: k, dove: x?.dove ?? 'nuova', cosa: x?.cosa ?? 'non è nel registro: va aggiunta' } })
}
