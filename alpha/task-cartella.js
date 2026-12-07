// Le task dalla cartella (7-12-2026, Marco: «collega la cartella… con la cartella sulle task dovrebbero arrivare da sole le task»).
// Il titolare sceglie una cartella del computer (Chrome o Edge, permesso del browser, solo lettura): Mirion legge le note .md e .txt
// e ogni casella «- [ ] testo 📅 AAAA-MM-GG» diventa una task, con la scadenza se c'è. Quando nel file diventa «- [x]», la task
// risulta fatta anche in Mirion. I file non si riscrivono mai. I file restano sul computer: in Mirion vanno il testo della casella e il nome della nota (con la cartella).
// Una casella si riconosce dal file e dal testo (senza date e simboli): se cambia il testo, è una task nuova.

const MAX_FILE = 600, MAX_PROFONDITA = 5, MAX_BYTE = 400_000
const SALTA = new Set(['node_modules', '.git', '.obsidian', '.trash', 'Archivio', '9 Archivio'])

// una riga di casella: «- [ ] …», «* [x] …», anche rientrata
const CASELLA = /^\s*[-*+]\s+\[([ xX])\]\s+(.+?)\s*$/
export function leggiRiga (riga) {
  const m = CASELLA.exec(riga)
  if (!m) return null
  let testo = m[2]
  const data = /📅\s*(\d{4}-\d{2}-\d{2})/u.exec(testo)?.[1] ?? null
  const ora = /⏰\s*(\d{1,2}:\d{2})/u.exec(testo)?.[1] ?? null
  testo = testo.replace(/[📅⏰✅⏳🛫➕]\s*\S+/gu, '').replace(/\s{2,}/g, ' ').trim()
  if (!testo) return null
  return { testo: testo.slice(0, 200), scadenza: data, ora, fatta: m[1].toLowerCase() === 'x' }
}
export function leggiTesto (testo, file) {
  return String(testo).split(/\r?\n/).map(leggiRiga).filter(Boolean).map(c => ({ ...c, file, chiave: file + '::' + c.testo.toLowerCase() }))
}

// tutte le caselle della cartella (le sottocartelle comprese, con un tetto, saltando archivi e cartelle tecniche)
export async function leggiCartella (dir) {
  const trovate = []
  let file = 0
  const giro = async (h, percorso, livello) => {
    if (livello > MAX_PROFONDITA) return
    for await (const [nome, x] of h.entries()) {
      if (file >= MAX_FILE || nome.startsWith('.') || SALTA.has(nome)) continue
      const p = percorso ? percorso + '/' + nome : nome
      if (x.kind === 'directory') await giro(x, p, livello + 1)
      else if (/\.(md|txt)$/i.test(nome)) {
        file++
        const f = await x.getFile()
        if (f.size <= MAX_BYTE) trovate.push(...leggiTesto(await f.text(), p))
      }
    }
  }
  await giro(dir, '', 0)
  return { caselle: trovate, file }
}

// mette le caselle nelle task: le nuove aperte entrano, quelle spuntate nel file si segnano fatte; le altre task non si toccano
export function fondiCaselle (d, caselle, id, ora = new Date()) {
  d.task ??= []
  const perChiave = new Map(d.task.filter(t => t.origine).map(t => [t.origine, t]))
  let nuove = 0, fatte = 0, cambiate = 0
  for (const c of caselle) {
    const t = perChiave.get(c.chiave)
    if (t) {
      if (c.fatta && !t.fatta) { t.fatta = true; fatte++ }
      if (c.scadenza && t.scadenza !== c.scadenza) { t.scadenza = c.scadenza; cambiate++ }
    } else if (!c.fatta) {
      const n = { id: id(), titolo: c.testo, scadenza: c.scadenza, fatta: false, creata: ora.toISOString(), chi: null, origine: c.chiave, file: c.file }
      d.task.push(n); perChiave.set(c.chiave, n); nuove++
    }
  }
  return { nuove, fatte, cambiate }
}
