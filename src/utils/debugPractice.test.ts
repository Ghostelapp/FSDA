import { test } from 'node:test';
import assert from 'node:assert/strict';
import { traceCode, exampleLoop } from './stepDebug';
import { feedbackHint } from './feedbackHint';
import { interviewDrills } from '../data/interviewDrills';
import { validateExerciseCodeAsync as validate } from './codeRunner';

test('debug snapshots preserve loop history and scope', () => {
  const frames = traceCode(exampleLoop, false);
  assert.deepEqual(
    frames.filter((f) => f.line === 3).map((f) => new Map(f.vars).get('total')),
    [1, 3, 6, 10],
  );
  assert.deepEqual(frames.at(-1)?.vars, [['total', 10]]);
  assert.equal(frames.at(-1)?.output, 10);
  assert.deepEqual(
    traceCode('let i=3; while(i>0){if(i!==2) console.log(i);i--}', true)
      .map((f) => f.output)
      .filter((x) => x !== undefined),
    [3, 1],
  );
});
test('debugger limits loops and rejects unsupported calls, invalid assignments and syntax', () => {
  for (const s of [
    'while(1<2){}',
    'const n=1;n++',
    'fetch("demo")',
    'document.title',
    'let =',
    'console.log(missing)',
    'x'.repeat(4001),
  ])
    assert.throws(() => traceCode(s, false));
});
test('both locales reject starter, check edge cases and accept solutions', async () => {
  for (const en of [false, true])
    for (const ex of interviewDrills(en)) {
      const result = await validate(ex, ex.starterCode);
      assert.equal(result.allPassed, false);
      assert.ok(feedbackHint(ex, result, en, false));
      assert.equal(feedbackHint(ex, result, en, true), undefined);
      assert.equal(feedbackHint({ ...ex, examMode: true }, result, en, false), undefined);
      const solution = await validate(ex, ex.solutionCode);
      assert.equal(solution.allPassed, true, JSON.stringify(solution.results));
      assert.equal(feedbackHint(ex, solution, en, false), undefined);
    }
});
