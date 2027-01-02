// APLIKACJA: kliknięcia, blokada, start
const EP = ['pin', 'pin1', 'pin2'], WOLNE = ['czek', 'laczyc', 'inny', 'odcisk', ...EP]; // ekrany bez blokady i bez kwot
// pasek testu. Organizer GPS ma osobny test, wie o nim laptop i przysyła `orgT` z kwotami (najnowsze z obu kompletów)
const orgWTescie = () => !!([P.stan[0], P.stan[1]].filter(Boolean).sort((a, b) => a.kiedy < b.kiedy ? 1 : -1)[0] || {}).orgT;
function pasT() {
  if (!P || WOLNE.includes(S.ek)) return ''; const o = (S.ek === 'dom' || S.ek === 'pod') && orgWTescie();
  return P.test ? `<div class="testp">TRYB TESTOWY${o ? '<small>W Organizerze GPS też trwa test.</small>' : ''}</div>` : o ? `<div class="testp orgt"><span>Organizer GPS:<br>trwa tryb testowy<small>Tu widzisz prawdziwe dane.</small></span>${b('testWl', 'Włącz test też tutaj')}</div>` : '';
}
function rys() {
  const a = $('app'), w = $('war'), y = a.scrollTop, ten = a.dataset.ek === S.ek; a.dataset.ek = S.ek; a.className = (EP.includes(S.ek) ? 'pin' : '') + (S.ek === 'pod' ? ' pod_' : '') + (P && ukryte() ? ' ukr' : ''); a.innerHTML = E[S.ek](); a.scrollTop = ten ? y : 0; w.hidden = !S.war; w.innerHTML = S.war ? `<div role="dialog" aria-modal="true">${W[S.war]()}</div>` : ''; a.inert = !!S.war;
  $('pas').innerHTML = pasT(); a.querySelectorAll('[data-p]').forEach(i => { i.offsetWidth; szer[i.dataset.p] = i.dataset.w; i.style.width = i.dataset.w + '%'; }); hist();
}
function dym(t, zle) { const d = $('dym'); d.textContent = t; d.className = zle ? 'zle' : ''; d.hidden = false; clearTimeout(dymT); dymT = setTimeout(() => d.hidden = true, 2600); }
// pasek po zapisie z "Cofnij": nad guzikami na głównym ekranie, u góry nad otwartym panelem
let cofF = null, cofT = 0, cofOd = 0;
function zCofnij(t, f) { cofF = f; cofOd = Date.now(); const o = $('cofnij'), dol = S.ek === 'dom' && !S.war && document.querySelector('#app .dol'); o.innerHTML = b('cof', `<span>✔ ${esc(t)}</span><b>↩ Cofnij</b>`); o.className = S.war ? 'gor' : ''; o.style.bottom = S.war ? '' : (dol ? dol.offsetHeight + 34 : 40) + 'px'; o.hidden = false; $('dym').hidden = true; clearTimeout(cofT); cofT = setTimeout(bezCof, 6000); }
function bezCof() { $('cofnij').hidden = true; cofF = null; }

