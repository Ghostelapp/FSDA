import test from 'node:test';
import assert from 'node:assert/strict';
import { generateKeyPairSync, sign } from 'node:crypto';
import { admobHearts } from './admob';

test('SSV grants one heart per signed session, tolerates retries and rejects altered callbacks', async t => {
  const { publicKey, privateKey } = generateKeyPairSync('ec', { namedCurve: 'prime256v1' });
  t.mock.method(globalThis, 'fetch', async () => Response.json({
    keys: [{ keyId: 7, pem: publicKey.export({ type: 'spki', format: 'pem' }) }],
  }));
  const token = 'aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee';
  const now = Date.now();
  const data = new Map<string, Record<string, unknown>>([
    ['admobHeartSessions/' + token, { uid: 'student', started: now }],
    ['users/student', { status: 'active', lives: 0 }],
  ]);
  const tx = {
    get: async (ref: string) => ({ data: () => data.get(ref), exists: data.has(ref) }),
    create: (ref: string, value: Record<string, unknown>) => { assert.ok(!data.has(ref)); data.set(ref, value); },
    update: (ref: string, value: Record<string, unknown>) => data.set(ref, { ...data.get(ref), ...value }),
    set: (ref: string, value: Record<string, unknown>) => data.set(ref, { ...data.get(ref), ...value }),
  };
  const db = { collection: (name: string) => ({ doc: (id: string) => name + '/' + id }),
    runTransaction: (fn: (value: typeof tx) => Promise<void>) => fn(tx) };
  const { callback } = admobHearts(db as never);
  const payload = 'ad_unit=8368814603&custom_data=' + token + '&reward_amount=1&reward_item=serce&timestamp=' + now * 1000 + '&transaction_id=abcd';
  const signature = sign('sha256', Buffer.from(payload), privateKey).toString('base64url');
  const url = '/?' + payload + '&signature=' + signature + '&key_id=7';
  async function deliver(originalUrl: string) {
    let code = 0;
    await callback({ originalUrl } as never, { sendStatus: (value: number) => { code = value; } } as never);
    return code;
  }
  assert.equal(await deliver(url.replace('amount=1', 'amount=2')), 403);
  assert.equal(await deliver(url), 200);
  assert.equal(await deliver(url), 200);
  assert.equal(data.get('users/student')?.lives, 1);
});
