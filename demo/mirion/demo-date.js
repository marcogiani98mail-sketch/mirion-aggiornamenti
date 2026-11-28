// La demo (telefono/crea-demo.mjs): le risposte di Mirion e Mirion Trainer sono registrate il giorno della costruzione.
// Qui tutte le date (AAAA-MM-GG, anche dentro gli orari) si spostano di quanti giorni sono passati da allora: così i clienti
// inventati hanno sempre l'ultimo accesso «oggi» e il diario della settimana pieno, anche settimane dopo.
(() => {
  const A = window.MIRION_ANTEPRIMA; if (!A?.info?.quando) return
  const giorno = (d) => { const x = new Date(d); return Date.UTC(x.getFullYear(), x.getMonth(), x.getDate()) }
  const salto = Math.round((giorno(Date.now()) - giorno(A.info.quando)) / 864e5); if (!salto) return
  const sposta = (s) => s.replace(/(?<!\d)(20\d\d)-(\d\d)-(\d\d)(?!\d)/g, (m, a, me, g) => { const d = new Date(Date.UTC(+a, +me - 1, +g) + salto * 864e5); return isNaN(d) ? m : d.toISOString().slice(0, 10) })
  const giro = (v) => typeof v === 'string' ? sposta(v) : Array.isArray(v) ? v.map(giro) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [sposta(k), giro(x)])) : v
  A.risposte = giro(A.risposte)
  // anche le domande con la data nell'indirizzo (?giorno=…): la chiave registrata si sposta con il resto, qui sopra
})()
