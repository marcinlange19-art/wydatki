// PODGLĄD BUDŻETU: główna ramka z zakładki „Miesiąc” na laptopie. Laptop przysyła `pod` (funkcja `naPodglad` w jego dolicz.js), a telefon dolicza wpisy, których laptop jeszcze nie policzył
// P.ust.podgl = {kol: kolejność kafli, zw: zwinięte, dol: przełączniki „Dolicz”}. Przełączniki działają tylko tutaj, na laptopie nic nie zmieniają
const KAF_P = ['duza', 'rach', 'kon', 'kli'], zlc = v => zl(Math.round(v) || 0);
const ustP = () => { const u = P.ust.podgl = P.ust.podgl || {}; u.zw = u.zw || { kon: 1 }; u.dol = { fir: 1, ...u.dol }; u.kol = [...(u.kol || []).filter(k => KAF_P.includes(k)), ...KAF_P.filter(k => !(u.kol || []).includes(k))]; return u; };
let rozD = 0; // rozwinięte „Dolicz”
function liczPod() { // te same rachunki co na laptopie: `doWydania` i `rachKont`
  const s = stanW(), q = s && s.pod; if (!q) return null;
  const u = ustP(), w = licz(s.m), dR = r2(Math.max(0, w.plan - w.wyd) - Math.max(0, s.plan - s.wyd)), zm = r2(w.prz - dR), F = q.fir, off = F && !u.dol.fir, fSw = F ? r2(F.dost - F.deb) : 0; // zakup w ramach „Na życie” nie rusza wyniku, bo cała ta kwota jest już w kosztach
  const dod = r2(q.dodatk + Math.max(0, w.wyd - w.plan) - Math.max(0, s.wyd - s.plan) + w.dod - (s.dod || 0) + w.wyp), pelny = r2(q.wynik + zm), odF = off ? Math.max(0, fSw) : 0, deb = r2(q.deb - (off ? F.deb : 0));
  const dol = q.dol.filter(x => u.dol[x[0]]).map(([k, n, mala, kw_]) => [mala, k === 'got' ? w.got : kw_]), dolS = r2(dol.reduce((a, x) => a + x[1], 0)), wy = r2(pelny - odF), zD0 = r2(wy + deb), razem = r2(zD0 + dolS), bezp = r2(wy - q.nas);
  const st = wy >= 0 ? 'mozna' : pelny + dod < 0 || pelny >= 0 ? 'brak' : 'zaduzo', uzP = w.konto == null ? 0 : Math.max(0, r2(w.debet - w.konto)), k = q.k;
  return { s, q, w, F, off, odF, deb, dol, dolS, wy, zD0, razem, bezp, st, uz: k ? r2(k.uz + uzP + (F && !off ? Math.max(0, -fSw) : 0)) : 0, masz: k ? r2(k.masz + w.prz - odF - (off ? F.deb : 0) + dolS) : r2(q.mam - odF + deb + dolS), dz: k ? r2(k.dz + dR) : r2(q.mam - pelny), zyc: Math.max(0, r2(w.plan - w.wyd)) };
}
const kwP = v => ukryte() ? kw(v) : zlc(v), bK = (t, k = 'klik') => `<b class="${k}">${t}</b>`;
const wierP = (n, v, o, p = '') => `<div><div class="w"><span>${n}</span>${v}</div>${p}${o ? `<small>${o}</small>` : ''}</div>`;
function kafleP(x) {
  const { s, q, w, F, off, deb, dol, dolS, wy, zD0, razem, bezp, st, k = q.k } = x, razD = deb || dolS, dawny = s.m !== dzis().slice(0, 7), mies = dawny ? '(' + nazM(s.m) + ')' : 'w tym miesiącu', debO = (d, v) => !d ? '' : v < d ? `używasz ${kwP(r2(d - v))} z debetu` : 'debetu nie używasz';
  const T = dolS ? razem < 0 ? 'Nawet z tym, co doliczone, brakuje' : 'Razem możesz wydać' : deb ? razem < 0 ? 'Nawet z debetem brakuje' : 'Z debetem możesz wydać' : { brak: 'Brakuje jeszcze', mozna: 'Możesz jeszcze wydać', zaduzo: 'Wydane za dużo o' }[st];
  const kl = razD && st !== 'mozna' ? razem < 0 ? 'zaduzo' : 'brak' : st, podZ = `podatki i ZUS w ${esc(q.ml)}`, brak = -bezp, o = t => t ? `<div class="o">${t}</div>` : '';
  const pod = bezp > 0 ? `bo ${kwP(q.nas)} zostaw na ${podZ}` : wy < 0 ? [kwP(-wy) + (!deb ? ' na koszty' : zD0 < 0 ? ' debet i koszty' : ' debet'), q.nas > 0 && kwP(q.nas) + ' ' + podZ].filter(Boolean).join(' + ') : q.nas > 0 ? 'na ' + podZ : '';
  const z = w.zost, C = {
    duza: `<div class="glo ruch ${kl}" data-kf="duza"><div class="tyt"><span>${T}</span><small>Podgląd budżetu</small></div><div class="l klik" id="pG">${kwP(Math.abs(razD ? razem : wy))}</div>${o(!deb || (wy < 0 && zD0 >= 0) ? '' : wy < 0 ? 'cały debet pójdzie na koszty' : 'w tym swoich ' + kwP(wy))}${o(dol.length && `${zD0 >= 0 ? 'w tym' : 'doliczone'}: ${dol.map(([n, v]) => esc(n) + ' ' + kwP(v)).join(', ')}`)}
      <div class="bez" id="pB"><b class="klik">Bezpiecznie${bezp > 0 ? (deb ? ', bez debetu' : '') + ': ' + kwP(bezp) : ': ' + (brak < .5 ? '0 zł' : 'brakuje ' + kwP(brak))}</b>${o(pod)}</div>${o(x.odF && `Bez konta firmowego: ${kwP(x.odF)}.`)}</div>`,
    rach: k ? wierP('Masz teraz na kontach' + (deb ? ', z debetem' : ''), bK(kwP(x.masz)), [deb && (x.uz ? `używasz ${kwP(x.uz)} z debetu` : 'debetu nie używasz'), k.v > 0 && 'konto VAT: ' + kwP(k.v), dolS && 'doliczone: ' + kwP(dolS)].filter(Boolean).join(', ') || 'razem') + (Math.abs(k.pr) >= 1 ? wierP(`${k.pr > 0 ? 'Wpłynie' : 'Wyjdzie'} później ${mies}`, bK((k.pr > 0 ? '+ ' : '− ') + kwP(Math.abs(k.pr))), 'wpisane z późniejszą datą') : '') + wierP('Jeszcze do zapłaty ' + mies, bK('− ' + kwP(x.dz)), x.zyc ? 'w tym na życie: ' + kwP(x.zyc) : 'razem z zaległymi') + (Math.abs(k.roz) >= 1 ? wierP('Nie zgadza się z kontami', bK((k.roz > 0 ? '− ' : '+ ') + kwP(Math.abs(k.roz))), 'poprawisz na laptopie przez „Wyrównaj do konta”') : '')
      : wierP(dolS ? 'Masz razem' : 'Masz', bK(kwP(x.masz)), dolS ? 'doliczone: ' + kwP(dolS) : 'z poprzedniego miesiąca i wpływów') + wierP('Koszty całego miesiąca', bK('− ' + kwP(x.dz)), 'także te jeszcze niezapłacone'),
    kon: wierP('Konta i na życie', '', '') + (w.konto != null ? wierP('Konto prywatne', bK(kwG(w.konto)), debO(w.debet, w.konto), pas('p1', w.konto / Math.max(1, w.debet, w.konto), w.konto < 0 ? 'cz' : 'konto')) : '') + (F && !off ? wierP(esc(F.n), bK(kwG(F.dost)), debO(F.deb, F.dost), pas('p2', F.dost > 0 ? 1 : 0, 'firma')) : '') + (w.plan ? wierP(z < 0 ? 'Na życie, ponad plan' : 'Na życie', bK(kwG(Math.abs(z))), '', pas('p3', z < 0 ? 1 : z / w.plan, z < 0 ? 'cz' : 'zycie')) : '') + (dol.length && q.dol.some(y => y[0] === 'got') && P.ust.podgl.dol.got ? wierP('Gotówka', bK(kwG(w.got)), '', pas('p4', w.got > 0 ? 1 : 0, 'got')) : ''),
    kli: wierP(`${q.cz < 0 ? 'Do zwrotu klientom' : 'Czeka u klientów'} (netto)`, bK(kwP(Math.abs(q.czN))), q.cz ? `${q.cz < 0 ? 'oddasz' : 'wpłynie'} ${kwP(Math.abs(q.cz))} brutto` : '')
  }, u = ustP();
  return u.kol.map(n => n === 'duza' ? C.duza : `<div class="ra ruch ${u.zw[n] ? 'zwi_' : ''}" data-kf="${n}" data-a="zwinP:${n}" role="button" aria-expanded="${!u.zw[n]}">${C[n]}</div>`).join('') + (dawny ? `<small class="st">To jeszcze ${nazM(s.m)}. Nowy miesiąc pokaże się, gdy otworzysz budżet na laptopie.</small>` : '');
}
const kwG = v => kw(v), nazM = m => new Date(m + '-15T12:00').toLocaleDateString('pl-PL', { month: 'long' });
E.pod = () => {
  const x = liczPod(); if (!x || x.q.pusto) return `<div class="kar"><h2>${x ? 'Budżet na ten miesiąc jest jeszcze pusty' : 'Czekam na liczby z laptopa'}</h2><p>${x ? 'Wpisz na laptopie faktury i koszty.' : 'Otwórz budżet na laptopie, a podgląd pokaże się sam.'}</p></div>`;
  const l = [...(x.F ? [['fir', x.F.n]] : []), ...x.q.dol], u = P.ust.podgl.dol;
  return kafleP(x) + `<small class="st">stan z laptopa: ${kiedy(x.s.kiedy)}, wpisy odjęte</small>` + (l.length ? `<div class="prze ${rozD ? 'roz' : ''}">${b('rozD', 'Dolicz ' + (rozD ? '▾' : '▴'), 'maly', `aria-expanded="${!!rozD}"`)}${rozD ? l.map(([k, n]) => b('dolP:' + k, `<span>${esc(n)}</span><i>${u[k] ? 'ON' : 'OFF'}</i>`, '', `aria-pressed="${!!u[k]}"`)).join('') : ''}</div>` : '');
};
Object.assign(AU, {
  podglad: () => { bezCof(); rozD = 0; idz('pod'); }, rozD: () => { rozD = rozD ? 0 : 1; rys(); },
  zwinP: k => { const z = ustP().zw; z[k] = z[k] ? 0 : 1; Pamiec.zapisz(); rys(); }, dolP: k => { const q = ustP().dol; q[k] = q[k] ? 0 : 1; Pamiec.zapisz(); rys(); }
});

