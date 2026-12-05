import React from 'react';
import { Lesson } from '../types';
import { Sparkles, Terminal } from 'lucide-react';

interface LessonSceneProps {
  lesson: Lesson;
  isEn: boolean;
  language?: string;
}

export const LessonScene: React.FC<LessonSceneProps> = ({ lesson, isEn, language }) => {
  const firstObjective = lesson.objectives?.[0];

  if (!firstObjective) {
    return null;
  }

  return (
    <div className="rounded-2xl border border-indigo-500/25 bg-gradient-to-r from-indigo-950/35 via-slate-900/90 to-slate-900/90 p-4 shadow-md">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-indigo-500/30 bg-indigo-500/15 text-indigo-300">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <span className="block text-[10px] font-extrabold uppercase tracking-wider text-indigo-400">
              {isEn ? 'Key Takeaway Focus' : 'Główny Punkt Lekcji'}
            </span>
            <p className="text-xs sm:text-sm font-semibold text-slate-100">{firstObjective}</p>
          </div>
        </div>
        {language && (
          <span className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800/80 px-2.5 py-1 text-[11px] font-mono text-slate-300">
            <Terminal className="h-3 w-3 text-cyan-400" />
            {language.toUpperCase()}
          </span>
        )}
      </div>
    </div>
  );
};
