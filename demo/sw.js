// La demo (telefono/crea-demo.mjs): il service worker della pagina d'ingresso. Serve solo perché Chrome su Android offra
// «Installa app»: non tiene copie e lascia passare tutto alla rete. Mirion Fit della demo (fit/) ha il suo, più vicino.
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()))
self.addEventListener('fetch', () => {})
