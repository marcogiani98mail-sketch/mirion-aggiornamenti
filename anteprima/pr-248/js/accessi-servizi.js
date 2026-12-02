// Gli accessi ai servizi di Mirion (Marco, 29-11: «dammi una dashboard in caso qualcuno di esterno volesse farlo può farlo così
// rendiamo pratico quella cosa» · «il compito è di rendere disponibile subito qualsiasi cosa»). In Flussi → Gli accessi.
// Per ogni servizio collegato a Mirion: se è collegato, il link diretto alla pagina dove si invita una persona, il ruolo da dare
// (uno per chi è della squadra, uno più leggero per un esterno) e cosa deve fare chi riceve l'invito. Sotto, chi ha accesso e
// da quando, con «Togli». La regola resta una: si invita la persona con il SUO account, le chiavi non si mostrano e non si passano
// mai (chi entra, se gli serve una chiave, se la crea lui). Le chiavi qui non si leggono nemmeno: dal server arriva solo «c'è / non c'è».
// Il registro (persone e accessi) sta nella memoria di questa Mirion (localStorage): niente server nuovo, quindi va con le pagine dal web.
import { el, api, notifica, oggiISO } from './base.js'
import { ic } from './icone.js'

const META = 'Meta: Facebook, Instagram, WhatsApp'
const GOOGLE = 'Google: Gmail, Calendar, Profilo dell’attività e YouTube'
const PROGETTO_GOOGLE = 'mirion-516214'

