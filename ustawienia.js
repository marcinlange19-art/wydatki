// USTAWIENIA: wszystko, co można zmienić samemu, bez nowej wersji
const PALETA = ['#61baf5', '#4fd1c5', '#5fc56a', '#a3d65c', '#f2d65c', '#f0a6cf', '#e58bb8', '#c9a2f2', '#a5a8ff', '#8fd3f4', '#d9c2a0', '#ffb59e', '#c3ccd9', '#f3f5f9'];
const KN = { konto: 'Konto prywatne', zycie: 'Na życie', got: 'Odłożona gotówka', przyc: 'Główny przycisk' };
let kolR = ''; // rozwinięty wybór koloru
const wybU = (k, l) => `<div class="prz">${l.map(([v, n]) => `<button data-a="ustaw:${k}:${v}" class="${String(P.ust[k]) === String(v) ? 'wyb' : ''}" aria-pressed="${String(P.ust[k]) === String(v)}">${n}</button>`).join('')}</div>`;
const ekranUst = () => nagl('Ustawienia') + `
  <section class="kar"><h2>Kolory</h2>${Object.keys(KN).map(k => `<button class="wie" data-a="kolor:${k}" aria-expanded="${kolR === k}"><span>${KN[k]}</span><i style="background:${P.ust.kol[k]}"></i></button>${kolR === k ? `<div class="pal">${PALETA.map((c, i) => `<button data-a="dajKolor:${k}:${i}" style="background:${c}" class="${P.ust.kol[k] === c ? 'tu' : ''}" aria-label="Kolor ${i + 1}"></button>`).join('')}</div>` : ''}`).join('')}<p class="et">Tło</p>${wybU('tlo', [['granat', 'Granat'], ['czern', 'Czarne']])}<button class="ma" data-a="kolOrg">Przywróć kolory z Organizera</button><small>Pomarańczowy i czerwony to ostrzeżenia, są stałe.</small></section>
  <section class="kar"><h2>Wejście</h2>${wybU('wej', [['palec', 'Odcisk i PIN'], ['pin', 'Sam PIN']])}<p class="et">Zablokuj, gdy nie dotykam</p>${wybU('blok', [[1, '1 min'], [5, '5 min'], [15, '15 min'], [0, 'po wyjściu']])}<button class="ma" data-a="nowyPin">Zmień PIN</button><button class="ma" data-a="zablokuj">Zablokuj teraz</button></section>
  <section class="kar"><h2>Wygląd i ostrzeżenia</h2><p class="et">Wielkość cyfr</p>${wybU('cyfry', [['n', 'Normalne'], ['d', 'Duże']])}<p class="et">„Na życie” pomarańczowe, gdy zostanie mniej niż</p>${wybU('prog', [[10, '10%'], [20, '20%'], [30, '30%'], [40, '40%']])}<label class="tak"><input type="checkbox" id="akc" ${P.ust.akcje ? 'checked' : ''}><span>Pokaż też akcje</span></label></section>
  <section class="kar"><h2>Przyciski wydatków prywatnych</h2>${P.ust.nazwy.map((n, i) => `<input class="pole" id="nazwa${i}" data-nazwa="${i}" maxlength="16" autocomplete="off" aria-label="Przycisk ${i + 1}" value="${esc(n)}">`).join('')}<small>Dawne wydatki zostają pod starą nazwą.</small></section>
  <section class="kar"><h2>Tryb testowy</h2><small>Próby razem z laptopem. Prawdziwe kwoty stoją w miejscu, a po teście wszystko wraca.</small><button class="ma ${P.test ? 'wyb' : ''}" data-a="${P.test ? 'testWyl' : 'testWl'}">${P.test ? 'Wyłącz tryb testowy' : 'Włącz tryb testowy'}</button></section>
  <section class="kar"><h2>Połączenie</h2><small>${opisPol()}</small><button class="ma" data-a="wyslijTeraz">Wyślij i sprawdź teraz</button><small>Przed zmianą telefonu sprawdź tu, czy nic nie czeka. Wersja ${WERSJA}.</small></section>`;
