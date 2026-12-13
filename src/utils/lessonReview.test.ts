import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MODULES_DATA } from '../data/modulesData';
import { labs } from '../data/lessonLabs';
import { reactLab } from '../data/reactLab';
import { validateExerciseCodeAsync } from './codeRunner';
import { schedule, readReviews } from './lessonReview';

test('one distinct repair and prediction per lesson in both languages', () => {
  const ids = MODULES_DATA.flatMap((m) => m.lessons.map((l) => l.id));
  assert.deepEqual(Object.keys(labs).sort(), ids.sort());
  for (const [id, [source, start, fix, alt, initial, goal, other, pl, en]] of Object.entries(labs)) {
    assert.ok(source.includes('§') && pl && en, id);
    assert.equal(new Set([start, fix, alt]).size, 3, id);
    assert.notEqual(initial, goal, id);
    assert.notEqual(other, goal, id);
  }
});

test('all seven React drills reject starter and accept working solution', async () => {
  for (const en of [true, false])
    for (let i = 1; i <= 7; i++) {
      const ex = reactLab('react-' + i, en)!;
      assert.equal((await validateExerciseCodeAsync(ex, ex.starterCode)).allPassed, false, ex.id);
      assert.equal((await validateExerciseCodeAsync(ex, ex.solutionCode)).allPassed, true, ex.id);
    }
});

test('local review schedule handles duplicates, isolation, early attempts, reset and graduation', () => {
  const data = new Map<string, string>();
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      setItem: (key: string, value: string) => data.set(key, value),
      getItem: (key: string) => data.get(key),
    },
  });
  try {
    const day = 86400000;
    const mark = (days: number, ok = false) => schedule('a', 'js-1', 'repair', ok, days * day);
    mark(0);
    mark(0);
    mark(0, true);
    assert.equal(readReviews('a').length, 1);
    assert.equal(readReviews('b').length, 0);
    mark(1, true);
    assert.equal(readReviews('a')[0].due, 4 * day);
    mark(4);
    for (const due of [5, 8, 15, 29]) {
      assert.equal(readReviews('a')[0].due, due * day);
      mark(due, true);
    }
    assert.equal(readReviews('a').length, 0);
    data.set([...data.keys()][0], 'broken');
    assert.deepEqual(readReviews('a'), []);
  } finally {
    if (previous) Object.defineProperty(globalThis, 'localStorage', previous);
    else Reflect.deleteProperty(globalThis, 'localStorage');
  }
});
