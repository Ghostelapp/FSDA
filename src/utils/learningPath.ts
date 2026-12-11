import { User } from '../types';
import { AppLanguage } from './i18n';
import { MapLessonNode } from './curriculumMap';
import { buildWeeklyLeaderboard } from './developerSimulators';

export interface DailyInsightCard {
  id: string;
  tag: string;
  badge: string;
  title: string;
  teaser: string;
  fact: string;
  actionLabel: string;
  targetTab: 'flashcards' | 'terminal' | 'sql_studio' | 'event_loop' | 'api_studio';
}

export interface LeagueSummary {
  tierName: string;
  tierKey: 'bronze' | 'silver' | 'gold' | 'emerald' | 'diamond';
  rankPosition: number;
  totalParticipants: number;
  xp: number;
  nextTierName: string | null;
  xpToNextTier: number;
}

export interface PathMissionItem {
  id: string;
  title: string;
  current: number;
  target: number;
  percent: number;
  xpReward: number;
  completed: boolean;
}

export interface HexNodePosition {
  lessonId: string;
  xOffsetPx: number;
  centerX: number;
  centerY: number;
}

export interface PathConnectorSegment {
  fromLessonId: string;
  toLessonId: string;
  d: string;
  state: 'completed' | 'active' | 'upcoming';
}

const WINDING_X_DESKTOP = [0, 46, 72, 42, 0, -46, -72, -42];
const WINDING_X_COMPACT = [0, 30, 44, 26, 0, -30, -44, -26];

export const PATH_STAGE_WIDTH = 320;
export const PATH_ROW_HEIGHT = 96;
export const HEX_NODE_SIZE = 64;

export function computeHexPathOffset(
  indexInZone: number,
  isCompactViewport: boolean = false
): number {
  const safeIdx = Math.max(0, Math.floor(indexInZone));
  const pattern = isCompactViewport ? WINDING_X_COMPACT : WINDING_X_DESKTOP;
  return pattern[safeIdx % pattern.length];
}

export function buildZonePathGeometry(
  nodes: Pick<MapLessonNode, 'lesson' | 'status'>[],
  isCompactViewport: boolean = false
): {
  totalHeight: number;
  positions: HexNodePosition[];
  connectors: PathConnectorSegment[];
} {
  if (nodes.length === 0) {
    return { totalHeight: 0, positions: [], connectors: [] };
  }

  const centerBaselineX = PATH_STAGE_WIDTH / 2;
  const positions: HexNodePosition[] = nodes.map((node, index) => {
    const xOffsetPx = computeHexPathOffset(index, isCompactViewport);
    return {
      lessonId: node.lesson.id,
      xOffsetPx,
      centerX: centerBaselineX + xOffsetPx,
      centerY: index * PATH_ROW_HEIGHT + HEX_NODE_SIZE / 2,
    };
  });

  const connectors: PathConnectorSegment[] = [];
  for (let i = 0; i < nodes.length - 1; i++) {
    const fromPos = positions[i];
    const toPos = positions[i + 1];
    const fromNode = nodes[i];
    const toNode = nodes[i + 1];

    const y1 = fromPos.centerY;
    const y2 = toPos.centerY;
    const midY = (y1 + y2) / 2;
    const d = `M ${fromPos.centerX} ${y1} C ${fromPos.centerX} ${midY}, ${toPos.centerX} ${midY}, ${toPos.centerX} ${y2}`;

    const state: PathConnectorSegment['state'] =
      fromNode.status === 'completed' && toNode.status === 'completed'
        ? 'completed'
        : fromNode.status === 'completed' || fromNode.status === 'current' || toNode.status === 'current'
        ? 'active'
        : 'upcoming';

    connectors.push({
      fromLessonId: fromNode.lesson.id,
      toLessonId: toNode.lesson.id,
      d,
      state,
    });
  }

  const totalHeight = (nodes.length - 1) * PATH_ROW_HEIGHT + HEX_NODE_SIZE;
  return { totalHeight, positions, connectors };
}

