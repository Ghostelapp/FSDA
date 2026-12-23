import { useState } from 'react';
import { ArrowRight } from 'lucide-react';

type Localized = readonly [polish: string, english: string];

const practice: Record<string, {
  code: string | Localized;
  question: Localized;
  options: readonly Localized[];
  correct: number;
  explanation: Localized;
}> = {
  'html-7': {
    code: [
      '<h1>TaskFlow</h1>\n<p><strong>Pierwsze</strong> zadanie</p>',
      '<h1>TaskFlow</h1>\n<p><strong>First</strong> task</p>',
    ],
    question: ['Które słowo w akapicie ma podkreślone znaczenie?', 'Which word in the paragraph is marked as important?'],
    options: [['TaskFlow', 'TaskFlow'], ['Pierwsze', 'First'], ['zadanie', 'task']],
    correct: 1,
    explanation: ['Znacznik <strong> nadaje znaczenie tylko słowu, które znajduje się wewnątrz niego.', 'The <strong> element marks only the word inside it as important.'],
  },
  'css-7': {
    code: '.task {\n  color: navy;\n  background-color: white;\n}',
    question: ['Jaki kolor będzie miał tekst karty z klasą task?', 'What color will the text be inside a card with the task class?'],
    options: [['Biały', 'White'], ['Czarny', 'Black'], ['Granatowy', 'Navy']],
    correct: 2,
    explanation: ['color zmienia tekst. background-color ustawia tło, które w tym przykładzie jest białe.', 'color changes the text. background-color sets the background, which is white here.'],
  },
  'js-1': {
    code: 'let tasks = 2;\ntasks = tasks + 1;\nconsole.log(tasks);',
    question: ['Co pojawi się w konsoli po dodaniu jednego zadania?', 'What will the console show after adding one task?'],
    options: [['3', '3'], ['2', '2'], ['21', '21']],
    correct: 0,
    explanation: ['Zmienna tasks zawiera liczbę. Dodanie 1 zwiększa jej wartość z 2 do 3.', 'The tasks variable holds a number. Adding 1 changes its value from 2 to 3.'],
  },
};

export function LessonQuickPractice({ lessonId, isEn, onStart }: {
  lessonId: string;
  isEn: boolean;
  onStart: () => void;
}) {
  const [selected, setSelected] = useState<number | null>(null);
  const item = practice[lessonId];
  if (!item) return null;

  const lang = isEn ? 1 : 0;
  const correct = selected === item.correct;

  return (
    <section className="space-y-3 rounded-xl border border-indigo-500/30 bg-slate-900 p-4" aria-label={isEn ? 'Quick practice' : 'Szybkie ćwiczenie'}>
      <h2 className="text-sm font-semibold text-indigo-300">{isEn ? 'TaskFlow · Quick practice' : 'TaskFlow · Szybkie ćwiczenie'}</h2>
      <pre className="fsda-keep-dark overflow-x-auto rounded-lg bg-slate-950 p-3 text-xs leading-relaxed text-slate-200"><code>{typeof item.code === 'string' ? item.code : item.code[lang]}</code></pre>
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
