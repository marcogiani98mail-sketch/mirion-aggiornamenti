// Mirion per B&B: le misure di sicurezza sui dati degli ospiti da avere prima dell'8-1-2027 (cervello, «5 Legale/Informativa ospiti
// e accordo host», sezione 3; lista «Tempo libero», task 2, 2-12-2026). Tre cose, tutte sul server:
//   1. i dati dei DOCUMENTI degli ospiti stanno cifrati nella tabella (AES-GCM, chiave dalla ALPHA_CIFRA della funzione, la stessa
//      cassaforte dei collegamenti ma con un'altra etichetta): chi legge il database vede solo byte; l'host li vede in chiaro
//      perché il server li apre solo per lui, dopo l'accesso;
//   2. la cancellazione da sola dei dati scaduti (sotto, TEMPI);
//   3. il registro di chi guarda e cambia i dati degli ospiti («registro:<cliente>»), che il titolare può leggere.
// Le copie di sicurezza in UE non sono qui: con il piano gratuito di Supabase non ci sono, vedi «Punti legali».

// I TEMPI (da far confermare con le strade gratuite di «Punti legali»: modelli del Garante, associazione di categoria):
//  - documento: si cancella quando l'host segna la schedina «caricata», e comunque 2 giorni dopo l'arrivo, perché da lì il portale
//    Alloggiati Web non accetta più il file e tenerlo non serve a niente;
//  - gli altri dati degli ospiti (nomi, nascita, cittadinanza, residenza) servono a tassa di soggiorno e ISTAT: si cancellano 13 mesi
//    dopo la partenza (la dichiarazione annuale della tassa si fa entro il 30 giugno dell'anno dopo); restano il nome di chi ha
//    prenotato e il numero di persone, che servono alle ricevute.
export const TEMPI = { documentoGiorni: 2, ospitiMesi: 13, registroGiorni: 400, registroVoci: 1000 }

const giorni = (a, b) => Math.round((Date.parse(b + 'T12:00:00Z') - Date.parse(a + 'T12:00:00Z')) / 86400_000)
const piuMesi = (iso, n) => { const d = new Date(iso + 'T12:00:00Z'); d.setUTCMonth(d.getUTCMonth() + n); return d.toISOString().slice(0, 10) }

// toglie i dati scaduti (cambia «dati» sul posto); torna quante prenotazioni ha toccato
export function pulisciScaduti (dati, oggi) {
  let toccate = 0
  for (const a of dati?.raccolte?.arrivi ?? []) {
    if (!a || !Array.isArray(a.ospiti) || !a.ospiti.length) continue
    let t = false
    const finitoDoc = a.schedina?.stato === 'caricata' || (a.arrivo && giorni(a.arrivo, oggi) > TEMPI.documentoGiorni)
    if (finitoDoc) for (const o of a.ospiti) if (o && 'documento' in o) { delete o.documento; t = true }
    if (a.partenza && piuMesi(a.partenza, TEMPI.ospitiMesi) < oggi) {
      a.persone = a.persone || a.ospiti.length
      delete a.ospiti; a.ospitiCancellati = oggi; t = true
    }
    if (t) toccate++
  }
  return toccate
}

// la cassaforte dei documenti: chiudi() prima di scrivere, apri() dopo aver letto. Senza chiave non cifra (prove senza segreto).
export function creaCassaforte (segreto) {
  const enc = new TextEncoder(); const dec = new TextDecoder()
  let chiave = null
  const k = async () => (chiave ??= await crypto.subtle.importKey('raw', await crypto.subtle.digest('SHA-256', enc.encode('mirion-alpha-documenti:' + segreto)), 'AES-GCM', false, ['encrypt', 'decrypt']))
  const b64 = u => btoa(String.fromCharCode(...u)); const da64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0))
  const ogniDocumento = async (dati, fa) => {
    for (const a of dati?.raccolte?.arrivi ?? []) for (const o of a?.ospiti ?? []) if (o?.documento) o.documento = await fa(o.documento)
  }
  return {
    attiva: Boolean(segreto),
    async chiudi (dati) {
      if (!segreto) return dati
      await ogniDocumento(dati, async doc => {
        if (doc.cifrato) return doc
        const iv = crypto.getRandomValues(new Uint8Array(12))
        const byte = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await k(), enc.encode(JSON.stringify(doc))))
        return { cifrato: { iv: b64(iv), dati: b64(byte) } }
      })
      return dati
    },
    async apri (dati) {
      await ogniDocumento(dati, async doc => {
        if (!doc.cifrato) return doc
        if (!segreto) return { tipo: '', numero: '', rilascio: '', illeggibile: true }
        try {
          const byte = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: da64(doc.cifrato.iv) }, await k(), da64(doc.cifrato.dati))
          return JSON.parse(dec.decode(byte))
        } catch { return { tipo: '', numero: '', rilascio: '', illeggibile: true } }
      })
      return dati
    }
  }
}

// il kv di Alpha con la cassaforte e la pulizia sui «dati:<cliente>»: tutto il resto del server lavora in chiaro senza saperlo
export function kvProtetto (kv, cassa, oggi) {
  const suoi = k => typeof k === 'string' && k.startsWith('dati:')
  return {
    ...kv,
    async leggi (k) {
      const v = await kv.leggi(k)
      if (!suoi(k) || !v?.dati) return v
      if (pulisciScaduti(v.dati, oggi())) await kv.scrivi(k, v) // ancora cifrati: si riscrive senza aprire
      await cassa.apri(v.dati)
      return v
    },
    async scrivi (k, v) {
      if (!suoi(k) || !v?.dati) return kv.scrivi(k, v)
      const copia = structuredClone(v)
      pulisciScaduti(copia.dati, oggi())
      await cassa.chiudi(copia.dati)
      return kv.scrivi(k, copia)
    }
  }
}

// il registro: una riga per ogni volta che qualcuno apre, cambia o esporta i dati degli ospiti
export async function registra (kv, id, voce, adesso) {
  const k = 'registro:' + id
  const limite = new Date(adesso.getTime() - TEMPI.registroGiorni * 86400_000).toISOString()
  const r = ((await kv.leggi(k))?.voci ?? []).filter(x => x.quando >= limite)
  const ultima = r.at(-1)
  // la stessa persona che rifà la stessa cosa entro mezz'ora: si aggiorna l'ora, non si aggiunge una riga
  if (ultima && ultima.chi === voce.chi && ultima.cosa === voce.cosa && adesso.getTime() - Date.parse(ultima.quando) < 30 * 60_000) ultima.quando = adesso.toISOString()
  else r.push({ quando: adesso.toISOString(), ...voce })
  await kv.scrivi(k, { voci: r.slice(-TEMPI.registroVoci) })
}
