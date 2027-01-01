// Dzięki temu aplikacja otwiera się bez zasięgu. Przy każdej nowej wersji zmień numer.
const WERSJA = 'wydatki-1.6', PLIKI = ['./', 'index.html', 'styl.css', 'dane.js', 'ustawienia.js', 'ekrany.js', 'widok.js', 'podglad.js', 'app.js', 'manifest.webmanifest', 'ikona-192.png', 'ikona-512.png'];
const uzupelnij = async () => { const c = await caches.open(WERSJA); for (const p of PLIKI) if (!await c.match(p)) await c.add(new Request(p, { cache: 'reload' })); };
self.addEventListener('install', e => e.waitUntil(uzupelnij().then(() => self.skipWaiting())));
// kasuje tylko własne stare wersje: na tym samym adresie może stać inna aplikacja
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('wydatki-') && k !== WERSJA).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('message', e => { if (e.data === 'sprawdz') e.waitUntil(uzupelnij().catch(() => { })); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || u.searchParams.has('siec')) return;
  e.respondWith(caches.open(WERSJA).then(c => c.match(e.request, { ignoreSearch: true })).then(o => o || fetch(e.request).catch(() => e.request.mode === 'navigate' ? caches.match('index.html') : Response.error())));
});
