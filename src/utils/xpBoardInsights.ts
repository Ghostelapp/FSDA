import {
  calendar,
  points,
  projected,
  thresholds,
  type BoardResponse,
  type Period,
  type XpSource,
} from './xpBoard';

export type LeagueMovement = 'promotion' | 'stay' | 'demotion';

export interface WeekResetCountdown {
  days: number;
  hours: number;
  minutes: number;
  nextMondayDate: string;
}

export interface LeagueProgressInfo {
  currentLeague: number;
  projectedLeague: number;
  movement: LeagueMovement;
  weeklyXp: number;
  nextLeagueIndex: number | null;
  nextThreshold: number | null;
  xpToNextLeague: number;
  segmentProgressPct: number;
  ladderProgressPct: number;
}

export interface StandingSummary {
  myRow: BoardResponse['rows'][number] | null;
  myScore: number;
  projectedPrivateRank: number | null;
  rivalAhead: { alias: string; score: number; xpToOvertake: number; rank: number } | null;
  leadBehind: { alias: string; score: number; margin: number } | null;
  podium: BoardResponse['rows'];
  topScore: number;
  leagueCounts: number[];
  topPercentile: number | null;
}

export interface XpSourceSummary {
  source: XpSource;
  total: number;
  count: number;
  sharePct: number;
}

const warsawPartsFormatter = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/Warsaw',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
});

function getWarsawParts(ts: number) {
  const parts = warsawPartsFormatter.formatToParts(new Date(ts));
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((p) => p.type === type)?.value ?? '0');
  return {
    year: get('year'),
    month: get('month'),
    day: get('day'),
    hour: get('hour'),
    minute: get('minute'),
    second: get('second'),
  };
}

/**
 * Resolves exact UTC timestamp of 00:00:00 Europe/Warsaw for a given YYYY-MM-DD date,
 * accurately handling CET/CEST transitions without relying on host timezone.
 */
export function warsawMidnightUtcMs(isoDate: string): number {
  const [y, m, d] = isoDate.split('-').map(Number);
  // Start with UTC midnight as an initial estimate, then converge via two offset steps
  let guess = Date.UTC(y, m - 1, d, 0, 0, 0);
  for (let i = 0; i < 3; i++) {
    const p = getWarsawParts(guess);
    const asUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
    const targetUtc = Date.UTC(y, m - 1, d, 0, 0, 0);
    const diff = targetUtc - asUtc;
    if (diff === 0) break;
    guess += diff;
  }
  return guess;
}

/**
 * Computes exact days/hours/minutes remaining until the next Monday 00:00 Europe/Warsaw reset.
 */
export function getWeekResetCountdown(now: number): WeekResetCountdown {
  const { week } = calendar(now);
  const nextMonday = new Date(week + 'T00:00:00Z');
  nextMonday.setUTCDate(nextMonday.getUTCDate() + 7);
  const nextMondayDate = nextMonday.toISOString().slice(0, 10);
  const targetMs = warsawMidnightUtcMs(nextMondayDate);
  const remainingMs = Math.max(0, targetMs - now);
  const totalMinutes = Math.ceil(remainingMs / 60000);
  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
  const minutes = totalMinutes % 60;
  return { days, hours, minutes, nextMondayDate };
}

/**
 * Computes weekly league status (promotion/stay/demotion) and ladder progress across all 5 tiers.
 */
export function getLeagueProgress(weeklyXp: number, currentLeague: number): LeagueProgressInfo {
  const safeWeekly = Math.max(0, Math.floor(weeklyXp));
  const maxIndex = thresholds.length - 1;
  const clampedCurrent = Math.min(maxIndex, Math.max(0, currentLeague));
  const projectedLeague = projected(safeWeekly);

  const movement: LeagueMovement =
    projectedLeague > clampedCurrent
      ? 'promotion'
      : projectedLeague < clampedCurrent
      ? 'demotion'
      : 'stay';

  const nextLeagueIndex = projectedLeague < maxIndex ? projectedLeague + 1 : null;
  const nextThreshold = nextLeagueIndex !== null ? thresholds[nextLeagueIndex] : null;
  const currentTierFloor = thresholds[projectedLeague];
  const xpToNextLeague =
    nextThreshold !== null ? Math.max(0, nextThreshold - safeWeekly) : 0;

  const segmentProgressPct =
    nextThreshold !== null && nextThreshold > currentTierFloor
      ? Math.min(
          100,
          Math.max(
            0,
            Math.round(((safeWeekly - currentTierFloor) / (nextThreshold - currentTierFloor)) * 100)
          )
        )
      : 100;

  // Piecewise linear ladder fill across 4 equal intervals between the 5 league milestones
  const ladderProgressPct =
    nextLeagueIndex === null
      ? 100
      : Math.min(
          100,
          Math.round(((projectedLeague + segmentProgressPct / 100) / maxIndex) * 100)
        );

  return {
    currentLeague: clampedCurrent,
    projectedLeague,
    movement,
    weeklyXp: safeWeekly,
    nextLeagueIndex,
    nextThreshold,
    xpToNextLeague,
    segmentProgressPct,
    ladderProgressPct,
  };
}

