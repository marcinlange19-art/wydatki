// INSTRUKCJA i SZUKANIE w Ustawieniach. Zmieniasz działanie aplikacji? Popraw też opis tutaj. Temat: [znak, nazwa, treść]
const INSTR = [
  ['glowny', 'Główny ekran', '<p><b>Kwoty</b> są w jednej ramce. Widać w niej tylko to, co włączysz w „Widok i kolory”.</p><p><b>Na życie</b> to część pieniędzy z konta prywatnego, a nie osobna kwota, dlatego stoi jako mały napis pod tym kontem.</p><p><b>Ostatnie dane z budżetu:</b> dzień i godzina, z której są kwoty z laptopa. Wydatki wpisane potem w telefonie są już odjęte. Gdy dane mają więcej niż 3 dni, napis robi się żółty. Otwórz wtedy budżet na laptopie.</p><p><b>Zielony pasek na górze:</b> telefon jest połączony i wszystko wysłane.</p>'],
  ['wydatek', 'Dodaj wydatek', '<p>Wpisz kwotę i stuknij, na co. Od razu się zapisuje, z dzisiejszą datą. Na start jest „Kartą”, gotówkę przełączasz przed zapisem. Uwaga jest pod „Więcej”.</p><p><b>Firmowy:</b> „Paliwo” zapisuje połowę VAT-u. Przy „Inne” wybierasz: cały, połowa albo nic.</p><p><b>Gdy zabraknie na życie,</b> aplikacja zapyta, czy wpisać wydatek jako dodatkowy, czy zwiększyć kwotę na życie.</p>'],
  ['gotowka', 'Gotówka', '<p><b>Wypłata z bankomatu</b> przenosi pieniądze z konta prywatnego do portfela, a <b>wpłata na konto</b> z portfela na konto. To nie są wydatki.</p><p><b>„Brakuje wypłaty z bankomatu?”</b> pokazuje się, gdy gotówka jest na minusie. Zwykle znaczy to, że wypłata nie została wpisana.</p>'],
  ['popraw', 'Poprawianie i cofanie', '<p>Po zapisie przez 6 sekund widać „Cofnij”. Później wejdź w Ustawienia, „Ostatnie wpisy”, i stuknij wpis, żeby go zmienić albo usunąć.</p><p><b>Cofanie w telefonie</b> najpierw zwija rozwinięty kafel, potem wraca o jeden ekran. Na głównym ekranie drugie cofnięcie zamyka aplikację.</p>'],
  ['podglad', 'Podgląd budżetu', '<p>To ramka z zakładki „Miesiąc” na laptopie. Stuknięcie w kafel zwija go albo rozwija. Rozwinięty ma jaśniejszy pasek z nazwą.</p><p><b>Kolor dużej kwoty:</b> zielony: na koszty starcza bez debetu i bez doliczania. Pomarańczowy: możesz wydać, ale tylko z tego, co jest w napisie nad kwotą. Czerwony z minusem: tyle brakuje.</p><p><b>Dolicz</b> na dole dodaje do dużej liczby gotówkę, odłożone, limit karty albo „Faktury, które jeszcze wejdą”: wystawione, niezapłacone, z terminem od dziś do ostatniego na liście. Po terminie się nie liczą. Gotówka i odłożone zmieniają też „Bezpiecznie”, a po włączeniu faktur pod spodem widać, ile będzie, gdy wpłyną. Działa tylko na telefonie, na laptopie nic nie zmienia.</p><p><b>Cofnięcie</b> najpierw zwija kafle, a drugie zamyka podgląd. Przy następnym otwarciu kafle są takie, jak je zostawiłeś stuknięciem.</p>'],
  ['trzymanie', 'Przytrzymanie palca', '<p>Działa tak samo na głównym ekranie i w podglądzie budżetu. Przytrzymaj pół sekundy.</p><p><b>Kwoty widoczne:</b> przytrzymany kafel otwiera „Widok”, gdzie włączasz i wyłączasz to, co ma być widać.</p><p><b>Kwoty ukryte:</b> przytrzymanie w dowolnym miejscu poza guzikami pokazuje kwoty, dopóki nie puścisz. Gdy trzymasz kafel i przesuniesz palec, kafel zmieni miejsce.</p>'],
  ['widok', 'Widok i kolory', '<p><b>Pokaż kwoty:</b> ON znaczy, że kwoty widać, OFF, że są rozmazane. Osobno dla głównego ekranu i podglądu budżetu.</p><p><b>Co widać:</b> ON/OFF przy każdej pozycji. Przytrzymaj pozycję i przesuń, żeby zmienić kolejność.</p><p><b>Wygląd kwot i kolory</b> wybierasz niżej. Zmiany widać od razu i zostają po nowej wersji.</p>'],
  ['polaczenie', 'Brak zasięgu i połączenie', '<p>Bez zasięgu wpisujesz normalnie. Wydatki czekają w telefonie i wysyłają się same.</p><p><b>„Dysk nie działa”</b> znaczy, że internet jest, a nie odpowiada Dysk Google. Aplikacja próbuje dalej sama.</p><p><b>Nowy telefon:</b> najpierw w „Połączenie” sprawdź, czy nic nie czeka na wysłanie. Potem na laptopie pokaż kod dla telefonu i zeskanuj go.</p>'],
  ['pin', 'PIN i odcisk', '<p>Wchodzisz odciskiem albo PIN-em. Po 5 złych próbach trzeba poczekać. W „Wejście i PIN” zmienisz PIN i ustawisz, po ilu minutach aplikacja się blokuje.</p><p>Zmiana PIN-u na laptopie nie zmienia go w telefonie.</p>'],
  ['test', 'Tryb testowy', '<p>Służy do prób razem z laptopem. Prawdziwe kwoty stoją w miejscu. Przy wyłączaniu wybierasz, czy usunąć dane testowe, i możesz zostawić wpisy, które były naprawdę.</p>'],
  ['wersja', 'Nowa wersja', '<p>Wchodzi sama przy otwarciu aplikacji z zasięgiem. Bez zasięgu albo przy słabym otwiera się dotychczasowa. Numer jest na górze głównego ekranu.</p>']
];
let insR = '', szQ = '', szG = ''; // otwarty temat, szukane słowa, otwarta grupa podpowiedzi
const rozk = (a, t, otw, tr) => `<div class="rzw ${otw ? 'otw' : ''}">${b(a, `<span>${otw ? '▾' : '▸'} ${t}</span>`, 'rzt', `aria-expanded="${!!otw}"`)}${otw ? `<div class="rzs">${tr()}</div>` : ''}</div>`; // rozwijany kafel: jaśniejszy pasek z nazwą, treść pod spodem na ciemnym
E.ins = () => nagl('Instrukcja') + INSTR.map(([k, n, t]) => rozk('insR:' + k, n, insR === k, () => t)).join('');

