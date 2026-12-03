// node kit/prova/kit.prova.js: le prove del kit comune. Niente rete, niente costi.
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { RUOLI, PERSONE_DI_PARTENZA, CHIAVE_NOMI, entraInMirion, entraNelProdotto, puo, cambiaRuolo, conNomi, pulisciNomi, leggiNomi } from '../ruoli.js'
import { creaPannello, riassunto } from '../pannello.js'
import { pannelloAlpha } from '../adattatori/alpha.js'
import { alphaInMemoria } from '../../../alpha/server/memoria.mjs'

const [proprietario, socio, fondatore] = PERSONE_DI_PARTENZA
const tester = { id: 't1', nome: 'Massimo', ruolo: 'tester', prodotti: ['uno-case'] }
const cliente = { id: 'c1', nome: 'Laura', ruolo: 'cliente', prodotti: ['alpha'] }
const opp = { id: 'o1', nome: 'Monterosa', ruolo: 'opportunita' }

// chi entra in Mirion
assert.equal(entraInMirion(proprietario), true); assert.equal(entraInMirion(socio), true); assert.equal(entraInMirion(fondatore), true)
for (const p of [tester, cliente, opp, { id: 'x', ruolo: 'sconosciuto' }, null]) assert.equal(entraInMirion(p), false)
assert.equal(entraInMirion({ ...socio, stato: 'pausa' }), false, 'in pausa non entra')

// chi entra nei prodotti
assert.equal(entraNelProdotto(socio, 'alpha'), true)
assert.equal(entraNelProdotto(fondatore, 'fit'), true); assert.equal(entraNelProdotto(fondatore, 'alpha'), false)
assert.equal(entraNelProdotto(tester, 'uno-case'), true); assert.equal(entraNelProdotto(tester, 'fit'), false)
assert.equal(entraNelProdotto(opp, 'alpha'), false)

// i gesti: solo il proprietario pubblica e dà accessi; il socio vede i conti; il fondatore di Fit condivide solo i suoi prodotti
assert.equal(puo(proprietario, 'pubblicare'), true); assert.equal(puo(socio, 'pubblicare'), false)
assert.equal(puo(proprietario, 'dare-accessi'), true); assert.equal(puo(socio, 'dare-accessi'), false)
assert.equal(puo(socio, 'conti'), true); assert.equal(puo(fondatore, 'conti'), false)
assert.equal(puo(fondatore, 'condividere', 'fit'), true); assert.equal(puo(fondatore, 'condividere', 'alpha'), false)
assert.equal(puo(tester, 'note-prova', 'uno-case'), true); assert.equal(puo(cliente, 'note-prova', 'alpha'), false)

// un'opportunità diventa tester senza rifare nulla; solo il proprietario può farlo; nessuno diventa proprietario
const diventato = cambiaRuolo(proprietario, opp, 'tester', ['alpha'])
assert.equal(diventato.id, 'o1'); assert.equal(diventato.ruolo, 'tester'); assert.equal(entraNelProdotto(diventato, 'alpha'), true)
assert.throws(() => cambiaRuolo(socio, opp, 'tester'), /Solo il proprietario/)
assert.throws(() => cambiaRuolo(proprietario, socio, 'proprietario'), /non valido/)
assert.ok(Object.keys(RUOLI).length === 7)

// le persone di partenza sono ruoli, non nomi: i nomi veri si danno solo da fuori (conNomi), e nella regia vengono dal browser
assert.deepEqual(PERSONE_DI_PARTENZA.map(p => p.id), ['proprietario', 'socio', 'fondatore'])
assert.deepEqual(PERSONE_DI_PARTENZA.map(p => p.ruolo), ['proprietario', 'socio', 'fondatore'])
assert.deepEqual(PERSONE_DI_PARTENZA[2].prodotti, ['fit', 'trainer'])
const nominate = conNomi(PERSONE_DI_PARTENZA, { proprietario: '  Anna ', fondatore: '', socio: 42, altro: 'X' })
assert.equal(nominate[0].nome, 'Anna'); assert.equal(nominate[0].ruolo, 'proprietario')
assert.equal(nominate[1], PERSONE_DI_PARTENZA[1], 'un nome che non è un testo lascia la persona com\'è')
assert.equal(nominate[2], PERSONE_DI_PARTENZA[2], 'un nome vuoto lascia quello di partenza')
assert.equal(PERSONE_DI_PARTENZA[0].nome, 'Tu', 'conNomi non cambia le persone di partenza')
assert.deepEqual(conNomi(PERSONE_DI_PARTENZA, null), PERSONE_DI_PARTENZA)
assert.equal(conNomi(PERSONE_DI_PARTENZA, { socio: 'x'.repeat(100) })[1].nome.length, 40)
assert.deepEqual(pulisciNomi({ proprietario: ' Anna ', socio: '', altro: 'X', fondatore: null }), { proprietario: 'Anna' })
const salvati = v => ({ getItem: k => (k === CHIAVE_NOMI ? v : null) })
assert.equal(CHIAVE_NOMI, 'mirion-regia:nomi')
assert.deepEqual(leggiNomi(salvati(JSON.stringify({ socio: 'Bruno', altro: 'X' }))), { socio: 'Bruno' })
for (const v of [null, '{rotto', '[1]', '"testo"', 'null']) assert.deepEqual(leggiNomi(salvati(v)), {})
assert.deepEqual(leggiNomi({ getItem: () => { throw new Error('bloccato') } }), {})
assert.deepEqual(leggiNomi(null), {})

