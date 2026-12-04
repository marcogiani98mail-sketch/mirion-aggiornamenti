// I giri di Sava nella demo del tablet (Marco, 2-12-2026 notte: «in base alla location preparagli nella demo principale qualcosa che
// possa usare per consultare una volta che è lì o studiarsi prima … aiutarlo nel giro così da ottimizzare la probabilità di successo»).
// Una scheda per struttura: chi è e cosa le serve, cosa dire, cosa mostrare (la demo B&B col suo nome, sulla pagina giusta), le
// obiezioni probabili con la risposta, la strada su Google Maps, e «Com'è andata» che con l'accesso di Sava resta uguale su computer e tablet.
// Tutto si ricava da dati pubblici (dati.js): niente telefoni né nomi di persone. Le risposte seguono il «Copione di Sava» del cervello.
import { GIRI } from './dati.js?v=2026-12-03h'
import { instagram } from './instagram.js?v=2026-12-04s'
import { segnalatori, novita } from './segnalatori.js?v=2026-12-04b'
import { registra, cambiato, barra, avvia, quandoCambia } from './sincro.js?v=2026-12-04b'

const DEMO = '../tessera/'
const NOMI = { B: 'Booking', A: 'Airbnb', E: 'Expedia', S: 'sito proprio', T: 'Tripadvisor', X: 'Trip.com' }
const PAGINE = { oggi: 'Oggi', prenotazioni: 'Prenotazioni', ospiti: 'Ospiti e messaggi', burocrazia: 'Check-in e burocrazia', pulizie: 'Pulizie', recensioni: 'Recensioni', conti: 'Conti', collegamenti: 'Collegamenti' }
const MEMO = 'mirion-demo:giri'
// 2-12 notte, Sava: «i B&B non hanno una reception come gli hotel, e non puoi entrare in un B&B a caso: sarebbe invasione di domicilio».
// Quindi prima si chiama e si chiede un appuntamento di 10 minuti; si va solo dove c'è un appuntamento o un posto aperto al pubblico.
// I siti sono quelli che le strutture pubblicano (trovati il 2-12-2026); il telefono sta lì o sulla scheda di Google Maps.
const SITI = {
  'Il Tuchino': 'https://beb.it/iltuchinoivrea/', 'Glosolì': 'https://beb.it/glosoli/', 'Il Piccione Viaggiatore': 'https://beb.it/ilpiccioneviaggiatore/',
  'Villa Silvia Olivetti': 'https://beb.it/villasilviaolivetti/', 'Casa Oleandro': 'https://beb.it/casaoleandro/', 'Cascina Brunod': 'https://beb.it/cascinabrunod/',
  'Novecento': 'https://beb.it/bbnovecentoivrea/', 'Le Viole Bianche': 'https://beb.it/leviolebianche/', 'Al Vecchio Torchio': 'https://beb.it/alvecchiotorchiodellevigne/',
  'Casa Val': 'https://beb.it/casaval/', 'Castello di Strambinello': 'https://www.castellodistrambinello.com/', 'La Bella Dormiente': 'https://beb.it/labelladormiente/',
  'Rosedeliziose': 'https://beb.it/rosedeliziose/', 'Le Antiche Volte': 'https://beb.it/leantichevolte/', 'Myvilla': 'https://beb.it/myvilla/',
  'Fuori Porta D\'Azeglio': 'https://beb.it/fuoriportadazeglio/', 'La Ida': 'https://beb.it/la-ida/', 'Poesie di Viaggio': 'https://beb.it/poesiediviaggio/',
  'Atene del Canavese': 'https://beb.it/atenedelcanavese/', 'Locanda Vecchio Novecento': 'https://beb.it/locandavecchionovecento/', 'La Casa di Laura': 'https://beb.it/lacasadilaura/'
}
// dove si può entrare senza avviso: solo i posti aperti al pubblico (un ristorante), negli orari di apertura
const LIBERE = { 'Locanda Vecchio Novecento': 'È anche un ristorante: si può entrare negli orari di apertura e chiedere del titolare, meglio a metà pomeriggio quando non si serve.' }
const enc = encodeURIComponent
const strada = s => /^(Via|Piazza|Strada|Frazione|Regione|Canton)/.test(s)
// sempre con la provincia (TO): Maps non va a cercare un nome uguale fuori dal Piemonte (Marco, 2-12 notte: niente Valle d'Aosta nella strada)
const dove = v => (strada(v.indirizzo) ? `${v.indirizzo}, ${v.comune}` : `${v.tipo} ${v.nome}, ${v.comune}`) + ' TO, Piemonte'
const id = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

