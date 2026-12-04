// I posti di Mirion e le prenotazioni (Marco e Sava, 2-12-2026). Le regole decise da Marco, una per una:
//   - 4 settori aperti: B&B e case vacanza, artigiani, estetica e parrucchieri, palestre (dal 2-12 al posto di ristoranti e
//     agriturismi: Marco, «al posto di ristoranti metti le palestre», con Mirion Fit per iscritti e trainer e la promozione di Fit).
//     Dal 3-12 (Marco: «devono esserci 6 pagine diverse con prezzi diversi») anche guide alpine e agenzie immobiliari: 6 settori,
//     come le demo. Prezzi dal listino del 30-11 (guide = «Professionista»; immobiliare = listino di Uno Case).
//   - ALPHA: 2 posti per settore. Niente avvio e niente canone fino al 31-3-2027; dal 1-4 il canone parte da solo (a meno che
//     il cliente non disdica prima), con il 20% di sconto per 12 mesi. I costi vivi li paghiamo noi fino a un tetto.
//   - BETA: si apre in un settore appena i suoi 2 posti Alpha sono prenotati. 10 posti per settore. Avvio scontato del 50% se
//     prenota entro il 31-12-2026, poi del 30%; un mese di prova, poi il canone pieno.
//   - Esauriti anche i posti Beta, si entra in lista d'attesa.
// Fino al 31-12 non si incassa niente: la prenotazione non costa e non impegna; il modulo da firmare lo manda Sava.
// Il contatore conta solo prenotazioni vere: un posto si libera solo se Marco annulla la prenotazione dalla casella Alpha.

export const SCADENZA_SCONTO = '2026-12-31' // ultimo giorno con l'avvio Beta gratis
export const FINE_ALPHA = '2027-03-31'
export const POSTI_ALPHA = 2
export const POSTI_BETA = 10

const PACCHETTI = { base: 'Senza IA', ia: 'Con IA', agenti: 'Con agenti' }
const piccole = { canone: { base: 49, ia: 79, agenti: 119 }, avvio: { base: 290, ia: 490, agenti: 790 } }
export const SETTORI = {
  bb: { nome: 'B&B, case vacanza e Airbnb', prefisso: 'BB', canone: { base: 39, ia: 59, agenti: 99 }, avvio: { base: 190, ia: 290, agenti: 490 } },
  artigiani: { nome: 'Artigiani e imprese', prefisso: 'AR', ...piccole },
  estetica: { nome: 'Estetica e parrucchieri', prefisso: 'BE', ...piccole },
  // le palestre al prezzo del listino del 30-11 (scelto da Marco il 2-12): dentro anche Mirion Fit per trainer e iscritti
  palestre: { nome: 'Palestre e centri fitness', prefisso: 'PA', canone: { base: 199, ia: 299, agenti: 449 }, avvio: { base: 490, ia: 790, agenti: 1190 } },
  guide: { nome: 'Guide alpine e maestri di sci', prefisso: 'GA', canone: { base: 35, ia: 55, agenti: 85 }, avvio: { base: 190, ia: 290, agenti: 490 } },
  // all'agenzia l'avvio è lavoro vero (portali, feed, import degli immobili): entro il 31-12 è a metà, non gratis
  immobiliare: { nome: 'Agenzie immobiliari', prefisso: 'IM', canone: { base: 149, ia: 199, agenti: 329 }, avvio: { base: 1200, ia: 1800, agenti: 2800 }, scontoAvvioEntro: 0.5 }
}
// il settore si capisce anche dal codice della tessera (BB-…, AR-…, BE-…, PA-…)
export function settoreDa (testo) {
  const s = String(testo ?? '').trim().toLowerCase()
  if (SETTORI[s]) return s
  const p = s.slice(0, 2).toUpperCase()
  return Object.keys(SETTORI).find(k => SETTORI[k].prefisso === p) ?? null
}

