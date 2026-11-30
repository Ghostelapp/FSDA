import type { InteractiveExercise } from '../types';
import type { AppLanguage } from '../utils/i18n';

export interface ModuleExamDefinition {
  moduleId: number;
  xpReward: number;
  estimatedMinutes: number;
  pl: InteractiveExercise;
  en: InteractiveExercise;
}

export const MODULE_EXAMS: ModuleExamDefinition[] = [
  {
    moduleId: 1,
    xpReward: 150,
    estimatedMinutes: 10,
    pl: {
      id: 'exam-mod-1',
      title: 'Egzamin Modułu 01: HTTP i Konfiguracja Środowiska (.env)',
      instructions:
        'Zadanie samodzielne bez gotowego szkieletu. Napisz od zera dwie funkcje w app.js: classifyHttpStatus(code) oraz parseEnvLine(line).',
      task: 'Napisz od zera: 1) classifyHttpStatus(code) zwracającą "success" dla 200-299, "client-error" dla 400-499, "server-error" dla 500-599 i "other" w pozostałych przypadkach; 2) parseEnvLine(line) parsującą "PORT=3000" do { key: "PORT", value: "3000" } (ignorującą komentarze "#" i zwracającą null dla niepoprawnych linii).',
      difficulty: 'advanced',
      runtimeMode: 'web',
      examMode: true,
      starterCode: { html: '', css: '', js: '' },
      solutionCode: {
        html: '',
        css: '',
        js: `function classifyHttpStatus(code) {
  if (code >= 200 && code < 300) return 'success';
  if (code >= 400 && code < 500) return 'client-error';
  if (code >= 500 && code < 600) return 'server-error';
  return 'other';
}

function parseEnvLine(line) {
  if (typeof line !== 'string') return null;
  const trimmed = line.trim();
  if (!trimmed || trimmed.startsWith('#')) return null;
  const idx = trimmed.indexOf('=');
  if (idx <= 0) return null;
  return {
    key: trimmed.slice(0, idx).trim(),
    value: trimmed.slice(idx + 1).trim(),
  };
}`,
      },
      hints: [],
      rules: [
        {
          id: 'ex1-r1',
          description: 'classifyHttpStatus poprawnie klasyfikuje kody 200, 201, 404, 503 i 100',
          ruleType: 'js_runtime_assert',
          target:
            'typeof classifyHttpStatus === "function" && classifyHttpStatus(200) === "success" && classifyHttpStatus(201) === "success" && classifyHttpStatus(404) === "client-error" && classifyHttpStatus(503) === "server-error" && classifyHttpStatus(100) === "other"',
        },
        {
          id: 'ex1-r2',
          description: 'parseEnvLine parsuje pary KEY=VALUE (także ze znakiem "=" w wartości)',
          ruleType: 'js_runtime_assert',
          target:
            'typeof parseEnvLine === "function" && (() => { const a = parseEnvLine("PORT=3000"); const b = parseEnvLine("DB_URL=postgres://u:p@h/db?ssl=true"); return a && a.key === "PORT" && a.value === "3000" && b && b.key === "DB_URL" && b.value === "postgres://u:p@h/db?ssl=true"; })()',
        },
        {
          id: 'ex1-r3',
          description: 'parseEnvLine zwraca null dla komentarzy (#...) i pustych/błędnych linii',
          ruleType: 'js_runtime_assert',
          target:
            'parseEnvLine("# comment") === null && parseEnvLine("   ") === null && parseEnvLine("INVALID_LINE") === null',
        },
      ],
    },
    en: {
      id: 'exam-mod-1',
      title: 'Module 01 Final Exam: HTTP Status & .env Parser',
      instructions:
        'Independent exam with zero starter code. Implement two functions from scratch in app.js: classifyHttpStatus(code) and parseEnvLine(line).',
      task: 'Write from scratch: 1) classifyHttpStatus(code) returning "success" for 200-299, "client-error" for 400-499, "server-error" for 500-599, and "other" otherwise; 2) parseEnvLine(line) parsing "PORT=3000" into { key: "PORT", value: "3000" } (returning null for "#" comments or invalid lines).',
      difficulty: 'advanced',
      runtimeMode: 'web',
      examMode: true,
      starterCode: { html: '', css: '', js: '' },
      solutionCode: {
        html: '',
        css: '',
        js: `function classifyHttpStatus(code) {
  if (code >= 200 && code < 300) return 'success';
  if (code >= 400 && code < 500) return 'client-error';
  if (code >= 500 && code < 600) return 'server-error';
  return 'other';
}

function parseEnvLine(line) {
  if (typeof line !== 'string') return null;
  const trimmed = line.trim();
  if (!trimmed || trimmed.startsWith('#')) return null;
  const idx = trimmed.indexOf('=');
  if (idx <= 0) return null;
  return {
    key: trimmed.slice(0, idx).trim(),
    value: trimmed.slice(idx + 1).trim(),
  };
}`,
      },
      hints: [],
      rules: [
        {
          id: 'ex1-r1',
          description: 'classifyHttpStatus correctly classifies 200, 201, 404, 503, and 100',
          ruleType: 'js_runtime_assert',
          target:
            'typeof classifyHttpStatus === "function" && classifyHttpStatus(200) === "success" && classifyHttpStatus(201) === "success" && classifyHttpStatus(404) === "client-error" && classifyHttpStatus(503) === "server-error" && classifyHttpStatus(100) === "other"',
        },
        {
          id: 'ex1-r2',
          description: 'parseEnvLine parses KEY=VALUE pairs (including "=" inside values)',
          ruleType: 'js_runtime_assert',
          target:
            'typeof parseEnvLine === "function" && (() => { const a = parseEnvLine("PORT=3000"); const b = parseEnvLine("DB_URL=postgres://u:p@h/db?ssl=true"); return a && a.key === "PORT" && a.value === "3000" && b && b.key === "DB_URL" && b.value === "postgres://u:p@h/db?ssl=true"; })()',
        },
        {
          id: 'ex1-r3',
          description: 'parseEnvLine returns null for comments (#...) and invalid lines',
          ruleType: 'js_runtime_assert',
          target:
            'parseEnvLine("# comment") === null && parseEnvLine("   ") === null && parseEnvLine("INVALID_LINE") === null',
        },
      ],
    },
  },
  {
    moduleId: 2,
    xpReward: 150,
    estimatedMinutes: 12,
    pl: {
      id: 'exam-mod-2',
      title: 'Egzamin Modułu 02: Semantyczna i Dostępna Strona HTML5 od Zera',
      instructions:
        'Zbuduj od całkowicie pustego pliku index.html kompletną, semantyczną stronę wizytówkę zgodną z WCAG.',
      task: 'Napisz od zera HTML zawierający: <header> z <nav>, <main> z nagłówkiem <h1>, obrazek <img alt="...">, dostępny formularz <form> z <label for="...">, <input type="email" required> i <button type="submit">, oraz <footer>.',
      difficulty: 'advanced',
      runtimeMode: 'web',
      examMode: true,
      starterCode: { html: '', css: '', js: '' },
      solutionCode: {
        html: `<header>
  <nav aria-label="Primary navigation">
    <a href="#about">O mnie</a>
    <a href="#contact">Kontakt</a>
  </nav>
</header>
<main>
  <section id="about">
    <h1>Full Stack Developer</h1>
    <img src="avatar.jpg" alt="Portret programisty" loading="lazy" />
  </section>
  <section id="contact">
    <form>
      <label for="emailInput">Adres e-mail</label>
      <input id="emailInput" type="email" required />
      <button type="submit">Wyślij</button>
    </form>
  </section>
</main>
<footer>
  <p>2026 Portfolio</p>
</footer>`,
        css: '',
        js: '',
      },
      hints: [],
      rules: [
        { id: 'ex2-r1', description: 'Struktura semantyczna: <header> oraz <nav>', ruleType: 'html_tag_exists', target: 'nav' },
        { id: 'ex2-r2', description: 'Główna treść <main> z nagłówkiem <h1>', ruleType: 'html_tag_exists', target: 'main' },
        { id: 'ex2-r3', description: 'Dostępny obrazek z atrybutem alt', ruleType: 'html_attr_exists', target: 'alt' },
        { id: 'ex2-r4', description: 'Formularz z powiązanym <label for="..."> i polem type="email"', ruleType: 'html_attr_exists', target: 'type', param: 'email' },
        { id: 'ex2-r5', description: 'Stopka dokumentu <footer>', ruleType: 'html_tag_exists', target: 'footer' },
      ],
    },
    en: {
      id: 'exam-mod-2',
      title: 'Module 02 Final Exam: Accessible Semantic HTML5 Page from Scratch',
      instructions:
        'Build a complete, WCAG-accessible semantic profile page starting from a completely blank index.html.',
      task: 'Write HTML from scratch containing: <header> with <nav>, <main> with <h1>, an <img alt="...">, an accessible <form> with <label for="...">, <input type="email" required>, <button type="submit">, and <footer>.',
      difficulty: 'advanced',
      runtimeMode: 'web',
      examMode: true,
      starterCode: { html: '', css: '', js: '' },
      solutionCode: {
        html: `<header>
  <nav aria-label="Primary navigation">
    <a href="#about">About</a>
    <a href="#contact">Contact</a>
  </nav>
</header>
<main>
  <section id="about">
    <h1>Full Stack Developer</h1>
    <img src="avatar.jpg" alt="Developer portrait" loading="lazy" />
  </section>
  <section id="contact">
    <form>
      <label for="emailInput">Email address</label>
      <input id="emailInput" type="email" required />
      <button type="submit">Send</button>
    </form>
  </section>
</main>
<footer>
  <p>2026 Portfolio</p>
</footer>`,
        css: '',
        js: '',
      },
      hints: [],
      rules: [
        { id: 'ex2-r1', description: 'Semantic landmarks: <header> and <nav>', ruleType: 'html_tag_exists', target: 'nav' },
        { id: 'ex2-r2', description: 'Primary <main> region with <h1>', ruleType: 'html_tag_exists', target: 'main' },
        { id: 'ex2-r3', description: 'Accessible image with alt attribute', ruleType: 'html_attr_exists', target: 'alt' },
        { id: 'ex2-r4', description: 'Form with paired label and type="email" input', ruleType: 'html_attr_exists', target: 'type', param: 'email' },
        { id: 'ex2-r5', description: 'Document <footer> landmark', ruleType: 'html_tag_exists', target: 'footer' },
      ],
    },
  },
  {
    moduleId: 3,
    xpReward: 150,
    estimatedMinutes: 12,
    pl: {
      id: 'exam-mod-3',
      title: 'Egzamin Modułu 03: Responsywny System Układu CSS (Grid + Flex + Zmienne)',
      instructions:
        'Napisz od zera arkusz stylów w styles.css bez żadnego kodu startowego.',
      task: 'W styles.css zdefiniuj: zmienne CSS w :root, box-sizing: border-box, układ Flexbox (display: flex), siatkę CSS Grid (display: grid z grid-template-columns) oraz regułę responsywną @media.',
      difficulty: 'advanced',
      runtimeMode: 'web',
      examMode: true,
      starterCode: { html: '<div class="grid"><article class="card">1</article><article class="card">2</article></div>', css: '', js: '' },
      solutionCode: {
        html: '<div class="grid"><article class="card">1</article><article class="card">2</article></div>',
        css: `:root {
  --brand: #4f46e5;
  --radius: 12px;
}
*, *::before, *::after {
  box-sizing: border-box;
}
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 16px;
}
.card {
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius);
  border: 1px solid var(--brand);
  padding: 20px;
}
@media (max-width: 640px) {
  .grid {
    grid-template-columns: 1fr;
  }
}`,
        js: '',
      },
      hints: [],
      rules: [
        { id: 'ex3-r1', description: 'Zmienne CSS w :root oraz użycie var(...)', ruleType: 'css_contains', target: ':root' },
        { id: 'ex3-r2', description: 'Model pudełkowy box-sizing: border-box', ruleType: 'css_contains', target: 'box-sizing: border-box' },
        { id: 'ex3-r3', description: 'Siatka CSS Grid (display: grid i grid-template-columns)', ruleType: 'css_contains', target: 'display: grid' },
        { id: 'ex3-r4', description: 'Wyrównanie Flexbox (display: flex)', ruleType: 'css_contains', target: 'display: flex' },
        { id: 'ex3-r5', description: 'Responsywność Mobile-First / @media query', ruleType: 'css_contains', target: '@media' },
      ],
    },
    en: {
      id: 'exam-mod-3',
      title: 'Module 03 Final Exam: Responsive CSS Layout System (Grid + Flex + Tokens)',
      instructions:
        'Write a complete layout stylesheet from scratch in styles.css with zero starter rules.',
      task: 'In styles.css define: CSS custom properties in :root, box-sizing: border-box, Flexbox alignment (display: flex), CSS Grid (display: grid with grid-template-columns), and a responsive @media query.',
      difficulty: 'advanced',
      runtimeMode: 'web',
      examMode: true,
      starterCode: { html: '<div class="grid"><article class="card">1</article><article class="card">2</article></div>', css: '', js: '' },
      solutionCode: {
        html: '<div class="grid"><article class="card">1</article><article class="card">2</article></div>',
        css: `:root {
  --brand: #4f46e5;
  --radius: 12px;
}
*, *::before, *::after {
  box-sizing: border-box;
}
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 16px;
}
.card {
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius);
  border: 1px solid var(--brand);
  padding: 20px;
}
@media (max-width: 640px) {
  .grid {
    grid-template-columns: 1fr;
  }
}`,
        js: '',
      },
      hints: [],
      rules: [
        { id: 'ex3-r1', description: 'CSS variables defined in :root', ruleType: 'css_contains', target: ':root' },
        { id: 'ex3-r2', description: 'Predictable box-sizing: border-box rule', ruleType: 'css_contains', target: 'box-sizing: border-box' },
        { id: 'ex3-r3', description: 'CSS Grid layout (display: grid)', ruleType: 'css_contains', target: 'display: grid' },
        { id: 'ex3-r4', description: 'Flexbox alignment (display: flex)', ruleType: 'css_contains', target: 'display: flex' },
        { id: 'ex3-r5', description: 'Responsive @media breakpoint rule', ruleType: 'css_contains', target: '@media' },
      ],
    },
  },
  {
    moduleId: 4,
    xpReward: 150,
    estimatedMinutes: 15,
    pl: {
      id: 'exam-mod-4',
      title: 'Egzamin Modułu 04: Silnik Koszyka i Rabatów w JavaScript',
      instructions:
        'Zadanie samodzielne bez gotowego kodu. Zaimplementuj w app.js logikę podsumowania koszyka bez mutowania tablicy wejściowej.',
      task: 'Napisz funkcję summarizeCart(items), gdzie każdy element ma { name, price, qty, active }. Zlicz tylko pozycje z active === true i qty > 0, policz subtotal, zastosuj 10% rabatu gdy subtotal >= 200 i zwróć { count, subtotal, discount, total } (zaokrąglone do 2 miejsc po przecinku).',
      difficulty: 'advanced',
      runtimeMode: 'web',
      examMode: true,
      starterCode: { html: '', css: '', js: '' },
      solutionCode: {
        html: '',
        css: '',
        js: `function summarizeCart(items) {
  const valid = (Array.isArray(items) ? items : []).filter((it) => it && it.active === true && it.qty > 0);
  const count = valid.reduce((sum, it) => sum + it.qty, 0);
  const subtotal = Number(valid.reduce((sum, it) => sum + it.price * it.qty, 0).toFixed(2));
  const discount = subtotal >= 200 ? Number((subtotal * 0.1).toFixed(2)) : 0;
  const total = Number((subtotal - discount).toFixed(2));
  return { count, subtotal, discount, total };
}`,
      },
      hints: [],
      rules: [
        {
          id: 'ex4-r1',
          description: 'Filtruje aktywne produkty (qty > 0) i liczy poprawny subtotal bez rabatu (< 200)',
          ruleType: 'js_runtime_assert',
          target:
            'typeof summarizeCart === "function" && (() => { const r = summarizeCart([{ name: "A", price: 50, qty: 2, active: true }, { name: "B", price: 90, qty: 1, active: false }, { name: "C", price: 40, qty: 0, active: true }]); return r.count === 2 && r.subtotal === 100 && r.discount === 0 && r.total === 100; })()',
        },
        {
          id: 'ex4-r2',
          description: 'Naliczany jest 10% rabat dla subtotal >= 200',
          ruleType: 'js_runtime_assert',
          target:
            '(() => { const r = summarizeCart([{ name: "Kurs", price: 120, qty: 2, active: true }]); return r.count === 2 && r.subtotal === 240 && r.discount === 24 && r.total === 216; })()',
        },
        {
          id: 'ex4-r3',
          description: 'Obsługuje pustą tablicę bez błędu i nie mutuje danych wejściowych',
          ruleType: 'js_runtime_assert',
          target:
            '(() => { const input = [{ name: "X", price: 100, qty: 1, active: true }]; const snap = JSON.stringify(input); const empty = summarizeCart([]); summarizeCart(input); return empty.count === 0 && empty.total === 0 && JSON.stringify(input) === snap; })()',
        },
      ],
    },
    en: {
      id: 'exam-mod-4',
      title: 'Module 04 Final Exam: JavaScript Cart & Discount Engine',
      instructions:
        'Independent challenge with zero starter code. Implement cart summarization in app.js without mutating input items.',
      task: 'Write summarizeCart(items) where each item has { name, price, qty, active }. Include only items with active === true and qty > 0, compute subtotal, apply a 10% discount when subtotal >= 200, and return { count, subtotal, discount, total }.',
      difficulty: 'advanced',
      runtimeMode: 'web',
      examMode: true,
      starterCode: { html: '', css: '', js: '' },
      solutionCode: {
        html: '',
        css: '',
        js: `function summarizeCart(items) {
  const valid = (Array.isArray(items) ? items : []).filter((it) => it && it.active === true && it.qty > 0);
  const count = valid.reduce((sum, it) => sum + it.qty, 0);
  const subtotal = Number(valid.reduce((sum, it) => sum + it.price * it.qty, 0).toFixed(2));
  const discount = subtotal >= 200 ? Number((subtotal * 0.1).toFixed(2)) : 0;
  const total = Number((subtotal - discount).toFixed(2));
  return { count, subtotal, discount, total };
}`,
      },
      hints: [],
      rules: [
        {
          id: 'ex4-r1',
          description: 'Filters active items (qty > 0) and computes subtotal with no discount under 200',
          ruleType: 'js_runtime_assert',
          target:
            'typeof summarizeCart === "function" && (() => { const r = summarizeCart([{ name: "A", price: 50, qty: 2, active: true }, { name: "B", price: 90, qty: 1, active: false }, { name: "C", price: 40, qty: 0, active: true }]); return r.count === 2 && r.subtotal === 100 && r.discount === 0 && r.total === 100; })()',
        },
        {
          id: 'ex4-r2',
          description: 'Applies a 10% discount when subtotal >= 200',
          ruleType: 'js_runtime_assert',
          target:
            '(() => { const r = summarizeCart([{ name: "Course", price: 120, qty: 2, active: true }]); return r.count === 2 && r.subtotal === 240 && r.discount === 24 && r.total === 216; })()',
        },
        {
          id: 'ex4-r3',
          description: 'Handles empty arrays safely without mutating input data',
          ruleType: 'js_runtime_assert',
          target:
            '(() => { const input = [{ name: "X", price: 100, qty: 1, active: true }]; const snap = JSON.stringify(input); const empty = summarizeCart([]); summarizeCart(input); return empty.count === 0 && empty.total === 0 && JSON.stringify(input) === snap; })()',
        },
      ],
    },
  },
  {
    moduleId: 5,
    xpReward: 150,
    estimatedMinutes: 10,
    pl: {
      id: 'exam-mod-5',
      title: 'Egzamin Modułu 05: Parser Conventional Commits (Git Workflow)',
      instructions:
        'Napisz od zera walidator wiadomości commitów stosowany w hookach CI/CD (commitlint).',
      task: 'Napisz funkcję parseConventionalCommit(message), która akceptuje typy feat, fix, docs, refactor, test, chore (opcjonalny scope w nawiasach, np. "feat(auth): add oauth") i zwraca { valid: true, type, scope, description } lub { valid: false, type: null, scope: null, description: "" }.',
      difficulty: 'advanced',
      runtimeMode: 'web',
      examMode: true,
      starterCode: { html: '', css: '', js: '' },
      solutionCode: {
        html: '',
        css: '',
        js: `function parseConventionalCommit(message) {
  if (typeof message !== 'string') return { valid: false, type: null, scope: null, description: '' };
  const m = message.trim().match(/^(feat|fix|docs|refactor|test|chore)(?:\\(([a-z0-9-]+)\\))?:\\s+(.+)$/);
  if (!m) return { valid: false, type: null, scope: null, description: '' };
  return { valid: true, type: m[1], scope: m[2] || null, description: m[3].trim() };
}`,
      },
      hints: [],
      rules: [
        {
          id: 'ex5-r1',
          description: 'Poprawnie parsuje commit ze scope: "feat(auth): add login"',
          ruleType: 'js_runtime_assert',
          target:
            'typeof parseConventionalCommit === "function" && (() => { const r = parseConventionalCommit("feat(auth): add login"); return r.valid === true && r.type === "feat" && r.scope === "auth" && r.description === "add login"; })()',
        },
        {
          id: 'ex5-r2',
          description: 'Poprawnie parsuje commit bez scope: "fix: resolve crash"',
          ruleType: 'js_runtime_assert',
          target:
            '(() => { const r = parseConventionalCommit("fix: resolve crash"); return r.valid === true && r.type === "fix" && r.scope === null && r.description === "resolve crash"; })()',
        },
        {
          id: 'ex5-r3',
          description: 'Odrzuca niepoprawne wiadomości commitów ("update stuff", "yolo: test")',
          ruleType: 'js_runtime_assert',
          target:
            'parseConventionalCommit("update stuff").valid === false && parseConventionalCommit("yolo: test").valid === false',
        },
      ],
    },
    en: {
      id: 'exam-mod-5',
      title: 'Module 05 Final Exam: Conventional Commits Validator',
      instructions:
        'Implement a commitlint-style Git commit message validator from scratch.',
      task: 'Write parseConventionalCommit(message) accepting feat, fix, docs, refactor, test, chore (with optional scope like "feat(auth): add oauth") returning { valid: true, type, scope, description } or { valid: false, type: null, scope: null, description: "" }.',
      difficulty: 'advanced',
      runtimeMode: 'web',
      examMode: true,
      starterCode: { html: '', css: '', js: '' },
      solutionCode: {
        html: '',
        css: '',
        js: `function parseConventionalCommit(message) {
  if (typeof message !== 'string') return { valid: false, type: null, scope: null, description: '' };
  const m = message.trim().match(/^(feat|fix|docs|refactor|test|chore)(?:\\(([a-z0-9-]+)\\))?:\\s+(.+)$/);
  if (!m) return { valid: false, type: null, scope: null, description: '' };
  return { valid: true, type: m[1], scope: m[2] || null, description: m[3].trim() };
}`,
      },
      hints: [],
      rules: [
        {
          id: 'ex5-r1',
          description: 'Parses scoped commit: "feat(auth): add login"',
          ruleType: 'js_runtime_assert',
          target:
            'typeof parseConventionalCommit === "function" && (() => { const r = parseConventionalCommit("feat(auth): add login"); return r.valid === true && r.type === "feat" && r.scope === "auth" && r.description === "add login"; })()',
        },
        {
          id: 'ex5-r2',
          description: 'Parses unscoped commit: "fix: resolve crash"',
          ruleType: 'js_runtime_assert',
          target:
            '(() => { const r = parseConventionalCommit("fix: resolve crash"); return r.valid === true && r.type === "fix" && r.scope === null && r.description === "resolve crash"; })()',
        },
        {
          id: 'ex5-r3',
          description: 'Rejects non-conventional commit messages ("update stuff", "yolo: test")',
          ruleType: 'js_runtime_assert',
          target:
            'parseConventionalCommit("update stuff").valid === false && parseConventionalCommit("yolo: test").valid === false',
        },
      ],
    },
  },
  {
    moduleId: 6,
    xpReward: 150,
    estimatedMinutes: 15,
    pl: {
      id: 'exam-mod-6',
      title: 'Egzamin Modułu 06: Ścisły TypeScript — Interfejsy, Unie i Type Narrowing',
      instructions:
        'Tryb TypeScript: kod jest kompilowany i sprawdzany statycznym kontrolerem typów oraz uruchamiany w izolowanej piaskownicy.',
      task: 'Napisz od zera w TypeScript: 1) interface Course { readonly id: number; title: string; price: number; published?: boolean; }; 2) type PublishStatus = "draft" | "published"; 3) funkcję formatCourseLabel(course: Course): string zwracającą "[LIVE] <title> (<price> PLN)" dla published === true lub "[DRAFT] <title> (<price> PLN)" w przeciwnym razie.',
      difficulty: 'advanced',
      runtimeMode: 'typescript',
      examMode: true,
      starterCode: { html: '', css: '', js: '' },
      solutionCode: {
        html: '',
        css: '',
        js: `interface Course {
  readonly id: number;
  title: string;
  price: number;
  published?: boolean;
}

type PublishStatus = 'draft' | 'published';

const defaultStatus: PublishStatus = 'published';

function formatCourseLabel(course: Course): string {
  const tag = course.published ? 'LIVE' : 'DRAFT';
  return \`[\${tag}] \${course.title} (\${course.price} PLN)\`;
}

const sampleCourse: Course = { id: 1, title: 'TypeScript Pro', price: 199, published: true };
console.log(defaultStatus, formatCourseLabel(sampleCourse));`,
      },
      hints: [],
      rules: [
        {
          id: 'ex6-r1',
          description: 'Kod przechodzi kompilację i sprawdzanie typów TypeScript bez błędów (interface Course)',
          ruleType: 'ts_typecheck_pass',
          target: 'interface Course',
        },
        {
          id: 'ex6-r2',
          description: 'Zdefiniowano unię literałową type PublishStatus',
          ruleType: 'ts_typecheck_pass',
          target: 'type PublishStatus',
        },
        {
          id: 'ex6-r3',
          description: 'formatCourseLabel zwraca poprawny format dla kursu opublikowanego i szkicu',
          ruleType: 'js_runtime_assert',
          target:
            'typeof formatCourseLabel === "function" && formatCourseLabel({ id: 1, title: "TS", price: 100, published: true }) === "[LIVE] TS (100 PLN)" && formatCourseLabel({ id: 2, title: "JS", price: 0 }) === "[DRAFT] JS (0 PLN)"',
        },
      ],
    },
    en: {
      id: 'exam-mod-6',
      title: 'Module 06 Final Exam: Strict TypeScript — Interfaces, Unions & Formatting',
      instructions:
        'Real TypeScript mode: your code is compiled, statically type-checked, and executed in an isolated sandbox.',
      task: 'Write from scratch in TypeScript: 1) interface Course { readonly id: number; title: string; price: number; published?: boolean; }; 2) type PublishStatus = "draft" | "published"; 3) function formatCourseLabel(course: Course): string returning "[LIVE] <title> (<price> PLN)" when published === true or "[DRAFT] <title> (<price> PLN)" otherwise.',
      difficulty: 'advanced',
      runtimeMode: 'typescript',
      examMode: true,
      starterCode: { html: '', css: '', js: '' },
      solutionCode: {
        html: '',
        css: '',
        js: `interface Course {
  readonly id: number;
  title: string;
  price: number;
  published?: boolean;
}

type PublishStatus = 'draft' | 'published';

const defaultStatus: PublishStatus = 'published';

function formatCourseLabel(course: Course): string {
  const tag = course.published ? 'LIVE' : 'DRAFT';
  return \`[\${tag}] \${course.title} (\${course.price} PLN)\`;
}

const sampleCourse: Course = { id: 1, title: 'TypeScript Pro', price: 199, published: true };
console.log(defaultStatus, formatCourseLabel(sampleCourse));`,
      },
      hints: [],
      rules: [
        {
          id: 'ex6-r1',
          description: 'TypeScript type-checker passes with zero errors and defines interface Course',
          ruleType: 'ts_typecheck_pass',
          target: 'interface Course',
        },
        {
          id: 'ex6-r2',
          description: 'Defines literal union type PublishStatus',
          ruleType: 'ts_typecheck_pass',
          target: 'type PublishStatus',
        },
        {
          id: 'ex6-r3',
          description: 'formatCourseLabel formats both published and draft courses accurately',
          ruleType: 'js_runtime_assert',
          target:
            'typeof formatCourseLabel === "function" && formatCourseLabel({ id: 1, title: "TS", price: 100, published: true }) === "[LIVE] TS (100 PLN)" && formatCourseLabel({ id: 2, title: "JS", price: 0 }) === "[DRAFT] JS (0 PLN)"',
        },
      ],
    },
  },
  {
    moduleId: 7,
    xpReward: 150,
    estimatedMinutes: 15,
    pl: {
      id: 'exam-mod-7',
      title: 'Egzamin Modułu 07: Prawdziwy Komponent React + TypeScript (TSX)',
      instructions:
        'Tryb React + TypeScript: zbuduj działający komponent funkcyjny App() z hookiem useState — zostanie skompilowany, wyrenderowany w DOM i przetestowany kliknięciami.',
      task: 'Napisz od zera komponent TSX `function App()` używający `useState<number>(0)`: wyrenderuj licznik w elemencie `#count`, przycisk `#incBtn` zwiększający stan o 1 oraz przycisk `#resetBtn` zerujący licznik do 0.',
      difficulty: 'advanced',
      runtimeMode: 'react-tsx',
      examMode: true,
      starterCode: { html: '<div id="root"></div>', css: '', js: '' },
      solutionCode: {
        html: '<div id="root"></div>',
        css: '.counter { font-family: sans-serif; display: flex; gap: 10px; align-items: center; }',
        js: `interface CounterBadgeProps {
  value: number;
}

function CounterBadge({ value }: CounterBadgeProps) {
  return <strong id="count">{value}</strong>;
}

function App() {
  const [count, setCount] = React.useState<number>(0);

  return (
    <div className="counter">
      <CounterBadge value={count} />
      <button id="incBtn" type="button" onClick={() => setCount((c) => c + 1)}>
        +1
      </button>
      <button id="resetBtn" type="button" onClick={() => setCount(0)}>
        Reset
      </button>
    </div>
  );
}`,
      },
      hints: [],
      rules: [
        {
          id: 'ex7-r1',
          description: 'Kod TSX przechodzi kompilację i sprawdzanie typów TypeScript bez błędów',
          ruleType: 'ts_typecheck_pass',
          target: 'function App',
        },
        {
          id: 'ex7-r2',
          description: 'Komponent React renderuje początkowy stan #count równy "0" i reaguje na kliknięcia #incBtn (0 -> 1 -> 2)',
          ruleType: 'react_render_assert',
          target:
            '(() => { const c0 = document.querySelector("#count")?.textContent?.trim(); document.querySelector("#incBtn")?.click(); const c1 = document.querySelector("#count")?.textContent?.trim(); document.querySelector("#incBtn")?.click(); const c2 = document.querySelector("#count")?.textContent?.trim(); return c0 === "0" && c1 === "1" && c2 === "2"; })()',
        },
        {
          id: 'ex7-r3',
          description: 'Przycisk #resetBtn zeruje licznik z powrotem do "0"',
          ruleType: 'react_render_assert',
          target:
            '(() => { document.querySelector("#incBtn")?.click(); document.querySelector("#resetBtn")?.click(); return document.querySelector("#count")?.textContent?.trim() === "0"; })()',
        },
      ],
    },
    en: {
      id: 'exam-mod-7',
      title: 'Module 07 Final Exam: Live React + TypeScript (TSX) Stateful Component',
      instructions:
        'Real React + TypeScript mode: build a working functional component App() with useState — it will be transpiled, rendered into the DOM, and tested with real clicks.',
      task: 'Write a TSX `function App()` component from scratch using `useState<number>(0)`: display the counter inside `#count`, render `#incBtn` to increment by 1, and render `#resetBtn` to reset back to 0.',
      difficulty: 'advanced',
      runtimeMode: 'react-tsx',
      examMode: true,
      starterCode: { html: '<div id="root"></div>', css: '', js: '' },
      solutionCode: {
        html: '<div id="root"></div>',
        css: '.counter { font-family: sans-serif; display: flex; gap: 10px; align-items: center; }',
        js: `interface CounterBadgeProps {
  value: number;
}

function CounterBadge({ value }: CounterBadgeProps) {
  return <strong id="count">{value}</strong>;
}

function App() {
  const [count, setCount] = React.useState<number>(0);

  return (
    <div className="counter">
      <CounterBadge value={count} />
      <button id="incBtn" type="button" onClick={() => setCount((c) => c + 1)}>
        +1
      </button>
      <button id="resetBtn" type="button" onClick={() => setCount(0)}>
        Reset
      </button>
    </div>
  );
}`,
      },
      hints: [],
      rules: [
        {
          id: 'ex7-r1',
          description: 'TSX compiles and passes TypeScript type checking with zero errors',
          ruleType: 'ts_typecheck_pass',
          target: 'function App',
        },
        {
          id: 'ex7-r2',
          description: 'React renders initial #count as "0" and updates on #incBtn clicks (0 -> 1 -> 2)',
          ruleType: 'react_render_assert',
          target:
            '(() => { const c0 = document.querySelector("#count")?.textContent?.trim(); document.querySelector("#incBtn")?.click(); const c1 = document.querySelector("#count")?.textContent?.trim(); document.querySelector("#incBtn")?.click(); const c2 = document.querySelector("#count")?.textContent?.trim(); return c0 === "0" && c1 === "1" && c2 === "2"; })()',
        },
        {
          id: 'ex7-r3',
          description: '#resetBtn resets the counter state back to "0"',
          ruleType: 'react_render_assert',
          target:
            '(() => { document.querySelector("#incBtn")?.click(); document.querySelector("#resetBtn")?.click(); return document.querySelector("#count")?.textContent?.trim() === "0"; })()',
        },
      ],
    },
  },
  {
    moduleId: 8,
    xpReward: 150,
    estimatedMinutes: 15,
    pl: {
      id: 'exam-mod-8',
      title: 'Egzamin Modułu 08: Middleware Autoryzacji RBAC w Node.js / Express',
      instructions:
        'Zaimplementuj od zera fabrykę middleware Express do kontroli uprawnień ról (RBAC).',
      task: 'Napisz funkcję createRoleGuard(allowedRoles) zwracającą middleware (req, res, next): jeśli brak req.user -> res.status(401).json({ error: "Unauthorized" }); jeśli rola użytkownika nie jest w allowedRoles -> res.status(403).json({ error: "Forbidden" }); w przeciwnym razie wywołaj next().',
      difficulty: 'advanced',
      runtimeMode: 'web',
      examMode: true,
      starterCode: { html: '', css: '', js: '' },
      solutionCode: {
        html: '',
        css: '',
        js: `function createRoleGuard(allowedRoles) {
  return function roleGuard(req, res, next) {
    if (!req || !req.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    return next();
  };
}`,
      },
      hints: [],
      rules: [
        {
          id: 'ex8-r1',
          description: 'Zwraca 401 gdy brak req.user i nie wywołuje next()',
          ruleType: 'js_runtime_assert',
          target:
            'typeof createRoleGuard === "function" && (() => { const mw = createRoleGuard(["admin"]); let code = 0, body = null, called = false; const res = { status(c) { code = c; return this; }, json(b) { body = b; } }; mw({}, res, () => { called = true; }); return code === 401 && !called && Boolean(body && body.error); })()',
        },
        {
          id: 'ex8-r2',
          description: 'Zwraca 403 gdy rola użytkownika nie znajduje się w allowedRoles',
          ruleType: 'js_runtime_assert',
          target:
            '(() => { const mw = createRoleGuard(["admin"]); let code = 0, called = false; const res = { status(c) { code = c; return this; }, json() {} }; mw({ user: { id: 1, role: "student" } }, res, () => { called = true; }); return code === 403 && !called; })()',
        },
        {
          id: 'ex8-r3',
          description: 'Wywołuje next() dla użytkownika z dozwoloną rolą',
          ruleType: 'js_runtime_assert',
          target:
            '(() => { const mw = createRoleGuard(["admin", "mentor"]); let code = 0, called = false; const res = { status(c) { code = c; return this; }, json() {} }; mw({ user: { id: 2, role: "mentor" } }, res, () => { called = true; }); return code === 0 && called === true; })()',
        },
      ],
    },
    en: {
      id: 'exam-mod-8',
      title: 'Module 08 Final Exam: Node.js / Express RBAC Middleware',
      instructions:
        'Implement an Express role-based authorization middleware factory from scratch.',
      task: 'Write createRoleGuard(allowedRoles) returning (req, res, next): if !req.user -> res.status(401).json({ error: "Unauthorized" }); if req.user.role is not in allowedRoles -> res.status(403).json({ error: "Forbidden" }); otherwise invoke next().',
      difficulty: 'advanced',
      runtimeMode: 'web',
      examMode: true,
      starterCode: { html: '', css: '', js: '' },
      solutionCode: {
        html: '',
        css: '',
        js: `function createRoleGuard(allowedRoles) {
  return function roleGuard(req, res, next) {
    if (!req || !req.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    return next();
  };
}`,
      },
      hints: [],
      rules: [
        {
          id: 'ex8-r1',
          description: 'Returns 401 without calling next() when req.user is missing',
          ruleType: 'js_runtime_assert',
          target:
            'typeof createRoleGuard === "function" && (() => { const mw = createRoleGuard(["admin"]); let code = 0, body = null, called = false; const res = { status(c) { code = c; return this; }, json(b) { body = b; } }; mw({}, res, () => { called = true; }); return code === 401 && !called && Boolean(body && body.error); })()',
        },
        {
          id: 'ex8-r2',
          description: 'Returns 403 when user role is not permitted',
          ruleType: 'js_runtime_assert',
          target:
            '(() => { const mw = createRoleGuard(["admin"]); let code = 0, called = false; const res = { status(c) { code = c; return this; }, json() {} }; mw({ user: { id: 1, role: "student" } }, res, () => { called = true; }); return code === 403 && !called; })()',
        },
        {
          id: 'ex8-r3',
          description: 'Calls next() when user role is allowed',
          ruleType: 'js_runtime_assert',
          target:
            '(() => { const mw = createRoleGuard(["admin", "mentor"]); let code = 0, called = false; const res = { status(c) { code = c; return this; }, json() {} }; mw({ user: { id: 2, role: "mentor" } }, res, () => { called = true; }); return code === 0 && called === true; })()',
        },
      ],
    },
  },
  {
    moduleId: 9,
    xpReward: 150,
    estimatedMinutes: 15,
    pl: {
      id: 'exam-mod-9',
      title: 'Egzamin Modułu 09: Atomowa Transakcja ACID (Przelew Bankowy)',
      instructions:
        'Zaimplementuj od zera atomową operację przelewu gwarantującą pełny rollback przy błędzie.',
      task: 'Napisz funkcję executeTransfer(accounts, fromId, toId, amount): zweryfikuj, że amount > 0, oba konta istnieją (fromId !== toId) oraz nadawca ma wystarczające saldo; w przeciwnym razie zwróć { ok: false } BEZ zmiany żadnego salda. Przy sukcesie zaktualizuj oba konta atomowo i zwróć { ok: true }.',
      difficulty: 'advanced',
      runtimeMode: 'web',
      examMode: true,
      starterCode: { html: '', css: '', js: '' },
      solutionCode: {
        html: '',
        css: '',
        js: `function executeTransfer(accounts, fromId, toId, amount) {
  if (typeof amount !== 'number' || amount <= 0 || fromId === toId) {
    return { ok: false, error: 'Invalid transfer parameters' };
  }
  const from = accounts.find((a) => a.id === fromId);
  const to = accounts.find((a) => a.id === toId);
  if (!from || !to) {
    return { ok: false, error: 'Account not found' };
  }
  if (from.balance < amount) {
    return { ok: false, error: 'Insufficient funds' };
  }
  from.balance -= amount;
  to.balance += amount;
  return { ok: true };
}`,
      },
      hints: [],
      rules: [
        {
          id: 'ex9-r1',
          description: 'Poprawny przelew odejmuje kwotę od nadawcy i dodaje odbiorcy',
          ruleType: 'js_runtime_assert',
          target:
            'typeof executeTransfer === "function" && (() => { const accs = [{ id: 1, balance: 500 }, { id: 2, balance: 100 }]; const r = executeTransfer(accs, 1, 2, 150); return r.ok === true && accs[0].balance === 350 && accs[1].balance === 250; })()',
        },
        {
          id: 'ex9-r2',
          description: 'Brak środków lub brak odbiorcy wykonuje pełny rollback (salda nietknięte)',
          ruleType: 'js_runtime_assert',
          target:
            '(() => { const accs = [{ id: 1, balance: 100 }, { id: 2, balance: 50 }]; const r1 = executeTransfer(accs, 1, 2, 200); const r2 = executeTransfer(accs, 1, 999, 50); return r1.ok === false && r2.ok === false && accs[0].balance === 100 && accs[1].balance === 50; })()',
        },
        {
          id: 'ex9-r3',
          description: 'Odrzuca ujemne/zerowe kwoty oraz przelew na to samo konto',
          ruleType: 'js_runtime_assert',
          target:
            '(() => { const accs = [{ id: 1, balance: 100 }, { id: 2, balance: 50 }]; return executeTransfer(accs, 1, 2, -20).ok === false && executeTransfer(accs, 1, 1, 10).ok === false && accs[0].balance === 100; })()',
        },
      ],
    },
    en: {
      id: 'exam-mod-9',
      title: 'Module 09 Final Exam: Atomic ACID Bank Transfer',
      instructions:
        'Implement an atomic bank transfer function from scratch guaranteeing rollback on any failure.',
      task: 'Write executeTransfer(accounts, fromId, toId, amount): validate amount > 0, both accounts exist (fromId !== toId), and sender has sufficient balance; otherwise return { ok: false } without mutating any balance. On success update both atomically and return { ok: true }.',
      difficulty: 'advanced',
      runtimeMode: 'web',
      examMode: true,
      starterCode: { html: '', css: '', js: '' },
      solutionCode: {
        html: '',
        css: '',
        js: `function executeTransfer(accounts, fromId, toId, amount) {
  if (typeof amount !== 'number' || amount <= 0 || fromId === toId) {
    return { ok: false, error: 'Invalid transfer parameters' };
  }
  const from = accounts.find((a) => a.id === fromId);
  const to = accounts.find((a) => a.id === toId);
  if (!from || !to) {
    return { ok: false, error: 'Account not found' };
  }
  if (from.balance < amount) {
    return { ok: false, error: 'Insufficient funds' };
  }
  from.balance -= amount;
  to.balance += amount;
  return { ok: true };
}`,
      },
      hints: [],
      rules: [
        {
          id: 'ex9-r1',
          description: 'Valid transfer debits sender and credits recipient atomically',
          ruleType: 'js_runtime_assert',
          target:
            'typeof executeTransfer === "function" && (() => { const accs = [{ id: 1, balance: 500 }, { id: 2, balance: 100 }]; const r = executeTransfer(accs, 1, 2, 150); return r.ok === true && accs[0].balance === 350 && accs[1].balance === 250; })()',
        },
        {
          id: 'ex9-r2',
          description: 'Insufficient funds or missing recipient leaves all balances untouched',
          ruleType: 'js_runtime_assert',
          target:
            '(() => { const accs = [{ id: 1, balance: 100 }, { id: 2, balance: 50 }]; const r1 = executeTransfer(accs, 1, 2, 200); const r2 = executeTransfer(accs, 1, 999, 50); return r1.ok === false && r2.ok === false && accs[0].balance === 100 && accs[1].balance === 50; })()',
        },
        {
          id: 'ex9-r3',
          description: 'Rejects negative/zero amounts and self-transfers',
          ruleType: 'js_runtime_assert',
          target:
            '(() => { const accs = [{ id: 1, balance: 100 }, { id: 2, balance: 50 }]; return executeTransfer(accs, 1, 2, -20).ok === false && executeTransfer(accs, 1, 1, 10).ok === false && accs[0].balance === 100; })()',
        },
      ],
    },
  },
  {
    moduleId: 10,
    xpReward: 150,
    estimatedMinutes: 15,
    pl: {
      id: 'exam-mod-10',
      title: 'Egzamin Modułu 10: Ochrona XSS i Bezpieczna Konfiguracja Sesji',
      instructions:
        'Zaimplementuj od zera funkcje ochronne zapobiegające XSS oraz wyciekom ciasteczek sesyjnych.',
      task: 'Napisz: 1) escapeHtml(input) zamieniającą &, <, >, ", \' na encje HTML; 2) buildSessionCookieConfig(isProduction) zwracającą { httpOnly: true, secure: Boolean(isProduction), sameSite: "Lax", path: "/" }.',
      difficulty: 'advanced',
      runtimeMode: 'web',
      examMode: true,
      starterCode: { html: '', css: '', js: '' },
      solutionCode: {
        html: '',
        css: '',
        js: `function escapeHtml(input) {
  return String(input ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function buildSessionCookieConfig(isProduction) {
  return {
    httpOnly: true,
    secure: Boolean(isProduction),
    sameSite: 'Lax',
    path: '/',
  };
}`,
      },
      hints: [],
      rules: [
        {
          id: 'ex10-r1',
          description: 'escapeHtml neutralizuje złośliwe znaczniki <script> i cudzysłowy',
          ruleType: 'js_runtime_assert',
          target:
            'typeof escapeHtml === "function" && escapeHtml("<script>alert(\\"xss\\")</script>") === "&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;"',
        },
        {
          id: 'ex10-r2',
          description: 'buildSessionCookieConfig ustawia httpOnly: true, sameSite: "Lax" i secure zależnie od środowiska',
          ruleType: 'js_runtime_assert',
          target:
            'typeof buildSessionCookieConfig === "function" && (() => { const prod = buildSessionCookieConfig(true); const dev = buildSessionCookieConfig(false); return prod.httpOnly === true && prod.secure === true && prod.sameSite === "Lax" && dev.httpOnly === true && dev.secure === false; })()',
        },
      ],
    },
    en: {
      id: 'exam-mod-10',
      title: 'Module 10 Final Exam: XSS Encoding & Secure Session Cookies',
      instructions:
        'Implement XSS output encoding and secure cookie options from scratch.',
      task: 'Write: 1) escapeHtml(input) encoding &, <, >, ", \' into HTML entities; 2) buildSessionCookieConfig(isProduction) returning { httpOnly: true, secure: Boolean(isProduction), sameSite: "Lax", path: "/" }.',
      difficulty: 'advanced',
      runtimeMode: 'web',
      examMode: true,
      starterCode: { html: '', css: '', js: '' },
      solutionCode: {
        html: '',
        css: '',
        js: `function escapeHtml(input) {
  return String(input ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function buildSessionCookieConfig(isProduction) {
  return {
    httpOnly: true,
    secure: Boolean(isProduction),
    sameSite: 'Lax',
    path: '/',
  };
}`,
      },
      hints: [],
      rules: [
        {
          id: 'ex10-r1',
          description: 'escapeHtml neutralizes <script> tags and quotes',
          ruleType: 'js_runtime_assert',
          target:
            'typeof escapeHtml === "function" && escapeHtml("<script>alert(\\"xss\\")</script>") === "&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;"',
        },
        {
          id: 'ex10-r2',
          description: 'buildSessionCookieConfig sets httpOnly: true, sameSite: "Lax", and environment-aware secure flag',
          ruleType: 'js_runtime_assert',
          target:
            'typeof buildSessionCookieConfig === "function" && (() => { const prod = buildSessionCookieConfig(true); const dev = buildSessionCookieConfig(false); return prod.httpOnly === true && prod.secure === true && prod.sameSite === "Lax" && dev.httpOnly === true && dev.secure === false; })()',
        },
      ],
    },
  },
  {
    moduleId: 11,
    xpReward: 150,
    estimatedMinutes: 15,
    pl: {
      id: 'exam-mod-11',
      title: 'Egzamin Modułu 11: Klient Full Stack API z Obsługą Błędów i Synchronizacją',
      instructions:
        'Zbuduj od zera klienta łączącego stan frontendu z backendem REST API.',
      task: 'Napisz funkcję createTaskService(api) zwracającą obiekt { getState(), load(), create(title) }: load() pobiera GET "/api/tasks" i aktualizuje state.items (lub state.error przy błędzie), a create(title) waliduje title.trim().length >= 3, wysyła POST "/api/tasks" z { title } i dopisuje utworzony element do state.items.',
      difficulty: 'advanced',
      runtimeMode: 'web',
      examMode: true,
      starterCode: { html: '', css: '', js: '' },
      solutionCode: {
        html: '',
        css: '',
        js: `function createTaskService(api) {
  const state = { items: [], error: null };
  return {
    getState() {
      return { items: [...state.items], error: state.error };
    },
    load() {
      const res = api.request('GET', '/api/tasks');
      if (!res.ok) {
        state.error = res.error || 'Load failed';
        return res;
      }
      state.items = [...res.data];
      state.error = null;
      return res;
    },
    create(title) {
      const clean = typeof title === 'string' ? title.trim() : '';
      if (clean.length < 3) {
        state.error = 'Title too short';
        return { ok: false, status: 400, error: 'Title too short' };
      }
      const res = api.request('POST', '/api/tasks', { title: clean });
      if (!res.ok) {
        state.error = res.error || 'Create failed';
        return res;
      }
      state.items = [...state.items, res.data];
      state.error = null;
      return res;
    },
  };
}`,
      },
      hints: [],
      rules: [
        {
          id: 'ex11-r1',
          description: 'load() i create() synchronizują stan items z backendem API',
          ruleType: 'js_runtime_assert',
          target:
            'typeof createTaskService === "function" && (() => { const db = [{ id: 1, title: "Init" }]; const api = { request(m, p, b) { if (m === "GET" && p === "/api/tasks") return { ok: true, status: 200, data: [...db] }; if (m === "POST" && p === "/api/tasks") { const row = { id: 2, title: b.title }; db.push(row); return { ok: true, status: 201, data: row }; } return { ok: false, status: 404 }; } }; const svc = createTaskService(api); svc.load(); svc.create("Deploy API"); const st = svc.getState(); return st.items.length === 2 && st.items[1].title === "Deploy API" && st.error === null; })()',
        },
        {
          id: 'ex11-r2',
          description: 'Odrzuca za krótki tytuł (400) i zapisuje błąd przy awarii serwera (500)',
          ruleType: 'js_runtime_assert',
          target:
            '(() => { const failingApi = { request() { return { ok: false, status: 500, error: "DB down" }; } }; const svc = createTaskService(failingApi); const bad = svc.create("ab"); const failLoad = svc.load(); return bad.ok === false && bad.status === 400 && failLoad.ok === false && Boolean(svc.getState().error); })()',
        },
      ],
    },
    en: {
      id: 'exam-mod-11',
      title: 'Module 11 Final Exam: Full Stack API Client & State Synchronization',
      instructions:
        'Build a client service from scratch bridging frontend state and a REST API.',
      task: 'Write createTaskService(api) returning { getState(), load(), create(title) }: load() calls GET "/api/tasks" to populate state.items (or state.error on failure), and create(title) validates title.trim().length >= 3, calls POST "/api/tasks" with { title }, and appends the created item.',
      difficulty: 'advanced',
      runtimeMode: 'web',
      examMode: true,
      starterCode: { html: '', css: '', js: '' },
      solutionCode: {
        html: '',
        css: '',
        js: `function createTaskService(api) {
  const state = { items: [], error: null };
  return {
    getState() {
      return { items: [...state.items], error: state.error };
    },
    load() {
      const res = api.request('GET', '/api/tasks');
      if (!res.ok) {
        state.error = res.error || 'Load failed';
        return res;
      }
      state.items = [...res.data];
      state.error = null;
      return res;
    },
    create(title) {
      const clean = typeof title === 'string' ? title.trim() : '';
      if (clean.length < 3) {
        state.error = 'Title too short';
        return { ok: false, status: 400, error: 'Title too short' };
      }
      const res = api.request('POST', '/api/tasks', { title: clean });
      if (!res.ok) {
        state.error = res.error || 'Create failed';
        return res;
      }
      state.items = [...state.items, res.data];
      state.error = null;
      return res;
    },
  };
}`,
      },
      hints: [],
      rules: [
        {
          id: 'ex11-r1',
          description: 'load() and create() synchronize frontend items with the API',
          ruleType: 'js_runtime_assert',
          target:
            'typeof createTaskService === "function" && (() => { const db = [{ id: 1, title: "Init" }]; const api = { request(m, p, b) { if (m === "GET" && p === "/api/tasks") return { ok: true, status: 200, data: [...db] }; if (m === "POST" && p === "/api/tasks") { const row = { id: 2, title: b.title }; db.push(row); return { ok: true, status: 201, data: row }; } return { ok: false, status: 404 }; } }; const svc = createTaskService(api); svc.load(); svc.create("Deploy API"); const st = svc.getState(); return st.items.length === 2 && st.items[1].title === "Deploy API" && st.error === null; })()',
        },
        {
          id: 'ex11-r2',
          description: 'Rejects short titles (400) and captures server 500 errors in state.error',
          ruleType: 'js_runtime_assert',
          target:
            '(() => { const failingApi = { request() { return { ok: false, status: 500, error: "DB down" }; } }; const svc = createTaskService(failingApi); const bad = svc.create("ab"); const failLoad = svc.load(); return bad.ok === false && bad.status === 400 && failLoad.ok === false && Boolean(svc.getState().error); })()',
        },
      ],
    },
  },
  {
    moduleId: 12,
    xpReward: 150,
    estimatedMinutes: 12,
    pl: {
      id: 'exam-mod-12',
      title: 'Egzamin Modułu 12: Własny Mini Test Runner i Asercje',
      instructions:
        'Zbuduj od zera prosty silnik uruchamiający testy jednostkowe z izolacją wyjątków.',
      task: 'Napisz funkcje: 1) assertEqual(actual, expected) rzucającą Error gdy actual !== expected; 2) runSuite(cases) przyjmującą tablicę { name, fn } i zwracającą { total, passed, failed, failedNames }.',
      difficulty: 'advanced',
      runtimeMode: 'web',
      examMode: true,
      starterCode: { html: '', css: '', js: '' },
      solutionCode: {
        html: '',
        css: '',
        js: `function assertEqual(actual, expected) {
  if (actual !== expected) {
    throw new Error(\`Expected \${expected}, got \${actual}\`);
  }
}

function runSuite(cases) {
  let passed = 0;
  const failedNames = [];
  for (const tc of cases) {
    try {
      tc.fn();
      passed++;
    } catch {
      failedNames.push(tc.name);
    }
  }
  return {
    total: cases.length,
    passed,
    failed: failedNames.length,
    failedNames,
  };
}`,
      },
      hints: [],
      rules: [
        {
          id: 'ex12-r1',
          description: 'assertEqual rzuca wyjątek przy niezgodności i przepuszcza równe wartości',
          ruleType: 'js_runtime_assert',
          target:
            'typeof assertEqual === "function" && (() => { assertEqual(4, 4); let threw = false; try { assertEqual(4, 5); } catch { threw = true; } return threw; })()',
        },
        {
          id: 'ex12-r2',
          description: 'runSuite uruchamia wszystkie testy nawet gdy jeden rzuci wyjątek i zlicza raport',
          ruleType: 'js_runtime_assert',
          target:
            'typeof runSuite === "function" && (() => { const r = runSuite([{ name: "ok1", fn: () => assertEqual(2 + 2, 4) }, { name: "bad", fn: () => assertEqual(1, 2) }, { name: "ok2", fn: () => assertEqual("a", "a") }]); return r.total === 3 && r.passed === 2 && r.failed === 1 && r.failedNames.length === 1 && r.failedNames[0] === "bad"; })()',
        },
      ],
    },
    en: {
      id: 'exam-mod-12',
      title: 'Module 12 Final Exam: Custom Unit Test Runner & Assertions',
      instructions:
        'Implement a resilient mini unit test runner from scratch.',
      task: 'Write: 1) assertEqual(actual, expected) throwing an Error when actual !== expected; 2) runSuite(cases) accepting [{ name, fn }] and returning { total, passed, failed, failedNames }.',
      difficulty: 'advanced',
      runtimeMode: 'web',
      examMode: true,
      starterCode: { html: '', css: '', js: '' },
      solutionCode: {
        html: '',
        css: '',
        js: `function assertEqual(actual, expected) {
  if (actual !== expected) {
    throw new Error(\`Expected \${expected}, got \${actual}\`);
  }
}

function runSuite(cases) {
  let passed = 0;
  const failedNames = [];
  for (const tc of cases) {
    try {
      tc.fn();
      passed++;
    } catch {
      failedNames.push(tc.name);
    }
  }
  return {
    total: cases.length,
    passed,
    failed: failedNames.length,
    failedNames,
  };
}`,
      },
      hints: [],
      rules: [
        {
          id: 'ex12-r1',
          description: 'assertEqual throws on mismatch and passes on strict equality',
          ruleType: 'js_runtime_assert',
          target:
            'typeof assertEqual === "function" && (() => { assertEqual(4, 4); let threw = false; try { assertEqual(4, 5); } catch { threw = true; } return threw; })()',
        },
        {
          id: 'ex12-r2',
          description: 'runSuite runs all cases even after failures and reports totals accurately',
          ruleType: 'js_runtime_assert',
          target:
            'typeof runSuite === "function" && (() => { const r = runSuite([{ name: "ok1", fn: () => assertEqual(2 + 2, 4) }, { name: "bad", fn: () => assertEqual(1, 2) }, { name: "ok2", fn: () => assertEqual("a", "a") }]); return r.total === 3 && r.passed === 2 && r.failed === 1 && r.failedNames.length === 1 && r.failedNames[0] === "bad"; })()',
        },
      ],
    },
  },
  {
    moduleId: 13,
    xpReward: 150,
    estimatedMinutes: 12,
    pl: {
      id: 'exam-mod-13',
      title: 'Egzamin Modułu 13: Walidator Zmiennych Środowiskowych Produkcji (DevOps)',
      instructions:
        'Napisz od zera walidator uruchamiany przy starcie kontenera Docker (fail-fast).',
      task: 'Napisz funkcję validateProdEnv(env) sprawdzającą: DATABASE_URL zaczyna się od "postgres://", JWT_SECRET ma co najmniej 32 znaki, a PORT jest liczbą całkowitą z zakresu 1-65535. Zwróć { ok: errors.length === 0, errors }.',
      difficulty: 'advanced',
      runtimeMode: 'web',
      examMode: true,
      starterCode: { html: '', css: '', js: '' },
      solutionCode: {
        html: '',
        css: '',
        js: `function validateProdEnv(env) {
  const errors = [];
  const src = env || {};
  if (typeof src.DATABASE_URL !== 'string' || !src.DATABASE_URL.startsWith('postgres://')) {
    errors.push('DATABASE_URL');
  }
  if (typeof src.JWT_SECRET !== 'string' || src.JWT_SECRET.length < 32) {
    errors.push('JWT_SECRET');
  }
  const port = Number(src.PORT);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    errors.push('PORT');
  }
  return { ok: errors.length === 0, errors };
}`,
      },
      hints: [],
      rules: [
        {
          id: 'ex13-r1',
          description: 'Zatwierdza poprawną konfigurację produkcyjną',
          ruleType: 'js_runtime_assert',
          target:
            'typeof validateProdEnv === "function" && (() => { const r = validateProdEnv({ DATABASE_URL: "postgres://user:pass@db:5432/app", JWT_SECRET: "a".repeat(32), PORT: "3000" }); return r.ok === true && r.errors.length === 0; })()',
        },
        {
          id: 'ex13-r2',
          description: 'Wykrywa brakujący postgres://, zbyt krótki JWT_SECRET i błędny PORT',
          ruleType: 'js_runtime_assert',
          target:
            '(() => { const r = validateProdEnv({ DATABASE_URL: "http://bad", JWT_SECRET: "short", PORT: "99999" }); return r.ok === false && r.errors.length === 3; })()',
        },
      ],
    },
    en: {
      id: 'exam-mod-13',
      title: 'Module 13 Final Exam: Production Environment Fail-Fast Validator',
      instructions:
        'Implement a startup config validator for Docker / CI-CD production containers from scratch.',
      task: 'Write validateProdEnv(env) checking: DATABASE_URL starts with "postgres://", JWT_SECRET has length >= 32, and PORT is an integer between 1 and 65535. Return { ok: errors.length === 0, errors }.',
      difficulty: 'advanced',
      runtimeMode: 'web',
      examMode: true,
      starterCode: { html: '', css: '', js: '' },
      solutionCode: {
        html: '',
        css: '',
        js: `function validateProdEnv(env) {
  const errors = [];
  const src = env || {};
  if (typeof src.DATABASE_URL !== 'string' || !src.DATABASE_URL.startsWith('postgres://')) {
    errors.push('DATABASE_URL');
  }
  if (typeof src.JWT_SECRET !== 'string' || src.JWT_SECRET.length < 32) {
    errors.push('JWT_SECRET');
  }
  const port = Number(src.PORT);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    errors.push('PORT');
  }
  return { ok: errors.length === 0, errors };
}`,
      },
      hints: [],
      rules: [
        {
          id: 'ex13-r1',
          description: 'Accepts valid production environment configuration',
          ruleType: 'js_runtime_assert',
          target:
            'typeof validateProdEnv === "function" && (() => { const r = validateProdEnv({ DATABASE_URL: "postgres://user:pass@db:5432/app", JWT_SECRET: "a".repeat(32), PORT: "3000" }); return r.ok === true && r.errors.length === 0; })()',
        },
        {
          id: 'ex13-r2',
          description: 'Flags invalid DATABASE_URL, short JWT_SECRET, and out-of-range PORT',
          ruleType: 'js_runtime_assert',
          target:
            '(() => { const r = validateProdEnv({ DATABASE_URL: "http://bad", JWT_SECRET: "short", PORT: "99999" }); return r.ok === false && r.errors.length === 3; })()',
        },
      ],
    },
  },
  {
    moduleId: 14,
    xpReward: 150,
    estimatedMinutes: 12,
    pl: {
      id: 'exam-mod-14',
      title: 'Egzamin Modułu 14: Next.js Metadata API i Ochrona Tras (Middleware)',
      instructions:
        'Zaimplementuj od zera generator metadanych SEO oraz logikę middleware chroniącego panel użytkownika.',
      task: 'Napisz: 1) buildArticleMetadata(post) zwracającą { title: `${post.title} | Academy`, description: post.excerpt, openGraph: { title: post.title, type: "article" } }; 2) resolveMiddlewareAction(pathname, isAuthenticated) zwracającą { action: "redirect", destination: "/login" } dla tras zaczynających się od "/dashboard" bez sesji, oraz { action: "next" } w pozostałych przypadkach.',
      difficulty: 'advanced',
      runtimeMode: 'web',
      examMode: true,
      starterCode: { html: '', css: '', js: '' },
      solutionCode: {
        html: '',
        css: '',
        js: `function buildArticleMetadata(post) {
  return {
    title: \`\${post.title} | Academy\`,
    description: post.excerpt,
    openGraph: {
      title: post.title,
      type: 'article',
    },
  };
}

function resolveMiddlewareAction(pathname, isAuthenticated) {
  if (typeof pathname === 'string' && pathname.startsWith('/dashboard') && !isAuthenticated) {
    return { action: 'redirect', destination: '/login' };
  }
  return { action: 'next' };
}`,
      },
      hints: [],
      rules: [
        {
          id: 'ex14-r1',
          description: 'buildArticleMetadata buduje pełny obiekt SEO i OpenGraph',
          ruleType: 'js_runtime_assert',
          target:
            'typeof buildArticleMetadata === "function" && (() => { const m = buildArticleMetadata({ title: "SSR Guide", excerpt: "Fast rendering" }); return m.title === "SSR Guide | Academy" && m.description === "Fast rendering" && m.openGraph && m.openGraph.type === "article"; })()',
        },
        {
          id: 'ex14-r2',
          description: 'resolveMiddlewareAction przekierowuje niezalogowanych z /dashboard na /login',
          ruleType: 'js_runtime_assert',
          target:
            'typeof resolveMiddlewareAction === "function" && (() => { const r1 = resolveMiddlewareAction("/dashboard/settings", false); const r2 = resolveMiddlewareAction("/dashboard", true); const r3 = resolveMiddlewareAction("/blog", false); return r1.action === "redirect" && r1.destination === "/login" && r2.action === "next" && r3.action === "next"; })()',
        },
      ],
    },
    en: {
      id: 'exam-mod-14',
      title: 'Module 14 Final Exam: Next.js Metadata API & Route Guard Middleware',
      instructions:
        'Implement dynamic SEO metadata generation and route protection middleware from scratch.',
      task: 'Write: 1) buildArticleMetadata(post) returning { title: `${post.title} | Academy`, description: post.excerpt, openGraph: { title: post.title, type: "article" } }; 2) resolveMiddlewareAction(pathname, isAuthenticated) returning { action: "redirect", destination: "/login" } for unauthenticated "/dashboard*" routes, and { action: "next" } otherwise.',
      difficulty: 'advanced',
      runtimeMode: 'web',
      examMode: true,
      starterCode: { html: '', css: '', js: '' },
      solutionCode: {
        html: '',
        css: '',
        js: `function buildArticleMetadata(post) {
  return {
    title: \`\${post.title} | Academy\`,
    description: post.excerpt,
    openGraph: {
      title: post.title,
      type: 'article',
    },
  };
}

function resolveMiddlewareAction(pathname, isAuthenticated) {
  if (typeof pathname === 'string' && pathname.startsWith('/dashboard') && !isAuthenticated) {
    return { action: 'redirect', destination: '/login' };
  }
  return { action: 'next' };
}`,
      },
      hints: [],
      rules: [
        {
          id: 'ex14-r1',
          description: 'buildArticleMetadata builds complete SEO and OpenGraph metadata',
          ruleType: 'js_runtime_assert',
          target:
            'typeof buildArticleMetadata === "function" && (() => { const m = buildArticleMetadata({ title: "SSR Guide", excerpt: "Fast rendering" }); return m.title === "SSR Guide | Academy" && m.description === "Fast rendering" && m.openGraph && m.openGraph.type === "article"; })()',
        },
        {
          id: 'ex14-r2',
          description: 'resolveMiddlewareAction redirects unauthenticated /dashboard traffic to /login',
          ruleType: 'js_runtime_assert',
          target:
            'typeof resolveMiddlewareAction === "function" && (() => { const r1 = resolveMiddlewareAction("/dashboard/settings", false); const r2 = resolveMiddlewareAction("/dashboard", true); const r3 = resolveMiddlewareAction("/blog", false); return r1.action === "redirect" && r1.destination === "/login" && r2.action === "next" && r3.action === "next"; })()',
        },
      ],
    },
  },
  {
    moduleId: 15,
    xpReward: 150,
    estimatedMinutes: 10,
    pl: {
      id: 'exam-mod-15',
      title: 'Egzamin Modułu 15: Metryki Sprintu Scrum i Raport Velocity',
      instructions:
        'Napisz od zera kalkulator postępu sprintu Scrum używany podczas Sprint Review.',
      task: 'Napisz funkcję calculateSprintMetrics(tasks), gdzie zadania mają { points, status } ("done" | "in_progress" | "todo"). Zwróć { totalPoints, completedPoints, remainingPoints, completionPercent } (zaokrąglony do liczby całkowitej, 0 dla pustej tablicy).',
      difficulty: 'advanced',
      runtimeMode: 'web',
      examMode: true,
      starterCode: { html: '', css: '', js: '' },
      solutionCode: {
        html: '',
        css: '',
        js: `function calculateSprintMetrics(tasks) {
  const list = Array.isArray(tasks) ? tasks : [];
  const totalPoints = list.reduce((sum, t) => sum + (t.points || 0), 0);
  const completedPoints = list
    .filter((t) => t.status === 'done')
    .reduce((sum, t) => sum + (t.points || 0), 0);
  const remainingPoints = totalPoints - completedPoints;
  const completionPercent = totalPoints === 0 ? 0 : Math.round((completedPoints / totalPoints) * 100);
  return { totalPoints, completedPoints, remainingPoints, completionPercent };
}`,
      },
      hints: [],
      rules: [
        {
          id: 'ex15-r1',
          description: 'Poprawnie oblicza totalPoints, completedPoints, remainingPoints i completionPercent',
          ruleType: 'js_runtime_assert',
          target:
            'typeof calculateSprintMetrics === "function" && (() => { const m = calculateSprintMetrics([{ points: 5, status: "done" }, { points: 3, status: "done" }, { points: 2, status: "todo" }]); return m.totalPoints === 10 && m.completedPoints === 8 && m.remainingPoints === 2 && m.completionPercent === 80; })()',
        },
        {
          id: 'ex15-r2',
          description: 'Bezpiecznie obsługuje pusty sprint (0 punktów bez NaN)',
          ruleType: 'js_runtime_assert',
          target:
            '(() => { const m = calculateSprintMetrics([]); return m.totalPoints === 0 && m.completedPoints === 0 && m.remainingPoints === 0 && m.completionPercent === 0; })()',
        },
      ],
    },
    en: {
      id: 'exam-mod-15',
      title: 'Module 15 Final Exam: Agile Sprint Velocity & Metrics Calculator',
      instructions:
        'Implement a Scrum Sprint Review metrics calculator from scratch.',
      task: 'Write calculateSprintMetrics(tasks) where each task has { points, status } ("done" | "in_progress" | "todo"). Return { totalPoints, completedPoints, remainingPoints, completionPercent } (rounded integer, 0 when empty).',
      difficulty: 'advanced',
      runtimeMode: 'web',
      examMode: true,
      starterCode: { html: '', css: '', js: '' },
      solutionCode: {
        html: '',
        css: '',
        js: `function calculateSprintMetrics(tasks) {
  const list = Array.isArray(tasks) ? tasks : [];
  const totalPoints = list.reduce((sum, t) => sum + (t.points || 0), 0);
  const completedPoints = list
    .filter((t) => t.status === 'done')
    .reduce((sum, t) => sum + (t.points || 0), 0);
  const remainingPoints = totalPoints - completedPoints;
  const completionPercent = totalPoints === 0 ? 0 : Math.round((completedPoints / totalPoints) * 100);
  return { totalPoints, completedPoints, remainingPoints, completionPercent };
}`,
      },
      hints: [],
      rules: [
        {
          id: 'ex15-r1',
          description: 'Computes totalPoints, completedPoints, remainingPoints, and completionPercent accurately',
          ruleType: 'js_runtime_assert',
          target:
            'typeof calculateSprintMetrics === "function" && (() => { const m = calculateSprintMetrics([{ points: 5, status: "done" }, { points: 3, status: "done" }, { points: 2, status: "todo" }]); return m.totalPoints === 10 && m.completedPoints === 8 && m.remainingPoints === 2 && m.completionPercent === 80; })()',
        },
        {
          id: 'ex15-r2',
          description: 'Handles empty sprint safely without NaN',
          ruleType: 'js_runtime_assert',
          target:
            '(() => { const m = calculateSprintMetrics([]); return m.totalPoints === 0 && m.completedPoints === 0 && m.remainingPoints === 0 && m.completionPercent === 0; })()',
        },
      ],
    },
  },
];

export function getModuleExam(
  moduleId: number,
  language: AppLanguage = 'pl'
): (InteractiveExercise & { moduleId: number; xpReward: number; estimatedMinutes: number }) | null {
  const def = MODULE_EXAMS.find((e) => e.moduleId === moduleId);
  if (!def) return null;
  const localized = language === 'en' ? def.en : def.pl;
  return {
    ...localized,
    moduleId: def.moduleId,
    xpReward: def.xpReward,
    estimatedMinutes: def.estimatedMinutes,
  };
}
