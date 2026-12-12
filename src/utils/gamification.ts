import { User, Lesson, ReviewItem } from '../types';
import { AppLanguage, getLocalizedLevelTitle } from './i18n';

export interface LevelInfo {
  level: number;
  title: string;
  minXp: number;
  maxXp: number;
  currentLevelXp: number;
  levelXpSpan: number;
  progressPercent: number;
}

export const LEVEL_TIERS: { level: number; title: string; minXp: number }[] = [
  { level: 1, title: 'Aspirujący Programista', minXp: 0 },
  { level: 2, title: 'Adept Podstaw & Terminala', minXp: 150 },
  { level: 3, title: 'Mistrz Semantyki HTML & CSS', minXp: 400 },
  { level: 4, title: 'Eksplorator JavaScript & DOM', minXp: 800 },
  { level: 5, title: 'Architekt Interfejsów React', minXp: 1400 },
  { level: 6, title: 'Inżynier Backend & Node.js', minXp: 2200 },
  { level: 7, title: 'Specjalista Bazy Danych & SQL', minXp: 3200 },
  { level: 8, title: 'Strażnik Bezpieczeństwa & Auth', minXp: 4400 },
  { level: 9, title: 'Praktyk DevOps & CI/CD', minXp: 6000 },
  { level: 10, title: 'Samodzielny Junior Full Stack', minXp: 8000 },
];

export function calculateLevel(xp: number, language: AppLanguage = 'pl'): LevelInfo {
  const safeXp = Math.max(0, Math.floor(xp));
  let currentTierIndex = 0;

  for (let i = 0; i < LEVEL_TIERS.length; i++) {
    if (safeXp >= LEVEL_TIERS[i].minXp) {
      currentTierIndex = i;
    } else {
      break;
    }
  }

  const currentTier = LEVEL_TIERS[currentTierIndex];
  const nextTier = LEVEL_TIERS[currentTierIndex + 1];
  const localizedTitle = getLocalizedLevelTitle(currentTier.level, currentTier.title, language);

  if (!nextTier) {
    return {
      level: currentTier.level,
      title: localizedTitle,
      minXp: currentTier.minXp,
      maxXp: currentTier.minXp * 1.5,
      currentLevelXp: safeXp - currentTier.minXp,
      levelXpSpan: currentTier.minXp * 0.5,
      progressPercent: 100,
    };
  }

  const levelXpSpan = nextTier.minXp - currentTier.minXp;
  const currentLevelXp = safeXp - currentTier.minXp;
  const progressPercent = Math.min(100, Math.max(0, Math.round((currentLevelXp / levelXpSpan) * 100)));

  return {
    level: currentTier.level,
    title: localizedTitle,
    minXp: currentTier.minXp,
    maxXp: nextTier.minXp,
    currentLevelXp,
    levelXpSpan,
    progressPercent,
  };
}

export function updateStreak(
  lastActiveDateStr: string,
  currentStreak: number,
  todayDateStr: string,
  streakFreezes: number = 0
): { newStreak: number; shouldIncrement: boolean; freezeUsed: boolean; remainingFreezes: number } {
  const safeFreezes = Math.max(0, Math.floor(Number(streakFreezes) || 0));

  if (!lastActiveDateStr) {
    return { newStreak: 1, shouldIncrement: true, freezeUsed: false, remainingFreezes: safeFreezes };
  }

  const lastDate = new Date(lastActiveDateStr);
  const today = new Date(todayDateStr);

  // Normalize to UTC midnight
  const lastUtc = Date.UTC(lastDate.getFullYear(), lastDate.getMonth(), lastDate.getDate());
  const todayUtc = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());

  const diffDays = Math.round((todayUtc - lastUtc) / (1000 * 60 * 60 * 24));

  if (diffDays <= 0) {
    // Already active today
    return { newStreak: currentStreak, shouldIncrement: false, freezeUsed: false, remainingFreezes: safeFreezes };
  } else if (diffDays === 1) {
    // Exactly consecutive day
    return { newStreak: currentStreak + 1, shouldIncrement: true, freezeUsed: false, remainingFreezes: safeFreezes };
  } else {
    const missedDays = diffDays - 1;
    if (currentStreak > 0 && safeFreezes >= missedDays) {
      // Streak Freeze shields cover the missed day(s)
      return {
        newStreak: currentStreak + 1,
        shouldIncrement: true,
        freezeUsed: true,
        remainingFreezes: safeFreezes - missedDays,
      };
    }
    // Missed more days than available shields, reset to 1
    return { newStreak: 1, shouldIncrement: true, freezeUsed: false, remainingFreezes: safeFreezes };
  }
}

