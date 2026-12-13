import type { Announcement } from '../types';
import type { AppTab } from '../types/navigation';

export const destinations = {
  debug_lab: ['Debug Lab', 'Debug Lab'],
  terminal: ['Terminal Bash / Git', 'Bash / Git Terminal'],
  sql_studio: ['Studio SQL', 'SQL Studio'],
  api_studio: ['Studio REST API', 'REST API Studio'],
  event_loop: ['Pętla zdarzeń', 'Event Loop'],
  editor: ['Piaskownica kodu', 'Code Sandbox'],
  interview: ['Live Coding', 'Live Coding'],
  modules: ['Program kursu', 'Syllabus'],
  projects: ['Projekty', 'Projects'],
  developer_career: ['Developer Career', 'Developer Career'],
  reviews: ['Powtórki', 'Reviews'],
  roblox_junior: ['FSDA Junior', 'FSDA Junior'],
} satisfies Partial<Record<AppTab, string[]>>;
export type Destination = keyof typeof destinations;
export type Release = { target: Destination; kind: 'new' | 'improved'; published: number; expires: number };
export type News = Announcement & { release: Release };
export const fortnight = 14 * 86400000;
export function debugUpdate(en: boolean): News {
  const published = Date.UTC(2026, 11, 13);
  return {
    ...terminalUpdate(en), id: 'debug-20261213',
    title: en ? 'Find the bug in Debug Lab' : 'Znajdź błąd w Debug Lab',
    content: en ? 'Fix 30 bugs and check your solutions.' : 'Napraw 30 błędów i sprawdź rozwiązania w testach.',
    release: { target: 'debug_lab', kind: 'new', published, expires: published + fortnight },
  };
}
export function terminalUpdate(en: boolean): News {
  const published = Date.UTC(2026, 11, 13);
  return {
    id: 'terminal-20261213',
    category: 'Aktualizacja',
    author: 'FSDA',
    date: '2026-12-13',
    title: en ? 'Explore Git branches' : 'Przećwicz pracę z gałęziami Git',
    content: en
      ? 'Try 8 exercises with virtual files, a commit graph and a merge conflict.'
      : 'W terminalu czeka 8 ćwiczeń. Utwórz pliki, zobacz historię gałęzi i rozwiąż konflikt scalania.',
    release: { target: 'terminal', kind: 'improved', published, expires: published + fortnight },
  };
}
export function activeNews(list: Announcement[], now: number) {
  return list
    .filter((a): a is News => {
      const r = a.release;
      return (
        !!r &&
        Object.hasOwn(destinations, r.target) &&
        ['new', 'improved'].includes(r.kind) &&
        Number.isFinite(r.published) &&
        Number.isFinite(r.expires) &&
        r.published <= now &&
        now < r.expires
      );
    })
    .sort((a, b) => b.release.published - a.release.published);
}
export function badgeFor(list: News[], targets: string[], now: number) {
  return list.find(
    (a) =>
      targets.includes(a.release.target) && now < a.release.published + fortnight && now < a.release.expires,
  )?.release.kind;
}
