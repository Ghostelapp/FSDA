const tickets = {
  'fullstack-1': {
    pl: ['Klikam Zapisz i nic się nie dzieje', 'W formularzu Tasks wpisz tytuł i kliknij Save. W DevTools → Network otwórz POST /api/tasks. Porównaj Payload, status i Response z tym, czego oczekuje metoda do_POST w pliku workshop.py.', 'Popraw wysyłane pole. Przy pustym tytule pokaż błąd i zachowaj wpisany tekst. Potem rozwiąż drugie zgłoszenie bez podpowiedzi: serwer zapisał zadanie, ale ekran wciąż pokazuje błąd.', 'Po udanym zapisie tytuł pojawia się raz, również po odświeżeniu. Błędne żądanie niczego nie dopisuje.'],
    en: ['I click Save and nothing happens', 'Type a title in Tasks and click Save. Open POST /api/tasks in DevTools → Network. Compare Payload, status and Response with do_POST in workshop.py.', 'Fix the submitted field. Show an error for an empty title and preserve the input. Then investigate a second ticket on your own: the server saved the task but the screen still shows an error.', 'A successful save lists the title once, even after refresh. An invalid request adds nothing.'],
  },
  'fullstack-2': {
    pl: ['Dlaczego mam dwa zamówienia?', 'Kliknij Place order dwa razy szybko, a potem Retry same request. W Network porównaj klucze żądań i zwrócone identyfikatory.', 'Zablokuj ponowne kliknięcie podczas zapisu i pokaż stan oczekiwania. Po stronie SQLite zapewnij unikalność request_key i przy ponowieniu zwróć identyfikator istniejącego zamówienia. Dla nowego zakupu wygeneruj nowy klucz, a do przycisku Retry zachowaj poprzedni.', 'Przy działającym serwerze uruchom w drugim terminalu python workshop.py --orders. Dwa równoczesne żądania z tym samym kluczem tworzą jeden rekord. Ponowienie daje to samo ID, a kolejny zakup daje nowe.'],
    en: ['Why are there two orders?', 'Double-click Place order, then click Retry same request. Compare request keys and returned IDs in Network.', 'Disable repeated clicks while saving and display a pending state. Enforce unique request_key values in SQLite and return the existing order ID on retry. Generate a fresh key for a new purchase and keep the previous one for Retry.', 'With the server running, run python workshop.py --orders in a second terminal. Concurrent requests with the same key create one record. A retry returns the same ID and a new purchase gets a new ID.'],
  },
  'html-5': {
    pl: ['Czy formularz działa z klawiatury?', 'Odłóż mysz. W sekcji Contact spróbuj przejść klawiszem Tab od pola Email do Send. Wyślij pusty formularz i sprawdź, gdzie znajduje się fokus.', 'Połącz label z polem email. Użyj natywnego przycisku submit i obsłuż submit na formularzu. Powiąż komunikat błędu z polem, ustaw aria-invalid i po błędzie skieruj fokus do pola. Zachowaj widoczny obrys fokusu.', 'Samą klawiaturą wyślij błędny adres, popraw go i wyślij ponownie. W drzewie dostępności sprawdź nazwę pola i opis błędu.'],
    en: ['Can I submit this form with a keyboard?', 'Put the mouse aside. In Contact, try to Tab from Email to Send. Submit an empty form and check where focus lands.', 'Associate a label with the email field. Use a native submit button and handle the form submit event. Associate the error with the field, set aria-invalid and focus the invalid input. Keep the focus outline visible.', 'Using only the keyboard, submit an invalid address, correct it and submit again. Inspect the accessible name and error description in the accessibility tree.'],
  },
  'db-2': {
    pl: ['Dodaj status do 500 istniejących zadań', 'Uruchom python workshop.py --migration. Test przygotuje osobną bazę SQLite w pamięci, wstawi 500 zadań i wykona SQL ze zmiennej MIGRATION. Przeczytaj pierwszą nieudaną asercję.', 'Zmień migrację tak, aby dotychczasowe i nowe zadania otrzymały status open. Ogranicz dozwolone wartości do open i done. Uruchom test ponownie.', 'Zostają wszystkie identyfikatory i tytuły. Nowy wpis bez podanego statusu jest otwarty. Filtr done zwraca tylko zamknięte zadanie.'],
    en: ['Add a status to 500 existing tasks', 'Run python workshop.py --migration. The test creates a separate in-memory SQLite database, seeds 500 tasks and runs the SQL in MIGRATION. Read the first failing assertion.', 'Change the migration so existing and new tasks default to open. Restrict values to open and done. Run the test again.', 'Every original ID and title survives. A new task defaults to open. Filtering by done returns only the closed task.'],
  },
};

export function SupportTicket({lessonId, isEn}: {lessonId: string; isEn: boolean}) {
  if (!Object.hasOwn(tickets, lessonId)) return null;
  const [title, reproduce, repair, verify] = tickets[lessonId as keyof typeof tickets][isEn ? 'en' : 'pl'];
  return <section className="space-y-3 rounded-xl border border-indigo-500/40 bg-slate-900 p-4 text-slate-100">
    <h3 className="font-bold">{title}</h3>
    <p>{isEn ? 'Download the Python 3 lab and edit it in your editor. In its folder run ' : 'Pobierz laboratorium dla Pythona 3 i otwórz plik w edytorze. W jego folderze uruchom '}
      <code>{lessonId === 'db-2' ? 'python workshop.py --migration' : 'python workshop.py'}</code>.
      {lessonId !== 'db-2' && (isEn ? ' Open http://127.0.0.1:8765 and restart the server after edits.' : ' Otwórz http://127.0.0.1:8765. Po zmianach uruchom serwer ponownie.')}
    </p>
    <ol className="list-decimal space-y-2 pl-5"><li>{reproduce}</li><li>{repair}</li><li>{verify}</li></ol>
    <a className="inline-block rounded border border-indigo-400 px-3 py-2" download="workshop.py" href="/labs/tickets/workshop.py">{isEn ? 'Download workshop.py' : 'Pobierz workshop.py'}</a>
    <details><summary className="cursor-pointer">{isEn ? 'Compare after testing' : 'Porównaj po wykonaniu testów'}</summary>
      <a className="underline" href="/labs/tickets/solution.diff" download>{isEn ? 'Download the reference changes' : 'Pobierz wzorcowe zmiany w kodzie'}</a>
    </details>
  </section>;
}
