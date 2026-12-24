import { checkLessonMarkup, hasCssDeclaration, hasLessonTableStructure, hasResponsiveStack } from './structuralExerciseChecks';
import type { PostgresExerciseResult } from './postgresExercise';
import { ExerciseRuntimeMode, InteractiveExercise, Lesson, Project } from '../types';
import type { AppLanguage } from './i18n';
import {
  executeInIsolatedIframe,
  executeInIsolatedNodeVm,
  STRICT_SANDBOX_CSP,
} from './sandboxExecutor';
import {
  checkTypeScriptTypes,
  detectExerciseRuntimeMode,
  REACT_SANDBOX_RUNTIME_SCRIPT,
  transpileTypeScriptAndJsx,
} from './tsReactRuntime';

export const REQUIRED_QUIZ_SCORE = 80;

const HTML_VOID_TAGS = new Set([
  'area',
  'base',
  'br',
  'col',
  'embed',
  'hr',
  'img',
  'input',
  'link',
  'meta',
  'param',
  'source',
  'track',
  'wbr',
]);

const JS_RESERVED_KEYWORDS = new Set([
  'const',
  'let',
  'var',
  'if',
  'else',
  'for',
  'while',
  'do',
  'switch',
  'case',
  'break',
  'continue',
  'try',
  'catch',
  'finally',
  'async',
  'await',
  'function',
  'return',
  'class',
  'typeof',
  'instanceof',
]);

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function stripJsStringLiterals(js: string): string {
  return js
    .replace(/"(?:\\.|[^"\\])*"/g, '""')
    .replace(/'(?:\\.|[^'\\])*'/g, "''")
    .replace(/`(?:\\.|[^`\\])*`/g, '``');
}

export function normalizeCssSnippet(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/\s*:\s*/g, ': ')
    .replace(/\s*;\s*/g, '; ')
    .replace(/\s*,\s*/g, ', ')
    .replace(/\(\s+/g, '(')
    .replace(/\s+\)/g, ')')
    .replace(/\s+/g, ' ')
    .trim();
}

export interface RuleResult {
  id: string;
  description: string;
  passed: boolean;
  message?: string;
}

export interface ValidationSummary {
  allPassed: boolean;
  passedCount: number;
  totalCount: number;
  results: RuleResult[];
}

export function stripCodeComments(raw: string, lang: 'html' | 'css' | 'js'): string {
  if (!raw) return '';
  if (lang === 'html') {
    return raw
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/\/\*[\s\S]*?\*\//g, '');
  }
  if (lang === 'css') {
    return raw
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/<!--[\s\S]*?-->/g, '');
  }
  // js: strip block comments /* ... */, HTML comments <!-- ... -->, and single-line comments // ... (avoiding http:// or https://)
  return raw
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/(^|[^:\\])\/\/.*$/gm, '$1');
}

export interface QuizEvaluationResult {
  valid: boolean;
  answeredCount: number;
  totalQuestions: number;
  correctCount: number;
  scorePercent: number;
  passed: boolean;
  invalidQuestionIds: string[];
}

export function evaluateLessonQuiz(
  lesson: Pick<Lesson, 'id' | 'quiz'>,
  answers: Record<string, unknown> | undefined | null,
  requiredScore: number = REQUIRED_QUIZ_SCORE
): QuizEvaluationResult {
  const quiz = Array.isArray(lesson?.quiz) ? lesson.quiz : [];
  const totalQuestions = quiz.length;
  if (totalQuestions === 0 || !answers || typeof answers !== 'object' || Array.isArray(answers)) {
    return {
      valid: false,
      answeredCount: 0,
      totalQuestions,
      correctCount: 0,
      scorePercent: 0,
      passed: false,
      invalidQuestionIds: quiz.map((q) => q.id),
    };
  }

  const submitted = answers as Record<string, unknown>;
  const expectedIds = new Set(quiz.map((q) => q.id));
  const extraKeys = Object.keys(submitted).filter((k) => !expectedIds.has(k));

  let answeredCount = 0;
  let correctCount = 0;
  const invalidQuestionIds: string[] = [...extraKeys];

  for (const q of quiz) {
    const rawAns = submitted[q.id];
    if (
      typeof rawAns !== 'number' ||
      !Number.isInteger(rawAns) ||
      rawAns < 0 ||
      rawAns >= q.options.length
    ) {
      invalidQuestionIds.push(q.id);
      continue;
    }
    answeredCount += 1;
    if (rawAns === q.correctAnswer) {
      correctCount += 1;
    }
  }

  const valid =
    totalQuestions > 0 &&
    answeredCount === totalQuestions &&
    invalidQuestionIds.length === 0;
  const scorePercent = valid ? Math.round((correctCount / totalQuestions) * 100) : 0;
  const passed = valid && scorePercent >= requiredScore;

  return {
    valid,
    answeredCount,
    totalQuestions,
    correctCount,
    scorePercent,
    passed,
    invalidQuestionIds,
  };
}

export interface LessonCompletionCheck {
  canComplete: boolean;
  isExercisePassed: boolean;
  isQuizPassed: boolean;
  quizScore: number;
  requiredQuizScore: number;
  missingReasons: string[];
}

export function checkLessonCompletionEligibility(params: {
  isExercisePassed: boolean;
  quizScore?: number;
  requiredQuizScore?: number;
  language?: AppLanguage;
}): LessonCompletionCheck {
  const isEn = params.language === 'en';
  const requiredQuizScore = params.requiredQuizScore ?? REQUIRED_QUIZ_SCORE;
  const quizScore = params.quizScore ?? 0;
  const isExercisePassed = Boolean(params.isExercisePassed);
  const isQuizPassed = quizScore >= requiredQuizScore;
  const missingReasons: string[] = [];

  if (!isExercisePassed) {
    missingReasons.push(
      isEn
        ? 'Complete and pass the interactive coding exercise in the editor (Section 5 — 100% of checks).'
        : 'Rozwiąż i zalicz ćwiczenie praktyczne w edytorze kodu (Sekcja 5 — 100% testów).'
    );
  }
  if (!isQuizPassed) {
    missingReasons.push(
      isEn
        ? `Pass the knowledge quiz with at least ${requiredQuizScore}% (your score: ${quizScore}%).`
        : `Zdaj test wiedzy (Quiz) z wynikiem co najmniej ${requiredQuizScore}% (Twój wynik: ${quizScore}%).`
    );
  }

  return {
    canComplete: isExercisePassed && isQuizPassed,
    isExercisePassed,
    isQuizPassed,
    quizScore,
    requiredQuizScore,
    missingReasons,
  };
}

function checkHtmlAttributeInOpeningTag(
  cleanHtml: string,
  attrName: string,
  attrVal: string | null
): boolean {
  const openingTags = cleanHtml.match(/<[a-zA-Z][a-zA-Z0-9-]*\s+[^>]*>/g) || [];
  const escapedAttr = escapeRegExp(attrName);

  for (const tag of openingTags) {
    if (attrVal) {
      const escapedVal = escapeRegExp(attrVal);
      const regex = new RegExp(
        `\\s${escapedAttr}\\s*=\\s*(?:["'][^"']*${escapedVal}[^"']*["']|${escapedVal}(?=\\s|>|/))`,
        'i'
      );
      if (regex.test(tag)) return true;
    } else {
      const regex = new RegExp(
        `\\s${escapedAttr}(?:\\s*=\\s*(?:["'][^"']+["']|[^\\s"'=<>]+)|(?=\\s|/|>))`,
        'i'
      );
      if (regex.test(tag)) return true;
    }
  }
  return false;
}

export interface SandboxedJsEvalResult {
  ok: boolean;
  passed: boolean;
  logs: string[];
  errors: string[];
  timedOut?: boolean;
  isolationEngine?: 'iframe-csp-sandbox' | 'node-vm-context' | 'static-guard';
  errorMessage?: string;
}

/**
 * Synchronous isolated assertion runner backed by Node's V8 `node:vm` realm
 * (`codeGeneration: { strings: false, wasm: false }` + 350ms hard CPU timeout).
 * Never executes untrusted code via main-thread `new Function()`.
 * In browsers, use `validateExerciseCodeAsync` which runs inside a null-origin
 * CSP `<iframe sandbox="allow-scripts">`.
 */
export function executeSandboxedJsAssertion(
  html: string,
  userJs: string,
  assertionExpr: string,
  language: AppLanguage = 'pl',
  runtimeMode: ExerciseRuntimeMode = 'web'
): SandboxedJsEvalResult {
  return executeInIsolatedNodeVm({
    html,
    userJs,
    assertionExpr,
    runtimeMode,
    language,
  });
}