// il kit e la Mirion nuova (nuova/) finiscono su un sito pubblico: nessun nome di persona vera nei loro file (i nomi si danno con
// conNomi, e nella Mirion nuova stanno nella cartella dei dati)
const app = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const fileDi = d => readdirSync(d).flatMap(n => { const p = join(d, n); return statSync(p).isDirectory() ? fileDi(p) : [p] })
// i nomi da cercare stanno fuori dalle cartelle pubblicate (ricostruzione/nomi-da-non-pubblicare.txt, nel repo privato):
// scritti qui, finirebbero sul sito con la prova stessa
const elenco = join(app, '..', 'ricostruzione', 'nomi-da-non-pubblicare.txt')
const nomi = existsSync(elenco) ? readFileSync(elenco, 'utf8').split(/\r?\n/).map(n => n.trim()).filter(Boolean) : []
const vietati = nomi.length ? new RegExp('\\b(' + nomi.join('|') + ')\\b', 'i') : /(?!)/
const conNomiVeri = [join(app, 'kit'), join(app, '..', 'nuova')].flatMap(fileDi).filter(f => !/\.(woff2?|png|jpe?g|gif|ico)$/i.test(f))
  .filter(f => vietati.test(readFileSync(f, 'utf8'))).map(f => relative(join(app, '..'), f))
assert.deepEqual(conNomiVeri, [], 'nomi di persone vere nel kit o nella Mirion nuova')

// il pannello: forma fissa, i numeri che non si sanno restano null, niente link che non sia https
const p = creaPannello({ prodotto: 'fit', nome: 'Mirion Fit', stato: { acceso: true, versione: '1.0.20' }, persone: { attivi: 3 }, prova: { link: 'javascript:x' } })
assert.equal(p.persone.inAttesa, null); assert.equal(p.costi.totale, null); assert.equal(p.prova, null)
assert.equal(riassunto(p), 'acceso · 1.0.20 · 3 attivi · — € questo mese')
assert.throws(() => creaPannello({ prodotto: 'Con Spazi' }), /id del prodotto/)
const ev = creaPannello({ prodotto: 'x1', eventi: [{ quando: '2026-11-01', testo: 'a' }, { quando: '2026-11-30', testo: 'b' }, { testo: 'senza data' }] }).eventi
assert.deepEqual(ev.map(e => e.testo), ['b', 'a'], 'dal più recente, senza quelli senza data')

// il pannello di Alpha, dal server di Alpha in memoria (lo stesso delle sue prove)
const { alpha } = alphaInMemoria()
const chiama = async (metodo, percorso, { token, corpo } = {}) => (await alpha.risposta({ metodo, percorso, query: new URLSearchParams(), token, corpo, intestazioni: {} })).corpo
const { token: adm } = await chiama('POST', '/admin/reclama', { corpo: { parola: 'una-parola-lunga' } })
const a = (await chiama('POST', '/admin/invito', { token: adm, corpo: { nome: 'Studio Rossi', mail: 'laura@studiorossi.it' } })).cliente
await chiama('POST', '/admin/invito', { token: adm, corpo: { nome: 'Bar Sport', mail: 'bar@sport.it' } })
await chiama('POST', '/entra', { corpo: { mail: 'laura@studiorossi.it', codice: a.codice } })
let pa = pannelloAlpha(await chiama('GET', '/admin/clienti', { token: adm }))
assert.equal(pa.prodotto, 'alpha'); assert.equal(pa.stato.acceso, true)
assert.deepEqual(pa.persone, { attivi: 0, inAttesa: 1, inPausa: 0, invitati: 1 })
assert.equal(pa.eventi[0].tipo, 'richiesta'); assert.equal(pa.costi.totale, 0)
await chiama('POST', '/admin/stato', { token: adm, corpo: { id: a.id, stato: 'attivo' } })
pa = pannelloAlpha(await chiama('GET', '/admin/clienti', { token: adm }))
assert.equal(pa.persone.attivi, 1); assert.equal(pa.persone.inAttesa, 0)
assert.match(riassunto(pa), /^acceso · 1 attivi · 0,00 € questo mese$/)
assert.equal(pannelloAlpha(null).stato.acceso, false, 'senza risposta di Alpha il prodotto risulta spento')

console.log('Kit comune: tutte le prove passano')
