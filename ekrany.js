// EKRANY: co widać. Kliknięcia są w app.js
const $ = i => document.getElementById(i), esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const zl = v => v.toLocaleString('pl-PL', { minimumFractionDigits: Math.abs(v % 1) > .001 ? 2 : 0, maximumFractionDigits: 2, useGrouping: 'always' }) + ' zł';
const godz = d => new Date(d).toLocaleTimeString('pl-PL', { hour: '2-digit', minute: '2-digit' }), kiedy = d => (dzis(new Date(d)) === dzis() ? 'dziś' : new Date(d).toLocaleDateString('pl-PL', { day: 'numeric', month: 'short' })) + ' ' + godz(d);
const odm = n => n === 1 ? '1 wpis czeka' : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? n + ' wpisy czekają' : n + ' wpisów czeka', duza = s => String(s).charAt(0).toUpperCase() + String(s).slice(1);
let S = { ek: 'czek', pin: '', pin1: '', f: null, war: '', wp: '', pew: 0, wiecej: 0, par: null, bl: '' }, szer = {}, ruch = Date.now(), dymT, zajete = false, zerk = 0;
const IK = { wst: '<path d="M15 5l-7 7 7 7"/>', ust: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>', mik: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>', pal: '<path d="M6 11a6 6 0 0 1 12 0v3M9 20c1-2 1-5 1-9a2 2 0 0 1 4 0c0 4 0 7-1 10M6 15v2M18 17l-.5 3"/>', kas: '<path d="M9 5h11v14H9l-6-7zM12 9.500l5 5M17 9.500l-5 5"/>', zam: '<path d="M6 6l12 12M18 6L6 18"/>' };
const ik = n => `<svg viewBox="0 0 24 24" aria-hidden="true">${IK[n]}</svg>`, b = (a, t, k = '', x = '') => `<button data-a="${a}" class="${k}" ${x}>${t}</button>`;
const wl = (a, t, on, k = '') => b(a, (on ? '✔ ' : '') + t, (on ? 'wl ' : '') + k, `aria-pressed="${!!on}"`); // guzik włącz/wyłącz
const liczba = t => r2(parseFloat((t || '0').replace(',', '.')) || 0), nagl = (t, a = 'wstecz') => `<div class="gora">${b(a, ik('wst'), 'ik', 'aria-label="Wróć"')}<h1>${t}</h1></div>`, np = t => `<div class="pg"><h2 class="ty">${t}</h2>${b('wstecz', ik('zam'), 'ik', 'aria-label="Zamknij"')}</div>`;
const zw = (a, t, otw) => b(a, (otw ? '▾ ' : '▸ ') + t, 'zwi', `aria-expanded="${!!otw}"`);
const pas = (id, ile, kol) => { const p = Math.max(0, Math.min(100, ile * 100)); return `<div class="pas"><i data-p="${id}" data-w="${p}" style="width:${szer[id] ?? 0}%;background:var(--${kol})"></i></div>`; };
const kla = (a, lewy) => `<div class="kla">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => b(a + ':' + n, n)).join('')}${lewy || '<span></span>'}${b(a + ':0', 0)}${b(a + ':x', ik('kas'), '', 'aria-label="Skasuj cyfrę"')}</div>`;
// klawiatura stoi na dole, pod kciukiem, a pod nią guzik odcisku. Tak samo w Organizerze GPS
const ekPin = (t, op, li = '') => `<div class="klo">🔒</div><h1>${t}</h1><div class="m">${op}</div><div class="kro">${[0, 1, 2, 3, 4, 5].map(i => `<i class="${i < S.pin.length ? 'p' : ''}"></i>`).join('')}</div><div class="bl" role="alert">${esc(S.bl)}</div>${li}${kla('pin', '')}`;
const plakietka = () => {
  const n = Siec.czeka(), bl = Siec.blad(), cz = n ? ' · ' + odm(n) : '';
  if (bl === 'klucz') return '<span class="on off">ODŁĄCZONY, zeskanuj kod z laptopa</span>'; if (!navigator.onLine || bl === 'siec') return `<span class="on off">BEZ ZASIĘGU${cz || ' · nic nie czeka'}</span>`;
  if (bl === 'dysk') return `<span class="on off">DYSK NIE DZIAŁA${cz}</span>`; if (n || !P.ost) return `<span class="on">ON LINE · ${Siec.trwa() || n ? 'wysyłam…' : 'łączę…'}</span>`;
  return `<span class="on">ON LINE · ✔ wysłane ${dzis(new Date(P.ost)) === dzis() ? 'o ' + godz(P.ost) : kiedy(P.ost)}</span>`;
};
const vatN = { caly: 'cały', polowa: 'połowa', brak: 'nie odliczam' }, nazwaW = w => w.typ === 'wyplata' ? 'wypłata z bankomatu' + (w.gdzie === 'pf' ? ' do portfela' : '') : w.typ === 'wplata' ? 'wpłata na konto' + (w.gdzie === 'pf' ? ' z portfela' : '') : (w.pal ? 'paliwo' : w.typ === 'firm' ? 'firmowy' : w.kat) + (w.uw ? ', ' + w.uw : ''), opisW = w => zl(w.kw) + ', ' + nazwaW(w);
const dzienW = w => { const t = new Date(), x = dzis(t); t.setDate(t.getDate() - 1); return w.data === x ? 'dziś' : w.data === dzis(t) ? 'wczoraj' : new Date(w.data + 'T12:00').toLocaleDateString('pl-PL', { day: 'numeric', month: 'short' }); };

