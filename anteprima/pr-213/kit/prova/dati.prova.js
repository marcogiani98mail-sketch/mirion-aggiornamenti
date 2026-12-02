// node app/kit/prova/dati.prova.js: le prove del magazzino del kit (dati.js). Niente rete, niente costi.
import assert from 'node:assert/strict'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  adattatoreInMemoria, adattatoreKv, adattatoreBrowser, creaMagazzino, ConflittoDati,
  chiaveDati, leggiChiave, spazio, COMUNE, REGISTRO_BROWSER, NON_CHIAVI, DOVE, doveVa, registroDelBrowser
} from '../dati.js'
import { kvInMemoria } from '../../../alpha/server/memoria.mjs'
import { RUOLI } from '../ruoli.js'

// un localStorage finto, con la stessa forma di quello vero
function archivioFinto ({ rotto = false } = {}) {
  const m = new Map()
  const no = () => { if (rotto) throw new Error('SecurityError') }
  return {
    m,
    get length () { no(); return m.size },
    key: i => { no(); return [...m.keys()][i] ?? null },
    getItem: k => { no(); return m.has(k) ? m.get(k) : null },
    setItem: (k, v) => { no(); m.set(k, String(v)) },
    removeItem: k => { no(); m.delete(k) }
  }
}

// lo stesso contratto con i tre adattatori
async function provaContratto (adattatore) {
  const mag = creaMagazzino(adattatore, { ora: () => new Date('2026-11-30T10:00:00Z') })
  assert.equal(await mag.leggi('a:1'), null)
  assert.equal(await mag.scrivi('a:1', { n: 1 }), 1)
  assert.deepEqual(await mag.leggi('a:1'), { n: 1 })
  const letto = await mag.leggi('a:1'); letto.n = 99
  assert.deepEqual(await mag.leggi('a:1'), { n: 1 }, 'chi legge riceve una copia')
  assert.equal(await mag.scrivi('a:1', { n: 2 }), 2)
  await mag.scrivi('a:2', 'due'); await mag.scrivi('b:1', [1, 2])
  const l = await mag.lista('a:')
  assert.deepEqual(l.map(x => [x.chiave, x.versione]), [['a:1', 2], ['a:2', 1]])
  assert.equal(l[0].quando, '2026-11-30T10:00:00.000Z')
  await mag.togli('a:1')
  assert.equal(await mag.leggi('a:1'), null)
  assert.deepEqual((await mag.lista('')).map(x => x.chiave), ['a:2', 'b:1'])
  await assert.rejects(mag.scrivi('a:3', undefined), /togli/)
  await assert.rejects(mag.leggi(''), /non vuoto/)
  return mag
}

await provaContratto(adattatoreInMemoria())
const kv = kvInMemoria()
await provaContratto(adattatoreKv(kv))
const archivio = archivioFinto()
const browser = adattatoreBrowser({ archivio })
await provaContratto(browser)
assert.equal(browser.ricorda(), true)
assert.ok(archivio.m.has('mirion-dati:a:2'), 'nel browser le chiavi hanno la loro radice')
assert.throws(() => adattatoreKv({ leggi () {} }), /scrivi/)

// il kv di Alpha: un valore scritto da Alpha senza busta si legge lo stesso, con versione 0
await kv.scrivi('cli:x', { nome: 'Studio Rossi' })
const magKv = creaMagazzino(adattatoreKv(kv))
assert.deepEqual(await magKv.leggi('cli:x'), { nome: 'Studio Rossi' })
assert.equal((await magKv.leggiConVersione('cli:x')).versione, 0)
assert.equal(await magKv.scrivi('cli:x', { nome: 'Studio Rossi srl' }, { versione: 0 }), 1)