export function checkBadgesToUnlock(user: Pick<User,
  'completedLessons' | 'completedProjects' | 'quizScores' | 'unlockedBadges' | 'streakDays' | 'xp'>): string[] {
  const unlocked = new Set(user.unlockedBadges || []);
  const newlyUnlocked: string[] = [];

  const maybeUnlock = (badgeId: string, condition: boolean) => {
    if (condition && !unlocked.has(badgeId)) {
      newlyUnlocked.push(badgeId);
    }
  };

  // 1. First code step
  maybeUnlock('first-step', user.completedLessons.length >= 1);

  // 2. HTML Mastery
  const htmlLessonsCount = user.completedLessons.filter((id) => id.startsWith('html-')).length;
  maybeUnlock('html-master', htmlLessonsCount >= 5);

  // 3. Quiz Genius (at least one 100% quiz)
  const hasPerfectQuiz = Object.values(user.quizScores || {}).some((score) => score >= 100);
  maybeUnlock('quiz-ace', hasPerfectQuiz);

  // 4. Dedicated Streaker
  maybeUnlock('streak-3', user.streakDays >= 3);
  maybeUnlock('streak-7', user.streakDays >= 7);

  // 5. XP Milestones
  maybeUnlock('xp-500', user.xp >= 500);
  maybeUnlock('xp-1500', user.xp >= 1500);

  // 6. Project Pioneer
  maybeUnlock('project-first', user.completedProjects.length >= 1);

  return newlyUnlocked;
}

export function findWeakAreas(
  quizScores: Record<string, number>,
  allLessons: Lesson[],
  language: AppLanguage = 'pl'
): ReviewItem[] {
  const weakItems: ReviewItem[] = [];

  for (const lesson of allLessons) {
    const score = quizScores[lesson.id];
    if (score !== undefined && score < 80) {
      weakItems.push({
        lessonId: lesson.id,
        lessonTitle: lesson.title,
        moduleTitle: lesson.moduleTitle,
        quizScore: score,
        lastAttempt: language === 'en' ? 'Recently' : 'Niedawno',
        keyTopics: lesson.objectives.slice(0, 3),
      });
    }
  }

  return weakItems;
}

// -------------------------------------------------------------
// Lives & Gamified Subscription Mechanics
// -------------------------------------------------------------

export const MAX_FREE_LIVES = 5;
export const HEART_REGEN_INTERVAL_MS = 15 * 60 * 1000; // 15 minutes per heart
export const XP_COST_ONE_HEART = 40;
export const XP_COST_FULL_REFILL = 150;
export const XP_COST_STREAK_FREEZE = 120;

export interface LivesCalculationResult {
  currentLives: number;
  maxLives: number;
  isFull: boolean;
  secondsToNextHeart: number | null; // null if full or isPro
  regeneratedCount: number;
}

/**
 * Calculates lives restored over elapsed time.
 */
export function calculateRegeneratedLives(user: User, nowMs: number = Date.now()): LivesCalculationResult {
  const maxLives = user.maxLives ?? MAX_FREE_LIVES;

  if (user.isPro) {
    return {
      currentLives: maxLives,
      maxLives,
      isFull: true,
      secondsToNextHeart: null,
      regeneratedCount: 0,
    };
  }

  const currentLives = typeof user.lives === 'number' ? user.lives : maxLives;

  if (currentLives >= maxLives) {
    return {
      currentLives: maxLives,
      maxLives,
      isFull: true,
      secondsToNextHeart: null,
      regeneratedCount: 0,
    };
  }

  if (!user.lastHeartLostTimestamp) {
    return {
      currentLives,
      maxLives,
      isFull: false,
      secondsToNextHeart: Math.round(HEART_REGEN_INTERVAL_MS / 1000),
      regeneratedCount: 0,
    };
  }

  const elapsedMs = Math.max(0, nowMs - user.lastHeartLostTimestamp);
  const heartsRecovered = Math.floor(elapsedMs / HEART_REGEN_INTERVAL_MS);

  if (heartsRecovered <= 0) {
    const msRemaining = HEART_REGEN_INTERVAL_MS - (elapsedMs % HEART_REGEN_INTERVAL_MS);
    return {
      currentLives,
      maxLives,
      isFull: false,
      secondsToNextHeart: Math.max(1, Math.round(msRemaining / 1000)),
      regeneratedCount: 0,
    };
  }

  const newLives = Math.min(maxLives, currentLives + heartsRecovered);
  const isNowFull = newLives >= maxLives;
  
  let secondsToNextHeart: number | null = null;
  if (!isNowFull) {
    const msIntoCurrentHeart = elapsedMs % HEART_REGEN_INTERVAL_MS;
    const msRemaining = HEART_REGEN_INTERVAL_MS - msIntoCurrentHeart;
    secondsToNextHeart = Math.max(1, Math.round(msRemaining / 1000));
  }

  return {
    currentLives: newLives,
    maxLives,
    isFull: isNowFull,
    secondsToNextHeart,
    regeneratedCount: heartsRecovered,
  };
}

