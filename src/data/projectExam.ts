// Each case is an independent judgement about the same course project.
type Case = [pl: string, en: string, correct: boolean, whyPL: string, whyEN: string];
export const projectExam: Case[][] = [
  [
    [
      'Kod 404 potwierdza, że przeglądarka dostała odpowiedź HTTP.',
      'A 404 confirms the browser got an HTTP response.',
      true,
      'Serwer odpowiedział, ale nie znalazł zasobu.',
      'The server replied but did not find the resource.',
    ],
    [
      'Plik .env można dołączyć do folderu public.',
      'The .env file belongs in public.',
      false,
      'Folder public może trafić do przeglądarki.',
      'Public files may reach the browser.',
    ],
  ],
  [
    [
      'Placeholder zastępuje widoczną etykietę.',
      'A placeholder replaces a visible label.',
      false,
      'Znika po wpisaniu wartości.',
      'It disappears as soon as you type.',
    ],
    [
      'Dwa terminy mogą mieć to samo id pola.',
      'Two date controls can share an ID.',
      false,
      'Każdy identyfikator musi być unikalny w dokumencie.',
      'IDs must be unique within the document.',
    ],
  ],
  [
    [
      'flex-wrap pozwala przenieść przycisk do kolejnego wiersza.',
      'flex-wrap can move a button onto a new row.',
      true,
      'Użyj wartości wrap przy małej szerokości.',
      'Use wrap for narrow containers.',
    ],
    [
      'Przy content-box padding zwiększa zewnętrzną szerokość pola o ustalonej szerokości.',
      'With content-box, padding adds to a fixed field width.',
      true,
      'Poziomy padding dolicza się po obu stronach.',
      'Horizontal padding adds on both sides.',
    ],
  ],
  [
    [
      'trim() zmienia oryginalny napis.',
      'trim() changes the original string.',
      false,
      'Zwraca nowy napis.',
      'It returns a new string.',
    ],
    [
      'Obsługa submit obejmuje też zatwierdzenie formularza Enterem.',
      'A submit handler covers submitting the form with Enter.',
      true,
      'Reaguje na wysłanie formularza.',
      'It handles the form submission event.',
    ],
  ],
  [
    [
      'git add publikuje filtr na GitHubie.',
      'git add publishes the filter on GitHub.',
      false,
      'Przygotowuje pliki do commitu.',
      'It stages files for a commit.',
    ],
    [
      'git diff --staged pokazuje zawartość przygotowaną względem HEAD.',
      'git diff --staged compares staged changes with HEAD.',
      true,
      'Sprawdzisz tak zmiany przed commitem.',
      'Review changes this way before committing.',
    ],
  ],
  [
    [
      'Pole due?: string może być pominięte.',
      'A due?: string property can be omitted.',
      true,
      'Znak zapytania oznacza opcjonalność.',
      'The question mark makes it optional.',
    ],
    [
      'Rzutowanie as Task sprawdzi dane z sieci w czasie działania.',
      'Casting as Task validates network data at runtime.',
      false,
      'Dane z API wymagają walidacji w czasie działania.',
      'API input needs runtime validation.',
    ],
  ],
  [
    [
      'Indeks jest stabilnym kluczem podczas sortowania zadań.',
      'Array indices are stable task keys during sorting.',
      false,
      'Po sortowaniu indeks może oznaczać inne zadanie.',
      'After sorting the same index may identify another task.',
    ],
    [
      'Po zmianie stanu React może ponownie wyrenderować listę.',
      'Updating state can rerender the list.',
      true,
      'Przekaż nową tablicę do settera.',
      'Pass a new array to the setter.',
    ],
  ],
  [
    [
      'Serwer powinien ponownie sprawdzić tytuł mimo required.',
      'The server should validate the title even with required.',
      true,
      'Klienci mogą wysłać dane poza formularzem.',
      'Clients can submit outside the form.',
    ],
    [
      'Po utworzeniu zadania odpowiedź 201 jest właściwa.',
      '201 is appropriate after creating a task.',
      true,
      'Oznacza utworzenie zasobu.',
      'It indicates resource creation.',
    ],
  ],
  [
    [
      'ORDER BY due zawsze gwarantuje kolejność zadań z tą samą datą.',
      'ORDER BY due guarantees the order of tied dates.',
      false,
      'Dodaj unikalny drugi klucz sortowania.',
      'Add a unique tie breaker.',
    ],
    [
      'COUNT(due) liczy także rekordy z NULL w due.',
      'COUNT(due) includes NULL dates.',
      false,
      'COUNT(*) obejmuje wszystkie wiersze.',
      'COUNT(*) counts all rows.',
    ],
  ],
  [
    [
      'Identyfikator właściciela należy ustalić na podstawie zweryfikowanej sesji.',
      'Use a verified session to establish ownership.',
      true,
      'Serwer ustala tożsamość dla każdej operacji.',
      'The server establishes identity on each operation.',
    ],
    [
      'Ukryty przycisk usuwania zapewnia wystarczającą kontrolę dostępu.',
      'Hiding delete provides sufficient access control.',
      false,
      'Uprawnienia musi sprawdzić serwer.',
      'The server must check permissions.',
    ],
  ],
  [
    [
      'fetch zawsze odrzuca obietnicę przy statusie 500.',
      'fetch always rejects its promise on HTTP 500.',
      false,
      'Sprawdź response.ok.',
      'Check response.ok.',
    ],
    [
      'Po błędzie sieci warto zachować treść zadania.',
      'Keep the draft after network failure.',
      true,
      'Użytkownik może ponowić próbę bez przepisywania.',
      'Users can retry without retyping.',
    ],
  ],
  [
    [
      'Test może sprawdzić stan listy po drugim kliknięciu.',
      'A test can assert list state after a second click.',
      true,
      'Sprawdzaj obserwowalne zachowanie.',
      'Test observable behavior.',
    ],
    [
      'Udany test /health dowodzi, że zapis do bazy działa.',
      'A passing /health proves database writes work.',
      false,
      'Starter sprawdza jedynie dostępność procesu.',
      'The starter checks process availability only.',
    ],
  ],
  [
    [
      'W chmurze zawsze trzeba wymusić port 3000.',
      'Always force port 3000 in the cloud.',
      false,
      'Odczytaj PORT przydzielony przez usługę.',
      'Read the port assigned by the service.',
    ],
    [
      'Po przywróceniu wydania należy powtórzyć testy dostępności.',
      'Repeat smoke tests after a rollback.',
      true,
      'Potwierdź stan przywróconej wersji.',
      'Confirm the restored version works.',
    ],
  ],
  [
    [
      'SSE przesyła zdarzenia z serwera do klienta.',
      'SSE sends events from server to client.',
      true,
      'Zapis możesz wykonać osobnym POST.',
      'Writes can use a separate POST.',
    ],
    [
      'Po zamknięciu karty serwer powinien zachować jej aktywną subskrypcję na stałe.',
      'The server should permanently keep subscriptions for disconnected tabs.',
      false,
      'Zwolnij zasoby po rozłączeniu.',
      'Release resources on disconnect.',
    ],
  ],
  [
    [
      'Link do prywatnego repozytorium jest dostępny dla każdego rekrutera.',
      'A private repo link works for every recruiter.',
      false,
      'Dostęp zależy od uprawnień.',
      'Access depends on permissions.',
    ],
    [
      'W opisie testu warto podać warunki i obserwowany wynik.',
      'Include test conditions and an observed outcome.',
      true,
      'Ułatwia to powtórzenie testu.',
      'This helps reproduce the test.',
    ],
  ],
];
