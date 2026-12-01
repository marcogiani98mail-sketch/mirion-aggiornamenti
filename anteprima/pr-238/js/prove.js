// La stanza «Le prove», nella barra a sinistra subito sotto «Telefoni» (Marco, 28-11-2026): Mirion Fit e Mirion Trainer già
// riempite con dati inventati (la demo di telefono/crea-demo.mjs), accanto a quelle vere senza toccarle. Sotto, la demo per le agenzie
// immobiliari (29-11). Le card stanno in telefoni.js
import { casellaProve, casellaAgenzie } from './telefoni.js'

export async function mostra (stanza) {
  if (stanza.querySelector('.prove-casella')) return
  stanza.replaceChildren(casellaProve(), casellaAgenzie())
}