// ---------- la scheda: tutto quello che si sa della struttura, e cosa ne segue ----------
function scheda (g, v, i) {
  const [nome, tipo, comune, indirizzo, c, nota] = v
  const s = { g, i, nome, tipo, comune, indirizzo, nota, id: id(nome + '-' + comune) }
  const ha = k => c.includes(k)
  const portali = ['B', 'A', 'E', 'X'].filter(ha).map(k => NOMI[k])
  s.online = [...c.replace('?', '')].map(k => NOMI[k])
  s.dubbio = c.includes('?')
  s.chiusa = /chiuso dal/.test(nota)
  s.forseChiusa = /forse chiuso/.test(nota)
  s.casa = /casa vacanza|appartamento/.test(tipo)
  s.ivrea = comune === 'Ivrea'
  s.grande = /recensioni|castello/i.test(nota)
  s.piccola = !portali.length && !ha('S')
  s.sito = ha('S')

  // chi è e cosa le serve
  const chi = [`${tipo[0].toUpperCase() + tipo.slice(1)} a ${comune}.`]
  if (s.online.length) chi.push(`Risulta su ${s.online.join(', ')}${s.dubbio ? ' (da confermare)' : ''}.`)
  else chi.push('Online risulta solo negli elenchi turistici: probabilmente lavora con telefono, passaparola e qualche portale dei B&B.')
  if (nota) chi.push(nota)
  const serve = []
  if (portali.length >= 2) serve.push(`Tenere allineati ${portali.join(' e ')}: ogni prenotazione va chiusa a mano sugli altri, ed è lì che nascono le doppie prenotazioni.`)
  else if (portali.length === 1) serve.push(`Un portale solo (${portali[0]}) più le prenotazioni dirette: due calendari da guardare.`)
  if (s.sito) serve.push('Ha un suo sito: le prenotazioni dirette (senza commissioni) vanno messe insieme a quelle dei portali.')
  if (s.ivrea) serve.push('A Ivrea le scadenze fisse sono 17 l\'anno: tassa di soggiorno su Stay Tour ogni tre mesi (1,75 € a notte), ISTAT su Ross1000 ogni mese, una schedina per la Questura per ogni ospite.')
  else serve.push('Le schedine per la Questura a ogni arrivo e l\'ISTAT ogni mese su Ross1000. La tassa di soggiorno nel suo Comune non risulta: chiederla.')
  if (s.casa) serve.push('Una casa intera: il lavoro vero è il cambio fra un ospite e l\'altro (pulizie, biancheria, chiavi).')
  if (s.grande) serve.push('Struttura con tanti ospiti e recensioni: rispondere a tutti, nelle lingue giuste, porta via tempo.')
  if (s.piccola) serve.push('Piccola e poco online: il guadagno più facile è avere tutto in un posto e non dimenticare le scadenze.')

  // cosa mostrare: la pagina che la colpisce di più per prima, poi le altre due
  const mostra = []
  if (s.chiusa) mostra.push('oggi')
  if (s.casa) mostra.push('pulizie')
  if (s.ivrea) mostra.push('burocrazia')
  if (portali.length) mostra.push('prenotazioni')
  if (s.grande) mostra.push('recensioni')
  if (portali.length >= 2 || s.grande) mostra.push('ospiti')
  mostra.push('burocrazia', 'oggi', 'prenotazioni')
  s.mostra = [...new Set(mostra)].slice(0, 3).map(p => ({ p, nome: PAGINE[p], link: `${DEMO}?n=bb&a=${enc(nome)}&c=${enc(comune)}#p/${p}`, perche: PERCHE[p](s, portali) }))

  // cosa dire
  const dire = []
  dire.push('«Buongiorno, sono Sava di Mirion, ci siamo sentiti al telefono. Stiamo facendo un giro di volantinaggio fra i B&B della zona e vi abbiamo scelti per la prova Alpha di Mirion: oggi non vi vendo niente, vi faccio vedere il programma col vostro nome e, se vi piace, lo provate fino a marzo senza pagare. In cambio ci dite cosa funziona.»', '«Non è un altro gestionale da imparare: Mirion si mette sopra quello che usate già.»')
  if (s.chiusa) dire.push('«Vedo che siete chiusi fino a fine febbraio: è il momento giusto per preparare la stagione. Vi lascio il volantino con la tessera e il posto nella prova Alpha resta vostro fino a marzo.»')
  else if (s.casa) dire.push('«Per una casa intera il lavoro è il cambio fra un ospite e l\'altro: Mirion fa i turni delle pulizie dagli arrivi e manda il calendario a chi pulisce, senza i nomi degli ospiti.»')
  else if (s.ivrea) dire.push('«A Ivrea sono 17 scadenze fisse l\'anno fra tassa, ISTAT e schedine. Mirion le prepara con i dati delle prenotazioni: voi controllate e caricate.»')
  else if (portali.length >= 2) dire.push(`«Vedo che siete su ${portali.join(' e ')}: Mirion mette i calendari in uno solo e chiude le date da solo, così niente doppie prenotazioni. Quello che usate lo tenete.»`)
  else if (portali.length === 1) dire.push(`«Oggi lavorate con ${portali[0]}${s.sito ? ' e il vostro sito' : ''}: con Mirion le prenotazioni dirette, il telefono e il portale stanno in un calendario solo.»`)
  else dire.push('«Le prenotazioni vi arrivano per telefono e dai portali dei B&B: Mirion le tiene in un calendario e prepara da sola le schedine e il file ISTAT del mese.»')
  s.dire = dire
  s.chiedi = ['Come fate oggi con prenotazioni, messaggi agli ospiti, schedine e pulizie?', 'Cosa vi porta via più tempo?']
  if (s.casa) s.chiedi.push('Chi vi fa le pulizie? Lavora anche per altri host?')
  else if (s.sito) s.chiedi.push('Il vostro sito vi manda le prenotazioni con un calendario, o per mail?')
  else if (!portali.length) s.chiedi.push('Pensate di mettervi su Booking o Airbnb?')
  if (!s.ivrea) s.chiedi.push(`A ${comune} pagate la tassa di soggiorno?`)

  // le obiezioni probabili, con la risposta
  const ob = []
  if (ha('B')) ob.push(['«Booking mi fa già tutto»', 'Booking tiene le sue prenotazioni, ma non fa le schedine, l\'ISTAT né la tassa, e non sa cosa arriva da altre parti. Mirion legge il calendario di Booking e ci aggiunge il resto.'])
  if (ha('A')) ob.push(['«Su Airbnb è tutto automatico»', 'Airbnb gestisce i suoi ospiti. Se aprite anche Booking o prendete prenotazioni dirette, i calendari non si parlano: Mirion li unisce e chiude le date.'])
  if (s.sito) ob.push(['«Ho già il sito con le prenotazioni»', 'Lo tenete. Le prenotazioni del sito entrano nello stesso calendario dei portali (da vedere insieme come le esporta il vostro sito).'])
  if (s.grande) ob.push(['«Uso già un channel manager (Smoobu, Octorate…)»', 'Perfetto, lo tenete per calendari e tariffe. Mirion lo legge e ci mette sopra quello che non fa: la giornata in una pagina, i messaggi nella lingua dell\'ospite, le pulizie, la tassa e il riassunto per il commercialista.'])
  if (s.ivrea) ob.push(['«La tassa la faccio già su Stay Tour»', 'Stay Tour resta: Mirion vi prepara i numeri del trimestre già contati, da copiare. Niente conti a mano a fine trimestre.'])
  if (s.casa) ob.push(['«Le pulizie le faccio io» o «ho già una persona»', 'Anche chi pulisce da solo dimentica un cambio quando le prenotazioni si sovrappongono. Se c\'è una persona, riceve il calendario sul telefono, senza nomi degli ospiti né codici della porta.'])
  if (s.piccola) ob.push(['«Ho poche prenotazioni, faccio a mano»', 'Proprio per questo: con poche prenotazioni le scadenze si dimenticano. Mirion vi ricorda e prepara schedine e ISTAT, e il resto non lo toccate.'])
  ob.push(['«Non sono pratico col computer» / «non ho tempo di impararlo»', 'Si usa dal telefono, e non dovete configurare niente: veniamo noi un giorno e la sera è già tutto acceso.'])
  ob.push(['«E i dati degli ospiti?»', 'I dati dei documenti sono cifrati e si cancellano da soli appena caricate la schedina, e c\'è il registro di chi li ha guardati. Li vedete solo voi.'])
  ob.push(['«Quanto costa?» / «Dov\'è la fregatura?»', 'Nella prova Alpha niente fino a marzo: in cambio ci dite cosa funziona e cosa no, e a marzo decidete voi se restare. I posti sono pochi, per questo scegliamo noi le strutture. Per gli altri, chi prenota entro il 31 dicembre non paga l\'installazione. I prezzi sono sulla pagina Prenota e alla fine della demo; prenotare non impegna.'])
  ob.push(['«Non ho tempo adesso»', 'Vi lascio il volantino con la tessera: la guardate stasera dal telefono, cinque minuti con la guida. Il posto nella prova Alpha ve lo teniamo qualche giorno: se vi interessa ci chiamate voi.'])
  s.obiezioni = ob

  // Marco 3-12: «metti anche consigli sui biglietti per le camere»: cosa suggerire all'host per il biglietto da mettere in camera
  const lingue = s.ivrea || portali.length >= 2 || s.grande ? 'italiano, inglese, tedesco e francese' : 'italiano e inglese'
  s.camere = [
    `Un biglietto per ogni camera, sul comodino o sulla scrivania: benvenuto, rete wifi e password, orari di colazione e check-out, il numero da chiamare. In ${lingue}.`,
    'Un QR che apre la guida della struttura sul telefono dell\'ospite: come si arriva, parcheggio, dove mangiare in paese, cosa vedere nel Canavese. Meno domande via messaggio.',
    s.grande || portali.length ? `In fondo, una riga gentile per la recensione ${portali.length ? 'su ' + portali[0] : 'su Google'}, con il QR: si lascia a fine soggiorno, non all'arrivo.` : 'In fondo, una riga gentile per la recensione su Google, con il QR: per chi ha poche recensioni è il modo più semplice di averne.',
    s.casa ? 'Per una casa intera: anche le regole della casa (rifiuti, riscaldamento, chiavi alla partenza) e il numero di chi pulisce per le urgenze, senza i nomi degli ospiti.' : 'Carta spessa e niente prezzi sopra: il biglietto resta in camera per mesi.',
    'Al proprietario: «Se vi interessa, nella prova Alpha vi aiutiamo a scrivere i testi del biglietto nelle lingue dei vostri ospiti.»'
  ]
  s.chi = chi; s.serve = serve
  s.sitoUrl = SITI[nome] ?? null
  s.libera = LIBERE[nome] ?? null
  // Marco 2-12 notte: al telefono non si spiega niente, si chiede solo di passare a lasciare il biglietto
  s.telefonata = [
    `«Buongiorno, parlo con ${nome}? Sono Sava, di Mirion, qui del Canavese.»`,
    '«Stiamo passando dai B&B della zona: possiamo venire a lasciarvi il nostro biglietto? Due minuti, quando vi è comodo.»',
    '«Va meglio la mattina o il pomeriggio?»',
    '«E se passando non c\'è nessuno, ve lo lascio nella cassetta della posta: va bene?»'
  ]
  s.linkDemo = `https://mirionsoftware.com/demo/tessera/?n=bb&a=${enc(nome)}&c=${enc(comune)}#p/${s.mostra[0].p}`
  s.messaggio = `Buongiorno, sono Sava di Mirion, ci siamo sentiti per telefono. Come le dicevo, stiamo facendo un giro di volantinaggio fra i B&B della zona e abbiamo scelto ${nome} per la prova Alpha di Mirion: pochi posti, fino a marzo senza pagare, in cambio ci dite cosa funziona.\nQui vede Mirion già con il nome della sua struttura: ${s.linkDemo}\nSono cinque minuti dal telefono, con una guida che spiega ogni schermata. Se le interessa passo io per dieci minuti, quando le è comodo. Grazie e buona giornata!`
  s.mappa = `https://www.google.com/maps/search/?api=1&query=${enc(dove(s))}`
  return s
}
const PERCHE = {
  oggi: () => 'La giornata in una pagina: chi arriva, chi parte, cosa propone Mirion.',
  prenotazioni: (s, p) => p.length >= 2 ? `I calendari di ${p.join(' e ')} in uno solo: niente doppie prenotazioni.` : 'Portali, sito e telefono nello stesso calendario.',
  ospiti: () => 'I messaggi di tutti i portali in una casella, con la risposta nella lingua dell\'ospite.',
  burocrazia: s => s.ivrea ? 'Schedine, ISTAT e tassa di Ivrea pronte con i dati delle prenotazioni.' : 'Schedine per la Questura e file ISTAT pronti da caricare.',
  pulizie: () => 'I turni delle pulizie fatti dagli arrivi, chi pulisce vede tutto dal telefono.',
  recensioni: () => 'Le recensioni di tutti i portali insieme, con la risposta già scritta.'
}

