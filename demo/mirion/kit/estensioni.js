// Lo stampo delle estensioni (30-11-2026: Bank, Mail, Social e le altre non sono fisse in Mirion: sono estensioni del
// kit, SPENTE, che si accendono solo quando servono, nella regia del proprietario o in un prodotto per un cliente). Solo dati e
// contratto: niente card disegnate, niente rete, niente localStorage. Gira uguale in Node e nella pagina.
//
// Una definizione:
//   id, nome, icona            'fatture', 'Mirion Fatture', 'paper-plane-right'
//   colore                     '#rrggbb' o null (null: il colore lo dà l'aspetto del contenitore)
//   cosa                       di cosa si occupa, in poche parole
//   chi                        i ruoli di ruoli.js che possono averla (mai 'opportunita': non entra da nessuna parte)
//   api: [{ id, nome, costo }] i servizi che la riempiono da soli: un di più, può essere vuoto
//   cartaPrincipale            { nome, numeri: [...], adesso }: la card come «Adesso»
//   pagine: [{ id, nome, icona, parola, gruppo, cosa, api }]  le card singole. Ognuna funziona A MANO, senza IA e senza API;
//                              api (facoltativo) è l'id del servizio che, se collegato, la riempie da solo
//   carteIA: [{ id, nome, icona, cosa }]  quello che fa Claude Haiku in più: facoltative, mai l'unico modo di fare una cosa
// Il registro tiene chi è accesa in quale contenitore ('regia' = la Mirion del proprietario, oppure l'id di un prodotto: 'alpha'…).
import { RUOLI, entraInMirion, entraNelProdotto } from './ruoli.js'

const ID = /^[a-z0-9-]{2,30}$/
const COLORE = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i
export const REGIA = 'regia'

const testo = (v, dove, max = 300) => {
  if (typeof v !== 'string' || !v.trim()) throw new Error(`Estensione: manca ${dove}.`)
  return v.trim().slice(0, max)
}
const facoltativo = (v, max = 300) => (typeof v === 'string' && v.trim() ? v.trim().slice(0, max) : null)
const lista = (v, dove) => {
  if (v == null) return []
  if (!Array.isArray(v)) throw new Error(`Estensione: ${dove} deve essere una lista.`)
  return v
}
const idValido = (v, dove) => {
  if (!ID.test(v ?? '')) throw new Error(`Estensione: ${dove} non valido («${v}»): minuscole, cifre, trattini.`)
  return v
}
const senzaDoppi = (voci, dove) => {
  const visti = new Set()
  for (const v of voci) { if (visti.has(v.id)) throw new Error(`Estensione: ${dove} «${v.id}» ripetuto.`); visti.add(v.id) }
  return voci
}

// Controlla e congela una definizione. Sbaglia ad alta voce: meglio un errore subito che una card che non si apre.
export function definisciEstensione ({ id, nome, icona, colore = null, cosa, chi, api, cartaPrincipale, pagine, carteIA } = {}) {
  idValido(id, 'l\'id')
  const dove = `«${id}»`
  if (colore != null && !COLORE.test(colore)) throw new Error(`Estensione ${dove}: il colore è «#rrggbb» o null.`)
  const ruoli = lista(chi, 'chi')
  if (!ruoli.length) throw new Error(`Estensione ${dove}: dì quali ruoli possono averla (chi).`)
  for (const r of ruoli) {
    if (!RUOLI[r]) throw new Error(`Estensione ${dove}: ruolo sconosciuto «${r}».`)
    if (!RUOLI[r].entra) throw new Error(`Estensione ${dove}: il ruolo «${r}» non entra da nessuna parte.`)
  }
  const servizi = senzaDoppi(lista(api, 'api').map(a => ({
    id: idValido(a?.id, `l'id di un'API di ${dove}`), nome: testo(a.nome, `il nome dell'API «${a.id}» di ${dove}`, 80),
    costo: facoltativo(a.costo, 120) ?? 'da verificare'
  })), `l'API`)
  const p = cartaPrincipale ?? {}
  const principale = {
    nome: testo(p.nome ?? nome, `il nome della card principale di ${dove}`, 60),
    numeri: lista(p.numeri, 'numeri').map(n => testo(n, `un numero della card principale di ${dove}`, 60)),
    adesso: facoltativo(p.adesso)
  }
  const fogli = senzaDoppi(lista(pagine, 'pagine').map(f => {
    idValido(f?.id, `l'id di una pagina di ${dove}`)
    if (f.api != null && !servizi.some(a => a.id === f.api)) throw new Error(`Estensione ${dove}: la pagina «${f.id}» parla di un'API che non c'è («${f.api}»).`)
    return {
      id: f.id, nome: testo(f.nome, `il nome della pagina «${f.id}» di ${dove}`, 60), icona: facoltativo(f.icona, 40) ?? icona,
      parola: facoltativo(f.parola, 20) ?? f.nome.slice(0, 20), gruppo: facoltativo(f.gruppo, 60) ?? '', cosa: facoltativo(f.cosa) ?? '', api: f.api ?? null
    }
  }), 'la pagina')
  const ia = senzaDoppi(lista(carteIA, 'carteIA').map(c => ({
    id: idValido(c?.id, `l'id di una card IA di ${dove}`), nome: testo(c.nome, `il nome della card IA «${c.id}» di ${dove}`, 60),
    icona: facoltativo(c.icona, 40) ?? 'sparkle', cosa: facoltativo(c.cosa) ?? ''
  })), 'la card IA')
  // senza IA e senza API deve restare qualcosa da fare a mano
  if (!fogli.length) throw new Error(`Estensione ${dove}: serve almeno una pagina che funzioni a mano.`)
  const congela = o => Object.freeze(o)
  return congela({
    id, nome: testo(nome, `il nome di ${dove}`, 60), icona: testo(icona, `l'icona di ${dove}`, 40), colore: colore ?? null,
    cosa: facoltativo(cosa) ?? '', chi: Object.freeze([...ruoli]),
    api: Object.freeze(servizi.map(congela)), cartaPrincipale: congela({ ...principale, numeri: Object.freeze(principale.numeri) }),
    pagine: Object.freeze(fogli.map(congela)), carteIA: Object.freeze(ia.map(congela))
  })
}

