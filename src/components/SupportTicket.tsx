import React, { useState } from 'react';
import { Copy, Check, Download, FileCode, GitCompare, TerminalSquare } from 'lucide-react';

const tickets = {
  'fullstack-1': {
    id: 'INC-FS-101',
    severity: 'P1 · API & State Sync',
    pl: [
      'Klikam Zapisz i nic się nie dzieje',
      'W formularzu Tasks wpisz tytuł i kliknij Save. W DevTools → Network otwórz POST /api/tasks. Porównaj Payload, status i Response z tym, czego oczekuje metoda do_POST w pliku workshop.py.',
      'Popraw wysyłane pole. Przy pustym tytule pokaż błąd i zachowaj wpisany tekst. Potem rozwiąż drugie zgłoszenie bez podpowiedzi: serwer zapisał zadanie, ale ekran wciąż pokazuje błąd.',
      'Po udanym zapisie tytuł pojawia się raz, również po odświeżeniu. Błędne żądanie niczego nie dopisuje.',
    ],
    en: [
      'I click Save and nothing happens',
      'Type a title in Tasks and click Save. Open POST /api/tasks in DevTools → Network. Compare Payload, status and Response with do_POST in workshop.py.',
      'Fix the submitted field. Show an error for an empty title and preserve the input. Then investigate a second ticket on your own: the server saved the task but the screen still shows an error.',
      'A successful save lists the title once, even after refresh. An invalid request adds nothing.',
    ],
  },
  'fullstack-2': {
    id: 'INC-FS-204',
    severity: 'P1 · Idempotency & Race Condition',
    pl: [
      'Dlaczego mam dwa zamówienia?',
      'Kliknij Place order dwa razy szybko, a potem Retry same request. W Network porównaj klucze żądań i zwrócone identyfikatory.',
      'Zablokuj ponowne kliknięcie podczas zapisu i pokaż stan oczekiwania. Po stronie SQLite zapewnij unikalność request_key i przy ponowieniu zwróć identyfikator istniejącego zamówienia. Dla nowego zakupu wygeneruj nowy klucz, a do przycisku Retry zachowaj poprzedni.',
      'Przy działającym serwerze uruchom w drugim terminalu python workshop.py --orders. Dwa równoczesne żądania z tym samym kluczem tworzą jeden rekord. Ponowienie daje to samo ID, a kolejny zakup daje nowe.',
    ],
    en: [
      'Why are there two orders?',
      'Double-click Place order, then click Retry same request. Compare request keys and returned IDs in Network.',
      'Disable repeated clicks while saving and display a pending state. Enforce unique request_key values in SQLite and return the existing order ID on retry. Generate a fresh key for a new purchase and keep the previous one for Retry.',
      'With the server running, run python workshop.py --orders in a second terminal. Concurrent requests with the same key create one record. A retry returns the same ID and a new purchase gets a new ID.',
    ],
  },
  'html-5': {
    id: 'INC-A11Y-305',
    severity: 'P2 · Keyboard & Focus Management',
    pl: [
      'Czy formularz działa z klawiatury?',
      'Odłóż mysz. W sekcji Contact spróbuj przejść klawiszem Tab od pola Email do Send. Wyślij pusty formularz i sprawdź, gdzie znajduje się fokus.',
      'Połącz label z polem email. Użyj natywnego przycisku submit i obsłuż submit na formularzu. Powiąż komunikat błędu z polem, ustaw aria-invalid i po błędzie skieruj fokus do pola. Zachowaj widoczny obrys fokusu.',
      'Samą klawiaturą wyślij błędny adres, popraw go i wyślij ponownie. W drzewie dostępności sprawdź nazwę pola i opis błędu.',
    ],
    en: [
      'Can I submit this form with a keyboard?',
      'Put the mouse aside. In Contact, try to Tab from Email to Send. Submit an empty form and check where focus lands.',
      'Associate a label with the email field. Use a native submit button and handle the form submit event. Associate the error with the field, set aria-invalid and focus the invalid input. Keep the focus outline visible.',
      'Using only the keyboard, submit an invalid address, correct it and submit again. Inspect the accessible name and error description in the accessibility tree.',
    ],
  },
  'db-2': {
    id: 'INC-DB-412',
    severity: 'P1 · Schema Migration & Constraints',
    pl: [
      'Dodaj status do 500 istniejących zadań',
      'Uruchom python workshop.py --migration. Test przygotuje osobną bazę SQLite w pamięci, wstawi 500 zadań i wykona SQL ze zmiennej MIGRATION. Przeczytaj pierwszą nieudaną asercję.',
      'Zmień migrację tak, aby dotychczasowe i nowe zadania otrzymały status open. Ogranicz dozwolone wartości do open i done. Uruchom test ponownie.',
      'Zostają wszystkie identyfikatory i tytuły. Nowy wpis bez podanego statusu jest otwarty. Filtr done zwraca tylko zamknięte zadanie.',
    ],
    en: [
      'Add a status to 500 existing tasks',
      'Run python workshop.py --migration. The test creates a separate in-memory SQLite database, seeds 500 tasks and runs the SQL in MIGRATION. Read the first failing assertion.',
      'Change the migration so existing and new tasks default to open. Restrict values to open and done. Run the test again.',
      'Every original ID and title survives. A new task defaults to open. Filtering by done returns only the closed task.',
    ],
  },
};

