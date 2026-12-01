// node app/kit/prova/estensioni.prova.js: le prove dello stampo delle estensioni. Niente rete, niente costi.
import assert from 'node:assert/strict'
import { definisciEstensione, creaRegistro, entraNelContenitore, REGIA } from '../estensioni.js'
import { ESTENSIONI_KIT, BANK, registroDelKit } from '../estensioni/catalogo.js'
import { CATALOGO } from '../../js/catalogo-estensioni.js'
import { PERSONE_DI_PARTENZA } from '../ruoli.js'

const [proprietario, socio, fondatore] = PERSONE_DI_PARTENZA
const tester = { id: 't1', nome: 'Massimo', ruolo: 'tester', prodotti: ['alpha'] }
const cliente = { id: 'c1', nome: 'Laura', ruolo: 'cliente', prodotti: ['alpha'] }
const opp = { id: 'o1', nome: 'Monterosa', ruolo: 'opportunita' }

// ---- lo stampo: una definizione giusta, congelata, coi valori di ripiego ----
const base = { id: 'prova', nome: 'Mirion Prova', icona: 'target', chi: ['proprietario'], pagine: [{ id: 'elenco', nome: 'Elenco' }] }
const d = definisciEstensione({ ...base, api: [{ id: 'servizio', nome: 'Servizio' }], carteIA: [{ id: 'bozza', nome: 'Bozza con Claude' }] })
assert.equal(d.colore, null); assert.equal(d.api[0].costo, 'da verificare'); assert.equal(d.pagine[0].icona, 'target')
assert.equal(d.pagine[0].api, null); assert.equal(d.carteIA[0].icona, 'sparkle'); assert.equal(d.cartaPrincipale.nome, 'Mirion Prova')
assert.ok(Object.isFrozen(d) && Object.isFrozen(d.pagine[0]) && Object.isFrozen(d.chi))
// senza API e senza IA va bene: è il modo a mano
assert.equal(definisciEstensione(base).api.length, 0)

