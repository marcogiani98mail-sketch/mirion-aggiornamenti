// La scheda «Adesso»: la prima pagina della Mirion nuova, come il banner «Adesso» della Mirion di oggi (scrivania.js).
// In cima la cosa da fare adesso: prima le scadute, poi quelle di oggi, poi le altre con la data, poi quelle senza. «Fatta» la
// spunta nel Cervello (lo stesso indirizzo del Banco di lavoro, che cambia solo quella riga); «Passa alla prossima» la salta
// finché la Mirion resta aperta, «Torna alla precedente» riporta l'ultima saltata. Sotto, la giornata (le cose e gli impegni di
// oggi) e i prossimi 7 giorni, dal Calendario. Legge e spunta soltanto: le cose da fare nuove non nascono mai da sola.
import { chiedi, el, ic, titolo, carta, vuoto } from './comune.js'
import { gestiCasella, chiLaFa } from './gesti.js'

const due = n => String(n).padStart(2, '0')
const iso = d => `${d.getFullYear()}-${due(d.getMonth() + 1)}-${due(d.getDate())}`
const daIso = s => new Date(s + 'T12:00:00')
const piu = (s, n) => { const d = daIso(s); d.setDate(d.getDate() + n); return iso(d) }
const breve = s => daIso(s).toLocaleDateString('it-IT', { weekday: 'short', day: 'numeric', month: 'short' })
const lungo = s => daIso(s).toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long' })
const maiuscola = s => s.charAt(0).toUpperCase() + s.slice(1)
const giorniFa = (da, a) => Math.round((daIso(a) - daIso(da)) / 86400000)
const senzaOra = t => String(t).replace(/\s*⏰\s*\d{1,2}[:.]\d{2}/u, '').trim() // l'ora si vede già a sinistra
const TIPI = { casella: 'Da fare', nota: 'Appuntamento', google: 'Google' }

// la coda di «Adesso»: le saltate restano saltate finché la Mirion è aperta (come nella Mirion di oggi)
const saltate = []
const chiave = k => `${k.nota}#${k.riga}#${k.esatta}`

export function coda (dati) {
  // le tue o di nessuno: quelle prese da un altro le fa lui
  const mie = k => !k.chi || k.chi === dati.io
  dati = { ...dati, scadute: dati.scadute.filter(mie), oggi: dati.oggi.filter(mie), daFare: dati.daFare.filter(mie) }
  const conData = dati.daFare.filter(k => k.data), senza = dati.daFare.filter(k => !k.data)
  const viste = new Set()
  const una = k => { const c = `${k.data ?? ''}|${String(k.testo).toLowerCase()}`; if (viste.has(c)) return false; viste.add(c); return true } // la stessa cosa in due note: una volta sola
  return [
    ...dati.scadute.map(k => ({ ...k, perche: 'scaduta' })),
    ...dati.oggi.map(k => ({ ...k, perche: 'oggi' })),
    ...conData.map(k => ({ ...k, perche: 'data' })),
    ...senza.map(k => ({ ...k, perche: 'senza' }))
  ].filter(una)
}

function etichettaDi (k, oggi) {
  if (k.perche === 'scaduta') { const n = giorniFa(k.data, oggi); return ['male', n === 1 ? 'Scaduta ieri' : `Scaduta da ${n} giorni`] }
  if (k.perche === 'oggi') return ['attesa', 'Per oggi']
  if (k.perche === 'data') return ['', giorniFa(oggi, k.data) === 1 ? 'Per domani' : `Per ${breve(k.data)}`]
  return ['', 'Senza data']
}