export function SupportTicket({ lessonId, isEn }: { lessonId: string; isEn: boolean }) {
  const [copiedCmd, setCopiedCmd] = useState(false);

  if (!Object.hasOwn(tickets, lessonId)) return null;

  const ticketEntry = tickets[lessonId as keyof typeof tickets];
  const [title, reproduce, repair, verify] = ticketEntry[isEn ? 'en' : 'pl'];
  const commandText = lessonId === 'db-2' ? 'python workshop.py --migration' : 'python workshop.py';

  const handleCopyCommand = () => {
    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(commandText);
      setCopiedCmd(true);
      setTimeout(() => setCopiedCmd(false), 2000);
    }
  };

  const stepLabels = isEn
    ? ['01 · Reproduction & Diagnostics', '02 · Code Fix & Implementation', '03 · Verification & Regression']
    : ['01 · Reprodukcja i Diagnostyka', '02 · Naprawa Kodu i Implementacja', '03 · Weryfikacja i Regresja'];

  const stepItems = [reproduce, repair, verify];

  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900/90 overflow-hidden text-slate-100">
      {/* Top Issue Tracker Bar */}
      <div className="px-5 py-3.5 border-b border-slate-800/90 bg-slate-950/70 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-[11px] font-mono text-slate-400">
          <TerminalSquare className="h-3.5 w-3.5 text-indigo-400 shrink-0" />
          <span className="font-semibold text-indigo-300 tabular-nums">{ticketEntry.id}</span>
          <span className="text-slate-700">·</span>
          <span>{isEn ? 'Production Support Ticket' : 'Zgłoszenie Produkcyjne Supportu'}</span>
          <span className="text-slate-700">·</span>
          <span className="text-slate-300">{ticketEntry.severity}</span>
        </div>
        <span className="text-[11px] font-mono text-amber-300 tabular-nums">
          {isEn ? 'Status: Open · Local Python 3 Lab' : 'Status: Otwarte · Lokalne Lab Python 3'}
        </span>
      </div>

      <div className="p-5 space-y-4">
        <div>
          <h3 className="text-base sm:text-lg font-bold text-white tracking-tight">{title}</h3>
          <p className="mt-1.5 text-xs sm:text-sm text-slate-300 leading-relaxed">
            {isEn
              ? 'Download the Python 3 lab and edit it in your editor. In its folder run '
              : 'Pobierz laboratorium dla Pythona 3 i otwórz plik w edytorze. W jego folderze uruchom '}
            <code className="px-1.5 py-0.5 rounded bg-slate-950 border border-slate-800 font-mono text-xs text-indigo-300">
              {commandText}
            </code>
            .
            {lessonId !== 'db-2' &&
              (isEn
                ? ' Open http://127.0.0.1:8765 and restart the server after edits.'
                : ' Otwórz http://127.0.0.1:8765. Po zmianach uruchom serwer ponownie.')}
          </p>
        </div>

        {/* Copyable CLI Runner Strip */}
        <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800/90">
          <div className="flex items-center gap-2 text-xs font-mono text-slate-300 truncate">
            <span className="text-slate-500 select-none">$</span>
            <code className="text-indigo-300">{commandText}</code>
          </div>
          <button
            type="button"
            onClick={handleCopyCommand}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700/80 text-[11px] font-semibold text-slate-300 hover:text-white transition-colors shrink-0 cursor-pointer"
          >
            {copiedCmd ? (
              <>
                <Check className="h-3 w-3 text-emerald-400" />
                <span className="text-emerald-300">{isEn ? 'Copied' : 'Skopiowano'}</span>
              </>
            ) : (
              <>
                <Copy className="h-3 w-3 text-slate-400" />
                <span>{isEn ? 'Copy CLI' : 'Kopiuj komendę'}</span>
              </>
            )}
          </button>
        </div>

        {/* Structured Steps */}
        <ol className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {stepItems.map((stepText, idx) => (
            <li
              key={idx}
              className="rounded-xl border border-slate-800/90 bg-slate-950/60 p-3.5 flex flex-col justify-between"
            >
              <div>
                <div className="text-[10px] font-mono uppercase tracking-wider text-indigo-400 mb-1.5 tabular-nums">
                  {stepLabels[idx]}
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">{stepText}</p>
              </div>
            </li>
          ))}
        </ol>

        {/* Action Bar: Download Workshop & Reference Diff */}
        <div className="pt-2 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
          <a
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 px-4 py-2 text-xs font-semibold text-white transition-colors"
            download="workshop.py"
            href="/labs/tickets/workshop.py"
          >
            <Download className="h-3.5 w-3.5" />
            <span>{isEn ? 'Download workshop.py' : 'Pobierz workshop.py'}</span>
          </a>

          <details className="group text-xs text-slate-300">
            <summary className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white font-medium transition-colors">
              <GitCompare className="h-3.5 w-3.5 text-indigo-400" />
              <span>{isEn ? 'Compare after testing' : 'Porównaj po wykonaniu testów'}</span>
            </summary>
            <div className="mt-2 p-2.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between gap-3">
              <span className="text-[11px] text-slate-400 flex items-center gap-1.5">
                <FileCode className="h-3.5 w-3.5 text-indigo-400 shrink-0" />
                <span>solution.diff</span>
              </span>
              <a
                className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 underline"
                href="/labs/tickets/solution.diff"
                download
              >
                {isEn ? 'Download the reference changes' : 'Pobierz wzorcowe zmiany w kodzie'}
              </a>
            </div>
          </details>
        </div>
      </div>
    </section>
  );
}
