import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Code2,
  HelpCircle,
  Lightbulb,
  ListChecks,
  Maximize2,
  Minimize2,
  Minus,
  Play,
  Plus,
  RotateCcw,
  Terminal,
  Trophy,
  WrapText,
  XCircle,
} from 'lucide-react';
import {
  EDITOR_PREFS_LIMITS,
  getActiveHeightPreset,
  useEditorViewPrefs,
} from '../hooks/useEditorViewPrefs';
import { useApp } from '../context/AppContext';
import {
  PYTHON_COURSE_LESSONS,
  PYTHON_COURSE_MODULES,
  PYTHON_PLAYGROUND_PRESETS,
  type PythonLesson,
} from '../data/pythonCourseData';
import {
  runPython,
  verifyPythonChallenge,
  type PythonRunResult,
  type PythonTestResult,
} from '../utils/pythonRunner';

type WorkspaceMode = 'lesson' | 'quiz' | 'playground';

const STORAGE_KEY_PREFIX = 'fsda_python_course_completed_v1_';
const LAST_LESSON_PREFIX = 'fsda_python_course_last_v1_';

function rewardKeyFor(lessonId: string): string {
  return `python_course_${lessonId}`;
}

function readLocalCompleted(userKey: string): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY_PREFIX + userKey);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

function writeLocalCompleted(userKey: string, ids: string[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY_PREFIX + userKey, JSON.stringify(ids));
  } catch {
    // Ignore storage quota errors in restricted webviews
  }
}

