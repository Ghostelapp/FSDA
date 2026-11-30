import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { CodeEditor } from './CodeEditor';
import { ExerciseRuntimeMode, InteractiveExercise } from '../types';
import { Terminal } from 'lucide-react';

interface SandboxTemplate {
  title: string;
  runtimeMode: ExerciseRuntimeMode;
  html: string;
  css: string;
  js: string;
  task: string;
}

const SANDBOX_TEMPLATES_PL: Record<string, SandboxTemplate> = {
  reactTsx: {
    title: 'React 19 + TypeScript (TSX) — Interaktywny Licznik i Lista',
    runtimeMode: 'react-tsx',
    task: 'Prawdziwe środowisko React + TypeScript (TSX): edytuj komponenty, sprawdzaj typy na żywo i obserwuj natychmiastowy re-render stanu.',
    html: `<div id="root"></div>`,
    css: `body {
  font-family: system-ui, sans-serif;
  padding: 24px;
  background: #f8fafc;
  color: #0f172a;
}
.card {
  max-width: 420px;
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 16px;
  padding: 20px;
  box-shadow: 0 10px 25px -10px rgb(15 23 42 / 0.12);
}
.badge {
  display: inline-block;
  font-size: 12px;
  font-weight: 700;
  color: #4f46e5;
  background: #eef2ff;
  padding: 4px 10px;
  border-radius: 999px;
}
.row {
  display: flex;
  gap: 8px;
  margin-top: 12px;
}
button {
  background: #4f46e5;
  color: white;
  border: none;
  padding: 8px 14px;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
}
button.secondary {
  background: #e2e8f0;
  color: #0f172a;
}`,
    js: `import React, { useState, useEffect } from 'react';

interface CounterProps {
  title: string;
  initialCount: number;
}

function CounterCard({ title, initialCount }: CounterProps) {
  const [count, setCount] = useState<number>(initialCount);

  useEffect(() => {
    console.log('Aktualny stan licznika:', count);
  }, [count]);

  return (
    <section className="card">
      <span className="badge">React + TypeScript TSX</span>
      <h2>{title}</h2>
      <p>Kliknięcia: <strong id="count-val">{count}</strong></p>
      <div className="row">
        <button id="inc" type="button" onClick={() => setCount((c) => c + 1)}>
          +1 Dodaj
        </button>
        <button
          id="reset"
          type="button"
          className="secondary"
          onClick={() => setCount(initialCount)}
        >
          Reset
        </button>
      </div>
    </section>
  );
}

export default function App() {
  return <CounterCard title="Interaktywny Licznik React" initialCount={0} />;
}`,
  },

  typescript: {
    title: 'TypeScript — Interfejsy, Unie i Walidacja Typów',
    runtimeMode: 'typescript',
    task: 'Środowisko TypeScript z kontrolą typów na żywo (TS2322, TS2345, TS2540, TS2741). Spróbuj zmienić typ pola, aby zobaczyć diagnostykę kompilatora.',
    html: `<main id="output"></main>`,
    css: `body {
  font-family: system-ui, sans-serif;
  padding: 24px;
  background: #f8fafc;
  color: #0f172a;
}
.box {
  background: white;
  border: 1px solid #cbd5e1;
  border-radius: 12px;
  padding: 16px;
  max-width: 440px;
}`,
    js: `type Role = 'student' | 'mentor' | 'admin';

interface DeveloperProfile {
  readonly id: number;
  name: string;
  role: Role;
  xp: number;
}

function formatSummary(user: DeveloperProfile): string {
  return \`\${user.name} (\${user.role}) — \${user.xp} XP\`;
}

const profile: DeveloperProfile = {
  id: 1,
  name: 'Anna Nowak',
  role: 'mentor',
  xp: 1250,
};

const summary: string = formatSummary(profile);
console.log(summary);
const out = document.getElementById('output');
if (out) {
  out.innerHTML = \`<div class="box"><h2>TypeScript Ready</h2><p>\${summary}</p></div>\`;
}`,
  },

  empty: {
    title: 'Czysty Projekt HTML5 / CSS / JS',
    runtimeMode: 'web',
    task: 'Pusta piaskownica do swobodnego eksperymentowania i prototypowania.',
    html: `<!DOCTYPE html>
<html lang="pl">
<head>
  <meta charset="UTF-8">
  <title>Laboratorium Kodowania</title>
</head>
<body>
  <h1>Witaj w Piaskownicy Kodu!</h1>
  <p>Edytuj kod w zakładkach po lewej i obserwuj podgląd na żywo.</p>
  <button id="btn" type="button">Kliknij mnie</button>
</body>
</html>`,
    css: `body {
  font-family: system-ui, sans-serif;
  padding: 30px;
  background: #f8fafc;
  color: #0f172a;
}
h1 {
  color: #4f46e5;
}
button {
  background: #4f46e5;
  color: white;
  border: none;
  padding: 10px 18px;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
  transition: background 0.2s;
}
button:hover {
  background: #4338ca;
}`,
    js: `document.getElementById('btn').addEventListener('click', (e) => {
  const timeStr = new Date().toLocaleTimeString();
  e.target.textContent = "Kliknięto o " + timeStr;
  console.log("Przycisk został kliknięty o: " + timeStr);
});
console.log("Laboratorium gotowe do pracy.");`,
  },

  form: {
    title: 'Dostępny Formularz Walidowany',
    runtimeMode: 'web',
    task: 'Szablon semantycznego formularza rejestracji z walidacją pól i etykietami label.',
    html: `<form id="sampleForm">
  <h2>Rejestracja Kursanta</h2>
  <div class="field">
    <label for="uName">Imię i nazwisko</label>
    <input type="text" id="uName" required placeholder="Jan Kowalski">
  </div>
  <div class="field">
    <label for="uMail">Adres E-mail</label>
    <input type="email" id="uMail" required placeholder="jan@example.com">
  </div>
  <button type="submit">Zapisz się</button>
</form>`,
    css: `body { font-family: system-ui; padding: 24px; background: #f1f5f9; }
form { background: white; max-width: 360px; padding: 24px; border-radius: 12px; box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1); }
h2 { margin-top: 0; color: #1e293b; font-size: 1.25rem; }
.field { margin-bottom: 16px; }
label { display: block; font-size: 0.85rem; font-weight: 600; color: #475569; margin-bottom: 6px; }
input { width: 100%; box-sizing: border-box; padding: 8px 12px; border: 1px solid #cbd5e1; border-radius: 6px; font-size: 0.95rem; }
input:focus { outline: 2px solid #6366f1; border-color: transparent; }
button { width: 100%; background: #6366f1; color: white; border: none; padding: 10px; border-radius: 6px; font-weight: bold; cursor: pointer; }`,
    js: `document.getElementById('sampleForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const name = document.getElementById('uName').value;
  const email = document.getElementById('uMail').value;
  console.log("Wysłano dane formularza:", { name, email });
});`,
  },
};

