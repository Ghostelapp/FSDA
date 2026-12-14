import React, { useId, useState } from 'react';
import { ArrowDown, ArrowRight, BookOpen, Braces, Code2, Monitor, RotateCcw, Send } from 'lucide-react';

interface LandingIntroProps {
  isEn: boolean;
  isAuthenticated: boolean;
  moduleCount: number;
  lessonCount: number;
  onContinue: () => void;
  onOpenLesson: (id: string) => void;
  onShowCurriculum: () => void;
  onShowProjects: () => void;
}

const FIRST_HTML_LESSON = 'html-7';

function FirstHtmlPreview({ isEn }: { isEn: boolean }) {
  const titleId = useId();
  const headingId = useId();
  const defaultHeading = isEn ? 'Hello, world!' : 'Cześć, świecie!';
  const [heading, setHeading] = useState(defaultHeading);
  const instruction = isEn ? 'Edit the text between the tags.' : 'Zmień tekst między znacznikami.';

  return (
    <section aria-labelledby={titleId} className="fsda-keep-dark min-w-0 overflow-hidden rounded-[1.4rem] border border-indigo-300/25 bg-[#111322] text-white shadow-[0_28px_90px_-40px_rgba(115,91,255,0.65)]">
      <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3.5 sm:px-5">
        <h2 id={titleId} className="flex items-center gap-2 text-sm font-semibold">
          <Code2 aria-hidden="true" className="h-4 w-4 shrink-0 text-indigo-300" />
          {isEn ? 'Try writing HTML' : 'Spróbuj napisać HTML'}
        </h2>
        <button type="button" onClick={() => setHeading(defaultHeading)}
          disabled={heading === defaultHeading}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-medium text-slate-400 hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-indigo-300 disabled:opacity-45">
          <RotateCcw aria-hidden="true" className="h-3.5 w-3.5" />
          {isEn ? 'Reset' : 'Resetuj'}
        </button>
      </div>

      <div className="grid gap-px bg-white/10 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
        <div className="min-w-0 space-y-3 bg-[#0e101d] p-4 sm:p-5">
          <span className="font-mono text-[11px] text-slate-400">index.html</span>
          <div className="flex min-w-0 items-center gap-0.5 rounded-lg border border-white/10 bg-[#15172a] p-2.5 font-mono text-[12px] focus-within:border-indigo-400 sm:text-[13px]">
            <code aria-hidden="true" className="shrink-0 text-indigo-300">{'<h1>'}</code>
            <input id={headingId} type="text" value={heading} onChange={event => setHeading(event.target.value)}
              maxLength={54} spellCheck={false} autoComplete="off"
              aria-label={isEn ? 'HTML heading text' : 'Tekst nagłówka HTML'}
              className="min-w-0 flex-1 rounded bg-indigo-400/15 px-1.5 py-0.5 text-white outline-none" />
            <code aria-hidden="true" className="shrink-0 text-indigo-300">{'</h1>'}</code>
          </div>
          <label htmlFor={headingId} className="block cursor-text text-xs leading-relaxed text-slate-300">{instruction}</label>
        </div>

        <div className="min-w-0 space-y-3 bg-[#16182b] p-4 sm:p-5">
          <div className="flex items-center gap-1.5 font-mono text-[11px] text-slate-300">
            <Monitor aria-hidden="true" className="h-3.5 w-3.5" />
            {isEn ? 'Live preview' : 'Podgląd na żywo'}
          </div>
          <div className="min-h-24 rounded-xl bg-[#f0efff] px-4 py-3 text-[#211747]">
            <div aria-hidden="true" className="mb-2 flex gap-1.5">
              <i className="h-1.5 w-1.5 rounded-full bg-indigo-300" />
              <i className="h-1.5 w-1.5 rounded-full bg-indigo-300" />
              <i className="h-1.5 w-1.5 rounded-full bg-indigo-300" />
            </div>
            <p className="font-display wrap-anywhere text-xl font-extrabold leading-tight">{heading}</p>
          </div>
        </div>
      </div>
    </section>
  );
}

