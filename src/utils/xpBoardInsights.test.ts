import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getAliasVisual,
  getLeagueProgress,
  getStandingSummary,
  getWeekResetCountdown,
  summarizeXpHistory,
} from './xpBoardInsights';
import { stateFor, type BoardResponse } from './xpBoard';

test('getWeekResetCountdown computes Warsaw Monday 00:00 accurately including DST week', () => {
  // Sunday 2026-12-13 22:59:59Z is 23:59:59 CET in Warsaw (1 second before Monday 2026-12-14 00:00)
  const almostMidnight = Date.parse('2026-12-13T22:59:59Z');
  const cd1 = getWeekResetCountdown(almostMidnight);
  assert.equal(cd1.nextMondayDate, '2026-12-14');
  assert.equal(cd1.days, 0);
  assert.equal(cd1.hours, 0);
  assert.equal(cd1.minutes, 1);

  // DST spring-forward week: Monday 2026-03-23 00:00 CET -> Monday 2026-03-30 00:00 CEST is 167 hours
  const mondayStart = Date.parse('2026-03-23T00:00:00+01:00');
  const cdDst = getWeekResetCountdown(mondayStart);
  assert.equal(cdDst.nextMondayDate, '2026-03-30');
  assert.equal(cdDst.days, 6);
  assert.equal(cdDst.hours, 23);
  assert.equal(cdDst.minutes, 0);
});

test('getLeagueProgress computes promotion, stay, demotion, and diamond cap', () => {
  const promo = getLeagueProgress(300, 1); // Silver -> projected Gold (250+)
  assert.equal(promo.projectedLeague, 2);
  assert.equal(promo.movement, 'promotion');
  assert.equal(promo.nextLeagueIndex, 3);
  assert.equal(promo.xpToNextLeague, 200); // 500 - 300

  const stay = getLeagueProgress(120, 1); // Silver -> projected Silver
  assert.equal(stay.movement, 'stay');
  assert.equal(stay.xpToNextLeague, 130); // 250 - 120

  const demo = getLeagueProgress(40, 3); // Emerald -> projected Bronze
  assert.equal(demo.projectedLeague, 0);
  assert.equal(demo.movement, 'demotion');

  const diamond = getLeagueProgress(1400, 4);
  assert.equal(diamond.projectedLeague, 4);
  assert.equal(diamond.nextLeagueIndex, null);
  assert.equal(diamond.xpToNextLeague, 0);
  assert.equal(diamond.ladderProgressPct, 100);
});

test('getStandingSummary computes rival ahead, margin behind, podium, and private preview rank', () => {
  const now = Date.parse('2026-12-10T12:00:00Z');
  const rows: BoardResponse['rows'] = [
    { rank: 1, alias: 'FSDA-aaaa', score: 600, league: 3, isMe: false },
    { rank: 2, alias: 'FSDA-bbbb', score: 420, league: 2, isMe: false },
    { rank: 3, alias: 'FSDA-me01', score: 350, league: 2, isMe: true },
    { rank: 4, alias: 'FSDA-dddd', score: 210, league: 1, isMe: false },
  ];
  const self = {
    ...stateFor({ xp: 1000 }, now),
    alias: 'FSDA-me01',
    weekly: 350,
    league: 2,
  };

  const summary = getStandingSummary(rows, self, 'week');
  assert.equal(summary.myRow?.rank, 3);
  assert.equal(summary.rivalAhead?.alias, 'FSDA-bbbb');
  assert.equal(summary.rivalAhead?.xpToOvertake, 71); // 420 - 350 + 1
  assert.equal(summary.leadBehind?.alias, 'FSDA-dddd');
  assert.equal(summary.leadBehind?.margin, 140);
  assert.equal(summary.podium.length, 3);
  assert.equal(summary.topPercentile, 75);
  assert.deepEqual(summary.leagueCounts, [0, 1, 2, 1, 0]);

  // Private user with 450 XP would rank #2
  const privateSelf = { ...self, alias: null, weekly: 450 };
  const privateRows = rows.map((r) => ({ ...r, isMe: false }));
  const privSummary = getStandingSummary(privateRows, privateSelf, 'week');
  assert.equal(privSummary.myRow, null);
  assert.equal(privSummary.projectedPrivateRank, 2);
});

test('summarizeXpHistory ignores negative shop spend and sorts descending by source total', () => {
  const breakdown = summarizeXpHistory([
    { at: 1, source: 'lesson', delta: 100 },
    { at: 2, source: 'exercise', delta: 150 },
    { at: 3, source: 'lesson', delta: 80 },
    { at: 4, source: 'shop', delta: -50 },
  ]);
  assert.equal(breakdown.length, 2);
  assert.equal(breakdown[0].source, 'lesson');
  assert.equal(breakdown[0].total, 180);
  assert.equal(breakdown[0].count, 2);
  assert.equal(breakdown[1].source, 'exercise');
  assert.equal(breakdown[1].total, 150);
});

test('getAliasVisual returns deterministic initials and tone', () => {
  const a = getAliasVisual('FSDA-9f2a10bc');
  const b = getAliasVisual('FSDA-9f2a10bc');
  assert.equal(a.initials, '9F');
  assert.equal(a.toneClass, b.toneClass);
});
