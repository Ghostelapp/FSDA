import test from 'node:test';
import assert from 'node:assert/strict';
import { MODULES_DATA } from '../data/modulesData';
import { PROJECTS_DATA } from '../data/projectsData';
import { MODULE_EXAMS, getModuleExam } from '../data/moduleExams';
import { executeInIsolatedNodeVm, STRICT_SANDBOX_CSP } from './sandboxExecutor';
import { checkTypeScriptTypes, transpileTypeScriptAndJsx } from './tsReactRuntime';
import { generateSandboxDocument, validateExerciseCodeAsync } from './codeRunner';
import { buildTieredExercise, getLessonDifficulty } from './exerciseDifficulty';
import { auditCurriculumTranslations } from './translationAudit';

test('Pillar 1: isolated node:vm sandbox blocks eval, Function escapes, host globals, and infinite loops', () => {
  const evalAttempt = executeInIsolatedNodeVm({
    html: '',
    userJs: 'const x = eval("1 + 1");',
    assertionExpr: 'x === 2',
    runtimeMode: 'web',
    language: 'en',
  });
  assert.equal(evalAttempt.ok, false);
  assert.equal(evalAttempt.passed, false);

  const protoEscape = executeInIsolatedNodeVm({
    html: '',
    userJs: 'const fn = ({}).constructor.constructor("return 42"); const r = fn();',
    assertionExpr: 'r === 42',
    runtimeMode: 'web',
    language: 'en',
  });
  assert.equal(protoEscape.ok, false);
  assert.equal(protoEscape.passed, false);

  const processAttempt = executeInIsolatedNodeVm({
    html: '',
    userJs: 'const env = process.env;',
    assertionExpr: 'Boolean(env)',
    runtimeMode: 'web',
    language: 'en',
  });
  assert.equal(processAttempt.ok, false);
  assert.equal(processAttempt.passed, false);

  const infiniteLoop = executeInIsolatedNodeVm({
    html: '',
    userJs: 'while (true) {}',
    assertionExpr: 'true',
    runtimeMode: 'web',
    language: 'en',
    timeoutMs: 120,
  });
  assert.equal(infiniteLoop.ok, false);
  assert.equal(infiniteLoop.timedOut, true);

  const validJs = executeInIsolatedNodeVm({
    html: '<button id="btn">0</button>',
    userJs: 'const add = (a, b) => a + b; console.log("sum", add(4, 5));',
    assertionExpr: 'add(4, 5) === 9 && __logs.some(l => l.includes("9"))',
    runtimeMode: 'web',
    language: 'en',
  });
  assert.equal(validJs.ok, true);
  assert.equal(validJs.passed, true);
  assert.equal(validJs.isolationEngine, 'node-vm-context');

  const doc = generateSandboxDocument('<div id="root"></div>', '', 'console.log("ok")', 'en', 'web');
  assert.ok(doc.includes(STRICT_SANDBOX_CSP), 'Sandbox document must embed STRICT_SANDBOX_CSP');
});

test('Pillar 2: TypeScript static checker catches TS2322, TS2345, TS2540, TS2554, TS2741 and passes valid code', () => {
  const validTs = `
    interface User {
      readonly id: number;
      name: string;
    }
    const u: User = { id: 1, name: "Ada" };
    function greet(person: string, count: number): string {
      return person + count;
    }
    const msg: string = greet(u.name, 2);
  `;
  const validRes = checkTypeScriptTypes(validTs, 'typescript', 'en');
  assert.equal(validRes.ok, true, `Expected valid TS to pass, got: ${JSON.stringify(validRes.diagnostics)}`);

  const mismatchRes = checkTypeScriptTypes('const age: number = "twenty";', 'typescript', 'en');
  assert.equal(mismatchRes.ok, false);
  assert.ok(mismatchRes.diagnostics.some((d) => d.code === 'TS2322'));

  const badArgRes = checkTypeScriptTypes(
    'function double(n: number): number { return n * 2; }\ndouble("abc");',
    'typescript',
    'en'
  );
  assert.equal(badArgRes.ok, false);
  assert.ok(badArgRes.diagnostics.some((d) => d.code === 'TS2345'));

  const arityRes = checkTypeScriptTypes(
    'function pair(a: string, b: number): string { return a + b; }\npair("only-one");',
    'typescript',
    'en'
  );
  assert.equal(arityRes.ok, false);
  assert.ok(arityRes.diagnostics.some((d) => d.code === 'TS2554'));

  const readonlyRes = checkTypeScriptTypes(
    'interface Account { readonly id: number; name: string; }\nconst acc: Account = { id: 1, name: "A" };\nacc.id = 2;',
    'typescript',
    'en'
  );
  assert.equal(readonlyRes.ok, false);
  assert.ok(readonlyRes.diagnostics.some((d) => d.code === 'TS2540'));

  const missingPropRes = checkTypeScriptTypes(
    `
      interface BadgeProps { label: string; count: number; }
      function Badge({ label, count }: BadgeProps) { return <span>{label}: {count}</span>; }
      function App() { return <Badge label="Pro" />; }
    `,
    'react-tsx',
    'en'
  );
  assert.equal(missingPropRes.ok, false);
  assert.ok(missingPropRes.diagnostics.some((d) => d.code === 'TS2741'));
});

