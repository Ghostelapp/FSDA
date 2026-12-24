import test from 'node:test';
import assert from 'node:assert/strict';
import {
  REQUIRED_QUIZ_SCORE,
  validateExerciseCode,
  validateExerciseCodeAsync,
  executeSandboxedJsAssertion,
  generateSandboxDocument,
  stripCodeComments,
  checkLessonCompletionEligibility,
  evaluateLessonQuiz,
  getProjectInteractiveExercise,
  getTaskFlowRepositoryScript,
} from './codeRunner';
import { InteractiveExercise } from '../types';
import { MODULES_DATA } from '../data/modulesData';
import { PROJECTS_DATA } from '../data/projectsData';
import { firstReactExercise } from '../data/firstReactExercise';
import { taskFlowPractice } from '../data/taskFlowPractice';
import { localizeModule } from '../locales/curriculumEn';
import {
  JUNIOR_TRACKS,
  JUNIOR_ROBLOX_MISSIONS,
  parseLuauCodeIntoSimConfig,
} from '../data/robloxJuniorData';
import {
  generateRobloxSyncCode,
  computeRobloxStudioSignature,
  generateRobloxStudioPlaceRbxlx,
  parseRobloxStudioFileImport,
  verifyRobloxStudioReceiptOrOutput,
} from './robloxIntegration';

test('validateExerciseCode succeeds when code meets all criteria', () => {
  const mockExercise: InteractiveExercise = {
    id: 'test-ex',
    title: 'Test',
    instructions: 'Dodaj h1',
    task: 'Zrób to',
    starterCode: { html: '', css: '', js: '' },
    solutionCode: { html: '<h1>Witaj</h1>', css: '', js: '' },
    hints: [],
    rules: [
      { id: 'r1', description: 'Musi zawierać znacznik h1', ruleType: 'html_tag_exists', target: 'h1' },
      { id: 'r2', description: 'Musi zawierać tekst Witaj', ruleType: 'html_contains', target: 'Witaj' },
    ],
  };

  const goodCode = { html: '<h1 class="heading">Witaj świecie</h1>', css: '', js: '' };
  const result = validateExerciseCode(mockExercise, goodCode);

  assert.equal(result.allPassed, true);
  assert.equal(result.passedCount, 2);
  assert.equal(result.totalCount, 2);
});

test('validateExerciseCode flags missing requirements with friendly error messages', () => {
  const mockExercise: InteractiveExercise = {
    id: 'test-ex-fail',
    title: 'Test Fail',
    instructions: 'Dodaj formularz',
    task: 'Form',
    starterCode: { html: '', css: '', js: '' },
    solutionCode: { html: '<form action="/api"></form>', css: '', js: '' },
    hints: [],
    rules: [
      { id: 'r1', description: 'Musi zawierać znacznik form', ruleType: 'html_tag_exists', target: 'form' },
      { id: 'r2', description: 'Musi mieć atrybut action', ruleType: 'html_attr_exists', target: 'action', param: '/api' },
    ],
  };

  const incompleteCode = { html: '<div><input type="text"></div>', css: '', js: '' };
  const result = validateExerciseCode(mockExercise, incompleteCode);

  assert.equal(result.allPassed, false);
  assert.equal(result.passedCount, 0);
  assert.ok(result.results[0].message?.includes('<form>'));
});

test('stripCodeComments removes HTML, CSS, and JS comments (including cross-language comment blocks) so comments cannot cheat validation', () => {
  assert.equal(stripCodeComments('<!-- <h1>Fake</h1> --><div>Real</div>', 'html'), '<div>Real</div>');
  assert.equal(stripCodeComments('/* <h1>Fake</h1> */<div>Real</div>', 'html'), '<div>Real</div>');
  assert.equal(stripCodeComments('/* font-size: 2rem; :hover */ .btn {}', 'css').trim(), '.btn {}');
  assert.equal(stripCodeComments('<!-- display: flex --> .btn {}', 'css').trim(), '.btn {}');
  assert.equal(stripCodeComments('// const x = fetch();\n/* async await */\nlet a = 1;', 'js').trim(), 'let a = 1;');
  assert.equal(stripCodeComments('<!-- fetch("/api") -->\nconst url = "https://fsda.tech";', 'js').trim(), 'const url = "https://fsda.tech";');
});

