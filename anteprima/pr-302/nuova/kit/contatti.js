// I contatti della regia «Persone e accessi» (30-11-2026: «il socio in maniera stretta, le altre persone come tester, clienti
// o opportunità di contatti»). Una scheda per persona, sopra il magazzino del kit (dati.js), nello spazio comune di Mirion:
//   { id, nome, ruolo, prodotti, note, fonte, creato, passaggi: [{ da, a, quando }] }
// Il ruolo è uno di ruoli.js. Un'opportunità diventa tester e poi cliente con passa(): stesso id, stessi dati, e il passaggio resta
// nella storia. Cambiare ruolo o dare prodotti lo fa solo chi può «dare-accessi» (il proprietario): passa per cambiaRuolo().
// Qui non si tengono mai chiavi, password o token: si salvano solo i campi della scheda, e un campo che sa di segreto si rifiuta.
// Gira sia in Node sia nel browser: niente import di node:, niente rete.
import { spazio } from './dati.js'
import { RUOLI, puo, cambiaRuolo } from './ruoli.js'

export const CAMPI = ['id', 'nome', 'ruolo', 'prodotti', 'note', 'fonte', 'creato', 'passaggi']
const SEGRETI = /pass|chiave|token|segret|secret|key|pin|otp|credenzial/i
const ID_PRODOTTO = /^[a-z0-9][a-z0-9-]{0,39}$/

// chi vede solo i prodotti dati (tester, cliente, fondatore, collaboratore) deve averne almeno uno; l'opportunità nessuno
const servonoProdotti = ruolo => RUOLI[ruolo]?.vede === 'assegnati'

function pulisciProdotti (prodotti, ruolo) {
  if (ruolo === 'opportunita' || RUOLI[ruolo]?.vede === 'tutto') return []
  const p = [...new Set((prodotti ?? []).map(String))]
  for (const x of p) if (!ID_PRODOTTO.test(x)) throw new Error(`Prodotto non valido: ${x}`)
  if (servonoProdotti(ruolo) && !p.length) throw new Error(`Un ${RUOLI[ruolo].nome.toLowerCase()} entra solo nei prodotti che gli dai: scegline almeno uno.`)
  return p.sort()
}

function senzaSegreti (dati) {
  for (const k of Object.keys(dati ?? {})) {
    if (SEGRETI.test(k)) throw new Error(`«${k}»: nei contatti non si tengono chiavi né password.`)
    if (!CAMPI.includes(k)) throw new Error(`Campo sconosciuto nei contatti: ${k}`)
  }
}

const testo = (v, max) => String(v ?? '').trim().slice(0, max)
const nuovoId = nome => (testo(nome, 30).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'contatto') +
  '-' + Math.random().toString(36).slice(2, 7)

// magazzino: quello di dati.js (creaMagazzino). chi: la persona che usa la regia ({ id, ruolo, prodotti }).
export function creaContatti ({ magazzino, chi, ora = () => new Date() } = {}) {
  if (!magazzino) throw new Error('I contatti hanno bisogno di un magazzino.')
  const s = spazio(magazzino, { prodotto: 'mirion', persona: 'comune' })
  const nome = id => { if (!/^[a-z0-9][a-z0-9-]{0,59}$/.test(id ?? '')) throw new Error(`Id non valido: ${id}`); return 'contatti:' + id }
  const deve = (gesto, cosa) => { if (!puo(chi, gesto)) throw new Error(cosa) }
  // i contatti sono di tutta Mirion: li cura chi vede tutto (il proprietario e il socio); chi vede solo i suoi prodotti (il fondatore di Fit) legge
  // solo i contatti di quei prodotti e non ne aggiunge
  const vedeTutto = () => RUOLI[chi?.ruolo]?.vede === 'tutto' && chi.stato !== 'pausa'
  const cura = cosa => { deve('lavorare', cosa); if (!vedeTutto()) throw new Error(cosa) }

  async function leggi (id) {
    const x = await s.leggiConVersione(nome(id))
    if (!x) throw new Error(`Nessun contatto «${id}».`)
    return x
  }

  return {
    // un contatto nuovo: di solito un'opportunità. Con un ruolo che entra da qualche parte serve chi dà gli accessi.
    async aggiungi (dati = {}) {
      cura('Solo chi lavora su tutta Mirion aggiunge contatti.')
      senzaSegreti(dati)
      const ruolo = dati.ruolo ?? 'opportunita'
      if (!RUOLI[ruolo] || ruolo === 'proprietario') throw new Error(`Ruolo non valido: ${ruolo}`)
      if (ruolo !== 'opportunita') deve('dare-accessi', 'Solo il proprietario dà o toglie accessi.')
      const n = testo(dati.nome, 80)
      if (!n) throw new Error('Il contatto ha bisogno di un nome.')
      const c = {
        id: nuovoId(n), nome: n, ruolo, prodotti: pulisciProdotti(dati.prodotti, ruolo),
        note: testo(dati.note, 2000), fonte: testo(dati.fonte, 120), creato: ora().toISOString(), passaggi: []
      }
      await s.scrivi(nome(c.id), c, { versione: 0 })
      return c
    },
    // nome, note e fonte: ruolo e prodotti cambiano solo con passa()
    async aggiorna (id, dati = {}) {
      cura('Solo chi lavora su tutta Mirion cambia i contatti.')
      senzaSegreti(dati)
      for (const k of ['id', 'ruolo', 'prodotti', 'creato', 'passaggi']) if (k in dati) throw new Error(`«${k}» non si cambia così: ruolo e prodotti passano da «Passa a…».`)
      const { valore, versione } = await leggi(id)
      const c = { ...valore }
      if ('nome' in dati) { c.nome = testo(dati.nome, 80); if (!c.nome) throw new Error('Il contatto ha bisogno di un nome.') }
      if ('note' in dati) c.note = testo(dati.note, 2000)
      if ('fonte' in dati) c.fonte = testo(dati.fonte, 120)
      await s.scrivi(nome(id), c, { versione })
      return c
    },
    // opportunità → tester → cliente (o un altro ruolo): stesso contatto, il passaggio resta nella storia
    async passa (id, nuovoRuolo, prodotti) {
      const { valore, versione } = await leggi(id)
      const cambiato = cambiaRuolo(chi, valore, nuovoRuolo, prodotti) // controlla chi e il ruolo
      const c = {
        ...valore, ruolo: nuovoRuolo, prodotti: pulisciProdotti(cambiato.prodotti, nuovoRuolo),
        passaggi: [...(valore.passaggi ?? []), { da: valore.ruolo, a: nuovoRuolo, quando: ora().toISOString() }]
      }
      await s.scrivi(nome(id), c, { versione })
      return c
    },
    async elenco ({ ruolo } = {}) {
      if (!puo(chi, 'vedere')) return []
      const tutti = (await s.lista('contatti:')).map(x => x.valore).filter(Boolean)
        .filter(c => vedeTutto() || (c.prodotti ?? []).some(p => (chi.prodotti ?? []).includes(p)))
      return tutti.filter(c => !ruolo || c.ruolo === ruolo).sort((a, b) => a.nome.localeCompare(b.nome, 'it'))
    },
    async leggi (id) { return (await leggi(id)).valore },
    async togli (id) {
      deve('dare-accessi', 'Solo il proprietario toglie un contatto.')
      const { versione } = await leggi(id)
      await s.togli(nome(id), { versione })
    }
  }
}
