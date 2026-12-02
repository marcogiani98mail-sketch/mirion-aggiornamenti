// Il modulo di un cliente del registro comune (Mirion Fatture e Mirion Imprese lo usano tutte e due): nuovo o da cambiare.
// Non è una scheda: è un pezzo. Manda a /api/clienti (con l'id se si cambia) e poi chiama fatto(risposta).
import { el, ic } from './comune.js'

const campo = (nome, input) => el('label', { class: 'bk-campo' }, el('span', { class: 'sopra' }, nome), input)
const input = (nome, valore, attr = {}) => el('input', { class: 'campo', name: nome, autocomplete: 'off', value: valore ?? '', ...attr })

// x: il cliente da cambiare (o null); invia(dati, tasto) → Promise; lascia(): chiude la modifica
export function moduloCliente (x, invia, lascia) {
  const c = x ?? {}
  const f = el('form', { class: 'modulo', autocomplete: 'off' },
    campo('Nome o ragione sociale', input('nome', c.nome, { required: true, maxlength: 160 })),
    el('div', { class: 'bk-due' }, campo('Partita IVA', input('piva', c.piva, { maxlength: 20 })), campo('Codice fiscale', input('codiceFiscale', c.codiceFiscale, { maxlength: 20 }))),
    campo('Indirizzo', input('indirizzo', c.indirizzo, { maxlength: 160 })),
    el('div', { class: 'bk-due' }, campo('CAP', input('cap', c.cap, { maxlength: 10, inputmode: 'numeric' })), campo('Città', input('citta', c.citta, { maxlength: 80 }))),
    el('div', { class: 'bk-due' }, campo('Provincia', input('provincia', c.provincia, { maxlength: 4 })), campo('Codice SDI', input('codiceSdi', c.codiceSdi, { maxlength: 7, placeholder: '0000000' }))),
    el('div', { class: 'bk-due' }, campo('PEC', input('pec', c.pec, { maxlength: 160 })), campo('Email', input('email', c.email, { maxlength: 160, type: 'email' }))),
    el('div', { class: 'tasti' }, el('button', { class: 'tasto', type: 'submit' }, x ? 'Salva' : 'Aggiungi'),
      x ? Object.assign(el('button', { class: 'tasto quieto', type: 'button' }, 'Lascia stare'), { onclick: lascia }) : null))
  f.onsubmit = e => {
    e.preventDefault()
    const dati = Object.fromEntries(new FormData(f).entries())
    invia(x ? { ...dati, id: x.id } : dati, f.querySelector('[type=submit]'))
  }
  return el('details', { class: 'aggiungi', ...(x ? { open: true } : {}) }, el('summary', {}, ic('freccia'), x ? `Cambia ${x.nome}` : 'Aggiungi un cliente'), f)
}