// tipo «invito»: si invita la persona; «suo»: ognuno si collega con il proprio account, non si invita nessuno
// gruppo: il gruppo delle chiavi (server/chiavi.mjs) che dice se in Mirion è collegato; dati: chi entra vede dati di clienti
export const SERVIZI = [
  { id: 'github', nome: 'GitHub: il codice di Mirion', icona: 'folder-simple', tipo: 'invito',
    link: [['Apri dove si invita', 'https://github.com/marcogiani98mail-sketch/mirion-codice/settings/access']],
    come: 'Collaboratori → Add people: scrivi il suo nome utente GitHub o la sua email.',
    ruolo: 'Write (scrive sui rami, apre le PR)', esterno: 'Read (vede il codice e basta)',
    lui: 'ti arriva un’email da GitHub: accetta l’invito (serve un account GitHub).' },
  { id: 'meta', nome: 'App Meta «Mirion»', icona: 'users-three', tipo: 'invito', gruppo: META,
    link: [['Apri le app Meta', 'https://developers.facebook.com/apps/']],
    come: 'Apri l’app Mirion → Ruoli dell’app → Ruoli → Aggiungi persone, e scrivi il suo nome o la sua email di Facebook.',
    ruolo: 'Sviluppatore', esterno: 'Tester (prova l’app, non cambia niente)',
    lui: 'accetta l’invito su developers.facebook.com (con il tuo Facebook, registrato come sviluppatore).' },
  { id: 'pagina-facebook', nome: 'Pagina Facebook e Instagram', icona: 'eye', tipo: 'invito', gruppo: META, dati: true,
    link: [['Apri l’accesso alla Pagina', 'https://www.facebook.com/settings/?tab=profile_access']],
    come: 'Passa alla Pagina Mirion, poi Impostazioni → Accesso alla Pagina → Aggiungi. Instagram segue la Pagina.',
    ruolo: 'Accesso a Facebook con controllo parziale', esterno: 'Accesso per attività: solo contenuti o messaggi',
    lui: 'accetta l’invito che trovi nelle notifiche di Facebook.' },
  { id: 'google-cloud', nome: 'Google Cloud: progetto Mirion', icona: 'gear-six', tipo: 'invito', gruppo: GOOGLE,
    link: [['Apri IAM del progetto', `https://console.cloud.google.com/iam-admin/iam?project=${PROGETTO_GOOGLE}`],
      ['Utenti di test', `https://console.cloud.google.com/auth/audience?project=${PROGETTO_GOOGLE}`]],
    come: 'IAM → Concedi l’accesso: la sua email Google e il ruolo. Finché l’app è «in test», aggiungi la stessa email anche fra gli Utenti di test, se no non può fare «Accedi con Google».',
    ruolo: 'Editor', esterno: 'Visualizzatore',
    lui: 'apri console.cloud.google.com con il tuo account Google: il progetto Mirion compare da solo.' },
  { id: 'google-profilo', nome: 'Profilo dell’attività su Google', icona: 'target', tipo: 'invito', gruppo: GOOGLE, dati: true,
    link: [['Apri il Profilo dell’attività', 'https://business.google.com/locations']],
    come: 'Scheda dell’attività → Persone e accesso → Aggiungi: la sua email Google.',
    ruolo: 'Gestore', esterno: 'Gestore (toglilo a lavoro finito)',
    lui: 'accetta l’invito che ti arriva via email da Google.' },
  { id: 'youtube', nome: 'Canale YouTube', icona: 'arrow-square-out', tipo: 'invito', gruppo: GOOGLE,
    link: [['Apri YouTube Studio', 'https://studio.youtube.com/']],
    come: 'Impostazioni → Autorizzazioni → Invita: la sua email Google.',
    ruolo: 'Editor', esterno: 'Visualizzatore',
    lui: 'accetta l’invito via email, poi apri studio.youtube.com e scegli il canale Mirion.' },
  { id: 'microsoft', nome: 'Microsoft: app Mirion (Outlook)', icona: 'desktop', tipo: 'invito', gruppo: 'Microsoft 365: Outlook e calendario',
    link: [['Apri Microsoft Entra', 'https://entra.microsoft.com/']],
    come: 'Utenti → Nuovo utente → Invita utente esterno con la sua email; poi Registrazioni app → Mirion → Proprietari → Aggiungi.',
    ruolo: 'Proprietario dell’app', esterno: 'Ospite, senza essere proprietario',
    lui: 'accetta l’invito via email di Microsoft con il tuo account.' },
  { id: 'tiktok', nome: 'TikTok for Developers', icona: 'target', tipo: 'invito', gruppo: 'TikTok',
    link: [['Apri TikTok for Developers', 'https://developers.tiktok.com/apps/']],
    come: 'Organizzazione dell’app → Members → Invite: la sua email. L’app deve stare in un’organizzazione, non nel profilo personale.',
    ruolo: 'Admin', esterno: 'Member',
    lui: 'accetta l’invito via email e accedi a developers.tiktok.com con il tuo TikTok.' },
  { id: 'linkedin', nome: 'LinkedIn Developers', icona: 'briefcase', tipo: 'invito', gruppo: 'LinkedIn',
    link: [['Apri le app LinkedIn', 'https://www.linkedin.com/developers/apps']],
    come: 'App Mirion → Team members → Add team member: la sua email di LinkedIn.',
    ruolo: 'Developer', esterno: 'Analyst (vede i numeri e basta)',
    lui: 'conferma l’invito che ti arriva via email da LinkedIn.' },
  { id: 'stripe', nome: 'Stripe: incassi e abbonamenti', icona: 'check-square', tipo: 'invito', gruppo: 'Stripe', dati: true,
    link: [['Apri il team di Stripe', 'https://dashboard.stripe.com/settings/team']],
    come: 'Team → Nuovo membro: la sua email e il ruolo.',
    ruolo: 'Sviluppatore', esterno: 'Solo visualizzazione',
    lui: 'accetta l’invito via email di Stripe (ti crei l’accesso con la tua email).' },
  { id: 'calcom', nome: 'Cal.com: prenotazioni', icona: 'calendar-dots', tipo: 'invito', gruppo: 'Cal.com', dati: true,
    link: [['Apri i team di Cal.com', 'https://app.cal.com/teams']],
    come: 'Il team → Membri → Aggiungi: la sua email. Serve un team su Cal.com.',
    ruolo: 'Membro', esterno: 'Membro (toglilo a lavoro finito)',
    lui: 'accetta l’invito via email di Cal.com.' },
  { id: 'anthropic', nome: 'Anthropic: Claude (Haiku)', icona: 'sparkle', tipo: 'invito', gruppo: 'Claude',
    link: [['Apri i membri della Console', 'https://console.anthropic.com/settings/members']],
    come: 'Members → Invite: la sua email. Con il ruolo Developer si crea la SUA chiave; i consumi restano sul conto di Mirion.',
    ruolo: 'Developer', esterno: 'User (prova Claude, niente chiavi)',
    lui: 'accetta l’invito via email; se ti serve una chiave te la crei tu in API keys, e non la mandi a nessuno.' },
  { id: 'supabase', nome: 'Supabase: Mirion Fit online', icona: 'device-mobile', tipo: 'invito', dati: true,
    link: [['Apri Supabase', 'https://supabase.com/dashboard/org']],
    come: 'L’organizzazione → Team → Invite: la sua email e il ruolo.',
    ruolo: 'Developer', esterno: 'Read-only',
    lui: 'accetta l’invito via email di Supabase con il tuo account GitHub o la tua email.' },
  { id: 'telegram', nome: 'Telegram: il bot di Mirion', icona: 'paper-plane-tilt', tipo: 'invito', gruppo: 'Telegram',
    link: [['Apri Telegram', 'https://web.telegram.org/']],
    come: 'Un bot non si condivide: aggiungi la persona al gruppo dove scrive il bot di Mirion. Il token resta tuo.',
    ruolo: 'Membro del gruppo', esterno: 'Membro del gruppo',
    lui: 'entra nel gruppo Telegram dal link che ti arriva.' },
  { id: 'mirion', nome: 'Mirion stessa', icona: 'house', tipo: 'suo',
    link: [['Apri la Squadra', '#scrivania?sezione=squadra']],
    come: 'Nome utente e password della sua Mirion si fanno dalla Squadra della scrivania: è lì che si danno e si tolgono.',
    lui: 'apri la tua Mirion ed entra con il nome utente che ti è arrivato.' },
  { id: 'personali', nome: 'Posta, calendario e banca', icona: 'lock', tipo: 'suo',
    come: 'Gmail, Outlook, Google Calendar e il conto in banca sono di ognuno: non si invita nessuno, ognuno li collega dalla sua Mirion con il suo account (Flussi → Le API).',
    lui: 'collega la tua posta, il tuo calendario e, se vuoi, la tua banca dalla tua Mirion (Flussi → Le API).' },
]