/**
 * Computes competitive context from real leaderboard rows: podium, rival ahead,
 * margin behind, league distribution, and hypothetical rank if user is private.
 */
export function getStandingSummary(
  rows: BoardResponse['rows'],
  self: BoardResponse['self'],
  period: Period
): StandingSummary {
  const myScore = points(self, period);
  const myIndex = rows.findIndex((r) => r.isMe);
  const myRow = myIndex >= 0 ? rows[myIndex] : null;

  const leagueCounts = thresholds.map(() => 0);
  for (const row of rows) {
    if (row.league >= 0 && row.league < leagueCounts.length) {
      leagueCounts[row.league] += 1;
    }
  }

  const topScore = rows.length > 0 ? rows[0].score : Math.max(myScore, 1);

  let rivalAhead: StandingSummary['rivalAhead'] = null;
  let leadBehind: StandingSummary['leadBehind'] = null;

  if (myRow) {
    // Find nearest row strictly higher in score
    for (let i = myIndex - 1; i >= 0; i--) {
      if (rows[i].score > myRow.score) {
        rivalAhead = {
          alias: rows[i].alias,
          score: rows[i].score,
          xpToOvertake: rows[i].score - myRow.score + 1,
          rank: rows[i].rank,
        };
        break;
      }
    }
    // Find nearest row strictly lower in score
    for (let i = myIndex + 1; i < rows.length; i++) {
      if (rows[i].score < myRow.score) {
        leadBehind = {
          alias: rows[i].alias,
          score: rows[i].score,
          margin: myRow.score - rows[i].score,
        };
        break;
      }
    }
  }

  let projectedPrivateRank: number | null = null;
  if (!self.alias && myScore > 0) {
    const strictlyAhead = rows.filter((r) => r.score > myScore).length;
    projectedPrivateRank = strictlyAhead + 1;
  }

  const topPercentile =
    myRow && rows.length >= 4
      ? Math.max(1, Math.round((myRow.rank / rows.length) * 100))
      : null;

  return {
    myRow,
    myScore,
    projectedPrivateRank,
    rivalAhead,
    leadBehind,
    podium: rows.slice(0, 3),
    topScore,
    leagueCounts,
    topPercentile,
  };
}

/**
 * Aggregates positive XP changes from the user's recent history by source.
 */
export function summarizeXpHistory(
  history: BoardResponse['self']['history']
): XpSourceSummary[] {
  const totals = new Map<XpSource, { total: number; count: number }>();
  let grandTotal = 0;

  for (const item of history) {
    if (item.delta <= 0) continue;
    grandTotal += item.delta;
    const prev = totals.get(item.source) ?? { total: 0, count: 0 };
    totals.set(item.source, {
      total: prev.total + item.delta,
      count: prev.count + 1,
    });
  }

  if (grandTotal === 0) return [];

  return Array.from(totals.entries())
    .map(([source, stat]) => ({
      source,
      total: stat.total,
      count: stat.count,
      sharePct: Math.max(1, Math.round((stat.total / grandTotal) * 100)),
    }))
    .sort((a, b) => b.total - a.total);
}

const AVATAR_TONES = [
  'bg-indigo-500/20 text-indigo-200 border-indigo-400/35',
  'bg-sky-500/20 text-sky-200 border-sky-400/35',
  'bg-emerald-500/20 text-emerald-200 border-emerald-400/35',
  'bg-amber-500/20 text-amber-200 border-amber-400/35',
  'bg-violet-500/20 text-violet-200 border-violet-400/35',
  'bg-teal-500/20 text-teal-200 border-teal-400/35',
] as const;

export function getAliasVisual(alias: string): { initials: string; toneClass: string } {
  const cleaned = alias.replace(/^FSDA-/i, '').trim() || alias.trim();
  const initials = cleaned.slice(0, 2).toUpperCase() || 'XP';
  let hash = 0;
  for (let i = 0; i < alias.length; i++) {
    hash = (hash * 31 + alias.charCodeAt(i)) | 0;
  }
  const toneClass = AVATAR_TONES[Math.abs(hash) % AVATAR_TONES.length];
  return { initials, toneClass };
}
