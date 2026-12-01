// node app/kit/prova/contatti.prova.js: le prove dei contatti del kit (contatti.js), su un magazzino in memoria. Niente rete.
import assert from 'node:assert/strict'
import { adattatoreInMemoria, creaMagazzino } from '../dati.js'
import { PERSONE_DI_PARTENZA, entraInMirion, entraNelProdotto } from '../ruoli.js'
import { creaContatti } from '../contatti.js'

const [proprietario, socio, fondatore] = PERSONE_DI_PARTENZA
let t = 0
const ora = () => new Date(Date.UTC(2026, 10, 30, 10, t++))
const adattatore = adattatoreInMemoria()
const magazzino = creaMagazzino(adattatore, { ora })
const diProprietario = creaContatti({ magazzino, chi: proprietario, ora })
const diSocio = creaContatti({ magazzino, chi: socio, ora })
const diFondatore = creaContatti({ magazzino, chi: fondatore, ora })

// un'opportunità: non entra da nessuna parte
const luca = await diProprietario.aggiungi({ nome: 'Luca Bianchi', fonte: 'fiera', note: 'palestra a Bari' })
assert.equal(luca.ruolo, 'opportunita')
assert.deepEqual(luca.prodotti, [])
assert.deepEqual(luca.passaggi, [])
assert.equal(entraInMirion(luca), false, 'un\'opportunità non entra in Mirion')
assert.equal(entraNelProdotto(luca, 'fit'), false, 'un\'opportunità non entra nemmeno nei prodotti')
assert.ok([...adattatore.m.keys()].every(k => k.startsWith('dati:mirion:comune:contatti:')), 'le schede stanno nello spazio comune di Mirion')

// Il socio lavora sui contatti (aggiunge opportunità, cambia le note) ma non dà accessi
const anna = await diSocio.aggiungi({ nome: 'Anna', note: 'conosciuta dal socio' })
assert.equal(anna.ruolo, 'opportunita')
await assert.rejects(diSocio.aggiungi({ nome: 'Pino', ruolo: 'tester', prodotti: ['fit'] }), /proprietario/)
await assert.rejects(diSocio.passa(luca.id, 'tester', ['fit']), /proprietario/, 'il socio non cambia ruoli')
await assert.rejects(diFondatore.passa(luca.id, 'tester', ['fit']), /proprietario/, 'il fondatore non cambia ruoli')
await assert.rejects(diFondatore.aggiungi({ nome: 'X' }), /tutta Mirion/, 'il fondatore di Fit lavora solo su Fit e Trainer: i contatti li curano il proprietario e il socio')
assert.equal((await diSocio.aggiorna(luca.id, { note: 'richiamare a dicembre' })).note, 'richiamare a dicembre')
await assert.rejects(diSocio.aggiorna(luca.id, { ruolo: 'cliente' }), /Passa a/, 'il ruolo non si cambia con aggiorna')
await assert.rejects(diSocio.togli(anna.id), /proprietario/)

// opportunità → tester → cliente: stesso id, stessi dati, la storia resta
await assert.rejects(diProprietario.passa(luca.id, 'tester'), /almeno uno/, 'un tester senza prodotti non entra da nessuna parte')
await assert.rejects(diProprietario.passa(luca.id, 'proprietario'), /Ruolo non valido/)
const tester = await diProprietario.passa(luca.id, 'tester', ['fit'])
assert.equal(tester.id, luca.id)
assert.equal(tester.nome, 'Luca Bianchi')
assert.equal(tester.note, 'richiamare a dicembre')
assert.deepEqual(tester.prodotti, ['fit'])
assert.equal(entraInMirion(tester), false, 'un tester entra solo nel suo prodotto')
assert.equal(entraNelProdotto(tester, 'fit'), true)
assert.equal(entraNelProdotto(tester, 'trainer'), false)
const cliente = await diProprietario.passa(luca.id, 'cliente', ['fit', 'trainer'])
assert.deepEqual(cliente.passaggi.map(p => [p.da, p.a]), [['opportunita', 'tester'], ['tester', 'cliente']])
assert.ok(cliente.passaggi.every(p => !Number.isNaN(Date.parse(p.quando))))
assert.equal(entraInMirion(cliente), false, 'un cliente non entra in Mirion')
assert.deepEqual((await diProprietario.leggi(luca.id)).passaggi, cliente.passaggi, 'la storia è salvata')
// tornare opportunità toglie i prodotti, la storia continua
const indietro = await diProprietario.passa(luca.id, 'opportunita', ['fit'])
assert.deepEqual(indietro.prodotti, [])
assert.equal(indietro.passaggi.length, 3)
assert.equal(entraInMirion(indietro), false)

// Il fondatore di Fit vede solo i contatti dei suoi prodotti; chi non ha ruolo nessuno
const gino = await diProprietario.passa((await diProprietario.aggiungi({ nome: 'Gino' })).id, 'tester', ['uno-case'])
assert.deepEqual((await diFondatore.elenco()).map(c => c.nome), [])
await diProprietario.passa(gino.id, 'tester', ['fit'])
assert.deepEqual((await diFondatore.elenco()).map(c => c.nome), ['Gino'])
assert.deepEqual(await creaContatti({ magazzino, chi: null }).elenco(), [])
assert.deepEqual(await creaContatti({ magazzino, chi: tester }).elenco(), [], 'un tester non vede i contatti')
await diProprietario.togli(gino.id)

// elenco per ruolo
assert.deepEqual((await diProprietario.elenco()).map(c => c.nome), ['Anna', 'Luca Bianchi'])
assert.deepEqual((await diProprietario.elenco({ ruolo: 'opportunita' })).length, 2)
assert.deepEqual((await diProprietario.elenco({ ruolo: 'cliente' })).length, 0)

// mai chiavi né password
await assert.rejects(diProprietario.aggiungi({ nome: 'Y', password: 'x' }), /chiavi né password/)
await assert.rejects(diProprietario.aggiungi({ nome: 'Y', token: 'x' }), /chiavi né password/)
await assert.rejects(diProprietario.aggiorna(anna.id, { chiaveApi: 'x' }), /chiavi né password/)
await assert.rejects(diProprietario.aggiungi({ nome: 'Y', email: 'y@z' }), /Campo sconosciuto/)
await assert.rejects(diProprietario.aggiungi({ nome: '  ' }), /nome/)
assert.ok(!JSON.stringify([...adattatore.m.values()]).match(/password|token/i))

// togli: solo il proprietario
await diProprietario.togli(anna.id)
assert.deepEqual((await diProprietario.elenco()).map(c => c.nome), ['Luca Bianchi'])
await assert.rejects(diProprietario.leggi(anna.id), /Nessun contatto/)

console.log('contatti: tutte le prove passano')
