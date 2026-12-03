// Il centro di controllo delle API (Marco, 29-11: «dobbiamo anche su Mirion avere un centro di controllo dove inseriamo le API e
// vengono poi usate», «dall'app», «la mia e poi successivamente degli altri», «metti tutto anche in Flussi»). Le chiavi si scrivono
// qui, il server le tiene cifrate nel .env del computer (chiavi.mjs, cassaforte.mjs) e alla pagina torna solo se ci sono o no.
// Lo stesso centro sta in Flussi (tutto), nella pagina «Collega le API» di Social (solo Meta) e in Impostazioni.
import { el, api, notifica } from './base.js'
import { ic } from './icone.js'

const META = 'Meta: Facebook, Instagram, WhatsApp'
const GOOGLE = 'Google: Gmail, Calendar, Profilo dell’attività e YouTube'
export const SOCIAL = [META, GOOGLE, 'TikTok', 'LinkedIn', 'Claude'] // i gruppi di Mirion Social (Marco, 29-11: «la pagina social deve essere completa»; «metti l'API di Haiku su Mirion»)
// l'accesso di ogni piattaforma: la sua finestra, che torna su mirionsoftware.com/social
const ACCESSO = { [META]: { api: '/api/meta', nome: 'Facebook' }, [GOOGLE]: { api: '/api/google', nome: 'Google' }, 'Microsoft 365: Outlook e calendario': { api: '/api/microsoft', nome: 'Microsoft' }, TikTok: { api: '/api/tiktok', nome: 'TikTok' }, LinkedIn: { api: '/api/linkedin', nome: 'LinkedIn' } }
// le chiavi del centro: quelle delle estensioni (Meta) e quella di Claude, che usano tutte
const NEL_CENTRO = c => c.estensione || c.nome === 'ANTHROPIC_API_KEY'
const VISIBILE = c => !c.interno // i token li scrive Mirion dopo l'accesso: non si mostrano
const vecchia = e => /404|illeggibile|non trovato/i.test(e?.message ?? '')
const NUOVA = 'Questa parte lavora con la versione nuova di Mirion: quando è installata, le chiavi si usano da qui.'

// solo: i gruppi da mostrare (vuoto: tutti)
export function centroControllo ({ solo = null } = {}) {
  const box = el('div', { class: 'centro-api' }, el('p', { class: 'vuoto', testo: 'Leggo le chiavi…' }))
  const rifai = async () => {
    let campi
    try { campi = (await api('/api/impostazioni')).filter(NEL_CENTRO) } catch (e) { return box.replaceChildren(el('p', { class: 'vuoto', testo: 'Non leggo le chiavi: ' + e.message })) }
    const gruppi = {}
    for (const c of campi) (gruppi[c.gruppo] ??= []).push(c)
    const scelti = Object.entries(gruppi).filter(([g]) => !solo || solo.includes(g))
    box.replaceChildren(
      el('p', { class: 'sopra centro-api-nota' }, ic('lock'), ' Le chiavi restano sul tuo computer, cifrate. Qui si vede solo se ci sono.'),
      ...(scelti.length ? scelti.map(([g, lista]) => gruppo(g, lista, rifai)) : [el('p', { class: 'vuoto', testo: NUOVA })]))
  }
  rifai()
  return box
}

function gruppo (nome, tutti, rifai) {
  const campi = tutti.filter(VISIBILE), pronte = campi.filter(c => c.presente).length
  const form = el('form', { class: 'centro-api-gruppo', onsubmit: async e => {
    e.preventDefault()
    const valori = Object.fromEntries([...new FormData(e.target)].filter(([, v]) => String(v).trim() !== ''))
    if (!Object.keys(valori).length) return notifica('Non hai scritto niente di nuovo.', { tipo: 'sempre' })
    try { await api('/api/impostazioni', valori); notifica('Salvato, cifrato sul computer.', { tipo: 'sempre' }); rifai() } catch (err) { notifica(err.message, { tipo: 'sempre' }) }
  } },
  el('header', { class: 'centro-api-cima' }, el('h3', { testo: nome }), el('span', { class: 'centro-api-conta' + (pronte === campi.length ? ' pronte' : ''), testo: `${pronte} di ${campi.length}` })),
  ...campi.map(c => el('label', { class: 'centro-api-campo' },
    el('span', {}, c.etichetta, c.presente ? el('b', { class: 'centro-api-si' }, ic('check'), ' c’è') : null),
    el('input', { name: c.nome, type: c.segreto ? 'password' : 'text', autocomplete: 'off', value: c.segreto ? null : (c.valore || null), placeholder: c.segreto ? (c.presente ? '•••••• scrivi solo per cambiarla' : 'incolla qui') : '' }))),
  el('div', { class: 'bottoni' }, el('button', { class: 'primario', testo: 'Salva' })))
  return el('div', { class: 'centro-api-blocco' }, form, ACCESSO[nome] ? accesso(nome, rifai) : null)
}

