import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tickets } from '../data/teamTickets';
import { traceCode } from './stepDebug';
import { checkTicket } from './ticketChecks';

const patches: Record<string, string> = {
  'SHOP-41': 'if (amount >= 100) {',
  'OPS-16': 'for (let i=0; i<stock.length; i++) {',
  'DATA-27': 'return sum / times.length;',
  'APP-52': 'const previous = page - 1;',
  'BILL-09': 'cost += prices[i] * units[i];',
  'QA-38': 'if (counts[i] > peak) {',
};
test('each ticket reproduces its report and accepts the corrected implementation', () => {
  assert.equal(tickets.length, 6);
  for (const t of tickets) {
    assert.ok(t.comments[t.cause]);
    for (const en of [true, false]) {
      const before = checkTicket(t, t.line, t.source.split('\n')[t.line - 1], en);
      assert.equal(before[0].pass, false, t.id);
      const after = checkTicket(t, t.line, patches[t.id], en);
      assert.equal(after.length, 4);
      assert.ok(
        after.every((r) => r.pass),
        t.id,
      );
      assert.throws(() => checkTicket(t, t.line, '\n', en));
      assert.throws(() => checkTicket(t, t.line + 1, 'return 0', en));
    }
  }
});
test('local recursion captures separate frames and restores caller scope', () => {
  const frames = traceCode(
    'function fact(n){if(n<=1)return 1;return n*fact(n-1)} const n=4;console.log(fact(n))',
    true,
  );
  assert.deepEqual(
    frames.filter((f) => f.returned !== undefined).map((f) => f.returned),
    [1, 2, 6, 24],
  );
  assert.equal(frames.at(-1)?.output, 24);
  assert.equal(frames.find((f) => f.stack?.length === 4)?.vars[0][1], 1);
  assert.deepEqual(frames.at(-1)?.vars, [['n', 4]]);
});
test('numeric array bounds, function call depth and unsupported operations fail closed', () => {
  for (const src of [
    'const a=[1];a[0]=4',
    'const a=[1];console.log(a[1])',
    'const a=[[1]]',
    'function f(n){return f(n)} console.log(f(2))',
    'function f(n){} console.log(f(1))',
    'function f(n){return n} console.log(f())',
    'const a=[2];console.log(a.pop())',
  ])
    assert.throws(() => traceCode(src, true), src);
});