// La persona entra in questo contenitore? Nella regia chi entra in Mirion, in un prodotto chi ha quel prodotto.
export function entraNelContenitore (persona, contenitore) {
  return contenitore === REGIA ? entraInMirion(persona) : entraNelProdotto(persona, contenitore)
}

// Il registro: le definizioni e chi è accesa dove. Lo stato si salva fuori (file, server, localStorage della pagina…):
//   leggi()        → { accese: { regia: ['bank'], alpha: ['fatture'] } } oppure null/undefined la prima volta
//   scrivi(stato)  chiamata a ogni accendi/spegni con lo stato intero
// Senza leggi/scrivi il registro vive solo in memoria. Di partenza sono tutte SPENTE, ovunque.
export function creaRegistro ({ definizioni = [], leggi, scrivi } = {}) {
  const defs = new Map()
  const aggiungi = d => {
    if (!d || !Object.isFrozen(d) || !ID.test(d.id ?? '')) throw new Error('Il registro prende solo estensioni fatte con definisciEstensione.')
    if (defs.has(d.id)) throw new Error(`Estensione «${d.id}» già nel registro.`)
    defs.set(d.id, d)
    return d
  }
  for (const d of definizioni) aggiungi(d)

  let letto = null
  try { letto = typeof leggi === 'function' ? leggi() : null } catch { letto = null }
  const accese = {}
  for (const [c, ids] of Object.entries(letto?.accese ?? {})) {
    if (ID.test(c) && Array.isArray(ids)) accese[c] = [...new Set(ids.filter(i => typeof i === 'string' && ID.test(i)))]
  }
  const salva = () => { if (typeof scrivi === 'function') scrivi({ accese: Object.fromEntries(Object.entries(accese).map(([c, l]) => [c, [...l]])) }) }
  const controlla = (contenitore, id) => {
    idValido(contenitore, 'il contenitore')
    if (!defs.has(id)) throw new Error(`Estensione sconosciuta: «${id}».`)
  }

  const registro = {
    aggiungi,
    definizione: id => defs.get(id) ?? null,
    tutte: () => [...defs.values()],
    accesa: (contenitore, id) => defs.has(id) && (accese[contenitore] ?? []).includes(id),
    // le accese in un contenitore, nell'ordine delle definizioni (un id salvato ma non più definito non conta)
    accese: contenitore => [...defs.values()].filter(d => (accese[contenitore] ?? []).includes(d.id)),
    accendi (contenitore, id) {
      controlla(contenitore, id)
      const l = (accese[contenitore] ??= [])
      if (!l.includes(id)) { l.push(id); salva() }
      return true
    },
    spegni (contenitore, id) {
      controlla(contenitore, id)
      const l = accese[contenitore] ?? []
      if (l.includes(id)) { accese[contenitore] = l.filter(x => x !== id); salva() }
      return false
    },
    // quelle che questa persona vede qui: accese nel contenitore, il suo ruolo fra i «chi», e lei entra nel contenitore
    attive (contenitore, persona) {
      if (!entraNelContenitore(persona, contenitore)) return []
      return registro.accese(contenitore).filter(d => d.chi.includes(persona.ruolo))
    },
    stato: () => ({ accese: Object.fromEntries(Object.entries(accese).map(([c, l]) => [c, [...l]])) })
  }
  return registro
}
