import { firstReactExercise } from '../data/firstReactExercise';
import { useLearningView } from '../hooks/useLearningView';
import { trackLearningEvent } from '../utils/learningAnalytics';
import { LessonQuickPractice } from './LessonQuickPractice';
import { CourseStudio } from './CourseStudio';
import { schedule } from "../utils/lessonReview";
import { LessonScene } from './LessonScene';
import { FormRequirement } from './FormRequirement';
import { CourseFormDemo } from './CourseFormDemo';
import { formLessonId, savedFormDraft, savedFormStep, storeFormProgress } from '../utils/formLessonResume';
import { SupportTicket } from './SupportTicket';
import React, { useState, useEffect, useMemo } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Lesson } from '../types';
import { useApp } from '../context/AppContext';
import { CodeBlock } from './CodeBlock';
import { CodeEditor } from './CodeEditor';
import { LessonAudioNarrator } from './LessonAudioNarrator';
import { NativeRewardedAdButton } from './NativeRewardedAdButton';
import { notifyNativeLessonCompleteInterstitial } from '../firebase';
import { RichInlineText, renderInlineTokens } from './RichInlineText';
import {
  LessonMapNavigatorBar,
  LessonRouteTransitionCard,
} from './LessonMapNavigatorBar';
import {
  REQUIRED_QUIZ_SCORE,
  ValidationSummary,
  checkLessonCompletionEligibility,
  evaluateLessonQuiz,
  validateExerciseCodeAsync,
} from '../utils/codeRunner';
import { getDifficultyBadgeMeta, getLessonDifficulty } from '../utils/exerciseDifficulty';
import {
  parseInlineTokens,
  parseTheoryBlocks,
  getBeginnerLessonAid,
  groupTheoryBlocksIntoSections,
  estimateLessonReadingMinutes,
} from '../utils/lessonReadability';
import {
  LessonStepId,
  computeLessonSlideDirection,
  computeStepSlideDirection,
  getLessonSlideVariants,
  getStepSlideVariants,
} from '../utils/lessonTransition';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  AlertOctagon,
  Lightbulb,
  Check,
  X,
  Heart,
  Type,
  ChevronDown,
  ChevronUp,
  Headphones,
  Map as MapIcon,
  Compass,
  Sparkles,
} from 'lucide-react';

interface LessonDetailViewProps {
  lesson: Lesson;
}

const localLabSections: Record<string, string> = {
  'fund-1': 'tools', 'fund-3': 'tools', 'fund-4': 'tools', 'fund-5': 'tools', 'fund-6': 'tools',
  'html-5': 'browser', 'css-4': 'browser', 'js-10': 'js',
  'git-1': 'git', 'git-2': 'git', 'git-3': 'git', 'git-4': 'git', 'git-5': 'git', 'git-6': 'git',
  'ts-2': 'ts', 'ts-3': 'ts', 'ts-4': 'ts', 'ts-5': 'ts', 'ts-6': 'ts',
  'react-4': 'react', 'react-5': 'react', 'react-6': 'react', 'react-7': 'react',
  'node-4': 'api', 'node-5': 'api', 'node-6': 'tracing', 'fullstack-1': 'api',
  'db-2': 'postgres', 'db-5': 'postgres',
  'test-1': 'testing', 'test-2': 'testing', 'test-3': 'browser', 'test-4': 'testing',
  'devops-1': 'ops', 'devops-2': 'ops', 'devops-3': 'ops',
  'next-1': 'advanced', 'next-2': 'advanced', 'next-3': 'advanced', 'next-4': 'tracing',
  'career-1': 'portfolio', 'career-2': 'portfolio', 'career-3': 'portfolio',
};

