// Il semaforo dei clienti B&B nella casella Alpha di Marco (3-12-2026: «guidarla il più possibile perché poi funzioni da sola»).
// Per ogni cliente B&B attivo, a colpo d'occhio: verde (va da solo), giallo (da tenere d'occhio), rosso (chiamalo). Così Marco sa chi
// chiamare senza entrare nel suo spazio: qui escono solo numeri e frasi, mai nomi degli ospiti, documenti, importi o testi.
// saluteBnb(dati, cliente, oggi) → { colore: 'verde'|'giallo'|'rosso', voci: [{ colore, testo }] } (si prova in alpha/prova/salute.prova.mjs).

const piu = (iso, n) => { const d = new Date(iso + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10) }
const giorniDa = (iso, oggi) => Math.floor((Date.parse(oggi + 'T12:00:00Z') - Date.parse(String(iso).slice(0, 10) + 'T12:00:00Z')) / 86400_000)
const plur = (n, uno, tanti) => `${n} ${n === 1 ? uno : tanti}`

export function saluteBnb (dati, cliente, oggi) {
  const voci = []
  const rosso = testo => voci.push({ colore: 'rosso', testo })
  const giallo = testo => voci.push({ colore: 'giallo', testo })
  const alloggi = dati?.raccolte?.alloggi ?? []
  const arrivi = (dati?.raccolte?.arrivi ?? []).filter(a => a?.arrivo && a?.partenza && a.tipo !== 'blocco' && a.stato !== 'cancellata')
  const avvio = dati?.bnb?.avvio

  // l'installazione
  if (avvio && !avvio.guidato && avvio.iniziato && giorniDa(avvio.iniziato, oggi) >= 2) giallo(avvio.passo ? `«Prima di cominciare» fermo al passo ${avvio.passo}` : '«Prima di cominciare» non ancora fatto')
  if (!alloggi.length) giallo('Nessun alloggio scritto')

  // i calendari
  const calendari = alloggi.flatMap(a => a.ical ?? [])
  const rotti = calendari.filter(c => c.errore).length
  if (rotti) rosso(`${plur(rotti, 'calendario non si legge', 'calendari non si leggono')}`)
  if (alloggi.length && !calendari.length) giallo('Nessun calendario collegato')
  const letto = dati?.bnb?.sincronizzato
  if (calendari.length && letto && giorniDa(letto, oggi) >= 3) giallo(`Calendari non letti da ${giorniDa(letto, oggi)} giorni`)
  const doppie = (dati?.bnb?.doppie ?? []).length
  if (doppie) rosso(plur(doppie, 'doppia prenotazione', 'doppie prenotazioni'))

  // le schedine: vanno caricate entro 24 ore dall'arrivo
  const ritardo = arrivi.filter(a => a.arrivo < piu(oggi, -1) && a.arrivo >= piu(oggi, -10) && a.schedina?.stato !== 'caricata').length
  if (ritardo) rosso(`${plur(ritardo, 'schedina', 'schedine')} in ritardo con la Questura`)
  const scade = arrivi.filter(a => a.arrivo === piu(oggi, -1) && a.schedina?.stato !== 'caricata').length
  if (scade) giallo(`${plur(scade, 'schedina scade', 'schedine scadono')} oggi`)
  const domani = arrivi.filter(a => a.arrivo >= oggi && a.arrivo <= piu(oggi, 1) && !a.ospiti?.length && !['pronta', 'caricata'].includes(a.schedina?.stato)).length
  if (domani) giallo(`${plur(domani, 'ospite arriva', 'ospiti arrivano')} entro domani senza dati`)

  // i messaggi del giorno prima rimasti fermi (un ospite arrivato senza istruzioni)
  const senza = arrivi.filter(a => a.arrivo < oggi && a.arrivo >= piu(oggi, -3) && !a.messaggi?.istruzioni).length
  if (senza) giallo(`${plur(senza, 'ospite arrivato', 'ospiti arrivati')} senza istruzioni segnate`)

  // se entra
  const fermo = cliente?.ultimo ? giorniDa(cliente.ultimo, oggi) : null
  if (fermo == null) giallo('Non è mai entrato')
  else if (fermo >= 10) rosso(`Non entra da ${fermo} giorni`)
  else if (fermo >= 4) giallo(`Non entra da ${fermo} giorni`)

  const colore = voci.some(v => v.colore === 'rosso') ? 'rosso' : voci.length ? 'giallo' : 'verde'
  if (!voci.length) voci.push({ colore: 'verde', testo: `Va da solo: ${plur(arrivi.filter(a => a.partenza >= oggi).length, 'prenotazione in arrivo', 'prenotazioni in arrivo')}` })
  return { colore, voci: voci.sort((p, q) => (p.colore === 'rosso' ? 0 : 1) - (q.colore === 'rosso' ? 0 : 1)) }
}