test('validateExerciseCode anti-cheat: blocks unclosed tags, plain-text attribute spoofing, bare CSS without braces, and JS keyword substring/string spoofing', () => {
  const antiCheatExercise: InteractiveExercise = {
    id: 'anti-cheat-ex',
    title: 'Anti-cheat check',
    instructions: 'Test',
    task: 'Test',
    starterCode: { html: '', css: '', js: '' },
    solutionCode: {
      html: '<nav aria-label="Główna"><a href="https://fsda.tech" target="_blank">Start</a></nav>',
      css: '.nav { display: flex; justify-content: space-between; }',
      js: 'const items = [1]; if (items.length) { for (const x of items) { console.log(x); } }',
    },
    hints: [],
    rules: [
      { id: 'ac-1', description: 'Nawigacja <nav>', ruleType: 'html_tag_exists', target: 'nav' },
      { id: 'ac-2', description: 'Atrybut href', ruleType: 'html_attr_exists', target: 'href' },
      { id: 'ac-3', description: 'Atrybut target="_blank"', ruleType: 'html_attr_exists', target: 'target', param: '_blank' },
      { id: 'ac-4', description: 'Flexbox w CSS', ruleType: 'css_contains', target: 'display: flex' },
      { id: 'ac-5', description: 'Pętla for w JS', ruleType: 'js_contains', target: 'for' },
      { id: 'ac-6', description: 'Instrukcja if w JS', ruleType: 'js_contains', target: 'if' },
    ],
  };

  // 1. Cheating attempt: unclosed <nav>, attributes written in plain text <p>, CSS without braces, JS keywords inside identifiers/strings
  const cheatAttempt = validateExerciseCode(antiCheatExercise, {
    html: '<nav><p>href target="_blank"</p><a href="">Empty</a>',
    css: 'display: flex;',
    js: 'let format = "for if"; let shift = 1;',
  });
  assert.equal(cheatAttempt.allPassed, false);
  assert.equal(cheatAttempt.passedCount, 0, 'Every spoofed rule in cheatAttempt must be rejected');

  // 2. Legitimate code with compact CSS formatting (display:flex without space after colon) must pass 100%
  const validCompactCode = validateExerciseCode(antiCheatExercise, {
    html: '<nav aria-label="Main"><a href="/kurs" target="_blank">Kurs</a></nav>',
    css: 'nav{display:flex;justify-content:space-between}',
    js: 'const ok = true;\nif (ok) {\n  for (let i = 0; i < 1; i++) {}\n}',
  });
  assert.equal(validCompactCode.allPassed, true);
  assert.equal(validCompactCode.passedCount, 6);
});

test('evaluateLessonQuiz strictly validates question IDs, option index bounds, and 80% pass threshold', () => {
  const sampleLesson = MODULES_DATA[0].lessons[0];
  assert.equal(sampleLesson.quiz.length, 5);

  // Missing or empty answers fail validation
  assert.equal(evaluateLessonQuiz(sampleLesson, null).valid, false);
  assert.equal(evaluateLessonQuiz(sampleLesson, {}).valid, false);

  // Partial answers (only 2 of 5 answered) fail validation
  const partial: Record<string, number> = {
    [sampleLesson.quiz[0].id]: sampleLesson.quiz[0].correctAnswer,
    [sampleLesson.quiz[1].id]: sampleLesson.quiz[1].correctAnswer,
  };
  const partialEval = evaluateLessonQuiz(sampleLesson, partial);
  assert.equal(partialEval.valid, false);
  assert.equal(partialEval.passed, false);

  // Out-of-bounds option index (e.g. 99 or -1) or extra unknown question key fails validation
  const allCorrect = Object.fromEntries(sampleLesson.quiz.map(q => [q.id, q.correctAnswer]));
  const [first, second] = sampleLesson.quiz;
  for (const invalid of [99, -1, 0.5]) {
    assert.equal(evaluateLessonQuiz(sampleLesson, { ...allCorrect, [first.id]: invalid }).valid, false);
  }
  assert.equal(evaluateLessonQuiz(sampleLesson, { ...allCorrect, fake: 0 }).valid, false);
  const four = { ...allCorrect, [first.id]: (first.correctAnswer + 1) % first.options.length };
  assert.equal(evaluateLessonQuiz(sampleLesson, four).scorePercent, 80);
  assert.equal(evaluateLessonQuiz(sampleLesson, four).passed, true);
  const three = { ...four, [second.id]: (second.correctAnswer + 1) % second.options.length };
  assert.equal(evaluateLessonQuiz(sampleLesson, three).scorePercent, 60);
  assert.equal(evaluateLessonQuiz(sampleLesson, three).passed, false);
  const fullEval = evaluateLessonQuiz(sampleLesson, allCorrect);
  assert.equal(fullEval.valid, true);
  assert.equal(fullEval.scorePercent, 100);
  assert.equal(fullEval.passed, true);
});

test('checkLessonCompletionEligibility blocks self-approval until both exercise and quiz (>= 80%) are passed', () => {
  assert.equal(REQUIRED_QUIZ_SCORE, 80);
  const neither = checkLessonCompletionEligibility({ isExercisePassed: false, quizScore: undefined });
  assert.equal(neither.canComplete, false);
  assert.equal(neither.missingReasons.length, 2);

  const onlyExercise = checkLessonCompletionEligibility({ isExercisePassed: true, quizScore: 67 });
  assert.equal(onlyExercise.canComplete, false);
  assert.equal(onlyExercise.isQuizPassed, false);

  const onlyQuiz = checkLessonCompletionEligibility({ isExercisePassed: false, quizScore: 100 });
  assert.equal(onlyQuiz.canComplete, false);
  assert.equal(onlyQuiz.isQuizPassed, true);

  const bothPassed = checkLessonCompletionEligibility({ isExercisePassed: true, quizScore: 80 });
  assert.equal(bothPassed.canComplete, true);
  assert.equal(bothPassed.missingReasons.length, 0);
});