// l'accesso alla piattaforma (Facebook, TikTok, LinkedIn): la finestra, l'indirizzo da incollare, chi sei e cosa vede Mirion
function accesso (gruppo, rifai) {
  const { api: base, nome } = ACCESSO[gruppo]
  const box = el('div', { class: 'centro-api-meta' }, el('p', { class: 'vuoto', testo: `Guardo il collegamento con ${nome}…` }))
  const ridisegna = async () => {
    let s
    try { s = await api(base) } catch (e) { return box.replaceChildren(el('p', { class: 'sopra', testo: vecchia(e) ? NUOVA : `${nome} non risponde: ` + e.message })) }
    const pronte = Boolean((s.appId ?? s.chiave) && s.segreto)
    const incolla = el('input', { type: 'text', placeholder: `Incolla qui l’indirizzo della pagina dove ti ha portato ${nome}`, autocomplete: 'off' })
    const entra = el('div', { class: 'centro-api-accedi' },
      el('button', { type: 'button', class: 'primario', disabled: !pronte, onclick: async () => {
        try { const { url } = await api(base + '/accedi', {}); window.open(url, '_blank', 'noopener') } catch (e) { notifica(e.message, { tipo: 'sempre' }) }
      } }, s.token ? `Ricollegati con ${nome}` : `Accedi con ${nome}`),
      el('p', { class: 'sopra piccolo', testo: pronte ? `Dopo il sì, ${nome} ti porta su ${s.ritorno}: copia l’indirizzo in alto e incollalo qui sotto.` : 'Scrivi prima le chiavi dell’app qui a fianco, e premi Salva.' }),
      el('form', { class: 'riga-form', onsubmit: async e => {
        e.preventDefault()
        try { const r = await api(base + '/codice', { indirizzo: incolla.value }); notifica(`Collegato a ${nome}${r.scade ? ': vale fino al ' + r.scade.split('-').reverse().join('/') : ''}.`, { tipo: 'sempre' }); rifai() } catch (err) { notifica(err.message, { tipo: 'sempre' }) }
      } }, incolla, el('button', { class: 'secondario', testo: 'Collega' })))
    const righe = []
    if (s.token && !s.problema) {
      righe.push(el('p', {}, ic('check-circle'), ` Collegato come ${s.chi ?? '—'}`))
      if (s.pagine?.length) righe.push(el('p', { class: 'sopra', testo: 'Pagine Facebook: ' + s.pagine.map(p => p.nome).join(', ') }))
      if (gruppo === META) righe.push(s.instagram?.length ? el('p', { class: 'sopra', testo: 'Instagram: ' + s.instagram.map(i => `@${i.nome} (${i.seguaci ?? 0} follower)`).join(', ') }) : el('p', { class: 'sopra', testo: 'Nessun Instagram collegato: dev’essere un profilo business o creator, collegato a una pagina Facebook.' }))
      if (s.seguaci != null) righe.push(el('p', { class: 'sopra', testo: `${s.seguaci} follower · ${s.video ?? 0} video` }))
      if (gruppo === GOOGLE) {
        righe.push(el('p', { class: 'sopra' + (s.profilo ? ' attenzione' : ''), testo: s.profilo ? 'Profilo dell’attività: ' + s.profilo : 'Schede dell’attività: ' + (s.schede?.join(', ') || 'nessuna') }))
        righe.push(el('p', { class: 'sopra', testo: 'Con lo stesso accesso: Gmail per Mirion Mail e Google Calendar per Mirion Agenda.' }))
        righe.push(el('p', { class: 'sopra', testo: s.youtube ? `YouTube: ${s.youtube.nome}, ${s.youtube.iscritti} iscritti · ${s.youtube.video} video` : 'YouTube: nessun canale su questo account.' }))
      }
    } else if (s.problema) righe.push(el('p', { class: 'sopra attenzione', testo: s.problema }))
    const extra = gruppo === META ? (s.whatsapp ? whatsapp() : el('p', { class: 'sopra piccolo', testo: 'WhatsApp: scrivi l’ID del numero di telefono (nell’app Meta: WhatsApp → Configurazione API).' }))
      : gruppo === 'LinkedIn' && s.token && !s.problema ? postLinkedIn() : null
    box.replaceChildren(...[entra, righe.length ? el('div', { class: 'centro-api-vede' }, ...righe) : null, extra].filter(Boolean))
  }
  ridisegna()
  return box
}