// il registro: { persone: [{ id, nome, email, esterno }], accessi: { servizio: { persona: { stato: 'invitato'|'dentro', dal } } }, extra: [servizi aggiunti] }
const CHIAVE = 'mirion:accessi-servizi'
const leggi = () => { try { const d = JSON.parse(localStorage.getItem(CHIAVE)); return { persone: d?.persone ?? [], accessi: d?.accessi ?? {}, extra: d?.extra ?? [] } } catch { return { persone: [], accessi: {}, extra: [] } } }
const scrivi = d => { try { localStorage.setItem(CHIAVE, JSON.stringify(d)) } catch { notifica('Non riesco a ricordarlo su questo computer.', { tipo: 'sempre' }) } }
const data = iso => iso ? iso.split('-').reverse().join('/') : ''
const nuovoId = () => Math.random().toString(36).slice(2, 9)
const esterno = url => /^https?:/.test(url)

let scelta = null // la persona che si sta guardando (null: tutti)

export function dashboardAccessi () {
  const box = el('div', { class: 'accessi-servizi' })
  let chiavi = null // i gruppi con le chiavi (solo «c'è»), dal server
  const rifai = () => disegna(box, chiavi, rifai)
  api('/api/impostazioni').then(c => { chiavi = c; rifai() }).catch(() => { chiavi = []; rifai() })
  rifai()
  return box
}

