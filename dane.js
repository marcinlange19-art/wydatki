// DANE: pamięć telefonu (zaszyfrowana), kod PIN, odcisk palca i wysyłanie na Dysk Google
const WERSJA = '1.16'; // ten sam numer wpisz w index.html, po nim telefon poznaje nową wersję
const KOLORY = { konto: '#61baf5', firma: '#4fd1c5', zycie: '#5fc56a', got: '#f0a6cf', pf: '#f2d65c', przyc: '#61baf5' };
const UST = () => ({ kol: { ...KOLORY }, tlo: 'granat', wej: 'palec', blok: 5, cyfry: 'n', prog: 20, wid: 'o', ukryj: 0, nazwy: ['sklep', 'na mieście', 'inne'] });
let P = null; // {url, klucz, pin:{sol,h}, bledy, czekaj, palec, ust, test, nr, zm, wpisy[], hist[] = ostatnie wpisy do poprawiania, stan:{0,1}, ost}
const te = new TextEncoder(), td = new TextDecoder(), r2 = v => Math.round(v * 100) / 100;
const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, ''), un = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const los = n => crypto.getRandomValues(new Uint8Array(n)), dwa = n => String(n).padStart(2, '0');
const dzis = (d = new Date()) => d.getFullYear() + '-' + dwa(d.getMonth() + 1) + '-' + dwa(d.getDate());

const Pamiec = (() => { // klucza K nie da się wyjąć z telefonu, a na nim zaszyfrowane jest wszystko
  let K = null, kol = Promise.resolve();
  const baza = f => new Promise((ok, nie) => { const r = indexedDB.open('wydatki_telefon', 1); r.onupgradeneeded = () => r.result.createObjectStore('d'); r.onerror = () => nie(r.error); r.onsuccess = () => { const t = r.result.transaction('d', 'readwrite'), q = f(t.objectStore('d')); t.oncomplete = () => { r.result.close(); ok(q.result); }; t.onerror = t.onabort = () => { r.result.close(); nie(t.error); }; }; });
  const zapisz = () => (kol = kol.catch(() => { }).then(async () => { if (!P) return; const iv = los(12), c = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, K, te.encode(JSON.stringify(P))); await baza(s => s.put({ iv, c }, 'dane')); }));
  async function wczytaj() {
    K = await baza(s => s.get('klucz')); if (!K) { K = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']); await baza(s => s.put(K, 'klucz')); }
    const d = await baza(s => s.get('dane')); let p = null; if (d) p = JSON.parse(td.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: d.iv }, K, d.c)));
    P = { url: '', klucz: '', pin: null, bledy: 0, czekaj: 0, palec: null, test: 0, nr: 0, zm: null, wpisy: [], hist: null, stan: {}, ost: '', ...(p || {}) }; if (!P.hist) P.hist = P.wpisy.filter(w => w.typ !== 'zwieksz').map(tresc); const u = UST(); P.ust = { ...u, ukryjP: (P.ust || {}).ukryj || 0, ...(P.ust || {}), kol: { ...u.kol, ...((P.ust || {}).kol || {}) } }; // nowa wersja dokłada nowe ustawienia, a wybrane zostają
    try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) { }
  }
  return { wczytaj, zapisz };
})();

