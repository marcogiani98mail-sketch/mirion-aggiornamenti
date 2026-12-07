// Mirion per B&B, pezzo 2: la pagina dell'ospite (ospite.html#<chiave>). L'host la manda con un link (WhatsApp o mail); l'ospite scrive
// i suoi dati e quelli di chi viaggia con lui prima di arrivare. Niente accesso, niente app: la chiave lunga e casuale del link basta,
// e smette di funzionare il giorno dopo la partenza (server: /bnb/ospite/<chiave>, alpha/server/nucleo.mjs). L'ospite non rivede mai
// i dati già mandati: se li rimanda, i nuovi prendono il posto dei vecchi. Il testo dell'informativa è un riassunto della bozza
// «Informativa ospiti e accordo host» (Cervello, 5 Legale): DA VERIFICARE con il consulente privacy prima dell'8-1-2027.
import { ic } from './icone.js'

const CHIAVE = location.hash.slice(1).replace(/[^A-Za-z0-9_-]/g, '')
const radice = () => document.getElementById('radice')
let API = null, PROVA = null, INFO = null
let LINGUA = (navigator.language || 'it').toLowerCase().startsWith('it') ? 'it' : 'en'
const S = { ospiti: [], gruppo: 'famiglia', informativa: false, errori: [], invio: false, fatto: false }