function disegna (box, chiavi, rifai) {
  const d = leggi()
  const tutti = [...SERVIZI, ...d.extra.map(x => ({ ...x, tipo: 'invito', icona: 'plus', mio: true }))]
  const daInvitare = tutti.filter(s => s.tipo === 'invito')
  if (scelta && !d.persone.some(p => p.id === scelta)) scelta = null
  const persona = d.persone.find(p => p.id === scelta)
  const stato = (s, p) => d.accessi[s.id]?.[p.id]?.stato ?? null
  const cambia = (s, p, nuovo) => {
    const x = leggi(); x.accessi[s.id] ??= {}
    if (nuovo) x.accessi[s.id][p.id] = { stato: nuovo, dal: oggiISO() }; else delete x.accessi[s.id][p.id]
    scrivi(x); rifai()
  }
  const dentro = d.persone.reduce((t, p) => t + daInvitare.filter(s => stato(s, p) === 'dentro').length, 0)
  const invitati = d.persone.reduce((t, p) => t + daInvitare.filter(s => stato(s, p) === 'invitato').length, 0)
  const collegati = daInvitare.filter(s => collegato(s, chiavi) === true).length

  const regola = el('section', { class: 'fascia accessi-regola' },
    el('div', { class: 'accessi-regola-testo' },
      el('small', { class: 'sezione-marchio', testo: 'Come si dà un accesso' }),
      el('h2', { testo: 'Si invita la persona, con il suo account' }),
      el('p', { testo: 'Ogni servizio ha la sua pagina per aggiungere un collaboratore: qui c’è il link diretto, il ruolo da dare e cosa deve fare chi entra. Le chiavi non si mostrano e non si mandano mai: se a qualcuno serve una chiave, se la crea lui dal suo accesso. Quando ha finito, si toglie da lì e si segna qui.' })),
    el('div', { class: 'accessi-numeri' },
      numero(daInvitare.length, 'servizi'), numero(collegati, 'collegati a Mirion'), numero(d.persone.length, 'persone'),
      numero(dentro, 'accessi dati'), numero(invitati, 'inviti in attesa', invitati > 0)))

  // le persone: una chip per persona (tocca per vedere cosa le manca), + per aggiungerne
  const nome = el('input', { name: 'nome', placeholder: 'Nome', required: true, autocomplete: 'off', maxlength: 60 })
  const email = el('input', { name: 'email', type: 'email', placeholder: 'Email (quella dei suoi account)', autocomplete: 'off' })
  const est = el('input', { type: 'checkbox', name: 'esterno' })
  const aggiungi = el('form', { class: 'accessi-aggiungi', onsubmit: e => {
    e.preventDefault()
    const x = leggi(); const p = { id: nuovoId(), nome: nome.value.trim(), email: email.value.trim(), esterno: est.checked }
    if (!p.nome) return
    x.persone.push(p); scrivi(x); scelta = p.id; rifai()
  } }, nome, email, el('label', { class: 'accessi-spunta' }, est, 'È un esterno'), el('button', { class: 'primario' }, ic('user-plus'), ' Aggiungi'))
  const chip = p => {
    const ha = daInvitare.filter(s => stato(s, p) === 'dentro').length
    return el('button', { type: 'button', class: 'accessi-chip', 'aria-pressed': String(p.id === scelta), onclick: () => { scelta = p.id === scelta ? null : p.id; rifai() } },
      el('b', { testo: p.nome }), p.esterno ? el('span', { class: 'accessi-tag', testo: 'esterno' }) : null, el('span', { class: 'piccolo', testo: `${ha} di ${daInvitare.length}` }))
  }
  const persone = el('section', { class: 'fascia accessi-persone' },
    el('div', { class: 'accessi-cima' }, el('h3', { testo: 'Chi entra' }),
      el('span', { class: 'sopra piccolo', testo: d.persone.length ? 'Tocca una persona per vedere solo cosa le manca' : 'Aggiungi la prima persona: Sava, un collaboratore, un esterno' })),
    d.persone.length ? el('div', { class: 'accessi-chips' }, ...d.persone.map(chip)) : null,
    aggiungi,
    persona ? schedaPersona(persona, daInvitare, stato, rifai) : null)

  const lista = tutti.filter(s => !persona || s.tipo === 'suo' || stato(s, persona) !== 'dentro')
  const carte = el('div', { class: 'accessi-griglia' }, ...lista.map(s => carta(s, d.persone, persona, stato, cambia, collegato(s, chiavi), rifai)))
  box.replaceChildren(regola, persone,
    el('div', { class: 'accessi-cima accessi-titolo' }, el('h3', { testo: persona ? `Cosa manca a ${persona.nome}` : 'I servizi' }),
      el('span', { class: 'sopra piccolo', testo: persona ? (lista.length ? 'Quelli che ha già sono nascosti' : 'Ha già tutto') : 'Il link porta dritto alla pagina dove si aggiunge una persona' })),
    carte, nuovoServizio(rifai))
}

const numero = (n, cosa, attento) => el('div', { class: 'accessi-numero' + (attento ? ' attento' : '') }, el('b', { testo: String(n) }), el('span', { testo: cosa }))

// true: le chiavi ci sono · false: mancano · null: non si sa o non serve
function collegato (s, chiavi) {
  if (!s.gruppo || !chiavi?.length) return null
  const campi = chiavi.filter(c => c.gruppo === s.gruppo && !c.interno)
  return campi.length ? campi.some(c => c.presente) : null
}