test('All 100 lessons in MODULES_DATA (PL and EN) have valid quizzes, fail validation on starterCode, and pass 100% on solutionCode', async () => {
  const allLessonsPl = MODULES_DATA.flatMap((m) => m.lessons);
  const allLessonsEn = MODULES_DATA.map((m) => localizeModule(m, 'en')).flatMap((m) => m.lessons);
  assert.equal(allLessonsPl.length, 100);
  assert.equal(allLessonsEn.length, 100);

  for (const lessonsList of [allLessonsPl, allLessonsEn]) {
    for (const lesson of lessonsList) {
      const ex = lesson.interactiveExercise;
      assert.ok(ex, `Lesson ${lesson.id} must have interactiveExercise`);
      assert.ok(ex.rules.length > 0, `Lesson ${lesson.id} must have an exercise verification rule`);

      const starterValidation = await validateExerciseCodeAsync(ex, ex.starterCode);
      assert.equal(
        starterValidation.allPassed,
        false,
        `Lesson ${lesson.id} starterCode should NOT pass validation automatically`
      );

      const solutionValidation = await validateExerciseCodeAsync(ex, ex.solutionCode);
      assert.equal(
        solutionValidation.allPassed,
        true,
        `Lesson ${lesson.id} solutionCode MUST pass all validation rules`
      );

      // Verify quiz integrity
      assert.ok(lesson.quiz.length >= 3, `Lesson ${lesson.id} must have at least 3 quiz questions`);
      const qIds = new Set<string>();
      const perfectAnswers: Record<string, number> = {};
      for (const q of lesson.quiz) {
        assert.equal(qIds.has(q.id), false, `Duplicate question id ${q.id} in lesson ${lesson.id}`);
        qIds.add(q.id);
        assert.ok(q.question.trim().length > 5, `Empty question text in ${lesson.id}/${q.id}`);
        assert.ok(q.options.length >= 3, `Question ${lesson.id}/${q.id} must have at least 3 options`);
        assert.ok(
          Number.isInteger(q.correctAnswer) && q.correctAnswer >= 0 && q.correctAnswer < q.options.length,
          `Invalid correctAnswer index in ${lesson.id}/${q.id}`
        );
        perfectAnswers[q.id] = q.correctAnswer;
      }

      const quizEval = evaluateLessonQuiz(lesson, perfectAnswers);
      assert.equal(quizEval.valid, true);
      assert.equal(quizEval.scorePercent, 100);
      assert.equal(quizEval.passed, true);
    }
  }
});

test('All portfolio projects in PROJECTS_DATA fail validation on starterCode and pass 100% on solutionCode and have full sourceFiles', () => {
  assert.ok(PROJECTS_DATA.length >= 12);

  for (const project of PROJECTS_DATA) {
    assert.ok(
      Array.isArray(project.sourceFiles) && project.sourceFiles.length >= 3,
      `Project ${project.id} must have at least 3 full sourceFiles`
    );
    for (const file of project.sourceFiles) {
      assert.ok(file.path.length > 0, `Project ${project.id} file path cannot be empty`);
      assert.ok(file.code.trim().length > 150, `Project ${project.id} file ${file.path} must contain full code`);
    }

    const ex = getProjectInteractiveExercise(project);
    const starterValidation = validateExerciseCode(ex, ex.starterCode);
    assert.equal(
      starterValidation.allPassed,
      false,
      `Project ${project.id} starterCode should NOT pass validation automatically`
    );

    const solutionValidation = validateExerciseCode(ex, ex.solutionCode);
    assert.equal(
      solutionValidation.allPassed,
      true,
      `Project ${project.id} solutionCode MUST pass all validation rules`
    );
  }
});

test('generateSandboxDocument produces valid HTML with console interception', () => {
  const doc = generateSandboxDocument('<h1>Test</h1>', 'h1 { color: red; }', 'console.log("hello");');
  assert.ok(doc.includes('<!DOCTYPE html>'));
  assert.ok(doc.includes('h1 { color: red; }'));
  assert.ok(doc.includes('<h1>Test</h1>'));
  assert.ok(doc.includes('console.log = function'));
  assert.ok(doc.includes('sendToParent'));
});