export function validateExerciseCode(
  exercise: InteractiveExercise,
  code: { html: string; css: string; js: string },
  language: AppLanguage = 'pl'
): ValidationSummary {
  const isEn = language === 'en';
  const cleanHtml = stripCodeComments(code?.html || '', 'html');
  const cleanCss = stripCodeComments(code?.css || '', 'css');
  const cleanJs = stripCodeComments(code?.js || '', 'js');
  const results: RuleResult[] = [];

  const normalizedHtml = cleanHtml.toLowerCase();
  const hasAnyHtmlTag = /<[a-zA-Z!][a-zA-Z0-9-]*[\s>/]/.test(cleanHtml);
  const rawNormalizedCss = cleanCss.toLowerCase().replace(/\s+/g, ' ');
  const canonicalCss = normalizeCssSnippet(cleanCss);
  const hasCssRuleBlock = cleanCss.includes('{') && cleanCss.includes('}');
  const normalizedJs = cleanJs.toLowerCase();
  const jsWithoutStrings = stripJsStringLiterals(normalizedJs);

  for (const rule of exercise.rules) {
    let passed = false;
    let message: string | undefined;

    switch (rule.ruleType) {
      case 'html_contains': {
        const targetClean = rule.target.toLowerCase();
        passed = hasAnyHtmlTag && normalizedHtml.includes(targetClean);
        if (!passed) {
          message = isEn
            ? `Missing expected snippet: "${rule.target}"`
            : `Brak oczekiwanego fragmentu: "${rule.target}"`;
        }
        break;
      }

      case 'html_tag_exists': {
        const tag = rule.target.toLowerCase().trim();
        const escapedTag = escapeRegExp(tag);
        const openTagRegex = new RegExp(`<${escapedTag}(?:\\s[^>]*)?>`, 'i');
        const hasOpenTag = openTagRegex.test(cleanHtml);
        const hasCloseTag =
          HTML_VOID_TAGS.has(tag) || new RegExp(`</${escapedTag}\\s*>`, 'i').test(cleanHtml);
        passed = hasOpenTag && hasCloseTag;
        if (!passed) {
          message = isEn
            ? `Missing required <${rule.target}> tag in HTML structure`
            : `Brak wymaganego znacznika <${rule.target}> w strukturze HTML`;
        }
        break;
      }

      case 'html_attr_exists': {
        const attrName = rule.target.toLowerCase().trim();
        const attrVal = rule.param ? rule.param.toLowerCase().trim() : null;
        passed = checkHtmlAttributeInOpeningTag(cleanHtml, attrName, attrVal);
        if (!passed) {
          if (attrVal) {
            message = isEn
              ? `Missing attribute ${attrName} containing "${rule.param}"`
              : `Brak atrybutu ${attrName} zawierającego "${rule.param}"`;
          } else {
            message = isEn ? `Missing attribute ${attrName}` : `Brak atrybutu ${attrName}`;
          }
        }
        break;
      }

      case 'html_table_structure':
        passed = hasLessonTableStructure(cleanHtml);
        break;

      case 'css_layout_scope':
        passed = hasResponsiveStack(cleanCss);
        break;

      case 'css_selector_declaration': {
        passed = hasCssDeclaration(cleanCss, rule.target, rule.param ?? '');
        if (!passed) {
          message = isEn
            ? `Set ${rule.param} on ${rule.target}.`
            : `Ustaw ${rule.param} w regule ${rule.target}.`;
        }
        break;
      }

      case 'css_contains': {
        const rawTarget = rule.target.toLowerCase().replace(/\s+/g, ' ').trim();
        const canonicalTarget = normalizeCssSnippet(rule.target);
        passed =
          hasCssRuleBlock &&
          (rawNormalizedCss.includes(rawTarget) ||
            (canonicalTarget.length > 0 && canonicalCss.includes(canonicalTarget)));
        if (!passed) {
          message = isEn
            ? `CSS stylesheet should include rule: "${rule.target}"`
            : `Reguła CSS powinna zawierać definicję: "${rule.target}"`;
        }
        break;
      }

      case 'js_contains': {
        const jsTarget = rule.target.toLowerCase().trim();
        if (JS_RESERVED_KEYWORDS.has(jsTarget)) {
          passed = new RegExp(`\\b${escapeRegExp(jsTarget)}\\b`, 'i').test(jsWithoutStrings);
        } else {
          passed = normalizedJs.includes(jsTarget);
        }
        if (!passed) {
          message = isEn
            ? `JavaScript code should include: "${rule.target}"`
            : `Kod JavaScript powinien zawierać: "${rule.target}"`;
        }
        break;
      }

      case 'js_runtime_assert': {
        const runtimeMode = detectExerciseRuntimeMode(exercise);
        const evalRes = executeSandboxedJsAssertion(
          cleanHtml,
          cleanJs,
          rule.target,
          language,
          runtimeMode
        );
        passed = evalRes.ok && evalRes.passed;
        if (!passed) {
          message =
            evalRes.errorMessage ||
            (isEn
              ? `Runtime check failed: ${rule.description}`
              : `Test uruchomieniowy niezaliczony: ${rule.description}`);
        }
        break;
      }

      case 'js_console_output': {
        const runtimeMode = detectExerciseRuntimeMode(exercise);
        const expectedOut = rule.target.toLowerCase();
        const evalRes = executeSandboxedJsAssertion(
          cleanHtml,
          cleanJs,
          `__logs.some((line) => String(line).toLowerCase().includes(${JSON.stringify(expectedOut)}))`,
          language,
          runtimeMode
        );
        passed = evalRes.ok && evalRes.passed;
        if (!passed) {
          message =
            evalRes.errorMessage ||
            (isEn
              ? `Expected console.log output containing "${rule.target}"`
              : `Oczekiwano wyniku w console.log zawierającego "${rule.target}"`);
        }
        break;
      }

      case 'ts_typecheck_pass': {
        const runtimeMode = detectExerciseRuntimeMode(exercise);
        const tsMode = runtimeMode === 'react-tsx' ? 'react-tsx' : 'typescript';
        const tsCheck = checkTypeScriptTypes(code?.js || '', tsMode, language);
        const requiredSymbol = rule.target?.trim();
        const hasRequiredSymbol =
          !requiredSymbol ||
          requiredSymbol === 'strict' ||
          cleanJs.toLowerCase().includes(requiredSymbol.toLowerCase());
        passed = tsCheck.ok && hasRequiredSymbol;
        if (!passed) {
          const firstDiag = tsCheck.diagnostics[0];
          message = firstDiag
            ? `${firstDiag.code} (L${firstDiag.line}): ${firstDiag.message}`
            : isEn
            ? `Missing required TypeScript declaration: "${requiredSymbol}"`
            : `Brak wymaganej deklaracji TypeScript: "${requiredSymbol}"`;
        }
        break;
      }

      case 'react_render_assert': {
        const tsCheck = checkTypeScriptTypes(code?.js || '', 'react-tsx', language);
        if (!tsCheck.ok) {
          const firstDiag = tsCheck.diagnostics[0];
          passed = false;
          message = firstDiag
            ? `${firstDiag.code} (L${firstDiag.line}): ${firstDiag.message}`
            : isEn
            ? 'React/TSX compilation failed'
            : 'Kompilacja React/TSX nie powiodła się';
          break;
        }
        const evalRes = executeSandboxedJsAssertion(
          cleanHtml || '<div id="root"></div>',
          code?.js || '',
          rule.target,
          language,
          'react-tsx'
        );
        passed = evalRes.ok && evalRes.passed;
        if (!passed) {
          message =
            evalRes.errorMessage ||
            (isEn
              ? `React component test failed: ${rule.description}`
              : `Test komponentu React niezaliczony: ${rule.description}`);
        }
        break;
      }

      default:
        passed = false;
        message = isEn ? 'Unsupported verification check' : 'Nieobsługiwany typ weryfikacji';
    }

    results.push({
      id: rule.id,
      description: rule.description,
      passed,
      message,
    });
  }

  if ((exercise.id.startsWith("ex-html") || exercise.id === "ex-css-2") && results.every(r => r.passed)) {
    const message = checkLessonMarkup(exercise.id, cleanHtml, isEn);
    if (message) results.push({ id: exercise.id + "-structure", description: message, passed: false, message });
  }
  const passedCount = results.filter((r) => r.passed).length;
  const totalCount = results.length;
  const allPassed = totalCount > 0 && passedCount === totalCount;

  return {
    allPassed,
    passedCount,
    totalCount,
    results,
  };
}

async function validateSqlLesson(id: string, sql: string): Promise<PostgresExerciseResult> {
  if (!sql.trim() || sql.length > 12_000) return { passed: false };
  if (typeof window === 'undefined') {
    const { runPostgresExercise } = await import('./postgresExercise');
    return runPostgresExercise(id, sql);
  }
  return new Promise(resolve => {
    const worker = new Worker(new URL('./postgresExerciseWorker.ts', import.meta.url), { type: 'module' });
    const finish = (result: PostgresExerciseResult) => {
      window.clearTimeout(timer);
      worker.terminate();
      resolve(result);
    };
    const timer = window.setTimeout(
      () => finish({ passed: false, error: 'PostgreSQL: timeout' }), 12_000,
    );
    worker.onmessage = ({ data }: MessageEvent<PostgresExerciseResult>) => finish(data);
    worker.onerror = () => finish({ passed: false, error: 'PostgreSQL: worker unavailable' });
    worker.postMessage({ id, sql });
  });
}

async function validateStateExhaustiveness(source: string): Promise<import('./typeScriptExhaustiveness').ExhaustivenessResult> {
  if (!source.trim()) return 'missing_state';
  if (source.length > 12_000) return 'invalid_types';
  if (typeof window === 'undefined') {
    // The browser loads the compiler only in its dedicated worker.
    const checker = './typeScriptExhaustiveness.ts';
    const [{ readFile }, { createRequire }, { checkStateExhaustiveness }] = await Promise.all([
      import('node:fs/promises'), import('node:module'),
      import(/* @vite-ignore */ checker) as Promise<typeof import('./typeScriptExhaustiveness')>,
    ]);
    const resolve = createRequire(import.meta.url).resolve;
    const libraries = await Promise.all(['lib.es5.d.ts', 'lib.decorators.d.ts', 'lib.decorators.legacy.d.ts'].map(
      async name => [name, await readFile(resolve('typescript-exercise/lib/' + name), 'utf8')],
    ));
    return checkStateExhaustiveness(source, Object.fromEntries(libraries));
  }
  return new Promise(resolve => {
    const worker = new Worker(new URL('./typeScriptExhaustivenessWorker.ts', import.meta.url), { type: 'module' });
    const finish = (result: import('./typeScriptExhaustiveness').ExhaustivenessResult) => {
      window.clearTimeout(timer);
      worker.terminate();
      resolve(result);
    };
    const timer = window.setTimeout(() => finish('unavailable'), 12_000);
    worker.onmessage = ({ data }) => finish(data);
    worker.onerror = () => finish('unavailable');
    worker.postMessage(source);
  });
}

