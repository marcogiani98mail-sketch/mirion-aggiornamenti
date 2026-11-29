// I tasti con tendina nella barra in alto, prima di «Aggiornami» (Marco, 29-11: «le notifiche le sposti qui»): un'icona con il numero di quello che aspetta; un clic apre la tendina con la card di sempre, un altro
// clic, un clic fuori o Esc la chiude. Le card escono dalla scrivania (scrivania.js) e restano fra le card di Mirion Task.
import { el, api } from './base.js'
import { ic } from './icone.js'

function tastoTendina ({ icona, nome, classe, conta, contenuto, aSinistra = false, ogni = 60_000, intera = false }) {
  const numero = el('span', { class: 'campanella-numero', hidden: true })
  const b = el('button', { type: 'button', class: 'scrivania-libreria campanella ' + classe, title: nome, 'aria-label': nome, 'aria-expanded': 'false', 'aria-haspopup': 'dialog' }, ic(icona), numero)
  let tendina = null
  const aggiorna = async () => {
    try { const n = await conta(); numero.textContent = n > 99 ? '99+' : String(n); numero.hidden = !n; b.title = n ? `${nome}: ${n}` : nome } catch { }
  }
  const chiudi = () => { tendina?.remove(); tendina = null; b.setAttribute('aria-expanded', 'false'); aggiorna() }
  const apri = async () => {
    for (const altra of document.querySelectorAll('.campanella-tendina')) altra.remove() // una tendina alla volta
    const r = b.getBoundingClientRect()
    // a tutta pagina (Marco, 29-11: «quando schiaccio un bottone aprimi in tutta la pagina l'area, non in piccolo»): lo sfondo
    // scuro, il pannello grande con il titolo e la ✕; un clic sullo sfondo o Esc chiude
    if (intera) {
      const corpo = el('div', { class: 'tendina-intera-corpo' }, el('p', { class: 'vuoto', testo: 'Guardo cosa c’è…' }))
      tendina = el('div', { class: 'campanella-tendina tendina-intera', role: 'dialog', 'aria-modal': 'true', 'aria-label': nome, onclick: e => { if (e.target === tendina) chiudi() } },
        el('div', { class: 'tendina-intera-pannello' },
          el('header', { class: 'tendina-intera-cima' }, el('h2', {}, ic(icona), nome), el('button', { type: 'button', class: 'tendina-intera-torna', 'aria-label': 'Torna ad Adesso', title: 'Torna ad Adesso (Esc)', onclick: chiudi }, ic('arrow-left'), 'Torna')), corpo))
      document.body.append(tendina); b.setAttribute('aria-expanded', 'true')
      const qui = tendina
      try { const n = await contenuto(); if (tendina === qui) corpo.replaceChildren(n) } catch (e) { if (tendina === qui) corpo.replaceChildren(el('p', { class: 'vuoto', testo: 'Non si legge adesso: ' + e.message })) }
      return
    }
    tendina = el('div', { class: 'campanella-tendina', role: 'dialog', 'aria-label': nome, style: aSinistra ? { top: (r.bottom + 8) + 'px', left: Math.max(12, Math.min(r.left, innerWidth - 492)) + 'px' } : { top: (r.bottom + 8) + 'px', right: Math.max(12, innerWidth - r.right) + 'px' } }, el('p', { class: 'vuoto', testo: 'Guardo cosa c’è…' }))
    document.body.append(tendina); b.setAttribute('aria-expanded', 'true')
    const qui = tendina
    try { const n = await contenuto(); if (tendina === qui) qui.replaceChildren(n) } catch (e) { if (tendina === qui) qui.replaceChildren(el('p', { class: 'vuoto', testo: 'Non si legge adesso: ' + e.message })) }
  }
  b.addEventListener('click', e => { e.stopPropagation(); tendina?.isConnected ? chiudi() : apri() })
  addEventListener('click', e => { if (tendina && !tendina.contains(e.target) && !b.contains(e.target)) chiudi() })
  addEventListener('keydown', e => { if (e.key === 'Escape' && tendina) chiudi() })
  addEventListener('delion-allineato', aggiorna)
  setInterval(aggiorna, ogni)
  aggiorna()
  return b
}

// le notifiche: il centro notifiche (casellaNotifiche), il numero è quelle da leggere
export const campanella = () => tastoTendina({ icona: 'bell', nome: 'Le notifiche', classe: 'tasto-notifiche',
  conta: async () => (await api('/api/notifiche?quante=1')).nonLette ?? 0,
  contenuto: async () => { const [s, m] = await Promise.all([api('/api/scrivania'), import('./caselle-studio-notizie.js')]); return m.casellaNotifiche(s) } })


// le notizie, nella card «Adesso» accanto a Task e Agenda (Marco, 29-11: «metti un'icona qui»): la card Notizie in tendina; il
// numero è quante ne sono arrivate oggi. Un tasto solo, lo stesso a ogni ridisegno del banner (scrivania.js)
let notizieUno = null
export const tastoNotizie = () => notizieUno ??= tastoTendina({ icona: 'book-open-text', nome: 'Le notizie', classe: 'tasto-notizie', aSinistra: true, intera: true,
  conta: async () => { const oggi = new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10); return ((await api('/api/notizie')).notizie ?? []).filter(n => n.aggiunta === oggi).length },
  contenuto: async () => (await import('./caselle-studio-notizie.js')).casellaNotizie() })

