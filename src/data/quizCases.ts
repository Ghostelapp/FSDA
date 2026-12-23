import type { QuizQuestion } from '../types';

// Each row pairs three scenarios with the first three choices. The fourth
// choice is a distractor. IDs and scoring are identical in both languages.
const cases: Record<string, string> = {
  'fund-1': "201,404,503,301|Utworzono zasób/Resource created|Nie znaleziono pliku/File not found|Usługa chwilowo niedostępna/Service temporarily unavailable",
  'fund-2': "2,3,4,5|x = 1 + 1|x = 1 + 2|x = 2 * 2",
  'fund-3': "Prettier,ESLint,Explorer,Terminal|Formatujesz kod automatycznie/Apply automatic code formatting|Sprawdzasz regułę no-unused-vars/Check the no-unused-vars rule|Przeglądasz drzewo plików w VS Code/Browse the file tree in VS Code",
  'fund-4': "pwd,cd ..,mkdir app,ls|Wyświetl bieżącą ścieżkę w Bash/Print the current path in Bash|Przejdź do katalogu nadrzędnego/Move to the parent directory|Utwórz folder app/Create an app directory",
  'fund-6': "Console,Network,Elements,Sources|Czytasz wynik console.log/Read console.log output|Sprawdzasz status odpowiedzi HTTP/Inspect an HTTP response status|Edytujesz drzewo DOM na żywo/Edit the live DOM tree",
  'fund-5': ".gitignore,.env.example,.env,package.json|Wyklucz lokalne pliki z Git/Exclude local files from Git|Pokaż zespołowi nazwy zmiennych bez sekretów/Share variable names without secrets|Zapisz lokalne wartości dla dotenv/Store local values for dotenv",
  'html-7': "h1,p,strong,em|Nagłówek najwyższego poziomu/Top-level heading|Zwykły akapit/Regular paragraph|Treść o dużej wadze/Content of strong importance",
  'html-10': "mark,blockquote,br,hr|Wyróżnij wynik wyszukiwania/Highlight a search match|Wstaw cytat blokowy/Insert a block quotation|Złam wiersz adresu/Break a line in an address",
  'html-8': "ul,ol,li,a|Lista bez ustalonej kolejności/Unordered list|Kolejność kroków ma znaczenie/Steps must be ordered|Pojedyncza pozycja listy/Single list item",
  'html-11': "#faq,mailto:info@example.org,tel:123,../faq|Przejdź do id faq w tym dokumencie/Jump to id faq in this document|Otwórz klienta poczty/Open the mail client|Rozpocznij wybieranie numeru/Start dialing a number",
  'html-4': "alt,src,loading,width|Opisz treść dla czytnika ekranu/Describe content for a screen reader|Podaj adres pliku obrazu/Set the image file URL|Ustaw wartość lazy/Set the value lazy",
  'html-12': "th,tr,colspan,tbody|Nagłówek pojedynczej kolumny/Header cell for one column|Cały wiersz tabeli/Entire table row|Rozciągnij komórkę na dwie kolumny/Span two columns with one cell",
  'html-9': "id,class,span,div|Unikatowy identyfikator/Unique identifier|Wspólna nazwa stylu wielu kart/Shared style name for many cards|Neutralny element liniowy/Neutral inline element",
  'html-1': "head,body,title,html|Kontener metadanych/Metadata container|Widoczna treść dokumentu/Visible document content|Nazwa karty przeglądarki/Browser tab title",
  'html-2': "nav,main,aside,footer|Główna nawigacja/Main navigation|Dominująca treść strony/Dominant page content|Treść poboczna/Tangential content",
  'html-3': "for,id,name,type|Atrybut label wskazujący pole/Label attribute pointing to a field|Identyfikator pola wskazany przez label/Field identifier referenced by a label|Klucz pola w wysłanych danych/Field key in submitted data",
  'html-13': "textarea,radio,checkbox,select|Wielowierszowa wypowiedź/Multiline response|Jeden z kilku przycisków o wspólnej nazwie/One of several mutually exclusive buttons|Niezależna zgoda/Independent opt-in",
  'html-6': "controls,muted,poster,loop|Pokaż przyciski odtwarzacza/Show playback buttons|Domyślnie wycisz dźwięk/Mute audio by default|Pokaż obraz przed startem filmu/Show an image before playback",
  'html-14': "summary,details,dialog,iframe|Klikalny nagłówek rozwijanego FAQ/Clickable heading of an expandable FAQ|Kontener rozwijanej odpowiedzi/Disclosure container|Element z metodą showModal()/Element with a showModal() method",
  'html-5': "lang,aria-label,alt,href|Język dokumentu/Document language|Dostępna nazwa przycisku z samą ikoną/Accessible name for an icon-only button|Tekst alternatywny elementu img/Text alternative for an img element",
  'html-15': "picture,srcset,fetchpriority,loading|Kontener wyboru formatu AVIF/WebP i kadru/Container selecting AVIF/WebP format and crop|Lista plików obrazu o różnych szerokościach/List of image files with width descriptors|Priorytet pobierania głównego obrazu LCP/Download priority for the main LCP hero image",
  'html-16': "datalist,inputmode,output,select|Podpowiedzi wpisywania pozwalające na własny tekst/Autocomplete suggestions that still allow custom text|Wybór mobilnej klawiatury bez zmiany typu pola/Mobile keypad hint without changing input type|Semantyczny element wyświetlający wynik obliczeń/Semantic element displaying a calculated result",
  'html-17': "popover,template,inert,hidden|Natywny panel Top Layer z obsługą light-dismiss/Native Top-Layer panel with light-dismiss|Nieaktywny fragment DOM gotowy do klonowania/Inert DOM fragment ready for cloning|Zablokowanie kliknięć, Tab i czytnika na całej gałęzi/Block clicks, Tab focus, and screen readers on a subtree",
  'html-18': "aria-live,application/ld+json,noopener,canonical|Dynamiczne ogłaszanie komunikatów czytnikom ekranu/Announce dynamic status updates to screen readers|Typ bloku danych strukturalnych Schema.org/Script type for Schema.org structured data|Ochrona przed dostępem window.opener w nowej karcie/Prevent window.opener access in a new tab",
  'css-7': "color,background-color,background-image,opacity|Zmień kolor liter/Change text color|Ustaw jednolity kolor tła/Set a solid background color|Użyj linear-gradient jako obrazu/Use linear-gradient as an image",
  'css-6': ".card,#card,card:hover,.card:hover|Klasa card niezależnie od stanu/Class card in any state|Identyfikator card/ID card|Element o nazwie card pod kursorem/Hovered element with tag name card",
  'css-1': "padding,margin,border,outline|Przestrzeń między treścią i ramką/Space between content and border|Odstęp poza ramką/Spacing outside the border|Ramka wliczana w border-box/Line included in border-box sizing",
  'css-2': "justify-content,align-items,flex-wrap,flex-grow|Rozkład na osi głównej/Distribution along the main axis|Wyrównanie dzieci na osi poprzecznej/Align children on the cross axis|Pozwól przejść do nowego wiersza/Allow items to wrap",
  'css-8': "relative,absolute,fixed,static|Przesuń element zachowując jego miejsce/Offset an element while preserving its space|Pozycjonuj względem najbliższego rodzica relative/Position against the nearest relative parent outside normal flow|Przypnij do okna bez transformacji przodków/Pin to the viewport without transformed ancestors",
  'css-3': "grid-template-columns,grid-template-rows,gap,grid-area|Ustaw szerokości kolumn/Set column widths|Ustaw wysokości wierszy/Set row heights|Odstęp między torami/Space between tracks",
  'css-4': "min-width,max-width,orientation,resolution|Reguła od 768 px wzwyż/Rule from 768px upwards|Reguła do 480 px włącznie/Rule up to and including 480px|Wykryj układ landscape/Detect landscape layout",
  'css-5': "var(--brand),--brand,transition,transform|Odczytaj wartość zmiennej brand/Read the value of the brand variable|Podaj nazwę własnej właściwości brand/Name the brand custom property|Ustaw czas płynnej zmiany koloru/Set the duration of a color change",
  'css-9': "p-4,m-4,gap-4,px-4|Tailwind: odstęp wewnątrz z każdej strony/Tailwind: inner spacing on all sides|Tailwind: zewnętrzny margines ze wszystkich stron/Tailwind: outer margin on every side|Tailwind: przerwa między elementami siatki/Tailwind: space between grid items",
  'js-1': "5,23,6,32|2 + 3|Number(\"2\" + 3)|2 * 3",
  'js-6': "true,false,undefined,null|5 >= 5|5 === \"5\"|typeof missing === \"undefined\" ? undefined : 1",
  'js-8': "4,8,undefined,2|function f(x){return x+2} f(2)|function f(x){return x*2} f(4)|function f(x){x+2} f(2)",
  'js-7': "3,2,1,0|[1,2,3].length|[1,2,3][1]|[1,2,3][0]",
  'js-9': "JSON.parse,JSON.stringify,localStorage.getItem,localStorage.setItem|Odtwórz obiekt z tekstu JSON/Restore an object from JSON text|Zamień obiekt na tekst JSON/Serialize an object as JSON text|Odczytaj surowy tekst po kluczu/Read the raw text by key",
  'js-3': "textContent,addEventListener,querySelector,createElement|Wstaw tekst bez interpretacji HTML/Insert text without parsing HTML|Zarejestruj obsługę kliknięcia/Register a click handler|Znajdź pierwszy pasujący element CSS/Find the first match for a CSS selector",
  'js-2': "map,filter,reduce,find|Podwój każdą cenę/Double every price|Zostaw tylko dodatnie ceny/Keep only positive prices|Zsumuj wszystkie ceny/Compute a single total",
  'js-4': "Promise.all,Promise.race,Promise.allSettled,Promise.any|Potrzebujesz wszystkich wartości lub pierwszego błędu/Need all values or the first rejection|Liczy się pierwsze rozstrzygnięcie nawet gdy to błąd/First settlement wins even on failure|Poczekaj na wszystkie wyniki w tym błędy/Wait for all outcomes including failures",
  'js-5': "response.ok,response.status,response.json(),response.headers|Sprawdź flagę sukcesu HTTP/Read the HTTP success flag|Odczytaj liczbę 404/Read the numeric status 404|Przetwórz ciało jako JSON/Parse the response body as JSON",
  'js-10': "export default,export const,import(),import.meta|Ustaw domyślny eksport/Set the default export|Wyeksportuj nazwaną stałą przy deklaracji/Export a named constant at declaration|Załaduj moduł dynamicznie/Load a module dynamically",
  'git-1': "git add .,git status,git commit,git log|Przygotuj wszystkie zmiany z bieżącego katalogu/Stage changes under the current directory|Podejrzyj stan drzewa roboczego/Inspect working tree state|Utwórz migawkę z indeksu/Create a snapshot of the index",
  'git-2': "git switch,git merge,git branch,git fetch|Przejdź do istniejącej gałęzi/Switch to an existing branch|Scal historię do bieżącej gałęzi/Merge history into the current branch|Wyświetl lokalne gałęzie bez argumentów/List local branches without arguments",
  'git-3': "git restore,git revert,git stash,git log|Przywróć plik roboczy z indeksu/Restore a working file from the index|Utwórz commit odwracający zmianę/Create a commit undoing a change|Odłóż pracę bez zwykłego commitu/Shelve uncommitted changes",
  'git-4': "git fetch,git push,git pull,git diff|Pobierz referencje bez integracji/Fetch references without integrating|Wyślij lokalne commity/Publish local commits|Pobierz i zintegruj zmiany/Fetch and integrate changes",
  'git-5': "Approve,Request changes,Comment,Draft|Akceptujesz zmiany/You accept the patch|Wymagasz poprawek przed scaleniem/You require fixes before merging|Zostawiasz neutralną uwagę/You leave neutral feedback",
  'git-6': "2.0.0,1.3.0,1.2.4,1.2.3|SemVer 1.2.3: niezgodne API/SemVer 1.2.3: breaking API change|SemVer 1.2.3: zgodna nowa funkcja/SemVer 1.2.3: compatible feature|SemVer 1.2.3: poprawka błędu/SemVer 1.2.3: compatible bug fix",
  'ts-1': "string,number,boolean,unknown|typeof \"42\"|typeof 42|typeof (42 > 1)",
  'ts-3': "typeof,instanceof,in,keyof|Sprawdź typ prosty w runtime/Check a primitive type at runtime|Sprawdź instancję klasy Date/Check for a Date instance|Sprawdź obecność pola w obiekcie/Check for a property in an object",
  'ts-4': "unknown,never,void,any|Dane wymagają sprawdzenia przed użyciem/Input needs narrowing before use|Funkcja zawsze rzuca wyjątek i nigdy nie wraca/Function always throws and never returns|Wywołujący ignoruje wynik callbacku/Caller ignores callback return value",
  'ts-2': "T,T[],Promise<T>,keyof T|Typ wyniku identity<T>(x: T) zwracającego x/Result of identity<T>(x: T) returning x|Tablica elementów typu T/Array of T elements|Asynchroniczny wynik typu T/Async result containing T",
  'ts-5': "HTMLInputElement,HTMLFormElement,HTMLSelectElement,HTMLElement|Typ dla input z polem checked/Type for input with checked|Typ dla form z metodą reset/Type for form with reset|Typ dla select z selectedOptions/Type for select with selectedOptions",
  'ts-6': "strict,noEmit,target,outDir|Włącz rodzinę ścisłych kontroli/Enable strict checks|Sprawdź typy bez zapisu JS/Check types without emitting JS|Wybierz poziom ECMAScript/Choose the ECMAScript level",
  'react-1': "useState,props,JSX,useEffect|Lokalny licznik zmienia widok/Local counter triggers a render|Dane przekazane od rodzica/Data passed from a parent|Składnia znaczników w JS/Markup syntax in JS",
  'react-4': "key,children,filter,map|Stabilna tożsamość wiersza w React/Stable row identity in React|Treść między znacznikami komponentu/Content nested inside a component|Usuń z listy wszystkie nieaktywne rekordy/Exclude all inactive records",
  'react-5': "value,onChange,useRef,onSubmit|Steruj wyświetlanym tekstem pola/Control the displayed text value|Obsłuż edycję tekstu na bieżąco/Respond to text edits immediately|Przechowaj odwołanie do węzła DOM/Keep a DOM node reference",
  'react-2': "[],[id],cleanup,useMemo|Efekt tylko przy montowaniu w produkcji/Effect only on mount in production|Efekt przy montowaniu i zmianie id/Effect on mount and id changes|Funkcja zwrócona z efektu/Function returned by an effect",
  'react-6': "useDebounce,useFetch,useLocalStorage,useId|Opóźnij wyszukiwanie do końca pisania/Delay search until typing stops|Pobierz dane ze zdalnego API/Load remote API data|Zachowaj motyw po odświeżeniu/Persist theme across reloads",
  'react-3': "useContext,useReducer,useMemo,useRef|Odczytaj wartość dostawcy/Read a provider value|Zmień stan za pomocą akcji/Update state via actions|Zapamiętaj kosztowny wynik obliczeń/Cache an expensive calculation",
  'react-7': "useParams,useNavigate,Outlet,Link|Odczytaj dynamiczny segment :id/Read the dynamic :id segment|Przejdź programowo po zapisie/Navigate programmatically after saving|Wskaż miejsce na widok potomny/Render the matching child route",
  'node-1': "req,res,next,app|Odczytaj dane żądania/Read request data|Wyślij odpowiedź/Send a response|Przekaż sterowanie kolejnemu middleware/Pass control to the next middleware",
  'node-2': "201,400,409,204|Utworzono rekord/Record created|Uszkodzona składnia JSON/Malformed JSON syntax|Konflikt z istniejącym rekordem/Conflict with an existing record",
  'node-5': "limit,offset,sort,filter|Ogranicz liczbę rekordów/Cap the number of records|Pomiń pierwsze 20 wierszy/Skip the first 20 rows|Ustaw kolejność wyników/Set result ordering",
  'node-4': "node:fs,node:path,node:crypto,node:http|Odczytaj zawartość pliku/Read file contents|Połącz segmenty ścieżki/Join path segments|Wygeneruj losowy UUID/Generate a random UUID",
  'node-3': "Controller,Service,Repository,Router|Przetłumacz wynik na odpowiedź HTTP/Translate result to HTTP response|Zastosuj regułę biznesową/Apply a business rule|Ukryj szczegóły zapytań SQL/Encapsulate SQL queries",
  'node-6': "readiness,liveness,SIGTERM,SIGKILL|Czy można skierować ruch do instancji?/Can the instance receive traffic?|Czy proces wymaga restartu?/Does the process need restarting?|Sygnał pozwalający zamknąć połączenia przed wyjściem/Signal allowing graceful shutdown",
  'db-1': "WHERE,ORDER BY,LIMIT,SELECT|Odrzuć wiersze z ceną poniżej 5/Exclude rows priced below 5|Posortuj wyniki według daty/Sort results by date|Zwróć najwyżej 10 rekordów/Return at most 10 records",
  'db-3': "INSERT,UPDATE,DELETE,RETURNING|Dodaj nowy wiersz/Add a new row|Zmień cenę istniejącego produktu/Change an existing product price|Usuń wybrane rekordy/Delete matching records",
  'db-4': "GROUP BY,HAVING,COUNT(*),WHERE|Grupuj zamówienia według klienta/Group orders by customer|Filtruj grupy po agregacji/Filter groups after aggregation|Policz wszystkie wiersze wraz z NULL/Count all rows including nulls",
  'db-5': "BEGIN,ROLLBACK,COMMIT,SAVEPOINT|Rozpocznij transakcję/Start a transaction|Wycofaj całą otwartą transakcję/Undo the entire open transaction|Zatwierdź wszystkie zmiany/Commit all pending changes",
  'db-2': "prisma generate,prisma migrate dev,prisma migrate deploy,prisma studio|Wygeneruj klienta ze schematu/Generate client from schema|Utwórz migrację lokalnie/Create a migration locally|Zastosuj gotowe migracje na produkcji/Apply pending migrations in production",
  'db-6': "Seq Scan,Index Scan,Sort,Limit|Plan czyta tabelę sekwencyjnie/Plan reads the table sequentially|Plan używa indeksu do znalezienia wierszy tabeli/Plan uses an index to locate table rows|Plan porządkuje dane osobną operacją/Plan orders rows in a separate step",
  'sec-1': "bcrypt.hash,bcrypt.compare,crypto.randomUUID,JSON.parse|Utwórz skrót hasła za pomocą bcrypt/Hash a password with bcrypt|Porównaj hasło z zapisanym skrótem/Compare password with a stored hash|Utwórz losowy identyfikator UUID/Create a random UUID",
  'sec-2': "textContent,$1,Content-Security-Policy,Accept|Wyświetl zwykły tekst w DOM/Display plain text in the DOM|Pierwszy parametr PostgreSQL/First PostgreSQL parameter|Nagłówek ograniczający źródła skryptów/Header restricting script sources",
  'sec-5': "HttpOnly,Secure,SameSite,Max-Age|Ukryj ciasteczko przed document.cookie/Hide cookie from document.cookie|Ogranicz transmisję do HTTPS w produkcji/Require HTTPS transport in production|Kontroluj wysyłanie między witrynami/Control cross-site sending",
  'sec-3': "401,403,204,400|Brak wymaganej sesji/Required session is missing|Zalogowany użytkownik bez uprawnień i jawna odmowa/Authenticated user explicitly denied permission|Sukces usunięcia bez treści HTTP/Successful deletion with No Content status",
  'sec-4': "429,Retry-After,honeypot,200|Status zbyt wielu żądań/Status for too many requests|Nagłówek sugerujący kiedy ponowić próbę/Header suggesting when to retry|Ukryte pole kontrolne formularza/Hidden decoy form field",
  'fullstack-1': "GET,POST,PATCH,DELETE|Pobierz profil bez zmian/Read a profile without changes|Utwórz wpis w kolekcji/Create a collection entry|Zmień pojedyncze pole profilu/Partially update a profile",
  'fullstack-4': "Authorization,401,403,Content-Type|Nagłówek dla Bearer/Header for Bearer credentials|Status wygasłego tokenu dostępu/Status for expired access token|Status jawnej odmowy z powodu roli/Explicit role-based refusal status",
  'fullstack-5': "onBlur,onSubmit,onChange,onFocus|Sprawdź pole gdy traci fokus/Validate when the field loses focus|Sprawdź formularz przy wysłaniu/Validate form on submission|Reaguj na każdą edycję w React/React to each input edit in React",
  'fullstack-2': "FormData,File.size,File.type,File.name|Zbuduj ciało multipart/Construct a multipart body|Odczytaj liczbę bajtów/Read byte count|Odczytaj deklarowany typ MIME/Read the declared MIME type",
  'fullstack-3': "Stripe-Signature,checkout.session.completed,event.id,session.url|Nagłówek z podpisem webhooka/Webhook signature header|Nazwa zdarzenia ukończenia Checkout/Checkout completion event name|Klucz deduplikacji tego samego zdarzenia/Deduplication key for the same event",
  'test-1': "toBe,toEqual,toThrow,toContain|Porównaj referencje obiektów/Compare object identity|Porównaj strukturę obiektów/Compare object structure|Sprawdź wyjątek synchroniczny/Check a synchronous exception",
  'test-2': "getByRole,findByRole,queryByRole,getByText|Wymagaj przycisku natychmiast po roli/Require a button by role immediately|Poczekaj na przycisk po roli/Await a button by role|Oczekuj null dla brakującej roli/Expect null for a missing role",
  'test-4': "beforeEach,afterEach,beforeAll,afterAll|Przygotuj dane przed każdym testem/Prepare data before every test|Posprzątaj po każdym teście/Clean up after each test|Uruchom serwer raz przed grupą/Start server once before the suite",
  'test-3': "page.goto,locator.click,page.getByRole,page.reload|Otwórz adres URL w Playwright/Open a URL in Playwright|Kliknij znaleziony element/Click the located element|Znajdź element według roli/Locate an element by role",
  'devops-1': "FROM,COPY,RUN,CMD|Wskaż obraz bazowy/Specify the base image|Dodaj pliki z kontekstu budowania/Copy files from build context|Wykonaj polecenie podczas budowania/Execute a command during build",
  'devops-2': "proxy_pass,server_name,listen,root|Ustaw adres serwera aplikacji w Nginx/Set upstream address in Nginx|Dopasuj nazwę domeny/Match a domain name|Wybierz port nasłuchiwania/Choose a listening port",
  'devops-4': "pm2 logs,pm2 list,pm2 save,pm2 start|Śledź komunikaty aplikacji/Follow application logs|Wyświetl listę procesów/List processes|Zapisz listę do późniejszego odtworzenia/Save process list for later recovery",
  'devops-3': "p95,RPS,5xx,p50|95. percentyl czasu odpowiedzi/95th percentile response time|Liczba żądań na sekundę/Requests per second|Rodzina statusów błędów serwera/Server error status family",
  'next-1': "page.tsx,layout.tsx,loading.tsx,error.tsx|Widok konkretnej trasy/Route-specific page|Wspólna ramka podstron/Shared page shell|Widok oczekiwania na dane/Pending data fallback",
  'next-2': "open,message,close,error|WebSocket: połączenie gotowe/WebSocket: connection ready|WebSocket: odebrano dane/WebSocket: data received|WebSocket: zakończono połączenie/WebSocket: connection ended",
  'next-3': "GET,SET,DEL,TTL|Redis: pobierz wartość/Redis: retrieve value|Redis: zapisz tekst/Redis: store a string|Redis: usuń klucz/Redis: remove a key",
  'next-4': "API Gateway,Message Broker,Circuit Breaker,Load Balancer|Wspólny punkt wejścia API/Unified API entry point|Pośrednik kolejkujący komunikaty/Intermediary queuing messages|Wstrzymaj wywołania niesprawnej usługi/Suspend calls to a failing service",
  'career-1': "README.md,.env.example,LICENSE,.gitignore|Instrukcja uruchomienia projektu/Project startup instructions|Wzór zmiennych konfiguracyjnych/Configuration template|Warunki licencji kodu/Code licensing terms",
  'career-2': "O(1),O(n),O(n²),O(log n)|Odczyt elementu tablicy po indeksie/Access an array element by index|Pełne pojedyncze przejście po tablicy/One full pass over an array|Dwie zagnieżdżone pętle po n iteracji/Two nested loops of n iterations each",
  'career-4': "Set,Map,Array,Promise|Kolekcja unikalnych wartości/Collection of unique values|Pary klucz i wartość z metodą get/Key-value pairs with a get method|Lista indeksowana z metodą push/Indexed list with a push method",
  'career-3': "Daily,Retrospective,Planning,Review|Codzienna synchronizacja zespołu/Daily team synchronization|Omówienie usprawnień procesu/Discuss process improvements|Ustalenie celu nadchodzącego sprintu/Define upcoming sprint goal",
};

