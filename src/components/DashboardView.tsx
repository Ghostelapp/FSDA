import { trackLearningEvent } from '../utils/learningAnalytics';
import { isAdditionalHtmlLesson } from '../data/fullStackStudyPath';
import { HTML_STARTER_REWARD } from '../data/htmlStarter';
import { useLearningView } from '../hooks/useLearningView';
import { getNextLearningLesson } from '../utils/formLessonResume';
import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { checkHtmlStarterSupport } from '../firebase';
import { LearningProgressChart } from './LearningProgressChart';
import { DailyGoalReminderCard } from './DailyGoalReminderCard';
import { GoogleAdSenseBanner } from './GoogleAdSenseBanner';
import { RichInlineText } from './RichInlineText';
import { HtmlStarterCard } from './HtmlStarterCard';
import { AlertTriangle, Award, Bell, ArrowRight, Check, ChevronRight } from 'lucide-react';

type DashboardWorkspaceTab = 'tree' | 'activity' | 'badges' | 'announcements';

export const DashboardView: React.FC = () => {
  const { currentUser, isAuthenticated, firebaseUid, completeHtmlStarter, setActiveTab, localizedAnnouncements, weakAreas,
    allModules, allBadges, allLessons, language } = useApp();
  const isEn = language === 'en';
  const safeUnlockedBadges = currentUser.unlockedBadges ?? [];
  const completed = new Set(currentUser.completedLessons ?? []);
  const completedCount = allLessons.filter(lesson => completed.has(lesson.id)).length;
  const zeroProgressStudent = isAuthenticated && firebaseUid === currentUser.id && currentUser.role === 'student' && completedCount === 0;
  const [confirmedStarterUid, setConfirmedStarterUid] = useState<string | null>(null);
  const starterCompleted = confirmedStarterUid === currentUser.id ||
    Boolean(currentUser.claimedRewards?.includes(HTML_STARTER_REWARD));
  const [starterReady, setStarterReady] = useState(false);
  const checkStarter = zeroProgressStudent && !starterCompleted;
  useEffect(() => {
    if (!checkStarter) return;
    let active = true;
    const check = () => {
      void checkHtmlStarterSupport().then(supported => {
        if (active) setStarterReady(supported);
      });
    };
    check();
    window.addEventListener('online', check);
    return () => {
      active = false;
      window.removeEventListener('online', check);
    };
  }, [checkStarter]);
  const showStarter = zeroProgressStudent && (starterReady || starterCompleted);
  useLearningView('learning_home_viewed', showStarter && !starterCompleted);
  const nextLesson = getNextLearningLesson(allLessons, completed, currentUser.id);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const activeModule = allModules.find(module => module.id === (selectedId ?? nextLesson?.moduleId)) ?? allModules[0];
  const [showMobileDetails, setShowMobileDetails] = useState(false);
  const [activeWorkspaceTab, setActiveWorkspaceTab] = useState<DashboardWorkspaceTab>('tree');
  const tabs = [
    ['tree', isEn ? 'Learn' : 'Nauka'],
    ['activity', isEn ? 'Activity' : 'Aktywność'],
    ['badges', isEn ? 'Badges' : 'Odznaki'],
    ['announcements', isEn ? 'Updates' : 'Ogłoszenia'],
  ] as const;

  return (
    <div className="mx-auto max-w-6xl space-y-5 px-4 py-4 sm:space-y-8 sm:px-8 sm:py-10">
      <header className="space-y-5">
        <h1 className="text-xl font-semibold text-slate-200">{isEn ? 'My learning' : 'Moja nauka'}</h1>
        {showStarter && (
          <HtmlStarterCard key={currentUser.id} isEn={isEn} completed={starterCompleted} onComplete={async code => {
            const result = await completeHtmlStarter(code);
            if (result === 'confirmed') setConfirmedStarterUid(currentUser.id);
            return result;
          }} />
        )}
        <section className="rounded-2xl border border-indigo-500/30 bg-slate-900 p-5 sm:p-7" aria-labelledby="dashboard-next">
          <div className="grid items-center gap-6 sm:grid-cols-[minmax(0,1fr)_minmax(10rem,16rem)]">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-indigo-300">{nextLesson
                ? showStarter && starterCompleted ? (isEn ? 'Next lesson' : 'Następna lekcja') : completedCount ? (isEn ? 'Continue learning' : 'Kontynuuj naukę') : (isEn ? 'Start learning' : 'Rozpocznij naukę')
                : (isEn ? 'Full Stack Development' : 'Kurs Full Stack')}</p>
              <h2 id="dashboard-next" className="mt-2 text-xl font-bold text-white sm:text-2xl">
                {nextLesson ? <RichInlineText text={nextLesson.title} /> : allLessons.length
                  ? (isEn ? 'You completed the course' : 'Kurs ukończony')
                  : (isEn ? 'Lessons unavailable' : 'Lekcje niedostępne')}
              </h2>
              {allLessons.length > 0 && <button type="button"
                onClick={() => {
                  if (!nextLesson) return setActiveTab('certificate');
                  if (showStarter && starterCompleted) trackLearningEvent('html_starter_continue', nextLesson.id);
                  setActiveTab('lesson', nextLesson.id);
                }}
                className={`mt-4 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-bold text-white sm:w-auto ${showStarter && !starterCompleted
                  ? 'border border-slate-600 hover:bg-slate-800' : 'bg-indigo-600 hover:bg-indigo-500'}`}>
                {nextLesson && showStarter && starterCompleted
                  ? (isEn ? 'Continue learning' : 'Kontynuuj naukę')
                  : nextLesson ? (isEn ? 'Open lesson' : 'Przejdź do lekcji') : (isEn ? 'View certificate' : 'Zobacz certyfikat')}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>}
            </div>
            {allLessons.length > 0 && <div className="space-y-2">
              <p className="text-sm font-semibold text-slate-200">{isEn ? 'Course progress' : 'Postęp kursu'}</p>
              <progress aria-label={isEn ? 'Completed lessons' : 'Ukończone lekcje'} value={completedCount} max={allLessons.length}
                className="block h-2 w-full overflow-hidden rounded-full bg-slate-800 accent-indigo-500 [&::-webkit-progress-bar]:bg-slate-800 [&::-webkit-progress-value]:bg-indigo-500 [&::-moz-progress-bar]:bg-indigo-500" />
              <p className="text-sm tabular-nums text-slate-300">{completedCount} / {allLessons.length} {isEn ? 'lessons' : 'lekcji'}</p>
            </div>}
          </div>
        </section>

        <div className="grid grid-cols-2 gap-2 sm:hidden">
          <button type="button" onClick={() => setActiveTab('modules')}
            className="min-h-11 rounded-lg border border-slate-700 px-2 text-sm font-semibold text-slate-200">
            {isEn ? 'Course syllabus' : 'Program kursu'}
          </button>
          <button type="button" aria-expanded={showMobileDetails} aria-controls="dashboard-learning-details"
            onClick={() => setShowMobileDetails(value => !value)}
            className="min-h-11 rounded-lg border border-slate-700 px-2 text-sm font-semibold text-slate-200">
            {showMobileDetails ? (isEn ? 'Show less' : 'Pokaż mniej') : (isEn ? 'Show more' : 'Pokaż więcej')}
          </button>
        </div>
      </header>

      <div id="dashboard-learning-details" className={`space-y-5 sm:block ${showMobileDetails ? '' : 'hidden'}`}>
        <nav aria-label={isEn ? 'Course dashboard' : 'Pulpit kursu'} className="flex flex-wrap gap-x-5 border-b border-slate-800">
          {tabs.map(([id, label]) => <button key={id} type="button" aria-current={activeWorkspaceTab === id ? 'page' : undefined}
            className={`border-b-2 py-3 text-sm font-medium ${activeWorkspaceTab === id ? 'border-indigo-400 text-indigo-300' : 'border-transparent text-slate-400 hover:text-slate-100'}`}
            onClick={() => setActiveWorkspaceTab(id)}>{label}</button>)}
        </nav>
      {activeWorkspaceTab === 'tree' && <div className="space-y-4">
        <section className="min-w-0 space-y-4">
          <div className="flex flex-wrap gap-4 text-sm">
            <button type="button" className="text-indigo-300 underline underline-offset-4" onClick={() => setActiveTab('modules')}>
              {isEn ? 'Open the learning path' : 'Otwórz ścieżkę nauki'}
            </button>
            <button type="button" className="text-indigo-300 underline underline-offset-4" onClick={() => setActiveTab('developer_career')}>
              {isEn ? 'Career simulator' : 'Symulator kariery'}
            </button>
            <button type="button" className="text-sky-300 underline underline-offset-4" onClick={() => setActiveTab('python_course')}>
              {isEn ? 'Python course (18 lessons)' : 'Kurs Python (18 lekcji)'}
            </button>
          </div>
          {activeModule && <>
            <label className="flex flex-wrap items-center gap-3 text-sm text-slate-300">
              {isEn ? 'Module' : 'Moduł'}
              <select value={activeModule.id} onChange={event => setSelectedId(Number(event.target.value))}
                className="min-w-0 max-w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2">
                {allModules.map(module => <option key={module.id} value={module.id}>{module.id}. {module.title}</option>)}
              </select>
            </label>
            {activeModule.id === 2 && (
              <p className="text-sm text-slate-400">
                {isEn
                  ? 'Learn HTML basics and forms, then move on to CSS.'
                  : 'Zacznij od podstaw HTML i formularzy, a potem przejdź do CSS.'}
              </p>
            )}
            <ol className="divide-y divide-slate-800 overflow-hidden rounded-xl border border-slate-800 bg-slate-900">
              {activeModule.lessons.map(lesson => <li key={lesson.id}>
                <button type="button" onClick={() => setActiveTab('lesson', lesson.id)} className="flex w-full items-center gap-4 px-4 py-4 text-left hover:bg-slate-800 focus-visible:outline-offset-[-3px]">
                  <span className="w-6 shrink-0 text-sm tabular-nums text-slate-400">{String(lesson.order).padStart(2, '0')}</span>
                  <span className="min-w-0 flex-1 font-medium">
                    <RichInlineText text={lesson.title} />
                    {isAdditionalHtmlLesson(lesson.id) && (
                      <span className="block text-xs font-normal text-slate-400">{isEn ? 'Optional' : 'Dodatkowa'}</span>
                    )}
                  </span>
                  {completed.has(lesson.id) ? <span><span className="sr-only">{isEn ? 'Completed' : 'Ukończono'}</span><Check className="h-4 w-4 text-indigo-300" /></span> : <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" />}
                </button>
              </li>)}
            </ol>
          </>}
        </section>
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
          <LearningProgressChart currentUser={currentUser} lessons={allLessons} />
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
    </div>
  );
};
