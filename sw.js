// Otwieranie bez zasięgu i nowe wersje. W telefonie leży zawsze pełny komplet plików jednej wersji.
// Z zasięgiem otwarcie najpierw pyta o numer wersji (`wersja` w index.html). Nowa otwiera się od razu, ale dopiero gdy jest pobrana w całości. Inaczej zostaje poprzednia. Zapisanych wydatków ten plik nie dotyka
const NAZWA = 'wydatki-', STRONA = new URL('index.html', self.registration.scope).href, CZEKAJ = 3000, POBIERAJ = 12000; // tyle ms czeka przy słabym zasięgu
const nasz = k => /^wydatki-\d{15}$/.test(k), INNE = ['manifest.webmanifest', 'ikona-192.png', 'ikona-512.png'], otwarte = new Map(); // która otwarta strona korzysta z którego kompletu
const zLimitem = (p, ms) => Promise.race([p, new Promise((_, z) => setTimeout(() => z(Error('za wolno')), ms))]);
const wersja = h => (h.match(/name="wersja" content="([\d.]+)"/) || [])[1] || '', strona = h => new Response(h.replace(/((?:src|href)="[\w.-]+\.(?:js|css))"/g, `$1?${wersja(h)}"`), { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } }); // numer przy nazwach plików: przeglądarka nie podstawi pliku z poprzedniej wersji
const pliki = h => [...new Set([...[...h.matchAll(/(?:src|href)="([\w.-]+\.(?:js|css))"/g)].map(m => m[1]), ...INNE])].map(p => new URL(p, STRONA).href);
async function komplet() { // strona jest wkładana na końcu, więc komplet ze stroną jest pełny
  for (const k of (await caches.keys()).filter(nasz).sort().reverse()) { const s = await (await caches.open(k)).match(STRONA); if (s) return { k, html: await s.text() }; } return null;
}
async function pobierz() { const r = await fetch(STRONA, { cache: 'no-cache' }), h = r.ok ? await r.text() : ''; if (!wersja(h)) throw Error('to nie jest strona aplikacji'); return h; } // np. strona logowania do obcego Wi-Fi
async function odloz(h) {
  const dawne = (await caches.keys()).filter(k => k.startsWith(NAZWA)), k = NAZWA + String(Date.now()).padStart(15, '0'), c = await caches.open(k);
  try {
    await Promise.all(pliki(h).map(async u => { const r = await fetch(u, { cache: 'no-cache' }); if (!r.ok) throw Error('brak pliku ' + u); if (u.endsWith('/dane.js') && !(await r.clone().text()).includes(`WERSJA = '${wersja(h)}'`)) throw Error('pliki na serwerze jeszcze się podmieniają'); await c.put(u, new Response(await r.blob(), { headers: { 'Content-Type': r.headers.get('Content-Type'), 'Cache-Control': 'no-store' } })); }));
    await c.put(STRONA, new Response(h));
  } catch (e) { await caches.delete(k); throw e; }
  const zost = dawne.filter(nasz).sort().pop(); for (const x of dawne) if (x !== zost) await caches.delete(x); return k; // poprzedni komplet zostaje, bo może go jeszcze czytać otwarta strona
}
async function otworz(e) {
  const mam = await komplet(), siec = pobierz(), daj = (k, h) => { otwarte.set(e.resultingClientId, k); return strona(h); }; if (!mam) return strona(await siec);
  const nowy = siec.then(async h => wersja(h) === wersja(mam.html) ? null : { k: await odloz(h), h }); e.waitUntil(nowy.catch(() => { }));
  try { await zLimitem(siec, CZEKAJ); const n = await zLimitem(nowy, POBIERAJ); return n ? daj(n.k, n.h) : daj(mam.k, mam.html); } catch (x) { return daj(mam.k, mam.html); }
}
async function plik(e) { const k = otwarte.get(e.clientId) || ((await komplet()) || {}).k, z = k && await caches.has(k) && await (await caches.open(k)).match(e.request, { ignoreSearch: true }); return z || fetch(e.request); }
self.addEventListener('install', e => e.waitUntil(pobierz().then(odloz).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url), baza = new URL(self.registration.scope); if (e.request.method !== 'GET' || u.origin !== baza.origin || !u.pathname.startsWith(baza.pathname) || u.searchParams.has('siec')) return;
  const n = u.pathname.slice(baza.pathname.length); if (e.request.mode === 'navigate') { if (n === '' || n === 'index.html') e.respondWith(otworz(e)); return; }
  if (/^[\w.-]+\.(js|css|png|webmanifest)$/.test(n) && n !== 'sw.js') e.respondWith(plik(e));
});
