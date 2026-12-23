import { Project } from '../types';
import { PROJECT_SOURCES_PART_1 } from './projectSourcesPart1';
import { PROJECT_SOURCES_PART_2 } from './projectSourcesPart2';
import { PROJECT_SOURCES_PART_3 } from './projectSourcesPart3';
import { buildFileTreeFromSources, getProjectFolderSlug } from '../utils/projectPackager';

const ALL_PROJECT_SOURCES = {
  ...PROJECT_SOURCES_PART_1,
  ...PROJECT_SOURCES_PART_2,
  ...PROJECT_SOURCES_PART_3,
};

const RAW_PROJECTS_DATA: Project[] = [
  {
    id: 'proj-1',
    number: 1,
    title: 'Osobista Strona Portfolio Programisty',
    category: 'HTML & CSS',
    difficulty: 'Początkujący',
    estimatedHours: 8,
    xpReward: 200,
    description: 'Pierwsza wizytówka w sieci. Zbuduj czysty, w 100% semantyczny i responsywny serwis prezentujący Twoją osobę, stack technologiczny i linki do projektów.',
    technologies: ['HTML5', 'CSS3', 'Mobile-First', 'Semantic Web'],
    requirements: [
      'Użycie semantycznych tagów HTML5 (header, nav, main, section, footer)',
      'Responsywny układ działający bez zarzutu na smartfonie, tablecie i monitorze 4K',
      'Formularz kontaktowy z walidacją pól (imię, email, treść)',
      'Brak błędów walidacji W3C oraz audyt Lighthouse Accessibility powyżej 95 pkt',
      'Tryb ciemny / jasny zdefiniowany przy użyciu zmiennych CSS (prefers-color-scheme)',
    ],
    fileStructure: [
      'portfolio/',
      '├── index.html',
      '├── styles/',
      '│   ├── reset.css',
      '│   └── main.css',
      '├── assets/',
      '│   ├── avatar.webp',
      '│   └── icons/',
      '└── README.md',
    ],
    stages: [
      {
        stage: 1,
        title: 'Szkielet semantyczny HTML5',
        description: 'Przygotowanie pliku index.html z pełnymi metatagami, sekcją O mnie, Umiejętności, Projekty i Kontakt.',
        tasks: ['Deklaracja DOCTYPE i meta viewport', 'Poprawna hierarchia nagłówków h1-h3', 'Dostępne linki z atrybutami aria'],
      },
      {
        stage: 2,
        title: 'Stylowanie CSS i układ Mobile-First',
        description: 'Zbudowanie siatki Flexbox/Grid dla kafelków umiejętności i responsywnego menu nawigacji.',
        tasks: ['Definicja zmiennych kolorystycznych w :root', 'Media queries dla breakpointów 768px i 1024px', 'Estetyczne stany hover i focus na przyciskach'],
      },
      {
        stage: 3,
        title: 'Audyt jakości i publikacja',
        description: 'Przeprowadzenie testu dostępności, optymalizacja wag plików graficznych do formatu WebP.',
        tasks: ['Test klawiatury (tab navigation)', 'Dodanie favikony i OpenGraph metatagów'],
      },
    ],
    acceptanceTests: [
      'Strona nie generuje poziomego paska przewijania (horizontal scroll) przy szerokości 375px',
      'Wszystkie pola formularza posiadają powiązane etykiety <label for="">',
      'Obrazy posiadają zdefiniowane wymiary width/height oraz atrybut alt',
      'Nawigacja jest dostępna i czytelna na ekranach dotykowych',
    ],
    deployInstructions: [
      'Zainicjalizuj repozytorium git: git init',
      'Wypchnij kod na GitHub i połącz z GitHub Pages lub Vercel',
      'Skonfiguruj domenę lub subdomenę .vercel.app z aktywnym certyfikatem SSL',
    ],
    starterCode: {
      html: `<!DOCTYPE html>
<html lang="pl">
<head>
  <meta charset="UTF-8">
  <title>Jan Kowalski — Junior Full Stack Developer</title>
</head>
<body>
  <header>
    <h1>Jan Kowalski</h1>
    <p>Buduję nowoczesne aplikacje webowe w React i Node.js.</p>
  </header>
  <main>
    <section id="projekty">
      <h2>Wybrane Projekty</h2>
      <p>Już wkrótce lista pierwszych wdrożeń!</p>
    </section>
  </main>
</body>
</html>`,
      css: `body { font-family: system-ui, sans-serif; margin: 0; padding: 20px; line-height: 1.6; }
header { background: #1e1b4b; color: #fff; padding: 30px; border-radius: 12px; }
h1 { margin: 0 0 10px 0; font-size: 2.2rem; }`,
      js: `console.log("Portfolio gotowe do personalizacji!");`,
    },
  },
  {
    id: 'proj-2',
    number: 2,
    title: 'Responsywna Strona Firmowa SaaS',
    category: 'CSS & Design',
    difficulty: 'Początkujący',
    estimatedHours: 12,
    xpReward: 250,
    description: 'Kompletny landing page dla nowoczesnej platformy chmurowej: sekcja Hero z CTA, prezentacja funkcji w CSS Grid, tabela cennika i sekcja FAQ z akordeonem.',
    technologies: ['HTML5', 'CSS Grid', 'Flexbox', 'Responsive Design', 'Micro-interactions'],
    requirements: [
      'Sekcja Hero z przyciągającym nagłówkiem i dwoma przyciskami CTA',
      'Grid 3-kolumnowy z kartami funkcji produktu',
      'Porównanie planów cenowych z wyróżnionym pakietem "Najpopularniejszy"',
      'Interaktywny akordeon pytań i odpowiedzi (FAQ) z natywnym tagiem <details> i <summary>',
      'Animacje wejścia elementów przy użyciu CSS Transitions',
    ],
    fileStructure: ['saas-landing/', '├── index.html', '├── css/style.css', '└── assets/illustrations/'],
    stages: [
      { stage: 1, title: 'Architektura Hero i Nawigacji', description: 'Przyklejony nagłówek (sticky nav) i efektowna sekcja wprowadzająca.', tasks: ['Zbudowanie responsywnego menu', 'Wdrożenie przycisków akcji'] },
      { stage: 2, title: 'Siatka funkcji i Cennik', description: 'Układ kafelkowy z ikonkami i tabela subskrypcji.', tasks: ['Stylowanie kart z cieniem i obramowaniem', 'Różnicowanie karty Pro'] },
      { stage: 3, title: 'Sekcja FAQ i stopka z newsletterem', description: 'Wykorzystanie tagu <details> dla natywnego akordeonu bez użycia JS.', tasks: ['Stylowanie strzałki akordeonu', 'Walidacja pola newslettera'] },
    ],
    acceptanceTests: [
      'Sticky header nie przesłania kotwic nagłówków sekcji (scroll-margin-top)',
      'Karty w sekcji cech zachowują jednakową wysokość w rzędzie (equal height)',
      'Akordeon pytań otwiera się płynnie i obsługuje sterowanie klawiszem Spacji',
    ],
    deployInstructions: ['Wdrożenie na Netlify lub Cloudflare Pages za pomocą polecenia npx netlify-cli deploy.'],
  },
  {
    id: 'proj-3',
    number: 3,
    title: 'Kalkulator Programistyczny i Konwerter Systemów Liczbowych',
    category: 'JavaScript',
    difficulty: 'Średniozaawansowany',
    estimatedHours: 14,
    xpReward: 300,
    description: 'Interaktywna aplikacja matematyczna: obsługa podstawowych działań, kolejności operatorów, historii obliczeń oraz konwersja liczb dziesiętnych na binarne i szesnastkowe.',
    technologies: ['JavaScript ES6+', 'Manipulacja DOM', 'Keyboard Events', 'LocalStorage'],
    requirements: [
      'Pełna obsługa z klawiatury (cyfry, operatory +, -, *, /, klawisz Enter dla oblicz, Escape dla zerowania)',
      'Ochrona przed dzieleniem przez zero i błędami składniowymi',
      'Panel historii ostatnich 10 operacji z możliwością przywrócenia wyniku',
      'Tryb programisty: natychmiastowa konwersja na systemy BIN, OCT i HEX',
    ],
    fileStructure: ['calculator/', '├── index.html', '├── app.js', '└── style.css'],
    stages: [
      { stage: 1, title: 'Silnik matematyczny w czystym JS', description: 'Moduł wykonujący obliczenia z zachowaniem precyzji zmiennoprzecinkowej.', tasks: ['Obsługa operacji na liczbach', 'Logika zaokrąglania floatów'] },
      { stage: 2, title: 'Podpięcie zdarzeń interfejsu', description: 'Rejestracja kliknięć myszką oraz nasłuchiwanie zdarzeń keydown na obiekcie window.', tasks: ['Mapowanie klawiszy', 'Aktualizacja wyświetlacza'] },
      { stage: 3, title: 'Historia w LocalStorage', description: 'Zapisywanie historii obliczeń użytkownika.', tasks: ['Serializacja JSON.stringify', 'Odczyt przy starcie'] },
    ],
    acceptanceTests: [
      'Wpisanie 0.1 + 0.2 daje poprawnie sformatowany wynik 0.3 a nie 0.30000000000000004',
      'Naciśnięcie Enter na klawiaturze poprawnie ewaluuje wynik',
      'Kliknięcie wpisu z historii przenosi wartość z powrotem do kalkulatora',
    ],
    deployInstructions: ['Publikacja na Vercel z podpięciem pod własną domenę.'],
  },
  {
    id: 'proj-4',
    number: 4,
    title: 'TaskFlow — Tablica Kanban z Zapisem Danych',
    category: 'JavaScript & DOM',
    difficulty: 'Średniozaawansowany',
    estimatedHours: 18,
    xpReward: 350,
    description: 'Zaawansowany menedżer zadań: tworzenie zadań, priorytety, terminy, filtry wyszukiwania, przeciąganie Drag & Drop między kolumnami (Do zrobienia, W trakcie, Ukończone) oraz trwały zapis.',
    technologies: ['JavaScript ES6+', 'HTML5 Drag & Drop API', 'LocalStorage', 'CSS Grid'],
    requirements: [
      'Trzy kolumny Kanban: Do zrobienia, W toku, Zakończone',
      'Dodawanie zadań z tytułem, opisem, priorytetem (niski, średni, wysoki) i datą',
      'Przenoszenie zadań metodą Drag & Drop lub przyciskami szybkiego przesunięcia',
      'Filtrowanie po tytule i priorytecie w czasie rzeczywistym',
      'Eksport zadań do pliku JSON i import z powrotem do aplikacji',
    ],
    fileStructure: ['taskflow/', '├── index.html', '├── src/', '│   ├── state.js', '│   ├── dom.js', '│   └── dragDrop.js', '└── styles.css'],
    stages: [
      { stage: 1, title: 'Model danych i stan', description: 'W warsztacie zbuduj createTaskBoard(storage) i sprawdź zachowanie tablicy przed podpięciem widoku.', tasks: ['Metody addTask, moveTask i listTasks', 'Zapis i odczyt stanu przez dostarczony obiekt storage'] },
      { stage: 2, title: 'Interfejs użytkownika i renderowanie', description: 'Funkcja re-renderująca kolumny bez utraty fokusu.', tasks: ['Karty zadań z kolorowymi etykietami', 'Modal edycji zadania'] },
      { stage: 3, title: 'Mechanizm przeciągania Drag and Drop', description: 'Implementacja zdarzeń dragstart, dragover, drop.', tasks: ['Podświetlanie aktywnej kolumny', 'Zapis nowej pozycji w tablicy'] },
    ],
    acceptanceTests: [
      'Przeładowanie strony F5 nie powoduje utraty wprowadzonych zadań',
      'Puste zadanie nie może zostać dodane (walidacja pól)',
      'Przeniesienie zadania do kolumny Ukończone zmienia jego status na done. W gotowej aplikacji sprawdź to również przyciskiem lub przez przeciąganie.',
    ],
    deployInstructions: ['Wdrożenie na Vercel lub GitHub Pages.'],
  },
  {
    id: 'proj-5',
    number: 5,
    title: 'WeatherSphere — Pogodynka z Geocoding i Zewnętrznym API',
    category: 'Async JS & API',
    difficulty: 'Średniozaawansowany',
    estimatedHours: 16,
    xpReward: 400,
    description: 'Aplikacja prognozy pogody w czasie rzeczywistym: pobieranie lokalizacji użytkownika (Geolocation API), wyszukiwarka miast z autouzupełnianiem, wykres temperatury na 5 dni i animowane tła pogodowe.',
    technologies: ['Fetch API', 'Promises / Async Await', 'Open-Meteo API', 'SVG Weather Icons'],
    requirements: [
      'Wyszukiwanie dowolnego miasta na świecie z obsługą polskich znaków',
      'Prezentacja temperatury, wilgotności, ciśnienia, prędkości wiatru i wskaźnika UV',
      'Prognoza godzinowa na 24h oraz 7-dniowa prognoza długoterminowa',
      'Elegancka obsługa błędów sieciowych (brak internetu, miasto nieznalezione)',
      'Szkielet ładowania (Skeleton Loader) podczas oczekiwania na odpowiedź serwera',
    ],
    fileStructure: ['weathersphere/', '├── index.html', '├── js/', '│   ├── api.js', '│   ├── ui.js', '│   └── app.js', '└── styles.css'],
    stages: [
      { stage: 1, title: 'Moduł komunikacji z API', description: 'Pobieranie współrzędnych i danych pogodowych za pomocą fetch().', tasks: ['Obsługa endpointów Geocoding i Forecast', 'Normalizacja danych JSON'] },
      { stage: 2, title: 'Dynamiczny interfejs i ikony', description: 'Mapowanie kodów WMO na estetyczne wektory pogodowe.', tasks: ['Zmiana tła w zależności od pory dnia i opadów', 'Karty prognozy'] },
      { stage: 3, title: 'Geolokalizacja przeglądarki', description: 'Automatyczne wykrywanie pogody w miejscu pobytu użytkownika.', tasks: ['Navigator.geolocation.getCurrentPosition', 'Obsługa odmowy uprawnień'] },
    ],
    acceptanceTests: [
      'Wpisanie nieistniejącego miasta wyświetla przyjazny komunikat o braku wyników bez błędu w konsoli',
      'Aplikacja działa płynnie w trybie offline wyświetlając komunikat o braku połączenia',
      'Wszystkie zapytania są zoptymalizowane pod kątem limitów API (debouncing zapytań)',
    ],
    deployInstructions: ['Wdrożenie jako statyczna aplikacja na Cloudflare Pages z bezpieczną konfiguracją CSP.'],
  },
  {
    id: 'proj-6',
    number: 6,
    title: 'PulseAnalytics — Dashboard Analityczny z Wykresami w React',
    category: 'React & TypeScript',
    difficulty: 'Średniozaawansowany',
    estimatedHours: 25,
    xpReward: 500,
    description: 'Biznesowy pulpit menedżerski: wskaźniki KPI (przychód, aktywni użytkownicy, konwersja), interaktywne wykresy słupkowe i liniowe, filtrowanie po przedziałach czasowych i eksport do CSV.',
    technologies: ['React 19', 'TypeScript', 'Tailwind CSS', 'Recharts / Canvas', 'Lucide Icons'],
    requirements: [
      'Modularna architektura komponentów React (Sidebar, MetricCard, ChartWidget, DataTable)',
      'Interaktywny selektor zakresu dat (Ostatnie 7 dni, 30 dni, Rok)',
      'Sortowalna tabela transakcji z paginacją i wyszukiwarką tekstową',
      'Przełącznik walut (PLN, EUR, USD) z automatycznym przeliczaniem wartości',
      'Stan globalny zarządzany przez React Context lub Zustand',
    ],
    fileStructure: ['pulse-dashboard/', '├── src/', '│   ├── components/', '│   ├── hooks/', '│   ├── types/', '│   └── App.tsx', '└── package.json'],
    stages: [
      { stage: 1, title: 'Projekt komponentów bazowych', description: 'Przygotowanie reużywalnych klocków interfejsu.', tasks: ['MetricCard z wskaźnikiem trendu (+12%)', 'Tabela z sortowaniem'] },
      { stage: 2, title: 'Wykresy i wizualizacja danych', description: 'Integracja biblioteki wykresów z responsywnym kontenerem.', tasks: ['Wykres liniowy przychodów', 'Wykres kołowy źródeł ruchu'] },
      { stage: 3, title: 'Eksport danych i responsywność', description: 'Generowanie pliku CSV z aktualnego widoku tabeli.', tasks: ['Funkcja downloadCSV()', 'Układ mobilny z wysuwanym menu'] },
    ],
    acceptanceTests: [
      'Kliknięcie nagłówka kolumny w tabeli poprawnie sortuje wiersze rosnąco i malejąco',
      'Zmiana zakresu dat natychmiastowo przelicza statystyki KPI',
      'Wykresy nie wychodzą poza kontener na małych ekranach',
    ],
    deployInstructions: ['Budowa produkcyjna npm run build i wdrożenie na platformę Vercel.'],
  },
  {
    id: 'proj-7',
    number: 7,
    title: 'SecureGate — Pełny System Uwierzytelniania JWT & RBAC',
    category: 'Backend & Security',
    difficulty: 'Zaawansowany',
    estimatedHours: 24,
    xpReward: 600,
    description: 'Produkcyjny moduł uwierzytelniania: rejestracja z walidacją haseł, logowanie, haszowanie bcrypt, podwójny token (Access Token 15 min + Refresh Token w HttpOnly cookie) i kontrola ról (RBAC).',
    technologies: ['Node.js', 'Express.js', 'PostgreSQL', 'JWT', 'bcrypt', 'Cookie-Parser'],
    requirements: [
      'Bezpieczne haszowanie haseł z soleniem (bcrypt 12 rund)',
      'Rotacja Refresh Tokenów i ochrona przed ich wielokrotnym użyciem (Token Reuse Detection)',
      'Przechowywanie Refresh Tokena w ciasteczku z flagami HttpOnly, Secure, SameSite=Strict',
      'Middleware weryfikacji ról: dostęp do tras /admin tylko dla uprawnionych użytkowników',
      'Zabezpieczenie przed atakami Brute-Force za pomocą express-rate-limit',
    ],
    fileStructure: ['securegate/', '├── src/', '│   ├── controllers/authController.ts', '│   ├── middleware/authMiddleware.ts', '│   ├── utils/jwt.ts', '│   └── server.ts', '└── .env'],
    stages: [
      { stage: 1, title: 'Logika kryptograficzna i tokeny', description: 'Funkcje signAccessToken, signRefreshToken, hashPassword.', tasks: ['Konfiguracja JWT_SECRET', 'Walidacja struktury tokena'] },
      { stage: 2, title: 'Trasy rejestracji i logowania', description: 'Implementacja endpointów POST /register, POST /login, POST /logout.', tasks: ['Weryfikacja unikalności e-maila', 'Ustawianie ciasteczka HttpOnly'] },
      { stage: 3, title: 'Endpoint odświeżania i ochrona tras', description: 'Mechanizm cichego odświeżania tokena w tle POST /refresh.', tasks: ['Weryfikacja Refresh Tokena w bazie', 'Zwracanie nowego tokena access'] },
    ],
    acceptanceTests: [
      'Próba logowania z błędnym hasłem zwraca status 401 z bezpiecznym komunikatem bez ujawniania istnienia e-maila',
      'Ciasteczko z Refresh Tokenem nie jest dostępne z poziomu kodu document.cookie w przeglądarce',
      'Po wylogowaniu zużyty token zostaje unieważniony (blacklist / usunięcie z bazy)',
    ],
    deployInstructions: ['Wdrożenie na serwer Linux z konfiguracją HTTPS i zmiennymi środowiskowymi w pliku .env.'],
  },
  {
    id: 'proj-8',
    number: 8,
    title: 'DevChronicle — Blog Techniczny z Własnym Panelem CMS',
    category: 'Full Stack',
    difficulty: 'Zaawansowany',
    estimatedHours: 28,
    xpReward: 650,
    description: 'System zarządzania treścią dla programistów: edytor Markdown z podglądem na żywo, dodawanie tagów, komentarze pod artykułami, licznik wyświetleń i panel administratora do moderacji.',
    technologies: ['React', 'Express.js', 'Prisma ORM', 'PostgreSQL', 'Markdown Parser'],
    requirements: [
      'Edytor postów z formatowaniem Markdown (nagłówki, listingi kodu z kolorowaniem, cytaty)',
      'Stronicowanie artykułów (pagination) oraz filtrowanie po tagach technicznych',
      'System komentarzy z zabezpieczeniem antyspamowym',
      'Panel CMS dla autora: statystyki odsłon, edycja i publikacja/szkic wpisów',
      'Automatyczne generowanie czytelnych adresów URL (slug: jak-zostalem-programista)',
    ],
    fileStructure: ['devchronicle/', '├── frontend/', '├── backend/', '└── prisma/schema.prisma'],
    stages: [
      { stage: 1, title: 'Model danych w Prisma', description: 'Tabele Post, Tag, Comment, User z relacjami relacyjnymi.', tasks: ['Migracje npx prisma migrate', 'Seeding przykładowych artykułów'] },
      { stage: 2, title: 'REST API dla artykułów', description: 'Endpointy CRUD z middleware autoryzacji autora.', tasks: ['Obsługa publikacji szkiców', 'Licznik wyświetleń'] },
      { stage: 3, title: 'Interfejs czytelnika i CMS', description: 'Komponenty podglądu artykułu i panel edycyjny.', tasks: ['Renderowanie Markdown do HTML', 'Formularz dodawania komentarza'] },
    ],
    acceptanceTests: [
      'Tylko zalogowany autor ma prawo modyfikować i usuwać własne posty',
      'Wstrzyknięcie złośliwego kodu <script> w komentarzu jest bezpiecznie neutralizowane (ochrona XSS)',
      'Strona artykułu ładuje się w czasie poniżej 500ms dzięki indeksacji bazy po polu slug',
    ],
    deployInstructions: ['Wdrożenie bazy na Neon / Supabase i aplikacji na Railway / Render.'],
  },
  {
    id: 'proj-9',
    number: 9,
    title: 'CodeMarket — Sklep E-Commerce z Koszykiem i Płatnościami Stripe',
    category: 'Full Stack & Płatności',
    difficulty: 'Zaawansowany',
    estimatedHours: 35,
    xpReward: 750,
    description: 'Platforma sprzedaży kursów i ebooków programistycznych: katalog produktów z filtrami, stan koszyka synchronizowany z serwerem, proces kasy (Checkout) i webhooki Stripe.',
    technologies: ['React', 'Node.js', 'Stripe API', 'PostgreSQL', 'Zod Validation'],
    requirements: [
      'Katalog produktów z wyszukiwarką, filtrem cenowym i kategoriami',
      'Koszyk zakupowy (dodawanie, zmiana ilości, usuwanie, kody rabatowe)',
      'Integracja płatności Stripe Payment Intents w trybie testowym',
      'Obsługa webhooka Stripe do automatycznej realizacji zamówienia po udanej transakcji',
      'Wysyłka e-maila z potwierdzeniem zamówienia i fakturą testową',
    ],
    fileStructure: ['codemarket/', '├── client/', '├── server/', '│   ├── services/stripeService.ts', '│   └── webhooks/stripeWebhook.ts', '└── package.json'],
    stages: [
      { stage: 1, title: 'Katalog i stan koszyka', description: 'Zarządzanie produktami i koszykiem zakupowym po stronie klienta.', tasks: ['Koszyk z trwałością w LocalStorage', 'Kalkulacja kwoty brutto/netto'] },
      { stage: 2, title: 'Integracja bramki Stripe', description: 'Utworzenie PaymentIntent na backendzie i osadzenie formularza karty.', tasks: ['Stripe Elements po stronie React', 'Bezpieczne przekazanie clientSecret'] },
      { stage: 3, title: 'Obsługa webhooków produkcyjnych', description: 'Weryfikacja podpisu webhooka i zmiana statusu zamówienia w bazie.', tasks: ['stripe.webhooks.constructEvent', 'Zapis transakcji w tabeli Orders'] },
    ],
    acceptanceTests: [
      'Płatność testową kartą (4242 4242...) poprawnie tworzy zamówienie w bazie z statusem PAID',
      'Złożenie zamówienia z nieprawidłową kwotą po stronie klienta zostaje zablokowane na serwerze',
      'Odrzucenie karty generuje czytelny komunikat błędu dla użytkownika',
    ],
    deployInstructions: ['Konfiguracja kluczy testowych Stripe i wdrożenie na chmurę z publicznym adresem webhooka.'],
  },
  {
    id: 'proj-10',
    number: 10,
    title: 'TeamSync — Aplikacja B2B SaaS z Modelami Subskrypcyjnymi',
    category: 'Full Stack SaaS',
    difficulty: 'Zaawansowany',
    estimatedHours: 40,
    xpReward: 850,
    description: 'Wielodostępna platforma zarządzania zespołem (Multi-tenant): organizacje, zapraszanie członków mailem, role (Właściciel, Menadżer, Członek), plany subskrypcyjne i limity zasobów.',
    technologies: ['React', 'TypeScript', 'Node.js', 'PostgreSQL', 'Stripe Subscriptions', 'RBAC'],
    requirements: [
      'Izolacja danych między organizacjami (Multi-tenancy w jednym schemacie bazy)',
      'System zaproszeń członków zespołu za pomocą unikalnych tokenów w e-mailach',
      'Plany subskrypcyjne (Free, Startup, Pro) z cyklicznym fakturowaniem Stripe Billing',
      'Egzekwowanie limitów (np. max 5 użytkowników w planie Free)',
      'Panel rozliczeniowy (Billing Portal) umożliwiający zmianę planu lub anulowanie',
    ],
    fileStructure: ['teamsync-saas/', '├── src/organizations/', '├── src/billing/', '├── src/memberships/', '└── database/migrations/'],
    stages: [
      { stage: 1, title: 'Architektura Multi-Tenant i RBAC', description: 'Klucze obce tenant_id we wszystkich tabelach biznesowych.', tasks: ['Middleware wyodrębniający organizację z kontekstu', 'Matryca uprawnień'] },
      { stage: 2, title: 'Subskrypcje cykliczne Stripe', description: 'Synchronizacja planów taryfowych z bazą danych.', tasks: ['Obsługa zdarzenia customer.subscription.updated', 'Blokada funkcji premium'] },
      { stage: 3, title: 'System zaproszeń i onboarding', description: 'Przepływ dołączania nowego pracownika do workspace.', tasks: ['Generator tokenów zaproszeń z datą ważności', 'Akceptacja i przypisanie roli'] },
    ],
    acceptanceTests: [
      'Użytkownik organizacji A nie ma żadnej możliwości odczytania danych organizacji B (rygorystyczny tenant check)',
      'Przekroczenie limitu miejsc w planie Free blokuje możliwość wysłania kolejnego zaproszenia',
      'Anulowanie subskrypcji w Stripe powoduje automatyczną degradację konta na koniec okresu rozliczeniowego',
    ],
    deployInstructions: ['Wdrożenie na klaster kontenerów Docker z bazą PostgreSQL i konfiguracją crona odnawiania licencji.'],
  },
  {
    id: 'proj-11',
    number: 11,
    title: 'CollabBoard — Interaktywny Czat i Współdzielona Tablica Realtime',
    category: 'WebSockets & Realtime',
    difficulty: 'Ekspert',
    estimatedHours: 35,
    xpReward: 950,
    description: 'Aplikacja do współpracy zespołowej na żywo: czat z pokojami tematycznymi, wskaźniki pisania (typing indicator), statusy obecności (online/offline) oraz interaktywny canvas do wspólnego rysowania.',
    technologies: ['WebSockets / Socket.io', 'HTML5 Canvas API', 'Node.js', 'Redis Pub/Sub', 'React'],
    requirements: [
      'Dwukierunkowa komunikacja w czasie rzeczywistym z opóźnieniem poniżej 50ms',
      'Pokoje rozmów (Rooms) z historią ostatnich 50 wiadomości pobieraną przy wejściu',
      'Wskaźnik "Jan właśnie pisze..." z automatycznym timeoutem',
      'Współdzielone płótno Canvas: synchronizacja ruchów pędzla między wszystkimi uczestnikami pokoju',
      'Skalowanie horyzontalne socketów z użyciem adaptera Redis Pub/Sub',
    ],
    fileStructure: ['collab-board/', '├── client/src/canvas/', '├── server/src/sockets/', '└── server/src/redis/'],
    stages: [
      { stage: 1, title: 'Serwer WebSocket i pokoje', description: 'Inicjalizacja Socket.io z uwierzytelnianiem sesji.', tasks: ['Zdarzenia join_room, leave_room, send_message', 'Broadcast do członków pokoju'] },
      { stage: 2, title: 'Silnik płótna Canvas w czasie rzeczywistym', description: 'Przesyłanie współrzędnych wektorów rysowania w czasie rzeczywistym.', tasks: ['Optymalizacja pakietów (przesyłanie tylko delta zmian)', 'Wybór koloru i grubości linii'] },
      { stage: 3, title: 'Integracja Redis i zarządzanie obecnością', description: 'Obsługa rozłączeń i monitorowanie listy aktywnych użytkowników.', tasks: ['Heartbeat ping-pong', 'Aktualizacja awatarów użytkowników online'] },
    ],
    acceptanceTests: [
      'Wiadomość wysłana przez jednego użytkownika pojawia się na ekranie drugiego w ułamku sekundy bez odświeżania',
      'Rysowanie na jednej karcie natychmiast odwzorowuje linie na drugiej karcie',
      'Nagłe zerwanie połączenia sieciowego i jego wznowienie powoduje automatyczny reconnect bez utraty pokoju',
    ],
    deployInstructions: ['Wdrożenie na serwer ze wsparciem protokołu WebSocket (np. Render / VPS z Nginx proxy_pass Upgrade).'],
  },
  {
    id: 'proj-12',
    number: 12,
    title: 'Capstone: Kompletna Aplikacja Full Stack Wdrożona Produkcyjnie',
    category: 'Capstone Full Stack',
    difficulty: 'Ekspert',
    estimatedHours: 60,
    xpReward: 1500,
    description: 'Wielkie dzieło wieńczące całą ścieżkę akademii! Zbuduj i wdróż od zera zaawansowaną platformę webową łączącą wszystkie poznane technologie: Next.js/React, TypeScript, Express, PostgreSQL, Prisma, Auth, Docker, CI/CD oraz własną domenę.',
    technologies: ['React / Next.js', 'TypeScript', 'Node.js', 'PostgreSQL', 'Prisma', 'Docker', 'GitHub Actions', 'Linux VPS', 'SSL'],
    requirements: [
      'Pełna architektura Full Stack z bazą danych, uwierzytelnianiem i panelem administracyjnym',
      'Pokrycie testami automatycznymi (Unit testy krytycznej logiki + testy E2E w Playwright)',
      'Skonteneryzowanie całego środowiska w Docker i docker-compose.yml',
      'Zautomatyzowany potok CI/CD w GitHub Actions (linter, testy, budowanie obrazów, deploy na serwer po pushu)',
      'Wdrożenie na publiczny serwer VPS z działającą domeną, szyfrowaniem HTTPS i konfiguracją Nginx',
      'Dokumentacja techniczna w pliku README z instrukcją uruchomienia i diagramem architektury',
    ],
    fileStructure: [
      'fullstack-capstone/',
      '├── .github/workflows/ci-cd.yml',
      '├── docker-compose.yml',
      '├── Dockerfile',
      '├── client/',
      '├── server/',
      '├── prisma/',
      '└── README.md',
    ],
    stages: [
      { stage: 1, title: 'Projekt architektury i bazy danych', description: 'Diagram encji (ERD), definicja schematu i interfejsów API.', tasks: ['Prisma schema', 'Definicja wspólnych typów TypeScript'] },
      { stage: 2, title: 'Implementacja backendu i frontendu', description: 'Zbudowanie logiki biznesowej, paneli użytkownika i administratora.', tasks: ['Moduł Auth i RBAC', 'Komponenty interfejsu', 'Testy jednostkowe Vitest'] },
      { stage: 3, title: 'Konteneryzacja i potok CI/CD', description: 'Przygotowanie obrazów Docker i automatyzacji testów w GitHub.', tasks: ['Optymalizacja Dockerfile (multi-stage)', 'Workflow GitHub Actions'] },
      { stage: 4, title: 'Wdrożenie produkcyjne i certyfikacja', description: 'Uruchomienie na serwerze Linux, konfiguracja domeny i prezentacja w portfolio.', tasks: ['Konfiguracja Nginx i Certbot SSL', 'Przygotowanie demo wideo'] },
    ],
    acceptanceTests: [
      'Potok CI/CD w GitHub Actions przechodzi ze statusem zielonym (wszystkie testy i build sukces)',
      'Strona główna osiąga wynik Lighthouse Performance i Accessibility powyżej 90 pkt',
      'Aplikacja restartuje się automatycznie w przypadku awarii kontenera (restart: unless-stopped)',
      'Wszystkie wrażliwe dane (hasła bazy, klucze JWT) są wstrzykiwane wyłącznie przez bezpieczne zmienne środowiskowe',
    ],
    deployInstructions: [
      '1. Zaloguj się na serwer VPS przez SSH: ssh user@twoj-ip',
      '2. Zainstaluj Docker i Docker Compose: apt install docker.io docker-compose',
      '3. Sklonuj repozytorium i uzupełnij plik .env produkcyjnymi danymi',
      '4. Uruchom aplikację: docker-compose up -d --build',
      '5. Skonfiguruj Nginx jako Reverse Proxy i wygeneruj darmowy certyfikat SSL z Let’s Encrypt Certbot',
    ],
  },
];

export const PROJECTS_DATA: Project[] = RAW_PROJECTS_DATA.map((project) => {
  const sourceFiles = ALL_PROJECT_SOURCES[project.id] || project.sourceFiles || [];
  return {
    ...project,
    sourceFiles,
    fileStructure:
      sourceFiles.length > 0
        ? buildFileTreeFromSources(
            getProjectFolderSlug(project.id, project.number),
            sourceFiles
          )
        : project.fileStructure,
  };
});
