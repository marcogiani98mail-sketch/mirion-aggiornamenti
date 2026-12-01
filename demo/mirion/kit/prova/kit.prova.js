// node kit/prova/kit.prova.js: le prove del kit comune. Niente rete, niente costi.
import assert from 'node:assert/strict'
import { RUOLI, PERSONE_DI_PARTENZA, entraInMirion, entraNelProdotto, puo, cambiaRuolo } from '../ruoli.js'
import { creaPannello, riassunto } from '../pannello.js'
import { pannelloAlpha } from '../adattatori/alpha.js'
import { alphaInMemoria } from '../../../alpha/server/memoria.mjs'

const [marco, sava, claudio] = PERSONE_DI_PARTENZA
const tester = { id: 't1', nome: 'Massimo', ruolo: 'tester', prodotti: ['uno-case'] }
const cliente = { id: 'c1', nome: 'Laura', ruolo: 'cliente', prodotti: ['alpha'] }
const opp = { id: 'o1', nome: 'Monterosa', ruolo: 'opportunita' }

// chi entra in Mirion
assert.equal(entraInMirion(marco), true); assert.equal(entraInMirion(sava), true); assert.equal(entraInMirion(claudio), true)
for (const p of [tester, cliente, opp, { id: 'x', ruolo: 'sconosciuto' }, null]) assert.equal(entraInMirion(p), false)
assert.equal(entraInMirion({ ...sava, stato: 'pausa' }), false, 'in pausa non entra')

// chi entra nei prodotti
assert.equal(entraNelProdotto(sava, 'alpha'), true)
assert.equal(entraNelProdotto(claudio, 'fit'), true); assert.equal(entraNelProdotto(claudio, 'alpha'), false)
assert.equal(entraNelProdotto(tester, 'uno-case'), true); assert.equal(entraNelProdotto(tester, 'fit'), false)
assert.equal(entraNelProdotto(opp, 'alpha'), false)

// i gesti: solo Marco pubblica e dà accessi; Sava vede i conti; Claudio condivide solo i suoi prodotti
assert.equal(puo(marco, 'pubblicare'), true); assert.equal(puo(sava, 'pubblicare'), false)
assert.equal(puo(marco, 'dare-accessi'), true); assert.equal(puo(sava, 'dare-accessi'), false)
assert.equal(puo(sava, 'conti'), true); assert.equal(puo(claudio, 'conti'), false)
assert.equal(puo(claudio, 'condividere', 'fit'), true); assert.equal(puo(claudio, 'condividere', 'alpha'), false)
assert.equal(puo(tester, 'note-prova', 'uno-case'), true); assert.equal(puo(cliente, 'note-prova', 'alpha'), false)

// un'opportunità diventa tester senza rifare nulla; solo Marco può farlo; nessuno diventa proprietario
const diventato = cambiaRuolo(marco, opp, 'tester', ['alpha'])
assert.equal(diventato.id, 'o1'); assert.equal(diventato.ruolo, 'tester'); assert.equal(entraNelProdotto(diventato, 'alpha'), true)
assert.throws(() => cambiaRuolo(sava, opp, 'tester'), /Solo il proprietario/)
assert.throws(() => cambiaRuolo(marco, sava, 'proprietario'), /non valido/)
assert.ok(Object.keys(RUOLI).length === 7)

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