export function LandingIntro({
  isEn, isAuthenticated, moduleCount, lessonCount, onContinue, onOpenLesson, onShowCurriculum, onShowProjects,
}: LandingIntroProps) {
  const steps = [
    { icon: Code2, title: isEn ? 'Build a website' : 'Zbuduj stronę', text: 'HTML · CSS · JavaScript' },
    { icon: Braces, title: isEn ? 'Connect an API and a database' : 'Podłącz API i bazę danych', text: 'React · Node.js · PostgreSQL' },
    { icon: Send, title: isEn ? 'Deploy your own project' : 'Wdróż własny projekt', text: 'Git · Docker', action: onShowProjects },
  ];

  return (
    <section id="top" className="landing-intro scroll-mt-24 border-b border-white/10">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-8">
        <div className="grid min-w-0 items-center gap-8 pb-9 pt-11 sm:gap-10 sm:pt-14 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-12 lg:pb-12 lg:pt-20">
          <div className="min-w-0">
            <p className="flex items-center gap-2 text-xs font-semibold tracking-wide text-indigo-300">
              <BookOpen aria-hidden="true" className="h-4 w-4" />
              {isEn ? 'Full-stack course for beginners' : 'Kurs full stack od podstaw'}
            </p>
            <h1 className="mt-4 max-w-[16ch] text-balance font-display text-[clamp(2.35rem,5.25vw,4.45rem)] font-extrabold leading-[1.02] tracking-[-0.045em] text-[#F8FAFC]">
              {isEn ? 'Learn to build web apps.' : 'Naucz się tworzyć aplikacje webowe.'}
            </h1>
            <p className="mt-5 max-w-[49ch] text-[0.975rem] leading-relaxed text-[#CBD5E1] sm:text-lg">
              {isEn
                ? 'Start with your first HTML page. Then build an interface, connect a database and deploy your own app. Write code and do exercises in your browser.'
                : 'Zacznij od pierwszej strony w HTML. Potem zbuduj interfejs, podłącz bazę danych i wdróż własną aplikację. Kod piszesz i ćwiczysz w przeglądarce.'}
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              {isAuthenticated ? (
                <button type="button" onClick={onContinue} data-testid="landing-hero-primary-cta"
                  className="landing-intro-primary inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400">
                  {isEn ? 'Continue learning' : 'Wróć do nauki'}
                  <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0" />
                </button>
              ) : (
                <a href={`/baza-wiedzy/${FIRST_HTML_LESSON}`} data-testid="landing-hero-primary-cta"
                  onClick={event => {
                    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
                    event.preventDefault();
                    onOpenLesson(FIRST_HTML_LESSON);
                  }}
                  className="landing-intro-primary inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400">
                  {isEn ? 'Open the first HTML lesson' : 'Otwórz pierwszą lekcję HTML'}
                  <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0" />
                </a>
              )}
              <button type="button" onClick={onShowCurriculum}
                className="landing-intro-secondary inline-flex min-h-12 items-center gap-2 rounded-xl border border-white/15 px-4 py-2.5 text-sm font-semibold text-[#F8FAFC] hover:border-indigo-300/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400">
                {isEn ? 'View the curriculum' : 'Zobacz program'}
                <ArrowDown aria-hidden="true" className="h-4 w-4 shrink-0" />
              </button>
            </div>
            <p className="mt-4 text-xs leading-relaxed text-[#94A3B8] sm:text-sm">
              {!isAuthenticated && <>{isEn ? 'Free lessons without an account' : 'Darmowe lekcje bez konta'} <span aria-hidden="true">·</span>{' '}</>}
              {moduleCount} {isEn ? 'modules' : 'modułów'} <span aria-hidden="true">·</span> {lessonCount} {isEn ? 'lessons' : 'lekcji'}
            </p>
          </div>

          <FirstHtmlPreview key={isEn ? 'en' : 'pl'} isEn={isEn} />
        </div>

        <ul className="grid divide-y divide-white/10 border-t border-white/10 sm:grid-cols-3 sm:divide-x sm:divide-y-0" aria-label={isEn ? 'What you will build' : 'Czego się nauczysz'}>
          {steps.map(({ icon: Icon, title, text, action }) => (
            <li key={title} className="flex min-w-0 gap-3 py-4 sm:px-4 md:px-6 sm:first:pl-0 lg:py-5">
              <Icon aria-hidden="true" className="mt-1 h-[18px] w-[18px] shrink-0 text-indigo-300" />
              <div>
                {action ? (
                  <button type="button" onClick={action} className="inline-flex items-center gap-1 text-left text-sm font-semibold text-[#F8FAFC] hover:underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-indigo-400">
                    {title}<ArrowRight aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
                  </button>
                ) : <p className="text-sm font-semibold text-[#F8FAFC]">{title}</p>}
                <p className="mt-1 text-xs text-[#94A3B8]">{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
