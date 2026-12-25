// Simay Muhasebe — çevrimdışı açılış. Muhasebe verisi burada SAKLANMAZ; yalnızca programın kendisi saklanır.
const DEPO = 'simay-program-1';
const PROGRAM = ['./', 'manifest.webmanifest', 'ikon-192.png', 'ikon-512.png', 'ikon-180.png'];
const FIREBASE = ['app', 'firestore', 'auth'].map(x => 'https://www.gstatic.com/firebasejs/10.12.2/firebase-' + x + '-compat.js');

self.addEventListener('install', e => {
  e.waitUntil(caches.open(DEPO).then(c => c.addAll([...PROGRAM, ...FIREBASE])).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k !== DEPO).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  // Sayfa: önce internet (her zaman en güncel sürüm), yoksa saklanan kopya
  if (r.mode === 'navigate' && u.origin === location.origin) {
    e.respondWith((async () => {
      const c = await caches.open(DEPO);
      try {
        const y = await fetch(r);
        if (y.ok) await c.put('./', y.clone());
        return y;
      } catch (h) {
        return (await c.match('./')) || Response.error();
      }
    })());
    return;
  }
  // Sürümü sabit dosyalar: önce saklanan kopya
  if (FIREBASE.includes(r.url) || (u.origin === location.origin && PROGRAM.includes(u.pathname.split('/').pop()))) {
    e.respondWith(caches.match(r, { ignoreVary: true }).then(m => m || fetch(r)));
  }
  // Diğer her şey (Firestore, giriş, kur) doğrudan internete gider
});
