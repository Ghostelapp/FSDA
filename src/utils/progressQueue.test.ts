import test from 'node:test';
import assert from 'node:assert/strict';
import { retryProgress, sendProgress } from './progressQueue';
import { applyRegeneratedLives } from './gamification';
import type { User } from '../types';

test('pending results survive outages, stay scoped to the account and replay in prerequisite order', async () => {
  const values: Record<string, string> = {};
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: new Proxy(values, {
    get(target, prop) {
      if (prop === 'setItem') return (key: string, value: string) => { target[key] = value; };
      if (prop === 'getItem') return (key: string) => target[key];
      if (prop === 'removeItem') return (key: string) => delete target[key];
      return Reflect.get(target, prop);
    },
  }) });
  const offline = async () => ({ status: 'unavailable' as const });
  const calls: string[] = [];
  const online = async (name: string) => {
    calls.push(name);
    return { status: 'ok' as const };
  };
  await sendProgress('A', 'completeLesson', {}, offline);
  await sendProgress('A', 'verifyLessonExercise', {}, offline);
  await sendProgress('B', 'completeProject', {}, offline);
  await retryProgress('A', offline);
  await retryProgress('A', online);
  await retryProgress('A', online);
  assert.deepEqual(calls, ['verifyLessonExercise', 'completeLesson']);
  assert.equal(Object.keys(values).length, 1);
  await assert.rejects(sendProgress('A', 'updateLives', {}, online));
  await retryProgress('B', online);
  assert.equal(Object.keys(values).length, 0);
});

test('missing heart clock starts once without retroactive free refill', () => {
  const start = applyRegeneratedLives({ lives: 0, maxLives: 5 } as User, 1000);
  assert.equal(start.user.lastHeartLostTimestamp, 1000);
  assert.equal(start.user.lives, 0);
  assert.equal(applyRegeneratedLives(start.user, 901000).user.lives, 1);
});
