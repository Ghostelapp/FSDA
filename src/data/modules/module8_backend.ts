import { Module } from '../../types';

export const MODULE_8: Module = {
  id: 8,
  title: 'Backend z Node.js i Express',
  category: 'Backend',
  description: 'Architektura serwerowa: środowisko uruchomieniowe Node.js, framework Express.js, routing, middleware, REST API, walidacja Zod i obsługa błędów.',
  badgeName: 'Mistrz Serwera Node.js',
  badgeIcon: 'Server',
  durationHours: 35,
  totalXp: 950,
  prerequisites: ['Moduł 4: JavaScript', 'Moduł 6: TypeScript'],
  topics: [
    'Jak działa silnik V8, pętla zdarzeń Node.js i asynchroniczne I/O',
    'Tworzenie serwera HTTP i routing w Express.js',
    'Koncepcja Middleware: uwierzytelnianie, logowanie zapytań (Morgan/Winston), parsowanie JSON',
    'Standard projektowania REST API: zasoby, metody HTTP (GET, POST, PUT, PATCH, DELETE) i kody odpowiedzi',
    'Kontrakt OpenAPI 3.1, test zgodności odpowiedzi i podstawy rozproszonego śledzenia HTTP',
    'Rygorystyczna walidacja danych wejściowych z użyciem biblioteki Zod',
    'Globalna obsługa błędów: centralny middleware błędów i bezpieczne komunikaty',
  ],
  projectBrief: 'Projekt modułu: Kompletne REST API dla systemu rezerwacji z autoryzacją i dokumentacją OpenAPI/Swagger.',
  lessons: [
    {
      id: 'node-1',
      moduleId: 8,
      moduleTitle: 'Backend z Node.js i Express',
      title: 'Środowisko Node.js, routing w Express.js i potok Middleware',
      slug: 'nodejs-express-routing-middleware',
      durationMinutes: 40,
      xpReward: 80,
      order: 1,
      summary: 'Przejdź na stronę serwera: jak działa Node.js, tworzenie instancji aplikacji Express, routing zapytań HTTP oraz potężny łańcuch middleware (req, res, next).',
      objectives: [
        'Zrozumieć architekturę serwerową Node.js i asynchroniczne operacje I/O',
        'Tworzyć trasy w Express: app.get, app.post, app.put, app.delete',
        'Stosować funkcje pośredniczące (Middleware) i sterować przepływem za pomocą next()',
      ],
      prerequisites: ['Moduł 4: JavaScript'],
      theoryMarkdown: `**Node.js** to środowisko uruchomieniowe pozwalające wykonywać kod JavaScript i TypeScript poza przeglądarką — bezpośrednio na serwerze, z dostępem do sieci, procesów systemu operacyjnego, bazy danych i plików. Jego fundamentem jest silnik Chrome **V8** połączony z biblioteką **libuv**, dzięki której operacje wejścia/wyjścia (I/O) takie jak zapytania SQL czy odczyt z dysku działają **asynchronicznie i nieblokująco** na pętli zdarzeń (*Event Loop*). Jedna instancja Node.js bez trudu obsługuje tysiące współbieżnych zapytań sieciowych naraz.

**1. Framework Express.js i Routing HTTP:**
Express jest minimalistycznym, niezwykle popularnym frameworkiem HTTP dla Node.js. Pozwala przypisywać funkcje obsługujące (kontrolery) do konkretnych metod HTTP i ścieżek URL: \`app.get('/api/courses', ...)\`, \`app.post('/api/orders', ...)\`, \`app.patch()\`, \`app.delete()\`. Parametry dynamiczne w ścieżce (np. \`/api/courses/:id\`) odczytujesz w \`req.params.id\`, parametry po znaku zapytania (\`?page=2\`) w \`req.query\`, a wysłany JSON w \`req.body\`.

**2. Architektura Middleware (Potok przetwarzania żądania):**
Każde przychodzące żądanie HTTP przechodzi w Expressie przez uporządkowany łańcuch funkcji pośredniczących (*Middleware*) aż do momentu wysłania odpowiedzi do klienta:
\`\`\`
Klient ---> [express.json()] ---> [logger] ---> [authGuard] ---> [Route Handler] ---> res.json()
\`\`\`
Każda funkcja middleware przyjmuje sygnaturę \`(req, res, next)\`:
- **\`req\` (Request):** obiekt reprezentujący nadchodzące żądanie (nagłówki \`req.headers\`, ciasteczka, ciało JSON, adres IP).
- **\`res\` (Response):** narzędzie do sformułowania odpowiedzi serwera (\`res.status(201).json({ ok: true })\`). Uwaga: po wysłaniu odpowiedzi zakończ obsługę instrukcją \`return\`, aby uniknąć błędu *Cannot set headers after they are sent*.
**3. Od pustego katalogu do działającego serwera TypeScript krok po kroku:**
Aby uruchomić serwer Express napisany w TypeScript (\`src/server.ts\`) na Node.js 20 LTS / 22 LTS, instalujemy przypięte zależności oraz narzędzie \`tsx\`, które błyskawicznie wykonuje pliki \`.ts\` z automatycznym przeładowaniem po zapisie:
\`\`\`bash
# 1. Inicjalizacja projektu i instalacja przypiętych wersji pakietów:
mkdir express-api && cd express-api
npm init -y
npm install express@4.21.2
npm install -D typescript@5.7.2 tsx@4.19.2 @types/node@22.10.0 @types/express@5.0.0

# 2. Uruchomienie serwera TypeScript w trybie nasłuchiwania zmian:
npx tsx watch src/server.ts

# 3. Żądanie kontrolne w drugim oknie terminala:
curl -i http://localhost:3000/api/courses
# HTTP/1.1 200 OK
# Content-Type: application/json; charset=utf-8
# [{"id":1,"title":"HTML5 & CSS3 Masterclass"},{"id":2,"title":"Full Stack Node.js & React"}]
\`\`\``,
      codeExamples: [
        {
          title: 'Kompletny serwer Express w TypeScript (plik src/server.ts + uruchomienie i test curl)',
          language: 'typescript',
          code: `// Plik: src/server.ts (Node.js >= 20, uruchomienie: npx tsx watch src/server.ts)
import express, { Request, Response, NextFunction } from 'express';

const app = express();

// 1. Wbudowany middleware do parsowania JSON w ciele żądania:
app.use(express.json());

// 2. Własny middleware logujący czas i metodę zapytania:
app.use((req: Request, res: Response, next: NextFunction) => {
  console.log(\`[\${new Date().toISOString()}] \${req.method} \${req.url}\`);
  next(); // Przekaż sterowanie dalej
});

// 3. Trasa pobierania listy kursów (GET /api/courses -> 200 OK + JSON):
app.get('/api/courses', (_req: Request, res: Response) => {
  res.status(200).json([
    { id: 1, title: 'HTML5 & CSS3 Masterclass' },
    { id: 2, title: 'Full Stack Node.js & React' }
  ]);
});

app.listen(3000, () => console.log('Serwer nasłuchuje na http://localhost:3000'));`,
          explanation: 'Po uruchomieniu npx tsx watch src/server.ts możesz od razu zweryfikować odpowiedź poleceniem curl -i http://localhost:3000/api/courses, otrzymując status 200 OK i tablicę kursów JSON.',
        },
      ],
      stepByStepGuide: [
        { step: 1, title: 'Zainstaluj przypięte zależności Express i TypeScript', description: 'W pustym folderze uruchom npm init -y, npm install express@4.21.2 oraz npm install -D typescript@5.7.2 tsx@4.19.2 @types/express@5.0.0.' },
        { step: 2, title: 'Utwórz plik src/server.ts i uruchom przez tsx', description: 'Włącz app.use(express.json()), zdefiniuj GET /api/courses i wystartuj serwer komendą npx tsx watch src/server.ts.' },
        { step: 3, title: 'Wykonaj żądanie kontrolne GET /api/courses', description: 'Otwórz http://localhost:3000/api/courses lub wywołaj curl -i http://localhost:3000/api/courses, aby potwierdzić status 200 OK i tablicę JSON.' },
      ],
      interactiveExercise: {
        id: 'ex-node-1',
        title: 'Napisz prawdziwy middleware autoryzacji Express authMiddleware(req, res, next)',
        instructions: 'W zakładce JS zaimplementuj Express middleware authMiddleware(req, res, next). Sprawdź nagłówek req.headers.authorization: jeśli ma wartość "Bearer secret123", wywołaj next(); w przeciwnym razie zwróć res.status(401).json({ error: "Unauthorized" }) bez wywoływania next().',
        task: 'Zaimplementuj authMiddleware(req, res, next) weryfikujący nagłówek Authorization.',
        starterCode: {
          html: '<div class="server-status">\n  <code>MIDDLEWARE: authMiddleware(req, res, next)</code>\n  <span class="status-200">Testowanie potoku Express.js</span>\n</div>',
          css: '.server-status { background: #0f172a; border: 1px solid #334155; padding: 12px 18px; border-radius: 8px; display: inline-flex; align-items: center; gap: 10px; font-family: monospace; font-size: 0.85rem; color: #cbd5e1; }\ncode { color: #38bdf8; font-weight: bold; }\n.status-200 { color: #4ade80; font-weight: bold; }',
          js: 'function authMiddleware(req, res, next) {\n  // Sprawdź req.headers?.authorization === "Bearer secret123"\n  // Jeśli poprawny -> next()\n  // W przeciwnym razie -> return res.status(401).json({ error: "Unauthorized" })\n}\n',
        },
        solutionCode: {
          html: '<div class="server-status">\n  <code>MIDDLEWARE: authMiddleware(req, res, next)</code>\n  <span class="status-200">Testowanie potoku Express.js</span>\n</div>',
          css: '.server-status { background: #0f172a; border: 1px solid #334155; padding: 12px 18px; border-radius: 8px; display: inline-flex; align-items: center; gap: 10px; font-family: monospace; font-size: 0.85rem; color: #cbd5e1; }\ncode { color: #38bdf8; font-weight: bold; }\n.status-200 { color: #4ade80; font-weight: bold; }',
          js: 'function authMiddleware(req, res, next) {\n  const auth = req && req.headers ? req.headers.authorization : null;\n  if (auth === "Bearer secret123") {\n    return next();\n  }\n  return res.status(401).json({ error: "Unauthorized" });\n}',
        },
        hints: [
          'Odczytaj nagłówek: const auth = req.headers && req.headers.authorization;',
          'Jeśli auth === "Bearer secret123", wywołaj return next();',
          'W przeciwnym razie zwróć res.status(401).json({ error: "Unauthorized" });',
        ],
        rules: [
          { id: 'r1', description: 'Poprawny nagłówek "Bearer secret123" wywołuje next() bez wysyłania błędu 401', ruleType: 'js_runtime_assert', target: '(() => { let nextCalled = false; let statusCode = null; const res = { status(c) { statusCode = c; return this; }, json() { return this; } }; authMiddleware({ headers: { authorization: "Bearer secret123" } }, res, () => { nextCalled = true; }); return nextCalled === true && statusCode === null; })()' },
          { id: 'r2', description: 'Brak nagłówka lub błędny token zwraca status 401 + obiekt JSON z polem error i NIE wywołuje next()', ruleType: 'js_runtime_assert', target: '(() => { let nextCalled = false; let statusCode = null; let payload = null; const res = { status(c) { statusCode = c; return this; }, json(body) { payload = body; return this; } }; authMiddleware({ headers: {} }, res, () => { nextCalled = true; }); let badNext = false; let badStatus = null; const res2 = { status(c) { badStatus = c; return this; }, json() { return this; } }; authMiddleware({ headers: { authorization: "Bearer wrong" } }, res2, () => { badNext = true; }); return nextCalled === false && statusCode === 401 && payload && typeof payload.error === "string" && badNext === false && badStatus === 401; })()' },
        ],
      },
      independentTask: {
        title: 'Middleware sprawdzania autoryzacji',
        instructions: 'Napisz funkcję sprawdzającą czy nagłówek req.headers.authorization istnieje, a jeśli nie — zwróć res.status(401).json({ error: "Brak tokena" }).',
        expectedOutcome: 'Podstawowa ochrona prywatnych endpointów.',
        starterHint: 'Jeśli autoryzacja jest poprawna, pamiętaj o wywołaniu next().',
      },
      quiz: [
        {
          id: 'q-node1-1',
          question: 'Co się stanie w aplikacji Express, jeśli wewnątrz własnego middleware zapomnisz wywołać funkcję next()?',
          options: [
            'Zapytanie klienta "zawiśnie" w nieskończoność w oczekiwaniu na odpowiedź serwera (Request Timeout)',
            'Express automatycznie zgadnie kolejny krok',
            'Serwer natychmiast ulegnie awarii',
            'Kod błędu 404 zostanie odesłany',
          ],
          correctAnswer: 0,
          explanation: 'Bez wywołania next() lub wysłania res.send(), łańcuch middleware zostaje przerwany i przeglądarka czeka w nieskończoność.',
        },
      ],
      commonMistakes: [
        {
          mistake: 'Brak middleware app.use(express.json()) przed trasami POST',
          whyItHappens: 'Założenie, że req.body parsuje się samo z automatu.',
          howToFix: 'Zawsze umieszczaj app.use(express.json()) na samej górze pliku serwera.',
          badCode: '// Brak express.json() -> req.body będzie undefined!',
          goodCode: 'app.use(express.json()); // Na początku',
        },
      ],
      practicalTask: {
        title: 'Uruchomienie serwera Express w pliku server.ts',
        brief: 'Stwórz trasę GET /health zwracającą status serwera i czas działania (uptime).',
        steps: ['Zaimportuj express', 'Utwórz trasę GET /health', 'Zwróć status 200 z timestampem'],
        deliverable: 'Działający endpoint monitoringu serwera.',
      },
      completionCriteria: [
        'Zrozumienie routingu i potoku middleware w Express',
        'Prawidłowe rozwiązanie ćwiczenia interaktywnego',
        'Zaliczenie quizu z wynikiem minimum 80%',
      ],
    },
    {
      id: 'node-2',
      moduleId: 8,
      moduleTitle: 'Backend z Node.js i Express',
      title: 'REST API, rygorystyczna walidacja Zod i centralna obsługa błędów',
      slug: 'rest-api-walidacja-zod-bledy',
      durationMinutes: 40,
      xpReward: 80,
      order: 2,
      summary: 'Nigdy nie ufaj danym od klienta! Zbuduj bezpieczne REST API z walidacją schematów w Zod, automatycznym generowaniem typów TypeScript oraz centralnym middleware błędów.',
      objectives: [
        'Projektować czyste endpointy REST (CRUD: GET, POST, PUT, DELETE)',
        'Walidować ciało zapytania za pomocą biblioteki Zod (zod schema.parse)',
        'Obsługiwać błędy w centralnym middleware (err, req, res, next) bez ujawniania sekretów',
      ],
      prerequisites: ['Lekcja 1: Podstawy Node.js i Express'],
      theoryMarkdown: `Najważniejsza zasada bezpieczeństwa backendu brzmi: **nigdy nie ufaj danym przychodzącym od klienta**. Walidacja w formularzu HTML lub React służy wyłącznie wygodzie użytkownika — atakujący może w 5 sekund wysłać dowolnie zmodyfikowany JSON za pomocą narzędzia \`curl\`, Postmana lub konsoli przeglądarki, przekazując błędne typy danych (np. ujemną cenę albo obiekt zamiast tekstu).

**1. Rygorystyczna walidacja schematów za pomocą Zod:**
Biblioteka **Zod** to branżowy standard w ekosystemie TypeScript. Pozwala zdefiniować jeden schemat walidacji w czasie rzeczywistym (*runtime*), a następnie automatycznie wygenerować z niego statyczny typ TypeScript za pomocą \`z.infer\`:
\`\`\`typescript
import { z } from 'zod';

const CreateCourseSchema = z.object({
  title: z.string().trim().min(5, 'Tytuł musi mieć min. 5 znaków'),
  price: z.number().nonnegative('Cena nie może być ujemna'),
  category: z.enum(['Frontend', 'Backend', 'FullStack']),
});

// Typ powstaje automatycznie — zero duplikacji kodu:
type CreateCourseInput = z.infer<typeof CreateCourseSchema>;
\`\`\`
Metoda \`safeParse()\` zwraca czytelny obiekt błędu zamiast rzucać wyjątek, a \`parse()\` automatycznie odcina nieznane pola, chroniąc API przed tzw. *Mass Assignment* (np. próbą wstrzyknięcia pola \`"role": "ADMIN"\` w ciele rejestracji).

**2. Spójne kody statusów HTTP i Centralny Error Handler:**
Dobre REST API komunikuje rezultat precyzyjnymi kodami: \`200 OK\`, \`201 Created\` (utworzono zasób), \`400 Bad Request\` (błędne dane), \`401 Unauthorized\` (brak logowania), \`403 Forbidden\` (brak uprawnień), \`404 Not Found\` i \`500 Internal Server Error\`. Zamiast powtarzać \`try/catch\` z formatowaniem JSON-a w każdym kontrolerze, błędy kierujemy przez \`next(err)\` do jednego 4-argumentowego middleware na końcu pliku:
\`\`\`typescript
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  console.error('[API Error]:', err);
  res.status(500).json({ error: 'Wystąpił wewnętrzny błąd serwera' });
});
\`\`\`
Na produkcji nigdy nie zwracaj w odpowiedzi \`err.stack\`, aby nie ujawniać ścieżek plików ani szczegółów bazy danych.`,
      codeExamples: [
        {
          title: 'Bezpieczny endpoint rejestracji kursanta z walidacją Zod',
          language: 'typescript',
          code: `import { z } from 'zod';

const RegisterSchema = z.object({
  email: z.string().email("Niepoprawny format adresu e-mail"),
  password: z.string().min(8, "Hasło musi mieć co najmniej 8 znaków")
});

app.post('/api/register', async (req, res, next) => {
  try {
    // 1. Rygorystyczna walidacja:
    const validatedData = RegisterSchema.parse(req.body);

    // 2. Logika biznesowa (zapis w bazie danych)...
    res.status(201).json({ status: 'success', email: validatedData.email });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ errors: err.errors });
    }
    next(err);
  }
});`,
          explanation: 'Zod gwarantuje, że do logiki biznesowej trafią wyłącznie w 100% zwalidowane dane.',
        },
      ],
      stepByStepGuide: [
        { step: 1, title: 'Zdefiniuj schemat w Zod', description: 'Użyj z.object({ pole: z.typ() }).' },
        { step: 2, title: 'Przeprowadź walidację w trasie', description: 'Wywołaj schema.parse(req.body).' },
        { step: 3, title: 'Zwróć status 400 przy błędzie walidacji', description: 'Odeślij czytelne komunikaty o błędach pól.' },
      ],
      interactiveExercise: {
        id: 'ex-node-2',
        title: 'Zaimplementuj walidator danych rejestracji REST API (201 vs 400)',
        instructions: 'W zakładce JS napisz funkcję validateRegistration(body), która sprawdza czy body.email jest tekstem zawierającym "@" oraz "." i czy body.password ma min. 8 znaków. Dla błędnych danych zwróć { status: 400, errors: [...] } (z listą błędów), a dla poprawnych { status: 201, data: { email: body.email.trim().toLowerCase() } } (odcinając nadmiarowe pola jak role!).',
        task: 'Zaimplementuj funkcję validateRegistration(body) zwracającą status 201 lub 400 z tablicą errors.',
        starterCode: {
          html: '<div class="validation-card">\n  <code>POST /api/register</code>\n  <span class="badge-400">Walidacja wejścia i ochrona przed Mass Assignment</span>\n</div>',
          css: '.validation-card { background: #0f172a; border: 1px solid #334155; padding: 12px 18px; border-radius: 8px; display: inline-flex; align-items: center; gap: 10px; font-family: monospace; font-size: 0.85rem; color: #cbd5e1; }\ncode { color: #f59e0b; font-weight: bold; }\n.badge-400 { color: #38bdf8; font-weight: bold; }',
          js: 'function validateRegistration(body) {\n  // Zbierz błędy do tablicy errors\n  // Jeśli errors.length > 0 -> zwróć { status: 400, errors }\n  // W przeciwnym razie zwróć { status: 201, data: { email: ... } }\n  return { status: 500 };\n}\n',
        },
        solutionCode: {
          html: '<div class="validation-card">\n  <code>POST /api/register</code>\n  <span class="badge-400">Walidacja wejścia i ochrona przed Mass Assignment</span>\n</div>',
          css: '.validation-card { background: #0f172a; border: 1px solid #334155; padding: 12px 18px; border-radius: 8px; display: inline-flex; align-items: center; gap: 10px; font-family: monospace; font-size: 0.85rem; color: #cbd5e1; }\ncode { color: #f59e0b; font-weight: bold; }\n.badge-400 { color: #38bdf8; font-weight: bold; }',
          js: 'function validateRegistration(body) {\n  const errors = [];\n  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";\n  const password = typeof body?.password === "string" ? body.password : "";\n\n  if (!email.includes("@") || !email.includes(".")) {\n    errors.push("Niepoprawny adres e-mail");\n  }\n  if (password.length < 8) {\n    errors.push("Hasło musi mieć co najmniej 8 znaków");\n  }\n\n  if (errors.length > 0) {\n    return { status: 400, errors };\n  }\n  return { status: 201, data: { email } };\n}',
        },
        hints: [
          'Sprawdź email: !email.includes("@") || !email.includes(".") -> errors.push(...).',
          'Sprawdź hasło: password.length < 8 -> errors.push(...).',
          'Zwróć { status: 201, data: { email } } bez kopiowania nieznanych pól typu body.role.',
        ],
        rules: [
          { id: 'r1', description: 'Poprawny e-mail i hasło (>= 8 znaków) zwracają status 201 i czyste data.email (bez przepuszczania pola role)', ruleType: 'js_runtime_assert', target: '(() => { const res = validateRegistration({ email: " Jan@FSDA.tech ", password: "Password123", role: "ADMIN" }); return res && res.status === 201 && res.data && res.data.email === "jan@fsda.tech" && res.data.role === undefined; })()' },
          { id: 'r2', description: 'Błędny e-mail lub zbyt krótkie hasło zwraca status 400 z niepustą tablicą errors', ruleType: 'js_runtime_assert', target: '(() => { const r1 = validateRegistration({ email: "zly-email", password: "Password123" }); const r2 = validateRegistration({ email: "jan@fsda.tech", password: "123" }); return r1.status === 400 && Array.isArray(r1.errors) && r1.errors.length >= 1 && r2.status === 400 && Array.isArray(r2.errors) && r2.errors.length >= 1; })()' },
        ],
      },
      independentTask: {
        title: 'Schemat walidacji logowania w Zod',
        instructions: 'Napisz schemat LoginSchema weryfikujący czy email jest poprawny oraz hasło ma min. 8 znaków.',
        expectedOutcome: 'Natychmiastowe odrzucanie niepoprawnych danych na poziomie API.',
        starterHint: 'z.object({ email: z.string().email(), password: z.string().min(8) })',
      },
      quiz: [
        {
          id: 'q-node2-1',
          question: 'Jaki kod statusu HTTP powinien zwrócić serwer, gdy dane przesłane w ciele zapytania nie przejdą walidacji Zod?',
          options: [
            '200 OK',
            '400 Bad Request (lub 422 Unprocessable Entity)',
            '500 Internal Server Error',
            '301 Moved Permanently',
          ],
          correctAnswer: 1,
          explanation: 'Błąd walidacji danych wejściowych to błąd po stronie klienta (rodzina 4xx), a nie awaria serwera (500).',
        },
      ],
      commonMistakes: [
        {
          mistake: 'Ujawnianie pełnego Stack Trace błędu w odpowiedzi dla użytkownika na produkcji',
          whyItHappens: 'Domyślna konfiguracja Expressa bez własnego Error Handlera.',
          howToFix: 'Stack trace ujawnia strukturę plików serwera, co ułatwia atak. Na produkcji zawsze zwracaj ogólny komunikat błędu.',
          badCode: 'res.status(500).json({ stack: err.stack }); // Wyciek danych bezpieczeństwa!',
          goodCode: 'res.status(500).json({ error: "Wystąpił wewnętrzny błąd serwera" });',
        },
      ],
      practicalTask: {
        title: 'Integracja biblioteki Zod z trasą Express',
        brief: 'Zaimplementuj middleware walidacyjny z funkcją validate(schema).',
        steps: ['Napisz generyczny middleware walidujący', 'Podepnij pod trasę POST', 'Przetestuj z błędnymi danymi'],
        deliverable: 'Czysta, modułowa walidacja API.',
      },
      completionCriteria: [
        'Zrozumienie walidacji w architekturze REST',
        'Prawidłowe rozwiązanie ćwiczenia interaktywnego',
        'Zaliczenie quizu z wynikiem minimum 80%',
      ],
    },
    {
      id: 'node-3',
      moduleId: 8,
      moduleTitle: 'Backend z Node.js i Express',
      title: 'Architektura warstwowa: Kontrolery, Serwisy i Centralny Error Handler',
      slug: 'nodejs-architektura-warstwowa-controllers-services',
      durationMinutes: 45,
      xpReward: 90,
      order: 3,
      summary: 'Koniec z pisaniem całego kodu w jednym pliku! Poznaj wzorzec warstwowy (Controller - Service - Repository), rozdzielanie logiki HTTP od logiki biznesowej oraz centralny middleware obsługi wyjątków.',
      objectives: [
        'Projektować architekturę warstwową (Routes -> Controllers -> Services -> Repositories)',
        'Unikać umieszczania zapytań do bazy danych bezpośrednio w funkcjach obsługi tras (Route Handlers)',
        'Wdrażać centralny middleware błędów (err, req, res, next) obsługujący błędy synchroniczne i asynchroniczne',
      ],
      prerequisites: ['Moduł 8: Lekcja 1 i 2'],
      theoryMarkdown: `Gdy API rozrasta się powyżej kilku prostych tras, umieszczenie całej logiki w jednym pliku \`server.ts\` prowadzi do chaosu niemożliwego do przetestowania i utrzymania. W profesjonalnych projektach backendowych stosuje się **architekturę warstwową (Layered Architecture)** opartą na zasadzie pojedynczej odpowiedzialności (*Single Responsibility Principle*), w której każda warstwa ma ściśle określoną rolę.

**1. Trzy główne warstwy backendu:**
- **Warstwa Routingu i Kontrolera (\`routes\` / \`controllers\`):** Odpowiada wyłącznie za protokół HTTP. Odbiera żądanie (\`req\`), wywołuje walidację wejścia (np. Zod), przekazuje czyste parametry do serwisu i formatuje odpowiedź (\`res.status(201).json(...)\`). Kontroler nie powinien zawierać zapytań SQL ani skomplikowanych reguł biznesowych!
- **Warstwa Serwisu (\`services\`):** Serce aplikacji zawierające czystą logikę domenową (np. sprawdzenie limitu miejsc, obliczenie rabatu, weryfikację czy użytkownik ma dość punktów XP). Ponieważ serwis nie zależy od obiektów \`req\` i \`res\`, możesz wywołać go zarówno z endpointu REST, jak i z zadania w tle (Cron) oraz łatwo przetestować testem jednostkowym.
- **Warstwa Dostępu do Danych (\`repositories\` / Prisma):** Izoluje konkretny silnik bazy danych (PostgreSQL, Firestore) od reguł biznesowych.

**2. Własna klasa błędu domenowego i Centralny Error Handler:**
Zamiast zwracać \`res.status(404)\` z głębi serwisu, rzucamy spójny wyjątek biznesowy \`AppError\`, który trafia przez \`next(error)\` do jednego centralnego middleware błędów na samym końcu łańcucha Expressa:
\`\`\`typescript
import { ErrorRequestHandler } from 'express';

export class AppError extends Error {
  constructor(public statusCode: number, message: string) {
    super(message);
  }
}

export const errorHandler: ErrorRequestHandler = (err, req, res, next) => {
  const isOperational = err instanceof AppError;
  const statusCode = isOperational ? err.statusCode : 500;
  const message = isOperational ? err.message : 'Wewnętrzny błąd serwera';

  console.error('[API Error]:', err);
  res.status(statusCode).json({ success: false, error: { status: statusCode, message } });
};
\`\`\`
Dzięki temu podziałowi błędy nieoczekiwane (np. zerwane połączenie z bazą) są bezpiecznie logowane na serwerze i maskowane przed użytkownikiem komunikatem 500, podczas gdy błędy biznesowe (404, 403, 409) trafiają do klienta w spójnym formacie JSON.`,
      codeExamples: [
        {
          title: 'Wzorzec separacji Kontroler vs Serwis w Express',
          language: 'typescript',
          code: `// users.service.ts - Czysta logika domenowa
export class UsersService {
  async enrollStudent(userId: string, courseId: string) {
    const student = await db.user.findUnique({ where: { id: userId } });
    if (!student) throw new AppError(404, 'Kursant nie istnieje');
    if (student.lives <= 0 && !student.isPro) {
      throw new AppError(403, 'Brak serduszek do zapisu na nowy kurs');
    }
    return db.enrollment.create({ data: { userId, courseId } });
  }
}

// users.controller.ts - Warstwa protokołu HTTP
export const enrollController = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const service = new UsersService();
    const result = await service.enrollStudent(req.user.id, req.body.courseId);
    res.status(201).json({ success: true, data: result });
  } catch (error) {
    next(error); // Przekazanie do centralnego Error Handlera!
  }
};`,
          explanation: 'Dzięki separacji serwis można łatwo przetestować testami jednostkowymi bez uruchamiania serwera HTTP.',
        },
      ],
      stepByStepGuide: [
        { step: 1, title: 'Wydziel trasę i kontroler', description: 'Plik routes.ts rejestruje endpoint, controller.ts obsługuje req/res.' },
        { step: 2, title: 'Wydziel klasę serwisu', description: 'Logika biznesowa nie powinna mieć zależności od obiektów req i res.' },
        { step: 3, title: 'Zarejestruj errorHandler na końcu', description: 'app.use(errorHandler) musi być ostatnim middleware w pliku server.ts.' },
      ],
      interactiveExercise: {
        id: 'ex-node-3',
        title: 'Zbuduj warstwę Serwisu (AppError) i Centralny Error Handler',
        instructions: 'W zakładce JS zaimplementuj klasę AppError(statusCode, message) dziedziczącą po Error, funkcję serwisu enrollStudent(student, courseId) (rzuca AppError 404 gdy brak studenta, AppError 403 gdy lives <= 0 i !isPro, w przeciwnym razie zwraca { enrolled: true, courseId }) oraz centralny errorHandler(err), który zwraca status z AppError lub maskuje nieznany błąd jako 500 bez wycieku stack trace.',
        task: 'Zaimplementuj AppError, enrollStudent(student, courseId) oraz errorHandler(err).',
        starterCode: {
          html: '<div class="arch-monitor">\n  <div class="layer">Service Layer -&gt; AppError -&gt; Central Error Handler</div>\n</div>',
          css: '.arch-monitor { background: #090d16; border: 1px solid #1e293b; padding: 16px; border-radius: 10px; font-family: monospace; color: #38bdf8; }',
          js: 'class AppError extends Error {\n  constructor(statusCode, message) {\n    super(message);\n    this.statusCode = statusCode;\n  }\n}\n\nfunction enrollStudent(student, courseId) {\n  // Rzuć AppError(404, ...) gdy !student\n  // Rzuć AppError(403, ...) gdy student.lives <= 0 && !student.isPro\n  // W przeciwnym razie zwróć { enrolled: true, courseId }\n}\n\nfunction errorHandler(err) {\n  // Dla err instanceof AppError zwróć { status: err.statusCode, message: err.message }\n  // Dla zwykłego Error zwróć { status: 500, message: "Wewnętrzny błąd serwera" } (bez pola stack!)\n}\n',
        },
        solutionCode: {
          html: '<div class="arch-monitor">\n  <div class="layer">Service Layer -&gt; AppError -&gt; Central Error Handler</div>\n</div>',
          css: '.arch-monitor { background: #090d16; border: 1px solid #1e293b; padding: 16px; border-radius: 10px; font-family: monospace; color: #38bdf8; }',
          js: 'class AppError extends Error {\n  constructor(statusCode, message) {\n    super(message);\n    this.statusCode = statusCode;\n  }\n}\n\nfunction enrollStudent(student, courseId) {\n  if (!student) {\n    throw new AppError(404, "Kursant nie istnieje");\n  }\n  if (student.lives <= 0 && !student.isPro) {\n    throw new AppError(403, "Brak serduszek do zapisu na kurs");\n  }\n  return { enrolled: true, courseId };\n}\n\nfunction errorHandler(err) {\n  if (err instanceof AppError) {\n    return { status: err.statusCode, message: err.message };\n  }\n  return { status: 500, message: "Wewnętrzny błąd serwera" };\n}',
        },
        hints: [
          'W enrollStudent sprawdź if (!student) throw new AppError(404, "Kursant nie istnieje");',
          'Następnie sprawdź if (student.lives <= 0 && !student.isPro) throw new AppError(403, "Brak serduszek");',
          'W errorHandler sprawdź if (err instanceof AppError) i dla zwykłych błędów zwróć status 500 bez err.stack.',
        ],
        rules: [
          { id: 'r1', description: 'enrollStudent rzuca AppError(404) przy braku studenta i AppError(403) przy 0 serduszkach bez PRO', ruleType: 'js_runtime_assert', target: '(() => { let c404 = 0; let c403 = 0; try { enrollStudent(null, "node-3"); } catch (e) { if (e instanceof AppError) c404 = e.statusCode; } try { enrollStudent({ lives: 0, isPro: false }, "node-3"); } catch (e) { if (e instanceof AppError) c403 = e.statusCode; } const ok = enrollStudent({ lives: 0, isPro: true }, "node-3"); return c404 === 404 && c403 === 403 && ok && ok.enrolled === true && ok.courseId === "node-3"; })()' },
          { id: 'r2', description: 'errorHandler mapuje AppError na właściwy kod HTTP, a zwykły Error maskuje statusem 500 bez wycieku stack', ruleType: 'js_runtime_assert', target: '(() => { const handledApp = errorHandler(new AppError(403, "Brak uprawnień")); const handledUnknown = errorHandler(new Error("DB password leaked")); return handledApp.status === 403 && handledApp.message === "Brak uprawnień" && handledUnknown.status === 500 && !String(handledUnknown.message).includes("DB password") && handledUnknown.stack === undefined; })()' },
        ],
      },
      independentTask: {
        title: 'Klasa własnych wyjątków biznesowych (Custom Exceptions)',
        instructions: 'Zdefiniuj klasę NotFoundError dziedziczącą po AppError z kodem 404 oraz UnauthorizedError z kodem 401.',
        expectedOutcome: 'Jednolita, samoopisująca się hierarchia błędów w całym projekcie.',
        starterHint: 'class NotFoundError extends AppError { constructor(msg) { super(404, msg); } }',
      },
      quiz: [
        {
          id: 'q-node3-1',
          question: 'Dlaczego w architekturze warstwowej zapytania do bazy danych umieszcza się w warstwie Repozytorium/Serwisu, a nie w Kontrolerze?',
          options: [
            'Umożliwia to łatwe testowanie logiki biznesowej bez konieczności symulowania zapytań HTTP oraz pozwala na ponowne użycie tej samej metody w wielu trasach lub zadaniach cron',
            'Kontroler Expressa nie pozwala na używanie słowa kluczowego async/await',
            'Baza danych PostgreSQL nie akceptuje połączeń z kontrolerów',
            'Zmniejsza to zużycie prądu przez serwer o 50%',
          ],
          correctAnswer: 0,
          explanation: 'Separacja odpowiedzialności pozwala na testowanie jednostkowe i izolację warstwy sieciowej od logiki danych.',
        },
      ],
      commonMistakes: [
        {
          mistake: 'Przekazywanie obiektów req i res bezpośrednio do warstwy serwisu',
          whyItHappens: 'Wygoda programisty, który chce mieć dostęp do nagłówków w każdym miejscu kodu.',
          howToFix: 'Przekazuj do serwisu wyłącznie wyekstrahowane dane domenowe (np. userId, amount), zachowując pełną niezależność serwisu od frameworka HTTP.',
          badCode: 'async createOrder(req: Request) { const user = req.user; ... }',
          goodCode: 'async createOrder(userId: string, orderData: OrderDto) { ... }',
        },
      ],
      practicalTask: {
        title: 'Refaktoryzacja punktu końcowego API',
        instructions: 'Przeanalizuj endpoint rejestracji w projekcie i rozdziel go na plik route, controller oraz service.',
        brief: 'Stwórz czysty potok architektoniczny Controller -> Service.',
        steps: ['Wyodrębnij funkcję kontrolera', 'Stwórz klasę serwisu', 'Podepnij pod middleware błędów'],
        deliverable: 'Czysty kod produkcyjny.',
      },
      completionCriteria: [
        'Zrozumienie architektury warstwowej i separacji zadań',
        'Prawidłowe rozwiązanie ćwiczenia interaktywnego',
        'Zaliczenie quizu z wynikiem minimum 80%',
      ],
    },
    {
      id: 'node-4',
      moduleId: 8,
      moduleTitle: 'Node.js i Express — Budowa Backendu i REST API',
      title: 'Wbudowane moduły Node.js: fs/promises, path, crypto, Buffer oraz Strumienie (Streams)',
      slug: 'nodejs-moduly-fs-promises-path-crypto-streams',
      durationMinutes: 45,
      xpReward: 85,
      order: 4,
      summary: 'Zanim sięgniesz po zewnętrzne paczki z npm, poznaj potężną bibliotekę standardową Node.js: asynchroniczne operacje na plikach (node:fs/promises), bezpieczne łączenie ścieżek (node:path), generowanie UUID i skrótów (node:crypto) oraz przetwarzanie gigabajtowych plików przez Streams.',
      objectives: [
        'Wykonywać nieblokujące operacje odczytu i zapisu plików za pomocą modułu node:fs/promises',
        'Budować wieloplatformowe ścieżki plików przy użyciu path.join() i path.resolve()',
        'Rozumieć działanie buforów binarnych (Buffer) i strumieni (Readable/Writable Streams) oszczędzających pamięć RAM',
      ],
      prerequisites: ['Architektura Node.js i Event Loop'],
      theoryMarkdown: `Nowoczesny Node.js posiada bogaty zestaw wbudowanych modułów dostępnych przez prefiks **\`node:\`** (np. \`import fs from 'node:fs/promises'\`), które nie wymagają instalowania żadnych zależności.

**1. Asynchroniczny system plików (\`node:fs/promises\`):**
Na serwerze produkcyjnym **nigdy** nie używaj metod synchronicznych (\`fs.readFileSync\`), ponieważ zatrzymują one cały wątek Event Loop dla wszystkich klientów!
\`\`\`typescript
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';

async function saveAuditLog(entry: string) {
  const logsDir = path.join(process.cwd(), 'logs');
  await mkdir(logsDir, { recursive: true });
  const filePath = path.join(logsDir, 'audit.log');
  await writeFile(filePath, \`\${new Date().toISOString()} - \${entry}\\n\`, { flag: 'a' });
}
\`\`\`

**2. Moduł \`node:path\` — Koniec z błędami ukośników \`/\` vs \`\\\`:**
System Windows używa ukośnika \`\\\`, a Linux/macOS używa \`/\`. Ręczne sklejanie stringów \`dir + "/" + file\` prowadzi do błędów oraz luk bezpieczeństwa (Path Traversal). Zawsze używaj \`path.join(dir, 'plik.json')\`.

**3. Moduł \`node:crypto\` — Kryptografia wbudowana w silnik:**
- \`crypto.randomUUID()\` — błyskawicznie generuje unikalny identyfikator v4 UUID (np. \`"3b241101-e2bb-4255-8caf-4136c566a962"\`).
- \`crypto.randomBytes(32).toString('hex')\` — generuje bezpieczny kryptograficznie token sesji lub resetu hasła.

**4. Strumienie (\`Streams\`) — Przetwarzanie danych kawałek po kawałku (Chunk by Chunk):**
Wyobraź sobie, że użytkownik pobiera z Twojego serwera plik wideo o wadze 2 GB.
- \`fs.readFile()\` spróbuje wczytać całe 2 GB naraz do pamięci RAM serwera, powodując natychmiastowy crash \`Out of Memory\`!
- **Strumień (\`fs.createReadStream\`)** wczytuje plik małymi paczkami po 64 KB i od razu wysyła je do klienta, zużywając zaledwie kilka megabajtów RAM-u!`,
      codeExamples: [
        {
          title: 'Strumieniowe kompresowanie pliku za pomocą pipeline',
          language: 'typescript',
          code: `import { createReadStream, createWriteStream } from 'node:fs';
import { createGzip } from 'node:zlib';
import { pipeline } from 'node:stream/promises';

async function compressFile(inputPath: string, outputPath: string) {
  await pipeline(
    createReadStream(inputPath),
    createGzip(),
    createWriteStream(outputPath)
  );
  console.log('Plik skompresowany przy minimalnym zużyciu RAM!');
}`,
          explanation: 'Funkcja pipeline z node:stream/promises bezpiecznie łączy strumienie i automatycznie zamyka deskryptory plików w razie wystąpienia błędu.',
        },
      ],
      stepByStepGuide: [
        { step: 1, title: 'Importuj moduły z prefiksem node:', description: 'Jawnie wskazuje to, że korzystasz z wbudowanego API środowiska Node.js.' },
        { step: 2, title: 'Używaj fs/promises z async/await', description: 'Unikaj starych callbacków i blokujących funkcji Sync.' },
        { step: 3, title: 'Stosuj Streams dla plików powyżej 10 MB', description: 'Chroń pamięć RAM procesu przed przepełnieniem.' },
      ],
      interactiveExercise: {
        id: 'ex-node-4',
        title: 'Monitor strumieniowego przetwarzania plików Node.js',
        instructions: 'Zbuduj kontener z klasą stream-monitor, wstaw znacznik <code>node:fs/promises + Streams</code> oraz informację o pamięci "RAM Usage: 12 MB (Chunked 64KB)".',
        task: 'Utwórz widżet stream-monitor prezentujący zalety strumieni w Node.js.',
        starterCode: {
          html: '<!-- Zbuduj widżet strumieni poniżej -->\n',
          css: '.stream-monitor { background: #0f172a; border: 1px solid #10b981; padding: 14px 18px; border-radius: 10px; font-family: sans-serif; color: #f8fafc; display: flex; flex-direction: column; gap: 6px; }\ncode { color: #34d399; font-family: monospace; font-weight: bold; }',
          js: 'console.log("Node Streams aktywne.");',
        },
        solutionCode: {
          html: '<div class="stream-monitor">\n  <code>node:fs/promises + Streams</code>\n  <div>RAM Usage: 12 MB (Chunked 64KB)</div>\n</div>',
          css: '.stream-monitor { background: #0f172a; border: 1px solid #10b981; padding: 14px 18px; border-radius: 10px; font-family: sans-serif; color: #f8fafc; display: flex; flex-direction: column; gap: 6px; }\ncode { color: #34d399; font-family: monospace; font-weight: bold; }',
          js: 'console.log("Node Streams aktywne.");',
        },
        hints: [
          'Użyj <div class="stream-monitor">.',
          'Wstaw <code>node:fs/promises + Streams</code>.',
          'Dodaj tekst RAM Usage: 12 MB (Chunked 64KB).',
        ],
        rules: [
          { id: 'r1', description: 'Klasa stream-monitor obecna', ruleType: 'html_contains', target: 'stream-monitor' },
          { id: 'r2', description: 'Moduł node:fs/promises obecny', ruleType: 'html_contains', target: 'node:fs/promises' },
          { id: 'r3', description: 'Informacja RAM Usage: 12 MB obecna', ruleType: 'html_contains', target: 'RAM Usage: 12 MB' },
        ],
      },
      independentTask: {
        title: 'Generator skrótów SHA-256 dla plików',
        instructions: 'Użyj modułu node:crypto i funkcji crypto.createHash("sha256").update(content).digest("hex"), aby wygenerować cyfrowy odcisk palca (checksum) dowolnego tekstu.',
        expectedOutcome: 'Deterministyczny, 64-znakowy skrót szesnastkowy wykorzystywany do weryfikacji integralności danych.',
        starterHint: 'import { createHash } from "node:crypto";',
      },
      quiz: [
        {
          id: 'q-node4-1',
          question: 'Dlaczego wywołanie `fs.readFileSync("duzy-plik.json")` wewnątrz endpointu Expressa jest poważnym błędem architektonicznym?',
          options: [
            'Ponieważ blokuje główny wątek Event Loop na czas odczytu z dysku, przez co serwer przestaje odpowiadać na zapytania wszystkich innych użytkowników',
            'Ponieważ funkcja ta nie obsługuje formatu JSON',
            'Ponieważ działa tylko w systemie Windows',
            'Ponieważ kasuje plik po jego odczytaniu',
          ],
          correctAnswer: 0,
          explanation: 'W kodzie obsługującym żądania HTTP należy zawsze korzystać z nieblokujących metod asynchronicznych (fs/promises lub strumieni).',
        },
      ],
      commonMistakes: [
        {
          mistake: 'Ręczne sklejanie ścieżek za pomocą szablonów tekstowych `${__dirname}/${userFileName}`',
          whyItHappens: 'Nieużywanie modułu node:path oraz brak walidacji nazwy pliku.',
          howToFix: 'Jeśli użytkownik przekaże `../../etc/passwd`, uzyska dostęp do plików systemowych (atak Path Traversal). Używaj `path.basename(userFileName)` oraz `path.join()`.',
          badCode: 'const target = `/uploads/${req.query.file}`;',
          goodCode: 'const safeName = path.basename(String(req.query.file)); const target = path.join(UPLOADS_DIR, safeName);',
        },
      ],
      practicalTask: {
        title: 'Eksport raportu CSV za pomocą strumienia HTTP',
        brief: 'Stwórz endpoint GET /api/export-csv, który ustawia nagłówek Content-Type: text/csv i strumieniowo wysyła wiersze danych bezpośrednio do obiektu odpowiedzi res (będącego Writable Streamem).',
        steps: ['Ustaw nagłówki Content-Type oraz Content-Disposition', 'Użyj res.write() dla kolejnych partii danych', 'Zakończ strumień wywołaniem res.end()'],
        deliverable: 'Wydajny endpoint eksportu danych odporny na duże wolumeny rekordów.',
      },
      completionCriteria: [
        'Zrozumienie modułów fs/promises, path, crypto i Streams',
        'Prawidłowe rozwiązanie ćwiczenia interaktywnego',
        'Zaliczenie quizu z wynikiem minimum 80%',
      ],
    },
    {
      id: 'node-5',
      moduleId: 8,
      moduleTitle: 'Node.js i Express — Budowa Backendu i REST API',
      title: 'Projektowanie REST API: Paginacja, Filtrowanie, Sortowanie (req.query) oraz polityka CORS',
      slug: 'express-rest-api-paginacja-filtrowanie-cors',
      durationMinutes: 45,
      xpReward: 85,
      order: 5,
      summary: 'Jak projektować skalowalne endpointy kolekcji, które nie zawieszą przeglądarki przy 100 000 rekordów? Naucz się implementować paginację (page, limit, totalPages), filtrowanie przez req.query, kody statusów HTTP oraz konfigurację nagłówków CORS.',
      objectives: [
        'Rozróżniać zastosowanie parametrów ścieżki (req.params) od parametrów zapytania (req.query)',
        'Implementować bezpieczną paginację (limit/offset) z ustandaryzowaną kopertą metadanych (meta: { total, page, totalPages })',
        'Konfigurować mechanizm Cross-Origin Resource Sharing (CORS) dla komunikacji między domenami',
      ],
      prerequisites: ['Podstawy Express.js i walidacja Zod'],
      theoryMarkdown: `Gdy w bazie danych rośnie liczba rekordów (np. 50 000 zamówień lub 10 000 użytkowników), endpoint \`GET /api/orders\` nie może za każdym razem zwracać całej tabeli naraz — przeciążyłoby to bazę, transfer sieciowy oraz przeglądarkę klienta. Profesjonalne REST API od pierwszego dnia wdraża **paginację, filtrowanie oraz sortowanie** z użyciem parametrów zapytania (*Query Parameters*).

**1. \`req.params\` vs \`req.query\` — Złota reguła projektowania URL:**
- **\`req.params\`** (\`/api/courses/:id\`): Wskazuje **jednoznaczny identyfikator konkretnego zasobu**, bez którego adres nie ma sensu.
- **\`req.query\`** (\`/api/courses?category=frontend&page=2&limit=20&sort=xp\`): Służy do **opcjonalnego filtrowania, wyszukiwania, sortowania i dzielenia listy na strony**.

**2. Bezpieczna paginacja z walidacją \`z.coerce\` i ochroną przed przeciążeniem:**
Wszystkie parametry pochodzące z \`req.query\` są domyślnie ciągami znaków (\`string\`), więc dodanie \`page + 1\` bez konwersji zamieniłoby stronę \`"2"\` w \`"21"\`! Stosując \`z.coerce.number()\` w bibliotece Zod, bezpiecznie parsujemy liczby i — co równie ważne — nakładamy twarde maksimum (np. \`max(100)\`), aby nikt nie wywołał \`?limit=9999999\` w celu zawieszenia serwera:
\`\`\`typescript
const PaginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  search: z.string().trim().optional(),
  sortBy: z.enum(['createdAt', 'xpReward', 'title']).default('createdAt'),
});

app.get('/api/lessons', async (req, res) => {
  const { page, limit } = PaginationSchema.parse(req.query);
  const offset = (page - 1) * limit;

  res.status(200).json({
    data: paginatedItems,
    meta: { page, limit, totalItems: 120, totalPages: Math.ceil(120 / limit) },
  });
});
\`\`\`

**3. Mechanizm CORS (*Cross-Origin Resource Sharing*):**
Jeśli frontend działa pod innym adresem lub portem niż backend (np. \`https://app.domena.pl\` pyta \`https://api.domena.pl\`), przeglądarka domyślnie blokuje takie zapytanie zgodnie z polityką *Same-Origin Policy*. Serwer musi jawnie zezwolić zaufanej domenie w nagłówku \`Access-Control-Allow-Origin\`. Przy bardziej złożonych żądaniach (\`POST\`, \`DELETE\`, nagłówek \`Authorization\`) przeglądarka wysyła najpierw kontrolne zapytanie **\`OPTIONS\` (Preflight Request)**, na które Express z pakietem \`cors\` odpowiada statusem 204 zanim przepuści właściwy ruch.

**Praktyka:** Kontrakt OpenAPI 3.1 opisuje parametry zapytania i oddzielne schematy dla odpowiedzi 200 oraz 400. W dołączonym laboratorium Supertest wykonuje rzeczywiste żądanie, a Ajv sprawdza JSON względem udokumentowanego schematu. Zmień pole odpowiedzi i potwierdź, że test wykryje rozbieżność.`,
      codeExamples: [
        {
          title: 'Bezpieczna konfiguracja pakietu cors na produkcji',
          language: 'typescript',
          code: `import cors from 'cors';

const ALLOWED_ORIGINS = [
  'https://twoja-aplikacja.pl',
  'http://localhost:3000',
];

app.use(
  cors({
    origin: (origin, callback) => {
      // Pozwól na zapytania z dozwolonych domen lub z narzędzi serwerowych (brak origin)
      if (!origin || ALLOWED_ORIGINS.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error('Zablokowano przez politykę CORS'));
      }
    },
    credentials: true, // Pozwala przesyłać ciasteczka HttpOnly!
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  })
);`,
          explanation: 'Gdy używasz ciasteczek autoryzacyjnych (credentials: true), przeglądarka zabrania ustawienia gwiazdki origin: "*". Musisz jawnie podać dozwoloną domenę frontendu.',
        },
      ],
      stepByStepGuide: [
        { step: 1, title: 'Waliduj i ograniczaj parametr limit', description: 'Nigdy nie pozwól klientowi przekazać ?limit=99999999.' },
        { step: 2, title: 'Zwracaj spójną strukturę odpowiedzi', description: 'Stosuj kopertę { data: [...], meta: { page, totalPages } }.' },
        { step: 3, title: 'Skonfiguruj białą listę domen w CORS', description: 'Odczytuj dozwolone domeny ze zmiennej środowiskowej CORS_ORIGIN.' },
      ],
      interactiveExercise: {
        id: 'ex-node-5',
        title: 'Wizualizacja odpowiedzi paginowanego REST API',
        instructions: 'Zbuduj kontener z klasą api-pagination, umieść w nim zapytanie <code>GET /api/lessons?page=2&amp;limit=10</code> oraz metadane "Meta: Page 2 of 6 (Total: 58)".',
        task: 'Utwórz widżet api-pagination prezentujący stronicowanie w REST API.',
        starterCode: {
          html: '<!-- Zbuduj widżet paginacji API poniżej -->\n',
          css: '.api-pagination { background: #0f172a; border: 1px solid #38bdf8; padding: 14px 18px; border-radius: 10px; font-family: sans-serif; color: #f8fafc; display: flex; flex-direction: column; gap: 6px; }\ncode { color: #38bdf8; font-family: monospace; font-weight: bold; }',
          js: 'console.log("Paginacja REST API aktywna.");',
        },
        solutionCode: {
          html: '<div class="api-pagination">\n  <code>GET /api/lessons?page=2&amp;limit=10</code>\n  <div>Meta: Page 2 of 6 (Total: 58)</div>\n</div>',
          css: '.api-pagination { background: #0f172a; border: 1px solid #38bdf8; padding: 14px 18px; border-radius: 10px; font-family: sans-serif; color: #f8fafc; display: flex; flex-direction: column; gap: 6px; }\ncode { color: #38bdf8; font-family: monospace; font-weight: bold; }',
          js: 'console.log("Paginacja REST API aktywna.");',
        },
        hints: [
          'Użyj <div class="api-pagination">.',
          'Wstaw <code>GET /api/lessons?page=2&amp;limit=10</code>.',
          'Dodaj tekst Meta: Page 2 of 6 (Total: 58).',
        ],
        rules: [
          { id: 'r1', description: 'Klasa api-pagination obecna', ruleType: 'html_contains', target: 'api-pagination' },
          { id: 'r2', description: 'Zapytanie GET /api/lessons obecne', ruleType: 'html_contains', target: 'GET /api/lessons' },
          { id: 'r3', description: 'Metadane Page 2 of 6 obecne', ruleType: 'html_contains', target: 'Page 2 of 6' },
        ],
      },
      independentTask: {
        title: 'Kalkulator offsetu i metadanych paginacji',
        instructions: 'Napisz czystą funkcję getPaginationMeta(totalItems: number, page: number, limit: number), zwracającą obiekt { offset, totalPages, hasNextPage, hasPrevPage }.',
        expectedOutcome: 'Uniwersalny helper gotowy do użycia w każdym kontrolerze kolekcji.',
        starterHint: 'const totalPages = Math.max(1, Math.ceil(totalItems / limit));',
      },
      quiz: [
        {
          id: 'q-node5-1',
          question: 'Czym jest zapytanie `OPTIONS` (tzw. Preflight Request) wysyłane automatycznie przez przeglądarkę przed wykonaniem żądania `POST` lub `DELETE` do innej domeny?',
          options: [
            'To automatyczne zapytanie kontrolne mechanizmu CORS, w którym przeglądarka pyta serwer, czy akceptuje on daną metodę HTTP i nagłówki z bieżącej domeny',
            'To błąd przeglądarki oznaczający zerwane połączenie Wi-Fi',
            'To zapytanie pobierające ikony czcionek',
            'To atak hakerski typu DDoS',
          ],
          correctAnswer: 0,
          explanation: 'Serwer (np. przez middleware cors w Expressie) odpowiada na żądanie OPTIONS statusem 204 i nagłówkami Access-Control-Allow-*, po czym przeglądarka wysyła właściwe żądanie.',
        },
      ],
      commonMistakes: [
        {
          mistake: 'Brak konwersji typów z `req.query.limit` i przekazywanie stringa `"10"` bezpośrednio do kalkulacji matematycznych',
          whyItHappens: 'Zapomnienie, że wszystkie parametry w URL są tekstami.',
          howToFix: 'Dodawanie `page + 1` na stringu `"2"` da `"21"` zamiast `3`! Zawsze parsuj parametry zapytania przez `Number()` lub `z.coerce.number()`.',
          badCode: 'const next = req.query.page + 1; // "21" zamiast 3!',
          goodCode: 'const page = Math.max(1, Number(req.query.page) || 1);',
        },
      ],
      practicalTask: {
        title: 'Endpoint wyszukiwarki kursów z wieloma filtrami',
        brief: 'Zbuduj endpoint GET /api/courses obsługujący jednoczesne filtrowanie po kategorii (?category=Frontend), minimalnej liczbie punktów XP (?minXp=500) oraz sortowanie.',
        steps: ['Zdefiniuj schemat Zod dla req.query', 'Przefiltruj kolekcję na podstawie zwalidowanych parametrów', 'Zwróć wynik wraz z liczbą znalezionych elementów'],
        deliverable: 'Elastyczny endpoint wyszukiwania zgodny ze standardem REST.',
      },
      completionCriteria: [
        'Zrozumienie paginacji, req.query oraz polityki CORS',
        'Prawidłowe rozwiązanie ćwiczenia interaktywnego',
        'Zaliczenie quizu z wynikiem minimum 80%',
      ],
    },
    {
      id: 'node-6',
      moduleId: 8,
      moduleTitle: 'Node.js i Express — Budowa Backendu i REST API',
      title: 'Produkcyjny Backend: Logowanie strukturalne, Healthcheck, Zmienne ENV i Graceful Shutdown',
      slug: 'nodejs-produkcja-logowanie-healthcheck-graceful-shutdown',
      durationMinutes: 40,
      xpReward: 85,
      order: 6,
      summary: 'Co odróżnia projekt hobbystyczny od serwera klasy Enterprise? Poznaj walidację zmiennych środowiskowych przy starcie aplikacji, logowanie strukturalne JSON (Pino), endpointy diagnostyczne /health oraz bezpieczne zamykanie serwera (Graceful Shutdown).',
      objectives: [
        'Walidować obecność wszystkich wymaganych zmiennych process.env w momencie uruchamiania serwera (Fail-Fast)',
        'Zastępować zwykły console.log szybkim loggerem strukturalnym JSON z identyfikatorem żądania (Request ID)',
        'Obsługiwać sygnały systemowe SIGTERM i SIGINT w celu bezpiecznego dokończenia trwających żądań przed wyłączeniem',
      ],
      prerequisites: ['Architektura warstwowa Express.js'],
      theoryMarkdown: `Kiedy Twój serwer trafia na produkcję (w kontenerze Docker lub na VPS), nie patrzysz już na niego w oknie terminala na swoim laptopie. Serwer musi sam dbać o swoją stabilność, diagnostykę i bezpieczne restarty.

**1. Walidacja zmiennych środowiskowych na starcie (Fail-Fast):**
Nigdy nie dopuść do sytuacji, w której serwer uruchamia się poprawnie, a dopiero po 3 godzinach — gdy pierwszy klient kliknie "Zapłać" — aplikacja wybucha, bo ktoś zapomniał ustawić \`STRIPE_SECRET_KEY\` w pliku \`.env\`!
\`\`\`typescript
import { z } from 'zod';

const EnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().default(3000),
  DATABASE_URL: z.string().url('Brak poprawnego DATABASE_URL!'),
  JWT_SECRET: z.string().min(32, 'JWT_SECRET musi mieć min. 32 znaki!'),
});

// Jeśli czegokolwiek brakuje, proces zatrzyma się w 1. milisekundzie z czytelnym komunikatem:
export const env = EnvSchema.parse(process.env);
\`\`\`

**2. Endpoint diagnostyczny (\`GET /api/health\`):**
Systemy chmurowe (Docker, Kubernetes, AWS, Render) co kilkanaście sekund odpytują Twój serwer, aby sprawdzić, czy proces żyje i ma połączenie z bazą danych:
\`\`\`typescript
app.get('/api/health', async (_req, res) => {
  res.status(200).json({
    status: 'ok',
    uptimeSeconds: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});
\`\`\`

**3. Bezpieczne zamykanie procesu (Graceful Shutdown):**
Gdy wdrażasz nową wersję aplikacji, system operacyjny wysyła do starego procesu sygnał **\`SIGTERM\`**. Zamiast brutalnie zrywać trwające połączenia klientów w połowie zapisu do bazy:
1. Przestajemy przyjmować nowe połączenia (\`server.close()\`).
2. Czekamy na dokończenie trwających zapytań HTTP.
3. Zamykamy pulę połączeń z bazą danych (\`await prisma.$disconnect()\`).

**Praktyka:** Identyfikator żądania łączy logi jednego serwera. W rozproszonym śladzie każdy etap dostaje własny span, identyfikator nadrzędny i czas trwania. Brama przekazuje nagłówek traceparent przy wywołaniu API. Span zapytania do bazy jest potomkiem spanu API. W laboratorium sprawdź relacje i wspólne traceId w teście.`,
      codeExamples: [
        {
          title: 'Wzorcowa implementacja Graceful Shutdown w Node.js',
          language: 'typescript',
          code: `const server = app.listen(3000, () => {
  console.log('Serwer nasłuchuje na porcie 3000');
});

async function gracefulShutdown(signal: string) {
  console.log(\`Otrzymano sygnał \${signal}. Rozpoczynam bezpieczne zamykanie...\`);

  server.close(async () => {
    console.log('Wszystkie trwające żądania HTTP zostały zakończone.');
    // Tutaj zamykamy połączenie z bazą danych, np. await db.close();
    process.exit(0);
  });

  // Bezpiecznik: jeśli po 10 sekundach coś wisi, wymuś zamknięcie
  setTimeout(() => process.exit(1), 10_000).unref();
}

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));`,
          explanation: 'Dzięki obsłudze SIGTERM wdrożenia nowych wersji aplikacji odbywają się bez ani jednego błędu 502 Bad Gateway u użytkowników końcowych.',
        },
      ],
      stepByStepGuide: [
        { step: 1, title: 'Stwórz plik src/config/env.ts', description: 'Przepuść process.env przez schemat Zod na samym początku startu aplikacji.' },
        { step: 2, title: 'Wystaw endpoint /api/health', description: 'Zwracaj status 200 OK oraz czas działania process.uptime().' },
        { step: 3, title: 'Zarejestruj obsługę SIGTERM i SIGINT', description: 'Zawsze zamykaj serwer HTTP i połączenia bazodanowe przed process.exit(0).' },
      ],
      interactiveExercise: {
        id: 'ex-node-6',
        title: 'Panel diagnostyczny Healthcheck & Graceful Shutdown',
        instructions: 'Zbuduj kontener z klasą health-panel, wstaw znacznik <code>GET /api/health -> 200 OK</code> oraz status "Graceful Shutdown (SIGTERM): Ready".',
        task: 'Utwórz widżet health-panel prezentujący gotowość produkcyjną serwera Node.js.',
        starterCode: {
          html: '<!-- Zbuduj panel diagnostyczny poniżej -->\n',
          css: '.health-panel { background: #0f172a; border: 1px solid #10b981; padding: 14px 18px; border-radius: 10px; font-family: sans-serif; color: #f8fafc; display: flex; flex-direction: column; gap: 6px; }\ncode { color: #34d399; font-family: monospace; font-weight: bold; }',
          js: 'console.log("Healthcheck panel aktywny.");',
        },
        solutionCode: {
          html: '<div class="health-panel">\n  <code>GET /api/health -&gt; 200 OK</code>\n  <div>Graceful Shutdown (SIGTERM): Ready</div>\n</div>',
          css: '.health-panel { background: #0f172a; border: 1px solid #10b981; padding: 14px 18px; border-radius: 10px; font-family: sans-serif; color: #f8fafc; display: flex; flex-direction: column; gap: 6px; }\ncode { color: #34d399; font-family: monospace; font-weight: bold; }',
          js: 'console.log("Healthcheck panel aktywny.");',
        },
        hints: [
          'Użyj <div class="health-panel">.',
          'Wstaw <code>GET /api/health -&gt; 200 OK</code>.',
          'Dodaj tekst Graceful Shutdown (SIGTERM): Ready.',
        ],
        rules: [
          { id: 'r1', description: 'Klasa health-panel obecna', ruleType: 'html_contains', target: 'health-panel' },
          { id: 'r2', description: 'Endpoint /api/health obecny', ruleType: 'html_contains', target: '/api/health' },
          { id: 'r3', description: 'Informacja Graceful Shutdown (SIGTERM): Ready obecna', ruleType: 'html_contains', target: 'Graceful Shutdown (SIGTERM): Ready' },
        ],
      },
      independentTask: {
        title: 'Middleware nadający unikalne Request ID',
        instructions: 'Napisz middleware Expressa, który dla każdego przychodzącego żądania generuje identyfikator za pomocą crypto.randomUUID(), dopisuje go do nagłówka odpowiedzi res.setHeader("X-Request-Id", id) i mierzy czas wykonania w milisekundach.',
        expectedOutcome: 'Pełna identyfikowalność każdego żądania w logach serwera.',
        starterHint: 'const start = performance.now(); res.on("finish", () => { ... });',
      },
      quiz: [
        {
          id: 'q-node6-1',
          question: 'Jaki jest cel implementacji mechanizmu Graceful Shutdown po otrzymaniu sygnału `SIGTERM`?',
          options: [
            'Pozwala serwerowi przestać przyjmować nowy ruch, bezpiecznie dokończyć aktualnie przetwarzane zapytania klientów i czysto zamknąć połączenia z bazą danych przed wyłączeniem procesu',
            'Zwiększa taktowanie procesora o 50%',
            'Automatycznie kasuje wszystkie tabele w bazie danych',
            'Wyłącza szyfrowanie HTTPS',
          ],
          correctAnswer: 0,
          explanation: 'Graceful Shutdown zapobiega uszkodzeniu danych i błędom połączenia podczas restartów oraz wdrożeń CI/CD.',
        },
      ],
      commonMistakes: [
        {
          mistake: 'Logowanie wrażliwych danych (haseł, tokenów JWT, numerów kart) w plikach logów serwera',
          whyItHappens: 'Wypisywanie całego obiektu `console.log(req.body)` w middleware logującym.',
          howToFix: 'Zawsze stosuj maskowanie (redaction) pól wrażliwych przed zapisaniem logu, np. zamieniając `password` i `authorization` na `"[REDACTED]"`.',
          badCode: 'logger.info({ body: req.body }, "Otrzymano żądanie"); // Wyciek hasła do logów!',
          goodCode: 'logger.info({ email: req.body.email }, "Próba logowania");',
        },
      ],
      practicalTask: {
        title: 'Sprawdzenie endpointu /api/health w aplikacji',
        brief: 'Zbadaj plik server.ts w naszym projekcie i zobacz, jak zaimplementowany jest endpoint diagnostyczny /api/health.',
        steps: ['Otwórz plik server.ts', 'Znajdź trasę app.get("/api/health", ...)', 'Przetestuj odpowiedź JSON w przeglądarce'],
        deliverable: 'Zrozumienie monitoringu kondycji serwera Node.js.',
      },
      completionCriteria: [
        'Zrozumienie walidacji ENV, logowania, /health i Graceful Shutdown',
        'Prawidłowe rozwiązanie ćwiczenia interaktywnego',
        'Zaliczenie quizu z wynikiem minimum 80%',
      ],
    },
  ],
};

