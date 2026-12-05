import { User } from '../types';
import {
  CAREER_MISSIONS,
  CAREER_RANKS,
  CareerEntitlementTier,
  CareerMission,
  CareerRankDefinition,
  CareerRankId,
  getCareerMissionById,
} from '../data/careerMissionsData';
import type { ValidationSummary } from './codeRunner';
import type { AppLanguage } from './i18n';

export const CAREER_PORTFOLIO_SAVED_CODE_KEY = '__career_simulator_portfolio_v1__';
export const CAREER_LOCAL_STORAGE_KEY = 'fsda_developer_career_portfolio_v1';

/**
 * Live payment billing is explicitly disabled in v1.0 until production approval.
 */
export const PAYMENTS_LIVE_CHARGES_ENABLED = false;

export interface CareerPortfolioTestItem {
  id: string;
  description: string;
  passed: boolean;
}

export interface CareerPortfolioEntry {
  missionId: string;
  missionCode: string;
  titlePl: string;
  titleEn: string;
  clientCompany: string;
  ticketId: string;
  completedAt: string;
  xpEarned: number;
  skills: string[];
  passedCount: number;
  totalCount: number;
  testResults: CareerPortfolioTestItem[];
  solutionCode: {
    html: string;
    css: string;
    js: string;
  };
}

export interface CareerProgressionState {
  currentRank: CareerRankDefinition;
  nextRank: CareerRankDefinition | null;
  completedMissionIds: string[];
  missingForNextRankIds: string[];
  progressPercentToNextRank: number;
}

export interface MissionAccessResult {
  allowed: boolean;
  userTier: CareerEntitlementTier;
  requiredTier: CareerEntitlementTier;
  reasonPl: string;
  reasonEn: string;
}

export function getCareerRewardId(missionId: string): string {
  return `career_${missionId.replace(/-/g, '_')}`;
}

export function getUserCareerEntitlement(user: Pick<User, 'isPro' | 'proPlan' | 'role'> | null | undefined): CareerEntitlementTier {
  if (!user) return 'free';
  if (user.proPlan === 'lifetime' || user.role === 'admin') {
    return 'lifetime';
  }
  if (user.isPro) {
    return 'premium';
  }
  return 'free';
}

const TIER_WEIGHT: Record<CareerEntitlementTier, number> = {
  free: 1,
  premium: 2,
  lifetime: 3,
};

export function canAccessCareerMission(
  user: Pick<User, 'isPro' | 'proPlan' | 'role'> | null | undefined,
  mission: Pick<CareerMission, 'id' | 'code' | 'accessTier'>
): MissionAccessResult {
  const userTier = getUserCareerEntitlement(user);
  const requiredTier = mission.accessTier;
  const allowed = TIER_WEIGHT[userTier] >= TIER_WEIGHT[requiredTier];

  if (allowed) {
    return {
      allowed: true,
      userTier,
      requiredTier,
      reasonPl: 'Dostęp odblokowany.',
      reasonEn: 'Access granted.',
    };
  }

  if (requiredTier === 'lifetime') {
    return {
      allowed: false,
      userTier,
      requiredTier,
      reasonPl: `${mission.code} wymaga pakietu Lifetime Developer Access.`,
      reasonEn: `${mission.code} requires the Lifetime Developer Access package.`,
    };
  }

  return {
    allowed: false,
    userTier,
    requiredTier,
    reasonPl: `${mission.code} jest częścią ścieżki Developer Career Premium.`,
    reasonEn: `${mission.code} is part of the Developer Career Premium track.`,
  };
}

/**
 * Promotion requires passing the specific required missions, not just accumulating XP.
 */
export function computeCareerProgression(completedMissionIds: string[]): CareerProgressionState {
  const completedSet = new Set(completedMissionIds);

  let currentRank = CAREER_RANKS[0];
  for (const rank of CAREER_RANKS) {
    const allRequiredDone = rank.requiredMissionIds.every((id) => completedSet.has(id));
    if (allRequiredDone) {
      currentRank = rank;
    } else {
      break;
    }
  }

  const currentIdx = CAREER_RANKS.findIndex((r) => r.id === currentRank.id);
  const nextRank = currentIdx >= 0 && currentIdx + 1 < CAREER_RANKS.length ? CAREER_RANKS[currentIdx + 1] : null;

  if (!nextRank) {
    return {
      currentRank,
      nextRank: null,
      completedMissionIds: Array.from(completedSet),
      missingForNextRankIds: [],
      progressPercentToNextRank: 100,
    };
  }

  const missingForNextRankIds = nextRank.requiredMissionIds.filter((id) => !completedSet.has(id));
  const totalReq = nextRank.requiredMissionIds.length || 1;
  const doneReq = totalReq - missingForNextRankIds.length;
  const progressPercentToNextRank = Math.round((doneReq / totalReq) * 100);

  return {
    currentRank,
    nextRank,
    completedMissionIds: Array.from(completedSet),
    missingForNextRankIds,
    progressPercentToNextRank,
  };
}