/**
 * Applies regenerated lives to a User object and properly advances lastHeartLostTimestamp
 * so subsequent ticks do not cascade-refill all remaining hearts at once.
 */
export function applyRegeneratedLives(user: User, nowMs: number = Date.now()): {
  user: User;
  info: LivesCalculationResult;
  changed: boolean;
} {
  if (!user.isPro && (user.lives ?? MAX_FREE_LIVES) < (user.maxLives ?? MAX_FREE_LIVES) &&
      (!user.lastHeartLostTimestamp || user.lastHeartLostTimestamp > nowMs)) {
    const repaired = { ...user, lastHeartLostTimestamp: nowMs };
    return { user: repaired, info: calculateRegeneratedLives(repaired, nowMs), changed: true };
  }
  const info = calculateRegeneratedLives(user, nowMs);
  if (info.regeneratedCount <= 0 || info.currentLives === user.lives) {
    return { user, info, changed: false };
  }

  const nextTimestamp = info.isFull
    ? undefined
    : user.lastHeartLostTimestamp
    ? user.lastHeartLostTimestamp + info.regeneratedCount * HEART_REGEN_INTERVAL_MS
    : nowMs;

  const updatedUser: User = {
    ...user,
    lives: info.currentLives,
    lastHeartLostTimestamp: nextTimestamp,
  };

  return {
    user: updatedUser,
    info: calculateRegeneratedLives(updatedUser, nowMs),
    changed: true,
  };
}

/**
 * Grants XP for a specific rewardId only once per user (idempotency guard against XP farming).
 */
export function claimIdempotentReward(
  user: User,
  rewardId: string,
  xpAmount: number
): { updatedUser: User; granted: boolean } {
  const cleanId = rewardId.trim();
  const claimed = user.claimedRewards || [];
  if (cleanId && claimed.includes(cleanId)) {
    return { updatedUser: user, granted: false };
  }

  const newXp = Math.max(0, user.xp + xpAmount);
  const levelInfo = calculateLevel(newXp);
  const nextClaimed = cleanId ? [...claimed, cleanId] : claimed;

  const updatedUser: User = {
    ...user,
    xp: newXp,
    level: levelInfo.level,
    claimedRewards: nextClaimed,
  };

  const newBadges = checkBadgesToUnlock(updatedUser);
  if (newBadges.length > 0) {
    updatedUser.unlockedBadges = [...(updatedUser.unlockedBadges || []), ...newBadges];
  }

  return { updatedUser, granted: true };
}

/**
 * Deducts 1 heart if user is on Free tier and has hearts.
 */
export function deductLife(user: User, nowMs: number = Date.now()): { updatedUser: User; lost: boolean } {
  if (user.isPro) {
    return { updatedUser: user, lost: false };
  }

  const currentLives = typeof user.lives === 'number' ? user.lives : (user.maxLives ?? MAX_FREE_LIVES);
  if (currentLives <= 0) {
    return { updatedUser: { ...user, lives: 0 }, lost: false };
  }

  const newLives = currentLives - 1;
  const lastHeartLostTimestamp = user.lastHeartLostTimestamp || nowMs;

  return {
    updatedUser: {
      ...user,
      lives: newLives,
      lastHeartLostTimestamp: newLives < (user.maxLives ?? MAX_FREE_LIVES) ? lastHeartLostTimestamp : undefined,
    },
    lost: true,
  };
}

/**
 * Adds hearts (e.g. via practice quiz in review center).
 */
export function addLife(user: User, amount: number = 1): User {
  const maxLives = user.maxLives ?? MAX_FREE_LIVES;
  const currentLives = typeof user.lives === 'number' ? user.lives : maxLives;
  const newLives = Math.min(maxLives, currentLives + amount);

  return {
    ...user,
    lives: newLives,
    lastHeartLostTimestamp: newLives >= maxLives ? undefined : user.lastHeartLostTimestamp,
  };
}

/**
 * Refills all hearts to maximum.
 */