const DAILY_INSIGHT_CARDS_PL: DailyInsightCard[] = [
  {
    id: 'card-html-history',
    tag: 'HTML5',
    badge: '<HTML>',
    title: 'Dzisiejsza karta: HTML',
    teaser: '1989 · Pierwsza specyfikacja hipertekstu powstała w ośrodku CERN dla dzielenia dokumentów naukowych.',
    fact: 'Tim Berners-Lee zdefiniował w niej zaledwie 18 podstawowych znaczników — aż 11 z nich (m.in. <p>, <h1>, <a>, <ul>) działa w przeglądarkach do dziś.',
    actionLabel: 'Otwórz Fiszki HTML',
    targetTab: 'flashcards',
  },
  {
    id: 'card-css-grid',
    tag: 'CSS3',
    badge: 'CSS',
    title: 'Dzisiejsza karta: CSS Grid',
    teaser: 'minmax(260px, 1fr) pozwala zbudować responsywną siatkę kart bez pisania ani jednego @media query.',
    fact: 'Połączenie repeat(auto-fit, minmax(260px, 1fr)) automatycznie zawija kolumny, gdy ekran się zwęża, zachowując równe odstępy gap.',
    actionLabel: 'Zobacz ściągi CSS',
    targetTab: 'flashcards',
  },
  {
    id: 'card-js-event-loop',
    tag: 'JS Runtime',
    badge: 'JS',
    title: 'Dzisiejsza karta: Event Loop',
    teaser: 'Dlaczego Promise.then() wykonuje się zawsze przed setTimeout(..., 0), nawet gdy oba są już gotowe?',
    fact: 'Silnik JS opróżnia całą kolejkę mikrozadań (Microtask Queue: Promise, queueMicrotask) po każdym zadaniu na stosie, zanim przejdzie do kolejnego makrozadania.',
    actionLabel: 'Uruchom Wizualizator',
    targetTab: 'event_loop',
  },
  {
    id: 'card-sql-index',
    tag: 'PostgreSQL',
    badge: 'SQL',
    title: 'Dzisiejsza karta: Indeksy SQL',
    teaser: 'Brak indeksu na kolumnie klucza obcego wymusza pełny skan tabeli (Seq Scan) przy każdym złączeniu JOIN.',
    fact: 'Indeks B-Tree skraca wyszukiwanie z O(n) do O(log n) — przy milionie wierszy różnica spada z kilkuset milisekund do poniżej 1 ms.',
    actionLabel: 'Ćwicz w Studio SQL',
    targetTab: 'sql_studio',
  },
  {
    id: 'card-git-reflog',
    tag: 'Git CLI',
    badge: 'GIT',
    title: 'Dzisiejsza karta: git reflog',
    teaser: 'Zrobiłeś przypadkowy git reset --hard i zniknęły commity? W Gicie niemal nic nie znika od razu.',
    fact: 'Polecenie git reflog przechowuje lokalną historię przemieszczeń wskaźnika HEAD przez co najmniej 30 dni, pozwalając odzyskać utracony commit po jego hashu.',
    actionLabel: 'Otwórz Terminal Git',
    targetTab: 'terminal',
  },
  {
    id: 'card-rest-idempotency',
    tag: 'REST API',
    badge: 'API',
    title: 'Dzisiejsza karta: Idempotentność HTTP',
    teaser: 'Metody GET, PUT i DELETE są idempotentne, natomiast wielokrotne wywołanie POST tworzy kolejne zasoby.',
    fact: 'W API płatniczych (np. Stripe) nagłówek Idempotency-Key gwarantuje, że ponowienie żądania POST po utracie sieci nie obciąży klienta podwójnie.',
    actionLabel: 'Przetestuj w REST Studio',
    targetTab: 'api_studio',
  },
];