// un post su LinkedIn a tuo nome, da qui
function postLinkedIn () {
  const testo = el('textarea', { rows: 3, placeholder: 'Scrivi il post per LinkedIn' })
  return el('form', { class: 'centro-api-wa', onsubmit: async e => {
    e.preventDefault()
    try { await api('/api/linkedin/pubblica', { testo: testo.value }); notifica('Post pubblicato su LinkedIn.', { tipo: 'sempre' }); testo.value = '' } catch (err) { notifica(err.message, { tipo: 'sempre' }) }
  } }, testo, el('div', { class: 'bottoni' }, el('button', { class: 'secondario', testo: 'Pubblica su LinkedIn' })))
}

// la prova di WhatsApp: il messaggio modello «hello_world» a un numero (col numero di prova, solo ai destinatari aggiunti nell'app Meta)
function whatsapp () {
  const numero = el('input', { type: 'tel', placeholder: 'Numero con prefisso, es. 39 333 1234567', autocomplete: 'off' })
  return el('form', { class: 'centro-api-wa', onsubmit: async e => {
    e.preventDefault()
    try { await api('/api/meta/whatsapp', { a: numero.value, modello: 'hello_world' }); notifica('Messaggio di prova mandato su WhatsApp.', { tipo: 'sempre' }) } catch (err) { notifica(err.message, { tipo: 'sempre' }) }
  } }, el('p', { class: 'sopra', testo: 'WhatsApp è pronto. Prova: manda il messaggio di prova di Meta a un numero.' }), el('div', { class: 'riga-form' }, numero, el('button', { class: 'secondario', testo: 'Manda la prova' })))
}

// Mirion Social che funziona (Marco, 29-11: «devono funzionare su Mirion, metti l'API di Haiku su Mirion e iniziamo a sviluppare il
// funzionamento con la dashboard che abbiamo su Social quando si apre» · «mettiamo delle tendine apposite»). In «Adesso», vista
// Social: in cima cosa è collegato (Meta, Claude), poi una fila di tendine, ognuna scende sotto la fila quando la tocchi:
// Commenti, Post, Scrivi un post, WhatsApp, Numeri, Collegamenti. I dati sono quelli veri di Meta; Claude (Haiku) prepara i testi,
// Marco li legge e li pubblica lui. punto: la riga dei numeri di Adesso, dove vanno anche follower e commenti da rispondere
export function socialDalVivo ({ punto = null } = {}) {
  const box = el('div', { class: 'social-vivo' }, el('p', { class: 'sopra', testo: 'Guardo Meta e Claude…' }))
  const carica = async (forza = false) => {
    let v
    try { v = await leggiSocial(forza) } catch (e) {
      return box.replaceChildren(el('div', { class: 'est-box social-vivo-stato' }, el('p', { class: 'sopra', testo: vecchia(e) ? 'Mirion Social con i dati veri lavora con la versione nuova di Mirion: quando è installata, qui ci sono commenti, post e le risposte di Claude.' : 'Meta non risponde: ' + e.message })))
    }
    const { meta, r, tiktok, claude, collegato } = v
    const commenti = r.instagram.flatMap(i => i.daRispondere.map(c => ({ ...c, profilo: i.nome })))
    const post = [...r.instagram.flatMap(i => i.post.map(p => ({ ...p, dove: 'Instagram' }))), ...r.facebook.flatMap(f => f.post.map(p => ({ ...p, dove: 'Facebook' }))), ...tiktok.map(p => ({ ...p, dove: 'TikTok' }))].sort((a, b) => String(b.quando).localeCompare(String(a.quando)))
    const seguaci = r.instagram.reduce((t, i) => t + (i.seguaci ?? 0), 0)
    // i numeri veri nella riga di Adesso
    if (punto && collegato) {
      punto.querySelectorAll('.punto-vivo').forEach(n => n.remove())
      const voce = (icona, v, nome, attento) => el('span', { class: 'punto-voce punto-vivo' + (attento ? ' attento' : '') }, ic(icona), el('b', { testo: String(v) }), el('span', { testo: nome }))
      punto._vivi = [voce('paper-plane-tilt', commenti.length, 'da rispondere', commenti.length > 0), voce('users-three', seguaci, 'follower Instagram')] // li rimette anche Adesso, quando ridisegna i numeri
      punto.prepend(...punto._vivi)
    }
    const stato = el('div', { class: 'social-vivo-stato' },
      pillola(collegato, collegato ? `Meta collegato${meta.chi ? ': ' + meta.chi : ''}` : meta.problema ? 'Meta da ricollegare' : 'Meta da collegare'),
      pillola(claude, claude ? 'Claude pronto (Haiku)' : 'Manca la chiave di Claude'),
      pillolaGoogle(),
      r.errore ? el('span', { class: 'sopra attenzione', testo: 'Non leggo i dati: ' + r.errore }) : null,
      el('button', { type: 'button', class: 'quieto social-vivo-aggiorna', title: 'Rilegge subito da Meta', onclick: () => carica(true) }, ic('arrows-clockwise'), ' Aggiorna'))
    const tendine = [
      ['commenti', 'paper-plane-tilt', `Commenti${commenti.length ? ' (' + commenti.length + ')' : ''}`, () => pannelloCommenti(commenti, collegato, claude)],
      ['post', 'squares-four', `Post${post.length ? ' (' + post.length + ')' : ''}`, () => pannelloPost(post, collegato)],
      ['recensioni', 'sparkle', 'Recensioni', () => cartaViva('recensioni')],
      ['scrivi', 'sparkle', 'Scrivi un post', () => pannelloScrivi(meta, collegato, claude)],
      ['whatsapp', 'device-mobile', 'WhatsApp', () => meta.whatsapp ? whatsapp() : el('p', { class: 'sopra', testo: 'WhatsApp non è ancora collegato: in Collegamenti scrivi l’ID del numero di telefono (nell’app Meta: WhatsApp → Configurazione API).' })],
      ['numeri', 'target', 'Numeri', () => pannelloNumeri(r, tiktok, collegato)],
      // quello che stava nelle card singole di ogni API, ora tolte (Marco, 29-11: «le singole card togliele», «dashboard integrata»)
      ['youtube', 'arrow-square-out', 'YouTube', () => cartaViva('youtube')],
      ['tiktok', 'target', 'TikTok', () => cartaViva('tiktok')],
      ['linkedin', 'briefcase', 'LinkedIn', () => cartaViva('linkedin')],
      ['collega', 'sliders-horizontal', 'Collegamenti', () => centroControllo({ solo: SOCIAL })]]
    box.replaceChildren(el('div', { class: 'est-box social-vivo-cruscotto' }, stato, filaTendine(tendine, !collegato || !claude ? 'collega' : commenti.length ? 'commenti' : null)))
  }
  carica()
  return box
}

