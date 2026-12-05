import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CAREER_MISSIONS,
  CAREER_RANKS,
  CAREER_SIMULATOR_MOTTO,
  getCareerMissionById,
  getCareerMissionExercise,
} from '../data/careerMissionsData';
import {
  CAREER_PORTFOLIO_SAVED_CODE_KEY,
  PAYMENTS_LIVE_CHARGES_ENABLED,
  buildPortfolioEntryFromValidation,
  canAccessCareerMission,
  computeCareerProgression,
  extractCareerPortfolioFromUser,
  generateCareerPortfolioMarkdown,
  getCareerRewardId,
  getUserCareerEntitlement,
  serializePortfolioForSavedCode,
} from './careerSimulator';
import { validateExerciseCodeAsync } from './codeRunner';
import { MODULES_DATA } from '../data/modulesData';
import { JUNIOR_TRACKS, JUNIOR_ROBLOX_MISSIONS } from '../data/robloxJuniorData';

test('Developer Career Simulator 1.0: preserves 15 FSDA modules and Roblox Junior academy', () => {
  assert.equal(MODULES_DATA.length, 15, 'All 15 existing FSDA modules must remain intact');
  assert.equal(JUNIOR_TRACKS.length, 7, 'Roblox Junior tracks must remain untouched');
  assert.equal(JUNIOR_ROBLOX_MISSIONS.length, 43, 'Roblox Junior missions must remain untouched');
  assert.equal(
    CAREER_SIMULATOR_MOTTO,
    'Don’t just learn to code. Experience being a developer.'
  );
});

test('Developer Career Simulator 1.0: all 3 missions fail on starter code and pass 100% on solution code in isolated sandbox', async () => {
  assert.equal(CAREER_MISSIONS.length, 3);

  for (const mission of CAREER_MISSIONS) {
    for (const lang of ['pl', 'en'] as const) {
      const exercise = getCareerMissionExercise(mission, lang);

      const starterCheck = await validateExerciseCodeAsync(exercise, exercise.starterCode, lang);
      assert.equal(
        starterCheck.allPassed,
        false,
        `Starter code for ${mission.id} (${lang}) should not pass all tests out of the box`
      );

      const solutionCheck = await validateExerciseCodeAsync(exercise, exercise.solutionCode, lang);
      assert.equal(
        solutionCheck.allPassed,
        true,
        `Solution code for ${mission.id} (${lang}) must pass all tests, got ${solutionCheck.passedCount}/${solutionCheck.totalCount}`
      );
      assert.equal(solutionCheck.passedCount, 4);
      assert.equal(solutionCheck.totalCount, 4);
    }
  }
});

test('Developer Career Simulator 1.0: career rank progression requires completed missions, not just XP', () => {
  assert.equal(CAREER_RANKS.length, 3);

  // 0 missions -> Intern Developer
  const internState = computeCareerProgression([]);
  assert.equal(internState.currentRank.id, 'intern_developer');
  assert.equal(internState.nextRank?.id, 'junior_developer');
  assert.deepEqual(internState.missingForNextRankIds, ['mission-001']);

  // Completing only mission-002 without mission-001 keeps user at Intern Developer
  const skippedState = computeCareerProgression(['mission-002']);
  assert.equal(skippedState.currentRank.id, 'intern_developer');

  // Completing mission-001 promotes to Junior Developer
  const juniorState = computeCareerProgression(['mission-001']);
  assert.equal(juniorState.currentRank.id, 'junior_developer');
  assert.equal(juniorState.nextRank?.id, 'junior_developer_ii');
  assert.deepEqual(juniorState.missingForNextRankIds, ['mission-002', 'mission-003']);

  // Completing all 3 missions promotes to Junior Developer II
  const juniorIIState = computeCareerProgression(['mission-001', 'mission-002', 'mission-003']);
  assert.equal(juniorIIState.currentRank.id, 'junior_developer_ii');
  assert.equal(juniorIIState.nextRank, null);
  assert.equal(juniorIIState.progressPercentToNextRank, 100);
});

test('Developer Career Simulator 1.0: monetization and entitlements (Free, Premium, Lifetime) & live billing safeguard', () => {
  assert.equal(
    PAYMENTS_LIVE_CHARGES_ENABLED,
    false,
    'Live payment charges must remain disabled prior to approval'
  );

  const m1 = getCareerMissionById('mission-001')!;
  const m2 = getCareerMissionById('mission-002')!;
  const m3 = getCareerMissionById('mission-003')!;

  const freeUser = { isPro: false, proPlan: null, role: 'student' as const };
  const premiumUser = { isPro: true, proPlan: 'monthly' as const, role: 'student' as const };
  const lifetimeUser = { isPro: true, proPlan: 'lifetime' as const, role: 'student' as const };

  assert.equal(getUserCareerEntitlement(freeUser), 'free');
  assert.equal(getUserCareerEntitlement(premiumUser), 'premium');
  assert.equal(getUserCareerEntitlement(lifetimeUser), 'lifetime');

  assert.equal(canAccessCareerMission(freeUser, m1).allowed, true);
  assert.equal(canAccessCareerMission(freeUser, m2).allowed, false);
  assert.equal(canAccessCareerMission(freeUser, m3).allowed, false);

  assert.equal(canAccessCareerMission(premiumUser, m1).allowed, true);
  assert.equal(canAccessCareerMission(premiumUser, m2).allowed, true);
  assert.equal(canAccessCareerMission(premiumUser, m3).allowed, true);

  // Future lifetime-gated mission check
  const futureLifetimeMission = { id: 'mission-099', code: 'Mission 099', accessTier: 'lifetime' as const };
  assert.equal(canAccessCareerMission(premiumUser, futureLifetimeMission).allowed, false);
  assert.equal(canAccessCareerMission(lifetimeUser, futureLifetimeMission).allowed, true);
});

test('Developer Career Simulator 1.0: automatic portfolio persistence and Markdown export', async () => {
  const m1 = getCareerMissionById('mission-001')!;
  const ex1 = getCareerMissionExercise(m1, 'en');
  const validation = await validateExerciseCodeAsync(ex1, ex1.solutionCode, 'en');

  const entry = buildPortfolioEntryFromValidation(
    m1,
    ex1.solutionCode,
    validation,
    '2026-12-04T15:00:00.000Z'
  );
  assert.ok(entry, 'Portfolio entry must be created when validation passes');
  assert.equal(entry.missionId, 'mission-001');
  assert.equal(entry.passedCount, 4);
  assert.equal(entry.totalCount, 4);
  assert.deepEqual(entry.skills, m1.skills);

  const serialized = serializePortfolioForSavedCode([entry], 'junior_developer');
  const extracted = extractCareerPortfolioFromUser({
    savedCode: {
      [CAREER_PORTFOLIO_SAVED_CODE_KEY]: serialized,
    },
    claimedRewards: [getCareerRewardId('mission-001')],
  });

  assert.equal(extracted.length, 1);
  assert.equal(extracted[0].missionId, 'mission-001');
  assert.equal(extracted[0].ticketId, 'FP-104');

  const progression = computeCareerProgression(['mission-001']);
  const md = generateCareerPortfolioMarkdown('Ada Lovelace', progression, extracted, 'en');
  assert.ok(md.includes('Ada Lovelace — FSDA Developer Career Portfolio'));
  assert.ok(md.includes('Junior Developer'));
  assert.ok(md.includes('Mission 001: Fix the Bug — FinPay Login Form'));
  assert.ok(md.includes('4/4 PASS'));
});