test('Pillar 2: React TSX runtime compiles, mounts App(), and updates DOM via useState & useEffect on click', () => {
  const tsxSource = `
    import React, { useState, useEffect } from 'react';

    interface CounterProps {
      initial: number;
    }

    function Counter({ initial }: CounterProps) {
      const [count, setCount] = useState<number>(initial);
      useEffect(() => {
        console.log('effect-count:' + count);
      }, [count]);
      return (
        <div>
          <span id="val">{count}</span>
          <button id="inc" onClick={() => setCount((c: number) => c + 1)}>+1</button>
        </div>
      );
    }

    export default function App() {
      return <Counter initial={3} />;
    }
  `;

  const tsCheck = checkTypeScriptTypes(tsxSource, 'react-tsx', 'en');
  assert.equal(tsCheck.ok, true, `Unexpected TSX diagnostics: ${JSON.stringify(tsCheck.diagnostics)}`);

  const transpiled = transpileTypeScriptAndJsx(tsxSource, 'react-tsx', 'en');
  assert.equal(transpiled.ok, true);

  const runRes = executeInIsolatedNodeVm({
    html: '<div id="root"></div>',
    userJs: tsxSource,
    assertionExpr: `(() => {
      const val = document.getElementById('val');
      const btn = document.getElementById('inc');
      if (!val || !btn || val.textContent.trim() !== '3') return false;
      btn.click();
      btn.click();
      return document.getElementById('val').textContent.trim() === '5' && __logs.includes('effect-count:5');
    })()`,
    runtimeMode: 'react-tsx',
    language: 'en',
  });

  assert.equal(runRes.ok, true, runRes.errorMessage);
  assert.equal(runRes.passed, true, 'React counter should mount at 3 and update to 5 after two clicks');
});

test('Pillar 3: difficulty tiers cover all 3 levels and buildTieredExercise adapts scaffolding & hints', () => {
  const allLessons = MODULES_DATA.flatMap((m) => m.lessons);
  const counts = { beginner: 0, intermediate: 0, advanced: 0 };
  for (const lesson of allLessons) {
    counts[getLessonDifficulty(lesson)]++;
  }
  assert.ok(counts.beginner > 0, 'Expected beginner lessons');
  assert.ok(counts.intermediate > 0, 'Expected intermediate lessons');
  assert.ok(counts.advanced > 0, 'Expected advanced lessons');

  const sampleExercise = allLessons.find((l) => l.interactiveExercise.hints.length >= 2)!.interactiveExercise;

  const beg = buildTieredExercise(sampleExercise, 'beginner', 'en');
  assert.equal(beg.hints.length, sampleExercise.hints.length);

  const mid = buildTieredExercise(sampleExercise, 'intermediate', 'en');
  assert.equal(mid.hints.length, 1);

  const adv = buildTieredExercise(sampleExercise, 'advanced', 'en');
  assert.equal(adv.hints.length, 0);
  assert.equal(adv.starterCode.css, '');
});

test('Pillar 4: all 15 independent Module Final Exams pass with solutionCode and fail with starterCode in PL & EN', async () => {
  assert.equal(MODULE_EXAMS.length, 15, 'Expected exactly 15 module final exams');

  for (let modId = 1; modId <= 15; modId++) {
    for (const lang of ['pl', 'en'] as const) {
      const exam = getModuleExam(modId, lang);
      assert.ok(exam, `Missing exam for module ${modId} (${lang})`);
      assert.equal(exam.examMode, true, `Exam ${modId} must have examMode=true`);
      assert.equal(exam.difficulty, 'advanced', `Exam ${modId} must be advanced`);
      assert.equal(exam.hints.length, 0, `Exam ${modId} must have zero hints`);

      const emptyResult = await validateExerciseCodeAsync(exam, exam.starterCode, lang);
      assert.equal(
        emptyResult.allPassed,
        false,
        `Module ${modId} (${lang}) exam unexpectedly passed with empty starterCode`
      );

      const solutionResult = await validateExerciseCodeAsync(exam, exam.solutionCode, lang);
      assert.equal(
        solutionResult.allPassed,
        true,
        `Module ${modId} (${lang}) exam failed with solutionCode: ${JSON.stringify(
          solutionResult.results.filter((r) => !r.passed)
        )}`
      );
    }
  }
});

test('Pillar 5: automated translation audit passes with 0 errors and 0 warnings across entire curriculum', () => {
  const report = auditCurriculumTranslations(MODULES_DATA, PROJECTS_DATA);
  assert.equal(report.checkedModules, 15);
  assert.equal(report.checkedLessons, 100);
  assert.equal(report.checkedExams, 15);
  assert.equal(report.checkedProjects, 12);
  assert.equal(report.errorCount, 0, `Audit errors: ${JSON.stringify(report.issues.slice(0, 10))}`);
  assert.equal(report.warningCount, 0);
  assert.equal(report.passed, true);
});