// le lavagne, nella card «Adesso» in basso a destra (Marco, 29-11: «le lavagne le metti qui, con un'icona»): in tendina la card
// Lavagna di sempre, apri a schermo intero e le ultime salvate
let lavagneUno = null
export const tastoLavagne = () => lavagneUno ??= tastoTendina({ icona: 'pencil-simple', nome: 'Le lavagne', classe: 'tasto-lavagne', aSinistra: true, intera: true,
  conta: async () => 0,
  contenuto: async () => (await import('./caselle-extra.js')).lavagne() })

// «Da chiudere» nella card «Adesso», sulla riga di «Fallo con Claude», a destra (Marco, 29-11: «da chiudere lo metti con un'icona
// con notifica qui»): il numero è quante cose il diario racconta ancora aperte; la tendina è la card di sempre
let chiudereUno = null
export const tastoDaChiudere = () => chiudereUno ??= tastoTendina({ icona: 'check-circle', nome: 'Da chiudere', classe: 'tasto-da-chiudere', aSinistra: true, intera: true,
  conta: async () => { const [{ proposte = [] }, { scartate, chiaveFatta }] = await Promise.all([api('/api/fatte-dal-diario'), import('./fatte-diario.js')]); const via = scartate(); return proposte.filter(p => !via.has(chiaveFatta(p))).length },
  contenuto: async () => (await import('./caselle-nuove.js')).daChiudere() })

// le «Nascoste» accanto a «Da chiudere» (Marco, 29-11: «la metti qui»): righe che sembrano cose da fare ma non sono caselle. La
// ricerca nelle note pesa: il numero si rifà ogni 10 minuti, non ogni minuto
let nascosteUno = null
export const tastoNascoste = () => nascosteUno ??= tastoTendina({ icona: 'eye-slash', nome: 'Nascoste nelle note', classe: 'tasto-nascoste', aSinistra: true, intera: true, ogni: 600_000,
  conta: async () => { const [{ nascoste = [] }, { scartate, chiaveFatta }] = await Promise.all([api('/api/scansione'), import('./fatte-diario.js')]); const via = scartate(); return nascoste.filter(k => !via.has(chiaveFatta(k))).length },
  contenuto: async () => (await import('./caselle-nuove.js')).nascosteNelleNote() })

// il Diario accanto alle Notizie, nella card «Adesso» (Marco, 29-11: «diario lo metti vicino alla newsletter, nell'icona»)
let diarioUno = null
export const tastoDiario = () => diarioUno ??= tastoTendina({ icona: 'notebook', nome: 'Il diario', classe: 'tasto-diario', aSinistra: true, intera: true,
  conta: async () => 0,
  contenuto: async () => (await import('./caselle-extra.js')).diario() })

// la pagina per collegare le API di Mirion Social, in alto a destra in «Adesso» quando è scelto Social (Marco, 29-11: «lì metti la
// pagina per collegare le varie API» · «no, solo per i social»)
let apiUno = null
export const tastoApi = () => apiUno ??= tastoTendina({ icona: 'squares-four', nome: 'Collega le API di Mirion Social', classe: 'tasto-api', aSinistra: true, intera: true,
  conta: async () => 0,
  contenuto: async () => {
    // il centro di controllo, la parte di Social (centro-api.js): Meta, TikTok e LinkedIn, con l'accesso e le prove
    const box = await import('./centro-api.js').then(m => m.centroControllo({ solo: m.SOCIAL }))
    // cosa porta ogni API, detto semplice (Marco, 29-11: «dimmi cosa possiamo fare con le API»)
    const cosa = [
      ['Instagram e Facebook (Meta)', 'Post e reel in programma e pubblicati da qui; commenti e messaggi diretti che aspettano risposta, con la risposta già scritta; i numeri dei post (chi li ha visti, chi ha messo mi piace).'],
      ['Profilo Google dell\'attività', 'Le recensioni nuove con la risposta pronta da approvare; i post sul profilo Google; quante persone hanno chiamato o chiesto le indicazioni.'],
      ['WhatsApp (Meta)', 'Messaggi ai clienti dal numero dell\'attività, con la stessa app Meta. Leggere quelli in arrivo chiede il server sempre acceso.'],
      ['TikTok', 'Il profilo, i follower e gli ultimi video con visualizzazioni, mi piace e commenti. Pubblicare va chiesto a TikTok con la revisione dell\'app.'],
      ['Claude (Haiku, API di Anthropic)', 'Scrive le risposte ai commenti e i post da un\'idea in due parole: li leggi, li cambi se vuoi e li pubblichi tu. Costa pochi centesimi al giorno.'],
      ['LinkedIn', 'Il tuo profilo e i post a tuo nome, pubblicati da qui. Le pagine aziendali chiedono un permesso in più che LinkedIn approva a parte.']]
    return el('div', { class: 'api-social' }, box,
      el('h3', { testo: 'Cosa porta in Mirion' }),
      el('div', { class: 'api-social-cosa' }, ...cosa.map(([n, t]) => el('div', { class: 'api-social-voce' }, el('b', { testo: n }), el('p', { testo: t })))),
      el('p', { class: 'sopra', testo: 'Tutte le chiavi, anche delle altre estensioni, sono in Flussi → Le API.' }))
  } })
