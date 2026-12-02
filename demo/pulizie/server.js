// Mirion Pulizie collegata al server di Mirion (pulizie/server): la squadra sugli stessi dati, i calendari letti dal server, le foto
// per l'host. Funziona anche senza rete (cantine e mansarde senza campo): quello che si fa resta in coda nel telefono e parte appena
// torna la rete. Niente di questo cambia l'app quando non si è entrati: allora tutto resta solo nel telefono, come prima.
//
// Come si tengono uguali i telefoni: lo stato S si divide in voci (voci.js). «base» è com'erano le voci l'ultima volta che il server
// le ha viste; dopo ogni salvataggio quelle diverse vanno in «coda»; /sync manda la coda e riporta quello che hanno cambiato gli altri.
// Una voce in coda vince su quella che arriva (verrà mandata subito dopo); sul server vince l'ultima che arriva, voce per voce.
import { voci, applica, chiave, normalizza } from './voci.js'
import { statoVuoto } from './dati.js'
import { leggiFoto, mettiFoto } from './foto.js'

const MEMO = 'mirion-pulizie:server'
const PEZZO = 400 // voci per volta, come MAX_CAMBI del server
const OGNI = 20_000 // mentre l'app è aperta, si guarda ogni 20 secondi se gli altri hanno cambiato qualcosa

