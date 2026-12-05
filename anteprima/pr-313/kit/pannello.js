// Il pannello di un prodotto: le 5 risposte che ogni prodotto dà alla regia, sempre nella stessa forma, così Mirion legge
// tutti i prodotti allo stesso modo e un prodotto nuovo compare da solo (piano del 30-11-2026).
//   stato    come stai?          { acceso, versione, errori: [{ quando, testo }] }
//   persone  chi ti usa?         { attivi, inAttesa, inPausa, invitati }
//   costi    quanto costi?       { mese: 'AAAA-MM', totale (euro), voci: [{ nome, euro }] }
//   eventi   cosa è successo?    [{ quando, tipo, testo }] dal più recente
//   prova    come ti provo?      { link } con dati inventati, o null
// Ogni numero che non si conosce resta null: la regia scrive «—», non inventa (regola del Cervello).

const num = v => (typeof v === 'number' && Number.isFinite(v) ? v : null)
const testo = (v, max = 300) => (v == null ? '' : String(v).slice(0, max))

export function creaPannello ({ prodotto, nome, stato = {}, persone = {}, costi = {}, eventi = [], prova = null } = {}) {
  if (!/^[a-z0-9-]{2,30}$/.test(prodotto ?? '')) throw new Error('Il pannello ha bisogno dell\'id del prodotto (minuscole, cifre, trattini).')
  return {
    prodotto, nome: testo(nome || prodotto, 60), letto: new Date().toISOString(),
    stato: { acceso: stato.acceso === true, versione: stato.versione ? testo(stato.versione, 40) : null, errori: (stato.errori ?? []).slice(0, 20).map(e => ({ quando: e.quando ?? null, testo: testo(e.testo) })) },
    persone: { attivi: num(persone.attivi), inAttesa: num(persone.inAttesa), inPausa: num(persone.inPausa), invitati: num(persone.invitati) },
    costi: { mese: costi.mese ?? null, totale: num(costi.totale), voci: (costi.voci ?? []).map(v => ({ nome: testo(v.nome, 60), euro: num(v.euro) })) },
    eventi: eventi.filter(e => e?.quando).sort((a, b) => String(b.quando).localeCompare(String(a.quando))).slice(0, 50).map(e => ({ quando: e.quando, tipo: testo(e.tipo, 30), testo: testo(e.testo) })),
    prova: prova?.link && /^https:\/\//.test(prova.link) ? { link: prova.link } : null
  }
}

// Il riassunto di una riga che la regia mostra sulla scheda del prodotto.
export function riassunto (p) {
  const n = v => (v == null ? '—' : String(v))
  const euro = v => (v == null ? '— €' : `${v.toFixed(2).replace('.', ',')} €`)
  const parti = [p.stato.acceso ? 'acceso' : 'spento']
  if (p.stato.versione) parti.push(p.stato.versione)
  parti.push(`${n(p.persone.attivi)} attivi`)
  if (p.persone.inAttesa) parti.push(`${p.persone.inAttesa} in attesa`)
  parti.push(euro(p.costi.totale) + ' questo mese')
  if (p.stato.errori.length) parti.push(`${p.stato.errori.length} errori`)
  return parti.join(' · ')
}