export function sanitizePortfolioEntries(raw: unknown): CareerPortfolioEntry[] {
  if (!Array.isArray(raw)) return [];
  const validEntries: CareerPortfolioEntry[] = [];
  const seenIds = new Set<string>();

  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const rec = item as Partial<CareerPortfolioEntry>;
    if (typeof rec.missionId !== 'string') continue;
    const mission = getCareerMissionById(rec.missionId);
    if (!mission || seenIds.has(mission.id)) continue;

    const passedCount = Math.max(0, Number(rec.passedCount) || mission.exercisePl.rules.length);
    const totalCount = Math.max(1, Number(rec.totalCount) || mission.exercisePl.rules.length);
    if (passedCount < totalCount) continue;

    seenIds.add(mission.id);
    validEntries.push({
      missionId: mission.id,
      missionCode: mission.code,
      titlePl: mission.titlePl,
      titleEn: mission.titleEn,
      clientCompany: mission.clientMessage.companyName,
      ticketId: mission.clientMessage.ticketId,
      completedAt: typeof rec.completedAt === 'string' ? rec.completedAt.slice(0, 40) : new Date().toISOString(),
      xpEarned: mission.xpReward,
      skills: [...mission.skills],
      passedCount,
      totalCount,
      testResults: Array.isArray(rec.testResults)
        ? rec.testResults
            .filter((t): t is CareerPortfolioTestItem => Boolean(t && typeof t.id === 'string'))
            .map((t) => ({
              id: String(t.id).slice(0, 80),
              description: String(t.description || '').slice(0, 240),
              passed: Boolean(t.passed),
            }))
        : mission.exercisePl.rules.map((r) => ({
            id: r.id,
            description: r.description,
            passed: true,
          })),
      solutionCode: {
        html: String(rec.solutionCode?.html ?? mission.exercisePl.starterCode.html).slice(0, 12000),
        css: String(rec.solutionCode?.css ?? mission.exercisePl.starterCode.css).slice(0, 12000),
        js: String(rec.solutionCode?.js ?? mission.exercisePl.starterCode.js).slice(0, 12000),
      },
    });
  }

  return validEntries.sort((a, b) => {
    const ma = getCareerMissionById(a.missionId)?.order ?? 99;
    const mb = getCareerMissionById(b.missionId)?.order ?? 99;
    return ma - mb;
  });
}

export function extractCareerPortfolioFromUser(
  user: Pick<User, 'savedCode' | 'claimedRewards'> | null | undefined,
  localFallbackRaw?: string | null
): CareerPortfolioEntry[] {
  const entriesById = new Map<string, CareerPortfolioEntry>();

  // 1. Parse local fallback if provided
  if (localFallbackRaw) {
    try {
      const parsedLocal = sanitizePortfolioEntries(JSON.parse(localFallbackRaw));
      for (const item of parsedLocal) {
        entriesById.set(item.missionId, item);
      }
    } catch {
      // Ignore malformed local JSON
    }
  }

  // 2. Parse cloud-synced savedCode[CAREER_PORTFOLIO_SAVED_CODE_KEY]
  const rawCloudJson = user?.savedCode?.[CAREER_PORTFOLIO_SAVED_CODE_KEY]?.js;
  if (rawCloudJson) {
    try {
      const parsedCloud = sanitizePortfolioEntries(JSON.parse(rawCloudJson));
      for (const item of parsedCloud) {
        entriesById.set(item.missionId, item);
      }
    } catch {
      // Ignore malformed savedCode JSON
    }
  }

  // 3. Reconstruct from claimedRewards + savedCode[exercise.id] if a reward was claimed
  const claimed = Array.isArray(user?.claimedRewards) ? user.claimedRewards : [];
  for (const mission of CAREER_MISSIONS) {
    const rewardId = getCareerRewardId(mission.id);
    if (claimed.includes(rewardId) && !entriesById.has(mission.id)) {
      const savedExerciseCode = user?.savedCode?.[mission.exercisePl.id];
      entriesById.set(mission.id, {
        missionId: mission.id,
        missionCode: mission.code,
        titlePl: mission.titlePl,
        titleEn: mission.titleEn,
        clientCompany: mission.clientMessage.companyName,
        ticketId: mission.clientMessage.ticketId,
        completedAt: new Date().toISOString(),
        xpEarned: mission.xpReward,
        skills: [...mission.skills],
        passedCount: mission.exercisePl.rules.length,
        totalCount: mission.exercisePl.rules.length,
        testResults: mission.exercisePl.rules.map((r) => ({
          id: r.id,
          description: r.description,
          passed: true,
        })),
        solutionCode: savedExerciseCode || mission.exercisePl.solutionCode,
      });
    }
  }

  return Array.from(entriesById.values()).sort((a, b) => {
    const ma = getCareerMissionById(a.missionId)?.order ?? 99;
    const mb = getCareerMissionById(b.missionId)?.order ?? 99;
    return ma - mb;
  });
}

