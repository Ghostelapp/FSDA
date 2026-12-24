import { useId, useRef, useState } from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import {
  HTML_STARTER_CODE_LIMIT,
  HTML_STARTER_TEXT,
  HTML_STARTER_XP,
  isHtmlStarterSolution,
  readStarterHeading,
} from '../data/htmlStarter';
import { trackLearningEvent } from '../utils/learningAnalytics';

type SaveStatus = 'confirmed' | 'pending' | 'rejected';

interface HtmlStarterCardProps {
  isEn: boolean;
  completed: boolean;
  onComplete: (code: string) => Promise<SaveStatus>;
}

export function HtmlStarterCard({ isEn, completed, onComplete }: HtmlStarterCardProps) {
  const [opened, setOpened] = useState(false);
  const [code, setCode] = useState(`<h1>${HTML_STARTER_TEXT[isEn ? 'en' : 'pl']}</h1>`);
  const [status, setStatus] = useState<SaveStatus | 'saving' | 'invalid' | null>(null);
  const inFlight = useRef(false);
  const titleId = useId();
  const codeId = useId();
  const heading = readStarterHeading(code);

  const open = () => {
    setOpened(true);
    trackLearningEvent('html_starter_opened');
  };

  const check = async () => {
    if (inFlight.current) return;
    const valid = isHtmlStarterSolution(code);
    trackLearningEvent('html_starter_checked', undefined, valid ? 'passed' : 'failed');
    if (!valid) {
      setStatus('invalid');
      return;
    }

    inFlight.current = true;
    setStatus('saving');
    try {
      setStatus(await onComplete(code));
    } catch {
      setStatus('rejected');
    } finally {
      inFlight.current = false;
    }
  };

  if (completed || status === 'confirmed') {
    return (
      <section className="flex items-start gap-3 rounded-2xl border border-emerald-500/30 bg-slate-900 p-4" aria-live="polite">
        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" aria-hidden="true" />
        <div>
          <h2 className="font-semibold text-white">{isEn ? 'First HTML task complete' : 'Pierwsze zadanie HTML zaliczone'}</h2>
          <p className="text-sm text-slate-300">+{HTML_STARTER_XP} XP · {isEn ? 'Saved to your account' : 'Zapisano na Twoim koncie'}</p>
        </div>
      </section>
    );
  }

  const feedback = status === 'invalid'
    ? (isEn ? 'Change the words between <h1> and </h1> and leave both tags in place.' : 'Zmień tekst między <h1> i </h1>. Zostaw oba znaczniki.')
    : status === 'pending'
      ? (isEn ? 'Saved on this device. XP will appear after sync.' : 'Zapisano na tym urządzeniu. XP pojawi się po synchronizacji.')
      : status === 'rejected'
        ? (isEn ? 'Your account did not confirm the save. Try again.' : 'Nie udało się potwierdzić zapisu na koncie. Spróbuj ponownie.')
        : '';

  return (
    <section className="rounded-2xl border border-indigo-500/60 bg-slate-900 p-5 sm:p-7" aria-labelledby={titleId}>
      <p className="text-sm font-semibold text-indigo-300">{isEn ? 'First step · 2 min' : 'Pierwszy krok · 2 min'}</p>
      <h2 id={titleId} className="mt-2 text-xl font-bold text-white sm:text-2xl">
        {isEn ? 'Write your first HTML heading' : 'Napisz swój pierwszy nagłówek w HTML'}
      </h2>
      <p className="mt-2 text-sm text-slate-300">
        {isEn ? 'Change the text inside the heading and see it update as you type.' : 'Zmień tekst w nagłówku i od razu zobacz efekt.'}
      </p>
      {opened ? (
        <form className="mt-4 space-y-4" onSubmit={event => { event.preventDefault(); void check(); }}>
          <div className="grid gap-3 sm:grid-cols-2">
            <label htmlFor={codeId} className="flex min-w-0 flex-col gap-2 text-sm font-medium text-slate-200">
              {isEn ? 'Your HTML' : 'Twój HTML'}
              <textarea
                id={codeId}
                value={code}
                rows={2}
                maxLength={HTML_STARTER_CODE_LIMIT}
                spellCheck={false}
                autoCapitalize="off"
                autoCorrect="off"
                readOnly={status === 'saving'}
                onChange={event => {
                  setCode(event.target.value);
                  if (status === 'invalid' || status === 'rejected') setStatus(null);
                }}
                className="w-full rounded-lg border border-slate-600 bg-slate-950 p-3 font-mono text-base font-normal text-indigo-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-400"
              />
            </label>
            <div className="min-w-0 space-y-2 text-sm font-medium text-slate-200">
              <p>{isEn ? 'Preview' : 'Podgląd'}</p>
              <div className="min-h-20 break-words rounded-lg bg-white p-3 text-slate-900">
                {heading
                  ? <h3 className="text-2xl font-bold">{heading}</h3>
                  : <p className="text-sm text-slate-600">{isEn ? 'Your heading will appear here.' : 'Tutaj pojawi się Twój nagłówek.'}</p>}
              </div>
            </div>
          </div>
          <button type="submit" disabled={status === 'saving'}
            className="min-h-11 w-full rounded-lg bg-indigo-600 px-4 py-2 text-sm font-bold text-white hover:bg-indigo-500 disabled:opacity-60 sm:w-auto">
            {status === 'saving' ? (isEn ? 'Saving…' : 'Zapisuję…') : (isEn ? 'Check and save' : 'Sprawdź i zapisz')}
          </button>
          {feedback && <p role="status" className="text-sm text-slate-200">{feedback}</p>}
        </form>
      ) : (
        <button type="button" onClick={open}
          className="mt-4 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-bold text-white hover:bg-indigo-500 sm:w-auto">
          {isEn ? 'Start the HTML task' : 'Zacznij zadanie HTML'}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
    </section>
  );
}