/**
 * Truly isolated asynchronous validator for browser execution.
 * Runs static HTML/CSS/TypeScript checks locally, and executes ALL runtime/React
 * assertions inside an ephemeral null-origin CSP `<iframe sandbox="allow-scripts">`
 * with hard timeout teardown (never touching the host window or main thread).
 */
export async function validateExerciseCodeAsync(
  exercise: InteractiveExercise,
  code: { html: string; css: string; js: string },
  language: AppLanguage = 'pl'
): Promise<ValidationSummary> {
  const exhaustiveRule = exercise.rules.find(rule =>
    rule.ruleType === 'ts_typecheck_pass' && rule.param === 'exhaustive-state',
  );
  const baseline = await validateBaseExercise(exercise, code, language);
  if (!exhaustiveRule) return baseline;

  const result = await validateStateExhaustiveness(code?.js || '').catch(() => 'unavailable' as const);
  if (result === 'passed') return baseline;
  const messages = {
    invalid_types: ['Kod musi przejść sprawdzanie typów w trybie strict.', 'The code must pass type checking in strict mode.'],
    missing_state: ['Zachowaj deklarację unii type State.', 'Keep the type State union declaration.'],
    incomplete_check: ['Dodanie nowego statusu musi wywołać błąd kompilatora w nieobsłużonej ścieżce.', 'Adding a status must cause a compiler error on the unhandled path.'],
    unavailable: ['Nie udało się uruchomić kompilatora TypeScript. Sprawdź ponownie.', 'The TypeScript compiler could not start. Try checking again.'],
  };
  const message = messages[result][language === 'en' ? 1 : 0];
  const results = baseline.results.map(rule => rule.id === exhaustiveRule.id ? { ...rule, passed: false, message } : rule);
  return { ...baseline, results, passedCount: results.filter(rule => rule.passed).length, allPassed: false };
}

async function validateBaseExercise(
  exercise: InteractiveExercise,
  code: { html: string; css: string; js: string },
  language: AppLanguage
): Promise<ValidationSummary> {
  const scopedCss = exercise.rules.filter(rule => rule.ruleType === 'css_selector_declaration');
  if (scopedCss.length > 0 && typeof window !== 'undefined') {
    const baseline = validateExerciseCode(exercise, code, language);
    if (!baseline.allPassed) return baseline;
    const browserCheck = await executeInIsolatedIframe({
      html: code.html,
      css: code.css,
      userJs: '',
      language,
      assertions: scopedCss.map(rule => {
        const [property, value] = (rule.param ?? '').split(':').map(part => part.trim());
        return {
          id: rule.id,
          expr: `Array.from(document.querySelectorAll(${JSON.stringify(rule.target)})).some(element => getComputedStyle(element).getPropertyValue(${JSON.stringify(property)}) === ${JSON.stringify(value)})`,
        };
      }),
    });
    const ruleIds = new Set(scopedCss.map(rule => rule.id));
    const results = baseline.results.map(result => {
      if (!ruleIds.has(result.id) || (browserCheck.ok && browserCheck.results[result.id]?.passed)) return result;
      return { ...result, passed: false, message: language === 'en'
        ? 'Check that the code applies to the element in the preview and no other style overrides it.'
        : 'Sprawdź, czy styl działa na elemencie w podglądzie i czy inna reguła go nie nadpisuje.' };
    });
    const passedCount = results.filter(result => result.passed).length;
    return { ...baseline, results, passedCount, allPassed: results.every(result => result.passed) };
  }
  const layoutRule = exercise.rules.find(rule => rule.ruleType === 'css_layout_scope');
  if (layoutRule && typeof window !== 'undefined') {
    const scenarios = [[767, 'column'], [768, 'row']] as const;
    const checks = await Promise.all(scenarios.map(async ([width, direction]) => {
      const result = await executeInIsolatedIframe({
        html: stripCodeComments(code.html || '', 'html'),
        css: code.css,
        userJs: '',
        viewportWidth: width,
        language,
        assertions: [{
          id: layoutRule.id,
          expr: '(() => { const element = document.querySelector(".stack-container"); const style = element && getComputedStyle(element); return style?.display === "flex" && style.flexDirection === ' + JSON.stringify(direction) + '; })()',
        }],
      });
      return result;
    }));
    const passedInBrowser = checks.every(result => result.ok && result.results[layoutRule.id]?.passed === true);
    const layoutError = checks.find(result => !result.ok && !result.timedOut)?.errorMessage;
    const baseline = validateExerciseCode(exercise, code, language);
    const results = baseline.results.map(result => result.id === layoutRule.id
      ? { ...result, passed: result.passed && passedInBrowser, message: layoutError ?? result.message }
      : result
    );
    const passedCount = results.filter(result => result.passed).length;
    return { allPassed: passedCount === results.length, passedCount, totalCount: results.length, results };
  }
  if (exercise.sqlLesson) {
    const result = await validateSqlLesson(exercise.sqlLesson, code?.js || '');
    const passed = result.passed;
    const rows = result.rows;
    const feedback = result.issue === 'required_relation'
      ? (language === 'en'
        ? 'The profile_id column must reject both NULL and IDs that do not exist in profiles.'
        : 'Kolumna profile_id musi odrzucać NULL oraz identyfikatory, których nie ma w profiles.')
      : result.issue === 'missing_rollback'
        ? (language === 'en'
          ? 'Commit both sides of the transfer together, then attempt the additional debit and roll it back.'
          : 'Zatwierdź oba kroki przelewu razem, a następnie wykonaj próbne obciążenie i je wycofaj.')
        : undefined;
    const message = result.error ?? feedback ?? (rows?.length
      ? JSON.stringify(rows).slice(0, 360)
      : undefined);
    return {
      allPassed: passed,
      passedCount: Number(passed),
      totalCount: 1,
      results: [{ ...exercise.rules[0], passed, message }],
    };
  }
  const isEn = language === 'en';
  const runtimeMode = detectExerciseRuntimeMode(exercise);
  const runtimeRuleTypes = new Set(['js_runtime_assert', 'js_console_output', 'react_render_assert']);
  const runtimeRules = exercise.rules.filter((r) => runtimeRuleTypes.has(r.ruleType));

  // If no runtime rules or running in Node (no window), run the V8 VM / static validator directly
  if (runtimeRules.length === 0 || typeof window === 'undefined') {
    return validateExerciseCode(exercise, code, language);
  }

  const staticOnlyExercise: InteractiveExercise = {
    ...exercise,
    rules: exercise.rules.filter((r) => !runtimeRuleTypes.has(r.ruleType)),
  };
  const staticSummary =
    staticOnlyExercise.rules.length > 0
      ? validateExerciseCode(staticOnlyExercise, code, language)
      : { allPassed: true, passedCount: 0, totalCount: 0, results: [] };
  const staticById = new Map(staticSummary.results.map((r) => [r.id, r]));

  const assertions = runtimeRules.map((rule) => {
    if (rule.ruleType === 'js_console_output') {
      const expectedOut = rule.target.toLowerCase();
      return {
        id: rule.id,
        expr: `__logs.some((line) => String(line).toLowerCase().includes(${JSON.stringify(expectedOut)}))`,
      };
    }
    return {
      id: rule.id,
      expr: rule.target,
    };
  });

  // For React TSX rules, verify static TypeScript types first
  let tsPrecheckError: string | undefined;
  if (runtimeMode === 'react-tsx' || runtimeMode === 'typescript') {
    const tsCheck = checkTypeScriptTypes(code?.js || '', runtimeMode, language);
    if (!tsCheck.ok && tsCheck.diagnostics[0]) {
      const d = tsCheck.diagnostics[0];
      tsPrecheckError = `${d.code} (L${d.line}): ${d.message}`;
    }
  }

  const iframeRun = tsPrecheckError
    ? { ok: false, results: {} as Record<string, { passed: boolean; errorMessage?: string }>, logs: [], errors: [tsPrecheckError] }
    : await executeInIsolatedIframe({
        html: code?.html || (runtimeMode === 'react-tsx' ? '<div id="root"></div>' : ''),
        userJs: code?.js || '',
        assertions,
        runtimeMode,
        language,
        timeoutMs: 1200,
      });

  const results: RuleResult[] = exercise.rules.map((rule) => {
    if (!runtimeRuleTypes.has(rule.ruleType)) {
      return staticById.get(rule.id)!;
    }
    if (tsPrecheckError) {
      return {
        id: rule.id,
        description: rule.description,
        passed: false,
        message: tsPrecheckError,
      };
    }
    const res = iframeRun.results[rule.id];
    const passed = Boolean(res?.passed);
    let message: string | undefined;
    if (!passed) {
      if (res?.errorMessage) {
        message = res.errorMessage;
      } else if (rule.ruleType === 'js_console_output') {
        message = isEn
          ? `Expected console.log output containing "${rule.target}"`
          : `Oczekiwano wyniku w console.log zawierającego "${rule.target}"`;
      } else {
        message = isEn
          ? `Isolated runtime check failed: ${rule.description}`
          : `Test w izolowanej piaskownicy niezaliczony: ${rule.description}`;
      }
    }
    return {
      id: rule.id,
      description: rule.description,
      passed,
      message,
    };
  });

  const passedCount = results.filter((r) => r.passed).length;
  const totalCount = results.length;
  return {
    allPassed: totalCount > 0 && passedCount === totalCount,
    passedCount,
    totalCount,
    results,
  };
}

