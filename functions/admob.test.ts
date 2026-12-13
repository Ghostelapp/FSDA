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
  assert.deepEqual(data.get('admobHeartSessions/' + token)?.award, { unit: 'heart', amount: 1 });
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
  assert.deepEqual(data.get('admobHeartSessions/' + tokXp)?.award, { unit: 'xp', amount: 50 });
  assert.equal(data.get('users/student')?.xp, 250);
  assert.equal(data.get('users/student')?.level, 2);

  assert.equal(await deliverSigned(tokFreeze, 'tx_freeze'), 200);
  assert.equal(data.get('users/student')?.streakFreezes, 2);

  assert.equal(await deliverSigned(tokHint, 'tx_hint'), 200);
  assert.equal(data.get('users/student')?.xp, 260);
});

test('SSV uses LEVEL_TIERS for level calculation, awards +20 XP at full hearts, and unlocks XP badges', async t => {
  const { publicKey, privateKey } = generateKeyPairSync('ec', { namedCurve: 'prime256v1' });
  t.mock.method(globalThis, 'fetch', async () => Response.json({
    keys: [{ keyId: 9, pem: publicKey.export({ type: 'spki', format: 'pem' }) }],
  }));
  const now = Date.now();
  const tokFullHeart = '44444444-bbbb-cccc-dddd-eeeeeeeeeeee';
  const tokXpBadge = '55555555-bbbb-cccc-dddd-eeeeeeeeeeee';

  const data = new Map<string, Record<string, unknown>>([
    ['admobHeartSessions/' + tokFullHeart, { uid: 'student', started: now, rewardType: 'heart' }],
    ['admobHeartSessions/' + tokXpBadge, { uid: 'student', started: now, rewardType: 'xp_bonus' }],
    ['users/student', { status: 'active', lives: 5, maxLives: 5, xp: 440, level: 3, unlockedBadges: [] }],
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
    const url = '/?' + payload + '&signature=' + signature + '&key_id=9';
    let code = 0;
    await callback({ originalUrl: url } as never, { sendStatus: (value: number) => { code = value; } } as never);
    return code;
  }

  // At 5/5 hearts, 'heart' reward grants +20 XP (440 -> 460), stays level 3 (400..799 in LEVEL_TIERS)
  assert.equal(await deliverSigned(tokFullHeart, 'tx_full_heart'), 200);
  assert.deepEqual(data.get('admobHeartSessions/' + tokFullHeart)?.award, { unit: 'xp', amount: 20 });
  assert.equal(data.get('users/student')?.lives, 5);
  assert.equal(data.get('users/student')?.xp, 460);
  assert.equal(data.get('users/student')?.level, 3);

  // +50 XP pushes 460 -> 510 (still level 3 per LEVEL_TIERS, unlocks 'xp-500' badge)
  assert.equal(await deliverSigned(tokXpBadge, 'tx_xp_badge'), 200);
  assert.equal(data.get('users/student')?.xp, 510);
  assert.equal(data.get('users/student')?.level, 3);
  assert.ok((data.get('users/student')?.unlockedBadges as string[])?.includes('xp-500'));
});

test('SSV accepts default AdMob reward_item/reward_amount values on iOS ad unit 8368814603', async t => {
  const { publicKey, privateKey } = generateKeyPairSync('ec', { namedCurve: 'prime256v1' });
  t.mock.method(globalThis, 'fetch', async () => Response.json({
    keys: [{ keyId: 10, pem: publicKey.export({ type: 'spki', format: 'pem' }) }],
  }));
  const now = Date.now();
  const tokHeart = '66666666-bbbb-cccc-dddd-eeeeeeeeeeee';
  const data = new Map<string, Record<string, unknown>>([
    ['admobHeartSessions/' + tokHeart, { uid: 'student', started: now, rewardType: 'heart' }],
    ['users/student', { status: 'active', lives: 2, maxLives: 5, xp: 100, level: 1 }],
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
  const payload =
    'ad_unit=8368814603&custom_data=' +
    tokHeart +
    '&reward_amount=10&reward_item=Reward&timestamp=' +
    now +
    '&transaction_id=tx.default:reward';
  const signature = sign('sha256', Buffer.from(payload), privateKey).toString('base64url');
  const url = '/?' + payload + '&signature=' + signature + '&key_id=10';
  let code = 0;
  await callback({ originalUrl: url } as never, { sendStatus: (value: number) => { code = value; } } as never);
  assert.equal(code, 200);
  assert.equal(data.get('users/student')?.lives, 3);
});
