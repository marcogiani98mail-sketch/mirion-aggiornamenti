// Il server di Mirion Alpha tutto in memoria, per le prove e per «node alpha/prova/locale.mjs»: stessa logica (nucleo.mjs), con una
// Map al posto della tabella alpha_kv, una Map al posto del bucket dei file e, se non c'è ANTHROPIC_API_KEY, un'IA finta.
import { creaAlpha } from './nucleo.mjs'

export function kvInMemoria () {
  const m = new Map()
  return {
    m,
    leggi: async k => m.has(k) ? structuredClone(m.get(k)) : null,
    scrivi: async (k, v) => { m.set(k, structuredClone(v)) },
    togli: async k => { m.delete(k) },
    lista: async pre => [...m].filter(([k]) => k.startsWith(pre)).map(([k, v]) => ({ k, v: structuredClone(v) }))
  }
}

export function fileInMemoria () {
  const m = new Map() // percorso → { byte, tipo, quando }
  const sotto = p => [...m.keys()].filter(k => k.startsWith(p + '/'))
  return {
    m,
    async elenca (pre) {
      const viste = new Map()
      for (const k of sotto(pre)) {
        const resto = k.slice(pre.length + 1); const i = resto.indexOf('/')
        if (i >= 0) viste.set(resto.slice(0, i), { nome: resto.slice(0, i), tipo: 'cartella' })
        else { const f = m.get(k); viste.set(resto, { nome: resto, tipo: 'file', byte: f.byte.length, mime: f.tipo, modificato: f.quando }) }
      }
      return [...viste.values()].sort((a, b) => (a.tipo === b.tipo ? a.nome.localeCompare(b.nome) : a.tipo === 'cartella' ? -1 : 1))
    },
    async carica (p, byte, tipo) { m.set(p, { byte, tipo, quando: new Date().toISOString() }) },
    async scarica (p) { const f = m.get(p); if (!f) throw Object.assign(new Error('no'), { stato: 404 }); return { byte: f.byte, tipo: f.tipo } },
    async sposta (da, a) {
      const tutti = m.has(da) ? [da] : sotto(da)
      for (const k of tutti) { const f = m.get(k); m.delete(k); m.set(a + k.slice(da.length), f) }
    },
    async togli (p) {
      let n = 0
      for (const k of m.has(p) ? [p] : sotto(p)) { n += m.get(k).byte.length; m.delete(k) }
      return n
    }
  }
}

// l'IA finta: per «riordina-file» mette i PDF che sembrano fatture in Fatture/, i preventivi in Preventivi/, le foto in Foto/
// risposte finte per le prove e per il server locale senza chiave: si riconosce la card dalla forma della risposta chiesta
function fintaCarta (richiesta) {
  const chiavi = richiesta.output_config.format.schema.required.join(',')
  const testo = richiesta.messages[0].content
  const usage = { input_tokens: 420 + Math.round(testo.length / 4), output_tokens: 160 }
  const r = x => ({ content: [{ type: 'text', text: JSON.stringify(x) }], stop_reason: 'end_turn', usage })
  if (chiavi === 'oggetto,voci,note') {
    const ore = Number(testo.match(/(\d+)\s*ore/)?.[1] ?? 6)
    return r({ oggetto: 'Lavori richiesti', voci: [
      { descrizione: 'Sopralluogo e misure', quantita: 1, unita: 'a corpo', prezzo: 60 },
      { descrizione: 'Manodopera', quantita: ore, unita: 'ore', prezzo: 35 },
      { descrizione: 'Materiali (da confermare)', quantita: 1, unita: 'a corpo', prezzo: 0 }],
    note: 'Il prezzo dei materiali va completato. Escluso lo smaltimento.' })
  }
  if (chiavi === 'risposte') return r({ risposte: [
    { titolo: 'Cortese', testo: 'Buongiorno, grazie per il messaggio. Le confermo che ci sentiamo [da completare] per fissare i dettagli. Resto a disposizione per qualsiasi domanda.' },
    { titolo: 'Più breve', testo: 'Grazie, ricevuto. Le scrivo entro [da completare] con la conferma.' }] })
  if (chiavi === 'messaggi') {
    const righe = testo.split('\n').filter(x => x.startsWith('- '))
    return r({ messaggi: righe.map(x => { const [, cliente, importo, desc] = x.match(/^- (.+?): ([\d.]+) euro per «(.+?)»/) ?? []; return { cliente, testo: `Buongiorno, le scrivo per ricordarle il pagamento di ${String(importo).replace('.', ',')} € per «${desc}». Se l'ha già fatto, non consideri questo messaggio. Per il bonifico: [IBAN]. Grazie e buona giornata.` } }).filter(m => m.cliente) })
  }
  if (chiavi === 'righe') return r({ righe: ['Questo mese sono entrati i pagamenti principali dei clienti.', 'Le uscite sono state contenute, la più grossa è il materiale.', 'Restano da incassare alcune fatture: conviene sollecitarle.', 'Il margine del mese è positivo.', 'Da fare: mandare i solleciti questa settimana.'] })
  return null
}

export async function iaFinta (richiesta) {
  const carta = fintaCarta(richiesta)
  if (carta) return carta
  const righe = richiesta.messages[0].content.split('\n').filter(r => r.startsWith('[file] '))
  const proposte = []
  for (const r of righe) {
    const nome = r.slice(7).replace(/ \(\d+ KB\)$/, '')
    const dove = /fattur/i.test(nome) ? 'Fatture' : /preventiv/i.test(nome) ? 'Preventivi' : /\.(jpe?g|png|heic)$/i.test(nome) ? 'Foto' : /\.(docx?|pdf|txt)$/i.test(nome) ? 'Documenti' : null
    if (dove) proposte.push({ da: nome, a: `${dove}/${nome.toLowerCase().replace(/\s+/g, '-')}`, perche: `Va con gli altri: ${dove.toLowerCase()}.` })
  }
  const testo = JSON.stringify({ riassunto: 'Divido i file in Fatture, Preventivi, Foto e Documenti.', proposte })
  return { content: [{ type: 'text', text: testo }], stop_reason: 'end_turn', usage: { input_tokens: 600 + righe.length * 20, output_tokens: 80 + proposte.length * 30 } }
}

export async function iaVera (richiesta) {
  const { default: Anthropic } = await import('@anthropic-ai/sdk')
  return new Anthropic().messages.create(richiesta)
}

export function alphaInMemoria (opz = {}) {
  const kv = kvInMemoria(), file = fileInMemoria()
  return { kv, file, alpha: creaAlpha({ kv, file, ia: opz.ia ?? (process.env.ANTHROPIC_API_KEY ? iaVera : iaFinta), ora: opz.ora }) }
}