const TUTTE = GIRI.map(g => ({ ...g, schede: g.voci.map((v, i) => scheda(g, v, i)) }))
for (const g of TUTTE) for (const s of g.schede) s.g = g // la scheda conosce il suo giro, con le schede vicine
const PER_ID = Object.fromEntries(TUTTE.flatMap(g => g.schede).map(s => [s.id, s]))
// il piano volantinaggio nel cervello (Marco, 2-12 notte: «coleala al piano volantinaggio»): cosa portare per ogni giro
const PIANO = 'https://github.com/marcogiani98mail-sketch/Mirion/blob/main/Cervello/3%20Vendita/Piano%20volantinaggio.md'
const porta = g => {
  const n = g.schede.length, case_ = g.schede.filter(s => s.casa).length
  return `Da portare: ${n + 2} tessere B&B e ${n + 2} pieghevoli (una coppia per struttura, più 2 di scorta)` + (case_ ? `, ${case_ * 2} biglietti per chi pulisce (2 per casa vacanza)` : '') + '.'
}
const giroMappe = g => {
  const t = g.schede.map(dove), parti = []
  for (let i = 0; i < t.length; i += 8) parti.push(t.slice(i, i + 8))
  return parti.map(x => `https://www.google.com/maps/dir/?api=1&travelmode=${g.come === 'a piedi' ? 'walking' : 'driving'}&destination=${enc(x.at(-1))}` + (x.length > 1 ? `&waypoints=${enc(x.slice(0, -1).join('|'))}` : ''))
}