// ---- i controlli ----
assert.throws(() => definisciEstensione({ ...base, id: 'Con Spazi' }), /non valido/)
assert.throws(() => definisciEstensione({ ...base, nome: '' }), /manca il nome/)
assert.throws(() => definisciEstensione({ ...base, icona: undefined }), /manca l'icona/)
assert.throws(() => definisciEstensione({ ...base, colore: 'rosso' }), /colore/)
assert.equal(definisciEstensione({ ...base, colore: '#1a2B3c' }).colore, '#1a2B3c')
assert.throws(() => definisciEstensione({ ...base, chi: [] }), /quali ruoli/)
assert.throws(() => definisciEstensione({ ...base, chi: ['capo'] }), /ruolo sconosciuto/)
assert.throws(() => definisciEstensione({ ...base, chi: ['opportunita'] }), /non entra/)
assert.throws(() => definisciEstensione({ ...base, pagine: [] }), /a mano/)
assert.throws(() => definisciEstensione({ ...base, pagine: [{ id: 'aa', nome: 'A' }, { id: 'aa', nome: 'B' }] }), /ripetuto/)
assert.throws(() => definisciEstensione({ ...base, pagine: [{ id: 'aa', nome: 'A', api: 'nessuna' }] }), /API che non c'è/)
assert.throws(() => definisciEstensione({ ...base, api: [{ id: 'xx', nome: 'X' }, { id: 'xx', nome: 'Y' }] }), /ripetuto/)
assert.throws(() => definisciEstensione({ ...base, api: 'gmail' }), /lista/)

// ---- il registro: tutte spente, accendi e spegni per contenitore, stato salvato fuori ----
let salvato = null, scritture = 0
const fuori = { leggi: () => salvato, scrivi: s => { salvato = JSON.parse(JSON.stringify(s)); scritture++ } }
const reg = registroDelKit(fuori)
assert.equal(reg.tutte().length, ESTENSIONI_KIT.length)
for (const e of reg.tutte()) { assert.equal(reg.accesa(REGIA, e.id), false); assert.equal(reg.accesa('alpha', e.id), false) }
assert.deepEqual(reg.attive(REGIA, proprietario), [])

assert.equal(reg.accendi(REGIA, 'bank'), true); reg.accendi(REGIA, 'mail'); reg.accendi('alpha', 'fatture')
reg.accendi(REGIA, 'bank') // la seconda volta non riscrive
assert.equal(scritture, 3)
assert.deepEqual(salvato, { accese: { regia: ['bank', 'mail'], alpha: ['fatture'] } })
assert.equal(reg.accesa(REGIA, 'bank'), true); assert.equal(reg.accesa('alpha', 'bank'), false) // un contenitore non tocca l'altro
assert.throws(() => reg.accendi(REGIA, 'inventata'), /sconosciuta/)
assert.throws(() => reg.accendi('Regia Grande', 'bank'), /non valido/)

// lo stato torna uguale da un registro nuovo (riaprire l'app)
const riaperto = registroDelKit(fuori)
assert.deepEqual(riaperto.accese(REGIA).map(e => e.id), ['bank', 'mail'])
assert.equal(riaperto.spegni(REGIA, 'mail'), false)
assert.deepEqual(salvato.accese.regia, ['bank'])
// uno stato rovinato o una lettura che si rompe: tutte spente, nessun errore
assert.deepEqual(creaRegistro({ definizioni: [BANK], leggi: () => { throw new Error('disco') } }).accese(REGIA), [])
assert.deepEqual(creaRegistro({ definizioni: [BANK], leggi: () => ({ accese: { regia: 'bank', alpha: [3, 'bank'] } }) }).stato(), { accese: { alpha: ['bank'] } })
// il registro prende solo definizioni dello stampo, una volta sola
assert.throws(() => creaRegistro({ definizioni: [{ id: 'finta' }] }), /definisciEstensione/)
assert.throws(() => creaRegistro({ definizioni: [BANK, BANK] }), /già nel registro/)
// senza leggi/scrivi vive in memoria
const inMemoria = creaRegistro({ definizioni: [BANK] }); inMemoria.accendi(REGIA, 'bank'); assert.equal(inMemoria.accesa(REGIA, 'bank'), true)

// ---- attive: rispettano i ruoli e il contenitore ----
const ids = l => l.map(e => e.id)
reg.spegni(REGIA, 'mail') // ogni registro tiene la sua copia: si spegne anche qui
assert.deepEqual(ids(reg.attive(REGIA, proprietario)), ['bank'])
assert.deepEqual(ids(reg.attive(REGIA, socio)), ['bank']) // il socio vede i conti
reg.accendi(REGIA, 'agenda')
assert.deepEqual(ids(reg.attive(REGIA, fondatore)), ['agenda']) // il fondatore di Fit non vede i conti: Bank no, Agenda sì
assert.deepEqual(reg.attive(REGIA, tester), []) // tester e clienti non entrano nella regia
assert.deepEqual(reg.attive(REGIA, opp), []); assert.deepEqual(reg.attive(REGIA, null), [])
assert.deepEqual(ids(reg.attive('alpha', cliente)), ['fatture']) // nel suo prodotto il cliente ha le sue fatture
assert.deepEqual(ids(reg.attive('alpha', tester)), ['fatture'])
assert.deepEqual(reg.attive('alpha', fondatore), []) // Alpha non è dato al fondatore di Fit
assert.deepEqual(reg.attive('alpha', { ...cliente, stato: 'pausa' }), [])
assert.deepEqual(ids(reg.attive('alpha', proprietario)), ['fatture']) // il proprietario entra in tutti i prodotti
assert.equal(entraNelContenitore(cliente, REGIA), false); assert.equal(entraNelContenitore(cliente, 'alpha'), true)

// ---- il catalogo: tutte le voci di oggi più Bank, tutte nello stampo ----
const attese = ['bank', 'fatture', 'mail', 'messaggi', 'agenda', 'turism', 'firma', 'spedizioni', 'social', 'imprese', 'pagamenti', 'ia']
assert.deepEqual(ids(ESTENSIONI_KIT), attese)
for (const [ext, voce] of Object.entries(CATALOGO)) {
  const e = ESTENSIONI_KIT.find(x => x.id === ext)
  assert.equal(e.nome, voce.nome); assert.equal(e.icona, voce.icona)
  assert.deepEqual(e.api.map(a => [a.id, a.nome, a.costo]), voce.api)
  assert.deepEqual([...e.cartaPrincipale.numeri], voce.numeri); assert.equal(e.cartaPrincipale.adesso, voce.adesso)
  // ogni card del catalogo vecchio è finita o fra le pagine o fra le card IA, una volta sola
  assert.deepEqual([...e.pagine, ...e.carteIA].map(c => c.id).sort(), Object.keys(voce.carte).sort())
  assert.ok(e.pagine.length > 0, ext + ': ci deve essere qualcosa da fare a mano')
  assert.ok(!e.chi.includes('opportunita'))
}
// le card IA sono a parte; le card di Social che una sola API riempie lo dicono
assert.deepEqual(ids(ESTENSIONI_KIT.find(e => e.id === 'ia').carteIA), ['preventivo', 'risposta', 'sollecito', 'riassunto'])
const social = ESTENSIONI_KIT.find(e => e.id === 'social')
assert.deepEqual(ids(social.carteIA), ['claude'])
assert.equal(social.pagine.find(p => p.id === 'instagram').api, 'meta'); assert.equal(social.pagine.find(p => p.id === 'post').api, null)
// Bank: i soldi solo a chi vede i conti; le API sono un di più, l'estratto CSV a mano c'è sempre
assert.equal(BANK.pagine.length, 8); assert.ok(!BANK.chi.includes('fondatore')); assert.ok(!BANK.api.some(a => a.id === 'csv'))

console.log(`estensioni: tutte le prove passano (${ESTENSIONI_KIT.length} estensioni nello stampo, tutte spente di partenza).`)