const PROJECT_VERIFICATION_SPECS: Record<string, InteractiveExercise> = {
  'proj-1': {
    id: 'verify-proj-1',
    title: 'Weryfikacja Projektu #1: Osobista Strona Portfolio Programisty',
    instructions: 'Zbuduj semantyczne portfolio: dodaj nawigację <nav>, formularz kontaktowy <form> z polem <input> oraz w CSS zdefiniuj układ Flexbox/Grid (display: flex lub display: grid).',
    task: 'Uzupełnij kod HTML o tagi <nav>, <form>, <footer> oraz dodaj w CSS regułę display: flex (lub grid).',
    starterCode: {
      html: `<header>\n  <h1>Jan Kowalski — Junior Full Stack Developer</h1>\n  <!-- Etap 1: Dodaj tutaj nawigację <nav> z linkami -->\n</header>\n<main>\n  <section id="projekty">\n    <h2>Wybrane Projekty</h2>\n  </section>\n  <!-- Etap 2: Dodaj sekcję kontaktową z formularzem <form> oraz stopkę <footer> -->\n</main>`,
      css: `body {\n  font-family: system-ui, sans-serif;\n  margin: 0;\n  padding: 20px;\n}\n/* Etap 3: Dodaj układ elastyczny (np. display: flex;) dla nagłówka lub kart */`,
      js: `console.log("Inicjalizacja portfolio...");`,
    },
    solutionCode: {
      html: `<header>\n  <h1>Jan Kowalski — Junior Full Stack Developer</h1>\n  <nav aria-label="Główna nawigacja">\n    <a href="#projekty">Projekty</a>\n    <a href="#kontakt">Kontakt</a>\n  </nav>\n</header>\n<main>\n  <section id="projekty">\n    <h2>Wybrane Projekty</h2>\n  </section>\n  <section id="kontakt">\n    <form id="contactForm">\n      <label for="email">E-mail</label>\n      <input id="email" type="email" required />\n      <button type="submit">Wyślij</button>\n    </form>\n  </section>\n</main>\n<footer>\n  <p>© 2026 Jan Kowalski</p>\n</footer>`,
      css: `body {\n  font-family: system-ui, sans-serif;\n  margin: 0;\n  padding: 20px;\n}\nheader {\n  display: flex;\n  justify-content: space-between;\n  align-items: center;\n}`,
      js: `console.log("Portfolio gotowe!");`,
    },
    hints: [
      'Etap 1: W pliku index.html dodaj znacznik <nav> wewnątrz <header>.',
      'Etap 2: Dodaj formularz <form> oraz znacznik <footer> na dole dokumentu HTML.',
      'Etap 3: W pliku styles.css użyj właściwości display: flex;',
    ],
    rules: [
      { id: 'p1-s1', description: 'Etap 1: Nawigacja semantyczna <nav> w strukturze HTML', ruleType: 'html_tag_exists', target: 'nav' },
      { id: 'p1-s2', description: 'Etap 2: Formularz kontaktowy <form> i stopka <footer>', ruleType: 'html_tag_exists', target: 'form' },
      { id: 'p1-s3', description: 'Etap 3: Zastosowanie układu Flexbox (display: flex) w CSS', ruleType: 'css_contains', target: 'display: flex' },
    ],
  },
  'proj-2': {
    id: 'verify-proj-2',
    title: 'Weryfikacja Projektu #2: Responsywna Strona Firmowa SaaS',
    instructions: 'Zbuduj stronę SaaS: stwórz sekcję Hero z przyciskiem CTA, siatkę CSS Grid (display: grid) dla kart cennika oraz sekcję FAQ z natywnym akordeonem <details> i <summary>.',
    task: 'Dodaj w HTML akordeon <details> + <summary>, a w CSS zdefiniuj siatkę display: grid.',
    starterCode: {
      html: `<header class="hero">\n  <h1>CloudPulse SaaS</h1>\n  <button type="button">Rozpocznij za darmo</button>\n</header>\n<section class="pricing">\n  <!-- Etap 1 i 2: Karty cennika i funkcji -->\n  <div class="card">Plan Starter</div>\n  <div class="card">Plan Pro</div>\n</section>\n<!-- Etap 3: Dodaj sekcję FAQ wykorzystującą znaczniki <details> oraz <summary> -->`,
      css: `.hero {\n  padding: 32px;\n  background: #0f172a;\n  color: white;\n}\n/* Etap 2: Zdefiniuj dla .pricing układ CSS Grid (display: grid;) */`,
      js: `console.log("SaaS Landing załadowany");`,
    },
    solutionCode: {
      html: `<header class="hero">\n  <h1>CloudPulse SaaS</h1>\n  <button type="button">Rozpocznij za darmo</button>\n</header>\n<section class="pricing">\n  <div class="card">Plan Starter</div>\n  <div class="card">Plan Pro</div>\n</section>\n<section class="faq">\n  <details>\n    <summary>Jak działa okres próbny?</summary>\n    <p>Przez 14 dni testujesz wszystkie funkcje za darmo.</p>\n  </details>\n</section>`,
      css: `.hero {\n  padding: 32px;\n  background: #0f172a;\n  color: white;\n}\n.pricing {\n  display: grid;\n  grid-template-columns: repeat(2, 1fr);\n  gap: 16px;\n}`,
      js: `console.log("SaaS Landing załadowany");`,
    },
    hints: [
      'W index.html dodaj element <details> zawierający <summary>Pytanie</summary>.',
      'W styles.css dla klasy .pricing ustaw display: grid;',
    ],
    rules: [
      { id: 'p2-s1', description: 'Etap 1: Sekcja Hero z przyciskiem akcji <button>', ruleType: 'html_tag_exists', target: 'button' },
      { id: 'p2-s2', description: 'Etap 2: Układ wielokolumnowy CSS Grid (display: grid)', ruleType: 'css_contains', target: 'display: grid' },
      { id: 'p2-s3', description: 'Etap 3: Natywny akordeon FAQ (<details> i <summary>)', ruleType: 'html_tag_exists', target: 'details' },
    ],
  },
  'proj-3': {
    id: 'verify-proj-3',
    title: 'Weryfikacja Projektu #3: Kalkulator Programistyczny i Konwerter',
    instructions: 'Zaimplementuj silnik kalkulatora: wyświetlacz w HTML, konwersję systemów liczbowych za pomocą .toString(2) lub .toString(16) w JS oraz zapis historii w localStorage.',
    task: 'W pliku app.js użyj metody toString(2) do konwersji binarnej oraz localStorage do zapisu historii.',
    starterCode: {
      html: `<div class="calculator">\n  <input id="display" type="text" readonly value="42" />\n  <div id="binaryOutput">BIN: </div>\n  <button id="convertBtn" type="button">Przelicz BIN / HEX</button>\n</div>`,
      css: `.calculator { max-width: 320px; padding: 20px; background: #1e293b; color: white; border-radius: 12px; }`,
      js: `// Etap 1: Pobierz wartość i przelicz na system binarny używając .toString(2)\n// Etap 2: Obsłuż zdarzenie addEventListener\n// Etap 3: Zapisz wynik w localStorage`,
    },
    solutionCode: {
      html: `<div class="calculator">\n  <input id="display" type="text" readonly value="42" />\n  <div id="binaryOutput">BIN: </div>\n  <button id="convertBtn" type="button">Przelicz BIN / HEX</button>\n</div>`,
      css: `.calculator { max-width: 320px; padding: 20px; background: #1e293b; color: white; border-radius: 12px; }`,
      js: `const btn = document.getElementById('convertBtn');\nbtn.addEventListener('click', () => {\n  const val = Number(document.getElementById('display').value);\n  const bin = val.toString(2);\n  document.getElementById('binaryOutput').textContent = 'BIN: ' + bin;\n  localStorage.setItem('calc_history', JSON.stringify([bin]));\n});`,
    },
    hints: [
      'W app.js użyj addEventListener do obsługi kliknięcia przycisku.',
      'Wywołaj .toString(2) na liczbie, aby uzyskać zapis binarny.',
      'Wywołaj localStorage.setItem(...), aby zapisać historię obliczeń.',
    ],
    rules: [
      { id: 'p3-s1', description: 'Etap 1: Konwersja na system binarny (.toString(2)) w JS', ruleType: 'js_contains', target: 'tostring(2)' },
      { id: 'p3-s2', description: 'Etap 2: Podpięcie zdarzeń interfejsu (addEventListener)', ruleType: 'js_contains', target: 'addeventlistener' },
      { id: 'p3-s3', description: 'Etap 3: Zapis historii obliczeń w localStorage', ruleType: 'js_contains', target: 'localstorage' },
    ],
  },
  'proj-4': {
    id: 'verify-proj-4',
    title: 'TaskFlow — działający model tablicy',
    instructions: 'Zbuduj createTaskBoard(storage), które zwraca addTask(title), moveTask(id, status) i listTasks(). addTask zwraca zadanie { id, title, status: "todo" } albo null dla pustego tytułu. moveTask zwraca true po poprawnej zmianie i false dla nieznanego ID lub statusu. Statusy to todo, doing i done. Zapisuj zmiany w storage i odczytaj je przy tworzeniu kolejnej tablicy.',
    task: 'Dodaj zadanie, przenieś je do innej kolumny i odtwórz stan z pamięci po ponownym uruchomieniu.',
    starterCode: {
      html: '<main><h1>TaskFlow</h1></main>',
      css: 'body { font-family: system-ui, sans-serif; padding: 1rem; }',
      js: `function createTaskBoard(storage) {
  function addTask(title) {
    // Normalize the title, create a task and save the board.
    return null;
  }

  function moveTask(id, status) {
    // Check the task and status before updating the board.
    return false;
  }

  function listTasks() {
    return [];
  }

  return { addTask, moveTask, listTasks };
}`,
    },
    solutionCode: {
      html: '<main><h1>TaskFlow</h1></main>',
      css: 'body { font-family: system-ui, sans-serif; padding: 1rem; }',
      js: `function createTaskBoard(storage) {
  const key = 'taskflow-tasks';
  const tasks = JSON.parse(storage.getItem(key) ?? '[]');
  let nextId = tasks.reduce((max, task) => Math.max(max, task.id), 0) + 1;

  function save() {
    storage.setItem(key, JSON.stringify(tasks));
  }

  function addTask(title) {
    const clean = title.trim();
    if (!clean) return null;
    const task = { id: nextId++, title: clean, status: 'todo' };
    tasks.push(task);
    save();
    return { ...task };
  }

  function moveTask(id, status) {
    const task = tasks.find(item => item.id === id);
    if (!task || !['todo', 'doing', 'done'].includes(status)) return false;
    task.status = status;
    save();
    return true;
  }

  function listTasks() {
    return tasks.map(task => ({ ...task }));
  }

  return { addTask, moveTask, listTasks };
}`,
    },
    hints: [
      'Tytuł oczyść przez trim(). Zwróć null, jeśli po usunięciu spacji jest pusty.',
      'Zapisz listę po dodaniu lub przeniesieniu zadania. Użyj tego samego klucza przy odczycie i zapisie.',
      'Po odczycie zapisanych zadań wygeneruj ID, które jeszcze nie występuje na tablicy.',
    ],
    rules: [
      {
        id: 'p4-s1',
        description: 'Dodaje zadanie do todo i odrzuca pusty tytuł.',
        ruleType: 'js_runtime_assert',
        target: `(() => {
          const board = createTaskBoard({ getItem: () => null, setItem() {} });
          if (board.addTask('   ') !== null) return false;
          const task = board.addTask('  Napraw menu  ');
          const second = board.addTask('Write a test');
          const tasks = board.listTasks();
          return task?.title === 'Napraw menu' && task.status === 'todo' &&
            task.id != null && second?.id != null && second.id !== task.id &&
            tasks.length === 2 && tasks.some(item => item.id === task.id);
        })()`,
      },
      {
        id: 'p4-s2',
        description: 'Przenosi wskazane zadanie i odrzuca błędny status lub ID.',
        ruleType: 'js_runtime_assert',
        target: `(() => {
          const board = createTaskBoard({ getItem: () => null, setItem() {} });
          const first = board.addTask('First');
          const second = board.addTask('Second');
          if (!first || !second || board.moveTask(second.id, 'doing') !== true ||
              board.moveTask(second.id, 'done') !== true ||
              board.moveTask(second.id, 'missing-column') !== false ||
              board.moveTask('unknown-id', 'done') !== false) return false;
          const tasks = board.listTasks();
          return tasks.length === 2 && tasks.find(task => task.id === first.id)?.status === 'todo' &&
            tasks.find(task => task.id === second.id)?.status === 'done';
        })()`,
      },
      {
        id: 'p4-s3',
        description: 'Po ponownym utworzeniu tablicy odczytuje zadanie i jego kolumnę z pamięci.',
        ruleType: 'js_runtime_assert',
        target: `(() => {
          const values = new Map();
          const storage = {
            getItem: key => values.get(key) ?? null,
            setItem: (key, value) => values.set(key, String(value)),
          };
          const board = createTaskBoard(storage);
          const task = board.addTask('Review changes');
          if (!task || board.moveTask(task.id, 'doing') !== true) return false;
          const reopened = createTaskBoard(storage);
          const restored = reopened.listTasks();
          if (restored.length !== 1 || restored[0].id !== task.id ||
              restored[0].title !== task.title || restored[0].status !== 'doing') return false;
          const next = reopened.addTask('Next task');
          return next?.id != null && next.id !== task.id &&
            createTaskBoard(storage).listTasks().length === 2;
        })()`,
      },
    ],
  },
  'proj-5': {
    id: 'verify-proj-5',
    title: 'Weryfikacja Projektu #5: WeatherSphere — Pogodynka z Zewnętrznym API',
    instructions: 'Zaimplementuj asynchroniczne pobieranie prognozy pogody: funkcja async/await z wywołaniem fetch() oraz blokiem try/catch do bezpiecznej obsługi błędów sieciowych.',
    task: 'W pliku app.js napisz funkcję async wykorzystującą fetch(), await oraz blok try / catch.',
    starterCode: {
      html: `<div class="weather-app">\n  <input id="cityInput" placeholder="Wpisz miasto (np. Warszawa)" />\n  <button id="searchBtn" type="button">Sprawdź pogodę</button>\n  <div id="weatherResult"></div>\n</div>`,
      css: `.weather-app { padding: 20px; border-radius: 12px; background: #eff6ff; }`,
      js: `// Etap 1: Stwórz funkcję async pobierającą dane przez fetch()\n// Etap 2: Użyj słowa kluczowego await\n// Etap 3: Zabezpiecz zapytanie blokiem try / catch`,
    },
    solutionCode: {
      html: `<div class="weather-app">\n  <input id="cityInput" placeholder="Wpisz miasto (np. Warszawa)" />\n  <button id="searchBtn" type="button">Sprawdź pogodę</button>\n  <div id="weatherResult"></div>\n</div>`,
      css: `.weather-app { padding: 20px; border-radius: 12px; background: #eff6ff; }`,
      js: `async function fetchWeather(city) {\n  try {\n    const res = await fetch('https://api.open-meteo.com/v1/forecast?latitude=52.23&longitude=21.01');\n    const data = await res.json();\n    return data;\n  } catch (err) {\n    console.error('Błąd sieci:', err);\n  }\n}`,
    },
    hints: [
      'Zadeklaruj funkcję jako async function fetchWeather() { ... }',
      'Wewnątrz użyj bloku try { const res = await fetch(...); } catch (err) { ... }',
    ],
    rules: [
      { id: 'p5-s1', description: 'Etap 1: Deklaracja funkcji asynchronicznej (async / await)', ruleType: 'js_contains', target: 'async' },
      { id: 'p5-s2', description: 'Etap 2: Komunikacja HTTP za pomocą Fetch API (fetch)', ruleType: 'js_contains', target: 'fetch(' },
      { id: 'p5-s3', description: 'Etap 3: Obsługa błędów sieciowych w bloku try / catch', ruleType: 'js_contains', target: 'catch' },
    ],
  },
  'proj-6': {
    id: 'verify-proj-6',
    title: 'Weryfikacja Projektu #6: PulseAnalytics — Dashboard Analityczny',
    instructions: 'Zaimplementuj logikę analityczną dashboardu: tabela transakcji <table> w HTML, obliczanie sumy przychodów metodą .reduce() oraz filtrowanie rekordów metodą .filter() w JS.',
    task: 'Dodaj tabelę <table> w HTML oraz użyj metod .filter() i .reduce() do agregacji KPI w JS.',
    starterCode: {
      html: `<div class="dashboard">\n  <h2>PulseAnalytics KPI</h2>\n  <!-- Etap 1: Dodaj tabelę <table> z nagłówkami transakcji -->\n</div>`,
      css: `.dashboard { padding: 16px; font-family: system-ui, sans-serif; }`,
      js: `const transactions = [\n  { id: 1, amount: 1200, status: 'PAID' },\n  { id: 2, amount: 850, status: 'PAID' },\n  { id: 3, amount: 300, status: 'PENDING' }\n];\n// Etap 2: Przefiltruj opłacone transakcje metodą .filter()\n// Etap 3: Oblicz łączny przychód metodą .reduce()`,
    },
    solutionCode: {
      html: `<div class="dashboard">\n  <h2>PulseAnalytics KPI</h2>\n  <table>\n    <thead><tr><th>ID</th><th>Kwota</th></tr></thead>\n    <tbody><tr><td>#1</td><td>1200 PLN</td></tr></tbody>\n  </table>\n</div>`,
      css: `.dashboard { padding: 16px; font-family: system-ui, sans-serif; }`,
      js: `const transactions = [\n  { id: 1, amount: 1200, status: 'PAID' },\n  { id: 2, amount: 850, status: 'PAID' },\n  { id: 3, amount: 300, status: 'PENDING' }\n];\nconst paid = transactions.filter((t) => t.status === 'PAID');\nconst totalRevenue = paid.reduce((acc, t) => acc + t.amount, 0);\nconsole.log('Przychód KPI:', totalRevenue);`,
    },
    hints: [
      'W pliku index.html umieść znacznik <table>.',
      'W pliku app.js użyj transactions.filter(...) oraz .reduce(...).',
    ],
    rules: [
      { id: 'p6-s1', description: 'Etap 1: Struktura tabeli danych <table> w widoku analitycznym', ruleType: 'html_tag_exists', target: 'table' },
      { id: 'p6-s2', description: 'Etap 2: Filtrowanie danych transakcyjnych metodą .filter()', ruleType: 'js_contains', target: '.filter(' },
      { id: 'p6-s3', description: 'Etap 3: Agregacja wskaźników KPI metodą .reduce()', ruleType: 'js_contains', target: '.reduce(' },
    ],
  },
  'proj-7': {
    id: 'verify-proj-7',
    title: 'Weryfikacja Projektu #7: SecureGate — System Uwierzytelniania JWT & RBAC',
    instructions: 'Zaimplementuj logikę zabezpieczeń backendu: haszowanie haseł (bcrypt), generowanie/weryfikację tokena JWT oraz konfigurację bezpiecznego ciasteczka HttpOnly.',
    task: 'W kodzie JS zaimplementuj obsługę bcrypt, jwt oraz flagi bezpieczeństwa httpOnly.',
    starterCode: {
      html: `<div class="security-panel">\n  <h2>SecureGate Auth Inspector</h2>\n  <p>Status modułu autoryzacji JWT + RBAC</p>\n</div>`,
      css: `.security-panel { padding: 16px; background: #0f172a; color: #e2e8f0; border-radius: 8px; }`,
      js: `// Etap 1: Haszowanie hasła z użyciem bcrypt\n// Etap 2: Podpisanie lub weryfikacja tokena jwt\n// Etap 3: Konfiguracja ciasteczka z flagą httpOnly: true`,
    },
    solutionCode: {
      html: `<div class="security-panel">\n  <h2>SecureGate Auth Inspector</h2>\n  <p>Status modułu autoryzacji JWT + RBAC</p>\n</div>`,
      css: `.security-panel { padding: 16px; background: #0f172a; color: #e2e8f0; border-radius: 8px; }`,
      js: `const authConfig = {\n  hashPassword: (pwd) => 'bcrypt_hashed_' + pwd,\n  signToken: (payload) => 'jwt_token_' + JSON.stringify(payload),\n  cookieOptions: { httpOnly: true, secure: true, sameSite: 'strict' }\n};\nconsole.log('Konfiguracja zabezpieczeń:', authConfig);`,
    },
    hints: [
      'W pliku app.js uwzględnij wywołanie lub konfigurację bcrypt, jwt oraz flagę httpOnly.',
    ],
    rules: [
      { id: 'p7-s1', description: 'Etap 1: Haszowanie haseł z użyciem modułu bcrypt', ruleType: 'js_contains', target: 'bcrypt' },
      { id: 'p7-s2', description: 'Etap 2: Obsługa tokenów dostępowych JWT (jwt)', ruleType: 'js_contains', target: 'jwt' },
      { id: 'p7-s3', description: 'Etap 3: Zabezpieczenie Refresh Tokena flagą httpOnly', ruleType: 'js_contains', target: 'httponly' },
    ],
  },
  'proj-8': {
    id: 'verify-proj-8',
    title: 'Weryfikacja Projektu #8: DevChronicle — Blog Techniczny z CMS',
    instructions: 'Zbuduj moduł publikacji artykułów: semantyczny tag <article> w HTML, generator przyjaznych adresów URL (slug) oraz funkcję sanityzacji chroniącą przed XSS w JS.',
    task: 'Dodaj tag <article> w HTML, a w JS zaimplementuj generowanie pola slug oraz neutralizację tagów <script> (replace).',
    starterCode: {
      html: `<main>\n  <!-- Etap 1: Umieść artykuł w semantycznym znaczniku <article> -->\n  <div class="post">Wpis na blogu</div>\n</main>`,
      css: `article { max-width: 680px; margin: 0 auto; line-height: 1.7; }`,
      js: `// Etap 2: Wygeneruj przyjazny adres URL (slug) z tytułu artykułu\n// Etap 3: Zastosuj metodę .replace() do neutralizacji niebezpiecznych znaczników (ochrona XSS)`,
    },
    solutionCode: {
      html: `<main>\n  <article class="post">\n    <h1>Architektura Prisma ORM</h1>\n    <p>Treść artykułu technicznego...</p>\n  </article>\n</main>`,
      css: `article { max-width: 680px; margin: 0 auto; line-height: 1.7; }`,
      js: `function createPost(title, rawComment) {\n  const slug = title.toLowerCase().replace(/\\s+/g, '-');\n  const safeComment = rawComment.replace(/</g, '&lt;');\n  return { slug, safeComment };\n}\nconsole.log(createPost('Kurs Full Stack', 'Super wpis!'));`,
    },
    hints: [
      'W HTML zamień <div class="post"> na semantyczny znacznik <article>.',
      'W JS zdefiniuj zmienną lub pole slug oraz użyj metody .replace(...).',
    ],
    rules: [
      { id: 'p8-s1', description: 'Etap 1: Semantyczny kontener artykułu <article> w HTML', ruleType: 'html_tag_exists', target: 'article' },
      { id: 'p8-s2', description: 'Etap 2: Generator przyjaznego adresu URL (slug)', ruleType: 'js_contains', target: 'slug' },
      { id: 'p8-s3', description: 'Etap 3: Transformacja i sanityzacja tekstu metodą .replace()', ruleType: 'js_contains', target: '.replace(' },
    ],
  },
  'proj-9': {
    id: 'verify-proj-9',
    title: 'Weryfikacja Projektu #9: CodeMarket — Sklep E-Commerce & Stripe',
    instructions: 'Zaimplementuj logikę koszyka i płatności: obliczanie sumy zamówienia (.reduce), tworzenie sesji PaymentIntent (paymentIntent) oraz weryfikację webhooka Stripe.',
    task: 'W pliku app.js uzupełnij kalkulację koszyka (.reduce), obsługę paymentIntent oraz weryfikację webhook.',
    starterCode: {
      html: `<section class="checkout">\n  <h2>Koszyk CodeMarket</h2>\n  <button id="payBtn" type="button">Zapłać przez Stripe</button>\n</section>`,
      css: `.checkout { padding: 20px; border: 1px solid #cbd5e1; border-radius: 12px; }`,
      js: `const cart = [{ title: 'Kurs TypeScript', price: 149 }, { title: 'Kurs Node.js', price: 199 }];\n// Etap 1: Oblicz sumę koszyka metodą .reduce()\n// Etap 2: Utwórz obiekt paymentIntent\n// Etap 3: Dodaj obsługę zdarzenia webhook`,
    },
    solutionCode: {
      html: `<section class="checkout">\n  <h2>Koszyk CodeMarket</h2>\n  <button id="payBtn" type="button">Zapłać przez Stripe</button>\n</section>`,
      css: `.checkout { padding: 20px; border: 1px solid #cbd5e1; border-radius: 12px; }`,
      js: `const cart = [{ title: 'Kurs TypeScript', price: 149 }, { title: 'Kurs Node.js', price: 199 }];\nconst total = cart.reduce((sum, item) => sum + item.price, 0);\nconst paymentIntent = { amount: total * 100, currency: 'pln', status: 'succeeded' };\nfunction handleStripeWebhook(webhookEvent) {\n  return webhookEvent.type === 'payment_intent.succeeded';\n}\nconsole.log('Suma:', total, paymentIntent);`,
    },
    hints: [
      'Oblicz sumę za pomocą cart.reduce((sum, item) => sum + item.price, 0).',
      'Zdefiniuj zmienną paymentIntent oraz funkcję obsługującą webhook.',
    ],
    rules: [
      { id: 'p9-s1', description: 'Etap 1: Kalkulacja wartości koszyka metodą .reduce()', ruleType: 'js_contains', target: '.reduce(' },
      { id: 'p9-s2', description: 'Etap 2: Inicjalizacja transakcji Stripe (paymentIntent)', ruleType: 'js_contains', target: 'paymentintent' },
      { id: 'p9-s3', description: 'Etap 3: Weryfikacja powiadomień bramki płatniczej (webhook)', ruleType: 'js_contains', target: 'webhook' },
    ],
  },
  'proj-10': {
    id: 'verify-proj-10',
    title: 'Weryfikacja Projektu #10: TeamSync — Aplikacja B2B SaaS Multi-Tenant',
    instructions: 'Zaimplementuj izolację danych Multi-Tenant: sprawdzanie identyfikatora organizacji (tenantId), macierz ról użytkowników (role) oraz blokadę limitu planu subskrypcyjnego.',
    task: 'W pliku app.js dodaj weryfikację klucza tenantId, sprawdzanie roli (role) oraz limitu miejsc (maxSeats / limit).',
    starterCode: {
      html: `<div class="tenant-workspace">\n  <h2>TeamSync B2B Workspace</h2>\n</div>`,
      css: `.tenant-workspace { padding: 20px; background: #f8fafc; border-radius: 10px; }`,
      js: `// Etap 1: Izolacja zapytań po identyfikatorze organizacji (tenantId)\n// Etap 2: Walidacja uprawnień RBAC na podstawie pola role\n// Etap 3: Sprawdzanie limitu miejsc w planie subskrypcyjnym (limit)`,
    },
    solutionCode: {
      html: `<div class="tenant-workspace">\n  <h2>TeamSync B2B Workspace</h2>\n</div>`,
      css: `.tenant-workspace { padding: 20px; background: #f8fafc; border-radius: 10px; }`,
      js: `function canInviteMember(user, organization) {\n  if (user.tenantId !== organization.tenantId) return false;\n  if (user.role !== 'owner' && user.role !== 'admin') return false;\n  return organization.membersCount < organization.limit;\n}\nconsole.log('Multi-tenant guard ready');`,
    },
    hints: [
      'Sprawdź zgodność tenantId, uprawnienia role oraz limit planu (limit).',
    ],
    rules: [
      { id: 'p10-s1', description: 'Etap 1: Izolacja danych organizacji (tenantId)', ruleType: 'js_contains', target: 'tenantid' },
      { id: 'p10-s2', description: 'Etap 2: Kontrola dostępu oparta na rolach (role)', ruleType: 'js_contains', target: 'role' },
      { id: 'p10-s3', description: 'Etap 3: Egzekwowanie limitów planu taryfowego (limit)', ruleType: 'js_contains', target: 'limit' },
    ],
  },
  'proj-11': {
    id: 'verify-proj-11',
    title: 'Weryfikacja Projektu #11: CollabBoard — Czat i Współdzielona Tablica Realtime',
    instructions: 'Zbuduj moduł współpracy na żywo: dodaj w HTML element płótna <canvas>, a w JS pobierz kontekst rysowania getContext("2d") i obsłuż emisję zdarzeń WebSocket (emit / socket).',
    task: 'Umieść znacznik <canvas> w HTML, a w JS wywołaj getContext("2d") oraz obsługę komunikatów socket.',
    starterCode: {
      html: `<div class="collab-room">\n  <h3>Pokój projektowy #architektura</h3>\n  <!-- Etap 2: Dodaj element <canvas id="board"></canvas> -->\n</div>`,
      css: `canvas { border: 2px solid #4f46e5; border-radius: 8px; background: #ffffff; }`,
      js: `// Etap 1: Skonfiguruj połączenie lub zdarzenie socket\n// Etap 2: Pobierz kontekst płótna za pomocą getContext('2d')`,
    },
    solutionCode: {
      html: `<div class="collab-room">\n  <h3>Pokój projektowy #architektura</h3>\n  <canvas id="board" width="400" height="220"></canvas>\n</div>`,
      css: `canvas { border: 2px solid #4f46e5; border-radius: 8px; background: #ffffff; }`,
      js: `const canvas = document.getElementById('board');\nconst ctx = canvas.getContext('2d');\nconst socket = { emit: (event, payload) => console.log('WS emit:', event, payload) };\nsocket.emit('draw_line', { x: 10, y: 20 });`,
    },
    hints: [
      'Dodaj znacznik <canvas id="board"></canvas> w pliku index.html.',
      'W pliku app.js wywołaj getContext("2d") oraz zdefiniuj komunikację przez obiekt socket.',
    ],
    rules: [
      { id: 'p11-s1', description: 'Etap 1: Komunikacja dwukierunkowa WebSocket (socket)', ruleType: 'js_contains', target: 'socket' },
      { id: 'p11-s2', description: 'Etap 2: Element współdzielonego płótna <canvas> w HTML', ruleType: 'html_tag_exists', target: 'canvas' },
      { id: 'p11-s3', description: 'Etap 3: Inicjalizacja silnika rysowania 2D (getContext)', ruleType: 'js_contains', target: 'getcontext' },
    ],
  },
  'proj-12': {
    id: 'verify-proj-12',
    title: 'Weryfikacja Projektu #12: Capstone Full Stack Production App',
    instructions: 'Skonfiguruj architekturę produkcyjną Capstone: warstwa prezentacji z <main>, obsługiwany endpoint healthcheck (/api/health), zmienne środowiskowe (process.env) oraz konteneryzacja Docker.',
    task: 'Dodaj <main> w HTML oraz skonfiguruj w JS odwołanie do process.env, endpointu /api/health i konfiguracji docker.',
    starterCode: {
      html: `<!-- Etap 1: Zbuduj główny kontener aplikacji <main> -->\n<div class="capstone-shell">\n  <h1>Full Stack Capstone Production</h1>\n</div>`,
      css: `main { padding: 24px; max-width: 960px; margin: 0 auto; }`,
      js: `// Etap 2: Odczytaj konfigurację ze zmiennych środowiskowych process.env\n// Etap 3: Zdefiniuj endpoint monitoringu zdrowia aplikacji '/api/health'\n// Etap 4: Zdefiniuj deskryptor kontenera docker`,
    },
    solutionCode: {
      html: `<main class="capstone-shell">\n  <h1>Full Stack Capstone Production</h1>\n  <p>Status klastra: Online</p>\n</main>`,
      css: `main { padding: 24px; max-width: 960px; margin: 0 auto; }`,
      js: `const process = { env: { NODE_ENV: 'production', PORT: '3000' } };\nconst deploymentConfig = {\n  env: process.env.NODE_ENV,\n  healthEndpoint: '/api/health',\n  containerRuntime: 'docker-compose up -d'\n};\nconsole.log('Capstone Ready:', deploymentConfig);`,
    },
    hints: [
      'W HTML użyj semantycznego kontenera <main>.',
      'W JS odwołaj się do process.env, ścieżki /api/health oraz konfiguracji docker.',
    ],
    rules: [
      { id: 'p12-s1', description: 'Etap 1: Semantyczny kontener główny <main> w warstwie UI', ruleType: 'html_tag_exists', target: 'main' },
      { id: 'p12-s2', description: 'Etap 2: Konfiguracja zmiennych środowiskowych (process.env)', ruleType: 'js_contains', target: 'process.env' },
      { id: 'p12-s3', description: 'Etap 3: Endpoint diagnostyczny Healthcheck (/api/health)', ruleType: 'js_contains', target: '/api/health' },
      { id: 'p12-s4', description: 'Etap 4: Specyfikacja uruchomieniowa kontenera (docker)', ruleType: 'js_contains', target: 'docker' },
    ],
  },
};