export const PythonCourseView: React.FC = () => {
  const { currentUser, awardCustomXp, language, setActiveTab } = useApp();
  const isEn = language === 'en';
  const userKey = currentUser?.id || 'guest';

  const [localCompleted, setLocalCompleted] = useState<string[]>(() => readLocalCompleted(userKey));
  const [selectedLessonId, setSelectedLessonId] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = window.localStorage.getItem(LAST_LESSON_PREFIX + userKey);
        if (saved && PYTHON_COURSE_LESSONS.some((l) => l.id === saved)) return saved;
      } catch {
        // Ignore storage read failures
      }
    }
    return PYTHON_COURSE_LESSONS[0].id;
  });

  const [mode, setMode] = useState<WorkspaceMode>('lesson');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const {
    prefs: viewPrefs,
    setHeightPreset,
    adjustFontSize,
    toggleWordWrap,
    toggleBriefCollapsed,
  } = useEditorViewPrefs();
  const [isEditorFullscreen, setIsEditorFullscreen] = useState(false);
  const activeHeightPreset = getActiveHeightPreset(viewPrefs.workspaceHeight);

  useEffect(() => {
    if (!isEditorFullscreen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsEditorFullscreen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isEditorFullscreen]);

  // Sync localCompleted when user changes
  useEffect(() => {
    setLocalCompleted(readLocalCompleted(userKey));
  }, [userKey]);

  // Persist last opened lesson
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(LAST_LESSON_PREFIX + userKey, selectedLessonId);
    } catch {
      // Ignore storage write failures
    }
  }, [userKey, selectedLessonId]);

  const completedSet = useMemo(() => {
    const set = new Set<string>(localCompleted);
    const claimed = currentUser?.claimedRewards ?? [];
    for (const lesson of PYTHON_COURSE_LESSONS) {
      if (claimed.includes(rewardKeyFor(lesson.id))) {
        set.add(lesson.id);
      }
    }
    return set;
  }, [localCompleted, currentUser?.claimedRewards]);

  const activeLesson: PythonLesson = useMemo(
    () => PYTHON_COURSE_LESSONS.find((l) => l.id === selectedLessonId) ?? PYTHON_COURSE_LESSONS[0],
    [selectedLessonId],
  );

  const activeLessonIndex = useMemo(
    () => PYTHON_COURSE_LESSONS.findIndex((l) => l.id === activeLesson.id),
    [activeLesson.id],
  );

  const activeModule = useMemo(
    () => PYTHON_COURSE_MODULES.find((m) => m.id === activeLesson.moduleId) ?? PYTHON_COURSE_MODULES[0],
    [activeLesson.moduleId],
  );

  const totalXpPossible = useMemo(
    () => PYTHON_COURSE_LESSONS.reduce((sum, l) => sum + l.xpReward, 0),
    [],
  );

  const earnedXp = useMemo(
    () => PYTHON_COURSE_LESSONS.reduce((sum, l) => sum + (completedSet.has(l.id) ? l.xpReward : 0), 0),
    [completedSet],
  );

  // Lesson code editor & verification state
  const [codeByLesson, setCodeByLesson] = useState<Record<string, string>>({});
  const [runResult, setRunResult] = useState<PythonRunResult | null>(null);
  const [testResults, setTestResults] = useState<PythonTestResult[]>([]);
  const [justPassed, setJustPassed] = useState(false);
  const [revealedHints, setRevealedHints] = useState(0);
  const [showSolutionConfirm, setShowSolutionConfirm] = useState(false);

  // Quiz state
  const [selectedQuizOption, setSelectedQuizOption] = useState<number | null>(null);

  // Playground state
  const [activePresetId, setActivePresetId] = useState<string>(PYTHON_PLAYGROUND_PRESETS[0].id);
  const [playgroundCode, setPlaygroundCode] = useState<string>(PYTHON_PLAYGROUND_PRESETS[0].code);
  const [playgroundResult, setPlaygroundResult] = useState<PythonRunResult | null>(null);

  const editorRef = useRef<HTMLTextAreaElement | null>(null);

  const currentCode = codeByLesson[activeLesson.id] ?? activeLesson.starterCode;

  // Reset transient feedback and scroll to top when switching lessons
  useEffect(() => {
    setRunResult(null);
    setTestResults([]);
    setJustPassed(false);
    setRevealedHints(0);
    setShowSolutionConfirm(false);
    setSelectedQuizOption(null);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
      const rafId = window.requestAnimationFrame(() => {
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
      });
      return () => window.cancelAnimationFrame(rafId);
    }
  }, [activeLesson.id]);

  const selectLesson = useCallback((lessonId: string) => {
    setSelectedLessonId(lessonId);
    setMode('lesson');
    setMobileMenuOpen(false);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
    }
  }, []);

  const handleRunLesson = useCallback(() => {
    const verification = verifyPythonChallenge(currentCode, activeLesson.tests, isEn);
    setRunResult(verification.run);
    setTestResults(verification.results);

    if (verification.allPassed) {
      setJustPassed(true);
      if (!completedSet.has(activeLesson.id)) {
        const nextCompleted = Array.from(new Set([...localCompleted, activeLesson.id]));
        setLocalCompleted(nextCompleted);
        writeLocalCompleted(userKey, nextCompleted);
        awardCustomXp(
          activeLesson.xpReward,
          isEn ? `Python Course: ${activeLesson.titleEn}` : `Kurs Python: ${activeLesson.titlePl}`,
          rewardKeyFor(activeLesson.id),
          { lessonId: activeLesson.id, code: currentCode },
        );
      }
    } else {
      setJustPassed(false);
    }
  }, [activeLesson, awardCustomXp, completedSet, currentCode, isEn, localCompleted, userKey]);

  const handleResetLesson = useCallback(() => {
    setCodeByLesson((prev) => ({ ...prev, [activeLesson.id]: activeLesson.starterCode }));
    setRunResult(null);
    setTestResults([]);
    setJustPassed(false);
  }, [activeLesson.id, activeLesson.starterCode]);

  const handleApplySolution = useCallback(() => {
    setCodeByLesson((prev) => ({ ...prev, [activeLesson.id]: activeLesson.solutionCode }));
    setShowSolutionConfirm(false);
    setRunResult(null);
    setTestResults([]);
    setJustPassed(false);
  }, [activeLesson.id, activeLesson.solutionCode]);

  const handleEditorKeyDown = useCallback(
    (
      e: React.KeyboardEvent<HTMLTextAreaElement>,
      value: string,
      onChange: (next: string) => void,
      onRun: () => void,
    ) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        onRun();
        return;
      }
      if (e.key === 'Tab') {
        e.preventDefault();
        const el = e.currentTarget;
        const start = el.selectionStart;
        const end = el.selectionEnd;
        const next = value.slice(0, start) + '    ' + value.slice(end);
        onChange(next);
        requestAnimationFrame(() => {
          el.selectionStart = el.selectionEnd = start + 4;
        });
      }
    },
    [],
  );

  const handleRunPlayground = useCallback(() => {
    setPlaygroundResult(runPython(playgroundCode));
  }, [playgroundCode]);

  const difficultyLabel = (diff: PythonLesson['difficulty']): string => {
    if (diff === 'beginner') return isEn ? 'Beginner' : 'Podstawy';
    if (diff === 'intermediate') return isEn ? 'Intermediate' : 'Średniozaawansowany';
    return isEn ? 'Project' : 'Projekt';
  };

  const completedCount = completedSet.size;
  const progressPct = Math.round((completedCount / PYTHON_COURSE_LESSONS.length) * 100);
  const hints = isEn ? activeLesson.hintsEn : activeLesson.hintsPl;
  const theoryPoints = isEn ? activeLesson.theoryEn : activeLesson.theoryPl;
  const quizOptions = isEn ? activeLesson.quiz.optionsEn : activeLesson.quiz.optionsPl;
  const codeLineCount = Math.max(8, currentCode.split('\n').length);
  const playgroundLineCount = Math.max(10, playgroundCode.split('\n').length);
  const isLessonCompleted = completedSet.has(activeLesson.id);
  const prevLesson = activeLessonIndex > 0 ? PYTHON_COURSE_LESSONS[activeLessonIndex - 1] : null;
  const nextLesson =
    activeLessonIndex < PYTHON_COURSE_LESSONS.length - 1
      ? PYTHON_COURSE_LESSONS[activeLessonIndex + 1]
      : null;

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 space-y-6">
      {isEditorFullscreen && (
        <div
          aria-hidden="true"
          onClick={() => setIsEditorFullscreen(false)}
          className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm"
        />
      )}
      {/* Course Header */}
      <header className="rounded-2xl border border-slate-800 bg-slate-900 p-5 sm:p-6 space-y-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0 space-y-1.5">
            <button
              type="button"
              onClick={() => setActiveTab('dashboard')}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-slate-200 transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isEn ? 'Back to dashboard' : 'Wróć do pulpitu'}</span>
            </button>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              {isEn ? 'Python from Scratch' : 'Python od Zera'}
            </h1>
            <p className="text-sm text-slate-400 max-w-2xl">
              {isEn
                ? 'Standalone interactive Python 3 course — write real code, run automated tests in your browser, and earn XP.'
                : 'Osobny, interaktywny kurs Pythona 3 — pisz prawdziwy kod, uruchamiaj testy automatyczne w przeglądarce i zdobywaj XP.'}
            </p>
          </div>

          <div className="w-full lg:w-72 shrink-0 space-y-2">
            <div className="flex items-baseline justify-between text-xs font-semibold">
              <span className="text-slate-300 tabular-nums">
                {completedCount} / {PYTHON_COURSE_LESSONS.length} {isEn ? 'lessons' : 'lekcji'}
              </span>
              <span className="text-emerald-400 tabular-nums">
                {earnedXp} / {totalXpPossible} XP · {progressPct}%
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-sky-500 to-emerald-400 transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Mode Navigation & Mobile Curriculum Toggle */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-4">
          <div
            role="tablist"
            aria-label={isEn ? 'Python workspace modes' : 'Tryby kursu Python'}
            className="inline-flex rounded-xl border border-slate-800 bg-slate-950 p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'lesson'}
              onClick={() => setMode('lesson')}
              className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                mode === 'lesson'
                  ? 'bg-sky-600 text-white'
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isEn ? 'Lesson & Code' : 'Lekcja i kod'}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'quiz'}
              onClick={() => setMode('quiz')}
              className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                mode === 'quiz'
                  ? 'bg-sky-600 text-white'
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isEn ? 'Quick Quiz' : 'Szybki quiz'}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'playground'}
              onClick={() => setMode('playground')}
              className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                mode === 'playground'
                  ? 'bg-sky-600 text-white'
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isEn ? 'Playground' : 'Piaskownica'}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-100 hover:bg-slate-700 whitespace-nowrap shrink-0"
          >
            <BookOpen className="h-3.5 w-3.5 text-sky-400" aria-hidden="true" />
            <span>
              {isEn ? 'Curriculum' : 'Spis lekcji'} ({activeLesson.order}/18)
            </span>
            <ChevronDown
              className={`h-3.5 w-3.5 transition-transform ${mobileMenuOpen ? 'rotate-180' : ''}`}
              aria-hidden="true"
            />
          </button>
        </div>
      </header>

      {/* Two-Zone Layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[290px_minmax(0,1fr)] items-start">
        {/* Curriculum Sidebar */}
        <aside
          aria-label={isEn ? 'Python curriculum' : 'Program kursu Python'}
          className={`${
            mobileMenuOpen ? 'block' : 'hidden'
          } lg:block rounded-2xl border border-slate-800 bg-slate-900 p-4 space-y-5 lg:sticky lg:top-20 max-h-[calc(100vh-6rem)] overflow-y-auto`}
        >
          {PYTHON_COURSE_MODULES.map((mod) => {
            const modLessons = PYTHON_COURSE_LESSONS.filter((l) => l.moduleId === mod.id);
            const modDone = modLessons.filter((l) => completedSet.has(l.id)).length;

            return (
              <div key={mod.id} className="space-y-2">
                <div className="flex items-baseline justify-between gap-2 px-1">
                  <h2 className={`text-xs font-bold uppercase tracking-wider ${mod.accent}`}>
                    {mod.id}. {isEn ? mod.titleEn : mod.titlePl}
                  </h2>
                  <span className="text-[11px] font-semibold tabular-nums text-slate-500">
                    {modDone}/{modLessons.length}
                  </span>
                </div>
                <ol className="space-y-1">
                  {modLessons.map((lesson) => {
                    const isActive = lesson.id === activeLesson.id && mode !== 'playground';
                    const done = completedSet.has(lesson.id);

                    return (
                      <li key={lesson.id}>
                        <button
                          type="button"
                          onClick={() => selectLesson(lesson.id)}
                          aria-current={isActive ? 'page' : undefined}
                          className={`flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-xs transition-colors ${
                            isActive
                              ? 'bg-sky-500/15 text-white font-semibold ring-1 ring-sky-500/40'
                              : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                          }`}
                        >
                          <span
                            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-[11px] font-bold tabular-nums ${
                              done
                                ? 'bg-emerald-500/20 text-emerald-400'
                                : isActive
                                ? 'bg-sky-500 text-slate-950'
                                : 'bg-slate-800 text-slate-400'
                            }`}
                          >
                            {done ? <Check className="h-3 w-3" aria-hidden="true" /> : lesson.order}
                          </span>
                          <span className="min-w-0 flex-1 truncate">
                            {isEn ? lesson.titleEn : lesson.titlePl}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ol>
              </div>
            );
          })}
        </aside>

        {/* Main Workspace */}
        <section className="min-w-0 space-y-5">
          {mode === 'playground' ? (
            /* PLAYGROUND MODE */
            <div
              className={`${
                isEditorFullscreen
                  ? 'fixed inset-2 sm:inset-4 z-[60] flex flex-col overflow-y-auto shadow-2xl'
                  : 'space-y-5'
              } rounded-2xl border border-slate-800 bg-slate-900 p-5 sm:p-6 gap-4`}
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-lg font-bold text-white">
                    {isEn ? 'Python 3 Sandbox' : 'Piaskownica Python 3'}
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {isEn
                      ? 'Experiment freely with variables, loops, comprehensions, dicts, and functions. Press Ctrl+Enter to run.'
                      : 'Eksperymentuj swobodnie ze zmiennymi, pętlami, słownikami i funkcjami. Naciśnij Ctrl+Enter, aby uruchomić.'}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <div
                    role="group"
                    aria-label={isEn ? 'Editor section size' : 'Rozmiar sekcji edytora'}
                    className="inline-flex items-center gap-0.5 rounded-lg border border-slate-800 bg-slate-950 p-0.5"
                  >
                    {!isEditorFullscreen &&
                      (['compact', 'standard', 'tall'] as const).map((preset) => {
                        const labels = { compact: 'S', standard: 'M', tall: 'L' }[preset];
                        return (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => setHeightPreset(preset)}
                            aria-pressed={activeHeightPreset === preset}
                            className={`h-7 min-w-7 px-1.5 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                              activeHeightPreset === preset
                                ? 'bg-sky-600 text-white'
                                : 'text-slate-400 hover:text-white hover:bg-slate-800'
                            }`}
                          >
                            {labels}
                          </button>
                        );
                      })}
                    <button
                      type="button"
                      onClick={() => setIsEditorFullscreen((prev) => !prev)}
                      aria-label={isEditorFullscreen ? (isEn ? 'Exit fullscreen' : 'Zmniejsz') : isEn ? 'Expand fullscreen' : 'Powiększ'}
                      className={`inline-flex items-center gap-1 h-7 px-2 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                        isEditorFullscreen ? 'bg-sky-600 text-white' : 'text-slate-300 hover:text-white hover:bg-slate-800'
                      }`}
                    >
                      {isEditorFullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
                      <span className="hidden sm:inline">{isEditorFullscreen ? (isEn ? 'Shrink' : 'Zmniejsz') : isEn ? 'Expand' : 'Powiększ'}</span>
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={handleRunPlayground}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 px-4 py-2.5 text-xs font-bold text-white whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                  >
                    <Play className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{isEn ? 'Run Python' : 'Uruchom Python'}</span>
                  </button>
                </div>
              </div>

              {/* Preset Buttons */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-medium text-slate-400 mr-1">
                  {isEn ? 'Examples:' : 'Przykłady:'}
                </span>
                {PYTHON_PLAYGROUND_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      setActivePresetId(preset.id);
                      setPlaygroundCode(preset.code);
                      setPlaygroundResult(null);
                    }}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      activePresetId === preset.id
                        ? 'border-sky-500/50 bg-sky-500/15 text-sky-200'
                        : 'border-slate-700 bg-slate-950 text-slate-300 hover:border-slate-600 hover:text-white'
                    }`}
                  >
                    {isEn ? preset.titleEn : preset.titlePl}
                  </button>
                ))}
              </div>

              {/* Playground Code Editor */}
              <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-950">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-slate-900/70 px-3.5 py-2 text-xs text-slate-400">
                  <span className="font-mono">playground.py</span>
                  <div className="flex items-center gap-2">
                    <div className="inline-flex items-center rounded border border-slate-800 bg-slate-950/70">
                      <button
                        type="button"
                        disabled={viewPrefs.fontSize <= EDITOR_PREFS_LIMITS.minFontSize}
                        onClick={() => adjustFontSize(-1)}
                        aria-label={isEn ? 'Decrease font size' : 'Zmniejsz czcionkę'}
                        className="p-1 text-slate-400 hover:text-white disabled:opacity-35 cursor-pointer"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="px-1 text-[10px] font-mono tabular-nums">{viewPrefs.fontSize}</span>
                      <button
                        type="button"
                        disabled={viewPrefs.fontSize >= EDITOR_PREFS_LIMITS.maxFontSize}
                        onClick={() => adjustFontSize(1)}
                        aria-label={isEn ? 'Increase font size' : 'Powiększ czcionkę'}
                        className="p-1 text-slate-400 hover:text-white disabled:opacity-35 cursor-pointer"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={toggleWordWrap}
                      aria-pressed={viewPrefs.wordWrap}
                      className={`inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] cursor-pointer ${
                        viewPrefs.wordWrap ? 'bg-sky-500/15 text-sky-300' : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <WrapText className="h-3 w-3" />
                      <span className="hidden sm:inline">{isEn ? 'Wrap' : 'Zawijaj'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const current = PYTHON_PLAYGROUND_PRESETS.find((p) => p.id === activePresetId);
                        setPlaygroundCode(current?.code ?? '');
                        setPlaygroundResult(null);
                      }}
                      className="inline-flex items-center gap-1 text-slate-400 hover:text-slate-200 cursor-pointer"
                    >
                      <RotateCcw className="h-3 w-3" aria-hidden="true" />
                      <span>{isEn ? 'Reset' : 'Resetuj'}</span>
                    </button>
                  </div>
                </div>
                <div
                  style={{
                    fontSize: `${viewPrefs.fontSize}px`,
                    lineHeight: 1.6,
                    height: isEditorFullscreen ? '55vh' : `${Math.max(220, viewPrefs.workspaceHeight - 100)}px`,
                  }}
                  className="flex font-mono overflow-auto"
                >
                  {!viewPrefs.wordWrap && (
                    <div
                      aria-hidden="true"
                      className="select-none border-r border-slate-800/80 bg-slate-950 px-3 py-3 text-right text-slate-600 tabular-nums shrink-0"
                    >
                      {Array.from({ length: playgroundLineCount }, (_, idx) => (
                        <div key={idx}>{idx + 1}</div>
                      ))}
                    </div>
                  )}
                  <textarea
                    aria-label={isEn ? 'Python playground code editor' : 'Edytor kodu piaskownicy Python'}
                    value={playgroundCode}
                    onChange={(e) => setPlaygroundCode(e.target.value)}
                    onKeyDown={(e) =>
                      handleEditorKeyDown(e, playgroundCode, setPlaygroundCode, handleRunPlayground)
                    }
                    spellCheck={false}
                    className={`w-full h-full resize-none bg-transparent p-3 text-slate-100 outline-none focus-visible:ring-1 focus-visible:ring-sky-500/60 ${
                      viewPrefs.wordWrap ? 'whitespace-pre-wrap break-words' : 'whitespace-pre'
                    }`}
                  />
                </div>
              </div>

              {/* Playground Console Output */}
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-400">
                  <span className="inline-flex items-center gap-1.5">
                    <Terminal className="h-3.5 w-3.5 text-sky-400" aria-hidden="true" />
                    <span>{isEn ? 'Console output' : 'Wynik konsoli'}</span>
                  </span>
                  {playgroundResult && (
                    <span className={playgroundResult.ok ? 'text-emerald-400' : 'text-rose-400'}>
                      {playgroundResult.ok
                        ? isEn
                          ? 'Executed cleanly'
                          : 'Wykonano poprawnie'
                        : isEn
                        ? 'Runtime error'
                        : 'Błąd wykonania'}
                    </span>
                  )}
                </div>
                {!playgroundResult ? (
                  <p className="font-mono text-xs text-slate-500">
                    {isEn
                      ? 'Click "Run Python" (or press Ctrl+Enter) to see stdout here.'
                      : 'Kliknij „Uruchom Python” (lub Ctrl+Enter), aby zobaczyć wynik.'}
                  </p>
                ) : (
                  <div className="space-y-1.5 font-mono text-xs">
                    {playgroundResult.output.length > 0 ? (
                      <pre className="whitespace-pre-wrap break-words text-emerald-300">
                        {playgroundResult.output.join('\n')}
                      </pre>
                    ) : playgroundResult.ok ? (
                      <p className="text-slate-500">
                        {isEn ? '(No print() output)' : '(Brak wypisania przez print())'}
                      </p>
                    ) : null}
                    {playgroundResult.error && (
                      <p className="rounded-lg border border-rose-500/30 bg-rose-950/40 px-3 py-2 text-rose-300">
                        {playgroundResult.errorLine
                          ? `${isEn ? 'Line' : 'Linia'} ${playgroundResult.errorLine} · `
                          : ''}
                        {playgroundResult.error}
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          ) : mode === 'quiz' ? (
            /* QUICK QUIZ MODE */
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5 sm:p-6 space-y-5">
              <div className="space-y-1">
                <p className="text-xs font-medium text-slate-400">
                  {isEn ? `Module ${activeModule.id}` : `Moduł ${activeModule.id}`} ·{' '}
                  {isEn ? `Lesson ${activeLesson.order}/18` : `Lekcja ${activeLesson.order}/18`} ·{' '}
                  {isEn ? 'Quick check' : 'Szybkie sprawdzenie'}
                </p>
                <h2 className="text-xl font-bold text-white">
                  {isEn ? activeLesson.quiz.questionEn : activeLesson.quiz.questionPl}
                </h2>
              </div>

              <div className="space-y-2.5">
                {quizOptions.map((option, idx) => {
                  const isPicked = selectedQuizOption === idx;
                  const isCorrect = idx === activeLesson.quiz.correctIndex;
                  const showFeedback = selectedQuizOption !== null;

                  let stateClass =
                    'border-slate-800 bg-slate-950 text-slate-200 hover:border-slate-600';
                  if (showFeedback && isCorrect) {
                    stateClass = 'border-emerald-500/60 bg-emerald-950/40 text-emerald-200';
                  } else if (showFeedback && isPicked && !isCorrect) {
                    stateClass = 'border-rose-500/60 bg-rose-950/40 text-rose-200';
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setSelectedQuizOption(idx)}
                      className={`flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-sm font-medium transition-colors ${stateClass}`}
                    >
                      <span>{option}</span>
                      {showFeedback && isCorrect && (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
                      )}
                      {showFeedback && isPicked && !isCorrect && (
                        <XCircle className="h-4 w-4 shrink-0 text-rose-400" aria-hidden="true" />
                      )}
                    </button>
                  );
                })}
              </div>

              {selectedQuizOption !== null && (
                <div
                  className={`rounded-xl border p-4 text-sm ${
                    selectedQuizOption === activeLesson.quiz.correctIndex
                      ? 'border-emerald-500/40 bg-emerald-950/30 text-emerald-100'
                      : 'border-amber-500/40 bg-amber-950/30 text-amber-100'
                  }`}
                >
                  <p className="font-bold">
                    {selectedQuizOption === activeLesson.quiz.correctIndex
                      ? isEn
                        ? 'Correct!'
                        : 'Poprawna odpowiedź!'
                      : isEn
                      ? 'Not quite — here is why:'
                      : 'Nie tym razem — zobacz wyjaśnienie:'}
                  </p>
                  <p className="mt-1 text-xs sm:text-sm opacity-90">
                    {isEn ? activeLesson.quiz.explanationEn : activeLesson.quiz.explanationPl}
                  </p>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-4">
                <button
                  type="button"
                  onClick={() => setMode('lesson')}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800 hover:bg-slate-700 px-4 py-2 text-xs font-semibold text-white"
                >
                  <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{isEn ? 'Back to coding challenge' : 'Wróć do zadania z kodem'}</span>
                </button>
                {nextLesson && (
                  <button
                    type="button"
                    onClick={() => selectLesson(nextLesson.id)}
                    className="inline-flex items-center gap-2 rounded-xl bg-sky-600 hover:bg-sky-500 px-4 py-2 text-xs font-bold text-white"
                  >
                    <span>{isEn ? 'Next lesson' : 'Następna lekcja'}</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>
          ) : (
            /* LESSON & CODE MODE */
            <>
              {/* Lesson Explanation Card */}
              <article className="rounded-2xl border border-slate-800 bg-slate-900 p-5 sm:p-6 space-y-5">
                <div className="space-y-1.5">
                  <p className="text-xs font-medium text-slate-400 tabular-nums">
                    {isEn ? `Module ${activeModule.id}` : `Moduł ${activeModule.id}`} ·{' '}
                    {isEn ? `Lesson ${activeLesson.order}/18` : `Lekcja ${activeLesson.order}/18`} ·{' '}
                    {difficultyLabel(activeLesson.difficulty)} · {activeLesson.minutes} min · +
                    {activeLesson.xpReward} XP
                    {isLessonCompleted && (
                      <span className="ml-2 font-semibold text-emerald-400">
                        · {isEn ? 'Completed' : 'Ukończono'}
                      </span>
                    )}
                  </p>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-white">
                    {isEn ? activeLesson.titleEn : activeLesson.titlePl}
                  </h2>
                  <p className="text-sm text-slate-300">
                    {isEn ? activeLesson.subtitleEn : activeLesson.subtitlePl}
                  </p>
                </div>

                {/* Mental Model / Analogy */}
                <div className="rounded-xl border border-sky-500/25 bg-sky-950/25 p-4 text-sm text-slate-200 leading-relaxed">
                  <span className="font-bold text-sky-300">
                    {isEn ? 'Mental model: ' : 'Jak to sobie wyobrazić: '}
                  </span>
                  {isEn ? activeLesson.analogyEn : activeLesson.analogyPl}
                </div>

                {/* Key Theory Points + Mini Syntax Example */}
                <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                  <div className="space-y-2.5">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      {isEn ? 'Key rules' : 'Najważniejsze zasady'}
                    </h3>
                    <ul className="space-y-2 text-sm text-slate-200 leading-relaxed">
                      {theoryPoints.map((point, idx) => (
                        <li key={idx} className="flex items-start gap-2.5">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-400" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-2">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      {isEn ? 'Syntax example' : 'Przykład składni'}
                    </h3>
                    <pre className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950 p-3.5 font-mono text-xs leading-6 text-sky-200">
                      {activeLesson.exampleCode}
                    </pre>
                  </div>
                </div>
              </article>

              {/* Coding Challenge + Editor + Live Console */}
              <div
                className={`${
                  isEditorFullscreen
                    ? 'fixed inset-2 sm:inset-4 z-[60] flex flex-col overflow-y-auto shadow-2xl'
                    : ''
                } rounded-2xl border border-slate-800 bg-slate-900 p-5 sm:p-6 space-y-4`}
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-base font-bold text-white flex items-center gap-2">
                      <ListChecks className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                      <span>{isEn ? 'Hands-on Challenge' : 'Zadanie praktyczne'}</span>
                    </h3>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="hidden md:inline text-xs text-slate-400">
                        {isEn ? 'Ctrl + Enter' : 'Skrót: Ctrl + Enter'}
                      </span>
                      <button
                        type="button"
                        onClick={toggleBriefCollapsed}
                        aria-expanded={!viewPrefs.briefCollapsed}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-950 px-2 py-1 text-[11px] font-medium text-slate-400 hover:text-white cursor-pointer"
                      >
                        {viewPrefs.briefCollapsed ? (
                          <>
                            <ChevronDown className="h-3.5 w-3.5" />
                            <span>{isEn ? 'Show brief' : 'Rozwiń opis'}</span>
                          </>
                        ) : (
                          <>
                            <ChevronUp className="h-3.5 w-3.5" />
                            <span>{isEn ? 'Hide brief' : 'Zwiń opis'}</span>
                          </>
                        )}
                      </button>
                      <div
                        role="group"
                        aria-label={isEn ? 'Editor section size' : 'Rozmiar sekcji edytora'}
                        className="inline-flex items-center gap-0.5 rounded-lg border border-slate-800 bg-slate-950 p-0.5"
                      >
                        {!isEditorFullscreen &&
                          (['compact', 'standard', 'tall'] as const).map((preset) => {
                            const labels = { compact: 'S', standard: 'M', tall: 'L' }[preset];
                            return (
                              <button
                                key={preset}
                                type="button"
                                onClick={() => setHeightPreset(preset)}
                                aria-pressed={activeHeightPreset === preset}
                                className={`h-6 min-w-6 px-1.5 rounded text-[11px] font-semibold transition-colors cursor-pointer ${
                                  activeHeightPreset === preset
                                    ? 'bg-sky-600 text-white'
                                    : 'text-slate-400 hover:text-white hover:bg-slate-800'
                                }`}
                              >
                                {labels}
                              </button>
                            );
                          })}
                        <button
                          type="button"
                          onClick={() => setIsEditorFullscreen((prev) => !prev)}
                          aria-label={isEditorFullscreen ? (isEn ? 'Exit fullscreen' : 'Zmniejsz') : isEn ? 'Expand fullscreen' : 'Powiększ'}
                          className={`inline-flex items-center gap-1 h-6 px-2 rounded text-[11px] font-semibold transition-colors cursor-pointer ${
                            isEditorFullscreen ? 'bg-sky-600 text-white' : 'text-slate-300 hover:text-white hover:bg-slate-800'
                          }`}
                        >
                          {isEditorFullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
                          <span className="hidden sm:inline">{isEditorFullscreen ? (isEn ? 'Shrink' : 'Zmniejsz') : isEn ? 'Expand' : 'Powiększ'}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                  {!viewPrefs.briefCollapsed && (
                    <p className="text-sm text-slate-200 leading-relaxed">
                      {isEn ? activeLesson.taskEn : activeLesson.taskPl}
                    </p>
                  )}
                </div>

                {/* Code Editor */}
                <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-950">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-slate-900/70 px-3.5 py-2 text-xs">
                    <span className="font-mono text-slate-400">
                      {activeLesson.id}.py
                    </span>
                    <div className="flex flex-wrap items-center gap-2">
                      <div className="inline-flex items-center rounded border border-slate-800 bg-slate-950/70">
                        <button
                          type="button"
                          disabled={viewPrefs.fontSize <= EDITOR_PREFS_LIMITS.minFontSize}
                          onClick={() => adjustFontSize(-1)}
                          aria-label={isEn ? 'Decrease font size' : 'Zmniejsz czcionkę'}
                          className="p-1 text-slate-400 hover:text-white disabled:opacity-35 cursor-pointer"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="px-1 text-[10px] font-mono tabular-nums text-slate-400">
                          {viewPrefs.fontSize}
                        </span>
                        <button
                          type="button"
                          disabled={viewPrefs.fontSize >= EDITOR_PREFS_LIMITS.maxFontSize}
                          onClick={() => adjustFontSize(1)}
                          aria-label={isEn ? 'Increase font size' : 'Powiększ czcionkę'}
                          className="p-1 text-slate-400 hover:text-white disabled:opacity-35 cursor-pointer"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={toggleWordWrap}
                        aria-pressed={viewPrefs.wordWrap}
                        className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] whitespace-nowrap shrink-0 cursor-pointer ${
                          viewPrefs.wordWrap
                            ? 'bg-sky-500/15 text-sky-300'
                            : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                        }`}
                      >
                        <WrapText className="h-3 w-3" aria-hidden="true" />
                        <span className="hidden sm:inline">{isEn ? 'Wrap' : 'Zawijaj'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          setRevealedHints((prev) => Math.min(hints.length, prev + 1))
                        }
                        disabled={revealedHints >= hints.length}
                        className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-amber-300 hover:bg-slate-800 disabled:opacity-40 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>
                          {isEn ? 'Hint' : 'Podpowiedź'} ({revealedHints}/{hints.length})
                        </span>
                      </button>

                      {!showSolutionConfirm ? (
                        <button
                          type="button"
                          onClick={() => setShowSolutionConfirm(true)}
                          className="rounded-lg px-2 py-1 text-slate-400 hover:bg-slate-800 hover:text-slate-200 whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          {isEn ? 'Show solution' : 'Pokaż rozwiązanie'}
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={handleApplySolution}
                          className="rounded-lg bg-amber-500/20 px-2.5 py-1 font-semibold text-amber-200 hover:bg-amber-500/30 whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          {isEn ? 'Confirm: fill solution' : 'Potwierdź: wstaw rozwiązanie'}
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={handleResetLesson}
                        className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-slate-400 hover:bg-slate-800 hover:text-slate-200 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <RotateCcw className="h-3 w-3" aria-hidden="true" />
                        <span>{isEn ? 'Reset' : 'Resetuj'}</span>
                      </button>
                    </div>
                  </div>

                  <div
                    style={{
                      fontSize: `${viewPrefs.fontSize}px`,
                      lineHeight: 1.6,
                      height: isEditorFullscreen ? '52vh' : `${Math.max(220, viewPrefs.workspaceHeight - 120)}px`,
                    }}
                    className="flex font-mono overflow-auto"
                  >
                    {!viewPrefs.wordWrap && (
                      <div
                        aria-hidden="true"
                        className="select-none border-r border-slate-800/80 bg-slate-950 px-3 py-3 text-right text-slate-600 tabular-nums shrink-0"
                      >
                        {Array.from({ length: codeLineCount }, (_, idx) => (
                          <div
                            key={idx}
                            className={
                              runResult?.errorLine === idx + 1 ? 'text-rose-400 font-bold' : undefined
                            }
                          >
                            {idx + 1}
                          </div>
                        ))}
                      </div>
                    )}
                    <textarea
                      ref={editorRef}
                      aria-label={isEn ? 'Python code editor' : 'Edytor kodu Python'}
                      value={currentCode}
                      onChange={(e) =>
                        setCodeByLesson((prev) => ({ ...prev, [activeLesson.id]: e.target.value }))
                      }
                      onKeyDown={(e) =>
                        handleEditorKeyDown(
                          e,
                          currentCode,
                          (next) =>
                            setCodeByLesson((prev) => ({ ...prev, [activeLesson.id]: next })),
                          handleRunLesson,
                        )
                      }
                      spellCheck={false}
                      className={`w-full h-full resize-none bg-transparent p-3 text-slate-100 outline-none focus-visible:ring-1 focus-visible:ring-sky-500/60 ${
                        viewPrefs.wordWrap ? 'whitespace-pre-wrap break-words' : 'whitespace-pre'
                      }`}
                    />
                  </div>
                </div>

                {/* Progressive Hints */}
                {revealedHints > 0 && (
                  <div className="rounded-xl border border-amber-500/30 bg-amber-950/20 p-3.5 space-y-1.5 text-xs text-amber-100">
                    {hints.slice(0, revealedHints).map((hint, idx) => (
                      <p key={idx}>
                        <span className="font-bold text-amber-300">
                          {isEn ? `Hint ${idx + 1}: ` : `Podpowiedź ${idx + 1}: `}
                        </span>
                        {hint}
                      </p>
                    ))}
                  </div>
                )}

                {/* Primary Run Button */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={handleRunLesson}
                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 px-5 py-2.5 text-sm font-bold text-white transition-colors whitespace-nowrap shrink-0"
                  >
                    <Play className="h-4 w-4" aria-hidden="true" />
                    <span>{isEn ? 'Run & Check Tests' : 'Uruchom i sprawdź testy'}</span>
                  </button>

                  <div className="flex items-center gap-2">
                    {prevLesson && (
                      <button
                        type="button"
                        onClick={() => selectLesson(prevLesson.id)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 hover:bg-slate-700 px-3 py-2 text-xs font-semibold text-slate-200 whitespace-nowrap shrink-0"
                      >
                        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{isEn ? 'Previous' : 'Poprzednia'}</span>
                      </button>
                    )}
                    {nextLesson && (
                      <button
                        type="button"
                        onClick={() => selectLesson(nextLesson.id)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 hover:bg-slate-700 px-3 py-2 text-xs font-semibold text-slate-200 whitespace-nowrap shrink-0"
                      >
                        <span>{isEn ? 'Next' : 'Następna'}</span>
                        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Live Output + Automated Tests */}
                <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                  {/* Console stdout */}
                  <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-2">
                    <p className="text-xs font-semibold text-slate-400 flex items-center gap-1.5">
                      <Terminal className="h-3.5 w-3.5 text-sky-400" aria-hidden="true" />
                      <span>{isEn ? 'Console output' : 'Wynik konsoli'}</span>
                    </p>
                    {!runResult ? (
                      <p className="font-mono text-xs text-slate-500">
                        {isEn
                          ? 'Run your code to view print() output and errors.'
                          : 'Uruchom kod, aby zobaczyć wynik print() oraz ewentualne błędy.'}
                      </p>
                    ) : (
                      <div className="space-y-1.5 font-mono text-xs">
                        {runResult.output.length > 0 ? (
                          <pre className="whitespace-pre-wrap break-words text-emerald-300">
                            {runResult.output.join('\n')}
                          </pre>
                        ) : runResult.ok ? (
                          <p className="text-slate-500">
                            {isEn ? '(No console output)' : '(Brak tekstu w konsoli)'}
                          </p>
                        ) : null}
                        {runResult.error && (
                          <p className="rounded-lg border border-rose-500/30 bg-rose-950/40 px-3 py-2 text-rose-300">
                            {runResult.errorLine
                              ? `${isEn ? 'Line' : 'Linia'} ${runResult.errorLine} · `
                              : ''}
                            {runResult.error}
                          </p>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Test Checklist */}
                  <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-2.5">
                    <p className="text-xs font-semibold text-slate-400 flex items-center justify-between">
                      <span>{isEn ? 'Automated checks' : 'Testy automatyczne'}</span>
                      {testResults.length > 0 && (
                        <span className="tabular-nums text-slate-300">
                          {testResults.filter((t) => t.passed).length}/{testResults.length}{' '}
                          {isEn ? 'passed' : 'zaliczono'}
                        </span>
                      )}
                    </p>
                    <ul className="space-y-2 text-xs">
                      {(testResults.length > 0
                        ? testResults
                        : activeLesson.tests.map((t) => ({
                            id: t.id,
                            label: isEn ? t.labelEn : t.labelPl,
                            passed: null as boolean | null,
                            detail: undefined as string | undefined,
                          }))
                      ).map((item) => (
                        <li key={item.id} className="flex items-start gap-2">
                          {item.passed === true ? (
                            <CheckCircle2
                              className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400"
                              aria-hidden="true"
                            />
                          ) : item.passed === false ? (
                            <XCircle
                              className="mt-0.5 h-4 w-4 shrink-0 text-rose-400"
                              aria-hidden="true"
                            />
                          ) : (
                            <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full border border-slate-600" />
                          )}
                          <div className="min-w-0">
                            <p
                              className={
                                item.passed === true
                                  ? 'text-emerald-200 font-medium'
                                  : item.passed === false
                                  ? 'text-rose-200 font-medium'
                                  : 'text-slate-300'
                              }
                            >
                              {item.label}
                              {item.passed === true && (
                                <span className="sr-only">
                                  {' '}
                                  {isEn ? 'Passed' : 'Zaliczono'}
                                </span>
                              )}
                              {item.passed === false && (
                                <span className="sr-only">
                                  {' '}
                                  {isEn ? 'Failed' : 'Nie zaliczono'}
                                </span>
                              )}
                            </p>
                            {item.detail && (
                              <p className="text-[11px] text-rose-300/90 mt-0.5">{item.detail}</p>
                            )}
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Success Banner */}
                {justPassed && (
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-xl border border-emerald-500/40 bg-emerald-950/35 p-4">
                    <div className="flex items-center gap-3">
                      <Trophy className="h-5 w-5 shrink-0 text-emerald-400" aria-hidden="true" />
                      <div>
                        <p className="text-sm font-bold text-white">
                          {isEn
                            ? `All tests passed! (+${activeLesson.xpReward} XP)`
                            : `Wszystkie testy zaliczone! (+${activeLesson.xpReward} XP)`}
                        </p>
                        <p className="text-xs text-emerald-200/90">
                          {isEn
                            ? 'Test your understanding with the quick quiz or move on to the next lesson.'
                            : 'Utrwal wiedzę szybkim quizem albo przejdź od razu do kolejnej lekcji.'}
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setMode('quiz')}
                        className="rounded-lg border border-emerald-400/40 px-3 py-2 text-xs font-semibold text-emerald-100 hover:bg-emerald-500/20 whitespace-nowrap"
                      >
                        {isEn ? 'Quick quiz' : 'Szybki quiz'}
                      </button>
                      {nextLesson && (
                        <button
                          type="button"
                          onClick={() => selectLesson(nextLesson.id)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 px-3.5 py-2 text-xs font-bold text-white whitespace-nowrap"
                        >
                          <span>{isEn ? 'Next lesson' : 'Następna lekcja'}</span>
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
};
