import assert from 'node:assert/strict';
import test from 'node:test';
import { computeAdmobRewardUpdate, normalizeAdmobRewardType } from './admobRewardLogic';

test('normalizeAdmobRewardType falls back to heart for unknown types', () => {
  assert.equal(normalizeAdmobRewardType('xp_bonus'), 'xp_bonus');
  assert.equal(normalizeAdmobRewardType('invalid'), 'heart');
  assert.equal(normalizeAdmobRewardType(undefined), 'heart');
});

test('computeAdmobRewardUpdate restores heart and clears lastHeartLostTimestamp when reaching max', () => {
  const partial = computeAdmobRewardUpdate({ lives: 2, maxLives: 5 }, 'heart');
  assert.deepEqual(partial, { lives: 3 });

  const refilled = computeAdmobRewardUpdate({ lives: 4, maxLives: 5, lastHeartLostTimestamp: 12345 }, 'heart');
  assert.deepEqual(refilled, { lives: 5, lastHeartLostTimestamp: null });
});

test('computeAdmobRewardUpdate grants +20 XP at full hearts using LEVEL_TIERS and unlocks XP badges', () => {
  const fullHeart = computeAdmobRewardUpdate({ lives: 5, maxLives: 5, xp: 485, unlockedBadges: [] }, 'heart');
  assert.equal(fullHeart.xp, 505);
  assert.equal(fullHeart.level, 3); // 400..799 in LEVEL_TIERS
  assert.deepEqual(fullHeart.unlockedBadges, ['xp-500']);
});

test('computeAdmobRewardUpdate calculates xp_bonus (+50 XP), hint (+10 XP), and streak_freeze (+1)', () => {
  const xpBonus = computeAdmobRewardUpdate({ xp: 110, unlockedBadges: [] }, 'xp_bonus');
  assert.equal(xpBonus.xp, 160);
  assert.equal(xpBonus.level, 2); // >= 150 in LEVEL_TIERS

  const hint = computeAdmobRewardUpdate({ xp: 145, unlockedBadges: [] }, 'hint');
  assert.equal(hint.xp, 155);
  assert.equal(hint.level, 2);

  const freeze = computeAdmobRewardUpdate({ streakFreezes: 1 }, 'streak_freeze');
  assert.deepEqual(freeze, { streakFreezes: 2 });
});
