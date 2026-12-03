// I gesti di una casella aperta, uguali in «Adesso» e nel Banco di lavoro (come nella Mirion di oggi):
//   «La prendo io» scrive il proprio segno nella riga, «Lasciala» lo toglie (le regole del Cervello: una persona alla volta; con
//   «insieme» non si prende); «Fallo con Claude» apre l'app di Claude per il computer sul Cervello con la cosa da fare già scritta
//   (e la copia negli appunti, per sicurezza). Il server ricontrolla che la riga sia ancora quella vista.
import { chiedi, el, ic } from './comune.js'

// chi la fa, in parole: null se non la fa nessuno
export function chiLaFa (k, io) {
  if (k.insieme) return ['attesa', 'Insieme']
  if (!k.chi) return null
  return k.chi === io ? ['bene', 'La fai tu'] : ['', `La fa ${k.chi.charAt(0).toUpperCase() + k.chi.slice(1)}`]
}

// i tasti; dopo(messaggio, tono) ridisegna e scrive l'esito
export function gestiCasella (k, io, dopo, { piccoli = false } = {}) {
  if (k.fatta) return []
  const classe = 'tasto quieto' + (piccoli ? ' piccolo' : '')
  const out = []
  const claude = el('button', { class: classe, type: 'button', title: 'Apre l\'app di Claude sul Cervello con questa cosa da fare' }, ic('ia'), 'Fallo con Claude')
  claude.onclick = async () => {
    claude.disabled = true
    try {
      const r = await chiedi('/api/lavoro/fallo', { nota: k.nota, riga: k.riga, esatta: k.esatta })
      try { await navigator.clipboard.writeText(r.testo) } catch { /* senza appunti: va bene lo stesso */ }
      dopo('Apro Claude sul Cervello con questa cosa da fare (la richiesta è anche negli appunti).', 'bene', false)
    } catch (e) { dopo(e.message, 'male', false) }
    claude.disabled = false
  }
  out.push(claude)
  if (!k.insieme && (!k.chi || k.chi === io)) {
    const mia = Boolean(io) && k.chi === io
    const prendi = el('button', { class: classe, type: 'button' }, ic(mia ? 'indietro' : 'persone'), mia ? 'Lasciala' : 'La prendo io')
    prendi.onclick = async () => {
      prendi.disabled = true
      try {
        await chiedi('/api/lavoro/prendi', { nota: k.nota, riga: k.riga, esatta: k.esatta, prendi: !mia })
        dopo(mia ? `Lasciata: «${k.testo}». Ora la può prendere chiunque.` : `Presa: «${k.testo}». Gli altri la vedono presa da te.`, 'bene', true)
      } catch (e) { dopo(e.message, 'male', false); prendi.disabled = false }
    }
    out.push(prendi)
  }
  return out
}
