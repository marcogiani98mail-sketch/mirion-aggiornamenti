// Mirion Social: le card delle API (Instagram, Facebook, WhatsApp, Recensioni Google, YouTube, TikTok, LinkedIn, Claude) si
// disegnano da sole con i dati veri (centro-api.js, cartaViva). Ristrutturazione del 29-11.
import { registra } from '../carte-registro.js'

const viva = quale => () => import('../centro-api.js').then(m => m.cartaViva(quale))
registra('social', { propria: Object.fromEntries(['instagram', 'facebook', 'whatsapp', 'tiktok', 'linkedin', 'claude', 'recensioni', 'youtube'].map(q => [q, viva(q)])) })