const T = {
  it: {
    carico: 'Apro il modulo…', titolo: 'Prima di arrivare', ciao: s => `${s} ti chiede i dati per la registrazione degli ospiti.`,
    perche: 'In Italia chi ospita deve comunicare alla Polizia di Stato chi alloggia, entro 24 ore dall\'arrivo (art. 109 TULPS). Scrivili qui adesso: ci vogliono due minuti e all\'arrivo resta solo da salutarsi. Chi ti ospita potrebbe comunque chiederti di vedere il documento.',
    soggiorno: 'Il soggiorno', dal: 'dal', al: 'al', notti: n => n === 1 ? '1 notte' : `${n} notti`,
    chiRegistra: 'Chi registra il soggiorno', ospite: n => `Ospite ${n}`, togli: 'Togli', aggiungi: 'Aggiungi un ospite',
    cognome: 'Cognome', nome: 'Nome', sesso: 'Sesso', m: 'Maschio', f: 'Femmina', nascita: 'Data di nascita',
    statoNascita: 'Stato di nascita', comuneNascita: 'Comune di nascita', provincia: 'Provincia (sigla)', cittadinanza: 'Cittadinanza',
    esStato: 'Es. Italia, Germania, Francia', documento: 'Il documento', tipoDoc: 'Tipo di documento', numero: 'Numero', rilascio: 'Rilasciato da (Comune o Stato)',
    dove: 'Dove vivi', residenza: 'Stato in cui vivi', comuneRes: 'Comune in cui vivi', carta: 'Carta d\'identità', passaporto: 'Passaporto', patente: 'Patente',
    viaggio: 'Viaggiate come', famiglia: 'Famiglia', gruppo: 'Gruppo di amici o colleghi',
    privacy: 'I tuoi dati', privacyBreve: s => `Servono solo per la comunicazione alla Polizia di Stato. Li tratta ${s}, che è il titolare; Mirion li conserva per suo conto su server nell'Unione europea e non li usa per altro. I dati del documento si cancellano dopo l'invio.`,
    privacyLunga: [
      'Quali dati: cognome, nome, sesso, data e luogo di nascita, cittadinanza di ogni ospite; per chi registra il soggiorno anche tipo, numero e luogo di rilascio del documento e dove vive (per le statistiche ISTAT).',
      'Perché: è un obbligo di legge (art. 109 TULPS; statistiche ISTAT del turismo; art. 6.1.c del Regolamento UE 2016/679). Senza questi dati la struttura non può ospitarti.',
      'Chi li vede: chi ti ospita, la Polizia di Stato (portale Alloggiati Web) e, senza documento, la Regione per l\'ISTAT. Mirion è il programma che usa la struttura: li tiene per suo conto, su server in Irlanda (UE).',
      'Per quanto: la ricevuta dell\'invio si tiene 5 anni; i dati del documento solo il tempo dell\'invio (al massimo 2 giorni dopo l\'arrivo); gli altri 13 mesi, per la tassa di soggiorno e l\'ISTAT.',
      'I tuoi diritti: puoi chiedere a chi ti ospita di vedere, correggere o cancellare i tuoi dati quando non c\'è più un obbligo di tenerli, e fare reclamo al Garante privacy (www.garanteprivacy.it).'
    ],
    leggi: 'Leggi tutto', accetto: 'Ho letto come vengono usati i miei dati.', manda: 'Manda i dati', mando: 'Mando…',
    ok: 'Grazie, è tutto qui.', okSotto: s => `${s} ha ricevuto i vostri dati. Se hai sbagliato qualcosa, correggi e rimanda: i dati nuovi prendono il posto dei vecchi.`, ancora: 'Correggi e rimanda',
    giaMandato: 'Hai già mandato i dati. Se rimandi il modulo, i nuovi prendono il posto di quelli di prima.',
    nonValido: 'Questo link non è più valido: chiedi un link nuovo a chi ti ospita.', rete: 'Senza rete: riprova quando torna internet.',
    errTitolo: 'Manca ancora qualcosa', prova: 'Prova: i dati restano solo in questo browser.', scrivi: 'Per domande scrivi a'
  },
  en: {
    carico: 'Opening the form…', titolo: 'Before you arrive', ciao: s => `${s} asks for your details to register your stay.`,
    perche: 'In Italy hosts must tell the State Police who is staying, within 24 hours of arrival (art. 109 TULPS). Fill them in now: it takes two minutes and on arrival you just say hello. Your host may still ask to see your ID.',
    soggiorno: 'Your stay', dal: 'from', al: 'to', notti: n => n === 1 ? '1 night' : `${n} nights`,
    chiRegistra: 'Main guest', ospite: n => `Guest ${n}`, togli: 'Remove', aggiungi: 'Add a guest',
    cognome: 'Surname', nome: 'First name', sesso: 'Sex', m: 'Male', f: 'Female', nascita: 'Date of birth',
    statoNascita: 'Country of birth', comuneNascita: 'Town of birth (Italy)', provincia: 'Province (2 letters)', cittadinanza: 'Citizenship',
    esStato: 'E.g. Germany, France, United Kingdom', documento: 'ID document', tipoDoc: 'Document type', numero: 'Number', rilascio: 'Issued by (town or country)',
    dove: 'Where you live', residenza: 'Country of residence', comuneRes: 'Town of residence (Italy)', carta: 'Identity card', passaporto: 'Passport', patente: 'Driving licence',
    viaggio: 'You travel as', famiglia: 'Family', gruppo: 'Group of friends or colleagues',
    privacy: 'Your data', privacyBreve: s => `Used only to register your stay with the Italian State Police. ${s} is the data controller; Mirion stores it on their behalf on servers in the European Union and uses it for nothing else. ID details are deleted once sent.`,
    privacyLunga: [
      'Which data: surname, first name, sex, date and place of birth and citizenship of every guest; for the main guest also type, number and place of issue of the ID document and where they live (for the ISTAT statistics).',
      'Why: it is required by Italian law (art. 109 TULPS; ISTAT tourism statistics; art. 6.1.c GDPR). Without it the property cannot host you.',
      'Who sees it: your host, the Italian State Police (Alloggiati Web) and, without the ID details, the Region for ISTAT. Mirion is the software your host uses: it keeps the data on their behalf, on servers in Ireland (EU).',
      'How long: the submission receipt is kept 5 years; ID details only until they are sent (at most 2 days after arrival); the rest 13 months, for the tourist tax and ISTAT.',
      'Your rights: you can ask your host to see, correct or delete your data when there is no longer a legal duty to keep it, and complain to the Italian Data Protection Authority (www.garanteprivacy.it).'
    ],
    leggi: 'Read more', accetto: 'I have read how my data is used.', manda: 'Send details', mando: 'Sending…',
    ok: 'Thank you, all done.', okSotto: s => `${s} has received your details. If something is wrong, fix it and send again: the new details replace the old ones.`, ancora: 'Fix and send again',
    giaMandato: 'You have already sent your details. If you send the form again, the new details replace the previous ones.',
    nonValido: 'This link is no longer valid: ask your host for a new one.', rete: 'No connection: try again when you are back online.',
    errTitolo: 'Something is still missing', prova: 'Demo: data stays in this browser only.', scrivi: 'Questions? Write to'
  }
}
const t = k => T[LINGUA][k]