function carta (s, persone, persona, stato, cambia, coll, rifai) {
  const pill = s.tipo === 'suo' ? el('span', { class: 'flusso-stato daconfermare' }, el('i'), 'ognuno il suo')
    : coll === true ? el('span', { class: 'flusso-stato ok' }, el('i'), 'collegato') : coll === false ? el('span', { class: 'flusso-stato attenzione' }, el('i'), 'da collegare') : null
  const links = (s.link ?? []).map(([t, url], i) => el('a', { class: i ? 'secondario accessi-link' : 'primario accessi-link', href: url, ...(esterno(url) ? { target: '_blank', rel: 'noopener' } : {}) }, t, esterno(url) ? ic('arrow-square-out') : null))
  const chi = s.tipo === 'invito' ? (persona ? [persona] : persone) : []
  return el('article', { class: 'fascia accessi-carta' + (s.tipo === 'suo' ? ' suo' : '') },
    el('header', { class: 'accessi-carta-cima' }, el('span', { class: 'sezione-segno', 'aria-hidden': 'true' }, ic(s.icona)), el('h3', { testo: s.nome }), pill),
    s.come ? el('p', { class: 'accessi-come', testo: s.come }) : null,
    s.ruolo ? el('dl', { class: 'accessi-ruoli' },
      el('dt', { testo: 'Ruolo da dare' }), el('dd', { testo: s.ruolo }),
      s.esterno ? el('dt', { testo: 'A un esterno' }) : null, s.esterno ? el('dd', { testo: s.esterno }) : null) : null,
    s.dati ? el('p', { class: 'accessi-dati' }, ic('warning'), ' Chi entra vede dati dei clienti: segnalo nel registro dei trattamenti (a un esterno serve anche la nomina a responsabile).') : null,
    links.length ? el('div', { class: 'bottoni accessi-bottoni' }, ...links) : null,
    chi.length ? el('ul', { class: 'accessi-chi' }, ...chi.map(p => riga(s, p, stato(s, p), cambia, persona))) : null,
    s.mio ? el('button', { type: 'button', class: 'quieto piccolo accessi-via', onclick: () => {
      const x = leggi(); x.extra = x.extra.filter(e => e.id !== s.id); delete x.accessi[s.id]; scrivi(x); rifai()
    } }, ic('trash'), ' Togli questo servizio') : null)
}

// una persona dentro la carta di un servizio: nessun accesso → «Invitato» → «È dentro» → «Togli» (prima lo togli là, poi qui)
function riga (s, p, st, cambia) {
  const info = leggi().accessi[s.id]?.[p.id]
  const li = el('li', { class: 'accessi-riga ' + (st ?? 'no') })
  const nomeP = el('span', { class: 'accessi-nome' }, el('b', { testo: p.nome }), el('span', { class: 'piccolo', testo: st === 'dentro' ? `dentro dal ${data(info.dal)}` : st === 'invitato' ? `invitato il ${data(info.dal)}` : (p.esterno ? 'da invitare · esterno' : 'da invitare') }))
  const btn = (testo, fa, cls = 'quieto') => el('button', { type: 'button', class: cls + ' piccolo', onclick: fa }, testo)
  const az = (...b) => el('span', { class: 'accessi-azioni' }, ...b)
  if (st === 'dentro') {
    li.append(nomeP, az(btn('Togli', () => {
      const primo = s.link?.[0]?.[1]
      if (primo && esterno(primo)) window.open(primo, '_blank', 'noopener')
      li.replaceChildren(el('span', { class: 'accessi-nome' }, el('b', { testo: `Togli ${p.nome} anche là` }), el('span', { class: 'piccolo', testo: primo && esterno(primo) ? 'Ti ho aperto la pagina: rimuovilo, poi conferma qui.' : 'Rimuovilo dal servizio, poi conferma qui.' })),
        az(btn('Fatto, tolto', () => { cambia(s, p, null); notifica(`${p.nome} non ha più accesso a ${s.nome}.`, { tipo: 'sempre' }) }, 'secondario'), btn('Annulla', () => cambia(s, p, 'dentro'))))
    })))
  } else if (st === 'invitato') li.append(nomeP, az(btn('È dentro', () => cambia(s, p, 'dentro'), 'secondario'), btn('Annulla', () => cambia(s, p, null))))
  else li.append(nomeP, az(btn('Invitato', () => cambia(s, p, 'invitato'), 'secondario'), btn('Già dentro', () => cambia(s, p, 'dentro'))))
  return li
}

