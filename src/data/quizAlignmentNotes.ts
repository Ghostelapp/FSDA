export interface QuizAlignmentNote {
  pl: string;
  en: string;
}

/**
 * Concise, beginner-friendly reference subsections appended to lesson theory
 * so every single quiz question (base, expansion, and practical case drills)
 * is explicitly taught in the lesson before the student takes the quiz.
 */
export const QUIZ_ALIGNMENT_NOTES: Record<string, QuizAlignmentNote> = {
  // === MODULE 1: FOUNDATIONS ===
  'fund-1': {
    pl: `### Kluczowe kody statusu HTTP

- **201 (Created)** — serwer poprawnie utworzył nowy zasób (np. po żądaniu POST).
- **301 (Moved Permanently)** — strona została na stałe przeniesiona pod nowy adres URL.
- **404 (Not Found)** — serwer nie znalazł zasobu pod wskazanym adresem.
- **503 (Service Unavailable)** — usługa jest chwilowo niedostępna lub przeciążona.`,
    en: `### Key HTTP status codes

- **201 (Created)** — the server successfully created a new resource (for example after a POST request).
- **301 (Moved Permanently)** — the page has permanently moved to a new URL.
- **404 (Not Found)** — the server could not find a resource at that URL.
- **503 (Service Unavailable)** — the service is temporarily unavailable or overloaded.`,
  },
  'fund-2': {
    pl: `### Kolejność obliczeń

- Przypisanie ` + '`x = wyrażenie`' + ` najpierw oblicza prawą stronę (np. ` + '`1 + 1`' + ` to ` + '`2`' + `, ` + '`1 + 2`' + ` to ` + '`3`' + `, ` + '`2 * 2`' + ` to ` + '`4`' + `), a potem zapisuje wynik w zmiennej ` + '`x`' + `.`,
    en: `### Expression evaluation order

- An assignment like ` + '`x = expression`' + ` evaluates the right-hand side first (e.g. ` + '`1 + 1`' + ` gives ` + '`2`' + `, ` + '`1 + 2`' + ` gives ` + '`3`' + `, ` + '`2 * 2`' + ` gives ` + '`4`' + `) and then stores the result in ` + '`x`' + `.`,
  },
  'fund-3': {
    pl: `### Najważniejsze panele i rozszerzenia VS Code

- **Explorer** — panel boczny do przeglądania drzewa plików i folderów projektu.
- **Terminal** — wbudowana konsola do uruchamiania poleceń bezpośrednio w katalogu projektu.
- **Prettier** — automatyczne formatowanie wcięć, cudzysłowów i średników przy zapisie pliku.
- **ESLint** — analiza statyczna kodu; wykrywa potencjalne błędy, np. reguła ` + '`no-unused-vars`' + ` zgłasza nieużywane zmienne.`,
    en: `### Core VS Code panels and extensions

- **Explorer** — the sidebar panel for browsing the project file and folder tree.
- **Terminal** — the built-in shell for running commands inside your project directory.
- **Prettier** — automatically formats indentation, quotes, and semicolons on save.
- **ESLint** — static code linter that catches bugs early, such as the ` + '`no-unused-vars`' + ` rule flagging unused variables.`,
  },
  'fund-4': {
    pl: `### Podstawowe polecenia terminala

- ` + '`pwd`' + ` — wypisuje pełną ścieżkę bieżącego katalogu.
- ` + '`ls`' + ` — wyświetla listę plików i folderów w bieżącym katalogu.
- ` + '`cd ..`' + ` — przechodzi o jeden poziom wyżej (do katalogu nadrzędnego).
- ` + '`mkdir app`' + ` — tworzy nowy katalog o nazwie ` + '`app`' + `.`,
    en: `### Essential terminal commands

- ` + '`pwd`' + ` — prints the full path of your current working directory.
- ` + '`ls`' + ` — lists files and folders in the current directory.
- ` + '`cd ..`' + ` — moves one level up to the parent directory.
- ` + '`mkdir app`' + ` — creates a new directory named ` + '`app`' + `.`,
  },
  'fund-6': {
    pl: `### Zakładki Chrome DevTools (F12)

- **Elements** — pozwala podglądać i na żywo edytować drzewo DOM oraz style CSS.
- **Console** — pokazuje błędy JavaScript i wyniki ` + '`console.log`' + `.
- **Network** — wyświetla wszystkie żądania HTTP, kody statusu i odpowiedzi serwera.
- **Sources** — umożliwia przeglądanie plików źródłowych i ustawianie breakpointów w debugerze.`,
    en: `### Chrome DevTools tabs (F12)

- **Elements** — lets you inspect and edit the live DOM tree and CSS styles.
- **Console** — displays JavaScript errors and ` + '`console.log`' + ` output.
- **Network** — shows every HTTP request, status code, and server response.
- **Sources** — lets you browse source files and set debugger breakpoints.`,
  },

  // === MODULE 2: HTML5 ===
  'html-3': {
    pl: `### Wiązanie etykiety i wysyłanie pól formularza

- Aby powiązać ` + '`<label>`' + ` z polem ` + '`<input id="user-email">`' + `, dodaj na etykiecie atrybut ` + '`for="user-email"`' + ` (ta sama wartość co ` + '`id`' + ` pola).
- Atrybut ` + '`name`' + ` definiuje klucz pola w wysyłanych danych formularza (np. ` + '`name="email"`' + `), a ` + '`type`' + ` określa rodzaj kontrolki i walidacji.`,
    en: `### Linking labels and naming form fields

- To link a ` + '`<label>`' + ` to ` + '`<input id="user-email">`' + `, add ` + '`for="user-email"`' + ` on the label so it matches the input's ` + '`id`' + `.
- The ` + '`name`' + ` attribute sets the field key in submitted form data (e.g. ` + '`name="email"`' + `), while ` + '`type`' + ` defines the control and built-in validation.`,
  },
  'html-4': {
    pl: `### Leniwe ładowanie obrazów i LCP

- Atrybut ` + '`loading="lazy"`' + ` opóźnia pobieranie obrazów spoza ekranu do momentu, gdy użytkownik do nich przewinie — nie używaj go na głównym zdjęciu hero, aby nie pogorszyć wskaźnika **LCP** (Largest Contentful Paint).`,
    en: `### Lazy-loading images and LCP

- Adding ` + '`loading="lazy"`' + ` defers loading off-screen images until the user scrolls near them — avoid using it on the main above-the-fold hero image so it does not hurt **LCP** (Largest Contentful Paint).`,
  },
  'html-5': {
    pl: `### Podstawowe atrybuty dostępności (a11y)

- ` + '`lang`' + ` na elemencie ` + '`<html>`' + ` wskazuje język dokumentu czytnikom ekranu (np. ` + '`lang="pl"`' + ` lub ` + '`lang="en"`' + `).
- ` + '`alt`' + ` dostarcza opis tekstowy dla obrazów ` + '`<img>`' + `.
- ` + '`aria-label`' + ` nadaje czytelną nazwę elementom bez widocznego tekstu (np. przyciskowi z samą ikoną).`,
    en: `### Core accessibility (a11y) attributes

- ` + '`lang`' + ` on ` + '`<html>`' + ` tells screen readers the document language (e.g. ` + '`lang="en"`' + ` or ` + '`lang="pl"`' + `).
- ` + '`alt`' + ` provides alternative text for ` + '`<img>`' + ` elements.
- ` + '`aria-label`' + ` gives an accessible name to controls without visible text (such as icon-only buttons).`,
  },
  'html-7': {
    pl: `### Semantyka a wygląd tekstu

- Znacznik ` + '`<strong>`' + ` niesie **znaczenie semantyczne** (ważna treść dla czytników ekranu i SEO), natomiast CSS ` + '`font-weight: bold`' + ` zmienia wyłącznie wygląd wizualny.`,
    en: `### Semantics vs. visual styling

- The ` + '`<strong>`' + ` tag carries **semantic importance** for screen readers and search engines, whereas CSS ` + '`font-weight: bold`' + ` changes visual weight only.`,
  },
  'html-11': {
    pl: `### Rodzaje odnośników i bezpieczne otwieranie w nowej karcie

- ` + '`#faq`' + ` — skok (kotwica) do elementu o ` + '`id="faq"`' + ` na tej samej stronie.
- ` + '`mailto:info@example.org`' + ` — otwiera domyślnego klienta poczty e-mail.
- ` + '`tel:123`' + ` — rozpoczyna wybieranie numeru telefonu na urządzeniach z obsługą połączeń.
- Przy ` + '`target="_blank"`' + ` dodaj ` + '`rel="noopener noreferrer"`' + `, aby zablokować dostęp nowej karty do ` + '`window.opener`' + ` i ochronić użytkownika przed atakiem typu *reverse tabnabbing*.`,
    en: `### Link types and safe new-tab navigation

- ` + '`#faq`' + ` — jumps to the element with ` + '`id="faq"`' + ` in the same document.
- ` + '`mailto:info@example.org`' + ` — opens the user's default mail client.
- ` + '`tel:123`' + ` — starts dialing a phone number on supported devices.
- Whenever using ` + '`target="_blank"`' + `, include ` + '`rel="noopener noreferrer"`' + ` so the opened tab cannot access ` + '`window.opener`' + ` (*reverse tabnabbing* protection).`,
  },
  'html-17': {
    pl: `### Natywne elementy interaktywne w Top Layer

- ` + '`popover`' + ` — natywny panel renderowany w **Top Layer** z wbudowaną obsługą **light-dismiss** (automatyczne zamykanie po kliknięciu poza panelem lub naciśnięciu Esc).
- ` + '`<template>`' + ` — przechowuje fragment HTML, który nie jest renderowany od razu, dopóki nie sklonujesz go przez JavaScript.
- ` + '`inert`' + ` — wyłącza interakcję i dostępność fokusu dla poddrzewa DOM znajdującego się w tle modala.`,
    en: `### Native Top Layer overlays

- ` + '`popover`' + ` — a native overlay rendered in the **Top Layer** with built-in **light-dismiss** behavior (automatically closes on outside click or Escape).
- ` + '`<template>`' + ` — stores inert HTML markup that is not rendered until cloned with JavaScript.
- ` + '`inert`' + ` — disables clicks, focus, and screen-reader interaction for background DOM trees behind a modal.`,
  },

  // === MODULE 3: CSS ===
  'css-7': {
    pl: `### Kolor, tła i proporcje obrazów

- ` + '`color`' + ` ustawia kolor tekstu.
- ` + '`background-color`' + ` ustawia jednolity kolor tła.
- ` + '`background-image`' + ` pozwala użyć gradientu (np. ` + '`linear-gradient(...)`' + `) lub obrazu jako tła.
- ` + '`object-fit: cover`' + ` wypełnia stałe wymiary ` + '`<img>`' + ` bez spłaszczania i rozciągania zdjęcia (przycinając nadmiar z zachowaniem proporcji).`,
    en: `### Colors, backgrounds, and image aspect ratio

- ` + '`color`' + ` sets the text color.
- ` + '`background-color`' + ` sets a solid background color.
- ` + '`background-image`' + ` accepts an image URL or gradient such as ` + '`linear-gradient(...)`' + `.
- ` + '`object-fit: cover`' + ` fills a fixed-size ` + '`<img>`' + ` box without distorting or stretching the photo by cropping excess edges proportionally.`,
  },
  'css-6': {
    pl: `### Różnica między selektorami klasy, ID i tagu

- ` + '`.card`' + ` — wybiera wszystkie elementy z klasą ` + '`card`' + ` w dowolnym stanie.
- ` + '`#card`' + ` — wybiera pojedynczy element o identyfikatorze ` + '`id="card"`' + `.
- ` + '`card:hover`' + ` — wybiera element o nazwie znacznika ` + '`<card>`' + ` pod kursorem myszy (bez kropki nie jest to klasa!).
- ` + '`.card:hover`' + ` — wybiera element z klasą ` + '`card`' + ` po najechaniu kursorem.`,
    en: `### Class, ID, and element selectors

- ` + '`.card`' + ` — selects elements with class ` + '`card`' + ` in any state.
- ` + '`#card`' + ` — selects the element with ` + '`id="card"`' + `.
- ` + '`card:hover`' + ` — selects an element whose HTML tag name is ` + '`<card>`' + ` when hovered (without a leading dot, it is not a class).
- ` + '`.card:hover`' + ` — selects elements with class ` + '`card`' + ` when hovered.`,
  },
  'css-8': {
    pl: `### Punkt odniesienia dla position: absolute

- Element z ` + '`position: absolute`' + ` pozycjonuje się względem najbliższego elementu nadrzędnego (rodzica/przodka) o ` + '`position`' + ` innym niż ` + '`static`' + ` (najczęściej ` + '`position: relative`' + `).
- Jeśli żaden przodek nie jest spozycjonowany, punktem odniesienia staje się początkowy blok zawierający (` + '`<body>`' + ` / viewport).`,
    en: `### Containing block for position: absolute

- An element with ` + '`position: absolute`' + ` is positioned relative to its nearest ancestor whose ` + '`position`' + ` is not ` + '`static`' + ` (usually ` + '`position: relative`' + `).
- If no ancestor is positioned, it falls back to the initial containing block (` + '`<body>`' + ` / viewport).`,
  },
  'css-3': {
    pl: `### Siatka CSS Grid — kolumny, wiersze i odstępy

- ` + '`grid-template-columns`' + ` definiuje szerokości kolumn siatki.
- ` + '`grid-template-rows`' + ` definiuje wysokości wierszy siatki.
- ` + '`gap`' + ` ustawia równomierne odstępy między komórkami siatki.`,
    en: `### CSS Grid columns, rows, and gaps

- ` + '`grid-template-columns`' + ` defines the widths of grid columns.
- ` + '`grid-template-rows`' + ` defines the heights of grid rows.
- ` + '`gap`' + ` sets consistent spacing between grid tracks.`,
  },
  'css-4': {
    pl: `### Zapytania medialne (Media Queries)

- ` + '`min-width`' + ` aktywuje style od podanej szerokości w górę (podejście *mobile-first*).
- ` + '`max-width`' + ` aktywuje style do podanej szerokości włącznie (np. ` + '`max-width: 480px`' + `).
- ` + '`orientation`' + ` pozwala wykryć układ ekranu, np. ` + '`landscape`' + ` (poziomy) lub ` + '`portrait`' + ` (pionowy).`,
    en: `### Media query conditions

- ` + '`min-width`' + ` applies styles at or above a given width (*mobile-first*).
- ` + '`max-width`' + ` applies styles up to and including a given width (for example ` + '`max-width: 480px`' + `).
- ` + '`orientation`' + ` detects screen orientation such as ` + '`landscape`' + ` or ` + '`portrait`' + `.`,
  },
  'css-5': {
    pl: `### Odczyt zmiennych CSS

- Zmienną zdefiniowaną jako ` + '`--brand: #6366f1;`' + ` odczytujesz w dowolnej właściwości przez funkcję ` + '`var(--brand)`' + `.
- Płynne przejścia wizualne tworzą ` + '`transition`' + ` oraz ` + '`transform`' + `.`,
    en: `### Reading CSS custom properties

- A custom property defined as ` + '`--brand: #6366f1;`' + ` is read with ` + '`var(--brand)`' + `.
- Smooth visual motion combines ` + '`transition`' + ` with ` + '`transform`' + `.`,
  },
  'css-9': {
    pl: `### Klasy odstępów w Tailwind CSS

- ` + '`p-4`' + ` — ustawia wewnętrzny odstęp (*padding*) ze wszystkich stron.
- ` + '`m-4`' + ` — ustawia zewnętrzny margines (*margin*) ze wszystkich stron.
- ` + '`gap-4`' + ` — ustawia odstęp między elementami wewnątrz kontenera Flex lub Grid.`,
    en: `### Tailwind CSS spacing utilities

- ` + '`p-4`' + ` — applies inner padding on every side.
- ` + '`m-4`' + ` — applies outer margin on every side.
- ` + '`gap-4`' + ` — sets spacing between items inside a Flex or Grid container.`,
  },

  // === MODULE 4: JAVASCRIPT ===
  'js-1': {
    pl: `### Operator + a typy danych

- Dla dwóch liczb ` + '`2 + 3`' + ` daje ` + '`5`' + `, a ` + '`2 * 3`' + ` daje ` + '`6`' + `.
- Jeśli choć jeden argument jest tekstem, operator ` + '`+`' + ` łączy napisy (konkatenacja): ` + '`"2" + 3`' + ` daje tekst ` + '`"23"`' + `, a ` + '`Number("2" + 3)`' + ` zamienia go na liczbę ` + '`23`' + `.`,
    en: `### The + operator and type coercion

- With two numbers, ` + '`2 + 3`' + ` evaluates to ` + '`5`' + ` and ` + '`2 * 3`' + ` evaluates to ` + '`6`' + `.
- If either side is a string, ` + '`+`' + ` concatenates strings: ` + '`"2" + 3`' + ` produces ` + '`"23"`' + `, so ` + '`Number("2" + 3)`' + ` evaluates to ` + '`23`' + `.`,
  },
  'js-6': {
    pl: `### Wartości truthy/falsy i porównania ścisłe

- ` + '`5 >= 5`' + ` zwraca ` + '`true`' + `, a ścisłe porównanie ` + '`5 === "5"`' + ` zwraca ` + '`false`' + ` (różne typy).
- ` + '`typeof missing === "undefined"`' + ` jest prawdziwe dla niezadeklarowanej zmiennej i bezpiecznie unika błędu.
- Pusta tablica ` + '`[]`' + ` i pusty obiekt ` + '`{}`' + ` są wartościami **truthy** (` + '`Boolean([]) === true`' + `). Aby sprawdzić, czy tablica jest pusta, używaj ` + '`array.length === 0`' + `.`,
    en: `### Truthy/falsy values and strict comparisons

- ` + '`5 >= 5`' + ` returns ` + '`true`' + `, while strict equality ` + '`5 === "5"`' + ` returns ` + '`false`' + ` (different types).
- ` + '`typeof missing === "undefined"`' + ` evaluates to ` + '`true`' + ` without throwing a ReferenceError.
- An empty array ` + '`[]`' + ` and empty object ` + '`{}`' + ` are **truthy** (` + '`Boolean([]) === true`' + `). Always check ` + '`array.length === 0`' + ` to test whether an array is empty.`,
  },
  'js-3': {
    pl: `### Obsługa formularzy i zdarzeń w DOM

- Wywołanie ` + '`event.preventDefault()`' + ` wewnątrz listenera zdarzenia ` + '`submit`' + ` zatrzymuje domyślne przeładowanie całej strony przez przeglądarkę, dzięki czemu możesz obsłużyć formularz w JavaScript.`,
    en: `### Handling form submit events in the DOM

- Calling ` + '`event.preventDefault()`' + ` inside a form ` + '`submit`' + ` event listener stops the browser from performing a full page reload so your JavaScript can handle submission.`,
  },
  'js-8': {
    pl: `### Zwracanie wartości i brak return w funkcji

- Funkcja z ` + '`return`' + ` przekazuje obliczony wynik na zewnątrz (np. ` + '`function f(x) { return x + 2; }`' + ` dla ` + '`f(2)`' + ` zwraca ` + '`4`' + `, a ` + '`function f(x) { return x * 2; }`' + ` dla ` + '`f(4)`' + ` zwraca ` + '`8`' + `).
- Funkcja, która kończy się bez instrukcji ` + '`return`' + ` (np. ` + '`function f(x) { x + 2 }`' + `), zawsze zwraca wartość ` + '`undefined`' + `.`,
    en: `### Return values and functions without return

- A function with ` + '`return`' + ` hands back the computed value (e.g. ` + '`function f(x) { return x + 2; }`' + ` gives ` + '`4`' + ` for ` + '`f(2)`' + `, and ` + '`function f(x) { return x * 2; }`' + ` gives ` + '`8`' + ` for ` + '`f(4)`' + `).
- A function that finishes without a ` + '`return`' + ` statement (e.g. ` + '`function f(x) { x + 2 }`' + `) always returns ` + '`undefined`' + `.`,
  },
  'js-9': {
    pl: `### Odczyt z localStorage

- ` + '`localStorage.getItem(klucz)`' + ` odczytuje surowy tekst zapisany pod wskazanym kluczem (albo zwraca ` + '`null`' + `, gdy klucz nie istnieje).`,
    en: `### Reading from localStorage

- ` + '`localStorage.getItem(key)`' + ` reads the raw text string stored under that key (or returns ` + '`null`' + ` when the key is missing).`,
  },
  'js-4': {
    pl: `### Gdzie używamy await i kombinatory Promise

- W standardowym kodzie JavaScript operator ` + '`await`' + ` działa wewnątrz funkcji oznaczonej słowem kluczowym ` + '`async`' + ` (wyjątkiem jest *top-level await* w modułach ES).
- ` + '`Promise.all`' + ` — czeka na wszystkie obietnice i przerywa przy pierwszym błędzie.
- ` + '`Promise.race`' + ` — zwraca wynik pierwszego rozstrzygnięcia (również gdy jest to błąd/odrzucone Promise).
- ` + '`Promise.allSettled`' + ` — czeka na zakończenie wszystkich obietnic, niezależnie od tego, czy się powiodły, czy zakończyły błędem.`,
    en: `### Where await works and Promise combinators

- In standard JavaScript, ` + '`await`' + ` must be used inside a function marked ` + '`async`' + ` (aside from *top-level await* in ES modules).
- ` + '`Promise.all`' + ` — waits for all promises to fulfill and rejects immediately on the first rejection.
- ` + '`Promise.race`' + ` — settles with the very first promise that settles, even if it rejects.
- ` + '`Promise.allSettled`' + ` — waits for every promise to finish and reports both fulfilled values and rejection reasons.`,
  },
  'js-5': {
    pl: `### Odczyt kodu statusu odpowiedzi Fetch

- Liczbowy kod odpowiedzi HTTP (np. ` + '`200`' + `, ` + '`404`' + `, ` + '`500`' + `) odczytasz z właściwości ` + '`response.status`' + `.`,
    en: `### Reading the Fetch HTTP status code

- Access the numeric HTTP status code (such as ` + '`200`' + `, ` + '`404`' + `, or ` + '`500`' + `) from ` + '`response.status`' + `.`,
  },
  'js-10': {
    pl: `### Eksporty i dynamiczny import w ES Modules

- ` + '`export default`' + ` — główny (domyślny) eksport pliku; może być jeden na moduł.
- ` + '`export const`' + ` — nazwany eksport (możesz mieć ich wiele w jednym pliku).
- ` + '`import()`' + ` — dynamiczny import wczytujący moduł asynchronicznie na żądanie (*lazy loading*).`,
    en: `### Exports and dynamic imports in ES Modules

- ` + '`export default`' + ` — the single default export of a module.
- ` + '`export const`' + ` — a named export (a file can define many).
- ` + '`import()`' + ` — dynamic import that loads a module asynchronously on demand (*lazy loading*).`,
  },

  // === MODULE 5: GIT ===
  'git-1': {
    pl: `### Dodawanie zmian do stagingu

- ` + '`git add .`' + ` dodaje wszystkie zmodyfikowane i nowe pliki w bieżącym katalogu do poczekalni (*staging area*).`,
    en: `### Staging changes with Git

- ` + '`git add .`' + ` stages all modified and new files under the current directory into the staging area.`,
  },
  'git-2': {
    pl: `### Praca z gałęziami (branches)

- ` + '`git branch`' + ` (bez argumentów) wypisuje listę lokalnych gałęzi i zaznacza aktywną gwiazdką.
- ` + '`git switch`' + ` przełącza Cię na istniejącą gałąź, a ` + '`git merge`' + ` łączy zmiany z innej gałęzi.`,
    en: `### Working with branches

- ` + '`git branch`' + ` (with no arguments) lists all local branches and highlights the active one.
- ` + '`git switch`' + ` changes to another branch, and ` + '`git merge`' + ` merges changes from another branch.`,
  },
  'git-5': {
    pl: `### Decyzje w Code Review na GitHubie

- **Approve** — akceptujesz zmiany i dajesz zgodę na połączenie (*merge*) PR.
- **Request changes** — wymagasz wprowadzenia poprawek przed zmergowaniem.
- **Comment** — zostawiasz neutralną opinię lub pytanie bez blokowania ani akceptacji PR.`,
    en: `### Code review outcomes on GitHub

- **Approve** — you accept the changes and clear the PR to merge.
- **Request changes** — you require fixes before the PR can be merged.
- **Comment** — you leave neutral feedback or questions without approving or blocking.`,
  },
  'git-6': {
    pl: `### Przykład Semantic Versioning (SemVer)

Startując od wersji ` + '`1.2.3`' + ` (układ ` + '`MAJOR.MINOR.PATCH`' + `):
- **2.0.0** — zmiana niekompatybilna wstecz (*breaking change*, podbija ` + '`MAJOR`' + `).
- **1.3.0** — nowa funkcja kompatybilna wstecz (podbija ` + '`MINOR`' + `).
- **1.2.4** — poprawka błędu kompatybilna wstecz (podbija ` + '`PATCH`' + `).`,
    en: `### Semantic Versioning (SemVer) example

Starting from version ` + '`1.2.3`' + ` (` + '`MAJOR.MINOR.PATCH`' + `):
- **2.0.0** — breaking, backwards-incompatible change (bumps ` + '`MAJOR`' + `).
- **1.3.0** — new backwards-compatible feature (bumps ` + '`MINOR`' + `).
- **1.2.4** — backwards-compatible bug fix (bumps ` + '`PATCH`' + `).`,
  },

  // === MODULE 6: TYPESCRIPT ===
  'ts-1': {
    pl: `### Operator typeof dla typów podstawowych

- ` + '`typeof "42"`' + ` zwraca ` + '`"string"`' + `.
- ` + '`typeof 42`' + ` zwraca ` + '`"number"`' + `.
- ` + '`typeof (42 > 1)`' + ` zwraca ` + '`"boolean"`' + `.`,
    en: `### Using typeof on primitive values

- ` + '`typeof "42"`' + ` returns ` + '`"string"`' + `.
- ` + '`typeof 42`' + ` returns ` + '`"number"`' + `.
- ` + '`typeof (42 > 1)`' + ` returns ` + '`"boolean"`' + `.`,
  },
  'ts-2': {
    pl: `### Popularne typy generyczne w praktyce

- ` + '`Promise<T>`' + ` — wynik asynchronicznej operacji, która zwróci wartość typu ` + '`T`' + `.
- ` + '`T[]`' + ` — tablica elementów typu ` + '`T`' + `.`,
    en: `### Common generic types in practice

- ` + '`Promise<T>`' + ` — an async operation that resolves to a value of type ` + '`T`' + `.
- ` + '`T[]`' + ` — an array containing items of type ` + '`T`' + `.`,
  },
  'ts-3': {
    pl: `### Zawężanie unii (Type Narrowing)

- Gdy zmienna ma typ ` + '`val: string | number`' + `, przed użyciem metod tekstowych zawężasz typ warunkiem: ` + '`if (typeof val === "string") { val.toUpperCase(); }`' + `.`,
    en: `### Narrowing union types

- When a variable has type ` + '`val: string | number`' + `, guard string methods with a type check: ` + '`if (typeof val === "string") { val.toUpperCase(); }`' + `.`,
  },
  'ts-5': {
    pl: `### Najczęstsze typy zdarzeń i elementów DOM w React + TS

- Zdarzenie zmiany pola input typujemy jako ` + '`React.ChangeEvent<HTMLInputElement>`' + `.
- ` + '`HTMLInputElement`' + ` opisuje pola tekstowe i checkboxy (` + '`checked`' + `, ` + '`value`' + `).
- ` + '`HTMLFormElement`' + ` opisuje formularz (np. metoda ` + '`reset()`' + `).
- ` + '`HTMLSelectElement`' + ` opisuje listę rozwijaną ` + '`<select>`' + ` (m.in. ` + '`selectedOptions`' + `).`,
    en: `### Common DOM element and event types in React + TS

- Type input change handlers with ` + '`React.ChangeEvent<HTMLInputElement>`' + `.
- ` + '`HTMLInputElement`' + ` models text inputs and checkboxes (` + '`checked`' + `, ` + '`value`' + `).
- ` + '`HTMLFormElement`' + ` models a form element (such as ` + '`reset()`' + `).
- ` + '`HTMLSelectElement`' + ` models a ` + '`<select>`' + ` dropdown (including ` + '`selectedOptions`' + `).`,
  },
  'ts-6': {
    pl: `### Kluczowe opcje tsconfig.json

- ` + '`"strict": true`' + ` — włącza pełny pakiet rygorystycznych kontroli bezpieczeństwa typów (m.in. ` + '`noImplicitAny`' + ` oraz ` + '`strictNullChecks`' + `).
- ` + '`"noEmit": true`' + ` — sprawdza same typy bez generowania plików wyjściowych JS.
- ` + '`"target"`' + ` — określa docelowy standard ECMAScript dla wynikowego kodu.`,
    en: `### Key tsconfig.json compiler options

- ` + '`"strict": true`' + ` — enables the full suite of strict type checks (including ` + '`noImplicitAny`' + ` and ` + '`strictNullChecks`' + `).
- ` + '`"noEmit": true`' + ` — type-checks the project without emitting JavaScript files.
- ` + '`"target"`' + ` — chooses the ECMAScript language level for the compiled output.`,
  },

  // === MODULE 7: REACT ===
  'react-1': {
    pl: `### Dlaczego nie mutujemy stanu bezpośrednio

- React sprawdza zmiany referencji (**Shallow Compare**). Jeśli użyjesz ` + '`state.push(nowyItem)`' + `, referencja do tablicy pozostaje ta sama i komponent może się nie przerenderować — zamiast tego zwróć nową kopię tablicy (` + '`[...state, nowyItem]`' + `).`,
    en: `### Why you must never mutate state directly

- React relies on reference equality (**Shallow Compare**). Calling ` + '`state.push(newItem)`' + ` keeps the exact same array reference so React may skip re-rendering — return a new array copy (` + '`[...state, newItem]`' + `) instead.`,
  },
  'react-2': {
    pl: `### Tablica zależności w useEffect

- Tablica ` + '`[id]`' + ` uruchamia efekt przy pierwszym montażu komponentu oraz za każdym razem, gdy zmieni się wartość ` + '`id`' + `.`,
    en: `### Dependency arrays in useEffect

- Passing ` + '`[id]`' + ` runs the effect on mount and re-runs it whenever ` + '`id`' + ` changes.`,
  },
  'react-4': {
    pl: `### Stabilne klucze i filtrowanie list

- Nie używaj ` + '`key={Math.random()}`' + ` — przy każdym renderze klucz będzie inny, co zmusi Reacta do niszczenia i tworzenia elementów DOM od nowa (utrata fokusu i stanu).
- Przed wyrenderowaniem listy przez ` + '`.map()`' + ` możesz odfiltrować nieaktywne rekordy za pomocą ` + '`.filter()`' + `.`,
    en: `### Stable keys and filtering lists

- Avoid ` + '`key={Math.random()}`' + ` — generating a new key on every render forces React to destroy and remount DOM nodes, losing focus and local state.
- Use ` + '`.filter()`' + ` before ` + '`.map()`' + ` when you need to hide inactive items.`,
  },
  'react-5': {
    pl: `### Zmiana ref.current nie powoduje re-renderu

- Gdy zapiszesz nową wartość do ` + '`myRef.current = 123`' + `, React natychmiast aktualizuje ją w pamięci między renderami, ale **nie** uruchamia ponownego renderowania komponentu.`,
    en: `### Updating ref.current skips re-renders

- Setting ` + '`myRef.current = 123`' + ` updates the stored value immediately in memory across renders, without triggering a component re-render.`,
  },
  'react-6': {
    pl: `### Custom Hooki dzielą logikę, nie wspólny stan

- Dwa komponenty wywołujące ten sam Custom Hook (np. ` + '`useCounter()`' + `) dostają **osobne, niezależne instancje stanu**. Custom Hook służy do wielokrotnego użycia logiki stanowej, a nie do współdzielenia jednej wartości.`,
    en: `### Custom hooks share logic, not state

- Two components calling the same custom hook (such as ` + '`useCounter()`' + `) each get their own isolated state instance. Custom hooks reuse stateful logic, not a single shared value.`,
  },
  'react-7': {
    pl: `### Nawigacja i trasy zagnieżdżone w React Router

- Do nawigacji wewnętrznej w SPA używaj ` + '`<Link to="/kursy">`' + ` zamiast zwykłego ` + '`<a href="/kursy">`' + `, aby uniknąć pełnego przeładowania strony.
- Dynamiczny fragment adresu URL z trasy ` + '`/lekcje/:lessonId`' + ` odczytasz hookiem ` + '`useParams()`' + `.
- Komponent ` + '`<Outlet />`' + ` (` + '`Outlet`' + `) wskazuje miejsce, w którym renderowana jest dopasowana trasa podrzędna.`,
    en: `### Navigation and nested routes in React Router

- Use ` + '`<Link to="/kursy">`' + ` instead of a plain ` + '`<a href="/kursy">`' + ` for internal SPA navigation without a full page reload.
- Read dynamic URL parameters like ` + '`/lekcje/:lessonId`' + ` using ` + '`useParams()`' + `.
- The ` + '`<Outlet />`' + ` (` + '`Outlet`' + `) component renders whichever child route matches the current URL.`,
  },

  // === MODULE 8: NODE.JS / EXPRESS ===
  'node-2': {
    pl: `### Najczęstsze kody odpowiedzi w REST API

- **201 (Created)** — nowy rekord został utworzony.
- **204 (No Content)** — operacja się powiodła, ale nie zwracamy treści (np. po ` + '`DELETE`' + `).
- **400 (Bad Request)** — błędne dane wejściowe od klienta.
- **409 (Conflict)** — konflikt z istniejącym rekordem (np. duplikat adresu e-mail).`,
    en: `### Common REST API status codes

- **201 (Created)** — a new resource was created.
- **204 (No Content)** — the action succeeded with no response body (typical for ` + '`DELETE`' + `).
- **400 (Bad Request)** — invalid client input.
- **409 (Conflict)** — conflicts with an existing record (such as a duplicate email).`,
  },
  'node-4': {
    pl: `### Wbudowany moduł ścieżek

- Do bezpiecznego łączenia segmentów ścieżek plików w różnych systemach operacyjnych służy wbudowany moduł ` + '`node:path`' + `.`,
    en: `### Built-in path module

- Use the built-in ` + '`node:path`' + ` module to join and normalize file path segments safely across operating systems.`,
  },
  'node-5': {
    pl: `### Paginacja w endpointach listowych

- Produkcyjne endpointy typu ` + '`GET /api/posts`' + ` nigdy nie powinny zwracać wszystkich rekordów naraz — stosuj parametry ` + '`limit`' + ` (ile wyników na stronę) oraz ` + '`offset`' + ` (ile początkowych wierszy pominąć, np. ` + '`offset=20`' + `).`,
    en: `### Paginating collection endpoints

- Production list endpoints like ` + '`GET /api/posts`' + ` should paginate results using ` + '`limit`' + ` (page size) and ` + '`offset`' + ` (number of leading rows to skip, e.g. ` + '`offset=20`' + `).`,
  },
  'node-6': {
    pl: `### Healthcheck: readiness vs liveness

- Publiczny endpoint ` + '`GET /health`' + ` (lub ` + '`/api/health`' + `) informuje orkiestrator, czy aplikacja działa.
- **liveness** — sprawdza, czy proces nadal żyje (gdy zawiedzie, kontener jest restartowany).
- **readiness** — sprawdza, czy serwer jest gotowy przyjmować ruch użytkowników (np. połączył się z bazą danych).`,
    en: `### Healthchecks: readiness vs. liveness

- A public ` + '`GET /health`' + ` (or ` + '`/api/health`' + `) endpoint tells infrastructure whether the service is healthy.
- **liveness** — checks whether the process is still running (if it fails, the container restarts).
- **readiness** — checks whether the app is ready to serve traffic (for example after connecting to the database).`,
  },

  // === MODULE 9: DATABASES / SQL ===
  'db-3': {
    pl: `### Bezpieczeństwo UPDATE i ograniczenie UNIQUE

- Zapytanie ` + "`UPDATE users SET role = 'ADMIN';`" + ` bez klauzuli ` + '`WHERE`' + ` zaktualizuje **wszystkie** wiersze w tabeli ` + '`users`' + `!
- Ograniczenie ` + '`UNIQUE`' + ` na kolumnie ` + '`email`' + ` blokuje zapis drugiego rekordu z takim samym adresem e-mail.`,
    en: `### Safe UPDATE queries and UNIQUE constraints

- Running ` + "`UPDATE users SET role = 'ADMIN';`" + ` without a ` + '`WHERE`' + ` clause updates **every** row in ` + '`users`' + `.
- A ` + '`UNIQUE`' + ` constraint on ` + '`email`' + ` rejects duplicate email addresses across rows.`,
  },
  'db-4': {
    pl: `### WHERE a HAVING

- ` + '`WHERE`' + ` filtruje pojedyncze wiersze **przed** grupowaniem (` + '`GROUP BY`' + `).
- ` + '`HAVING`' + ` filtruje już utworzone grupy po agregacji, np. ` + '`HAVING COUNT(*) > 5`' + `.`,
    en: `### WHERE vs. HAVING

- ` + '`WHERE`' + ` filters individual rows **before** grouping (` + '`GROUP BY`' + `).
- ` + '`HAVING`' + ` filters aggregated groups afterward, such as ` + '`HAVING COUNT(*) > 5`' + `.`,
  },

  // === MODULE 10: SECURITY ===
  'sec-1': {
    pl: `### Funkcje kryptograficzne w backendzie

- ` + '`bcrypt.hash`' + ` — bezpiecznie haszuje hasło z losową solą przed zapisem do bazy.
- ` + '`bcrypt.compare`' + ` — porównuje podane hasło z zapisanym hashem.
- ` + '`crypto.randomUUID()`' + ` (` + '`crypto.randomUUID`' + `) — generuje kryptograficznie losowy identyfikator UUID.`,
    en: `### Backend cryptography helpers

- ` + '`bcrypt.hash`' + ` — securely hashes a password with a random salt before storing it.
- ` + '`bcrypt.compare`' + ` — verifies a plaintext password against its stored hash.
- ` + '`crypto.randomUUID()`' + ` (` + '`crypto.randomUUID`' + `) — generates a cryptographically random UUID.`,
  },
  'sec-2': {
    pl: `### Obrona przed XSS w DOM, React i nagłówkach HTTP

- W czystym JS wstawiaj tekst przez ` + '`textContent`' + ` zamiast ` + '`innerHTML`' + `, aby przeglądarka traktowała go jak zwykły tekst.
- React automatycznie escapuje zmienne renderowane w nawiasach klamrowych ` + '`{zmienna}`' + ` (` + '`{variable}`' + `), chroniąc przed prostym atakiem XSS.
- Nagłówek ` + '`Content-Security-Policy`' + ` ogranicza źródła, z których przeglądarka może ładować i wykonywać skrypty.`,
    en: `### Defending against XSS in DOM, React, and HTTP headers

- In vanilla JS, assign untrusted strings to ` + '`textContent`' + ` instead of ` + '`innerHTML`' + ` so they render strictly as plain text.
- React automatically escapes values interpolated inside ` + '`{variable}`' + `, blocking basic XSS injection.
- The ` + '`Content-Security-Policy`' + ` header restricts which script sources the browser is allowed to load and run.`,
  },
  'sec-3': {
    pl: `### Podatność IDOR (BOLA)

- Jeśli endpoint ` + '`/api/orders/105`' + ` sprawdza tylko, czy użytkownik jest zalogowany, ale nie sprawdza, czy zamówienie ` + '`105`' + ` należy właśnie do niego, powstaje luka **IDOR** (*Insecure Direct Object Reference* / BOLA).`,
    en: `### IDOR (BOLA) authorization vulnerability

- If ` + '`/api/orders/105`' + ` verifies login but forgets to check that order ` + '`105`' + ` belongs to the current user, it exposes an **IDOR** (*Insecure Direct Object Reference* / BOLA) flaw.`,
  },
  'sec-4': {
    pl: `### Rate limiting i ochrona sekretów

- Gdy klient przekroczy limit zapytań, serwer zwraca status **429** (*Too Many Requests*) oraz opcjonalny nagłówek ` + '`Retry-After`' + ` wskazujący, kiedy ponowić żądanie.
- Prywatne klucze API (np. ` + '`OPENAI_API_KEY`' + ` lub ` + '`STRIPE_SECRET_KEY`' + `) nigdy nie mogą trafić do kodu frontendu ani zmiennych ` + '`VITE_*`' + `, ponieważ każdy użytkownik może podejrzeć je w przeglądarce.`,
    en: `### Rate limiting and secret protection

- When a client exceeds the request limit, respond with HTTP **429** (*Too Many Requests*) and an optional ` + '`Retry-After`' + ` header suggesting when to retry.
- Private API keys (such as ` + '`OPENAI_API_KEY`' + ` or ` + '`STRIPE_SECRET_KEY`' + `) must never be placed in frontend bundles or ` + '`VITE_*`' + ` variables because anyone can inspect them in the browser.`,
  },

  // === MODULE 11: FULL STACK ===
  'fullstack-1': {
    pl: `### Metody HTTP i TanStack Query

- **GET** — odczyt danych bez modyfikacji.
- **POST** — utworzenie nowego zasobu.
- **PATCH** — częściowa aktualizacja istniejącego rekordu (np. zmiana samego imienia w profilu).
- **TanStack Query (React Query)** zapewnia automatyczne cache'owanie odpowiedzi, deduplikację zapytań oraz gotowe stany ` + '`isLoading`' + ` i ` + '`isError`' + `.`,
    en: `### HTTP verbs and TanStack Query

- **GET** — read a resource without changing server state.
- **POST** — create a new resource in a collection.
- **PATCH** — partially update an existing record (for example updating a profile display name).
- **TanStack Query (React Query)** gives you automatic caching, request deduplication, and built-in ` + '`isLoading`' + ` / ` + '`isError`' + ` states.`,
  },
  'fullstack-4': {
    pl: `### Nagłówek Bearer i kody 401 vs 403

- Token dostępu przesyłamy w nagłówku ` + '`Authorization`' + ` (np. ` + '`Authorization: Bearer <token>`' + `).
- **401** oznacza brak poprawnego uwierzytelnienia, a **403** jawną odmowę dostępu z powodu braku uprawnień lub roli.`,
    en: `### Bearer auth header and 401 vs. 403

- Send access tokens in the ` + '`Authorization`' + ` header (e.g. ` + '`Authorization: Bearer <token>`' + `).
- Return **401** when authentication is missing or invalid, and **403** for an explicit role- or permission-based refusal.`,
  },
  'fullstack-5': {
    pl: `### Zdarzenia walidacji formularza w React

- ` + '`onChange`' + ` — reaguje na każdą zmianę wartości w polu podczas pisania.
- ` + '`onBlur`' + ` — uruchamia sprawdzenie pola, gdy użytkownik opuści je (straci fokus).
- ` + '`onSubmit`' + ` — waliduje cały formularz w momencie wysłania.`,
    en: `### Form validation events in React

- ` + '`onChange`' + ` — fires on every edit while the user types.
- ` + '`onBlur`' + ` — validates a field when it loses focus.
- ` + '`onSubmit`' + ` — validates the full form when submitted.`,
  },
  'fullstack-2': {
    pl: `### Wysyłanie FormData i właściwości File

- Wysyłając obiekt ` + '`FormData`' + ` przez ` + '`fetch()`' + `, **nie ustawiaj ręcznie** nagłówka ` + '`Content-Type: multipart/form-data`' + ` — przeglądarka musi sama wygenerować go wraz z unikalnym parametrem ` + '`boundary=----WebKitFormBoundary...`' + `.
- Właściwość ` + '`File.type`' + ` odczytuje deklarowany typ MIME pliku, a ` + '`File.size`' + ` jego rozmiar w bajtach.`,
    en: `### Uploading FormData and reading File metadata

- When uploading ` + '`FormData`' + ` with ` + '`fetch()`' + `, do **not** manually set ` + '`Content-Type: multipart/form-data`' + ` — let the browser attach it along with the generated ` + '`boundary=----WebKitFormBoundary...`' + ` token.
- Read the declared MIME type with ` + '`File.type`' + ` and byte length with ` + '`File.size`' + `.`,
  },
  'fullstack-3': {
    pl: `### Bezpieczeństwo płatności i webhooki

- Nigdy nie ufaj cenie przesłanej z frontendu (np. ` + '`POST /api/checkout { price: 99 }`' + ` można zmodyfikować w DevTools na ` + '`{ price: 0.01 }`' + `) — serwer zawsze pobiera cenę z własnej bazy danych.
- Status opłacenia potwierdzaj przez **serwer-serwer** webhook (np. zdarzenie ` + '`checkout.session.completed`' + ` w Stripe), ponieważ użytkownik może zamknąć przeglądarkę przed powrotem na stronę ` + '`/success`' + `.`,
    en: `### Payment integrity and webhooks

- Never trust a price sent from the frontend (for example ` + '`POST /api/checkout { price: 99 }`' + ` can be tampered with to ` + '`{ price: 0.01 }`' + `) — look up the authoritative price on the server.
- Confirm payment via a **server-to-server** webhook (such as Stripe's ` + '`checkout.session.completed`' + ` event), because users can close the browser before returning to ` + '`/success`' + `.`,
  },

  // === MODULE 12: TESTING ===
  'test-1': {
    pl: `### Podstawowe asercje (matchers)

- ` + '`toBe`' + ` — porównuje prymitywy lub dokładną referencję obiektu.
- ` + '`toEqual`' + ` — porównuje głęboką strukturę i wartości pól obiektów/tablic.
- ` + '`toThrow`' + ` — sprawdza, czy funkcja synchroniczna wyrzuca błąd.`,
    en: `### Core assertion matchers

- ` + '`toBe`' + ` — checks primitive equality or exact object reference identity.
- ` + '`toEqual`' + ` — deeply compares the structure and field values of objects and arrays.
- ` + '`toThrow`' + ` — asserts that a synchronous function throws an error.`,
  },
  'test-2': {
    pl: `### Metody wyszukiwania w React Testing Library

- ` + '`getByRole`' + ` — szuka elementu synchronicznie (rzuca błąd, jeśli go nie ma).
- ` + '`findByRole`' + ` — asynchronicznie czeka na pojawienie się elementu.
- ` + '`queryByRole`' + ` (` + '`screen.queryBy...`' + `) — zwraca ` + '`null`' + `, gdy elementu nie ma, co pozwala sprawdzić np. ` + '`expect(screen.queryByText("Błąd")).toBeNull()`' + `.`,
    en: `### React Testing Library query variants

- ` + '`getByRole`' + ` — looks up an element synchronously and throws if it is missing.
- ` + '`findByRole`' + ` — waits asynchronously for an element to appear.
- ` + '`queryByRole`' + ` (` + '`screen.queryBy...`' + `) — returns ` + '`null`' + ` when absent so you can assert ` + '`expect(screen.queryByText("Error")).toBeNull()`' + `.`,
  },
  'test-4': {
    pl: `### Cykl życia testów

- ` + '`beforeEach`' + ` / ` + '`afterEach`' + ` — uruchamiają się przed i po **każdym** teście (idealne do czyszczenia stanu).
- ` + '`beforeAll`' + ` / ` + '`afterAll`' + ` — uruchamiają się **raz** dla całej grupy testów (np. start i zamknięcie serwera testowego).`,
    en: `### Test lifecycle hooks

- ` + '`beforeEach`' + ` / ` + '`afterEach`' + ` — run before and after **each** test (ideal for resetting state).
- ` + '`beforeAll`' + ` / ` + '`afterAll`' + ` — run **once** for the entire test suite (for example starting and closing a test server).`,
  },
  'test-3': {
    pl: `### Stabilne akcje i oczekiwanie w Playwright

- Klikanie znalezionego elementu wykonujemy metodą ` + '`locator.click`' + `.
- Zamiast sztywnego opóźnienia ` + '`await page.waitForTimeout(5000)`' + ` (spowalnia testy i bywa zawodne), używaj automatycznie ponawianych asercji *web-first*, np. ` + '`await expect(page.getByText("Zapisano")).toBeVisible()`' + `.`,
    en: `### Reliable actions and waiting in Playwright

- Trigger clicks on located elements with ` + '`locator.click`' + `.
- Avoid hard-coded waits like ` + '`await page.waitForTimeout(5000)`' + ` (slow and flaky) and use web-first auto-retrying assertions such as ` + '`await expect(page.getByText("Saved")).toBeVisible()`' + `.`,
  },

  // === MODULE 13: DEVOPS ===
  'devops-1': {
    pl: `### Podstawowe instrukcje Dockerfile

- ` + '`FROM`' + ` — wskazuje obraz bazowy.
- ` + '`COPY`' + ` — kopiuje pliki projektu do obrazu.
- ` + '`RUN`' + ` — wykonuje polecenie w trakcie budowania obrazu (np. ` + '`npm ci`' + `).
- ` + '`CMD`' + ` — definiuje domyślne polecenie uruchamiające kontener.`,
    en: `### Core Dockerfile instructions

- ` + '`FROM`' + ` — selects the base image.
- ` + '`COPY`' + ` — copies project files into the image.
- ` + '`RUN`' + ` — executes a command while building the image.
- ` + '`CMD`' + ` — specifies the default command when the container starts.`,
  },
  'devops-2': {
    pl: `### Nginx Reverse Proxy i zaufane proxy w Express

- Dyrektywa ` + '`server_name`' + ` w konfiguracji Nginx dopasowuje nazwę domeny do właściwego bloku ` + '`server`' + `.
- Za Nginxem Express domyślnie widzi adres IP samego proxy zamiast IP użytkownika — bez ustawienia ` + '`app.set("trust proxy", 1)`' + ` ogranicznik zapytań ` + '`express-rate-limit`' + ` potraktuje wszystkich użytkowników jak jedną osobę.`,
    en: `### Nginx reverse proxy and Express trust proxy

- The ` + '`server_name`' + ` directive in Nginx matches a domain name to the right ` + '`server`' + ` block.
- Behind Nginx, Express sees the proxy's IP instead of each visitor's IP unless you enable ` + '`app.set("trust proxy", 1)`' + ` — otherwise ` + '`express-rate-limit`' + ` would throttle everyone together.`,
  },
  'devops-4': {
    pl: `### Podstawowe komendy PM2

- ` + '`pm2 list`' + ` — wyświetla listę uruchomionych procesów i ich status.
- ` + '`pm2 logs`' + ` — podgląda logi aplikacji na żywo.
- ` + '`pm2 save`' + ` — zapisuje aktualną listę procesów do automatycznego odtworzenia po restarcie serwera.`,
    en: `### Essential PM2 commands

- ` + '`pm2 list`' + ` — lists running processes and their status.
- ` + '`pm2 logs`' + ` — streams application logs.
- ` + '`pm2 save`' + ` — persists the current process list for automatic recovery after reboot.`,
  },
  'devops-3': {
    pl: `### Kluczowe metryki obserwowalności

- **p95** — 95. percentyl czasu odpowiedzi (pokazuje doświadczenie najwolniejszych 5% zapytań, bez zakłamań ze średniej).
- **RPS** — liczba żądań na sekundę (*requests per second*).
- **5xx** — rodzina kodów statusu oznaczająca błędy po stronie serwera.`,
    en: `### Core observability metrics

- **p95** — 95th percentile response time (reveals tail latency better than a plain average).
- **RPS** — requests per second handled by the server.
- **5xx** — the HTTP status family indicating server-side errors.`,
  },

  // === MODULE 14: NEXT.JS / REAL-TIME / ARCHITECTURE ===
  'next-1': {
    pl: `### Pliki konwencyjne i dyrektywa "use client"

- ` + '`page.tsx`' + ` — właściwa treść konkretnej trasy.
- ` + '`layout.tsx`' + ` — wspólna oprawa (nagłówek, menu) współdzielona między podstronami.
- ` + '`loading.tsx`' + ` — automatyczny widok ładowania dla asynchronicznych danych.
- Dyrektywa ` + '`"use client"`' + ` jest wymagana, gdy komponent używa hooków, zdarzeń przeglądarki (np. ` + '`onChange`' + `) lub API takich jak ` + '`window`' + ` i ` + '`localStorage`' + `.`,
    en: `### Route file conventions and "use client"

- ` + '`page.tsx`' + ` — the UI unique to a route.
- ` + '`layout.tsx`' + ` — the shared shell (navigation, header) wrapping child routes.
- ` + '`loading.tsx`' + ` — the pending fallback shown while route data loads.
- Add ` + '`"use client"`' + ` when a component uses React hooks, event handlers (such as ` + '`onChange`' + `), or browser globals like ` + '`window`' + ` and ` + '`localStorage`' + `.`,
  },
  'next-2': {
    pl: `### Wysyłanie do pokoju w Socket.io

- ` + '`io.to(roomId).emit(...)`' + ` wysyła wiadomość do **wszystkich** klientów w pokoju (łącznie z nadawcą).
- ` + '`socket.to(roomId).emit(...)`' + ` wysyła wiadomość do pozostałych klientów w pokoju (**z pominięciem** nadawcy).`,
    en: `### Broadcasting to a room in Socket.io

- ` + '`io.to(roomId).emit(...)`' + ` sends the event to **everyone** in the room, including the sender.
- ` + '`socket.to(roomId).emit(...)`' + ` sends the event to everyone else in the room, **excluding** the sender.`,
  },
  'next-4': {
    pl: `### Elementy architektury mikroserwisów

- **API Gateway** — pojedynczy punkt wejścia kierujący ruch do odpowiednich usług.
- **Message Broker** — pośrednik kolejkujący wiadomości asynchroniczne między serwisami.
- **Circuit Breaker** — mechanizm chwilowo przerywający wywołania do awaryjnej usługi, aby nie dopuścić do efektu domina.`,
    en: `### Microservices building blocks

- **API Gateway** — single entry point routing requests to backend services.
- **Message Broker** — intermediary queuing asynchronous messages between services.
- **Circuit Breaker** — pattern that temporarily halts calls to a failing service to prevent cascading failures.`,
  },

  // === MODULE 15: CAREER ===
  'career-1': {
    pl: `### Niezbędne pliki w repozytorium portfolio

- **README.md** — opis projektu, zrzuty ekranu, instrukcja uruchomienia i link do wersji live.
- **.env.example** — szablon wymaganych zmiennych środowiskowych (bez prawdziwych sekretów).
- **LICENSE** — określa warunki prawne, na jakich inni mogą używać lub modyfikować Twój kod.`,
    en: `### Essential portfolio repository files

- **README.md** — project overview, screenshots, setup steps, and live demo link.
- **.env.example** — configuration template listing required environment variables (with no real secrets).
- **LICENSE** — defines the legal terms under which others may use or modify your code.`,
  },
  'career-2': {
    pl: `### Złożoność Big-O, Event Loop i rozmowa techniczna

- **O(1)** — stały czas (np. odczyt elementu tablicy po indeksie).
- **O(n)** — czas liniowy (np. jedno pełne przejście po tablicy).
- **O(n²)** — czas kwadratowy (np. dwie zagnieżdżone pętle po *n* elementów).
- Po zakończeniu kodu synchronicznego Event Loop najpierw opróżnia kolejkę **mikrozadań** (np. ` + '`Promise.then`' + `, ` + '`queueMicrotask`' + `), a dopiero potem uruchamia makrozadania (np. ` + '`setTimeout`' + `).
- Podczas trudnych pytań głośno tłumacz swój tok myślenia, założenia i kompromisy (*trade-offs*) — rekruterzy oceniają sposób rozwiązywania problemów, nie tylko zapamiętaną składnię.`,
    en: `### Big-O complexity, Event Loop, and interview strategy

- **O(1)** — constant time (such as reading an array element by index).
- **O(n)** — linear time (one full pass over an array).
- **O(n²)** — quadratic time (two nested loops of *n* iterations each).
- After synchronous code finishes, the Event Loop drains all pending **microtasks** (such as ` + '`Promise.then`' + ` and ` + '`queueMicrotask`' + `) before running macrotasks (like ` + '`setTimeout`' + `).
- On challenging interview questions, walk through your reasoning, assumptions, and **trade-offs** out loud — interviewers evaluate problem-solving clarity, not just memorized syntax.`,
  },
};
