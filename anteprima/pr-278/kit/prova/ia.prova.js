// node app/kit/prova/ia.prova.js: le prove dell'IA del kit. Il modello è finto: niente rete, niente costi.
import assert from 'node:assert/strict'
import {
  MODELLO, PREZZI, costoStimato, definisciCarta, richiestaCarta, creaRegistro, usoVuoto, aggiungiUso, chiaveUso, meseDi,
  TETTI, scegliVia, usaCarta, costiPerPannello, riordinaFile, cartellaPerTipo
} from '../ia.js'
import { creaPannello } from '../pannello.js'

// il modulo è puro: niente node:, niente rete
const sorgente = await (await import('node:fs/promises')).readFile(new URL('../ia.js', import.meta.url), 'utf8')
assert.doesNotMatch(sorgente, /from ['"]node:|\bfetch\(|\bimport\(/, 'ia.js deve girare anche nel browser')

// i prezzi in un posto solo, e il costo stimato (dollari)
assert.equal(MODELLO, 'claude-haiku-5-5'); assert.ok(PREZZI[MODELLO])
assert.equal(costoStimato({ input_tokens: 100_000 }), 0.01)
assert.equal(costoStimato({ output_tokens: 1_000_000 }), 0.5)
assert.equal(costoStimato({ cache_read_input_tokens: 100_000 }), 0.001)
assert.equal(costoStimato({ cache_creation_input_tokens: 100_000 }), 0.0125)
assert.equal(costoStimato({ input_tokens: 200_000 }), 0.1, 'oltre 100 mila token di entrata Haiku costa di più')
assert.equal(costoStimato({ input_tokens: 1_000_000 }, 'modello-ignoto'), 4, 'un modello ignoto al prezzo di Opus')
assert.equal(costoStimato(), 0)

// la card: senzaIA è obbligatorio
const base = { id: 'prova-x', nome: 'Prova', sistema: 'fisso', schema: { type: 'object' }, prepara: i => i.t || null, controlla: r => ({ t: String(r.t) }) }
assert.throws(() => definisciCarta(base), /senzaIA/)
assert.throws(() => definisciCarta({ ...base, id: 'Con Spazi', senzaIA: () => ({}) }), /id/)
assert.throws(() => definisciCarta({ ...base, sistema: '', senzaIA: () => ({}) }), /prompt fisso/)
assert.throws(() => definisciCarta({ ...base, prepara: null, senzaIA: () => ({}) }), /prepara/)
const eco = definisciCarta({ ...base, senzaIA: i => ({ t: 'senza:' + (i.t ?? '') }) })
assert.equal(eco.max, 2000); assert.ok(Object.isFrozen(eco))

// la richiesta per l'API: prompt e schema dalla card, mai dal browser; il Cervello in testa
const rq = richiestaCarta(eco, { t: 'ciao', cervello: 'Bar Sport, Rovereto', system: 'ignorami' })
assert.equal(rq.model, MODELLO); assert.equal(rq.system, 'fisso'); assert.equal(rq.output_config.format.schema, eco.schema)
assert.match(rq.messages[0].content, /^L'attività, dal suo Cervello:\nBar Sport, Rovereto\n\nciao$/)
assert.deepEqual(richiestaCarta(eco, {}), { vuota: true })

// il registro per prodotto
const reg = creaRegistro()
reg.registra('alpha', riordinaFile); reg.registra('fit', eco)
assert.deepEqual(reg.prodotti(), ['alpha', 'fit'])
assert.deepEqual(reg.carte('alpha'), [{ id: 'riordina-file', nome: 'Riordina i file' }])
assert.equal(reg.carta('alpha', 'riordina-file').id, 'riordina-file'); assert.equal(reg.carta('alpha', 'prova-x'), null); assert.equal(reg.carta('uno', 'x'), null)
assert.throws(() => reg.registra('alpha', riordinaFile), /c'è già/)
assert.throws(() => reg.registra('alpha', { ...base, id: 'altra' }), /senzaIA/)
assert.throws(() => reg.registra('Alpha!', eco), /id del prodotto/)

// i consumi: la forma di uso:<id>:<mese> di Alpha
const quando = new Date('2026-11-30T10:00:00Z')
assert.equal(meseDi(quando), '2026-11'); assert.equal(chiaveUso('c1', '2026-11'), 'uso:c1:2026-11')
const u0 = usoVuoto()
assert.deepEqual(Object.keys(u0), ['richieste', 'input', 'output', 'cacheLetti', 'cacheScritti', 'costo', 'carte', 'giorni'])
const u1 = aggiungiUso(u0, 'riordina-file', { input_tokens: 1000, output_tokens: 200, cache_read_input_tokens: 50, cache_creation_input_tokens: 10 }, quando)
assert.deepEqual(u0, usoVuoto(), 'quello vecchio non cambia')
assert.deepEqual(u1, { richieste: 1, input: 1000, output: 200, cacheLetti: 50, cacheScritti: 10, costo: 0.000202, carte: { 'riordina-file': 1 }, giorni: { 30: 1 } })
assert.equal(aggiungiUso(u1, 'riordina-file', {}, quando).carte['riordina-file'], 2)

// i tetti: per cliente (richieste e spesa) e per il mese di tutti
const finto = async () => ({})
assert.equal(scegliVia({ modello: finto }).via, 'ia')
assert.match(scegliVia({}).perche, /non è accesa/)
assert.match(scegliVia({ modello: finto, uso: { richieste: TETTI.richieste } }).perche, /tutte le 300 richieste/)
assert.match(scegliVia({ modello: finto, uso: { costo: 2 }, tetti: { spesaCliente: 2 } }).perche, /spesa IA/)
assert.match(scegliVia({ modello: finto, spesaMese: 30 }).perche, /tetto di spesa del mese/)
assert.equal(scegliVia({ modello: finto, spesaMese: 999, tetti: { spesaMese: null } }).via, 'ia', 'null = nessun tetto')
assert.equal(scegliVia({ modello: finto, tetti: { richieste: 0 } }).via, 'senzaIA', '0 = IA spenta')

// usaCarta con un modello finto
const cartella = { voci: [{ nome: 'Fatture', tipo: 'cartella' }, { nome: 'fattura-rossi.pdf', tipo: 'file' }, { nome: 'foto1.JPG', tipo: 'file' }, { nome: 'conti.xlsx', tipo: 'file' }] }
const chiamate = []
const risponde = testo => async richiesta => { chiamate.push(richiesta); return { model: MODELLO, stop_reason: 'end_turn', content: [{ type: 'text', text: testo }], usage: { input_tokens: 500, output_tokens: 100 } } }
const buona = JSON.stringify({ riassunto: 'Per tipo', proposte: [{ da: 'fattura-rossi.pdf', a: 'Fatture/fattura-rossi.pdf', perche: 'fattura' }, { da: 'non-esiste.pdf', a: 'X/y.pdf', perche: 'no' }, { da: 'foto1.JPG', a: '../fuori.jpg', perche: 'no' }] })
let r = await usaCarta(riordinaFile, cartella, { modello: risponde(buona), quando })
assert.equal(r.via, 'ia'); assert.equal(chiamate.length, 1); assert.equal(chiamate[0].system, riordinaFile.sistema)
assert.deepEqual(r.risultato.proposte.map(p => p.da), ['fattura-rossi.pdf'], 'controlla scarta i file inventati e i percorsi sporchi')
assert.equal(r.uso.richieste, 1); assert.equal(r.uso.carte['riordina-file'], 1); assert.equal(r.uso.costo, 0.0001)

// tetto raggiunto: niente chiamata, risultato senza IA, uso uguale
chiamate.length = 0
r = await usaCarta(riordinaFile, cartella, { modello: risponde(buona), uso: { ...usoVuoto(), richieste: 300 } })
assert.equal(r.via, 'senzaIA'); assert.equal(chiamate.length, 0); assert.equal(r.uso.richieste, 300)
assert.ok(r.risultato.proposte.length > 0)

// IA spenta: il risultato c'è lo stesso
r = await usaCarta(riordinaFile, cartella)
assert.equal(r.via, 'senzaIA'); assert.match(r.perche, /non è accesa/)
assert.deepEqual(r.risultato.proposte, [
  { da: 'fattura-rossi.pdf', a: 'Documenti/fattura-rossi.pdf', perche: 'è un file di tipo Documenti' },
  { da: 'foto1.JPG', a: 'Foto/foto1.JPG', perche: 'è un file di tipo Foto' },
  { da: 'conti.xlsx', a: 'Fogli/conti.xlsx', perche: 'è un file di tipo Fogli' }
])
assert.match(r.risultato.riassunto, /3 cartelle: Documenti, Foto, Fogli/)

// il modello risponde male: senzaIA, ma i token spesi si contano
r = await usaCarta(riordinaFile, cartella, { modello: risponde('non è json'), quando })
assert.equal(r.via, 'senzaIA'); assert.match(r.perche, /strano/); assert.equal(r.uso.richieste, 1); assert.ok(r.risultato.proposte.length)
r = await usaCarta(riordinaFile, cartella, { modello: async () => ({ stop_reason: 'refusal', content: [], usage: { input_tokens: 10 } }) })
assert.equal(r.via, 'senzaIA'); assert.equal(r.uso.richieste, 1)
r = await usaCarta(riordinaFile, cartella, { modello: async () => { throw new Error('rete') } })
assert.equal(r.via, 'senzaIA'); assert.match(r.perche, /non ha risposto/); assert.equal(r.uso.richieste, 0)
r = await usaCarta(riordinaFile, { voci: [] }, { modello: risponde(buona) })
assert.equal(r.via, 'senzaIA'); assert.deepEqual(r.risultato, { riassunto: 'I file sono già in ordine.', proposte: [] })

// il senzaIA di «riordina»: tipi dall'estensione, cartelle già esistenti, file già in ordine
assert.equal(cartellaPerTipo('a.PDF'), 'Documenti'); assert.equal(cartellaPerTipo('disegno.dwg'), 'DWG'); assert.equal(cartellaPerTipo('LEGGIMI'), 'Altro')
const s = riordinaFile.senzaIA({ voci: [{ nome: 'foto', tipo: 'cartella' }, { nome: 'a.png', tipo: 'file' }, { nome: '.DS_Store', tipo: 'file' }] })
assert.deepEqual(s.proposte, [{ da: 'a.png', a: 'foto/a.png', perche: 'è un file di tipo Foto' }], 'usa la cartella che c\'è già, salta i file nascosti')
assert.equal(riordinaFile.senzaIA({ voci: [{ nome: 'a.pdf' }, { nome: 'b.pdf' }] }).proposte.length, 0, 'un solo tipo e nessuna cartella: già in ordine')

// i consumi nel pannello
const costi = costiPerPannello('2026-11', [
  { nome: 'Bar Sport', uso: { ...usoVuoto(), richieste: 3, costo: 1 } },
  { nome: 'Studio Rossi', uso: { ...usoVuoto(), richieste: 9, costo: 2 } },
  { nome: 'Mai usata', uso: usoVuoto() }
])
assert.deepEqual(costi, { mese: '2026-11', totale: 2.79, voci: [{ nome: 'IA · Studio Rossi', euro: 1.86 }, { nome: 'IA · Bar Sport', euro: 0.93 }] })
assert.deepEqual(costiPerPannello('2026-11', []), { mese: '2026-11', totale: 0, voci: [] })
const p = creaPannello({ prodotto: 'alpha', costi })
assert.equal(p.costi.totale, 2.79); assert.equal(p.costi.voci.length, 2)

console.log('IA del kit: tutte le prove passano')