export const LessonDetailView: React.FC<LessonDetailViewProps> = ({ lesson: sourceLesson }) => {
  const {
    currentUser,
    isAuthenticated,
    setActiveTab,
    completeLesson,
    saveQuizScore,
    verifyLessonExercise,
    saveCodeSnippet,
    allModules,
    allLessons,
    livesInfo,
    loseLife,
    setIsLivesModalOpen,
    language,
    firstReactReady,
  } = useApp();
  const isEn = language === 'en';
  const savedExercise = currentUser.savedCode?.[sourceLesson.interactiveExercise.id];
  const exercise = firstReactReady || savedExercise
    ? firstReactExercise(sourceLesson.interactiveExercise, isEn, savedExercise)
    : sourceLesson.interactiveExercise;
  const lesson = exercise === sourceLesson.interactiveExercise ? sourceLesson : { ...sourceLesson, interactiveExercise: exercise };
  const trackLearning = isAuthenticated && currentUser.role === 'student';
  useLearningView('lesson_opened', trackLearning, lesson.id);

  const formPilot = lesson.id === formLessonId;
  const prefersReducedMotion = Boolean(useReducedMotion());
  // Keep the original indices for Firebase even when choices move on screen.
  const [attempt, setAttempt] = useState(0);
  const optionOrder = useMemo(() => lesson.quiz.map(q => {
    const order = q.options.map((_, i) => i);
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    return order;
  }), [lesson.id, attempt]);
  const [quizQuestionIndex, setQuizQuestionIndex] = useState(0);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [quizScore, setQuizScore] = useState<number | null>(null);
  const [independentHintVisible, setIndependentHintVisible] = useState(false);
  const [comfortTextSize, setComfortTextSize] = useState<boolean>(true);
  const [stepFilter, setStepFilter] = useState<LessonStepId>('1-teoria');
  const [stepDirection, setStepDirection] = useState<1 | -1>(1);
  const [showWalkthroughSteps, setShowWalkthroughSteps] = useState<boolean>(false);
  const [showOptionalTasks, setShowOptionalTasks] = useState<boolean>(false);
  const [activeTheoryCardIndex, setActiveTheoryCardIndex] = useState<number>(0);
  const [activeStage2SubTab, setActiveStage2SubTab] = useState<'examples' | 'steps' | 'mistakes'>('examples');
  const [activeCodeExampleIndex, setActiveCodeExampleIndex] = useState<number>(0);

  // Verification gates state
  const [editorCodeDraft, setEditorCodeDraft] = useState<{ html: string; css: string; js: string }>(() => {
    const saved = (formPilot ? savedFormDraft(currentUser.id) : undefined) ?? currentUser.savedCode?.[lesson.interactiveExercise.id];
    return {
      html: saved?.html ?? lesson.interactiveExercise.starterCode.html,
      css: saved?.css ?? lesson.interactiveExercise.starterCode.css,
      js: saved?.js ?? lesson.interactiveExercise.starterCode.js,
    };
  });
  const [exercisePassed, setExercisePassed] = useState(false);
  const [lastValidation, setLastValidation] = useState<ValidationSummary | null>(null);
  const [verificationBanner, setVerificationBanner] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  // Synchronize states when switching lessons
  useEffect(() => {
    setQuizQuestionIndex(0);
    setQuizAnswers({});
    setQuizSubmitted(false);
    setQuizScore(null);
    setIndependentHintVisible(false);
    setVerificationBanner(null);
    setStepFilter(formPilot ? savedFormStep(currentUser.id) : '1-teoria');
    storeFormProgress(currentUser.id, 'lastLesson', lesson.id);
    setShowWalkthroughSteps(false);
    setShowOptionalTasks(false);
    setActiveTheoryCardIndex(0);
    setActiveStage2SubTab('examples');
    setActiveCodeExampleIndex(0);

    const saved = (formPilot ? savedFormDraft(currentUser.id) : undefined) ?? currentUser.savedCode?.[lesson.interactiveExercise.id];
    const initialCode = {
      html: saved?.html ?? lesson.interactiveExercise.starterCode.html,
      css: saved?.css ?? lesson.interactiveExercise.starterCode.css,
      js: saved?.js ?? lesson.interactiveExercise.starterCode.js,
    };
    setEditorCodeDraft(initialCode);

    let cancelled = false;
    const alreadyCompleted = (currentUser.completedLessons ?? []).includes(lesson.id);
    if (saved) {
      setExercisePassed(alreadyCompleted);
      void validateExerciseCodeAsync(lesson.interactiveExercise, initialCode, language).then(
        (savedValidation) => {
          if (cancelled) return;
          setLastValidation(savedValidation);
          setExercisePassed(alreadyCompleted || savedValidation.allPassed);
        }
      );
    } else {
      setLastValidation(null);
      setExercisePassed(alreadyCompleted);
    }

    const existingScore = currentUser.quizScores?.[lesson.id];
    if (existingScore !== undefined) {
      setQuizScore(existingScore);
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
    return () => {
      cancelled = true;
    };
  }, [lesson.id, currentUser.id]);

  const theoryBlocks = useMemo(
    () => parseTheoryBlocks(lesson.theoryMarkdown),
    [lesson.id, lesson.theoryMarkdown]
  );

  const theorySections = useMemo(
    () =>
      groupTheoryBlocksIntoSections(
        theoryBlocks,
        lesson.title || (isEn ? 'Theory Introduction' : 'Wprowadzenie teoretyczne')
      ),
    [theoryBlocks, lesson.title, isEn]
  );

  const beginnerAid = useMemo(
    () => getBeginnerLessonAid(lesson, language),
    [lesson.id, language]
  );

  const estimatedMinutes = useMemo(
    () => Math.max(lesson.durationMinutes || 10, estimateLessonReadingMinutes(lesson)),
    [lesson.id]
  );

  const parentModule = allModules.find((m) => m.id === lesson.moduleId);
  const isCompleted = currentUser.completedLessons.includes(lesson.id);

  // Next / Previous Lesson Navigation & Directional Slide Tracking
  const currentIndex = allLessons.findIndex((l) => l.id === lesson.id);
  const [trackedLessonId, setTrackedLessonId] = useState<string>(lesson.id);
  const [trackedLessonIndex, setTrackedLessonIndex] = useState<number>(currentIndex);
  const [slideDirection, setSlideDirection] = useState<1 | -1>(1);

  if (lesson.id !== trackedLessonId) {
    setSlideDirection(computeLessonSlideDirection(trackedLessonIndex, currentIndex));
    setTrackedLessonId(lesson.id);
    setTrackedLessonIndex(currentIndex);
  }

  const lessonSlideVariants = useMemo(
    () => getLessonSlideVariants(prefersReducedMotion),
    [prefersReducedMotion]
  );

  const stepSlideVariants = useMemo(
    () => getStepSlideVariants(prefersReducedMotion),
    [prefersReducedMotion]
  );

  const handleStepChange = (nextStep: LessonStepId, scrollToTop = false) => {
    setStepDirection(computeStepSlideDirection(stepFilter, nextStep));
    setStepFilter(nextStep);
    if (formPilot) storeFormProgress(currentUser.id, 'step', nextStep);
    if (scrollToTop) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const prevLesson = currentIndex > 0 ? allLessons[currentIndex - 1] : null;
  const nextLesson =
    currentIndex >= 0 && currentIndex < allLessons.length - 1
      ? allLessons[currentIndex + 1]
      : null;

  const moduleLessons = parentModule?.lessons || [];
  const lessonIndexInModule = moduleLessons.findIndex((l) => l.id === lesson.id) + 1;

  const currentLives = currentUser.isPro ? 5 : (livesInfo.currentLives ?? currentUser.lives ?? 5);

  const handleSelectQuizOption = (questionId: string, optionIndex: number) => {
    if (quizSubmitted) return;
    const question = lesson.quiz.find((q) => q.id === questionId);
    if (!question || !Number.isInteger(optionIndex) || optionIndex < 0 || optionIndex >= question.options.length) {
      return;
    }
    if (!currentUser.isPro && currentLives <= 0) {
      setIsLivesModalOpen(true);
      return;
    }
    setQuizAnswers((prev) => ({ ...prev, [questionId]: optionIndex }));
  };

  const handleSubmitQuiz = () => {
    if (quizSubmitted || lesson.quiz.length === 0) return;
    if (!currentUser.isPro && currentLives <= 0) {
      setIsLivesModalOpen(true);
      return;
    }

    const evaluation = evaluateLessonQuiz(lesson, quizAnswers, REQUIRED_QUIZ_SCORE);
    if (!evaluation.valid) return;
    if (trackLearning) {
      trackLearningEvent('lesson_quiz_submitted', lesson.id, evaluation.scorePercent >= REQUIRED_QUIZ_SCORE ? 'passed' : 'failed');
    }
    for (const q of lesson.quiz) {
      if (quizAnswers[q.id] !== undefined && quizAnswers[q.id] !== q.correctAnswer) schedule(currentUser.id, lesson.id, "quiz/" + q.id);
    }

    const bestScore = Math.max(evaluation.scorePercent, currentUser.quizScores[lesson.id] ?? 0);
    setQuizScore(bestScore);
    setQuizSubmitted(true);
    if (bestScore >= REQUIRED_QUIZ_SCORE) {
      setVerificationBanner(null);
    }
    saveQuizScore(lesson.id, evaluation.scorePercent, quizAnswers);

    if (evaluation.scorePercent < REQUIRED_QUIZ_SCORE && !currentUser.isPro) {
      loseLife(
        isEn
          ? `Quiz score below ${REQUIRED_QUIZ_SCORE}% in lesson: ${lesson.title}`
          : `Wynik quizu poniżej ${REQUIRED_QUIZ_SCORE}% w lekcji: ${lesson.title}`
      );
    }
  };

  const handleResetQuiz = () => {
    if (!currentUser.isPro && currentLives <= 0) {
      setIsLivesModalOpen(true);
      return;
    }
    setQuizQuestionIndex(0);
    setQuizAnswers({});
    setQuizSubmitted(false);
    setAttempt(n => n + 1);
  };

  const eligibility = checkLessonCompletionEligibility({
    isExercisePassed: exercisePassed,
    quizScore: quizScore ?? undefined,
    requiredQuizScore: REQUIRED_QUIZ_SCORE,
    language,
  });
  const quizPassed = eligibility.isQuizPassed || isCompleted;
  const canCompleteLesson = isCompleted || eligibility.canComplete;

  const lessonDifficulty = useMemo(() => getLessonDifficulty(lesson), [lesson]);
  const difficultyMeta = useMemo(
    () => getDifficultyBadgeMeta(lessonDifficulty, language),
    [lessonDifficulty, language]
  );

  const handleVerifyAndComplete = async () => {
    if (isCompleted) return;

    // Re-verify live editor code immediately before completing to prevent post-pass code reset/deletion bypass
    const liveCodeValidation = await validateExerciseCodeAsync(
      lesson.interactiveExercise,
      editorCodeDraft,
      language
    );
    const liveExercisePassed = exercisePassed && liveCodeValidation.allPassed;
    if (!liveCodeValidation.allPassed) {
      setExercisePassed(false);
      setLastValidation(liveCodeValidation);
    }

    const currentQuizEval = evaluateLessonQuiz(lesson, quizAnswers, REQUIRED_QUIZ_SCORE);
    const effectiveQuizScore = currentQuizEval.valid
      ? Math.max(currentQuizEval.scorePercent, quizScore ?? 0)
      : (quizScore ?? 0);
    const liveEligibility = checkLessonCompletionEligibility({
      isExercisePassed: liveExercisePassed,
      quizScore: effectiveQuizScore,
      requiredQuizScore: REQUIRED_QUIZ_SCORE,
      language,
    });

    const missingParts: string[] = [];
    if (!liveEligibility.isExercisePassed) {
      missingParts.push(
        isEn
          ? 'passing the hands-on exercise in the code editor (all tests green)'
          : 'zaliczenie ćwiczenia praktycznego w edytorze kodu (wszystkie testy na zielono)'
      );
    }
    if (!liveEligibility.isQuizPassed) {
      missingParts.push(
        isEn
          ? `completing the knowledge check quiz with at least ${REQUIRED_QUIZ_SCORE}%`
          : `rozwiązanie quizu sprawdzającego z wynikiem minimum ${REQUIRED_QUIZ_SCORE}%`
      );
    }

    if (missingParts.length > 0) {
      setVerificationBanner({
        type: 'error',
        message: isEn
          ? `To complete this lesson and claim +${lesson.xpReward} XP, you still need: ${missingParts.join(' and ')}.`
          : `Aby ukończyć tę lekcję i odebrać +${lesson.xpReward} XP, wymagane jest jeszcze: ${missingParts.join(' oraz ')}.`,
      });
      return;
    }

    saveCodeSnippet(lesson.interactiveExercise.id, editorCodeDraft);
    const confirmed = await completeLesson(
      lesson.id,
      lesson.xpReward,
      currentQuizEval.valid ? quizAnswers : undefined,
      editorCodeDraft
    );
    if (!confirmed) {
      setVerificationBanner(null);
      return;
    }
    if (!currentUser.isPro && currentUser.role !== 'admin') {
      notifyNativeLessonCompleteInterstitial();
    }
    setVerificationBanner({
      type: 'success',
      message: isEn
        ? `Congratulations! All verification requirements met. You earn +${lesson.xpReward} XP!`
        : `Gratulacje! Wszystkie wymagania weryfikacyjne zostały spełnione. Zdobywasz +${lesson.xpReward} XP!`,
    });
  };

  const proseSizeClass = comfortTextSize ? 'text-[15px] sm:text-base leading-[1.8]' : 'text-sm leading-relaxed';

  const defaultExampleLang =
    lesson.codeExamples[0]?.language ||
    (lesson.id.startsWith('html-') ? 'html' : lesson.id.startsWith('css-') ? 'css' : 'javascript');

  const stageSteps: { id: LessonStepId; label: string; shortLabel: string; done: boolean }[] = [
    { id: '1-teoria', label: isEn ? 'Theory' : 'Teoria', shortLabel: isEn ? 'Theory' : 'Teoria', done: stepFilter !== '1-teoria' && stepFilter !== 'all' },
    { id: '2-przyklady', label: isEn ? 'Examples' : 'Przykłady', shortLabel: isEn ? 'Examples' : 'Przykłady', done: stepFilter === '3-cwiczenie' || stepFilter === '4-quiz' },
    { id: '3-cwiczenie', label: isEn ? 'Code' : 'Kod', shortLabel: isEn ? 'Code' : 'Kod', done: exercisePassed },
    { id: '4-quiz', label: 'Quiz', shortLabel: 'Quiz', done: quizPassed },
  ];
  const activeStepPos = Math.max(
    0,
    stageSteps.findIndex((s) => s.id === stepFilter)
  );

  const activeQuizIndex = Math.min(quizQuestionIndex, Math.max(0, lesson.quiz.length - 1));
  const isLastQuizQuestion = activeQuizIndex === lesson.quiz.length - 1;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-[max(1rem,env(safe-area-inset-top))] pb-4 sm:py-6 space-y-4 sm:space-y-6">
      {/* Lesson navigation and reading controls */}
      <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-800/70">
        <button
          type="button"
          onClick={() => setActiveTab('modules')}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-400 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4 shrink-0" />
          <span>{isEn ? 'Modules' : 'Moduły'}</span>
        </button>

        {/* Compact 4-segment inline progress bar */}
        <div
          className="hidden sm:flex items-center gap-1.5 flex-1 max-w-xs"
          aria-label={isEn ? 'Lesson progress' : 'Postęp lekcji'}
        >
          {stageSteps.map((s, idx) => {
            const isCurrent = stepFilter === s.id;
            const isReached = stepFilter === 'all' || s.done || idx < activeStepPos || isCurrent;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => handleStepChange(s.id, true)}
                title={s.label}
                aria-label={s.label}
                className={`h-1.5 flex-1 rounded-full transition-colors cursor-pointer ${
                  s.done
                    ? 'bg-emerald-500'
                    : isCurrent
                    ? 'bg-indigo-500'
                    : isReached
                    ? 'bg-indigo-500/40'
                    : 'bg-slate-800 hover:bg-slate-700'
                }`}
              />
            );
          })}
        </div>

        {/* Quiet inline counters & font toggle */}
        <div className="flex items-center gap-3 text-xs font-semibold whitespace-nowrap shrink-0 tabular-nums">
          <span className="text-amber-400">+{lesson.xpReward} XP</span>

          {!currentUser.isPro && (
            <button
              type="button"
              onClick={() => setIsLivesModalOpen(true)}
              title={isEn ? `Hearts: ${currentLives}/5` : `Życia: ${currentLives}/5`}
              className="inline-flex items-center gap-1 text-rose-400 hover:text-rose-300 transition-colors cursor-pointer"
            >
              <Heart className="h-3.5 w-3.5 fill-rose-500 text-rose-500 shrink-0" />
              <span>{currentLives}/5</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setComfortTextSize((v) => !v)}
            title={isEn ? 'Toggle reading font size' : 'Przełącz wielkość czcionki'}
            className={`inline-flex items-center gap-0.5 transition-colors cursor-pointer ${
              comfortTextSize ? 'text-indigo-400' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Type className="h-3.5 w-3.5 shrink-0" />
            <span>{comfortTextSize ? 'A+' : 'A'}</span>
          </button>

          {isCompleted && (
            <CheckCircle2
              className="h-4 w-4 text-emerald-400 shrink-0"
              aria-label={isEn ? 'Completed' : 'Ukończono'}
            />
          )}
        </div>
      </div>

      {/* Directional Slide Transition Viewport */}
      <div className="overflow-x-hidden">
        <AnimatePresence mode="wait" custom={slideDirection} initial={false}>
          <motion.div
            key={lesson.id}
            custom={slideDirection}
            variants={lessonSlideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            data-testid="lesson-slide-container"
            data-slide-direction={slideDirection > 0 ? 'forward' : 'backward'}
            className="space-y-6 will-change-transform"
          >
            {/* Unboxed Minimalist Lesson Header */}
            <header className="space-y-3">
              <p className="text-xs text-slate-400 flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className="hidden sm:inline">{parentModule?.title || lesson.moduleTitle}</span>
                <span aria-hidden="true" className="hidden sm:inline">·</span>
                <span>
                  {isEn ? 'Lesson' : 'Lekcja'} {lessonIndexInModule}/{moduleLessons.length}
                </span>
                <span aria-hidden="true">·</span>
                <span>{estimatedMinutes} min</span>
                <span aria-hidden="true">·</span>
                <span>{difficultyMeta.label}</span>
              </p>

              <div className="space-y-1.5">
                <h1 className="text-xl sm:text-3xl font-bold text-white tracking-tight leading-snug">
                  <RichInlineText text={lesson.title} />
                </h1>
                <p className="text-sm sm:text-[15px] text-slate-400 leading-relaxed max-w-[66ch]">
                  <RichInlineText text={lesson.summary} />
                </p>
              </div>

              {/* Clean Underline Stage Tabs */}
              <div
                role="group"
                aria-label={isEn ? 'Lesson sections' : 'Sekcje lekcji'}
                className="flex items-center justify-between flex-wrap gap-2 border-b border-slate-800/80 pt-1"
              >
                <div className="flex min-w-0 flex-wrap items-center gap-x-3 sm:gap-x-6">
                  {stageSteps.map((tab) => {
                    const active = stepFilter === tab.id;
                    const showCheck =
                      (tab.id === '3-cwiczenie' && exercisePassed) ||
                      (tab.id === '4-quiz' && quizPassed);
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => handleStepChange(tab.id)}
                        aria-pressed={active}
                        className={`inline-flex items-center gap-1.5 min-h-11 text-sm font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          active
                            ? 'border-indigo-500 text-white'
                            : 'border-transparent text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        <span>{tab.label}</span>
                        {showCheck && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" />}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => handleStepChange(stepFilter === 'all' ? '1-teoria' : 'all')}
                  aria-pressed={stepFilter === 'all'}
                  className={`min-h-11 text-xs font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    stepFilter === 'all'
                      ? 'border-indigo-500 text-white'
                      : 'border-transparent text-slate-500 hover:text-slate-300'
                  }`}
                >
                  {isEn ? 'All' : 'Wszystko'}
                </button>
              </div>
            </header>

            {stepFilter === '1-teoria' && (
              <LessonQuickPractice
                key={lesson.id}
                lessonId={lesson.id}
                isEn={isEn}
                onStart={() => handleStepChange('3-cwiczenie', true)}
                savedCode={currentUser.savedCode}
                onSave={saveCodeSnippet}
                onNext={next => next ? setActiveTab('lesson', next) : setActiveTab('projects', undefined, 'proj-4')}
              />
            )}

            {formPilot && stepFilter === '1-teoria' && (
              <CourseFormDemo isEn={isEn} onStart={() => handleStepChange('3-cwiczenie', true)} />
            )}

            <AnimatePresence mode="wait" custom={stepDirection} initial={false}>
              <motion.div
                key={stepFilter}
                custom={stepDirection}
                variants={stepSlideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                className="space-y-8 will-change-transform"
              >
                {/* =====================================================================
                    STAGE 1: TEORIA (CLEAN OPEN-CANVAS PROSE)
                ===================================================================== */}
                {(stepFilter === 'all' || stepFilter === '1-teoria') && (
                  <div className="space-y-6">
                    {/* Compact inline part switcher when lesson has multiple theory sections */}
                    {stepFilter !== 'all' && theorySections.length > 1 && (
                      <div className="flex items-center justify-between gap-3 text-xs text-slate-400">
                        <div className="flex items-center gap-2">
                          <div className="flex items-center gap-1">
                            {theorySections.map((sec, idx) => (
                              <button
                                key={sec.id}
                                type="button"
                                onClick={() => setActiveTheoryCardIndex(idx)}
                                title={sec.title.replace(/^\d+\.\s*/, '')}
                                aria-label={
                                  isEn ? `Theory part ${idx + 1}` : `Część teorii ${idx + 1}`
                                }
                                className={`h-1.5 rounded-full transition-all cursor-pointer ${
                                  activeTheoryCardIndex === idx
                                    ? 'w-5 bg-indigo-500'
                                    : activeTheoryCardIndex === -1
                                    ? 'w-2.5 bg-indigo-500/40'
                                    : 'w-2 bg-slate-700 hover:bg-slate-600'
                                }`}
                              />
                            ))}
                          </div>
                          <span className="tabular-nums">
                            {activeTheoryCardIndex === -1
                              ? isEn
                                ? `All ${theorySections.length} parts`
                                : `Wszystkie ${theorySections.length} części`
                              : isEn
                              ? `Part ${activeTheoryCardIndex + 1} of ${theorySections.length}`
                              : `Część ${activeTheoryCardIndex + 1} z ${theorySections.length}`}
                          </span>
                        </div>

                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => setActiveTheoryCardIndex((prev) => (prev === -1 ? 0 : -1))}
                            className="text-slate-400 hover:text-white transition-colors cursor-pointer"
                          >
                            {activeTheoryCardIndex === -1
                              ? isEn
                                ? 'Step view'
                                : 'Po 1 części'
                              : isEn
                              ? 'Show all'
                              : 'Pokaż całość'}
                          </button>
                          {activeTheoryCardIndex !== -1 && (
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                disabled={activeTheoryCardIndex <= 0}
                                onClick={() => setActiveTheoryCardIndex((prev) => Math.max(0, prev - 1))}
                                className="px-2 py-1 rounded-md hover:bg-slate-800 text-slate-300 disabled:opacity-30 cursor-pointer"
                                aria-label={isEn ? 'Previous part' : 'Poprzednia część'}
                              >
                                ←
                              </button>
                              <button
                                type="button"
                                disabled={activeTheoryCardIndex >= theorySections.length - 1}
                                onClick={() =>
                                  setActiveTheoryCardIndex((prev) =>
                                    Math.min(theorySections.length - 1, prev + 1)
                                  )
                                }
                                className="px-2 py-1 rounded-md hover:bg-slate-800 text-slate-300 disabled:opacity-30 cursor-pointer"
                                aria-label={isEn ? 'Next part' : 'Następna część'}
                              >
                                →
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Clean Open-Canvas Theory Sections (No Nested Card Borders) */}
                    <div className="divide-y divide-slate-800/70">
                      {theorySections
                        .filter(
                          (_, idx) =>
                            stepFilter === 'all' ||
                            activeTheoryCardIndex === -1 ||
                            idx === activeTheoryCardIndex
                        )
                        .map((section) => (
                          <article
                            key={section.id}
                            id={section.id}
                            className="scroll-mt-24 py-6 first:pt-1 last:pb-2 space-y-4"
                          >
                            <h2 className="text-lg sm:text-xl font-semibold text-white tracking-tight">
                              {renderInlineTokens(
                                parseInlineTokens(section.title.replace(/^\d+\.\s*/, ''))
                              )}
                            </h2>

                            <div className="space-y-4">
                              {section.blocks.map((block, bIdx) => {
                                if (block.type === 'code_block') {
                                  return (
                                    <div key={bIdx} className="my-4">
                                      <CodeBlock
                                        code={block.code}
                                        language={block.language}
                                        title={block.language.toUpperCase()}
                                      />
                                    </div>
                                  );
                                }

                                if (block.type === 'ordered_list') {
                                  return (
                                    <ol key={bIdx} className="space-y-2.5 pl-1">
                                      {block.items.map((item, i) => (
                                        <li key={i} className="flex items-start gap-3">
                                          <span className="mt-1 font-mono text-xs font-semibold text-indigo-400 tabular-nums shrink-0 w-5">
                                            {item.number}.
                                          </span>
                                          <div className={`${proseSizeClass} text-slate-300 max-w-[68ch]`}>
                                            {item.title && (
                                              <span className="font-semibold text-white mr-1.5">
                                                {renderInlineTokens(item.title)}
                                                {item.title[item.title.length - 1]?.content
                                                  ?.trim()
                                                  .endsWith(':')
                                                  ? ''
                                                  : ':'}
                                              </span>
                                            )}
                                            <span>{renderInlineTokens(item.body)}</span>
                                          </div>
                                        </li>
                                      ))}
                                    </ol>
                                  );
                                }

                                if (block.type === 'unordered_list') {
                                  return (
                                    <ul key={bIdx} className="space-y-2 pl-1">
                                      {block.items.map((itemTokens, i) => (
                                        <li key={i} className="flex items-start gap-3">
                                          <span className="mt-2.5 h-1.5 w-1.5 rounded-full bg-indigo-400/80 shrink-0" />
                                          <span className={`${proseSizeClass} text-slate-300 max-w-[68ch]`}>
                                            {renderInlineTokens(itemTokens)}
                                          </span>
                                        </li>
                                      ))}
                                    </ul>
                                  );
                                }

                                if (block.type === 'paragraph') {
                                  return (
                                    <p key={bIdx} className={`${proseSizeClass} text-slate-300 max-w-[68ch]`}>
                                      {renderInlineTokens(block.tokens)}
                                    </p>
                                  );
                                }

                                return null;
                              })}
                            </div>
                          </article>
                        ))}
                    </div>

                    {/* Single Primary Action Footer */}
                    {stepFilter === '1-teoria' && (
                      <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-800/70">
                        <div className="flex items-center gap-4">
                          {theorySections.length > 1 &&
                          activeTheoryCardIndex !== -1 &&
                          activeTheoryCardIndex < theorySections.length - 1 ? (
                            <button
                              type="button"
                              onClick={() =>
                                setActiveTheoryCardIndex((prev) =>
                                  Math.min(theorySections.length - 1, prev + 1)
                                )
                              }
                              className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-300 hover:text-white transition-colors cursor-pointer"
                            >
                              <span>
                                {isEn
                                  ? `Next part (${activeTheoryCardIndex + 2}/${theorySections.length})`
                                  : `Następna część (${activeTheoryCardIndex + 2}/${theorySections.length})`}
                              </span>
                              <ArrowRight className="h-4 w-4" />
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleStepChange('2-przyklady', true)}
                              className="text-sm font-medium text-slate-400 hover:text-white transition-colors cursor-pointer"
                            >
                              {isEn ? 'See examples' : 'Zobacz przykłady'}
                            </button>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => handleStepChange('3-cwiczenie', true)}
                          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold transition-colors cursor-pointer"
                        >
                          <span>{isEn ? 'Start coding' : 'Przejdź do kodu'}</span>
                          <ArrowRight className="h-4 w-4" />
                        </button>
                      </div>
                    )}

                    {/* Collapsible Analogy & Glossary (tucked out of the default reading flow) */}
                    <details className="border-t border-slate-800/70 pt-3 group">
                      <summary className="cursor-pointer list-none flex items-center justify-between gap-2 text-xs font-medium text-slate-400 hover:text-slate-200 py-1 select-none">
                        <span className="inline-flex items-center gap-2">
                          <Compass className="h-3.5 w-3.5 text-emerald-400/80" />
                          <span>
                            {isEn
                              ? `Quick analogy, goals (${lesson.objectives.length}) & glossary (${beginnerAid.glossary.length})`
                              : `Analogia z życia, cele (${lesson.objectives.length}) i słowniczek (${beginnerAid.glossary.length})`}
                          </span>
                        </span>
                        <ChevronDown className="h-3.5 w-3.5 transition-transform group-open:rotate-180" />
                      </summary>
                      <div className="pt-4 pb-2 space-y-5 text-sm">
                        <div className="space-y-1">
                          <h3 className="font-semibold text-white">
                            <RichInlineText text={beginnerAid.analogyTitle} />
                          </h3>
                          <p className="text-slate-300 leading-relaxed max-w-[68ch]">
                            <RichInlineText text={beginnerAid.analogyText} />
                          </p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-3 border-t border-slate-800/60">
                          <div className="space-y-2">
                            <h4 className="text-xs font-semibold text-slate-400">
                              {isEn ? 'What you will learn' : 'Cele lekcji'}
                            </h4>
                            <ul className="space-y-1.5">
                              {lesson.objectives.map((obj, i) => (
                                <li key={i} className="flex items-start gap-2 text-xs text-slate-300 leading-relaxed">
                                  <Check className="h-3.5 w-3.5 text-emerald-400 shrink-0 mt-0.5" />
                                  <span>{renderInlineTokens(parseInlineTokens(obj))}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          <div className="space-y-2">
                            <h4 className="text-xs font-semibold text-slate-400">
                              {isEn ? 'Key terms' : 'Słowniczek'}
                            </h4>
                            <dl className="divide-y divide-slate-800/60">
                              {beginnerAid.glossary.map((item, idx) => (
                                <div key={idx} className="py-1.5 first:pt-0 flex flex-col gap-0.5">
                                  <dt className="font-mono text-xs font-semibold text-slate-200">
                                    <RichInlineText
                                      text={
                                        item.term.includes('<') || item.term.includes('`')
                                          ? item.term
                                          : `\`${item.term}\``
                                      }
                                    />
                                  </dt>
                                  <dd className="text-xs text-slate-400 leading-relaxed">
                                    <RichInlineText text={item.simpleDefinition} />
                                  </dd>
                                </div>
                              ))}
                            </dl>
                          </div>
                        </div>
                      </div>
                    </details>

                    {/* Collapsible Interactive Extras (LessonScene & CourseStudio) */}
                    <details className="border-t border-slate-800/70 pt-3 group">
                      <summary className="cursor-pointer list-none flex items-center justify-between gap-2 text-xs font-medium text-slate-400 hover:text-slate-200 py-1 select-none">
                        <span className="inline-flex items-center gap-2">
                          <Sparkles className="h-3.5 w-3.5 text-indigo-400/80" />
                          <span>
                            {isEn
                              ? 'Interactive mini-lab & project studio'
                              : 'Interaktywna scena i studio projektu'}
                          </span>
                        </span>
                        <ChevronDown className="h-3.5 w-3.5 transition-transform group-open:rotate-180" />
                      </summary>
                      <div className="pt-4 space-y-4">
                        <LessonScene
                          key={currentUser.id + lesson.id + language}
                          uid={currentUser.id}
                          lesson={lesson}
                          en={isEn}
                        />
                        <CourseStudio
                          key={currentUser.id + lesson.id}
                          uid={currentUser.id}
                          en={isEn}
                          moduleId={lesson.moduleId}
                        />
                      </div>
                    </details>
                  </div>
                )}

                {/* =====================================================================
                    STAGE 2: PRZYKŁADY, KROK PO KROKU I BŁĘDY (FLAT MINIMALIST SUB-TABS)
                ===================================================================== */}
                {(stepFilter === 'all' || stepFilter === '2-przyklady') && (
                  <div className="space-y-6">
                    {stepFilter !== 'all' && (
                      <div className="flex flex-wrap items-center gap-5 border-b border-slate-800/70 text-sm">
                        <button
                          type="button"
                          onClick={() => setActiveStage2SubTab('examples')}
                          className={`pb-2 border-b-2 font-medium transition-colors cursor-pointer ${
                            activeStage2SubTab === 'examples'
                              ? 'border-indigo-500 text-white'
                              : 'border-transparent text-slate-400 hover:text-slate-200'
                          }`}
                        >
                          {isEn
                            ? `Examples (${lesson.codeExamples.length})`
                            : `Przykłady (${lesson.codeExamples.length})`}
                        </button>

                        {lesson.stepByStepGuide.length > 0 && (
                          <button
                            type="button"
                            onClick={() => setActiveStage2SubTab('steps')}
                            className={`pb-2 border-b-2 font-medium transition-colors cursor-pointer ${
                              activeStage2SubTab === 'steps'
                                ? 'border-indigo-500 text-white'
                                : 'border-transparent text-slate-400 hover:text-slate-200'
                            }`}
                          >
                            {isEn
                              ? `Step by step (${lesson.stepByStepGuide.length})`
                              : `Krok po kroku (${lesson.stepByStepGuide.length})`}
                          </button>
                        )}

                        {lesson.commonMistakes.length > 0 && (
                          <button
                            type="button"
                            onClick={() => setActiveStage2SubTab('mistakes')}
                            className={`pb-2 border-b-2 font-medium transition-colors cursor-pointer ${
                              activeStage2SubTab === 'mistakes'
                                ? 'border-indigo-500 text-white'
                                : 'border-transparent text-slate-400 hover:text-slate-200'
                            }`}
                          >
                            {isEn
                              ? `Mistakes (${lesson.commonMistakes.length})`
                              : `Błędy (${lesson.commonMistakes.length})`}
                          </button>
                        )}
                      </div>
                    )}

                    {/* Code Examples */}
                    {(stepFilter === 'all' || activeStage2SubTab === 'examples') &&
                      lesson.codeExamples.length > 0 && (
                        <section className="space-y-5">
                          {stepFilter !== 'all' && lesson.codeExamples.length > 1 && (
                            <div className="flex flex-wrap items-center gap-2">
                              {lesson.codeExamples.map((ex, idx) => (
                                <button
                                  key={idx}
                                  type="button"
                                  onClick={() => setActiveCodeExampleIndex(idx)}
                                  className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                                    activeCodeExampleIndex === idx
                                      ? 'bg-indigo-600 text-white'
                                      : 'bg-slate-900 text-slate-400 hover:text-white'
                                  }`}
                                >
                                  #{idx + 1}: {ex.title.slice(0, 28)}
                                </button>
                              ))}
                            </div>
                          )}

                          {lesson.codeExamples
                            .filter((_, idx) => stepFilter === 'all' || idx === activeCodeExampleIndex)
                            .map((ex, idx) => (
                              <div key={idx} className="space-y-3">
                                <div className="flex items-baseline justify-between gap-2">
                                  <h2 className="text-base sm:text-lg font-semibold text-white">
                                    <RichInlineText text={ex.title} />
                                  </h2>
                                  <span className="text-xs font-mono uppercase text-slate-500">
                                    {ex.language}
                                  </span>
                                </div>

                                <CodeBlock
                                  code={ex.code}
                                  language={ex.language}
                                  title={ex.title}
                                />

                                <p className={`${proseSizeClass} text-slate-300 max-w-[68ch] pt-1`}>
                                  {renderInlineTokens(parseInlineTokens(ex.explanation))}
                                </p>
                              </div>
                            ))}
                        </section>
                      )}

                    {/* Step-by-Step Guide */}
                    {(stepFilter === 'all' || activeStage2SubTab === 'steps') &&
                      lesson.stepByStepGuide.length > 0 && (
                        <section className="divide-y divide-slate-800/70">
                          {lesson.stepByStepGuide.map((step) => (
                            <div key={step.step} className="py-5 first:pt-0 space-y-2.5">
                              <h3 className="text-base font-semibold text-white flex items-baseline gap-2.5">
                                <span className="font-mono text-xs text-indigo-400 tabular-nums">
                                  0{step.step}
                                </span>
                                <span>
                                  <RichInlineText text={step.title} />
                                </span>
                              </h3>
                              <p className="text-sm text-slate-300 leading-relaxed max-w-[68ch]">
                                {renderInlineTokens(parseInlineTokens(step.description))}
                              </p>
                              {step.codeSnippet && (
                                <div className="pt-1">
                                  <CodeBlock
                                    code={step.codeSnippet}
                                    language={defaultExampleLang}
                                    title={isEn ? `Step 0${step.step}` : `Krok 0${step.step}`}
                                    showLineNumbers={true}
                                  />
                                </div>
                              )}
                            </div>
                          ))}
                        </section>
                      )}

                    {/* Common Mistakes (Wrong vs. Correct) */}
                    {(stepFilter === 'all' || activeStage2SubTab === 'mistakes') &&
                      lesson.commonMistakes.length > 0 && (
                        <section className="divide-y divide-slate-800/70">
                          {lesson.commonMistakes.map((mistake, idx) => (
                            <div key={idx} className="py-5 first:pt-0 space-y-4">
                              <h3 className="text-base font-semibold text-white">
                                <span className="font-mono text-xs text-rose-400 mr-2 tabular-nums">
                                  #{idx + 1}
                                </span>
                                {renderInlineTokens(parseInlineTokens(mistake.mistake))}
                              </h3>

                              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                  <div className="flex items-center gap-1.5 text-xs font-semibold text-rose-400">
                                    <X className="h-3.5 w-3.5 shrink-0" />
                                    <span>{isEn ? 'Wrong' : 'Błąd'}</span>
                                  </div>
                                  <CodeBlock
                                    code={mistake.badCode}
                                    language={defaultExampleLang}
                                    title={isEn ? 'Buggy code' : 'Błędny kod'}
                                    badge={isEn ? 'Wrong' : 'Błąd'}
                                    badgeColor="rose"
                                  />
                                  <p className="text-xs text-slate-400 leading-relaxed">
                                    {renderInlineTokens(parseInlineTokens(mistake.whyItHappens))}
                                  </p>
                                </div>

                                <div className="space-y-2">
                                  <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
                                    <Check className="h-3.5 w-3.5 shrink-0" />
                                    <span>{isEn ? 'Correct' : 'Poprawnie'}</span>
                                  </div>
                                  <CodeBlock
                                    code={mistake.goodCode}
                                    language={defaultExampleLang}
                                    title={isEn ? 'Correct pattern' : 'Poprawny wzorzec'}
                                    badge={isEn ? 'Correct' : 'Poprawnie'}
                                    badgeColor="emerald"
                                  />
                                  <p className="text-xs text-slate-400 leading-relaxed">
                                    {renderInlineTokens(parseInlineTokens(mistake.howToFix))}
                                  </p>
                                </div>
                              </div>
                            </div>
                          ))}
                        </section>
                      )}

                    {stepFilter === '2-przyklady' && (
                      <div className="flex items-center justify-between pt-4 border-t border-slate-800/70">
                        <button
                          type="button"
                          onClick={() => handleStepChange('1-teoria', true)}
                          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-400 hover:text-white transition-colors cursor-pointer"
                        >
                          <ArrowLeft className="h-4 w-4" />
                          <span>{isEn ? 'Theory' : 'Teoria'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleStepChange('3-cwiczenie', true)}
                          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold transition-colors cursor-pointer"
                        >
                          <span>{isEn ? 'Start coding' : 'Przejdź do kodu'}</span>
                          <ArrowRight className="h-4 w-4" />
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* =====================================================================
                    STAGE 3: WARSZTAT KODU (MAX FOCUS, FULL-WIDTH EDITOR)
                ===================================================================== */}
                {(stepFilter === 'all' || stepFilter === '3-cwiczenie') && (
                  <section className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <h2 className="text-lg font-semibold text-white">
                          {isEn ? 'Code workshop' : 'Warsztat kodu'}
                        </h2>
                        {exercisePassed && (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>{isEn ? 'Passed' : 'Zaliczone'}</span>
                          </span>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => setShowWalkthroughSteps((v) => !v)}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-indigo-300 transition-colors cursor-pointer"
                      >
                        <Lightbulb className="h-3.5 w-3.5 text-amber-400 shrink-0" />
                        <span>
                          {showWalkthroughSteps
                            ? isEn
                              ? 'Hide hint'
                              : 'Ukryj podpowiedź'
                            : isEn
                            ? 'Step-by-step hint'
                            : 'Podpowiedź krok po kroku'}
                        </span>
                        {showWalkthroughSteps ? (
                          <ChevronUp className="h-3.5 w-3.5" />
                        ) : (
                          <ChevronDown className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </div>

                    {showWalkthroughSteps && (
                      <ol className="space-y-2 border-y border-slate-800/70 py-3.5">
                        {beginnerAid.exerciseWalkthrough.map((stepText, idx) => (
                          <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-300 leading-relaxed">
                            <span className="font-mono text-xs text-indigo-400 tabular-nums shrink-0 mt-0.5">
                              {idx + 1}.
                            </span>
                            <span>{renderInlineTokens(parseInlineTokens(stepText))}</span>
                          </li>
                        ))}
                      </ol>
                    )}

                    {/* Main Interactive Code Editor */}
                    <CodeEditor
                      exercise={lesson.interactiveExercise}
                      defaultDifficulty={lesson.moduleId === 2 ? 'beginner' : lessonDifficulty}
                      savedCode={editorCodeDraft}
                      mobileWorkshop
                      onCodeChange={(nextCode) => {
                        setEditorCodeDraft(nextCode);
                        if (formPilot) storeFormProgress(currentUser.id, 'draft', JSON.stringify(nextCode));
                      }}
                      onSave={(code) => {
                        if (formPilot) storeFormProgress(currentUser.id, 'draft', JSON.stringify(code));
                        setEditorCodeDraft(code);
                        saveCodeSnippet(lesson.interactiveExercise.id, code);
                      }}
                      onCheck={(result) => {
                        if (trackLearning) trackLearningEvent('lesson_exercise_checked', lesson.id, result.allPassed ? 'passed' : 'failed');
                      }}
                      onValidationChange={(result) => {
                        setLastValidation(result);
                        if (result.allPassed) {
                          setExercisePassed(true);
                          setVerificationBanner(null);
                        } else {
                          setExercisePassed(false);
                        }
                      }}
                      onSuccess={async (code) => {
                        setEditorCodeDraft(code);
                        saveCodeSnippet(lesson.interactiveExercise.id, code);
                        const verified = await verifyLessonExercise(lesson.interactiveExercise.id, code);
                        if (verified) {
                          setExercisePassed(true);
                          setVerificationBanner(null);
                        } else {
                          setExercisePassed(false);
                        }
                      }}
                    />

                    {lesson.id === 'js-10' && (
                      <button type="button" onClick={() => setActiveTab('projects', undefined, 'proj-4')}
                        className="min-h-11 rounded-lg border border-indigo-500/40 px-4 text-sm font-semibold text-indigo-300 hover:bg-indigo-500/10">
                        {isEn ? 'Build the TaskFlow project' : 'Zbuduj projekt TaskFlow'}
                      </button>
                    )}

                    {formPilot && (
                      <FormRequirement
                        exercise={lesson.interactiveExercise}
                        code={editorCodeDraft}
                        isEn={isEn}
                      />
                    )}
                    <SupportTicket lessonId={lesson.id} isEn={isEn} />

                    {localLabSections[lesson.id] && (
                      <div>
                        <a
                          className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-400 hover:text-indigo-300 underline underline-offset-4"
                          href={'/labs/index.html#' + localLabSections[lesson.id]}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {isEn ? 'Open the local lab' : 'Otwórz laboratorium lokalne'}
                        </a>
                      </div>
                    )}

                    {/* Quiet Collapsible Bonus Challenges */}
                    <div className="pt-3 border-t border-slate-800/70">
                      <button
                        type="button"
                        onClick={() => setShowOptionalTasks((v) => !v)}
                        className="w-full flex items-center justify-between py-1 text-xs font-medium text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
                      >
                        <span>
                          {isEn
                            ? 'Optional bonus challenges (2)'
                            : 'Zadania dodatkowe dla chętnych (2)'}
                        </span>
                        {showOptionalTasks ? (
                          <ChevronUp className="h-3.5 w-3.5" />
                        ) : (
                          <ChevronDown className="h-3.5 w-3.5" />
                        )}
                      </button>

                      {showOptionalTasks && (
                        <div className="mt-4 grid grid-cols-1 lg:grid-cols-2 gap-6">
                          <div className="space-y-2.5">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-semibold text-white">
                                #1 · <RichInlineText text={lesson.independentTask.title} />
                              </span>
                              <button
                                type="button"
                                onClick={() => setIndependentHintVisible(!independentHintVisible)}
                                className="text-xs text-indigo-400 hover:text-indigo-300 shrink-0 cursor-pointer"
                              >
                                {independentHintVisible
                                  ? isEn
                                    ? 'Hide hint'
                                    : 'Ukryj'
                                  : isEn
                                  ? 'Hint'
                                  : 'Wskazówka'}
                              </button>
                            </div>
                            <p className="text-xs text-slate-300 leading-relaxed">
                              {renderInlineTokens(parseInlineTokens(lesson.independentTask.instructions))}
                            </p>
                            <p className="text-xs text-slate-400 leading-relaxed">
                              <span className="font-semibold text-emerald-400 mr-1">
                                {isEn ? 'Goal:' : 'Efekt:'}
                              </span>
                              {renderInlineTokens(parseInlineTokens(lesson.independentTask.expectedOutcome))}
                            </p>
                            {!independentHintVisible && (
                              <NativeRewardedAdButton
                                rewardType="hint"
                                lessonId={lesson.id}
                                labelPl="Obejrzyj reklamę i odblokuj wskazówkę Mentora (+10 XP)"
                                labelEn="Watch an ad to unlock Mentor Hint (+10 XP)"
                                dataTestId="admob-reward-lesson-hint"
                                onRewardEarned={() => {
                                  setIndependentHintVisible(true);
                                  setShowWalkthroughSteps(true);
                                }}
                              />
                            )}
                            {independentHintVisible && (
                              <p className="text-xs text-amber-200/90 leading-relaxed pt-1">
                                <span className="font-semibold text-amber-400 mr-1">
                                  {isEn ? 'Hint:' : 'Wskazówka:'}
                                </span>
                                {renderInlineTokens(parseInlineTokens(lesson.independentTask.starterHint))}
                              </p>
                            )}
                          </div>

                          <div className="space-y-2.5">
                            <span className="text-xs font-semibold text-white block">
                              #2 · <RichInlineText text={lesson.practicalTask.title} />
                            </span>
                            <p className="text-xs text-slate-300 leading-relaxed">
                              {renderInlineTokens(parseInlineTokens(lesson.practicalTask.brief))}
                            </p>
                            <ol className="space-y-1">
                              {lesson.practicalTask.steps.map((stepStr, idx) => (
                                <li key={idx} className="text-xs text-slate-400 flex items-start gap-2">
                                  <span className="font-mono text-indigo-400 shrink-0 tabular-nums">
                                    {idx + 1}.
                                  </span>
                                  <span>{renderInlineTokens(parseInlineTokens(stepStr))}</span>
                                </li>
                              ))}
                            </ol>
                          </div>
                        </div>
                      )}
                    </div>

                    {stepFilter === '3-cwiczenie' && (
                      <div className="flex items-center justify-between pt-4 border-t border-slate-800/70">
                        <button
                          type="button"
                          onClick={() => handleStepChange('2-przyklady', true)}
                          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-400 hover:text-white transition-colors cursor-pointer"
                        >
                          <ArrowLeft className="h-4 w-4" />
                          <span>{isEn ? 'Examples' : 'Przykłady'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleStepChange('4-quiz', true)}
                          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold transition-colors cursor-pointer"
                        >
                          <span>{isEn ? 'Go to quiz' : 'Przejdź do quizu'}</span>
                          <ArrowRight className="h-4 w-4" />
                        </button>
                      </div>
                    )}
                  </section>
                )}

                {/* =====================================================================
                    STAGE 4: QUIZ I ZALICZENIE LEKCJI (CLEAN, CALM, FOCUSED)
                ===================================================================== */}
                {(stepFilter === 'all' || stepFilter === '4-quiz') && (
                  <div className="space-y-6">
                    {lesson.quiz.length > 0 && (
                      <section className="space-y-4">
                        <div className="flex flex-wrap items-baseline justify-between gap-2 pb-2 border-b border-slate-800/70">
                          <div>
                            <h2 className="text-lg font-semibold text-white">
                              {isEn ? 'Quick quiz' : 'Quiz sprawdzający'}
                            </h2>
                            <p className="text-xs text-slate-400">
                              {isEn
                                ? `${Math.ceil((lesson.quiz.length * REQUIRED_QUIZ_SCORE) / 100)} of ${lesson.quiz.length} correct required (${REQUIRED_QUIZ_SCORE}%)`
                                : `Wymagane ${Math.ceil((lesson.quiz.length * REQUIRED_QUIZ_SCORE) / 100)} z ${lesson.quiz.length} (${REQUIRED_QUIZ_SCORE}%)`}
                            </p>
                          </div>

                          {quizScore !== null && (
                            <span
                              className={`text-sm font-semibold tabular-nums ${
                                quizScore >= REQUIRED_QUIZ_SCORE
                                  ? 'text-emerald-400'
                                  : 'text-rose-400'
                              }`}
                            >
                              {isEn ? `Score: ${quizScore}%` : `Wynik: ${quizScore}%`}
                            </span>
                          )}
                        </div>

                        <div className="divide-y divide-slate-800/70">
                          {lesson.quiz.map((q, qIdx) => {
                            const selected = quizAnswers[q.id];

                            return (
                              <div key={q.id} className={`py-5 first:pt-2 space-y-3 ${stepFilter !== 'all' && qIdx !== activeQuizIndex ? 'hidden sm:block' : ''}`}>
                                <p className="text-sm sm:text-[15px] font-medium text-white leading-snug">
                                  <span className="text-indigo-400 font-mono text-xs mr-2 tabular-nums">
                                    {qIdx + 1}.
                                  </span>
                                  {renderInlineTokens(parseInlineTokens(q.question))}
                                </p>

                                <div className="space-y-2">
                                  {optionOrder[qIdx].map((oIdx) => {
                                    const opt = q.options[oIdx];
                                    const isSelected = selected === oIdx;
                                    const isCorrectOption = q.correctAnswer === oIdx;

                                    let btnStyle =
                                      'border-slate-800 bg-slate-900/50 text-slate-200 hover:border-slate-700 hover:bg-slate-900';

                                    if (quizSubmitted) {
                                      if (isCorrectOption) {
                                        btnStyle =
                                          'border-emerald-500/60 bg-emerald-950/30 text-emerald-200 font-medium';
                                      } else if (isSelected && !isCorrectOption) {
                                        btnStyle =
                                          'border-rose-500/60 bg-rose-950/30 text-rose-300';
                                      }
                                    } else if (isSelected) {
                                      btnStyle =
                                        'border-indigo-500 bg-indigo-950/40 text-white font-medium';
                                    }

                                    return (
                                      <button
                                        key={oIdx}
                                        type="button"
                                        onClick={() => handleSelectQuizOption(q.id, oIdx)}
                                        aria-pressed={isSelected}
                                        className={`w-full text-left px-4 py-3 rounded-xl border text-sm transition-colors flex items-center justify-between gap-3 cursor-pointer ${btnStyle}`}
                                      >
                                        <span>{renderInlineTokens(parseInlineTokens(opt))}</span>
                                        {quizSubmitted && isCorrectOption && (
                                          <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                                        )}
                                        {quizSubmitted && isSelected && !isCorrectOption && (
                                          <X className="h-4 w-4 text-rose-400 shrink-0" />
                                        )}
                                      </button>
                                    );
                                  })}
                                </div>

                                {quizSubmitted && (
                                  <p className="text-xs text-slate-400 leading-relaxed pt-1">
                                    <span className="font-semibold text-indigo-400 mr-1.5">
                                      {isEn ? 'Why:' : 'Wyjaśnienie:'}
                                    </span>
                                    {renderInlineTokens(parseInlineTokens(q.explanation))}
                                  </p>
                                )}
                              </div>
                            );
                          })}
                        </div>

                        {stepFilter !== 'all' && lesson.quiz.length > 1 && (
                          <nav aria-label={isEn ? 'Quiz questions' : 'Pytania quizu'} className="flex items-center justify-between gap-2 sm:hidden">
                            <button type="button" disabled={activeQuizIndex === 0}
                              onClick={() => setQuizQuestionIndex(activeQuizIndex - 1)}
                              className="min-h-11 rounded-lg border border-slate-700 px-3 text-sm disabled:opacity-40">
                              {isEn ? 'Back' : 'Wstecz'}
                            </button>
                            <span className="text-sm tabular-nums text-slate-300" aria-live="polite">
                              {activeQuizIndex + 1}/{lesson.quiz.length}
                            </span>
                            <button type="button"
                              disabled={isLastQuizQuestion || quizAnswers[lesson.quiz[activeQuizIndex].id] === undefined}
                              onClick={() => setQuizQuestionIndex(activeQuizIndex + 1)}
                              className="min-h-11 rounded-lg bg-indigo-600 px-3 text-sm font-semibold text-white disabled:opacity-40">
                              {isEn ? 'Next' : 'Dalej'}
                            </button>
                          </nav>
                        )}
                        <div className={`items-center justify-end gap-3 pt-2 ${stepFilter === 'all' || isLastQuizQuestion || quizSubmitted ? 'flex' : 'hidden sm:flex'}`}>
                          {quizSubmitted ? (
                            <button
                              type="button"
                              onClick={handleResetQuiz}
                              className="px-4 py-2 rounded-xl border border-slate-700 text-sm font-medium text-slate-200 hover:bg-slate-800 transition-colors cursor-pointer"
                            >
                              {isEn ? 'Try again' : 'Spróbuj ponownie'}
                            </button>
                          ) : (
                            <button
                              type="button"
                              disabled={Object.keys(quizAnswers).length < lesson.quiz.length}
                              onClick={handleSubmitQuiz}
                              className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-sm font-semibold text-white transition-colors tabular-nums cursor-pointer"
                            >
                              {isEn
                                ? `Check answers (${Object.keys(quizAnswers).length}/${lesson.quiz.length})`
                                : `Sprawdź odpowiedzi (${Object.keys(quizAnswers).length}/${lesson.quiz.length})`}
                            </button>
                          )}
                        </div>
                      </section>
                    )}

                    {/* Minimal Completion Requirements Strip */}
                    <div className="pt-4 border-t border-slate-800/70 space-y-4">
                      {!isCompleted && (
                        <div className="space-y-2.5 text-xs sm:text-sm">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-2 text-slate-300">
                              <CheckCircle2
                                className={`h-4 w-4 shrink-0 ${
                                  exercisePassed ? 'text-emerald-400' : 'text-slate-600'
                                }`}
                              />
                              <span>
                                {isEn ? 'Code workshop' : 'Warsztat kodu'}
                                {' · '}
                                <span className={exercisePassed ? 'text-emerald-400' : 'text-slate-400'}>
                                  {exercisePassed
                                    ? isEn
                                      ? 'Passed'
                                      : 'Zaliczone'
                                    : lastValidation
                                    ? isEn
                                      ? `${lastValidation.passedCount}/${lastValidation.totalCount} tests`
                                      : `${lastValidation.passedCount}/${lastValidation.totalCount} testów`
                                    : isEn
                                    ? 'Not checked yet'
                                    : 'Jeszcze niesprawdzone'}
                                </span>
                              </span>
                            </span>
                            {!exercisePassed && stepFilter !== 'all' && (
                              <button
                                type="button"
                                onClick={() => handleStepChange('3-cwiczenie', true)}
                                className="text-xs font-medium text-indigo-400 hover:text-indigo-300 cursor-pointer"
                              >
                                {isEn ? 'Open editor →' : 'Otwórz edytor →'}
                              </button>
                            )}
                          </div>

                          <div className="flex items-center gap-2 text-slate-300">
                            <CheckCircle2
                              className={`h-4 w-4 shrink-0 ${
                                quizPassed ? 'text-emerald-400' : 'text-slate-600'
                              }`}
                            />
                            <span>
                              {isEn ? `Quiz (min. ${REQUIRED_QUIZ_SCORE}%)` : `Quiz (min. ${REQUIRED_QUIZ_SCORE}%)`}
                              {' · '}
                              <span className={quizPassed ? 'text-emerald-400' : 'text-slate-400'}>
                                {quizPassed
                                  ? isEn
                                    ? `Passed (${quizScore ?? 100}%)`
                                    : `Zaliczony (${quizScore ?? 100}%)`
                                  : quizScore !== null
                                  ? isEn
                                    ? `${quizScore}%`
                                    : `${quizScore}%`
                                  : isEn
                                  ? 'Not submitted yet'
                                  : 'Jeszcze nierozwiązany'}
                              </span>
                            </span>
                          </div>

                          {verificationBanner && (
                            <div
                              className={`mt-2 px-3.5 py-2.5 rounded-xl border text-xs font-medium flex items-center gap-2 ${
                                verificationBanner.type === 'success'
                                  ? 'bg-emerald-950/30 border-emerald-500/40 text-emerald-200'
                                  : 'bg-rose-950/30 border-rose-500/40 text-rose-200'
                              }`}
                            >
                              {verificationBanner.type === 'success' ? (
                                <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                              ) : (
                                <AlertOctagon className="h-4 w-4 text-rose-400 shrink-0" />
                              )}
                              <span>{verificationBanner.message}</span>
                            </div>
                          )}
                        </div>
                      )}

                      {(isCompleted || verificationBanner?.type === 'success') && (
                        <div className="flex justify-center">
                          <NativeRewardedAdButton
                            rewardType="xp_bonus"
                            lessonId={lesson.id}
                            labelPl="Obejrzyj reklamę i odbierz bonus +50 XP za ukończenie lekcji"
                            labelEn="Watch an ad to claim +50 bonus XP for completing this lesson"
                            dataTestId="admob-reward-lesson-xp-bonus"
                          />
                        </div>
                      )}

                      {/* Interactive 3-Station Route Transition Card */}
                      <LessonRouteTransitionCard
                        currentLesson={lesson}
                        isCompleted={isCompleted}
                        canCompleteLesson={canCompleteLesson}
                        onVerifyAndComplete={handleVerifyAndComplete}
                        onSelectLesson={(lessonId) => setActiveTab('lesson', lessonId)}
                        onOpenFullMap={() => setActiveTab('modules')}
                        mode="app"
                      />
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>

            {/* Quiet Persistent Footer Tools: Audio Narrator & Course Map */}
            <div className="pt-4 border-t border-slate-800/70 space-y-2">
              <details className="group">
                <summary className="cursor-pointer list-none inline-flex items-center gap-2 text-xs font-medium text-slate-400 hover:text-slate-200 py-1 select-none">
                  <Headphones className="h-3.5 w-3.5" />
                  <span>{isEn ? 'Listen to lesson (audio)' : 'Odsłuchaj lekcję (audio)'}</span>
                  <ChevronDown className="h-3 w-3 transition-transform group-open:rotate-180" />
                </summary>
                <div className="pt-2">
                  <LessonAudioNarrator
                    lesson={lesson}
                    beginnerAid={beginnerAid}
                    language={language}
                    compact
                  />
                </div>
              </details>

              <details key={lesson.id} className="group">
                <summary className="cursor-pointer list-none inline-flex items-center gap-2 text-xs font-medium text-slate-400 hover:text-slate-200 py-1 select-none">
                  <MapIcon className="h-3.5 w-3.5" />
                  <span>{isEn ? 'Course map' : 'Mapa kursu'}</span>
                  <ChevronDown className="h-3 w-3 transition-transform group-open:rotate-180" />
                </summary>
                <div className="pt-2">
                  <LessonMapNavigatorBar
                    currentLesson={lesson}
                    mode="app"
                    onSelectLesson={(lessonId) => setActiveTab('lesson', lessonId)}
                    onOpenFullMap={() => setActiveTab('modules')}
                  />
                </div>
              </details>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};