export async function apri (main) {
  const ora = new Date()
  const saluto = ora.getHours() < 13 ? 'Buongiorno' : ora.getHours() < 18 ? 'Buon pomeriggio' : 'Buonasera'
  titolo(main, 'Adesso', 'adesso', `${saluto}. ${maiuscola(lungo(iso(ora)))}: la cosa da fare adesso, la giornata e i prossimi giorni, presi dalle note del Cervello. Qui si spunta e basta: le cose nuove nascono solo quando le chiedi.`)
  const esito = el('p', { class: 'avviso', role: 'status', 'aria-live': 'polite' })
  const principale = el('article', { class: 'carta adesso-principale' }, vuoto('Carico…'))
  const giornata = el('div', { class: 'adesso-giornata' })
  const prossimi = el('div', { class: 'adesso-prossimi' })
  main.append(el('div', { class: 'adesso' }, principale, esito, el('div', { class: 'adesso-sotto' }, giornata, prossimi)))

  let dati
  async function carica () {
    try { dati = await chiedi('/api/lavoro') } catch (e) { principale.replaceChildren(el('h2', {}, ic('adesso'), 'Adesso'), vuoto(e.message)); return false }
    disegna()
    return true
  }

  function disegna (entra = false) {
    const tutte = coda(dati)
    const via = new Set(saltate)
    let restano = tutte.filter(k => !via.has(chiave(k)))
    if (!restano.length && tutte.length) { saltate.length = 0; restano = tutte } // saltate tutte: si ricomincia dalla prima
    const k = restano[0]
    const conta = (id, nome, tono) => el('a', { class: 'adesso-conta ' + tono, href: '#lavoro' }, el('b', {}, String(dati[id].length)), el('span', {}, nome))
    const numeri = el('div', { class: 'adesso-numeri' }, conta('scadute', 'scadute', dati.scadute.length ? 'male' : ''), conta('oggi', 'per oggi', dati.oggi.length ? 'attesa' : ''), conta('daFare', 'da fare', ''))
    const testa = el('div', { class: 'adesso-testa' }, el('span', { class: 'sopra' }, ic('adesso'), 'Adesso'), numeri)
    if (!k) {
      principale.replaceChildren(testa, el('p', { class: 'adesso-cosa' }, 'Niente da fare adesso.'), el('p', { class: 'riga-carta' }, 'Nessuna casella aperta nel Cervello. Le cose nuove si scrivono dal Banco di lavoro.'))
      return
    }
    const [tono, testo] = etichettaDi(k, dati.giorno)
    const fatta = el('button', { class: 'tasto', type: 'button' }, ic('spunta'), 'Fatta')
    const prossima = el('button', { class: 'tasto quieto', type: 'button', disabled: restano.length < 2 ? '' : null }, 'Passa alla prossima', ic('avanti'))
    const indietro = el('button', { class: 'tasto quieto', type: 'button', disabled: saltate.length ? null : '' }, ic('indietro'), 'Torna alla precedente')
    const cosa = el('p', { class: 'adesso-cosa' + (entra ? ' entra' : '') }, k.testo)
    const chi = chiLaFa(k, dati.io)
    const dopo = async (msg, tono, ricarica) => {
      if (ricarica && !(await carica())) return
      esito.className = 'avviso ' + tono; esito.textContent = msg
    }
    principale.replaceChildren(testa,
      el('div', { class: 'adesso-dove' }, el('span', { class: 'etichetta ' + tono }, testo), chi ? el('span', { class: 'etichetta ' + chi[0] }, chi[1]) : null, el('span', { class: 'dove', title: `${k.nota}, riga ${k.riga}` }, k.titoloNota)),
      cosa,
      el('div', { class: 'tasti' }, fatta, prossima, indietro),
      el('div', { class: 'tasti adesso-gesti' }, gestiCasella(k, dati.io, dopo)),
      el('p', { class: 'riga-carta' }, restano.length === 1 ? 'È l\'ultima in fila.' : `Dopo questa, altre ${restano.length - 1} in fila.`))
    prossima.onclick = () => { saltate.push(chiave(k)); esito.textContent = ''; disegna(true) }
    indietro.onclick = () => { saltate.pop(); esito.textContent = ''; disegna(true) }
    fatta.onclick = async () => {
      fatta.disabled = true
      try {
        await chiedi('/api/lavoro/spunta', { nota: k.nota, riga: k.riga, esatta: k.esatta, fatta: true })
        if (await carica()) { esito.className = 'avviso bene'; esito.textContent = `Fatta: «${k.testo}», in «${k.titoloNota}».`; disegnaCalendario() }
      } catch (e) { esito.className = 'avviso male'; esito.textContent = e.message; fatta.disabled = false }
    }
  }

  // la giornata e i prossimi 7 giorni: dal Calendario (caselle con la data, appuntamenti delle note, Google se collegato)
  async function disegnaCalendario () {
    const oggi = dati?.giorno ?? iso(new Date())
    let cal
    try { cal = await chiedi(`/api/calendario?da=${oggi}&a=${piu(oggi, 7)}`) } catch (e) {
      giornata.replaceChildren(carta('La giornata', vuoto(e.message))); prossimi.replaceChildren(); return
    }
    // una riga del calendario: a sinistra l'ora, o la casella da spuntare, o l'icona dell'appuntamento; sotto il nome della nota
    const voce = v => {
      const copie = v.copie ?? []
      const sotto = [v.tipo === 'casella' ? v.titoloNota : TIPI[v.tipo], copie.length ? `anche in ${copie.length === 1 ? `«${copie[0].titoloNota}»` : `altre ${copie.length} note`}` : null, v.luogo].filter(Boolean).join(' · ')
      let segno
      if (v.tipo === 'casella' && !v.fatta && v.riga) {
        segno = el('button', { class: 'adesso-spunta', type: 'button', title: 'Segna come fatta', 'aria-label': `Segna come fatta: ${v.testo}` }, ic('spunta'))
        segno.onclick = async () => {
          segno.disabled = true
          try {
            for (const k of [v, ...copie]) await chiedi('/api/lavoro/spunta', { nota: k.nota, riga: k.riga, esatta: k.esatta, fatta: true })
            esito.className = 'avviso bene'; esito.textContent = `Fatta: «${v.testo}».`
            await carica(); await disegnaCalendario()
          } catch (e) { esito.className = 'avviso male'; esito.textContent = e.message; segno.disabled = false }
        }
      } else segno = el('span', { class: 'adesso-segno', 'aria-hidden': 'true' }, ic(v.tipo === 'google' ? 'calendario' : v.tipo === 'nota' ? 'agenda' : 'spunta'))
      return el('li', { class: 'adesso-voce' + (v.fatta ? ' fatta' : '') },
        segno,
        el('div', { class: 'casella-testo' },
          el('span', { class: 'adesso-riga' }, v.ora ? el('b', { class: 'ora' }, v.ora) : null, el('span', {}, senzaOra(v.testo))),
          el('span', { class: 'adesso-etichette' }, v.insieme ? el('span', { class: 'etichetta attesa' }, ic('persone'), 'Insieme') : null, v.chi ? el('span', { class: 'etichetta' }, v.chi) : null, sotto ? el('span', { class: 'dove' }, sotto) : null)))
    }
    const diOggi = cal.voci.filter(v => v.giorno === oggi)
    giornata.replaceChildren(carta('La giornata',
      diOggi.length ? el('ul', { class: 'adesso-voci' }, diOggi.map(voce)) : vuoto('Niente segnato per oggi.'),
      cal.google?.stato === 'collegato' ? '' : el('p', { class: 'riga-carta' }, cal.google?.motivo ?? '')))
    const dopo = cal.voci.filter(v => v.giorno > oggi && !v.fatta)
    const perGiorno = new Map()
    for (const v of dopo) { if (!perGiorno.has(v.giorno)) perGiorno.set(v.giorno, []); perGiorno.get(v.giorno).push(v) }
    prossimi.replaceChildren(carta('I prossimi 7 giorni',
      perGiorno.size
        ? el('div', { class: 'adesso-giorni' }, [...perGiorno].map(([g, vv]) => el('section', { class: 'adesso-giorno' }, el('h3', {}, maiuscola(breve(g))), el('ul', { class: 'adesso-voci' }, vv.map(voce)))))
        : vuoto('Niente segnato nei prossimi 7 giorni.'),
      el('div', { class: 'tasti' }, el('a', { href: '#calendario' }, ic('calendario'), 'Apri il calendario'))))
  }

  await carica()
  await disegnaCalendario()
}
