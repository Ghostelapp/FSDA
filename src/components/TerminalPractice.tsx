import React from 'react';
import { type Lab, root } from '../utils/terminalLab';

export const tasks = [
  ['navigate', 'Wejdź do katalogu src', 'Enter src', 'cd ~/app/src'],
  ['mkdir', 'Utwórz folder notes', 'Create notes', 'mkdir ~/app/notes'],
  ['touch', 'Utwórz plik todo.txt', 'Create todo.txt', 'touch ~/app/notes/todo.txt'],
  ['write', 'Zapisz w nim zadanie', 'Write a task', 'echo "Test API" > ~/app/notes/todo.txt'],
  ['copy', 'Skopiuj zadanie', 'Copy the task', 'cp ~/app/notes/todo.txt ~/app/notes/copy.txt'],
  ['remove', 'Usuń kopię', 'Remove the copy', 'rm ~/app/notes/copy.txt'],
  ['conflict', 'Wywołaj konflikt Git', 'Create a Git conflict', ''],
  ['resolve', 'Rozwiąż konflikt i zatwierdź', 'Resolve and commit', ''],
];
export const scenario = [
  'cd ~/app',
  'git init',
  'echo base > plan.txt',
  'git add .',
  'git commit -m "base"',
  'git switch -c feature/plan',
  'echo feature > plan.txt',
  'git add plan.txt',
  'git commit -m "feature"',
  'git switch main',
  'echo main > plan.txt',
  'git add plan.txt',
  'git commit -m "main"',
  'git merge feature/plan',
  'cat plan.txt',
  'echo "main + feature" > plan.txt',
  'git add plan.txt',
  'git commit -m "resolve"',
];
type Props = { s: Lab; en: boolean; insert: (cmd: string) => void };
export function TerminalPractice({ s, en, insert }: Props) {
  const button = (cmd: string) => (
    <button
      type="button"
      key={cmd}
      className="block text-left font-mono break-all text-sky-300 hover:underline py-1.5"
      onClick={() => insert(cmd)}
    >
      {cmd}
    </button>
  );
  return (
    <section className="rounded-2xl bg-slate-900 border border-slate-700 p-4 text-slate-200 text-sm space-y-3">
      <h3 className="font-bold">
        {en ? 'Practice' : 'Trening'} · {s.badges.size}/{tasks.length}
      </h3>
      <p className="text-xs text-slate-400">
        {en
          ? 'Session only, no XP. Click a command and press Enter.'
          : 'Tylko w tej sesji, bez XP. Kliknij polecenie i naciśnij Enter.'}
      </p>
      {tasks.map(([id, pl, english, cmd]) => (
        <div key={id}>
          <span className={s.badges.has(id) ? 'text-emerald-300' : ''}>
            {s.badges.has(id) ? '✓' : '○'} {en ? english : pl}
          </span>
          {cmd && button(cmd)}
        </div>
      ))}
      <details>
        <summary className="cursor-pointer text-sky-200">
          {en ? 'Conflict walkthrough' : 'Konflikt krok po kroku'}
        </summary>
        <p className="my-2">
          {en
            ? 'Start in a fresh session. Both branches edit plan.txt. Compare the markers, keep both ideas, stage and commit.'
            : 'Zacznij w świeżej sesji. Obie gałęzie zmienią plan.txt. Porównaj znaczniki, zachowaj oba pomysły, dodaj plik i zatwierdź.'}
        </p>
        {scenario.map((cmd, i) => (
          <div key={i} className="flex items-center gap-2">
            <span className="text-xs text-slate-400">{i + 1}</span>
            {button(cmd)}
          </div>
        ))}
      </details>
    </section>
  );
}
export function BranchGraph({ s, en, insert }: Props) {
  if (!s.repo) return null;
  const commits = s.commits.slice(-20).reverse();
  const row = 44;
  return (
    <section className="rounded-xl border border-slate-700 p-3 text-xs bg-slate-950 text-slate-200">
      <h3 className="font-semibold mb-2">
        {en ? 'Branches · last 20 commits' : 'Gałęzie · ostatnie 20 commitów'}
      </h3>
      <div className="flex gap-2 flex-wrap">
        {[...s.heads].map(([name, id]) => (
          <button
            type="button"
            key={name}
            onClick={() => insert('git switch ' + name)}
            className={'rounded px-2 py-2 break-all ' + (name === s.branch ? 'bg-sky-900' : 'bg-slate-800')}
          >
            {name === s.branch ? 'HEAD → ' : ''}
            {name} · {id || '—'}
          </button>
        ))}
      </div>
      {s.merge && (
        <p role="status" className="mt-2 text-amber-300 break-all">
          {en ? 'Merge in progress' : 'Scalanie w toku'} ·{' '}
          {[...s.merge.conflicts].map((p) => p.slice(root.length + 1)).join(', ') || 'git commit -m "merge"'}
        </p>
      )}
      <div className="relative max-h-52 overflow-auto mt-2">
        <svg className="absolute left-0 top-0" width="56" height={row * commits.length} aria-hidden="true">
          {commits.map((c, i) =>
            c.parents.map((id, j) => {
              const y = i * row + 22,
                end = commits.findIndex((k) => k.id === id) * row + 22;
              if (end < 0) return null;
              const x = j ? 50 : end - y > row ? 30 : 8;
              return (
                <path
                  key={c.id + id}
                  d={`M8 ${y} C${x} ${y}, ${x} ${end}, 8 ${end}`}
                  stroke={j ? '#c4b5fd' : '#38bdf8'}
                  strokeWidth={2}
                  fill="none"
                />
              );
            }),
          )}
          {commits.map((c, i) => (
            <circle
              key={c.id}
              cx={8}
              cy={i * row + 22}
              r={5}
              fill={c.parents.length === 2 ? '#c4b5fd' : '#38bdf8'}
            />
          ))}
        </svg>
        {commits.map((c) => (
          <div key={c.id} className="ml-14 h-11 flex flex-col justify-center">
            <span className="truncate" title={c.msg}>
              {c.msg}
            </span>
            <code className="text-slate-400 truncate">
              {c.id} {c.parents.length ? '← ' + c.parents.join(' + ') : ''}
            </code>
          </div>
        ))}
      </div>
    </section>
  );
}