const Pin = {
  h: async (t, sol) => b64(await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: un(sol), iterations: 300000, hash: 'SHA-256' }, await crypto.subtle.importKey('raw', te.encode(t), 'PBKDF2', false, ['deriveBits']), 256)),
  async ustaw(t) { const sol = b64(los(16)); P.pin = { sol, h: await Pin.h(t, sol) }; P.bledy = 0; P.czekaj = 0; await Pamiec.zapisz(); },
  async sprawdz(t) { // '' = dobry. Po 5 błędach coraz dłuższa przerwa
    const c = P.czekaj - Date.now(); if (c > 0) return 'Za dużo prób. Poczekaj ' + (c > 60000 ? Math.ceil(c / 60000) + ' min' : Math.ceil(c / 1000) + ' s') + '.';
    if (await Pin.h(t, P.pin.sol) === P.pin.h) { if (P.bledy) { P.bledy = 0; P.czekaj = 0; Pamiec.zapisz(); } return ''; }
    P.bledy++; if (P.bledy >= 5) P.czekaj = Date.now() + 60000 * Math.min(60, 2 ** (P.bledy - 5)); await Pamiec.zapisz(); return P.bledy >= 5 ? 'Zły PIN. Zrób przerwę: ' + Math.min(60, 2 ** (P.bledy - 5)) + ' min.' : 'Zły PIN. Zostało prób: ' + (5 - P.bledy) + '.';
  }
};
const Palec = { // odcisk sprawdza sam telefon, aplikacja dostaje tylko odpowiedź "to on"
  umie: async () => { try { return !!window.PublicKeyCredential && await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable(); } catch (e) { return false; } },
  async wlacz() { const c = await navigator.credentials.create({ publicKey: { challenge: los(32), rp: { name: 'Wydatki' }, user: { id: los(16), name: 'Wydatki', displayName: 'Wydatki' }, pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }], authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required', residentKey: 'discouraged' }, timeout: 60000 } }); P.palec = b64(c.rawId); P.ust.wej = 'palec'; await Pamiec.zapisz(); },
  async sprawdz() { const ch = los(32), c = await navigator.credentials.get({ publicKey: { challenge: ch, allowCredentials: [{ type: 'public-key', id: un(P.palec), transports: ['internal'] }], userVerification: 'required', timeout: 60000 } }); const d = JSON.parse(td.decode(c.response.clientDataJSON)), f = new Uint8Array(c.response.authenticatorData)[32]; if (d.challenge !== b64(ch) || d.origin !== location.origin || !(f & 4)) throw Error('odcisk'); }
};

const Laczenie = { // kod z laptopa: #p=g<numer skryptu>.<klucz>
  czytaj(h) { const m = /#?p=([gu])([\w-]+)\.([\w-]{43})$/.exec(String(h).trim()); if (!m) return null; let url; try { url = m[1] === 'g' ? 'https://script.google.com/macros/s/' + m[2] + '/exec' : td.decode(un(m[2])); } catch (e) { return null; } return /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$|^http:\/\/127\.0\.0\.1:\d+\/exec$/.test(url) ? { url, klucz: m[3] } : null; },
  async przyjmij(o, czysc) { if (czysc) Object.assign(P, { wpisy: [], hist: [], stan: {}, pin: null, palec: null }); if (o.klucz !== P.klucz) Object.assign(P, { nr: 0, zm: P.test ? { t: 1 } : null, stan: {} }); for (const w of P.wpisy) if (!w.wci) w.wys = 0; P.url = o.url; P.klucz = o.klucz; P.bledy = P.czekaj = 0; await Pamiec.zapisz(); }
};

const Siec = (() => {
  let trwa = null, czas = 0, blad = '', po = () => { };
  const kl = () => crypto.subtle.importKey('raw', un(P.klucz), 'AES-GCM', false, ['encrypt', 'decrypt']), tok = async () => [...new Uint8Array(await crypto.subtle.digest('SHA-256', te.encode('wydatki|' + P.klucz)))].map(x => x.toString(16).padStart(2, '0')).join('').slice(0, 40);
  const szyfr = async (k, o) => { const iv = los(12), c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, k, te.encode(JSON.stringify(o)))), r = new Uint8Array(12 + c.length); r.set(iv); r.set(c, 12); return b64(r); }, odszyfr = async (k, t) => { const b = un(t); return JSON.parse(td.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12) }, k, b.slice(12)))); };
  const czeka = () => P.wpisy.filter(w => !w.wys).length;
  function tryb(t) { // drugie urządzenie włączyło albo wyłączyło test
    if (t.t) { if (!P.test) { P.test = 1; if (!P.stan[1]) P.stan[1] = P.stan[0]; } } else { P.test = 0; if (t.usun) { P.wpisy = P.wpisy.filter(w => !w.t); P.hist = P.hist.filter(w => !w.t); delete P.stan[1]; } }
  }
  async function raz() {
    if (!navigator.onLine) throw Error('offline'); const klucz = P.klucz, k = await kl(), zm = P.zm, l = P.wpisy.filter(w => !w.wys).slice(0, 100), wpisy = []; if (l.some(w => !w.prob)) { for (const w of l) w.prob = 1; await Pamiec.zapisz(); } // od tej chwili nie wiadomo, czy wpis nie jest już na Dysku
    for (const { t, wys, wci, prob, stare, ...w } of l) wpisy.push({ id: w.id, t: t ? 1 : 0, c: await szyfr(k, w) });
    const o = await fetch(P.url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ co: 'telefon', tok: await tok(), nr: P.nr, zm, wpisy }), signal: AbortSignal.timeout(25000) }), r = JSON.parse(await o.text()); if (P.klucz !== klucz) return; if (!r.ok) throw Object.assign(Error(r.blad), { klucz: r.blad === 'klucz' });
    for (const w of P.wpisy) if (r.przyj.includes(w.id)) w.wys = 1; if (zm) { if (P.zm === zm) P.zm = null; P.nr = r.nr; } else if (r.nr !== P.nr && !P.zm) { P.nr = r.nr; tryb(r.tryb); }
    for (const t of [0, 1]) if (r.stan[t] && !(t && !P.test)) try { const s = await odszyfr(k, r.stan[t]); if (s.v === 1) P.stan[t] = s; } catch (e) { }
    // wpis policzony już na laptopie nie jest tu potrzebny; testowe zostają do końca testu, żeby można było któryś zamienić na prawdziwy
    for (const w of P.wpisy) if ((P.stan[w.t ? 1 : 0] || { wci: [] }).wci.includes(w.id)) w.wci = 1; P.wpisy = P.wpisy.filter(w => !w.wci || w.t); P.ost = new Date().toISOString(); blad = ''; await Pamiec.zapisz(); if (czeka() || P.zm) setTimeout(wyslij, 300);
  }
  // Dysk nie odpowiada, a internet jest? Pytamy stronę, z której pochodzi aplikacja, z pominięciem pamięci telefonu
  const jestInternet = async () => { if (!navigator.onLine) return false; try { return (await fetch('manifest.webmanifest?siec=' + Date.now(), { cache: 'no-store', signal: AbortSignal.timeout(6000) })).ok; } catch (e) { return false; } };
  function wyslij() { if (!P || !P.klucz) return Promise.resolve(false); clearTimeout(czas); if (!trwa) { trwa = raz().then(() => true, async e => { blad = e.klucz ? 'klucz' : await jestInternet() ? 'dysk' : 'siec'; return false; }).then(x => { trwa = null; clearTimeout(czas); czas = setTimeout(wyslij, !x ? 20000 : 60000); po(); return x; }); po(); } return trwa; }
  addEventListener('online', () => { blad = ''; wyslij(); }); addEventListener('offline', () => { blad = 'siec'; po(); }); addEventListener('visibilitychange', () => { if (!document.hidden) wyslij(); });
  return { wyslij, czeka, tryb, blad: () => blad, trwa: () => !!trwa, naZmiane: f => po = f };
})();

