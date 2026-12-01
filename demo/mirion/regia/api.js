// La scheda «API» della regia (30-11, Marco: «l'importante è che le API inserite funzionino e posso visualizzare quanto vengono usate»).
// Due cose per ogni servizio collegato: se funziona adesso (le rotte di stato che ci sono già: /api/meta, /api/google…) e quanto si usa
// (/api/uso-api, il contatore unico del server: chiamate, errori, giorni). Il contatore arriva con la versione 0.1.65: finché manca,
// la scheda mostra lo stato e i consumi di Claude, che il server tiene già, e lo dice. Niente chiavi qui: solo sì/no e numeri.

export const SERVIZI = [
  { id: 'claude', nome: 'Claude (Haiku)', stato: 'claude', stanza: '../index.html#claude' },
  { id: 'google', nome: 'Google (Gmail, Calendar, Drive)', stato: 'google' },
  { id: 'meta', nome: 'Meta (Facebook, Instagram)', stato: 'meta' },
  { id: 'whatsapp', nome: 'WhatsApp', stato: 'meta', campo: 'whatsapp' },
  { id: 'stripe', nome: 'Stripe', stato: 'stripe' },
  { id: 'telegram', nome: 'Telegram', stato: 'telegram' },
  { id: 'calcom', nome: 'Cal.com', stato: 'calcom' },
  { id: 'microsoft', nome: 'Microsoft', stato: 'microsoft' },
  { id: 'linkedin', nome: 'LinkedIn', stato: 'linkedin' },
  { id: 'tiktok', nome: 'TikTok', stato: 'tiktok' }
]

// lo stato in tre parole, da quello che risponde la rotta del servizio
export function comeSta (servizio, s) {
  if (!s) return { classe: 'spento', testo: 'Non risponde' }
  if (servizio.id === 'claude') return s.pronto ? { classe: 'bene', testo: 'Collegato' } : { classe: 'spento', testo: 'Non collegato' }
  const collegato = servizio.campo ? s[servizio.campo] : s.token
  if (!collegato) return { classe: 'spento', testo: 'Non collegato' }
  if (s.problema && !servizio.campo) return { classe: 'male', testo: 'Collegato, ma non risponde', dettaglio: s.problema }
  return { classe: 'bene', testo: s.chi ? `Collegato come ${s.chi}` : (s.prova ? 'Collegato (chiave di prova)' : 'Collegato') }
}

const usd = v => '$' + (v ?? 0).toFixed(2).replace('.', ',')
const n = v => (v ?? 0).toLocaleString('it-IT')
const quando = q => q ? new Date(q).toLocaleString('it-IT', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : 'mai'

// la striscia dei 30 giorni: una colonna per giorno, alta quanto le chiamate; in rosso la parte di errori
function striscia (el, giorni) {
  const max = Math.max(1, ...giorni.map(g => g.chiamate))
  return el('div', { class: 'striscia', role: 'img', 'aria-label': `Chiamate degli ultimi ${giorni.length} giorni` },
    ...giorni.map(g => el('span', { title: `${g.giorno}: ${g.chiamate} chiamate${g.errori ? ', ' + g.errori + ' errori' : ''}`, style: `--h:${Math.round(g.chiamate / max * 100)}%;--e:${g.chiamate ? Math.round(g.errori / g.chiamate * 100) : 0}%` })))
}

export async function schedaApi (pagina, { el, carta, vuoto, mirion }) {
  const g = el('div', { class: 'griglia' }); pagina.append(g)
  const [stati, uso, claude] = await Promise.all([
    Promise.all([...new Set(SERVIZI.map(s => s.stato))].map(async r => [r, await mirion(r).catch(() => null)])).then(Object.fromEntries),
    mirion('uso-api').catch(() => null),
    mirion('claude').catch(() => null)
  ])
  const conteggi = Object.fromEntries((uso?.servizi ?? []).map(s => [s.servizio, s]))
  if (!uso) pagina.prepend(el('p', { class: 'avviso' }, 'Il conto delle chiamate per ogni API arriva con la versione 0.1.65 di Mirion. Per ora qui vedi se ogni API funziona e i consumi di Claude.'))
  for (const s of SERVIZI) {
    const st = comeSta(s, s.stato === 'claude' ? claude : stati[s.stato]), c = conteggi[s.id]
    const corpo = [el('p', { class: 'stato-api ' + st.classe }, el('i', {}), st.testo)]
    if (st.dettaglio) corpo.push(el('p', { class: 'vuoto' }, st.dettaglio))
    if (s.id === 'claude' && claude?.mese) {
      corpo.push(el('div', { class: 'numeri' },
        el('div', {}, el('b', {}, n(claude.oggi?.chiamate)), el('span', {}, 'oggi')),
        el('div', {}, el('b', {}, n(claude.mese.chiamate)), el('span', {}, 'nel mese')),
        el('div', {}, el('b', {}, usd(claude.mese.costo)), el('span', {}, 'spesi'))))
      if (claude.tetto) corpo.push(el('p', { class: 'vuoto' }, `Tetto del mese: ${usd(claude.tetto)} · a fine mese circa ${usd(claude.stimaFineMese)}`))
      if (claude.mese.errori) corpo.push(el('p', { class: 'vuoto' }, `${claude.mese.errori} chiamate non andate a buon fine questo mese`))
    } else if (c) {
      corpo.push(el('div', { class: 'numeri' },
        el('div', {}, el('b', {}, n(c.oggi.chiamate)), el('span', {}, 'oggi')),
        el('div', {}, el('b', {}, n(c.settimana.chiamate)), el('span', {}, '7 giorni')),
        el('div', {}, el('b', {}, n(c.mese.chiamate)), el('span', {}, '30 giorni'))))
      corpo.push(striscia(el, c.giorni))
      corpo.push(el('p', { class: 'vuoto' }, `Ultima chiamata: ${quando(c.ultima)}${c.mese.errori ? ` · ${c.mese.errori} errori in 30 giorni` : ''}${c.mese.msMedio ? ` · risponde in ${c.mese.msMedio} ms` : ''}`))
      if (c.ultimoErrore) corpo.push(el('p', { class: 'vuoto' }, `Ultimo errore: ${quando(c.ultimoErrore.quando)} (${c.ultimoErrore.stato})`))
    } else if (uso && st.classe !== 'spento') corpo.push(el('p', { class: 'vuoto' }, 'Nessuna chiamata negli ultimi 30 giorni.'))
    g.append(carta(s.nome, ...corpo))
  }
  pagina.append(el('div', { class: 'tasti' }, el('a', { href: '../index.html#impostazioni' }, 'Collega o cambia le chiavi nel centro di controllo')))
}
