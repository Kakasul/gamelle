// Hors ligne : page et données de base gardées dès l'installation, tranches de codes-barres au premier usage.
// Change VERSION à chaque mise à jour des fichiers.
const VERSION = 'gamelle-3';
const BASE = ['./', 'index.html', 'ciqual.json', 'produits.json', 'scan.js', 'manifest.webmanifest', 'icone-192.png', 'icone-180.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(BASE)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('gamelle-') && n !== VERSION).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request).then(f => {
    if (f.ok) { const copie = f.clone(); caches.open(VERSION).then(c => c.put(e.request, copie)); }
    return f;
  })));
});
