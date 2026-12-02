// La scheda «Estensioni»: Bank, Mail, Social e le altre del kit. Partono tutte spente e si accendono mano a mano che servono, così
// la Mirion resta pulita. Ognuna funziona a mano, senza IA; le API sono un di più. L'interruttore lo vede solo il proprietario e
// lo stato si salva nel server nuovo (nuova/server/estensioni.mjs). Accesa, un'estensione che ha già la sua scheda (Mirion Bank,
// Mirion Mail: schede/accese.js) la fa comparire fra le schede; le altre dicono che arrivano nella Mirion nuova, una per volta.
import { chiedi, el, ic, titolo, vuoto, riga, avviso } from './comune.js'
import { haScheda, EVENTO_ESTENSIONI } from './accese.js'

const maiuscola = t => (t ? t[0].toUpperCase() + t.slice(1) : '')
const elenco = (voci, max = 6) => (voci.length > max ? voci.slice(0, max).join(', ') + ` e altre ${voci.length - max}` : voci.join(', '))

export async function apri (main) {
  titolo(main, 'Estensioni', 'estensioni', 'Bank, Mail, Social e le altre: partono tutte spente e si accendono mano a mano che servono. Ognuna funziona a mano, senza IA; le API sono un di più.')
  const conto = riga('')
  const sopra = el('div', {}, conto)
  const g = el('div', { class: 'griglia est-griglia' }, vuoto('Carico…'))
  main.append(sopra, g)

  let dati
  try { dati = await chiedi('/api/estensioni') } catch (e) { g.replaceChildren(vuoto(e.message)); return }
  const { puo, chi } = dati
  const accese = new Map(dati.estensioni.map(d => [d.id, d.accesa]))
  const contaAccese = () => {
    const n = [...accese.values()].filter(Boolean).length
    conto.textContent = `${n} accese su ${accese.size}${n ? '' : ': la Mirion resta pulita'}`
  }
  if (!puo) sopra.append(avviso(`Stai guardando come ${chi.nome}. Le estensioni le accende e le spegne solo il proprietario: tu vedi la lista e basta.`))

  g.replaceChildren(...dati.estensioni.map(d => {
    const stato = el('span', { class: 'est-stato' })
    const arrivo = haScheda(d.id)
      ? el('p', { class: 'est-arrivo' }, el('a', { href: '#' + d.id }, ic('freccia'), 'Apri la scheda ' + d.nome))
      : el('p', { class: 'est-arrivo' }, ic('apri'), 'In arrivo nella Mirion nuova')
    const errore = el('p', { class: 'errore', role: 'alert' })
    const tasto = puo ? el('button', { type: 'button', class: 'est-interruttore', role: 'switch', 'data-estensione': d.id }, el('i')) : null
    const c = el('article', { class: 'carta est-carta' },
      el('h2', {}, el('span', { class: 'est-nome' }, d.nome), stato, tasto),
      riga(maiuscola(d.cosa)),
      el('dl', { class: 'est-dati' },
        el('dt', {}, 'A mano, senza IA'), el('dd', {}, elenco(d.pagine)),
        el('dt', {}, 'API che può usare'), el('dd', {}, d.api.length ? elenco(d.api, 4) + ' (facoltative)' : 'Nessuna: si fa tutto a mano'),
        d.carteIA.length ? el('dt', {}, 'In più con Claude') : null, d.carteIA.length ? el('dd', {}, elenco(d.carteIA, 3) + ' (facoltativo)') : null),
      arrivo, errore)
    const mostra = () => {
      const si = accese.get(d.id)
      c.classList.toggle('accesa', si)
      stato.textContent = si ? 'accesa' : 'spenta'
      arrivo.hidden = !si
      if (tasto) { tasto.setAttribute('aria-checked', String(si)); tasto.setAttribute('aria-label', (si ? 'Spegni ' : 'Accendi ') + d.nome); tasto.title = si ? 'Spegni' : 'Accendi' }
    }
    if (tasto) tasto.onclick = async () => {
      tasto.disabled = true; errore.textContent = ''
      try {
        const r = await chiedi('/api/estensioni', { id: d.id, accesa: !accese.get(d.id) })
        accese.set(d.id, r.accesa)
        document.dispatchEvent(new CustomEvent(EVENTO_ESTENSIONI, { detail: { id: d.id, accesa: r.accesa } }))
      } catch (e) { errore.textContent = e.message }
      tasto.disabled = false; mostra(); contaAccese()
    }
    mostra()
    return c
  }))
  contaAccese()
}
