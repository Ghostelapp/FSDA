export const HTML_BASICS = ['html-7', 'html-1', 'html-8', 'html-11', 'html-4', 'html-2'] as const;
export const LAST_HTML_BASIC = HTML_BASICS[HTML_BASICS.length - 1];
export const FIRST_CSS_LESSON = 'css-7';

export function isOptionalHtmlLesson(id: string): boolean {
  return id.startsWith('html-') && !HTML_BASICS.some(lessonId => lessonId === id);
}
