import React, { useEffect, useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import type { Lesson, QuizQuestion } from '../types';
import { labTrace } from '../data/labTrace';
import { labs } from '../data/lessonLabs';
import { reactLab } from '../data/reactLab';
import { readReviews, schedule } from '../utils/lessonReview';
import { CodeEditor } from './CodeEditor';

const panel = 'rounded-2xl border border-slate-700 bg-slate-900 p-4 space-y-3 text-sm text-slate-200 min-w-0';
const button =
  'rounded-xl border border-slate-600 px-4 py-2 min-h-11 hover:bg-slate-700 focus-visible:ring-2 focus-visible:ring-sky-300 disabled:opacity-70 break-all';
const primary = 'rounded-xl bg-sky-300 text-slate-950 font-semibold px-4 py-2 min-h-11 hover:bg-sky-200';

type Props = { lesson: Lesson; en: boolean; uid: string };

function shuffle(options: string[]) {
  const values = [...new Set(options)];
  for (let i = values.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [values[i], values[j]] = [values[j], values[i]];
  }
  return values;
}

function Challenge({
  lesson,
  en,
  uid,
  item,
  quiz,
  advance,
  label,
  review = false,
}: Props & {
  item: string;
  quiz?: QuizQuestion;
  advance: () => void;
  label: string;
  review?: boolean;
}) {
  const [picked, pick] = useState<string>();
  const [failed, setFailed] = useState(false);
  const reduce = useReducedMotion();
  const repair = item === 'repair';
  const [source, original, fix, alt, initial, goal, other, pl, english] = labs[lesson.id] ?? [];
  const answer = quiz ? quiz.options[quiz.correctAnswer] : repair ? fix : initial;
  const [options] = useState(() => shuffle(quiz?.options ?? (repair ? [fix, alt] : [initial, goal, other])));
  const correct = picked === answer;
  const shown = picked !== undefined;
  const fragment = repair && shown ? picked : original;
  const result = repair ? (correct ? goal : other) : initial;
  const print = (s: string) => (s.trim() ? s : en ? 'Remove fragment' : 'Usuń fragment');
  const trace = quiz ? [] : labTrace(lesson.id, fragment);
  const [frame, setFrame] = useState(0);
  const prompt =
    quiz?.question ??
    (repair
      ? (en ? 'Change the highlight to get ' : 'Zmień wyróżniony fragment, aby uzyskać ') + goal
      : en
        ? 'Predict the result'
        : 'Przewidź wynik');
  function choose(value: string) {
    if (shown) return;
    pick(value);
    if (review || value !== answer) setFailed(schedule(uid, lesson.id, item, value === answer) === false);
  }
  return (
    <>
      <h3 className="font-semibold text-white break-words">{prompt}</h3>
      {!quiz && (
        <pre
          className="rounded-xl bg-slate-950 p-3 whitespace-pre-wrap break-all leading-7 text-slate-200"
          dir="ltr"
        >
          {source.split('§').map((part, i) => (
            <React.Fragment key={i}>
              {i > 0 && (
                <motion.mark
                  key={String(picked)}
                  initial={shown && !reduce ? { opacity: 0.25 } : false}
                  animate={{ opacity: 1 }}
                  className="rounded px-1 text-sky-100 bg-sky-800"
                >
                  {print(fragment)}
                </motion.mark>
              )}
              {part}
            </React.Fragment>
          ))}
          {shown && (
            <motion.div
              initial={reduce ? false : { opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              className="mt-2 border-t border-slate-700 pt-2 text-sky-300"
            >
              → {result}
            </motion.div>
          )}
        </pre>
      )}
      {shown && trace.length > 0 && (
        <div className="flex flex-wrap gap-2 items-center">
          <button type="button" className={button} onClick={() => setFrame((frame + 1) % trace.length)}>
            {frame === trace.length - 1
              ? en
                ? 'Replay'
                : 'Od początku'
              : en
                ? 'Next step'
                : 'Następny krok'}{' '}
            · {frame + 1}/{trace.length}
          </button>
          <motion.code
            aria-live="polite"
            key={frame}
            initial={reduce ? false : { opacity: 0, x: 8 }}
            animate={{ opacity: 1, x: 0 }}
          >
            {trace[frame]}
          </motion.code>
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        {options.map((value) => (
          <button
            type="button"
            className={button + (shown && value === answer ? ' bg-emerald-900' : '')}
            key={value}
            disabled={shown}
            onClick={() => choose(value)}
          >
            {shown && value === answer ? '✓ ' : picked === value ? '✗ ' : ''}
            {print(value)}
          </button>
        ))}
      </div>
      <div aria-live="polite">
        {shown && (
          <div className="space-y-3">
            <p>
              <strong>
                {correct
                  ? en
                    ? 'Correct. '
                    : 'Dobrze. '
                  : (en ? 'Correct answer — ' : 'Poprawna odpowiedź — ') + print(answer) + '. '}
              </strong>
              {quiz?.explanation || (en ? english : pl)}
            </p>
            {failed && (
              <p>
                {en ? 'Cannot save reviews on this device.' : 'Nie udało się zapisać powtórek na urządzeniu.'}
              </p>
            )}
            {!failed && !correct && (
              <p>{en ? 'Review in 24 hours on this device.' : 'Powtórka za 24 godziny na tym urządzeniu.'}</p>
            )}
            <button type="button" className={primary} onClick={advance}>
              {label}
            </button>
          </div>
        )}
      </div>
    </>
  );
}

export function LessonScene(props: Props) {
  const { lesson, en } = props;
  const [step, setStep] = useState(0);
  const [open, setOpen] = useState(false);
  const [started, start] = useState(false);
  const drill = useMemo(() => reactLab(lesson.id, en), [lesson.id, en]);
  const reduce = useReducedMotion();
  const lab = labs[lesson.id];
  if (!lab) return null;
  const [source, original, fix, , initial, goal] = lab;
  return (
    <section className={panel}>
      <div className="flex items-center justify-between text-xs text-slate-300">
        <span>{en ? 'Practice · No XP or hearts' : 'Trening · Bez XP i utraty serc'}</span>
        <span>{step + 1} / 3</span>
      </div>
      <div className="flex gap-1">
        {[0, 1, 2].map((n) => (
          <div key={n} className={'h-1 flex-1 rounded ' + (n <= step ? 'bg-sky-400' : 'bg-slate-700')} />
        ))}
      </div>
      {step < 2 ? (
        <Challenge
          key={step}
          {...props}
          item={step ? 'repair' : 'predict'}
          advance={() => setStep(step + 1)}
          label={step ? (en ? 'Compare results' : 'Porównaj wyniki') : en ? 'Fix the code' : 'Napraw kod'}
        />
      ) : (
        <>
          <h3 className="font-semibold">{en ? 'What changed?' : 'Co się zmieniło?'}</h3>
          {[original, fix].map((value, i) => (
            <motion.div
              key={value}
              initial={reduce ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.35 }}
              className="rounded-xl bg-slate-950 p-3 break-all"
            >
              <code className="whitespace-pre-wrap">{source.replaceAll('§', value)}</code>
              <strong className="block text-sky-300">→ {i ? goal : initial}</strong>
            </motion.div>
          ))}
          <button type="button" className={button} onClick={() => setStep(0)}>
            {en ? 'Repeat' : 'Powtórz'}
          </button>
        </>
      )}
      {drill && (
        <>
          <button
            type="button"
            aria-expanded={open}
            className="block text-sky-300 font-semibold py-2"
            onClick={() => {
              start(true);
              setOpen(!open);
            }}
          >
            {open ? '− ' : '+ '}
            {drill.title} · TSX
          </button>
          {started && (
            <div hidden={!open}>
              <p className="mb-2">{drill.task}</p>
              <CodeEditor practiceOnly exercise={drill} />
            </div>
          )}
        </>
      )}
    </section>
  );
}

export function ScheduledReviews({ lessons, uid, en }: { lessons: Lesson[]; uid: string; en: boolean }) {
  const [now, refresh] = useState(Date.now);
  useEffect(() => {
    const update = () => refresh(Date.now());
    const timer = window.setInterval(update, 60000);
    window.addEventListener('storage', update);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('storage', update);
    };
  }, []);
  const queue = useMemo(
    () =>
      readReviews(uid).flatMap((m) => {
        const lesson = lessons.find((l) => l.id === m.lesson);
        if (!lesson) return [];
        const quiz = lesson.quiz.find((q) => 'quiz/' + q.id === m.item);
        if (!quiz && (!labs[lesson.id] || !['predict', 'repair'].includes(m.item))) return [];
        return [{ ...m, lesson, quiz }];
      }),
    [lessons, uid, now],
  );
  const [active, setActive] = useState<(typeof queue)[number]>();
  const next = queue[0];
  const count = queue.filter((m) => m.due <= now).length;
  return (
    <section className={panel}>
      <h2 className="font-bold text-base">{en ? 'Mistakes on this device' : 'Błędy na tym urządzeniu'}</h2>
      {active ? (
        <>
          <p>
            {active.lesson.title} · {active.level + 1}/4
          </p>
          <Challenge
            {...active}
            review
            uid={uid}
            en={en}
            label={en ? 'Finish review' : 'Zakończ powtórkę'}
            advance={() => {
              refresh(Date.now());
              setActive(undefined);
            }}
          />
        </>
      ) : count ? (
        <button type="button" className={primary} onClick={() => setActive(next)}>
          {en ? 'Review now' : 'Powtórz teraz'} · {count}
        </button>
      ) : next ? (
        <p>
          {en ? 'Next review · ' : 'Najbliższa powtórka · '}
          {new Date(next.due).toLocaleString(en ? 'en-GB' : 'pl-PL')}
        </p>
      ) : (
        <p>{en ? 'No mistakes yet.' : 'Brak błędów do powtórzenia.'}</p>
      )}
      <p className="text-xs text-slate-400">
        {en
          ? 'Quiz and quick practice · 1, 3, 7 and 14 days between reviews. A mistake restarts the cycle. No XP or hearts.'
          : 'Quiz i krótki trening · Odstępy między powtórkami to 1, 3, 7 i 14 dni. Błąd rozpoczyna cykl od nowa. Bez zmian XP i serc.'}
      </p>
    </section>
  );
}