export function refillAllLives(user: User): User {
  return {
    ...user,
    lives: user.maxLives ?? MAX_FREE_LIVES,
    lastHeartLostTimestamp: undefined,
  };
}

/**
 * Buys 1 heart using XP.
 */
export function buyHeartWithXP(
  user: User,
  language: AppLanguage = 'pl'
): { success: boolean; user: User; error?: string } {
  const maxLives = user.maxLives ?? MAX_FREE_LIVES;
  const currentLives = typeof user.lives === 'number' ? user.lives : maxLives;

  if (currentLives >= maxLives) {
    return {
      success: false,
      user,
      error: language === 'en' ? 'You already have full lives (5/5)!' : 'Masz już pełną liczbę żyć (5/5)!',
    };
  }

  if (user.xp < XP_COST_ONE_HEART) {
    return {
      success: false,
      user,
      error:
        language === 'en'
          ? `You need ${XP_COST_ONE_HEART} XP. You currently have ${user.xp} XP.`
          : `Potrzebujesz ${XP_COST_ONE_HEART} XP. Masz obecnie ${user.xp} XP.`,
    };
  }

  const newLives = Math.min(maxLives, currentLives + 1);
  const newXp = user.xp - XP_COST_ONE_HEART;
  return {
    success: true,
    user: {
      ...user,
      xp: newXp,
      level: calculateLevel(newXp).level,
      lives: newLives,
      lastHeartLostTimestamp: newLives >= maxLives ? undefined : user.lastHeartLostTimestamp,
    },
  };
}

/**
 * Buys a full refill (5/5) using XP.
 */
export function buyFullRefillWithXP(
  user: User,
  language: AppLanguage = 'pl'
): { success: boolean; user: User; error?: string } {
  const maxLives = user.maxLives ?? MAX_FREE_LIVES;
  const currentLives = typeof user.lives === 'number' ? user.lives : maxLives;

  if (currentLives >= maxLives) {
    return {
      success: false,
      user,
      error: language === 'en' ? 'You already have full lives (5/5)!' : 'Masz już pełną liczbę żyć (5/5)!',
    };
  }

  if (user.xp < XP_COST_FULL_REFILL) {
    return {
      success: false,
      user,
      error:
        language === 'en'
          ? `You need ${XP_COST_FULL_REFILL} XP. You currently have ${user.xp} XP.`
          : `Potrzebujesz ${XP_COST_FULL_REFILL} XP. Masz obecnie ${user.xp} XP.`,
    };
  }

  const newXp = user.xp - XP_COST_FULL_REFILL;
  return {
    success: true,
    user: {
      ...user,
      xp: newXp,
      level: calculateLevel(newXp).level,
      lives: maxLives,
      lastHeartLostTimestamp: undefined,
    },
  };
}

/**
 * Buys a Streak Freeze shield using XP.
 */
export function buyStreakFreezeWithXP(
  user: User,
  language: AppLanguage = 'pl'
): { success: boolean; user: User; error?: string } {
  if (user.xp < XP_COST_STREAK_FREEZE) {
    return {
      success: false,
      user,
      error:
        language === 'en'
          ? `You need ${XP_COST_STREAK_FREEZE} XP. You currently have ${user.xp} XP.`
          : `Potrzebujesz ${XP_COST_STREAK_FREEZE} XP. Masz obecnie ${user.xp} XP.`,
    };
  }

  const newXp = user.xp - XP_COST_STREAK_FREEZE;
  return {
    success: true,
    user: {
      ...user,
      xp: newXp,
      level: calculateLevel(newXp).level,
      streakFreezes: (user.streakFreezes ?? 0) + 1,
    },
  };
}

/**
 * Sets PRO subscription status.
 */
export function setProStatus(
  user: User,
  isPro: boolean,
  plan: 'monthly' | 'yearly' | 'lifetime' = 'monthly'
): User {
  if (isPro) {
    const expires = new Date();
    expires.setFullYear(expires.getFullYear() + (plan === 'yearly' ? 1 : 0));
    if (plan === 'monthly') expires.setMonth(expires.getMonth() + 1);

    return {
      ...user,
      isPro: true,
      proPlan: plan,
      proExpiresAt: expires.toISOString(),
      lives: user.maxLives ?? MAX_FREE_LIVES,
      lastHeartLostTimestamp: undefined,
    };
  }

  return {
    ...user,
    isPro: false,
    proPlan: null,
    proExpiresAt: undefined,
  };
}

/**
 * Formats seconds into mm:ss
 */
export function formatCountdown(seconds: number): string {
  if (seconds <= 0) return '00:00';
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}
