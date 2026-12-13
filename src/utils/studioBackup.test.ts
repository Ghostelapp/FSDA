import { test } from 'node:test';
import assert from 'node:assert/strict';
import { backup, readBackup, saveDraft } from './studioBackup';
import { starter } from './courseStudio';

test('Taskboard backup carries source, selected milestone and all learner work across devices', () => {
  const draft = starter(false);
  draft.notes[7] = 'Zadanie żółte 👋';
  draft.basics = [2, 1];
  draft.done = [0, 5, 14];
  draft.problem = 'Plan';
  draft.repo = 'https://example.org';
  draft.js = 'console.log("demo")';
  assert.deepEqual(readBackup(backup(draft, 7)), { draft, stage: 7 });
});
test('Reject damaged or unrelated imports and drop fields outside the draft schema', () => {
  const draft = starter(true);
  const data = JSON.parse(backup(draft, 1));
  for (const patch of [
    { stage: 15 },
    { stage: -1 },
    { stage: 0.5 },
    { version: 2 },
    { format: 'x' },
    { draft: null },
    { draft: { ...draft, done: [5, 5] } },
    { draft: { ...draft, js: [] } },
  ]) {
    assert.throws(() => readBackup(JSON.stringify({ ...data, ...patch })));
  }
  assert.throws(() => readBackup('invalid'));
  data.draft.uid = 'test';
  assert.deepEqual(readBackup(JSON.stringify(data)).draft, draft);
});
test('Stale tabs cannot overwrite another saved version or recreate a cleared project', () => {
  const values = new Map<string, string>();
  const store = {
    getItem: (k: string) => values.get(k) ?? null,
    setItem: (k: string, v: string) => values.set(k, v),
  };
  const old = saveDraft(store, 'a', null, starter(true));
  const changed = saveDraft(store, 'a', old, starter(false));
  assert.ok(changed && changed !== old);
  assert.equal(saveDraft(store, 'a', old, starter(true)), null);
  assert.equal(values.get('a'), changed);
  values.clear();
  assert.equal(saveDraft(store, 'a', changed, starter(true)), null);
  assert.equal(values.size, 0);
});