// Keep the first case's ID, options and correct index during staggered web/Functions deploys.
const appliedFirstCases: Record<string, { question: [string, string]; explanation: [string, string] }> = {
  'html-7': {
    question: [
      'W kodzie `<p>TaskFlow</p>` tytuł strony jest zwykłym akapitem. Który znacznik nada mu znaczenie głównego nagłówka?',
      'In `<p>TaskFlow</p>`, the page title is a regular paragraph. Which element makes it the main heading?',
    ],
    explanation: [
      '`h1` oznacza główny nagłówek. `strong` może wyróżnić słowo, ale nie tworzy nagłówka.',
      '`h1` marks the main heading. `strong` marks important text but does not create a heading.',
    ],
  },
  'css-7': {
    question: [
      'Karta ma `background-color: navy`. Chcesz ustawić białe litery i zachować granatowe tło. Którą właściwość zmienisz?',
      'A card has `background-color: navy`. Which property makes the text white while keeping the navy background?',
    ],
    explanation: [
      '`color: white` zmienia litery. `background-color` dotyczy tła karty.',
      '`color: white` changes the text. `background-color` controls the card background.',
    ],
  },
  'js-1': {
    question: [
      'Na tablicy są 3 zadania. Kod wykonuje `let tasks = 3; tasks = tasks + 2; console.log(tasks);`. Co wypisze konsola?',
      'The board has 3 tasks. The code runs `let tasks = 3; tasks = tasks + 2; console.log(tasks);`. What does the console print?',
    ],
    explanation: [
      '`tasks` jest liczbą, więc `+ 2` wykonuje dodawanie. Wynik to 5.',
      '`tasks` holds a number, so `+ 2` adds to it. The result is 5.',
    ],
  },
};

