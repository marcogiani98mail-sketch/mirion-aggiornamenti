// Mirion Alpha si installa come app (Chrome/Edge: «Installa Mirion»). Le pagine si tengono per aprirsi anche con la rete lenta;
// i dati no: quelli passano sempre dal server (e restano nel browser solo come copia per vederli).
const CACHE = 'mirion-alpha-mx7ozigs'
const FILE = ['./', 'index.html', 'stile.css', 'app.js', 'icone.js', 'icona.svg', 'icona-192.png', 'manifest.webmanifest', 'caratteri/nunito-latin.woff2', 'caratteri/nunito-latin-ext.woff2']
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILE)).catch(() => {})); self.skipWaiting() })
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE && x.startsWith('mirion-alpha')).map(x => caches.delete(x)))).then(() => self.clients.claim())) })
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url)
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.endsWith('config.json')) return
  // prima la rete (così un aggiornamento arriva subito), la copia solo se la rete non c'è
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)) } return r }).catch(() => caches.match(e.request)))
})