function el (tag, attr = {}, ...figli) {
  const e = document.createElement(tag)
  for (const [k, v] of Object.entries(attr ?? {})) {
    if (v == null || v === false) continue
    if (k === 'testo') e.textContent = v
    else if (k === 'class') e.className = v
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v)
    else if (k === 'value') e.value = v
    else if (k === 'checked') e.checked = Boolean(v)
    else e.setAttribute(k, v === true ? '' : v)
  }
  for (const f of figli.flat(Infinity)) if (f != null && f !== false) e.append(f.nodeType ? f : document.createTextNode(String(f)))
  return e
}
const data = (iso, l = LINGUA) => new Date(iso + 'T12:00:00').toLocaleDateString(l === 'it' ? 'it-IT' : 'en-GB', { weekday: 'short', day: 'numeric', month: 'long' })
const notti = (a, p) => Math.round((Date.parse(p + 'T12:00:00Z') - Date.parse(a + 'T12:00:00Z')) / 86400_000)
const vuoto = () => ({ cognome: '', nome: '', sesso: '', nascita: '', statoNascita: '', comuneNascita: '', provinciaNascita: '', cittadinanza: '' })
const italia = s => /^ital/i.test(s ?? '')

async function configura () {
  const r = await fetch('config.json', { cache: 'no-store' }).catch(() => null)
  const d = r?.ok ? await r.json() : null
  if (d?.prova) { PROVA = await import('./prova.js'); await PROVA.prepara() } else API = d?.api || null
}
async function chiama (metodo, corpo) {
  const percorso = '/bnb/ospite/' + CHIAVE
  if (PROVA) { const x = await PROVA.chiama(metodo, percorso, null, corpo === undefined ? undefined : JSON.parse(JSON.stringify(corpo))); return { stato: x.stato, d: x.corpo } }
  if (!API) throw new Error(t('nonValido'))
  let r
  try { r = await fetch(API + percorso, { method: metodo, headers: corpo ? { 'content-type': 'application/json' } : {}, body: corpo ? JSON.stringify(corpo) : undefined }) } catch { throw new Error(t('rete')) }
  return { stato: r.status, d: await r.json().catch(() => ({})) }
}

function schermo (...figli) { radice().replaceChildren(el('div', { class: 'osp-colonna' }, ...figli)) }
const lingue = () => el('div', { class: 'chips osp-lingue', role: 'group', 'aria-label': 'Lingua / Language' },
  [['it', 'Italiano'], ['en', 'English']].map(([k, n]) => el('button', { class: 'chip', type: 'button', 'aria-pressed': String(LINGUA === k), lang: k, onclick: () => { LINGUA = k; document.documentElement.lang = k; disegna() } }, n)))

function casella (o, k, etichetta, attr = {}) {
  return el('label', { class: 'campo' }, el('span', { testo: etichetta }),
    el('input', { class: 'casella', value: o[k] ?? '', autocomplete: 'off', ...attr, oninput: e => { o[k] = e.target.value; if ((k === 'statoNascita' || k === 'residenza') && italia(o[k]) !== Boolean(e.target.dataset.it)) disegna(e.target) } }))
}
const scelta = (o, k, voci) => el('div', { class: 'chips', role: 'radiogroup' }, voci.map(([v, n]) => el('button', { class: 'chip', type: 'button', role: 'radio', 'aria-checked': String(o[k] === v), 'aria-pressed': String(o[k] === v), onclick: () => { o[k] = v; disegna() } }, n)))

