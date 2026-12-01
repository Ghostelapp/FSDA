import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { searchCourses } from './trace-context.mjs';

test('gateway, API and database spans share one trace with distinct parents', async () => {
  const events = [];
  const result = await searchCourses({
    send: (headers, api) => api(headers),
    queryDb: async () => [{ id: 1, title: 'SQL' }],
    record: event => events.push(event),
  });
  const [db, api, gateway] = events;
  assert.deepEqual(result, [{ id: 1, title: 'SQL' }]);
  assert.deepEqual(events.map(event => event.name), ['SELECT courses', 'courses HTTP', 'gateway HTTP']);
  assert.equal(new Set(events.map(event => event.traceId)).size, 1);
  assert.equal(new Set(events.map(event => event.spanId)).size, 3);
  assert.equal(gateway.parentId, null);
  assert.equal(api.parentId, gateway.spanId);
  assert.equal(db.parentId, api.spanId);
  assert.ok(events.every(event => event.durationMs >= 0));
});