export function quizCases(id: string, language: 'pl' | 'en'): QuizQuestion[] {
  const [values, ...scenarios] = cases[id].split('|');
  const choices = values.split(',');
  const en = language === 'en';
  const expressions = ['fund-2', 'js-1', 'js-6', 'js-7', 'js-8', 'ts-1'].includes(id);
  const prompts = scenarios.map(pair => pair.split('/')[en ? 1 : 0] ?? pair);
  return prompts.map((prompt, index) => {
    const contrast = (index + 1) % prompts.length;
    const appliedCase = index === 0 ? appliedFirstCases[id] : undefined;
    const localeIndex = en ? 1 : 0;
    return {
      id: id + '-case-' + index,
      question: appliedCase?.question[localeIndex] ?? ((expressions
        ? en ? 'Evaluate the last expression: ' : 'Oblicz wartość ostatniego wyrażenia: '
        : en ? 'Choose the matching option: ' : 'Wybierz pasującą odpowiedź: ') + prompt),
      options: [...choices],
      correctAnswer: index,
      explanation: appliedCase?.explanation[localeIndex] ?? (expressions
        ? prompt + ' → ' + choices[index] + '. ' + (en ? 'Compare with ' : 'Porównaj z ') + prompts[contrast] + ' → ' + choices[contrast] + '.'
        : choices[index] + ' — ' + prompt + '. ' + (en ? 'Compare: ' : 'Porównaj: ') + choices[contrast] + ' — ' + prompts[contrast] + '.'),
    };
  });
}