function schedaOspite (o, i) {
  const primo = i === 0
  return el('section', { class: 'card osp-ospite' },
    el('div', { class: 'osp-cima' }, el('h2', { testo: primo ? t('chiRegistra') : t('ospite')(i + 1) }),
      primo ? null : el('button', { class: 'quieto pericolo', type: 'button', onclick: () => { S.ospiti.splice(i, 1); disegna() } }, ic('trash'), t('togli'))),
    el('div', { class: 'osp-campi' },
      casella(o, 'cognome', t('cognome'), { autocomplete: primo ? 'family-name' : 'off', maxlength: 50 }),
      casella(o, 'nome', t('nome'), { autocomplete: primo ? 'given-name' : 'off', maxlength: 30 }),
      el('div', { class: 'campo' }, el('span', { testo: t('sesso') }), scelta(o, 'sesso', [['M', t('m')], ['F', t('f')]])),
      casella(o, 'nascita', t('nascita'), { type: 'date', max: INFO.arrivo, autocomplete: primo ? 'bday' : 'off' }),
      casella(o, 'statoNascita', t('statoNascita'), { placeholder: t('esStato'), maxlength: 60, 'data-it': italia(o.statoNascita) ? '1' : null }),
      italia(o.statoNascita) ? casella(o, 'comuneNascita', t('comuneNascita'), { maxlength: 60 }) : null,
      italia(o.statoNascita) ? casella(o, 'provinciaNascita', t('provincia'), { maxlength: 2, style: 'text-transform:uppercase' }) : null,
      casella(o, 'cittadinanza', t('cittadinanza'), { placeholder: t('esStato'), maxlength: 60 })),
    primo ? el('div', { class: 'osp-doc' }, el('span', { class: 'sopra', testo: t('documento') }),
      el('div', { class: 'campo' }, el('span', { testo: t('tipoDoc') }), scelta(o.documento, 'tipo', [['Carta d\'identità', t('carta')], ['Passaporto', t('passaporto')], ['Patente', t('patente')]])),
      el('div', { class: 'osp-campi' }, casella(o.documento, 'numero', t('numero'), { maxlength: 20, style: 'text-transform:uppercase' }), casella(o.documento, 'rilascio', t('rilascio'), { maxlength: 60 })),
      el('span', { class: 'sopra', testo: t('dove') }),
      el('div', { class: 'osp-campi' }, casella(o, 'residenza', t('residenza'), { placeholder: t('esStato'), maxlength: 60, 'data-it': italia(o.residenza) ? '1' : null }),
        italia(o.residenza) ? casella(o, 'comuneResidenza', t('comuneRes'), { maxlength: 60 }) : null,
        italia(o.residenza) ? casella(o, 'provinciaResidenza', t('provincia'), { maxlength: 2, style: 'text-transform:uppercase' }) : null)) : null)
}

