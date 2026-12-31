import { useId, useRef, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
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
  const edited = useRef(false);
  const [text, setText] = useState(HTML_STARTER_TEXT[isEn ? 'en' : 'pl']);
  const code = `<h1>${text}</h1>`;
  const [status, setStatus] = useState<SaveStatus | 'saving' | 'invalid' | null>(null);
  const inFlight = useRef(false);
  const titleId = useId();
  const codeId = useId();
  const heading = readStarterHeading(code);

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
        <CheckCircle2 className="motion-safe:animate-[bounce_0.5s_ease-out_2] mt-0.5 h-5 w-5 shrink-0 text-emerald-400" aria-hidden="true" />
        <div>
          <h2 className="font-semibold text-white">{isEn ? 'HTML mini-lesson complete' : 'Mikrolekcja HTML zaliczona!'}</h2>
          <p className="text-sm text-slate-300">+{HTML_STARTER_XP} XP · {isEn ? 'Saved to your account' : 'Zapisano na Twoim koncie'}</p>
        </div>
      </section>
    );
  }

  const feedback = status === 'invalid'
    ? (isEn ? 'Try a new title with letters or numbers. Avoid <, > and &.' : 'Wpisz nowy tytuł z literą lub cyfrą. Pomiń znaki <, > i &.')
    : status === 'pending'
      ? (isEn ? 'Saved on this device. XP will appear after sync.' : 'Zapisano na tym urządzeniu. XP pojawi się po synchronizacji.')
      : status === 'rejected'
        ? (isEn ? 'Your account did not confirm the save. Try again.' : 'Nie udało się potwierdzić zapisu na koncie. Spróbuj ponownie.')
        : '';

  return (
    <section className="rounded-2xl border border-indigo-500/60 bg-slate-900 p-5 sm:p-7" aria-labelledby={titleId}>
      <p className="text-sm font-semibold text-indigo-300">{isEn ? 'HTML mini-lesson · 1 min' : 'Mikrolekcja HTML · 1 min'}</p>
      <h2 id={titleId} className="mt-2 text-xl font-bold text-white sm:text-2xl">
        {isEn ? 'Write your first HTML heading' : 'Napisz swój pierwszy nagłówek w HTML'}
      </h2>
      <p className="mt-2 text-sm text-slate-300">
        {isEn ? 'Replace the text with “My website” or your own title. The h1 tags make it the main heading.' : 'Wpisz „Moja strona” lub własny tytuł. Znaczniki h1 tworzą główny nagłówek strony.'}
      </p>
      <form className="mt-4 space-y-4" onSubmit={event => { event.preventDefault(); void check(); }}>
        <div className="grid gap-3 sm:grid-cols-2">
          <label htmlFor={codeId} className="flex min-w-0 flex-col gap-2 text-sm font-medium text-slate-200">
            {isEn ? 'Your HTML' : 'Twój HTML'}
            <span className="flex items-center rounded-lg border border-slate-600 bg-slate-950 px-2 font-mono text-indigo-300 focus-within:ring-2 focus-within:ring-indigo-400">
              <span aria-hidden="true">&lt;h1&gt;</span>
              <input
                id={codeId}
                value={text}
                onFocus={event => event.currentTarget.select()}
                maxLength={HTML_STARTER_CODE_LIMIT - '<h1></h1>'.length}
                spellCheck={false}
                autoCapitalize="off"
                autoCorrect="off"
                readOnly={status === 'saving'}
                onChange={event => {
                  if (!edited.current) {
                    edited.current = true;
                    trackLearningEvent('html_starter_edited');
                  }
                  setText(event.target.value);
                  if (status === 'invalid' || status === 'rejected') setStatus(null);
                }}
                className="min-h-12 min-w-0 flex-1 bg-transparent px-1 text-center text-base text-white outline-none"
              />
              <span aria-hidden="true">&lt;/h1&gt;</span>
            </span>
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
    </section>
  );
}