// --- przesuwanie kafli: jak w Widoku, ale kafle mają różne wysokości. Przy ukrytych kwotach palec na kwocie służy do zerkania
let chwP = null;
const pusP = () => { if (!chwP) return; clearTimeout(chwP.t); const c = chwP; chwP = null; if (!c.jest) return; bylZ = Date.now(); if (S.ek !== 'pod') return; ustP().kol = [...document.querySelectorAll('.ruch')].map(x => x.dataset.kf); Pamiec.zapisz(); rys(); };
$('tel').addEventListener('touchstart', e => { pusP(); const el = S.ek === 'pod' && e.target.closest('.ruch'); if (!el || e.touches.length > 1 || (P.ust.ukryjP && e.target.closest('.klik'))) return; const c = chwP = { el, y: e.touches[0].clientY, x: e.touches[0].clientX, jest: 0 }; c.t = setTimeout(() => { if (chwP === c && el.isConnected) { c.jest = 1; el.classList.add('wreku'); } }, 300); }, { passive: true });
$('tel').addEventListener('touchmove', e => {
  if (!chwP) return; const y = e.touches[0].clientY, c = chwP; ruch = Date.now(); if (!c.jest) { if (Math.hypot(y - c.y, e.touches[0].clientX - c.x) > 8) { clearTimeout(c.t); chwP = null; } return; }
  e.preventDefault(); let d = y - c.y;
  for (;;) { const n = d > 0 ? c.el.nextElementSibling : c.el.previousElementSibling; if (!n || !n.dataset.kf) { d = Math.max(-12, Math.min(12, d)); break; } if (Math.abs(d) <= (n.offsetHeight + 8) / 2) break; const byl = c.el.offsetTop; if (d > 0) n.after(c.el); else n.before(c.el); c.y += c.el.offsetTop - byl; d = y - c.y; }
  c.el.style.transform = `translateY(${d}px)`;
}, { passive: false });
for (const z of ['touchend', 'touchcancel']) $('tel').addEventListener(z, pusP);
