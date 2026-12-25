import { HTML_BASICS, isOptionalHtmlLesson } from './htmlLearningPath';

const HTML_FORM_LESSONS = ['html-3', 'html-13'];

const stages = [
  { id: 'page', pl: 'Pierwsza strona z HTML i CSS', en: 'Build your first page with HTML and CSS',
    ids: [...HTML_BASICS, ...HTML_FORM_LESSONS], prefix: 'css-' },
  { id: 'language', pl: 'Logika programu w JavaScript i TypeScript', en: 'Program logic with JavaScript and TypeScript',
    ids: ['js-1', 'js-6', 'js-8', 'js-7', 'js-9', 'js-2', 'js-4'], prefix: 'ts-' },
  { id: 'browser', pl: 'Interaktywna strona w przeglądarce', en: 'Make pages interactive in the browser',
    ids: ['js-3', 'js-5', 'js-10'] },
  { id: 'interface', pl: 'Interfejs w React', en: 'Build a React interface', ids: [], prefix: 'react-' },
  { id: 'server', pl: 'Routing i kod serwera w Next.js', en: 'Routing and server code in Next.js', ids: ['next-1'] },
  { id: 'data', pl: 'Dane w SQL i PostgreSQL', en: 'Work with data in SQL and PostgreSQL',
    ids: ['db-1', 'db-3', 'db-4', 'db-5'] },
  { id: 'workflow', pl: 'Terminal i praca z Gitem', en: 'Use the terminal and Git', ids: ['fund-4'], prefix: 'git-' },
  { id: 'container', pl: 'Pakowanie aplikacji w Dockerze', en: 'Package an app with Docker', ids: ['devops-1'] },
] satisfies Array<{ id: string; pl: string; en: string; ids: readonly string[]; prefix?: string }>;

export function getFullStackStudyStages<T extends { id: string }>(lessons: readonly T[]) {
  const byId = new Map(lessons.map(lesson => [lesson.id, lesson]));
  return stages.flatMap(({ id, pl, en, ids, prefix }) => {
    const items = ids.flatMap(lessonId => {
      const lesson = byId.get(lessonId);
      return lesson ? [lesson] : [];
    });
    if (prefix) items.push(...lessons.filter(lesson => lesson.id.startsWith(prefix)));
    return items.length ? [{ id, pl, en, lessons: items }] : [];
  });
}

export function getFullStackStudyLessons<T extends { id: string }>(lessons: readonly T[]): T[] {
  return getFullStackStudyStages(lessons).flatMap(stage => stage.lessons);
}

export function isAdditionalHtmlLesson(id: string): boolean {
  return isOptionalHtmlLesson(id) && !HTML_FORM_LESSONS.includes(id);
}