// --- przycisk cofania w telefonie. Każde wejście głębiej dokłada w przeglądarce jeden krok, zawsze po stuknięciu, bo inaczej Chrome taki krok pomija.
// Głębokość: 1 = główny ekran, 2 = okno albo ustawienia, 3 = dalej. Krok 0 = wyjście z aplikacji.
const ZW = { ust: 'dom', pod: 'dom', ost: 'ust', wyg: 'ust', widk: 'dom', widp: 'pod', ins: 'ust', wej: 'ust', prz: 'ust', tst: 'ust', pol: 'ust', form: () => S.f && S.f.id ? 'ost' : 'dom' }, rodz = e => { const n = ZW[e]; return typeof n === 'function' ? n() : n; };
// rozwinięty kafel to też jeden krok: cofnięcie najpierw go zwija. ROZ = ile kroków dokłada ekran, ZWIN = co zwija cofnięcie
const ROZ = { pod: () => rozP(), wyg: () => +!!rozU + +!!kolR, ost: () => +!!S.wiecej, ins: () => +!!insR, ust: () => +!!szG, form: () => +!!(S.f && S.f.uwR) };
const ZWIN = { pod: () => { rozD = 0; zwT = { rach: 1, kon: 1, kli: 1 }; }, wyg: () => { if (kolR) kolR = ''; else rozU = ''; }, ost: () => { S.wiecej = 0; }, ins: () => { insR = ''; }, ust: () => { szG = ''; }, form: () => { pusMik(); S.f.uwR = 0; } }, rozw = e => ROZ[e] ? ROZ[e]() : 0;
const gleb = () => { let n = 1; for (let e = S.ek; rodz(e); e = rodz(e)) n += 1 + rozw(e); return n + (S.war ? 1 : 0); };
let cofam = 0, wyj = 0, wyjT = 0;
// Po wejściu odciskiem nikt jeszcze nie dotknął strony i Chrome pomija kroki dołożone do historii: cofnięcie od razu zamykało aplikację.
// Wtedy pilnuje tego CloseWatcher, który działa bez dotknięcia. Po pierwszym dotknięciu wystarczy zwykła historia
let straz = null, dotyk = 0, zejscie = 0;
const bezStrazy = () => { if (straz) { const s = straz; straz = null; s.onclose = null; s.destroy(); } };
function pilnuj() {
  if (dotyk || straz || S.ek !== 'dom' || S.war || !('CloseWatcher' in window)) return;
  try { straz = new CloseWatcher(); } catch (e) { straz = null; return; }
  straz.onclose = () => { straz = null; if (S.ek !== 'dom' || S.war) return cofnij(); if ((history.state || {}).n) { zejscie = 1; history.back(); } pytajWyj(); };
}
function pytajWyj() { wyj = Date.now(); bezCof(); dym('Cofnij jeszcze raz, a aplikacja się zamknie'); clearTimeout(wyjT); wyjT = setTimeout(() => { dotyk = 0; hist(); pilnuj(); }, 2600); }
function hist() { if (cofam) return; const ma = (history.state || {}).n || 0, ma2 = gleb(); if (ma2 > ma) for (let i = ma + 1; i <= ma2; i++) history.pushState({ n: i }, ''); else if (ma2 < ma) { cofam = 1; history.go(ma2 - ma); } }
function idz(e) { const z = S.ek; if (e !== 'form') pusMik(); S.ek = e; S.war = ''; S.bl = ''; S.pew = 0; if (z !== e) $('app').dataset.ek = ''; rys(); }
function cofnij() { bezCof(); if (S.war) { const w = S.war; S.war = ''; S.pew = 0; if (w === 'cyfry' && S.f && S.f.szyb) S.f = null; return rys(); } if (rozw(S.ek)) { ZWIN[S.ek](); return rys(); } const n = rodz(S.ek); if (n) { if (S.ek === 'form') S.f = null; idz(n); } }
addEventListener('popstate', () => {
  if (zejscie) { zejscie = 0; return; }
  if (cofam) { cofam = 0; return hist(); } if (WOLNE.includes(S.ek)) return; ruch = Date.now();
  if (S.ek !== 'dom' || S.war) return cofnij(); pytajWyj();
});
const wejdz = () => { S.pin = S.pin1 = S.bl = ''; ruch = Date.now(); wyglad(); if (S.par) { const o = S.par; S.par = null; Laczenie.przyjmij(o).then(() => { idz('dom'); Siec.wyslij(); dym('Połączone od nowa'); }); return; } idz('dom'); Siec.wyslij(); };
function zablokuj() { if (!P.pin || WOLNE.includes(S.ek)) return; bezStrazy(); S.f = null; koniecT(); zerk = 0; bezCof(); S.pin = ''; szer = {}; idz('pin'); $('dym').hidden = true; }
const maOdl = () => { const s = licz(); return !!(s && s.pfo && s.pfo.odl); }; // jest i portfel, i odłożona gotówka, więc przy wypłacie i wpłacie jest wybór
const nowy = t => { bezCof(); S.f = { typ: t, kw: '', uw: '', co: '', jak: 'karta', vat: '', szyb: 1, gdzie: maOdl() && (t === 'wyplata' || t === 'wplata') ? 'odl' : '' }; S.war = 'cyfry'; rys(); };
const zapPam = () => Pamiec.zapisz().catch(() => dym('Nie udało się zapisać w pamięci telefonu!', 1));
function koniec(l, f) { // f = formularz; gdy ma id, to poprawiamy wpis
  S.f = null; const o = l[l.length - 1];
  if (f.id) { const st = tresc(P.hist.find(x => x.id === f.id)), zwi = l.length > 1 ? dodajWpis(l[0]) : null; zmienWpis(f.id, { ...st, dod: undefined, pal: undefined, ...o }); zapPam(); idz('ost'); zCofnij('Poprawione: ' + zl(o.kw), () => { zmienWpis(f.id, st); if (zwi) zmienWpis(zwi.id, null); }); }
  else { const w = l.map(dodajWpis); zapPam(); idz('dom'); zCofnij(opisW(o), () => { for (const x of w) zmienWpis(x.id, null); }); }
  Siec.wyslij();
}
function wpisF(dod) { const f = S.f, o = { typ: f.typ, kw: liczba(f.kw) }; if (f.typ === 'wyplata' || f.typ === 'wplata') { if (f.gdzie) o.gdzie = f.gdzie; return o; } o.jak = f.jak; o.uw = f.uw.trim(); if (f.typ === 'pryw') { o.kat = f.co === '' ? f.kat : P.ust.nazwy[f.co]; if (dod) o.dod = dod; } else { o.vat = f.co === 'pal' ? 'polowa' : f.vat; if (f.co === 'pal') o.pal = 1; } return o; }
function usun(id) { const st = tresc(P.hist.find(x => x.id === id)); zmienWpis(id, null); zapPam(); S.war = ''; S.pew = 0; rys(); zCofnij('Usunięte: ' + zl(st.kw), () => zmienWpis(id, st, 1)); Siec.wyslij(); }
async function palec() { if (!P.palec || zajete) return; zajete = true; try { await Palec.sprawdz(); if (S.ek === 'pin') { dotyk = 0; wejdz(); pilnuj(); } } catch (e) { S.bl = 'Odcisk nie zadziałał. Stuknij „Odblokuj odciskiem” albo wpisz PIN.'; if (S.ek === 'pin') rys(); } zajete = false; }

