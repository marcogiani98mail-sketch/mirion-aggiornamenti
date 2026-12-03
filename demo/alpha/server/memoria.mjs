// Il server di Mirion Alpha tutto in memoria, per le prove e per «node alpha/prova/locale.mjs»: stessa logica (nucleo.mjs), con una
// Map al posto della tabella alpha_kv, una Map al posto del bucket dei file e, se non c'è ANTHROPIC_API_KEY, un'IA finta.
import { creaAlpha } from './nucleo.mjs?v=mx7ozif8'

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
// «Incasella» finta: legge il testo riga per riga con qualche regola semplice (soldi → movimento, giorno/ora → evento, mail o
// «nuovo cliente» → cliente, ospite/arriva → arrivi, cantiere → cantieri, ore di lavoro → rapportini, il resto → task)
function incasellaFinta (tutto) {
  const oggi = tutto.match(/Oggi è (\d{4}-\d{2}-\d{2})/)?.[1] ?? new Date().toISOString().slice(0, 10)
  const squadra = (tutto.match(/Squadra: (.*)/)?.[1] ?? '').split(',').map(x => x.trim()).filter(x => x && x !== 'solo il titolare')
  const clienti = (tutto.match(/Clienti già in Mirion: (.*)/)?.[1] ?? '').split(',').map(x => x.trim()).filter(x => x && x !== 'nessuno')
  const raccolte = new Set([...tutto.matchAll(/^- ([a-z0-9-]+) \(«/gm)].map(m => m[1]))
  const testo = tutto.split('Testo da incasellare:\n')[1] ?? ''
  const giorno = (t) => {
    const d = new Date(oggi + 'T12:00'); const l = t.toLowerCase()
    if (/dopodomani/.test(l)) d.setDate(d.getDate() + 2); else if (/domani/.test(l)) d.setDate(d.getDate() + 1)
    else { const g = ['domenica', 'lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato'].findIndex(x => l.includes(x) || l.includes(x.replace('ì', 'i'))); if (g >= 0) { d.setDate(d.getDate() + ((g - d.getDay() + 7) % 7 || 7)) } else { const m = l.match(/(\d{1,2})\/(\d{1,2})/); if (m) return `${oggi.slice(0, 4)}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`; return '' } }
    return d.toISOString().slice(0, 10)
  }
  const proposte = []
  for (const riga of testo.split(/\n|(?<=[.;])\s+(?=[A-ZÀ-Ü])/).map(x => x.trim()).filter(x => x.length > 3)) {
    if (/^(da|a|oggetto|from|to|subject|data|inviato)\s*:/i.test(riga)) continue // le intestazioni della mail
    const l = riga.toLowerCase()
    const chi = squadra.find(n => l.includes(n.split(' ')[0].toLowerCase())) ?? ''
    const cli = clienti.find(n => l.includes(n.toLowerCase().split(' ').at(-1))) ?? ''
    const soldi = riga.match(/(\d+(?:[.,]\d+)?)\s*(?:€|euro)/i)?.[1]
    const ora = riga.match(/\b(?:alle\s*)?(\d{1,2})[:.](\d{2})\b/) ?? riga.match(/\balle\s+(\d{1,2})\b/)
    const mail = riga.match(/[\w.+-]+@[\w-]+\.[\w.]+/)?.[0]
    const tel = riga.match(/\b3\d{2}\s?\d{3}\s?\d{3,4}\b/)?.[0]
    const g = giorno(riga)
    if (raccolte.has('arrivi') && /arriv|ospit|prenot|check-?in/.test(l)) {
      const persone = riga.match(/(\d+)\s*(?:persone|ospiti|adulti)/)?.[1] ?? ''
      const notti = Number(riga.match(/(\d+)\s*nott/)?.[1] ?? 0)
      let partenza = ''; if (g && notti) { const d = new Date(g + 'T12:00'); d.setDate(d.getDate() + notti); partenza = d.toISOString().slice(0, 10) }
      const ospite = riga.match(/(?:famiglia|sig\.?|signor[ae]?)\s+([A-ZÀ-Ü][\wà-ü]+)/)?.[0] ?? riga.match(/\b([A-Z][a-zà-ü]+ [A-Z][a-zà-ü]+)\b/)?.[1] ?? ''
      const lingua = /ingles|english|uk|usa/.test(l) ? 'inglese' : /tedesc|deutsch/.test(l) ? 'tedesco' : /frances/.test(l) ? 'francese' : ''
      proposte.push({ casella: 'arrivi', campi: [['ospite', ospite], ['arrivo', g], ['partenza', partenza], ['persone', persone], ['lingua', lingua]].filter(x => x[1]).map(([nome, valore]) => ({ nome, valore: String(valore) })), perche: 'È una prenotazione: va negli arrivi.' })
      continue
    }
    if (raccolte.has('rapportini') && /\bore\b/.test(l) && /(lavor|fatto|montat|posat|finit)/.test(l)) {
      proposte.push({ casella: 'rapportini', campi: [['cantiere', cli || riga.slice(0, 40)], ['giorno', g || oggi], ['ore', riga.match(/(\d+(?:[.,]\d)?)\s*ore/)?.[1] ?? ''], ['materiali', riga.match(/(?:usat[oi]|materiali?:?)\s+(.+)/i)?.[1] ?? '']].filter(x => x[1]).map(([nome, valore]) => ({ nome, valore })), perche: 'Ore di lavoro fatte: è un rapportino.' })
      continue
    }
    if (mail || /nuovo cliente|nuova cliente/.test(l)) {
      const nome = riga.match(/(?:cliente|si chiama|sono|è)\s+([A-ZÀ-Ü][\wà-ü]+(?:\s+[A-ZÀ-Ü][\wà-ü]+)?)/)?.[1] ?? riga.split(/[,:]/)[0].replace(/nuov[oa] client[ei]/i, '').trim()
      proposte.push({ casella: 'cliente', campi: [['nome', nome], ['mail', mail ?? ''], ['telefono', tel ?? '']].filter(x => x[1]).map(([nome, valore]) => ({ nome, valore })), perche: 'Una persona nuova con i suoi contatti.' })
      continue
    }
    if (soldi && /(pagat|speso|fattura|bolla|acconto|incassat|bonifico|comprat)/.test(l)) {
      const uscita = /(speso|comprat|bolla|fornitor|pagato io|abbiamo pagato)/.test(l)
      proposte.push({ casella: 'movimento', campi: [['tipo', uscita ? 'uscita' : 'entrata'], ['importo', soldi.replace(',', '.')], ['descrizione', riga.replace(/\s+/g, ' ').slice(0, 80)], ['cliente', uscita ? '' : cli], ['incassato', uscita || /incassat|pagat|bonifico/.test(l) ? 'sì' : 'no']].filter(x => x[1]).map(([nome, valore]) => ({ nome, valore })), perche: uscita ? 'Una spesa: va nelle uscite.' : 'Soldi da un cliente: va nelle entrate.' })
      continue
    }
    if (raccolte.has('cantieri') && /cantiere|lavori in|ristruttur/.test(l) && /nuovo|apri|inizia|parte/.test(l)) {
      proposte.push({ casella: 'cantieri', campi: [['nome', riga.replace(/^.*?(cantiere|lavori)\s*/i, '').slice(0, 60)], ['cliente', cli], ['inizio', g], ['stato', 'aperto']].filter(x => x[1]).map(([nome, valore]) => ({ nome, valore })), perche: 'Un lavoro nuovo: apre un cantiere.' })
      continue
    }
    if (ora || (/(appuntament|sopralluogo|riunion|incontr|visita|passa|consegna)/.test(l) && g)) {
      proposte.push({ casella: 'evento', campi: [['titolo', riga.replace(/\s+/g, ' ').slice(0, 70)], ['giorno', g || oggi], ['ora', ora ? `${ora[1].padStart(2, '0')}:${ora[2] ?? '00'}` : ''], ['chi', chi]].filter(x => x[1]).map(([nome, valore]) => ({ nome, valore })), perche: 'Ha un giorno e un\'ora: va in calendario.' })
      continue
    }
    proposte.push({ casella: 'task', campi: [['titolo', riga.replace(/\s+/g, ' ').replace(/^(ricordati di|ricorda di|devo|dobbiamo)\s+/i, '').slice(0, 90)], ['scadenza', g], ['chi', chi]].filter(x => x[1]).map(([nome, valore]) => ({ nome, valore })), perche: chi ? `Una cosa da fare per ${chi}.` : 'Una cosa da fare.' })
  }
  return proposte.slice(0, 20)
}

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
  if (chiavi === 'collegamenti') {
    const [pvT, fT] = testo.split('\n\nFile:\n')
    const pv = pvT.split('\n').slice(1).map(l => ({ id: l.match(/id (\S+):/)?.[1], parole: (l.match(/«(.*)», cliente (.*)$/) ?? []).slice(1).join(' ').toLowerCase().split(/[^a-zà-ù0-9]+/).filter(w => w.length > 3 && !['famiglia', 'costruzioni', 'progetto'].includes(w)) }))
    const tipo = n => /\.(jpe?g|png|heic|webp)$/i.test(n) || /foto|img/i.test(n) ? 'foto' : /fattur/i.test(n) ? 'fattura' : /contratt/i.test(n) ? 'contratto' : /preventiv/i.test(n) ? 'preventivo' : /capitolat|computo/i.test(n) ? 'capitolato' : /richiest|mail|messaggio|appunt|sopralluog/i.test(n) ? 'richiesta' : 'documento'
    const collegamenti = fT.split('\n').map(l => l.replace(/^- /, '')).filter(Boolean).map(f => {
      const n = f.toLowerCase(); const p = pv.find(x => x.parole.some(w => n.includes(w)))
      return { file: f, preventivo: p?.id ?? '', tipo: tipo(f), perche: p ? `Il nome parla di ${p.parole.find(w => n.includes(w))}.` : 'Non capisco a quale preventivo va.' }
    })
    return r({ collegamenti })
  }
  if (chiavi === 'risposte') return r({ risposte: [
    { titolo: 'Cortese', testo: 'Buongiorno, grazie per il messaggio. Le confermo che ci sentiamo [da completare] per fissare i dettagli. Resto a disposizione per qualsiasi domanda.' },
    { titolo: 'Più breve', testo: 'Grazie, ricevuto. Le scrivo entro [da completare] con la conferma.' }] })
  if (chiavi === 'messaggi') {
    const righe = testo.split('\n').filter(x => x.startsWith('- '))
    return r({ messaggi: righe.map(x => { const [, cliente, importo, desc] = x.match(/^- (.+?): ([\d.]+) euro per «(.+?)»/) ?? []; return { cliente, testo: `Buongiorno, le scrivo per ricordarle il pagamento di ${String(importo).replace('.', ',')} € per «${desc}». Se l'ha già fatto, non consideri questo messaggio. Per il bonifico: [IBAN]. Grazie e buona giornata.` } }).filter(m => m.cliente) })
  }
  if (chiavi === 'proposte') return r({ proposte: incasellaFinta(testo) })
  if (chiavi === 'sintesi,consigli') {
    const v = k => { const m = testo.match(new RegExp(`- ${k}: (.*)`)); return m && m[1] !== 'non si sa' ? m[1] : null }
    const num = k => Number(v(k)) || 0
    const e = x => new Intl.NumberFormat('it-IT', { maximumFractionDigits: 0, useGrouping: 'always' }).format(x) + ' €'
    const c = []
    if (num('daIncassare') > 0) c.push({ area: 'conti', titolo: 'Fatti pagare prima', perche: `Hai ${e(num('daIncassare'))} da incassare in ${num('fattureAperte')} fatture, la più vecchia da ${num('giorniFatturaPiuVecchia')} giorni.`, azione: 'Manda oggi i solleciti dalla card in Conti e chiedi un acconto del 30% sui lavori nuovi.' })
    if (num('fermiDaUnaSettimana') > 0) c.push({ area: 'preventivi', titolo: 'Richiama i preventivi fermi', perche: `${num('fermiDaUnaSettimana')} preventivi aspettano risposta da più di una settimana.`, azione: 'Telefona o scrivi a chi non ha risposto: una riga cortese basta.' })
    if (v('tassoAccettazione') && num('tassoAccettazione') < 60) c.push({ area: 'preventivi', titolo: 'Accettano poco', perche: `Il ${num('tassoAccettazione')}% dei preventivi viene accettato.`, azione: 'Nei prossimi preventivi metti due proposte (base e completa) e una scadenza di 15 giorni.' })
    else if (v('tassoAccettazione')) c.push({ area: 'listino', titolo: 'Puoi alzare un po\' i prezzi', perche: `Ti accettano il ${num('tassoAccettazione')}% dei preventivi: forse sei sotto mercato.`, azione: 'Prova +5% sulla manodopera nei prossimi tre preventivi e guarda se cambia.' })
    if (v('listinoUsato') === 'false' && num('vociListinoDaiDati') > 0) c.push({ area: 'listino', titolo: 'Usa il listino fatto dai tuoi dati', perche: `Mirion ha ricavato ${num('vociListinoDaiDati')} prezzi dai tuoi preventivi, ma non lo stai usando.`, azione: 'Apri Analisi e premi «Usa questo listino»: i preventivi dell\'IA useranno i tuoi prezzi.' })
    if (num('quotaPrimoCliente') >= 40) c.push({ area: 'clienti', titolo: 'Troppo da un cliente solo', perche: `Il primo cliente vale il ${num('quotaPrimoCliente')}% delle entrate.`, azione: 'Ricontatta tre clienti dell\'anno scorso per un lavoro nuovo.' })
    if (num('taskScadute') > 0) c.push({ area: 'task', titolo: 'Le task scadute pesano', perche: `${num('taskScadute')} task sono scadute.`, azione: 'Domattina 15 minuti: chiudi o sposta ogni task scaduta.' })
    if (v('occupazione30giorni') && num('occupazione30giorni') < 60) c.push({ area: 'settore', titolo: 'Riempi le notti libere', perche: `Nei prossimi 30 giorni le camere sono piene al ${num('occupazione30giorni')}%.`, azione: 'Scrivi agli ospiti tornati con uno sconto del 10% sulle date libere.' })
    if (!c.length) c.push({ area: 'settore', titolo: 'Servono più dati', perche: 'Ci sono ancora pochi numeri per dire qualcosa di utile.', azione: 'Carica l\'estratto conto e i preventivi dell\'anno da Installazione o da Conti.' })
    return r({ sintesi: `Incassati ${e(num('incassato90'))} negli ultimi 90 giorni, ${num('accettati')} preventivi accettati su ${num('preventivi')}. ${num('daIncassare') ? 'La cosa più urgente è incassare.' : 'I conti sono in ordine.'}`, consigli: c.slice(0, 6) })
  }
  if (chiavi === 'frase,ordine') {
    const voci = testo.split('\n').filter(x => x.startsWith('- ')).map(x => x.slice(2))
    const peso = v => /scadut/.test(v) ? 0 : /^alle /.test(v) ? 1 : /^mail/.test(v) ? 3 : 2
    return r({ frase: `Oggi hai ${voci.length} cose: prima le scadute, poi gli appuntamenti.`, ordine: voci.slice().sort((a, b) => peso(a) - peso(b)).slice(0, 5).map(cosa => ({ cosa, perche: peso(cosa) === 0 ? 'È già scaduta.' : peso(cosa) === 1 ? 'Ha un orario.' : 'Da fare oggi.' })) })
  }
  if (chiavi === 'riassunto,mail') {
    const m = [...testo.matchAll(/^- id (\S+) · da (.*?) · «(.*?)»/gm)]
    return r({ riassunto: `${m.length} mail da leggere.`, mail: m.map(([, id, da, ogg]) => ({ id, cosa: `${da} scrive di «${ogg}».`, serve: /newsletter|offerta|promo|noreply|no-reply/i.test(da + ogg) ? 'niente' : /\?|preventiv|appuntament|richiest/i.test(ogg) ? 'rispondere' : 'leggere' })) })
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
  return { kv, file, alpha: creaAlpha({ kv, file, ia: opz.ia ?? (process.env.ANTHROPIC_API_KEY ? iaVera : iaFinta), ora: opz.ora, pass: opz.pass, numeri: opz.numeri, collegamenti: opz.collegamenti?.(kv) ?? null, scarica: opz.scarica, tabelle: opz.tabelle, cifra: opz.cifra ?? 'prova' }) }
}
