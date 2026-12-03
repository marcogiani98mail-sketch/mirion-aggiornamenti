// Le foto prima e dopo, e quelle dei guasti: rimpicciolite (lato lungo 1280 px, JPEG) e tenute nel telefono (IndexedDB),
// mai mandate da sole a nessuno. Le foto non devono ritrarre ospiti né documenti (vedi la nota sulla privacy in «Altro»).
const DB = 'mirion-pulizie', NEGOZIO = 'foto'
let db = null
function apri () {
  if (db) return db
  db = new Promise((ok, no) => {
    const r = indexedDB.open(DB, 1)
    r.onupgradeneeded = () => r.result.createObjectStore(NEGOZIO)
    r.onsuccess = () => ok(r.result)
    r.onerror = () => no(r.error)
  })
  return db
}
async function negozio (modo) { return (await apri()).transaction(NEGOZIO, modo).objectStore(NEGOZIO) }
const attendi = r => new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error) })

export async function rimpicciolisci (file, lato = 1280) {
  const img = await createImageBitmap(file)
  const k = Math.min(1, lato / Math.max(img.width, img.height))
  const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k)
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
  return new Promise(ok => c.toBlob(ok, 'image/jpeg', 0.72))
}
export async function salvaFoto (file) {
  const blob = await rimpicciolisci(file)
  const id = 'f' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
  await attendi((await negozio('readwrite')).put(blob, id))
  return id
}
export async function leggiFoto (id) { try { return await attendi((await negozio('readonly')).get(id)) } catch { return null } }
export async function mettiFoto (id, blob) { await attendi((await negozio('readwrite')).put(blob, id)) }
export async function togliFoto (id) { try { await attendi((await negozio('readwrite')).delete(id)) } catch {} }
export async function tutteLeFoto () {
  const s = await negozio('readonly')
  const [chiavi, valori] = await Promise.all([attendi(s.getAllKeys()), attendi(s.getAll())])
  return chiavi.map((k, i) => [k, valori[i]])
}
