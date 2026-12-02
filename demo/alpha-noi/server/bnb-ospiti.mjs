// Mirion per B&B, pezzo 2: ospiti e schedine (Marco, 2-12-2026: «va bene» al modulo online). L'host manda all'ospite un link; l'ospite
// scrive i suoi dati e quelli di chi viaggia con lui prima di arrivare; l'host controlla e con un tocco ha il file per Alloggiati Web,
// che CARICA LUI con le sue credenziali (Mirion non le chiede e non le tiene: bozza «Informativa ospiti e accordo host», 5 Legale).
// Qui solo la logica, senza rete. I dati stanno sulla prenotazione (raccolte.arrivi[]):
//   ospiti: [{ id, cognome, nome, sesso: 'M'|'F', nascita: 'AAAA-MM-GG', statoNascita, comuneNascita, provinciaNascita, cittadinanza,
//              documento?: { tipo, numero, rilascio }, residenza?, provinciaResidenza? }]   (il primo è chi registra il soggiorno: solo lui
//              ha il documento e scrive dove vive, per l'ISTAT)
//   gruppo: 'singolo' | 'famiglia' | 'gruppo'
//   modulo: { mandato, ricevuto, informativa }      schedina: { stato: 'da controllare'|'pronta'|'caricata', preparata, caricata, codici }
//
// Il file per Alloggiati Web: un record di 168 caratteri per ospite, a larghezza fissa (manuale «tracciato record» della Polizia di
// Stato; DA VERIFICARE sull'ultima versione del manuale prima del primo invio vero). Luoghi e documenti vanno scritti con i CODICI
// delle tabelle ufficiali di Alloggiati Web (Comuni, Stati, Documenti), che si scaricano dal portale con l'accesso dell'host: qui non
// si inventano. Finché un codice manca, la schedina dice quale e l'host lo scrive a mano (una volta: Mirion se lo ricorda).

export const TIPI_ALLOGGIATO = { singolo: '16', capoFamiglia: '17', capoGruppo: '18', familiare: '19', membroGruppo: '20' }
export const MAX_OSPITI = 20

