import React from 'react';
import { useApp } from '../context/AppContext';
import type { Lesson, User } from '../types';
import { getRecordedLessonActivity } from '../utils/progressTimeline';

export function LearningProgressChart({ currentUser, lessons }: { currentUser: User; lessons: Lesson[] }) {
  const { language } = useApp();
  const en = language === 'en';
  const days = getRecordedLessonActivity(lessons, currentUser);
  const max = Math.max(1, ...days.map(day => day.count));
  const date = new Intl.DateTimeFormat(en ? 'en-GB' : 'pl-PL', {
    day: 'numeric', month: 'short', timeZone: 'UTC',
  });

  return (
    <section className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/70 p-5 sm:p-6">
      <h2 className="font-bold text-white">{en ? 'Lesson activity' : 'Aktywność w nauce'}</h2>
      <p className="text-sm text-slate-300">
        {en ? 'Dated lesson completions from the last 30 days.' : 'Zaliczenia z zapisaną datą z ostatnich 30 dni.'}
      </p>
      {days.length === 0 ? <p className="text-sm text-slate-400">
        {en ? 'Dated completions will appear here as you finish lessons.' : 'Tutaj pojawią się kolejne zaliczenia lekcji wraz z datą.'}
      </p> : <ul className="space-y-2">
        {days.map(day => <li key={day.date} className="grid grid-cols-[4.5rem_1fr_2rem] items-center gap-2 text-xs">
          <time dateTime={day.date}>{date.format(new Date(day.date))}</time>
          <div aria-hidden="true" className="h-2 overflow-hidden rounded-full bg-slate-800">
            <div className="h-full rounded-full bg-indigo-400" style={{ width: `${day.count * 100 / max}%` }} />
          </div>
          <span className="text-right font-semibold tabular-nums">{day.count}</span>
        </li>)}
      </ul>}
    </section>
  );
}
