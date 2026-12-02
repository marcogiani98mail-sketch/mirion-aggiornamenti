// Le schede delle estensioni: compaiono solo quando l'estensione è accesa nella scheda «Estensioni», e spariscono quando si spegne.
// Solo dati e una funzione pura (niente pagina, niente kit), così le prove la usano anche in Node.
// Le estensioni che non hanno ancora una scheda qui restano «In arrivo nella Mirion nuova».

export const SCHEDE_ESTENSIONI = [
  { id: 'bank', nome: 'Mirion Bank', icona: 'bank', estensione: 'bank' },
  { id: 'mail', nome: 'Mirion Mail', icona: 'mail', estensione: 'mail' },
  { id: 'messaggi', nome: 'Mirion Messaggi', icona: 'messaggi', estensione: 'messaggi' },
  { id: 'agenda', nome: 'Mirion Agenda', icona: 'agenda', estensione: 'agenda' },
  { id: 'social', nome: 'Mirion Social', icona: 'social', estensione: 'social' },
  { id: 'turism', nome: 'Mirion Turism', icona: 'turism', estensione: 'turism' },
  { id: 'spedizioni', nome: 'Mirion Spedizioni', icona: 'spedizioni', estensione: 'spedizioni' },
  { id: 'fatture', nome: 'Mirion Fatture', icona: 'fatture', estensione: 'fatture' },
  { id: 'pagamenti', nome: 'Mirion Pagamenti', icona: 'pagamenti', estensione: 'pagamenti' },
  { id: 'imprese', nome: 'Mirion Imprese', icona: 'imprese', estensione: 'imprese' },
  { id: 'firma', nome: 'Mirion Firma', icona: 'firma', estensione: 'firma' },
  { id: 'ia', nome: 'Mirion IA', icona: 'ia', estensione: 'ia' }
]

export const haScheda = id => SCHEDE_ESTENSIONI.some(s => s.estensione === id)

// le schede fisse con, subito dopo «Estensioni», quelle delle estensioni accese (accese: un Set o un array di id)
export function schedeConEstensioni (fisse, accese) {
  const si = new Set(accese ?? [])
  const loro = SCHEDE_ESTENSIONI.filter(s => si.has(s.estensione))
  const dopo = fisse.findIndex(s => s.id === 'estensioni')
  return dopo < 0 ? [...fisse, ...loro] : [...fisse.slice(0, dopo + 1), ...loro, ...fisse.slice(dopo + 1)]
}

// l'avviso che parte quando un'estensione si accende o si spegne (la scheda Estensioni lo manda, il guscio ridisegna le schede)
export const EVENTO_ESTENSIONI = 'mirion-nuova:estensioni'
