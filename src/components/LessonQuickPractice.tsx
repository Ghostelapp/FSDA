import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { CodeEditor } from './CodeEditor';
import { taskFlowPractice } from '../data/taskFlowPractice';
import type { InteractiveExercise, User } from '../types';

type Localized = readonly [polish: string, english: string];

const practice: Record<string, {
  code: string;
  question: Localized;
  options: readonly Localized[];
  correct: number;
  explanation: Localized;
}> = {
  'js-1': {
    code: 'let tasks = 2;\ntasks = tasks + 1;\nconsole.log(tasks);',
    question: ['Co pojawi się w konsoli po dodaniu jednego zadania?', 'What will the console show after adding one task?'],
    options: [['3', '3'], ['2', '2'], ['21', '21']],
    correct: 0,
    explanation: ['Zmienna tasks zawiera liczbę. Dodanie 1 zwiększa jej wartość z 2 do 3.', 'The tasks variable holds a number. Adding 1 changes its value from 2 to 3.'],
  },
  'js-8': {
    code: 'function area(width, height) {\n  return width * height;\n}\nconst result = area(3, 4);',
    question: ['Jaką wartość ma zmienna result?', 'What is the value of result?'],
    options: [['7', '7'], ['12', '12'], ['undefined', 'undefined']],
    correct: 1,
    explanation: ['Funkcja mnoży 3 przez 4. Instrukcja return przekazuje 12 do zmiennej result.',
      'The function multiplies 3 by 4. The return statement hands 12 back to the caller.'],
  },
};

export function LessonQuickPractice({ lessonId, isEn, onStart, savedCode, onSave, onNext }: {
  lessonId: string;
  isEn: boolean;
  onStart: () => void;
  savedCode: User['savedCode'];
  onSave: (id: string, code: InteractiveExercise['starterCode']) => void;
  onNext: (lessonId: string | null) => void;
}) {
  const [selected, setSelected] = useState<number | null>(null);
  const [workshopOpen, setWorkshopOpen] = useState(false);
  const stage = taskFlowPractice(lessonId, isEn, savedCode);
  const item = practice[lessonId];
  if (!stage && !item) return null;

  if (stage) {
    const { exercise, step, next } = stage;
    const saved = savedCode[exercise.id];
    const activeFile = step === 1 ? 'html' : step === 2 ? 'css' : 'js';
    const previous = step === 2 ? savedCode['practice-taskflow-html'] : savedCode['practice-taskflow-css'];
    return (
      <section className="space-y-3 rounded-xl border border-indigo-500/30 bg-slate-900 p-4" aria-label="TaskFlow">
        <p className="text-xs font-medium text-indigo-300">TaskFlow · {step}/3</p>
        {!workshopOpen && (
          <>
            <h2 className="text-sm font-semibold text-slate-100">{exercise.title}</h2>
            <p className="text-sm text-slate-300">{exercise.instructions}</p>
          </>
        )}
        {step > 1 && <p className="text-xs text-slate-400">{previous
          ? (isEn ? 'Uses your earlier code.' : 'Korzystasz z kodu z poprzedniego kroku.')
          : (isEn ? 'Uses a sample for the earlier step.' : 'Poprzedni krok jest uzupełniony przykładowym kodem.')}</p>}
        <button type="button" aria-expanded={workshopOpen} onClick={() => setWorkshopOpen(open => !open)}
          className="min-h-11 rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white hover:bg-indigo-500">
          {workshopOpen ? (isEn ? 'Hide workshop' : 'Zwiń warsztat') : (isEn ? 'Open workshop' : 'Otwórz warsztat')}
        </button>
        {workshopOpen && (
          <CodeEditor
            exercise={exercise}
            editableFile={activeFile}
            mobileWorkshop
            practiceOnly
            savedCode={saved ? { ...exercise.starterCode, [activeFile]: saved[activeFile] } : undefined}
            onSuccess={code => onSave(exercise.id, code)}
          />
        )}
        {saved && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm text-emerald-300" role="status">{isEn ? 'TaskFlow step saved' : 'Zapisano etap TaskFlow'}</span>
            <button type="button" onClick={() => onNext(next)} className="min-h-11 px-2 text-sm font-semibold text-indigo-300 hover:underline">
              {next ? (isEn ? 'Next TaskFlow step' : 'Następny etap TaskFlow') : (isEn ? 'Open the full project' : 'Otwórz pełny projekt')}
            </button>
          </div>
        )}
      </section>
    );
  }
  if (!item) return null;

  const lang = isEn ? 1 : 0;
  const correct = selected === item.correct;

  return (
    <section className="space-y-3 rounded-xl border border-indigo-500/30 bg-slate-900 p-4" aria-label={isEn ? 'Quick practice' : 'Szybkie ćwiczenie'}>
      <h2 className="text-sm font-semibold text-indigo-300">{isEn ? 'Quick practice' : 'Szybkie ćwiczenie'}</h2>
      <pre className="fsda-keep-dark overflow-x-auto rounded-lg bg-slate-950 p-3 text-xs leading-relaxed text-slate-200"><code>{item.code}</code></pre>
      <fieldset className="min-w-0 space-y-2">
        <legend className="mb-2 text-sm font-medium">{item.question[lang]}</legend>
        {item.options.map((option, index) => (
          <button key={option[0]} type="button" aria-pressed={selected === index} onClick={() => setSelected(index)}
            className={`min-h-11 w-full rounded-lg border px-3 text-left text-sm ${selected === index
              ? 'border-indigo-400 bg-indigo-500/15'
              : 'border-slate-700 hover:border-indigo-400'}`}>
            {option[lang]}
          </button>
        ))}
      </fieldset>
      <p className="text-sm text-slate-300" role="status">
        {selected !== null && (correct
          ? item.explanation[lang]
          : isEn ? 'Try another answer. Read the code one line at a time.' : 'Spróbuj ponownie. Przeczytaj kod po jednej linii.')}
      </p>
      <button type="button" onClick={onStart} className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white hover:bg-indigo-500 sm:w-auto">
        {isEn ? 'Open the editor' : 'Otwórz edytor'}
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </button>
    </section>
  );
}
