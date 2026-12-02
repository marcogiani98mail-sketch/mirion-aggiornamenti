// I pannelli di Mirion Fit e Mirion Trainer, ricavati dai numeri di Mirion Fit online (Supabase, la funzione «fit» del
// cervello: online/nucleo.mjs). La strada giusta è GET /api/pannello (solo numeri, solo il titolare, solo lettura); finché
// non è pubblicata, gli stessi numeri si ricavano da GET /api/trainer letto dal titolare (numeriDaTrainer), tenendo solo i conti.
// Dei clienti la regia vede solo quanti sono e quanto si muovono, mai i nomi né i dati: hanno dato il consenso al loro trainer.
import { creaPannello } from '../pannello.js'

const GIORNO = 86400_000
const vuoto = () => ({ entrati: 0, invitati: 0, bloccati: 0, attivi1: 0, attivi7: 0, attivi30: 0, tolti: null })
const intero = v => (Number.isInteger(v) && v >= 0 ? v : 0)

// La risposta di GET /api/trainer (titolare) nella forma di GET /api/pannello: i nomi delle persone si scartano subito.
export function numeriDaTrainer (r) {
  const conti = (n, persone) => ({
    entrati: intero(n?.clienti), invitati: intero(n?.invitati), bloccati: (persone ?? []).filter(p => p?.entrato && p?.bloccato).length,
    attivi1: intero(n?.attivi1), attivi7: intero(n?.attivi7), attivi30: intero(n?.attivi30), tolti: null
  })
  const titolare = conti(r?.io?.numeri, r?.io?.persone)
  const trainer = (Array.isArray(r?.trainer) ? r.trainer : []).map(t => ({
    id: String(t.id ?? ''), nome: String(t.nome ?? ''), creato: t.creato ?? null, visto: t.visto ?? null, firma: Boolean(t.firma),
    scade: t.scade ?? null, sospeso: t.sospeso ?? null, tolto: t.tolto ?? null, accessiApp: intero(t.accessiApp), clienti: conti(t, t.persone)
  }))
  const clienti = vuoto()
  for (const c of [titolare, ...trainer.filter(t => !t.tolto).map(t => t.clienti)]) for (const k of ['entrati', 'invitati', 'bloccati', 'attivi1', 'attivi7', 'attivi30']) clienti[k] += c[k]
  return { ora: r?.ora ?? null, club: r?.io?.nome ?? null, fitChiuso: r?.io?.fitChiuso ?? null, clienti, titolare: { clienti: titolare, accessiApp: intero(r?.io?.accessiApp) }, trainer }
}

// Mirion Fit (l'app dei clienti): attivi = entrati nell'app negli ultimi 7 giorni; in pausa = accesso fermato dal trainer.
// I costi non si conoscono da qui (Supabase gratuito finché si resta nei limiti): restano «—».
export function pannelloFit (p, { prova = 'https://marcogiani98mail-sketch.github.io/mirion-aggiornamenti/demo/' } = {}) {
  const c = p?.clienti ?? vuoto()
  const eventi = []
  if (p?.fitChiuso) eventi.push({ quando: p.fitChiuso, tipo: 'chiuso', testo: 'Mirion Fit è chiusa a tutti i clienti' })
  if (c.bloccati) eventi.push({ quando: p?.ora ?? new Date().toISOString(), tipo: 'pausa', testo: `${c.bloccati} ${c.bloccati === 1 ? 'cliente ha' : 'clienti hanno'} l'accesso in pausa` })
  if (c.invitati) eventi.push({ quando: p?.ora ?? new Date().toISOString(), tipo: 'inviti', testo: `${c.invitati} ${c.invitati === 1 ? 'invito non ancora aperto' : 'inviti non ancora aperti'}` })
  const pan = creaPannello({
    prodotto: 'fit', nome: 'Mirion Fit',
    stato: { acceso: !p?.fitChiuso },
    persone: { attivi: c.attivi7, inAttesa: null, inPausa: c.bloccati, invitati: c.invitati },
    eventi, prova: { link: prova }
  })
  pan.dettagli = { entrati: c.entrati, attivi1: c.attivi1, attivi7: c.attivi7, attivi30: c.attivi30 }
  return pan
}

// Mirion Trainer (l'app dei trainer): attivi = trainer non sospesi la cui Mirion si è vista negli ultimi 7 giorni; invitati =
// trainer con il posto ma mai visti. Negli eventi le licenze che scadono entro 30 giorni (o già scadute) e i sospesi.
export function pannelloTrainer (p, { ora = new Date(), prova = 'https://marcogiani98mail-sketch.github.io/mirion-aggiornamenti/demo/' } = {}) {
  const adesso = ora.getTime()
  const vivi = (p?.trainer ?? []).filter(t => !t.tolto)
  const attivi = vivi.filter(t => !t.sospeso && t.visto && adesso - Date.parse(t.visto) < 7 * GIORNO).length
  const eventi = []
  for (const t of vivi) {
    if (t.sospeso) eventi.push({ quando: t.sospeso, tipo: 'pausa', testo: `${t.nome} è sospeso` })
    if (t.scade) {
      const mancano = Math.ceil((Date.parse(t.scade) - adesso) / GIORNO)
      if (mancano < 0) eventi.push({ quando: t.scade, tipo: 'licenza', testo: `La licenza di ${t.nome} è scaduta` })
      else if (mancano <= 30) eventi.push({ quando: t.scade, tipo: 'licenza', testo: `La licenza di ${t.nome} scade fra ${mancano} giorni` })
    }
    if (t.visto) eventi.push({ quando: t.visto, tipo: 'visto', testo: `${t.nome}: ${t.clienti?.entrati ?? 0} clienti, ${t.clienti?.attivi7 ?? 0} attivi in settimana` })
  }
  const pan = creaPannello({
    prodotto: 'trainer', nome: 'Mirion Trainer',
    stato: { acceso: !p?.fitChiuso },
    persone: { attivi, inAttesa: null, inPausa: vivi.filter(t => t.sospeso).length, invitati: vivi.filter(t => !t.visto && !t.sospeso).length },
    eventi, prova: { link: prova }
  })
  pan.dettagli = { trainer: vivi.length, tolti: (p?.trainer ?? []).length - vivi.length }
  return pan
}