const PROJECT_VERIFICATION_EN: Record<
  string,
  {
    title: string;
    instructions: string;
    task: string;
    hints: string[];
    rules: Record<string, string>;
  }
> = {
  'proj-1': {
    title: 'Project #1 Verification: Personal Developer Portfolio Website',
    instructions: 'Build a semantic portfolio: add a <nav> bar, a <form> contact section with inputs, and define a Flexbox or Grid layout (display: flex or display: grid) in CSS.',
    task: 'Complete HTML with <nav> and <form>, and add a display: flex rule in CSS.',
    hints: [
      'Stage 1: Inside index.html, add a <nav> tag inside <header>.',
      'Stage 2: Add a contact <form> and <footer> section at the bottom of your HTML.',
      'Stage 3: Add display: flex; inside styles.css.',
    ],
    rules: {
      'p1-s1': 'Stage 1: Semantic navigation <nav> in HTML structure',
      'p1-s2': 'Stage 2: Contact form <form> present in markup',
      'p1-s3': 'Stage 3: Responsive Flexbox layout (display: flex) in CSS',
    },
  },
  'proj-2': {
    title: 'Project #2 Verification: Responsive SaaS Company Landing Page',
    instructions: 'Build a SaaS landing page: create a Hero CTA button, a CSS Grid (display: grid) feature/pricing layout, and a native FAQ accordion with <details> and <summary>.',
    task: 'Add a <details> + <summary> accordion in HTML and define display: grid in CSS.',
    hints: [
      'In index.html add a <details> element containing a <summary>Question</summary>.',
      'In styles.css add display: grid; for .pricing.',
    ],
    rules: {
      'p2-s1': 'Stage 1: Hero section with CTA <button>',
      'p2-s2': 'Stage 2: Multi-column CSS Grid layout (display: grid)',
      'p2-s3': 'Stage 3: Native FAQ accordion (<details>)',
    },
  },
  'proj-3': {
    title: 'Project #3 Verification: Developer Calculator & Base Converter',
    instructions: 'Implement the calculator engine: HTML display, binary/hex numeral conversion with .toString(2), click handler with addEventListener, and persistent localStorage history.',
    task: 'In app.js use .toString(2) for binary conversion, addEventListener, and localStorage to persist history.',
    hints: [
      'In app.js attach a click listener using addEventListener.',
      'Call .toString(2) on a number to compute binary representation.',
      'Call localStorage.setItem(...) to store calculation history.',
    ],
    rules: {
      'p3-s1': 'Stage 1: Binary base conversion (.toString(2)) in JS',
      'p3-s2': 'Stage 2: Interactive button listener (addEventListener)',
      'p3-s3': 'Stage 3: Persist calculation history in localStorage',
    },
  },
  'proj-4': {
    title: 'TaskFlow — Working Board Model',
    instructions: 'Build createTaskBoard(storage), returning addTask(title), moveTask(id, status), and listTasks(). addTask returns a task { id, title, status: "todo" } or null for a blank title. moveTask returns true after a valid move and false for unknown IDs or statuses. Use todo, doing, and done. Save changes to storage and restore them when creating another board.',
    task: 'Add a task, move it to another column, and restore the board from storage after reopening.',
    hints: [
      'Trim the title. Return null if it is blank after trimming.',
      'Save the list after adding or moving a task. Use the same key for reading and writing.',
      'After restoring the board, generate an ID that is not already in use.',
    ],
    rules: {
      'p4-s1': 'Adds a task to todo and rejects a blank title.',
      'p4-s2': 'Moves the selected task and rejects invalid statuses or IDs.',
      'p4-s3': 'Restores the task and its column from storage when reopening the board.',
    },
  },
  'proj-5': {
    title: 'Project #5 Verification: WeatherSphere Forecast App',
    instructions: 'Implement async forecast fetching: an async/await function calling fetch() wrapped inside a try/catch block for safe network error handling.',
    task: 'Write an async function in app.js using fetch(), await, and try / catch error handling.',
    hints: [
      'Declare async function fetchWeather() { ... }',
      'Wrap await fetch(...) inside try { ... } catch (err) { ... }.',
    ],
    rules: {
      'p5-s1': 'Stage 1: Async function declaration (async / await)',
      'p5-s2': 'Stage 2: HTTP requests with Fetch API (fetch())',
      'p5-s3': 'Stage 3: Network error handling inside try / catch',
    },
  },
  'proj-6': {
    title: 'Project #6 Verification: PulseAnalytics Dashboard',
    instructions: 'Implement executive analytics logic: a <table> of transactions in HTML, revenue summation via .reduce(), and record filtering via .filter() in JS.',
    task: 'Add a <table> in HTML and aggregate KPI totals using .filter() and .reduce() in JS.',
    hints: [
      'Place a <table> element inside index.html.',
      'Use transactions.filter(...) and .reduce(...) inside app.js.',
    ],
    rules: {
      'p6-s1': 'Stage 1: Structured transaction <table> in dashboard markup',
      'p6-s2': 'Stage 2: Transaction filtering via .filter()',
      'p6-s3': 'Stage 3: KPI aggregation via .reduce()',
    },
  },
  'proj-7': {
    title: 'Project #7 Verification: SecureGate JWT & RBAC Auth',
    instructions: 'Implement backend security foundations: bcrypt password hashing, JWT token creation/verification, and HttpOnly refresh cookie flags.',
    task: 'In JS implement bcrypt password hashing, jwt handling, and httpOnly cookie flag configuration.',
    hints: ['Include bcrypt, jwt, and httpOnly configuration inside app.js.'],
    rules: {
      'p7-s1': 'Stage 1: Password hashing with bcrypt',
      'p7-s2': 'Stage 2: JWT access/refresh token logic (jwt)',
      'p7-s3': 'Stage 3: Refresh token cookie protection with httpOnly',
    },
  },
  'proj-8': {
    title: 'Project #8 Verification: DevChronicle Tech Blog & CMS',
    instructions: 'Build the article publishing workflow: semantic <article> markup in HTML, URL slug generation, and XSS sanitization via .replace() in JS.',
    task: 'Add <article> in HTML, and implement slug formatting plus .replace() XSS sanitization in JS.',
    hints: [
      'Replace <div class="post"> with semantic <article> in HTML.',
      'Define slug generation and sanitize strings using .replace(...) in JS.',
    ],
    rules: {
      'p8-s1': 'Stage 1: Semantic <article> post wrapper in HTML',
      'p8-s2': 'Stage 2: SEO-friendly URL slug helper (slug)',
      'p8-s3': 'Stage 3: Input transformation & XSS neutralization via .replace()',
    },
  },
  'proj-9': {
    title: 'Project #9 Verification: CodeMarket E-Commerce & Stripe',
    instructions: 'Implement cart checkout logic: compute cart total with .reduce(), create a PaymentIntent object, and handle Stripe webhook events.',
    task: 'Complete cart calculation (.reduce), paymentIntent setup, and webhook handling in app.js.',
    hints: [
      'Sum cart items via cart.reduce((sum, item) => sum + item.price, 0).',
      'Define paymentIntent and a handler function checking webhook events.',
    ],
    rules: {
      'p9-s1': 'Stage 1: Cart subtotal aggregation with .reduce()',
      'p9-s2': 'Stage 2: Stripe transaction initialization (paymentIntent)',
      'p9-s3': 'Stage 3: Payment gateway webhook verification (webhook)',
    },
  },
  'proj-10': {
    title: 'Project #10 Verification: TeamSync Multi-Tenant B2B SaaS',
    instructions: 'Implement Multi-Tenant data isolation: scope queries by organization tenantId, enforce RBAC role checks, and validate subscription seat limits.',
    task: 'Add tenantId scoping, role verification, and seat limit enforcement in app.js.',
    hints: ['Check matching tenantId, RBAC role permission, and plan seat limit in app.js.'],
    rules: {
      'p10-s1': 'Stage 1: Organization tenant isolation (tenantId)',
      'p10-s2': 'Stage 2: Role-Based Access Control (role)',
      'p10-s3': 'Stage 3: Subscription seat quota enforcement (limit)',
    },
  },
  'proj-11': {
    title: 'Project #11 Verification: CollabBoard Live Chat & Whiteboard',
    instructions: 'Build real-time collaboration: add a <canvas> element in HTML, acquire getContext("2d") in JS, and wire WebSocket socket event emission.',
    task: 'Add <canvas> in HTML, and invoke getContext("2d") plus socket messaging in JS.',
    hints: [
      'Place <canvas id="board"></canvas> inside index.html.',
      'Acquire getContext("2d") and emit drawing events via socket in app.js.',
    ],
    rules: {
      'p11-s1': 'Stage 1: Bidirectional WebSocket messaging (socket)',
      'p11-s2': 'Stage 2: Shared HTML5 <canvas> element',
      'p11-s3': 'Stage 3: 2D drawing engine context (getContext)',
    },
  },
  'proj-12': {
    title: 'Project #12 Verification: Capstone Full Stack Production App',
    instructions: 'Configure production Capstone deployment architecture: semantic <main> shell, /api/health readiness endpoint, process.env config, and Docker runtime config.',
    task: 'Add <main> in HTML and configure process.env, /api/health, and docker deployment settings in JS.',
    hints: [
      'Use semantic <main> inside index.html.',
      'Reference process.env, /api/health, and docker runtime setup in JS.',
    ],
    rules: {
      'p12-s1': 'Stage 1: Semantic <main> container in UI shell',
      'p12-s2': 'Stage 2: Environment variable configuration (process.env)',
      'p12-s3': 'Stage 3: Healthcheck diagnostic endpoint (/api/health)',
      'p12-s4': 'Stage 4: Container deployment runtime spec (docker)',
    },
  },
};

