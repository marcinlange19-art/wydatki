// APLIKACJA: kliknięcia, blokada, start
const EP = ['pin', 'pin1', 'pin2'], WOLNE = ['czek', 'laczyc', 'inny', 'odcisk', ...EP]; // ekrany bez blokady i bez kwot
function rys() {
  const a = $('app'), w = $('war'), y = a.scrollTop, ten = a.dataset.ek === S.ek; a.dataset.ek = S.ek; a.className = EP.includes(S.ek) ? 'pin' : ''; a.innerHTML = E[S.ek](); a.scrollTop = ten ? y : 0; w.hidden = !S.war; w.innerHTML = S.war ? `<div role="dialog" aria-modal="true">${W[S.war]()}</div>` : ''; a.inert = !!S.war;
  $('pas').innerHTML = P && P.test && !WOLNE.includes(S.ek) ? '<div class="testp">TRYB TESTOWY</div>' : ''; a.querySelectorAll('[data-p]').forEach(i => { i.offsetWidth; szer[i.dataset.p] = i.dataset.w; i.style.width = i.dataset.w + '%'; });
}
function dym(t, zle) { const d = $('dym'); d.textContent = t; d.className = zle ? 'zle' : ''; d.hidden = false; clearTimeout(dymT); dymT = setTimeout(() => d.hidden = true, 2600); }
function idz(e, bez) { const z = S.ek; S.ek = e; S.war = ''; S.bl = ''; if (e === 'dom' || WOLNE.includes(e)) { if (!bez && history.state && history.state.w) history.back(); } else if (!(history.state && history.state.w)) history.pushState({ w: 1 }, ''); if (z !== e) $('app').dataset.ek = ''; rys(); }
const ZW = { ust: 'dom', rodzaj: 'dom', got: 'dom', potw: 'form', form: () => S.f && (S.f.typ === 'pryw' || S.f.typ === 'firm') ? 'rodzaj' : 'got' };
const cofnij = () => { if (S.war) { S.war = ''; return rys(); } const n = ZW[S.ek]; if (n) idz(typeof n === 'function' ? n() : n); };
addEventListener('popstate', () => { if (WOLNE.includes(S.ek) || S.ek === 'dom') return; const n = S.war ? S.ek : typeof ZW[S.ek] === 'function' ? ZW[S.ek]() : ZW[S.ek]; if (S.war) { S.war = ''; history.pushState({ w: 1 }, ''); return rys(); } idz(n || 'dom', 1); }); // przycisk Wstecz w telefonie
const wejdz = () => { S.pin = S.pin1 = S.bl = ''; ruch = Date.now(); wyglad(); if (S.par) { const o = S.par; S.par = null; Laczenie.przyjmij(o).then(() => { idz('dom'); Siec.wyslij(); dym('Połączone od nowa'); }); return; } idz('dom'); Siec.wyslij(); };
function zablokuj() { if (!P.pin || WOLNE.includes(S.ek)) return; S.f = null; S.pin = ''; szer = {}; idz('pin'); $('dym').hidden = true; }
const nowy = t => { S.f = { typ: t, kw: '', uw: '', co: '', jak: 'karta', odl: '', ile: '' }; idz('form'); S.war = 'cyfry'; rys(); };
function koniec(l) { for (const o of l) dodajWpis(o); S.f = null; Pamiec.zapisz().catch(() => dym('Nie udało się zapisać w pamięci telefonu!', 1)); idz('dom'); dym(navigator.onLine && !Siec.blad() ? 'Zapisane' : 'Zapisane w telefonie, wyśle się samo'); Siec.wyslij(); }
function wpisF(dod) { const f = S.f, o = { typ: f.typ, kw: liczba(f.kw) }; if (f.typ === 'wyplata' || f.typ === 'wplata') return o; o.jak = f.jak; o.uw = f.uw.trim(); if (f.typ === 'pryw') { o.kat = P.ust.nazwy[f.co]; if (dod) o.dod = dod; } else { o.vat = vatF(f); if (f.co === 'pal') o.pal = 1; } return o; }
async function palec() { if (!P.palec || zajete) return; zajete = true; try { await Palec.sprawdz(); if (S.ek === 'pin') wejdz(); } catch (e) { S.bl = 'Odcisk nie zadziałał. Spróbuj jeszcze raz albo wpisz PIN.'; if (S.ek === 'pin') rys(); } zajete = false; }

