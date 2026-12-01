import type { ExerciseRule, ExerciseRuntimeMode, InteractiveExercise } from '../../types';
import { getSqlPractice } from './sqlPractice';

type Bilingual = readonly [pl: string, en: string];
type Check = readonly [description: Bilingual, expression: string];
interface Practice {
  title: Bilingual;
  instructions: Bilingual;
  starter: string;
  solution: string;
  checks: readonly Check[];
  mode?: ExerciseRuntimeMode;
}

const practice: Record<string, Practice> = {
  'fund-4': {
    title: ['Dobierz polecenie do powłoki', 'Choose the command for your shell'],
    instructions: ['Uzupełnij createFileCommands.bash i .powershell. Załóż, że jesteś w katalogu projektu. Wskaż polecenie tworzące index.html w Bash i w PowerShell. Następnie wykonaj je w osobnym katalogu.', 'Fill in createFileCommands.bash and .powershell. Assume you are in the project directory. Give the command to create index.html in each shell, then run it in a separate directory.'],
    starter: "const createFileCommands = { bash: '', powershell: '' };",
    solution: "const createFileCommands = {\n  bash: 'touch index.html',\n  powershell: 'New-Item -ItemType File -Path index.html',\n};",
    checks: [
      [['Obie powłoki otrzymują właściwe polecenie i plik', 'Both shells receive the correct command and file name'], 'createFileCommands.bash.trim() === "touch index.html" && /^New-Item +(-ItemType +File +-Path +index[.]html|-Path +index[.]html +-ItemType +File)$/i.test(createFileCommands.powershell.trim())'],
    ],
  },
  'fund-5': {
    title: ['Rozpoznaj publiczną konfigurację Vite', 'Identify public Vite configuration'],
    instructions: ['Spośród nazw DATABASE_URL, VITE_API_BASE_URL i JWT_SECRET wpisz do tablicy publicNames wyłącznie nazwy, których wartości w aplikacji Vite mogą trafić do przeglądarki. Użyj nazw bez prawdziwych wartości.', 'From DATABASE_URL, VITE_API_BASE_URL and JWT_SECRET, put only the names whose values can reach the browser in Vite into publicNames. Use names only, with no real values.'],
    starter: "const publicNames = [];",
    solution: "const publicNames = ['VITE_API_BASE_URL'];",
    checks: [
      [['Publiczny jest adres API, a sekrety nie trafiają do klienta', 'The public API address is included and server secrets are excluded'], 'publicNames.length === 1 && publicNames[0] === "VITE_API_BASE_URL"'],
    ],
  },
  'fund-2': {
    title: ['Decyzja na granicy progu', 'Make a decision at the threshold'],
    instructions: ['Uzupełnij canEnter(age). Zwróć true od 18 lat włącznie i false poniżej progu.', 'Complete canEnter(age). Return true from age 18 onward and false below that threshold.'],
    starter: "function canEnter(age) {\n  // Use the inclusive age threshold.\n}",
    solution: "function canEnter(age) {\n  return age >= 18;\n}",
    checks: [
      [['17 lat i młodsi nie otrzymują dostępu', 'Ages 17 and below are denied'], 'canEnter(17) === false && canEnter(7) === false'],
      [['18 i 20 lat otrzymują dostęp', 'Ages 18 and 20 are allowed'], 'canEnter(18) === true && canEnter(20) === true'],
    ],
  },
  'js-5': {
    title: ['Pobierz dane i obsłuż awarie', 'Fetch data and handle failures'],
    instructions: ['Zaimplementuj getPosts(request = fetch). Użyj request do pobrania https://jsonplaceholder.typicode.com/posts/1, zwróć sparsowany JSON. Po HTTP 404 rzuć błąd ze statusem, a błąd sieci przekaż wywołującemu.', 'Implement getPosts(request = fetch). Use request to fetch https://jsonplaceholder.typicode.com/posts/1 and return the parsed JSON. For HTTP 404 throw an error containing its status, and allow network failures to reach the caller.'],
    starter: "async function getPosts(request = fetch) {\n  // Request the post, check status, and return the body.\n}",
    solution: "async function getPosts(request = fetch) {\n  const response = await request('https://jsonplaceholder.typicode.com/posts/1');\n  if (!response.ok) throw new Error('HTTP ' + response.status);\n  return response.json();\n}",
    checks: [
      [['200 zwraca przekazaną odpowiedź JSON', '200 returns the supplied JSON response'], '(async () => { const post = await getPosts(async url => ({ ok: url.endsWith("/posts/1"), status: 200, json: async () => ({ id: 21 }) })); return post?.id === 21; })()'],
      [['404 i rozłączenie odrzucają obietnicę', '404 and network failure reject the promise'], '(async () => { const failure = new Error("offline"); const results = await Promise.allSettled([getPosts(async () => ({ ok: false, status: 404, json: async () => ({}) })), getPosts(async () => { throw failure; })]); return results[0].status === "rejected" && String(results[0].reason).includes("404") && results[1].status === "rejected" && results[1].reason === failure; })()'],
    ],
  },
  'js-9': {
    title: ['Zapis i odczyt profilu', 'Save and load a profile'],
    instructions: ['Zaimplementuj saveStudent(student) i loadStudent(). Zapisuj JSON pod kluczem student. Przy braku wpisu lub błędnym JSON zwracaj null.', 'Implement saveStudent(student) and loadStudent(). Store JSON under the student key. Return null if the entry is missing or malformed.'],
    starter: "function saveStudent(student) {\n  // Store the profile.\n}\nfunction loadStudent() {\n  // Read and parse the stored profile.\n}",
    solution: "function saveStudent(student) {\n  localStorage.setItem('student', JSON.stringify(student));\n}\nfunction loadStudent() {\n  try {\n    return JSON.parse(localStorage.getItem('student'));\n  } catch {\n    return null;\n  }\n}",
    checks: [
      [['Zapis zawiera prawidłowy JSON i można go odczytać', 'Valid JSON can be saved and loaded'], '(() => { saveStudent({ name: "Ada", level: 7 }); const raw = JSON.parse(__localStorage.getItem("student")); return raw?.name === "Ada" && loadStudent()?.level === 7; })()'],
      [['Brak wpisu i błąd JSON zwracają null', 'Missing and malformed input return null'], '(() => { __localStorage.removeItem("student"); const first = loadStudent(); __localStorage.setItem("student", "{bad"); return first === null && loadStudent() === null; })()'],
    ],
  },
  'js-10': {
    title: ['Waliduj dane przed formatowaniem ceny', 'Validate data before formatting a price'],
    instructions: ['Uzupełnij readPrice(json): zwróć skończoną, nieujemną liczbę ze znacznika price. Dla błędnego JSON lub ceny zwróć null. W laboratorium rozdziel logikę na moduł i plik wywołujący.', 'Complete readPrice(json): return the finite non-negative price. Return null for malformed JSON or invalid prices. In the linked lab, split the logic into an exported module and its caller.'],
    starter: "function readPrice(json) {}",
    solution: "function readPrice(json) {\n  try {\n    const price = JSON.parse(json)?.price;\n    return Number.isFinite(price) && price >= 0 ? price : null;\n  } catch {\n    return null;\n  }\n}",
    checks: [
      [['Poprawne ceny przechodzą, błędne dane zwracają null', 'Valid prices pass and malformed data returns null'], 'readPrice(\'{"price":0}\') === 0 && readPrice(\'{"price":29.99}\') === 29.99 && readPrice(\'{"price":-1}\') === null && readPrice(\'{"price":"20"}\') === null && readPrice("{") === null'],
    ],
  },
  'ts-2': {
    title: ['Generyczne wyszukiwanie po kluczu', 'Generic lookup by key'],
    instructions: ['Zachowaj parametr generyczny K zależny od właściwości obiektu T. Zwróć wartość obiektu pod wskazanym kluczem.', 'Keep the generic K constrained to the properties of T. Return the value at the given key.'],
    mode: 'typescript',
    starter: "function pick<T, K extends keyof T>(item: T, key: K): T[K] {\n  throw new Error('TODO');\n}",
    solution: "function pick<T, K extends keyof T>(item: T, key: K): T[K] {\n  return item[key];\n}",
    checks: [
      [['Wybrane wartości zachowują swój typ', 'Selected values retain their types'], 'pick({ id: 17, name: "Ada" }, "id") === 17 && pick({ name: "Lin" }, "name") === "Lin"'],
    ],
  },
  'ts-3': {
    title: ['Rozpoznaj wariant unii', 'Narrow a discriminated union'],
    instructions: ['Zwróć "Loading", dane wariantu success lub komunikat error. Zachowaj sprawdzenie never, by nowy wariant wymagał obsługi w kompilatorze.', 'Return "Loading", the success payload, or the error message. Keep the never check so newly added variants require compiler-visible handling.'],
    mode: 'typescript',
    starter: "type State =\n  | { status: 'loading' }\n  | { status: 'success'; payload: string }\n  | { status: 'error'; message: string };\nfunction describe(state: State): string {\n  throw new Error('TODO');\n}",
    solution: "type State =\n  | { status: 'loading' }\n  | { status: 'success'; payload: string }\n  | { status: 'error'; message: string };\nfunction describe(state: State): string {\n  switch (state.status) {\n    case 'loading':\n      return 'Loading';\n    case 'success':\n      return state.payload;\n    case 'error':\n      return state.message;\n    default: {\n      const impossible: never = state;\n      return impossible;\n    }\n  }\n}",
    checks: [
      [['Wszystkie trzy warianty trafiają do właściwej gałęzi', 'All three variants select the correct branch'], 'describe({ status: "loading" }) === "Loading" && describe({ status: "success", payload: "Ada" }) === "Ada" && describe({ status: "error", message: "offline" }) === "offline"'],
    ],
  },
  'ts-4': {
    title: ['Zawęź unknown przed użyciem', 'Narrow unknown before using it'],
    instructions: ['Napisz ageOf(input: unknown): number | null. Przyjmij obiekt z liczbowym, skończonym age. Odrzuć null, brak pola i wartość tekstową.', 'Write ageOf(input: unknown): number | null. Accept an object with a finite numeric age. Reject null, missing fields and strings.'],
    mode: 'typescript',
    starter: "function ageOf(input: unknown): number | null {\n  return null;\n}",
    solution: "function ageOf(input: unknown): number | null {\n  if (typeof input !== 'object' || input === null || !('age' in input)) return null;\n  return typeof input.age === 'number' && Number.isFinite(input.age)\n    ? input.age\n    : null;\n}",
    checks: [
      [['Zawężenie działa na liczbie i odrzuca zły kształt', 'Narrowing accepts a number and rejects invalid shapes'], 'ageOf({ age: 18 }) === 18 && ageOf({ age: "18" }) === null && ageOf({}) === null && ageOf(null) === null'],
    ],
  },
  'ts-5': {
    title: ['Zweryfikuj dane z API mimo statusu 200', 'Validate API data even on HTTP 200'],
    instructions: ['Zaimplementuj parseCourse(input: unknown). Zwróć Course z id i title typu string oraz lessonsCount jako nieujemną liczbą całkowitą lub null przy błędzie.', 'Implement parseCourse(input: unknown). Return a Course with string id and title and a non-negative integer lessonsCount, or null for malformed input.'],
    mode: 'typescript',
    starter: "type Course = { id: string; title: string; lessonsCount: number };\nfunction parseCourse(input: unknown): Course | null {\n  return null;\n}",
    solution: "type Course = { id: string; title: string; lessonsCount: number };\nfunction parseCourse(input: unknown): Course | null {\n  if (typeof input !== 'object' || input === null) return null;\n  const data = input as Record<string, unknown>;\n  if (\n    typeof data.id !== 'string' ||\n    typeof data.title !== 'string' ||\n    typeof data.lessonsCount !== 'number' ||\n    !Number.isInteger(data.lessonsCount) ||\n    data.lessonsCount < 0\n  )\n    return null;\n  return { id: data.id, title: data.title, lessonsCount: data.lessonsCount };\n}",
    checks: [
      [['Sprawdza brakujące pole, wartość ujemną i poprawny obiekt', 'Checks missing fields, negative count and a valid object'], 'parseCourse({ id: "c1", title: "SQL", lessonsCount: 6 })?.lessonsCount === 6 && parseCourse({ id: "c1", title: "SQL" }) === null && parseCourse({ id: "c1", title: "SQL", lessonsCount: -1 }) === null'],
    ],
  },
  'ts-6': {
    title: ['Użyj keyof typeof do obsługi statusu', 'Use keyof typeof for status labels'],
    instructions: ['Zachowaj etykiety as const. Zwracaj wartość dla klucza ready albo pending. W lokalnym laboratorium sprawdź, że tsc --strict odrzuca nieznany klucz.', 'Keep the labels as const. Return the matching value for ready or pending. Use the local lab to verify that tsc --strict rejects an unknown key.'],
    mode: 'typescript',
    starter: "const labels = { ready: 'Ready', pending: 'Pending' } as const;\nfunction statusLabel(status: keyof typeof labels) {\n  return '';\n}",
    solution: "const labels = { ready: 'Ready', pending: 'Pending' } as const;\nfunction statusLabel(status: keyof typeof labels) {\n  return labels[status];\n}",
    checks: [
      [['Oba klucze zwracają odpowiednie etykiety', 'Both supported keys return their corresponding labels'], 'statusLabel("ready") === "Ready" && statusLabel("pending") === "Pending"'],
    ],
  },
  'react-4': {
    title: ['Wyrenderuj listę i pusty stan', 'Render a list and an empty state'],
    instructions: ['Zaimplementuj App. Po kliknięciu przycisku #toggle przełącz tablicę z Ada oraz Lin na pustą. Wyrenderuj element .task z kluczem id dla każdego elementu lub tekst Empty w #empty.', 'Implement App. Clicking #toggle switches the Ada/Lin array to empty. Render a .task with its id as key for each item, or the text Empty in #empty.'],
    mode: 'react-tsx',
    starter: "const tasks = [\n  { id: 1, title: 'Ada' },\n  { id: 2, title: 'Lin' },\n];\nfunction App() {\n  return <button id=\"toggle\">Toggle</button>;\n}",
    solution: "const tasks = [\n  { id: 1, title: 'Ada' },\n  { id: 2, title: 'Lin' },\n];\nfunction App() {\n  const [shown, setShown] = React.useState(true);\n  const visible = shown ? tasks : [];\n  return (\n    <section>\n      <button id=\"toggle\" onClick={() => setShown(!shown)}>\n        Toggle\n      </button>\n      {visible.length ? (\n        <ul>\n          {visible.map((task) => (\n            <li className=\"task\" key={task.id}>\n              {task.title}\n            </li>\n          ))}\n        </ul>\n      ) : (\n        <p id=\"empty\">Empty</p>\n      )}\n    </section>\n  );\n}",
    checks: [
      [['Lista zawiera obie nazwy, po kliknięciu powstaje pusty stan', 'Both items render and a click shows the empty state'], '(() => { const list = __document.querySelectorAll(".task"); if (Array.from(list).map(x => x.textContent).join(",") !== "Ada,Lin") return false; __document.getElementById("toggle").click(); return __document.querySelectorAll(".task").length === 0 && __document.getElementById("empty")?.textContent === "Empty"; })()'],
    ],
  },
  'react-5': {
    title: ['Waliduj pole kontrolowane', 'Validate a controlled input'],
    instructions: ['Podłącz pole #label do useState. Przycisk #save ma być wyłączony, dopóki tekst po trim() nie osiągnie 3 znaków.', 'Connect #label to useState. Keep #save disabled until the trimmed value reaches three characters.'],
    mode: 'react-tsx',
    starter: "function App() {\n  return (\n    <form>\n      <label htmlFor=\"label\">Title</label>\n      <input id=\"label\" />\n      <button id=\"save\" type=\"button\">\n        Save\n      </button>\n    </form>\n  );\n}",
    solution: "function App() {\n  const [title, setTitle] = React.useState('');\n  return (\n    <form>\n      <label htmlFor=\"label\">Title</label>\n      <input\n        id=\"label\"\n        value={title}\n        onInput={(e) => setTitle(e.currentTarget.value)}\n      />\n      <button id=\"save\" type=\"button\" disabled={title.trim().length < 3}>\n        Save\n      </button>\n    </form>\n  );\n}",
    checks: [
      [['Puste i krótkie dane blokują zapis, a poprawny tekst go odblokowuje', 'Empty or short input disables saving and valid text enables it'], '(() => { if (!__document.getElementById("save")?.disabled) return false; for (const [value, disabled] of [[" x ", true], [" SQL ", false]]) { const input = __document.getElementById("label"); input.value = value; const event = typeof Event === "function" ? new Event("input", { bubbles: true }) : { type: "input", currentTarget: input }; input.dispatchEvent(event); if (__document.getElementById("save")?.disabled !== disabled) return false; } return true; })()'],
    ],
  },
  'react-6': {
    title: ['Sprawdź opóźnienie i anulowanie debounce', 'Verify debounce scheduling and cancellation'],
    instructions: ['Uzupełnij debounce(send, clock, delay). Zwróć funkcję schedule(value) z metodą cancel(). Użyj clock.set(fn, delay) i clock.clear(id). Po szybkich zmianach wyślij tylko ostatnią wartość.', 'Complete debounce(send, clock, delay). Return a schedule(value) function with cancel(). Use clock.set(fn, delay) and clock.clear(id). Send only the last rapid change.'],
    starter: "function debounce(send, clock, delay) {\n  return Object.assign(() => {}, { cancel() {} });\n}",
    solution: "function debounce(send, clock, delay) {\n  let pending;\n  function cancel() {\n    if (pending !== undefined) clock.clear(pending);\n    pending = undefined;\n  }\n  function schedule(value) {\n    cancel();\n    pending = clock.set(() => {\n      pending = undefined;\n      send(value);\n    }, delay);\n  }\n  return Object.assign(schedule, { cancel });\n}",
    checks: [
      [['Trzy szybkie zmiany dają jedno wywołanie, cancel usuwa timer', 'Three rapid changes produce one call and cancel clears pending work'], '(() => { const queue = new Map(), sent = []; let id = 0; const clock = { set(fn, ms) { if (ms !== 300) throw Error("delay"); queue.set(++id, fn); return id; }, clear(id) { queue.delete(id); } }; const fn = debounce(x => sent.push(x), clock, 300); fn("a"); fn("ab"); fn("abc"); if (queue.size !== 1 || sent.length !== 0) return false; [...queue.values()].forEach(run => run()); queue.clear(); fn("later"); fn.cancel(); return sent.join() === "abc" && queue.size === 0; })()'],
    ],
  },
  'react-7': {
    title: ['Określ widok po zmianie adresu', 'Resolve the view after navigation'],
    instructions: ['W modelu routingu zaimplementuj resolveRoute(path, signedIn). Dla /courses/:id zwróć identyfikator kursu, dla /account bez sesji zwróć /login, a dla nieznanych tras "404". W laboratorium przenieś reguły do MemoryRouter.', 'In this routing model implement resolveRoute(path, signedIn). Return the course id for /courses/:id, /login for signed-out /account, and "404" for unknown routes. Transfer the cases to MemoryRouter in the local lab.'],
    starter: "function resolveRoute(path, signedIn) {\n  return '404';\n}",
    solution: "function resolveRoute(path, signedIn) {\n  const course = /^\\/courses\\/([^/]+)$/.exec(path);\n  if (course) return course[1];\n  if (path === '/account') return signedIn ? 'account' : '/login';\n  return '404';\n}",
    checks: [
      [['Obsługuje parametr, przekierowanie i 404', 'Handles a parameter, redirect and 404'], 'resolveRoute("/courses/sql", true) === "sql" && resolveRoute("/account", false) === "/login" && resolveRoute("/account", true) === "account" && resolveRoute("/missing", true) === "404"'],
    ],
  },
  "git-1": {
    title: ["Przygotuj pierwszy commit", "Prepare your first commit"],
    instructions: ["W pustym repozytorium masz plik README.md. W tablicy steps wpisz kolejno polecenia: pokaż status (git status, git status -s lub git status --short), dodaj tylko ten plik, utwórz commit o treści \"docs: add readme\", pokaż skrócony log. W laboratorium wykonaj kroki w tymczasowym repozytorium.", "In a fresh repo with README.md, enter commands in steps to show status (git status, git status -s, or git status --short), stage only that file, create a commit with the message \"docs: add readme\", and show the one-line log. Run them in a temporary repo in the linked lab."],
    starter: "const steps = [];",
    solution: "const steps = [\n  'git status',\n  'git add README.md',\n  'git commit -m \"docs: add readme\"',\n  'git log --oneline',\n];",
    checks: [[["Plan zawiera właściwe polecenia w odpowiedniej kolejności", "The plan has the required commands in order"], "Array.isArray(steps) && steps.length === 4 && [\"git status\", \"git status -s\", \"git status --short\"].includes(steps[0]?.trim()) && steps[1] === \"git add README.md\" && steps[2] === 'git commit -m \"docs: add readme\"' && steps[3] === \"git log --oneline\""]],
  },
  "git-2": {
    title: ["Zakończ rozwiązywanie konfliktu", "Finish resolving a merge conflict"],
    instructions: ["Po ręcznej naprawie konfliktu w app.js podaj polecenia: pokaż status, dodaj app.js, zakończ merge commitem \"fix: resolve conflict\" i pokaż status.", "After manually resolving app.js, list commands to check status, stage app.js, finish the merge with message \"fix: resolve conflict\", and check status."],
    starter: "const steps = [];",
    solution: "const steps = [\n  'git status',\n  'git add app.js',\n  'git commit -m \"fix: resolve conflict\"',\n  'git status',\n];",
    checks: [[["Plan zawiera właściwe polecenia w odpowiedniej kolejności", "The plan has the required commands in order"], "JSON.stringify(steps) === JSON.stringify([\"git status\", \"git add app.js\", \"git commit -m \\\"fix: resolve conflict\\\"\", \"git status\"])"]],
  },
  "git-3": {
    title: ["Sprawdź trzy wersje pliku", "Inspect the three versions of a file"],
    instructions: ["Wpisz polecenia wyświetlające różnice robocze, różnice indeksu, a potem przywracające config.txt z indeksu i ponownie pokazujące różnice robocze.", "Enter commands for worktree differences, index differences, restoring config.txt from the index, and showing worktree differences again."],
    starter: "const steps = [];",
    solution: "const steps = ['git diff', 'git diff --staged', 'git restore config.txt', 'git diff'];",
    checks: [[["Plan zawiera właściwe polecenia w odpowiedniej kolejności", "The plan has the required commands in order"], "JSON.stringify(steps) === JSON.stringify([\"git diff\", \"git diff --staged\", \"git restore config.txt\", \"git diff\"])"]],
  },
  "git-4": {
    title: ["Oceń zmiany pobrane ze zdalnego repo", "Inspect fetched changes"],
    instructions: ["Wpisz polecenia, które wyświetlą zdalne adresy, odświeżą origin bez zmiany gałęzi i pokażą commity dostępne w origin/main, których nie ma w HEAD.", "Enter the commands to show remote URLs, fetch origin without changing branches, and show commits in origin/main that are missing from HEAD."],
    starter: "const steps = [];",
    solution: "const steps = [\n  'git remote -v',\n  'git fetch origin',\n  'git log --oneline HEAD..origin/main',\n];",
    checks: [[["Plan zawiera właściwe polecenia w odpowiedniej kolejności", "The plan has the required commands in order"], "JSON.stringify(steps) === JSON.stringify([\"git remote -v\", \"git fetch origin\", \"git log --oneline HEAD..origin/main\"])"]],
  },
  "git-5": {
    title: ["Przejrzyj zmiany przed akceptacją", "Review changes before approving"],
    instructions: ["Dla gałęzi review przejrzyj różnicę względem main od wspólnego przodka, sprawdź autorstwo app.js i uruchom dostępne npm test.", "For branch review, inspect the diff from the merge base with main, check attribution in app.js, and run npm test."],
    starter: "const steps = [];",
    solution: "const steps = ['git diff main...review', 'git blame app.js', 'npm test'];",
    checks: [[["Plan zawiera właściwe polecenia w odpowiedniej kolejności", "The plan has the required commands in order"], "JSON.stringify(steps) === JSON.stringify([\"git diff main...review\", \"git blame app.js\", \"npm test\"])"]],
  },
  "git-6": {
    title: ["Zbuduj kontrolę wydania", "Build a release check"],
    instructions: ["Wpisz kolejno test, utworzenie tagu adnotowanego v1.2.0 z opisem \"Release 1.2.0\" i jego sprawdzenie. Wszystkie kroki wykonuj lokalnie.", "List the test command, creation of annotated tag v1.2.0 with message \"Release 1.2.0\", and inspection of that tag. Keep the exercise local."],
    starter: "const steps = [];",
    solution: "const steps = ['npm test', 'git tag -a v1.2.0 -m \"Release 1.2.0\"', 'git show v1.2.0'];",
    checks: [[["Plan zawiera właściwe polecenia w odpowiedniej kolejności", "The plan has the required commands in order"], "JSON.stringify(steps) === JSON.stringify([\"npm test\", \"git tag -a v1.2.0 -m \\\"Release 1.2.0\\\"\", \"git show v1.2.0\"])"]],
  },
  "fund-3": {
    title: ["Wybierz kontrolę formatowania", "Choose a formatting check"],
    instructions: ["Uzupełnij workflow poleceniami lub akcjami, które sformatują otwarty plik w edytorze, zapiszą go, a potem sprawdzą formatowanie pliku main.js za pomocą zainstalowanego Prettiera. W VS Code nazwy pierwszych dwóch akcji to Format Document i Save.", "Fill in workflow with the editor actions Format Document and Save, followed by the installed Prettier command to check main.js."],
    starter: "const workflow = [];",
    solution: "const workflow = ['Format Document', 'Save', 'npx prettier --check main.js'];",
    checks: [[["Formatowanie, zapis i oddzielna kontrola są w dobrej kolejności", "Formatting, saving and verification are in order"], "workflow.join(\"|\") === \"Format Document|Save|npx prettier --check main.js\""]],
  },
  "fund-6": {
    title: ["Ustal pierwszą przyczynę błędu", "Find the first cause of an error"],
    instructions: ["Uzupełnij firstError(lines). Zwróć pierwszą linię zaczynającą się od Error: lub null, jeśli nie ma błędu. Potem otwórz Console w prawdziwych DevTools, wywołaj przykładowy błąd i kliknij link do pliku.", "Complete firstError(lines). Return the first line beginning with Error:, or null. Then reproduce a sample error in browser DevTools and click its file link."],
    starter: "function firstError(lines) {\n  return null;\n}",
    solution: "function firstError(lines) {\n  return lines.find((line) => line.startsWith('Error:')) ?? null;\n}",
    checks: [[["Pierwszy błąd wygrywa, lista bez błędów daje null", "The first error wins and a clean log returns null"], "firstError([\"info\", \"Error: input.js:7\", \"Error: follow-up\"]) === \"Error: input.js:7\" && firstError([\"OK\"]) === null"]],
  },
  "node-4": {
    title: ["Przetwarzaj porcje bez gubienia danych", "Process chunks without losing bytes"],
    instructions: ["Uzupełnij streamSize(chunks). Przetwarzaj iterable po jednej porcji i zwróć sumę jej byteLength. W lokalnym laboratorium użyj pipeline na prawdziwym strumieniu.", "Complete streamSize(chunks). Process the iterable one chunk at a time and return the sum of its byteLength values. Use pipeline on a real stream in the local lab."],
    starter: "function streamSize(chunks) {\n  return 0;\n}",
    solution: "function streamSize(chunks) {\n  let total = 0;\n  for (const chunk of chunks) total += chunk.byteLength;\n  return total;\n}",
    checks: [[["Sumuje porcje bez kopiowania ich do jednego bufora", "Adds chunk sizes without concatenating buffers"], "streamSize([new Uint8Array(2), new Uint8Array(30)]) === 32 && streamSize([]) === 0"]],
  },
  "node-5": {
    title: ["Paginuj, filtruj i sortuj kursy", "Paginate, filter and sort courses"],
    instructions: ["Zaimplementuj listCourses(courses, query). page i limit to dodatnie liczby całkowite, limit maksymalnie 50. Odrzuć złe dane zwracając {status:400}. Filtruj po category, sortuj wg id rosnąco i zwróć {status:200,data,total} z total przed podziałem.", "Implement listCourses(courses, query). Require positive integer page and limit, max 50. Return {status:400} for invalid input. Filter by category, sort by ascending id and return {status:200,data,total}, where total is the filtered size."],
    starter: "function listCourses(courses, query) {\n  return { status: 400 };\n}",
    solution: "function listCourses(courses, { page, limit, category }) {\n  if (\n    !Number.isInteger(page) ||\n    page < 1 ||\n    !Number.isInteger(limit) ||\n    limit < 1 ||\n    limit > 50\n  )\n    return { status: 400 };\n  const sorted = courses\n    .filter((c) => !category || c.category === category)\n    .sort((a, b) => a.id - b.id);\n  return {\n    status: 200,\n    data: sorted.slice((page - 1) * limit, page * limit),\n    total: sorted.length,\n  };\n}",
    checks: [[["Druga strona i nieprawidłowe parametry zachowują się zgodnie z kontraktem", "Page two and invalid inputs follow the API contract"], "(() => { const courses = [{id:8,category:\"Web\"},{id:1,category:\"Web\"},{id:6,category:\"DB\"},{id:2,category:\"Web\"}]; const page = listCourses(courses,{page:2,limit:1,category:\"Web\"}); return page.status===200 && page.total===3 && page.data[0]?.id===2 && listCourses(courses,{page:1,limit:51}).status===400 && listCourses(courses,{page:0,limit:1}).status===400; })()"]],
  },
  "node-6": {
    title: ["Rozdziel liveness i readiness", "Separate liveness from readiness"],
    instructions: ["Uzupełnij status(accepting, databaseReady). Działający proces zwraca live: 200. ready to 200 tylko jeśli aplikacja przyjmuje ruch i baza działa, w innym razie 503.", "Complete status(accepting, databaseReady). A running process returns live: 200. Return ready: 200 only while accepting requests and the database is ready, otherwise 503."],
    starter: "function status(accepting, databaseReady) {\n  return { live: 200, ready: 200 };\n}",
    solution: "function status(accepting, databaseReady) {\n  return { live: 200, ready: accepting && databaseReady ? 200 : 503 };\n}",
    checks: [[["Całkowita gotowość, awaria bazy i wygaszanie mają odrębne wyniki", "Healthy, database unavailable and draining states have distinct results"], "status(true,true).ready === 200 && status(true,false).ready === 503 && status(false,true).ready === 503 && status(false,false).live === 200"]],
  },
  "sec-1": {
    title: ["Zweryfikuj hasło przez dostarczoną funkcję", "Verify password using the supplied function"],
    instructions: ["Zaimplementuj canSignIn(user, password, verify). Wywołaj verify z hasłem wejściowym i zapisanym hashem. Dla braku użytkownika lub odmowy zwróć false. Nie implementuj własnego haszowania.", "Implement canSignIn(user, password, verify). Call verify with the submitted password and stored hash. Return false for a missing user or a rejection. Use the supplied verifier."],
    starter: "async function canSignIn(user, password, verify) {\n  return false;\n}",
    solution: "async function canSignIn(user, password, verify) {\n  if (!user || !user.passwordHash) return false;\n  try {\n    return await verify(password, user.passwordHash);\n  } catch {\n    return false;\n  }\n}",
    checks: [[["Weryfikacja przyjmuje poprawne dane i odrzuca zły przypadek", "Verification accepts valid input and rejects invalid input"], "(async () => { const user = {passwordHash:\"fixture\"}; const verify = async (value, hash) => value === \"correct\" && hash === \"fixture\"; return await canSignIn(user,\"correct\",verify) === true && await canSignIn(user,\"wrong\",verify) === false && await canSignIn(null,\"correct\",verify) === false; })()"]],
  },
  "sec-2": {
    title: ["Podaj dane do zapytania jako parametry", "Pass values as query parameters"],
    instructions: ["Uzupełnij findByEmail(db, email). Wywołaj db.query(text, params) dla szablonu SELECT id FROM users WHERE email = $1 i tablicy [email].", "Complete findByEmail(db, email). Call db.query(text, params) with SELECT id FROM users WHERE email = $1 and [email]."],
    starter: "function findByEmail(db, email) {}",
    solution: "function findByEmail(db, email) {\n  return db.query('SELECT id FROM users WHERE email = $1', [email]);\n}",
    checks: [[["Adres z apostrofem nadal trafia do osobnego parametru", "An apostrophe in the address remains a separate bound value"], "(() => { const db = {query: (text, args) => ({text,args})}; const out = findByEmail(db,\"o\\u0027connor@example.test\"); return out?.text === \"SELECT id FROM users WHERE email = $1\" && out.args[0] === \"o\\u0027connor@example.test\"; })()"]],
  },
  "sec-3": {
    title: ["Sprawdź rolę i właściciela zasobu", "Check role and resource ownership"],
    instructions: ["Uzupełnij canRead(actor, record). Brak aktora daje 401, inny właściciel daje 403. Właściciel lub ADMIN otrzymują 200. Brak rekordu dla zalogowanego daje 404.", "Complete canRead(actor, record). Missing actor returns 401, different owner 403, owner or ADMIN 200, and a missing record for an authenticated actor 404."],
    starter: "function canRead(actor, record) {\n  return 200;\n}",
    solution: "function canRead(actor, record) {\n  if (!actor) return 401;\n  if (!record) return 404;\n  return actor.role === 'ADMIN' || actor.id === record.ownerId ? 200 : 403;\n}",
    checks: [[["Rozróżnia brak sesji, cudzy zasób, właściciela i administratora", "Distinguishes missing sessions, other owners, owners and administrators"], "(() => { const record = {ownerId:1}; return canRead(null,record)===401 && canRead({id:2},record)===403 && canRead({id:1},record)===200 && canRead({id:2,role:\"ADMIN\"},record)===200 && canRead({id:1},null)===404; })()"]],
  },
  "sec-4": {
    title: ["Oceń sygnały formularza po stronie serwera", "Check abuse indicators on the server"],
    instructions: ["W symulacji uzupełnij shouldReview(data): pełny honeypot, ukończenie poniżej 350 ms lub co najmniej 6 prób wymagają dodatkowej weryfikacji. Przypadek bez tych sygnałów zwraca false.", "In this simulation, implement shouldReview(data): a filled honeypot, completion under 350 ms or at least six recent attempts requires additional verification. Return false otherwise."],
    starter: "function shouldReview(data) {\n  return false;\n}",
    solution: "function shouldReview({ trap, elapsed, recentAttempts }) {\n  return Boolean(trap.trim()) || elapsed < 350 || recentAttempts >= 6;\n}",
    checks: [[["Rozpoznaje każdy sygnał osobno", "Recognises each indicator independently"], "shouldReview({trap:\"filled\",elapsed:1000,recentAttempts:1}) && shouldReview({trap:\"\",elapsed:120,recentAttempts:1}) && shouldReview({trap:\"\",elapsed:1000,recentAttempts:6}) && !shouldReview({trap:\" \",elapsed:1000,recentAttempts:1})"]],
  },
  "fullstack-4": {
    title: ["Ponów żądanie po jednym odświeżeniu sesji", "Retry after one shared session refresh"],
    instructions: ["Zaimplementuj createClient(request, refresh). Zwróć funkcję wysyłającą request(path). Po 401 wywołaj refresh i ponów tylko raz. Równoległe żądania mają współdzielić odświeżenie. Nie ponawiaj po nieudanym refresh.", "Implement createClient(request, refresh). Return a function that sends request(path). On 401 refresh and retry once. Concurrent requests share a refresh. Skip the retry if refreshing fails."],
    starter: "function createClient(request, refresh) {\n  return request;\n}",
    solution: "function createClient(request, refresh) {\n  let pending;\n  return async (path) => {\n    const first = await request(path);\n    if (first.status !== 401) return first;\n    if (!pending)\n      pending = Promise.resolve()\n        .then(refresh)\n        .finally(() => {\n          pending = undefined;\n        });\n    await pending;\n    return request(path);\n  };\n}",
    checks: [[["Współdzieli odświeżenie, a porażka kończy próbę", "Shares refresh and stops immediately if refresh fails"], "(async () => { let calls=0, refreshes=0; const client=createClient(async () => ({status:++calls<=2 ? 401:200}),async()=>{ refreshes++; }); const ok=await Promise.all([client(\"/a\"),client(\"/b\")]); let tries=0; const broken=createClient(async()=>{tries++;return {status:401};},async()=>{throw new Error(\"expired\");}); const failed=await Promise.allSettled([broken(\"/a\")]); const still=createClient(async()=>({status:401}),async()=>{}); return ok.every(r=>r.status===200) && refreshes===1 && calls===4 && tries===1 && failed[0].status===\"rejected\" && (await still(\"/last\")).status===401; })()"]],
  },
  "test-1": {
    title: ["Napisz asercje dla granic i rabatu", "Assert boundaries and discounts"],
    instructions: ["Uzupełnij verify(discount, assertEqual). Sprawdź discount(0, 10) === 0, discount(100, 25) === 75 i discount(59, 0) === 59. Laboratorium pokazuje uruchomienie przez node --test.", "Complete verify(discount, assertEqual). Assert discount(0, 10) is 0, discount(100, 25) is 75 and discount(59, 0) is 59. The lab runs the test with node --test."],
    starter: "function verify(discount, assertEqual) {}",
    solution: "function verify(discount, assertEqual) {\n  assertEqual(discount(0, 10), 0);\n  assertEqual(discount(100, 25), 75);\n  assertEqual(discount(59, 0), 59);\n}",
    checks: [[["Poprawna funkcja przechodzi i test wykrywa błąd rabatu", "Correct logic passes and the test detects a discount bug"], "(() => { const calc=(price,pct)=>price-price*pct/100; let n=0; const eq=(actual,expected)=>{if(actual!==expected)throw Error(\"failed\");n++;}; verify(calc,eq); let failure=false;try{verify((price)=>price,eq);}catch{failure=true;}return n>=3&&failure; })()"]],
  },
  "test-2": {
    title: ["Sprawdź komponent przez rolę i nazwę", "Test a component by role and name"],
    instructions: ["Uzupełnij checkSave(screen, click). Znajdź przycisk o roli button z nazwą Save, kliknij go i zwróć tekst elementu roli status. W laboratorium wykonaj analogiczny test w React Testing Library.", "Complete checkSave(screen, click). Find the button named Save by role, click it and return the status role text. Build the equivalent test with React Testing Library in the lab."],
    starter: "function checkSave(screen, click) {\n  return '';\n}",
    solution: "function checkSave(screen, click) {\n  const button = screen.getByRole('button', { name: 'Save' });\n  click(button);\n  return screen.getByRole('status').textContent;\n}",
    checks: [[["Test wybiera element po semantycznej roli i potwierdza wynik po kliknięciu", "The test uses the accessible role and checks the result after clicking"], "(() => { const button={}, status={textContent:\"Not saved\"}; const screen={getByRole(role, options){ if(role===\"button\"&&options?.name===\"Save\")return button;if(role===\"status\")return status;throw Error(\"role\");}}; return checkSave(screen, el=>{if(el===button)status.textContent=\"Saved\";})===\"Saved\"; })()"]],
  },
  "test-4": {
    title: ["Sprawdź odpowiedź i skutek zapisu", "Assert the response and persistence"],
    instructions: ["Uzupełnij verifyCreate(api). Wyślij próbę jako student, sprawdź 403 i brak zapisów. Potem wyślij jako admin, sprawdź 201 i nowy rekord. Metody: api.create(role, title), api.list().", "Complete verifyCreate(api). Submit as student, check 403 and no records. Submit as admin, check 201 and a saved record. Use api.create(role, title) and api.list()."],
    starter: "function verifyCreate(api) {\n  return false;\n}",
    solution: "function verifyCreate(api) {\n  if (api.create('student', 'SQL').status !== 403 || api.list().length !== 0)\n    return false;\n  return (\n    api.create('admin', 'SQL').status === 201 &&\n    api.list().some((item) => item.title === 'SQL')\n  );\n}",
    checks: [[["Test wykrywa brak zapisu mimo statusu 201", "Detects a missing write despite HTTP 201"], "(() => { function api(omitWrite){const data=[];return {create(role,title){if(role!==\"admin\")return {status:403};if(!omitWrite)data.push({title});return {status:201};},list(){return data;}};}return verifyCreate(api(false))===true&&verifyCreate(api(true))===false; })()"]],
  },
  "test-3": {
    title: ["Zaplanuj sprawdzalną ścieżkę E2E", "Make an E2E journey verifiable"],
    instructions: ["Uzupełnij checkout(page). Wywołaj kolejno goto(\"/courses\"), select(\"SQL\"), confirm() i sprawdź text(\"status\") === \"Enrolled\". W lokalnym laboratorium wykonaj ścieżkę za pomocą Playwright.", "Complete checkout(page). Call goto(\"/courses\"), select(\"SQL\"), confirm(), and assert text(\"status\") === \"Enrolled\". Run the equivalent journey with Playwright in the local lab."],
    starter: "async function checkout(page) {\n  return false;\n}",
    solution: "async function checkout(page) {\n  await page.goto('/courses');\n  await page.select('SQL');\n  await page.confirm();\n  return (await page.text('status')) === 'Enrolled';\n}",
    checks: [[["Scenariusz przechodzi wyłącznie po potwierdzonym zapisie", "The journey passes only after enrollment is confirmed"], "(async () => { function page(result){const steps=[];return {async goto(path){steps.push(path);},async select(course){steps.push(course);},async confirm(){steps.push(\"ok\");},async text(role){return role===\"status\"&&steps.join()===\"/courses,SQL,ok\"?result:\"Error\";}};}return await checkout(page(\"Enrolled\"))===true&&await checkout(page(\"Failed\"))===false; })()"]],
  },
  "devops-1": {
    title: ["Zablokuj publikację po nieudanym sprawdzeniu", "Block publication when checks fail"],
    instructions: ["Uzupełnij canPublish(ci). Wymagaj powodzenia testów, zbudowanego obrazu z niepustym tagiem i statusu healthcheck 200. Potem odtwórz przepływ z kontenerem w lokalnym laboratorium.", "Complete canPublish(ci). Require successful tests, a built image with a nonempty tag and healthcheck 200. Reproduce the flow with a container in the local lab."],
    starter: "function canPublish(ci) {\n  return true;\n}",
    solution: "function canPublish({ tests, tag, health }) {\n  return tests === 'passed' && Boolean(tag.trim()) && health === 200;\n}",
    checks: [[["Błąd testów, brak obrazu i awaria healthcheck blokują wydanie", "Failed tests, missing image and failed probe all block release"], "canPublish({tests:\"passed\",tag:\"v1\",health:200}) && !canPublish({tests:\"failed\",tag:\"v1\",health:200}) && !canPublish({tests:\"passed\",tag:\"\",health:200}) && !canPublish({tests:\"passed\",tag:\"v1\",health:503})"]],
  },
  "devops-2": {
    title: ["Oddziel adres publiczny od portu aplikacji", "Separate the public address from the app port"],
    instructions: ["Uzupełnij upstream(path, host). Dla academy.test przekieruj /api/ do loopback :3000, a ścieżki statyczne zwróć jako \"static\". Nieznana domena daje null. W laboratorium przełóż regułę na Nginx.", "Complete upstream(path, host). For academy.test, map /api/ to the loopback port 3000 and static paths to \"static\". Return null for an unknown host. Transfer the rule to Nginx in the lab."],
    starter: "function upstream(path, host) {\n  return 'static';\n}",
    solution: "function upstream(path, host) {\n  if (host !== 'academy.test') return null;\n  return path.startsWith('/api/') ? 'http://127.0.0.1:3000' : 'static';\n}",
    checks: [[["Warstwa publiczna kieruje tylko właściwy ruch do prywatnego portu", "The public layer sends only the intended traffic to the private port"], "upstream(\"/api/health\",\"academy.test\")===\"http://127.0.0.1:3000\" && upstream(\"/style.css\",\"academy.test\")===\"static\" && upstream(\"/api/health\",\"unknown.test\")===null"]],
  },
  "devops-3": {
    title: ["Sprawdź ten sam zrzut i izolowany cel", "Verify the same dump and an isolated target"],
    instructions: ["Uzupełnij canRestore(dump, restoreFile, sourceDb, targetDb). Wymagaj identycznej nazwy pliku i odrębnej, niepustej docelowej bazy. W praktyce uruchom kontrolę spójności na odtworzonej kopii.", "Complete canRestore(dump, restoreFile, sourceDb, targetDb). Require the same file name and a nonempty target database distinct from the source. Run integrity checks on the restored copy in the lab."],
    starter: "function canRestore(dump, restoreFile, sourceDb, targetDb) {\n  return true;\n}",
    solution: "function canRestore(dump, restoreFile, sourceDb, targetDb) {\n  return Boolean(dump && dump === restoreFile && targetDb && targetDb !== sourceDb);\n}",
    checks: [[["Inny plik lub ta sama baza blokują próbę", "A mismatched dump or the same database blocks the drill"], "canRestore(\"today.dump\",\"today.dump\",\"db\",\"drill\") && !canRestore(\"today.dump\",\"old.dump\",\"db\",\"drill\") && !canRestore(\"today.dump\",\"today.dump\",\"db\",\"db\")"]],
  },
  "next-1": {
    title: ["Zweryfikuj dane i rolę przed zapisem", "Validate input and role before writing"],
    instructions: ["Zamodeluj decyzję Server Action w createLesson(user, input, save). Tylko INSTRUCTOR może zapisać. Przyjmij tytuł po trim() o długości od 3 do 120, zwróć true i wywołaj save(title). W pozostałych przypadkach zwróć false bez zapisu.", "Model the Server Action decision in createLesson(user, input, save). Only an INSTRUCTOR may save. Accept a trimmed title between 3 and 120 characters, call save(title) and return true. Otherwise return false without writing."],
    starter: "function createLesson(user, input, save) {\n  return false;\n}",
    solution: "function createLesson(user, input, save) {\n  if (user?.role !== 'INSTRUCTOR' || typeof input !== 'string') return false;\n  const title = input.trim();\n  if (title.length < 3 || title.length > 120) return false;\n  save(title);\n  return true;\n}",
    checks: [[["Brak uprawnienia lub zły tytuł nie wykonują zapisu", "Invalid permission or title does not write anything"], "(() => { const entries=[];const save=v=>entries.push(v);return !createLesson({role:\"STUDENT\"},\"SQL\",save)&&!createLesson({role:\"INSTRUCTOR\"},\" x \",save)&&createLesson({role:\"INSTRUCTOR\"},\" SQL \",save)&&entries.join()===\"SQL\"; })()"]],
  },
  "next-2": {
    title: ["Zarządzaj odnowieniem połączenia i subskrypcji", "Manage reconnection and listener cleanup"],
    instructions: ["Uzupełnij reconnect(current, open). Zamknij poprzednie połączenie przez close() dokładnie raz, jeśli istnieje. Otwórz i zwróć nowe. W praktyce zreprodukuj ponowne połączenie w dwóch kartach.", "Complete reconnect(current, open). Close a previous connection once if present, open a new connection and return it. Reproduce a reconnect in two tabs in the linked practical work."],
    starter: "function reconnect(current, open) {\n  return null;\n}",
    solution: "function reconnect(current, open) {\n  current?.close();\n  return open();\n}",
    checks: [[["Stare połączenie zamyka się przed otwarciem nowego", "Closes the previous connection before opening another"], "(() => { const events=[];const next={};const value=reconnect({close(){events.push(\"close\");}},()=>{events.push(\"open\");return next;});return events.join()===\"close,open\"&&value===next&&reconnect(null,()=>next)===next; })()"]],
  },
  "next-3": {
    title: ["Sprawdź trafienie, chybienie i TTL", "Check cache hits, misses and TTL"],
    instructions: ["Napisz makeCache(load, now, ttl). Zwróć funkcję get(key), która wczytuje dane przy braku lub wygaśnięciu wpisu, a przed TTL zwraca zapamiętaną wartość. W praktyce mierz czas realnego Redis i wynik Lighthouse osobno.", "Write makeCache(load, now, ttl). Return get(key), which loads on misses or expiration and reuses a stored value before TTL. Measure real Redis latency and Lighthouse results separately in the lab."],
    starter: "function makeCache(load, now, ttl) {\n  return load;\n}",
    solution: "function makeCache(load, now, ttl) {\n  const items = new Map();\n  return (key) => {\n    const time = now();\n    const item = items.get(key);\n    if (item && time < item.until) return item.value;\n    const value = load(key);\n    items.set(key, { value, until: time + ttl });\n    return value;\n  };\n}",
    checks: [[["Przed TTL jest hit, na granicy TTL pojawia się nowe pobranie", "Reuses hits before TTL and reloads at the boundary"], "(() => { let ms=0,n=0;const get=makeCache(k=>k+(++n),()=>ms,10); const first=get(\"x\");ms=9;const hit=get(\"x\");ms=10;return first===\"x1\"&&hit===\"x1\"&&get(\"x\")===\"x2\"&&get(\"y\")===\"y3\"; })()"]],
  },
  "career-1": {
    title: ["Sprawdź, czy inna osoba uruchomi Twoje portfolio", "Check whether others can run your portfolio"],
    instructions: ["Zapisz w checklist wymagane dowody: repo, live, setup, test i tradeoff. W zadaniu końcowym zastąp listę własnymi odnośnikami i sprawdź README na drugim urządzeniu.", "Enter the required evidence in checklist: repo, live, setup, test and tradeoff. In the final task, supply your own links and verify the README on another device."],
    starter: "const checklist = [];",
    solution: "const checklist = ['repo', 'live', 'setup', 'test', 'tradeoff'];",
    checks: [[["Lista obejmuje kod, wdrożenie, uruchomienie, test i decyzję", "Includes source, deployment, setup, tests and a tradeoff"], "[\"repo\",\"live\",\"setup\",\"test\",\"tradeoff\"].every(item=>checklist.includes(item))"]],
  },
  "career-2": {
    title: ["Sprawdź rozwiązanie zadania rekrutacyjnego", "Verify an interview solution"],
    instructions: ["Napisz countByTag(items). Zwróć obiekt ze zliczeniem tags dla tablicy rekordów z polem tag i obsłuż pustą tablicę. Wyjaśnij czas i pamięć w zadaniu praktycznym.", "Write countByTag(items). Return an object with counts grouped by each record’s tag and handle an empty array. Explain time and space use in the practical task."],
    starter: "function countByTag(items) {\n  return {};\n}",
    solution: "function countByTag(items) {\n  const counts = Object.create(null);\n  for (const { tag } of items) counts[tag] = (counts[tag] ?? 0) + 1;\n  return counts;\n}",
    checks: [[["Wielokrotne wystąpienia i pusty przypadek mają poprawne wyniki", "Repeated items and empty input have correct results"], "(() => {const result=countByTag([{tag:\"SQL\"},{tag:\"CSS\"},{tag:\"SQL\"}]);return result.SQL===2&&result.CSS===1&&Object.keys(countByTag([])).length===0;})()"]],
  },
  "career-3": {
    title: ["Oddaj zadanie z weryfikowalnym kryterium", "Hand off work with verifiable acceptance criteria"],
    instructions: ["Uzupełnij ready(ticket). Zadanie może być oznaczone jako gotowe po opisaniu wyniku, zielonym teście i przeglądzie przez inną osobę.", "Complete ready(ticket). A task can be marked ready after its outcome is documented, tests pass, and another person reviews it."],
    starter: "function ready(ticket) {\n  return false;\n}",
    solution: "function ready(ticket) {\n  return (\n    Boolean(ticket.outcome.trim()) &&\n    ticket.tests === 'passed' &&\n    ticket.review === 'approved'\n  );\n}",
    checks: [[["Brak opisu albo przeglądu blokuje przekazanie", "Missing notes or review blocks the handoff"], "ready({outcome:\"One new course\",tests:\"passed\",review:\"approved\"}) && !ready({outcome:\"\",tests:\"passed\",review:\"approved\"}) && !ready({outcome:\"One new course\",tests:\"passed\",review:\"pending\"})"]],
  },
};

