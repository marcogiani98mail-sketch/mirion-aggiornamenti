// Il centro di controllo delle API (Marco, 29-11: «dobbiamo anche su Mirion avere un centro di controllo dove inseriamo le API e
// vengono poi usate», «dall'app», «la mia e poi successivamente degli altri», «metti tutto anche in Flussi»). Le chiavi si scrivono
// qui, il server le tiene cifrate nel .env del computer (chiavi.mjs, cassaforte.mjs) e alla pagina torna solo se ci sono o no.
// Lo stesso centro sta in Flussi (tutto), nella pagina «Collega le API» di Social (solo Meta) e in Impostazioni.
import { el, api, notifica } from './base.js'
import { ic } from './icone.js'

const META = 'Meta: Facebook, Instagram, WhatsApp'
export const SOCIAL = [META, 'TikTok', 'LinkedIn'] // i gruppi di Mirion Social (Marco, 29-11: «la pagina social deve essere completa»)
// l'accesso di ogni piattaforma: la sua finestra, che torna su mirionsoftware.com/social
const ACCESSO = { [META]: { api: '/api/meta', nome: 'Facebook' }, TikTok: { api: '/api/tiktok', nome: 'TikTok' }, LinkedIn: { api: '/api/linkedin', nome: 'LinkedIn' } }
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

// Mirion Social con i dati veri (in «Adesso», vista Social): i commenti Instagram senza risposta, con la casella per rispondere,
// e gli ultimi post. Senza collegamento (o con la Mirion vecchia) non si vede niente
export function socialDalVivo () {
  const box = el('div', { class: 'social-vivo', hidden: true })
  Promise.all([api('/api/meta/riepilogo').catch(() => ({ instagram: [], facebook: [] })), api('/api/tiktok/video').catch(() => [])]).then(([r, tiktok]) => {
    if (!r.instagram.length && !r.facebook.length && !tiktok.length) return
    const commenti = r.instagram.flatMap(i => i.daRispondere.map(c => ({ ...c, profilo: i.nome })))
    const post = [...r.instagram.flatMap(i => i.post.map(p => ({ ...p, dove: 'Instagram' }))), ...r.facebook.flatMap(f => f.post.map(p => ({ ...p, dove: 'Facebook' }))), ...tiktok.map(p => ({ ...p, dove: 'TikTok' }))].sort((a, b) => String(b.quando).localeCompare(String(a.quando))).slice(0, 6)
    box.replaceChildren(
      el('div', { class: 'est-box' }, el('div', { class: 'est-carta-cima' }, el('span', { class: 'est-api-segno' }, ic('paper-plane-tilt')), el('b', { testo: `Commenti da rispondere (${commenti.length})` })),
        ...(commenti.length ? commenti.slice(0, 8).map(rispondi) : [el('p', { class: 'sopra', testo: 'Nessun commento aspetta una risposta.' })])),
      el('div', { class: 'est-box' }, el('div', { class: 'est-carta-cima' }, el('span', { class: 'est-api-segno' }, ic('calendar-dots')), el('b', { testo: 'Gli ultimi post' })),
        ...(post.length ? post.map(p => el('a', { class: 'social-vivo-post', href: p.link ?? '#', target: '_blank', rel: 'noopener' }, el('b', { testo: p.dove }), el('span', { testo: p.testo || '(senza testo)' }), p.piace != null ? el('small', { testo: `${p.piace} mi piace · ${p.commenti ?? 0} commenti` }) : null)) : [el('p', { class: 'sopra', testo: 'Nessun post letto.' })])))
    box.hidden = false
  }).catch(() => {})
  return box
}

function rispondi (c) {
  const testo = el('input', { type: 'text', placeholder: 'Scrivi la risposta', autocomplete: 'off' })
  const riga = el('form', { class: 'social-vivo-commento', onsubmit: async e => {
    e.preventDefault()
    try { await api('/api/meta/rispondi', { commento: c.id, testo: testo.value }); notifica('Risposta pubblicata su Instagram.', { tipo: 'sempre' }); riga.remove() } catch (err) { notifica(err.message, { tipo: 'sempre' }) }
  } }, el('p', {}, el('b', { testo: '@' + (c.chi ?? '?') }), ' ', c.testo ?? ''), el('small', { class: 'sopra', testo: `su «${c.post || 'un post'}» · @${c.profilo}` }), el('div', { class: 'riga-form' }, testo,
    // la risposta pronta di Claude, con l'API (Haiku): la leggi, la cambi se vuoi, e premi Rispondi
    el('button', { type: 'button', class: 'quieto', title: 'Claude scrive la risposta: la leggi prima di pubblicarla', onclick: async e => {
      const b = e.currentTarget; b.disabled = true
      try { testo.value = (await api('/api/meta/bozza', { testo: c.testo, chi: c.chi, post: c.post })).testo; testo.focus() } catch (err) { notifica(err.message, { tipo: 'sempre' }) } finally { b.disabled = false }
    } }, ic('sparkle'), ' Scrivi con Claude'),
    el('button', { class: 'secondario', testo: 'Rispondi' })))
  return riga
}
