// I ritocchi di Mirion nella demo (30-11-2026, Marco: «rendi Mirion come c'è sulla web app»): la demo è l'anteprima web con i dati
// di esempio (anteprima/costruisci.mjs), e qui si sistemano le poche cose che nell'anteprima stonano davanti a un cliente.
// Si carica dopo anteprima-dati.js e prima di Mirion (telefono/crea-demo.mjs); quello che salva va sotto «mirion-demo:».
(() => {
  const R = window.MIRION_ANTEPRIMA?.risposte
  if (!R) return
  // niente striscia «C'è una cosa che renderebbe Mirion più comoda»: nella demo non manca niente da installare
  R['/api/cosa-manca'] = { mancano: 0, essenziali: 0, voci: [] }
  // il saluto di «Adesso» con un nome, come nelle altre demo (Elena, la titolare)
  if (R['/api/scrivania'] && typeof R['/api/scrivania'] === 'object') R['/api/scrivania'].operatore = 'Elena'
  // Mirion Fit qui non ha il suo programma (Piatto gira sul computer del trainer): le sue card sulla scrivania direbbero
  // «Il software "piatto" non c'è più». Restano quelle di Mirion Trainer, con i clienti inventati (prodotto.js, INSIEME)
  try { localStorage.setItem('mirion:fit-trainer-insieme', '1') } catch { /* senza memoria del browser si vede com'è */ }
  // la disposizione registrata non porta card di Mirion Fit (piatto), per lo stesso motivo
  // ma le card di Mirion Trainer ci sono, come in prodotto.js (INSIEME): così resta il selettore «Mirion Fit» accanto a «Fase 2»
  const d = R['/api/disposizione']
  for (const sc of d?.scrivanie ?? []) {
    if (!Array.isArray(sc.riquadri)) continue
    sc.riquadri = sc.riquadri.filter(r => !/^p\.piatto\./.test(r.id))
    if (sc.id === 'principale' && !sc.riquadri.some(r => /^p\.trainer\./.test(r.id))) {
      sc.riquadri = [['p.trainer.guarda', 6], ['p.trainer.squadra', 6], ['p.trainer.sedute', 6]]
        .map(([id, larghezza]) => ({ id, larghezza, altezza: null, piccolo: false, nascosto: false, gruppo: null, colore: null })).concat(sc.riquadri)
    }
  }
})()