export function buildPortfolioEntryFromValidation(
  mission: CareerMission,
  code: { html: string; css: string; js: string },
  validation: ValidationSummary,
  completedAt: string = new Date().toISOString()
): CareerPortfolioEntry | null {
  if (!validation.allPassed || validation.totalCount === 0) {
    return null;
  }

  return {
    missionId: mission.id,
    missionCode: mission.code,
    titlePl: mission.titlePl,
    titleEn: mission.titleEn,
    clientCompany: mission.clientMessage.companyName,
    ticketId: mission.clientMessage.ticketId,
    completedAt,
    xpEarned: mission.xpReward,
    skills: [...mission.skills],
    passedCount: validation.passedCount,
    totalCount: validation.totalCount,
    testResults: validation.results.map((r) => ({
      id: r.id,
      description: r.description,
      passed: r.passed,
    })),
    solutionCode: {
      html: code.html,
      css: code.css,
      js: code.js,
    },
  };
}

export function serializePortfolioForSavedCode(
  entries: CareerPortfolioEntry[],
  currentRankId: CareerRankId
): { html: string; css: string; js: string } {
  const compact = entries.map((e) => ({
    missionId: e.missionId,
    completedAt: e.completedAt,
    passedCount: e.passedCount,
    totalCount: e.totalCount,
    testResults: e.testResults,
    solutionCode: {
      html: e.solutionCode.html.slice(0, 6000),
      css: e.solutionCode.css.slice(0, 6000),
      js: e.solutionCode.js.slice(0, 6000),
    },
  }));
  return {
    html: 'fsda-career-simulator-1.0',
    css: currentRankId,
    js: JSON.stringify(compact),
  };
}

export function generateCareerPortfolioMarkdown(
  userName: string,
  progression: CareerProgressionState,
  portfolio: CareerPortfolioEntry[],
  language: AppLanguage = 'pl'
): string {
  const isEn = language === 'en';
  const rankTitle = isEn ? progression.currentRank.titleEn : progression.currentRank.titlePl;
  const allSkills = Array.from(new Set(portfolio.flatMap((p) => p.skills)));

  const lines: string[] = [
    `# ${userName} — FSDA Developer Career Portfolio`,
    `> *Don’t just learn to code. Experience being a developer.*`,
    '',
    `- **${isEn ? 'Current Rank' : 'Aktualny Poziom Kariery'}:** ${rankTitle}`,
    `- **${isEn ? 'Verified Client Missions' : 'Zaliczone Zlecenia Klientów'}:** ${portfolio.length} / ${CAREER_MISSIONS.length}`,
    `- **${isEn ? 'Verified Engineering Skills' : 'Potwierdzone Umiejętności'}:** ${
      allSkills.length > 0 ? allSkills.join(', ') : isEn ? 'In progress' : 'W trakcie zdobywania'
    }`,
    '',
  ];

  if (portfolio.length === 0) {
    lines.push(
      isEn
        ? '_Complete your first client ticket in Developer Career Simulator to populate your verified engineering portfolio._'
        : '_Ukończ swoje pierwsze zlecenie w Developer Career Simulator, aby wygenerować wpis w portfolio z kodem i wynikami testów._'
    );
    return lines.join('\n');
  }

  for (const item of portfolio) {
    const title = isEn ? item.titleEn : item.titlePl;
    lines.push(`## ${item.missionCode}: ${title}`);
    lines.push(
      `- **${isEn ? 'Client & Ticket' : 'Klient i Zgłoszenie'}:** ${item.clientCompany} (\`#${item.ticketId}\`)`
    );
    lines.push(
      `- **${isEn ? 'Automated Sandbox Tests' : 'Wyniki Testów Automatycznych'}:** ${item.passedCount}/${item.totalCount} PASS`
    );
    lines.push(`- **${isEn ? 'Skills Applied' : 'Zastosowane Umiejętności'}:** ${item.skills.join(', ')}`);
    lines.push('');
    lines.push('### Verified Test Suite');
    for (const t of item.testResults) {
      lines.push(`- [x] ${t.description}`);
    }
    lines.push('');
    lines.push('### Solution Code');
    const mission = getCareerMissionById(item.missionId);
    if (mission?.primaryFile === 'css') {
      lines.push('```css');
      lines.push(item.solutionCode.css.trim());
      lines.push('```');
    } else {
      lines.push('```javascript');
      lines.push(item.solutionCode.js.trim());
      lines.push('```');
    }
    lines.push('');
  }

  return lines.join('\n');
}