// la scheda della persona scelta: le istruzioni da mandarle, già pronte (senza nessuna chiave), e via la persona
function schedaPersona (p, servizi, stato, rifai) {
  const manca = servizi.filter(s => stato(s, p) !== 'dentro')
  const testo = istruzioni(p, manca)
  const aperti = servizi.filter(s => stato(s, p))
  return el('div', { class: 'accessi-scheda' },
    el('p', { class: 'sopra', testo: `${p.nome}${p.email ? ' · ' + p.email : ''}${p.esterno ? ' · esterno: ruoli leggeri' : ''}` }),
    el('div', { class: 'bottoni' },
      el('button', { type: 'button', class: 'primario', onclick: async () => {
        try { await navigator.clipboard.writeText(testo); notifica(`Istruzioni per ${p.nome} copiate: incollale in un messaggio.`, { tipo: 'sempre' }) } catch { notifica('Non riesco a copiare: le trovi qui sotto.', { tipo: 'sempre' }) }
      } }, ic('copy'), ` Copia le istruzioni per ${p.nome}`),
      p.email ? el('a', { class: 'secondario', href: `mailto:${encodeURIComponent(p.email)}?subject=${encodeURIComponent('Gli accessi a Mirion')}&body=${encodeURIComponent(testo)}` }, ic('paper-plane-right'), ' Mandale per email') : null,
      el('button', { type: 'button', class: 'quieto', onclick: e => {
        if (aperti.length && e.currentTarget.dataset.sicuro !== '1') {
          e.currentTarget.dataset.sicuro = '1'; e.currentTarget.lastChild.textContent = ` Ha ancora ${aperti.length} accessi: tocca ancora per toglierla lo stesso`
          return
        }
        const x = leggi(); x.persone = x.persone.filter(q => q.id !== p.id); for (const a of Object.values(x.accessi)) delete a[p.id]
        scrivi(x); scelta = null; rifai()
      } }, ic('trash'), ' Togli la persona')),
    el('details', { class: 'accessi-testo' }, el('summary', { testo: 'Leggi le istruzioni' }), el('pre', { testo })))
}

export function istruzioni (p, servizi) {
  const righe = servizi.map(s => `• ${s.nome}: ${s.lui ?? 'accetta l’invito che ti arriva via email.'} Ruolo: ${p.esterno ? s.esterno : s.ruolo}.`)
  return [`Ciao ${p.nome}, ti sto dando accesso ai servizi di Mirion${p.email ? ` sulla tua email ${p.email}` : ''}.`, '',
    righe.length ? 'Ti arrivano questi inviti:' : 'Hai già tutti gli accessi.', ...righe, '',
    'Nessuno ti manderà chiavi o password: entri sempre con il tuo account. Se ti serve una chiave, te la crei tu dal tuo accesso e non la passi a nessuno.',
    'Quando hai finito o non ti serve più un servizio, dimmelo e lo tolgo.'].join('\n')
}

// un servizio che non è in elenco (un’estensione nuova, un programma del cliente): nome, link della pagina per invitare, ruolo
function nuovoServizio (rifai) {
  const campo = (name, placeholder, extra = {}) => el('input', { name, placeholder, autocomplete: 'off', ...extra })
  return el('details', { class: 'fascia accessi-nuovo' }, el('summary', {}, ic('plus'), ' Aggiungi un servizio che non c’è'),
    el('form', { class: 'accessi-aggiungi', onsubmit: e => {
      e.preventDefault()
      const f = Object.fromEntries(new FormData(e.target))
      const x = leggi()
      x.extra.push({ id: 'x-' + nuovoId(), nome: f.nome.trim(), link: f.link.trim() ? [['Apri dove si invita', f.link.trim()]] : [], ruolo: f.ruolo.trim() || 'quello più basso che basta', esterno: f.esterno.trim() || f.ruolo.trim() || 'il più basso', come: f.come.trim() || null })
      scrivi(x); rifai()
    } },
    campo('nome', 'Nome del servizio', { required: true, maxlength: 60 }), campo('link', 'Link della pagina dove si invita (https://…)', { type: 'url' }),
    campo('ruolo', 'Ruolo da dare'), campo('esterno', 'Ruolo per un esterno'), campo('come', 'Come si fa, in una riga'),
    el('button', { class: 'primario', testo: 'Aggiungi' })))
}