const DAILY_INSIGHT_CARDS_EN: DailyInsightCard[] = [
  {
    id: 'card-html-history',
    tag: 'HTML5',
    badge: '<HTML>',
    title: "Today's Card: HTML",
    teaser: '1989 · The earliest hypertext draft was written at CERN so researchers could link cross-referenced papers.',
    fact: 'Tim Berners-Lee originally shipped 18 HTML tags — and 11 of them (including <p>, <h1>, <a>, and <ul>) still work identically in modern browsers.',
    actionLabel: 'Open HTML Flashcards',
    targetTab: 'flashcards',
  },
  {
    id: 'card-css-grid',
    tag: 'CSS3',
    badge: 'CSS',
    title: "Today's Card: CSS Grid",
    teaser: 'minmax(260px, 1fr) builds a fluid responsive grid without writing a single @media query.',
    fact: 'Combining repeat(auto-fit, minmax(260px, 1fr)) lets the browser calculate optimal column wraps automatically while keeping uniform gaps.',
    actionLabel: 'Browse CSS Cheatsheets',
    targetTab: 'flashcards',
  },
  {
    id: 'card-js-event-loop',
    tag: 'JS Runtime',
    badge: 'JS',
    title: "Today's Card: Event Loop",
    teaser: 'Why does Promise.then() consistently execute before setTimeout(..., 0) even at 0ms delay?',
    fact: 'The JS runtime drains the entire Microtask Queue (Promises, queueMicrotask) immediately after the call stack clears before picking up the next macrotask.',
    actionLabel: 'Open Event Loop Lab',
    targetTab: 'event_loop',
  },
  {
    id: 'card-sql-index',
    tag: 'PostgreSQL',
    badge: 'SQL',
    title: "Today's Card: SQL Indexes",
    teaser: 'Missing an index on a foreign-key column forces a full Sequential Scan on every relational JOIN.',
    fact: 'A B-Tree index reduces lookup complexity from O(n) to O(log n), shrinking million-row queries from hundreds of milliseconds to under 1 ms.',
    actionLabel: 'Practice in SQL Studio',
    targetTab: 'sql_studio',
  },
  {
    id: 'card-git-reflog',
    tag: 'Git CLI',
    badge: 'GIT',
    title: "Today's Card: git reflog",
    teaser: 'Ran git reset --hard by mistake and panicked? Almost nothing in Git vanishes immediately.',
    fact: 'git reflog records every local HEAD movement for at least 30 days, letting you check out or cherry-pick any "lost" commit hash.',
    actionLabel: 'Open Git Terminal',
    targetTab: 'terminal',
  },
  {
    id: 'card-rest-idempotency',
    tag: 'REST API',
    badge: 'API',
    title: "Today's Card: HTTP Idempotency",
    teaser: 'GET, PUT, and DELETE are idempotent by spec, whereas repeating POST can create duplicate resources.',
    fact: 'Production payment APIs rely on an Idempotency-Key header so client retries on flaky mobile networks never double-charge.',
    actionLabel: 'Test in REST Studio',
    targetTab: 'api_studio',
  },
];

export function getDailyInsightCard(
  language: AppLanguage = 'pl',
  dayShift: number = 0,
  nowDate: Date = new Date()
): DailyInsightCard {
  const deck = language === 'en' ? DAILY_INSIGHT_CARDS_EN : DAILY_INSIGHT_CARDS_PL;
  const daysSinceEpoch = Math.floor(
    Date.UTC(nowDate.getUTCFullYear(), nowDate.getUTCMonth(), nowDate.getUTCDate()) /
      (1000 * 60 * 60 * 24)
  );
  const rawIdx = (daysSinceEpoch + dayShift) % deck.length;
  const safeIdx = rawIdx < 0 ? rawIdx + deck.length : rawIdx;
  return deck[safeIdx];
}

