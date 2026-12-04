import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Monitor, Server } from 'lucide-react';
import type { Lesson } from '../types';
import { CodeBlock } from './CodeBlock';
import { RichInlineText } from './RichInlineText';
import './lessonScene.css';

const control = 'inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-slate-700 px-3 text-sm font-medium hover:border-indigo-400 disabled:opacity-40';

export function LessonScene({ lesson, isEn, language }: {
  lesson: Lesson; isEn: boolean; language: string;
}) {
  const [index, setIndex] = useState(0);
  const [padding, setPadding] = useState(8);
  const [tag, setTag] = useState<'p' | 'h1' | 'strong'>('p');
  const t = (pl: string, en: string) => isEn ? en : pl;
  const steps = lesson.stepByStepGuide;
  const network = lesson.id === 'fund-1';
  const markup = lesson.id === 'html-7';
  const spacing = lesson.id === 'css-1';
  const sequence = !spacing && !markup;
  const count = network ? 3 : steps.length;
  if (sequence && !count) return null;
  const position = Math.min(index, count - 1);
  const step = steps[position];
  const sample = t('Moja pierwsza strona', 'My first page');
  const networkLabels = [
    t('Wpisujesz adres strony w przeglądarce.', 'You enter a page address in the browser.'),
    t('Przeglądarka wysyła do serwera żądanie GET /.', 'The browser sends a GET / request to the server.'),
    t('Serwer odsyła HTML. Przeglądarka wyświetla stronę.', 'The server returns HTML. The browser displays the page.'),
  ];
  return <section aria-label={t('Pokaz interaktywny', 'Interactive walkthrough')} className="space-y-4 rounded-xl border border-slate-700 bg-slate-900 p-4 sm:p-6">
    <h2 className="text-lg font-semibold">{network ? t('Co się dzieje po wpisaniu adresu?', 'What happens when you enter a URL?') :
      markup ? t('Jak znacznik zmienia tekst?', 'How does a tag change text?') :
      spacing ? t('Gdzie pojawi się dodatkowe miejsce?', 'Where will the extra space appear?') :
      t('Przejdź przez przykład', 'Walk through the example')}</h2>
    {network && <>
      <div className="flex items-center justify-between gap-2 rounded-lg bg-slate-950 p-4" aria-hidden="true">
        <Monitor className="shrink-0 text-indigo-300" />
        <div className="relative h-10 flex-1 border-b border-slate-700">
          <span className="lesson-packet absolute bottom-1 rounded bg-indigo-600 px-2 py-1 font-mono text-xs text-white" style={{left: position === 1 ? '100%' : '0%', transform: position === 1 ? 'translateX(-100%)' : 'none'}}>{['URL','GET /','HTML'][position]}</span>
        </div><Server className="shrink-0" />
      </div>
      <p role="status">{networkLabels[position]}</p>
    </>}
    {markup && <>
      <div role="group" aria-label={t('Znacznik HTML','HTML tag')} className="flex flex-wrap gap-2">
        {(['p','h1','strong'] as const).map(value => <button type="button" className={control + (tag === value ? ' bg-indigo-600 text-white' : '')} key={value} aria-pressed={tag === value} onClick={() => setTag(value)}>{'<' + value + '>'}</button>)}
      </div>
      <code className="block break-words text-sm text-indigo-300">{'<' + tag + '>' + sample + '</' + tag + '>'}</code>
      <div aria-live="polite" className="rounded-lg bg-slate-950 p-4">
        <div key={tag} className="lesson-reveal">{tag === 'h1' ? <h1 className="text-3xl font-bold">{sample}</h1> : tag === 'strong' ? <strong>{sample}</strong> : <p>{sample}</p>}</div>
        <p className="mt-2 text-sm text-slate-400">{tag === 'h1' ? t('Nagłówek główny','Main heading') : tag === 'strong' ? t('Ważny fragment tekstu','Strong importance') : t('Akapit','Paragraph')}</p>
      </div>
    </>}
    {spacing && <>
      <label className="flex flex-wrap items-center gap-3"><code>padding: {padding}px</code>
        <input aria-label="padding" type="range" min="0" max="40" step="4" value={padding} onChange={event => setPadding(Number(event.target.value))} className="accent-indigo-500" />
      </label>
      <div className="grid min-h-40 place-items-center rounded-lg bg-slate-950 p-2">
        <div className="lesson-box rounded border border-indigo-400 bg-indigo-500/25" style={{padding}}>
          <span className="block rounded bg-slate-900 px-2">{t('Treść','Content')}</span>
        </div>
      </div><p className="text-sm text-slate-300">{t('Kolorowy obszar to odstęp między treścią a ramką.', 'The shaded area is the space between the content and the border.')}</p>
    </>}
    {sequence && !network && step && <div key={position} className="lesson-reveal space-y-3" aria-live="polite">
      <h3 className="font-semibold"><RichInlineText text={step.title} /></h3>
      <p className="leading-relaxed text-slate-300"><RichInlineText text={step.description} /></p>
      {step.codeSnippet && <CodeBlock code={step.codeSnippet} language={language} title={step.title} />}
    </div>}
    {sequence && <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-700 pt-3">
      <span className="text-sm tabular-nums text-slate-400">{t('Krok','Step')} {position + 1}/{count}</span>
      <div className="flex gap-2">
        <button type="button" className={control} disabled={position === 0} onClick={() => setIndex(position - 1)} aria-label={t('Poprzedni krok','Previous step')}><ArrowLeft size={16}/></button>
        {count > 1 && <button type="button" className={control} onClick={() => setIndex(position + 1 === count ? 0 : position + 1)}>{position + 1 === count ? t('Od początku','Restart') : t('Dalej','Next')}<ArrowRight size={16}/></button>}
      </div>
    </div>}
  </section>;
}