// gdzie co jest: [cel, nazwa, ekran, dodatkowe słowa]
const W_KOL = 'Widok i kolory', SPIS = () => [
  ['ost', 'Ostatnie wpisy', '', 'popraw zmień usuń cofnij ostatni wydatek lista historia'], ['wyg', 'Pokaż kwoty', W_KOL, 'ukryj kwoty ukryte rozmazane cyfry główny ekran podgląd budżetu ON OFF'],
  ['wyg:dom', 'Co widać na głównym ekranie', W_KOL, 'widok ON OFF kolejność przesuń ' + widok().map(q => q.n).join(' ')], ['wyg:pod', 'Co widać w podglądzie budżetu', W_KOL, 'widok ON OFF kolejność przesuń ' + Object.values(NAZ_P).join(' ')],
  ['wyg:wz', 'Wygląd kwot', W_KOL, 'lista linijka paski kółka duże cyfry wielkość normalne'], ['wyg:kol', 'Kolory', W_KOL, 'kolor tło granat czarne przywróć zwykłe kolory ' + Object.values(KN()).join(' ')],
  ['wej', 'Wejście i PIN', '', 'odcisk palca zmień PIN zablokuj teraz blokada po ilu minutach'], ['prz', 'Przyciski i ostrzeżenia', '', 'nazwy przycisków wydatków prywatnych na życie pomarańczowe procent ostrzeżenie ' + P.ust.nazwy.join(' ')],
  ['tst', 'Tryb testowy', '', 'próby test dane testowe'], ['pol', 'Połączenie', '', 'wyślij i sprawdź teraz dysk internet zasięg laptop nowy telefon']
];
const zwS = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ł/g, 'l').replace(/\s+/g, ' ').trim(), rdz = s => s.length > 6 ? s.slice(0, -2) : s.length > 4 ? s.slice(0, -1) : s; // „faktura” znajdzie też „fakturę”
function trafienia() { // najpierw te, które pasują nazwą
  const sl = zwS(szQ).split(' ').filter(Boolean).map(rdz), ma = t => { t = zwS(t); return sl.every(s => t.includes(s)); }, szu = l => [...l.filter(x => ma(x.n)), ...l.filter(x => !ma(x.n) && ma([x.n, x.o, x.t].join(' ')))];
  return { ins: szu(INSTR.map(([k, n, t]) => ({ c: 'ins:' + k, n, o: '', t: t.replace(/<[^>]*>/g, ' ') }))), ust: szu(SPIS().map(([c, n, o, t]) => ({ c, n, o, t }))) };
}
function wynS() {
  if (zwS(szQ).length < 2) return ''; const w = trafienia(); if (!w.ins.length && !w.ust.length) return '<p class="st"><small>Nic nie znalazłem.</small></p>';
  return [['ins', 'W instrukcji'], ['ust', 'W ustawieniach']].map(([k, n]) => w[k].length ? rozk('szG:' + k, `${n} (${w[k].length})`, szG === k, () => w[k].map(x => b('szI:' + x.c, `<span>${esc(x.n)}${x.o ? `<small>${esc(x.o)}</small>` : ''}</span><span>›</span>`, 'traf')).join('')) : `<div class="rzw"><p class="rzt pu">${n} (0)</p></div>`).join('');
}
const poleS = () => `<input class="pole" type="search" id="szuk" placeholder="Szukaj" aria-label="Szukaj w ustawieniach i w instrukcji" autocomplete="off" enterkeyhint="search" value="${esc(szQ)}"><div id="szukW">${wynS()}</div>`;
function piszS(v) { szQ = v; if (zwS(v).length < 2) szG = ''; $('szukW').innerHTML = wynS(); hist(); }
Object.assign(AU, {
  insR: k => { insR = insR === k ? '' : k; rys(); pokR(); }, szG: k => { szG = szG === k ? '' : k; rys(); },
  szI: (ek, co = '') => { AU.idz(ek); if (!co) return; if (ek === 'ins') insR = co; else rozU = co; rys(); pokR(); }
});
const pokR = () => { const x = document.querySelector('#app .rzw.otw'); if (x) x.scrollIntoView({ block: 'nearest' }); if (x && x.getBoundingClientRect().top < 0) x.scrollIntoView({ block: 'start' }); }; // otwarty kafel ma być widoczny od paska z nazwą