// ---------- «Com'è andata»: salvato qui e, con l'accesso di Sava, uguale su tutti i suoi dispositivi ----------
let ESITI = {}
try { ESITI = JSON.parse(localStorage.getItem(MEMO)) ?? {} } catch {}
const scrivi = () => { try { localStorage.setItem(MEMO, JSON.stringify(ESITI)) } catch {} }
const salva = () => { scrivi(); cambiato() }
// 3-12: con l'accesso di Sava le stesse cose arrivano anche sugli altri suoi dispositivi (sincro.js), una struttura per volta
registra('g', {
  leggi: () => ESITI,
  metti: (id, v) => { if (v == null) delete ESITI[id]; else ESITI[id] = v },
  salva: scrivi,
  daCopia: d => d['mirion-demo:giri'] ?? {}
})
const ESITO = [['contattato', 'Contattato'], ['appuntamento', 'Appuntamento'], ['richiamare', 'Da richiamare'], ['messaggio', 'Link mandato'], ['interessato', 'Interessato'], ['cassetta', 'Volantino in cassetta'], ['tessera', 'Tessera lasciata'], ['no', 'Non interessa'], ['chiuso', 'Chiuso / non risponde']]
const quandoApp = x => x?.esito === 'appuntamento' && x.app ? x.app : null
const bello = t => { const d = new Date(t); return isNaN(d) ? t : d.toLocaleString('it-IT', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) }

// ---------- disegno ----------
const h = (tag, at = {}, ...figli) => {
  const e = document.createElement(tag)
  for (const [k, v] of Object.entries(at)) {
    if (v == null || v === false) continue
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'class') e.className = v; else e.setAttribute(k, v === true ? '' : v)
  }
  for (const f of figli.flat(9)) if (f != null && f !== false) e.append(f.nodeType ? f : String(f))
  return e
}
const IC = {
  mappa: '<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2Z"/><path d="M9 4v14M15 6v14"/>',
  freccia: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  indietro: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  tablet: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M11 18h2"/>',
  cerca: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
  telefono: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
  cuore: '<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10Z"/>',
  mondo: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>'
}
const ic = n => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); s.innerHTML = IC[n]; return s }
const nomeBreve = s => s.nome
const R = document.getElementById('radice')
let FILTRO = ''

// gli appuntamenti presi, in ordine di giorno e ora, con la strada che li fa tutti
function appuntamenti () {
  const oggi = new Date().toISOString().slice(0, 10)
  const v = Object.entries(ESITI).filter(([k, x]) => PER_ID[k] && quandoApp(x) && x.app.slice(0, 10) >= oggi).sort((a, b) => a[1].app.localeCompare(b[1].app))
  if (!v.length) return null
  const tappe = v.map(([k]) => dove(PER_ID[k])).slice(0, 9)
  const strada = `https://www.google.com/maps/dir/?api=1&travelmode=driving&destination=${enc(tappe.at(-1))}` + (tappe.length > 1 ? `&waypoints=${enc(tappe.slice(0, -1).join('|'))}` : '')
  return h('section', { class: 'giro app-presi' },
    h('div', { class: 'giro-testa' }, h('div', {}, h('h2', {}, 'I tuoi appuntamenti'), h('p', { class: 'tenue' }, 'Quelli che hanno detto sì, in ordine. Si va solo qui.')),
      h('div', { class: 'strade' }, h('a', { class: 'pillola forte', href: strada, target: '_blank', rel: 'noopener' }, ic('mappa'), 'Strada'))),
    h('div', { class: 'righe' }, v.map(([k, x], i) => { const s = PER_ID[k]; return h('a', { class: 'riga', href: '#s/' + s.id }, h('span', { class: 'num' }, i + 1), h('span', { class: 'testo' }, h('b', {}, s.nome), h('small', {}, `${bello(x.app)} · ${s.comune}`)), ic('freccia')) })))
}

