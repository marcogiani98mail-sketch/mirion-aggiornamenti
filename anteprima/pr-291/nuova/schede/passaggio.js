// La scheda «Dalla Mirion di oggi»: cosa portare nella Mirion nuova prima che diventi la principale. Il Cervello (la stessa
// cartella delle note), le chiavi dei servizi (solo i nomi: quelle cifrate nella Mirion di oggi si incollano di nuovo in «API e
// uso») e dove sta adesso il resto. Il server legge solo il file delle impostazioni della Mirion di oggi (nuova/server/passaggio.mjs).
import { chiedi, el, ic, titolo, carta, vuoto, riga } from './comune.js'

const NOMI = { claude: 'Claude (Anthropic)', google: 'Google', meta: 'Meta (Facebook e Instagram)', whatsapp: 'WhatsApp', stripe: 'Stripe', telegram: 'Telegram', calcom: 'Cal.com', microsoft: 'Microsoft', linkedin: 'LinkedIn', tiktok: 'TikTok' }

export async function apri (main) {
  titolo(main, 'Dalla Mirion di oggi', 'importa', 'Quello che serve per passare alla Mirion nuova: lo stesso Cervello e le stesse chiavi. La Mirion di oggi non si tocca: si legge soltanto, e niente si porta senza il tuo sì.')
  const esito = el('p', { class: 'avviso', role: 'status', 'aria-live': 'polite' })
  const corpo = el('div', { class: 'griglia passaggio' }, vuoto('Carico…'))
  main.append(esito, corpo)
  const scrivi = (t, tono) => { esito.className = 'avviso ' + tono; esito.textContent = t }

  async function carica () {
    let s
    try { s = await chiedi('/api/passaggio') } catch (e) { corpo.replaceChildren(vuoto(e.message)); return }
    if (!s.trovata) {
      corpo.replaceChildren(carta('Mirion di oggi non trovata', riga(s.cartella ? `Non trovo le impostazioni in «${s.cartella}».` : 'Su questo computer non c\'è la cartella della Mirion di oggi.'), riga('Puoi scegliere il Cervello da «Il Cervello» e incollare le chiavi in «API e uso».')))
      return
    }
    // il Cervello
    const c = s.cervello
    const cartaCervello = carta('Il Cervello',
      c.vecchio ? riga(`Nella Mirion di oggi: «${c.vecchio}».`) : riga('La Mirion di oggi non ha una cartella del Cervello.'),
      riga(c.nuovo ? `Nella nuova: «${c.nuovo}».` : 'Nella nuova: non ancora scelto.'))
    if (c.uguale) cartaCervello.append(el('p', { class: 'etichetta bene' }, ic('spunta'), 'È lo stesso: fatto'))
    else if (c.vecchio) {
      const b = el('button', { class: 'tasto', type: 'button' }, ic('cervello'), 'Usa lo stesso Cervello')
      b.onclick = async () => { b.disabled = true; try { await chiedi('/api/passaggio/cervello', {}); scrivi('Fatto: la nuova legge lo stesso Cervello.', 'bene'); carica() } catch (e) { scrivi(e.message, 'male'); b.disabled = false } }
      cartaCervello.append(el('div', { class: 'tasti' }, b))
    }
    // le chiavi
    const mancano = s.chiavi.filter(k => !k.qui)
    const lista = s.chiavi.length
      ? el('ul', { class: 'eventi' }, s.chiavi.map(k => el('li', {}, `${NOMI[k.servizio] ?? k.servizio}: ${k.qui ? 'c\'è già anche qui' : k.portabile ? 'si può portare' : 'da incollare di nuovo in «API e uso»'}`)))
      : vuoto('La Mirion di oggi non ha chiavi dei servizi.')
    const cartaChiavi = carta('Le chiavi dei servizi', lista)
    if (mancano.some(k => k.portabile)) {
      const b = el('button', { class: 'tasto', type: 'button' }, ic('api'), 'Porta quelle che si possono')
      b.onclick = async () => { b.disabled = true; try { const r = await chiedi('/api/passaggio/chiavi', {}); scrivi(r.portate.length ? `Portate: ${r.portate.map(x => NOMI[x] ?? x).join(', ')}. Restano cifrate, qui.` : 'Niente da portare.', 'bene'); carica() } catch (e) { scrivi(e.message, 'male'); b.disabled = false } }
      cartaChiavi.append(el('div', { class: 'tasti' }, b))
    }
    if (mancano.some(k => !k.portabile)) cartaChiavi.append(riga('Quelle cifrate si aprono solo dentro la Mirion di oggi: incollale di nuovo, dalle tue password.'), el('div', { class: 'tasti' }, el('a', { href: '#api' }, ic('api'), 'Apri API e uso')))
    // il resto
    const cartaAltro = carta('Il resto', s.altri.length ? el('ul', { class: 'eventi' }, s.altri.map(a => el('li', {}, el('b', {}, a.file), ': ', a.dove))) : vuoto('Niente altro da portare.'))
    corpo.replaceChildren(cartaCervello, cartaChiavi, cartaAltro)
  }
  await carica()
}
