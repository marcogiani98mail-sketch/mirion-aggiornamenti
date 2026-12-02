// Mirion Pulizie si installa come app (Home del telefono, Chrome/Edge sul PC) e si apre anche senza rete: chi pulisce sta spesso
// in cantine e mansarde senza campo. Prima la rete (così un aggiornamento arriva subito), la copia solo se la rete non c'è.
const CASSETTO = 'mirion-pulizie-1'
const FILE = ['./', 'index.html', 'stile.css', 'app.js', 'logica.js', 'dati.js', 'foto.js', 'icone.js', 'icone-proprie.js', 'icona.svg', 'icona-192.png', 'manifest.webmanifest',
  'caratteri/bricolage-grotesque-latin-700-normal.woff2', 'caratteri/bricolage-grotesque-latin-800-normal.woff2', 'caratteri/inter-latin-400-normal.woff2', 'caratteri/inter-latin-500-normal.woff2', 'caratteri/inter-latin-600-normal.woff2', 'caratteri/inter-latin-700-normal.woff2']
self.addEventListener('install', e => { e.waitUntil(caches.open(CASSETTO).then(c => c.addAll(FILE)).catch(() => {})); self.skipWaiting() })
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CASSETTO && x.startsWith('mirion-pulizie')).map(x => caches.delete(x)))).then(() => self.clients.claim())) })
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url)
  if (e.request.method !== 'GET' || u.origin !== location.origin) return
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); caches.open(CASSETTO).then(x => x.put(e.request, c)) } return r }).catch(() => caches.match(e.request, { ignoreSearch: true })))
})