export function creaServer ({ prendi, metti, ridisegna }) {
  let api = null
  let st = (() => { try { return JSON.parse(localStorage.getItem(MEMO)) } catch { return null } })()
  let inCorso = null, timer = null, ritardo = null
  const ricorda = () => { try { if (st) localStorage.setItem(MEMO, JSON.stringify(st)); else localStorage.removeItem(MEMO) } catch {} }

  async function chiama (metodo, percorso, corpo, { grezzo = false, token = st?.token } = {}) {
    if (!api) throw Object.assign(new Error('Il server di Mirion qui non c\'è.'), { stato: 0 })
    let r
    try {
      r = await fetch(api + percorso, {
        method: metodo,
        headers: { ...(token ? { authorization: 'Bearer ' + token } : {}), ...(corpo instanceof Blob ? { 'content-type': 'image/jpeg' } : corpo ? { 'content-type': 'application/json' } : {}) },
        body: corpo instanceof Blob ? corpo : corpo ? JSON.stringify(corpo) : undefined
      })
    } catch { throw Object.assign(new Error('Senza rete: lo mando appena torna.'), { stato: 0 }) }
    if (grezzo && r.ok) return r.blob()
    const d = await r.json().catch(() => ({}))
    if (!r.ok) throw Object.assign(new Error(d.errore ?? 'Il server non risponde come deve.'), { stato: r.status })
    return d
  }

  // dopo ogni salva(): le voci cambiate vanno in coda
  function cambiato () {
    if (!st?.token) return
    const S = normalizza(prendi())
    const ora = voci(S)
    for (const [k, x] of ora) {
      const j = JSON.stringify(x.v)
      if (st.base[k] === j) { delete st.coda[k]; continue }
      if (JSON.stringify(st.coda[k]?.v) !== j) st.coda[k] = x
    }
    for (const k of Object.keys(st.base)) if (!ora.has(k)) { const [tipo, ...id] = k.split('|'); st.coda[k] = { tipo, id: id.join('|'), v: null } }
    for (const k of Object.keys(st.coda)) if (st.coda[k].v == null && !(k in st.base)) delete st.coda[k]
    ricorda()
    clearTimeout(ritardo); ritardo = setTimeout(sincronizza, 1200)
  }

  function prendiArrivate (r) {
    const S = prendi(); const daMettere = []
    const arrivate = [...r.voci]
    if (r.tutto) { // tutto il server: quello che il telefono aveva e lì non c'è più è stato tolto da un altro
      const ci = new Set(arrivate.map(chiave))
      for (const k of Object.keys(st.base)) if (!ci.has(k)) { const [tipo, ...id] = k.split('|'); arrivate.push({ tipo, id: id.join('|'), v: null }) }
    }
    for (const x of arrivate) {
      const k = chiave(x); if (k in st.coda) continue
      const j = x.v == null ? null : JSON.stringify(x.v)
      if ((st.base[k] ?? null) === j) continue
      if (j == null) delete st.base[k]; else st.base[k] = j
      daMettere.push(x)
    }
    if (daMettere.length) { applica(S, daMettere); metti(S) }
    return daMettere.length
  }

  async function sincronizza () {
    if (!st?.token || !api) return
    if (inCorso) return inCorso
    inCorso = (async () => {
      try {
        // prima le foto nuove (dal telefono, dove sono già rimpicciolite)
        for (const id of [...(st.foto ?? [])]) {
          const b = await leggiFoto(id)
          if (b) await chiama('POST', '/foto?id=' + encodeURIComponent(id), b)
          st.foto = st.foto.filter(x => x !== id); ricorda()
        }
        let altre = true, cambiate = 0
        while (altre) {
          const pezzo = Object.entries(st.coda).slice(0, PEZZO)
          const mandate = pezzo.map(([k, x]) => [k, JSON.stringify(x.v ?? null)])
          const r = await chiama('POST', '/sync', { cambi: pezzo.map(([, x]) => x), dopo: st.cursore })
          for (const [k, j] of mandate) {
            if (j === 'null') delete st.base[k]; else st.base[k] = j
            if (JSON.stringify(st.coda[k]?.v ?? null) === j) delete st.coda[k]
          }
          for (const x of r.rifiutate ?? []) delete st.coda[chiave(x)]
          cambiate += prendiArrivate(r)
          st.cursore = r.cursore; st.ultimo = new Date().toISOString(); st.errore = null
          altre = pezzo.length === PEZZO && Object.keys(st.coda).length > 0
          ricorda()
        }
        if (cambiate) ridisegna(true); else ridisegna(false)
      } catch (e) {
        st.errore = e.message
        if (e.stato === 401) { st = { ...st, token: null, uscito: e.message } }
        ricorda(); ridisegna(false)
      } finally { inCorso = null }
    })()
    return inCorso
  }

  function avvia () {
    clearInterval(timer)
    if (!st?.token) return
    timer = setInterval(() => { if (document.visibilityState === 'visible') sincronizza() }, OGNI)
    sincronizza().then(() => calendari(false))
  }
  addEventListener('online', () => sincronizza())
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && st?.token) sincronizza().then(() => calendari(false)) })

  // i calendari degli host li legge il server (al massimo ogni 20 minuti da solo; col tasto anche subito)
  async function calendari (forza) {
    if (!st?.token) return null
    try {
      const r = await chiama('POST', '/calendari', { forza })
      if (!r.saltato) await sincronizza()
      return r
    } catch (e) { if (forza) throw e; return null }
  }

  return {
    async pronto (url) { api = url ? String(url).replace(/\/$/, '') : null; if (api && st?.token) avvia() },
    get acceso () { return Boolean(api) },
    get dentro () { return Boolean(api && st?.token) },
    get stato () { return st ? { ruolo: st.ruolo, persona: st.persona, ditta: st.ditta, ultimo: st.ultimo, errore: st.errore, inCoda: Object.keys(st.coda ?? {}).length + (st.foto?.length ?? 0), uscito: st.uscito } : null },
    chiama, sincronizza, calendari, cambiato,

    // entrare: il titolare con mail e codice PUL-…, chi pulisce con il codice SQ-…. «porta» = metti sul server i dati di questo telefono
    // (solo il titolare, solo se sul server non c'è ancora niente). Torna { ruolo, persona, vuoto }.
    async entra ({ mail, codice }, { porta = false } = {}) {
      const r = await chiama('POST', '/entra', { mail, codice }, { token: null })
      st = { token: r.token, ruolo: r.ruolo, persona: r.persona, ditta: r.ditta, cursore: null, base: {}, coda: {}, foto: [] }
      const primo = await chiama('POST', '/sync', { cambi: [] })
      const S = prendi()
      if (!primo.voci.length && r.ruolo === 'titolare') {
        // il server è vuoto: o i dati di questo telefono, o si parte da zero con il nome della ditta
        const N = porta && !S.demo ? normalizza(S) : Object.assign(statoVuoto(), { tema: S.tema, ditta: { nome: r.ditta } })
        N.demo = false
        for (const [k, x] of voci(N)) if (x.tipo !== 'calendari') st.coda[k] = x
        if (porta && !S.demo) for (const l of Object.values(N.lavori ?? {})) for (const f of l.foto ?? []) st.foto.push(f.id)
        if (porta && !S.demo) for (const g of N.guasti ?? []) if (g.foto) st.foto.push(g.foto)
        metti(N)
      } else {
        const N = Object.assign(statoVuoto(), { tema: S.tema, demo: false }); N.persone = []
        applica(N, primo.voci)
        for (const x of primo.voci) st.base[chiave(x)] = JSON.stringify(x.v)
        metti(N)
      }
      st.cursore = primo.cursore; ricorda()
      avvia()
      return { ruolo: r.ruolo, persona: r.persona, vuoto: !primo.voci.length }
    },
    // esce da questo telefono: i dati restano sul server (e una copia qui, che si può scaricare come backup)
    async esci () {
      if (st?.token) try { await sincronizza(); await chiama('POST', '/esci', {}) } catch {}
      clearInterval(timer); st = null; ricorda()
    },
    fotoNuova (id) { if (!st?.token) return; st.foto = [...(st.foto ?? []), id]; ricorda(); clearTimeout(ritardo); ritardo = setTimeout(sincronizza, 1200) },
    async fotoTolta (id) { if (!st?.token) return; st.foto = (st.foto ?? []).filter(x => x !== id); ricorda(); try { await chiama('POST', '/foto/togli', { id }) } catch {} },
    // una foto che non è in questo telefono (l'ha fatta un'altra persona): dal server, poi tenuta qui
    async foto (id) {
      if (!st?.token) return null
      try { const b = await chiama('GET', '/foto?id=' + encodeURIComponent(id), null, { grezzo: true }); await mettiFoto(id, b).catch(() => {}); return b } catch { return null }
    },
    api: () => api
  }
}
