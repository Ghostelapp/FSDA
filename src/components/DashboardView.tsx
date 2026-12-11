import { formLessonId, readFormProgress } from '../utils/formLessonResume';
import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { LearningProgressChart } from './LearningProgressChart';
import { DailyGoalReminderCard } from './DailyGoalReminderCard';
import { GoogleAdSenseBanner } from './GoogleAdSenseBanner';
import { RichInlineText } from './RichInlineText';
import { AlertTriangle, Award, Bell, ArrowRight, Check, ChevronRight, Pencil, UserCheck, X } from 'lucide-react';

type DashboardWorkspaceTab = 'tree' | 'activity' | 'badges' | 'announcements';

const DEFAULT_NICKNAME_VALUES = new Set([
  'kursant akademii',
  'kursant google',
  'kursant apple',
  'kursant',
  'academy student',
  'student',
]);

export function isDefaultStudentNickname(name?: string | null): boolean {
  if (!name) return true;
  return DEFAULT_NICKNAME_VALUES.has(name.trim().toLowerCase());
}

export const DashboardView: React.FC = () => {
  const {
    currentUser,
    isAuthenticated,
    updateCurrentUserProfile,
    setActiveTab,
    localizedAnnouncements,
    weakAreas,
    allModules,
    allBadges,
    allLessons,
    language,
  } = useApp();
  const isEn = language === 'en';
  const hasDefaultNickname = isAuthenticated && isDefaultStudentNickname(currentUser.name);
  const [isEditingNickname, setIsEditingNickname] = useState<boolean>(false);
  const [nicknameDraft, setNicknameDraft] = useState<string>(currentUser.name || '');
  const [nicknameSavedNotice, setNicknameSavedNotice] = useState<string | null>(null);
  const [nicknameError, setNicknameError] = useState<string | null>(null);
  const [isSavingNickname, setIsSavingNickname] = useState<boolean>(false);

  const handleStartEditNickname = () => {
    setNicknameDraft(isDefaultStudentNickname(currentUser.name) ? '' : currentUser.name);
    setNicknameError(null);
    setNicknameSavedNotice(null);
    setIsEditingNickname(true);
  };

  const handleSaveNickname = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = nicknameDraft.trim();
    if (trimmed.length < 2) {
      setNicknameError(
        isEn
          ? 'Please enter a nickname with at least 2 characters.'
          : 'Wpisz nick składający się z co najmniej 2 znaków.'
      );
      return;
    }
    setIsSavingNickname(true);
    setNicknameError(null);
    const res = await updateCurrentUserProfile({ name: trimmed });
    setIsSavingNickname(false);
    if (!res.success) {
      setNicknameError(res.message);
      return;
    }
    setIsEditingNickname(false);
    setNicknameSavedNotice(
      isEn ? `Nickname updated to "${trimmed}"!` : `Twój nick został zmieniony na „${trimmed}"!`
    );
  };

  const safeUnlockedBadges = currentUser.unlockedBadges ?? [];
  const completed = new Set(currentUser.completedLessons ?? []);
  const completedCount = allLessons.filter(lesson => completed.has(lesson.id)).length;
  const resumeForm = readFormProgress(currentUser.id, 'lastLesson') === formLessonId && !completed.has(formLessonId);
  const nextLesson = (resumeForm && allLessons.find(lesson => lesson.id === formLessonId)) || allLessons.find(lesson => !completed.has(lesson.id));
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const activeModule = allModules.find(module => module.id === (selectedId ?? nextLesson?.moduleId)) ?? allModules[0];
  const [activeWorkspaceTab, setActiveWorkspaceTab] = useState<DashboardWorkspaceTab>('tree');
  const tabs = [
    ['tree', isEn ? 'Learn' : 'Nauka'],
    ['activity', isEn ? 'Activity' : 'Aktywność'],
    ['badges', isEn ? 'Badges' : 'Odznaki'],
    ['announcements', isEn ? 'Updates' : 'Ogłoszenia'],
  ] as const;

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-6 sm:px-8 sm:py-10">
      <header className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Full Stack Development</h1>
            <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-slate-300">
              <span>
                {isEn ? 'Welcome,' : 'Witaj,'}{' '}
                <strong className="font-semibold text-white" data-testid="dashboard-current-nickname">
                  {currentUser.name}
                </strong>
              </span>
              {!isEditingNickname && (
                <button
                  type="button"
                  data-testid="dashboard-edit-nickname-btn"
                  onClick={handleStartEditNickname}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-500/40 bg-indigo-500/15 px-2.5 py-1 text-xs font-semibold text-indigo-300 hover:bg-indigo-500/25 hover:text-white transition-colors"
                >
                  <Pencil className="h-3 w-3" />
                  <span>{isEn ? 'Change nickname' : 'Zmień nick'}</span>
                </button>
              )}
            </div>
          </div>

          {nicknameSavedNotice && !isEditingNickname && (
            <div className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-950/30 px-3 py-2 text-xs font-medium text-emerald-300">
              <UserCheck className="h-4 w-4 shrink-0 text-emerald-400" />
              <span>{nicknameSavedNotice}</span>
            </div>
          )}
        </div>

        {(isEditingNickname || hasDefaultNickname) && (
          <form
            onSubmit={handleSaveNickname}
            data-testid="dashboard-nickname-form"
            className="rounded-xl border border-indigo-500/35 bg-slate-900/90 p-3.5 sm:p-4 space-y-2.5"
          >
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="dashboard-nickname-input" className="text-xs font-semibold text-indigo-200">
                {hasDefaultNickname && !isEditingNickname
                  ? isEn
                    ? 'You signed in with a default name (e.g. Apple ID). Set your own nickname:'
                    : 'Zalogowano z domyślną nazwą (np. przez Apple ID). Ustaw swój własny nick:'
                  : isEn
                  ? 'Set your nickname / display name (visible in profile, ranking, and certificate):'
                  : 'Ustaw swój nick / wyświetlaną nazwę (widoczną w profilu, rankingu i na certyfikacie):'}
              </label>
              {isEditingNickname && (
                <button
                  type="button"
                  onClick={() => {
                    setIsEditingNickname(false);
                    setNicknameError(null);
                  }}
                  className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
                  aria-label={isEn ? 'Cancel nickname edit' : 'Anuluj edycję nicku'}
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <input
                id="dashboard-nickname-input"
                data-testid="dashboard-nickname-input"
                type="text"
                maxLength={50}
                value={nicknameDraft}
                onFocus={() => {
                  if (!isEditingNickname && isDefaultStudentNickname(nicknameDraft)) {
                    setNicknameDraft('');
                    setIsEditingNickname(true);
                  }
                }}
                onChange={(e) => {
                  setNicknameDraft(e.target.value);
                  if (!isEditingNickname) setIsEditingNickname(true);
                }}
                placeholder={isEn ? 'Enter your nickname (e.g. Patryk)' : 'Wpisz swój nick (np. Patryk)...'}
                className="flex-1 rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <button
                type="submit"
                disabled={isSavingNickname}
                data-testid="dashboard-save-nickname-btn"
                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 px-4 py-2 text-xs font-bold text-white transition-colors shrink-0"
              >
                <Check className="h-3.5 w-3.5" />
                <span>
                  {isSavingNickname
                    ? isEn
                      ? 'Saving...'
                      : 'Zapisywanie...'
                    : isEn
                    ? 'Save nickname'
                    : 'Zapisz nick'}
                </span>
              </button>
            </div>
            {nicknameError && <p className="text-xs text-rose-400 font-medium">{nicknameError}</p>}
          </form>
        )}

        <nav aria-label={isEn ? 'Course dashboard' : 'Pulpit kursu'} className="flex flex-wrap gap-x-5 border-b border-slate-800">
          {tabs.map(([id, label]) => <button key={id} type="button" aria-current={activeWorkspaceTab === id ? 'page' : undefined}
            className={`border-b-2 py-3 text-sm font-medium ${activeWorkspaceTab === id ? 'border-indigo-400 text-indigo-300' : 'border-transparent text-slate-400 hover:text-slate-100'}`}
            onClick={() => setActiveWorkspaceTab(id)}>{label}</button>)}
        </nav>
      </header>
      {activeWorkspaceTab === 'tree' && <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_16rem]">
        <section className="min-w-0 space-y-4">
          {activeModule && <>
            <label className="flex flex-wrap items-center gap-3 text-sm text-slate-300">
              {isEn ? 'Module' : 'Moduł'}
              <select value={activeModule.id} onChange={event => setSelectedId(Number(event.target.value))}
                className="min-w-0 max-w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2">
                {allModules.map(module => <option key={module.id} value={module.id}>{module.id}. {module.title}</option>)}
              </select>
            </label>
            <ol className="divide-y divide-slate-800 overflow-hidden rounded-xl border border-slate-800 bg-slate-900">
              {activeModule.lessons.map(lesson => <li key={lesson.id}>
                <button type="button" onClick={() => setActiveTab('lesson', lesson.id)} className="flex w-full items-center gap-4 px-4 py-4 text-left hover:bg-slate-800 focus-visible:outline-offset-[-3px]">
                  <span className="w-6 shrink-0 text-sm tabular-nums text-slate-400">{String(lesson.order).padStart(2, '0')}</span>
                  <span className="min-w-0 flex-1 font-medium"><RichInlineText text={lesson.title} /></span>
                  {completed.has(lesson.id) ? <span><span className="sr-only">{isEn ? 'Completed' : 'Ukończono'}</span><Check className="h-4 w-4 text-indigo-300" /></span> : <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" />}
                </button>
              </li>)}
            </ol>
          </>}
        </section>
        <aside className="order-first space-y-3 rounded-xl border border-slate-800 bg-slate-900 p-5 xl:order-last">
          <h2 className="text-sm font-semibold">{isEn ? 'Course progress' : 'Postęp kursu'}</h2>
          <progress aria-label={isEn ? 'Completed lessons' : 'Ukończone lekcje'} value={completedCount} max={allLessons.length || 1} className="block h-2 w-full accent-indigo-500" />
          <p className="text-sm text-slate-300">{completedCount} / {allLessons.length} {isEn ? 'lessons' : 'lekcji'}</p>
          {nextLesson && <p className="text-sm"><RichInlineText text={nextLesson.title} /></p>}
          <button type="button" onClick={() => nextLesson ? setActiveTab('lesson', nextLesson.id) : setActiveTab('certificate')}
            className="flex w-full items-center justify-between gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500">
            {nextLesson ? (isEn ? 'Continue learning' : 'Przejdź do lekcji') : (isEn ? 'View certificate' : 'Zobacz certyfikat')}<ArrowRight className="h-4 w-4" />
          </button>
          <button type="button" onClick={() => setActiveTab('modules')} className="flex w-full items-center justify-between gap-2 rounded-lg border border-slate-700 bg-slate-950/70 hover:bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-200 transition-colors cursor-pointer">
            <span>{isEn ? 'Open visual learning path' : 'Otwórz wizualną ścieżkę lekcji'}</span>
            <ChevronRight className="h-3.5 w-3.5 text-indigo-400" />
          </button>
          <button type="button" onClick={() => setActiveTab('developer_career')} className="block text-sm text-sky-300 underline underline-offset-4">Developer Career Simulator</button>
        </aside>
      </div>}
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