// ridisegna tenendo il punto in cui si scriveva (serve quando «Italia» fa comparire il Comune)
function disegna (fuoco) {
  const dove = fuoco ? [...document.querySelectorAll('input')].indexOf(fuoco) : -1
  const y = scrollY
  if (S.fatto) return schermo(lingue(), el('div', { class: 'card osp-fatto' }, el('div', { class: 'logo' }, ic('check')), el('h1', { testo: t('ok') }), el('p', { testo: t('okSotto')(INFO.struttura) }),
    el('button', { class: 'quieto', type: 'button', onclick: () => { S.fatto = false; disegna() } }, ic('pencil-simple'), t('ancora'))))
  const n = notti(INFO.arrivo, INFO.partenza)
  schermo(
    lingue(),
    el('header', { class: 'card osp-testa' },
      el('span', { class: 'sopra', testo: INFO.struttura }), el('h1', { testo: t('titolo') }), el('p', { class: 'osp-ciao', testo: t('ciao')(INFO.struttura) }),
      el('div', { class: 'osp-soggiorno' }, ic('calendar-dots'), el('div', {}, el('b', { testo: INFO.alloggio + (INFO.comune ? ' · ' + INFO.comune : '') }),
        el('small', { testo: `${t('dal')} ${data(INFO.arrivo)} ${t('al')} ${data(INFO.partenza)} · ${t('notti')(n)}` }))),
      el('p', { class: 'piccolo', testo: t('perche') }),
      INFO.mandato ? el('p', { class: 'osp-gia', testo: t('giaMandato') }) : null,
      PROVA ? el('p', { class: 'piccolo', testo: t('prova') }) : null),
    S.ospiti.map(schedaOspite),
    S.ospiti.length < 20 ? el('button', { class: 'quieto osp-aggiungi', type: 'button', onclick: () => { S.ospiti.push(vuoto()); disegna() } }, ic('user-plus'), t('aggiungi')) : null,
    S.ospiti.length > 1 ? el('section', { class: 'card osp-ospite' }, el('h2', { testo: t('viaggio') }), scelta(S, 'gruppo', [['famiglia', t('famiglia')], ['gruppo', t('gruppo')]])) : null,
    el('section', { class: 'card osp-ospite' },
      el('h2', { testo: t('privacy') }), el('p', { class: 'piccolo', testo: t('privacyBreve')(INFO.struttura) }),
      el('details', { class: 'osp-info' }, el('summary', { testo: t('leggi') }), t('privacyLunga').map(r => el('p', { class: 'piccolo', testo: r })),
        INFO.mailHost ? el('p', { class: 'piccolo' }, t('scrivi') + ' ', el('a', { href: 'mailto:' + INFO.mailHost, testo: INFO.mailHost })) : null),
      el('label', { class: 'osp-spunta' }, el('input', { type: 'checkbox', checked: S.informativa, onchange: e => { S.informativa = e.target.checked } }), el('span', { testo: t('accetto') }))),
    S.errori.length ? el('div', { class: 'osp-errori', role: 'alert' }, el('b', { testo: t('errTitolo') }), el('ul', {}, S.errori.map(e => el('li', { testo: e })))) : null,
    el('button', { class: 'bot osp-manda', type: 'button', disabled: S.invio, onclick: manda }, ic('paper-plane-tilt'), S.invio ? t('mando') : t('manda')),
    INFO.cin ? el('p', { class: 'piccolo osp-piede', testo: `CIN ${INFO.cin}` }) : null,
    el('p', { class: 'osp-marchio' }, el('img', { src: 'icona.svg', alt: '' }), 'Mirion'))
  if (dove >= 0) { const i = document.querySelectorAll('input')[dove]; if (i) { i.focus(); const l = i.value.length; try { i.setSelectionRange(l, l) } catch {} } }
  scrollTo(0, y)
}

async function manda () {
  S.invio = true; S.errori = []; disegna()
  try {
    const { stato, d } = await chiama('POST', { ospiti: S.ospiti, gruppo: S.ospiti.length > 1 ? S.gruppo : 'singolo', informativa: S.informativa, lingua: LINGUA })
    if (stato === 200 && d.ok) { S.fatto = true; INFO.mandato = true; scrollTo(0, 0) } else S.errori = d.errori ?? [d.errore || t('nonValido')]
  } catch (e) { S.errori = [e.message] }
  S.invio = false; disegna()
  if (S.errori.length) document.querySelector('.osp-errori')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
}

async function avvia () {
  document.documentElement.lang = LINGUA
  schermo(el('div', { class: 'card osp-testa' }, el('div', { class: 'attesa-giro' }), el('p', { class: 'piccolo', testo: t('carico') })))
  try {
    if (CHIAVE.length < 20) throw new Error(t('nonValido'))
    await configura()
    const { stato, d } = await chiama('GET')
    if (stato !== 200) throw new Error(stato === 404 ? t('nonValido') : d.errore || t('rete'))
    INFO = d
  } catch (e) { return schermo(lingue(), el('div', { class: 'card osp-testa' }, el('h1', { testo: t('titolo') }), el('p', { testo: e.message }))) }
  S.ospiti = Array.from({ length: Math.min(20, Math.max(1, INFO.persone ?? 1)) }, vuoto)
  S.ospiti[0].documento = { tipo: '', numero: '', rilascio: '' }
  disegna()
}
avvia()
