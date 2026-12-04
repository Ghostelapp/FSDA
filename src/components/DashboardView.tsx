import { formLessonId, readFormProgress } from '../utils/formLessonResume';
import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { calculateLevel } from '../utils/gamification';
import { formatDaysLabel } from '../utils/i18n';
import { getModuleTreeBranchMeta } from '../utils/curriculumMap';
import { LearningProgressChart } from './LearningProgressChart';
import { DailyGoalReminderCard } from './DailyGoalReminderCard';
import { GoogleAdSenseBanner } from './GoogleAdSenseBanner';
import { RichInlineText } from './RichInlineText';
import { KidsRobloxModuleCard } from './KidsRobloxModuleCard';
import { JUNIOR_ROBLOX_MISSIONS } from '../data/robloxJuniorData';
import {
  Sparkles,
  Flame,
  Award,
  CheckCircle2,
  ArrowRight,
  Bell,
  AlertTriangle,
  FolderGit2,
  ChevronDown,
  ChevronUp,
  TrendingUp,
  Zap,
  Code2,
  GitBranch,
  Check,
  Play,
  Gamepad2,
  BarChart3,
} from 'lucide-react';

type DashboardWorkspaceTab = 'tree' | 'activity' | 'badges' | 'announcements';
type TreePhaseFilter = 'all' | 'phase1' | 'phase2' | 'phase3' | 'phase4' | 'kids_roblox';