// i dati di Social letti una volta per tutte le card (la vista di Adesso e le card delle API): si ricordano 30 secondi
let vivi = null
export function leggiSocial (forza = false) {
  if (!forza && vivi && Date.now() - vivi.quando < 30_000) return vivi.p
  const p = (async () => {
    const meta = await api('/api/meta') // se la Mirion è vecchia (404) sbaglia qui e chi chiama lo dice
    const collegato = Boolean(meta.token && !meta.problema)
    const [imp, r, tiktok] = await Promise.all([
      api('/api/impostazioni').catch(() => []),
      collegato ? api('/api/meta/riepilogo' + (forza ? '?forza=1' : '')).catch(e => ({ instagram: [], facebook: [], errore: e.message })) : Promise.resolve({ instagram: [], facebook: [] }),
      api('/api/tiktok/video').catch(() => [])])
    return { meta, r, tiktok, collegato, claude: imp.some(c => c.nome === 'ANTHROPIC_API_KEY' && c.presente) }
  })()
  vivi = { quando: Date.now(), p }
  p.catch(() => { vivi = null })
  return p
}

// la card di una API di Social (estensione.js): quello che fa davvero, sul profilo collegato
export function cartaViva (quale) {
  const box = el('div', { class: 'social-viva' }, el('p', { class: 'sopra', testo: 'Leggo…' }))
  const manca = (cosa) => el('p', { class: 'sopra', testo: `${cosa} non è ancora collegato: apri «Collega le API» in Social (o Flussi → Le API), scrivi le chiavi e premi Accedi.` })
  ;(async () => {
    if (quale === 'recensioni' || quale === 'youtube') {
      let s
      try { s = await api('/api/google') } catch (e) { return box.replaceChildren(el('p', { class: 'sopra', testo: vecchia(e) ? NUOVA : e.message })) }
      if (!s.token || s.problema) return box.replaceChildren(s.problema ? el('p', { class: 'sopra attenzione', testo: s.problema }) : manca('Google'))
      if (quale === 'youtube') {
        const video = await api('/api/google/youtube').catch(e => { box.replaceChildren(el('p', { class: 'sopra attenzione', testo: e.message })); return null })
        if (!video) return
        return box.replaceChildren(s.youtube ? el('p', { class: 'grande', testo: `${s.youtube.iscritti} iscritti · ${s.youtube.video} video` }) : null, pannelloPost(video.map(p => ({ ...p, dove: 'YouTube' })), true))
      }
      let lista
      try { lista = await api('/api/google/recensioni') } catch (e) { return box.replaceChildren(el('p', { class: 'sopra attenzione', testo: e.message })) }
      const { claude } = await leggiSocial().catch(() => ({ claude: false }))
      const senza = lista.filter(r => !r.risposta)
      const media = lista.filter(r => r.stelle).reduce((t, r, _, a) => t + r.stelle / a.length, 0)
      return box.replaceChildren(
        el('p', { class: 'grande', testo: lista.length ? `${media.toFixed(1).replace('.', ',')} su 5 · ${senza.length} senza risposta` : 'Nessuna recensione letta.' }),
        ...senza.slice(0, 8).map(r => rispondiRecensione(r, claude)))
    }
    if (quale === 'tiktok' || quale === 'linkedin') {
      const base = '/api/' + quale, nome = quale === 'tiktok' ? 'TikTok' : 'LinkedIn'
      let s
      try { s = await api(base) } catch (e) { return box.replaceChildren(el('p', { class: 'sopra', testo: vecchia(e) ? NUOVA : e.message })) }
      if (!s.token || s.problema) return box.replaceChildren(s.problema ? el('p', { class: 'sopra attenzione', testo: s.problema }) : manca(nome))
      const righe = [el('p', {}, ic('check-circle'), ` Collegato come ${s.chi ?? '—'}`)]
      if (quale === 'tiktok') {
        if (s.seguaci != null) righe.push(el('p', { class: 'grande', testo: `${s.seguaci} follower · ${s.video ?? 0} video` }))
        const video = await api('/api/tiktok/video').catch(() => [])
        righe.push(pannelloPost(video.map(p => ({ ...p, dove: 'TikTok' })), true))
      } else righe.push(postLinkedIn())
      return box.replaceChildren(...righe)
    }
    let v
    try { v = await leggiSocial() } catch (e) { return box.replaceChildren(el('p', { class: 'sopra', testo: vecchia(e) ? NUOVA : 'Meta non risponde: ' + e.message })) }
    const { meta, r, collegato, claude } = v
    if (quale === 'claude') {
      return box.replaceChildren(pillola(claude, claude ? 'Claude pronto (Haiku)' : 'Manca la chiave di Anthropic: scrivila in «Collega le API»'), claude ? pannelloScrivi(meta, collegato, claude) : null)
    }
    if (quale === 'whatsapp') return box.replaceChildren(meta.whatsapp ? whatsapp() : manca('WhatsApp'))
    if (!collegato) return box.replaceChildren(meta.problema ? el('p', { class: 'sopra attenzione', testo: meta.problema }) : manca('Meta'))
    if (r.errore) return box.replaceChildren(el('p', { class: 'sopra attenzione', testo: 'Non leggo i dati: ' + r.errore }))
    if (quale === 'instagram') {
      if (!r.instagram.length) return box.replaceChildren(el('p', { class: 'sopra', testo: 'Nessun Instagram collegato: dev’essere un profilo business o creator, collegato alla pagina Facebook.' }))
      const commenti = r.instagram.flatMap(i => i.daRispondere.map(c => ({ ...c, profilo: i.nome })))
      return box.replaceChildren(
        el('p', { class: 'grande', testo: r.instagram.map(i => `@${i.nome}: ${i.seguaci ?? 0} follower`).join(' · ') }),
        pannelloCommenti(commenti, collegato, claude),
        pannelloPost(r.instagram.flatMap(i => i.post.map(p => ({ ...p, dove: 'Instagram' }))).slice(0, 4), collegato))
    }
    if (quale === 'facebook') {
      return box.replaceChildren(
        el('p', { class: 'grande', testo: r.facebook.map(f => f.nome).join(', ') || 'Nessuna pagina' }),
        pannelloPost(r.facebook.flatMap(f => f.post.map(p => ({ ...p, dove: 'Facebook' }))).slice(0, 4), collegato),
        pannelloScrivi(meta, collegato, claude, 'Facebook'))
    }
  })().catch(e => box.replaceChildren(el('p', { class: 'sopra', testo: e.message })))
  return box
}