// --- kwoty na głównym ekranie, zawsze w jednej ramce: lista, linijka, paski albo kółka
const ukryte = () => !!(S.ek === 'pod' ? P.ust.ukryjP : P.ust.ukryj) && !zerk; // główny ekran i podgląd budżetu ukrywa się osobno
const kw = t => ukryte() ? '<span class="zas" aria-label="kwota ukryta">8 888 zł</span>' : zl(t); // pod rozmazaniem nie ma prawdziwych cyfr
const nzyc = (w, k) => `<small class="nzy ${k}">${w.zost < 0 ? `na życie: <span>${kw(-w.zost)}</span> ponad plan` : `w tym na życie: <span>${kw(w.zost)}</span>`}${w.dod ? `, dodatkowo <span>${kw(w.dod)}</span>` : ''}</small>`;
function pozycje(w) {
  const u = P.ust, po = w.dod > 0 && w.zost <= 0, kz = w.zost < 0 || po ? 'cz' : w.zost < w.plan * u.prog / 100 ? 'pom' : 'zycie', F = w.firma;
  const kon = (i, k, n, v, deb, brak) => { const uz = v == null ? 0 : r2(deb - v); return v == null ? { i, n, brak: 1, o: brak, k, p: 0 } : { i, n, v, k: v < 0 ? 'cz' : k, p: v / Math.max(1, deb, v), o: v < 0 ? (deb ? 'limit debetu przekroczony' : 'na minusie') : !deb ? '' : uz > 0 ? `używasz ${kw(uz)} z debetu` : 'debetu nie używasz' }; };
  // „Na życie” to część konta prywatnego, więc jest napisem pod nim. Osobno stoi tylko, gdy laptop nie ma tego konta
  const razemZ = w.konto != null, C = {
    konto: () => ({ ...kon('k1', 'konto', 'Konto prywatne', w.konto, w.debet, 'Na laptopie dodaj konto prywatne w Ustawieniach.'), zy: razemZ && w.plan && widok().some(q => q.k === 'zycie' && q.on) ? nzyc(w, kz) : '' }),
    firma: () => kon('k4', 'firma', 'Konto firmowe', F ? F.dost : null, F ? F.debet : 0, F === undefined ? 'Czekam na kwotę z laptopa.' : F ? 'Na laptopie wpisz stan konta firmowego.' : 'Na laptopie nie ma osobnego konta firmowego.'),
    zycie: () => ({ i: 'k2', n: w.zost < 0 ? 'Na życie, ponad plan' : 'Na życie', v: Math.abs(w.zost), k: kz, p: kz === 'cz' ? 1 : w.plan ? w.zost / w.plan : 0, o: `z ${kw(w.plan)} na ten miesiąc${w.dod ? `, <b>dodatkowo ${kw(w.dod)}</b>` : ''}` }),
    got: () => ({ i: 'k3', n: 'Odłożona gotówka', v: w.gotK, k: 'got', p: w.gotK / Math.max(1, w.bylo, w.gotK), o: w.gotK < 0 ? BRAK_B : w.pfo && (w.pfo.os || !w.pfo.licz || !w.pfo.odl) ? '' : `w tym portfel: ${kw(w.portfel)}` }),
    pf: () => ({ i: 'k5', n: 'Portfel', v: w.portfel, k: 'pf', p: w.portfel > 0 ? 1 : 0, o: '' })
  };
  return widok().filter(q => q.on && !(q.k === 'zycie' && razemZ)).map(q => { if (C[q.k]) return { ...C[q.k](), w: q.k }; const o = w.odl.find(x => x.k === q.k) || { v: 0 }; return { w: q.k, i: 'k_' + q.k, n: esc(q.n), v: o.v, k: q.k, p: o.v > 0 ? 1 : 0, o: '' }; });
}
function kwoty(w, wid = P.ust.wid, wzor) {
  const l = pozycje(w), ob = l.some(q => q.i === 'k1') && l.some(q => q.i === 'k4'), x = q => wzor ? 'class="kl"' : `class="kl klik" data-k="${q.w}"`, id = q => wzor ? '' : `id="${q.i}"`, v = q => q.brak ? '–' : kw(q.v), kr = q => q.n.replace(', ponad plan', ' −'), pa = q => pas((wzor ? wid : '') + q.i, q.p, q.k);
  if (!l.length) return ''; const br = !wzor && l.some(q => q.w === 'got' && q.v < 0) ? `<small class="brb">Odłożona gotówka: ${BRAK_B}</small>` : ''; // w liście ten napis jest pod kwotą
  if (wid === 'l') return `<div class="wl3">${l.map(q => `<div ${x(q)}><small>${kr(q)}</small><b ${id(q)}>${v(q)}</b>${pa(q)}${q.zy || ''}</div>`).join('')}${br}</div>`;
  if (wid === 'p') return `<div class="wp">${l.map(q => `<div ${x(q)}><span>${ob ? duza(kr(q).replace('Konto ', '')) : kr(q).replace(' prywatne', '')}</span>${pa(q)}<b ${id(q)}>${v(q)}</b>${q.zy || ''}</div>`).join('')}${br}</div>`;
  if (wid === 'k') return `<div class="wk">${l.map(q => `<div ${x(q)}><div class="ob"><i class="kol" style="background:conic-gradient(var(--${q.k}) ${Math.max(0, Math.min(100, q.p * 100))}%,var(--btn) 0)"></i><b ${id(q)}>${v(q)}</b></div><small>${kr(q)}</small>${q.zy || ''}</div>`).join('')}${br}</div>`;
  return `<div class="wo">${l.map(q => `<div ${x(q)}><div class="w"><h2>${q.n}</h2><div class="kw" ${id(q)} style="color:var(--${q.k})">${v(q)}</div></div>${pa(q)}${q.o ? `<small>${q.o}</small>` : ''}${q.zy || ''}</div>`).join('')}</div>`;
}
const PRZYK = { konto: 3152.3, debet: 5000, plan: 2000, zost: 1653, dod: 0, got: 1820.7, bylo: 2200, portfel: 320.7, firma: { dost: 1240, debet: 0 }, odl: [] }; // wzory w ustawieniach, zanim przyjdą liczby z laptopa