test('MODULES_DATA enforces sequential 1..N lesson order, pedagogical progression, and accurate totalXp sums', () => {
  assert.equal(MODULES_DATA.length, 15);
  const seenLessonIds = new Set<string>();

  for (const mod of MODULES_DATA) {
    assert.ok(mod.lessons.length >= 3, `Module ${mod.id} should have at least 3 lessons`);
    const expectedSumXp = mod.lessons.reduce((sum, l) => sum + l.xpReward, 0);
    assert.equal(mod.totalXp, expectedSumXp, `Module ${mod.id} totalXp must equal sum of lesson xpRewards`);

    mod.lessons.forEach((lesson, idx) => {
      assert.equal(lesson.order, idx + 1, `Lesson ${lesson.id} in Module ${mod.id} must have sequential order ${idx + 1}`);
      assert.equal(lesson.moduleId, mod.id);
      assert.equal(seenLessonIds.has(lesson.id), false, `Duplicate lesson id ${lesson.id}`);
      seenLessonIds.add(lesson.id);
    });
  }

  // Verify key pedagogical order fixes:
  // In TypeScript (Mod 6): Type Narrowing (ts-3) comes BEFORE Generics (ts-2)
  const tsIds = MODULES_DATA[5].lessons.map((l) => l.id);
  assert.ok(tsIds.indexOf('ts-3') < tsIds.indexOf('ts-2'));

  // In React (Mod 7): Conditional Rendering & Lists (react-4) and Forms (react-5) come BEFORE Context/useReducer/useMemo (react-3)
  const reactIds = MODULES_DATA[6].lessons.map((l) => l.id);
  assert.ok(reactIds.indexOf('react-4') < reactIds.indexOf('react-3'));
  assert.ok(reactIds.indexOf('react-5') < reactIds.indexOf('react-3'));

  // In Databases (Mod 9): SQL INSERT/UPDATE/DELETE (db-3), JOINs (db-4), and ACID Transactions (db-5) come BEFORE Prisma ORM (db-2)
  const dbIds = MODULES_DATA[8].lessons.map((l) => l.id);
  assert.ok(dbIds.indexOf('db-3') < dbIds.indexOf('db-2'));
  assert.ok(dbIds.indexOf('db-4') < dbIds.indexOf('db-2'));
  assert.ok(dbIds.indexOf('db-5') < dbIds.indexOf('db-2'));

  assert.equal(seenLessonIds.size, 100, 'Full Stack curriculum should have 100 lessons across 15 modules');
  for (const id of ['html-10', 'html-11', 'html-12', 'html-13', 'html-14', 'html-15', 'html-16', 'html-17', 'html-18', 'css-9', 'js-10', 'git-6', 'sec-5', 'fullstack-4', 'fullstack-5', 'test-4', 'devops-4', 'next-4', 'career-4']) {
    assert.ok(seenLessonIds.has(id), `Expected lesson ${id} to be included in MODULES_DATA`);
  }

  // Module 1 introduces Internet, VS Code, Terminal and DevTools BEFORE HTML (Module 2) -> CSS (Module 3) -> JS (Module 4)
  assert.equal(MODULES_DATA[0].id, 1);
  assert.equal(MODULES_DATA[0].lessons[0].id, 'fund-1');
  assert.equal(MODULES_DATA[1].id, 2);
  assert.equal(MODULES_DATA[1].lessons[0].id, 'html-7');
  assert.equal(MODULES_DATA[2].id, 3);
  assert.equal(MODULES_DATA[3].id, 4);
  assert.equal(MODULES_DATA[3].lessons[0].id, 'js-1');
  assert.ok(MODULES_DATA[0].prerequisites[0].toLowerCase().includes('brak'));
  assert.ok(MODULES_DATA[1].prerequisites[0].includes('Moduł 1'));
  assert.ok(MODULES_DATA[2].prerequisites[0].includes('Moduł 2'));
  assert.ok(MODULES_DATA[3].prerequisites[0].includes('Moduł 3'));
});

