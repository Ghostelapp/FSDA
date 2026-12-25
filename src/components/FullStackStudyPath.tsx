import { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, ChevronDown, Circle, List } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getFullStackStudyStages } from '../data/fullStackStudyPath';
import { getNextLearningLesson } from '../utils/formLessonResume';
import { RichInlineText } from './RichInlineText';

export function FullStackStudyPath({ onOpenCatalog }: { onOpenCatalog: () => void }) {
  const { allLessons, currentUser, language, setActiveTab } = useApp();
  const isEn = language === 'en';
  const stages = useMemo(() => getFullStackStudyStages(allLessons), [allLessons]);
  const completed = new Set(currentUser.completedLessons);
  const pathLessons = stages.flatMap(stage => stage.lessons);
  const remaining = pathLessons.filter(lesson => !completed.has(lesson.id));
  const next = getNextLearningLesson(pathLessons, completed, currentUser.id);
  const [openStage, setOpenStage] = useState<string | null>(null);

  return (
    <div className="mx-auto max-w-3xl space-y-5 px-4 py-5 sm:px-6 sm:py-8">
      <header className="space-y-3">
        <h1 className="text-2xl font-bold text-white sm:text-3xl">
          {isEn ? 'Full Stack learning path' : 'Ścieżka Full Stack'}
        </h1>
        <div className="flex items-center justify-between gap-3 text-sm text-slate-300">
          <span>{pathLessons.length - remaining.length} / {pathLessons.length} {isEn ? 'lessons completed' : 'ukończonych lekcji'}</span>
          <button type="button" onClick={onOpenCatalog}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-slate-700 px-3 text-left font-semibold text-slate-200 hover:bg-slate-800">
            <List className="h-4 w-4 shrink-0" aria-hidden="true" />
            {isEn ? 'All lessons' : 'Wszystkie lekcje'}
          </button>
        </div>
      </header>

      {next && (
        <section className="rounded-2xl border border-indigo-500/45 bg-slate-900 p-4 sm:p-5" aria-labelledby="study-next-lesson">
          <p className="text-sm font-semibold text-indigo-300">
            {isEn ? 'Next lesson' : 'Następna lekcja'} · {next.durationMinutes} min
          </p>
          <h2 id="study-next-lesson" className="mt-1 text-lg font-bold text-white"><RichInlineText text={next.title} /></h2>
          <button type="button" onClick={() => setActiveTab('lesson', next.id)}
            className="mt-3 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 text-sm font-bold text-white hover:bg-indigo-500 sm:w-auto">
            {isEn ? 'Open lesson' : 'Otwórz lekcję'} <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </section>
      )}
      {!next && pathLessons.length > 0 && (
        <p className="rounded-xl border border-emerald-500/30 p-4 text-sm text-emerald-300">
          {isEn ? 'You finished the guided path. Find more practice under All lessons.'
            : 'Ścieżka ukończona. Kolejne ćwiczenia znajdziesz w sekcji „Wszystkie lekcje”.'}
        </p>
      )}

      <ol className="divide-y divide-slate-800 overflow-hidden rounded-2xl border border-slate-800 bg-slate-900">
        {stages.map(stage => {
          const expanded = openStage === stage.id;
          const done = stage.lessons.filter(lesson => completed.has(lesson.id)).length;
          const panelId = `study-stage-${stage.id}`;
          const StageIcon = done === stage.lessons.length ? CheckCircle2 : Circle;
          return (
            <li key={stage.id}>
              <button type="button" aria-expanded={expanded} aria-controls={panelId}
                onClick={() => setOpenStage(expanded ? null : stage.id)}
                className="flex min-h-14 w-full items-center gap-3 px-4 py-3 text-left hover:bg-slate-800">
                <StageIcon className={`h-5 w-5 shrink-0 ${done === stage.lessons.length ? 'text-emerald-400' : 'text-slate-400'}`} aria-hidden="true" />
                <span className="min-w-0 flex-1 text-sm font-semibold text-slate-100">{isEn ? stage.en : stage.pl}</span>
                <span className="shrink-0 text-xs tabular-nums text-slate-300">{done} / {stage.lessons.length}</span>
                <ChevronDown className={`h-4 w-4 shrink-0 text-slate-400 ${expanded ? 'rotate-180' : ''}`} aria-hidden="true" />
              </button>
              <ol id={panelId} hidden={!expanded} className="border-t border-slate-800 bg-slate-950/60 px-3 py-1">
                {expanded && stage.lessons.map(lesson => (
                  <li key={lesson.id}>
                    <button type="button" aria-current={lesson.id === next?.id ? 'step' : undefined}
                      onClick={() => setActiveTab('lesson', lesson.id)}
                      className="flex min-h-11 w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm text-slate-200 hover:bg-slate-800 aria-[current=step]:text-indigo-300">
                      {completed.has(lesson.id) && <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400"
                        aria-label={isEn ? 'Completed' : 'Ukończona'} />}
                      <span className="min-w-0 flex-1"><RichInlineText text={lesson.title} /></span>
                      <span className="shrink-0 text-xs text-slate-400">{lesson.durationMinutes} min</span>
                    </button>
                  </li>
                ))}
              </ol>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