const A = {
  ...AU, wstecz: cofnij, zamknij: cofnij, niepam: () => { S.war = 'niepam'; rys(); }, palec, zablokuj,
  pin: async c => {
    if (zajete) return; if (c === 'x') S.pin = S.pin.slice(0, -1); else if (S.pin.length < 6) S.pin += c; S.bl = ''; rys(); if (S.pin.length < 6) return; zajete = true; const t = S.pin, e = S.ek;
    if (e === 'pin') { const z = await Pin.sprawdz(t); zajete = false; S.pin = ''; if (z) { S.bl = z; rys(); } else wejdz(); return; }
    await new Promise(r => setTimeout(r, 150)); S.pin = ''; if (e === 'pin1') { S.pin1 = t; idz('pin2'); } else if (t !== S.pin1) { idz('pin1'); S.bl = 'PIN-y się różnią. Jeszcze raz.'; rys(); } else { await Pin.ustaw(t); S.pin1 = ''; if (!P.palec && P.ust.wej === 'palec' && await Palec.umie()) idz('odcisk'); else wejdz(); dym('PIN ustawiony'); } zajete = false;
  },
  palecWl: async () => { try { await Palec.wlacz(); wejdz(); dym('Odcisk włączony'); } catch (e) { P.ust.wej = 'pin'; Pamiec.zapisz(); wejdz(); dym('Odcisk się nie włączył. Zostaje PIN, spróbujesz w ustawieniach.', 1); } }, palecNie: () => { P.ust.wej = 'pin'; Pamiec.zapisz(); wejdz(); },
  nowyPin: () => { S.pin = ''; idz('pin1'); }, wklej: () => { const o = Laczenie.czytaj($('link').value); if (!o) { S.bl = 'To nie jest link z laptopa.'; return rys(); } polacz(o); },
  innyPin: () => idz('pin'), innyNowy: async () => { const o = S.par; S.par = null; await Laczenie.przyjmij(o, 1); idz('pin1'); }, innyNie: () => { S.par = null; idz('pin'); },
  ust: () => { szQ = szG = ''; idz('ust'); }, dodaj: () => { bezCof(); S.war = 'dodaj'; rys(); }, gotowka: () => { bezCof(); S.war = 'gotowka'; rys(); }, nowy,
  cyfry: () => { S.war = 'cyfry'; rys(); },
  c: c => { let k = S.f.kw; if (c === 'x') k = k.slice(0, -1); else if (c === ',') { if (!k.includes(',')) k = (k || '0') + ','; } else if (!/,\d\d$/.test(k) && (k.includes(',') || k.length < 6)) k = k === '0' ? c : k + c; S.f.kw = k; rys(); },
  u: (k, v) => { S.f[k] = v; if (k === 'co') S.f.vat = ''; rys(); }, uwR: () => { S.f.uwR = !S.f.uwR; rys(); const u = $('uwaga'); if (u) { u.focus(); u.scrollIntoView({ block: 'center' }); } },
  gdzie: v => { S.f.gdzie = v; rys(); }, szj: v => { S.f.jak = v; rys(); }, szw: () => { S.f.szyb = 0; idz('form'); }, szy: v => { const f = S.f; if (!liczba(f.kw)) return dym('Najpierw wpisz kwotę', 1); f.co = v; if (v === 'inne' && f.typ === 'firm') return A.szw(); A.zapisz(); },
  wpis: i => { S.wp = i; S.pew = 0; S.war = 'wpis'; rys(); }, wiecej: () => { S.wiecej = !S.wiecej; rys(); }, usunW: () => { if (!S.pew) { S.pew = 1; return rys(); } usun(S.wp); }, cofOst: () => { const o = ostatnie()[0]; if (o) usun(o.id); },
  jak: v => { const st = tresc(P.hist.find(x => x.id === S.wp)); if ((st.jak === 'got') === (v === 'got')) return; zmienWpis(st.id, { ...st, jak: v }); zapPam(); rys(); zCofnij(v === 'got' ? 'Zmienione na gotówkę' : 'Zmienione na kartę', () => zmienWpis(st.id, st)); Siec.wyslij(); },
  cof: () => { if (!cofF || Date.now() - cofOd < 600) return; const f = cofF; bezCof(); f(); zapPam(); if (S.war === 'wpis' && !P.hist.some(x => x.id === S.wp)) S.war = ''; rys(); dym('Cofnięte'); Siec.wyslij(); },
  uwCz: () => { S.f.uw = ''; const u = $('uwaga'); if (u) { u.value = ''; u.focus(); } },
  mik: () => {
    const R = window.SpeechRecognition || window.webkitSpeechRecognition, zap = t => { dym(t, 1); const u = $('uwaga'); if (u) u.focus(); }; if (!R) return zap('Użyj mikrofonu na klawiaturze'); if (!navigator.onLine) return zap('Bez internetu użyj mikrofonu na klawiaturze');
    pusMik(); const r = new R(), f = S.f; let koniecM = 0; mikR = r; r.lang = 'pl-PL'; r.interimResults = false;
    r.onresult = e => { koniecM = 1; const t = e.results[0][0].transcript.trim(); pusMik(); if (S.f !== f) return; if (!t) return dym('Nic nie usłyszałem', 1); f.uw = ((f.uw ? f.uw.trim() + ' ' : '') + t).slice(0, 60); if (S.ek === 'form') rys(); $('dym').hidden = true; };
    r.onerror = e => { if (koniecM || mikR !== r) return; koniecM = 1; mikR = null; if (S.ek !== 'form') return; if (e.error === 'aborted') return void ($('dym').hidden = true); if (e.error === 'no-speech') return dym('Nic nie usłyszałem', 1); zap(e.error === 'not-allowed' ? 'Chrome nie ma zgody na mikrofon. Użyj mikrofonu na klawiaturze' : 'Dyktowanie nie działa. Użyj mikrofonu na klawiaturze'); };
    r.onend = () => { if (koniecM || mikR !== r) return; koniecM = 1; mikR = null; if (S.ek === 'form') dym('Nic nie usłyszałem', 1); }; // Chrome bywa, że kończy bez słowa i bez błędu
    try { r.start(); dym('Mów teraz…'); clearTimeout(dymT); } catch (e) { mikR = null; zap('Użyj mikrofonu na klawiaturze'); }
  },
  popraw: () => { const w = P.hist.find(x => x.id === S.wp), n = P.ust.nazwy.indexOf(w.kat); S.f = { id: w.id, typ: w.typ, kw: String(w.kw).replace('.', ','), uw: w.uw || '', kat: w.kat, co: w.typ === 'firm' ? (w.pal ? 'pal' : 'inne') : n < 0 ? '' : n, jak: w.jak || 'karta', vat: w.vat || '', gdzie: w.gdzie || (maOdl() && (w.typ === 'wyplata' || w.typ === 'wplata') ? 'pf' : '') }; idz('form'); },
  zapisz: () => {
    const f = S.f; if (!f) return; const k = liczba(f.kw), l = licz(), wy = f.typ === 'pryw' || f.typ === 'firm', st = f.id && P.hist.find(x => x.id === f.id);
    const z = !k ? 'Wpisz kwotę' : wy && f.co === '' && !(f.id && f.kat) ? 'Wybierz, na co' : f.typ === 'firm' && f.co !== 'pal' && !f.vat ? 'Wybierz VAT' : f.typ === 'wplata' && l && k > r2((f.gdzie === 'odl' ? l.odlG : l.portfel) + (st && (st.gdzie === 'odl') === (f.gdzie === 'odl') ? st.kw : 0)) ? (f.gdzie === 'odl' ? 'W odłożonej gotówce jest tylko ' + zl(l.odlG) : 'W portfelu jest tylko ' + zl(l.portfel)) : ''; if (z) return dym(z, 1); f.kw = f.kw.replace(/,$/, '');
    if (f.typ === 'pryw' && l && l.plan > 0 && !(st && st.data.slice(0, 7) !== dzis().slice(0, 7))) { f.mial = Math.max(0, r2(l.zost + (st ? st.kw - (st.dod || 0) : 0))); const p = r2(k - f.mial); if (p > 0 && !(st && st.kw === k)) { f.ponad = p; S.war = 'ponad'; return rys(); } if (st && st.kw === k && st.dod) return koniec([wpisF(st.dod)], f); }
    koniec([wpisF()], f);
  },
  dodatk: () => { const f = S.f; if (f) koniec([wpisF(f.ponad)], f); }, zwieksz: () => { S.war = 'oile'; rys(); }, plan: v => { const f = S.f; if (f) koniec([{ typ: 'zwieksz', kw: +v }, wpisF()], f); }
};
// zwalnia mikrofon: po dyktowaniu, po powrocie do pola, po wyjściu z formularza i po zasłonięciu aplikacji
var mikR = null; function pusMik() { const r = mikR; if (!r) return; mikR = null; try { r.abort(); } catch (e) { } if ($('dym').textContent === 'Mów teraz…') $('dym').hidden = true; }
$('tel').addEventListener('focusin', e => { if (e.target.id === 'uwaga') pusMik(); });
$('tel').addEventListener('mousedown', e => { if (e.target.closest('[data-a="uwCz"]')) e.preventDefault(); }); // „Wyczyść” nie chowa klawiatury
$('tel').addEventListener('keydown', e => { if (e.target.id === 'uwaga' && e.key === 'Enter') { e.preventDefault(); e.target.blur(); } });
// drugie szybkie stuknięcie w to samo miejsce trafiałoby w to, co właśnie pojawiło się pod palcem. Cyfry i PIN wolno stukać szybko
let ks = { t: 0, x: 0, y: 0, a: '' }, bylZ = 0; const CYF = a => /^(c|pin):/.test(a);
$('tel').addEventListener('click', e => {
  ruch = Date.now(); const x = e.target.closest('[data-a]'), a = x ? x.dataset.a : '', t = Date.now();
  if (e.detail) { const szy = t - ks.t < 400 && Math.hypot(e.clientX - ks.x, e.clientY - ks.y) < 40, cy = CYF(a) && CYF(ks.a); ks = { t, x: e.clientX, y: e.clientY, a }; if (szy && !cy) return; }
  if (t - bylZ < 400 || (cofF && t - cofOd < 600)) return; if (x) { const [f, ...r] = a.split(':'); A[f](...r); } else if (e.target.id === 'war') cofnij(); else hist();
});
$('tel').addEventListener('input', e => { ruch = Date.now(); const t = e.target; if (t.id === 'szuk') return piszS(t.value); if (t.id === 'uwaga') { if (/[\r\n]/.test(t.value)) t.value = t.value.replace(/[\r\n]+/g, ' '); S.f.uw = t.value; } if (t.dataset.nazwa) { const v = t.value.trim(); if (v) { P.ust.nazwy[+t.dataset.nazwa] = v; Pamiec.zapisz(); } } });
setInterval(() => { if (P && P.ust.blok && Date.now() - ruch > P.ust.blok * 60000) zablokuj(); }, 2000);
addEventListener('visibilitychange', () => { if (!P) return; if (document.hidden) { pusMik(); if (P.ust.blok === 0) zablokuj(); return; } if (P.ust.blok && Date.now() - ruch > P.ust.blok * 60000) zablokuj(); if (S.ek === 'pin' && P.ust.wej === 'palec') palec(); else odsw(); });
const odsw = () => { if ((S.ek === 'dom' || S.ek === 'pod') && !S.war && !zerk && !chw) rys(); }; // nowe liczby na ekran, ale nie pod palcem
Siec.naZmiane(odsw); addEventListener('online', odsw);
async function polacz(o) { // kod z laptopa. Ten sam klucz = to ten sam budżet, więc wolno ustawić nowy PIN
  if (P.klucz && P.pin && o.klucz !== P.klucz) { S.par = o; return idz('inny'); }
  await Laczenie.przyjmij(o); idz('pin1'); Siec.wyslij();
}
async function start() {
  const h = location.hash; if (h) history.replaceState(history.state, '', location.pathname);
  try { await Pamiec.wczytaj(); } catch (e) { $('app').innerHTML = '<div class="sro"><h1>Nie mogę otworzyć pamięci telefonu</h1><p>Otwórz aplikację w zwykłym Chrome, nie w trybie incognito.</p></div>'; return; }
  wyglad(); const o = h && Laczenie.czytaj(h); if (o) await polacz(o); else if (!P.klucz) idz('laczyc'); else if (!P.pin) idz('pin1'); else { idz('pin'); Siec.wyslij(); if (P.ust.wej === 'palec') palec(); }
  if ('serviceWorker' in navigator) try { await navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }); } catch (e) { }
}
for (const z of ['pointerdown', 'keydown']) addEventListener(z, e => { if (e.key === 'Escape') return; dotyk = 1; bezStrazy(); }, true);
addEventListener('hashchange', () => { const o = Laczenie.czytaj(location.hash); if (o && P) { history.replaceState(history.state, '', location.pathname); polacz(o); } });
start();
