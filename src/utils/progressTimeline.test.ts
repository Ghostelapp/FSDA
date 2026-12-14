import test from 'node:test';
import assert from 'node:assert/strict';
import { getRecordedLessonActivity } from './progressTimeline';
import { getNextLearningLesson } from './formLessonResume';

test('activity shows only dated completions in the reporting window', () => {
  const now = Date.parse('2026-12-14T12:00:00Z');
  const lessons = ['a', 'b', 'c', 'd', 'e'].map(id => ({ id }));
  const completedLessons = ['a', 'b', 'c', 'd'];
  assert.deepEqual(getRecordedLessonActivity(lessons, { completedLessons }, now), []);
  const lessonCompletedAt = {
    a: Date.parse('2026-12-13T23:15:00Z'),
    b: Date.parse('2026-12-13T22:15:00Z'),
    c: Date.parse('2026-11-14T12:00:00Z'),
    d: now + 1,
    e: now,
  };
  assert.deepEqual(getRecordedLessonActivity(lessons, { completedLessons, lessonCompletedAt }, now), [
    { date: '2026-12-13', count: 1 }, { date: '2026-12-14', count: 1 },
  ]);
});

test('resume handles a fresh account, an unfinished lesson and a completed course', () => {
  const lessons = [{ id: 'a' }, { id: 'b' }];
  const context = globalThis as unknown as { localStorage: Pick<Storage, 'getItem'> };
  const existing = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  let last: string | null = null;
  Object.defineProperty(context, 'localStorage', { configurable: true, value: { getItem: () => last } });
  try {
    assert.equal(getNextLearningLesson(lessons, new Set(), 'user')?.id, 'a');
    last = 'b';
    assert.equal(getNextLearningLesson(lessons, new Set(), 'user')?.id, 'b');
    assert.equal(getNextLearningLesson(lessons, new Set(['b']), 'user')?.id, 'a');
    assert.equal(getNextLearningLesson(lessons, new Set(['a', 'b']), 'user'), undefined);
  } finally {
    if (existing) Object.defineProperty(globalThis, 'localStorage', existing);
    else Reflect.deleteProperty(globalThis, 'localStorage');
  }
});
