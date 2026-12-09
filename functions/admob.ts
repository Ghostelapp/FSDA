import { randomUUID, verify } from 'node:crypto';
import type { Firestore } from 'firebase-admin/firestore';
import { HttpsError, onCall, onRequest } from 'firebase-functions/v2/https';

type GoogleKey = { keyId: number; pem: string };
let cache: { keys: GoogleKey[]; until: number } | undefined;

async function verifiedParams(url: string) {
  const match = /^[^?]*\?(.+)&signature=([^&]+)&key_id=(\d+)$/.exec(url);
  if (!match) return null;
  if (!cache || cache.until < Date.now() || !cache.keys.some(k => String(k.keyId) === match[3])) {
    const response = await fetch('https://www.gstatic.com/admob/reward/verifier-keys.json', { signal: AbortSignal.timeout(6000) });
    if (!response.ok) throw new Error('Verification keys unavailable');
    const data = await response.json() as { keys: GoogleKey[] };
    cache = { keys: data.keys, until: Date.now() + 3600000 };
  }
  const key = cache.keys.find(k => String(k.keyId) === match[3]);
  if (!key || !verify('sha256', Buffer.from(match[1]), key.pem, Buffer.from(decodeURIComponent(match[2]), 'base64url'))) return null;
  return new URLSearchParams(match[1]);
}

export type AdmobRewardType = 'heart' | 'xp_bonus' | 'streak_freeze' | 'hint';

const ALLOWED_REWARD_TYPES = new Set<AdmobRewardType>([
  'heart',
  'xp_bonus',
  'streak_freeze',
  'hint',
]);

export function admobHearts(db: Firestore) {
  const sessions = db.collection('admobHeartSessions');
  const begin = onCall(async request => {
    const uid = request.auth?.uid;
    if (!uid) throw new HttpsError('unauthenticated', 'Sign in');
    const rawType = (request.data as { rewardType?: string } | undefined)?.rewardType;
    const rewardType: AdmobRewardType =
      rawType && ALLOWED_REWARD_TYPES.has(rawType as AdmobRewardType)
        ? (rawType as AdmobRewardType)
        : 'heart';
    const lessonId =
      typeof (request.data as { lessonId?: string } | undefined)?.lessonId === 'string'
        ? (request.data as { lessonId: string }).lessonId.slice(0, 80)
        : undefined;
    const token = randomUUID();
    await db.runTransaction(async tx => {
      const ref = db.collection('users').doc(uid);
      const profile = (await tx.get(ref)).data();
      if (!profile || profile.status !== 'active' || profile.isPro || profile.role === 'admin') {
        throw new HttpsError('failed-precondition', 'Reward unavailable');
      }
      if (rewardType === 'heart' && (profile.lives ?? 5) >= (profile.maxLives ?? 5)) {
        throw new HttpsError('failed-precondition', 'Heart unavailable');
      }
      const now = Date.now();
      const dailyRef = db.collection('admobHeartLimits').doc(uid);
      const limit = (await tx.get(dailyRef)).data();
      const day = new Date(now).toISOString().slice(0, 10);
      if ((limit?.lastRequest ?? 0) > now - 45000 || (limit?.day === day && limit.count >= 5))
        throw new HttpsError('resource-exhausted', 'Reward limit reached');
      tx.set(dailyRef, { lastRequest: now }, { merge: true });
      tx.create(sessions.doc(token), {
        uid,
        started: now,
        rewardType,
        ...(lessonId ? { lessonId } : {}),
      });
    });
    return { token, rewardType };
  });
  const callback = onRequest(async (req, res) => {
    const p = await verifiedParams(req.originalUrl);
    if (!p) { res.sendStatus(403); return; }
    const token = p.get('custom_data') || '';
    // A signed AdMob console verification can have no matching in-app session.
    if (!/^[a-f0-9-]{36}$/.test(token) || p.get('ad_unit') !== '8368814603' ||
        p.get('reward_amount') !== '1' || p.get('reward_item') !== 'serce') { res.sendStatus(200); return; }
    const tid = p.get('transaction_id') || '';
    if (!/^[a-zA-Z0-9_-]{1,150}$/.test(tid)) { res.sendStatus(400); return; }
    await db.runTransaction(async tx => {
      const ref = sessions.doc(token);
      const session = (await tx.get(ref)).data();
      if (!session || session.redeemed) return;
      const timestamp = Number(p.get('timestamp'));
      const eventTime = timestamp >= 1e15 ? Math.floor(timestamp / 1000) : timestamp;
      if (!Number.isFinite(eventTime) || eventTime < session.started - 60000 || eventTime > session.started + 3600000) return;
      const receipt = db.collection('admobHeartReceipts').doc(tid);
      if ((await tx.get(receipt)).exists) return;
      const user = db.collection('users').doc(session.uid);
      const limit = db.collection('admobHeartLimits').doc(session.uid);
      const profile = (await tx.get(user)).data();
      const limits = (await tx.get(limit)).data();
      const day = new Date().toISOString().slice(0, 10);
      const count = limits?.day === day ? limits.count ?? 0 : 0;
      tx.update(ref, { redeemed: true });
      tx.create(receipt, { token });
      if (!profile || profile.status !== 'active' || profile.isPro || profile.role === 'admin' || count >= 5) return;

      const rewardType: AdmobRewardType =
        session.rewardType && ALLOWED_REWARD_TYPES.has(session.rewardType as AdmobRewardType)
          ? (session.rewardType as AdmobRewardType)
          : 'heart';

      if (rewardType === 'xp_bonus') {
        const xp = Math.max(0, Number(profile.xp) || 0) + 50;
        const level = 1 + Math.floor(xp / 250);
        tx.update(user, { xp, level });
      } else if (rewardType === 'streak_freeze') {
        const streakFreezes = Math.max(0, Number(profile.streakFreezes) || 0) + 1;
        tx.update(user, { streakFreezes });
      } else if (rewardType === 'hint') {
        const xp = Math.max(0, Number(profile.xp) || 0) + 10;
        const level = 1 + Math.floor(xp / 250);
        tx.update(user, { xp, level });
      } else {
        const max = profile.maxLives ?? 5;
        const lives = Math.min(max, (profile.lives ?? max) + 1);
        tx.update(user, { lives, ...(lives === max ? { lastHeartLostTimestamp: null } : {}) });
      }
      tx.set(limit, { day, count: count + 1 }, { merge: true });
    });
    res.sendStatus(200);
  });
  return { begin, callback };
}
