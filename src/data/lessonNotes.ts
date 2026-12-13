// Parallel editorial entries keep the same concepts across both course languages.
type Pair = readonly [pl: string, en: string];
type Entry = { title: Pair; example: Pair; terms: Record<string, Pair> };

const notes: Record<string, Entry> = {
  'fund-3': {
    title: ["Edytor jak warsztat","Editor as a workshop"],
    example: ["Otwórz cały warsztat, czyli folder projektu. Wyszukiwanie w plikach znajdzie też klasy użyte poza otwartym dokumentem.","Open the project folder as your workshop. Search across files to find classes outside the current document."],
    terms: {
      'Emmet': ["Rozwija skrót ul>li*3 w listę z trzema pozycjami.","Expands ul>li*3 into a three-item list."],
      'Formatter': ["Ujednolica układ kodu według reguł projektu.","Applies project layout rules to source code."],
    },
  },
  'fund-4': {
    title: ["Adres w budynku","An address inside a building"],
    example: ["Polecenie cd .. prowadzi piętro wyżej w drzewie katalogów. Przed kolejnym krokiem sprawdź adres przez pwd.","Use cd .. to go up one level in the folder tree. Check your address with pwd."],
    terms: {
      'pwd': ["Wyświetla ścieżkę bieżącego katalogu.","Prints the current working directory."],
      'mkdir': ["Tworzy katalog pod wskazaną ścieżką.","Creates a directory at a given path."],
    },
  },
  'fund-5': {
    title: ["Wzór formularza","A blank form"],
    example: ["Do repozytorium daj pusty formularz .env.example. Wypełnioną kopię z kluczami serwera trzymaj poza repozytorium.","Share the blank .env.example form. Keep the copy containing server secrets out of the repository."],
    terms: {
      '.env': ["Plik par nazwa–wartość wczytywanych przez narzędzie lub aplikację.","A file of name-value pairs loaded by an app or tool."],
      '.gitignore': ["Określa, które nieśledzone pliki Git ma pomijać. Nie usuwa historii.","Specifies untracked files Git should ignore. It does not erase history."],
    },
  },
  'fund-6': {
    title: ["Ślady na mapie","Following a trail"],
    example: ["Stos wywołań to ślad drogi do błędu. Zacznij od pierwszego wpisu prowadzącego do Twojego pliku i sprawdź wartości zmiennych.","The call stack traces a path to the error. Start at the first frame in your code and inspect variables."],
    terms: {
      'Breakpoint': ["Punkt, w którym debugger wstrzymuje wykonanie programu.","A point where a debugger pauses execution."],
      'ReferenceError': ["Błąd występujący m.in. przy odczycie niezdefiniowanej nazwy.","An error raised, for example, when reading an undeclared name."],
    },
  },
  'css-2': {
    title: ["Półka z książkami","Books on a shelf"],
    example: ["justify-content rozkłada wolne miejsce wzdłuż półki, a align-items wyrównuje książki w poprzek. Zmień kierunek na column i obserwuj osie.","justify-content distributes space along the shelf. align-items lines books up across it. Try column to swap axes."],
    terms: {
      'flex-wrap': ["Pozwala elementom przechodzić do kolejnych linii.","Lets items wrap onto new lines."],
      'gap': ["Odstęp między sąsiednimi elementami lub liniami.","Spacing between adjacent items or lines."],
    },
  },
  'css-3': {
    title: ["Plan sali kinowej","Cinema seating"],
    example: ["Fotel ma rząd i kolumnę. W Grid karta może zająć kilka miejsc naraz, np. grid-column: span 2.","A seat has a row and a column. A Grid card can occupy two seats with grid-column: span 2."],
    terms: {
      'fr': ["Udział w wolnym miejscu siatki.","A share of available grid space."],
      'minmax()': ["Wyznacza dolną i górną granicę rozmiaru toru siatki.","Sets lower and upper sizing limits for a grid track."],
    },
  },
  'css-4': {
    title: ["Składany stół","A folding table"],
    example: ["Rozłóż drugi blat dopiero wtedy, gdy jest na niego miejsce. Poszerzaj okno i dodaj drugą kolumnę, gdy tekst nadal wygodnie się czyta.","Unfold a second tabletop only when it fits. Widen the window and add a column when the text stays readable."],
    terms: {
      'Viewport': ["Obszar przeglądarki, w którym wyświetla się strona.","The browser area displaying the page."],
      '@media': ["Stosuje reguły CSS po spełnieniu warunku, np. minimalnej szerokości.","Applies CSS when a condition such as minimum width holds."],
    },
  },
  'css-5': {
    title: ["Ściemniacz światła","A dimmer switch"],
    example: ["Zmienna przechowuje wybrany kolor lampy. Przejście na właściwości color określa, jak szybko zobaczysz zmianę.","A variable stores the chosen light color. A transition on color determines how quickly it changes."],
    terms: {
      'var()': ["Odczytuje wartość właściwości niestandardowej CSS.","Reads a CSS custom property."],
      'transition': ["Opisuje płynną zmianę właściwości między stanami.","Describes how a property changes between states."],
    },
  },
  'css-8': {
    title: ["Zakładka na stronie","A page tab"],
    example: ["Nagłówek sticky przypomina zakładkę sunącą w obrębie rozdziału. Po końcu sekcji ustępuje kolejnemu nagłówkowi.","A sticky heading slides like a tab within a chapter. It moves away when the section ends."],
    terms: {
      'sticky': ["Po osiągnięciu progu, np. top: 0, przytrzymuje element w granicach kontenera.","Keeps an element at a threshold such as top: 0 within its container."],
      'fixed': ["Pozycjonuje element zwykle względem okna przeglądarki.","Usually positions an element relative to the viewport."],
    },
  },
  'css-9': {
    title: ["Zestaw stempli","A set of stamps"],
    example: ["Każda klasa odciska jedną cechę. Połącz flex, gap-4 i items-center, a potem usuń jedną klasę i porównaj układ.","Each class stamps a trait onto the layout. Combine flex, gap-4 and items-center, then remove one to compare."],
    terms: {
      'Utility': ["Klasa realizująca pojedyncze zadanie stylistyczne.","A class serving one styling purpose."],
      'md:': ["Wariant stosujący klasę od progu szerokości md.","A variant applying a class from the md breakpoint up."],
    },
  },
  'js-2': {
    title: ["Sortownia paczek","Parcel station"],
    example: ["filter przepuszcza tylko opłacone paczki. map zamienia każdą z nich w etykietę. Policz, ile elementów zostało po każdym kroku.","filter lets paid parcels through. map turns each into a label. Count the items after each step."],
    terms: {
      'map': ["Tworzy nową tablicę wyników przekształcenia elementów.","Builds a new array of transformed values."],
      'reduce': ["Łączy elementy w wynik przy użyciu akumulatora.","Combines items into a result using an accumulator."],
    },
  },
  'js-3': {
    title: ["Dzwonek przy drzwiach","A doorbell"],
    example: ["Podłączenie dzwonka nie wydaje dźwięku. Tak samo do addEventListener przekazujesz funkcję bez wywoływania jej, a kliknięcie ją uruchamia.","Wiring a doorbell makes no sound. Pass a function to addEventListener without calling it. A click triggers it."],
    terms: {
      'DOM': ["Drzewo obiektów reprezentujących dokument w pamięci.","A tree of objects representing the document in memory."],
      'textContent': ["Odczytuje lub zastępuje treść tekstową węzła.","Reads or replaces the text of a node."],
    },
  },
  'js-4': {
    title: ["Numer zamówienia","Order ticket"],
    example: ["Dostajesz numerek, zanim kucharz przygotuje obiad. await wstrzymuje dalsze kroki danej funkcji, a inne zadania mogą trwać.","You get a ticket before lunch is ready. await suspends the current function while other tasks can continue."],
    terms: {
      'Promise': ["Obiekt reprezentujący przyszły wynik albo błąd operacji.","An object representing an eventual result or failure."],
      'catch': ["Obsługuje wyjątek, także po odrzuceniu oczekiwanej obietnicy w try.","Handles an exception, including rejection of a promise awaited inside try."],
    },
  },
  'js-5': {
    title: ["List z odpowiedzią","A reply by mail"],
    example: ["Koperta może dotrzeć z odmową. fetch zwraca odpowiedź także przy HTTP 404, dlatego przed odczytem treści sprawdź response.ok.","A letter can contain a refusal. fetch returns a response even for HTTP 404, so check response.ok before reading it."],
    terms: {
      'JSON': ["Tekstowy format wymiany danych z obiektami, tablicami i wartościami prostymi.","A text format for objects, arrays and primitive values."],
      'response.ok': ["Ma wartość true dla statusów od 200 do 299.","True for status codes 200 through 299."],
    },
  },
  'js-7': {
    title: ["Numerowane szuflady","Numbered drawers"],
    example: ["Pierwsza szuflada ma numer 0. Przy trzech szufladach otwierasz 0, 1 i 2, więc w pętli użyj i < 3.","Drawers start at 0. With three drawers you open 0, 1 and 2, so the loop condition is i < 3."],
    terms: {
      'length': ["Długość tablicy, zwykle o jeden większa od najwyższego indeksu.","Array length, usually one more than the highest index."],
      'for…of': ["Pętla przechodząca po wartościach obiektu iterowalnego.","Loops through values of an iterable."],
    },
  },
  'js-8': {
    title: ["Przepis na porcję","A recipe for one serving"],
    example: ["Do przepisu podstawiasz liczbę gości. Funkcja porcja(4) może zwrócić ilość ryżu, którą dalej wykorzystasz w liście zakupów.","Supply a guest count to a recipe. portion(4) can return a rice quantity for your shopping list."],
    terms: {
      'Parameter': ["Nazwa wejścia w definicji funkcji.","A named input in a function definition."],
      'return': ["Kończy wywołanie funkcji i przekazuje wynik do miejsca wywołania.","Ends a function call and passes a result back to its caller."],
    },
  },
  'js-9': {
    title: ["Kartoteka w szafce","A filing cabinet"],
    example: ["Obiekt opisuje jedną kartę. Aby schować ją w localStorage, zapisz tekst JSON, a po odczycie odtwórz strukturę.","An object describes a card. Store it as JSON text in localStorage and reconstruct it after reading."],
    terms: {
      'JSON.stringify': ["Zamienia obsługiwane dane w tekst JSON.","Serializes supported data to JSON text."],
      'localStorage': ["Magazyn par tekstowych przypisany do źródła strony w przeglądarce.","Browser storage for string pairs scoped to an origin."],
    },
  },
  'js-10': {
    title: ["Okienko w urzędzie","A service desk"],
    example: ["Moduł udostępnia wybrane operacje jak okienko urzędu. Reszta kodu wewnątrz może się zmienić bez zmiany sposobu obsługi.","A module exposes selected operations like a service desk. Internal procedures can change while the interface stays stable."],
    terms: {
      'export': ["Udostępnia nazwę lub wartość innym modułom.","Exposes a name or value to other modules."],
      'try': ["Wyznacza blok, z którego wyjątki może przejąć catch.","Marks a block whose exceptions can be handled by catch."],
    },
  },
  'git-1': {
    title: ["Paczka do nadania","Packing a parcel"],
    example: ["Do pudełka wkładasz tylko wybrane zmiany. Przed zamknięciem sprawdź zawartość przez git diff --staged.","Pack only selected edits. Inspect the contents with git diff --staged before sealing."],
    terms: {
      'Staging': ["Zbiór zmian przygotowanych do następnego zapisu.","Changes prepared for the next snapshot."],
      'Commit': ["Zapis stanu projektu z opisem i odnośnikami do rodziców.","A snapshot with a message and parent references."],
    },
  },
  'git-2': {
    title: ["Dwa szkice tekstu","Two drafts"],
    example: ["Dwie osoby poprawiły ten sam akapit. Przeczytaj obie wersje i sprawdź, czy po połączeniu zachowujesz sens obu zmian.","Two editors changed the same paragraph. Read both drafts and test that the merged text preserves both intentions."],
    terms: {
      'Branch': ["Ruchomy wskaźnik na commit.","A movable pointer to a commit."],
      'Pull request': ["Propozycja połączenia zmian z miejscem na dyskusję i testy.","A proposed merge with discussion and checks."],
    },
  },
  'git-3': {
    title: ["Półka na szkice","A shelf for drafts"],
    example: ["Odłóż niedokończoną pracę na półkę przez git stash push -u. Po powrocie sprawdź listę przed przywróceniem szkicu.","Shelve unfinished work with git stash push -u. Inspect the list before restoring it."],
    terms: {
      'stash': ["Lokalny zapis odłożonych zmian.","Local storage for shelved changes."],
      'revert': ["Tworzy nowy commit odwracający wcześniejszą zmianę.","Creates a new commit reversing an earlier change."],
    },
  },
  'git-4': {
    title: ["Katalog biblioteczny","Library catalogue"],
    example: ["fetch odświeża katalog zdalnych gałęzi. Możesz porównać swój egzemplarz z origin/main przed połączeniem zmian.","fetch updates your remote catalogue. Compare your copy with origin/main before integrating changes."],
    terms: {
      'origin': ["Zwyczajowa nazwa zdalnego repozytorium po klonowaniu.","The usual remote name after cloning."],
      'SSH': ["Protokół umożliwiający szyfrowane połączenie z serwerem Git.","A protocol for encrypted connections to a Git server."],
    },
  },
  'git-5': {
    title: ["Historia redakcji","Editorial history"],
    example: ["Przed oceną nietypowego zdania sprawdź, kiedy je dodano. Opis zmiany może ujawnić ograniczenie, które nadal obowiązuje.","Before judging a strange sentence, check when it appeared. The commit message may reveal a constraint that still applies."],
    terms: {
      'blame': ["Wskazuje ostatnią zmianę każdej linii pliku.","Shows the most recent change to each line."],
      'rebase': ["Odtwarza zmiany na nowej podstawie, zwykle tworząc nowe identyfikatory.","Replays changes on a new base, usually producing new commit IDs."],
    },
  },
  'git-6': {
    title: ["Etykieta wydania","Release label"],
    example: ["Na etykiecie 2.4.1 ostatnia cyfra opisuje poprawkę. Usunięcie publicznej funkcji wymaga ostrzeżenia odbiorców zmianą pierwszej liczby.","On label 2.4.1 the last number marks a fix. Removing a public function calls for a major version change."],
    terms: {
      'SemVer': ["Konwencja numeracji według zgodności publicznego API.","Version numbering based on public API compatibility."],
      'Tag': ["Nazwa wskazująca wybrany punkt historii, np. v2.4.1.","A name marking a point in history such as v2.4.1."],
    },
  },
  'ts-1': {
    title: ["Formularz zgłoszenia","An application form"],
    example: ["Jeśli formularz wymaga imienia i liczby lat, zamiana pól miejscami może dać dwa błędy typów. Sprawdź to na obiekcie w edytorze.","Swap the name and age values on a form and watch the editor flag both fields."],
    terms: {
      'interface': ["Opisuje wymagany kształt obiektu.","Describes the expected shape of an object."],
      'type': ["Nadaje nazwę typowi, także unii kilku możliwości.","Names a type, including a union of alternatives."],
    },
  },
  'ts-2': {
    title: ["Pudełko z etykietą","A labelled box"],
    example: ["Pudełko z oznaczeniem T zapamiętuje rodzaj zawartości. Jeśli włożysz liczbę, typ wyniku po otwarciu także może być liczbą.","A box labelled T remembers the content type. Put a number in and the result of opening it can also be typed as a number."],
    terms: {
      'T': ["Parametr typu ustalany przy użyciu konstrukcji generycznej.","A type parameter resolved when using a generic."],
      'Pick': ["Tworzy typ z wybranych właściwości innego typu.","Builds a type from selected properties of another."],
    },
  },
  'ts-3': {
    title: ["Rozdzielnia przesyłek","Sorting mail"],
    example: ["Najpierw odczytaj etykietę status. Dopiero w przegródce success możesz sięgnąć po dane dostępne wyłącznie w tym wariancie.","Read the status label first. Only the success tray holds data specific to that variant."],
    terms: {
      'Union': ["Typ dopuszczający kilka alternatywnych postaci wartości.","A type allowing alternative value shapes."],
      'Type guard': ["Sprawdzenie zawężające możliwy typ w danej gałęzi.","A check that narrows the possible type in a branch."],
    },
  },
  'ts-4': {
    title: ["Nieopisany pakunek","An unmarked package"],
    example: ["Zanim użyjesz zawartości paczki jako tekstu, sprawdź typeof. Przy unknown kompilator przypomina o tym przed wywołaniem trim().","Check typeof before treating a parcel as text. With unknown the compiler requires a check before trim()."],
    terms: {
      'unknown': ["Przyjmuje dowolną wartość, lecz ogranicza jej użycie do czasu sprawdzenia.","Accepts any value but restricts operations before narrowing."],
      'never': ["Typ sytuacji bez możliwego wyniku, np. funkcji zawsze rzucającej wyjątek.","A type with no possible value, as for a function that always throws."],
    },
  },
  'ts-5': {
    title: ["Rezerwacja miejsca","Seat reservation"],
    example: ["Znajomość rodzaju fotela nie gwarantuje, że jest wolny. querySelector może zwrócić null nawet przy precyzyjnym typie elementu.","Knowing the seat type does not guarantee availability. Even a precisely typed querySelector may return null."],
    terms: {
      'HTMLInputElement': ["Typ pola input z właściwościami value i checked.","The input element type with value and checked properties."],
      'currentTarget': ["Element lub obiekt, do którego przypięto wykonywaną procedurę zdarzenia.","The object whose event listener is currently running."],
    },
  },
  'ts-6': {
    title: ["Spis dozwolonych nazw","List of accepted names"],
    example: ["Zamiast przepisywać nazwy kolorów z palety, wyprowadź typ z jej kluczy. Dodaj kolor i sprawdź podpowiedzi edytora.","Derive names from palette keys instead of copying them. Add a color and inspect autocomplete."],
    terms: {
      'keyof': ["Zwraca typ kluczy wskazanego typu obiektowego.","Produces the key type of an object type."],
      'as const': ["Zachowuje typy literałów i oznacza właściwości literału jako tylko do odczytu.","Preserves literal types and marks literal properties readonly."],
    },
  },
  'react-1': {
    title: ["Dwa liczniki na tablicy","Two scoreboards"],
    example: ["Ten sam projekt licznika wyświetl dwa razy z różnymi podpisami. Kliknij jeden i sprawdź, że drugi zachował swój wynik.","Render the same scoreboard twice with different labels. Click one and see the other keep its score."],
    terms: {
      'Props': ["Dane wejściowe przekazywane komponentowi przez rodzica.","Inputs supplied by a parent component."],
      'useState': ["Przechowuje lokalną wartość między renderowaniami i udostępnia funkcję aktualizacji.","Keeps a local value across renders and provides an updater."],
    },
  },
  'react-2': {
    title: ["Strojenie radia","Tuning a radio"],
    example: ["Przy zmianie stacji najpierw odłącz poprzedni kanał. Zwróć z efektu funkcję sprzątającą, żeby wiadomości się nie dublowały.","Disconnect the old station when tuning in to another. Return a cleanup function to avoid duplicate messages."],
    terms: {
      'useEffect': ["Synchronizuje komponent z zewnętrznym systemem po zatwierdzeniu renderowania.","Synchronizes a component with an external system after commit."],
      'Cleanup': ["Funkcja wycofująca poprzednią subskrypcję lub timer.","A function undoing a subscription or timer."],
    },
  },
  'react-3': {
    title: ["Tablica wyników","Shared score display"],
    example: ["Sędzia zgłasza punkt, a tablica oblicza kolejny wynik. Każdy ekran odczytuje ten sam wynik z kontekstu.","A referee reports a point and the scoreboard computes the next score. Each display reads the same context."],
    terms: {
      'Reducer': ["Funkcja wyliczająca nowy stan z poprzedniego stanu i akcji.","A function computing the next state from state and action."],
      'Context': ["Udostępnia wartość komponentom potomnym bez przekazywania jej przez każdy poziom.","Shares a value with descendants without passing it through every level."],
    },
  },
  'react-4': {
    title: ["Numer startowy","Race bib"],
    example: ["Biegacz zachowuje numer po zmianie pozycji. Nadaj wierszom klucze z ID i posortuj listę z otwartym polem edycji.","A runner keeps the same bib when overtaking. Key rows by ID and sort while editing one row."],
    terms: {
      'key': ["Identyfikator pomagający Reactowi rozpoznać element wśród rodzeństwa.","An identifier helping React match siblings across renders."],
      'Fragment': ["Grupuje elementy bez dodatkowego węzła DOM.","Groups elements without adding a DOM node."],
    },
  },
  'react-5': {
    title: ["Lustro wpisanego tekstu","Mirror of typed text"],
    example: ["Pole pokazuje wartość ze stanu jak lustro. Jeśli obsługa zmiany nie zapisze nowej litery, pole wróci do poprzedniego tekstu.","An input mirrors state. If its handler skips the new letter, the field returns to its previous text."],
    terms: {
      'value': ["Wartość wyświetlana przez kontrolowane pole.","The displayed value of a controlled input."],
      'onChange': ["Obsługa zmian pozwalająca zaktualizować stan podczas wpisywania.","A handler for updating state as the user types."],
    },
  },
  'react-6': {
    title: ["Przepis i dwa garnki","One recipe, two pots"],
    example: ["Dwa komponenty mogą użyć tego samego przepisu na licznik. Każde wywołanie własnego hooka z useState ma osobny stan.","Two components can follow the same counter recipe. Each custom hook call with useState has its own state."],
    terms: {
      'Custom hook': ["Funkcja zaczynająca się od use, która łączy logikę hooków.","A function starting with use that composes hook logic."],
      'useLocalStorage': ["Zwyczajowa nazwa własnego hooka łączącego stan z pamięcią przeglądarki.","A common custom hook name for connecting state to browser storage."],
    },
  },
  'react-7': {
    title: ["Adres mieszkania","Apartment address"],
    example: ["W adresie /kurs/42 część stała prowadzi do budynku, a 42 wybiera konkretną lekcję. Sprawdź, co zobaczy ktoś z błędnym numerem.","In /kurs/42 the fixed part identifies the building and 42 picks a lesson. Test an unknown number too."],
    terms: {
      'Route': ["Reguła dopasowująca widok do adresu URL.","A rule matching a view to a URL."],
      'useParams': ["Hook zwracający parametry aktualnie dopasowanej trasy.","A hook returning parameters of the matched route."],
    },
  },
  'node-1': {
    title: ["Punkty obsługi","Service desks"],
    example: ["Żądanie przechodzi przez kolejne stanowiska. Każde musi przekazać je dalej albo zakończyć obsługę odpowiedzią.","A request passes through desks. Each must hand it on or finish with a response."],
    terms: {
      'Middleware': ["Funkcja przetwarzająca żądanie w potoku Express.","A function processing a request in the Express pipeline."],
      'next()': ["Przekazuje sterowanie do kolejnej funkcji potoku.","Passes control to the next handler."],
    },
  },
  'node-2': {
    title: ["Kontrola formularza","Form inspection"],
    example: ["Przed zapisaniem zamówienia sprawdź liczbę sztuk. Formularz z wartością −1 powinien wrócić z wyjaśnieniem przy konkretnym polu.","Check quantity before saving an order. Return a form containing −1 with a field-specific explanation."],
    terms: {
      'Schema': ["Opis struktury i ograniczeń sprawdzanych w danych.","The shape and constraints checked against input."],
      'safeParse': ["Metoda Zod zwracająca wynik sukcesu albo informacje o błędach walidacji.","A Zod method returning success data or validation issues."],
    },
  },
  'node-3': {
    title: ["Sala i kuchnia","Dining room and kitchen"],
    example: ["Kelner odbiera zamówienie, kuchnia ustala sposób przygotowania. Po zmianie menu reguły gotowania pozostają w kuchni.","The waiter takes orders while the kitchen decides how to cook. Cooking rules stay in the kitchen when the menu changes."],
    terms: {
      'Controller': ["Tłumaczy żądanie HTTP na wywołanie logiki aplikacji.","Maps an HTTP request to application logic."],
      'Service': ["Warstwa wykonująca reguły biznesowe niezależnie od transportu.","A layer applying business rules independently of transport."],
    },
  },
  'node-4': {
    title: ["Adres dokumentu","Document address"],
    example: ["Najpierw złóż adres z folderu i nazwy pliku, potem odczytaj dokument. Sprawdź osobno błąd brakującego pliku.","Assemble an address from folder and file name, then read the document. Test a missing file separately."],
    terms: {
      'path.join': ["Łączy części ścieżki zgodnie z konwencją systemu.","Joins path segments using platform conventions."],
      'readFile': ["W fs/promises zwraca obietnicę zawartości pliku.","In fs/promises returns a promise for the file contents."],
    },
  },
  'node-5': {
    title: ["Zakładka w katalogu","Catalogue bookmark"],
    example: ["Gdy do katalogu trafiają nowe pozycje, numer strony może się przesunąć. Kursor pozwala wznowić od konkretnego rekordu.","New entries can shift page boundaries. A cursor resumes from a specific record."],
    terms: {
      'limit': ["Maksymalna liczba rekordów w porcji wyników.","Maximum records in one result page."],
      'offset': ["Liczba rekordów pomijanych przed zwróceniem strony.","Number of records skipped before returning a page."],
    },
  },
  'node-6': {
    title: ["Numer przesyłki","Tracking number"],
    example: ["Po numerze przesyłki znajdziesz wpisy z wielu sortowni. W logach tę rolę pełni identyfikator żądania.","A tracking code connects records from different depots. A request identifier connects logs the same way."],
    terms: {
      'Request ID': ["Wartość łącząca wpisy dotyczące jednego żądania.","A value linking logs for a single request."],
      'Readiness': ["Sygnał, czy instancja może już obsługiwać ruch.","A signal that an instance can accept traffic."],
    },
  },
  'db-1': {
    title: ["Biblioteka i wypożyczenia","Books and loans"],
    example: ["W wypożyczeniu zapisz numer książki. Poprawienie jej tytułu w katalogu wystarczy wtedy dla wszystkich wypożyczeń.","Store the book ID on each loan. Correct its title once in the catalogue for all loans."],
    terms: {
      'PRIMARY KEY': ["Kolumna lub zestaw kolumn jednoznacznie wskazujących wiersz.","Column or columns uniquely identifying a row."],
      'JOIN': ["Łączy wiersze z różnych źródeł według warunku.","Combines rows from sources according to a condition."],
    },
  },
  'db-2': {
    title: ["Plan przebudowy","Renovation plan"],
    example: ["Model opisuje docelowy układ mieszkania. Migracja podaje kroki prowadzące ze starego układu do nowego.","A model describes the intended floor plan. A migration lists steps from the old layout to the new one."],
    terms: {
      'ORM': ["Narzędzie mapujące dane relacyjne na konstrukcje języka programowania.","A tool mapping relational data to programming language constructs."],
      'Prisma Client': ["Biblioteka zapytań generowana na podstawie modeli Prisma.","Query library generated from Prisma models."],
    },
  },
  'db-3': {
    title: ["Korekta spisu","Editing a register"],
    example: ["Przed poprawieniem nazwiska znajdź właściwy wpis po ID. Sprawdź warunek przez SELECT, zanim użyjesz go w UPDATE.","Locate a record by ID before editing a surname. Check the condition with SELECT before UPDATE."],
    terms: {
      'WHERE': ["Wybiera wiersze spełniające warunek.","Selects rows matching a condition."],
      'UNIQUE': ["Ograniczenie zapobiegające powtórzeniu tej samej wartości niepustej.","A constraint preventing duplicate non-null values."],
    },
  },
  'db-4': {
    title: ["Paragony w kopertach","Receipts in envelopes"],
    example: ["Podziel paragony na dni, a potem dodaj kwoty w każdej kopercie. HAVING pozwala zostawić tylko dni powyżej ustalonej sumy.","Sort receipts by day, then total each envelope. HAVING keeps days above a chosen total."],
    terms: {
      'GROUP BY': ["Tworzy grupy według wspólnych wartości.","Groups rows by shared values."],
      'COUNT(*)': ["Liczy wszystkie wiersze w grupie.","Counts every row in the group."],
    },
  },
  'db-5': {
    title: ["Lista zapisów na zajęcia","Class registration"],
    example: ["Jeden kurs ma wielu uczniów, a uczeń wiele kursów. Każdy zapis to osobna para identyfikatorów w dzienniku.","Each class has many students and each student many classes. One pair of IDs records each enrollment."],
    terms: {
      'Junction table': ["Tabela pośrednia przechowująca powiązania między rekordami.","A table storing links between records."],
      'Transaction': ["Grupuje operacje tak, aby zatwierdzić je razem lub wycofać.","Groups operations for a joint commit or rollback."],
    },
  },
  'db-6': {
    title: ["Indeks na końcu książki","Book index"],
    example: ["Dla rzadkiego hasła opłaca się zajrzeć do indeksu. Jeśli hasło jest na prawie każdej stronie, szybsze może być czytanie po kolei.","An index helps with a rare word. For a word on almost every page a scan may be faster."],
    terms: {
      'B-tree': ["Uporządkowana struktura przyspieszająca m.in. wyszukiwanie zakresów.","An ordered structure supporting efficient range lookups."],
      'EXPLAIN ANALYZE': ["Uruchamia zapytanie i pokazuje rzeczywiste statystyki wykonania.","Executes a query and reports actual execution statistics."],
    },
  },
  'fullstack-1': {
    title: ["Wspólny słownik zespołu","Shared dictionary"],
    example: ["Gdy oba zespoły używają jednej definicji zamówienia, zmiana nazwy pola ujawnia miejsca wymagające poprawki podczas kompilacji.","With a shared order definition, renaming a field exposes affected code at compile time."],
    terms: {
      'Monorepo': ["Repozytorium zawierające kilka powiązanych projektów.","One repository holding multiple related projects."],
      'DTO': ["Struktura danych przekazywana między warstwami aplikacji.","A data structure exchanged between layers."],
    },
  },
  'fullstack-2': {
    title: ["Koperta z załącznikami","Envelope with attachments"],
    example: ["Formularz wysyła opis i zdjęcie w osobnych częściach jednej koperty. Po udanym zapisie odśwież listę zdjęć.","Send a caption and photo in separate parts of one envelope. Refresh the gallery when saving succeeds."],
    terms: {
      'FormData': ["Zbiera pola i pliki do wysłania w żądaniu.","Collects fields and files for a request."],
      'useMutation': ["Hook śledzący stan operacji zmieniającej dane.","A hook tracking an operation that changes data."],
    },
  },
  'fullstack-3': {
    title: ["Potwierdzenie z kasy","Cash register receipt"],
    example: ["Powrót kupującego do sklepu nie dowodzi zapłaty. Status zamówienia zmień po sprawdzeniu podpisanej wiadomości od operatora i stanu płatności.","A buyer returning to the store proves no payment. Verify the provider message and payment status before updating the order."],
    terms: {
      'Webhook': ["Powiadomienie HTTP wysłane przez usługę po zdarzeniu.","An HTTP notification sent by a service after an event."],
      'Idempotency': ["Ponowienie tej samej operacji zachowuje efekt pojedynczego wykonania.","Repeating the same operation preserves the effect of one execution."],
    },
  },
  'fullstack-4': {
    title: ["Wygasły bilet","Expired ticket"],
    example: ["Kiedy kilka żądań czeka na odnowienie biletu, uruchom jedno odświeżenie. Pozostałe mogą poczekać na jego wynik.","When several requests need a renewed ticket, start one refresh and let the rest await its result."],
    terms: {
      'Interceptor': ["Funkcja przetwarzająca żądanie lub odpowiedź klienta HTTP.","A function processing an HTTP client request or response."],
      '401': ["Status wskazujący brak prawidłowych danych uwierzytelniających.","Status indicating missing or invalid authentication."],
    },
  },
  'fullstack-5': {
    title: ["Dwie kontrole dokumentu","Two document checks"],
    example: ["Formularz podpowiada, co poprawić przed wysłaniem. Serwer sprawdza te same reguły także dla danych przesłanych poza formularzem.","The form suggests fixes before submission. The server checks the same rules even for data sent outside the form."],
    terms: {
      'Validation': ["Sprawdzenie zgodności danych z regułami wejścia.","Checking input against defined rules."],
      'Field error': ["Komunikat powiązany z konkretnym polem formularza.","A message associated with a specific field."],
    },
  },
  'next-1': {
    title: ["Karta dań i danie dnia","Menu and daily special"],
    example: ["Stałą kartę możesz wydrukować wcześniej. Dostępność dania dnia sprawdź w chwili zamówienia. Podobnie dobierasz moment generowania HTML.","Print the fixed menu ahead of time. Check today's special when ordering. Choose when to generate HTML the same way."],
    terms: {
      'SSR': ["Generowanie HTML na serwerze przy żądaniu.","Generating HTML on the server at request time."],
      'SSG': ["Przygotowanie statycznego HTML przed żądaniem użytkownika.","Preparing static HTML before a user request."],
    },
  },
  'next-2': {
    title: ["Rozmowa telefoniczna","An open call"],
    example: ["Po zestawieniu połączenia obie strony mogą mówić bez ponownego wybierania numeru. Po rozłączeniu trzeba uzgodnić brakujące wiadomości.","Once connected either party can speak without redialling. Reconcile missed messages after reconnecting."],
    terms: {
      'WebSocket': ["Protokół dwukierunkowej wymiany wiadomości przez trwałe połączenie.","Protocol for two-way messages over a persistent connection."],
      'Broadcast': ["Wysłanie zdarzenia do wielu odbiorców.","Sending an event to multiple recipients."],
    },
  },
  'next-3': {
    title: ["Tablica odjazdów","Departure board"],
    example: ["Tablica pokazuje ostatni odczyt, a osobny proces pobiera nowy rozkład. Zdecyduj, jak długo stary wynik jest użyteczny.","A board shows the latest reading while another process fetches the timetable. Decide how long old results remain useful."],
    terms: {
      'TTL': ["Czas pozostały do wygaśnięcia wpisu.","Time remaining before an entry expires."],
      'Worker': ["Proces odbierający zadania z kolejki i wykonujący je w tle.","A process consuming queued jobs in the background."],
    },
  },
  'next-4': {
    title: ["Recepcja hotelu","Hotel reception"],
    example: ["Recepcja kieruje prośby do różnych działów. Zdarzenie o wymeldowaniu może dotrzeć niezależnie do sprzątania i rozliczeń.","Reception routes requests to departments. A checkout event can reach housekeeping and billing independently."],
    terms: {
      'API Gateway': ["Wspólny punkt wejścia kierujący żądania do usług.","A shared entry point routing requests to services."],
      'Event': ["Komunikat informujący, że coś już się wydarzyło.","A message describing something that has happened."],
    },
  },
  'sec-1': {
    title: ["Odcisk zamiast oryginału","A fingerprint for comparison"],
    example: ["Przy logowaniu porównujesz odcisk podanego hasła z zapisanym wzorcem. Serwer nie potrzebuje odzyskiwać pierwotnego hasła.","At login compare a fingerprint of the supplied password with the stored record. The server need never recover the original."],
    terms: {
      'bcrypt': ["Funkcja haszowania haseł z regulowanym kosztem obliczeń.","A password hashing function with adjustable work factor."],
      'Salt': ["Losowy dodatek różnicujący skróty jednakowych haseł.","Random input that distinguishes hashes of identical passwords."],
    },
  },
  'sec-2': {
    title: ["Tekst na tabliczce","Text on a sign"],
    example: ["Imię gościa ma pozostać napisem na tabliczce. Użyj textContent, aby przeglądarka potraktowała je jako tekst.","A guest name belongs on a sign. Use textContent so the browser treats it as text."],
    terms: {
      'XSS': ["Wykonanie niezaufanego skryptu w kontekście strony.","Execution of untrusted script in a page context."],
      'CSRF': ["Niechciana operacja wymuszona przez obcą stronę z użyciem sesji użytkownika.","An unwanted action induced by another site using a user session."],
    },
  },
  'sec-3': {
    title: ["Identyfikator pracownika","Staff badge"],
    example: ["Przy wejściu pokazujesz identyfikator, ale dopiero uprawnienia decydują o dostępie do archiwum. Sprawdź je na serwerze przy każdej operacji.","A badge identifies you, but permissions decide who can open the archive. Check them on the server for each operation."],
    terms: {
      'RBAC': ["Model przypisujący uprawnienia rolom użytkowników.","A model assigning permissions to user roles."],
      'Access token': ["Poświadczenie przedstawiane przy dostępie do chronionego zasobu.","A credential presented to access a protected resource."],
    },
  },
  'sec-4': {
    title: ["Kolejka przy kasie","Checkout queue"],
    example: ["Nagły tłok przy kasie to powód do sprawdzenia ruchu. Jedna szybko wypełniona ankieta może jednak pochodzić z autouzupełniania.","A sudden rush calls for a traffic check. A single fast submission may simply come from autofill."],
    terms: {
      'Rate limit': ["Limit liczby operacji w zadanym czasie.","A cap on operations within a time period."],
      'False positive': ["Błędne uznanie poprawnej aktywności za nadużycie.","Legitimate activity mistakenly flagged as abuse."],
    },
  },
  'sec-5': {
    title: ["Zapieczętowana koperta","Sealed envelope"],
    example: ["Przeglądarka może dostarczyć kopertę z sesją, choć skrypt strony nie może jej otworzyć. To rozróżnienie wyjaśnia HttpOnly.","A browser can deliver a session envelope even if page scripts cannot open it. This explains HttpOnly."],
    terms: {
      'Secure': ["Ogranicza wysyłanie ciasteczka do bezpiecznych połączeń, zwykle HTTPS.","Restricts cookie transmission to secure connections, typically HTTPS."],
      'SameSite': ["Reguluje wysyłanie ciasteczka w kontekście innych witryn.","Controls cookie transmission in cross-site contexts."],
    },
  },
  'test-1': {
    title: ["Waga kontrolna","Calibration weights"],
    example: ["Sprawdź wagę znanym odważnikiem. Dla funkcji rabatowej ustal wcześniej, że 10% ze 100 zostawia 90, i porównaj wynik.","Use a known weight. For a discount function decide in advance that 10% off 100 leaves 90 and compare the result."],
    terms: {
      'Assertion': ["Warunek, którego niespełnienie powoduje błąd testu.","A condition that fails the test if unmet."],
      'Vitest': ["Narzędzie uruchamiające testy JavaScript i TypeScript.","A runner for JavaScript and TypeScript tests."],
    },
  },
  'test-2': {
    title: ["Próba z perspektywy widza","Audience rehearsal"],
    example: ["Znajdź przycisk po nazwie widocznej dla użytkownika. Po kliknięciu sprawdź komunikat na ekranie, nawet jeśli zmieniła się budowa komponentu.","Find a button by its accessible name. After clicking, verify the message on screen even if component internals changed."],
    terms: {
      'getByRole': ["Wyszukuje element po roli dostępności i opcjonalnie nazwie.","Finds an element by accessible role and optional name."],
      'userEvent': ["Biblioteka symulująca sekwencje działań użytkownika.","A library simulating sequences of user interactions."],
    },
  },
  'test-3': {
    title: ["Próbna podróż","Trial journey"],
    example: ["Przejdź cały proces zakupu biletu w środowisku testowym. Po odświeżeniu sprawdź numer rezerwacji, żeby wykryć brak zapisu.","Buy a ticket in a test environment. Reload and verify the booking number to catch missing persistence."],
    terms: {
      'E2E': ["Test obejmujący cały przepływ przez współpracujące części systemu.","A test covering a complete flow across system parts."],
      'Locator': ["Opis sposobu odnalezienia elementu przez Playwright.","A Playwright description of how to find an element."],
    },
  },
  'test-4': {
    title: ["Przekazanie pałeczki","Relay handoff"],
    example: ["Sprawdzaj przekazanie danych między API i bazą. Wyślij nowy rekord, po czym odczytaj go osobnym żądaniem po ID.","Test the handoff between API and database. Create a record and retrieve it by ID in a separate request."],
    terms: {
      'Supertest': ["Biblioteka do wysyłania żądań testowych do aplikacji HTTP.","A library for testing HTTP applications with requests."],
      'Fixture': ["Przygotowany stan lub zestaw danych potrzebny do testu.","Prepared state or data needed by a test."],
    },
  },
  'devops-1': {
    title: ["Forma do pieczenia","A baking mould"],
    example: ["Z jednej formy powstaje wiele wypieków. Z jednego obrazu uruchomisz kilka kontenerów, a każdy otrzyma własną warstwę zapisu.","One mould makes many cakes. One image can start several containers, each with a writable layer."],
    terms: {
      'Dockerfile': ["Instrukcje budowania obrazu kontenera.","Instructions for building a container image."],
      'CI': ["Automatyczne sprawdzanie integrowanych zmian w kodzie.","Automated checks when integrating code changes."],
    },
  },
  'devops-2': {
    title: ["Portier w biurowcu","Office concierge"],
    example: ["DNS podaje adres budynku. Po dotarciu żądania Nginx może skierować ruch z /api do odpowiedniego procesu aplikacji.","DNS gives the building address. At arrival Nginx can route /api traffic to the right process."],
    terms: {
      'VPS': ["Wirtualny serwer z wydzielonym środowiskiem systemowym.","A virtual server with its own operating environment."],
      'Reverse proxy': ["Serwer odbierający żądania w imieniu usług zaplecza.","A server accepting requests on behalf of backend services."],
    },
  },
  'devops-3': {
    title: ["Próbna ewakuacja","Recovery drill"],
    example: ["Kopia zapasowa przypomina plan ewakuacji. Odtwórz bazę w osobnym środowisku i zmierz czas powrotu do działania.","A backup resembles an evacuation plan. Restore in an isolated environment and time the recovery."],
    terms: {
      'pg_dump': ["Program eksportujący logiczną zawartość bazy PostgreSQL.","A tool exporting the logical contents of a PostgreSQL database."],
      'Alert': ["Powiadomienie wywoływane po spełnieniu określonego warunku monitorowania.","A notification triggered by a monitoring condition."],
    },
  },
  'devops-4': {
    title: ["Zmiana warty","Shift handover"],
    example: ["Nowy pracownik zaczyna przyjmować sprawy, zanim poprzedni zakończy dyżur. Daj staremu procesowi czas na obsługę rozpoczętych żądań.","A new worker starts taking calls before the old shift ends. Give the old process time to finish pending requests."],
    terms: {
      'PM2': ["Menedżer procesów nadzorujący aplikacje Node.js.","A process manager supervising Node.js apps."],
      'Cluster': ["Tryb pracy z wieloma procesami obsługującymi ruch aplikacji.","A mode where several processes serve application traffic."],
    },
  },
  'career-1': {
    title: ["Próbka pracy","Work sample"],
    example: ["Pokaż jeden działający projekt jak próbkę w warsztacie. Opisz decyzję, ograniczenie i test, który potwierdza wynik.","Exhibit a working project like a workshop sample. Describe a decision, a constraint and a test proving the outcome."],
    terms: {
      'README': ["Dokument objaśniający cel, uruchomienie i użycie projektu.","A document explaining purpose, setup and usage."],
      'Live coding': ["Rozwiązywanie zadania z kodem na oczach rozmówcy.","Solving a coding task in front of an interviewer."],
    },
  },
  'career-2': {
    title: ["Głośne planowanie trasy","Thinking aloud"],
    example: ["Przed podróżą ustalasz cel i ograniczenia. Na rozmowie najpierw uzgodnij przykład wejścia i wynik dla pustej listy.","Before travelling clarify goals and constraints. In an interview agree on an input example and the result for an empty list."],
    terms: {
      'Edge case': ["Przypadek graniczny ujawniający błędne założenia rozwiązania.","A boundary case exposing faulty assumptions."],
      'Trade-off': ["Korzyść uzyskana kosztem innej cechy, np. szybkość za dodatkową pamięć.","A benefit gained at a cost, such as speed for extra memory."],
    },
  },
  'career-3': {
    title: ["Plan krótkiej wyprawy","Planning a short trip"],
    example: ["Z listy miejsc wybierz te, które pomogą osiągnąć cel wyprawy. Po powrocie oceń sposób planowania kolejnej trasy.","Choose stops supporting the trip goal. On return review how to plan the next route."],
    terms: {
      'Sprint': ["Ograniczony czasowo okres pracy zespołu Scrum nad celem.","A timeboxed period of Scrum work towards a goal."],
      'Backlog': ["Uporządkowana lista potrzebnych zmian produktu.","An ordered list of product improvements."],
    },
  },
  'career-4': {
    title: ["Szukanie w słowniku","Dictionary search"],
    example: ["Otwórz słownik w połowie i odrzuć część, w której nie może być hasła. Taki krok wymaga uporządkowanych danych.","Open a dictionary halfway and discard the half that cannot hold the word. This requires sorted data."],
    terms: {
      'O(n)': ["Liniowa górna granica wzrostu kosztu wraz z rozmiarem wejścia.","A linear upper bound on cost growth with input size."],
      'O(log n)': ["Logarytmiczne ograniczenie kosztu, typowe przy stałym zmniejszaniu zakresu o połowę.","A logarithmic bound typical of repeatedly halving a search range."],
    },
  },
};

export function lessonNote(id: string, language: string) {
  const note = Object.hasOwn(notes, id) ? notes[id] : undefined;
  if (!note) return undefined;
  const i = language === 'en' ? 1 : 0;
  return {
    analogyTitle: note.title[i],
    analogyText: note.example[i],
    glossary: Object.entries(note.terms).map(([term, definition]) => ({
      term: term === 'Parameter' && i === 0 ? 'Parametr' : term, simpleDefinition: definition[i],
    })),
  };
}