// The repository's state module is self-contained. Run its declarations as a
// script in the same isolated runner used by the in-app workshop.
export function getTaskFlowRepositoryScript(source: string): string {
  return source.replace(/^([ \t]*)export[ \t]+(?=(?:class|function|const|let)[ \t])/gm, '$1');
}

export function getProjectInteractiveExercise(
  project: Project,
  language: AppLanguage = 'pl'
): InteractiveExercise {
  const spec = PROJECT_VERIFICATION_SPECS[project.id];
  if (spec) {
    if (language === 'en') {
      const en = PROJECT_VERIFICATION_EN[project.id];
      if (en) {
        return {
          ...spec,
          title: en.title,
          instructions: en.instructions,
          task: en.task,
          hints: en.hints,
          rules: spec.rules.map((r) => ({
            ...r,
            description: en.rules[r.id] || r.description,
          })),
        };
      }
    }
    return spec;
  }

  const isEn = language === 'en';
  return {
    id: `verify-${project.id}`,
    title: isEn ? `Project Verification: ${project.title}` : `Weryfikacja Projektu: ${project.title}`,
    instructions: project.description,
    task: isEn
      ? 'Implement the required components and run automated acceptance checks.'
      : 'Zaimplementuj wymagane komponenty i uruchom automatyczne testy akceptacyjne.',
    starterCode: project.starterCode || {
      html: `<div class="project-container">\n  <h1>${project.title}</h1>\n</div>`,
      css: `body { font-family: system-ui, sans-serif; }`,
      js: isEn ? `// Implement project logic` : `// Zaimplementuj logikę projektu`,
    },
    solutionCode: {
      html: `<main class="project-container">\n  <h1>${project.title}</h1>\n</main>`,
      css: `body { font-family: system-ui, sans-serif; display: flex; }`,
      js: isEn ? `console.log("Project verified");` : `console.log("Projekt zweryfikowany");`,
    },
    hints: project.requirements.slice(0, 3),
    rules: [
      {
        id: 'def-1',
        description: isEn ? 'Semantic <main> container in HTML' : 'Semantyczny kontener <main> w HTML',
        ruleType: 'html_tag_exists',
        target: 'main',
      },
      {
        id: 'def-2',
        description: isEn ? 'Flexbox layout in CSS (display: flex)' : 'Układ elastyczny w CSS (display: flex)',
        ruleType: 'css_contains',
        target: 'display: flex',
      },
    ],
  };
}

