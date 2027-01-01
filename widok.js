// WIDOK: które kwoty są na głównym ekranie i w jakiej kolejności. P.ust.widok = [[klucz, 0 albo 1], ...]
// Pozycje z Odłożonych (oprócz gotówki) przychodzą z laptopa, klucz `o_numer`. Nowa wchodzi wyłączona na koniec. Usunięta znika z listy, ale jej ustawienie zostaje, gdyby wróciła
const STALE_W = { konto: 'Konto prywatne', firma: 'Konto firmowe', zycie: 'Na życie', got: 'Odłożona gotówka', pf: 'Portfel' }, KOL_O = ['#c9a2f2', '#f2d65c', '#ffb59e', '#a5a8ff', '#a3d65c', '#e58bb8', '#d9c2a0'];
const stanW = () => P.stan[P.test ? 1 : 0] || P.stan[0];
// laptop sprzed 1.23 przysyła tylko jedną sumę „akcje”
const odlozone = s => !s ? [] : Array.isArray(s.odl) ? s.odl.filter(o => /^[\w-]+$/.test(o.id)).map(o => ({ k: 'o_' + o.id, n: String(o.n), v: +o.kw || 0 })) : [{ k: 'akcje', n: 'Akcje', v: s.akcje || 0 }];
function widok() { // lista kafelków: [{k, n, on}]
  const u = P.ust, s = stanW(), odl = odlozone(s);
  if (!Array.isArray(u.widok)) { u.widok = [['konto', 1], ['firma', 0], ['zycie', 1], ['got', 1]]; if (u.akcje) u.widok.push(['akcje', 1]); delete u.akcje; }
  const W = u.widok, a = W.findIndex(q => q[0] === 'akcje');
  if (a >= 0 && s && Array.isArray(s.odl)) W.splice(a, 1, ...odl.filter(o => !W.some(q => q[0] === o.k)).map(o => [o.k, W[a][1]])); // dawne „akcje” zamieniają się w pozycje z nazwami, włączone tak samo
  if (!W.some(q => q[0] === 'pf')) W.splice(W.findIndex(q => q[0] === 'got') + 1, 0, ['pf', 1]); // portfel stoi pod odłożoną gotówką, a widać go tylko przy ON
  const pf = pfoT(s), bez = pf && pf.os ? [!pf.licz && 'pf', !pf.odl && 'got'] : ['pf'];
  for (const k of [...Object.keys(STALE_W), ...odl.map(o => o.k)]) if (!W.some(q => q[0] === k)) W.push([k, 0]);
  for (const o of odl) if (!u.kol[o.k]) { u.kol[o.k] = KOL_O.find(c => !Object.values(u.kol).includes(c)) || KOL_O[0]; wyglad(); }
  return W.map(([k, on]) => ({ k, on, n: STALE_W[k] || (odl.find(o => o.k === k) || {}).n })).filter(q => q.n && !bez.includes(q.k));
}
// lista ON/OFF z przesuwaniem. Ta sama jest w „Widok i kolory” i po przytrzymaniu kafla
const listaW = (g, l, a) => `<small>Przytrzymaj pozycję i przesuń ją w górę albo w dół. Tak samo będzie ${g === 'pod' ? 'w podglądzie budżetu' : 'na głównym ekranie'}.</small><div id="kafle">${l.map(q => `<div class="kfl" data-k="${q.k}" data-l="${g}">${q.kol ? `<i style="background:${q.kol}"></i>` : ''}<span>${esc(q.n)}</span>${b(a + ':' + q.k, q.on ? 'ON' : 'OFF', q.on ? 'wl' : '', `aria-pressed="${!!q.on}" aria-label="${esc(q.n)}"`)}</div>`).join('')}</div>`;
const listaD = () => listaW('dom', widok().map(q => ({ ...q, kol: P.ust.kol[q.k] })), 'wlW'), listaP = () => { const u = ustP(); return listaW('pod', u.kol.map(k => ({ k, n: NAZ_P[k], on: !u.off[k] })), 'wlP'); };
E.widk = () => nagl('Widok: główny ekran') + listaD();
E.widp = () => nagl('Widok: podgląd budżetu') + listaP();
AU.wlW = k => { const q = P.ust.widok.find(x => x[0] === k); q[1] = q[1] ? 0 : 1; zapU(); };

const BRAK_B = '<span class="ost_">brakuje wypłaty z bankomatu?</span>';
// z kiedy są kwoty z laptopa. Starsze niż 3 dni: żółte ostrzeżenie
const zKiedy = k => { const d = new Date(k); return `<small class="st ${Date.now() - d > 3 * 864e5 ? 'stare' : ''}">Ostatnie dane z budżetu: ${d.toLocaleDateString('pl-PL', { day: 'numeric', month: '2-digit', year: 'numeric' })}, ${godz(d)}</small>`; };