const A = {
  ...AU, wstecz: cofnij, zamknij: () => { S.war = ''; rys(); }, niepam: () => { S.war = 'niepam'; rys(); }, palec, zablokuj,
  pin: async c => {
    if (zajete) return; if (c === 'x') S.pin = S.pin.slice(0, -1); else if (S.pin.length < 6) S.pin += c; S.bl = ''; rys(); if (S.pin.length < 6) return; zajete = true; const t = S.pin, e = S.ek;
    if (e === 'pin') { const z = await Pin.sprawdz(t); zajete = false; S.pin = ''; if (z) { S.bl = z; rys(); } else wejdz(); return; }
    await new Promise(r => setTimeout(r, 150)); S.pin = ''; if (e === 'pin1') { S.pin1 = t; idz('pin2'); } else if (t !== S.pin1) { idz('pin1'); S.bl = 'PIN-y się różnią. Jeszcze raz.'; rys(); } else { await Pin.ustaw(t); S.pin1 = ''; if (!P.palec && P.ust.wej === 'palec' && await Palec.umie()) idz('odcisk'); else wejdz(); dym('PIN ustawiony'); } zajete = false;
  },
  palecWl: async () => { try { await Palec.wlacz(); wejdz(); dym('Odcisk włączony'); } catch (e) { P.ust.wej = 'pin'; Pamiec.zapisz(); wejdz(); dym('Odcisk się nie włączył. Zostaje PIN, spróbujesz w ustawieniach.', 1); } }, palecNie: () => { P.ust.wej = 'pin'; Pamiec.zapisz(); wejdz(); },
  nowyPin: () => { S.pin = ''; idz('pin1'); }, wklej: () => { const o = Laczenie.czytaj($('link').value); if (!o) { S.bl = 'To nie jest link z laptopa.'; return rys(); } polacz(o); },
  innyPin: () => idz('pin'), innyNowy: async () => { const o = S.par; S.par = null; await Laczenie.przyjmij(o, 1); idz('pin1'); }, innyNie: () => { S.par = null; idz('pin'); },
  ust: () => idz('ust'), dodaj: () => idz('rodzaj'), gotowka: () => idz('got'), pryw: () => nowy('pryw'), firm: () => nowy('firm'), wyplata: () => nowy('wyplata'), wplata: () => nowy('wplata'),
  cyfry: () => { S.war = 'cyfry'; rys(); }, cyfOk: () => { S.war = ''; rys(); },
  c: c => { let k = S.f.kw; if (c === 'x') k = k.slice(0, -1); else if (c === ',') { if (!k.includes(',')) k = (k || '0') + ','; } else if (!/,\d\d$/.test(k) && (k.includes(',') || k.length < 6)) k = k === '0' ? c : k + c; S.f.kw = k; rys(); },
  u: (k, v) => { S.f[k] = v; if (k === 'co') S.f.odl = S.f.ile = ''; if (k === 'odl') S.f.ile = ''; rys(); },
  mik: () => {
    const R = window.SpeechRecognition || window.webkitSpeechRecognition, zap = t => { dym(t, 1); const u = $('uwaga'); if (u) u.focus(); }; if (!R) return zap('Użyj mikrofonu na klawiaturze'); if (!navigator.onLine) return zap('Bez internetu użyj mikrofonu na klawiaturze');
    const r = new R(), f = S.f; r.lang = 'pl-PL'; r.interimResults = false; r.onresult = e => { if (S.f !== f) return; f.uw = (f.uw ? f.uw.trim() + ' ' : '') + e.results[0][0].transcript; f.uw = f.uw.slice(0, 60); if (S.ek === 'form') rys(); $('dym').hidden = true; }; r.onerror = e => { if (e.error !== 'aborted') zap(e.error === 'not-allowed' ? 'Chrome nie ma zgody na mikrofon. Użyj mikrofonu na klawiaturze' : e.error === 'no-speech' ? 'Nic nie usłyszałem' : 'Dyktowanie nie działa. Użyj mikrofonu na klawiaturze'); }; try { r.start(); dym('Mów teraz…'); } catch (e) { zap('Użyj mikrofonu na klawiaturze'); }
  },
  dalej: () => { const f = S.f, k = liczba(f.kw), l = licz(), wy = f.typ === 'pryw' || f.typ === 'firm', z = !k ? 'Wpisz kwotę' : wy && f.co === '' ? 'Wybierz, na co' : f.typ === 'firm' && f.co !== 'pal' && (!f.odl || (f.odl === 'tak' && !f.ile)) ? 'Wybierz VAT' : f.typ === 'wplata' && l && k > l.portfel ? 'W portfelu jest tylko ' + zl(l.portfel) : ''; if (z) return dym(z, 1); f.kw = f.kw.replace(/,$/, ''); idz('potw'); },
  popraw: () => idz('form'),
  zapisz: () => { const f = S.f; if (!f) return; if (f.typ === 'pryw') { const l = licz(), p = l && l.plan > 0 ? r2(liczba(f.kw) - Math.max(0, l.zost)) : 0; if (p > 0) { f.ponad = p; S.war = 'ponad'; return rys(); } } koniec([wpisF()]); },
  dodatk: () => { if (S.f) koniec([wpisF(S.f.ponad)]); }, zwieksz: () => { S.war = 'oile'; rys(); }, plan: v => { if (S.f) koniec([{ typ: 'zwieksz', kw: +v }, wpisF()]); }
};
$('tel').addEventListener('click', e => { ruch = Date.now(); const x = e.target.closest('[data-a]'); if (x) { const [a, ...r] = x.dataset.a.split(':'); A[a](...r); } else if (e.target.id === 'war') { S.war = ''; rys(); } });
$('tel').addEventListener('input', e => { ruch = Date.now(); const t = e.target; if (t.id === 'uwaga') S.f.uw = t.value; if (t.id === 'akc') { P.ust.akcje = t.checked; Pamiec.zapisz(); } if (t.dataset.nazwa) { const v = t.value.trim(); if (v) { P.ust.nazwy[+t.dataset.nazwa] = v; Pamiec.zapisz(); } } });
setInterval(() => { if (P && P.ust.blok && Date.now() - ruch > P.ust.blok * 60000) zablokuj(); }, 2000);
addEventListener('visibilitychange', () => { if (!P) return; if (document.hidden) { if (P.ust.blok === 0) zablokuj(); return; } if (P.ust.blok && Date.now() - ruch > P.ust.blok * 60000) zablokuj(); if (S.ek === 'pin' && P.ust.wej === 'palec') palec(); else if (S.ek === 'dom') rys(); });
Siec.naZmiane(() => { if (S.ek === 'dom' && !S.war) rys(); }); addEventListener('online', () => S.ek === 'dom' && rys());
async function polacz(o) { // kod z laptopa. Ten sam klucz = to ten sam budżet, więc wolno ustawić nowy PIN
  if (P.klucz && P.pin && o.klucz !== P.klucz) { S.par = o; return idz('inny'); }
  await Laczenie.przyjmij(o); idz('pin1'); Siec.wyslij();
}
async function start() {
  const h = location.hash; if (h) history.replaceState(null, '', location.pathname); else if (history.state) history.replaceState(null, '');
  try { await Pamiec.wczytaj(); } catch (e) { $('app').innerHTML = '<div class="sro"><h1>Nie mogę otworzyć pamięci telefonu</h1><p>Otwórz aplikację w zwykłym Chrome, nie w trybie incognito.</p></div>'; return; }
  wyglad(); const o = h && Laczenie.czytaj(h); if (o) await polacz(o); else if (!P.klucz) idz('laczyc'); else if (!P.pin) idz('pin1'); else { idz('pin'); Siec.wyslij(); if (P.ust.wej === 'palec') palec(); }
  if ('serviceWorker' in navigator) try { await navigator.serviceWorker.register('sw.js'); const r = await navigator.serviceWorker.ready; r.active.postMessage('sprawdz'); } catch (e) { }
}
addEventListener('hashchange', () => { const o = Laczenie.czytaj(location.hash); if (o && P) { history.replaceState(null, '', location.pathname); polacz(o); } });
start();
