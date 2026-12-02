// I collegamenti di Mirion Alpha (Marco, 29-11-2026: «fai funzionare Mirion Alpha con le API di Mirion»). Le stesse API che la
// Mirion di Marco usa sul suo PC (Flussi → Le API), ma per i clienti alpha: ognuno collega i SUOI account, mai quelli di Marco.
//  - Google (Gmail e Calendar, sola lettura): l'app Google di Mirion (progetto «Mirion», client «Mirion web») fa da porta; il cliente
//    entra con il suo account Google e Mirion legge la sua posta da leggere e il suo calendario. Finché l'app Google è «in test», il
//    cliente va aggiunto da Marco fra gli utenti di prova (Google Auth Platform → Pubblico), fino a 100.
//  - Telegram: il bot di Mirion Alpha (meglio un bot solo per l'alpha, non quello del Mirion di Marco) manda al cliente il riepilogo
//    della giornata. Il cliente lo collega premendo Avvia nel bot con il suo codice.
//  - Stripe e Cal.com: ognuno ha i suoi incassi e le sue prenotazioni, quindi la chiave è del cliente (Stripe: chiave limitata di sola
//    lettura). Restano cifrate sul server e non tornano mai al browser.
// Le chiavi delle app (Google, bot Telegram) sono segreti della funzione su Supabase, come quella di Anthropic: mai nel browser.
// I token di ogni cliente stanno in «col:<id>», cifrati con AES-GCM (chiave ALPHA_CIFRA della funzione).
// WhatsApp: ogni attività deve avere il suo numero WhatsApp Business su Meta (quello di Marco è un numero di prova), quindi per ora no.
// Microsoft, Facebook, LinkedIn, TikTok: non sono collegati neanche nel Mirion di Marco.
// Qui niente Supabase: chi lo usa passa kv (come nucleo.mjs), env (le variabili) e chiama (fetch).

export const RITORNO = 'https://mirionsoftware.com/social' // lo stesso indirizzo di ritorno del Mirion di Marco (client Google «Mirion web»)
const PERMESSI_GOOGLE = ['openid', 'email', 'https://www.googleapis.com/auth/gmail.readonly', 'https://www.googleapis.com/auth/calendar.readonly']
const MEZZORA = 30 * 60_000

export const SERVIZI = {
  google: { nome: 'Google', cosa: 'Gmail e Google Calendar, in sola lettura: la posta da leggere in Oggi e i tuoi appuntamenti nel Calendario.' },
  telegram: { nome: 'Telegram', cosa: 'Il bot di Mirion ti manda il riepilogo della giornata quando lo chiedi.' },
  stripe: { nome: 'Stripe', cosa: 'Saldo e ultimi incassi nei Conti, da mettere nelle entrate con un tocco. Serve una chiave limitata di sola lettura.' },
  calcom: { nome: 'Cal.com', cosa: 'Le prenotazioni in arrivo in Oggi e nel Calendario.' }
}

const enc = new TextEncoder(), dec = new TextDecoder()
const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b)))
const daB64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0))
const ALFABETO = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const codice = (n = 8) => [...crypto.getRandomValues(new Uint8Array(n))].map(x => ALFABETO[x % ALFABETO.length]).join('')
const modulo = o => new URLSearchParams(Object.entries(o).filter(([, v]) => v != null)).toString()

class Errore extends Error { constructor (stato, testo) { super(testo); this.stato = stato } }
const no = (stato, testo) => { throw new Errore(stato, testo) }

// dall'indirizzo incollato dal cliente (quello della pagina dove arriva dopo Google) prende code e state; va bene anche il solo codice
export function leggiCodice (testo) {
  const t = String(testo ?? '').trim()
  if (!t) return {}
  try { const u = new URL(t); return { code: u.searchParams.get('code'), state: u.searchParams.get('state'), errore: u.searchParams.get('error') } } catch {}
  return /^[\w\-/.~%]{10,}$/.test(t) ? { code: decodeURIComponent(t) } : {}
}

