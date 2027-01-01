// PRZYTRZYMANIE PALCA. Główny ekran i podgląd budżetu działają tak samo:
// kwoty widoczne: przytrzymany kafel otwiera Widok (co ma być widać, ON/OFF). Kwoty ukryte: przytrzymanie pokazuje kwoty, a przesunięcie palca bez puszczania przesuwa kafel
// Na listach w Widoku przytrzymany kafelek od razu się przesuwa
const GDZIE = { dom: { sel: '.klik[data-k]', widok: 'widk', nie: 'button' }, pod: { sel: '.ruch', widok: 'widp', nie: '.prze,.pyt' } };
let chw = null, trz = 0, pal = null, wz = null, otw = 0; // chw = kafel w ruchu, pal = gdzie jest palec przed upływem czasu, wz = kafel gotowy do przesunięcia, otw = właśnie otwarty Widok
const klK = el => el.dataset.k || el.dataset.kf, wszK = s => [...document.querySelectorAll('#app ' + s)];
const ulozK = (l, nowa) => { let i = 0; return l.map(k => nowa.includes(k) ? nowa[i++] : k); }; // wyłączone pozycje zostają na swoich miejscach
function zapK(s) { // zapamiętuje kolejność, którą widać
  const l = wszK(s), n = l.map(klK); if (!l.length) return; if (S.ek === 'pod' || l[0].dataset.l === 'pod') { const u = ustP(); u.kol = ulozK(u.kol, n); } else { const W = P.ust.widok; P.ust.widok = ulozK(W.map(q => q[0]), n).map(k => W.find(q => q[0] === k)); } Pamiec.zapisz();
}
function koniecT() { // palec puszczony
  clearTimeout(trz); pal = wz = null; const c = chw, z = zerk; chw = null; if (c) clearTimeout(c.t); if (otw) { otw = 0; bylZ = Date.now(); } if (!z && !(c && c.jest)) return;
  if (c && c.jest && c.el.isConnected) zapK(c.sel); zerk = 0; bylZ = Date.now(); rys();
}
$('tel').addEventListener('pointerdown', e => {
  ruch = Date.now(); const G = GDZIE[S.ek], ek = S.ek; if (!G || S.war || !e.isPrimary || e.target.closest(G.nie)) return; const el = e.target.closest(G.sel), k = el && klK(el), uk = ukryte(); if (!uk && !el) return;
  clearTimeout(trz); const p = pal = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, uk };
  trz = setTimeout(() => { pal = null; if (S.ek !== ek || S.war) return; if (ukryte()) { zerk = 1; wz = k && { k, x: p.x, y: p.y, sel: G.sel }; rys(); } else if (!uk) { otw = 1; bezCof(); idz(G.widok); } }, 500);
});
$('tel').addEventListener('pointermove', e => { if (!pal) return; pal.x = e.clientX; pal.y = e.clientY; if (!pal.uk && Math.hypot(pal.x - pal.x0, pal.y - pal.y0) > 8) { clearTimeout(trz); pal = null; } });
function przesun(c, x, y) {
  if (c.obok) { // linijka i kółka stoją obok siebie: kafel wchodzi tam, gdzie jest palec
    const n = [...c.el.parentNode.children].find(q => { const r = q.getBoundingClientRect(); return q !== c.el && q.matches(c.sel) && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom; });
    if (n) { const l = c.el.offsetLeft, t = c.el.offsetTop; if (c.el.compareDocumentPosition(n) & 4) n.after(c.el); else n.before(c.el); c.x += c.el.offsetLeft - l; c.y += c.el.offsetTop - t; }
    c.el.style.transform = `translate(${x - c.x}px,${y - c.y}px)`; return;
  }
  let d = y - c.y;
  for (;;) { const n = d > 0 ? c.el.nextElementSibling : c.el.previousElementSibling; if (!n || !n.matches(c.sel)) { d = Math.max(-12, Math.min(12, d)); break; } if (Math.abs(d) <= (n.offsetHeight + 8) / 2) break; /* równo pół = zostaje, inaczej kafelki zamieniałyby się bez końca */ const byl = c.el.offsetTop; if (d > 0) n.after(c.el); else n.before(c.el); c.y += c.el.offsetTop - byl; d = y - c.y; }
  c.el.style.transform = `translateY(${d}px)`;
}
function ruchT(e) {
  const t = e.touches[0], x = t.clientX, y = t.clientY; if (zerk || chw) ruch = Date.now();
  if (zerk) { e.preventDefault(); if (wz && Math.hypot(x - wz.x, y - wz.y) > 8) { const w = wz, el = wszK(w.sel).find(q => klK(q) === w.k); wz = null; if (el) { chw = { ...w, el, jest: 1, obok: !!el.closest('.wl3,.wk') }; el.classList.add('wreku'); } } if (chw) przesun(chw, x, y); return; }
  if (!chw) return; if (!chw.jest) { if (Math.hypot(y - chw.y, x - chw.x) > 8) { clearTimeout(chw.t); chw = null; } return; } e.preventDefault(); przesun(chw, x, y);
}
$('tel').addEventListener('touchstart', e => {
  e.target.addEventListener('touchmove', r => { if (!r.target.isConnected) ruchT(r); }, { passive: false }); // po pokazaniu kwot ekran rysuje się od nowa, a palec dalej należy do starego kafla
  const el = !GDZIE[S.ek] && e.target.closest('.kfl'); if (!el || e.touches.length > 1) return; if (chw) koniecT(); const c = chw = { el, sel: '.kfl', x: e.touches[0].clientX, y: e.touches[0].clientY, jest: 0 };
  c.t = setTimeout(() => { if (chw === c && el.isConnected) { c.jest = 1; el.classList.add('wreku'); } }, 300); // wcześniejszy ruch palca to zwykłe przewijanie
}, { passive: true });
$('tel').addEventListener('touchmove', ruchT, { passive: false });
for (const z of ['touchend', 'touchcancel', 'pointerup', 'pointercancel', 'blur']) addEventListener(z, koniecT);
$('tel').addEventListener('contextmenu', e => { if (!e.target.closest('input,textarea')) e.preventDefault(); });
