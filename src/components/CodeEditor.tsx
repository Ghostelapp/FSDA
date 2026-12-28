import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { ExerciseDifficulty, ExerciseRuntimeMode, InteractiveExercise } from '../types';
import {
  validateExerciseCodeAsync,
  generateSandboxDocument,
  ValidationSummary,
} from '../utils/codeRunner';
import { highlightCode, getLanguageDisplayName } from '../utils/syntaxHighlighter';
import { detectPrimaryExerciseTab } from '../utils/lessonReadability';
import {
  checkTypeScriptTypes,
  detectExerciseRuntimeMode,
} from '../utils/tsReactRuntime';
import {
  buildTieredExercise,
  getDifficultyBadgeMeta,
} from '../utils/exerciseDifficulty';
import { CodeBlock } from './CodeBlock';
import { RichInlineText } from './RichInlineText';
import {
  Play,
  RotateCcw,
  Eye,
  CheckCircle2,
  XCircle,
  Terminal as TerminalIcon,
  Code,
  Layers,
  AlertTriangle,
  Lightbulb,
  Copy,
  Check,
  Palette,
  Sparkles,
  ShieldCheck,
  GraduationCap,
  Maximize2,
  Minimize2,
  ChevronDown,
  ChevronUp,
  WrapText,
  Minus,
  Plus,
  GripHorizontal,
} from 'lucide-react';

import {
  EDITOR_HEIGHT_PRESETS,
  EDITOR_PREFS_LIMITS,
  getActiveHeightPreset,
  useEditorViewPrefs,
} from '../hooks/useEditorViewPrefs';
import { feedbackHint } from '../utils/feedbackHint';
const StepDebug = React.lazy(() => import('./StepDebug'));

interface CodeEditorProps {
  practiceOnly?: boolean;
  mobileWorkshop?: boolean;
  editableFile?: 'html' | 'css' | 'js';
  exercise: InteractiveExercise;
  onSuccess?: (code: { html: string; css: string; js: string }) => void;
  onCheck?: (result: ValidationSummary) => void;
  onValidationChange?: (result: ValidationSummary) => void;
  onCodeChange?: (code: { html: string; css: string; js: string }) => void;
  savedCode?: { html: string; css: string; js: string };
  onSave?: (code: { html: string; css: string; js: string }) => void;
  allowRuntimeSwitch?: boolean;
  defaultDifficulty?: ExerciseDifficulty;
}

const EMPTY_VALIDATION: ValidationSummary = {
  allPassed: false,
  passedCount: 0,
  totalCount: 0,
  results: [],
};

