import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MODULES_DATA } from '../data/modulesData';
import { QUIZ_ALIGNMENT_NOTES } from '../data/quizAlignmentNotes';
import { PYTHON_COURSE_LESSONS } from '../data/pythonCourseData';
import { localizeLesson } from '../locales/curriculumEn';
import type { Lesson } from '../types';

function collectLessonText(lesson: Lesson): string {
  return [
    lesson.title,
    lesson.summary,
    lesson.theoryMarkdown,
    ...lesson.objectives,
    ...lesson.codeExamples.map((e) => `${e.title} ${e.code} ${e.explanation}`),
    ...lesson.stepByStepGuide.map((s) => `${s.title} ${s.description} ${s.codeSnippet || ''}`),
    lesson.interactiveExercise.instructions,
    lesson.interactiveExercise.task,
    lesson.interactiveExercise.solutionCode,
    ...lesson.interactiveExercise.hints,
  ]
    .join('\n')
    .toLowerCase();
}

test('every quizCases item answer appears in its lesson content (PL & EN)', () => {
  const missing: string[] = [];

  for (const mod of MODULES_DATA) {
    for (const lesson of mod.lessons) {
      const textPl = collectLessonText(lesson);
      for (const q of lesson.quiz) {
        if (!q.id.includes('-case-')) continue;
        const ans = q.options[q.correctAnswer].trim().toLowerCase();
        if (!textPl.includes(ans)) {
          missing.push(`PL ${lesson.id} [${q.id}]: "${q.options[q.correctAnswer]}"`);
        }
      }

      const en = localizeLesson(lesson, 'en');
      const textEn = collectLessonText(en);
      for (const q of en.quiz) {
        if (!q.id.includes('-case-')) continue;
        const ans = q.options[q.correctAnswer].trim().toLowerCase();
        if (!textEn.includes(ans)) {
          missing.push(`EN ${lesson.id} [${q.id}]: "${q.options[q.correctAnswer]}"`);
        }
      }
    }
  }

  assert.deepEqual(
    missing,
    [],
    `Unexplained quiz case answers found (${missing.length}):\n${missing.join('\n')}`
  );
});

test('all audited deep quiz concepts are explicitly taught in both PL and EN theory', () => {
  const requiredConcepts: Record<string, string[]> = {
    'fund-3': ['no-unused-vars', 'prettier', 'eslint', 'explorer'],
    'html-3': ['for="user-email"', 'name'],
    'html-4': ['loading="lazy"', 'lcp'],
    'html-5': ['lang', 'alt', 'aria-label'],
    'html-7': ['strong', 'font-weight: bold'],
    'html-11': ['rel="noopener noreferrer"', 'window.opener', '#faq'],
    'html-17': ['popover', 'light-dismiss', 'top layer'],
    'css-7': ['object-fit: cover', 'background-color', 'background-image'],
    'css-8': ['position: absolute', '<body>'],
    'js-6': ['boolean([])', 'array.length === 0', '5 === "5"'],
    'js-3': ['event.preventdefault()'],
    'js-4': ['top-level', 'promise.race', 'promise.allsettled'],
    'ts-3': ['val.touppercase()'],
    'ts-5': ['react.changeevent<htmlinputelement>', 'selectedoptions'],
    'ts-6': ['noimplicitany', 'strictnullchecks'],
    'react-1': ['shallow compare', 'state.push'],
    'react-4': ['key={math.random()}', '.filter()'],
    'react-5': ['myref.current = 123'],
    'react-6': ['usecounter()'],
    'react-7': ['<link to="/kursy">', '/lekcje/:lessonid', 'outlet'],
    'node-5': ['get /api/posts', 'offset'],
    'node-6': ['get /health', 'readiness', 'liveness'],
    'db-3': ["update users set role = 'admin';", 'unique'],
    'db-4': ['having count(*) > 5'],
    'sec-2': ['textcontent', 'content-security-policy'],
    'sec-3': ['/api/orders/105', 'idor'],
    'sec-4': ['openai_api_key', 'stripe_secret_key', 'retry-after'],
    'fullstack-1': ['isloading', 'iserror', 'patch'],
    'fullstack-2': ['formdata', 'boundary=', 'file.type'],
    'fullstack-3': ['post /api/checkout { price: 99 }', '/success', 'checkout.session.completed'],
    'test-2': ['screen.queryby', 'tobenull', 'querybyrole'],
    'test-3': ['await page.waitfortimeout(5000)', 'locator.click'],
    'devops-2': ['app.set("trust proxy", 1)', 'express-rate-limit', 'server_name'],
    'next-1': ['"use client"', 'onchange', 'localstorage'],
    'next-2': ['io.to(roomid).emit(...)', 'socket.to(roomid).emit(...)'],
    'career-2': ['queuemicrotask', 'trade-offs', 'o(1)', 'o(n)', 'o(n²)'],
  };

  const byId = new Map<string, Lesson>();
  for (const mod of MODULES_DATA) {
    for (const lesson of mod.lessons) {
      byId.set(lesson.id, lesson);
    }
  }

  const missing: string[] = [];
  for (const [lessonId, terms] of Object.entries(requiredConcepts)) {
    const lesson = byId.get(lessonId);
    assert.ok(lesson, `Lesson ${lessonId} should exist`);
    const textPl = lesson.theoryMarkdown.toLowerCase();
    const textEn = localizeLesson(lesson, 'en').theoryMarkdown.toLowerCase();

    for (const term of terms) {
      if (!textPl.includes(term)) missing.push(`PL ${lessonId} missing "${term}"`);
      if (!textEn.includes(term)) missing.push(`EN ${lessonId} missing "${term}"`);
    }
  }

  assert.deepEqual(missing, [], `Missing deep concepts:\n${missing.join('\n')}`);
});

test('no Polish quiz alignment note leaks into localized English lessons', () => {
  const leaks: string[] = [];
  for (const mod of MODULES_DATA) {
    for (const lesson of mod.lessons) {
      const note = QUIZ_ALIGNMENT_NOTES[lesson.id];
      if (!note) continue;
      const en = localizeLesson(lesson, 'en');
      assert.ok(
        en.theoryMarkdown.includes(note.en),
        `EN ${lesson.id} should include its English quiz alignment note`
      );
      if (en.theoryMarkdown.includes(note.pl)) {
        leaks.push(lesson.id);
      }
    }
  }
  assert.deepEqual(leaks, [], `Polish alignment notes leaked into EN: ${leaks.join(', ')}`);
});

test('Python lessons explicitly teach concepts tested by their quizzes (PL & EN)', () => {
  const expected: Record<string, string[]> = {
    'py-3-3': ['is none', 'typeerror'],
    'py-6-2': ['sorted(', '.sort('],
    'py-6-3': ['if by_category', 'valueerror'],
  };

  for (const [lessonId, terms] of Object.entries(expected)) {
    const lesson = PYTHON_COURSE_LESSONS.find((l) => l.id === lessonId);
    assert.ok(lesson, `Python lesson ${lessonId} should exist`);
    const plText = lesson.theoryPl.join('\n').toLowerCase();
    const enText = lesson.theoryEn.join('\n').toLowerCase();
    for (const term of terms) {
      assert.ok(plText.includes(term), `PL ${lessonId} should explain "${term}"`);
      assert.ok(enText.includes(term), `EN ${lessonId} should explain "${term}"`);
    }
  }
});
