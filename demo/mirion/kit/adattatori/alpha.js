// Il pannello di Mirion Alpha, ricavato dalla risposta di GET /admin/clienti (alpha/server/nucleo.js), quella che la casella
// «Alpha» di Mirion legge già. Alpha non si tocca: resta pulita (Marco, 29-11).
import { creaPannello } from '../pannello.js'

const DOLLARO_IN_EURO = 0.93 // stima per mostrare i costi di Haiku in euro; i consumi di Alpha sono in dollari

export function pannelloAlpha (admin, { versione = null, prova = 'https://marcogiani98mail-sketch.github.io/mirion-aggiornamenti/demo/alpha/' } = {}) {
  const clienti = admin?.clienti ?? []
  const quanti = s => clienti.filter(c => c.stato === s).length
  const dollari = clienti.reduce((t, c) => t + (c.uso?.costo ?? 0), 0)
  const eventi = []
  for (const c of clienti) {
    if (c.chiesto && c.stato === 'attesa') eventi.push({ quando: c.chiesto, tipo: 'richiesta', testo: `${c.nome} chiede di entrare` })
    if (c.approvato) eventi.push({ quando: c.approvato, tipo: 'accesso', testo: `${c.nome} approvato` })
    if ((c.uso?.richieste ?? 0) >= (c.limite ?? Infinity)) eventi.push({ quando: `${admin.mese}-01T00:00:00Z`, tipo: 'limite', testo: `${c.nome} ha finito le richieste IA del mese` })
  }
  return creaPannello({
    prodotto: 'alpha', nome: 'Mirion Alpha',
    stato: { acceso: Array.isArray(admin?.clienti), versione },
    persone: { attivi: quanti('attivo'), inAttesa: quanti('attesa'), inPausa: quanti('pausa'), invitati: quanti('invitato') },
    costi: { mese: admin?.mese ?? null, totale: Math.round(dollari * DOLLARO_IN_EURO * 100) / 100, voci: [{ nome: `IA (${admin?.modello ?? 'Haiku'})`, euro: Math.round(dollari * DOLLARO_IN_EURO * 100) / 100 }] },
    eventi, prova: { link: prova }
  })
}
