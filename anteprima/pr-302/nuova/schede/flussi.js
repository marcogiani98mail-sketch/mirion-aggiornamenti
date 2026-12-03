// La scheda «Flussi»: quello che Claude Code tiene nel Cervello, in sola lettura (nuova/server/flussi.mjs).
//   - I piani: uno per carta, il più recente per primo, con i passi e il loro stato (da fare, in corso, fatto, fermo), l'esito,
//     l'ora, i sotto passi e la cronologia. Un file rotto compare con il suo errore, al suo posto.
//   - La mappa: le corsie una sotto l'altra, con i nodi e il loro stato; un nodo si apre e dice dove sta, cosa c'è da sapere e con
//     chi è collegato. In cima il primo passo da fare, in fondo le domande aperte e la cronaca.
import { chiedi, el, ic, titolo, vuoto, riga, avviso } from './comune.js'

const TONO_PASSO = { fatto: 'bene', 'in corso': 'attesa', fermo: 'male', 'da fare': '' }
const STATO_NODO = { ok: ['funziona', 'bene'], attenzione: ['attenzione', 'attesa'], rotto: ['rotto', 'male'], daconfermare: ['da confermare', ''] }
const quando = iso => (iso ? new Date(iso).toLocaleString('it-IT', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '')

let vista = ''

// una lavagna .canvas di Obsidian: le carte in ordine di lettura, con il colore, il gruppo e dove portano le frecce.
// Una carta che porta a un'altra lavagna (le Sottolavagne) la apre qui sotto, al suo posto.
const PRIME = 8
function cartaLavagna (l, vai) {
  const c = el('article', { class: 'carta lavagna-piano' + (l.errore ? ' rotto' : ''), id: 'lavagna-' + encodeURIComponent(l.file) })
  c.append(el('h2', {}, ic('lavagne'), el('span', { class: 'piano-titolo' }, l.titolo), el('span', { class: 'quanti' }, quando(l.modificato))),
    el('p', { class: 'dove' }, l.cartella || 'nella cartella principale del Cervello'))
  if (l.errore) { c.append(el('p', { class: 'errore' }, l.errore)); return c }
  const nomeDi = new Map(l.carte.map(x => [x.id, x.titolo]))
  if (l.gruppi.length) c.append(el('div', { class: 'prodotti-di' }, l.gruppi.map(g => el('span', { class: 'etichetta' }, g))))
  if (!l.carte.length) { c.append(vuoto('La lavagna è vuota.')); return c }
  const lista = el('ol', { class: 'carte-lavagna' })
  const voce = x => el('li', { class: 'carta-lavagna', 'data-colore': x.colore || null, style: x.colore?.startsWith('#') ? `--colore-carta:${x.colore}` : null },
    el('span', { class: 'punto-carta', 'aria-hidden': 'true' }),
    el('div', { class: 'casella-testo' },
      el('b', {}, x.titolo),
      x.resto ? el('span', { class: 'dove' }, x.resto) : null,
      el('span', { class: 'carta-lavagna-sotto' },
        x.gruppo ? el('span', { class: 'etichetta' }, x.gruppo) : null,
        x.verso.length ? el('span', { class: 'dove' }, '→ ' + x.verso.map(v => (v.come ? `${v.come}: ` : '') + (nomeDi.get(v.a) ?? '')).join(' · ')) : null,
        x.lavagna ? (() => { const b = el('button', { class: 'tasto piccolo quieto', type: 'button' }, ic('lavagne'), 'Apri la lavagna'); b.onclick = () => vai(x.lavagna); return b })() : null,
        x.url ? el('a', { href: x.url, target: '_blank', rel: 'noopener noreferrer', class: 'tasto piccolo quieto' }, ic('avanti'), 'Apri il link') : null)))
  lista.append(...l.carte.slice(0, PRIME).map(voce))
  c.append(el('p', { class: 'dove' }, `${l.carte.length} ${l.carte.length === 1 ? 'carta' : 'carte'} · ${l.fili} ${l.fili === 1 ? 'freccia' : 'frecce'}`), lista)
  if (l.carte.length > PRIME) {
    const tutte = el('button', { class: 'tasto quieto', type: 'button' }, ic('giu'), `Mostra tutte le ${l.carte.length} carte`)
    tutte.onclick = () => { lista.append(...l.carte.slice(PRIME).map(voce)); tutte.remove() }
    c.append(el('div', { class: 'tasti' }, tutte))
  }
  return c
}

function disegnaLavagne (box, lavagne) {
  if (!lavagne.length) { box.replaceChildren(vuoto('Nel Cervello non ci sono lavagne di Obsidian (file .canvas).')); return }
  const vai = file => {
    const dove = document.getElementById('lavagna-' + encodeURIComponent(file))
    if (!dove) return
    dove.scrollIntoView({ behavior: 'smooth', block: 'start' })
    dove.classList.remove('evidenzia'); void dove.offsetWidth; dove.classList.add('evidenzia')
  }
  const principali = lavagne.filter(l => !l.sotto), sotto = lavagne.filter(l => l.sotto)
  box.replaceChildren(
    riga(`${lavagne.length} ${lavagne.length === 1 ? 'lavagna' : 'lavagne'} nel Cervello: si leggono soltanto, si cambiano in Obsidian.`),
    principali.length ? el('div', { class: 'piani' }, principali.map(l => cartaLavagna(l, vai))) : '',
    sotto.length ? el('h2', { class: 'sopra-griglia' }, `Sottolavagne (${sotto.length})`) : '',
    sotto.length ? el('div', { class: 'piani' }, sotto.map(l => cartaLavagna(l, vai))) : '')
}

function listaPassi (passi) {
  return el('ol', { class: 'passi' }, passi.map(p => el('li', { class: 'passo', 'data-stato': p.stato },
    el('div', { class: 'passo-testa' },
      el('span', { class: 'punto-passo', 'aria-hidden': 'true' }),
      el('b', {}, p.titolo),
      el('span', { class: 'etichetta ' + TONO_PASSO[p.stato] }, p.stato),
      p.ora ? el('span', { class: 'dove' }, p.ora) : null),
    p.esito ? el('p', { class: 'passo-esito' }, p.esito) : null,
    p.file.length ? el('p', { class: 'dove' }, 'File: ' + p.file.slice(0, 6).join(', ') + (p.file.length > 6 ? ` e altri ${p.file.length - 6}` : '')) : null,
    p.passi.length ? listaPassi(p.passi) : null)))
}

function cartaPiano (p) {
  const c = el('article', { class: 'carta piano' + (p.errore ? ' rotto' : '') })
  c.append(el('h2', {}, ic('flussi'), el('span', { class: 'piano-titolo' }, p.titolo), el('span', { class: 'quanti' }, quando(p.modificato))))
  if (p.errore) {
    c.append(el('p', { class: 'errore' }, p.errore), el('p', { class: 'dove' }, p.file))
    return c
  }
  if (p.richiesta) c.append(riga(p.richiesta))
  const { totali, fatti, inCorso, fermi } = p.conti
  const parti = [`${fatti} fatti su ${totali}`, inCorso ? `${inCorso} in corso` : '', fermi ? `${fermi} fermi` : ''].filter(Boolean).join(' · ')
  c.append(el('div', { class: 'barra', role: 'img', 'aria-label': parti }, el('span', { style: `width:${totali ? Math.round(fatti / totali * 100) : 0}%` })), el('p', { class: 'dove' }, parti))
  c.append(p.passi.length ? listaPassi(p.passi) : vuoto('Ancora nessun passo.'))
  if (p.cronologia.length) {
    c.append(el('details', { class: 'cronologia' }, el('summary', {}, `Cronologia (${p.cronologia.length})`),
      el('ul', { class: 'eventi' }, p.cronologia.slice().reverse().map(x => el('li', {}, el('b', {}, x.ora || ''), ' ', x.testo)))))
  }
  return c
}

function disegnaMappa (box, { mappa, errore }) {
  if (errore) { box.replaceChildren(el('p', { class: 'errore' }, errore)); return }
  if (!mappa) { box.replaceChildren(vuoto('Nel Cervello non c\'è ancora una mappa (_Sistema/mappa/mappa.json).')); return }
  const nomeDi = new Map(mappa.nodi.map(n => [n.id, n.nome]))
  const pezzi = []
  pezzi.push(riga(`Aggiornata: ${mappa.aggiornato || 'non si sa'} · ${mappa.nodi.length} nodi in ${mappa.corsie.length} corsie · ${mappa.fili.length} collegamenti${mappa.scartati ? ` · ${mappa.scartati} nodi senza corsia lasciati fuori` : ''}`))
  if (mappa.primo) pezzi.push(el('div', { class: 'nota primo' }, el('b', {}, `${nomeDi.get(mappa.primo.nodo)}: `), mappa.primo.testo))
  for (const corsia of mappa.corsie) {
    const nodi = mappa.nodi.filter(n => n.corsia === corsia.id)
    pezzi.push(el('section', { class: 'corsia' },
      el('div', { class: 'corsia-testa' }, el('h2', {}, corsia.nome, el('span', { class: 'quanti' }, String(nodi.length))), corsia.sotto ? el('p', { class: 'dove' }, corsia.sotto) : null),
      nodi.length ? el('div', { class: 'nodi' }, nodi.map(n => {
        const [stato, tono] = STATO_NODO[n.stato]
        const escono = mappa.fili.filter(f => f[0] === n.id).map(f => `${f[2] || 'porta a'} ${nomeDi.get(f[1])}`)
        const entrano = mappa.fili.filter(f => f[1] === n.id).map(f => `${nomeDi.get(f[0])}: ${f[2] || 'collegato'}`)
        const domande = mappa.domande.filter(d => d.nodo === n.id)
        return el('details', { class: 'nodo', 'data-stato': n.stato },
          el('summary', {},
            el('span', { class: 'punto ' + (n.stato === 'ok' ? 'acceso' : n.stato === 'rotto' ? 'male' : n.stato === 'attenzione' ? 'attesa' : ''), 'aria-hidden': 'true' }),
            el('span', { class: 'nodo-nome' }, n.nome),
            el('span', { class: 'etichetta ' + tono }, stato)),
          n.breve ? el('p', { class: 'nodo-breve' }, n.breve) : null,
          el('dl', { class: 'est-dati' },
            n.tipo ? [el('dt', {}, 'Tipo'), el('dd', {}, mappa.tipi[n.tipo] || n.tipo)] : null,
            n.dove ? [el('dt', {}, 'Dove'), el('dd', {}, n.dove)] : null,
            n.dettagli.length ? [el('dt', {}, 'Da sapere'), el('dd', {}, n.dettagli.join(' · '))] : null,
            escono.length ? [el('dt', {}, 'Verso'), el('dd', {}, escono.join(' · '))] : null,
            entrano.length ? [el('dt', {}, 'Da'), el('dd', {}, entrano.join(' · '))] : null,
            n.prova ? [el('dt', {}, 'Come si prova'), el('dd', {}, n.prova)] : null,
            domande.length ? [el('dt', {}, 'Domanda aperta'), el('dd', {}, domande.map(d => d.testo).join(' · '))] : null))
      })) : vuoto('Nessun nodo.')))
  }
  if (mappa.domande.length) pezzi.push(el('article', { class: 'carta' }, el('h2', {}, 'Domande aperte'), el('ul', { class: 'eventi' }, mappa.domande.map(d => el('li', {}, el('b', {}, nomeDi.get(d.nodo) + ': '), d.testo)))))
  if (mappa.cronaca.length) pezzi.push(el('article', { class: 'carta' }, el('h2', {}, 'Cronaca'), el('ul', { class: 'eventi' }, mappa.cronaca.slice().reverse().map(c => el('li', {}, el('b', {}, c.quando + ' '), c.cosa)))))
  box.replaceChildren(...pezzi)
}

export async function apri (main) {
  titolo(main, 'Flussi', 'flussi', 'Le lavagne di Obsidian del Cervello, i piani a passi di Claude Code e la mappa del sistema. Qui si leggono soltanto.')
  const scelta = el('div', { class: 'chips', role: 'group', 'aria-label': 'Cosa vedere' })
  const box = el('div', { class: 'flussi' }, vuoto('Carico…'))
  main.append(scelta, box)

  let dati = null
  const mostra = async () => {
    box.replaceChildren(vuoto('Carico…'))
    try {
      if (vista !== 'mappa' && !dati) dati = await chiedi('/api/flussi')
      if (!vista) vista = dati.lavagne?.length || !dati.piani.length ? 'lavagne' : 'piani' // si parte da quello che c'è
      scelta.replaceChildren(...[['lavagne', 'Le lavagne', dati?.lavagne?.length], ['piani', 'I piani', dati?.piani.length], ['mappa', 'La mappa']].map(([id, nome, quanti]) => {
        const b = el('button', { class: 'chip', type: 'button', 'aria-pressed': String(vista === id) }, nome, quanti != null ? el('span', { class: 'conta' }, String(quanti)) : null)
        b.onclick = () => { vista = id; mostra() }
        return b
      }))
      if (vista === 'mappa') return disegnaMappa(box, await chiedi('/api/flussi/mappa'))
      if (vista === 'lavagne') return disegnaLavagne(box, dati.lavagne ?? [])
      const { piani } = dati
      const rotti = piani.filter(p => p.errore).length
      box.replaceChildren(
        rotti ? avviso(`${rotti === 1 ? 'Un file' : `${rotti} file`} di piano non si ${rotti === 1 ? 'legge' : 'leggono'}: ${rotti === 1 ? 'resta' : 'restano'} al ${rotti === 1 ? 'suo' : 'loro'} posto con l'errore.`) : '',
        piani.length ? el('div', { class: 'piani' }, piani.map(cartaPiano)) : vuoto('Claude Code non ha ancora scritto piani a passi (_Sistema/stato/lavagna-*.json). Le lavagne di Obsidian sono in «Le lavagne».'))
    } catch (e) { box.replaceChildren(vuoto(e.message)) }
  }
  await mostra()
}