export function generateSandboxDocument(
  html: string,
  css: string,
  js: string,
  language: AppLanguage = 'pl',
  runtimeMode: ExerciseRuntimeMode = 'web',
  inlineMedia = false
): string {
  const isEn = language === 'en';
  const runtimeErrPrefix = isEn ? 'Runtime Error (line ' : 'Runtime Error (linia ';
  const scriptErrPrefix = isEn ? 'Script execution error: ' : 'Błąd wykonania skryptu: ';

  let preparedJs = js || '';
  let compileErrorBanner = '';
  if (runtimeMode === 'typescript' || runtimeMode === 'react-tsx') {
    const transpiled = transpileTypeScriptAndJsx(preparedJs, runtimeMode, language);
    if (transpiled.ok) {
      preparedJs = transpiled.code;
    } else {
      const msg = transpiled.error || 'TypeScript/JSX compilation error';
      preparedJs = `console.error(${JSON.stringify(msg)});`;
      compileErrorBanner = `<div style="margin:12px 0;padding:12px 14px;border-radius:10px;background:#450a0a;color:#fecaca;border:1px solid #dc2626;font-family:ui-monospace,monospace;font-size:12px;">${msg
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')}</div>`;
    }
  }

  const safeCss = (css || '').replace(/<\/style/gi, '<\\/style');
  const safeJs = preparedJs.replace(/<\/script/gi, '<\\/script');
  const reactRuntimeBlock =
    runtimeMode === 'react-tsx'
      ? `<script>${REACT_SANDBOX_RUNTIME_SCRIPT.replace(/<\/script/gi, '<\\/script')}</script>`
      : '';
  const bodyHtml =
    runtimeMode === 'react-tsx' && !/id\s*=\s*["']root["']/.test(html || '')
      ? `<div id="root"></div>\n${html || ''}`
      : html || '';
  const reactAutoMount =
    runtimeMode === 'react-tsx'
      ? `
      var __rootEl = document.getElementById('root') || document.body;
      if (__rootEl && __rootEl.children && __rootEl.children.length === 0) {
        var __entryComp = typeof __defaultExport === 'function'
          ? __defaultExport
          : (typeof App === 'function' ? App : null);
        if (__entryComp && typeof ReactDOM !== 'undefined') {
          ReactDOM.createRoot(__rootEl).render(React.createElement(__entryComp, null));
        }
      }`
      : '';

  return `<!DOCTYPE html>
<html lang="${language}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="Content-Security-Policy" content="${STRICT_SANDBOX_CSP}${inlineMedia ? " media-src data:;" : ""}">
  <style>
    /* Reset & sensible defaults for exercises */
    *, *::before, *::after { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 16px;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      color: #1e293b;
      background-color: #ffffff;
      line-height: 1.5;
    }
    ${safeCss}
  </style>
  <script>
    (function() {
      function sendToParent(type, message) {
        try {
          window.parent.postMessage({
            source: 'fsda-sandbox',
            type: type,
            data: message
          }, '*');
        } catch (e) {}
      }

      var _log = console.log;
      var _error = console.error;
      var _warn = console.warn;

      console.log = function() {
        var args = Array.prototype.slice.call(arguments);
        _log.apply(console, args);
        sendToParent('log', args.map(function(a) {
          if (typeof a === 'string') return a;
          try { return JSON.stringify(a); } catch (e) { return String(a); }
        }).join(' '));
      };

      console.error = function() {
        var args = Array.prototype.slice.call(arguments);
        _error.apply(console, args);
        sendToParent('error', args.map(function(a) {
          if (typeof a === 'string') return a;
          try { return JSON.stringify(a); } catch (e) { return String(a); }
        }).join(' '));
      };

      console.warn = function() {
        var args = Array.prototype.slice.call(arguments);
        _warn.apply(console, args);
        sendToParent('warn', args.map(function(a) {
          if (typeof a === 'string') return a;
          try { return JSON.stringify(a); } catch (e) { return String(a); }
        }).join(' '));
      };

      window.onerror = function(msg, url, lineNo) {
        sendToParent('error', '${runtimeErrPrefix}' + lineNo + '): ' + msg);
        return false;
      };
    })();
  </script>
  ${reactRuntimeBlock}
</head>
<body>
  ${compileErrorBanner}
  ${bodyHtml}

  <script>
    try {
      'use strict';
      ${safeJs}
      ${reactAutoMount}
    } catch(err) {
      console.error('${scriptErrPrefix}' + (err.message || err));
    }
  </script>
</body>
</html>`;
}