export function computeLeagueSummary(
  user: User,
  allUsers: User[],
  language: AppLanguage = 'pl'
): LeagueSummary {
  const safeXp = Math.max(0, Math.floor(user.xp ?? 0));
  const isEn = language === 'en';

  const tiers: {
    key: LeagueSummary['tierKey'];
    minXp: number;
    pl: string;
    en: string;
  }[] = [
    { key: 'bronze', minXp: 0, pl: 'Liga Brązowa', en: 'Bronze League' },
    { key: 'silver', minXp: 300, pl: 'Liga Srebrna', en: 'Silver League' },
    { key: 'gold', minXp: 1000, pl: 'Liga Złota', en: 'Gold League' },
    { key: 'emerald', minXp: 2500, pl: 'Liga Szmaragdowa', en: 'Emerald League' },
    { key: 'diamond', minXp: 5000, pl: 'Liga Diamentowa', en: 'Diamond League' },
  ];

  let activeIdx = 0;
  for (let i = 0; i < tiers.length; i++) {
    if (safeXp >= tiers[i].minXp) activeIdx = i;
  }

  const currentTier = tiers[activeIdx];
  const nextTier = tiers[activeIdx + 1] ?? null;

  const board = buildWeeklyLeaderboard(user, allUsers, language);
  const userIdx = board.findIndex((entry) => entry.isCurrentUser || entry.id === user.id);

  return {
    tierName: isEn ? currentTier.en : currentTier.pl,
    tierKey: currentTier.key,
    rankPosition: userIdx >= 0 ? userIdx + 1 : 1,
    totalParticipants: board.length,
    xp: safeXp,
    nextTierName: nextTier ? (isEn ? nextTier.en : nextTier.pl) : null,
    xpToNextTier: nextTier ? Math.max(0, nextTier.minXp - safeXp) : 0,
  };
}

export function computeDailyMissions(
  user: User,
  totalLessonsCount: number,
  language: AppLanguage = 'pl'
): PathMissionItem[] {
  const isEn = language === 'en';
  const completedLessons = Array.isArray(user.completedLessons) ? user.completedLessons.length : 0;
  const quizScores = Object.values(user.quizScores ?? {});
  const passedQuizzesCount = quizScores.filter((s) => typeof s === 'number' && s >= 80).length;
  const completedProjectsCount = Array.isArray(user.completedProjects)
    ? user.completedProjects.length
    : 0;
  const savedExercisesCount = Object.keys(user.savedCode ?? {}).length;

  // Dynamic milestone targets that grow smoothly as the learner progresses
  const nextLessonTarget = Math.min(
    Math.max(3, totalLessonsCount || 96),
    Math.max(3, (Math.floor(completedLessons / 4) + 1) * 4)
  );
  const nextQuizTarget = Math.max(2, (Math.floor(passedQuizzesCount / 3) + 1) * 3);
  const handsOnTotal = completedProjectsCount + savedExercisesCount;
  const nextHandsOnTarget = Math.max(2, (Math.floor(handsOnTotal / 3) + 1) * 3);

  const items: Omit<PathMissionItem, 'percent' | 'completed'>[] = [
    {
      id: 'mission-lessons',
      title: isEn
        ? `Complete ${nextLessonTarget} path lessons`
        : `Ukończ ${nextLessonTarget} lekcji na ścieżce`,
      current: Math.min(completedLessons, nextLessonTarget),
      target: nextLessonTarget,
      xpReward: 50,
    },
    {
      id: 'mission-quizzes',
      title: isEn
        ? `Score 80%+ on ${nextQuizTarget} quizzes`
        : `Zdaj ${nextQuizTarget} quizów na min. 80%`,
      current: Math.min(passedQuizzesCount, nextQuizTarget),
      target: nextQuizTarget,
      xpReward: 75,
    },
    {
      id: 'mission-practice',
      title: isEn
        ? `Finish ${nextHandsOnTarget} code labs or projects`
        : `Zrealizuj ${nextHandsOnTarget} zadań kodu lub projektów`,
      current: Math.min(handsOnTotal, nextHandsOnTarget),
      target: nextHandsOnTarget,
      xpReward: 100,
    },
  ];

  return items.map((item) => {
    const percent = Math.min(100, Math.round((item.current / Math.max(1, item.target)) * 100));
    return {
      ...item,
      percent,
      completed: item.current >= item.target,
    };
  });
}