// przełącznik „Portfel” jest jeden, wspólny z laptopem. Kliknięty tutaj działa od razu, a laptop dostaje wpis `portfel`
function pfoT(s) { if (!s || !s.pfo) return s && s.pfo; let licz = s.pfo.licz; for (const q of P.wpisy) if (q.typ === 'portfel' && !q.wci && !s.wci.includes(q.id) && !(q.t && !P.test)) licz = q.licz; return { ...s.pfo, licz }; }
function przelPf() { const o = pfoT(stanW()); if (!o || !o.os) return; P.wpisy = P.wpisy.filter(q => q.typ !== 'portfel' || q.wys || q.prob || !q.t !== !P.test); dodajWpis({ typ: 'portfel', licz: o.licz ? 0 : 1 }); Pamiec.zapisz(); Siec.wyslij(); }
// --- liczby na górę: ostatni stan z laptopa minus to, czego laptop jeszcze nie policzył
function licz(mm) { // mm = miesiąc, za który liczyć „Na życie”; bez niego dzisiejszy. prz = ile od stanu z laptopa przeszło przez konto prywatne, wyp = wypłaty z bankomatu
  const s = P.stan[P.test ? 1 : 0] || P.stan[0]; if (!s) return null; const m = mm || dzis().slice(0, 7), ten = m === s.m, w = { prz: 0, wyp: 0, konto: s.konto, debet: s.debet || 0, firma: s.firma, odl: odlozone(s), plan: ten ? s.plan : s.planN || 0, wyd: ten ? s.wyd : 0, dod: ten ? s.dod || 0 : 0, got: s.got, portfel: s.portfel, pfo: s.pfo, kiedy: s.kiedy, bylo: s.pfo && s.pfo.os && s.pfo.licz ? r2(s.got - s.portfel) : s.got };
  const pfo = s.pfo, pl = !pfo || pfo.licz; // pfo: laptop ma portfel, licz = czy jest w gotówce, odl = czy jest też odłożona gotówka. Zakup schodzi tylko z portfela, najwyżej do zera
  const ef = (q, z) => { // z: 1 = wpis działa, -1 = przestaje działać (poprawiony albo usunięty)
    const g = q.jak === 'got', wm = q.data.slice(0, 7) === m, kw = z * q.kw; if (q.typ === 'zwieksz') { if (wm) w.plan += kw; return; }
    if (q.typ === 'wyplata' || q.typ === 'wplata') { const y = q.typ === 'wyplata' ? kw : -kw; if (pfo && q.gdzie === 'odl') w.got += y; else { w.portfel += y; if (pl) w.got += y; } w.prz -= y; if (q.typ === 'wyplata') w.wyp += kw; if (w.konto != null) w.konto -= y; return; }
    if (g) { const po = Math.max(0, w.portfel - kw); if (!pfo) w.got -= kw; else if (pl) w.got += po - w.portfel; w.portfel = po; } else { w.prz -= kw; if (w.konto != null) w.konto -= kw; }
    if (q.typ === 'pryw' && wm) { const dd = z * (q.dod || 0); w.wyd += kw - dd; w.dod += dd; }
  };
  for (const q of P.wpisy) { if (q.typ === 'portfel' || q.wci || s.wci.includes(q.id) || (q.t && !P.test)) continue; if (q.typ !== 'zmiana') ef(q, 1); else { if (q.stare) ef(q.stare, -1); if (q.nowe) ef(q.nowe, 1); } }
  for (const k in w) if (typeof w[k] === 'number') w[k] = r2(w[k]); w.zost = r2(w.plan - w.wyd); w.odlG = r2(w.got - (pl ? w.portfel : 0)); w.pfo = pfoT(s); w.gotK = pfo && pfo.os ? w.odlG : w.got; return w; // gotK = odłożona gotówka bez portfela (laptop sprzed 1.37 przysyła ją razem)
}
// --- wpisy i ich poprawianie. Wysłanego wpisu nie da się zmienić na Dysku, więc idzie za nim osobny wpis `zmiana` {cel, usun | nowe, wroc}
let nrW = 0; const ILE_HIST = 40; var POLA_W = ['id', 'typ', 'kw', 'jak', 'gdzie', 'uw', 'kat', 'vat', 'pal', 'dod', 'data', 'ts', 't'];
function tresc(w) { const o = {}; for (const k of POLA_W) if (w[k] !== undefined) o[k] = w[k]; return o; }
function dodajWpis(o) { const w = { id: Date.now().toString(36) + (nrW++ % 1296).toString(36).padStart(2, '0') + [...los(5)].map(x => (x % 36).toString(36)).join(''), ts: new Date().toISOString(), data: dzis(), ...o, t: P.test ? 1 : 0, wys: 0 }; P.wpisy.push(w); if (!['zmiana', 'zwieksz', 'portfel'].includes(w.typ)) { P.hist.push(tresc(w)); const l = P.hist.filter(h => !h.t === !w.t); if (l.length > ILE_HIST) P.hist.splice(P.hist.indexOf(l[0]), 1); } /* wpisy z testu nie wypychają prawdziwych */ return w; }
const ostatnie = () => P.hist.filter(w => !w.t === !P.test).sort((a, b) => a.ts < b.ts ? 1 : -1);
function zmienWpis(id, nowe, wroc) { // nowe = cała nowa treść albo null, gdy usuwamy. wroc = przywracamy usunięty
  const hi = P.hist.findIndex(x => x.id === id), w = P.wpisy.find(x => x.id === id), h = P.hist[hi] || (w && tresc(w)), swiezy = w && !w.wys && !w.prob;
  if (swiezy && !wroc) { if (nowe) { for (const k of POLA_W) delete w[k]; Object.assign(w, nowe); } else P.wpisy = P.wpisy.filter(x => x !== w); }
  else dodajWpis({ typ: 'zmiana', cel: id, ...(nowe ? { nowe } : { usun: 1 }), ...(wroc ? { wroc: 1 } : { stare: h }) });
  if (nowe) { if (hi >= 0) P.hist[hi] = nowe; else if (nowe.typ !== 'zwieksz') P.hist.push(nowe); } else if (hi >= 0) P.hist.splice(hi, 1);
}
