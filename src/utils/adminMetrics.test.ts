import test from 'node:test';
import assert from 'node:assert/strict';
import type { Module, User } from '../types';
import { HTML_STARTER_REWARD } from '../data/htmlStarter';
import { summarizeAcademy } from './adminMetrics';

test('admin statistics separate account status from learning progress and count valid results', () => {
  const courses = [{ lessons: [{ id: 'one' }, { id: 'two' }] }] as Module[];
  const accounts = [
    { role: 'admin', status: 'active', xp: 9999, isPro: true, completedLessons: ['one'], quizScores: { one: 100 }, claimedRewards: [HTML_STARTER_REWARD] },
    { role: 'student', status: 'active', xp: 70, isPro: true, completedLessons: ['one', 'one', 'retired'], quizScores: { one: 80 } },
    { role: 'student', status: 'banned', xp: 30, completedLessons: ['two'], quizScores: { one: 60, two: 100 } },
    { role: 'student', status: 'pending_verification', xp: Number.NaN, completedLessons: [], quizScores: { one: null, two: 150 }, claimedRewards: [HTML_STARTER_REWARD, HTML_STARTER_REWARD] },
  ] as unknown as User[];

  const summary = summarizeAcademy(accounts, courses);
  assert.deepEqual({
    accounts: summary.accounts, students: summary.students, enabled: summary.enabledAccounts,
    restricted: summary.restrictedAccounts, pending: summary.pendingAccounts, pro: summary.proStudents,
    share: summary.proShare, xp: summary.averageXp, completions: summary.completedLessons,
    lessons: summary.lessonCount,
  }, { accounts: 4, students: 3, enabled: 2, restricted: 1, pending: 1, pro: 1, share: 33, xp: 33, completions: 2, lessons: 2 });
  assert.equal(summary.quizzes.totalRecordedScores, 3);
  assert.equal(summary.quizzes.overallAvgScorePercent, 80);
  assert.equal(summary.quizzes.rows[0].passRatePercent, 50);
  assert.equal(summary.htmlStarterStudents, 1);
  assert.equal(summary.studentsWithCompletedLesson, 2);
  assert.equal(summarizeAcademy([], courses).averageXp, null);
});

test('starter only counts students once and excludes those with a current lesson', () => {
  const courses = [{ lessons: [{ id: 'one' }] }] as Module[];
  const accounts = [
    { role: 'student', completedLessons: ['retired'], claimedRewards: [HTML_STARTER_REWARD, HTML_STARTER_REWARD] },
    { role: 'student', completedLessons: ['one'], claimedRewards: [HTML_STARTER_REWARD] },
    { role: 'student', completedLessons: [] },
    { role: 'admin', completedLessons: [], claimedRewards: [HTML_STARTER_REWARD] },
  ] as unknown as User[];
  const summary = summarizeAcademy(accounts, courses);
  assert.equal(summary.htmlStarterStudents, 2);
  assert.equal(summary.starterOnlyStudents, 1);
});
