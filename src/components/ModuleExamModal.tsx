import { ProjectExam } from './ProjectExam';
import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { getModuleExam } from '../data/moduleExams';
import { CodeEditor } from './CodeEditor';
import { CheckCircle2, GraduationCap, ShieldAlert, Trophy, X } from 'lucide-react';

interface ModuleExamModalProps {
  moduleId: number;
  moduleTitle: string;
  onClose: () => void;
}

export const ModuleExamModal: React.FC<ModuleExamModalProps> = ({
  moduleId,
  moduleTitle,
  onClose,
}) => {
  const { currentUser, awardCustomXp, language } = useApp();
  const isEn = language === 'en';
  const exam = getModuleExam(moduleId, language);
  const rewardId = `module-exam-${moduleId}`;
  const alreadyPassed = Boolean(currentUser.claimedRewards?.includes(rewardId));
  const [justPassed, setJustPassed] = useState(false);

  if (!exam) return null;

  const isPassed = alreadyPassed || justPassed;

  const handleExamSuccess = (code?: { html: string; css: string; js: string }) => {
    setJustPassed(true);
    awardCustomXp(
      exam.xpReward,
      isEn
        ? `Passed Module ${moduleId} Final Exam`
        : `Zaliczono Egzamin Końcowy Modułu ${moduleId}`,
      rewardId,
      { moduleId, examId: exam.id, ...(code ? { code } : {}) }
    );
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={exam.title}
      data-testid="module-exam-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3 sm:p-6 backdrop-blur-sm overflow-y-auto"
    >
      <div className="w-full max-w-6xl rounded-3xl border border-slate-700 bg-slate-950 shadow-2xl overflow-hidden my-auto max-h-[94vh] flex flex-col">
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-800 bg-slate-900/90 px-5 py-4 sm:px-6">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 rounded-md bg-rose-500/15 border border-rose-500/35 px-2.5 py-0.5 font-bold uppercase tracking-wider text-rose-300">
                <GraduationCap className="h-3.5 w-3.5" />
                {isEn ? `Module ${moduleId} Final Exam` : `Egzamin Końcowy — Moduł ${moduleId}`}
              </span>
              <span className="font-mono font-bold text-amber-300">+{exam.xpReward} XP</span>
              <span className="font-mono text-slate-400">~{exam.estimatedMinutes} min</span>
              {isPassed && (
                <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/15 border border-emerald-500/35 px-2 py-0.5 font-bold text-emerald-300">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {isEn ? 'Passed' : 'Zaliczony'}
                </span>
              )}
            </div>
            <h2 className="text-lg sm:text-xl font-extrabold text-white tracking-tight">
              {exam.title}
            </h2>
            <p className="text-xs sm:text-sm text-slate-300">
              {moduleTitle} — {exam.instructions}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={isEn ? 'Close exam modal' : 'Zamknij okno egzaminu'}
            className="rounded-xl border border-slate-700 bg-slate-900 p-2 text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4 sm:px-6 space-y-4">
          <ProjectExam key={moduleId} id={moduleId} en={isEn} />
          {isPassed ? (
            <div className="rounded-2xl border border-emerald-500/40 bg-emerald-950/30 p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <Trophy className="h-6 w-6 text-emerald-400 shrink-0" />
                <div>
                  <p className="text-sm font-bold text-emerald-200">
                    {isEn
                      ? `Module ${moduleId} Final Exam passed! (+${exam.xpReward} XP)`
                      : `Egzamin końcowy Modułu ${moduleId} zaliczony! (+${exam.xpReward} XP)`}
                  </p>
                  <p className="text-xs text-emerald-300/80">
                    {isEn
                      ? 'Your result has been saved to your profile. You can continue refining your solution or return to the curriculum map.'
                      : 'Twój wynik został zapisany w profilu. Możesz wrócić na mapę kursu lub dalej dopracowywać kod.'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer"
              >
                {isEn ? 'Back to curriculum' : 'Wróć do ścieżki'}
              </button>
            </div>
          ) : (
            <div className="rounded-xl border border-amber-500/30 bg-amber-950/20 px-4 py-3 flex items-start gap-2.5 text-xs text-amber-200">
              <ShieldAlert className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
              <p>
                {isEn
                  ? 'Independent Exam Rules: you start from a clean slate with zero hints and no solution preview. Write the full implementation yourself and click "Check code" to grade your work inside the isolated sandbox.'
                  : 'Zasady egzaminu samodzielnego: startujesz z czystego edytora bez podpowiedzi i bez podglądu wzorca. Napisz pełne rozwiązanie samodzielnie i kliknij „Sprawdź kod”, aby uruchomić testy w izolowanej piaskownicy.'}
              </p>
            </div>
          )}

          <CodeEditor
            key={`exam-${moduleId}-${language}`}
            exercise={exam}
            onSuccess={handleExamSuccess}
          />
        </div>
      </div>
    </div>
  );
};