export const CodeEditor: React.FC<CodeEditorProps> = ({
  exercise,
  onSuccess,
  onCheck,
  onValidationChange,
  onCodeChange,
  savedCode,
  onSave,
  mobileWorkshop = false,
  editableFile,
  practiceOnly = false,
  allowRuntimeSwitch = false,
  defaultDifficulty,
}) => {
  const { currentUser, livesInfo, setIsLivesModalOpen, language } = useApp();
  const isEn = language === 'en';
  const isExamMode = Boolean(exercise.examMode);

  const [selectedTier, setSelectedTier] = useState<ExerciseDifficulty>(
    () => (isExamMode ? 'advanced' : exercise.difficulty ?? defaultDifficulty ?? 'beginner')
  );
  const [customRuntimeMode, setCustomRuntimeMode] = useState<ExerciseRuntimeMode | null>(null);

  const effectiveExercise = useMemo(() => {
    if (isExamMode) return exercise;
    return exercise.sqlLesson ? exercise : buildTieredExercise(exercise, selectedTier, language);
  }, [exercise, selectedTier, language, isExamMode]);

  const detectedRuntimeMode = useMemo(
    () => detectExerciseRuntimeMode(effectiveExercise),
    [effectiveExercise]
  );
  const runtimeMode: ExerciseRuntimeMode =
    allowRuntimeSwitch && customRuntimeMode ? customRuntimeMode : detectedRuntimeMode;

  const isSql = Boolean(effectiveExercise.sqlLesson);
  const isIndependentMode = isExamMode || selectedTier === 'advanced';
  const primaryTab = editableFile ?? (isSql ? 'js' : detectPrimaryExerciseTab({ ...effectiveExercise, runtimeMode }));
  const [activeFileTab, setActiveFileTab] = useState(primaryTab);
  const [showMobileCode, setShowMobileCode] = useState(true);
  const [activeOutputTab, setActiveOutputTab] = useState<'preview' | 'tests' | 'console'>(isSql ? 'tests' : 'preview');
  const [syntaxHighlightingEnabled, setSyntaxHighlightingEnabled] = useState(true);

  const [code, setCode] = useState<{ html: string; css: string; js: string }>({
    html: savedCode?.html ?? effectiveExercise.starterCode.html,
    css: savedCode?.css ?? effectiveExercise.starterCode.css,
    js: savedCode?.js ?? effectiveExercise.starterCode.js,
  });

  const [consoleLogs, setConsoleLogs] = useState<{ type: 'log' | 'error' | 'warn'; text: string; time: string }[]>([]);
  const [liveChecklist, setLiveChecklist] = useState<ValidationSummary>({
    ...EMPTY_VALIDATION,
    totalCount: effectiveExercise.rules.length,
  });
  const [validationResult, setValidationResult] = useState<ValidationSummary | null>(null);
  const [isValidating, setIsValidating] = useState(false);
  const [showSolutionModal, setShowSolutionModal] = useState(false);
  const [showResetModal, setShowResetModal] = useState(false);
  const [showHints, setShowHints] = useState(false);
  const [hintIndex, setHintIndex] = useState(0);
  const [copied, setCopied] = useState(false);

  // Course-wide persistent view preferences (height, split ratio, font zoom, wrap, brief)
  const {
    prefs: viewPrefs,
    updatePrefs: updateViewPrefs,
    setHeightPreset,
    adjustFontSize,
    toggleWordWrap,
    toggleBriefCollapsed,
    resetPrefs: resetViewPrefs,
    isCustomized: isViewCustomized,
  } = useEditorViewPrefs();
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isDesktopSplit, setIsDesktopSplit] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.matchMedia('(min-width: 1280px)').matches : true
  );
  const [isDraggingSplit, setIsDraggingSplit] = useState(false);
  const [isDraggingHeight, setIsDraggingHeight] = useState(false);

  const iframeRef = useRef<HTMLIFrameElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const preRef = useRef<HTMLPreElement>(null);
  const lineNumbersRef = useRef<HTMLDivElement>(null);
  const splitContainerRef = useRef<HTMLDivElement>(null);

  // Track desktop xl breakpoint so draggable split only applies side-by-side
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(min-width: 1280px)');
    const onChange = (event: MediaQueryListEvent) => setIsDesktopSplit(event.matches);
    setIsDesktopSplit(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Fullscreen Escape shortcut & scroll lock
  useEffect(() => {
    if (!isFullscreen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsFullscreen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isFullscreen]);

  // Pointer drag handlers for vertical split divider
  useEffect(() => {
    if (!isDraggingSplit) return;
    const onPointerMove = (event: PointerEvent) => {
      const container = splitContainerRef.current;
      if (!container) return;
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0) return;
      const pct = ((event.clientX - rect.left) / rect.width) * 100;
      updateViewPrefs({ splitRatio: pct });
    };
    const stop = () => setIsDraggingSplit(false);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', stop);
    window.addEventListener('pointercancel', stop);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', stop);
      window.removeEventListener('pointercancel', stop);
    };
  }, [isDraggingSplit, updateViewPrefs]);

  // Pointer drag handlers for bottom height resize handle
  useEffect(() => {
    if (!isDraggingHeight) return;
    const startRectTop = splitContainerRef.current?.getBoundingClientRect().top ?? 0;
    const onPointerMove = (event: PointerEvent) => {
      const nextHeight = event.clientY - startRectTop;
      updateViewPrefs({ workspaceHeight: nextHeight });
    };
    const stop = () => setIsDraggingHeight(false);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', stop);
    window.addEventListener('pointercancel', stop);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', stop);
      window.removeEventListener('pointercancel', stop);
    };
  }, [isDraggingHeight, updateViewPrefs]);

  // Synchronize if exercise changes
  useEffect(() => {
    const nextTier: ExerciseDifficulty = exercise.examMode
      ? 'advanced'
      : exercise.difficulty ?? defaultDifficulty ?? 'beginner';
    setSelectedTier(nextTier);
    setCustomRuntimeMode(null);
    const tiered = exercise.examMode || exercise.sqlLesson ? exercise : buildTieredExercise(exercise, nextTier, language);
    const initialCode = {
      html: savedCode?.html ?? tiered.starterCode.html,
      css: savedCode?.css ?? tiered.starterCode.css,
      js: savedCode?.js ?? tiered.starterCode.js,
    };
    setCode(initialCode);
    setConsoleLogs([]);
    setValidationResult(null);
    const detectedMode = detectExerciseRuntimeMode(tiered);
    setActiveFileTab(editableFile ?? (tiered.sqlLesson ? 'js' : detectPrimaryExerciseTab({ ...tiered, runtimeMode: detectedMode })));
    setActiveOutputTab(tiered.sqlLesson ? 'tests' : 'preview');
    setShowMobileCode(true);
    setShowHints(false);
    setHintIndex(0);
    setShowSolutionModal(false);
    setShowResetModal(false);
  }, [exercise.id]);

  // Listen to messages from the sandboxed iframe
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (!iframeRef.current?.contentWindow || event.source !== iframeRef.current.contentWindow) {
        return;
      }
      const payload = event.data;
      if (payload && typeof payload === 'object' && payload.source === 'fsda-sandbox') {
        const logType: 'log' | 'error' | 'warn' =
          payload.type === 'error' || payload.type === 'warn' ? payload.type : 'log';
        const text = String(payload.data ?? '').slice(0, 2000);
        const time = new Date().toLocaleTimeString();
        setConsoleLogs((prev) => [
          ...prev.slice(-30),
          { type: logType, text, time },
        ]);
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  const previewRequest = useRef(0);

  const runCodeInSandbox = () => {
    const iframe = iframeRef.current;
    const request = ++previewRequest.current;
    if (isSql || !iframe) return;

    const render = (html: string, inlineMedia = false) => {
      if (request === previewRequest.current && iframeRef.current === iframe) {
        iframe.srcdoc = generateSandboxDocument(html, code.css, code.js, language, runtimeMode, inlineMedia);
      }
    };
    if (exercise.id.startsWith('ex-html') && /html-demo\/|picsum\.photos|placehold\.co|demo\.mp4|thumb\.jpg/i.test(code.html)) {
      void import('../utils/htmlDemoMedia').then(({ inlineHtmlDemoMedia }) => {
        const html = inlineHtmlDemoMedia(code.html);
        render(html, html !== code.html);
      }, () => render(code.html));
    } else {
      render(code.html);
    }
  };

  // Run preview when code, language, or runtime mode changes
  useEffect(() => {
    runCodeInSandbox();
  }, [code.html, code.css, code.js, language, runtimeMode, exercise.id]);

  // Live TypeScript static diagnostics when in TypeScript or React TSX mode
  const tsCheck = useMemo(() => {
    if (runtimeMode === 'web') return null;
    return checkTypeScriptTypes(code.js, runtimeMode, language);
  }, [code.js, runtimeMode, language]);

  // Debounced async isolated validation for live checklist (runs in null-origin CSP iframe)
  useEffect(() => {
    if (isSql) return;
    let cancelled = false;
    const exerciseForCheck: InteractiveExercise = {
      ...effectiveExercise,
      runtimeMode,
    };
    const timer = window.setTimeout(() => {
      void validateExerciseCodeAsync(exerciseForCheck, code, language).then((res) => {
        if (!cancelled) {
          setLiveChecklist(res);
        }
      });
    }, 240);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [effectiveExercise, isSql, runtimeMode, code.html, code.css, code.js, language]);

  const currentLives = currentUser.isPro ? 5 : (livesInfo.currentLives ?? currentUser.lives ?? 5);

  const handleSelectDifficultyTier = (nextTier: ExerciseDifficulty) => {
    if (isExamMode || isSql || nextTier === selectedTier) return;
    setSelectedTier(nextTier);
    const nextExercise = buildTieredExercise(exercise, nextTier, language);
    const nextStarter = {
      html: nextExercise.starterCode.html,
      css: nextExercise.starterCode.css,
      js: nextExercise.starterCode.js,
    };
    setCode(nextStarter);
    setValidationResult(null);
    setConsoleLogs([]);
    setShowHints(false);
    setHintIndex(0);
    setShowSolutionModal(false);
    if (onCodeChange) {
      onCodeChange(nextStarter);
    }
  };

  const applyCodeUpdate = (nextCode: { html: string; css: string; js: string }) => {
    setCode(nextCode);
    if (onCodeChange) {
      onCodeChange(nextCode);
    }
    if (validationResult && !validationResult.allPassed) setValidationResult(null);
    if (validationResult?.allPassed) {
      setValidationResult(null);
      if (onValidationChange) {
        onValidationChange({
          ...EMPTY_VALIDATION,
          totalCount: effectiveExercise.rules.length,
        });
      }
    }
  };

  const handleRunAndValidate = async () => {
    if (!practiceOnly && !currentUser.isPro && currentLives <= 0) {
      setIsLivesModalOpen(true);
      return;
    }

    setIsValidating(true);
    setConsoleLogs([]);
    runCodeInSandbox();

    try {
      const exerciseForCheck: InteractiveExercise = {
        ...effectiveExercise,
        runtimeMode,
      };
      const result = await validateExerciseCodeAsync(exerciseForCheck, code, language);
      onCheck?.(result);
      setLiveChecklist(result);
      setValidationResult(result);
      if (onValidationChange) {
        onValidationChange(result);
      }
      setActiveOutputTab('tests');
      setShowMobileCode(false);

      if (onSave) {
        onSave(code);
      }

      if (result.allPassed) {
        if (onSuccess) onSuccess(code);
      }
    } finally {
      setIsValidating(false);
    }
  };

  const handleReset = () => {
    setShowResetModal(true);
  };

  const confirmResetCode = async () => {
    const starter = {
      html: effectiveExercise.starterCode.html,
      css: effectiveExercise.starterCode.css,
      js: effectiveExercise.starterCode.js,
    };
    setCode(starter);
    if (onCodeChange) {
      onCodeChange(starter);
    }
    if (onSave) {
      onSave(starter);
    }
    const resetCheck = await validateExerciseCodeAsync(
      { ...effectiveExercise, runtimeMode },
      starter,
      language
    );
    setLiveChecklist(resetCheck);
    setValidationResult(null);
    if (onValidationChange) {
      onValidationChange(resetCheck);
    }
    setConsoleLogs([]);
    setShowResetModal(false);
  };

  const handleApplySolution = () => {
    if (isIndependentMode) return;
    const solution = {
      html: effectiveExercise.solutionCode.html,
      css: effectiveExercise.solutionCode.css,
      js: effectiveExercise.solutionCode.js,
    };
    setCode(solution);
    setValidationResult(null);
    if (onCodeChange) {
      onCodeChange(solution);
    }
    setActiveFileTab(primaryTab);
    setShowSolutionModal(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const textarea = e.currentTarget;
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const currentVal = textarea.value;

      const newVal = currentVal.substring(0, start) + '  ' + currentVal.substring(end);
      applyCodeUpdate({ ...code, [activeFileTab]: newVal });

      setTimeout(() => {
        if (textareaRef.current) {
          textareaRef.current.selectionStart = textareaRef.current.selectionEnd = start + 2;
        }
      }, 0);
    }
  };

  const handleEditorScroll = (e: React.UIEvent<HTMLTextAreaElement>) => {
    const { scrollTop, scrollLeft } = e.currentTarget;
    if (preRef.current) {
      preRef.current.scrollTop = scrollTop;
      preRef.current.scrollLeft = scrollLeft;
    }
    if (lineNumbersRef.current) {
      lineNumbersRef.current.scrollTop = scrollTop;
    }
  };

  const jsFileName = isSql ? 'exercise.sql' :
    runtimeMode === 'react-tsx'
      ? 'App.tsx'
      : runtimeMode === 'typescript'
      ? 'app.ts'
      : 'app.js';

  const [debugLoaded, loadDebug] = useState(false);
  const hint = validationResult && feedbackHint(effectiveExercise,validationResult,isEn,isIndependentMode);
  const currentCodeContent = code[activeFileTab];
  const langForTab = isSql ? 'sql' :
    activeFileTab === 'html'
      ? 'html'
      : activeFileTab === 'css'
      ? 'css'
      : runtimeMode === 'react-tsx'
      ? 'tsx'
      : runtimeMode === 'typescript'
      ? 'typescript'
      : 'javascript';
  const highlightedCode = highlightCode(currentCodeContent, langForTab);

  const handleCopyCode = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(currentCodeContent);
      } else {
        throw new Error('Clipboard API unavailable');
      }
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = currentCodeContent;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.focus();
      textarea.select();
      try {
        document.execCommand('copy');
      } finally {
        document.body.removeChild(textarea);
      }
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const lineCount = currentCodeContent.split('\n').length;
  const charCount = currentCodeContent.length;
  const tierMeta = getDifficultyBadgeMeta(selectedTier, language);
  const activeHeightPreset = getActiveHeightPreset(viewPrefs.workspaceHeight);
  const isResizing = isDraggingSplit || isDraggingHeight;

  return (
    <>
      {isFullscreen && (
        <div
          aria-hidden="true"
          onClick={() => setIsFullscreen(false)}
          className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm"
        />
      )}
      <div
        style={
          {
            '--code-editor-font-size': `${viewPrefs.fontSize}px`,
          } as React.CSSProperties
        }
        className={`${
          isFullscreen
            ? 'fixed inset-2 sm:inset-4 z-[60] m-0 h-[calc(100dvh-1rem)] sm:h-[calc(100dvh-2rem)] shadow-2xl'
            : 'w-full my-4 shadow-2xl'
        } rounded-2xl border border-slate-800 bg-slate-900/95 overflow-hidden flex flex-col ${
          isResizing ? 'select-none' : ''
        }`}
      >
        {/* Row 1: Clean Exercise Title & Action Toolbar */}
        <div className="border-b border-slate-800/90 bg-slate-950 px-5 py-3 flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="flex flex-wrap items-center gap-2.5 min-w-0">
          {isExamMode ? (
            <span className="inline-flex items-center gap-1.5 rounded-md bg-rose-500/15 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-rose-300 border border-rose-500/35 shrink-0">
              <GraduationCap className="h-3.5 w-3.5" />
              {isEn ? 'Module Final Exam' : 'Egzamin końcowy modułu'}
            </span>
          ) : (
            <span className="inline-flex items-center rounded-md bg-indigo-500/10 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-indigo-300 border border-indigo-500/25 shrink-0">
              {isEn ? 'Code Workshop' : 'Warsztat Kodu'}
            </span>
          )}

          <h4 className="text-sm sm:text-base font-bold text-white">
            <RichInlineText text={effectiveExercise.title} />
          </h4>

          <span className="inline-flex items-center gap-1.5 rounded-md bg-slate-900 px-2.5 py-1 text-xs font-mono text-emerald-300 border border-slate-800 shrink-0">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            {isEn ? 'File:' : 'Plik:'}{' '}
            {primaryTab === 'html' ? 'index.html' : primaryTab === 'css' ? 'styles.css' : jsFileName}
          </span>

          {runtimeMode !== 'web' && (
            <span
              className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-mono font-bold border shrink-0 ${
                runtimeMode === 'react-tsx'
                  ? 'bg-sky-500/10 text-sky-300 border-sky-500/30'
                  : 'bg-blue-500/10 text-blue-300 border-blue-500/30'
              }`}
            >
              {runtimeMode === 'react-tsx' ? 'React 19 + TSX' : 'TypeScript'}
            </span>
          )}

          <span
            title={
              isEn
                ? 'Isolated null-origin CSP sandbox execution'
                : 'Izolowane uruchamianie w piaskownicy CSP bez dostępu do sesji aplikacji'
            }
            className="hidden md:inline-flex items-center gap-1 rounded-md bg-emerald-500/10 px-2 py-1 text-[11px] font-semibold text-emerald-300 border border-emerald-500/25 shrink-0"
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>{isEn ? 'Isolated Sandbox' : 'Izolowana Piaskownica'}</span>
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Independent Exam Mode Badge OR Hints + Solution Buttons */}
          {isIndependentMode ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-rose-500/30 bg-rose-950/30 text-xs font-semibold text-rose-200 whitespace-nowrap shrink-0">
              <AlertTriangle className="h-3.5 w-3.5 text-rose-400 shrink-0" />
              <span>
                {isExamMode
                  ? isEn
                    ? 'Independent Exam — No Hints or Templates'
                    : 'Egzamin samodzielny — bez podpowiedzi'
                  : isEn
                  ? 'Advanced Mode — Independent Solving'
                  : 'Tryb Zaawansowany — bez gotowców'}
              </span>
            </span>
          ) : (
            <>
              {effectiveExercise.hints && effectiveExercise.hints.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowHints(!showHints)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    showHints
                      ? 'border-amber-500/50 bg-amber-500/15 text-amber-200'
                      : 'border-slate-700/80 bg-slate-900 text-amber-300 hover:bg-slate-800'
                  }`}
                >
                  <Lightbulb className="h-3.5 w-3.5 text-amber-400 shrink-0" />
                  <span className="tabular-nums">
                    {isEn
                      ? `Hints (${effectiveExercise.hints.length})`
                      : `Podpowiedzi (${effectiveExercise.hints.length})`}
                  </span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setShowSolutionModal(true)}
                className="px-3 py-1.5 rounded-lg border border-slate-700/80 bg-slate-900 text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {isEn ? 'View solution' : 'Podgląd wzorca'}
              </button>

              <button
                type="button"
                onClick={handleApplySolution}
                title={
                  isEn
                    ? 'Insert the working reference solution directly into the editor'
                    : 'Wstaw gotowy, poprawny kod wzorcowy bezpośrednio do edytora'
                }
                className="px-3 py-1.5 rounded-lg border border-indigo-500/30 bg-indigo-500/10 text-xs font-semibold text-indigo-300 hover:bg-indigo-500/20 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {isEn ? 'Insert solution template' : 'Wstaw wzór rozwiązania'}
              </button>
            </>
          )}

          {/* Reset Button */}
          <button
            type="button"
            onClick={handleReset}
            title={isEn ? 'Reset to starter code' : 'Resetuj do kodu początkowego'}
            className="p-1.5 rounded-lg border border-slate-700/80 bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800 transition-colors shrink-0 cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
          </button>

          {/* Run & Validate Action Button */}
          <button
            type="button"
            disabled={isValidating}
            onClick={() => {
              void handleRunAndValidate();
            }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white text-xs font-bold transition-all shadow-md shadow-emerald-950/60 whitespace-nowrap shrink-0 tabular-nums cursor-pointer"
          >
            <Play className="h-3.5 w-3.5 fill-white shrink-0" />
            <span>
              {isValidating
                ? isEn
                  ? 'Running...'
                  : 'Sprawdzanie...'
                : `${isEn ? 'Check code' : 'Sprawdź kod'} (${liveChecklist.passedCount}/${liveChecklist.totalCount})`}
            </span>
          </button>

          {/* Compact Size / Fullscreen Toggle */}
          <div
            role="group"
            aria-label={isEn ? 'Editor section size' : 'Rozmiar sekcji edytora'}
            className="inline-flex items-center gap-0.5 rounded-lg border border-slate-800 bg-slate-900 p-0.5 shrink-0"
          >
            {!isFullscreen && (
              <>
                {(['compact', 'standard', 'tall'] as const).map((preset) => {
                  const labels = {
                    compact: { short: 'S', title: isEn ? 'Compact height (300px)' : 'Pomniejsz sekcję (300px)' },
                    standard: { short: 'M', title: isEn ? 'Standard height (440px)' : 'Standardowa wysokość (440px)' },
                    tall: { short: 'L', title: isEn ? 'Tall height (640px)' : 'Powiększ sekcję (640px)' },
                  }[preset];
                  const isActive = activeHeightPreset === preset;
                  return (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setHeightPreset(preset)}
                      title={labels.title}
                      aria-label={labels.title}
                      aria-pressed={isActive}
                      className={`h-7 min-w-7 px-1.5 rounded-md text-[11px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                        isActive
                          ? 'bg-indigo-600 text-white'
                          : 'text-slate-400 hover:text-white hover:bg-slate-800'
                      }`}
                    >
                      {labels.short}
                    </button>
                  );
                })}
              </>
            )}
            <button
              type="button"
              onClick={() => setIsFullscreen((prev) => !prev)}
              title={
                isFullscreen
                  ? isEn
                    ? 'Exit fullscreen (Esc)'
                    : 'Zamknij pełny ekran (Esc)'
                  : isEn
                  ? 'Expand fullscreen'
                  : 'Powiększ na cały ekran'
              }
              aria-label={
                isFullscreen
                  ? isEn
                    ? 'Exit fullscreen'
                    : 'Zamknij pełny ekran'
                  : isEn
                  ? 'Expand fullscreen'
                  : 'Powiększ na cały ekran'
              }
              className={`inline-flex items-center gap-1 h-7 px-2 rounded-md text-[11px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                isFullscreen
                  ? 'bg-indigo-600 text-white hover:bg-indigo-500'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              {isFullscreen ? (
                <Minimize2 className="h-3.5 w-3.5 shrink-0" />
              ) : (
                <Maximize2 className="h-3.5 w-3.5 shrink-0" />
              )}
              <span className="hidden sm:inline">
                {isFullscreen
                  ? isEn
                    ? 'Shrink'
                    : 'Zmniejsz'
                  : isEn
                  ? 'Expand'
                  : 'Powiększ'}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Row 1.5: Difficulty Tier Switcher & Optional Runtime Mode Switcher */}
      {!editableFile && !isSql && (!isExamMode || allowRuntimeSwitch) && (
        <div className="border-b border-slate-800/80 bg-slate-950/70 px-5 py-2.5 flex flex-wrap items-center justify-between gap-3">
          {!isExamMode ? (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                {isEn ? 'Challenge Level:' : 'Poziom trudności:'}
              </span>
              <div
                role="group"
                aria-label={isEn ? 'Exercise difficulty level' : 'Poziom trudności ćwiczenia'}
                className="inline-flex items-center gap-1 rounded-lg bg-slate-900 p-0.5 border border-slate-800"
              >
                {(['beginner', 'intermediate', 'advanced'] as ExerciseDifficulty[]).map((tier) => {
                  const meta = getDifficultyBadgeMeta(tier, language);
                  const active = selectedTier === tier;
                  return (
                    <button
                      key={tier}
                      type="button"
                      onClick={() => handleSelectDifficultyTier(tier)}
                      title={meta.description}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                        active
                          ? 'bg-indigo-600 text-white shadow-sm'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {meta.shortLabel}
                    </button>
                  );
                })}
              </div>
              <span className="hidden lg:inline text-[11px] text-slate-400">
                {tierMeta.description}
              </span>
            </div>
          ) : (
            <div className="text-[11px] text-rose-300 font-semibold">
              {isEn
                ? 'Exam grading verifies real code output in an isolated sandbox.'
                : 'Ocena egzaminacyjna sprawdza rzeczywiste działanie kodu w izolowanej piaskownicy.'}
            </div>
          )}

          {allowRuntimeSwitch && (
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                {isEn ? 'Runtime:' : 'Środowisko:'}
              </span>
              <div className="inline-flex items-center gap-1 rounded-lg bg-slate-900 p-0.5 border border-slate-800">
                {(
                  [
                    { id: 'web', label: 'HTML / CSS / JS' },
                    { id: 'typescript', label: 'TypeScript' },
                    { id: 'react-tsx', label: 'React TSX' },
                  ] as { id: ExerciseRuntimeMode; label: string }[]
                ).map((mode) => (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => {
                      setCustomRuntimeMode(mode.id);
                      if (mode.id === 'typescript' || mode.id === 'react-tsx') {
                        setActiveFileTab('js');
                      }
                    }}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-mono font-semibold transition-colors cursor-pointer ${
                      runtimeMode === mode.id
                        ? 'bg-sky-600 text-white shadow-sm'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Row 2: Dedicated Task Brief & Live Step-by-Step Checklist (Collapsible) */}
      <div
        className={`border-b border-slate-800/90 bg-slate-900/60 shrink-0 ${
          viewPrefs.briefCollapsed ? 'px-5 py-2' : 'px-5 py-3.5 space-y-3'
        }`}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0 flex-1">
            <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-indigo-500/20 text-[11px] font-bold text-indigo-300 border border-indigo-500/30">
              !
            </span>
            {viewPrefs.briefCollapsed ? (
              <div className="flex items-center gap-2.5 min-w-0 flex-1 pt-0.5">
                <p className="text-xs sm:text-sm text-slate-200 truncate">
                  <RichInlineText text={effectiveExercise.task} />
                </p>
                {liveChecklist.results.length > 0 && (
                  <span className="text-xs font-mono font-semibold text-emerald-400 tabular-nums whitespace-nowrap shrink-0">
                    {liveChecklist.passedCount}/{liveChecklist.totalCount}
                  </span>
                )}
              </div>
            ) : (
              <div className="space-y-1 min-w-0 flex-1">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  {isExamMode
                    ? isEn
                      ? 'Exam specification'
                      : 'Specyfikacja egzaminu'
                    : isEn
                    ? 'Task instructions'
                    : 'Polecenie zadania'}
                </p>
                <p className="text-sm sm:text-[15px] text-slate-100 leading-relaxed max-w-[78ch]">
                  <RichInlineText text={effectiveExercise.task} />
                </p>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={toggleBriefCollapsed}
            aria-expanded={!viewPrefs.briefCollapsed}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-800 bg-slate-950/70 text-[11px] font-medium text-slate-400 hover:text-white hover:border-slate-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {viewPrefs.briefCollapsed ? (
              <>
                <ChevronDown className="h-3.5 w-3.5 shrink-0" />
                <span>{isEn ? 'Show brief' : 'Rozwiń opis'}</span>
              </>
            ) : (
              <>
                <ChevronUp className="h-3.5 w-3.5 shrink-0" />
                <span>{isEn ? 'Hide brief' : 'Zwiń opis'}</span>
              </>
            )}
          </button>
        </div>

        {/* Live TypeScript Static Diagnostics Banner */}
        {!viewPrefs.briefCollapsed && tsCheck && (
          <div
            data-testid="ts-diagnostics-banner"
            className={`rounded-xl border px-3.5 py-2.5 text-xs ${
              tsCheck.ok
                ? 'border-emerald-500/30 bg-emerald-950/20 text-emerald-200'
                : 'border-rose-500/40 bg-rose-950/25 text-rose-200'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-bold flex items-center gap-1.5">
                {tsCheck.ok ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                ) : (
                  <XCircle className="h-4 w-4 text-rose-400 shrink-0" />
                )}
                <span>
                  {tsCheck.ok
                    ? isEn
                      ? `TypeScript Check Passed (${jsFileName} — 0 type errors)`
                      : `Kontrola typów TypeScript zaliczona (${jsFileName} — 0 błędów)`
                    : isEn
                    ? `TypeScript found ${tsCheck.diagnostics.length} type/syntax issue(s) in ${jsFileName}`
                    : `TypeScript wykrył błędy typów/składni (${tsCheck.diagnostics.length}) w ${jsFileName}`}
                </span>
              </span>
            </div>
            {!tsCheck.ok && (
              <ul className="mt-2 space-y-1 font-mono text-[11px] text-rose-300">
                {tsCheck.diagnostics.slice(0, 4).map((diag, idx) => (
                  <li key={`${diag.code}-${diag.line}-${idx}`}>
                    [{diag.code}] {isEn ? 'Line' : 'Linia'} {diag.line}: {diag.message}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {/* Live Step-by-Step Checklist Bar */}
        {!viewPrefs.briefCollapsed && liveChecklist.results.length > 0 && (
          <div className="pt-3 border-t border-slate-800/80">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                {isEn
                  ? 'Live checklist (verified automatically in isolated sandbox)'
                  : 'Lista kontrolna na żywo (weryfikowana w izolowanej piaskownicy)'}
              </span>
              <span className="text-xs font-mono font-semibold text-emerald-400 tabular-nums">
                {isEn
                  ? `Completed: ${liveChecklist.passedCount} of ${liveChecklist.totalCount}`
                  : `Ukończono: ${liveChecklist.passedCount} z ${liveChecklist.totalCount}`}
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {liveChecklist.results.map((item, idx) => (
                <div
                  key={item.id}
                  className={`flex items-start gap-2.5 px-3 py-2 rounded-lg border text-xs transition-colors ${
                    item.passed
                      ? 'bg-emerald-950/30 border-emerald-500/40 text-emerald-200 font-medium'
                      : 'bg-slate-950/70 border-slate-800/90 text-slate-300'
                  }`}
                >
                  {item.passed ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                  ) : (
                    <span className="flex h-4 w-4 items-center justify-center rounded-full border border-slate-600 bg-slate-900 text-[10px] font-mono font-bold text-slate-400 shrink-0 mt-0.5 tabular-nums">
                      {idx + 1}
                    </span>
                  )}
                  <span className="leading-snug">
                    <RichInlineText text={item.description} />
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {!editableFile && !isIndependentMode && !isSql && runtimeMode === 'web' && activeFileTab === 'js' && (
        <details className="p-3 text-sm text-slate-200 border-b border-slate-700" onToggle={e=>{if(e.currentTarget.open)loadDebug(true)}}>
          <summary className="cursor-pointer text-sky-300">{isEn ? 'Step debugger · JS basics' : 'Debugger krokowy · Podstawy JS'}</summary>
          {debugLoaded && <React.Suspense fallback={<p>…</p>}><StepDebug key={exercise.id} js={code.js} en={isEn}/></React.Suspense>}
        </details>
      )}
      {/* Hints Banner */}
      {!isIndependentMode && showHints && effectiveExercise.hints && effectiveExercise.hints.length > 0 && (
        <div className="border-b border-amber-500/20 bg-amber-950/20 p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
              <Lightbulb className="h-4 w-4" />
              {isEn
                ? `Hint ${hintIndex + 1} of ${effectiveExercise.hints.length}`
                : `Podpowiedź ${hintIndex + 1} z ${effectiveExercise.hints.length}`}
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={hintIndex === 0}
                onClick={() => setHintIndex((i) => Math.max(0, i - 1))}
                className="px-2 py-0.5 rounded bg-slate-800 text-[11px] text-slate-300 disabled:opacity-40"
              >
                {isEn ? 'Previous' : 'Poprzednia'}
              </button>
              <button
                type="button"
                disabled={hintIndex >= effectiveExercise.hints.length - 1}
                onClick={() => setHintIndex((i) => Math.min(effectiveExercise.hints.length - 1, i + 1))}
                className="px-2 py-0.5 rounded bg-slate-800 text-[11px] text-slate-300 disabled:opacity-40"
              >
                {isEn ? 'Next' : 'Następna'}
              </button>
            </div>
          </div>
          <p className="text-xs sm:text-sm text-amber-100/90 leading-relaxed">
            <RichInlineText text={effectiveExercise.hints[Math.min(hintIndex, effectiveExercise.hints.length - 1)]} />
          </p>
        </div>
      )}

      {mobileWorkshop && (
        <div role="group" aria-label={isEn ? 'Editor panels' : 'Panele edytora'} className="flex border-b border-slate-700 xl:hidden">
          {(isSql ? ['code', 'tests'] as const : ['code', 'preview', 'tests', 'console'] as const).map(pane => {
            const selected = pane === 'code' ? showMobileCode : !showMobileCode && activeOutputTab === pane;
            const labels = {
              code: isEn ? 'Code' : 'Kod',
              preview: isEn ? 'Preview' : 'Podgląd',
              tests: isEn ? 'Results' : 'Wynik',
              console: isEn ? 'Console' : 'Konsola',
            };
            return (
              <button type="button" key={pane} aria-pressed={selected}
                className={`min-h-11 flex-1 px-1 text-xs font-semibold ${selected ? 'border-b-2 border-teal-400 text-teal-200' : 'text-slate-300'}`}
                onClick={() => {
                  setShowMobileCode(pane === 'code');
                  if (pane !== 'code') setActiveOutputTab(pane);
                }}>
                {labels[pane]}
              </button>
            );
          })}
        </div>
      )}
      {/* Editor & Output Resizable Split Layout */}
      <div
        ref={splitContainerRef}
        style={
          isDesktopSplit
            ? {
                gridTemplateColumns: `minmax(0, ${viewPrefs.splitRatio}fr) 6px minmax(0, ${
                  100 - viewPrefs.splitRatio
                }fr)`,
                height: isFullscreen ? undefined : `${viewPrefs.workspaceHeight}px`,
              }
            : undefined
        }
        className={`grid grid-cols-1 xl:grid-cols-2 divide-y xl:divide-y-0 divide-slate-800 min-w-0 ${
          isFullscreen ? 'flex-1 min-h-0' : ''
        }`}
      >
        {/* LEFT COLUMN: Code Tabs & Interactive Syntax-Colored Editor */}
        <div
          style={
            !isDesktopSplit && !isFullscreen
              ? { height: `${Math.max(240, viewPrefs.workspaceHeight - 20)}px` }
              : undefined
          }
          className={`fsda-keep-dark flex-col bg-slate-950 min-w-0 min-h-0 ${
            mobileWorkshop && !showMobileCode ? 'hidden xl:flex' : 'flex'
          }`}
        >
          {/* File Tabs & Highlight Toggle */}
          <div className="flex items-center justify-between gap-2 border-b border-slate-800/80 bg-slate-900/70 px-3 min-w-0">
            <div className="flex items-center gap-0.5 overflow-x-auto min-w-0 flex-1">
              <button
                type="button"
                style={isSql || (editableFile && editableFile !== 'html') ? { display: 'none' } : undefined}
                onClick={() => setActiveFileTab('html')}
                className={`flex items-center gap-1.5 px-2.5 py-2 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeFileTab === 'html'
                    ? 'border-orange-500 text-orange-400 bg-slate-950'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <Code className="h-3.5 w-3.5 text-orange-400 shrink-0" />
                <span>index.html</span>
                {primaryTab === 'html' && (
                  <span className="text-[10px] font-bold text-emerald-400">
                    {isEn ? '(Edit)' : '(Edytuj)'}
                  </span>
                )}
              </button>
              <button
                type="button"
                style={isSql || (editableFile && editableFile !== 'css') ? { display: 'none' } : undefined}
                onClick={() => setActiveFileTab('css')}
                className={`flex items-center gap-1.5 px-2.5 py-2 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeFileTab === 'css'
                    ? 'border-cyan-500 text-cyan-400 bg-slate-950'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <Layers className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
                <span>styles.css</span>
                {primaryTab === 'css' && (
                  <span className="text-[10px] font-bold text-emerald-400">
                    {isEn ? '(Edit)' : '(Edytuj)'}
                  </span>
                )}
              </button>
              <button
                type="button"
                style={(editableFile && editableFile !== 'js') ? { display: 'none' } : undefined}
                onClick={() => setActiveFileTab('js')}
                className={`flex items-center gap-1.5 px-2.5 py-2 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeFileTab === 'js'
                    ? runtimeMode === 'react-tsx'
                      ? 'border-sky-500 text-sky-400 bg-slate-950'
                      : runtimeMode === 'typescript'
                      ? 'border-blue-500 text-blue-400 bg-slate-950'
                      : 'border-yellow-500 text-yellow-400 bg-slate-950'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <TerminalIcon
                  className={`h-3.5 w-3.5 shrink-0 ${
                    runtimeMode === 'react-tsx'
                      ? 'text-sky-400'
                      : runtimeMode === 'typescript'
                      ? 'text-blue-400'
                      : 'text-yellow-400'
                  }`}
                />
                <span>{jsFileName}</span>
                {primaryTab === 'js' && (
                  <span className="text-[10px] font-bold text-emerald-400">
                    {isEn ? '(Edit)' : '(Edytuj)'}
                  </span>
                )}
              </button>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              {/* Font zoom controls */}
              <div
                role="group"
                aria-label={isEn ? 'Code font size' : 'Rozmiar czcionki kodu'}
                className="inline-flex items-center rounded border border-slate-800 bg-slate-950/60"
              >
                <button
                  type="button"
                  disabled={viewPrefs.fontSize <= EDITOR_PREFS_LIMITS.minFontSize}
                  onClick={() => adjustFontSize(-1)}
                  aria-label={isEn ? 'Decrease code font size' : 'Zmniejsz czcionkę kodu'}
                  title={isEn ? 'Smaller text' : 'Mniejszy tekst'}
                  className="p-1 text-slate-400 hover:text-white disabled:opacity-35 transition-colors cursor-pointer"
                >
                  <Minus className="h-3 w-3" />
                </button>
                <span className="px-1 text-[10px] font-mono text-slate-400 tabular-nums select-none">
                  {viewPrefs.fontSize}
                </span>
                <button
                  type="button"
                  disabled={viewPrefs.fontSize >= EDITOR_PREFS_LIMITS.maxFontSize}
                  onClick={() => adjustFontSize(1)}
                  aria-label={isEn ? 'Increase code font size' : 'Powiększ czcionkę kodu'}
                  title={isEn ? 'Larger text' : 'Większy tekst'}
                  className="p-1 text-slate-400 hover:text-white disabled:opacity-35 transition-colors cursor-pointer"
                >
                  <Plus className="h-3 w-3" />
                </button>
              </div>

              <button
                type="button"
                onClick={toggleWordWrap}
                aria-pressed={viewPrefs.wordWrap}
                aria-label={isEn ? 'Toggle line wrap' : 'Włącz lub wyłącz zawijanie wierszy'}
                title={isEn ? 'Wrap long lines' : 'Zawijaj długie linie'}
                className={`inline-flex items-center gap-1 text-[11px] px-1.5 py-1 rounded transition-colors border whitespace-nowrap shrink-0 cursor-pointer ${
                  viewPrefs.wordWrap
                    ? 'bg-indigo-500/15 text-indigo-300 border-indigo-500/35'
                    : 'bg-transparent text-slate-400 border-transparent hover:text-slate-200 hover:bg-slate-800/70'
                }`}
              >
                <WrapText className="h-3 w-3 shrink-0" />
                <span className="hidden md:inline">{isEn ? 'Wrap' : 'Zawijaj'}</span>
              </button>

              <button
                type="button"
                onClick={() => setSyntaxHighlightingEnabled(!syntaxHighlightingEnabled)}
                aria-label={isEn ? 'Toggle editor syntax highlighting' : 'Włącz lub wyłącz kolorowanie składni'}
                title={isEn ? 'Toggle editor syntax highlighting' : 'Włącz/wyłącz kolorowanie składni w edytorze'}
                className={`hidden sm:inline-flex items-center gap-1 text-[11px] px-2 py-1 rounded transition-colors border whitespace-nowrap shrink-0 cursor-pointer ${
                  syntaxHighlightingEnabled
                    ? 'bg-indigo-500/10 text-indigo-300 border-indigo-500/30'
                    : 'bg-slate-800 text-slate-400 border-slate-700'
                }`}
              >
                <Palette className="h-3 w-3 text-indigo-400 shrink-0" />
                <span>
                  {syntaxHighlightingEnabled
                    ? isEn
                      ? 'Colors'
                      : 'Kolory'
                    : isEn
                    ? 'Plain'
                    : 'Zwykły'}
                </span>
              </button>

              <button
                type="button"
                onClick={handleCopyCode}
                aria-label={isEn ? 'Copy code to clipboard' : 'Kopiuj kod do schowka'}
                title={isEn ? 'Copy code to clipboard' : 'Kopiuj kod do schowka'}
                className="inline-flex items-center gap-1 text-[11px] text-slate-400 hover:text-white px-2 py-1 rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copied ? <Check className="h-3 w-3 text-emerald-400 shrink-0" /> : <Copy className="h-3 w-3 shrink-0" />}
                <span className="hidden sm:inline">{copied ? (isEn ? 'Copied' : 'Skopiowano') : isEn ? 'Copy' : 'Kopiuj'}</span>
              </button>
            </div>
          </div>

          {/* Interactive Workspace: Line Numbers + Overlay Syntax Highlighting */}
          <div className="relative flex-1 flex bg-slate-950 overflow-hidden min-h-0">
            {!viewPrefs.wordWrap && (
              <div
                ref={lineNumbersRef}
                style={{ fontSize: `${viewPrefs.fontSize}px`, lineHeight: 1.625 }}
                className="select-none py-3 px-2 text-right text-slate-600 bg-slate-950 border-r border-slate-800/80 w-11 font-mono shrink-0 overflow-hidden tabular-nums"
              >
                {currentCodeContent.split('\n').map((_, i) => (
                  <div key={i} className="hover:text-slate-400">
                    {i + 1}
                  </div>
                ))}
              </div>
            )}

            <div className="relative flex-1 h-full min-w-0 overflow-hidden">
              {syntaxHighlightingEnabled && (
                <pre
                  ref={preRef}
                  aria-hidden="true"
                  className={`code-editor-font pointer-events-none absolute inset-0 z-0 m-0 p-3 overflow-hidden border-0 bg-transparent text-slate-200 select-none ${
                    viewPrefs.wordWrap ? 'whitespace-pre-wrap break-words' : 'whitespace-pre'
                  }`}
                >
                  <code
                    className={`language-${langForTab}`}
                    dangerouslySetInnerHTML={{
                      __html: highlightedCode + (currentCodeContent.endsWith('\n') ? ' ' : ''),
                    }}
                  />
                </pre>
              )}

              <textarea
                ref={textareaRef}
                value={currentCodeContent}
                onChange={(e) => applyCodeUpdate({ ...code, [activeFileTab]: e.target.value })}
                onKeyDown={handleKeyDown}
                onScroll={handleEditorScroll}
                spellCheck={false}
                autoCapitalize="off"
                autoComplete="off"
                className={`code-editor-font code-editor-textarea relative z-10 w-full h-full resize-none bg-transparent p-3 focus:outline-none overflow-auto border-0 ${
                  viewPrefs.wordWrap ? 'whitespace-pre-wrap break-words overflow-x-hidden' : 'whitespace-pre'
                } ${syntaxHighlightingEnabled ? 'text-transparent' : 'text-slate-200'}`}
                placeholder={
                  isEn
                    ? `Write code for ${activeFileTab === 'js' ? jsFileName : activeFileTab.toUpperCase()}...`
                    : `Wpisz kod dla ${activeFileTab === 'js' ? jsFileName : activeFileTab.toUpperCase()}...`
                }
              />
            </div>
          </div>

          {/* Editor Status Bar */}
          <div className="border-t border-slate-800/80 bg-slate-950 px-3 py-1.5 flex items-center justify-between text-[11px] text-slate-400 font-mono">
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1.5 text-indigo-400 font-sans font-semibold">
                <Sparkles className="h-3 w-3" />
                {getLanguageDisplayName(langForTab)}
              </span>
              <span>•</span>
              <span>UTF-8</span>
            </div>
            <div className="flex items-center gap-3">
              <span>
                Ln {lineCount}, Col {charCount}
              </span>
              <span className="hidden sm:inline text-emerald-400">
                ● {isEn ? 'CSP Sandbox Ready' : 'Piaskownica CSP gotowa'}
              </span>
            </div>
          </div>
        </div>

        {/* Draggable Vertical Splitter (desktop xl+) */}
        {isDesktopSplit && (
          <div
            role="separator"
            tabIndex={0}
            aria-orientation="vertical"
            aria-label={isEn ? 'Resize editor and preview panels' : 'Zmień szerokość edytora i podglądu'}
            aria-valuemin={EDITOR_PREFS_LIMITS.minSplit}
            aria-valuemax={EDITOR_PREFS_LIMITS.maxSplit}
            aria-valuenow={viewPrefs.splitRatio}
            title={
              isEn
                ? 'Drag to resize panels (double-click to reset 50/50)'
                : 'Przeciągnij, aby zmienić proporcje (dwuklik resetuje 50/50)'
            }
            onPointerDown={(e) => {
              e.preventDefault();
              setIsDraggingSplit(true);
            }}
            onDoubleClick={() => updateViewPrefs({ splitRatio: 50 })}
            onKeyDown={(e) => {
              if (e.key === 'ArrowLeft') {
                e.preventDefault();
                updateViewPrefs((prev) => ({ ...prev, splitRatio: prev.splitRatio - 2 }));
              } else if (e.key === 'ArrowRight') {
                e.preventDefault();
                updateViewPrefs((prev) => ({ ...prev, splitRatio: prev.splitRatio + 2 }));
              }
            }}
            className={`group relative cursor-col-resize bg-slate-800/80 hover:bg-indigo-500/70 focus-visible:bg-indigo-500 focus-visible:outline-none transition-colors touch-none ${
              isDraggingSplit ? 'bg-indigo-500' : ''
            }`}
          >
            <span
              aria-hidden="true"
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-8 w-1 rounded-full bg-slate-500/60 group-hover:bg-white/90 transition-colors"
            />
          </div>
        )}

        {/* RIGHT COLUMN: Output (Preview / Tests / Colorized Console) */}
        <div
          style={
            !isDesktopSplit && !isFullscreen
              ? { minHeight: `${Math.max(260, Math.round(viewPrefs.workspaceHeight * 0.78))}px` }
              : undefined
          }
          className={`flex-col bg-slate-950/60 min-w-0 min-h-0 ${
            mobileWorkshop && showMobileCode ? 'hidden xl:flex' : 'flex'
          }`}
        >
          <div className={`${mobileWorkshop ? 'hidden xl:flex' : 'flex'} items-center justify-between border-b border-slate-800/80 bg-slate-900/70 px-3 shrink-0`}>
            <div className="flex items-center gap-1">
              <button
                type="button"
                style={isSql ? { display: 'none' } : undefined}
              onClick={() => setActiveOutputTab('preview')}
                className={`flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border-b-2 transition-colors cursor-pointer ${
                  activeOutputTab === 'preview'
                    ? 'border-indigo-500 text-indigo-400 bg-slate-950'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <Eye className="h-3.5 w-3.5" />
                <span>{isEn ? 'Live Preview' : 'Podgląd na żywo'}</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveOutputTab('tests')}
                className={`flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border-b-2 transition-colors cursor-pointer ${
                  activeOutputTab === 'tests'
                    ? 'border-indigo-500 text-indigo-400 bg-slate-950'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                <span>{isEn ? 'Task Tests' : 'Testy zadania'}</span>
                {validationResult && (
                  <span
                    className={`text-[10px] px-1.5 rounded-full font-bold ml-1 ${
                      validationResult.allPassed
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : 'bg-rose-500/20 text-rose-300'
                    }`}
                  >
                    {validationResult.passedCount}/{validationResult.totalCount}
                  </span>
                )}
              </button>
              <button
                type="button"
                style={isSql ? { display: 'none' } : undefined}
              onClick={() => setActiveOutputTab('console')}
                className={`flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border-b-2 transition-colors cursor-pointer ${
                  activeOutputTab === 'console'
                    ? 'border-indigo-500 text-indigo-400 bg-slate-950'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <TerminalIcon className="h-3.5 w-3.5 text-amber-400" />
                <span>{isEn ? 'Console' : 'Konsola'}</span>
                {consoleLogs.length > 0 && (
                  <span className="text-[10px] bg-slate-800 text-slate-300 px-1.5 rounded-full font-mono">
                    {consoleLogs.length}
                  </span>
                )}
              </button>
            </div>
          </div>

          <div className="flex-1 relative overflow-auto">
            {/* PREVIEW TAB — strict null-origin sandbox="allow-scripts" only */}
            <div className={`h-full w-full ${activeOutputTab === 'preview' ? 'block' : 'hidden'}`}>
              <iframe
                ref={iframeRef}
                title={isEn ? 'Code Sandbox' : 'Piaskownica Kodu'}
                sandbox="allow-scripts"
                className={`w-full h-full min-h-[240px] bg-white border-0 ${
                  isResizing ? 'pointer-events-none' : ''
                }`}
              />
            </div>

            {/* TESTS TAB */}
            {activeOutputTab === 'tests' && (
              <div className="p-4 space-y-3">
                {validationResult ? (
                  <>
                    <div
                      className={`p-3.5 rounded-xl border flex items-center justify-between ${
                        validationResult.allPassed
                          ? 'bg-emerald-950/30 border-emerald-500/40 text-emerald-200'
                          : 'bg-rose-950/30 border-rose-500/40 text-rose-200'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        {validationResult.allPassed ? (
                          <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                        ) : (
                          <XCircle className="h-5 w-5 text-rose-400" />
                        )}
                        <div>
                          <p className="text-xs font-bold">
                            {validationResult.allPassed
                              ? isEn
                                ? 'All checks passed! Great work!'
                                : 'Wszystkie testy zaliczone! Doskonała robota!'
                              : isEn
                              ? `Passed ${validationResult.passedCount} of ${validationResult.totalCount} checks`
                              : `Zaliczono ${validationResult.passedCount} z ${validationResult.totalCount} testów`}
                          </p>
                          <p className="text-[11px] opacity-80 mt-0.5">
                            {validationResult.allPassed
                              ? isEn
                                ? 'Your solution passed isolated runtime and static checks.'
                                : 'Twoje rozwiązanie przeszło wszystkie testy uruchomieniowe i statyczne.'
                              : isEn
                              ? 'Inspect the failing rules below and adjust your code.'
                              : 'Przejrzyj poniższe błędy i wprowadź wymagane poprawki w kodzie.'}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2 pt-1">
                      {hint && <p role="status" className="rounded-xl bg-sky-950 p-3 text-sm text-sky-100">
                        <strong>{isEn ? 'Next step · ' : 'Następny krok · '}</strong>{hint}
                      </p>}
                      {validationResult.results.map((res) => (
                        <div
                          key={res.id}
                          className={`p-3 rounded-lg border text-xs transition-colors ${
                            res.passed
                              ? 'bg-emerald-950/15 border-emerald-800/40 text-emerald-300'
                              : 'bg-slate-900 border-rose-800/50 text-rose-300'
                          }`}
                        >
                          <div className="flex items-start gap-2">
                            {res.passed ? (
                              <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                            ) : (
                              <XCircle className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" />
                            )}
                            <div>
                              <p className="font-semibold text-slate-200">
                                <RichInlineText text={res.description} />
                              </p>
                              {res.message && !res.passed && (
                                <p className="text-[11px] text-rose-400 mt-1 font-mono bg-rose-950/40 px-2 py-1 rounded border border-rose-900/40">
                                  {res.message}
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <div className="py-12 text-center text-slate-400">
                    <CheckCircle2 className="h-8 w-8 text-slate-600 mx-auto mb-2" />
                    <p className="text-xs font-semibold text-slate-300">
                      {isEn ? 'Tests have not been run yet' : 'Testy nie zostały jeszcze uruchomione'}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-1">
                      {isEn
                        ? 'Click the green "Check code" button above the editor.'
                        : 'Kliknij zielony przycisk "Sprawdź kod" u góry edytora.'}
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* CONSOLE TAB */}
            {activeOutputTab === 'console' && (
              <div className="p-3 font-mono text-xs">
                {consoleLogs.length === 0 ? (
                  <div className="py-10 text-center text-slate-500">
                    <TerminalIcon className="h-6 w-6 text-slate-700 mx-auto mb-2" />
                    <p className="text-xs">{isEn ? 'No console output yet.' : 'Brak wpisów w konsoli.'}</p>
                    <p className="text-[10px] text-slate-600 mt-0.5">
                      {isEn
                        ? `Call console.log() inside ${jsFileName} to see logs here.`
                        : `Wywołaj console.log() w pliku ${jsFileName}, aby zobaczyć logi.`}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    {consoleLogs.map((log, index) => {
                      const isError = log.type === 'error';
                      const isWarn = log.type === 'warn';

                      return (
                        <div
                          key={index}
                          className={`p-2.5 rounded font-mono text-[11px] flex items-start gap-2.5 ${
                            isError
                              ? 'bg-rose-950/40 text-rose-300 border border-rose-900/40'
                              : isWarn
                              ? 'bg-amber-950/40 text-amber-300 border border-amber-900/40'
                              : 'bg-slate-900/90 text-slate-200 border border-slate-800'
                          }`}
                        >
                          <span className="text-slate-500 text-[10px] select-none pt-0.5 shrink-0">
                            {log.time}
                          </span>
                          <span
                            className={`text-[10px] uppercase font-bold px-1.5 py-0.2 rounded shrink-0 ${
                              isError
                                ? 'bg-rose-500/20 text-rose-400'
                                : isWarn
                                ? 'bg-amber-500/20 text-amber-400'
                                : 'bg-emerald-500/20 text-emerald-400'
                            }`}
                          >
                            {log.type}
                          </span>
                          <span
                            className="flex-1 break-all"
                            dangerouslySetInnerHTML={{
                              __html: highlightCode(log.text, 'javascript'),
                            }}
                          />
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Draggable Height Resize Bar */}
      {!isFullscreen && (
        <div
          role="separator"
          tabIndex={0}
          aria-orientation="horizontal"
          aria-label={isEn ? 'Resize editor height' : 'Zmień wysokość edytora'}
          aria-valuemin={EDITOR_PREFS_LIMITS.minHeight}
          aria-valuemax={EDITOR_PREFS_LIMITS.maxHeight}
          aria-valuenow={viewPrefs.workspaceHeight}
          title={
            isEn
              ? 'Drag to resize height (double-click to reset)'
              : 'Przeciągnij, aby zmienić wysokość (dwuklik resetuje)'
          }
          onPointerDown={(e) => {
            e.preventDefault();
            setIsDraggingHeight(true);
          }}
          onDoubleClick={() => updateViewPrefs({ workspaceHeight: EDITOR_HEIGHT_PRESETS.standard })}
          onKeyDown={(e) => {
            if (e.key === 'ArrowUp') {
              e.preventDefault();
              updateViewPrefs((prev) => ({ ...prev, workspaceHeight: prev.workspaceHeight - 24 }));
            } else if (e.key === 'ArrowDown') {
              e.preventDefault();
              updateViewPrefs((prev) => ({ ...prev, workspaceHeight: prev.workspaceHeight + 24 }));
            }
          }}
          className={`flex items-center justify-between px-4 h-5 border-t border-slate-800/80 bg-slate-950/90 hover:bg-slate-900 cursor-row-resize select-none touch-none shrink-0 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-indigo-500 ${
            isDraggingHeight ? 'bg-indigo-950/60' : ''
          }`}
        >
          <span className="text-[10px] font-mono text-slate-500 tabular-nums">
            {viewPrefs.workspaceHeight}px · {viewPrefs.splitRatio}/{100 - viewPrefs.splitRatio}
          </span>
          <GripHorizontal className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
          <div className="flex items-center gap-2">
            {isViewCustomized ? (
              <button
                type="button"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={resetViewPrefs}
                className="text-[10px] font-medium text-indigo-300 hover:text-white transition-colors cursor-pointer"
              >
                {isEn ? 'Reset layout' : 'Resetuj widok'}
              </button>
            ) : (
              <span className="text-[10px] text-slate-600 hidden sm:inline">
                {isEn ? 'Drag to resize' : 'Przeciągnij, aby zmienić rozmiar'}
              </span>
            )}
          </div>
        </div>
      )}

      {/* Solution / Requirements Guidance Modal (Hidden in Independent/Exam Mode) */}
      {!isIndependentMode && showSolutionModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="w-full max-w-2xl rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center gap-3 text-emerald-400">
              <CheckCircle2 className="h-6 w-6" />
              <h3 className="text-base font-bold text-white">
                {isEn ? 'Reference Solution & Step Hints' : 'Podgląd wzorcowego rozwiązania i wskazówek'}
              </h3>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              {isEn
                ? 'Below you can review the working reference code and step hints. Type any missing lines yourself or click "Insert into editor":'
                : 'Poniżej znajdziesz gotowy kod wzorcowy oraz listę kroków. Możesz przepisać brakującą linijkę samodzielnie albo kliknąć „Wstaw wzorzec do edytora”:'}
            </p>
            <CodeBlock
              code={effectiveExercise.solutionCode[activeFileTab] || effectiveExercise.solutionCode.html}
              language={langForTab}
              title={
                isEn
                  ? `Solution snippet for tab: ${activeFileTab === 'js' ? jsFileName : activeFileTab.toUpperCase()}`
                  : `Wzór kodu dla zakładki: ${activeFileTab === 'js' ? jsFileName : activeFileTab.toUpperCase()}`
              }
              badge={isEn ? 'Reference solution' : 'Wzór rozwiązania'}
              badgeColor="emerald"
            />
            {effectiveExercise.hints && effectiveExercise.hints.length > 0 && (
              <div className="rounded-xl border border-amber-500/20 bg-amber-950/20 p-4 space-y-1.5">
                <p className="text-xs font-bold text-amber-300">
                  {isEn ? 'Step-by-step guidance:' : 'Wskazówki krok po kroku:'}
                </p>
                <ol className="list-decimal list-inside space-y-1 text-xs text-amber-100/90">
                  {effectiveExercise.hints.map((h, i) => (
                    <li key={i}>
                      <RichInlineText text={h} />
                    </li>
                  ))}
                </ol>
              </div>
            )}
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowSolutionModal(false)}
                className="px-4 py-2 rounded-xl border border-slate-700 text-xs font-semibold text-slate-300 hover:bg-slate-800 cursor-pointer"
              >
                {isEn ? 'Back to editor' : 'Wróć do pisania'}
              </button>
              <button
                type="button"
                onClick={handleApplySolution}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-md shadow-indigo-900/40 cursor-pointer"
              >
                {isEn ? 'Insert into editor' : 'Wstaw wzorzec do edytora'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reset Code Confirmation Modal */}
      {showResetModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-3 text-amber-400">
              <RotateCcw className="h-5 w-5" />
              <h3 className="text-base font-bold text-white">
                {isEn ? 'Restore starter code?' : 'Przywrócić kod początkowy?'}
              </h3>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              {isEn
                ? 'All unsaved edits across the HTML, CSS, and script tabs for this exercise will be replaced with the starter template.'
                : 'Wszystkie niezapisane zmiany w zakładkach HTML, CSS oraz skryptu dla tego ćwiczenia zostaną zastąpione kodem startowym.'}
            </p>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowResetModal(false)}
                className="px-4 py-2 rounded-xl border border-slate-700 text-xs font-semibold text-slate-300 hover:bg-slate-800 cursor-pointer"
              >
                {isEn ? 'Cancel' : 'Anuluj'}
              </button>
              <button
                type="button"
                onClick={() => {
                  void confirmResetCode();
                }}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold cursor-pointer"
              >
                {isEn ? 'Reset code' : 'Zresetuj kod'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
    </>
  );
};