test('Runtime exercise verification rejects keyword-spoofing cheats and buggy logic while passing alternative valid implementations', () => {
  const byId = new Map(MODULES_DATA.flatMap((m) => m.lessons).map((l) => [l.id, l]));

  // 1. js-1: mere presence of "const", "courseName", "console.log" with wrong values MUST fail
  const js1 = byId.get('js-1')!.interactiveExercise;
  assert.equal(
    validateExerciseCode(js1, {
      ...js1.starterCode,
      js: 'const courseName = "Zly Kurs"; let lessonsCompleted = 99; console.log("nic");',
    }).allPassed,
    false
  );
  // Alternative valid JS (single quotes + template literal) MUST pass
  assert.equal(
    validateExerciseCode(js1, {
      ...js1.starterCode,
      js: "const courseName = 'Full Stack Academy'; let lessonsCompleted = 5; console.log(`${courseName}: ${lessonsCompleted}`);",
    }).allPassed,
    true
  );

  // 2. js-6: hardcoded always-pass function MUST fail; valid ternary/if-else MUST pass
  const js6 = byId.get('js-6')!.interactiveExercise;
  assert.equal(
    validateExerciseCode(js6, {
      ...js6.starterCode,
      js: 'function evaluateExam(points) { if (points >= 0) return "Egzamin zdany!"; else return "Egzamin zdany!"; } console.log(evaluateExam(85));',
    }).allPassed,
    false
  );

  // 3. js-8: arrow function returning width * height MUST pass; broken constant return 20 MUST fail
  const js8 = byId.get('js-8')!.interactiveExercise;
  assert.equal(
    validateExerciseCode(js8, {
      ...js8.starterCode,
      js: 'const calculateArea = () => 20; console.log(calculateArea(5, 4));',
    }).allPassed,
    false
  );
  assert.equal(
    validateExerciseCode(js8, {
      ...js8.starterCode,
      js: 'const calculateArea = (w, h) => w * h; console.log(calculateArea(5, 4));',
    }).allPassed,
    true
  );

  // 4. react-1: mutating state.count++ in place MUST fail immutability assertion
  const react1 = byId.get('react-1')!.interactiveExercise;
  assert.equal(
    validateExerciseCode(react1, {
      ...react1.starterCode,
      js: 'let likeState = { count: 42 }; function incrementLikes(state) { state.count += 1; return state; } const btn = document.querySelector("#likeBtn"); const c = document.querySelector("#likeCount"); btn.addEventListener("click", () => { likeState = incrementLikes(likeState); c.textContent = String(likeState.count); });',
    }).allPassed,
    false
  );

  // 5. react-3: mutating cartReducer via state.push() MUST fail
  const react3 = byId.get('react-3')!.interactiveExercise;
  assert.equal(
    validateExerciseCode(react3, {
      ...react3.starterCode,
      js: 'function cartReducer(state, action) { if (action.type === "ADD") { state.push(action.item); return state; } return []; }',
    }).allPassed,
    false
  );

  // 6. node-1: middleware that always calls next() without checking Authorization MUST fail
  const node1 = byId.get('node-1')!.interactiveExercise;
  assert.equal(
    validateExerciseCode(node1, {
      ...node1.starterCode,
      js: 'function authMiddleware(req, res, next) { next(); }',
    }).allPassed,
    false
  );

  // 7. fullstack-1: static HTML with technology badges and no real API wiring MUST fail
  const fs1 = byId.get('fullstack-1')!.interactiveExercise;
  assert.equal(
    validateExerciseCode(fs1, {
      html: '<div class="fullstack-card"><code>React + Express + PostgreSQL</code><span>End-to-End Type Safety</span></div>',
      css: '',
      js: 'console.log("Static card only");',
    }).allPassed,
    false
  );

  // 8. fullstack-3: webhook handler skipping signature validation or idempotency MUST fail
  const fs3 = byId.get('fullstack-3')!.interactiveExercise;
  assert.equal(
    validateExerciseCode(fs3, {
      ...fs3.starterCode,
      js: 'function handleStripeWebhook(event, sig, secret, ids) { return { status: 200, duplicate: false, activated: true }; }',
    }).allPassed,
    false
  );
});

test('executeSandboxedJsAssertion blocks unsafe global/prototype escapes while allowing valid ES6 class constructors', () => {
  assert.equal(executeSandboxedJsAssertion('', 'const x = window.location;', 'true').ok, false);
  assert.equal(executeSandboxedJsAssertion('', 'const x = globalThis;', 'true').ok, false);
  assert.equal(executeSandboxedJsAssertion('', 'const x = "".constructor.constructor("return 1")();', 'true').ok, false);
  assert.equal(executeSandboxedJsAssertion('', 'const c = document.cookie;', 'true').ok, false);

  const classResult = executeSandboxedJsAssertion(
    '',
    'class CustomErr extends Error { constructor(code, msg) { super(msg); this.code = code; } }',
    'new CustomErr(404, "Missing").code === 404'
  );
  assert.equal(classResult.ok, true);
  assert.equal(classResult.passed, true);
});