export const DashboardView: React.FC = () => {
  const {
    currentUser,
    isAuthenticated,
    setActiveTab,
    localizedAnnouncements,
    weakAreas,
    allModules,
    allBadges,
    allLessons,
    allProjects,
    language,
  } = useApp();
  const isEn = language === 'en';
  const safeCompletedLessons = currentUser.completedLessons ?? [];
  const safeCompletedProjects = currentUser.completedProjects ?? [];
  const safeUnlockedBadges = currentUser.unlockedBadges ?? [];
  const safeStreakDays = currentUser.streakDays ?? 0;
  const levelInfo = calculateLevel(currentUser.xp ?? 0, language);

  const totalLessons = allLessons.length;
  const completedCount = safeCompletedLessons.length;

  // Next recommended lesson in strict pedagogical order
  const resumeForm = readFormProgress(currentUser.id, 'lastLesson') === formLessonId && !safeCompletedLessons.includes(formLessonId);
  const nextLesson = (resumeForm ? allLessons.find(lesson => lesson.id === formLessonId) : undefined) || allLessons.find((l) => !safeCompletedLessons.includes(l.id)) || allLessons[0];
  const recommendedModuleId = nextLesson?.moduleId || 1;

  // Start with all modules collapsed (null) so the tree fits on one screen without scrolling!
  const [selectedDashboardModuleId, setSelectedDashboardModuleId] = useState<number | null>(null);
  const [activeWorkspaceTab, setActiveWorkspaceTab] = useState<DashboardWorkspaceTab>('tree');
  const [phaseFilter, setPhaseFilter] = useState<TreePhaseFilter>('all');

  const activeModule =
    allModules.find((m) => m.id === (selectedDashboardModuleId ?? recommendedModuleId)) ||
    allModules[0];
  const activeModuleCompletedCount = activeModule.lessons.filter((l) =>
    safeCompletedLessons.includes(l.id)
  ).length;

  const filteredModules = useMemo(() => {
    switch (phaseFilter) {
      case 'phase1':
        return allModules.filter((m) => m.id >= 1 && m.id <= 4);
      case 'phase2':
        return allModules.filter((m) => m.id >= 5 && m.id <= 8);
      case 'phase3':
        return allModules.filter((m) => m.id >= 9 && m.id <= 12);
      case 'phase4':
        return allModules.filter((m) => m.id >= 13);
      case 'kids_roblox':
        return [];
      case 'all':
      default:
        return allModules;
    }
  }, [allModules, phaseFilter]);

  const isGuest = !isAuthenticated || currentUser.id === 'user-guest';
  const displayName = (currentUser.name || (isEn ? 'Developer' : 'Programisto'))
    .replace(/\s*\(.*?\)\s*/g, '')
    .trim();

  return (
    <div className="mx-auto max-w-7xl px-3 py-3 sm:px-6 sm:py-5 lg:px-8 space-y-4">
      {/* Compact Hero + Next Lesson + 4 KPI Strip (All Above-the-Fold) */}
      <div className="relative overflow-hidden rounded-2xl border border-indigo-500/30 bg-gradient-to-br from-indigo-950 via-slate-900 to-slate-950 p-4 sm:p-5 shadow-xl space-y-4">
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
          <div className="lg:col-span-7 space-y-1.5 min-w-0">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-indigo-300">
              <Zap className="h-3.5 w-3.5 text-indigo-400 shrink-0" />
              <span>
                {isEn
                  ? 'Zero to Junior Full Stack Developer Path'
                  : 'Ścieżka od Zera do Junior Full Stack Developera'}
              </span>
            </div>
            <h1 className="text-lg sm:text-2xl font-extrabold text-white tracking-tight leading-snug">
              {isGuest
                ? isEn
                  ? 'Welcome to the Academy, '
                  : 'Witaj w Akademii, '
                : isEn
                ? 'Welcome back, '
                : 'Witaj ponownie, '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-cyan-400">
                {isGuest ? (isEn ? 'future Developer' : 'przyszły Programisto') : displayName}
              </span>
              !
            </h1>
            <p className="text-xs text-slate-300 leading-relaxed max-w-2xl">
              {isGuest ? (
                isEn ? (
                  <>
                    Browsing in <strong className="text-amber-300">Guest mode</strong>. Pick a technology branch below or continue from Lesson 1.
                  </>
                ) : (
                  <>
                    Tryb <strong className="text-amber-300">Gościa</strong>. Kliknij wybrany moduł w drzewku poniżej (np. HTML, CSS, JS), aby rozwinąć jego lekcje bez przewijania.
                  </>
                )
              ) : isEn ? (
                <>
                  Rank: <strong className="text-indigo-300">{levelInfo.title}</strong> (Lv.{levelInfo.level}). Click any module below to expand lessons on demand.
                </>
              ) : (
                <>
                  Stopień: <strong className="text-indigo-300">{levelInfo.title}</strong> (Poz. {levelInfo.level}). Kliknij dowolny moduł poniżej, aby rozwinąć jego lekcje bez przewijania strony.
                </>
              )}
            </p>
          </div>

          {/* Next Lesson Quick Box */}
          <div className="lg:col-span-5 w-full rounded-xl border border-indigo-500/30 bg-slate-950/80 p-3.5 space-y-2.5">
            <div className="flex items-center justify-between gap-2 text-[10px] font-semibold uppercase tracking-wider text-indigo-300">
              <span>{isEn ? 'Next learning step' : 'Następny krok w nauce'}</span>
              <span className="text-emerald-400 font-mono">
                {isEn ? 'Mod' : 'Moduł'} {nextLesson?.moduleId || 1} · {isEn ? 'Lesson' : 'Lekcja'}{' '}
                {nextLesson?.order || 1}
              </span>
            </div>
            <p className="text-xs sm:text-sm font-bold text-white line-clamp-1">
              <RichInlineText
                text={
                  nextLesson
                    ? nextLesson.title
                    : isEn
                    ? 'First HTML Tags: Headings (<h1>–<h6>) & Paragraphs (<p>)'
                    : 'Pierwsze znaczniki HTML: Nagłówki (<h1>–<h6>) i akapity (<p>)'
                }
              />
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveTab('lesson', nextLesson?.id || 'html-7')}
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-2 text-xs font-bold transition-all shadow"
              >
                <Code2 className="h-3.5 w-3.5 shrink-0" />
                <span>{isEn ? 'Continue lesson' : 'Kontynuuj lekcję'}</span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0" />
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('roblox_junior')}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-300 px-3 py-2 text-xs font-bold transition-colors shrink-0"
                title={isEn ? 'Junior & Roblox Game Dev (7-16)' : 'Strefa Junior & Roblox (Gry 7-16 lat)'}
              >
                <Gamepad2 className="h-3.5 w-3.5 shrink-0" />
                <span>Junior & Roblox</span>
              </button>
            </div>
          </div>
        </div>

        {/* Compact Single-Row Stats + Level Progress Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2 border-t border-slate-800/80">
          <div className="flex items-center justify-between rounded-xl border border-slate-800/90 bg-slate-950/60 px-3 py-2">
            <div>
              <div className="text-[10px] font-semibold text-slate-400">
                {isEn ? 'Level & XP' : 'Poziom i XP'}
              </div>
              <div className="text-sm font-black text-white">
                Lv.{levelInfo.level} · {currentUser.xp ?? 0} XP
              </div>
            </div>
            <Sparkles className="h-4 w-4 text-indigo-400 shrink-0" />
          </div>

          <div className="flex items-center justify-between rounded-xl border border-slate-800/90 bg-slate-950/60 px-3 py-2">
            <div>
              <div className="text-[10px] font-semibold text-slate-400">
                {isEn ? 'Study Streak' : 'Seria Nauki'}
              </div>
              <div className="text-sm font-black text-white">
                {safeStreakDays} {formatDaysLabel(safeStreakDays, language).replace(/^\d+\s*/, '')}
              </div>
            </div>
            <Flame className="h-4 w-4 text-amber-400 fill-amber-400 shrink-0" />
          </div>

          <div className="flex items-center justify-between rounded-xl border border-slate-800/90 bg-slate-950/60 px-3 py-2">
            <div>
              <div className="text-[10px] font-semibold text-slate-400">
                {isEn ? 'Lessons Done' : 'Zaliczone Lekcje'}
              </div>
              <div className="text-sm font-black text-white">
                {completedCount} / {totalLessons}
              </div>
            </div>
            <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
          </div>

          <div className="flex items-center justify-between rounded-xl border border-slate-800/90 bg-slate-950/60 px-3 py-2">
            <div>
              <div className="text-[10px] font-semibold text-slate-400">
                {isEn ? 'Projects' : 'Projekty'}
              </div>
              <div className="text-sm font-black text-white">
                {safeCompletedProjects.length} / {allProjects.length}
              </div>
            </div>
            <FolderGit2 className="h-4 w-4 text-cyan-400 shrink-0" />
          </div>
        </div>
      </div>

      {/* Zero-Scroll Workspace Switcher Tabs (Only ONE section visible at a time!) */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-800 bg-slate-900/90 p-1.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setActiveWorkspaceTab('tree')}
            className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-extrabold transition-all cursor-pointer ${
              activeWorkspaceTab === 'tree'
                ? 'bg-indigo-600 text-white shadow'
                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <GitBranch className="h-3.5 w-3.5" />
            <span>
              {isEn
                ? `1. Interactive Course Tree (${allModules.length})`
                : `1. Drzewko Nauki (${allModules.length} Modułów)`}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveWorkspaceTab('activity')}
            className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-extrabold transition-all cursor-pointer ${
              activeWorkspaceTab === 'activity'
                ? 'bg-indigo-600 text-white shadow'
                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <BarChart3 className="h-3.5 w-3.5 text-cyan-400" />
            <span>
              {isEn ? '2. Progress Chart & Daily Goal' : '2. Wykres Postępów i Cel Dnia'}
            </span>
            {weakAreas.length > 0 && (
              <span className="rounded-md bg-rose-500/20 border border-rose-500/40 px-1.5 py-0.5 text-[10px] text-rose-300">
                {weakAreas.length}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveWorkspaceTab('badges')}
            className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-extrabold transition-all cursor-pointer ${
              activeWorkspaceTab === 'badges'
                ? 'bg-indigo-600 text-white shadow'
                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Award className="h-3.5 w-3.5 text-amber-400" />
            <span>
              {isEn
                ? `3. Badges (${safeUnlockedBadges.length}/${allBadges.length})`
                : `3. Odznaki (${safeUnlockedBadges.length}/${allBadges.length})`}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveWorkspaceTab('announcements')}
            className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-extrabold transition-all cursor-pointer ${
              activeWorkspaceTab === 'announcements'
                ? 'bg-indigo-600 text-white shadow'
                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Bell className="h-3.5 w-3.5 text-emerald-400" />
            <span>
              {isEn
                ? `4. Announcements (${localizedAnnouncements.length})`
                : `4. Ogłoszenia (${localizedAnnouncements.length})`}
            </span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => setActiveTab('roblox_junior')}
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/35 px-3 py-2 text-xs font-extrabold text-emerald-300 transition-colors cursor-pointer"
        >
          <Gamepad2 className="h-3.5 w-3.5 text-emerald-400" />
          <span>{isEn ? 'Kids & Roblox Zone (7–16)' : 'Strefa Junior & Roblox (7–16 lat)'}</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* =====================================================================
          TAB 1: INTERACTIVE COLLAPSIBLE LEARNING TREE (COMPACT, NO ENDLESS SCROLL)
      ===================================================================== */}
      {activeWorkspaceTab === 'tree' && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 sm:p-5 space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-800 pb-3">
            <div>
              <h2 className="text-sm sm:text-base font-extrabold text-white flex items-center gap-2">
                <GitBranch className="h-4 w-4 text-indigo-400 shrink-0" />
                <span>
                  {isEn
                    ? 'Interactive Technology Tree — Click a branch to expand lessons'
                    : 'Interaktywne Drzewko Technologii — Kliknij moduł, aby rozwinąć jego lekcje'}
                </span>
              </h2>
              <p className="text-[11px] text-slate-400 mt-0.5">
                {isEn
                  ? 'All modules are collapsed by default so you never have to scroll a huge list. Filter by stage or click any technology.'
                  : 'Wszystkie moduły są domyślnie zwinięte na jednym ekranie. Wybierz etap nauki lub kliknij technologię (np. HTML5, CSS3, JavaScript), aby rozwinąć lekcje.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 shrink-0">
              {selectedDashboardModuleId !== null && (
                <button
                  type="button"
                  onClick={() => setSelectedDashboardModuleId(null)}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-700 bg-slate-950 text-xs font-bold text-slate-300 hover:text-white cursor-pointer"
                >
                  {isEn ? 'Collapse branch' : 'Zwiń lekcje'}
                </button>
              )}
              <button
                type="button"
                onClick={() => setActiveTab('modules')}
                className="px-3 py-1.5 rounded-lg bg-indigo-600/20 border border-indigo-500/35 text-xs font-bold text-indigo-300 hover:bg-indigo-600 hover:text-white transition-colors inline-flex items-center gap-1 cursor-pointer"
              >
                <span>{isEn ? 'Full Map Inspector' : 'Pełna Mapa + Inspektor'}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Stage Phase Filter Pills (Includes Separate Module 16: Kids & Roblox Studio!) */}
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              {
                id: 'all' as TreePhaseFilter,
                label: isEn
                  ? `All Modules (${allModules.length} + Kids Roblox)`
                  : `Wszystkie Moduły (${allModules.length} + Moduł Dzieci & Roblox)`,
              },
              {
                id: 'phase1' as TreePhaseFilter,
                label: isEn ? 'Stage 1: Start, HTML5, CSS3 & JS (01–04)' : 'Etap 1: Start, HTML5, CSS3 i JS (01–04)',
              },
              {
                id: 'phase2' as TreePhaseFilter,
                label: isEn ? 'Stage 2: DOM, TS, Git & React (05–08)' : 'Etap 2: DOM, TypeScript, Git i React (05–08)',
              },
              {
                id: 'phase3' as TreePhaseFilter,
                label: isEn ? 'Stage 3: State, Node.js, SQL & Auth (09–12)' : 'Etap 3: Stan, Node.js, SQL i Auth (09–12)',
              },
              {
                id: 'phase4' as TreePhaseFilter,
                label: isEn ? 'Stage 4: Next.js, Docker, Testing & Career (13–15)' : 'Etap 4: Next.js, Docker, Testy i Kariera (13–15)',
              },
              {
                id: 'kids_roblox' as TreePhaseFilter,
                label: isEn
                  ? `🎮 Module 16: Kids & Roblox (${JUNIOR_ROBLOX_MISSIONS.length} Lessons)`
                  : `🎮 Moduł 16: Kurs dla Dzieci & Roblox (${JUNIOR_ROBLOX_MISSIONS.length} Lekcji)`,
              },
            ].map((tab) => {
              const isKidsTab = tab.id === 'kids_roblox';
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setPhaseFilter(tab.id);
                    if (isKidsTab) {
                      setSelectedDashboardModuleId(16);
                    }
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                    phaseFilter === tab.id
                      ? isKidsTab
                        ? 'bg-emerald-600 border-emerald-400 text-white shadow-sm'
                        : 'bg-indigo-600 border-indigo-400 text-white shadow-sm'
                      : isKidsTab
                      ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/25'
                      : 'bg-slate-950/90 border-slate-800 text-slate-300 hover:text-white hover:border-slate-700'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Compact 2-Column Collapsible Module Grid (when collapsed, fits 15 modules in just 7 rows!) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 items-start">
            {filteredModules.map((mod) => {
              const branchMeta = getModuleTreeBranchMeta(mod.id, language);
              const isExpanded = selectedDashboardModuleId === mod.id;
              const modDoneCount = mod.lessons.filter((l) =>
                safeCompletedLessons.includes(l.id)
              ).length;
              const modTotalCount = mod.lessons.length;
              const modPercent =
                modTotalCount > 0 ? Math.round((modDoneCount / modTotalCount) * 100) : 0;
              const isModCompleted = modTotalCount > 0 && modDoneCount === modTotalCount;
              const containsNextLesson = mod.lessons.some((l) => l.id === nextLesson?.id);

              return (
                <div
                  key={mod.id}
                  className={`rounded-xl border transition-all overflow-hidden ${
                    isExpanded
                      ? 'md:col-span-2 border-indigo-500/60 bg-slate-900 shadow-lg'
                      : isModCompleted
                      ? 'border-emerald-500/30 bg-slate-950/70 hover:border-emerald-500/50'
                      : containsNextLesson
                      ? 'border-amber-500/45 bg-slate-950/85 hover:border-amber-400'
                      : 'border-slate-800/90 bg-slate-950/60 hover:border-slate-700'
                  }`}
                >
                  {/* Module Branch Header Button */}
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedDashboardModuleId((prev) => (prev === mod.id ? null : mod.id))
                    }
                    aria-expanded={isExpanded}
                    className="w-full text-left px-3 py-2.5 flex items-center justify-between gap-2.5 cursor-pointer select-none group"
                  >
                    <div className="flex items-center gap-2.5 min-w-0 flex-1">
                      <div
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg font-mono font-extrabold text-xs tabular-nums border ${
                          isModCompleted
                            ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                            : isExpanded
                            ? 'bg-indigo-600 border-indigo-400 text-white'
                            : containsNextLesson
                            ? 'bg-amber-500/20 border-amber-500/50 text-amber-300'
                            : 'bg-slate-900 border-slate-800 text-slate-300 group-hover:border-indigo-500/40'
                        }`}
                      >
                        {isModCompleted ? (
                          <Check className="h-4 w-4 text-emerald-400" />
                        ) : (
                          String(mod.id).padStart(2, '0')
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 text-[10px] text-slate-400">
                          <span className={`font-extrabold ${branchMeta.accentTextClass}`}>
                            {branchMeta.shortTechLabel}
                          </span>
                          <span>·</span>
                          <span className="font-mono tabular-nums text-slate-300">
                            {modDoneCount}/{modTotalCount} ({modPercent}%)
                          </span>
                          {containsNextLesson && !isModCompleted && (
                            <span className="font-bold text-amber-300">
                              · {isEn ? 'Current' : 'Aktualny'}
                            </span>
                          )}
                        </div>
                        <h3 className="text-xs sm:text-sm font-bold text-white truncate group-hover:text-indigo-300 transition-colors">
                          {mod.title}
                        </h3>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="text-[10px] font-bold text-slate-400 group-hover:text-white">
                        {isExpanded
                          ? isEn
                            ? 'Hide'
                            : 'Zwiń'
                          : isEn
                          ? `${modTotalCount} lessons`
                          : `${modTotalCount} lekcji`}
                      </span>
                      {isExpanded ? (
                        <ChevronUp className="h-4 w-4 text-indigo-300" />
                      ) : (
                        <ChevronDown className="h-4 w-4 text-slate-400" />
                      )}
                    </div>
                  </button>

                  {/* Expanded Lesson Sub-Branches inside this Module */}
                  {isExpanded && (
                    <div className="border-t border-slate-800/90 bg-slate-950/90 p-3">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {mod.lessons.map((lesson) => {
                          const isDone = safeCompletedLessons.includes(lesson.id);
                          const isNext = nextLesson?.id === lesson.id;
                          const quizScore = currentUser.quizScores?.[lesson.id];

                          return (
                            <div
                              key={lesson.id}
                              onClick={() => setActiveTab('lesson', lesson.id)}
                              className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 transition-all cursor-pointer group ${
                                isNext
                                  ? 'border-indigo-500/60 bg-indigo-950/40 hover:bg-indigo-950/60'
                                  : isDone
                                  ? 'border-emerald-500/25 bg-slate-900/60 hover:border-emerald-500/50'
                                  : 'border-slate-800/90 bg-slate-900/50 hover:border-indigo-500/40 hover:bg-slate-900'
                              }`}
                            >
                              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                                <div
                                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg font-mono font-bold text-[11px] tabular-nums ${
                                    isDone
                                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                                      : isNext
                                      ? 'bg-indigo-600 text-white'
                                      : 'bg-slate-800 text-slate-300'
                                  }`}
                                >
                                  {isDone ? (
                                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                                  ) : (
                                    lesson.order
                                  )}
                                </div>

                                <div className="min-w-0 flex-1">
                                  <h4 className="text-xs font-bold text-white group-hover:text-indigo-300 transition-colors truncate">
                                    <RichInlineText text={lesson.title} />
                                  </h4>
                                  <div className="flex items-center gap-1.5 text-[10px] text-slate-400">
                                    <span className="font-mono">{lesson.durationMinutes}m</span>
                                    <span>·</span>
                                    <span className="text-amber-300 font-mono font-semibold">
                                      +{lesson.xpReward} XP
                                    </span>
                                    {quizScore !== undefined && (
                                      <>
                                        <span>·</span>
                                        <span
                                          className={
                                            quizScore >= 80
                                              ? 'text-emerald-400 font-semibold'
                                              : 'text-amber-400 font-semibold'
                                          }
                                        >
                                          Quiz: {quizScore}%
                                        </span>
                                      </>
                                    )}
                                  </div>
                                </div>
                              </div>

                              <span
                                className={`shrink-0 inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-bold ${
                                  isDone
                                    ? 'bg-emerald-600/20 text-emerald-200'
                                    : 'bg-indigo-600 text-white'
                                }`}
                              >
                                <Play className="h-2.5 w-2.5 fill-current" />
                                <span>{isDone ? (isEn ? 'Replay' : 'Powtórz') : 'Start'}</span>
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}

            {/* SEPARATE MODULE 16: Kids Game Coding & Roblox Studio (Ages 7–16, 36 Lessons) */}
            {(phaseFilter === 'all' || phaseFilter === 'kids_roblox') && (
              <KidsRobloxModuleCard
                compactDashboardMode
                isExpanded={selectedDashboardModuleId === 16 || phaseFilter === 'kids_roblox'}
                onToggleExpand={() =>
                  setSelectedDashboardModuleId((prev) => (prev === 16 ? null : 16))
                }
              />
            )}
          </div>
        </div>
      )}

      {/* =====================================================================
          TAB 2: PROGRESS CHART, DAILY GOAL & WEAK AREAS
      ===================================================================== */}
      {activeWorkspaceTab === 'activity' && (
        <div className="space-y-4">
          {weakAreas.length > 0 && (
            <div className="rounded-2xl border border-rose-500/30 bg-rose-950/20 p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-rose-500/20 text-rose-400">
                  <AlertTriangle className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">
                    {isEn
                      ? `Areas requiring review detected (${weakAreas.length})`
                      : `Wykryto obszary wymagające powtórki (${weakAreas.length})`}
                  </h3>
                  <p className="text-xs text-slate-300 mt-0.5">
                    {isEn
                      ? 'Some knowledge quizzes scored below 80%. The smart review system recommends refreshing those topics.'
                      : 'Niektóre testy wiedzy uzyskały wynik poniżej 80%. System inteligentnych powtórek poleca odświeżenie materiału.'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('reviews')}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition-colors shrink-0"
              >
                {isEn ? 'Go to Reviews' : 'Przejdź do powtórek'}
              </button>
            </div>
          )}

          <DailyGoalReminderCard />
          <LearningProgressChart currentUser={currentUser} modules={allModules} />
        </div>
      )}

      {/* =====================================================================
          TAB 3: BADGES & ACHIEVEMENTS
      ===================================================================== */}
      {activeWorkspaceTab === 'badges' && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 sm:p-6 space-y-4">
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Award className="h-5 w-5 text-amber-400" />
              <span>
                {isEn
                  ? `Badges & Achievements (${safeUnlockedBadges.length} / ${allBadges.length})`
                  : `Odznaki i Osiągnięcia (${safeUnlockedBadges.length} / ${allBadges.length})`}
              </span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              {isEn
                ? 'Collect badges for consistency, flawless quizzes, and completed projects.'
                : 'Gromadź odznaki za systematyczność, perfekcyjne quizy i ukończone projekty.'}
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {allBadges.map((badge) => {
              const isUnlocked = safeUnlockedBadges.includes(badge.id);

              return (
                <div
                  key={badge.id}
                  className={`p-3.5 rounded-xl border text-center transition-all ${
                    isUnlocked
                      ? 'bg-indigo-950/20 border-indigo-500/40 shadow-sm'
                      : 'bg-slate-950/40 border-slate-800/80 opacity-60 grayscale'
                  }`}
                >
                  <div
                    className={`mx-auto flex h-10 w-10 items-center justify-center rounded-xl mb-2 ${
                      isUnlocked
                        ? 'bg-gradient-to-tr from-indigo-600 to-amber-500 text-white shadow-md'
                        : 'bg-slate-800 text-slate-500'
                    }`}
                  >
                    <Award className="h-5 w-5" />
                  </div>
                  <h4 className="text-xs font-bold text-white truncate">{badge.name}</h4>
                  <p className="text-[11px] text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                    {badge.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* =====================================================================
          TAB 4: ANNOUNCEMENTS STREAM
      ===================================================================== */}
      {activeWorkspaceTab === 'announcements' && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 sm:p-6 space-y-3">
          <div className="flex items-center gap-2 text-indigo-400">
            <Bell className="h-5 w-5" />
            <h2 className="text-base font-bold text-white">
              {isEn ? 'Announcements & Updates' : 'Ogłoszenia i Aktualności'}
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {localizedAnnouncements.map((ann) => (
              <div
                key={ann.id}
                className="p-3.5 rounded-xl border border-slate-800/80 bg-slate-950/60 space-y-1"
              >
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-semibold text-indigo-400">{ann.displayCategory}</span>
                  <span className="text-slate-500">
                    {ann.date} • {ann.author}
                  </span>
                </div>
                <h4 className="text-xs sm:text-sm font-bold text-slate-200">{ann.title}</h4>
                <p className="text-xs text-slate-400 leading-relaxed">{ann.content}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      <GoogleAdSenseBanner placement="dashboard" />
    </div>
  );
};
