// Mirion per B&B: il file del mese per l'ISTAT del Piemonte (Piemonte Dati Turismo, Ross1000 → «Importazione file»). Lista «Tempo
// libero», task 4 (2-12-2026). Tracciato letto sul documento della Regione «Tracciato record per la trasmissione delle schede
// movimentazione da file a procedura web ISTAT (versione 2012, rev. 3, agg. 14-11-2016)», regione.piemonte.it/web/media/8311/download,
// e sul manuale «ROSS 1000, Importazione file» v1 del 28-3-2022 (servizi.regione.piemonte.it/media/561/download):
//   file .txt, un record per ospite, 26 campi a lunghezza fissa (328 caratteri), CR+LF dopo ogni record; i familiari e i membri subito
//   sotto il capo; i codici di Comuni, Stati e documenti sono quelli delle TABELLE DELLA POLIZIA (le stesse di Alloggiati Web); la
//   residenza serve per TUTTI gli ospiti; tipo di turismo e mezzo di trasporto obbligatori (qui «Non specificato»); il campo 25 è un
//   codice unico per struttura e un nuovo invio con lo stesso codice sovrascrive (modalità 1), quindi rifare il file non duplica.
// DA VERIFICARE alla prima prova vera: se i numeri (camere e letti) vanno con gli zeri davanti (qui sì: il documento dice solo
// «lunghezza fissa»), se il tracciato del 2016 è ancora quello in uso (la Regione ne linka uno del 2019 che non abbiamo letto), e se
// per i familiari si può mettere la residenza del capo (qui sì, se non l'hanno scritta loro).
import { codice, TIPI_ALLOGGIATO } from './bnb-ospiti.mjs?v=mx7ozif8'

const ascii = s => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9' /+.-]/g, ' ').toUpperCase()
const campo = (s, n) => ascii(s).slice(0, n).padEnd(n, ' ')
const num = (v, n) => v == null || v === '' ? ' '.repeat(n) : String(Math.max(0, Math.round(Number(v) || 0))).slice(-n).padStart(n, '0')
const gma = iso => iso ? `${iso.slice(8, 10)}/${iso.slice(5, 7)}/${iso.slice(0, 4)}` : ''
const italia = s => /^ital/i.test(s ?? '')
export const LUNGHEZZA_ROSS = 328

// i record del mese: gli ospiti ARRIVATI nel mese (AAAA-MM). Torna { righe, mancano (codici), senzaModulo, daChiedere (all'ospite) }.
export function ross1000 (dati, mese, tabelle) {
  const alloggi = (dati?.raccolte?.alloggi ?? []).filter(a => a?.nome)
  const camere = alloggi.length, letti = alloggi.reduce((s, a) => s + (Number(a.posti) || 0), 0)
  const righe = [], mancano = [], senzaModulo = [], daChiedere = []
  const arrivi = (dati?.raccolte?.arrivi ?? []).filter(a => a && a.tipo !== 'blocco' && a.stato !== 'cancellata' && a.arrivo?.startsWith(mese) && a.partenza)
    .sort((a, b) => a.arrivo.localeCompare(b.arrivo))
  for (const a of arrivi) {
    const ospiti = a.ospiti ?? []
    if (!ospiti.length) { senzaModulo.push({ id: a.id, ospite: a.ospite, arrivo: a.arrivo }); continue }
    const capo = ospiti[0]
    const prima = mancano.length, primaC = daChiedere.length
    const nuove = ospiti.map((o, i) => {
      const chi = `${o.nome} ${o.cognome}`
      const serve = (t, nome, prov) => { const c = codice(tabelle, t, nome, prov); if (!c) mancano.push({ tipo: t, nome, provincia: prov ?? '', ospite: chi }); return c ?? '' }
      const tipo = ospiti.length === 1 || a.gruppo === 'singolo' ? TIPI_ALLOGGIATO.singolo
        : i === 0 ? (a.gruppo === 'gruppo' ? TIPI_ALLOGGIATO.capoGruppo : TIPI_ALLOGGIATO.capoFamiglia)
          : (a.gruppo === 'gruppo' ? TIPI_ALLOGGIATO.membroGruppo : TIPI_ALLOGGIATO.familiare)
      const testa = ['16', '17', '18'].includes(tipo)
      // la residenza: la scrive chi registra il soggiorno e vale per chi viaggia con lui (DA VERIFICARE con la Regione)
      const res = o.residenza ? o : capo
      if (!res.residenza) daChiedere.push({ cosa: 'lo Stato in cui vive', ospite: chi })
      const inItalia = italia(res.residenza)
      if (inItalia && !res.comuneResidenza) daChiedere.push({ cosa: 'il Comune in cui vive', ospite: chi })
      const stNascita = serve('stati', o.statoNascita)
      const coNascita = italia(o.statoNascita) ? serve('comuni', o.comuneNascita, o.provinciaNascita) : ''
      const citt = serve('stati', o.cittadinanza)
      const coRes = inItalia && res.comuneResidenza ? serve('comuni', res.comuneResidenza, res.provinciaResidenza) : ''
      const stRes = res.residenza ? serve('stati', res.residenza) : ''
      return [
        campo(tipo, 2), gma(a.arrivo), campo(o.cognome, 50), campo(o.nome, 30), o.sesso === 'F' ? '2' : '1', gma(o.nascita),
        campo(coNascita, 9), campo(italia(o.statoNascita) ? o.provinciaNascita : '', 2), campo(stNascita, 9), campo(citt, 9),
        campo(coRes, 9), campo(inItalia ? res.provinciaResidenza : '', 2), campo(stRes, 9),
        campo('', 50), campo('', 5), campo('', 20), campo('', 9), // indirizzo e documento: non richiesti (il documento non si tiene)
        gma(a.partenza), 'Non specificato'.padEnd(30, ' '), 'Non Specificato'.padEnd(30, ' ') /* scritti come nell'elenco della Regione */,
        testa ? num(1, 3) : '   ', testa ? num(camere, 3) : '   ', testa ? num(letti, 4) : '    ',
        ' ', campo(`${a.id}${String(i + 1).padStart(2, '0')}`, 10), '1'
      ].join('')
    })
    if (mancano.length === prima && daChiedere.length === primaC) righe.push(...nuove)
  }
  return { righe, mancano, senzaModulo, daChiedere, testo: righe.join('\r\n') + (righe.length ? '\r\n' : '') }
}