export function creaCollegamenti ({ kv, env = {}, chiama = globalThis.fetch, ora = () => new Date() }) {
  const adesso = () => ora().getTime()
  const appGoogle = () => Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET)
  const botTelegram = () => env.ALPHA_TELEGRAM_TOKEN || env.TELEGRAM_TOKEN || ''

  // ── la cassaforte: i token dei clienti cifrati con ALPHA_CIFRA ──
  let chiave = null
  async function laChiave () {
    if (!env.ALPHA_CIFRA) no(503, 'Il server di Mirion Alpha non ha ancora la chiave per cifrare i collegamenti: Marco rilancia «Mirion Alpha» da GitHub.')
    chiave ??= await crypto.subtle.importKey('raw', await crypto.subtle.digest('SHA-256', enc.encode('mirion-alpha-collegamenti:' + env.ALPHA_CIFRA)), 'AES-GCM', false, ['encrypt', 'decrypt'])
    return chiave
  }
  async function cifra (oggetto) {
    const iv = crypto.getRandomValues(new Uint8Array(12))
    return { iv: b64(iv), dati: b64(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await laChiave(), enc.encode(JSON.stringify(oggetto)))) }
  }
  async function decifra (x) {
    if (!x?.iv) return null
    try { return JSON.parse(dec.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: daB64(x.iv) }, await laChiave(), daB64(x.dati)))) } catch { return null }
  }
  // col:<id> = { google: {iv,dati}, …, pubblico: { google: { chi, quando }, … } }: la parte pubblica (chi è collegato e da quando) non è cifrata
  const leggiTutto = async id => (await kv.leggi('col:' + id)) ?? { pubblico: {} }
  async function leggiServizio (id, s) { return decifra((await leggiTutto(id))[s]) }
  async function salvaServizio (id, s, segreto, pubblico) {
    const t = await leggiTutto(id)
    t[s] = await cifra(segreto)
    t.pubblico = { ...(t.pubblico ?? {}), [s]: { ...pubblico, quando: ora().toISOString() } }
    await kv.scrivi('col:' + id, t)
  }
  async function togliServizio (id, s) {
    const t = await leggiTutto(id)
    delete t[s]; if (t.pubblico) delete t.pubblico[s]
    await kv.scrivi('col:' + id, t)
  }

  async function json (r, chi) {
    const j = await r.json().catch(() => ({}))
    if (!r.ok) {
      const perche = j.error?.message ?? j.error_description ?? j.description ?? j.message ?? (typeof j.error === 'string' ? j.error : null)
      no(r.status === 401 || r.status === 403 ? 401 : 502, `${chi}: ${perche ?? 'risposta ' + r.status}`)
    }
    return j
  }

  // ── Google ──
  async function tokenGoogle (id) {
    const g = await leggiServizio(id, 'google')
    if (!g) no(409, 'Google non è collegato.')
    if (Date.now() < (g.scade ?? 0) - 60_000 && g.token) return g.token
    if (!g.rinnovo) no(401, 'Google va ricollegato: premi di nuovo «Collega».')
    const r = await chiama('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: modulo({ client_id: env.GOOGLE_CLIENT_ID, client_secret: env.GOOGLE_CLIENT_SECRET, grant_type: 'refresh_token', refresh_token: g.rinnovo }) })
    const j = await r.json().catch(() => ({}))
    if (!r.ok || !j.access_token) no(401, 'Google non rinnova l\'accesso (forse l\'hai tolto dal tuo account): ricollegalo.')
    const pub = (await leggiTutto(id)).pubblico?.google ?? {}
    await salvaServizio(id, 'google', { ...g, token: j.access_token, scade: Date.now() + (j.expires_in ?? 3600) * 1000 }, { chi: pub.chi })
    return j.access_token
  }
  const google = async (id, url) => json(await chiama(url, { headers: { authorization: 'Bearer ' + await tokenGoogle(id) } }), 'Google')
  const intestazione = (m, n) => m.payload?.headers?.find(h => h.name.toLowerCase() === n.toLowerCase())?.value ?? ''

  // ── Telegram ──
  let nomeBot = null
  async function bot (metodo, corpo) {
    const t = botTelegram()
    if (!t) no(503, 'Il bot Telegram di Mirion Alpha non è ancora acceso.')
    const j = await json(await chiama(`https://api.telegram.org/bot${t}/${metodo}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(corpo ?? {}) }), 'Telegram')
    if (!j.ok) no(502, 'Telegram: ' + (j.description ?? 'errore'))
    return j.result
  }

  const lavori = {
    async stato (c) {
      const t = await leggiTutto(c.id)
      const disponibile = { google: appGoogle(), telegram: Boolean(botTelegram()), stripe: true, calcom: true }
      return {
        cifra: Boolean(env.ALPHA_CIFRA), ritorno: RITORNO,
        servizi: Object.entries(SERVIZI).map(([k, v]) => ({ id: k, ...v, disponibile: disponibile[k] && Boolean(env.ALPHA_CIFRA), collegato: Boolean(t[k]), chi: t.pubblico?.[k]?.chi ?? null, quando: t.pubblico?.[k]?.quando ?? null }))
      }
    },

    async googleAccedi (c) {
      if (!appGoogle()) no(503, 'Google non è ancora acceso su Mirion Alpha.')
      await laChiave()
      const state = 'ma-' + codice(16)
      await kv.scrivi('ostato:' + state, { id: c.id, scade: adesso() + MEZZORA })
      const u = new URL('https://accounts.google.com/o/oauth2/v2/auth')
      u.search = modulo({ client_id: env.GOOGLE_CLIENT_ID, redirect_uri: RITORNO, response_type: 'code', scope: PERMESSI_GOOGLE.join(' '), access_type: 'offline', prompt: 'consent', state, login_hint: c.mail })
      return { url: u.toString() }
    },
    async googleCodice (c, corpo) {
      if (!appGoogle()) no(503, 'Google non è ancora acceso su Mirion Alpha.')
      const { code, state, errore } = leggiCodice(corpo.indirizzo)
      if (errore) no(400, errore === 'access_denied' ? 'Su Google hai premuto Annulla, oppure il tuo account non è ancora fra quelli ammessi: chiedi a Marco.' : 'Google ha detto: ' + errore)
      if (!code) no(400, 'Incolla l\'indirizzo completo della pagina dove sei arrivato dopo Google.')
      if (state) {
        const s = await kv.leggi('ostato:' + state)
        if (!s || s.id !== c.id || s.scade < adesso()) no(400, 'Questo accesso a Google è scaduto o non è tuo: premi di nuovo «Collega».')
        await kv.togli('ostato:' + state)
      }
      const r = await chiama('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: modulo({ client_id: env.GOOGLE_CLIENT_ID, client_secret: env.GOOGLE_CLIENT_SECRET, code, grant_type: 'authorization_code', redirect_uri: RITORNO }) })
      const j = await r.json().catch(() => ({}))
      if (!r.ok || !j.access_token) no(400, 'Google non accetta il codice (forse è già stato usato): premi di nuovo «Collega».')
      let chi = null
      try { const u = await (await chiama('https://openidconnect.googleapis.com/v1/userinfo', { headers: { authorization: 'Bearer ' + j.access_token } })).json(); chi = u.email ?? null } catch {}
      await salvaServizio(c.id, 'google', { token: j.access_token, rinnovo: j.refresh_token ?? null, scade: Date.now() + (j.expires_in ?? 3600) * 1000 }, { chi })
      return { fatto: true, chi }
    },
    // la posta da leggere (in arrivo, non letta, ultimi 7 giorni): solo mittente, oggetto e le prime righe
    async posta (c) {
      const l = await google(c.id, 'https://gmail.googleapis.com/gmail/v1/users/me/messages?maxResults=12&q=' + encodeURIComponent('in:inbox is:unread newer_than:7d -category:promotions -category:social'))
      const fuori = []
      for (const m of l.messages ?? []) {
        const x = await google(c.id, `https://gmail.googleapis.com/gmail/v1/users/me/messages/${m.id}?format=metadata&metadataHeaders=From&metadataHeaders=Subject&metadataHeaders=Date`)
        const da = intestazione(x, 'From')
        fuori.push({ id: x.id, da: da.replace(/\s*<[^>]+>$/, '').replace(/^"|"$/g, '') || da, indirizzo: da.match(/<([^>]+)>/)?.[1] ?? da, oggetto: intestazione(x, 'Subject') || '(senza oggetto)', anteprima: (x.snippet ?? '').replace(/&#39;/g, '\'').replace(/&quot;/g, '"').replace(/&amp;/g, '&').slice(0, 240), quando: x.internalDate ? new Date(Number(x.internalDate)).toISOString() : null, link: `https://mail.google.com/mail/u/0/#inbox/${x.threadId}` })
      }
      return { mail: fuori }
    },
    async agenda (c, q) {
      const giorni = Math.min(60, Math.max(1, Number(q.get('giorni')) || 14))
      const da = new Date(adesso() - 86400_000), a = new Date(adesso() + giorni * 86400_000)
      const j = await google(c.id, 'https://www.googleapis.com/calendar/v3/calendars/primary/events?' + modulo({ timeMin: da.toISOString(), timeMax: a.toISOString(), singleEvents: 'true', orderBy: 'startTime', maxResults: '100' }))
      return {
        eventi: (j.items ?? []).filter(e => e.status !== 'cancelled').map(e => {
          const inizio = e.start?.dateTime ?? e.start?.date ?? ''
          const d = e.start?.dateTime ? new Date(e.start.dateTime) : null
          const ora = d ? d.toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit', timeZone: e.start?.timeZone || 'Europe/Rome' }) : null
          const giorno = d ? d.toLocaleDateString('sv-SE', { timeZone: e.start?.timeZone || 'Europe/Rome' }) : inizio.slice(0, 10)
          return { id: 'g:' + e.id, titolo: e.summary || '(senza titolo)', giorno, ora, luogo: e.location ?? null, link: e.htmlLink ?? null, fonte: 'Google Calendar' }
        })
      }
    },

    // ── Telegram: il cliente preme Avvia nel bot con il suo codice; il server lo ritrova fra i messaggi del bot ──
    async telegramCodice (c) {
      nomeBot ??= (await bot('getMe')).username
      const k = 'MA' + codice(8)
      await kv.scrivi('tgcod:' + k, { id: c.id, scade: adesso() + MEZZORA })
      return { codice: k, link: `https://t.me/${nomeBot}?start=${k}`, bot: '@' + nomeBot }
    },
    async telegramVerifica (c, corpo) {
      const k = String(corpo.codice ?? '').toUpperCase()
      const s = await kv.leggi('tgcod:' + k)
      if (!s || s.id !== c.id || s.scade < adesso()) no(400, 'Il codice è scaduto: premi di nuovo «Collega».')
      const agg = await bot('getUpdates', { limit: 100, allowed_updates: ['message'] })
      const m = agg.map(u => u.message).reverse().find(x => x?.chat && String(x.text ?? '').trim() === `/start ${k}`)
      if (!m) no(404, 'Non vedo ancora il tuo messaggio: apri il bot, premi Avvia e poi torna qui.')
      await kv.togli('tgcod:' + k)
      const chi = [m.chat.first_name, m.chat.last_name].filter(Boolean).join(' ') || (m.chat.username ? '@' + m.chat.username : 'Telegram')
      await salvaServizio(c.id, 'telegram', { chat: m.chat.id }, { chi })
      await bot('sendMessage', { chat_id: m.chat.id, text: 'Fatto: Mirion Alpha è collegata. Da Oggi puoi mandarti il riepilogo della giornata.' }).catch(() => {})
      return { fatto: true, chi }
    },
    async telegramInvia (c, corpo) {
      const t = await leggiServizio(c.id, 'telegram')
      if (!t) no(409, 'Telegram non è collegato.')
      const testo = String(corpo.testo ?? '').trim().slice(0, 3500)
      if (!testo) no(400, 'Non c\'è niente da mandare.')
      await bot('sendMessage', { chat_id: t.chat, text: testo })
      return { fatto: true }
    },

    // ── Stripe e Cal.com: la chiave è del cliente ──
    async chiave (c, s, corpo) {
      const k = String(corpo.chiave ?? '').trim()
      if (s === 'stripe' && !/^rk_(live|test)_[A-Za-z0-9]{10,}$/.test(k)) no(400, 'Serve una chiave limitata di Stripe (rk_live_… o rk_test_…), con i permessi di sola lettura su Saldo e Addebiti. Le chiavi segrete sk_ qui no.')
      if (s === 'calcom' && !/^cal_(live|test)_[A-Za-z0-9]{10,}$/.test(k)) no(400, 'La chiave di Cal.com comincia con cal_live_… (Impostazioni → Sviluppatore → Chiavi API).')
      await laChiave()
      let chi
      if (s === 'stripe') { const b = await json(await chiama('https://api.stripe.com/v1/balance', { headers: { authorization: 'Bearer ' + k } }), 'Stripe'); chi = (b.livemode ? 'conto vero' : 'conto di prova') }
      else { const j = await json(await chiama('https://api.cal.com/v2/me', { headers: { authorization: 'Bearer ' + k, 'cal-api-version': '2024-08-13' } }), 'Cal.com'); chi = j.data?.email ?? j.data?.username ?? 'Cal.com' }
      await salvaServizio(c.id, s, { chiave: k }, { chi })
      return { fatto: true, chi }
    },
    async stripe (c) {
      const s = await leggiServizio(c.id, 'stripe'); if (!s) no(409, 'Stripe non è collegato.')
      const h = { headers: { authorization: 'Bearer ' + s.chiave } }
      const euro = (x, v = 'eur') => ({ importo: (x ?? 0) / 100, valuta: String(v).toUpperCase() })
      const b = await json(await chiama('https://api.stripe.com/v1/balance', h), 'Stripe')
      const ch = await json(await chiama('https://api.stripe.com/v1/charges?limit=20', h), 'Stripe')
      return {
        disponibile: (b.available ?? []).map(x => euro(x.amount, x.currency)), inArrivo: (b.pending ?? []).map(x => euro(x.amount, x.currency)),
        incassi: (ch.data ?? []).map(x => ({ id: 's:' + x.id, ...euro(x.amount, x.currency), chi: x.billing_details?.name ?? x.billing_details?.email ?? '', cosa: x.description ?? '', giorno: new Date(x.created * 1000).toISOString().slice(0, 10), pagato: x.paid && x.status === 'succeeded', rimborsato: Boolean(x.refunded) }))
      }
    },
    async calcom (c) {
      const s = await leggiServizio(c.id, 'calcom'); if (!s) no(409, 'Cal.com non è collegato.')
      const j = await json(await chiama('https://api.cal.com/v2/bookings?status=upcoming&take=50', { headers: { authorization: 'Bearer ' + s.chiave, 'cal-api-version': '2024-08-13' } }), 'Cal.com')
      return {
        prenotazioni: (j.data ?? []).map(b => {
          const d = b.start ? new Date(b.start) : null
          return { id: 'c:' + (b.uid ?? b.id), titolo: b.title ?? 'Prenotazione', giorno: d ? d.toLocaleDateString('sv-SE', { timeZone: 'Europe/Rome' }) : null, ora: d ? d.toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Rome' }) : null, chi: b.attendees?.[0]?.name ?? '', mail: b.attendees?.[0]?.email ?? '', fonte: 'Cal.com' }
        })
      }
    }
  }

  return {
    // per la casella «Alpha» di Marco: quali servizi ha collegato un cliente (mai i token)
    async riassunto (id) { const t = await kv.leggi('col:' + id); return Object.keys(t?.pubblico ?? {}) },
    async cancella (id) { await kv.togli('col:' + id) },
    apps () { return { google: appGoogle(), telegram: Boolean(botTelegram()), cifra: Boolean(env.ALPHA_CIFRA) } },
    // c = il cliente già riconosciuto e attivo (nucleo.mjs); i collegamenti li usa solo il titolare
    async gestisci (c, { metodo: m, percorso: p, query, corpo = {} }) {
      if (c.ruolo !== 'titolare') no(403, 'I collegamenti li usa solo il titolare.')
      if (m === 'GET' && p === '/collegamenti') return lavori.stato(c)
      if (m === 'POST' && p === '/collegamenti/scollega') {
        if (!SERVIZI[corpo.servizio]) no(400, 'Servizio sconosciuto.')
        await togliServizio(c.id, corpo.servizio); return { fatto: true }
      }
      if (m === 'POST' && p === '/collegamenti/google/accedi') return lavori.googleAccedi(c)
      if (m === 'POST' && p === '/collegamenti/google/codice') return lavori.googleCodice(c, corpo)
      if (m === 'GET' && p === '/collegamenti/google/posta') return lavori.posta(c)
      if (m === 'GET' && p === '/collegamenti/google/agenda') return lavori.agenda(c, query ?? new URLSearchParams())
      if (m === 'POST' && p === '/collegamenti/telegram/codice') return lavori.telegramCodice(c)
      if (m === 'POST' && p === '/collegamenti/telegram/verifica') return lavori.telegramVerifica(c, corpo)
      if (m === 'POST' && p === '/collegamenti/telegram/invia') return lavori.telegramInvia(c, corpo)
      if (m === 'POST' && p === '/collegamenti/stripe') return lavori.chiave(c, 'stripe', corpo)
      if (m === 'GET' && p === '/collegamenti/stripe') return lavori.stripe(c)
      if (m === 'POST' && p === '/collegamenti/calcom') return lavori.chiave(c, 'calcom', corpo)
      if (m === 'GET' && p === '/collegamenti/calcom') return lavori.calcom(c)
      no(404, 'Non c\'è.')
    },
    Errore
  }
}