test('FSDA Curriculum Audit Gates: zero all-zero quiz lessons, EN/PL theory depth >= 55%, and priority/clarify accuracy', () => {
  const countNonCodeWords = (md: string) =>
    md
      .replace(/```[\s\S]*?```/g, ' ')
      .replace(/`[^`]*`/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 1).length;

  const allLessonsPl = MODULES_DATA.flatMap((m) => m.lessons);
  const allLessonsEn = MODULES_DATA.map((m) => localizeModule(m, 'en')).flatMap((m) => m.lessons);
  const plById = new Map(allLessonsPl.map((l) => [l.id, l]));
  const enById = new Map(allLessonsEn.map((l) => [l.id, l]));

  for (const lesson of allLessonsPl) {
    const enLesson = enById.get(lesson.id)!;
    assert.equal(
      lesson.quiz.every((q) => q.correctAnswer === 0),
      false,
      `PL lesson ${lesson.id} must not have all correct answers at index 0`
    );
    assert.equal(
      enLesson.quiz.every((q) => q.correctAnswer === 0),
      false,
      `EN lesson ${lesson.id} must not have all correct answers at index 0`
    );

    const plWords = countNonCodeWords(lesson.theoryMarkdown);
    const enWords = countNonCodeWords(enLesson.theoryMarkdown);
    const ratio = enWords / Math.max(1, plWords);
    assert.ok(
      ratio >= 0.55,
      `Lesson ${lesson.id} EN/PL theory non-code word ratio (${Math.round(ratio * 100)}%) must be >= 55%`
    );
  }

  // Priority & Clarify technical content checks (both PL and EN)
  assert.ok(plById.get('git-3')!.theoryMarkdown.includes('--source=HEAD'));
  assert.ok(enById.get('git-3')!.theoryMarkdown.includes('--source=HEAD'));

  assert.ok(plById.get('db-2')!.theoryMarkdown.includes('npx prisma generate'));
  assert.ok(plById.get('db-2')!.theoryMarkdown.includes('migrate deploy'));
  assert.ok(enById.get('db-2')!.theoryMarkdown.includes('npx prisma generate'));

  assert.ok(plById.get('fullstack-1')!.theoryMarkdown.includes('gcTime'));
  assert.equal(plById.get('fullstack-1')!.codeExamples[0].code.includes('cacheTime:'), false);
  assert.ok(enById.get('fullstack-1')!.theoryMarkdown.includes('gcTime'));

  assert.ok(plById.get('devops-3')!.theoryMarkdown.includes('moja_baza_restore_drill'));
  assert.ok(enById.get('devops-3')!.theoryMarkdown.includes('moja_baza_restore_drill'));

  assert.ok(plById.get('next-1')!.theoryMarkdown.includes('RSC Payload'));
  assert.ok(plById.get('next-1')!.theoryMarkdown.includes('INSTRUCTOR'));
  assert.ok(enById.get('next-1')!.theoryMarkdown.includes('RSC Payload'));
  assert.ok(enById.get('next-1')!.theoryMarkdown.includes('INSTRUCTOR'));

  assert.ok(plById.get('fund-1')!.theoryMarkdown.includes('localhost:3000'));
  assert.ok(plById.get('fund-1')!.theoryMarkdown.includes('304 Not Modified'));
  assert.ok(enById.get('fund-1')!.theoryMarkdown.includes('localhost:3000'));

  assert.ok(plById.get('fund-4')!.theoryMarkdown.includes('Get-ChildItem'));
  assert.ok(enById.get('fund-4')!.theoryMarkdown.includes('Get-ChildItem'));

  assert.ok(plById.get('fund-5')!.theoryMarkdown.includes('VITE_'));
  assert.ok(enById.get('fund-5')!.theoryMarkdown.includes('VITE_'));

  assert.ok(plById.get('ts-5')!.theoryMarkdown.includes('unknown'));
  assert.ok(enById.get('ts-5')!.theoryMarkdown.includes('unknown'));

  assert.ok(plById.get('node-1')!.theoryMarkdown.includes('npx tsx watch src/server.ts'));
  assert.ok(enById.get('node-1')!.theoryMarkdown.includes('npx tsx watch src/server.ts'));

  assert.ok(plById.get('fullstack-3')!.theoryMarkdown.includes('webhook_events'));
  assert.ok(enById.get('fullstack-3')!.theoryMarkdown.includes('webhook_events'));
});

test('JUNIOR_ROBLOX_MISSIONS and parseLuauCodeIntoSimConfig parse solution Luau scripts accurately', () => {
  assert.equal(JUNIOR_TRACKS.length, 7);
  assert.equal(JUNIOR_ROBLOX_MISSIONS.length, 43);

  for (const mission of JUNIOR_ROBLOX_MISSIONS) {
    assert.ok(mission.videoSlides.length >= 1, `Mission ${mission.id} should have video slides`);
    assert.ok(mission.robloxStudioStepsPl.length >= 2);
    assert.ok(mission.robloxStudioStepsEn.length >= 2);
    assert.ok(mission.kidAnalogyPl.length > 25, `Mission ${mission.id} should have kid-friendly Polish analogy`);
    assert.ok(mission.kidAnalogyEn.length > 25, `Mission ${mission.id} should have kid-friendly English analogy`);
    assert.ok(mission.kidGlossary.length >= 3, `Mission ${mission.id} should have at least 3 kid glossary terms`);
    assert.ok(mission.commonMistakeKidPl.length > 15, `Mission ${mission.id} should have common mistake tip`);
    assert.ok(mission.parentTipPl.length > 15, `Mission ${mission.id} should have parent educational tip`);

    const parsedSolution = parseLuauCodeIntoSimConfig(
      mission.solutionLuauCode,
      mission.defaultSimConfig
    );
    const check = mission.targetSimCheck(parsedSolution, mission.solutionLuauCode);
    assert.equal(check.passed, true, `Mission ${mission.id} solution should pass targetSimCheck`);
  }

  const m1 = JUNIOR_ROBLOX_MISSIONS[0];
  const parsedStarter1 = parseLuauCodeIntoSimConfig(m1.starterLuauCode, m1.defaultSimConfig);
  const parsedSolution1 = parseLuauCodeIntoSimConfig(m1.solutionLuauCode, m1.defaultSimConfig);
  assert.equal(parsedStarter1.jumpPower, 50);
  assert.equal(parsedSolution1.jumpPower, 95);

  // Verify real .rbxlx 3D Roblox Studio Place export and bidirectional import round-trip
  const syncCode = generateRobloxSyncCode('TESTUSER');
  assert.equal(syncCode, 'FSDA-TESTUS');
  const rbxlxXml = generateRobloxStudioPlaceRbxlx(
    m1,
    parsedSolution1,
    m1.solutionLuauCode,
    syncCode
  );
  assert.ok(rbxlxXml.includes('<roblox'), 'Should generate valid <roblox> XML header');
  assert.ok(rbxlxXml.includes('StudentMissionScript_jr_blocks_1'));
  const imported = parseRobloxStudioFileImport('Misja1.rbxlx', rbxlxXml, m1);
  assert.equal(imported.success, true);
  assert.equal(imported.format, 'rbxlx');
  assert.equal(imported.missionPassed, true);
  assert.equal(imported.extractedSimConfig.jumpPower, 95);

  // Verify cryptographic Roblox Studio Output receipt verification
  const validSig = computeRobloxStudioSignature(
    syncCode,
    m1.id,
    parsedSolution1.jumpPower,
    parsedSolution1.walkSpeed,
    parsedSolution1.coinsGoal
  );
  const receiptLine = `[FSDA-VERIFIED]CODE=${syncCode}|MISSION=${m1.id}|JUMP=${parsedSolution1.jumpPower}|SPEED=${parsedSolution1.walkSpeed}|GRAVITY=196.20|COLOR=${parsedSolution1.platformColor}|LAVA=false|BRIDGE=false|COINS=${parsedSolution1.coinsGoal}|SIG=${validSig}`;
  const verified = verifyRobloxStudioReceiptOrOutput(receiptLine, m1, syncCode);
  assert.equal(verified.valid, true);
  assert.equal(verified.missionPassed, true);

  // Tampered signature must be rejected
  const tampered = verifyRobloxStudioReceiptOrOutput(
    receiptLine.replace(`SIG=${validSig}`, 'SIG=00000'),
    m1,
    syncCode
  );
  assert.equal(tampered.valid, false);
});


test('audited exercises reject incorrect boundaries, missing storage and malformed table structure', async () => {
  const lessons = MODULES_DATA.flatMap(module => module.lessons);
  const exercise = (id: string) => lessons.find(lesson => lesson.id === id)!.interactiveExercise;

  const age = exercise('fund-2');
  assert.equal(validateExerciseCode(age, {
    ...age.solutionCode,
    js: age.solutionCode.js.replace('age >= 18', 'age > 18'),
  }).allPassed, false);

  const storage = exercise('js-9');
  assert.equal(validateExerciseCode(storage, {
    ...storage.solutionCode,
    js: storage.solutionCode.js.replace(/localStorage\.setItem[^\n]+/, ''),
  }).allPassed, false);

  const table = exercise('html-12');
  assert.equal(validateExerciseCode(table, {
    ...table.solutionCode,
    html: table.solutionCode.html.replace('<td>Zaliczone</td>', ''),
  }).allPassed, false);

  const responsive = exercise('css-4');
  assert.equal(validateExerciseCode(responsive, {
    ...responsive.solutionCode,
    css: '.stack-container { display: flex; flex-direction: column; } @media (min-width: 768px) { .other { flex-direction: row; } }',
  }).allPassed, false);

  const fetchExercise = exercise('js-5');
  assert.equal((await validateExerciseCodeAsync(fetchExercise, {
    ...fetchExercise.solutionCode,
    js: fetchExercise.solutionCode.js.replace(/if \(!response\.ok\)[^\n]+/, ''),
  })).allPassed, false);
});

test('Git accepts each documented status form, and TypeScript requires compiler-backed exhaustiveness', async () => {
  const lessons = MODULES_DATA.flatMap(module => module.lessons);
  const git = lessons.find(lesson => lesson.id === 'git-1')!.interactiveExercise;
  for (const command of ['git status', 'git status -s', 'git status --short']) {
    const js = git.solutionCode.js.replace('git status', command);
    assert.equal((await validateExerciseCodeAsync(git, { ...git.solutionCode, js })).allPassed, true, command);
  }
  const wrongStage = git.solutionCode.js.replace('git add README.md', 'git add .');
  assert.equal((await validateExerciseCodeAsync(git, { ...git.solutionCode, js: wrongStage })).allPassed, false);

  const union = lessons.find(lesson => lesson.id === 'ts-3')!.interactiveExercise;
  const check = (js: string) => validateExerciseCodeAsync(union, { ...union.solutionCode, js });
  assert.equal((await check(union.solutionCode.js)).allPassed, true);
  const defaultBranch = /default: \{[\s\S]*?return impossible;\s*\}/m;
  const silentDefault = union.solutionCode.js.replace(defaultBranch, 'default: return "";');
  assert.notEqual(silentDefault, union.solutionCode.js);
  assert.equal((await check(silentDefault)).allPassed, false);
  assert.equal((await check(union.solutionCode.js.replace(defaultBranch, ''))).allPassed, true);
});

test('SQL validates required relations and a real trial debit in a separate rolled-back transaction', async () => {
  const lessons = MODULES_DATA.flatMap(module => module.lessons);
  const relation = lessons.find(lesson => lesson.id === 'db-2')!.interactiveExercise;
  const transfer = lessons.find(lesson => lesson.id === 'db-5')!.interactiveExercise;
  const check = async (exercise: typeof relation, sql: string) => (
    await validateExerciseCodeAsync(exercise, { ...exercise.solutionCode, js: sql })
  ).allPassed;
  assert.equal(await check(relation, relation.solutionCode.js), true);
  for (const clause of [' NOT NULL', ' REFERENCES profiles(id) ON DELETE CASCADE', ' ON DELETE CASCADE']) {
    assert.equal(await check(relation, relation.solutionCode.js.replace(clause, '')), false, clause);
  }
  const sql = transfer.solutionCode.js;
  assert.equal(await check(transfer, sql.replaceAll('BEGIN;', 'START TRANSACTION;')), true);
  assert.equal(await check(transfer, sql.replace('UPDATE accounts SET balance = balance - 5 WHERE id = 1;', '')), false);
  assert.equal(await check(transfer, sql.replace('ROLLBACK;', 'COMMIT;')), false);
  assert.equal(await check(transfer, sql.replace('UPDATE accounts SET balance = balance + 25', 'COMMIT;\nBEGIN;\nUPDATE accounts SET balance = balance + 25')), false);
});

test('Flexbox checks the navbar selector and accepts equivalent declarations', () => {
  const exercise = MODULES_DATA.flatMap(module => module.lessons).find(lesson => lesson.id === 'css-2')!.interactiveExercise;
  const correct = exercise.solutionCode;
  const check = (css: string, html = correct.html) => validateExerciseCode(exercise, { ...correct, css, html }).allPassed;
  assert.equal(check(correct.css), true);
  assert.equal(check('.test, .navbar { display: FLEX; align-items: center; } .navbar { justify-content: space-between }'), true);
  assert.equal(check(correct.css.replace('.navbar', '.unused')), false);
  assert.equal(check(correct.css + '.navbar { display: block }'), false);
  assert.equal(check(correct.css, correct.html.replace('class="navbar"', 'class="other"')), false);
});

test('The first React exercise validates props and state and accepts previous saved solutions', async () => {
  const old = MODULES_DATA.flatMap(module => module.lessons).find(lesson => lesson.id === 'react-1')!.interactiveExercise;
  for (const en of [false, true]) {
    const exercise = firstReactExercise(old, en);
    assert.equal(exercise.id, old.id);
    assert.equal(firstReactExercise(old, en, old.solutionCode), old);
    assert.equal((await validateExerciseCodeAsync(old, old.solutionCode)).allPassed, true);
    assert.equal((await validateExerciseCodeAsync(exercise, exercise.starterCode)).allPassed, false);
    assert.equal((await validateExerciseCodeAsync(exercise, exercise.solutionCode)).allPassed, true);
    for (const js of [exercise.solutionCode.js.replace('{title}', 'TaskFlow'), exercise.solutionCode.js.replace('previous + 1', 'previous + 2')]) {
      assert.equal((await validateExerciseCodeAsync(exercise, { ...exercise.solutionCode, js })).allPassed, false);
    }
  }
});

test('TaskFlow mini-workshops carry the same card into the CSS and DOM steps', async () => {
  for (const en of [false, true]) {
    const html = taskFlowPractice('html-7', en, {})!;
    const card = { ...html.exercise.solutionCode, html: html.exercise.solutionCode.html.replace(/<h2>.*<\/h2>/, '<h2>Ada</h2>') };
    const saved = { [html.exercise.id]: card };
    const css = taskFlowPractice(html.next!, en, saved)!;
    const style = { ...css.exercise.solutionCode, css: css.exercise.solutionCode.css + '\n.task { font-weight: bold; }' };
    const dom = taskFlowPractice(css.next!, en, { ...saved, [css.exercise.id]: style })!;
    assert.equal(css.exercise.starterCode.html, card.html);
    assert.ok(dom.exercise.starterCode.html.includes(card.html));
    assert.equal(dom.exercise.starterCode.css, style.css);
    for (const { exercise } of [html, css, dom]) {
      assert.equal((await validateExerciseCodeAsync(exercise, exercise.starterCode)).allPassed, false);
      assert.equal((await validateExerciseCodeAsync(exercise, exercise.solutionCode)).allPassed, true);
    }
  }
});

test('TaskFlow validates board behavior and persisted state across reopenings', () => {
  const project = PROJECTS_DATA.find(item => item.id === 'proj-4');
  assert.ok(project);
  const exercise = getProjectInteractiveExercise(project);
  const correct = exercise.solutionCode;
  assert.ok(correct);
  assert.equal(validateExerciseCode(exercise, correct).allPassed, true);
  assert.equal(validateExerciseCode(exercise, exercise.starterCode).allPassed, false);

  const stateModule = project.sourceFiles?.find(file => file.path === 'src/state.js');
  assert.ok(stateModule);
  const fromRepository = { ...correct, js: getTaskFlowRepositoryScript(stateModule.code) };
  assert.equal(validateExerciseCode(exercise, fromRepository).allPassed, true);

  const missingPersistence = { ...correct, js: correct.js.replace('storage.setItem(key, JSON.stringify(tasks));', '') };
  const withoutSave = validateExerciseCode(exercise, missingPersistence);
  assert.equal(withoutSave.results.find(result => result.id === 'p4-s3')?.passed, false);

  const wrongMove = { ...correct, js: correct.js.replace('task.status = status;', 'task.status = "todo";') };
  const withoutMove = validateExerciseCode(exercise, wrongMove);
  assert.equal(withoutMove.results.find(result => result.id === 'p4-s2')?.passed, false);
});