// il browser che non tiene niente (finestra privata): si va avanti in memoria per questa visita, senza errori
for (const b of [adattatoreBrowser({ archivio: archivioFinto({ rotto: true }) }), adattatoreBrowser({ archivio: null })]) {
  const mag = creaMagazzino(b)
  await mag.scrivi('vista', 'agenda')
  assert.equal(await mag.leggi('vista'), 'agenda')
  assert.deepEqual((await mag.lista('')).map(x => x.chiave), ['vista'])
  assert.equal(b.ricorda(), false)
}
// in Node non c'è localStorage: l'adattatore del browser parte lo stesso
assert.equal(adattatoreBrowser().ricorda(), false)

// versione e conflitti
const mag = creaMagazzino(adattatoreInMemoria())
assert.equal(await mag.scrivi('nota', 'prima', { versione: 0 }), 1, 'versione 0 = non deve esserci ancora')
await assert.rejects(mag.scrivi('nota', 'doppia', { versione: 0 }), e => e instanceof ConflittoDati && e.codice === 'conflitto' && e.trovata === 1)
const proprietario = await mag.leggiConVersione('nota'), socio = await mag.leggiConVersione('nota')
assert.equal(await mag.scrivi('nota', 'del proprietario', { versione: proprietario.versione }), 2)
await assert.rejects(mag.scrivi('nota', 'del socio', { versione: socio.versione }), /cambiata nel frattempo.*versione 1, ora è la 2/)
assert.equal(await mag.leggi('nota'), 'del proprietario', 'il lavoro del proprietario resta')
await assert.rejects(mag.togli('nota', { versione: 1 }), ConflittoDati)
assert.equal(await mag.scrivi('nota', 'senza controllo'), 3, 'senza versione scrive e basta')
// due scritture insieme con la stessa versione attesa: una passa, l'altra trova il conflitto (vanno in fila)
const esiti = await Promise.allSettled([mag.scrivi('nota', 'x', { versione: 3 }), mag.scrivi('nota', 'y', { versione: 3 })])
assert.deepEqual(esiti.map(e => e.status), ['fulfilled', 'rejected'])
assert.equal(await mag.leggi('nota'), 'x')

// le chiavi: uno spazio per prodotto e persona
assert.equal(chiaveDati({ prodotto: 'fit', persona: 'fondatore', nome: 'schede' }), 'dati:fit:fondatore:schede')
assert.equal(chiaveDati({ prodotto: 'alpha', nome: 'settore' }), `dati:alpha:${COMUNE}:settore`)
assert.deepEqual(leggiChiave('dati:fit:fondatore:schede:2026-11'), { prodotto: 'fit', persona: 'fondatore', nome: 'schede:2026-11' })
assert.equal(leggiChiave('cli:x'), null)
assert.throws(() => chiaveDati({ prodotto: 'Fit', persona: 'fondatore', nome: 'x' }), /Prodotto/)
assert.throws(() => chiaveDati({ prodotto: 'fit', persona: 'a:b', nome: 'x' }), /Persona/)
assert.throws(() => chiaveDati({ prodotto: 'fit', persona: 'fondatore', nome: '' }), /Nome/)
const fitFondatore = spazio(mag, { prodotto: 'fit', persona: 'fondatore' })
const fitSocio = spazio(mag, { prodotto: 'fit', persona: 'socio' })
await fitFondatore.scrivi('schede', ['petto'])
await fitFondatore.scrivi('colori', 'blu')
await fitSocio.scrivi('schede', ['gambe'])
assert.deepEqual(await fitFondatore.leggi('schede'), ['petto'])
assert.deepEqual(await fitSocio.leggi('schede'), ['gambe'], 'ognuno nel suo spazio')
assert.deepEqual((await fitFondatore.lista()).map(x => x.nome), ['colori', 'schede'])
assert.deepEqual((await mag.lista('dati:fit:')).map(x => x.chiave), ['dati:fit:fondatore:colori', 'dati:fit:fondatore:schede', 'dati:fit:socio:schede'])
const v = (await fitFondatore.leggiConVersione('schede')).versione
await fitFondatore.scrivi('schede', ['petto', 'dorso'], { versione: v })
await assert.rejects(fitFondatore.scrivi('schede', [], { versione: v }), ConflittoDati)
assert.throws(() => spazio(mag, { prodotto: 'fit', persona: 'Fondatore' }), /Persona/)
assert.ok(Object.keys(RUOLI).length > 0) // le persone degli spazi sono quelle di ruoli.js (id minuscoli)

