import { readFile } from 'node:fs/promises';
import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import Ajv2020 from 'ajv/dist/2020.js';
import request from 'supertest';
import { createApp } from './courses.mjs';

const contract = JSON.parse(await readFile(new URL('./openapi.json', import.meta.url), 'utf8'));
const responses = contract.paths['/api/courses'].get.responses;
const ajv = new Ajv2020();

function assertContract(response) {
  const schema = responses[response.status]?.content['application/json'].schema;
  assert.ok(schema, 'HTTP status must be documented');
  assert.match(response.headers['content-type'], /^application\/json\b/);
  const validate = ajv.compile(schema);
  assert.ok(validate(response.body), ajv.errorsText(validate.errors));
}

test('second filtered page matches the OpenAPI contract', async () => {
  const response = await request(createApp()).get('/api/courses?page=2&limit=1&category=Web');
  assert.equal(response.status, 200);
  assertContract(response);
  assert.deepEqual(response.body, {
    data: [{ id: 2, title: 'JS', category: 'Web' }],
    total: 3,
  });
});

test('bad filters and page sizes are documented 400 responses', async () => {
  for (const query of ['page=0', 'page=4.5', 'limit=51', 'category=a&category=b']) {
    const response = await request(createApp()).get('/api/courses?' + query);
    assert.equal(response.status, 400);
    assertContract(response);
  }
});

test('liveness and readiness remain distinct', async () => {
  const app = request(createApp({ databaseReady: () => false }));
  assert.equal((await app.get('/live')).status, 200);
  assert.equal((await app.get('/ready')).status, 503);
  assert.equal((await request(createApp()).get('/ready')).status, 200);
  assert.equal((await request(createApp({ accepting: () => false })).get('/ready')).status, 503);
});