// Google si guarda a parte (la sua risposta non serve alle altre tendine)
function pillolaGoogle () {
  const p = el('span', { hidden: true })
  api('/api/google').then(s => { const si = Boolean(s.token && !s.problema); p.replaceWith(pillola(si, si ? 'Google collegato' : 'Google da collegare')) }).catch(() => {})
  return p
}
const pillola = (si, testo) => el('span', { class: 'social-pillola' + (si ? ' si' : '') }, ic(si ? 'check-circle' : 'clock'), ' ' + testo)

// la fila di tendine: tocchi una casella e sotto scende la sua tendina; la ritocchi e si richiude. Se ne apre una sola alla volta
const TENDINA_SOCIAL = 'mirion:social-tendina'
function filaTendine (voci, iniziale) {
  const sotto = el('div', { class: 'social-tendina', hidden: true })
  let aperta = null
  try { aperta = localStorage.getItem(TENDINA_SOCIAL) } catch {}
  if (!voci.some(([id]) => id === aperta)) aperta = iniziale
  const tasti = voci.map(([id, icona, nome, fa]) => el('button', { type: 'button', class: 'social-casella', 'aria-expanded': 'false', 'data-id': id, onclick: () => apri(aperta === id ? null : id) }, ic(icona), ' ', nome, ic('caret-down')))
  const apri = id => {
    aperta = id
    try { id ? localStorage.setItem(TENDINA_SOCIAL, id) : localStorage.removeItem(TENDINA_SOCIAL) } catch {}
    tasti.forEach(t => { const su = t.dataset.id === id; t.classList.toggle('aperta', su); t.setAttribute('aria-expanded', String(su)) })
    const voce = voci.find(([v]) => v === id)
    if (!voce) { sotto.hidden = true; return sotto.replaceChildren() }
    const t = tasti.find(x => x.dataset.id === id)
    sotto.style.setProperty('--da', `${t.offsetLeft + t.offsetWidth / 2}px`) // la tendina parte dalla casella toccata
    sotto.replaceChildren(voce[3]()); sotto.hidden = false
    sotto.classList.remove('scende'); void sotto.offsetWidth; sotto.classList.add('scende')
  }
  const fila = el('div', { class: 'social-fila' }, ...tasti)
  queueMicrotask(() => apri(aperta))
  return el('div', { class: 'social-tendine' }, fila, sotto)
}

