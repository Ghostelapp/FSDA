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

test('SSV awards xp_bonus (+50 XP), streak_freeze (+1 shield), and hint (+10 XP) based on session rewardType', async t => {
  const { publicKey, privateKey } = generateKeyPairSync('ec', { namedCurve: 'prime256v1' });
  t.mock.method(globalThis, 'fetch', async () => Response.json({
    keys: [{ keyId: 8, pem: publicKey.export({ type: 'spki', format: 'pem' }) }],
  }));
  const now = Date.now();
  const tokXp = '11111111-bbbb-cccc-dddd-eeeeeeeeeeee';
  const tokFreeze = '22222222-bbbb-cccc-dddd-eeeeeeeeeeee';
  const tokHint = '33333333-bbbb-cccc-dddd-eeeeeeeeeeee';

  const data = new Map<string, Record<string, unknown>>([
    ['admobHeartSessions/' + tokXp, { uid: 'student', started: now, rewardType: 'xp_bonus' }],
    ['admobHeartSessions/' + tokFreeze, { uid: 'student', started: now, rewardType: 'streak_freeze' }],
    ['admobHeartSessions/' + tokHint, { uid: 'student', started: now, rewardType: 'hint' }],
    ['users/student', { status: 'active', lives: 5, maxLives: 5, xp: 200, level: 1, streakFreezes: 1 }],
  ]);
  const tx = {
    get: async (ref: string) => ({ data: () => data.get(ref), exists: data.has(ref) }),
    create: (ref: string, value: Record<string, unknown>) => { assert.ok(!data.has(ref)); data.set(ref, value); },
    update: (ref: string, value: Record<string, unknown>) => data.set(ref, { ...data.get(ref), ...value }),
    set: (ref: string, value: Record<string, unknown>) => data.set(ref, { ...data.get(ref), ...value }),
  };
  const db = {
    collection: (name: string) => ({ doc: (id: string) => name + '/' + id }),
    runTransaction: (fn: (value: typeof tx) => Promise<void>) => fn(tx),
  };
  const { callback } = admobHearts(db as never);

  async function deliverSigned(token: string, tid: string) {
    const payload =
      'ad_unit=8368814603&custom_data=' +
      token +
      '&reward_amount=1&reward_item=serce&timestamp=' +
      now * 1000 +
      '&transaction_id=' +
      tid;
    const signature = sign('sha256', Buffer.from(payload), privateKey).toString('base64url');
    const url = '/?' + payload + '&signature=' + signature + '&key_id=8';
    let code = 0;
    await callback({ originalUrl: url } as never, { sendStatus: (value: number) => { code = value; } } as never);
    return code;
  }

  assert.equal(await deliverSigned(tokXp, 'tx_xp'), 200);
  assert.equal(data.get('users/student')?.xp, 250);
  assert.equal(data.get('users/student')?.level, 2);

  assert.equal(await deliverSigned(tokFreeze, 'tx_freeze'), 200);
  assert.equal(data.get('users/student')?.streakFreezes, 2);

  assert.equal(await deliverSigned(tokHint, 'tx_hint'), 200);
  assert.equal(data.get('users/student')?.xp, 260);
});