export function getLessonPractice(id: string, exercise: InteractiveExercise, language: 'pl' | 'en'): InteractiveExercise | undefined {
  const sql = getSqlPractice(id, exercise, language);
  if (sql) return sql;
  const item = Object.hasOwn(practice, id) ? practice[id] : undefined;
  if (!item) return;
  const index = language === 'en' ? 1 : 0;
  const instructions = item.instructions[index];
  const html = item.mode === 'react-tsx' ? '<div id="root"></div>' : '';
  const rules: ExerciseRule[] = item.checks.map(([description, target], indexOfCheck) => ({
    id: 'scenario-' + (indexOfCheck + 1),
    description: description[index],
    ruleType: item.mode === 'react-tsx' ? 'react_render_assert' : 'js_runtime_assert',
    target,
  }));
  if (item.mode === 'typescript') rules.unshift({
    id: 'typescript-diagnostics',
    description: index === 0 ? 'Kod TypeScript przechodzi sprawdzanie typów warsztatu' : 'TypeScript code passes the workshop type checks',
    ruleType: 'ts_typecheck_pass',
    target: 'strict',
    param: id === 'ts-3' ? 'exhaustive-state' : undefined,
  });
  return {
    ...exercise,
    runtimeMode: item.mode ?? 'web',
    title: item.title[index],
    instructions,
    task: instructions,
    hints: item.checks.map(([description]) => description[index]),
    starterCode: { html, css: '', js: item.starter },
    solutionCode: { html, css: '', js: item.solution },
    rules,
  };
}
