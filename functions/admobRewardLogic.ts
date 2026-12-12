import { calculateLevel, checkBadgesToUnlock } from '../src/utils/gamification';
import type { User } from '../src/types';

export type AdmobRewardType = 'heart' | 'xp_bonus' | 'streak_freeze' | 'hint';

export const ALLOWED_ADMOB_REWARD_TYPES = new Set<AdmobRewardType>([
  'heart',
  'xp_bonus',
  'streak_freeze',
  'hint',
]);

export function normalizeAdmobRewardType(rawType: unknown): AdmobRewardType {
  return typeof rawType === 'string' && ALLOWED_ADMOB_REWARD_TYPES.has(rawType as AdmobRewardType)
    ? (rawType as AdmobRewardType)
    : 'heart';
}

export function computeAdmobRewardUpdate(
  profile: Record<string, unknown>,
  rewardType: AdmobRewardType
): Record<string, unknown> {
  const applyXpReward = (xpDelta: number) => {
    const xp = Math.max(0, Number(profile.xp) || 0) + xpDelta;
    const level = calculateLevel(xp).level;
    const existingBadges: string[] = Array.isArray(profile.unlockedBadges)
      ? (profile.unlockedBadges as string[])
      : [];
    const badgeCandidate = {
      completedLessons: [],
      completedProjects: [],
      quizScores: {},
      unlockedBadges: existingBadges,
      streakDays: 0,
      ...profile,
      xp,
      level,
    } as User;
    const newBadges = checkBadgesToUnlock(badgeCandidate).filter((b) => !existingBadges.includes(b));
    return {
      xp,
      level,
      ...(newBadges.length > 0 ? { unlockedBadges: [...existingBadges, ...newBadges] } : {}),
    };
  };

  if (rewardType === 'xp_bonus') {
    return applyXpReward(50);
  }
  if (rewardType === 'streak_freeze') {
    const streakFreezes = Math.max(0, Number(profile.streakFreezes) || 0) + 1;
    return { streakFreezes };
  }
  if (rewardType === 'hint') {
    return applyXpReward(10);
  }

  const max = typeof profile.maxLives === 'number' && profile.maxLives > 0 ? profile.maxLives : 5;
  const currentLives = typeof profile.lives === 'number' ? profile.lives : max;
  if (currentLives >= max) {
    return applyXpReward(20);
  }
  const lives = Math.min(max, currentLives + 1);
  return {
    lives,
    ...(lives >= max ? { lastHeartLostTimestamp: null } : {}),
  };
}
