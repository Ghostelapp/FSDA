import React, { useState, useMemo } from 'react';
import { interviewDrills } from '../data/interviewDrills';
import { CodeEditor } from './CodeEditor';
import type { InteractiveExercise } from '../types';

export function InterviewDrills({ en }: { en: boolean }) {
  const tasks = useMemo(() => interviewDrills(en), [en]);
  const [index, select] = useState(0);
  const [visited, visit] = useState(false);
  const [drafts, save] = useState<Record<number, InteractiveExercise['starterCode']>>({});
  const [passed, mark] = useState<number[]>([]);
  const task = tasks[index];
  return (
    <details
      onToggle={(e) => {
        if (e.currentTarget.open) visit(true);
      }}
      className="p-4 border border-slate-700 bg-slate-900 rounded-xl text-sm text-slate-200"
    >
      <summary className="cursor-pointer font-bold">
        {en ? 'Job practice' : 'Trening rekrutacyjny'} · {passed.length}/{tasks.length}
      </summary>
      {visited && (
        <div className="space-y-3 mt-4">
          <p>
            {en
              ? 'Practice only. No XP or hearts. Drafts last until you leave this view.'
              : 'Trening bez XP i utraty serc. Wersje robocze pozostają do wyjścia z tego widoku.'}
          </p>
          <div className="flex flex-wrap gap-2">
            {tasks.map((t, i) => (
              <button
                type="button"
                key={t.id}
                aria-pressed={i === index}
                className={
                  'min-h-11 rounded-lg px-3 ' + (i === index ? 'bg-sky-300 text-slate-950' : 'bg-slate-800')
                }
                onClick={() => select(i)}
              >
                {passed.includes(i) ? '✓ ' : ''}
                {t.title}
              </button>
            ))}
          </div>
          <p>{task.task}</p>
          <CodeEditor
            key={task.id}
            exercise={task}
            practiceOnly
            savedCode={drafts[index]}
            onCodeChange={(v) => save((old) => ({ ...old, [index]: v }))}
            onSuccess={() => mark((old) => (old.includes(index) ? old : [...old, index]))}
          />
        </div>
      )}
    </details>
  );
}
