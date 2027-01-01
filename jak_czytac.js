// JAK CZYTAĆ DUŻĄ KWOTĘ: trzy rozwijane wyjaśnienia pod „?”. Ten sam plik jest na laptopie i w telefonie, zmieniaj w obu naraz. [nazwa, treść], kwoty zmyślone
const JAK_TYT = 'Jak czytać dużą kwotę', JAK = [
  ['Co jest już odjęte', `<p>W dużej kwocie „możesz wydać” od 1. dnia odjęte są wszystkie koszty z terminem w tym miesiącu, także niezapłacone:</p>
<ul><li>stałe rachunki, domowe i firmowe, z dniem płatności i bez</li><li>raty kredytów i terminy, które wypadają w tym miesiącu</li><li>ZUS, PPE i VAT za poprzedni miesiąc</li><li>cała kwota „na życie”, nawet jeszcze niewydana</li></ul>
<p>Gdy odhaczysz rachunek jako „zapłacone”, duża kwota się nie zmieni. Zmniejszy się stan konta i o tyle samo „Jeszcze do zapłaty”.</p>
<p><b>Nieodjęte:</b> podatki i ZUS za ten miesiąc, bo płacisz je w następnym (te odejmuje dopiero „Bezpiecznie”), oraz terminy z następnych miesięcy.</p>
<p>Telefon pokazuje liczby z ostatniego połączenia z laptopem. Gdy czegoś brakuje, otwórz budżet na laptopie.</p>`],
  ['Kiedy jest zielone', `<p>Zielone jest wtedy, gdy Twoich własnych pieniędzy, bez debetu, starcza na wszystko, co jeszcze zostało do zapłaty w tym miesiącu. Liczą się oba konta razem, prywatne i firmowe, chyba że firmowe masz w „Dolicz” na OFF. Samo wyjście z debetu nie wystarczy.</p>
<p><b>Przykład:</b> do zapłaty zostało 4000 zł, debet masz 5000 zł.</p>
<p class="jk jz"><b>Zielone:</b> masz swoich 4500 zł. Po opłatach zostaje 500 zł swoich.</p>
<p class="jk jp"><b>Pomarańczowe:</b> masz swoich 3000 zł. Konto jest na plusie, ale 1000 zł na opłaty pójdzie z debetu.</p>
<p class="jk jc"><b>Czerwone:</b> jesteś 2000 zł w debecie. Zostało z niego 3000 zł, więc do opłat brakuje 1000 zł.</p>
<p>Na początku miesiąca zielone będzie rzadziej, bo od razu odjęte są koszty całego miesiąca. Z każdą zapłaconą fakturą jest do niego bliżej.</p>
<p>Włączenie w „Dolicz” portfela, odłożonej gotówki albo faktur, które jeszcze wejdą, nie da zielonego. Może tylko zmienić czerwone na pomarańczowe.</p>`],
  ['Co znaczy zielone na koniec miesiąca', `<p>Miesiąc jest opłacony i nie jesteś w debecie, więc raczej był na plus. Są dwa „ale”:</p>
<ul><li><b>Liczy się też to, co zostało z poprzedniego miesiąca.</b> Zaczynasz z 3000 zł swoich, kończysz z 500 zł: jest zielone, choć wydałeś o 2500 zł więcej, niż wpłynęło. Podobnie, gdy dołożysz na konto z oszczędności.</li><li><b>Podatki i ZUS za ten miesiąc zapłacisz dopiero w następnym.</b> Zielona ramka ich nie odejmuje.</li></ul>
<p><b>Na koniec miesiąca patrz na „Bezpiecznie”.</b> Jeśli tam też jest plus, masz już odłożone na podatki i ZUS. Jeśli ten plus jest większy niż miesiąc wcześniej, miesiąc naprawdę był na plus, o ile nie dokładałeś z oszczędności. Porównuj przy tych samych ustawieniach „Dolicz”.</p>`]
];
