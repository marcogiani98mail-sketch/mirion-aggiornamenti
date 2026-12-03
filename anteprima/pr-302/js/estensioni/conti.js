// I dati veri che stanno già in «Clienti e conti» (conti.js) e la verifica della P.IVA, sopra le card di Fatture, Pagamenti,
// Imprese e IA. Ristrutturazione del 29-11.
import { el, api } from '../base.js'
import { registra } from '../carte-registro.js'
import { listaIncassare, listaRinnovi, ultimiIncassi, elencoClienti } from '../conti.js'

registra('fatture', { sopra: { emettere: async (d, rifai) => d.nucleo ? listaIncassare(d.nucleo, rifai, 8) : null } })
registra('pagamenti', { sopra: { abbonamenti: async d => d.nucleo ? listaRinnovi(d.nucleo, 8) : null, link: async d => d.nucleo ? ultimiIncassi(d.nucleo) : null } })
registra('imprese', { sopra: { piva: async () => el('div', {}, await import('../centro-api.js').then(m => m.verificaPiva()), elencoClienti((await api('/api/nucleo/clienti').catch(() => null))?.clienti ?? [])) } })
registra('ia', { sopra: { consumi: async d => d.claude ? el('p', { class: 'grande', testo: `${d.claude.mese?.chiamate ?? 0} richieste nel mese · ${(d.claude.mese?.costo ?? 0).toLocaleString('it-IT', { style: 'currency', currency: 'USD' })} su un tetto di $ ${d.claude.tetto ?? '—'}` }) : null } })