function pannelloCommenti (commenti, collegato, claude) {
  if (!collegato) return el('p', { class: 'sopra', testo: 'Collega Meta (tendina Collegamenti) e qui arrivano i commenti di Instagram che aspettano una risposta.' })
  if (!commenti.length) return el('p', { class: 'sopra', testo: 'Nessun commento aspetta una risposta.' })
  const righe = commenti.slice(0, 12).map(c => rispondi(c, claude))
  const tutte = claude ? el('button', { type: 'button', class: 'secondario', onclick: async e => {
    const b = e.currentTarget; b.disabled = true
    for (const r of righe) if (r.isConnected) await r.prepara?.()
    b.disabled = false
  } }, ic('sparkle'), ' Prepara tutte le risposte con Claude') : null
  return el('div', { class: 'social-pannello' }, tutte ? el('div', { class: 'bottoni' }, tutte, el('span', { class: 'sopra piccolo', testo: 'Le leggi una per una e pubblichi solo quelle che vanno bene.' })) : null, ...righe)
}

// il feed ordinato (Marco, 29-11: «anche il feed deve essere ordinato»): dal più nuovo, diviso per giorno (Oggi, Ieri, la data),
// con i filtri per piattaforma; ogni riga ha la piattaforma, il testo su due righe e i numeri sempre nello stesso posto
const giornoDi = q => {
  if (!q) return 'Senza data'
  const d = new Date(q), oggi = new Date(); oggi.setHours(0, 0, 0, 0)
  const g = Math.round((oggi - new Date(d.getFullYear(), d.getMonth(), d.getDate())) / 864e5)
  return g === 0 ? 'Oggi' : g === 1 ? 'Ieri' : d.toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long' })
}
function pannelloPost (post, collegato) {
  if (!collegato && !post.length) return el('p', { class: 'sopra', testo: 'Collega Meta e qui vedi gli ultimi post di Instagram e Facebook, con mi piace e commenti.' })
  if (!post.length) return el('p', { class: 'sopra', testo: 'Nessun post letto.' })
  const tutti = [...post].sort((a, b) => String(b.quando ?? '').localeCompare(String(a.quando ?? '')))
  const dove = [...new Set(tutti.map(p => p.dove))]
  let filtro = null
  const lista = el('div', { class: 'social-feed' })
  const disegna = () => {
    const scelti = tutti.filter(p => !filtro || p.dove === filtro).slice(0, 20), gruppi = []
    for (const p of scelti) { const g = giornoDi(p.quando); if (gruppi.at(-1)?.[0] !== g) gruppi.push([g, []]); gruppi.at(-1)[1].push(p) }
    lista.replaceChildren(...gruppi.flatMap(([g, ps]) => [el('h4', { class: 'social-feed-giorno', testo: g }), ...ps.map(p => el('a', { class: 'social-feed-post', href: p.link ?? '#', target: '_blank', rel: 'noopener' },
      el('span', { class: 'social-feed-dove', 'data-dove': p.dove, testo: p.dove }),
      el('span', { class: 'social-feed-testo', testo: p.testo || '(senza testo)' }),
      el('span', { class: 'social-feed-numeri' }, ...[p.quando ? new Date(p.quando).toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' }) : null, p.visti != null ? `${p.visti} visti` : null, p.piace != null ? `${p.piace} mi piace` : null, p.commenti != null ? `${p.commenti} commenti` : null].filter(Boolean).map(t => el('small', { testo: t })))))]))
  }
  const chip = el('div', { class: 'social-scelte' })
  const chips = () => chip.replaceChildren(...[[null, `Tutti (${tutti.length})`], ...dove.map(d => [d, `${d} (${tutti.filter(p => p.dove === d).length})`])].map(([v, n]) => el('button', { type: 'button', class: 'social-chip' + (v === filtro ? ' su' : ''), onclick: () => { filtro = v; chips(); disegna() } }, n)))
  chips(); disegna()
  return el('div', { class: 'social-pannello' }, dove.length > 1 ? chip : null, lista)
}

// l'idea in due parole, Claude scrive il post, Marco lo legge e lo pubblica sulla pagina Facebook
function pannelloScrivi (meta, collegato, claude, solo = null) {
  const idea = el('textarea', { rows: 2, placeholder: 'L’idea del post, in due parole (es. «da lunedì apriamo anche la domenica mattina»)' })
  const testo = el('textarea', { rows: 5, placeholder: 'Qui il post: scrivilo tu o fallo scrivere a Claude' })
  let dove = solo ?? 'Facebook', pagina = meta.pagine?.[0]?.id ?? null
  const scelta = (lista, attuale, cambia) => { const f = el('div', { class: 'social-scelte' }); const disegna = () => f.replaceChildren(...lista.map(([v, n]) => el('button', { type: 'button', class: 'social-chip' + (v === attuale ? ' su' : ''), onclick: () => { attuale = v; cambia(v); disegna() } }, n))); disegna(); return f }
  return el('div', { class: 'social-pannello' },
    solo ? null : el('label', { class: 'centro-api-campo' }, el('span', { testo: 'Per' }), scelta([['Facebook', 'Facebook'], ['Instagram', 'Instagram']], dove, v => { dove = v })),
    idea,
    el('div', { class: 'bottoni' }, el('button', { type: 'button', class: 'secondario', disabled: !claude, title: claude ? 'Claude (Haiku) scrive il post: lo leggi prima di pubblicarlo' : 'Scrivi prima la chiave di Claude in Collegamenti', onclick: async e => {
      const b = e.currentTarget; b.disabled = true
      try { testo.value = (await api('/api/meta/scrivi-post', { idea: idea.value, dove })).testo; testo.focus() } catch (err) { notifica(err.message, { tipo: 'sempre' }) } finally { b.disabled = false }
    } }, ic('sparkle'), ' Scrivi con Claude')),
    testo,
    meta.pagine?.length > 1 ? el('label', { class: 'centro-api-campo' }, el('span', { testo: 'Pagina' }), scelta(meta.pagine.map(p => [p.id, p.nome]), pagina, v => { pagina = v })) : null,
    el('div', { class: 'bottoni' },
      el('button', { type: 'button', class: 'primario', disabled: !collegato || !pagina, title: collegato ? '' : 'Collega prima Meta', onclick: async () => {
        if (dove === 'Instagram') return notifica('Su Instagram si pubblica con una foto: per ora copia il testo e mettilo nel post dall’app. La pubblicazione con foto arriva dopo.', { tipo: 'sempre' })
        try { await api('/api/meta/facebook', { pagina, testo: testo.value }); notifica('Post pubblicato sulla pagina Facebook.', { tipo: 'sempre' }); testo.value = ''; idea.value = '' } catch (err) { notifica(err.message, { tipo: 'sempre' }) }
      } }, 'Pubblica'),
      el('button', { type: 'button', class: 'quieto', onclick: () => navigator.clipboard?.writeText(testo.value).then(() => notifica('Testo copiato.', { tipo: 'sempre' })) }, ic('copy'), ' Copia')))
}

function pannelloNumeri (r, tiktok, collegato) {
  if (!collegato && !tiktok.length) return el('p', { class: 'sopra', testo: 'Collega Meta e qui vedi follower, post e commenti di ogni profilo.' })
  const riga = (nome, valori) => el('div', { class: 'social-numeri-riga' }, el('b', { testo: nome }), ...valori.map(([v, n]) => el('span', {}, el('strong', { testo: String(v ?? 0) }), ' ' + n)))
  const settimana = Date.now() - 7 * 864e5
  return el('div', { class: 'social-pannello' },
    ...r.instagram.map(i => riga('@' + i.nome, [[i.seguaci, 'follower'], [i.post.filter(p => Date.parse(p.quando) > settimana).length, 'post in 7 giorni'], [i.post.reduce((t, p) => t + (p.piace ?? 0), 0), 'mi piace sugli ultimi'], [i.daRispondere.length, 'da rispondere']])),
    ...r.facebook.map(f => riga(f.nome, [[f.post.length, 'post recenti'], [f.post.filter(p => Date.parse(p.quando) > settimana).length, 'in 7 giorni']])),
    tiktok.length ? riga('TikTok', [[tiktok.length, 'video letti']]) : null,
    r.letto ? el('p', { class: 'sopra piccolo', testo: 'Letto alle ' + new Date(r.letto).toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' }) }) : null)
}

function rispondi (c, claude = true) {
  const testo = el('input', { type: 'text', placeholder: 'Scrivi la risposta', autocomplete: 'off' })
  const prepara = async b => {
    if (b) b.disabled = true
    try { testo.value = (await api('/api/meta/bozza', { testo: c.testo, chi: c.chi, post: c.post })).testo } catch (err) { notifica(err.message, { tipo: 'sempre' }) } finally { if (b) b.disabled = false }
  }
  const riga = el('form', { class: 'social-vivo-commento', onsubmit: async e => {
    e.preventDefault()
    try { await api('/api/meta/rispondi', { commento: c.id, testo: testo.value }); notifica('Risposta pubblicata su Instagram.', { tipo: 'sempre' }); riga.remove() } catch (err) { notifica(err.message, { tipo: 'sempre' }) }
  } }, el('p', {}, el('b', { testo: '@' + (c.chi ?? '?') }), ' ', c.testo ?? ''), el('small', { class: 'sopra', testo: `su «${c.post || 'un post'}» · @${c.profilo}` }), el('div', { class: 'riga-form' }, testo,
    // la risposta pronta di Claude, con l'API (Haiku): la leggi, la cambi se vuoi, e premi Rispondi
    claude ? el('button', { type: 'button', class: 'quieto', title: 'Claude scrive la risposta: la leggi prima di pubblicarla', onclick: e => prepara(e.currentTarget) }, ic('sparkle'), ' Scrivi con Claude') : null,
    el('button', { class: 'secondario', testo: 'Rispondi' })))
  riga.prepara = () => testo.value.trim() ? null : prepara()
  return riga
}

// una recensione Google senza risposta: Claude prepara la risposta, Marco la legge e la pubblica
function rispondiRecensione (r, claude) {
  const testo = el('input', { type: 'text', placeholder: 'Scrivi la risposta', autocomplete: 'off' })
  const riga = el('form', { class: 'social-vivo-commento', onsubmit: async e => {
    e.preventDefault()
    try { await api('/api/google/rispondi', { recensione: r.id, testo: testo.value }); notifica('Risposta pubblicata su Google.', { tipo: 'sempre' }); riga.remove() } catch (err) { notifica(err.message, { tipo: 'sempre' }) }
  } }, el('p', {}, el('b', { testo: r.chi }), ` ${r.stelle ? r.stelle + ' su 5' : ''} `, r.testo || '(solo le stelle)'), el('small', { class: 'sopra', testo: r.scheda }),
  el('div', { class: 'riga-form' }, testo,
    claude ? el('button', { type: 'button', class: 'quieto', onclick: async e => {
      const b = e.currentTarget; b.disabled = true
      try { testo.value = (await api('/api/google/bozza', { testo: r.testo, chi: r.chi, stelle: r.stelle })).testo } catch (err) { notifica(err.message, { tipo: 'sempre' }) } finally { b.disabled = false }
    } }, ic('sparkle'), ' Scrivi con Claude') : null,
    el('button', { class: 'secondario', testo: 'Rispondi' })))
  return riga
}

// la verifica della partita IVA (Mirion Imprese, card «Verifica P.IVA»): il registro europeo VIES, gratis
export function verificaPiva () {
  const numero = el('input', { type: 'text', placeholder: 'Partita IVA, es. 01234567890', autocomplete: 'off' })
  const esito = el('div', { class: 'piva-esito' })
  return el('form', { class: 'centro-api-wa', onsubmit: async e => {
    e.preventDefault()
    esito.replaceChildren(el('p', { class: 'sopra', testo: 'Chiedo al registro…' }))
    try {
      const r = await api('/api/piva?numero=' + encodeURIComponent(numero.value))
      esito.replaceChildren(el('p', {}, ic(r.valida ? 'check-circle' : 'warning'), r.valida ? ` ${r.paese}${r.numero} è valida` : ` ${r.paese}${r.numero} non risulta attiva`),
        r.nome ? el('p', { class: 'grande', testo: r.nome }) : null, r.indirizzo ? el('p', { class: 'sopra', testo: r.indirizzo }) : null)
    } catch (err) { esito.replaceChildren(el('p', { class: 'sopra attenzione', testo: vecchia(err) ? NUOVA : err.message })) }
  } }, el('div', { class: 'riga-form' }, numero, el('button', { class: 'secondario', testo: 'Verifica' })), esito)
}
