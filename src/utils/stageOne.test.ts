import test from 'node:test';
import assert from 'node:assert/strict';
import { MODULES_DATA, quizForSubmission } from '../data/modulesData';
import { localizeLesson } from '../locales/curriculumEn';
import { evaluateLessonQuiz, validateExerciseCode } from './codeRunner';
import { JUNIOR_ROBLOX_MISSIONS, parseLuauCodeIntoSimConfig } from '../data/robloxJuniorData';
import { PROJECTS_DATA } from '../data/projectsData';

const lessons = MODULES_DATA.flatMap(m => m.lessons);

test('five questions per lesson, matching PL/EN indices, no pass by unique longest answers', () => {
  for (const lesson of lessons) {
    for (const lang of ['pl', 'en'] as const) {
      const { quiz } = localizeLesson(lesson, lang);
      assert.equal(quiz.length, 5);
      assert.equal(new Set(quiz.map(q => q.question)).size, 5, lesson.id);
      assert.deepEqual(quiz.map(q => [q.id, q.correctAnswer]), lesson.quiz.map(q => [q.id, q.correctAnswer]));
      const obvious = quiz.filter(q => q.options.every((t, i) =>
        i === q.correctAnswer || t.length < q.options[q.correctAnswer].length));
      assert.ok(obvious.length < 4, lesson.id);
      const answers = Object.fromEntries(quiz.map(q => [q.id, q.correctAnswer]));
      for (const q of quiz.slice(0, 1)) answers[q.id] = (q.correctAnswer + 1) % q.options.length;
      assert.equal(evaluateLessonQuiz(quizForSubmission(lesson, answers), answers).scorePercent, 80);
      const partial = Object.fromEntries(Object.entries(answers).slice(0, 3));
      assert.equal(evaluateLessonQuiz(quizForSubmission(lesson, partial), partial).valid, false);
    }
  }
});

test('accept the precise old question set during rollout', () => {
  const lesson = lessons[0];
  const answers = {"q-f1-1": 1, "q-f1-2": 1, "q-f1-3": 0};
  assert.equal(evaluateLessonQuiz(quizForSubmission(lesson, answers), answers).scorePercent, 100);
});

test('reject misplaced HTML attributes and text outside the requested parent', () => {
  for (const [id, html] of Object.entries({
    'html-6': '<audio controls></audio><video src="demo.mp4"></video>',
    'html-3': '<form><input type="email"><input required><button>OK</button></form>',
    'html-4': '<img src="a"><div alt="banner"></div><table></table>',
    'html-5': '<meta name="description"><span aria-label="OK"></span><button></button>',
    'html-7': '<p></p><strong>text</strong>',
    'html-8': '<li>item</li><a>home</a><link href="test">',
    'html-11': '<a href="mailto:x@example.com" target="_blank">mail</a>',
  })) {
    const exercise = lessons.find(l => l.id === id)!.interactiveExercise;
    assert.equal(validateExerciseCode(exercise, {html, css:'', js:''}).allPassed, false, id);
  }
});

test('Junior checks literal assignments rather than printed strings or obsolete values', () => {
  const m = JUNIOR_ROBLOX_MISSIONS.find(m => m.id === 'jr-blocks-2')!;
  for (const code of ['print("WalkSpeed = 32")\nCoinsGoal = 5', 'WalkSpeed = 32\nCoinsGoal = 5\nWalkSpeed = 16']) {
    assert.equal(m.targetSimCheck(parseLuauCodeIntoSimConfig(code, m.defaultSimConfig), code).passed, false);
  }
});

test('portfolio build inputs, server output isolation and reproducible capstone installs', () => {
  for (const p of PROJECTS_DATA.slice(8)) {
    const files = Object.fromEntries(p.sourceFiles!.map(f => [f.path, f.code]));
    assert.match(files['index.html'], /src="\/client\/src\/main.tsx"/);
    assert.match(files['client/src/main.tsx'], /createRoot/);
    assert.match(files['vite.config.ts'], /dist\/client/);
    if (p.number === 12) {
      const lock = JSON.parse(files['package-lock.json']).packages[''];
      for (const key of ['dependencies', 'devDependencies'])
        assert.deepEqual(lock[key], JSON.parse(files['package.json'])[key]);
      assert.match(files['prisma/migrations/0001_init/migration.sql'], /CREATE TABLE/);
    }
  }
});

test('activate updated quizzes only after both scoring functions are ready', async () => {
  const { supportsFiveQuestions, QUIZ_VERSION } = await import('./quizRollout');
  assert.equal(await supportsFiveQuestions(async () => QUIZ_VERSION), true);
  assert.equal(await supportsFiveQuestions(async name => name === 'completeLesson' ? undefined : QUIZ_VERSION), false);
  assert.equal(await supportsFiveQuestions(async () => { throw new Error('offline'); }), false);
  const { getLegacyModules } = await import('../data/modulesData');
  for (const lesson of getLegacyModules().flatMap(m => m.lessons)) {
    const current = lessons.find(l => l.id === lesson.id)!;
    const oldAnswers = Object.fromEntries(lesson.quiz.map(q => [q.id, q.correctAnswer]));
    assert.equal(lesson.quiz.length, 3);
    assert.equal(evaluateLessonQuiz(quizForSubmission(current, oldAnswers), oldAnswers).scorePercent, 100);
  }
});