const tondo = n => Math.round(n)
// i prezzi di un settore, già calcolati per la pagina (così pagina e server dicono gli stessi numeri)
export function prezzi (settore, oggi = new Date()) {
  const s = SETTORI[settore]
  // deciso da Marco il 2-12-2026: avvio gratis per chi prenota entro il 31-12, poi avvio pieno
  // dal 3-12-2026 22:43 (Marco: «l'avvio è troppo alto», poi «pubblica»): niente più costo di avvio per nessuno, in tutti i settori.
  // I numeri vecchi restano in SETTORI solo per memoria; qui avvio è sempre 0 e non c'è più lo sconto.
  const scontoAvvio = 0
  return Object.fromEntries(Object.keys(PACCHETTI).map(k => [k, {
    nome: PACCHETTI[k],
    canone: s.canone[k],
    avvio: 0,
    alpha: { avvio: 0, canoneFinoAl: FINE_ALPHA, canoneDopo: tondo(s.canone[k] * 0.8), mesiSconto: 12 },
    beta: { avvio: 0, scontoAvvio, scontoFinoAl: null, mesiProva: 1, canone: s.canone[k] }
  }]))
}

const mailBuona = m => typeof m === 'string' && /^[^\s@]{1,64}@[^\s@]{1,190}\.[a-z]{2,}$/i.test(m.trim())
const telBuono = t => /^[+\d][\d\s./-]{5,19}$/.test(String(t ?? '').trim())
const pulito = (s, n = 120) => String(s ?? '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n)
const MAX_AL_GIORNO = 200 // prenotazioni + richieste al giorno in tutto: oltre, qualcosa non va (o qualcuno gioca)

export function creaPosti ({ kv, ora, casuale, no }) {
  const tutte = async () => (await kv.lista('pren:')).map(x => x.v)
  const valide = l => l.filter(p => p.stato !== 'annullata')

  async function stato () {
    const l = valide(await tutte())
    const oggi = ora()
    return Object.fromEntries(Object.entries(SETTORI).map(([k, s]) => {
      const a = l.filter(p => p.settore === k && p.fase === 'alpha').length
      const b = l.filter(p => p.settore === k && p.fase === 'beta').length
      const alpha = { posti: POSTI_ALPHA, presi: Math.min(a, POSTI_ALPHA), liberi: Math.max(0, POSTI_ALPHA - a) }
      const beta = { posti: POSTI_BETA, presi: Math.min(b, POSTI_BETA), liberi: Math.max(0, POSTI_BETA - b), aperta: alpha.liberi === 0 }
      return [k, { nome: s.nome, alpha, beta, attesa: l.filter(p => p.settore === k && p.fase === 'attesa').length, prezzi: prezzi(k, oggi) }]
    }))
  }

  async function contaOggi () {
    const k = 'pren-giorno:' + ora().toISOString().slice(0, 10)
    const n = ((await kv.leggi(k))?.n ?? 0) + 1
    if (n > MAX_AL_GIORNO) no(429, 'Oggi sono arrivate troppe richieste: riprova domani o chiamaci.')
    await kv.scrivi(k, { n })
  }

  function persona (corpo) {
    const nome = pulito(corpo.nome, 80), mail = pulito(corpo.mail, 200).toLowerCase(), telefono = pulito(corpo.telefono, 20)
    if (!nome) no(400, 'Scrivi il tuo nome.')
    if (!telBuono(telefono)) no(400, 'Scrivi un numero di telefono valido.')
    if (!mailBuona(mail)) no(400, 'Scrivi una mail valida.')
    if (corpo.consenso !== true) no(400, 'Serve il consenso per ricontattarti.')
    if (pulito(corpo.sito, 10)) no(400, 'Richiesta non valida.') // il campo trappola: lo riempiono solo i programmi automatici
    return { nome, mail, telefono, comune: pulito(corpo.comune, 60) }
  }

  // una prenotazione: va nel primo posto libero (Alpha, poi Beta se aperta, poi lista d'attesa)
  async function prenota (corpo) {
    const settore = settoreDa(corpo.settore) ?? settoreDa(corpo.tessera)
    if (!settore) no(400, 'Scegli il tuo settore.')
    const pacchetto = PACCHETTI[corpo.pacchetto] ? corpo.pacchetto : no(400, 'Scegli un pacchetto.')
    const chi = persona(corpo)
    const struttura = pulito(corpo.struttura, 80)
    if (!struttura) no(400, 'Scrivi il nome della tua attività.')
    const l = valide(await tutte())
    if (l.some(p => p.mail === chi.mail && p.settore === settore)) no(409, 'Questa mail ha già un posto prenotato: ti richiamiamo noi. Per cambiare qualcosa chiamaci.')
    await contaOggi()
    const s = (await stato())[settore]
    const fase = s.alpha.liberi > 0 ? 'alpha' : s.beta.liberi > 0 ? 'beta' : 'attesa'
    const quando = ora().toISOString()
    const p = {
      id: casuale(9), settore, pacchetto, fase, ...chi, struttura, tessera: pulito(corpo.tessera, 20).toUpperCase(),
      prezzi: prezzi(settore, ora())[pacchetto], stato: 'nuova', creata: quando, consenso: quando
    }
    await kv.scrivi('pren:' + p.id, p)
    const numero = fase === 'attesa' ? s.attesa + 1 : (fase === 'alpha' ? s.alpha.presi : s.beta.presi) + 1
    return { ok: true, fase, numero, settore: s.nome, pacchetto: PACCHETTI[pacchetto], prezzi: p.prezzi }
  }

  // «Vorrei un invito»: dal biglietto da visita generico, senza codice. Sava richiama e decide se dare la tessera.
  async function invito (corpo) {
    const chi = persona(corpo)
    await contaOggi()
    const r = { id: casuale(9), ...chi, attivita: pulito(corpo.attivita, 80), settore: settoreDa(corpo.settore) ?? 'altro', nota: pulito(corpo.nota, 300), stato: 'nuova', creata: ora().toISOString() }
    if (!r.attivita) no(400, 'Scrivi che attività hai.')
    await kv.scrivi('inv:' + r.id, r)
    return { ok: true }
  }

  // «La vostra lista» dalla fine della demo del settore (2-12): prima partiva solo con la mail del telefono e molti non la mandavano.
  // Chi la manda lo fa di sua mano, con il recapito che sceglie; il testo è quello che la demo prepara (V, X e note).
  async function lista (corpo) {
    const nome = pulito(corpo.nome, 80), attivita = pulito(corpo.attivita, 80), recapito = pulito(corpo.recapito, 200)
    if (!nome && !attivita) no(400, 'Scrivete il vostro nome o quello dell\'attività.')
    if (!recapito) no(400, 'Scrivete un telefono o una mail per ricontattarvi.')
    if (pulito(corpo.sito, 10)) no(400, 'Richiesta non valida.')
    await contaOggi()
    const testo = String(corpo.testo ?? '').replace(/[\u0000-\u0009\u000b-\u001f]/g, ' ').slice(0, 6000)
    const r = { id: casuale(9), nome, attivita, comune: pulito(corpo.comune, 60), recapito, ricontatto: pulito(corpo.ricontatto, 20),
      tessera: pulito(corpo.tessera, 20).toUpperCase(), settore: settoreDa(corpo.settore) ?? settoreDa(corpo.tessera) ?? 'altro', testo, stato: 'nuova', creata: ora().toISOString(),
      origine: corpo.origine === 'idea' ? 'idea' : 'demo' } // 2-12: anche «La tua idea» del sito (mirionsoftware.com/idea/) arriva qui
    await kv.scrivi('lista:' + r.id, r)
    return { ok: true }
  }

  return {
    async gestisci (m, p, corpo, admin) {
      if (m === 'GET' && p === '/posti') return { settori: await stato(), aggiornato: ora().toISOString() }
      if (m === 'POST' && p === '/prenota') return prenota(corpo)
      if (m === 'POST' && p === '/invito') return invito(corpo)
      if (m === 'POST' && p === '/lista') return lista(corpo)
      if (p === '/admin/prenotazioni' && m === 'GET') {
        await admin()
        const ordina = l => l.sort((a, b) => b.creata.localeCompare(a.creata))
        return { prenotazioni: ordina(await tutte()), inviti: ordina((await kv.lista('inv:')).map(x => x.v)), liste: ordina((await kv.lista('lista:')).map(x => x.v)), settori: await stato() }
      }
      if (p === '/admin/prenotazione' && m === 'POST') {
        await admin()
        const tipo = corpo.tipo === 'invito' ? 'inv:' : corpo.tipo === 'lista' ? 'lista:' : 'pren:'
        const x = await kv.leggi(tipo + String(corpo.id ?? '')); if (!x) no(404, 'Non trovata.')
        if (!['nuova', 'richiamata', 'firmata', 'annullata'].includes(corpo.stato)) no(400, 'Stato non valido.')
        x.stato = corpo.stato; x.cambiata = ora().toISOString()
        await kv.scrivi(tipo + x.id, x)
        return { ok: true }
      }
      return undefined
    }
  }
}
