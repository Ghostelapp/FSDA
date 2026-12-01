import { strict as assert } from 'node:assert';
import { fork } from 'node:child_process';
import { once } from 'node:events';
import { test } from 'node:test';

function startService(t, service, apiUrl) {
  const child = fork(new URL('./trace-http.mjs', import.meta.url), [service], {
    env: { ...process.env, FSDA_TRACE_API_URL: apiUrl ?? '' },
    stdio: ['ignore', 'inherit', 'inherit', 'ipc'],
  });
  const spans = [];
  child.on('message', data => {
    if (data.event === 'span') spans.push(data);
  });
  t.after(async () => {
    if (child.exitCode !== null || child.signalCode !== null) return;
    const exited = once(child, 'exit');
    child.kill();
    await exited;
  });
  return {
    spans,
    ready: Promise.race([
      once(child, 'message', { signal: AbortSignal.timeout(5000) }).then(([data]) => data.url),
      once(child, 'exit').then(() => { throw new Error('Could not start ' + service); }),
    ]),
  };
}

test('one HTTP request propagates the trace from a gateway to a separate API process', async t => {
  const api = startService(t, 'api');
  const gateway = startService(t, 'gateway', await api.ready);
  const response = await fetch(await gateway.ready + '/courses', { signal: AbortSignal.timeout(5000) });
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), ['SQL']);

  await new Promise((resolve, reject) => {
    const deadline = Date.now() + 2000;
    const timer = setInterval(() => {
      if (api.spans.length && gateway.spans.length) {
        clearInterval(timer);
        resolve();
      } else if (Date.now() >= deadline) {
        clearInterval(timer);
        reject(Error('The processes did not export both spans'));
      }
    }, 10);
  });
  const [apiSpan] = api.spans;
  const [gatewaySpan] = gateway.spans;
  assert.equal(apiSpan.traceId, gatewaySpan.traceId);
  assert.notEqual(apiSpan.spanId, gatewaySpan.spanId);
  assert.equal(apiSpan.parentId, gatewaySpan.spanId);
  assert.equal(gatewaySpan.parentId, null);
  assert.ok(apiSpan.durationMs > 0 && gatewaySpan.durationMs > 0);
});
