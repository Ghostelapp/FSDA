import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildZonePathGeometry,
  computeDailyMissions,
  computeHexPathOffset,
  computeLeagueSummary,
  getDailyInsightCard,
  PATH_ROW_HEIGHT,
  PATH_STAGE_WIDTH,
} from './learningPath';
import { User } from '../types';

function makeStudent(overrides: Partial<User> = {}): User {
  return {
    id: 'user-test',
    name: 'Test Student',
    email: 'student@example.com',
    role: 'student',
    status: 'active',
    antiBotVerified: true,
    xp: 0,
    level: 1,
    streakDays: 2,
    lastActiveDate: '2026-12-10',
    weeklyGoalMinutes: 180,
    weeklySpentMinutes: 40,
    completedLessons: [],
    completedProjects: [],
    quizScores: {},
    unlockedBadges: [],
    savedCode: {},
    lives: 5,
    maxLives: 5,
    isPro: false,
    streakFreezes: 0,
    createdAt: '2026-12-01',
    ...overrides,
  };
}

test('computeHexPathOffset yields smooth symmetrical S-curve and clamps on compact viewports', () => {
  const desktopOffsets = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => computeHexPathOffset(i, false));
  const compactOffsets = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => computeHexPathOffset(i, true));

  assert.equal(desktopOffsets[0], 0);
  assert.ok(desktopOffsets[2] > desktopOffsets[1] && desktopOffsets[1] > 0);
  assert.equal(desktopOffsets[4], 0);
  assert.ok(desktopOffsets[6] < desktopOffsets[5] && desktopOffsets[5] < 0);

  for (let i = 0; i < compactOffsets.length; i++) {
    assert.ok(Math.abs(compactOffsets[i]) <= Math.abs(desktopOffsets[i]));
    assert.ok(Math.abs(compactOffsets[i]) <= 48);
  }
});

test('buildZonePathGeometry produces accurate SVG Bezier connectors and node states', () => {
  const nodes = [
    { lesson: { id: 'l-1' } as any, status: 'completed' as const },
    { lesson: { id: 'l-2' } as any, status: 'current' as const },
    { lesson: { id: 'l-3' } as any, status: 'available' as const },
  ];

  const geom = buildZonePathGeometry(nodes, false);
  assert.equal(geom.positions.length, 3);
  assert.equal(geom.connectors.length, 2);
  assert.equal(geom.positions[0].centerX, PATH_STAGE_WIDTH / 2);
  assert.equal(geom.positions[1].centerY - geom.positions[0].centerY, PATH_ROW_HEIGHT);
  assert.equal(geom.connectors[0].state, 'active');
  assert.equal(geom.connectors[1].state, 'active');
  assert.ok(geom.connectors[0].d.startsWith('M '));
  assert.ok(geom.connectors[0].d.includes(' C '));

  const doneOnly = buildZonePathGeometry(
    [
      { lesson: { id: 'a' } as any, status: 'completed' as const },
      { lesson: { id: 'b' } as any, status: 'completed' as const },
    ],
    false
  );
  assert.equal(doneOnly.connectors[0].state, 'completed');
});

test('getDailyInsightCard rotates deterministically across languages and day shifts', () => {
  const fixedDate = new Date('2026-12-10T12:00:00Z');
  const pl0 = getDailyInsightCard('pl', 0, fixedDate);
  const pl1 = getDailyInsightCard('pl', 1, fixedDate);
  const en0 = getDailyInsightCard('en', 0, fixedDate);

  assert.notEqual(pl0.id, pl1.id);
  assert.equal(pl0.id, en0.id);
  assert.notEqual(pl0.title, en0.title);
  assert.ok(en0.fact.length > 20);
});

test('computeLeagueSummary assigns real tier and rank based on user XP', () => {
  const novice = makeStudent({ xp: 120 });
  const proStudent = makeStudent({ id: 'u-pro', xp: 2700 });

  const bronze = computeLeagueSummary(novice, [novice], 'pl');
  assert.equal(bronze.tierKey, 'bronze');
  assert.equal(bronze.nextTierName, 'Liga Srebrna');
  assert.equal(bronze.xpToNextTier, 180);
  assert.ok(bronze.rankPosition >= 1);

  const emerald = computeLeagueSummary(proStudent, [novice, proStudent], 'en');
  assert.equal(emerald.tierKey, 'emerald');
  assert.equal(emerald.tierName, 'Emerald League');
  assert.equal(emerald.xpToNextTier, 2300);
});

test('computeDailyMissions computes genuine bounded progress from user state', () => {
  const student = makeStudent({
    completedLessons: ['html-7', 'html-10'],
    quizScores: { 'html-7': 100, 'html-10': 60 }, // only 1 quiz >= 80
    completedProjects: ['proj-1'],
    savedCode: { 'ex-1': { html: '<h1>Hi</h1>', css: '', js: '' } },
  });

  const missions = computeDailyMissions(student, 96, 'pl');
  assert.equal(missions.length, 3);
  assert.equal(missions[0].current, 2);
  assert.equal(missions[0].target, 4);
  assert.equal(missions[1].current, 1); // 60% quiz does not count toward 80%+
  assert.equal(missions[1].target, 3);
  assert.equal(missions[2].current, 2); // 1 project + 1 saved code
  assert.ok(missions.every((m) => m.percent >= 0 && m.percent <= 100));
});
