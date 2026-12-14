import { xpPatch } from '../src/utils/xpBoard';
import { randomUUID, verify } from 'node:crypto';
import type { Firestore } from 'firebase-admin/firestore';
import { HttpsError, onCall, onRequest } from 'firebase-functions/v2/https';
import {
  computeAdmobRewardUpdate,
  normalizeAdmobRewardType,
  type AdmobRewardType,
} from './admobRewardLogic';

export type { AdmobRewardType };

type GoogleKey = { keyId: number; pem: string };
let cache: { keys: GoogleKey[]; until: number } | undefined;

function safeDecodeComponent(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

function getAllowedRewardedAdUnits(): Set<string> {
  const units = new Set<string>(['8368814603']);
  const extra = (process.env.ADMOB_ALLOWED_REWARDED_UNITS || process.env.ADMOB_ANDROID_REWARDED_UNIT_ID || '').trim();
  for (const raw of extra.split(',')) {
    const clean = raw.trim().split('/').pop()?.trim();
    if (clean && /^\d+$/.test(clean)) units.add(clean);
  }
  return units;
}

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
  if (!key) return null;
  const sigBytes = Buffer.from(safeDecodeComponent(match[2]), 'base64url');
  const rawMessage = match[1];
  const decodedMessage = safeDecodeComponent(rawMessage.replace(/\+/g, ' '));
  const verified =
    verify('sha256', Buffer.from(rawMessage), key.pem, sigBytes) ||
    (decodedMessage !== rawMessage && verify('sha256', Buffer.from(decodedMessage), key.pem, sigBytes));
  if (!verified) return null;
  return new URLSearchParams(match[1]);
}

export function admobHearts(db: Firestore) {
  const sessions = db.collection('admobHeartSessions');
  const begin = onCall(async request => {
    const uid = request.auth?.uid;
    if (!uid) throw new HttpsError('unauthenticated', 'Sign in');
    const rawType = (request.data as { rewardType?: string } | undefined)?.rewardType;
    const rewardType = normalizeAdmobRewardType(rawType);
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
    const rawUrl = req.originalUrl || req.url || '';
    const p = await verifiedParams(rawUrl);
    if (!p) {
      console.warn('[verifyAdmobHeart] Signature verification failed');
      res.sendStatus(403);
      return;
    }
    const token = (p.get('custom_data') || '').trim();
    const adUnit = (p.get('ad_unit') || '').trim().split('/').pop()?.trim() || '';
    const allowedUnits = getAllowedRewardedAdUnits();
    // A signed AdMob console verification can have no matching in-app session.
    if (!/^[a-f0-9-]{36}$/i.test(token) || !allowedUnits.has(adUnit)) {
      console.info('[verifyAdmobHeart] Ignored callback without matching session/unit', {
        hasValidToken: /^[a-f0-9-]{36}$/i.test(token),
        adUnit,
        rewardItem: p.get('reward_item') || '',
      });
      res.sendStatus(200);
      return;
    }
    const normalizedToken = token.toLowerCase();
    const tid = (p.get('transaction_id') || '').trim();
    if (!/^(?!\.{1,2}$)(?!__.*__$)[a-zA-Z0-9._:=-]{1,200}$/.test(tid)) {
      console.warn('[verifyAdmobHeart] Invalid transaction_id', { tidLength: tid.length });
      res.sendStatus(400);
      return;
    }
    await db.runTransaction(async tx => {
      const ref = sessions.doc(normalizedToken);
      const session = (await tx.get(ref)).data();
      if (!session || session.redeemed) {
        console.info('[verifyAdmobHeart] Missing or already redeemed session', {
          exists: Boolean(session),
          redeemed: Boolean(session?.redeemed),
        });
        return;
      }
      const timestamp = Number(p.get('timestamp'));
      const eventTime = timestamp >= 1e15
        ? Math.floor(timestamp / 1000)
        : timestamp > 0 && timestamp < 1e11
        ? timestamp * 1000
        : timestamp;
      if (!Number.isFinite(eventTime) || eventTime < session.started - 60000 || eventTime > session.started + 3600000) {
        console.warn('[verifyAdmobHeart] Callback outside session window', {
          eventTime,
          started: session.started,
        });
        return;
      }
      const receipt = db.collection('admobHeartReceipts').doc(tid);
      if ((await tx.get(receipt)).exists) {
        console.info('[verifyAdmobHeart] Duplicate transaction_id ignored');
        return;
      }
      const user = db.collection('users').doc(session.uid);
      const limit = db.collection('admobHeartLimits').doc(session.uid);
      const profile = (await tx.get(user)).data();
      const limits = (await tx.get(limit)).data();
      const day = new Date().toISOString().slice(0, 10);
      const count = limits?.day === day ? limits.count ?? 0 : 0;

      tx.create(receipt, { token: normalizedToken });
      if (!profile || profile.status !== 'active' || profile.isPro || profile.role === 'admin' || count >= 5) {
        tx.update(ref, { redeemed: true, outcome: count >= 5 ? 'limit' : 'ineligible' });
        console.info('[verifyAdmobHeart] Profile ineligible or daily limit reached', {
          active: profile?.status === 'active',
          isPro: Boolean(profile?.isPro),
          isAdmin: profile?.role === 'admin',
          count,
        });
        return;
      }

      const rewardType = normalizeAdmobRewardType(session.rewardType);
      const update = computeAdmobRewardUpdate(profile, rewardType);
      const award = 'lives' in update ? { unit: 'heart', amount: 1 }
        : 'streakFreezes' in update ? { unit: 'freeze', amount: 1 }
        : { unit: 'xp', amount: Number(update.xp) - Math.max(0, Number(profile.xp) || 0) };
      tx.update(user, award.unit === 'xp' ? { ...update, ...xpPatch(profile, award.amount, 'ad', Date.now()) } : update);
      tx.update(ref, { redeemed: true, outcome: 'granted', award });
      tx.set(limit, { day, count: count + 1 }, { merge: true });
      console.info('[verifyAdmobHeart] Granted reward', {
        adUnit,
        rewardType,
        count: count + 1,
      });
    });
    res.sendStatus(200);
  });
  return { begin, callback };
}