// il registro delle chiavi del browser
for (const x of REGISTRO_BROWSER) {
  assert.ok(DOVE[x.dove], `dove sconosciuto per ${x.chiave}`)
  assert.match(x.chiave, /^mirion[:-]/)
  assert.ok(x.cosa && x.file)
}
assert.equal(new Set(REGISTRO_BROWSER.map(x => x.chiave)).size, REGISTRO_BROWSER.length, 'niente doppioni')
assert.equal(doveVa('mirion:dentro:task').dove, 'browser')
assert.equal(doveVa('mirion-trainer:clienti:online').chiave, 'mirion-trainer:clienti')
assert.equal(doveVa('mirion:edizioni').dove, 'cervello')
assert.equal(doveVa('mirion:accessi-servizi').dove, 'supabase')
assert.equal(doveVa('mirion:edizioni-bis'), null, 'una chiave fissa non copre quelle che le somigliano')
assert.equal(doveVa('altro'), null)

// ogni chiave che app/js scrive oggi è nel registro (o fra i testi che non sono chiavi): se ne nasce una nuova, questa prova lo dice
const qui = dirname(fileURLToPath(import.meta.url))
const js = join(qui, '..', '..', 'js')
const tutti = d => readdirSync(d).flatMap(n => { const p = join(d, n); return statSync(p).isDirectory() ? tutti(p) : p.endsWith('.js') ? [p] : [] })
const trovate = new Set()
for (const f of tutti(js)) for (const m of readFileSync(f, 'utf8').matchAll(/['`](mirion[:-][^'`$]*)/g)) trovate.add(m[1])
assert.ok(trovate.size >= 35, `trovate solo ${trovate.size} chiavi in app/js`)
const mancano = [...trovate].filter(k => !NON_CHIAVI[k] && !REGISTRO_BROWSER.some(x => x.chiave === k || (x.chiave.startsWith(k) && k.endsWith(':')) || doveVa(k)))
assert.deepEqual(mancano, [], 'chiavi di app/js che il registro non conosce')
// e ogni riga del registro (tranne quella del kit) si trova davvero in app/js
const inJs = [...trovate].join('\n')
for (const x of REGISTRO_BROWSER.filter(x => !x.file.startsWith('../kit/'))) {
  const radice = x.chiave.replace(/:[a-z-]+$/, ':')
  assert.ok(inJs.includes(x.chiave) || inJs.includes(radice), `${x.chiave} non c'è più in app/js`)
}

// il registro di un browser vero
const b = archivioFinto()
for (const k of ['mirion:dentro:task', 'mirion:edizioni', 'mirion-beta:titoli', 'mirion:inventata', 'altro-sito', 'mirion-dati:vista']) b.setItem(k, '1')
assert.deepEqual(registroDelBrowser(b).map(x => [x.chiave, x.dove]), [
  ['mirion-beta:titoli', 'supabase'], ['mirion-dati:vista', 'browser'], ['mirion:dentro:task', 'browser'], ['mirion:edizioni', 'cervello'], ['mirion:inventata', 'nuova']
])
assert.deepEqual(registroDelBrowser(archivioFinto({ rotto: true })), [])
assert.deepEqual(registroDelBrowser(null), [])

console.log(`dati: tutto a posto (${REGISTRO_BROWSER.length} chiavi del browser nel registro: ${['cervello', 'supabase', 'browser'].map(d => `${REGISTRO_BROWSER.filter(x => x.dove === d).length} ${d}`).join(', ')})`)
