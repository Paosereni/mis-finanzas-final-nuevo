// Mis Finanzas · service worker v3: la app completa funciona sin conexión.
// Al publicar una nueva versión, cambia el número de VERSION para que el iPad la descargue.
// El service worker solo guarda los ARCHIVOS de la app; tus datos viven aparte y nunca se tocan aquí.
const VERSION = 'mis-finanzas-v6';
const APP = [
  './', './index.html', './manifest.webmanifest',
  './lib/xlsx-writer.js', './lib/pdf-writer.js', './lib/modulos-core.js', './lib/modulos.js',
  './icons/apple-touch-icon.png', './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png'
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(APP)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== VERSION) await caches.delete(k);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  if (req.mode === 'navigate') {
    // Página: primero la red (para recibir actualizaciones); sin conexión, la copia guardada.
    e.respondWith(fetch(req, { cache: 'no-store' }).then(r => { const c = r.clone(); caches.open(VERSION).then(x => x.put('./index.html', c)); return r; })
      .catch(() => caches.match('./index.html', { ignoreSearch: true })));
    return;
  }
  // Librerías, iconos y manifiesto: primero la copia guardada.
  e.respondWith(caches.match(req, { ignoreSearch: true }).then(hit => hit || fetch(req).then(r => {
    if (r.ok) { const c = r.clone(); caches.open(VERSION).then(x => x.put(req, c)); }
    return r;
  })));
});
