import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import {
  CAREER_MISSIONS,
  CAREER_RANKS,
  CAREER_SIMULATOR_MOTTO,
  CareerMission,
  getCareerMissionExercise,
} from '../data/careerMissionsData';
import {
  CAREER_LOCAL_STORAGE_KEY,
  CAREER_PORTFOLIO_SAVED_CODE_KEY,
  CareerPortfolioEntry,
  PAYMENTS_LIVE_CHARGES_ENABLED,
  buildPortfolioEntryFromValidation,
  canAccessCareerMission,
  computeCareerProgression,
  extractCareerPortfolioFromUser,
  generateCareerPortfolioMarkdown,
  getCareerRewardId,
  getUserCareerEntitlement,
  serializePortfolioForSavedCode,
} from '../utils/careerSimulator';
import {
  ValidationSummary,
  generateSandboxDocument,
  validateExerciseCodeAsync,
} from '../utils/codeRunner';
import { highlightCode } from '../utils/syntaxHighlighter';
import { soundManager } from '../utils/audioFx';
import {
  Briefcase,
  Check,
  CheckCircle2,
  ChevronRight,
  Code2,
  Copy,
  Eye,
  FileCode,
  FolderGit2,
  Lightbulb,
  Lock,
  Play,
  RotateCcw,
  ShieldCheck,
  Terminal,
  XCircle,
} from 'lucide-react';

type MobileWorkspaceTab = 'brief' | 'code' | 'preview' | 'tests';
type FileTab = 'html' | 'css' | 'js';
const TeamReview = React.lazy(() => import('./TeamReview'));
type TopSectionTab = 'review' | 'workspace' | 'portfolio' | 'career_path';

