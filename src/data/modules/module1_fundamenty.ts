import { Module } from '../../types';

export const MODULE_1: Module = {
  id: 1,
  title: 'Start i Narzędzia Programisty — Internet, VS Code i Terminal',
  category: 'Podstawy',
  description: 'Krótkie, praktyczne wprowadzenie przed pierwszą lekcją HTML: zrozumiesz jak przeglądarka rozmawia z serwerem (HTTP/DNS), skonfigurujesz edytor VS Code, opanujesz podstawy Terminala i Narzędzi Deweloperskich (F12).',
  badgeName: 'Pionier Terminala',
  badgeIcon: 'Terminal',
  durationHours: 16,
  totalXp: 480,
  prerequisites: ['Brak — zaczynamy całkowicie od zera!'],
  topics: [
    'Jak działa internet: przeglądarka (Klient), serwer, DNS i kody HTTP (200, 404)',
    'Jak komputer wykonuje kod: myślenie algorytmiczne i zmienne w pamięci',
    'Konfiguracja środowiska: VS Code, skróty klawiszowe i Prettier',
    'Terminal od podstaw: tworzenie folderów i nawigacja po plikach',
    'Narzędzia przeglądarki (DevTools F12) oraz pliki konfiguracyjne .env',
  ],
  projectBrief: 'Konfiguracja bezpiecznego środowiska programistycznego i przygotowanie warsztatu przed pisaniem HTML.',
  lessons: [
    {
      id: 'fund-1',
      moduleId: 1,
      moduleTitle: 'Fundamenty programowania',
      title: 'Architektura Internetu: Klient, Serwer i Protokół HTTP',
      slug: 'architektura-internetu-http',
      durationMinutes: 25,
      xpReward: 50,
      order: 1,
      summary: 'Dowiedz się od absolutnych podstaw, co dzieje się po wpisaniu adresu strony w przeglądarce, czym różni się Klient od Serwera i czym są kody 200 oraz 404.',
      objectives: [
        'Zrozumieć prosty podział ról: Przeglądarka (Klient) pyta, a Serwer odpowiada',
        'Rozumieć najważniejsze kody odpowiedzi: 200 (OK — strona działa) oraz 404 (Nie znaleziono)',
        'Stworzyć swój pierwszy nagłówek <h1> i akapit <p> w edytorze kodu',
      ],
      prerequisites: ['Brak — zaczynamy zupełnie od zera!'],
      theoryMarkdown: `Zanim napiszesz pierwszą linijkę kodu, zobaczmy jak działa każda strona internetowa. Nie musisz znać żadnych trudnych pojęć — cały internet opiera się na prostej rozmowie dwóch programów.

**1. Dwóch bohaterów internetu: Klient i Serwer (Program vs Komputer-Host)**
- **Klient (Twoja przeglądarka):** To program, którego teraz używasz (np. Chrome, Firefox, Safari). Jego zadaniem jest wysłanie żądania oraz wyświetlenie tekstu, przycisków i obrazków na Twoim ekranie.
- **Serwer (Program vs Maszyna):** Słowo „serwer” ma dwa znaczenia, które warto od początku rozróżniać:
  1. **Host (maszyna fizyczna lub wirtualna w chmurze):** Komputer podłączony do sieci.
  2. **Proces serwera HTTP (program, np. Node.js, Nginx, Vite):** Program nasłuchujący na określonym porcie (np. \`:3000\`). Co ważne, **serwer wcale nie musi stać w odległym centrum danych** — podczas nauki uruchamiasz program serwera na swoim własnym komputerze pod adresem **\`http://localhost:3000\`** (\`127.0.0.1\`), gdzie Twoja przeglądarka i Twój lokalny serwer rozmawiają ze sobą w obrębie jednej maszyny!

**2. Co dzieje się krok po kroku, gdy wpisujesz adres strony?**
1. **Książka telefoniczna internetu (DNS):** Ludzie łatwo zapamiętują nazwy takie jak \`fsda.tech\`, ale komputery porozumiewają się za pomocą adresów IP (np. \`142.250.180.206\`, a dla \`localhost\` jest to \`127.0.0.1\`). System **DNS** automatycznie tłumaczy nazwę domeny na adres IP.
2. **Wysłanie prośby (Request HTTP):** Twoja przeglądarka wysyła do serwera krótką wiadomość: \`GET /kursy\` — czyli *„Poproszę o przesłanie listy kursów”*.
3. **Odpowiedź z sieci vs odpowiedź z pamięci podręcznej (Cache) w panelu DevTools (F12 -> Network):**
Gdy otworzysz zakładkę **Network** w narzędziach deweloperskich (\`F12\`) i odświeżysz stronę, zobaczysz w tabeli cztery kluczowe kolumny (**Name/URL**, **Status**, **Type / Content-Type** oraz **Size / Source**):
- **\`200 OK\` (pobrano z sieci):** Serwer przetworzył żądanie i odesłał świeżą zawartość (w kolumnie Size zobaczysz rozmiar w KB, a w nagłówku np. \`Content-Type: text/html; charset=UTF-8\` lub \`application/json\`).
- **\`304 Not Modified\` lub \`200 OK (from disk cache / memory cache)\`:** Przy zwykłym odświeżeniu (\`F5\`) przeglądarka często nie pobiera pliku od nowa, lecz wczytuje go z lokalnej pamięci podręcznej (*Cache*), oszczędzając transfer! Aby wymusić prawdziwe pobranie z serwera ze statusem \`200 OK\` z sieci, zaznacz w DevTools opcję **Disable cache** (lub użyj \`Ctrl+Shift+R\`).
- **\`404 Not Found\`** — Pod tym adresem URL zasób nie istnieje.
- **\`500 Internal Server Error\`** — Program serwera napotkał błąd po swojej stronie.`,
      codeExamples: [
        {
          title: 'Inspekcja żądania do localhost:3000 w DevTools Network (Sieć vs Cache)',
          language: 'bash',
          code: `# 1. Przeglądarka pyta lokalny proces serwera (Request URL: http://localhost:3000/kurs-od-podstaw):
GET /kurs-od-podstaw HTTP/1.1
Host: localhost:3000

# 2. Odpowiedź serwera z sieci (przy zaznaczonym "Disable cache"):
HTTP/1.1 200 OK
Content-Type: text/html; charset=UTF-8
Cache-Control: max-age=3600

<h1>Witaj w Akademii</h1>
<p>Źródło: Sieć (localhost:3000) | Status: 200 OK | Content-Type: text/html</p>

# 3. Kolejne odświeżenie bez "Disable cache":
# Status: 304 Not Modified (lub 200 OK z "(disk cache)" / "(memory cache)")`,
          explanation: 'W panelu DevTools -> Network zawsze sprawdzaj nie tylko kod statusu (200 vs 304), ale też kolumnę Size (rozmiar z sieci vs memory/disk cache) oraz nagłówek Content-Type.',
        },
      ],
      stepByStepGuide: [
        { step: 1, title: 'Otwórz DevTools (F12) -> Network', description: 'Wciśnij F12, przejdź do zakładki Network (Sieć) i zwróć uwagę na przełącznik "Disable cache".' },
        { step: 2, title: 'Porównaj odpowiedź z cache i z sieci', description: 'Odśwież stronę normalnie (zobaczysz 304 lub disk/memory cache), a następnie zaznacz "Disable cache" i odśwież ponownie, aby uzyskać świeże 200 OK z sieci.' },
        { step: 3, title: 'Odczytaj 4 parametry żądania', description: 'Kliknij pierwszy wiersz dokumentu i wskaż: Request URL, Status Code, źródło odpowiedzi (Network vs Cache) oraz nagłówek Content-Type.' },
      ],
      interactiveExercise: {
        id: 'ex-fund-1',
        title: 'Symulacja nagłówka strony i powitania',
        instructions: 'Zdefiniuj w oknie HTML prosty nagłówek witryny z tytułem "Witaj w Akademii" wewnątrz znacznika <h1> oraz akapit <p>.',
        task: 'Dodaj znacznik <h1> z tekstem "Witaj w Akademii" oraz znacznik <p> z opisem.',
        starterCode: {
          html: '<!-- Wpisz swój kod poniżej -->\n',
          css: 'body { font-family: sans-serif; padding: 20px; }\nh1 { color: #4338ca; }',
          js: 'console.log("Strona załadowana poprawnie!");',
        },
        solutionCode: {
          html: '<h1>Witaj w Akademii</h1>\n<p>Rozpoczynam naukę programowania Full Stack od podstaw.</p>',
          css: 'body { font-family: sans-serif; padding: 20px; }\nh1 { color: #4338ca; }',
          js: 'console.log("Strona załadowana poprawnie!");',
        },
        hints: [
          'Użyj znacznika otwierającego <h1> i zamykającego </h1>.',
          'Tekst wewnątrz nagłówka musi zawierać frazę "Witaj w Akademii".',
          'Dodaj akapit <p>...</p> pod nagłówkiem.',
        ],
        rules: [
          { id: 'r1', description: 'Znacznik <h1> istnieje w kodzie HTML', ruleType: 'html_tag_exists', target: 'h1' },
          { id: 'r2', description: 'Nagłówek zawiera tekst "Witaj w Akademii"', ruleType: 'html_contains', target: 'Witaj w Akademii' },
          { id: 'r3', description: 'Znacznik akapitu <p> istnieje w kodzie', ruleType: 'html_tag_exists', target: 'p' },
        ],
      },
      independentTask: {
        title: 'Własna wizytówka w HTML',
        instructions: 'Uzupełnij kod o znacznik <h2> ze swoim imieniem i wymarzonym stanowiskiem.',
        expectedOutcome: 'Elegancka hierarchia z nagłówkiem głównym i podtytułem.',
        starterHint: 'Możesz użyć <h2>Jan Kowalski — Przyszły Full Stack Developer</h2>.',
      },
      quiz: [
        {
          id: 'q-f1-1',
          question: 'Jaki kod statusu HTTP informuje klienta, że żądany zasób nie istnieje?',
          options: ['200 OK', '404 Not Found', '500 Internal Server Error', '301 Moved Permanently'],
          correctAnswer: 1,
          explanation: 'Kod 404 oznacza, że serwer nie znalazł zasobu pod wskazanym adresem URI.',
        },
        {
          id: 'q-f1-2',
          question: 'Co robi usługa DNS w procesie komunikacji internetowej?',
          options: [
            'Szyfruje hasła użytkowników w bazie danych',
            'Tłumaczy domenę (np. google.com) na numeryczny adres IP serwera',
            'Renderuje style CSS w przeglądarce',
            'Kompiluje kod TypeScript na JavaScript',
          ],
          correctAnswer: 1,
          explanation: 'DNS zamienia czytelne dla człowieka nazwy domen na adresy IP.',
        },
      ],
      commonMistakes: [
        {
          mistake: 'Próba bezpośredniego łączenia przeglądarki z bazą SQL',
          whyItHappens: 'Niezrozumienie roli architektury trójwarstwowej (Klient -> API -> Baza).',
          howToFix: 'Przeglądarka łączy się z serwerem aplikacji przez API, a dopiero serwer rozmawia z bazą.',
          badCode: '// BŁĄD ARCHITEKTONICZNY:\nconst db = connectToPostgres("tajneHaslo123");',
          goodCode: '// PRAWIDŁOWO: Klient odpytuje endpoint REST API\nconst res = await fetch("/api/kursy");',
        },
      ],
      practicalTask: {
        title: 'Inspekcja żądań w DevTools',
        brief: 'Zbadaj zapytania sieciowe w ulubionej witrynie i przeanalizuj nagłówki odpowiedzi.',
        steps: ['Otwórz DevTools (F12) -> Network', 'Odśwież stronę', 'Kliknij w pierwsze zapytanie dokumentu'],
        deliverable: 'Praktyczne zrozumienie statusów i nagłówków HTTP.',
      },
      completionCriteria: [
        'Zrozumienie cyklu żądanie-odpowiedź HTTP',
        'Prawidłowe rozwiązanie ćwiczenia interaktywnego',
        'Wynik quizu na poziomie minimum 80%',
      ],
    },
    {
      id: 'fund-2',
      moduleId: 1,
      moduleTitle: 'Fundamenty programowania',
      title: 'Jak działa kod? Myślenie algorytmiczne, pamięć RAM i wykonanie programu',
      slug: 'jak-dziala-kod-algorytmy-pamiec',
      durationMinutes: 25,
      xpReward: 60,
      order: 2,
      summary: 'Zanim napiszesz pierwszą aplikację, zrozum jak procesor i pamięć RAM przetwarzają instrukcje, czym jest algorytm oraz czym różni się język interpretowany (JS) od kompilowanego.',
      objectives: [
        'Rozkładać złożony problem na proste, jednoznaczne kroki (myślenie algorytmiczne)',
        'Zrozumieć jak zmienne rezerwują miejsce w pamięci operacyjnej RAM',
        'Rozróżniać kompilację (C++, Rust, TypeScript) od interpretacji JIT (JavaScript V8)',
      ],
      prerequisites: ['Lekcja 1: Architektura Internetu'],
      theoryMarkdown: `Programowanie to sztuka tłumaczenia ludzkich celów biznesowych na precyzyjną listę jednoznacznych kroków, które potrafi wykonać procesor. Zanim nauczysz się dziesiątek bibliotek, warto dokładnie zrozumieć, co dzieje się pod spodem w sprzęcie i pamięci operacyjnej komputera.

**1. Czym jest algorytm i jego trzy fundamentalne klocki?**
Algorytm to skończony, powtarzalny przepis prowadzący od danych wejściowych (*Input*) do oczekiwanego wyniku (*Output*). Absolutnie każdy program — od prostego kalkulatora po silnik rekomendacji Netflixa — buduje się z zaledwie trzech struktur sterujących:
- **Sekwencji:** Wykonywanie instrukcji linijka po linijce od góry do dołu (np. pobierz dane, sprawdź hasło, zapisz sesję).
- **Warunku (Selekcji):** Rozgałęzienie decyzji za pomocą \`if / else\` (*jeśli* koszyk przekracza 200 zł -> nalicz darmową dostawę, *w przeciwnym razie* -> dolicz 15 zł).
- **Pętli (Iteracji):** Wielokrotne powtarzanie operacji dla całej kolekcji danych (np. wyświetlenie 50 produktów z listy).

**2. Jak zmienne rezerwują pamięć RAM?**
Gdy w kodzie piszesz \`const wiek = 25;\`, środowisko uruchomieniowe rezerwuje miejsce w szybkiej pamięci operacyjnej **RAM**, zapisuje tam reprezentację binarną liczby \`25\` i wiąże z nią czytelną etykietę \`wiek\`. Typy proste (liczby, krótkie flagi) trafiają na szybki **Stos (Stack)**, natomiast rozbudowane obiekty i tablice są alokowane na dynamicznej **Stercie (Heap)**, do której zmienna przechowuje jedynie adres (referencję).

**3. Kompilacja, interpretacja i silnik V8 (JIT):**
Procesor rozumie wyłącznie kod maszynowy. Języki takie jak C++ czy Rust kompiluje się z góry do pliku wykonywalnego przed wysłaniem do użytkownika. Z kolei nowoczesny JavaScript w przeglądarce Chrome i środowisku Node.js wykorzystuje silnik **V8** z kompilatorem **JIT (Just-In-Time)**: kod startuje błyskawicznie jako interpreter, a fragmenty wykonywane w pętlach tysiące razy (*hot paths*) są w locie zamieniane bezpośrednio na ultraszybki kod maszynowy.`,
      codeExamples: [
        {
          title: 'Od problemu w języku polskim do pierwszego algorytmu w JS',
          language: 'javascript',
          code: `// CEL: Sprawdź czy kursant otrzymuje certyfikat (wymagane >= 80% punktów)
const punktyKursanta = 88;
const progZaliczenia = 80;

// Krok warunkowy (Selekcja):
if (punktyKursanta >= progZaliczenia) {
  console.log("Gratulacje! Certyfikat został wygenerowany.");
} else {
  console.log("Spróbuj ponownie — brakuje jeszcze kilku punktów.");
}`,
          explanation: 'Komputer wykonuje instrukcje od góry do dołu, sprawdzając warunek logiczny w nawiasie if (...).',
        },
      ],
      stepByStepGuide: [
        { step: 1, title: 'Zdefiniuj dane wejściowe (Input)', description: 'Zapisz wartości początkowe w zmiennych (np. cena produktu, kod rabatowy).' },
        { step: 2, title: 'Zastosuj regułę przetwarzania', description: 'Przeprowadź obliczenie lub sprawdź warunek if/else.' },
        { step: 3, title: 'Zwróć wynik (Output)', description: 'Wyświetl rezultat na ekranie lub w konsoli.' },
      ],
      interactiveExercise: {
        id: 'ex-fund-algo',
        title: 'Twój pierwszy algorytm: weryfikacja wieku użytkownika',
        instructions: 'W zakładce JS zadeklaruj stałą const age = 20; oraz wypisz w console.log("Dostęp przyznany") jeśli wiek jest większy lub równy 18.',
        task: 'Zadeklaruj const age = 20 i wywołaj console.log("Dostęp przyznany").',
        starterCode: {
          html: '<h2>Symulator Algorytmu Decyzyjnego</h2>\n<p>Wynik działania programu zobaczysz w konsoli.</p>',
          css: 'body { font-family: sans-serif; padding: 20px; }',
          js: '// Napisz swój pierwszy algorytm poniżej:\n',
        },
        solutionCode: {
          html: '<h2>Symulator Algorytmu Decyzyjnego</h2>\n<p>Wynik działania programu zobaczysz w konsoli.</p>',
          css: 'body { font-family: sans-serif; padding: 20px; }',
          js: 'const age = 20;\nif (age >= 18) {\n  console.log("Dostęp przyznany");\n}',
        },
        hints: [
          'Zacznij od: const age = 20;',
          'Dodaj warunek: if (age >= 18) { ... }',
          'Wewnątrz klamry wpisz: console.log("Dostęp przyznany");',
        ],
        rules: [
          { id: 'r1', description: 'Zastosowano instrukcję warunkową if do weryfikacji progu wieku', ruleType: 'js_contains', target: 'if' },
          { id: 'r2', description: 'Zmienna age przechowuje liczbę pełnoletnią (>= 18)', ruleType: 'js_runtime_assert', target: 'typeof age === "number" && age >= 18' },
          { id: 'r3', description: 'Algorytm wypisał w konsoli komunikat "Dostęp przyznany"', ruleType: 'js_console_output', target: 'Dostęp przyznany' },
        ],
      },
      independentTask: {
        title: 'Algorytm obliczania rabatu koszyka',
        instructions: 'Rozpisz w komentarzach 4 kroki algorytmu naliczającego 15% zniżki, gdy wartość koszyka przekracza 200 zł, a następnie zapisz go w kodzie JS.',
        expectedOutcome: 'Umiejętność planowania logiki w pseudokodzie przed pisaniem właściwego kodu.',
        starterHint: 'Najpierw oblicz kwotę po rabacie: cena * 0.85.',
      },
      quiz: [
        {
          id: 'q-f-algo-1',
          question: 'Czym jest silnik V8 w przeglądarce Google Chrome oraz środowisku Node.js?',
          options: [
            'Klawiaturą mechaniczną dla programistów',
            'Silnikiem wykonującym i kompilującym JIT kod JavaScript do instrukcji procesora',
            'Arkusze stylów dla tabel HTML',
            'Rodzajem kabla sieciowego',
          ],
          correctAnswer: 1,
          explanation: 'Silnik V8 napisany w C++ odpowiada za parsowanie i błyskawiczne wykonywanie kodu JavaScript.',
        },
      ],
      commonMistakes: [
        {
          mistake: 'Zaczynanie pisania kodu bez zrozumienia problemu i rozpisania kroków',
          whyItHappens: 'Chęć natychmiastowego zobaczenia efektu na ekranie.',
          howToFix: 'Najpierw zapisz kroki po polsku w komentarzach (// Krok 1: ..., // Krok 2: ...), a dopiero potem zamień je na kod.',
          badCode: '// Chaotyczne pisanie losowych warunków bez planu',
          goodCode: '// 1. Pobierz kwotę\n// 2. Sprawdź czy > 100\n// 3. Odejmij rabat',
        },
      ],
      practicalTask: {
        title: 'Pseudokod procesu logowania',
        brief: 'Napisz w notatniku 5 kroków algorytmu logowania użytkownika z obsługą błędnego hasła i blokadą po 3 nieudanych próbach.',
        steps: ['Pobierz e-mail i hasło', 'Sprawdź czy użytkownik istnieje w bazie', 'Porównaj hash hasła', 'Zwróć token lub zwiększ licznik błędów'],
        deliverable: 'Kompletny schemat logiczny procesu autoryzacji.',
      },
      completionCriteria: [
        'Zrozumienie pojęcia algorytmu i pamięci RAM',
        'Prawidłowe wykonanie ćwiczenia w JS',
        'Wynik quizu min. 80%',
      ],
    },
    {
      id: 'fund-3',
      moduleId: 1,
      moduleTitle: 'Fundamenty programowania',
      title: 'Warsztat Developera: VS Code, skróty klawiszowe, Prettier i ESLint',
      slug: 'warsztat-vscode-prettier-eslint',
      durationMinutes: 25,
      xpReward: 50,
      order: 3,
      summary: 'Skonfiguruj profesjonalny edytor kodu Visual Studio Code. Poznaj skróty klawiszowe oszczędzające godziny pracy, automatyczne formatowanie Prettier oraz strażnika jakości ESLint.',
      objectives: [
        'Opanować najważniejsze skróty klawiszowe VS Code (Ctrl+P, Ctrl+Shift+P, Alt+Strzałki, Ctrl+D)',
        'Skonfigurować automatyczne formatowanie kodu przy zapisie (Format On Save + Prettier)',
        'Zrozumieć różnicę między formaterem wyglądu (Prettier) a analizatorem błędów logicznych (ESLint)',
      ],
      prerequisites: ['Lekcja 1 i 2'],
      theoryMarkdown: `Dobry inżynier dba o swoje narzędzia pracy tak samo jak o architekturę kodu. **Visual Studio Code (VS Code)** to lekki, rozszerzalny edytor kodu będący dziś niekwestionowanym standardem w świecie Full Stack — od pracy z Reactem i Node.js po kontenery Docker i zdalne serwery SSH.

**1. Skróty klawiszowe oszczędzające godziny pracy:**
Przełączanie ręki między klawiaturą a myszką przy każdym pliku wybija z rytmu. Opanuj pięć podstawowych skrótów:
- **\`Ctrl + P\` (Mac: \`Cmd + P\`):** Błyskawiczne przechodzenie do dowolnego pliku w projekcie po fragmentach nazwy (np. wpisujesz \`navbar\` i naciskasz Enter).
- **\`Ctrl + Shift + P\` (Mac: \`Cmd + Shift + P\`):** Paleta poleceń (*Command Palette*) — uruchamiasz z niej restart TypeScriptu, formatowanie dokumentu czy komendy Gita.
- **\`Ctrl + D\`:** Wielokursorowe zaznaczanie kolejnych wystąpień tej samej nazwy zmiennej lub klasy CSS i edycja wszystkich miejsc naraz.
- **\`Alt + Strzałka Góra/Dół\`:** Płynne przesuwanie całych wierszy lub zaznaczonego bloku kodu bez wycinania i wklejania.
- **\`Ctrl + ~\` (tylda):** Natychmiastowe otwieranie i ukrywanie wbudowanego terminala.

**2. Duet jakości: Prettier + ESLint (Styl vs Poprawność):**
Początkujący często mylą te dwa narzędzia, choć pełnią zupełnie inne role:
- **Prettier (Formater):** Odpowiada wyłącznie za estetykę zapisu — spójne wcięcia, cudzysłowy, średniki i łamanie zbyt długich linii. Gdy włączysz opcję **Format On Save**, po każdym naciśnięciu \`Ctrl + S\` cały plik układa się w ułamku sekundy, kończąc jałowe dyskusje o spacjach na Code Review.
- **ESLint (Linter):** Analizuje drzewo składniowe kodu w poszukiwaniu realnych błędów i ryzykownych wzorców — ostrzega przed nieużywanymi zmiennymi, brakującymi importami, nieskończonymi pętlami efektów w React czy niebezpiecznym typem \`any\`.

**3. Konfiguracja zespołowa w repozytorium:**
Współdzielone pliki \`.prettierrc\`, \`eslint.config.js\` oraz folder \`.vscode/settings.json\` sprawiają, że każdy nowy programista otwierający projekt ma identyczne zasady formatowania od pierwszej minuty.`,
      codeExamples: [
        {
          title: 'Przykładowy plik konfiguracyjny .prettierrc w projekcie',
          language: 'json',
          code: `{
  "semi": true,
  "singleQuote": true,
  "tabWidth": 2,
  "trailingComma": "es5",
  "printWidth": 100
}`,
          explanation: 'Plik .prettierrc w głównym katalogu gwarantuje, że każdy programista w zespole formatuje kod identycznie.',
        },
      ],
      stepByStepGuide: [
        { step: 1, title: 'Zainstaluj rozszerzenia ESLint i Prettier', description: 'Otwórz zakładkę Extensions (Ctrl+Shift+X) w VS Code.' },
        { step: 2, title: 'Włącz Format On Save', description: 'W ustawieniach VS Code zaznacz Editor: Format On Save.' },
        { step: 3, title: 'Przetestuj wielokursor (Ctrl+D)', description: 'Zaznacz nazwę zmiennej i naciśnij Ctrl+D trzykrotnie, aby zmienić ją w 3 miejscach naraz.' },
      ],
      interactiveExercise: {
        id: 'ex-fund-vscode',
        title: 'Karta skrótów klawiszowych IDE',
        instructions: 'Zbuduj w HTML ściągawkę skrótów klawiszowych: użyj znacznika <kbd> dla skrótu "Ctrl + P" oraz drugiego znacznika <kbd> dla "Ctrl + Shift + P" wewnątrz kontenera z klasą shortcuts.',
        task: 'Utwórz kontener .shortcuts ze znacznikami <kbd>Ctrl + P</kbd> oraz <kbd>Ctrl + Shift + P</kbd>.',
        starterCode: {
          html: '<!-- Zbuduj ściągawkę ze znacznikami <kbd> -->\n',
          css: '.shortcuts { background: #1e293b; color: #f8fafc; padding: 16px; border-radius: 10px; font-family: sans-serif; }\nkbd { background: #334155; border: 1px solid #475569; border-radius: 4px; padding: 2px 6px; font-family: monospace; color: #38bdf8; }',
          js: 'console.log("Ściągawka VS Code gotowa!");',
        },
        solutionCode: {
          html: '<div class="shortcuts">\n  <p><kbd>Ctrl + P</kbd> — Szybkie szukanie pliku</p>\n  <p><kbd>Ctrl + Shift + P</kbd> — Paleta poleceń</p>\n</div>',
          css: '.shortcuts { background: #1e293b; color: #f8fafc; padding: 16px; border-radius: 10px; font-family: sans-serif; }\nkbd { background: #334155; border: 1px solid #475569; border-radius: 4px; padding: 2px 6px; font-family: monospace; color: #38bdf8; }',
          js: 'console.log("Ściągawka VS Code gotowa!");',
        },
        hints: [
          'Użyj <div class="shortcuts"> jako kontenera.',
          'Semantyczny tag HTML dla klawiszy klawiatury to <kbd>.',
          'Wpisz <kbd>Ctrl + P</kbd> oraz <kbd>Ctrl + Shift + P</kbd>.',
        ],
        rules: [
          { id: 'r1', description: 'Znacznik semantyczny <kbd> użyty w kodzie', ruleType: 'html_tag_exists', target: 'kbd' },
          { id: 'r2', description: 'Skrót Ctrl + P obecny', ruleType: 'html_contains', target: 'Ctrl + P' },
          { id: 'r3', description: 'Klasa shortcuts obecna', ruleType: 'html_contains', target: 'shortcuts' },
        ],
      },
      independentTask: {
        title: 'Paleta poleceń w naszej Akademii',
        instructions: 'Naciśnij teraz na klawiaturze Ctrl + K (lub Cmd + K), aby otworzyć wbudowaną w naszą Akademię Paletę Poleceń wzorowaną na VS Code!',
        expectedOutcome: 'Natychmiastowe wyszukiwanie dowolnej lekcji i symulatora bez użycia myszy.',
        starterHint: 'Skrót Ctrl+K działa z każdego miejsca w aplikacji.',
      },
      quiz: [
        {
          id: 'q-f-vsc-1',
          question: 'Czym różni się zadanie narzędzia Prettier od narzędzia ESLint?',
          options: [
            'Prettier formatuje styl i wcięcia kodu, a ESLint wykrywa błędy składniowe i potencjalne usterki logiczne',
            'Prettier służy do baz danych, a ESLint do grafiki 3D',
            'Nie ma żadnej różnicy',
            'ESLint działa tylko na systemie macOS',
          ],
          correctAnswer: 0,
          explanation: 'Prettier dba o estetykę i spójne formatowanie, natomiast ESLint chroni przed błędami w kodzie.',
        },
      ],
      commonMistakes: [
        {
          mistake: 'Ręczne wyrównywanie wcięć spacjami w każdym pliku',
          whyItHappens: 'Brak skonfigurowanego formatera Prettier z opcją Format On Save.',
          howToFix: 'Pozwól automatowi formatować kod przy każdym zapisie pliku (Ctrl+S). Oszczędzisz dziesiątki godzin.',
          badCode: 'function test(){const a=1;return a;} // Nieczytelny, zbity kod',
          goodCode: 'function test() {\n  const a = 1;\n  return a;\n}',
        },
      ],
      practicalTask: {
        title: 'Konfiguracja własnego pliku .prettierrc',
        brief: 'Stwórz w głównym katalogu projektu plik .prettierrc i przetestuj automatyczne formatowanie przy zapisie.',
        steps: ['Utwórz plik .prettierrc', 'Wklej konfigurację JSON', 'Zapisz plik skrótem Ctrl+S'],
        deliverable: 'Automatycznie sformatowany kod zgodny ze standardem zespołowym.',
      },
      completionCriteria: [
        'Poznanie skrótów VS Code i znacznika <kbd>',
        'Zrozumienie roli Prettier i ESLint',
        'Zaliczenie quizu min. 80%',
      ],
    },
    {
      id: 'fund-4',
      moduleId: 1,
      moduleTitle: 'Fundamenty programowania',
      title: 'Terminal, wiersz poleceń i zarządzanie systemem plików',
      slug: 'terminal-bash-system-plikow',
      durationMinutes: 30,
      xpReward: 60,
      order: 4,
      summary: 'Opanuj terminal — podstawowe narzędzie każdego profesjonalnego developera. Naucz się poruszać po katalogach, tworzyć i edytować pliki oraz instalować pakiety.',
      objectives: [
        'Zrozumieć strukturę drzewa katalogów w systemach Linux i macOS',
        'Opanować kluczowe polecenia: pwd, ls, cd, mkdir, touch, rm, cat',
        'Poznać potoki, łączenie komend operatorem && i strukturę katalogów projektu',
      ],
      prerequisites: ['Lekcja 1-3 z modułu Fundamenty'],
      theoryMarkdown: `**Terminal (wiersz poleceń)** to tekstowy interfejs komunikacji z powłoką systemu operacyjnego. Na systemach Linux i macOS domyślną powłoką jest **Bash / Zsh**, natomiast na systemie Windows w VS Code domyślnie otwiera się **PowerShell** (lub Git Bash / WSL). Dobry programista potrafi wykonać te same operacje w obu środowiskach bez błędu!

**1. Równoległa ściągawka poleceń: Bash / Zsh (Linux, macOS, Git Bash) vs Windows PowerShell:**
- **Sprawdzenie bieżącego folderu:**
  - Bash / Zsh: **\`pwd\`** (*Print Working Directory*)
  - PowerShell: **\`Get-Location\`** (alias \`pwd\` również działa w PowerShellu)
- **Wylistowanie plików (w tym ukrytych plików np. \`.env\`):**
  - Bash / Zsh: **\`ls -la\`**
  - PowerShell: **\`Get-ChildItem -Force\`** (lub krótko \`ls -Force\`)
- **Zmiana katalogu:**
  - Bash / Zsh oraz PowerShell: **\`cd ścieżka\`**, a **\`cd ..\`** cofa o jeden poziom wyżej.
- **Tworzenie folderów:**
  - Bash / Zsh: **\`mkdir -p src/components\`**
  - PowerShell: **\`New-Item -ItemType Directory -Path "src/components" -Force\`** (lub \`mkdir src/components\`)
- **Tworzenie nowego pustego pliku (Uwaga: w PowerShellu nie ma domyślnie komendy \`touch\`!):**
  - Bash / Zsh: **\`touch index.html\`**
  - PowerShell: **\`New-Item -ItemType File -Path "index.html"\`**
- **Podgląd zawartości pliku:**
  - Bash / Zsh: **\`cat package.json\`**
  - PowerShell: **\`Get-Content package.json\`** (alias \`cat package.json\`)

**2. Kiedy zadziała \`npm run dev\`? (Weryfikacja katalogu i pliku \`package.json\`):**
Początkujący często wpisują \`npm run dev\` w nowo utworzonym, pustym folderze i widzą błąd \`ENOENT: Could not read package.json\`. Polecenie \`npm run <skrypt>\` wymaga, aby w bieżącym katalogu znajdował się plik **\`package.json\`** ze zdefiniowaną sekcją \`"scripts": { "dev": "..." }\`. Zanim uruchomisz serwer deweloperski:
1. Sprawdź ścieżkę (\`pwd\` / \`Get-Location\`),
2. Upewnij się, że widzisz na liście plik \`package.json\` (\`ls\` / \`Get-ChildItem\`),
3. Zainstaluj zależności (\`npm install\`), i dopiero wtedy uruchom \`npm run dev\`.`,
      codeExamples: [
        {
          title: 'Tworzenie projektu krok po kroku: ścieżka Bash/Zsh oraz ścieżka Windows PowerShell',
          language: 'bash',
          code: `# === ŚCIEŻKA A: Bash / Zsh (macOS, Linux, Git Bash, WSL) ===
pwd
mkdir -p my-fullstack-app/src && cd my-fullstack-app
npm init -y
touch src/index.js .env .gitignore
ls -la

# === ŚCIEŻKA B: Windows PowerShell (domyślny terminal Windows) ===
Get-Location
New-Item -ItemType Directory -Path "my-fullstack-app/src" -Force
Set-Location my-fullstack-app
npm init -y
New-Item -ItemType File -Path "src/index.js", ".env", ".gitignore"
Get-ChildItem -Force`,
          explanation: 'Obie ścieżki prowadzą dokładnie do tego samego rezultatu: zainicjalizowanego projektu z plikiem package.json oraz plikami startowymi bez konieczności zmiany domyślnej powłoki.',
        },
      ],
      stepByStepGuide: [
        { step: 1, title: 'Sprawdź aktywną powłokę i katalog roboczy', description: 'Wpisz pwd (Bash/Zsh) lub Get-Location (PowerShell), aby potwierdzić, w którym folderze pracujesz.' },
        { step: 2, title: 'Utwórz katalog i pliki odpowiednią komendą', description: 'Użyj mkdir + touch w Bashu lub New-Item -ItemType Directory / File w PowerShellu.' },
        { step: 3, title: 'Zweryfikuj obecność package.json przed npm run', description: 'Sprawdź listę plików (ls -la / Get-ChildItem -Force) zanim wywołasz skrypty npm.' },
      ],
      interactiveExercise: {
        id: 'ex-fund-2',
        title: 'Komponent wizualny terminala',
        instructions: 'Zbuduj w HTML strukturę przypominającą okno terminala: kontener z klasą terminal, wewnątrz znacznik <code> z symulacją komendy "$ npm run dev" oraz znacznik <pre> z komunikatem "Server running on port 3000".',
        task: 'Utwórz terminal ze znacznikami code i pre.',
        starterCode: {
          html: '<!-- Zbuduj okno terminala poniżej -->\n',
          css: '.terminal { background: #0f172a; color: #38bdf8; padding: 18px; border-radius: 10px; font-family: monospace; }\ncode { color: #4ade80; display: block; margin-bottom: 8px; }\npre { color: #e2e8f0; margin: 0; }',
          js: 'console.log("Terminal symulacyjny aktywny.");',
        },
        solutionCode: {
          html: '<div class="terminal">\n  <code>$ npm run dev</code>\n  <pre>Server running on port 3000 at http://localhost:3000</pre>\n</div>',
          css: '.terminal { background: #0f172a; color: #38bdf8; padding: 18px; border-radius: 10px; font-family: monospace; }\ncode { color: #4ade80; display: block; margin-bottom: 8px; }\npre { color: #e2e8f0; margin: 0; }',
          js: 'console.log("Terminal symulacyjny aktywny.");',
        },
        hints: [
          'Użyj <div class="terminal"> jako głównego kontenera.',
          'Wstaw <code>$ npm run dev</code> wewnątrz div.',
          'Dodaj <pre>Server running on port 3000</pre>.',
        ],
        rules: [
          { id: 'r1', description: 'Kontener terminal obecny', ruleType: 'html_contains', target: 'terminal' },
          { id: 'r2', description: 'Znacznik <code> zawiera komendę npm', ruleType: 'html_contains', target: 'npm run dev' },
          { id: 'r3', description: 'Znacznik <pre> zawiera port 3000', ruleType: 'html_contains', target: '3000' },
        ],
      },
      independentTask: {
        title: 'Skrypt Bash do automatyzacji',
        instructions: 'Napisz krótki ciąg poleceń tworzący strukturę folderów src/components, src/utils, src/styles.',
        expectedOutcome: 'Umiejętność jednoczesnego tworzenia zagnieżdżonych struktur z flagą mkdir -p.',
        starterHint: 'mkdir -p src/{components,utils,styles}',
      },
      quiz: [
        {
          id: 'q-f2-1',
          question: 'Jakie polecenie w terminalu pozwala cofnąć się o jeden poziom w górę katalogu?',
          options: ['cd up', 'cd ..', 'back', 'pwd -1'],
          correctAnswer: 1,
          explanation: 'Dwie kropki ".." w ścieżce oznaczają katalog nadrzędny w systemach uniksowych.',
        },
        {
          id: 'q-f2-2',
          question: 'Do czego służy flaga -a w poleceniu ls -a?',
          options: ['Wymusza alfabetyczne sortowanie', 'Wyświetla wszystkie pliki, w tym pliki ukryte zaczynające się od kropki', 'Automatycznie usuwa puste foldery', 'Kopiuje pliki do schowka'],
          correctAnswer: 1,
          explanation: 'Flaga -a (all) sprawia, że ls pokazuje ukryte pliki takie jak .env, .git czy .gitignore.',
        },
      ],
      commonMistakes: [
        {
          mistake: 'Używanie spacji w nazwach plików i folderów projektowych',
          whyItHappens: 'Przyzwyczajenie z codziennego korzystania z systemów Windows lub macOS.',
          howToFix: 'W świecie programowania i terminala zawsze używaj myślników (kebab-case) lub podkreślników (snake_case), np. moja-aplikacja zamiast "moja aplikacja".',
          badCode: 'mkdir moj nowy projekt  # Utworzy 3 osobne foldery!',
          goodCode: 'mkdir moj-nowy-projekt  # Utworzy 1 poprawny folder',
        },
      ],
      practicalTask: {
        title: 'Stworzenie struktury w terminalu',
        brief: 'Utwórz na dysku folder i przećwicz polecenia pwd, ls, touch i rm.',
        steps: ['Wpisz mkdir test-terminal', 'Przejdź cd test-terminal', 'Utwórz plik touch main.js', 'Wylistuj ls -l'],
        deliverable: 'Płynna nawigacja po systemie plików bez użycia myszki.',
      },
      completionCriteria: [
        'Zrozumienie podstawowych komend nawigacyjnych',
        'Prawidłowe rozwiązanie ćwiczenia interaktywnego',
        'Zaliczenie quizu z wynikiem co najmniej 80%',
      ],
    },
    {
      id: 'fund-5',
      moduleId: 1,
      moduleTitle: 'Fundamenty programowania',
      title: 'Zmienne środowiskowe (.env), bezpieczeństwo sekretów i plik .gitignore',
      slug: 'terminal-unix-system-plikow-env',
      durationMinutes: 30,
      xpReward: 60,
      order: 5,
      summary: 'Dowiedz się, jak profesjonalnie przechowywać hasła do baz danych, klucze API i konfigurację serwerową w plikach .env oraz chronić je przed przypadkowym wysłaniem na GitHub.',
      objectives: [
        'Zrozumieć rolę zmiennych środowiskowych w oddzieleniu konfiguracji od kodu',
        'Zabezpieczać klucze API przed wyciekiem na GitHub za pomocą pliku .gitignore',
        'Stosować pliki .env.example jako wzorzec konfiguracyjny dla zespołu',
      ],
      prerequisites: ['Lekcja 4: Terminal i system plików'],
      theoryMarkdown: `Hasła do produkcyjnej bazy PostgreSQL, tajne klucze Stripe do pobierania płatności, tokeny OAuth oraz sekrety podpisujące JWT **nigdy nie mogą trafić na sztywno do kodu źródłowego ani do przeglądarki użytkownika**. Zgodnie z metodologią *Twelve-Factor App* konfigurację zależną od środowiska oddzielamy od logiki aplikacji za pomocą **zmiennych środowiskowych (Environment Variables)**.

**1. Żelazna granica bezpieczeństwa: Zmienne Serwera vs Publiczna Konfiguracja Przeglądarki (Frontendu)**
To najważniejsza zasada, którą musi rozumieć każdy Full Stack Developer:
- **Sekrety wyłącznie po stronie serwera (Node.js / Express — \`process.env\`):** Zmienne takie jak \`DATABASE_URL\`, \`JWT_SECRET\` czy \`STRIPE_SECRET_KEY\` są odczytywane wyłącznie na backendzie. Nigdy nie dodawaj do nich prefiksu \`VITE_\` ani \`NEXT_PUBLIC_\`!
- **Publiczna konfiguracja klienta (Przeglądarka — \`VITE_*\` w Vite lub \`NEXT_PUBLIC_*\` w Next.js):** Bundler celowo wstrzykuje zmienne z prefiksem \`VITE_\` (odczytywane przez \`import.meta.env.VITE_API_URL\`) bezpośrednio do pliku JavaScript wysyłanego do przeglądarki. Oznacza to, że **każdy odwiedzający stronę może otworzyć DevTools (F12) i odczytać ich wartość**. Umieszczamy tam wyłącznie jawne dane, np. publiczny adres API (\`VITE_API_URL=https://api.example.com\`) lub publiczny klucz \`VITE_STRIPE_PUBLISHABLE_KEY=pk_test_...\`.

**2. Wzorzec \`.env.example\` z podziałem na Klienta i Serwer:**
Prawdziwy plik \`.env\` dodajemy do **\`.gitignore\`** jeszcze przed pierwszym commitem, natomiast w repozytorium umieszczamy jawny szablon **\`.env.example\`** z fikcyjnymi wartościami:
\`\`\`bash
# === 1. SEKRETY SERWERA (Tylko Node.js / process.env — NIGDY nie trafiają do przeglądarki!) ===
NODE_ENV=development
PORT=3000
DATABASE_URL=postgresql://app_user:replace_with_local_password@localhost:5432/academy_dev
JWT_SECRET=replace_with_random_64_char_hex_secret
STRIPE_SECRET_KEY=sk_test_replace_with_your_secret_key

# === 2. PUBLICZNA KONFIGURACJA KLIENTA (Trafia do bundla JS w przeglądarce!) ===
VITE_API_BASE_URL=http://localhost:3000/api
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_replace_with_public_key
\`\`\`

**3. Co zrobić, gdy sekret przypadkowo trafił do repozytorium Git? (Rotacja i unieważnienie sekretu):**
Samo usunięcie pliku \`.env\` w nowym commicie (\`git rm --cached .env\`) **nie ratuje sytuacji**, ponieważ hasło nadal jest widoczne w historii wcześniejszych commitów, a boty skanujące GitHub przechwytują je w ciągu kilkunastu sekund! W przypadku wycieku musisz natychmiast przeprowadzić **rotację sekretu (Secret Rotation)**:
1. **Unieważnij (Revoke) stary klucz** w panelu dostawcy (np. wygeneruj nowy klucz w Stripe/AWS i zmień hasło użytkownika bazy PostgreSQL).
2. **Wpisz nowy sekret** do lokalnego \`.env\` oraz do bezpiecznego menedżera sekretów na serwerze produkcyjnym (Vercel / GitHub Actions Secrets / Docker).
3. **Wyczyść historię repozytorium** narzędziem \`git filter-repo\` (lub BFG Repo-Cleaner) i wymuś nadpisanie historii zdalnej.`,
      codeExamples: [
        {
          title: 'Bezpieczny podział konfiguracji: Serwer (process.env) vs Przeglądarka (import.meta.env)',
          language: 'typescript',
          code: `// 1. BACKEND (server/config.ts) — ma dostęp do prywatnych sekretów:
import 'dotenv/config';

export const serverConfig = {
  port: Number(process.env.PORT) || 3000,
  databaseUrl: process.env.DATABASE_URL, // TAJNE: nigdy nie wysyłaj do klienta!
  jwtSecret: process.env.JWT_SECRET,     // TAJNE: tylko na serwerze Node.js
};

if (!serverConfig.databaseUrl || !serverConfig.jwtSecret) {
  throw new Error('KRYTYCZNY BŁĄD: Brak wymaganych sekretów serwera w pliku .env!');
}

// 2. FRONTEND (src/config.ts) — widzi TYLKO publiczne zmienne z prefiksem VITE_:
export const clientConfig = {
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL || '/api',
  stripePublicKey: import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY,
};`,
          explanation: 'Bundler Vite celowo blokuje dostęp do zmiennych bez prefiksu VITE_ w kodzie frontendu, chroniąc hasło do bazy przed wyciekiem do przeglądarki.',
        },
      ],
      stepByStepGuide: [
        { step: 1, title: 'Dodaj .env do .gitignore przed pierwszym commitem', description: 'Upewnij się, że git status nigdy nie pokazuje pliku .env jako śledzonego.' },
        { step: 2, title: 'Rozdziel w .env.example zmienne serwera i klienta (VITE_*)', description: 'Hasło do bazy (DATABASE_URL) zostaje na serwerze, a publiczny adres API otrzymuje prefiks VITE_.' },
        { step: 3, title: 'Zrotuj sekret w razie wycieku do historii Git', description: 'Każdy klucz wysłany w commicie uznaj za spalony — natychmiast unieważnij go u dostawcy i wygeneruj nowy.' },
      ],
      interactiveExercise: {
        id: 'ex-fund-5',
        title: 'Komponent wizualizacji statusu zmiennych środowiskowych',
        instructions: 'Zaprojektuj wizualny widżet statusu konfiguracji serwera: stwórz kontener z klasą env-checker, informację o aktywnym środowisku "NODE_ENV: production", oraz wskaźnik "DATABASE_URL: Configured".',
        task: 'Utwórz element env-checker z tekstami NODE_ENV: production oraz DATABASE_URL: Configured.',
        starterCode: {
          html: '<!-- Zbuduj widok wskaźnika zmiennych środowiskowych poniżej -->\n',
          css: '.env-checker { background: #0b132b; border: 1px solid #1c2541; padding: 14px 18px; border-radius: 10px; font-family: monospace; color: #5bc0be; font-size: 0.85rem; display: flex; flex-direction: column; gap: 6px; }\n.env-key { color: #6fffe9; font-weight: bold; }',
          js: 'console.log("Env Inspector aktywny.");',
        },
        solutionCode: {
          html: '<div class="env-checker">\n  <div>NODE_ENV: production</div>\n  <div>DATABASE_URL: Configured</div>\n</div>',
          css: '.env-checker { background: #0b132b; border: 1px solid #1c2541; padding: 14px 18px; border-radius: 10px; font-family: monospace; color: #5bc0be; font-size: 0.85rem; display: flex; flex-direction: column; gap: 6px; }\n.env-key { color: #6fffe9; font-weight: bold; }',
          js: 'console.log("Env Inspector aktywny.");',
        },
        hints: [
          'Użyj kontenera <div class="env-checker">.',
          'Wstaw <div>NODE_ENV: production</div>.',
          'Wstaw <div>DATABASE_URL: Configured</div>.',
        ],
        rules: [
          { id: 'r1', description: 'Klasa env-checker obecna', ruleType: 'html_contains', target: 'env-checker' },
          { id: 'r2', description: 'NODE_ENV: production obecne', ruleType: 'html_contains', target: 'NODE_ENV: production' },
          { id: 'r3', description: 'DATABASE_URL: Configured obecne', ruleType: 'html_contains', target: 'DATABASE_URL: Configured' },
        ],
      },
      independentTask: {
        title: 'Konfiguracja pliku .env.example',
        instructions: 'Napisz plik .env.example definiujący klucze PORT, API_KEY, DATABASE_URL i REDIS_HOST bez ujawniania haseł.',
        expectedOutcome: 'Bezpieczny wzorzec konfiguracyjny gotowy do przekazania zespołowi.',
        starterHint: 'Zdefiniuj klucze z wartościami przykładowymi, np. DATABASE_URL=postgresql://user:pass@localhost:5432/db',
      },
      quiz: [
        {
          id: 'q-fund5-1',
          question: 'Dlaczego plik .env zawierający klucze API i hasła do bazy bezwzględnie musi znaleźć się w pliku .gitignore?',
          options: [
            'Ponieważ w przeciwnym razie boty internetowe w ciągu kilku sekund przeskanują publiczne repozytorium GitHub i ukradną Twoje klucze, co może narazić firmę na gigantyczne straty finansowe',
            'Ponieważ plik .env uniemożliwia kompilację kodu JavaScript',
            'Plik .env waży zbyt wiele megabajtów dla serwerów Gita',
            'Git nie obsługuje plików zaczynających się od kropki',
          ],
          correctAnswer: 0,
          explanation: 'Zautomatyzowane roboty skanują GitHub 24/7 w poszukiwaniu wycieków kluczy AWS, Stripe i haseł bazodanowych. Zawsze izoluj sekrety w .env.',
        },
      ],
      commonMistakes: [
        {
          mistake: 'Wpisywanie klucza API bezpośrednio w kodzie komponentu React',
          whyItHappens: 'Pośpiech i chęć szybkiego przetestowania zapytania.',
          howToFix: 'Wszystkie zmienne we frontendzie React/Vite muszą mieć przedrostek VITE_ i trafiać do pliku .env, a wrażliwe klucze powinny być ukryte za backendem (API Proxy).',
          badCode: 'const apiKey = "sk_live_9482018491028491"; // Poważny wyciek!',
          goodCode: 'const apiKey = import.meta.env.VITE_PUBLIC_API_KEY;',
        },
      ],
      practicalTask: {
        title: 'Przetestowanie komend w Terminalu Akademii',
        instructions: 'Otwórz zakładkę "Terminal Bash / Git" w lewym menu aplikacji i wykonaj komendy ls -la oraz cat package.json.',
        brief: 'Przetestuj interaktywny terminal wbudowany w aplikację.',
        steps: ['Przejdź do zakładki Terminal', 'Wpisz ls -la', 'Wyświetl plik cat package.json'],
        deliverable: 'Praktyczne oswojenie się z wierszem poleceń.',
      },
      completionCriteria: [
        'Zrozumienie roli plików .env i .gitignore',
        'Prawidłowe rozwiązanie ćwiczenia interaktywnego',
        'Zaliczenie quizu z wynikiem minimum 80%',
      ],
    },
    {
      id: 'fund-6',
      moduleId: 1,
      moduleTitle: 'Fundamenty programowania',
      title: 'Sztuka debugowania: jak czytać Stack Trace, błędy i logi',
      slug: 'debugowanie-stack-trace-bledy',
      durationMinutes: 30,
      xpReward: 60,
      order: 6,
      summary: 'Ponad 50% czasu pracy developera to znajdowanie i naprawianie usterek. Naucz się czytać komunikaty błędów, Stack Trace oraz korzystać z debuggera i konsoli.',
      objectives: [
        'Rozróżniać typy błędów: SyntaxError, ReferenceError, TypeError, Logic Errors',
        'Czytać ślad stosu wywołań (Stack Trace) od góry do dołu, lokalizując numer pliku i linii',
        'Stosować profesjonalne techniki logowania: console.log, console.error, console.table, breakpointy',
      ],
      prerequisites: ['Lekcje 1-5 z modułu Fundamenty'],
      theoryMarkdown: `Wielu początkujących traktuje czerwony komunikat błędu w konsoli jak powód do paniki. W rzeczywistości **komunikat błędu i ślad stosu (Stack Trace)** to najlepszy przyjaciel programisty — precyzyjny raport wskazujący dokładny plik, numer linii oraz powód zatrzymania programu. Spokojne, metodyczne debugowanie to jedna z najważniejszych umiejętności odróżniających samodzielnego inżyniera od osoby kopiującej kod na ślepo.

**1. Cztery główne kategorie błędów, które spotkasz najczęściej:**
- **SyntaxError (Błąd składni):** Niepoprawny zapis języka — brakujący nawias klamrowy \`}\`, niedomknięty cudzysłów lub literówka w słowie kluczowym. Program nie przechodzi nawet etapu parsowania i w ogóle nie startuje.
- **ReferenceError (Błąd odwołania):** Próba odczytania zmiennej lub funkcji nieistniejącej w bieżącym zasięgu (np. literówka w nazwie lub odwołanie się do \`let\` przed jego deklaracją).
- **TypeError (Błąd typu):** Wywołanie metody lub odczyt pola na wartości złego typu — klasyczne \`Cannot read properties of undefined (reading 'name')\` albo próba użycia \`.map()\` na obiekcie zamiast na tablicy.
- **Logic Error (Błąd logiczny):** Najbardziej podstępny rodzaj usterki — konsola jest czysta, program działa bez awarii, ale oblicza złą kwotę rabatu lub wyświetla niewłaściwy stan przez błędny warunek \`<\` zamiast \`<=\`.

**2. Jak czytać Stack Trace i używać DevTools?**
Ślad stosu pokazany w konsoli czytaj zawsze **od góry do pierwszego wiersza wskazującego na Twój własny plik źródłowy** (np. \`at calculateTotal (cart.ts:42:15)\` — plik \`cart.ts\`, linia 42, znak 15), ignorując na start wewnętrzne ścieżki \`node_modules\`. Jeśli \`console.log()\` nie wystarcza, otwórz w przeglądarce zakładkę **Sources** (lub wpisz słowo \`debugger;\` w kodzie), zatrzymaj wykonanie na *breakpoincie* i podejrzyj na żywo zawartość wszystkich zmiennych oraz kolejność żądań w zakładce **Network**.`,
      codeExamples: [
        {
          title: 'Przykład analizy błędu TypeError w konsoli',
          language: 'javascript',
          code: `// TypeError: Cannot read properties of undefined (reading 'name')
function printUserName(user) {
  // Jeśli user jest undefined, poniższa linia wyrzuci błąd:
  console.log("Użytkownik:", user.name);
}

// Bezpieczne podejście z Optional Chaining (?.):
function printUserNameSafe(user) {
  console.log("Użytkownik:", user?.name ?? "Gość");
}`,
          explanation: 'Operator ?. (Optional Chaining) zapobiega przerwaniu aplikacji, gdy obiekt ma wartość null lub undefined.',
        },
      ],
      stepByStepGuide: [
        { step: 1, title: 'Przeczytaj komunikat błędu powoli', description: 'Zwróć uwagę na pierwsze słowa: TypeError czy ReferenceError.' },
        { step: 2, title: 'Zlokalizuj numer linii w kodzie', description: 'Sprawdź pierwszy wiersz Stack Trace wskazujący Twój plik źródłowy.' },
        { step: 3, title: 'Sprawdź stan zmiennych tuż przed linią błędu', description: 'Użyj console.log() lub postaw breakpoint w zakładce Sources DevTools.' },
      ],
      interactiveExercise: {
        id: 'ex-fund-3',
        title: 'Komponent bezpiecznego powiadomienia o błędzie',
        instructions: 'Zaprojektuj wizualny komponent powiadomienia o błędzie (Error Banner): stwórz element z atrybutem role="alert", nagłówkiem <h4> z tekstem "Wystąpił błąd", akapitem z opisem problemu oraz przyciskiem "Spróbuj ponownie".',
        task: 'Utwórz komponent powiadomienia o błędzie z role="alert" i przyciskiem ponowienia.',
        starterCode: {
          html: '<!-- Zbuduj baner błędu z role="alert" -->\n',
          css: '.error-box { background: #fee2e2; border: 1px solid #f87171; border-radius: 8px; padding: 16px; color: #991b1b; }\nh4 { margin: 0 0 6px 0; font-size: 1rem; }\np { margin: 0 0 10px 0; font-size: 0.85rem; }\nbutton { background: #dc2626; color: white; border: none; padding: 6px 12px; border-radius: 6px; cursor: pointer; font-size: 0.8rem; font-weight: bold; }',
          js: 'console.log("Obsługa błędów załadowana.");',
        },
        solutionCode: {
          html: '<div class="error-box" role="alert">\n  <h4>Wystąpił błąd</h4>\n  <p>Nie udało się pobrać danych z serwera. Sprawdź połączenie z internetem.</p>\n  <button type="button">Spróbuj ponownie</button>\n</div>',
          css: '.error-box { background: #fee2e2; border: 1px solid #f87171; border-radius: 8px; padding: 16px; color: #991b1b; }\nh4 { margin: 0 0 6px 0; font-size: 1rem; }\np { margin: 0 0 10px 0; font-size: 0.85rem; }\nbutton { background: #dc2626; color: white; border: none; padding: 6px 12px; border-radius: 6px; cursor: pointer; font-size: 0.8rem; font-weight: bold; }',
          js: 'console.log("Obsługa błędów załadowana.");',
        },
        hints: [
          'Dodaj <div class="error-box" role="alert">.',
          'W środku umieść <h4>Wystąpił błąd</h4>.',
          'Dodaj <button type="button">Spróbuj ponownie</button>.',
        ],
        rules: [
          { id: 'r1', description: 'Element posiada role="alert"', ruleType: 'html_attr_exists', target: 'role', param: 'alert' },
          { id: 'r2', description: 'Nagłówek <h4> zawiera tekst "Wystąpił błąd"', ruleType: 'html_contains', target: 'Wystąpił błąd' },
          { id: 'r3', description: 'Przycisk ponowienia próby obecny', ruleType: 'html_contains', target: 'Spróbuj ponownie' },
        ],
      },
      independentTask: {
        title: 'Debugowanie z użyciem console.table',
        instructions: 'Zdefiniuj w zakładce JS tablicę 3 obiektów studentów (id, name, score) i wyświetl ją za pomocą console.table(students).',
        expectedOutcome: 'Przejrzysta tabela w konsoli zamiast zagnieżdżonych obiektów.',
        starterHint: 'console.table([{ name: "Jan", score: 90 }, { name: "Anna", score: 95 }])',
      },
      quiz: [
        {
          id: 'q-f3-1',
          question: 'Co oznacza błąd: "TypeError: Cannot read properties of undefined (reading \'id\')"?',
          options: [
            'Baza danych SQL została wyłączona',
            'Kod próbuje odczytać pole .id z obiektu, który ma wartość undefined (nie istnieje)',
            'Przeglądarka ma wyłączoną obsługę ciasteczek',
            'Plik CSS zawiera błąd składni',
          ],
          correctAnswer: 1,
          explanation: 'To najczęstszy błąd w JS: próba odczytania właściwości ze zmiennej, która nie przechowuje obiektu.',
        },
        {
          id: 'q-f3-2',
          question: 'Która linia w typowym Stack Trace wskazuje bezpośrednie miejsce wystąpienia błędu?',
          options: [
            'Ostatnia linia na samym dole',
            'Pierwsza linia w śladzie stosu pod komunikatem błędu',
            'Linia numer 100',
            'Stack trace nie zawiera numerów linii',
          ],
          correctAnswer: 1,
          explanation: 'Pierwszy wpis pod nagłówkiem błędu wskazuje dokładny plik i numer linii, w której nastąpiło zatrzymanie kodu.',
        },
      ],
      commonMistakes: [
        {
          mistake: 'Kopiowanie całego błędu w panice bez przeczytania treści',
          whyItHappens: 'Strach przed czerwonym kolorem w konsoli deweloperskiej.',
          howToFix: 'Zatrzymaj się, przeczytaj typ błędu i sprawdź wskazaną linię w kodzie — w 90% przypadków rozwiązanie jest natychmiastowe.',
          badCode: '// Ignorowanie błędu pustym blokiem catch:\ntry { doSomething(); } catch (e) {}',
          goodCode: '// Właściwe logowanie błędu do analizy:\ntry { doSomething(); } catch (err) { console.error("Operacja nie powiodła się:", err.message); }',
        },
      ],
      practicalTask: {
        title: 'Świadome wywołanie błędu i inspekcja',
        brief: 'Napisz w pliku JS wywołanie nieistniejącej zmiennej i zbadaj wygląd Stack Trace w DevTools.',
        steps: ['Wpisz console.log(nieistniejacaZmienna)', 'Uruchom kod', 'Sprawdź komunikat ReferenceError'],
        deliverable: 'Praktyczne oswojenie się z komunikatami błędów.',
      },
      completionCriteria: [
        'Zrozumienie typów błędów w JS',
        'Prawidłowe rozwiązanie ćwiczenia z role="alert"',
        'Zaliczenie quizu z wynikiem minimum 80%',
      ],
    },
  ],
};
