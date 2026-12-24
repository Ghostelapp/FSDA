export const HTML_STARTER_REWARD = 'html-starter-heading-v1';
export const HTML_STARTER_XP = 15;
export const HTML_STARTER_CODE_LIMIT = 100;

export const HTML_STARTER_TEXT = {
  pl: 'Witaj, świecie!',
  en: 'Hello, world!',
};

export function readStarterHeading(code: unknown): string | null {
  if (typeof code !== 'string' || code.length > HTML_STARTER_CODE_LIMIT) return null;
  const heading = code.trim().match(/^<h1>([^<>&\r\n]+)<\/h1>$/i)?.[1].trim();
  return heading || null;
}

export function isHtmlStarterSolution(code: unknown): boolean {
  const heading = readStarterHeading(code)?.replace(/\s+/g, ' ').toLowerCase();
  return Boolean(heading && /[\p{L}\p{N}]/u.test(heading) &&
    !Object.values(HTML_STARTER_TEXT).some(text => heading === text.toLowerCase()));
}