const opisPol = () => Siec.blad() === 'klucz' ? 'Odłączony. Na laptopie kliknij „Pokaż kod dla telefonu” i zeskanuj go.' : `${Siec.czeka() ? 'Do wysłania: ' + Siec.czeka() + '. ' : 'Nic nie czeka na wysłanie. '}Ostatnio wysłane: ${P.ost ? kiedy(P.ost) : 'jeszcze nigdy'}.`;
function wyglad() { // kolory i wielkości na całej aplikacji
  const r = document.documentElement.style, u = P.ust; for (const k in u.kol) r.setProperty('--' + k, u.kol[k]); r.setProperty('--bg', u.tlo === 'czern' ? '#000' : '#111629'); r.setProperty('--dol', u.tlo === 'czern' ? '#000' : '#030617'); r.setProperty('--sk', u.cyfry === 'd' ? 1.22 : 1);
}
const AU = {
  kolor: k => { kolR = kolR === k ? '' : k; rys(); }, dajKolor: (k, i) => { P.ust.kol[k] = PALETA[i]; kolR = ''; zapU(); }, kolOrg: () => { P.ust.kol = { ...KOLORY }; P.ust.tlo = 'granat'; zapU(); dym('Kolory jak w Organizerze'); },
  ustaw: async (k, v) => {
    if (k === 'wej' && v === 'palec' && !P.palec) { if (!await Palec.umie()) return dym('Ten telefon albo przeglądarka nie podaje odcisku. Zostaje PIN.', 1); try { await Palec.wlacz(); dym('Odcisk włączony'); } catch (e) { return dym('Nie udało się włączyć odcisku', 1); } }
    P.ust[k] = /^\d+$/.test(v) ? +v : v; zapU();
  },
  wyslijTeraz: async () => { dym('Sprawdzam…'); const x = await Siec.wyslij(); dym(x ? 'Połączone, wszystko wysłane' : Siec.blad() === 'klucz' ? 'Telefon jest odłączony' : 'Nie ma połączenia', !x); },
  testWl: () => { P.test = 1; if (!P.stan[1]) P.stan[1] = P.stan[0]; P.zm = { t: 1 }; Pamiec.zapisz(); Siec.wyslij(); idz('dom'); dym('Tryb testowy włączony'); }, testWyl: () => { S.war = 'test'; rys(); },
  testKoniec: usun => { // zaznaczone wpisy były naprawdę: zapisują się jeszcze raz jako prawdziwe
    const pr = [...document.querySelectorAll('[data-pr]:checked')].map(c => P.wpisy.find(w => w.id === c.dataset.pr)); P.test = 0; P.zm = { t: 0, usun: +usun }; for (const { id, t, wys, wci, ...w } of pr) dodajWpis(w); if (+usun) { P.wpisy = P.wpisy.filter(w => !w.t); delete P.stan[1]; }
    Pamiec.zapisz(); Siec.wyslij(); idz('dom'); dym(+usun ? 'Dane testowe usunięte, jest jak było' : 'Test wyłączony, dane schowane');
  }
};
const zapU = () => { wyglad(); Pamiec.zapisz(); rys(); };
const warTest = () => { const l = P.wpisy.filter(w => w.t && w.typ !== 'zwieksz'); return `<h2 class="ty">Usunąć dane testowe?</h2><p>Znikną z telefonu, z Dysku i z laptopa. Wróci to, co było przed testem.</p>${l.length ? `<p class="et">Coś było naprawdę? Zaznacz, a zostanie:</p><div class="lis">${l.map(w => `<label class="tak"><input type="checkbox" data-pr="${w.id}"><span>${esc(opisW(w))}</span></label>`).join('')}</div>` : ''}<div class="sto"><button class="gl" data-a="testKoniec:1">Usuń dane testowe</button><button data-a="testKoniec:0">Zostaw schowane</button><button data-a="zamknij">Testuję dalej</button></div>`; };