const SANDBOX_TEMPLATES_EN: Record<string, SandboxTemplate> = {
  reactTsx: {
    title: 'React 19 + TypeScript (TSX) — Interactive Counter',
    runtimeMode: 'react-tsx',
    task: 'Real React + TypeScript (TSX) sandbox: edit typed components, see instant static type diagnostics, and test live hook re-renders.',
    html: `<div id="root"></div>`,
    css: `body {
  font-family: system-ui, sans-serif;
  padding: 24px;
  background: #f8fafc;
  color: #0f172a;
}
.card {
  max-width: 420px;
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 16px;
  padding: 20px;
  box-shadow: 0 10px 25px -10px rgb(15 23 42 / 0.12);
}
.badge {
  display: inline-block;
  font-size: 12px;
  font-weight: 700;
  color: #4f46e5;
  background: #eef2ff;
  padding: 4px 10px;
  border-radius: 999px;
}
.row {
  display: flex;
  gap: 8px;
  margin-top: 12px;
}
button {
  background: #4f46e5;
  color: white;
  border: none;
  padding: 8px 14px;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
}
button.secondary {
  background: #e2e8f0;
  color: #0f172a;
}`,
    js: `import React, { useState, useEffect } from 'react';

interface CounterProps {
  title: string;
  initialCount: number;
}

function CounterCard({ title, initialCount }: CounterProps) {
  const [count, setCount] = useState<number>(initialCount);

  useEffect(() => {
    console.log('Current counter state:', count);
  }, [count]);

  return (
    <section className="card">
      <span className="badge">React + TypeScript TSX</span>
      <h2>{title}</h2>
      <p>Clicks: <strong id="count-val">{count}</strong></p>
      <div className="row">
        <button id="inc" type="button" onClick={() => setCount((c) => c + 1)}>
          +1 Add
        </button>
        <button
          id="reset"
          type="button"
          className="secondary"
          onClick={() => setCount(initialCount)}
        >
          Reset
        </button>
      </div>
    </section>
  );
}

export default function App() {
  return <CounterCard title="Interactive React Counter" initialCount={0} />;
}`,
  },

  typescript: {
    title: 'TypeScript — Interfaces, Unions & Type Checking',
    runtimeMode: 'typescript',
    task: 'Live TypeScript playground with static type diagnostics (TS2322, TS2345, TS2540, TS2741). Try passing the wrong type to see compiler errors.',
    html: `<main id="output"></main>`,
    css: `body {
  font-family: system-ui, sans-serif;
  padding: 24px;
  background: #f8fafc;
  color: #0f172a;
}
.box {
  background: white;
  border: 1px solid #cbd5e1;
  border-radius: 12px;
  padding: 16px;
  max-width: 440px;
}`,
    js: `type Role = 'student' | 'mentor' | 'admin';

interface DeveloperProfile {
  readonly id: number;
  name: string;
  role: Role;
  xp: number;
}

function formatSummary(user: DeveloperProfile): string {
  return \`\${user.name} (\${user.role}) — \${user.xp} XP\`;
}

const profile: DeveloperProfile = {
  id: 1,
  name: 'Alex Morgan',
  role: 'mentor',
  xp: 1250,
};

const summary: string = formatSummary(profile);
console.log(summary);
const out = document.getElementById('output');
if (out) {
  out.innerHTML = \`<div class="box"><h2>TypeScript Ready</h2><p>\${summary}</p></div>\`;
}`,
  },

  empty: {
    title: 'Blank HTML5 / CSS / JS Starter',
    runtimeMode: 'web',
    task: 'Open coding sandbox for free prototyping, UI experiments, and instant DOM testing.',
    html: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Coding Lab</title>
</head>
<body>
  <h1>Welcome to the Code Sandbox!</h1>
  <p>Edit code in the editor tabs on the left and watch the live preview update.</p>
  <button id="btn" type="button">Click me</button>
</body>
</html>`,
    css: `body {
  font-family: system-ui, sans-serif;
  padding: 30px;
  background: #f8fafc;
  color: #0f172a;
}
h1 {
  color: #4f46e5;
}
button {
  background: #4f46e5;
  color: white;
  border: none;
  padding: 10px 18px;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
  transition: background 0.2s;
}
button:hover {
  background: #4338ca;
}`,
    js: `document.getElementById('btn').addEventListener('click', (e) => {
  const timeStr = new Date().toLocaleTimeString();
  e.target.textContent = "Clicked at " + timeStr;
  console.log("Button clicked at: " + timeStr);
});
console.log("Sandbox workspace ready.");`,
  },

  form: {
    title: 'Accessible Validated Form',
    runtimeMode: 'web',
    task: 'Semantic signup form template featuring paired labels and native field validation.',
    html: `<form id="sampleForm">
  <h2>Student Registration</h2>
  <div class="field">
    <label for="uName">Full Name</label>
    <input type="text" id="uName" required placeholder="Jane Doe">
  </div>
  <div class="field">
    <label for="uMail">Email Address</label>
    <input type="email" id="uMail" required placeholder="jane@example.com">
  </div>
  <button type="submit">Register</button>
</form>`,
    css: `body { font-family: system-ui; padding: 24px; background: #f1f5f9; }
form { background: white; max-width: 360px; padding: 24px; border-radius: 12px; box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1); }
h2 { margin-top: 0; color: #1e293b; font-size: 1.25rem; }
.field { margin-bottom: 16px; }
label { display: block; font-size: 0.85rem; font-weight: 600; color: #475569; margin-bottom: 6px; }
input { width: 100%; box-sizing: border-box; padding: 8px 12px; border: 1px solid #cbd5e1; border-radius: 6px; font-size: 0.95rem; }
input:focus { outline: 2px solid #6366f1; border-color: transparent; }
button { width: 100%; background: #6366f1; color: white; border: none; padding: 10px; border-radius: 6px; font-weight: bold; cursor: pointer; }`,
    js: `document.getElementById('sampleForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const name = document.getElementById('uName').value;
  const email = document.getElementById('uMail').value;
  console.log("Form submitted:", { name, email });
});`,
  },
};

export const SandboxView: React.FC = () => {
  const { language } = useApp();
  const isEn = language === 'en';
  const [currentTemplateKey, setCurrentTemplateKey] = useState<string>('reactTsx');

  const templates = isEn ? SANDBOX_TEMPLATES_EN : SANDBOX_TEMPLATES_PL;
  const tpl = templates[currentTemplateKey] || templates['reactTsx'];

  const sandboxExercise: InteractiveExercise = {
    id: `sandbox-${currentTemplateKey}`,
    title: tpl.title,
    instructions: tpl.task,
    task: tpl.task,
    runtimeMode: tpl.runtimeMode,
    starterCode: {
      html: tpl.html,
      css: tpl.css,
      js: tpl.js,
    },
    solutionCode: {
      html: tpl.html,
      css: tpl.css,
      js: tpl.js,
    },
    hints: [
      isEn
        ? 'Edit code freely or switch runtime mode (HTML/CSS/JS, TypeScript, React TSX) to test live rendering and type checking.'
        : 'Edytuj kod dowolnie lub przełącz środowisko (HTML/CSS/JS, TypeScript, React TSX), aby przetestować renderowanie i kontrolę typów.',
    ],
    rules:
      tpl.runtimeMode === 'web'
        ? [
            {
              id: 'sb-1',
              description: isEn ? 'HTML markup is present' : 'Struktura HTML istnieje',
              ruleType: 'html_contains',
              target: '<',
            },
          ]
        : [
            {
              id: 'sb-ts',
              description: isEn
                ? 'TypeScript static type check passes with 0 errors'
                : 'Kontrola typów TypeScript przechodzi bez błędów',
              ruleType: 'ts_typecheck_pass',
              target: tpl.runtimeMode,
            },
          ],
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-amber-400 uppercase tracking-wider">
            <Terminal className="h-4 w-4" />
            <span>
              {isEn ? 'Coding Lab & Prototyping' : 'Laboratorium Kodowania & Prototypowania'}
            </span>
          </div>
          <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            {isEn ? 'Interactive Code Sandbox' : 'Interaktywna Piaskownica Kodu'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 mt-1">
            {isEn
              ? 'Experiment safely with HTML5, CSS3, TypeScript, and React TSX inside a CSP-isolated sandbox with live type diagnostics.'
              : 'Testuj bezpiecznie HTML5, CSS3, TypeScript oraz React TSX w izolowanej piaskownicy CSP z kontrolą typów na żywo.'}
          </p>
        </div>

        {/* Template Selector */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400 font-medium">
            {isEn ? 'Template:' : 'Szablon:'}
          </span>
          <select
            aria-label={isEn ? 'Sandbox template' : 'Szablon piaskownicy'}
            value={currentTemplateKey}
            onChange={(e) => setCurrentTemplateKey(e.target.value)}
            className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="reactTsx">
              {isEn ? 'React 19 + TypeScript (TSX)' : 'React 19 + TypeScript (TSX)'}
            </option>
            <option value="typescript">
              {isEn ? 'TypeScript Type Checking' : 'TypeScript — Kontrola typów'}
            </option>
            <option value="empty">
              {isEn ? 'Blank HTML5 Starter' : 'Czysty projekt HTML5'}
            </option>
            <option value="form">
              {isEn ? 'Validated Signup Form' : 'Formularz z walidacją'}
            </option>
          </select>
        </div>
      </div>

      <CodeEditor
        key={`${currentTemplateKey}-${language}`}
        exercise={sandboxExercise}
        allowRuntimeSwitch={true}
      />
    </div>
  );
};
