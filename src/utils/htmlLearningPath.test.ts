import test from 'node:test';
import assert from 'node:assert/strict';
import { HTML_BASICS, isOptionalHtmlLesson } from '../data/htmlLearningPath';
import { getFullStackStudyStages, isAdditionalHtmlLesson } from '../data/fullStackStudyPath';
import { getLegacyModules, MODULES_DATA } from '../data/modulesData';
import { buildCurriculumMap, getLessonTransitionContext } from './curriculumMap';
import { getNextLearningLesson } from './formLessonResume';
import { checkLessonMarkup } from './structuralExerciseChecks';

test('the public map still offers CSS after six basics and keeps additional HTML lessons accessible', () => {
  const html = MODULES_DATA[1];
  assert.deepEqual(html.lessons.slice(0, 6).map(lesson => lesson.id), [...HTML_BASICS]);
  assert.equal(html.lessons.filter(lesson => isOptionalHtmlLesson(lesson.id)).length, 12);
  const completed = [...MODULES_DATA[0].lessons.map(lesson => lesson.id), ...HTML_BASICS];
  const map = buildCurriculumMap({ modules: MODULES_DATA, completedLessonIds: completed });
  assert.equal(map.currentTargetNode?.lesson.id, 'css-7');
  assert.equal(getLessonTransitionContext(map, 'html-2').nextNode?.lesson.id, 'css-7');
  assert.equal(getLessonTransitionContext(map, 'css-7').prevNode?.lesson.id, 'html-2');
  assert.equal(map.flatNodes.find(node => node.lesson.id === 'html-10')?.status, 'available');
  assert.equal(getLessonTransitionContext(map, 'html-10').nextNode?.lesson.id, 'html-9');
});

test('the guided full stack path starts with HTML and moves from browser practice to shipping a container', () => {
  for (const modules of [MODULES_DATA, getLegacyModules()]) {
    const lessons = modules.flatMap(module => module.lessons);
    const stages = getFullStackStudyStages(lessons);
    const route = stages.flatMap(stage => stage.lessons.map(lesson => lesson.id));
    assert.deepEqual(stages.map(stage => stage.lessons[0].id),
      ['html-7', 'js-1', 'js-3', 'react-1', 'next-1', 'db-1', 'fund-4', 'devops-1']);
    assert.equal(route.length, new Set(route).size);
    assert.equal(getNextLearningLesson(lessons, new Set(), 'test')?.id, 'html-7');
    assert.equal(getNextLearningLesson(lessons, new Set(HTML_BASICS), 'test')?.id, 'html-3');
    assert.equal(getNextLearningLesson(lessons, new Set(route), 'test')?.id, 'fund-1');
    assert.equal(isAdditionalHtmlLesson('html-13'), false);
    assert.equal(isAdditionalHtmlLesson('html-16'), true);

    const map = buildCurriculumMap({ modules, completedLessonIds: [], guided: true });
    assert.equal(map.totalLessonsCount, lessons.length);
    assert.equal(map.currentTargetNode?.lesson.id, 'html-7');
    assert.equal(getLessonTransitionContext(map, 'html-7', true).routePosition, 1);
    assert.equal(getLessonTransitionContext(map, 'html-7', true).prevNode, null);
    assert.equal(getLessonTransitionContext(map, 'html-2', true).nextNode?.lesson.id, 'html-3');
    assert.equal(getLessonTransitionContext(map, 'html-13', true).nextNode?.lesson.id, 'css-7');
    assert.equal(getLessonTransitionContext(map, 'ts-6', true).nextNode?.lesson.id, 'js-3');
    assert.equal(getLessonTransitionContext(map, 'next-1', true).nextNode?.lesson.id, 'db-1');
    assert.equal(getLessonTransitionContext(map, 'devops-1', true).nextNode, null);
    assert.equal(getLessonTransitionContext(map, 'html-16', true).nextNode?.lesson.id, 'html-17');
  }
});

test('both quiz formats preserve answer positions when HTML lessons move', () => {
  const expected: Record<string, number[]> = {
    'html-7': [0, 1, 2],
    'html-10': [1, 2, 3],
    'html-8': [1, 0, 0],
    'html-11': [3, 0, 1],
    'html-4': [0, 1, 2],
    'html-12': [1, 2, 3],
    'html-9': [2, 3, 0],
    'html-1': [0, 1, 0],
    'html-2': [1, 0, 0],
    'html-3': [1, 0, 0],
    'html-13': [2, 3, 0],
    'html-6': [3, 0, 1],
    'html-14': [0, 1, 2],
    'html-5': [1, 2, 3],
    'html-15': [2, 3, 0],
    'html-16': [3, 0, 1],
    'html-17': [0, 1, 2],
    'html-18': [1, 2, 3],
  };
  for (const [id, positions] of Object.entries(expected)) {
    const currentQuiz = MODULES_DATA[1].lessons.find(lesson => lesson.id === id)!.quiz;
    const legacyQuiz = getLegacyModules()[1].lessons.find(lesson => lesson.id === id)!.quiz;
    assert.deepEqual(legacyQuiz.map(question => question.correctAnswer), positions, id);
    assert.deepEqual(currentQuiz.map(question => question.correctAnswer), [...positions.slice(0, 2), 0, 1, 2], id);
  }
});

test('HTML tasks reject tags that appear in the wrong place', () => {
  const invalidCases = {
    'ex-html-1': '<html><head><title>A</title><h1>Tytuł</h1></head><body></body></html>',
    'ex-html-lists': '<ol><li>Jeden</li></ol><ul><li>Dwa</li></ul><a href="/abc">Link</a>',
    'ex-html-11': '<a href="https://github.com"></a><a href="/abc">GitHub</a>',
    'ex-html-2': '<header></header><main><footer><p>Podpis</p></footer></main>',
    'ex-html-3': '<form><label for="other">E-mail</label><input id="mail" type="email" required><button>Wyślij</button></form>',
    'ex-html-14': '<details><summary>Pytanie</summary></details><p>Odpowiedź</p>',
    'ex-html-15': '<picture><source srcset="/abc.webp"></picture><img src="/abc.png" alt="Logo" fetchpriority="high">',
  };
  for (const [id, html] of Object.entries(invalidCases)) {
    assert.ok(checkLessonMarkup(id, html, false), id);
  }
});

test('both older graders can accept reference solutions while the frontend is already live', async () => {
  const { keepHtmlExercisesCompatible } = await import('../data/htmlExerciseRollout');
  const { localizeModule } = await import('../locales/curriculumEn');
  const { validateExerciseCode } = await import('./codeRunner');
  for (const language of ['pl', 'en'] as const) {
    const htmlModule = localizeModule(MODULES_DATA[1], language);
    const legacy = keepHtmlExercisesCompatible(htmlModule, language === 'en');
    for (const lesson of legacy.lessons.filter(item => ['html-4', 'html-11'].includes(item.id))) {
      const exercise = lesson.interactiveExercise;
      assert.equal(validateExerciseCode(exercise, exercise.starterCode, language).allPassed, false);
      assert.equal(validateExerciseCode(exercise, exercise.solutionCode, language).allPassed, true);
      const html = exercise.solutionCode.html;
      if (lesson.id === 'html-4') {
        assert.match(html, /<table>/);
      } else {
        assert.match(html, /<a target="_blank" rel="noopener noreferrer" href="https:\/\/github\.com">/);
        assert.match(html, /<a href="mailto:[^"]+@[^"]+"/);
      }
    }
  }
});
