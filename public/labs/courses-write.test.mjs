import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { Client } from 'pg';
import request from 'supertest';
import { createApp } from './courses.mjs';

function testDatabaseUrl() {
  const rawUrl = process.env.TEST_DATABASE_URL;
  if (!rawUrl) throw new Error('Set TEST_DATABASE_URL to your local PostgreSQL test database.');
  const url = new URL(rawUrl);
  if (!['postgres:', 'postgresql:'].includes(url.protocol) ||
      !['localhost', '127.0.0.1', '[::1]'].includes(url.hostname) ||
      url.pathname.length < 2 || url.search || url.hash) {
    throw new Error('Use an explicit local PostgreSQL database URL without additional options.');
  }
  return rawUrl;
}

test('only an admin with a valid title can persist a course in PostgreSQL', async t => {
  const db = new Client({ connectionString: testDatabaseUrl(), connectionTimeoutMillis: 3000 });
  t.after(() => db.end());
  await db.connect();
  await db.query('CREATE TEMP TABLE fsda_lab_courses (id integer GENERATED ALWAYS AS IDENTITY, title text NOT NULL)');
  const readRows = async () => (await db.query('SELECT id, title FROM pg_temp.fsda_lab_courses ORDER BY id')).rows;
  // The trusted role is supplied by the test. A real application would read its verified session here.
  const apiFor = role => request(createApp({ writes: { db, currentRole: () => role } }));

  await apiFor('student').post('/api/courses').send({ title: 'SQL' }).expect(403);
  assert.deepEqual(await readRows(), []);

  await apiFor('admin').post('/api/courses').send({ title: '   ' }).expect(400);
  assert.deepEqual(await readRows(), []);

  const response = await apiFor('admin').post('/api/courses').send({ title: 'SQL' }).expect(201);
  assert.deepEqual(response.body, { id: 1, title: 'SQL' });
  assert.deepEqual(await readRows(), [response.body]);
});