const kafW = w => b('wpis:' + w.id, `<span><b>${esc(duza(nazwaW(w)))}</b><small>${dzienW(w)}${w.typ === 'pryw' || w.typ === 'firm' ? ' · ' + (w.jak === 'got' ? 'gotówką' : 'kartą') : ''}${w.pal ? ' · firmowy' : ''}</small></span><b>${zl(w.kw)}</b>`, 'kaf');
const E = {
  czek: () => '',
  laczyc: () => `<div class="sro"><h1>Wydatki</h1><p>Połącz telefon z budżetem na laptopie:</p><ol><li>Otwórz budżet, wejdź w Ustawienia.</li><li>W ramce „Telefon” kliknij „Pokaż kod dla telefonu”.</li><li>Zeskanuj kod aparatem telefonu.</li></ol><p class="et">Albo wklej tu skopiowany link:</p><input class="pole" id="link" autocomplete="off" aria-label="Link z laptopa"><div class="bl" role="alert">${esc(S.bl)}</div>${b('wklej', 'Połącz', 'gl')}</div>`,
  inny: () => `<div class="sro"><h1>To kod do innego połączenia</h1><p>Na tym telefonie są już dane. Wpisz stary PIN, a zostaną. Bez PIN-u można tylko zacząć od nowa, wtedy niewysłane wydatki z telefonu znikną.</p><div class="sto">${b('innyPin', 'Wpiszę PIN', 'gl')}${b('innyNowy', 'Zacznij od nowa')}${b('innyNie', 'Zostaw, jak jest')}</div></div>`,
  pin1: () => ekPin('Ustaw PIN', 'Taki sam jak w budżecie na laptopie, 6 cyfr'), pin2: () => ekPin('Powtórz PIN', 'Jeszcze raz te same cyfry'),
  pin: () => ekPin('Wydatki', P.test ? 'TRYB TESTOWY' : 'Wpisz PIN', b('niepam', 'Nie pamiętam PIN-u', 'li')) + (P.palec && P.ust.wej === 'palec' ? b('palec', ik('pal') + '<span>Odblokuj odciskiem</span>', 'gl odc') : ''),
  odcisk: () => `<div class="sro"><h1>Wchodzić odciskiem palca?</h1><p>PIN zostaje jako zapas, na przykład gdy masz mokre ręce.</p><div class="sto">${b('palecWl', 'Włącz odcisk palca', 'gl')}${b('palecNie', 'Wystarczy PIN')}</div></div>`,
  dom: () => { const w = licz(); return `<div class="gora">${plakietka()}<small class="wer">v${WERSJA}</small>${b('ust', ik('ust'), 'ik', 'aria-label="Ustawienia"')}</div>${w ? kwoty(w) + zKiedy(w.kiedy) : '<div class="kar"><h2>Czekam na liczby z laptopa</h2><p>Otwórz budżet na laptopie, a pokażą się tu same. Wydatki możesz już wpisywać.</p></div>'}<div class="dol dwa">${b('podglad', 'Podgląd budżetu', 'pb')}${b('dodaj', 'Dodaj wydatek', 'duzy gl')}${b('gotowka', 'Gotówka', 'duzy')}</div>`; },
  ost: () => { const l = ostatnie(), v = l.slice(0, S.wiecej ? ILE_HIST : 5), o = l[0]; return nagl('Ostatnie wpisy') + (o ? b('cofOst', `<span>↩ Cofnij ostatni<small>${esc(opisW(o))}</small></span>`, 'poz') : '<p>Nic tu jeszcze nie ma. Pokażą się wpisy z tego telefonu.</p>') + `<div>${o ? '<small>Stuknij wpis, żeby go zmienić.</small>' : ''}${v.map(kafW).join('')}${l.length > 5 ? zw('wiecej', S.wiecej ? 'Zwiń' : `Pokaż wcześniejsze: ${l.length - 5}`, S.wiecej) : ''}</div>`; },
  form: () => {
    const f = S.f, w = (k, v, t) => wl(`u:${k}:${v}`, t, String(f[k]) === String(v)), g = f.typ === 'wyplata' || f.typ === 'wplata', l = licz(), tyt = { pryw: 'Wydatek prywatny', firm: 'Wydatek firmowy', wyplata: 'Wypłata z bankomatu', wplata: 'Wpłata na konto' }[f.typ];
    return nagl(f.id ? 'Popraw wpis' : tyt) + `${P.test ? '<div class="st"><span class="zt">TEST</span></div>' : ''}
    <div><p class="et">Kwota</p>${b('cyfry', f.kw ? f.kw + ' zł' : 'Wpisz kwotę', 'pole kwo ' + (f.kw ? '' : 'pus'))}</div>
    ${f.typ === 'pryw' ? `<div><p class="et">Na co</p><div class="rz">${P.ust.nazwy.map((n, i) => w('co', i, esc(duza(n)))).join('')}</div>${f.id && f.co === '' && f.kat ? `<small>teraz: ${esc(f.kat)}</small>` : ''}</div>` : ''}
    ${f.typ === 'firm' ? `<div><p class="et">Na co</p><div class="rz">${w('co', 'pal', 'Paliwo')}${w('co', 'inne', 'Inne')}</div></div>${f.co === 'pal' ? '<div class="m">VAT: połowa, ustawione samo</div>' : f.co ? `<div><p class="et">Ile VAT-u odliczam</p><div class="rz">${w('vat', 'caly', 'Cały')}${w('vat', 'polowa', 'Połowę')}${w('vat', 'brak', 'Nic')}</div></div>` : ''}` : ''}
    ${g ? gdzieW(f) + (l ? `<div class="m">${stanG(l)}</div>` : '') : `<div><p class="et">Czym płacisz</p><div class="rz">${w('jak', 'karta', 'Kartą')}${w('jak', 'got', 'Gotówką')}</div></div><div>${zw('uwR', 'Uwaga' + (!f.uwR && f.uw ? ': ' + esc(f.uw) : ''), f.uwR)}${f.uwR ? `<div class="rz"><textarea class="pole" id="uwaga" rows="1" maxlength="60" autocomplete="off" enterkeyhint="done" aria-label="Uwaga" placeholder="np. apteka">${esc(f.uw)}</textarea>${b('mik', ik('mik'), 'ik', 'aria-label="Podyktuj uwagę"')}</div>${b('uwCz', 'Wyczyść', 'wyc')}` : ''}</div>`}
    <div class="dol">${b('zapisz', 'Zapisz', 'gl zap')}</div>`;
  },
  ...EU
};
// wypłata i wpłata: odłożona gotówka (na start) albo portfel. Wybór jest tylko, gdy na laptopie są oba
const gdzieW = f => f.gdzie ? `<div class="gdz"><p class="et">${f.typ === 'wyplata' ? 'Dokąd' : 'Skąd'}</p><div class="prz">${[['odl', 'Odłożona gotówka'], ['pf', 'Portfel']].map(([v, n]) => b('gdzie:' + v, n, f.gdzie === v ? 'wyb' : '', `aria-pressed="${f.gdzie === v}"`)).join('')}</div></div>` : '';
const stanG = l => (l.pfo && l.pfo.odl ? `Odłożona gotówka: ${zl(l.odlG)}. ` : '') + `W portfelu: ${zl(l.portfel)}.`;
const W = {
  dodaj: () => np('Dodaj wydatek') + `<div class="siat">${b('nowy:pryw', 'Prywatny', 'gl wys2')}${b('nowy:firm', 'Firmowy', 'wys2')}</div>`,
  gotowka: () => { const l = licz(); return np('Gotówka') + `<p><small>${l ? stanG(l) + ' ' : ''}To nie wydatek, pieniądze tylko zmieniają miejsce.</small></p><div class="siat">${b('nowy:wyplata', 'Wypłata z bankomatu', 'wys2')}${b('nowy:wplata', 'Wpłata na konto', 'wys2')}</div>`; },
  cyfry: () => {
    const f = S.f, t = f.typ, g = t === 'wyplata' || t === 'wplata', sz = f.szyb && !g;
    return np(g ? (t === 'wyplata' ? 'Wypłata z bankomatu' : 'Wpłata na konto') : sz ? (t === 'firm' ? 'Wydatek firmowy' : 'Wydatek prywatny') : 'Kwota') + (P.test ? '<div class="st"><span class="zt">TEST</span></div>' : '') + (g ? gdzieW(f) : '') + `<div class="wys">${f.kw || '0'} zł</div>${kla('c', b('c:,', ','))}${sz ? `<div class="rz szd"><div class="prz">${[['karta', 'Kartą'], ['got', 'Gotówką']].map(([v, n]) => b('szj:' + v, n, f.jak === v ? 'wyb' : '', `aria-pressed="${f.jak === v}"`)).join('')}</div>${b('szw', 'Więcej ›')}</div><div class="rz szy">${(t === 'firm' ? [['pal', 'Paliwo'], ['inne', 'Inne']] : P.ust.nazwy.map((n, i) => [i, n])).map(([v, n]) => b('szy:' + v, esc(duza(n)), 'gl')).join('')}</div>` : b(f.szyb ? 'zapisz' : 'zamknij', f.szyb ? 'Zapisz' : 'Gotowe', 'gl sz')}`;
  },
  wpis: () => { const w = P.hist.find(x => x.id === S.wp); if (!w) return ''; const wy = w.typ === 'pryw' || w.typ === 'firm'; return np(esc(duza(nazwaW(w))) + ' · ' + zl(w.kw)) + `<p><small>${dzienW(w)}${wy ? (w.typ === 'firm' ? ' · firmowy, VAT: ' + vatN[w.vat] : ' · prywatny') : ''}</small></p><div class="siat">${wy ? wl('jak:karta', 'Kartą', w.jak !== 'got') + wl('jak:got', 'Gotówką', w.jak === 'got') : ''}${b('popraw', 'Popraw', 'cal')}</div>${b('usunW', S.pew ? 'Na pewno? Tak, usuń' : 'Usuń', 'usun' + (S.pew ? ' pew' : ''))}`; },
  ponad: () => `<h2 class="ost">Na życie zabraknie ${zl(S.f.ponad)}</h2><p>Zostało ${zl(S.f.mial)}, a wydajesz ${zl(liczba(S.f.kw))}. Co zrobić z resztą?</p><div class="sto">${b('dodatk', 'Wpisz jako dodatkowy<br><small>reszta idzie w koszty domowe</small>')}${b('zwieksz', 'Zwiększ kwotę na życie')}</div>`,
  oile: () => { const p = S.f.ponad, s = Math.ceil(p / 100) * 100, l = [...new Set([p, s, s + 100])]; return `<h2 class="ty">O ile zwiększyć?</h2><div class="sto">${l.map((v, i) => b('plan:' + v, 'o ' + zl(v) + (i ? '' : ' <small>tylko tyle, ile brakuje</small>'))).join('')}</div>`; },
  test: () => warTest(), niepam: () => `<h2 class="ty">Nie pamiętasz PIN-u?</h2><p>Na laptopie otwórz budżet, wejdź w Ustawienia i kliknij „Pokaż kod dla telefonu”. Zeskanuj go aparatem, a ustawisz nowy PIN. Nic nie zginie.</p><div class="sto">${b('zamknij', 'Dobrze', 'gl')}</div>`
};
