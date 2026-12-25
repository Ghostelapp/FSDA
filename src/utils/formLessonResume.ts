import { isOptionalHtmlLesson } from '../data/htmlLearningPath';
import { getFullStackStudyLessons } from '../data/fullStackStudyPath';
import type { LessonStepId } from './lessonTransition';

export const formLessonId = 'fullstack-1';

export function readFormProgress(userId: string, field: string) {
  try { return localStorage.getItem('fsda:course-form:' + userId + ':' + field); }
  catch { return null; }
}

export function storeFormProgress(userId: string, field: string, value: string) {
  try { localStorage.setItem('fsda:course-form:' + userId + ':' + field, value); }
  catch { /* The workshop also works without local storage. */ }
}

export function savedFormStep(userId: string): LessonStepId {
  const step = readFormProgress(userId, 'step');
  switch (step) {
    case '2-przyklady': case '3-cwiczenie': case '4-quiz': case 'all': return step;
    default: return '1-teoria';
  }
}

export function savedFormDraft(userId: string): { html: string; css: string; js: string } | undefined {
  try {
    const draft = JSON.parse(readFormProgress(userId, 'draft') || 'null');
    if (draft && ['html', 'css', 'js'].every(key => typeof draft[key] === 'string')) return draft;
  } catch { /* Fall back to the standard saved exercise. */ }
}

export function getNextLearningLesson<T extends { id: string }>(
  lessons: readonly T[], completed: ReadonlySet<string>, userId: string
): T | undefined {
  const last = readFormProgress(userId, 'lastLesson');
  return lessons.find(lesson => lesson.id === last && !completed.has(lesson.id))
    ?? getFullStackStudyLessons(lessons).find(lesson => !completed.has(lesson.id))
    ?? lessons.find(lesson => !isOptionalHtmlLesson(lesson.id) && !completed.has(lesson.id))
    ?? lessons.find(lesson => !completed.has(lesson.id));
}
