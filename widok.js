// WIDOK: które kwoty są na głównym ekranie i w jakiej kolejności. P.ust.widok = [[klucz, 0 albo 1], ...]
// Pozycje z Odłożonych (oprócz gotówki) przychodzą z laptopa, klucz `o_numer`. Nowa wchodzi wyłączona na koniec. Usunięta znika z listy, ale jej ustawienie zostaje, gdyby wróciła
const STALE_W = { konto: 'Konto prywatne', firma: 'Konto firmowe', zycie: 'Na życie', got: 'Gotówka' }, KOL_O = ['#c9a2f2', '#f2d65c', '#ffb59e', '#a5a8ff', '#a3d65c', '#e58bb8', '#d9c2a0'];
const stanW = () => P.stan[P.test ? 1 : 0] || P.stan[0];
// laptop sprzed 1.23 przysyła tylko jedną sumę „akcje”
const odlozone = s => !s ? [] : Array.isArray(s.odl) ? s.odl.filter(o => /^[\w-]+$/.test(o.id)).map(o => ({ k: 'o_' + o.id, n: String(o.n), v: +o.kw || 0 })) : [{ k: 'akcje', n: 'Akcje', v: s.akcje || 0 }];
function widok() { // lista kafelków: [{k, n, on}]
  const u = P.ust, s = stanW(), odl = odlozone(s);
  if (!Array.isArray(u.widok)) { u.widok = [['konto', 1], ['firma', 0], ['zycie', 1], ['got', 1]]; if (u.akcje) u.widok.push(['akcje', 1]); delete u.akcje; }
  const W = u.widok, a = W.findIndex(q => q[0] === 'akcje');
  if (a >= 0 && s && Array.isArray(s.odl)) W.splice(a, 1, ...odl.filter(o => !W.some(q => q[0] === o.k)).map(o => [o.k, W[a][1]])); // dawne „akcje” zamieniają się w pozycje z nazwami, włączone tak samo
  for (const k of [...Object.keys(STALE_W), ...odl.map(o => o.k)]) if (!W.some(q => q[0] === k)) W.push([k, 0]);
  for (const o of odl) if (!u.kol[o.k]) { u.kol[o.k] = KOL_O.find(c => !Object.values(u.kol).includes(c)) || KOL_O[0]; wyglad(); }
  return W.map(([k, on]) => ({ k, on, n: STALE_W[k] || (odl.find(o => o.k === k) || {}).n })).filter(q => q.n);
}
E.widk = () => nagl('Widok') + `<p><small>Przytrzymaj kafelek i przesuń go w górę albo w dół. Tak samo będzie na głównym ekranie.</small></p><div id="kafle">${widok().map(q => `<div class="kfl" data-k="${q.k}"><i style="background:${P.ust.kol[q.k]}"></i><span>${esc(q.n)}</span>${b('wlW:' + q.k, q.on ? 'ON' : 'OFF', q.on ? 'wl' : '', `aria-pressed="${!!q.on}" aria-label="${esc(q.n)}"`)}</div>`).join('')}</div>`;
AU.wlW = k => { const q = P.ust.widok.find(x => x[0] === k); q[1] = q[1] ? 0 : 1; zapU(); };

// --- przesuwanie: 0,3 s przytrzymania, wcześniejszy ruch palca to zwykłe przewijanie. Działa w Widoku i na głównym ekranie, gdy kwoty nie są ukryte
let chw = null;
const pusW = () => { if (!chw) return; clearTimeout(chw.t); const c = chw; chw = null; if (!c.jest) return; c.el.classList.remove('wreku'); c.el.style.transform = ''; bylZ = Date.now(); if (S.ek !== 'widk' && S.ek !== 'dom') return;
  const nowa = [...document.querySelectorAll('.kfl,.klik[data-k]')].map(x => x.dataset.k), W = P.ust.widok, wid = new Set(nowa), kol = nowa.map(k => W.find(q => q[0] === k)); let i = 0; P.ust.widok = W.map(q => wid.has(q[0]) ? kol[i++] : q); zapU(); };
$('tel').addEventListener('touchstart', e => { pusW(); const el = e.target.closest(S.ek === 'dom' && !P.ust.ukryj && !S.war ? '.klik[data-k]' : '.kfl'); if (!el || e.touches.length > 1) return; const c = chw = { el, y: e.touches[0].clientY, x: e.touches[0].clientX, jest: 0, obok: !!el.closest('.wl3,.wk') }; c.t = setTimeout(() => { if (chw === c && el.isConnected) { c.jest = 1; el.classList.add('wreku'); } }, 300); }, { passive: true });
$('tel').addEventListener('touchmove', e => {
  if (!chw) return; const y = e.touches[0].clientY, c = chw; ruch = Date.now(); if (!c.jest) { if (Math.hypot(y - c.y, e.touches[0].clientX - c.x) > 8) { clearTimeout(c.t); chw = null; } return; }
  e.preventDefault(); let d = y - c.y;
  if (c.obok) { // linijka i kółka stoją obok siebie: kafel wchodzi tam, gdzie jest palec
    const x = e.touches[0].clientX, n = [...c.el.parentNode.children].find(q => { const r = q.getBoundingClientRect(); return q !== c.el && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom; });
    if (n) { const l = c.el.offsetLeft, t = c.el.offsetTop; if (c.el.compareDocumentPosition(n) & 4) n.after(c.el); else n.before(c.el); c.x += c.el.offsetLeft - l; c.y += c.el.offsetTop - t; }
    c.el.style.transform = `translate(${x - c.x}px,${y - c.y}px)`; return;
  }
  for (;;) { const n = d > 0 ? c.el.nextElementSibling : c.el.previousElementSibling; if (!n) { d = Math.max(-12, Math.min(12, d)); break; } const sk = Math.abs(n.offsetTop - c.el.offsetTop); if (Math.abs(d) <= sk / 2) break; /* równo pół = zostaje, inaczej kafelki zamieniałyby się bez końca */ if (d > 0) { n.after(c.el); c.y += sk; } else { n.before(c.el); c.y -= sk; } d = y - c.y; }
  c.el.style.transform = `translateY(${d}px)`;
}, { passive: false });
for (const z of ['touchend', 'touchcancel']) $('tel').addEventListener(z, pusW);
