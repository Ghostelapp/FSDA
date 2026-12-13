import React, { useState } from 'react';
import { projectExam } from '../data/projectExam';

export function ProjectExam({ id, en }: { id: number; en: boolean }) {
  const cases = projectExam[id - 1];
  const [answers, set] = useState<boolean[]>([]);
  if (!cases) return null;
  const n = answers.length;
  const l = Number(en);
  return (
    <details className="rounded-xl border border-slate-700 p-3 text-sm text-slate-200">
      <summary className="cursor-pointer font-semibold">
        Taskboard · {en ? 'Extra exam round' : 'Dodatkowa runda egzaminu'} · {n}/{cases.length}
      </summary>
      <p className="my-2 text-xs text-slate-400">
        {en
          ? 'Optional. No effect on XP or your exam result.'
          : 'Dobrowolna. Bez wpływu na XP i zaliczenie egzaminu.'}
      </p>
      <div aria-live="polite">
        {n < cases.length ? (
          <>
            <p>{cases[n][l]}</p>
            {[true, false].map((v) => (
              <button
                type="button"
                className="mr-3 mt-2 rounded-lg border border-slate-600 px-4 py-2"
                key={String(v)}
                onClick={() => set([...answers, v])}
              >
                {v ? (en ? 'True' : 'Prawda') : en ? 'False' : 'Fałsz'}
              </button>
            ))}
          </>
        ) : (
          <>
            <strong>
              {en ? 'Score' : 'Wynik'} · {answers.filter((v, j) => v === cases[j][2]).length}/{n}
            </strong>
            {cases.map((c, j) => (
              <p key={j} className="my-2">
                {answers[j] === c[2] ? '✓' : '✗'} {c[l]}{' '}
                <strong>{c[2] ? (en ? 'True.' : 'Prawda.') : en ? 'False.' : 'Fałsz.'}</strong> {c[3 + l]}
              </p>
            ))}
            <button type="button" onClick={() => set([])} className="text-sky-300 py-2">
              {en ? 'Try again' : 'Spróbuj ponownie'}
            </button>
          </>
        )}
      </div>
    </details>
  );
}