export const DeveloperCareerView: React.FC = () => {
  const {
    currentUser,
    language,
    saveCodeSnippet,
    awardCustomXp,
    togglePro,
    setIsSubModalOpen,
  } = useApp();
  const isEn = language === 'en';

  const [localPortfolioRaw, setLocalPortfolioRaw] = useState<string | null>(() => {
    try {
      return localStorage.getItem(CAREER_LOCAL_STORAGE_KEY);
    } catch {
      return null;
    }
  });

  const portfolioEntries = useMemo(
    () => extractCareerPortfolioFromUser(currentUser, localPortfolioRaw),
    [currentUser.savedCode, currentUser.claimedRewards, localPortfolioRaw]
  );

  const completedMissionIds = useMemo(
    () => portfolioEntries.map((entry) => entry.missionId),
    [portfolioEntries]
  );

  const progression = useMemo(
    () => computeCareerProgression(completedMissionIds),
    [completedMissionIds]
  );

  const userEntitlement = useMemo(
    () => getUserCareerEntitlement(currentUser),
    [currentUser.isPro, currentUser.proPlan, currentUser.role]
  );

  const [selectedMissionId, setSelectedMissionId] = useState<string>(CAREER_MISSIONS[0].id);
  const [topSection, setTopSection] = useState<TopSectionTab>('workspace');
  const [mobileTab, setMobileTab] = useState<MobileWorkspaceTab>('brief');
  const [activeFileTab, setActiveFileTab] = useState<FileTab>('js');
  const [desktopRightPane, setDesktopRightPane] = useState<'split' | 'preview' | 'tests'>('split');

  const activeMission: CareerMission = useMemo(
    () => CAREER_MISSIONS.find((m) => m.id === selectedMissionId) || CAREER_MISSIONS[0],
    [selectedMissionId]
  );

  const activeExercise = useMemo(
    () => getCareerMissionExercise(activeMission, language),
    [activeMission, language]
  );

  const missionAccess = useMemo(
    () => canAccessCareerMission(currentUser, activeMission),
    [currentUser, activeMission]
  );

  const isActiveMissionCompleted = completedMissionIds.includes(activeMission.id);

  const [code, setCode] = useState<{ html: string; css: string; js: string }>(() => {
    const saved = currentUser.savedCode?.[activeExercise.id];
    return {
      html: saved?.html ?? activeExercise.starterCode.html,
      css: saved?.css ?? activeExercise.starterCode.css,
      js: saved?.js ?? activeExercise.starterCode.js,
    };
  });

  const [unlockedHintsCount, setUnlockedHintsCount] = useState<number>(0);
  const [validationResult, setValidationResult] = useState<ValidationSummary | null>(null);
  const [isRunningTests, setIsRunningTests] = useState<boolean>(false);
  const [copiedPortfolioMd, setCopiedPortfolioMd] = useState<boolean>(false);
  const [selectedPortfolioEntryId, setSelectedPortfolioEntryId] = useState<string | null>(null);

  const iframeDesktopRef = useRef<HTMLIFrameElement>(null);
  const iframeMobileRef = useRef<HTMLIFrameElement>(null);
  const preRef = useRef<HTMLPreElement>(null);

  // Sync editor state when switching missions
  useEffect(() => {
    const saved = currentUser.savedCode?.[activeExercise.id];
    const portfolioMatch = portfolioEntries.find((e) => e.missionId === activeMission.id);
    const nextCode = {
      html: saved?.html ?? portfolioMatch?.solutionCode.html ?? activeExercise.starterCode.html,
      css: saved?.css ?? portfolioMatch?.solutionCode.css ?? activeExercise.starterCode.css,
      js: saved?.js ?? portfolioMatch?.solutionCode.js ?? activeExercise.starterCode.js,
    };
    setCode(nextCode);
    setActiveFileTab(activeMission.primaryFile);
    setUnlockedHintsCount(0);
    setValidationResult(null);
  }, [activeMission.id, activeExercise.id]);

  // Update sandboxed preview iframes whenever code changes
  useEffect(() => {
    const docHtml = generateSandboxDocument(code.html, code.css, code.js, language, 'web');
    if (iframeDesktopRef.current) {
      iframeDesktopRef.current.srcdoc = docHtml;
    }
    if (iframeMobileRef.current) {
      iframeMobileRef.current.srcdoc = docHtml;
    }
  }, [code.html, code.css, code.js, language, mobileTab, topSection]);

  const handleCodeInput = (file: FileTab, nextValue: string) => {
    setCode((prev) => ({
      ...prev,
      [file]: nextValue,
    }));
  };

  const handleEditorScroll = (e: React.UIEvent<HTMLTextAreaElement>) => {
    const { scrollTop, scrollLeft } = e.currentTarget;
    if (preRef.current) {
      preRef.current.scrollTop = scrollTop;
      preRef.current.scrollLeft = scrollLeft;
    }
  };

  const handleResetToStarter = () => {
    soundManager.playClick();
    const starter = {
      html: activeExercise.starterCode.html,
      css: activeExercise.starterCode.css,
      js: activeExercise.starterCode.js,
    };
    setCode(starter);
    setValidationResult(null);
  };

  const handleRevealNextHint = () => {
    const totalHints = (isEn ? activeMission.hintsEn : activeMission.hintsPl).length;
    if (unlockedHintsCount < totalHints) {
      soundManager.playClick();
      setUnlockedHintsCount((prev) => prev + 1);
    }
  };

  const handleRunAutomatedTests = async () => {
    if (!missionAccess.allowed) return;
    setIsRunningTests(true);
    soundManager.playClick();

    try {
      const result = await validateExerciseCodeAsync(activeExercise, code, language);
      setValidationResult(result);
      saveCodeSnippet(activeExercise.id, code);

      if (result.allPassed) {
        const newEntry = buildPortfolioEntryFromValidation(activeMission, code, result);
        if (newEntry) {
          const mergedMap = new Map<string, CareerPortfolioEntry>();
          for (const existing of portfolioEntries) {
            mergedMap.set(existing.missionId, existing);
          }
          mergedMap.set(newEntry.missionId, newEntry);
          const mergedList = Array.from(mergedMap.values());
          const nextProgression = computeCareerProgression(mergedList.map((e) => e.missionId));

          const serializedForCloud = serializePortfolioForSavedCode(
            mergedList,
            nextProgression.currentRank.id
          );
          saveCodeSnippet(CAREER_PORTFOLIO_SAVED_CODE_KEY, serializedForCloud);

          try {
            localStorage.setItem(CAREER_LOCAL_STORAGE_KEY, JSON.stringify(mergedList));
            setLocalPortfolioRaw(JSON.stringify(mergedList));
          } catch {
            // Ignore localStorage quota error
          }

          const rewardId = getCareerRewardId(activeMission.id);
          awardCustomXp(
            activeMission.xpReward,
            isEn
              ? `${activeMission.code} deployed to production`
              : `${activeMission.code} wdrożone na produkcję`,
            rewardId,
            {
              missionId: activeMission.id,
              passedCount: result.passedCount,
              totalCount: result.totalCount,
              code,
            }
          );
        }
      }
    } finally {
      setIsRunningTests(false);
    }
  };

  const handleCopyPortfolioMarkdown = async () => {
    const md = generateCareerPortfolioMarkdown(
      currentUser.name || 'Developer',
      progression,
      portfolioEntries,
      language
    );
    try {
      await navigator.clipboard?.writeText(md);
    } catch {
      // Fallback ignored
    }
    setCopiedPortfolioMd(true);
    setTimeout(() => setCopiedPortfolioMd(false), 2000);
  };

  const currentFileContent = code[activeFileTab];
  const highlightedHtml = useMemo(() => {
    const lang = activeFileTab === 'html' ? 'html' : activeFileTab === 'css' ? 'css' : 'javascript';
    return highlightCode(currentFileContent, lang);
  }, [currentFileContent, activeFileTab]);

  const hintsList = isEn ? activeMission.hintsEn : activeMission.hintsPl;
  const acceptanceList = isEn ? activeMission.acceptanceCriteriaEn : activeMission.acceptanceCriteriaPl;

  const renderBriefPanel = () => (
    <div className="space-y-5 text-sm text-slate-200">
      {/* Client Message Header & Body */}
      <section className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-semibold text-slate-200">{activeMission.clientMessage.clientName}</span>
            <span aria-hidden="true">·</span>
            <span>{activeMission.clientMessage.clientRole}</span>
            <span aria-hidden="true">·</span>
            <span className="text-slate-300">{activeMission.clientMessage.companyName}</span>
          </div>
          <div className="font-mono text-[11px] text-slate-400 tabular-nums">
            <span>#{activeMission.clientMessage.ticketId}</span>
            <span aria-hidden="true"> · </span>
            <span
              className={
                activeMission.clientMessage.priority.startsWith('P1')
                  ? 'text-amber-400 font-semibold'
                  : 'text-slate-300'
              }
            >
              {activeMission.clientMessage.priority}
            </span>
          </div>
        </div>

        <h3 className="text-base font-semibold text-white">
          {isEn ? activeMission.clientMessage.subjectEn : activeMission.clientMessage.subjectPl}
        </h3>

        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
          {isEn ? activeMission.clientMessage.messageEn : activeMission.clientMessage.messagePl}
        </p>
      </section>

      {/* Problem Description & Acceptance Criteria */}
      <section className="rounded-xl border border-slate-800 bg-slate-900/50 p-4 space-y-3">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span className="font-semibold text-slate-200">
            {isEn ? 'Technical Specification' : 'Specyfikacja techniczna'}
          </span>
          <span className="font-mono tabular-nums">+{activeMission.xpReward} XP</span>
        </div>

        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
          {isEn ? activeMission.problemDescriptionEn : activeMission.problemDescriptionPl}
        </p>

        <div className="pt-2 border-t border-slate-800/80 space-y-2">
          <div className="text-xs font-semibold text-slate-300">
            {isEn ? 'Acceptance Criteria' : 'Kryteria akceptacji'}
          </div>
          <ol className="list-decimal pl-4 space-y-1.5 text-xs text-slate-300">
            {acceptanceList.map((item, idx) => (
              <li key={idx} className="leading-relaxed">
                {item}
              </li>
            ))}
          </ol>
        </div>

        <div className="pt-2 border-t border-slate-800/80 flex flex-wrap items-center gap-1.5 text-xs text-slate-400">
          <span className="text-slate-300 font-medium">{isEn ? 'Skills:' : 'Umiejętności:'}</span>
          {activeMission.skills.map((skill, idx) => (
            <React.Fragment key={skill}>
              {idx > 0 && <span aria-hidden="true">·</span>}
              <span>{skill}</span>
            </React.Fragment>
          ))}
        </div>
      </section>

      {/* Progressive Hints */}
      <section className="rounded-xl border border-slate-800 bg-slate-900/50 p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
            <Lightbulb className="h-4 w-4 text-amber-400 shrink-0" />
            <span>
              {isEn ? 'Progressive Engineering Hints' : 'Stopniowane podpowiedzi techniczne'} (
              <span className="font-mono tabular-nums">
                {unlockedHintsCount}/{hintsList.length}
              </span>
              )
            </span>
          </div>

          {unlockedHintsCount < hintsList.length && (
            <button
              type="button"
              onClick={handleRevealNextHint}
              className="min-h-9 px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isEn
                ? `Unlock Hint ${unlockedHintsCount + 1}`
                : `Odblokuj podpowiedź ${unlockedHintsCount + 1}`}
            </button>
          )}
        </div>

        {unlockedHintsCount === 0 ? (
          <p className="text-xs text-slate-400">
            {isEn
              ? 'Try diagnosing the issue directly in the code first. Unlock hints step by step if you get stuck.'
              : 'Spróbuj najpierw samodzielnie zdiagnozować problem w kodzie. Odblokowuj kolejne podpowiedzi tylko w razie potrzeby.'}
          </p>
        ) : (
          <div className="space-y-2">
            {hintsList.slice(0, unlockedHintsCount).map((hint, idx) => (
              <div
                key={idx}
                className="rounded-lg border border-slate-800 bg-slate-950/80 p-3 text-xs text-slate-200 leading-relaxed"
              >
                {hint}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );

  const renderEditorPanel = () => (
    <div className="flex flex-col h-full rounded-xl border border-slate-800 bg-slate-950 overflow-hidden">
      {/* Editor File Tabs + Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-slate-900/80 px-3 py-2">
        <div className="flex items-center gap-1">
          {(
            [
              { id: 'html', label: 'index.html' },
              { id: 'css', label: 'styles.css' },
              { id: 'js', label: 'app.js' },
            ] as { id: FileTab; label: string }[]
          ).map((tab) => {
            const isActive = activeFileTab === tab.id;
            const isPrimary = activeMission.primaryFile === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveFileTab(tab.id)}
                className={`min-h-9 px-3 py-1.5 rounded-lg text-xs font-mono transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-slate-800 text-white font-semibold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <span>{tab.label}</span>
                {isPrimary && (
                  <span className="ml-1.5 text-[10px] font-sans text-sky-400">
                    {isEn ? 'target' : 'cel'}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleResetToStarter}
            title={isEn ? 'Reset to initial ticket code' : 'Przywróć kod początkowy zlecenia'}
            className="min-h-9 px-2.5 py-1.5 rounded-lg border border-slate-800 bg-slate-900 hover:bg-slate-800 text-xs text-slate-300 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{isEn ? 'Reset' : 'Resetuj'}</span>
          </button>

          <button
            type="button"
            disabled={isRunningTests}
            onClick={() => {
              void handleRunAutomatedTests();
            }}
            className="min-h-9 px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-xs font-semibold text-white inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Play className="h-3.5 w-3.5 fill-white" />
            <span>
              {isRunningTests
                ? isEn
                  ? 'Running Tests...'
                  : 'Uruchamianie testów...'
                : isEn
                ? 'Run Automated Tests'
                : 'Uruchom testy'}
            </span>
          </button>
        </div>
      </div>

      {/* Code Area with Line Numbers & Syntax Highlighting */}
      <div className="relative flex-1 flex min-h-[340px] bg-slate-950 overflow-hidden">
        <div
          aria-hidden="true"
          className="select-none py-3 px-2.5 text-right text-slate-600 bg-slate-950 border-r border-slate-800/80 w-11 font-mono text-xs leading-relaxed shrink-0 tabular-nums"
        >
          {currentFileContent.split('\n').map((_, idx) => (
            <div key={idx}>{idx + 1}</div>
          ))}
        </div>

        <div className="relative flex-1 min-w-0">
          <pre
            ref={preRef}
            aria-hidden="true"
            className="code-editor-font pointer-events-none absolute inset-0 z-0 m-0 p-3 overflow-hidden whitespace-pre border-0 bg-transparent text-slate-200 select-none text-xs sm:text-sm leading-relaxed"
          >
            <code
              dangerouslySetInnerHTML={{
                __html: highlightedHtml + (currentFileContent.endsWith('\n') ? ' ' : ''),
              }}
            />
          </pre>

          <textarea
            aria-label={
              isEn
                ? `Code editor for ${activeFileTab}`
                : `Edytor kodu dla pliku ${activeFileTab}`
            }
            value={currentFileContent}
            onChange={(e) => handleCodeInput(activeFileTab, e.target.value)}
            onScroll={handleEditorScroll}
            spellCheck={false}
            autoCapitalize="off"
            autoComplete="off"
            className="code-editor-font code-editor-textarea relative z-10 w-full h-full min-h-[340px] resize-none bg-transparent p-3 whitespace-pre text-transparent caret-white focus:outline-none overflow-auto border-0 text-xs sm:text-sm leading-relaxed"
          />
        </div>
      </div>

      {/* Status Footer */}
      <div className="border-t border-slate-800/80 bg-slate-950 px-3 py-1.5 flex items-center justify-between text-[11px] font-mono text-slate-400 tabular-nums">
        <span>
          {activeFileTab === 'html'
            ? 'HTML5'
            : activeFileTab === 'css'
            ? 'CSS3'
            : 'JavaScript (ES2024)'}{' '}
          · CSP Isolated Sandbox
        </span>
        <span>
          {currentFileContent.split('\n').length} {isEn ? 'lines' : 'linii'}
        </span>
      </div>
    </div>
  );

  const renderTestsAndReviewPanel = () => {
    const activeRules = activeExercise.rules;
    const results = validationResult?.results;
    const allPassed = Boolean(validationResult?.allPassed) || isActiveMissionCompleted;

    return (
      <div className="space-y-4">
        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 className="text-sm font-semibold text-white">
                {isEn ? 'Automated Test Suite' : 'Automatyczne testy weryfikacyjne'}
              </h4>
              <p className="text-xs text-slate-400">
                {isEn
                  ? 'Executed in an isolated null-origin sandbox against your live code.'
                  : 'Wykonywane w izolowanej piaskownicy bezpośrednio na Twoim kodzie.'}
              </p>
            </div>

            <div className="flex items-center gap-2">
              {validationResult && (
                <span
                  className={`font-mono text-xs font-semibold tabular-nums ${
                    validationResult.allPassed ? 'text-emerald-400' : 'text-amber-400'
                  }`}
                >
                  {validationResult.passedCount}/{validationResult.totalCount} PASS
                </span>
              )}
              <button
                type="button"
                disabled={isRunningTests}
                onClick={() => {
                  void handleRunAutomatedTests();
                }}
                className="min-h-9 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {isRunningTests
                  ? isEn
                    ? 'Testing...'
                    : 'Testowanie...'
                  : isEn
                  ? 'Run Tests'
                  : 'Uruchom testy'}
              </button>
            </div>
          </div>

          <div className="space-y-2">
            {activeRules.map((rule, idx) => {
              const matched = results?.find((r) => r.id === rule.id);
              const passed = matched ? matched.passed : isActiveMissionCompleted;
              const evaluated = Boolean(matched) || isActiveMissionCompleted;

              return (
                <div
                  key={rule.id}
                  className={`flex items-start justify-between gap-3 rounded-lg border p-3 text-xs ${
                    evaluated && passed
                      ? 'border-emerald-500/35 bg-emerald-950/20 text-emerald-100'
                      : evaluated && !passed
                      ? 'border-rose-500/35 bg-rose-950/20 text-rose-200'
                      : 'border-slate-800 bg-slate-950/60 text-slate-300'
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    {evaluated ? (
                      passed ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                      ) : (
                        <XCircle className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" />
                      )
                    ) : (
                      <span className="font-mono text-slate-500 tabular-nums shrink-0">
                        0{idx + 1}.
                      </span>
                    )}
                    <span className="leading-relaxed">{rule.description}</span>
                  </div>
                  <span className="font-mono text-[11px] uppercase shrink-0 tabular-nums">
                    {evaluated ? (passed ? 'PASS' : 'FAIL') : isEn ? 'PENDING' : 'OCZEKUJE'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Solution Summary & Senior Code Review (Unlocked when all tests pass) */}
        {allPassed && (
          <section
            data-testid="career-code-review-card"
            className="rounded-xl border border-emerald-500/35 bg-slate-900/90 p-4 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-emerald-300">
              <span className="font-semibold">
                {isEn
                  ? 'Senior Engineering Code Review · Approved for Production'
                  : 'Code Review Senior Developera · Zatwierdzono do wdrożenia'}
              </span>
              <span className="text-slate-400">
                {activeMission.codeReview.reviewerName} · {activeMission.codeReview.reviewerRole}
              </span>
            </div>

            <p className="text-xs sm:text-sm text-slate-100 font-medium leading-relaxed">
              {isEn ? activeMission.codeReview.summaryEn : activeMission.codeReview.summaryPl}
            </p>

            <div className="rounded-lg border border-slate-800 bg-slate-950/80 p-3 space-y-1 text-xs">
              <div className="font-semibold text-slate-300">
                {isEn ? 'Root Cause Analysis' : 'Analiza przyczyny źródłowej (Root Cause)'}
              </div>
              <p className="text-slate-300 leading-relaxed">
                {isEn ? activeMission.codeReview.rootCauseEn : activeMission.codeReview.rootCausePl}
              </p>
            </div>

            <div className="space-y-1.5 text-xs">
              <div className="font-semibold text-slate-300">
                {isEn ? 'Production Takeaways' : 'Wnioski inżynierskie do pracy komercyjnej'}
              </div>
              <ul className="list-disc pl-4 space-y-1 text-slate-300">
                {(isEn
                  ? activeMission.codeReview.productionTakeawaysEn
                  : activeMission.codeReview.productionTakeawaysPl
                ).map((takeaway, i) => (
                  <li key={i} className="leading-relaxed">
                    {takeaway}
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}
      </div>
    );
  };

  const renderPremiumGate = () => (
    <div
      data-testid="career-premium-gate"
      className="rounded-xl border border-slate-800 bg-slate-900/90 p-6 max-w-2xl mx-auto my-6 space-y-5"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-1">
          <div className="text-xs font-medium text-amber-400">
            {activeMission.code} · {isEn ? 'Premium Career Track' : 'Ścieżka Kariery Premium'}
          </div>
          <h3 className="text-lg font-bold text-white">
            {isEn ? activeMission.titleEn : activeMission.titlePl}
          </h3>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            {isEn ? missionAccess.reasonEn : missionAccess.reasonPl}
          </p>
        </div>
        <Lock className="h-5 w-5 text-amber-400 shrink-0 mt-1" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
        <div className="rounded-lg border border-slate-800 bg-slate-950/70 p-3.5 space-y-1">
          <div className="font-semibold text-slate-200">Free</div>
          <div className="font-mono text-sm font-bold text-white tabular-nums">0 PLN</div>
          <p className="text-slate-400">
            {isEn
              ? 'Mission 001 (Fix the Bug) + Intern to Junior promotion.'
              : 'Mission 001 (Fix the Bug) + awans na Junior Developera.'}
          </p>
        </div>

        <div className="rounded-lg border border-sky-500/40 bg-slate-950 p-3.5 space-y-1">
          <div className="font-semibold text-sky-300">Premium</div>
          <div className="font-mono text-sm font-bold text-white tabular-nums">PRO Plan</div>
          <p className="text-slate-300">
            {isEn
              ? 'Unlocks Mission 002, Mission 003, and Junior Developer II promotion.'
              : 'Odblokowuje Mission 002, Mission 003 oraz awans na Junior Developera II.'}
          </p>
        </div>

        <div className="rounded-lg border border-slate-800 bg-slate-950/70 p-3.5 space-y-1">
          <div className="font-semibold text-emerald-300">Lifetime</div>
          <div className="font-mono text-sm font-bold text-white tabular-nums">One-Time</div>
          <p className="text-slate-400">
            {isEn
              ? 'Permanent access to all future software house client sprints.'
              : 'Wieczysty dostęp do wszystkich przyszłych zleceń software house.'}
          </p>
        </div>
      </div>

      <div className="rounded-lg border border-slate-800 bg-slate-950/90 p-3.5 text-xs text-slate-300 flex items-center justify-between gap-3 flex-wrap">
        <span>
          {isEn
            ? `Live billing status: ${PAYMENTS_LIVE_CHARGES_ENABLED ? 'Active' : 'Disabled pending approval (Sandbox Mode)'}.`
            : `Status płatności produkcyjnych: ${PAYMENTS_LIVE_CHARGES_ENABLED ? 'Aktywne' : 'Nieaktywne do czasu zatwierdzenia (Tryb Piaskownicy)'}.`}
        </span>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setIsSubModalOpen(true)}
            className="min-h-9 px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 transition-colors cursor-pointer"
          >
            {isEn ? 'Plan Details' : 'Szczegóły planów'}
          </button>

          <button
            type="button"
            onClick={() => {
              soundManager.playClick();
              togglePro(true, 'yearly');
            }}
            className="min-h-9 px-3.5 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-xs font-semibold text-white transition-colors cursor-pointer"
          >
            {isEn
              ? 'Activate Sandbox Premium (No Charge)'
              : 'Aktywuj Premium w trybie testowym (0 zł)'}
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="mx-auto max-w-[1440px] px-3 sm:px-6 py-5 space-y-5">
      {/* Top Workspace Header */}
      <header className="rounded-xl border border-slate-800 bg-slate-900/90 p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
            <span className="font-semibold text-slate-200">FSDA Developer Career Simulator 1.0</span>
            <span aria-hidden="true">·</span>
            <span>{CAREER_SIMULATOR_MOTTO}</span>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              {isEn ? progression.currentRank.titleEn : progression.currentRank.titlePl}
            </h1>
            <span className="text-xs text-slate-400 font-mono tabular-nums">
              {isEn ? 'Completed tickets:' : 'Zaliczone zlecenia:'} {completedMissionIds.length}/
              {CAREER_MISSIONS.length} · { isEn ? 'Tier:' : 'Pakiet:' }{' '}
              {userEntitlement.toUpperCase()}
            </span>
          </div>
        </div>

        {/* Navigation Switcher: Workspace / Portfolio / Career Path */}
        <div className="flex flex-wrap items-center gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800 self-start lg:self-center">
          <button
            type="button"
            onClick={() => setTopSection('workspace')}
            className={`min-h-9 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              topSection === 'workspace'
                ? 'bg-slate-800 text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {isEn ? 'Client Missions' : 'Zlecenia klientów'}
          </button>
          <button type="button" onClick={() => setTopSection('review')} aria-pressed={topSection==='review'}
            className={`min-h-9 px-3 py-1.5 rounded-lg text-xs font-semibold ${topSection==='review'?'bg-slate-800 text-white':'text-slate-400 hover:text-slate-200'}`}>
            Code Review
          </button>
          <button
            type="button"
            onClick={() => setTopSection('portfolio')}
            className={`min-h-9 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              topSection === 'portfolio'
                ? 'bg-slate-800 text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {isEn ? 'Developer Portfolio' : 'Portfolio Developera'} (
            <span className="font-mono tabular-nums">{portfolioEntries.length}</span>)
          </button>
          <button
            type="button"
            onClick={() => setTopSection('career_path')}
            className={`min-h-9 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              topSection === 'career_path'
                ? 'bg-slate-800 text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {isEn ? 'Career Levels (3)' : 'Poziomy kariery (3)'}
          </button>
        </div>
      </header>
      {topSection === 'review' && (
        <React.Suspense fallback={<p>…</p>}>
          <TeamReview key={currentUser.id} en={isEn} uid={currentUser.id} />
        </React.Suspense>
      )}

      {/* =====================================================================
          SECTION 1: CLIENT MISSIONS WORKSPACE
      ===================================================================== */}
      {topSection === 'workspace' && (
        <div className="space-y-4">
          {/* Mission Selector Strip */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {CAREER_MISSIONS.map((mission) => {
              const isSelected = mission.id === activeMission.id;
              const isDone = completedMissionIds.includes(mission.id);
              const access = canAccessCareerMission(currentUser, mission);

              return (
                <button
                  key={mission.id}
                  type="button"
                  onClick={() => {
                    soundManager.playClick();
                    setSelectedMissionId(mission.id);
                  }}
                  className={`text-left rounded-xl border p-3.5 transition-colors cursor-pointer flex flex-col justify-between gap-2 ${
                    isSelected
                      ? 'border-sky-500/60 bg-slate-900 text-white'
                      : 'border-slate-800 bg-slate-900/50 hover:bg-slate-900 text-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-400 font-mono tabular-nums">
                    <span>
                      {mission.code} · #{mission.clientMessage.ticketId}
                    </span>
                    <span className="flex items-center gap-1.5">
                      {!access.allowed && <Lock className="h-3.5 w-3.5 text-amber-400" />}
                      {isDone && <CheckCircle2 className="h-4 w-4 text-emerald-400" />}
                      <span>
                        {mission.accessTier === 'free'
                          ? 'FREE'
                          : mission.accessTier.toUpperCase()}
                      </span>
                    </span>
                  </div>

                  <div className="font-semibold text-sm text-white truncate">
                    {isEn ? mission.titleEn : mission.titlePl}
                  </div>

                  <div className="flex items-center justify-between text-xs text-slate-400 font-mono tabular-nums">
                    <span>{mission.clientMessage.companyName}</span>
                    <span>+{mission.xpReward} XP</span>
                  </div>
                </button>
              );
            })}
          </div>

          {!missionAccess.allowed ? (
            renderPremiumGate()
          ) : (
            <>
              {/* MOBILE 4-TAB BAR: Brief | Code | Preview | Tests */}
              <div
                role="tablist"
                aria-label={isEn ? 'Mobile workspace tabs' : 'Zakładki robocze na telefonie'}
                className="grid grid-cols-4 gap-1 rounded-xl border border-slate-800 bg-slate-900 p-1 lg:hidden"
              >
                {(
                  [
                    { id: 'brief', label: 'Brief' },
                    { id: 'code', label: 'Code' },
                    { id: 'preview', label: 'Preview' },
                    { id: 'tests', label: 'Tests' },
                  ] as { id: MobileWorkspaceTab; label: string }[]
                ).map((tab) => {
                  const active = mobileTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setMobileTab(tab.id)}
                      className={`min-h-11 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-slate-800 text-white'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {/* MOBILE TAB CONTENT (< lg) */}
              <div className="lg:hidden">
                {mobileTab === 'brief' && renderBriefPanel()}
                {mobileTab === 'code' && renderEditorPanel()}
                {mobileTab === 'preview' && (
                  <div className="rounded-xl border border-slate-800 bg-slate-950 overflow-hidden">
                    <div className="border-b border-slate-800 bg-slate-900/80 px-3 py-2 flex items-center justify-between text-xs text-slate-300">
                      <span className="font-semibold">
                        {isEn ? 'Live Application Preview' : 'Podgląd aplikacji na żywo'}
                      </span>
                      <span className="font-mono text-[11px] text-slate-400">
                        {activeMission.clientMessage.companyName}
                      </span>
                    </div>
                    <iframe
                      ref={iframeMobileRef}
                      title={isEn ? 'Mobile Live Preview' : 'Mobilny podgląd na żywo'}
                      sandbox="allow-scripts"
                      className="w-full h-[380px] bg-slate-950 border-0"
                    />
                  </div>
                )}
                {mobileTab === 'tests' && renderTestsAndReviewPanel()}
              </div>

              {/* DESKTOP MULTI-PANE WORKSPACE (>= lg) */}
              <div className="hidden lg:grid lg:grid-cols-12 gap-5 items-start">
                {/* Left Column (4 cols): Client Brief, Spec & Progressive Hints */}
                <div className="lg:col-span-4">{renderBriefPanel()}</div>

                {/* Center & Right Column (8 cols): Simultaneous Editor + Preview & Tests */}
                <div className="lg:col-span-8 space-y-4">
                  <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 items-stretch">
                    {/* Code Editor Pane */}
                    <div className="flex flex-col">{renderEditorPanel()}</div>

                    {/* Live Preview Pane */}
                    <div className="flex flex-col rounded-xl border border-slate-800 bg-slate-950 overflow-hidden">
                      <div className="border-b border-slate-800 bg-slate-900/80 px-3 py-2 flex items-center justify-between text-xs text-slate-300 min-h-[53px]">
                        <div className="flex items-center gap-2">
                          <Eye className="h-3.5 w-3.5 text-sky-400" />
                          <span className="font-semibold">
                            {isEn ? 'Live Result Preview' : 'Podgląd rezultatu na żywo'}
                          </span>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() =>
                              setDesktopRightPane((p) => (p === 'split' ? 'preview' : 'split'))
                            }
                            className="px-2 py-1 rounded text-[11px] text-slate-400 hover:text-white cursor-pointer"
                          >
                            {desktopRightPane === 'split'
                              ? isEn
                                ? 'Focus Preview'
                                : 'Tylko podgląd'
                              : isEn
                              ? 'Split View'
                              : 'Widok łączony'}
                          </button>
                        </div>
                      </div>
                      <iframe
                        ref={iframeDesktopRef}
                        title={isEn ? 'Desktop Live Preview' : 'Podgląd rezultatu na żywo'}
                        sandbox="allow-scripts"
                        className="w-full flex-1 min-h-[340px] bg-slate-950 border-0"
                      />
                    </div>
                  </div>

                  {/* Automated Test Runner & Senior Code Review below Editor/Preview */}
                  {renderTestsAndReviewPanel()}
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* =====================================================================
          SECTION 2: AUTOMATIC DEVELOPER PORTFOLIO
      ===================================================================== */}
      {topSection === 'portfolio' && (
        <div className="space-y-4">
          <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h2 className="text-lg font-bold text-white">
                {isEn ? 'Verified Developer Career Portfolio' : 'Zweryfikowane Portfolio Zleceń'}
              </h2>
              <p className="text-xs sm:text-sm text-slate-400">
                {isEn
                  ? 'Every completed client ticket automatically records your verified code, engineering skills, and automated test results.'
                  : 'Każde ukończone zlecenie automatycznie zapisuje Twoje rozwiązanie, zdobyte umiejętności oraz wyniki testów automatycznych.'}
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                void handleCopyPortfolioMarkdown();
              }}
              className="min-h-10 px-4 py-2 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white inline-flex items-center gap-2 self-start sm:self-center whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copiedPortfolioMd ? (
                <Check className="h-4 w-4 text-emerald-400" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
              <span>
                {copiedPortfolioMd
                  ? isEn
                    ? 'Copied Markdown'
                    : 'Skopiowano Markdown'
                  : isEn
                  ? 'Export Portfolio (.md)'
                  : 'Eksportuj Portfolio (.md)'}
              </span>
            </button>
          </div>

          {portfolioEntries.length === 0 ? (
            <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-8 text-center space-y-3">
              <FolderGit2 className="h-8 w-8 text-slate-500 mx-auto" />
              <div className="text-sm font-semibold text-white">
                {isEn
                  ? 'No completed client missions in your portfolio yet'
                  : 'Brak ukończonych zleceń w portfolio'}
              </div>
              <p className="text-xs text-slate-400 max-w-md mx-auto">
                {isEn
                  ? 'Open Mission 001 — Fix the Bug, pass all 4 automated sandbox tests, and your solution will appear here automatically.'
                  : 'Otwórz Mission 001 — Fix the Bug, zalicz 4 testy automatyczne w piaskownicy, a Twoje rozwiązanie pojawi się tutaj automatycznie.'}
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedMissionId('mission-001');
                  setTopSection('workspace');
                }}
                className="min-h-10 px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-xs font-semibold text-white transition-colors cursor-pointer"
              >
                {isEn ? 'Start Mission 001' : 'Rozpocznij Mission 001'}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {portfolioEntries.map((entry) => {
                const isExpanded = selectedPortfolioEntryId === entry.missionId;
                const mission = CAREER_MISSIONS.find((m) => m.id === entry.missionId);
                const codeToShow =
                  mission?.primaryFile === 'css'
                    ? entry.solutionCode.css
                    : entry.solutionCode.js;

                return (
                  <article
                    key={entry.missionId}
                    className="rounded-xl border border-slate-800 bg-slate-900/75 p-4 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-xs text-slate-400 font-mono tabular-nums">
                          {entry.missionCode} · {entry.clientCompany} · #{entry.ticketId}
                        </div>
                        <h3 className="text-base font-semibold text-white mt-0.5">
                          {isEn ? entry.titleEn : entry.titlePl}
                        </h3>
                      </div>
                      <span className="font-mono text-xs font-semibold text-emerald-400 tabular-nums shrink-0">
                        {entry.passedCount}/{entry.totalCount} PASS
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-300">
                      {entry.skills.map((skill, idx) => (
                        <React.Fragment key={skill}>
                          {idx > 0 && <span aria-hidden="true">·</span>}
                          <span>{skill}</span>
                        </React.Fragment>
                      ))}
                    </div>

                    <div className="space-y-1 pt-2 border-t border-slate-800/80 text-xs text-slate-300">
                      {entry.testResults.map((tr) => (
                        <div key={tr.id} className="flex items-center gap-2">
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                          <span className="truncate">{tr.description}</span>
                        </div>
                      ))}
                    </div>

                    <div className="pt-2 flex items-center justify-between">
                      <span className="text-[11px] font-mono text-slate-400 tabular-nums">
                        +{entry.xpEarned} XP
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedPortfolioEntryId(isExpanded ? null : entry.missionId)
                        }
                        className="text-xs font-semibold text-sky-400 hover:text-sky-300 inline-flex items-center gap-1 cursor-pointer"
                      >
                        <FileCode className="h-3.5 w-3.5" />
                        <span>
                          {isExpanded
                            ? isEn
                              ? 'Hide Solution Code'
                              : 'Ukryj kod rozwiązania'
                            : isEn
                            ? 'Inspect Solution Code'
                            : 'Zobacz kod rozwiązania'}
                        </span>
                      </button>
                    </div>

                    {isExpanded && (
                      <pre className="rounded-lg border border-slate-800 bg-slate-950 p-3 text-xs font-mono text-slate-200 overflow-x-auto max-h-64">
                        <code>{codeToShow}</code>
                      </pre>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* =====================================================================
          SECTION 3: CAREER LEVELS & PROMOTION REQUIREMENTS
      ===================================================================== */}
      {topSection === 'career_path' && (
        <div className="space-y-4">
          <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-5 space-y-1">
            <h2 className="text-lg font-bold text-white">
              {isEn ? 'Software House Career Progression' : 'Ścieżka Awansu w Software House'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-400">
              {isEn
                ? 'Promotions require passing the automated test suites of specific client missions—not merely farming XP.'
                : 'Awans na wyższe stanowisko wymaga zaliczenia odpowiednich zleceń produkcyjnych i ich testów automatycznych, a nie jedynie zdobywania punktów XP.'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {CAREER_RANKS.map((rank) => {
              const isCurrent = progression.currentRank.id === rank.id;
              const isUnlocked =
                rank.requiredMissionIds.every((id) => completedMissionIds.includes(id));

              return (
                <div
                  key={rank.id}
                  className={`rounded-xl border p-4 space-y-3 ${
                    isCurrent
                      ? 'border-sky-500/60 bg-slate-900'
                      : 'border-slate-800 bg-slate-900/50'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-mono text-slate-400 tabular-nums">
                    <span>LEVEL 0{rank.order}</span>
                    <span className={isUnlocked ? 'text-emerald-400 font-semibold' : 'text-slate-500'}>
                      {isCurrent
                        ? isEn
                          ? 'CURRENT ROLE'
                          : 'AKTUALNA ROLA'
                        : isUnlocked
                        ? isEn
                          ? 'ACHIEVED'
                          : 'ZALICZONO'
                        : isEn
                        ? 'LOCKED'
                        : 'ZABLOKOWANY'}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-white">
                    {isEn ? rank.titleEn : rank.titlePl}
                  </h3>

                  <p className="text-xs text-slate-300 leading-relaxed">
                    {isEn ? rank.descriptionEn : rank.descriptionPl}
                  </p>

                  <div className="pt-2 border-t border-slate-800 space-y-1.5 text-xs">
                    <div className="font-semibold text-slate-300">
                      {isEn ? 'Required Client Missions:' : 'Wymagane zlecenia:'}
                    </div>
                    {rank.requiredMissionIds.length === 0 ? (
                      <div className="text-slate-400">
                        {isEn ? 'Entry level — active on day one.' : 'Poziom startowy — dostępny od razu.'}
                      </div>
                    ) : (
                      rank.requiredMissionIds.map((reqId) => {
                        const m = CAREER_MISSIONS.find((item) => item.id === reqId);
                        const done = completedMissionIds.includes(reqId);
                        return (
                          <div key={reqId} className="flex items-center justify-between text-slate-300">
                            <span>{m ? `${m.code} (${m.clientMessage.companyName})` : reqId}</span>
                            <span className="font-mono text-[11px] tabular-nums">
                              {done ? (
                                <span className="text-emerald-400">PASS</span>
                              ) : (
                                <span className="text-slate-500">REQUIRED</span>
                              )}
                            </span>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