// ---------- Le chiamate: il lavoro di Sava a passaggi (Marco, 3-12) ----------
// 1 chiamo e segno com'è andata · 2 con i sì calcolo il giro · 3 alla visita faccio vedere e lascio il biglietto · 4 chiudo
const PASSI = [['chiama', '1 · Chiamo'], ['giro', '2 · Il giro'], ['visita', '3 · Alla visita'], ['chiuse', '4 · Chiuse']]
const giorni = d => d ? Math.floor((Date.now() - new Date(d)) / 864e5) : 99
const statoDi = id => {
  const x = ESITI[id] ?? {}
  if (['interessato', 'tessera', 'no'].includes(x.esito)) return 'chiusa'
  if (x.esito === 'appuntamento') return 'si'
  if (x.esito === 'cassetta' || x.esito === 'chiuso' || x.esito === 'richiamare') return giorni(x.quando) >= 2 ? 'dachiamare' : 'attesa'
  if (x.esito === 'messaggio' || x.esito === 'contattato') return 'attesa'
  return 'dachiamare'
}
let PASSO = 'chiama'
// Marco 3-12: «non mettere b&b troppo lontani»: i paesi verso la Valle d'Aosta e verso Torino restano fuori dalle chiamate e dal giro,
// a meno di chiederli con «Mostra anche i lontani»
const LONTANI = new Set(['Settimo Vittone', 'Quincinetto', 'Grosso', 'Front', 'Ciriè', 'Villareggia'])
let ANCHE_LONTANI = false
// «annulla»: l'ultimo tocco si può sempre disfare, e ogni esito si può togliere
let ULTIMO = null
function segna (id, o) { ULTIMO = { id, prima: ESITI[id] ? { ...ESITI[id] } : null }; ESITI[id] = { ...(ESITI[id] ?? {}), ...o, quando: new Date().toISOString().slice(0, 10) }; if (!ESITI[id].esito) delete ESITI[id]; salva(); disegna() }
function annullaUltimo () { if (!ULTIMO) return; if (ULTIMO.prima) ESITI[ULTIMO.id] = ULTIMO.prima; else delete ESITI[ULTIMO.id]; ULTIMO = null; salva(); disegna() }
const giornoBello = d => { const x = new Date(d + 'T12:00'); if (isNaN(x)) return d; const t = x.toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long' }); return t[0].toUpperCase() + t.slice(1) }
const stradaDi = tappe => `https://www.google.com/maps/dir/?api=1&travelmode=driving&destination=${enc(tappe.at(-1))}` + (tappe.length > 1 ? `&waypoints=${enc(tappe.slice(0, -1).join('|'))}` : '')
function chiamate () {
  const tutte = TUTTE.flatMap(g => g.schede).filter(s => ANCHE_LONTANI || !LONTANI.has(s.comune) || ESITI[s.id]?.esito)
  const lontani = TUTTE.flatMap(g => g.schede).filter(s => LONTANI.has(s.comune)).length
  const per = st => tutte.filter(s => statoDi(s.id) === st)
  const conta = { dachiamare: per('dachiamare').length, si: per('si').length, attesa: per('attesa').length, chiusa: per('chiusa').length }
  const riga = (s, ...dopo) => h('div', { class: 'riga chiamata' },
    h('a', { class: 'testo', href: '#s/' + s.id }, h('b', {}, s.nome), h('small', {}, `Giro ${s.g.n} · ${s.tipo} · ${s.comune}${ESITI[s.id]?.esito ? ' · ' + (ESITO.find(x => x[0] === ESITI[s.id].esito)?.[1] ?? '') : ''}`)),
    h('div', { class: 'azioni' }, ...dopo))
  const bt = (t, f, forte) => h('button', { type: 'button', class: 'chip' + (forte ? ' si' : ''), onclick: f }, t)
  const togli = s => h('button', { type: 'button', class: 'chip annulla', title: 'Togli l\'esito', onclick: () => segna(s.id, { esito: null, app: null }) }, 'Annulla')
  let corpo
  if (PASSO === 'chiama') {
    const v = per('dachiamare')
    corpo = [h('p', { class: 'tenue' }, 'Una telefonata alla volta, con le quattro frasi della scheda: «possiamo venire a lasciarvi il nostro biglietto?». Tocca com\'è andata e passi alla prossima. Chi non risponde torna qui fra due giorni.'),
      v.length ? h('div', { class: 'righe' }, v.slice(0, 40).map(s => riga(s,
        h('a', { class: 'chip', href: s.mappa, target: '_blank', rel: 'noopener' }, 'Numero'),
        bt('Sì, passo', () => { segna(s.id, { esito: 'appuntamento' }); PASSO = 'chiama' }, true),
        bt('Non risponde', () => segna(s.id, { esito: 'chiuso' })),
        bt('Richiamare', () => segna(s.id, { esito: 'richiamare' })),
        bt('No', () => segna(s.id, { esito: 'no' })),
        ESITI[s.id]?.esito ? togli(s) : null))) : h('p', { class: 'vuoto' }, 'Nessuno da chiamare adesso. Guarda il giro.')]
  } else if (PASSO === 'giro') {
    const si = per('si').sort((a, b) => (ESITI[a.id].app ?? '9').localeCompare(ESITI[b.id].app ?? '9'))
    const giorni_ = [...new Set(si.map(s => ESITI[s.id].app?.slice(0, 10) ?? ''))]
    const giornata = d => {
      const v = si.filter(s => (ESITI[s.id].app?.slice(0, 10) ?? '') === d)
      if (!d) return [h('h3', { style: 'margin-top: 18px' }, `Senza giorno (${v.length})`), h('p', { class: 'tenue' }, 'Metti giorno e ora: entrano nel giro di quel giorno, in ordine di ora.'), h('div', { class: 'righe' }, v.map(s => riga(s, h('input', { type: 'datetime-local', value: '', onchange: ev => segna(s.id, { esito: 'appuntamento', app: ev.target.value }) }), togli(s))))]
      const comuni = new Set(v.map(s => s.comune))
      const cassette = tutte.filter(s => comuni.has(s.comune) && ['chiuso', 'richiamare'].includes(ESITI[s.id]?.esito))
      // la strada in ordine di ora; chi è da lasciare in cassetta entra subito dopo l'appuntamento nello stesso paese
      const ordine = v.flatMap(s => [s, ...cassette.filter(c => c.comune === s.comune && !v.slice(0, v.indexOf(s)).some(x => x.comune === c.comune))])
      const tappe = ordine.map(dove).slice(0, 9)
      return [h('div', { class: 'giorno' }, h('h3', {}, giornoBello(d)),
        h('div', { class: 'strade' }, h('a', { class: 'pillola forte', href: stradaDi(tappe), target: '_blank', rel: 'noopener' }, ic('mappa'), `Il giro su Maps, in ordine di ora (${tappe.length} ${tappe.length === 1 ? 'tappa' : 'tappe'})`), h('span', { class: 'tenue' }, `Da portare: ${ordine.length + 2} biglietti.`)),
        h('div', { class: 'righe' }, ordine.map(s => v.includes(s)
          ? riga(s, h('span', { class: 'esito' }, ESITI[s.id].app.slice(11, 16)), h('input', { type: 'datetime-local', value: ESITI[s.id].app, onchange: ev => segna(s.id, { esito: 'appuntamento', app: ev.target.value }) }), togli(s))
          : riga(s, h('span', { class: 'esito att' }, 'In cassetta'), bt('Lasciato', () => segna(s.id, { esito: 'cassetta' }))))))]
    }
    corpo = [h('p', { class: 'tenue' }, 'Un giro per ogni giorno, con chi ha detto sì in ordine di ora. Chi non ha risposto nello stesso paese entra nella strada per il biglietto in cassetta. I paesi lontani restano fuori.'),
      si.length ? giorni_.filter(Boolean).concat(giorni_.includes('') ? [''] : []).map(giornata) : h('p', { class: 'vuoto' }, 'Ancora nessun sì. Si parte dalle chiamate.')]
  } else if (PASSO === 'visita') {
    const si = per('si').sort((a, b) => (ESITI[a.id].app ?? '9').localeCompare(ESITI[b.id].app ?? '9'))
    corpo = [h('p', { class: 'tenue' }, 'Sul posto: è un invito, non una vendita. Lasci tessera e pieghevole; se hanno dieci minuti apri la loro demo col nome della struttura. Poi chiudi la visita con un tocco.'),
      si.length ? h('div', { class: 'righe' }, si.map(s => riga(s,
        ESITI[s.id].app ? h('span', { class: 'esito' }, bello(ESITI[s.id].app)) : null,
        h('a', { class: 'chip', href: s.mostra[0].link }, 'Apri la sua demo'),
        bt('Interessato', () => segna(s.id, { esito: 'interessato' }), true),
        bt('Biglietto lasciato', () => segna(s.id, { esito: 'tessera' })),
        bt('Non interessa', () => segna(s.id, { esito: 'no' })),
        togli(s)))) : h('p', { class: 'vuoto' }, 'Nessuna visita in programma.')]
  } else {
    const v = per('chiusa'), att = per('attesa')
    const nomi = { interessato: 'Interessati: da richiamare entro 48 ore', tessera: 'Biglietto lasciato', no: 'Non interessa' }
    corpo = [h('p', { class: 'tenue' }, 'Com\'è finita. Gli interessati vanno passati a Marco e richiamati entro 48 ore. Tocca una struttura per la nota.'),
      ['interessato', 'tessera', 'no'].map(k => { const w = v.filter(s => ESITI[s.id].esito === k); return w.length ? [h('h3', { style: 'margin-top: 18px' }, `${nomi[k]} (${w.length})`), h('div', { class: 'righe' }, w.map(s => riga(s, togli(s))))] : null }),
      att.length ? [h('h3', { style: 'margin-top: 18px' }, `In attesa (${att.length})`), h('div', { class: 'righe' }, att.map(s => riga(s)))] : null,
      !v.length && !att.length ? h('p', { class: 'vuoto' }, 'Ancora niente di chiuso.') : null]
  }
  return h('main', { class: 'card' },
    h('div', { class: 'capo' }, h('a', { class: 'torna', href: '#' }, ic('indietro'), 'I giri'), h('h1', {}, 'Le chiamate'),
      h('p', { class: 'sotto' }, 'Chiamo, segno, con i sì calcolo il giro, vado, chiudo. Con l\'accesso di Sava è uguale su computer e tablet.')),
    h('div', { class: 'contatori' }, [['Da chiamare', conta.dachiamare, 'chiama'], ['Hanno detto sì', conta.si, 'giro'], ['In attesa', conta.attesa, 'chiuse'], ['Chiuse', conta.chiusa, 'chiuse']].map(([t, n, p]) => h('button', { type: 'button', class: 'contatore', onclick: () => { PASSO = p; disegna() } }, h('b', {}, n), h('small', {}, t)))),
    ULTIMO ? h('div', { class: 'annulla-barra' }, h('span', {}, `Segnato: ${PER_ID[ULTIMO.id]?.nome ?? ''}`), h('button', { type: 'button', class: 'chip', onclick: annullaUltimo }, 'Annulla')) : null,
    h('label', { class: 'lontani' }, h('input', { type: 'checkbox', checked: ANCHE_LONTANI || null, onchange: ev => { ANCHE_LONTANI = ev.target.checked; disegna() } }), ` Mostra anche i lontani (${lontani}: verso la Valle d'Aosta e verso Torino)`),
    h('div', { class: 'passi', role: 'tablist' }, PASSI.map(([k, t]) => h('button', { type: 'button', role: 'tab', class: 'passo', 'aria-selected': String(PASSO === k), onclick: () => { PASSO = k; disegna() } }, t))),
    corpo)
}

function elenco () {
  const f = FILTRO.trim().toLowerCase()
  const fatte = Object.values(ESITI).filter(x => x?.esito).length
  return h('main', { class: 'card' },
    h('div', { class: 'capo' }, h('a', { class: 'torna', href: '../' }, ic('indietro'), 'Demo'), h('h1', {}, 'I giri di Sava'),
      h('p', { class: 'sotto' }, `52 strutture fra Ivrea e il Canavese, in 8 giri. Toccane una per la sua scheda: chi è, cosa dire, cosa mostrare, le obiezioni. ${fatte ? `Visitate: ${fatte}.` : ''}`)),
    barra(h),
    h('p', { class: 'avviso' }, 'Adesso si punta su Instagram, e va fatto bene. Le chiamate e i giri vengono dopo, quando lo dice Marco: intanto le schede servono per studiare le strutture.'),
    h('a', { class: 'pillola forte grande', href: '#instagram' }, ic('cuore'), 'Instagram, per primo: seguo, commento, segno, lo dico a Marco'),
    h('a', { class: 'pillola grande', href: '#chiamate' }, ic('telefono'), 'Le chiamate (vengono dopo)'),
    h('a', { class: 'pillola grande', href: '#segnalatori' }, ic('cuore'), 'I segnalatori: gli amici che portano clienti', novita() ? h('span', { class: 'esito att', style: 'margin-left: 8px' }, novita()) : null),
    h('div', { class: 'come' }, h('b', {}, 'I giri, quando partono: come si usa'),
      h('ol', {}, h('li', {}, 'Non è una vendita, è un invito: stiamo facendo volantinaggio in zona e quella struttura è stata scelta per la prova Alpha. Nei B&B non si bussa a caso: prima si chiama. Al telefono non si spiega niente: si chiede solo se si può passare a lasciare il biglietto. Nella scheda ci sono le quattro frasi e dove trovare il numero.'),
        h('li', {}, 'Se al telefono non risponde nessuno, o passando non c\'è nessuno: il volantino va nella cassetta della posta (non dove c\'è il cartello «niente pubblicità»). Segna «Volantino in cassetta» e richiama fra due o tre giorni.'),
        h('li', {}, 'Se dicono sì, segna «Appuntamento» con giorno e ora: gli appuntamenti vanno in cima, in ordine, con la strada.'),
        h('li', {}, 'Se preferiscono guardarlo da soli, manda il messaggio col link della loro demo (solo dopo il sì al telefono).'),
        h('li', {}, 'Cosa portare: in ogni struttura (o nella cassetta) una tessera B&B e un pieghevole; nelle case vacanza anche il biglietto per chi pulisce. Le quantità sono in cima a ogni giro. ', h('a', { href: PIANO, target: '_blank', rel: 'noopener' }, 'Il piano volantinaggio')),
        h('li', {}, 'All\'appuntamento apri la scheda: cosa dire, «Apri la sua demo», le obiezioni. Poi segna com\'è andata: con l\'accesso arriva anche sul computer.'))),
    appuntamenti(),
    h('label', { class: 'cerca' }, ic('cerca'), h('input', { type: 'search', placeholder: 'Cerca una struttura o un paese', value: FILTRO, oninput: e => { FILTRO = e.target.value; const p = e.target.selectionStart; disegna(); const n = R.querySelector('.cerca input'); n.focus(); n.setSelectionRange(p, p) } })),
    TUTTE.map(g => {
      const sc = g.schede.filter(s => !f || (s.nome + ' ' + s.comune + ' ' + s.tipo).toLowerCase().includes(f)).sort((a, b) => (quandoApp(ESITI[b.id]) ? 1 : 0) - (quandoApp(ESITI[a.id]) ? 1 : 0))
      if (!sc.length) return null
      return h('section', { class: 'giro' },
        h('div', { class: 'giro-testa' }, h('div', {}, h('h2', {}, `Giro ${g.n} · ${g.titolo}`), h('p', { class: 'tenue' }, `${g.come}, ${g.ore}. ${g.nota}`), h('p', { class: 'porta' }, porta(g), ' ', h('a', { href: PIANO, target: '_blank', rel: 'noopener' }, 'Il piano'))),
          h('div', { class: 'strade' }, giroMappe(g).map((m, i, a) => h('a', { class: 'pillola', href: m, target: '_blank', rel: 'noopener' }, ic('mappa'), a.length > 1 ? `Strada ${i + 1}` : 'Strada')))),
        h('div', { class: 'righe' }, sc.map(s => h('a', { class: 'riga' + (ESITI[s.id]?.esito ? ' fatta' : ''), href: '#s/' + s.id },
          h('span', { class: 'num' }, s.i + 1),
          h('span', { class: 'testo' }, h('b', {}, s.nome), h('small', {}, `${s.tipo} · ${s.comune}${s.online.length ? ' · ' + s.online.join(', ') : ''}`)),
          LONTANI.has(s.comune) && !ESITI[s.id]?.esito ? h('span', { class: 'esito att' }, 'Lontano') : ESITI[s.id]?.esito ? h('span', { class: 'esito' }, quandoApp(ESITI[s.id]) ? bello(ESITI[s.id].app) : ESITO.find(x => x[0] === ESITI[s.id].esito)?.[1]) : (s.chiusa || s.forseChiusa ? h('span', { class: 'esito att' }, s.chiusa ? 'Chiusa ora' : 'Forse chiusa') : null),
          ic('freccia')))))
    }),
    h('p', { class: 'piede' }, 'Dati presi dagli elenchi pubblici e da dove le strutture risultano online il 2-12-2026. Cosa usano davvero si chiede. «Com\'è andata» è salvato qui e, con l\'accesso di Sava, anche sugli altri suoi dispositivi.'))
}

function pagina (s) {
  const e = ESITI[s.id] ?? {}
  const metti = o => { ESITI[s.id] = { ...e, ...o, quando: new Date().toISOString().slice(0, 10) }; salva(); disegna() }
  const lista = (t, v) => h('section', { class: 'blocco' }, h('h3', {}, t), h('ul', {}, v.map(x => h('li', {}, x))))
  return h('main', { class: 'card' },
    h('div', { class: 'capo' }, h('a', { class: 'torna', href: '#' }, ic('indietro'), 'I giri'),
      h('p', { class: 'tenue' }, `Giro ${s.g.n} · ${s.g.titolo} · ${s.i + 1} di ${s.g.voci.length}`),
      h('h1', {}, s.nome), h('p', { class: 'sotto' }, `${s.tipo} · ${s.indirizzo === s.comune ? s.comune : s.indirizzo + ', ' + s.comune}`),
      h('div', { class: 'strade' }, h('a', { class: 'pillola', href: s.mappa, target: '_blank', rel: 'noopener' }, ic('mappa'), 'Mappa'), h('a', { class: 'pillola forte', href: s.mostra[0].link }, ic('tablet'), 'Apri la sua demo'))),
    (s.chiusa || s.forseChiusa) ? h('p', { class: 'avviso' }, s.nota) : null,
    h('section', { class: 'blocco chiama' }, h('h3', {}, 'Prima si chiama'),
      h('p', { class: 'tenue' }, s.libera ?? 'Su appuntamento: è casa loro, senza reception. Al telefono non si spiega niente: si chiede solo se si può passare a lasciare il biglietto, e si va solo col sì.'),
      h('p', { class: 'tenue' }, 'Nessuno risponde o non c\'è nessuno? Il volantino nella cassetta della posta (se non c\'è il cartello «niente pubblicità»), poi «Volantino in cassetta» qui sotto e si richiama fra due o tre giorni.'),
      h('div', { class: 'strade' },
        h('a', { class: 'pillola', href: s.mappa, target: '_blank', rel: 'noopener' }, ic('telefono'), 'Il numero su Google Maps'),
        s.sitoUrl ? h('a', { class: 'pillola', href: s.sitoUrl, target: '_blank', rel: 'noopener' }, ic('mondo'), 'Il suo sito') : null),
      h('p', { class: 'tenue' }, 'Al telefono:'), s.telefonata.map(x => h('p', { class: 'frase' }, x)),
      h('details', {}, h('summary', {}, 'Solo se chiedono di più: il messaggio col link, dopo il sì'),
        h('p', {}, 'Solo se al telefono vi dicono di mandarlo, al numero o alla mail che vi danno.'),
        h('p', { class: 'frase messaggio' }, s.messaggio),
        h('div', { class: 'strade', style: 'padding: 0 16px 14px' },
          h('button', { type: 'button', class: 'pillola', onclick: ev => { navigator.clipboard?.writeText(s.messaggio).then(() => { ev.target.textContent = 'Copiato' }, () => {}) } }, 'Copia'),
          h('a', { class: 'pillola', href: 'https://wa.me/?text=' + enc(s.messaggio), target: '_blank', rel: 'noopener' }, 'WhatsApp'),
          h('a', { class: 'pillola', href: `mailto:?subject=${enc('Mirion per ' + nomeBreve(s))}&body=${enc(s.messaggio)}` }, 'Mail')))),
    h('div', { class: 'due' },
      h('div', {}, lista('Chi è', s.chi), lista('Cosa le serve', s.serve)),
      h('div', {}, h('section', { class: 'blocco' }, h('h3', {}, 'Cosa dire'), s.dire.map(x => h('p', { class: 'frase' }, x))), lista('Cosa chiedere', s.chiedi))),
    h('section', { class: 'blocco' }, h('h3', {}, 'Cosa mostrare sul tablet, in quest\'ordine'),
      h('div', { class: 'mostra' }, s.mostra.map((m, i) => h('a', { class: 'scheda-pag', href: m.link }, h('span', { class: 'num' }, i + 1), h('span', { class: 'testo' }, h('b', {}, m.nome), h('small', {}, m.perche)), ic('freccia'))))),
    h('section', { class: 'blocco' }, h('h3', {}, 'Consiglio da lasciare: il biglietto per le camere'),
      h('p', { class: 'tenue' }, 'Un regalo utile da proporre alla visita, anche a chi non prende Mirion: apre il discorso sugli ospiti.'),
      h('ul', {}, s.camere.map(x => h('li', {}, x)))),
    h('section', { class: 'blocco' }, h('h3', {}, 'Se vi dicono…'),
      h('div', { class: 'obiezioni' }, s.obiezioni.map(([d, r]) => h('details', {}, h('summary', {}, d), h('p', {}, r))))),
    h('section', { class: 'blocco' }, h('h3', {}, 'Com\'è andata'),
      h('div', { class: 'chips' }, ESITO.map(([k, t]) => h('button', { type: 'button', class: 'chip', 'aria-pressed': String(e.esito === k), onclick: () => metti({ esito: e.esito === k ? null : k }) }, t)), e.esito ? h('button', { type: 'button', class: 'chip annulla', onclick: () => metti({ esito: null, app: null }) }, 'Annulla') : null),
      e.esito === 'appuntamento' ? h('label', { class: 'campo-app' }, h('span', { class: 'tenue' }, 'Giorno e ora dell\'appuntamento'), h('input', { type: 'datetime-local', value: e.app ?? '', onchange: ev => metti({ app: ev.target.value }) })) : null,
      h('textarea', { class: 'nota-esito', rows: 3, placeholder: 'Con chi avete parlato, cosa usano già (Smoobu, Chekin, solo Airbnb, carta), quando richiamare, il codice della tessera lasciata', onchange: ev => metti({ nota: ev.target.value }) }, e.nota ?? ''),
      e.quando ? h('p', { class: 'tenue' }, `Segnato il ${e.quando.split('-').reverse().join('-')}. Da riportare nella colonna Sava dell'elenco.`) : null),
    s.i + 1 < s.g.schede.length ? h('a', { class: 'prossima', href: '#s/' + s.g.schede[s.i + 1].id }, 'Prossima: ' + s.g.schede[s.i + 1].nome, ic('freccia')) : null)
}

function disegna () {
  const m = location.hash.match(/^#s\/(.+)$/)
  const s = m && PER_ID[m[1]]
  const sg = location.hash.match(/^#sg\/(.+)$/)
  R.replaceChildren(sg || location.hash === '#segnalatori' ? segnalatori({ h, ic, ridisegna: disegna, sid: sg?.[1] }) : s ? pagina(s) : location.hash === '#chiamate' ? chiamate() : location.hash === '#instagram' ? instagram({ h, ic, schedeBB: TUTTE.flatMap(g => g.schede), ridisegna: disegna }) : elenco())
}
addEventListener('hashchange', () => { disegna(); scrollTo(0, 0) })
quandoCambia(disegna)
disegna()
avvia()