const pulisci = (s, n) => String(s ?? '').replace(/[\u0000-\u001f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n)
const dataBuona = s => /^\d{4}-\d{2}-\d{2}$/.test(s ?? '') && !Number.isNaN(Date.parse(s + 'T12:00:00Z'))
const gma = iso => `${iso.slice(8, 10)}/${iso.slice(5, 7)}/${iso.slice(0, 4)}`
const notti = (a, p) => Math.round((Date.parse(p + 'T12:00:00Z') - Date.parse(a + 'T12:00:00Z')) / 86400_000)
// i caratteri che il tracciato accetta: lettere senza accenti, spazi, apostrofo
const ascii = s => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9' -]/g, ' ').toUpperCase()
const campo = (s, n) => ascii(s).slice(0, n).padEnd(n, ' ')

// l'ospite manda il modulo: si controlla e si pulisce tutto quello che arriva da fuori
export function leggiModulo (corpo, { arrivo }) {
  const errori = []
  const lista = Array.isArray(corpo?.ospiti) ? corpo.ospiti.slice(0, MAX_OSPITI) : []
  if (!lista.length) errori.push('Scrivi almeno chi registra il soggiorno.')
  if (corpo?.informativa !== true) errori.push('Serve la conferma di aver letto l\'informativa sulla privacy.')
  const ospiti = lista.map((o, i) => {
    const x = {
      cognome: pulisci(o?.cognome, 50), nome: pulisci(o?.nome, 30), sesso: o?.sesso === 'F' ? 'F' : o?.sesso === 'M' ? 'M' : '',
      nascita: dataBuona(o?.nascita) ? o.nascita : '', statoNascita: pulisci(o?.statoNascita, 60), comuneNascita: pulisci(o?.comuneNascita, 60),
      provinciaNascita: pulisci(o?.provinciaNascita, 2).toUpperCase(), cittadinanza: pulisci(o?.cittadinanza, 60)
    }
    const chi = i === 0 ? 'Chi registra il soggiorno' : `L'ospite ${i + 1}`
    if (!x.cognome || !x.nome) errori.push(`${chi}: mancano nome o cognome.`)
    if (!x.sesso) errori.push(`${chi}: manca il sesso.`)
    if (!x.nascita || x.nascita > arrivo) errori.push(`${chi}: la data di nascita non va.`)
    if (!x.statoNascita) errori.push(`${chi}: manca lo Stato di nascita.`)
    if (/^ital/i.test(x.statoNascita) && !x.comuneNascita) errori.push(`${chi}: manca il Comune di nascita.`)
    if (!x.cittadinanza) errori.push(`${chi}: manca la cittadinanza.`)
    if (i === 0) {
      const d = { tipo: pulisci(o?.documento?.tipo, 40), numero: pulisci(o?.documento?.numero, 20).toUpperCase().replace(/\s/g, ''), rilascio: pulisci(o?.documento?.rilascio, 60) }
      if (!d.tipo || !d.numero || !d.rilascio) errori.push('Chi registra il soggiorno: servono tipo, numero e luogo di rilascio del documento.')
      x.documento = d
      // dove vive: serve per l'ISTAT (pezzo 5), lo scrive solo chi registra e vale per il gruppo
      x.residenza = pulisci(o?.residenza, 60); x.provinciaResidenza = pulisci(o?.provinciaResidenza, 2).toUpperCase()
      if (!x.residenza) errori.push('Chi registra il soggiorno: manca lo Stato in cui vive.')
      else if (/^ital/i.test(x.residenza) && !x.provinciaResidenza) errori.push('Chi registra il soggiorno: manca la provincia in cui vive.')
    }
    return x
  })
  const gruppo = ['famiglia', 'gruppo'].includes(corpo?.gruppo) && ospiti.length > 1 ? corpo.gruppo : 'singolo'
  return { ospiti, gruppo, errori }
}

// i codici: tabella = { stati: { 'ITALIA': '100000100', … }, comuni: { 'TORINO|TO': '…' }, documenti: { 'PASSAPORTO ORDINARIO': 'PASOR' } }
// (dalle tabelle ufficiali) + quelli che l'host ha già scritto a mano (stessa forma, nei suoi dati). Le chiavi in maiuscolo senza accenti.
const chiave = s => ascii(s).replace(/\s+/g, ' ').trim()
export function codice (tabelle, tipo, nome, provincia) {
  const k = tipo === 'comuni' ? `${chiave(nome)}|${chiave(provincia)}` : chiave(nome)
  for (const t of tabelle) { const v = t?.[tipo]?.[k]; if (v) return v }
  return null
}
const italia = s => /^ital/i.test(s ?? '')

// la schedina di una prenotazione: i record e quello che manca. Non manda niente: il file lo carica l'host.
export function schedina (arrivo, tabelle) {
  const mancano = [], righe = []
  const ospiti = arrivo.ospiti ?? []
  const giorni = Math.min(30, Math.max(1, notti(arrivo.arrivo, arrivo.partenza))) // Alloggiati Web: al massimo 30 giorni
  ospiti.forEach((o, i) => {
    const tipo = ospiti.length === 1 || arrivo.gruppo === 'singolo' ? TIPI_ALLOGGIATO.singolo
      : i === 0 ? (arrivo.gruppo === 'gruppo' ? TIPI_ALLOGGIATO.capoGruppo : TIPI_ALLOGGIATO.capoFamiglia)
        : (arrivo.gruppo === 'gruppo' ? TIPI_ALLOGGIATO.membroGruppo : TIPI_ALLOGGIATO.familiare)
    const chi = `${o.nome} ${o.cognome}`
    const serve = (t, nome, prov) => { const c = codice(tabelle, t, nome, prov); if (!c) mancano.push({ tipo: t, nome, provincia: prov ?? '', ospite: chi }); return c ?? '' }
    const stato = serve('stati', o.statoNascita)
    const comune = italia(o.statoNascita) ? serve('comuni', o.comuneNascita, o.provinciaNascita) : ''
    const citt = serve('stati', o.cittadinanza)
    const capo = i === 0
    const doc = capo && o.documento ? serve('documenti', o.documento.tipo) : ''
    const rilascio = capo && o.documento ? (codice(tabelle, 'comuni', o.documento.rilascio, '') ?? codice(tabelle, 'stati', o.documento.rilascio) ?? (mancano.push({ tipo: 'rilascio', nome: o.documento.rilascio, provincia: '', ospite: chi }), '')) : ''
    const r = [
      campo(tipo, 2), gma(arrivo.arrivo), String(giorni).padStart(2, '0'), campo(o.cognome, 50), campo(o.nome, 30), o.sesso === 'F' ? '2' : '1',
      gma(o.nascita), campo(comune, 9), campo(italia(o.statoNascita) ? o.provinciaNascita : '', 2), campo(stato, 9), campo(citt, 9),
      campo(doc, 5), campo(capo ? o.documento?.numero : '', 20), campo(rilascio, 9)
    ].join('')
    righe.push(r)
  })
  if (!ospiti.length) mancano.push({ tipo: 'ospiti', nome: 'nessun ospite', provincia: '', ospite: '' })
  return { righe, mancano, testo: righe.length ? righe.join('\r\n') + '\r\n' : '' }
}

// le schedine da fare: arrivati da oggi in poi o da meno di 2 giorni, non ancora caricate. «scade» = 24 ore dall'arrivo (art. 109 TULPS).
export function daFare (arrivi, oggi) {
  return (arrivi ?? []).filter(a => a && a.tipo !== 'blocco' && a.stato !== 'cancellata' && a.arrivo && a.schedina?.stato !== 'caricata' && notti(a.arrivo, oggi) <= 2 && notti(oggi, a.arrivo) <= 14)
    .map(a => ({ id: a.id, ospite: a.ospite, alloggio: a.alloggio, arrivo: a.arrivo, stato: a.schedina?.stato ?? (a.ospiti?.length ? 'da controllare' : a.modulo?.mandato ? 'modulo mandato' : 'manca il modulo'), inRitardo: notti(a.arrivo, oggi) >= 1 }))
    .sort((x, y) => x.arrivo.localeCompare(y.arrivo))
}
