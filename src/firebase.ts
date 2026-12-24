import { getIOSGoogleSignInMode, requestNativeGoogleIdToken } from './utils/nativeGoogleSignIn';
import { FIRST_REACT_EXERCISE_VERSION } from './data/firstReactExercise';
import { supportsFiveQuestions } from './utils/quizRollout';
import { sendProgress, retryProgress } from './utils/progressQueue';
import { initializeApp } from 'firebase/app';
import {
  getAnalytics,
  isSupported as isAnalyticsSupported,
  logEvent as firebaseLogEvent,
  Analytics,
} from 'firebase/analytics';
import {
  getAuth,
  browserLocalPersistence,
  setPersistence,
  GoogleAuthProvider,
  OAuthProvider,
  signInWithPopup,
  signInWithCredential,
  signInWithRedirect,
  getRedirectResult,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  updateProfile,
  updatePassword,
  deleteUser as deleteFirebaseAuthUser,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  User as FirebaseUser,
} from 'firebase/auth';
import {
  initializeFirestore,
  doc,
  setDoc,
  updateDoc,
  getDoc,
  getDocs,
  getDocFromServer,
  getDocsFromServer,
  deleteDoc,
  collection,
  query,
  orderBy,
  limit,
  onSnapshot,
  serverTimestamp,
  Timestamp,
  writeBatch,
  Unsubscribe,
  disableNetwork,
  setLogLevel,
} from 'firebase/firestore';
import { getFunctions, httpsCallable } from 'firebase/functions';
import {
  User,
  Announcement,
  VisitorEventRecord,
  VisitorPresenceRecord,
} from './types';
import {
  VisitorEventWritePayload,
  VisitorPresenceWritePayload,
} from './utils/visitorAnalytics';
import { sanitizeGithubIntegrationForPersistence } from './utils/githubService';
import {
  CLOUD_PROFILE_FETCH_TIMEOUT_MS,
  CloudCallableResult,
  GOOGLE_REDIRECT_RESULT_TIMEOUT_MS,
  buildAdminProUpdatePayload,
  buildAdminRefillLivesPayload,
  buildAdminStatusUpdatePayload,
  classifyCloudCallableError,
  isFirestoreQuotaExhaustedError,
  isQuotaCircuitOpen,
  raceWithTimeout,
  serializeUserProfileFields,
} from './utils/cloudSync';

import {
  resolveFirebaseAuthDomain,
  shouldFallbackPopupErrorToRedirect,
  shouldPreferGoogleRedirectAuth,
} from './utils/authValidation';
import { detectInstalledMobileAppRuntime } from './utils/publicRoutes';
import { readStoredCookieConsent } from './utils/cookieConsent';
import { HTML_STARTER_REWARD } from './data/htmlStarter';

const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env || {};

const USER_FIREBASE_CONFIG = {
  apiKey: 'AIzaSyD6JohhtsGb8cVkanoIDcfmcRUiyjq7wyA',
  authDomain: 'fsda-1d673.firebaseapp.com',
  projectId: 'fsda-1d673',
  storageBucket: 'fsda-1d673.firebasestorage.app',
  messagingSenderId: '971033891347',
  appId: '1:971033891347:web:520dcba532dff9818565e6',
  measurementId: 'G-MNX8T1X154',
};

const resolvedAuthDomain = resolveFirebaseAuthDomain({
  envAuthDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
  defaultAuthDomain: USER_FIREBASE_CONFIG.authDomain,
  hostname: typeof window !== 'undefined' ? window.location.hostname : undefined,
  protocol: typeof window !== 'undefined' ? window.location.protocol : undefined,
});

export const activeFirebaseConfig = {
  apiKey: env.VITE_FIREBASE_API_KEY || USER_FIREBASE_CONFIG.apiKey,
  authDomain: resolvedAuthDomain,
  projectId: env.VITE_FIREBASE_PROJECT_ID || USER_FIREBASE_CONFIG.projectId,
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET || USER_FIREBASE_CONFIG.storageBucket,
  messagingSenderId:
    env.VITE_FIREBASE_MESSAGING_SENDER_ID || USER_FIREBASE_CONFIG.messagingSenderId,
  appId: env.VITE_FIREBASE_APP_ID || USER_FIREBASE_CONFIG.appId,
  measurementId: env.VITE_FIREBASE_MEASUREMENT_ID || USER_FIREBASE_CONFIG.measurementId,
  firestoreDatabaseId: env.VITE_FIREBASE_DATABASE_ID || '',
};

// Initialize Firebase SDK with forced long-polling to prevent WebChannel RPC 'Listen' stream transport errors in iframes/proxies
export const app = initializeApp(activeFirebaseConfig);
let analyticsReady: Promise<Analytics | null> | undefined;

export function trackFirebaseEvent(
  eventName: string,
  params?: Record<string, string | number | boolean>
): void {
  if (!activeFirebaseConfig.measurementId || readStoredCookieConsent() !== 'all') return;
  analyticsReady ??= isAnalyticsSupported()
    .then(supported => supported ? getAnalytics(app) : null)
    .catch(() => null);
  void analyticsReady.then(value => {
    if (value) firebaseLogEvent(value, eventName, params);
  }).catch(() => {
    // Ignore non-fatal analytics dispatch errors
  });
}

export const db = activeFirebaseConfig.firestoreDatabaseId
  ? initializeFirestore(
      app,
      {
        experimentalForceLongPolling: true,
        ignoreUndefinedProperties: true,
      },
      activeFirebaseConfig.firestoreDatabaseId
    )
  : initializeFirestore(app, {
      experimentalForceLongPolling: true,
      ignoreUndefinedProperties: true,
    });

// Prevent internal @firebase/firestore WebChannel transport retry logs from spamming console.error when daily free-tier quota is reached
try {
  setLogLevel('silent');
} catch {
  // Ignore if setLogLevel is unavailable in test mocks
}

const QUOTA_CIRCUIT_STORAGE_KEY = 'fsda_firestore_quota_exhausted_at_v1';
let quotaExhaustedAtMs: number | null = null;
let hasLoggedQuotaWarning = false;

function readStoredQuotaExhaustedAt(): number | null {
  if (quotaExhaustedAtMs !== null) return quotaExhaustedAtMs;
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(QUOTA_CIRCUIT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = Number(raw);
    if (Number.isFinite(parsed) && parsed > 0) {
      quotaExhaustedAtMs = parsed;
      return parsed;
    }
  } catch {
    // Ignore storage access errors
  }
  return null;
}

export function isFirestoreQuotaCircuitOpen(): boolean {
  return isQuotaCircuitOpen(readStoredQuotaExhaustedAt(), Date.now());
}

export function markFirestoreQuotaExhausted(): void {
  const now = Date.now();
  quotaExhaustedAtMs = now;
  if (typeof window !== 'undefined') {
    try {
      window.sessionStorage.setItem(QUOTA_CIRCUIT_STORAGE_KEY, String(now));
    } catch {
      // Ignore storage access errors
    }
  }
  void disableNetwork(db).catch(() => {
    // Ignore network disable errors
  });
}

if (typeof window !== 'undefined' && isFirestoreQuotaCircuitOpen()) {
  void disableNetwork(db).catch(() => {});
}

export const auth = getAuth(app);
if (typeof window !== 'undefined') {
  void setPersistence(auth, browserLocalPersistence).catch(() => {
    // Non-fatal: continue with default persistence when browser blocks local persistence API
  });
}
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });
export const appleProvider = new OAuthProvider('apple.com');
appleProvider.addScope('email');
appleProvider.addScope('name');
const cloudFunctions = getFunctions(app, 'us-central1');

export function checkQuizSupport() {
  return supportsFiveQuestions(async name => {
    const check = httpsCallable<{ checkQuizVersion: true }, { quizVersion?: string }>(
      cloudFunctions, name, { timeout: 8000 }
    );
    return (await check({ checkQuizVersion: true })).data.quizVersion;
  });
}

export async function checkHtmlStarterSupport(): Promise<boolean> {
  try {
    const check = httpsCallable<{ checkHtmlStarterSupport: true }, { rewardId?: string }>(
      cloudFunctions, 'claimActivityReward', { timeout: 8000 },
    );
    return (await check({ checkHtmlStarterSupport: true })).data.rewardId === HTML_STARTER_REWARD;
  } catch {
    return false;
  }
}

export async function checkFirstReactExerciseSupport(): Promise<boolean> {
  try {
    const versions = await Promise.all(['verifyLessonExercise', 'completeLesson'].map(async name => {
      const check = httpsCallable<{ checkReactExerciseVersion: true }, { reactExerciseVersion?: number }>(
        cloudFunctions, name, { timeout: 8000 },
      );
      return (await check({ checkReactExerciseVersion: true })).data.reactExerciseVersion;
    }));
    return versions.every(version => version === FIRST_REACT_EXERCISE_VERSION);
  } catch {
    return false;
  }
}

type CodeBundle = { html: string; css: string; js: string };

async function invokeCloudCallable<TReq, TRes = unknown>(
  name: string,
  payload: TReq
): Promise<CloudCallableResult<TRes>> {
  try {
    const result = await httpsCallable<TReq, TRes>(cloudFunctions, name)(payload);
    return { status: 'ok', data: result.data };
  } catch (error) {
    const kind = classifyCloudCallableError(error);
    if (kind === 'unavailable') {
      return { status: 'unavailable', error };
    }
    return { status: 'rejected', error };
  }
}

function submitFor(uid: string) {
  return async (name: string, payload: unknown): Promise<CloudCallableResult<unknown>> => {
    if (auth.currentUser?.uid !== uid) return { status: 'unavailable' };
    return invokeCloudCallable(name, payload);
  };
}

export function retryPendingProgress(
  uid: string,
  onSettled?: (operation: string, payload: unknown, status: 'ok' | 'rejected') => void,
) {
  const submit = submitFor(uid);
  return retryProgress(uid, async (operation, payload) => {
    const result = await submit(operation, payload);
    if (result.status !== 'unavailable') onSettled?.(operation, payload, result.status);
    return result;
  });
}

async function submitProgress<T = void>(name: string, payload: unknown): Promise<CloudCallableResult<T>> {
  const uid = auth.currentUser?.uid;
  if (!uid) return { status: 'unavailable' };
  return await sendProgress(uid, name, payload, submitFor(uid)) as CloudCallableResult<T>;
}

export async function verifyLessonExerciseInCloud(
  exerciseId: string,
  code: CodeBundle
): Promise<CloudCallableResult<void>> {
  return submitProgress('verifyLessonExercise', { exerciseId, code });
}

export async function submitQuizAnswersToCloud(
  lessonId: string,
  answers: Record<string, number>
): Promise<CloudCallableResult<number>> {
  const res = await submitProgress<
    { scorePercent: number }
  >('submitQuizAnswers', { lessonId, answers });
  return {
    status: res.status,
    queued: res.queued,
    data: res.data?.scorePercent,
    error: res.error,
  };
}

export async function completeLessonInCloud(
  lessonId: string,
  answers?: Record<string, number>,
  code?: CodeBundle
): Promise<CloudCallableResult<void>> {
  return submitProgress('completeLesson', { lessonId, answers, code });
}

export async function completeProjectInCloud(
  projectId: string,
  code: CodeBundle
): Promise<CloudCallableResult<void>> {
  return submitProgress('completeProject', { projectId, code });
}

export async function claimActivityRewardInCloud(
  rewardId?: string,
  proof?: Record<string, unknown>
): Promise<CloudCallableResult<void>> {
  return submitProgress('claimActivityReward', { rewardId, proof });
}

export type CloudLifeAction =
  | 'lose'
  | 'practice'
  | 'ad-reward'
  | 'buy-heart'
  | 'buy-refill'
  | 'buy-freeze'
  | 'regenerate'
  | 'admin-refill';

export async function updateLivesInCloud(
  action: CloudLifeAction,
  targetUid?: string,
  proof?: Record<string, unknown>
): Promise<CloudCallableResult<void>> {
  const callableRes = await invokeCloudCallable<
    { action: CloudLifeAction; targetUid?: string; proof?: Record<string, unknown> },
    void
  >('updateLives', { action, targetUid, proof });
  if (callableRes.status === 'ok' || callableRes.status === 'rejected') {
    return callableRes;
  }

  if (action === 'admin-refill' && targetUid) {
    const path = `users/${targetUid}`;
    try {
      await updateDoc(doc(db, 'users', targetUid), buildAdminRefillLivesPayload());
      return { status: 'ok' };
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
      return { status: 'rejected', error };
    }
  }

  return callableRes;
}

export async function setUserStatusInCloud(
  targetUid: string,
  status: string,
  banReason?: string
): Promise<CloudCallableResult<void>> {
  const callableRes = await invokeCloudCallable<{ targetUid: string; status: string }, void>(
    'setUserStatus',
    { targetUid, status }
  );
  if (callableRes.status === 'ok' || callableRes.status === 'rejected') {
    return callableRes;
  }

  const path = `users/${targetUid}`;
  try {
    await updateDoc(doc(db, 'users', targetUid), buildAdminStatusUpdatePayload(status, banReason));
    return { status: 'ok' };
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
    return { status: 'rejected', error };
  }
}

export async function setUserProStatusInCloud(
  targetUid: string,
  enabled: boolean,
  plan: 'monthly' | 'yearly' = 'yearly'
): Promise<CloudCallableResult<void>> {
  const callableRes = await invokeCloudCallable<
    { targetUid: string; enabled: boolean; plan: 'monthly' | 'yearly' },
    void
  >('setUserProStatus', { targetUid, enabled, plan });
  if (callableRes.status === 'ok' || callableRes.status === 'rejected') {
    return callableRes;
  }

  const path = `users/${targetUid}`;
  try {
    await updateDoc(doc(db, 'users', targetUid), buildAdminProUpdatePayload(enabled, plan));
    return { status: 'ok' };
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
    return { status: 'rejected', error };
  }
}

export async function deleteUserProfileFromCloud(
  targetUid: string
): Promise<CloudCallableResult<void>> {
  const path = `users/${targetUid}`;
  try {
    await deleteDoc(doc(db, 'users', targetUid));
    return { status: 'ok' };
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
    return { status: 'rejected', error };
  }
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId: string | undefined;
    email: string | null | undefined;
    emailVerified: boolean | undefined;
    isAnonymous: boolean | undefined;
    tenantId: string | null | undefined;
    providerInfo: {
      providerId: string;
      displayName: string;
      email: string | null;
      photoUrl: string | null;
    }[];
  };
}

export function isQuotaExhaustedError(error: unknown): boolean {
  return isFirestoreQuotaExhaustedError(error);
}

export function isFirestoreQuotaExhausted(): boolean {
  return isFirestoreQuotaCircuitOpen();
}

function isTransientOfflineError(error: unknown): boolean {
  const msg = error instanceof Error ? error.message.toLowerCase() : String(error).toLowerCase();
  const code = (error as { code?: string })?.code || '';
  return (
    code === 'unavailable' ||
    msg.includes('unavailable') ||
    msg.includes('client is offline') ||
    msg.includes('could not reach cloud firestore backend')
  );
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): FirestoreErrorInfo {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData.map((provider) => ({
          providerId: provider.providerId,
          displayName: provider.displayName || '',
          email: provider.email,
          photoUrl: provider.photoURL,
        })) || [],
    },
    operationType,
    path,
  };
  if (isFirestoreQuotaExhaustedError(error)) {
    markFirestoreQuotaExhausted();
    if (!hasLoggedQuotaWarning) {
      hasLoggedQuotaWarning = true;
      console.warn(
        'Firestore: Przekroczono dzienny limit zapytań (Spark quota exceeded). Aplikacja wstrzymała telemetrię i działa na lokalnej pamięci podręcznej do resetu limitu.',
        errInfo.path
      );
    }
  } else if (isTransientOfflineError(error)) {
    console.warn('Firestore działa tymczasowo w trybie offline (dane zostaną zsynchronizowane automatycznie po przywróceniu połączenia):', errInfo.path);
  } else {
    console.error('Firestore Error: ', JSON.stringify(errInfo));
  }
  return errInfo;
}

// Validate connection to Firestore when authenticated
export async function testFirebaseConnection(): Promise<boolean> {
  if (isFirestoreQuotaCircuitOpen()) return false;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    if (isFirestoreQuotaExhaustedError(error)) {
      handleFirestoreError(error, OperationType.GET, 'test/connection');
      return false;
    }
    if (isTransientOfflineError(error)) {
      return false;
    }
    // Missing permissions on /test/connection means Firestore server is reachable and responding
    return true;
  }
}

/**
 * Sanitizes a User object before writing to Firestore (removes undefined fields and passwords)
 */
export function serializeUserForFirestore(uid: string, user: User): Record<string, unknown> {
  return serializeUserProfileFields(uid, user);
}

export async function saveUserProfileToCloud(
  uid: string,
  user: User,
  isKnownExisting = false
): Promise<boolean> {
  if (isFirestoreQuotaCircuitOpen()) return false;
  const path = `users/${uid}`;
  try {
    const profileRef = doc(db, 'users', uid);
    const profileOnlyPayload = serializeUserProfileFields(uid, user);
    const exists = isKnownExisting ? true : (await getDoc(profileRef)).exists();
    if (exists) {
      // A delayed profile write must never roll back a server-confirmed reward.
      await setDoc(profileRef, profileOnlyPayload, { merge: true });
    } else {
      const email = (user.email || 'kursant@akademia.pl').slice(0, 254);
      const isAdminEmail =
        Boolean(auth.currentUser?.emailVerified) &&
        (auth.currentUser?.email || '').trim().toLowerCase() === 'zordonzordon1@gmail.com' &&
        email.trim().toLowerCase() === 'zordonzordon1@gmail.com';
      await setDoc(profileRef, {
        uid,
        id: uid,
        name: (user.name || 'Kursant Akademii').slice(0, 120),
        email,
        role: isAdminEmail ? 'admin' : 'student',
        status: 'active',
        xp: 0,
        level: 1,
        streakDays: 0,
        completedLessons: [],
        completedProjects: [],
        unlockedBadges: [],
        claimedRewards: [],
        quizScores: {},
        lives: 5,
        maxLives: 5,
        isPro: false,
        streakFreezes: 0,
        weeklySpentMinutes: 0,
        createdAt: new Date().toISOString().split('T')[0],
        ...profileOnlyPayload,
      });
    }
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
    return false;
  }
}

const inFlightProfileFetches = new Map<string, Promise<User>>();

export async function fetchOrCreateCloudUserProfile(
  fbUser: FirebaseUser,
  fallbackLocalUser?: User,
  profileOverrides?: { name?: string; bio?: string }
): Promise<User> {
  const uid = fbUser.uid;
  const existingFetch = inFlightProfileFetches.get(uid);
  if (existingFetch) {
    return existingFetch;
  }

  const fetchPromise = (async (): Promise<User> => {
    const path = `users/${uid}`;
    const cleanFbEmail = (fbUser.email || '').trim().toLowerCase();
    const isAdminEmail =
      Boolean(fbUser.emailVerified) && cleanFbEmail === 'zordonzordon1@gmail.com';

    const isMatchingLocalProfile = Boolean(
      fallbackLocalUser &&
        fallbackLocalUser.id !== 'user-guest' &&
        (fallbackLocalUser.id === uid ||
          (cleanFbEmail && fallbackLocalUser.email.trim().toLowerCase() === cleanFbEmail))
    );
    const overrideName = profileOverrides?.name?.trim();
    const overrideBio = profileOverrides?.bio?.trim();

    const initialUser: User = {
      id: uid,
      name:
        overrideName ||
        fbUser.displayName ||
        (isMatchingLocalProfile ? fallbackLocalUser?.name : undefined) ||
        'Kursant Akademii',
      email: fbUser.email || 'kursant@gmail.com',
      role: isAdminEmail ? 'admin' : 'student',
      status: 'active',
      antiBotVerified: true,
      antiBotScore: 100,
      avatar:
        fbUser.photoURL ||
        (isMatchingLocalProfile ? fallbackLocalUser?.avatar : undefined) ||
        `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(overrideName || uid)}`,
      xp: isMatchingLocalProfile && typeof fallbackLocalUser?.xp === 'number' ? fallbackLocalUser.xp : 0,
      level: isMatchingLocalProfile && typeof fallbackLocalUser?.level === 'number' ? fallbackLocalUser.level : 1,
      streakDays:
        isMatchingLocalProfile && typeof fallbackLocalUser?.streakDays === 'number'
          ? fallbackLocalUser.streakDays
          : 0,
      lastActiveDate:
        (isMatchingLocalProfile ? fallbackLocalUser?.lastActiveDate : undefined) ||
        new Date().toISOString().split('T')[0],
      weeklyGoalMinutes: fallbackLocalUser?.weeklyGoalMinutes || 180,
      weeklySpentMinutes:
        isMatchingLocalProfile && typeof fallbackLocalUser?.weeklySpentMinutes === 'number'
          ? fallbackLocalUser.weeklySpentMinutes
          : 0,
      completedLessons:
        isMatchingLocalProfile && Array.isArray(fallbackLocalUser?.completedLessons)
          ? fallbackLocalUser.completedLessons
          : [],
      completedProjects:
        isMatchingLocalProfile && Array.isArray(fallbackLocalUser?.completedProjects)
          ? fallbackLocalUser.completedProjects
          : [],
      unlockedBadges:
        isMatchingLocalProfile && Array.isArray(fallbackLocalUser?.unlockedBadges)
          ? fallbackLocalUser.unlockedBadges
          : [],
      claimedRewards:
        isMatchingLocalProfile && Array.isArray(fallbackLocalUser?.claimedRewards)
          ? fallbackLocalUser.claimedRewards
          : [],
      quizScores:
        isMatchingLocalProfile && fallbackLocalUser?.quizScores ? fallbackLocalUser.quizScores : {},
      savedCode: fallbackLocalUser?.savedCode || {},
      githubIntegration: fallbackLocalUser?.githubIntegration,
      lives: isMatchingLocalProfile && typeof fallbackLocalUser?.lives === 'number' ? fallbackLocalUser.lives : 5,
      maxLives:
        isMatchingLocalProfile && typeof fallbackLocalUser?.maxLives === 'number'
          ? fallbackLocalUser.maxLives
          : 5,
      isPro: isAdminEmail ? true : isMatchingLocalProfile ? Boolean(fallbackLocalUser?.isPro) : false,
      proPlan: isAdminEmail
        ? 'lifetime'
        : isMatchingLocalProfile
        ? (fallbackLocalUser?.proPlan ?? null)
        : null,
      streakFreezes:
        isMatchingLocalProfile && typeof fallbackLocalUser?.streakFreezes === 'number'
          ? fallbackLocalUser.streakFreezes
          : 0,
      bio: isAdminEmail
        ? 'Główny Administrator i Architekt Akademii Full Stack Developer (Chmura Firebase).'
        : overrideBio ||
          (isMatchingLocalProfile ? fallbackLocalUser?.bio : undefined) ||
          'Kursant Full Stack Developer Academy (Synchronizacja z chmurą Firestore).',
      createdAt:
        (isMatchingLocalProfile ? fallbackLocalUser?.createdAt : undefined) ||
        new Date().toISOString().split('T')[0],
    };

    if (isFirestoreQuotaCircuitOpen()) {
      return initialUser;
    }

    try {
      const { value: snap, timedOut } = await raceWithTimeout(
        getDoc(doc(db, 'users', uid)),
        CLOUD_PROFILE_FETCH_TIMEOUT_MS,
        null
      );

      if (timedOut || !snap) {
        return initialUser;
      }

      if (snap.exists()) {
        const data = snap.data() as Partial<User>;
        const resolvedName =
          overrideName && (!data.name || data.name === 'Kursant Akademii')
            ? overrideName
            : data.name || fbUser.displayName || overrideName || 'Kursant Google';
        const resolvedBio =
          overrideBio &&
          (!data.bio || data.bio.startsWith('Kursant Full Stack Developer Academy'))
            ? overrideBio
            : data.bio || 'Zalogowano przez Firebase Auth (Chmura Firestore).';

        const hydratedUser: User = {
          id: data.id || uid,
          name: resolvedName,
          email: data.email || fbUser.email || 'user@gmail.com',
          role: isAdminEmail ? 'admin' : 'student',
          status: data.status || 'active',
          antiBotVerified: true,
          antiBotScore: 100,
          avatar:
            data.avatar ||
            fbUser.photoURL ||
            `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(resolvedName || uid)}`,
          xp: typeof data.xp === 'number' ? data.xp : 0,
          level: typeof data.level === 'number' ? data.level : 1,
          streakDays: typeof data.streakDays === 'number' ? data.streakDays : 1,
          lastActiveDate: data.lastActiveDate || new Date().toISOString().split('T')[0],
          weeklyGoalMinutes: data.weeklyGoalMinutes || 180,
          weeklySpentMinutes: data.weeklySpentMinutes || 0,
          completedLessons: Array.isArray(data.completedLessons) ? data.completedLessons : [],
          lessonCompletedAt: data.lessonCompletedAt,
          completedProjects: Array.isArray(data.completedProjects) ? data.completedProjects : [],
          unlockedBadges: Array.isArray(data.unlockedBadges) ? data.unlockedBadges : [],
          claimedRewards: Array.isArray(data.claimedRewards) ? data.claimedRewards : [],
          quizScores: data.quizScores || {},
          savedCode: data.savedCode || {},
          githubIntegration: data.githubIntegration || fallbackLocalUser?.githubIntegration,
          lives: typeof data.lives === 'number' ? data.lives : 5,
          maxLives: typeof data.maxLives === 'number' ? data.maxLives : 5,
          lastHeartLostTimestamp:
            typeof data.lastHeartLostTimestamp === 'number' && Number.isFinite(data.lastHeartLostTimestamp)
              ? data.lastHeartLostTimestamp
              : undefined,
          lastPracticeRewardDate: data.lastPracticeRewardDate,
          lastFlashcardRewardDate: data.lastFlashcardRewardDate,
          lastAdRewardTimestamp:
            typeof data.lastAdRewardTimestamp === 'number' && Number.isFinite(data.lastAdRewardTimestamp)
              ? data.lastAdRewardTimestamp
              : undefined,
          lastAdRewardDate: typeof data.lastAdRewardDate === 'string' ? data.lastAdRewardDate : undefined,
          dailyAdRewardsCount:
            typeof data.dailyAdRewardsCount === 'number' && Number.isFinite(data.dailyAdRewardsCount)
              ? data.dailyAdRewardsCount
              : 0,
          isPro: isAdminEmail ? true : Boolean(data.isPro),
          proPlan: isAdminEmail ? 'lifetime' : data.proPlan,
          streakFreezes: typeof data.streakFreezes === 'number' ? data.streakFreezes : 1,
          bio: resolvedBio,
          createdAt: data.createdAt || new Date().toISOString().split('T')[0],
        };

        if (resolvedName !== data.name || resolvedBio !== data.bio) {
          void saveUserProfileToCloud(uid, hydratedUser, true);
        }

        return hydratedUser;
      }

      void raceWithTimeout(
        saveUserProfileToCloud(uid, initialUser, false),
        CLOUD_PROFILE_FETCH_TIMEOUT_MS,
        false
      ).catch(() => {});
      return initialUser;
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, path);
      return initialUser;
    }
  })();

  inFlightProfileFetches.set(uid, fetchPromise);
  try {
    return await fetchPromise;
  } finally {
    inFlightProfileFetches.delete(uid);
  }
}

export function subscribeToUserProfile(
  uid: string,
  onUpdate: (user: User) => void
): Unsubscribe {
  if (isFirestoreQuotaCircuitOpen()) {
    return () => {};
  }
  const path = `users/${uid}`;
  return onSnapshot(
    doc(db, 'users', uid),
    (snap) => {
      if (snap.exists()) {
        const data = snap.data() as Partial<User>;
        onUpdate({
          ...data,
          id: uid,
          name: typeof data.name === 'string' && data.name.trim() ? data.name : auth.currentUser?.displayName || 'Kursant',
          email: typeof data.email === 'string' && data.email.trim() ? data.email : auth.currentUser?.email || 'user@gmail.com',
          role: data.role === 'admin' ? 'admin' : 'student',
          status: data.status || 'active',
          antiBotVerified: data.antiBotVerified ?? true,
          xp: typeof data.xp === 'number' && Number.isFinite(data.xp) ? data.xp : 0,
          level: typeof data.level === 'number' && Number.isFinite(data.level) ? data.level : 1,
          streakDays: typeof data.streakDays === 'number' && Number.isFinite(data.streakDays) ? data.streakDays : 0,
          streakFreezes: typeof data.streakFreezes === 'number' && Number.isFinite(data.streakFreezes) ? data.streakFreezes : 0,
          weeklyGoalMinutes:
            typeof data.weeklyGoalMinutes === 'number' && Number.isFinite(data.weeklyGoalMinutes) && data.weeklyGoalMinutes > 0
              ? data.weeklyGoalMinutes
              : 180,
          weeklySpentMinutes:
            typeof data.weeklySpentMinutes === 'number' && Number.isFinite(data.weeklySpentMinutes)
              ? data.weeklySpentMinutes
              : 0,
          lastActiveDate: data.lastActiveDate || new Date().toISOString().split('T')[0],
          createdAt: data.createdAt || new Date().toISOString().split('T')[0],
          bio: typeof data.bio === 'string' ? data.bio : '',
          isPro: Boolean(data.isPro),
          proPlan: data.proPlan ?? null,
          lives: typeof data.lives === 'number' && Number.isFinite(data.lives) ? data.lives : 5,
          maxLives: typeof data.maxLives === 'number' && Number.isFinite(data.maxLives) && data.maxLives > 0 ? data.maxLives : 5,
          lastHeartLostTimestamp:
            typeof data.lastHeartLostTimestamp === 'number' && Number.isFinite(data.lastHeartLostTimestamp)
              ? data.lastHeartLostTimestamp
              : undefined,
          completedLessons: Array.isArray(data.completedLessons) ? data.completedLessons : [],
          lessonCompletedAt: data.lessonCompletedAt,
          completedProjects: Array.isArray(data.completedProjects) ? data.completedProjects : [],
          unlockedBadges: Array.isArray(data.unlockedBadges) ? data.unlockedBadges : [],
          claimedRewards: Array.isArray(data.claimedRewards) ? data.claimedRewards : [],
          quizScores: data.quizScores || {},
          savedCode: data.savedCode || {},
          githubIntegration: sanitizeGithubIntegrationForPersistence(data.githubIntegration),
        });
      }
    },
    (error) => {
      handleFirestoreError(error, OperationType.GET, path);
    }
  );
}

export function subscribeToCloudAnnouncements(
  onUpdate: (announcements: Announcement[]) => void
): Unsubscribe {
  if (isFirestoreQuotaCircuitOpen()) {
    return () => {};
  }
  const path = 'announcements';
  return onSnapshot(
    collection(db, 'announcements'),
    (snap) => {
      if (snap.empty) {
        if (!snap.metadata.fromCache) onUpdate([]);
      } else {
        const list: Announcement[] = [];
        snap.forEach((docSnap) => {
          list.push(docSnap.data() as Announcement);
        });
        list.sort((a, b) => b.date.localeCompare(a.date));
        onUpdate(list);
      }
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function saveAnnouncementToCloud(announcement: Announcement): Promise<boolean> {
  const path = `announcements/${announcement.id}`;
  try {
    await setDoc(doc(db, 'announcements', announcement.id), {
      id: announcement.id,
      title: announcement.title.slice(0, 200),
      content: announcement.content.slice(0, 4000),
      date: announcement.date.slice(0, 40),
      category: announcement.category,
      author: announcement.author.slice(0, 120),
      ...(announcement.release ? {release: announcement.release} : {}),
    });
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
    return false;
  }
}

export async function deleteAnnouncementFromCloud(id: string): Promise<boolean> {
  const path = `announcements/${id}`;
  try {
    await deleteDoc(doc(db, 'announcements', id));
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
    return false;
  }
}

function toEpochMs(value: unknown, fallbackMs: number = Date.now()): number {
  if (value instanceof Timestamp) return value.toMillis();
  if (typeof value === 'object' && value !== null && 'toMillis' in value && typeof (value as { toMillis: unknown }).toMillis === 'function') {
    return (value as { toMillis: () => number }).toMillis();
  }
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string') {
    const parsed = Date.parse(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return fallbackMs;
}

function parseVisitorEventSnapshot(data: Record<string, unknown>, docId: string): VisitorEventRecord {
  const device = data.deviceType === 'mobile' || data.deviceType === 'tablet' ? data.deviceType : 'desktop';
  return {
    id: typeof data.id === 'string' ? data.id : docId,
    visitorId: typeof data.visitorId === 'string' ? data.visitorId : 'anonymous',
    sessionId: typeof data.sessionId === 'string' ? data.sessionId : 'session',
    dateKey: typeof data.dateKey === 'string' ? data.dateKey : new Date().toISOString().split('T')[0],
    path: typeof data.path === 'string' ? data.path : '/',
    tab: typeof data.tab === 'string' ? data.tab : 'landing',
    referrerHost: typeof data.referrerHost === 'string' ? data.referrerHost : 'direct',
    utmSource: typeof data.utmSource === 'string' ? data.utmSource : 'none',
    deviceType: device,
    language: data.language === 'en' ? 'en' : 'pl',
    isAuthenticated: Boolean(data.isAuthenticated),
    createdAtMs: toEpochMs(data.createdAt),
  };
}

function parseVisitorPresenceSnapshot(data: Record<string, unknown>, docId: string): VisitorPresenceRecord {
  const device = data.deviceType === 'mobile' || data.deviceType === 'tablet' ? data.deviceType : 'desktop';
  return {
    sessionId: typeof data.sessionId === 'string' ? data.sessionId : docId,
    visitorId: typeof data.visitorId === 'string' ? data.visitorId : 'anonymous',
    path: typeof data.path === 'string' ? data.path : '/',
    tab: typeof data.tab === 'string' ? data.tab : 'landing',
    referrerHost: typeof data.referrerHost === 'string' ? data.referrerHost : 'direct',
    deviceType: device,
    language: data.language === 'en' ? 'en' : 'pl',
    isAuthenticated: Boolean(data.isAuthenticated),
    lastSeenMs: toEpochMs(data.lastSeen),
  };
}

export async function recordVisitorEventToCloud(payload: VisitorEventWritePayload): Promise<boolean> {
  if (isFirestoreQuotaCircuitOpen()) return false;
  const path = `visitor_events/${payload.id}`;
  try {
    await setDoc(doc(db, 'visitor_events', payload.id), {
      ...payload,
      createdAt: serverTimestamp(),
    });
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
    return false;
  }
}

export async function upsertVisitorPresenceToCloud(payload: VisitorPresenceWritePayload): Promise<boolean> {
  if (isFirestoreQuotaCircuitOpen()) return false;
  const path = `visitor_presence/${payload.sessionId}`;
  try {
    await setDoc(doc(db, 'visitor_presence', payload.sessionId), {
      ...payload,
      lastSeen: serverTimestamp(),
    });
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
    return false;
  }
}

export const ADMIN_VISITOR_EVENT_LIMIT = 300;
export const ADMIN_VISITOR_PRESENCE_LIMIT = 50;

function visitorAnalyticsQueries() {
  return {
    events: query(collection(db, 'visitor_events'), orderBy('createdAt', 'desc'), limit(ADMIN_VISITOR_EVENT_LIMIT + 1)),
    presence: query(collection(db, 'visitor_presence'), orderBy('lastSeen', 'desc'), limit(ADMIN_VISITOR_PRESENCE_LIMIT + 1)),
  };
}

function checkAdminReadQuota() {
  if (isFirestoreQuotaCircuitOpen()) {
    throw new Error('Firestore read quota exhausted');
  }
}

function sliceTelemetry<T>(records: T[], max: number) {
  return { records: records.slice(0, max), truncated: records.length > max };
}

export interface AdminVisitorSnapshot {
  events: ReturnType<typeof sliceTelemetry<VisitorEventRecord>>;
  presences: ReturnType<typeof sliceTelemetry<VisitorPresenceRecord>>;
}

export async function fetchVisitorAnalyticsFromCloud(): Promise<AdminVisitorSnapshot> {
  checkAdminReadQuota();
  const queries = visitorAnalyticsQueries();
  try {
    const [events, presences] = await Promise.all([
      getDocsFromServer(queries.events),
      getDocsFromServer(queries.presence),
    ]);
    return {
      events: sliceTelemetry(events.docs.map(row => parseVisitorEventSnapshot(row.data(), row.id)), ADMIN_VISITOR_EVENT_LIMIT),
      presences: sliceTelemetry(presences.docs.map(row => parseVisitorPresenceSnapshot(row.data(), row.id)), ADMIN_VISITOR_PRESENCE_LIMIT),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'visitor_events');
    throw error;
  }
}

export function subscribeVisitorAnalyticsForAdmin(
  onUpdate: (snapshot: AdminVisitorSnapshot) => void,
  onError: (error: unknown) => void,
): Unsubscribe {
  try {
    checkAdminReadQuota();
  } catch (error) {
    onError(error);
    return () => {};
  }

  const queries = visitorAnalyticsQueries();
  let events: AdminVisitorSnapshot['events'] | undefined;
  let presences: AdminVisitorSnapshot['presences'] | undefined;
  let failed = false;

  const publish = () => {
    if (!failed && events && presences) onUpdate({ events, presences });
  };
  const handleError = (error: unknown, path: string) => {
    failed = true;
    handleFirestoreError(error, OperationType.LIST, path);
    onError(error);
  };

  const unsubEvents = onSnapshot(queries.events, { includeMetadataChanges: true }, snap => {
    if (snap.metadata.fromCache) {
      events = undefined;
      onError(new Error('Firestore is offline'));
      return;
    }
    events = sliceTelemetry(snap.docs.map(row => parseVisitorEventSnapshot(row.data(), row.id)), ADMIN_VISITOR_EVENT_LIMIT);
    publish();
  }, error => handleError(error, 'visitor_events'));

  const unsubPresence = onSnapshot(queries.presence, { includeMetadataChanges: true }, snap => {
    if (snap.metadata.fromCache) {
      presences = undefined;
      onError(new Error('Firestore is offline'));
      return;
    }
    presences = sliceTelemetry(snap.docs.map(row => parseVisitorPresenceSnapshot(row.data(), row.id)), ADMIN_VISITOR_PRESENCE_LIMIT);
    publish();
  }, error => handleError(error, 'visitor_presence'));

  return () => {
    unsubEvents();
    unsubPresence();
  };
}

export async function clearVisitorTelemetryByAdmin(
  eventIds: string[],
  presenceIds: string[]
): Promise<number> {
  checkAdminReadQuota();
  const targets: { col: 'visitor_events' | 'visitor_presence'; id: string }[] = [
    ...eventIds.map((id) => ({ col: 'visitor_events' as const, id })),
    ...presenceIds.map((id) => ({ col: 'visitor_presence' as const, id })),
  ];

  let deleted = 0;
  try {
    for (let i = 0; i < targets.length; i += 400) {
      const chunk = targets.slice(i, i + 400);
      const batch = writeBatch(db);
      for (const item of chunk) {
        batch.delete(doc(db, item.col, item.id));
      }
      await batch.commit();
      deleted += chunk.length;
    }
    return deleted;
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, 'visitor_events');
    throw error;
  }
}

export function subscribeAllUsersForAdmin(
  onUpdate: (users: User[]) => void,
  onError: (error: unknown) => void
): Unsubscribe {
  try {
    checkAdminReadQuota();
  } catch (error) {
    onError(error);
    return () => {};
  }
  const path = 'users';
  return onSnapshot(
    collection(db, path),
    { includeMetadataChanges: true },
    (snap) => {
      if (snap.metadata.fromCache) {
        onError(new Error('Firestore is offline'));
        return;
      }
      if (snap.metadata.hasPendingWrites) return;
      const usersList: User[] = [];
      snap.forEach((docSnap) => {
        const data = docSnap.data() as Partial<User>;
        usersList.push({
          id: docSnap.id,
          name: data.name || 'Kursant Google',
          email: data.email || '',
          role: data.role === 'admin' ? 'admin' : 'student',
          status: data.status || 'active',
          antiBotVerified: data.antiBotVerified === true,
          antiBotScore: data.antiBotScore,
          banReason: data.banReason,
          avatar: data.avatar,
          xp: typeof data.xp === 'number' ? data.xp : 0,
          level: typeof data.level === 'number' ? data.level : 1,
          streakDays: typeof data.streakDays === 'number' ? data.streakDays : 0,
          lastActiveDate: data.lastActiveDate || '',
          weeklyGoalMinutes: typeof data.weeklyGoalMinutes === 'number' ? data.weeklyGoalMinutes : 180,
          weeklySpentMinutes: typeof data.weeklySpentMinutes === 'number' ? data.weeklySpentMinutes : 0,
          completedLessons: Array.isArray(data.completedLessons) ? data.completedLessons : [],
          lessonCompletedAt: data.lessonCompletedAt,
          completedProjects: Array.isArray(data.completedProjects) ? data.completedProjects : [],
          unlockedBadges: Array.isArray(data.unlockedBadges) ? data.unlockedBadges : [],
          claimedRewards: Array.isArray(data.claimedRewards) ? data.claimedRewards : [],
          quizScores: data.quizScores || {},
          savedCode: data.savedCode || {},
          githubIntegration: data.githubIntegration,
          lives: typeof data.lives === 'number' ? data.lives : 5,
          maxLives: typeof data.maxLives === 'number' ? data.maxLives : 5,
          isPro: Boolean(data.isPro),
          proPlan: data.proPlan ?? null,
          streakFreezes: typeof data.streakFreezes === 'number' ? data.streakFreezes : 0,
          bio: data.bio || '',
          createdAt: data.createdAt || '',
        });
      });
      onUpdate(usersList);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
      onError(error);
    }
  );
}

export type GoogleSignInResult =
  | { status: 'signed-in'; user: FirebaseUser }
  | { status: 'redirecting' };

const GOOGLE_REDIRECT_PENDING_KEY = 'fsda_google_redirect_pending_ts_v1';
const GOOGLE_REDIRECT_PENDING_TTL_MS = 3 * 60 * 1000;

export function markGoogleRedirectPending(): void {
  if (typeof window === 'undefined') return;
  const now = String(Date.now());
  try {
    window.sessionStorage.setItem(GOOGLE_REDIRECT_PENDING_KEY, now);
  } catch {
    // ignore storage quota/privacy errors
  }
  try {
    window.localStorage.setItem(GOOGLE_REDIRECT_PENDING_KEY, now);
  } catch {
    // ignore storage quota/privacy errors
  }
}

export function isGoogleRedirectPending(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const raw =
      window.sessionStorage.getItem(GOOGLE_REDIRECT_PENDING_KEY) ||
      window.localStorage.getItem(GOOGLE_REDIRECT_PENDING_KEY);
    if (!raw) return false;
    const ts = Number(raw);
    if (!Number.isFinite(ts)) return false;
    return Date.now() - ts >= 0 && Date.now() - ts <= GOOGLE_REDIRECT_PENDING_TTL_MS;
  } catch {
    return false;
  }
}

export function clearGoogleRedirectPending(): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.removeItem(GOOGLE_REDIRECT_PENDING_KEY);
  } catch {
    // ignore
  }
  try {
    window.localStorage.removeItem(GOOGLE_REDIRECT_PENDING_KEY);
  } catch {
    // ignore
  }
}

export function buildVerifiedFallbackUser(fbUser: FirebaseUser): User {
  const email = (fbUser.email || '').trim().toLowerCase();
  const isAdminEmail = Boolean(fbUser.emailVerified) && email === 'zordonzordon1@gmail.com';
  const displayName = fbUser.displayName || (email ? email.split('@')[0] : 'Kursant');
  const today = new Date().toISOString().split('T')[0];
  return {
    id: fbUser.uid,
    name: displayName,
    email: fbUser.email || 'user@gmail.com',
    role: isAdminEmail ? 'admin' : 'student',
    status: 'active',
    antiBotVerified: true,
    antiBotScore: 100,
    avatar:
      fbUser.photoURL ||
      `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(displayName || fbUser.uid)}`,
    xp: 0,
    level: 1,
    streakDays: 1,
    lastActiveDate: today,
    weeklyGoalMinutes: 180,
    weeklySpentMinutes: 0,
    completedLessons: [],
    completedProjects: [],
    quizScores: {},
    unlockedBadges: [],
    claimedRewards: [],
    savedCode: {},
    lives: 5,
    maxLives: 5,
    isPro: isAdminEmail,
    proPlan: isAdminEmail ? 'lifetime' : undefined,
    streakFreezes: 1,
    bio: 'Zalogowano przez Google Firebase Auth.',
    createdAt: today,
  };
}

export async function signInWithGoogleFirebase(): Promise<GoogleSignInResult> {
  const iosMode = getIOSGoogleSignInMode();
  if (iosMode === 'safari') throw { code: 'auth/fsda-open-safari' };
  if (iosMode === 'native') {
    const idToken = await requestNativeGoogleIdToken();
    const result = await signInWithCredential(auth, GoogleAuthProvider.credential(idToken));
    clearGoogleRedirectPending();
    return { status: 'signed-in', user: result.user };
  }

  const win = typeof window !== 'undefined'
    ? (window as unknown as { ReactNativeWebView?: unknown; __FSDA_MOBILE_APP__?: boolean })
    : undefined;
  const hasReactNativeWebView = Boolean(
    win && (typeof win.ReactNativeWebView !== 'undefined' || win.__FSDA_MOBILE_APP__ === true)
  );

  const preferRedirect = shouldPreferGoogleRedirectAuth({
    isInstalledMobileApp: detectInstalledMobileAppRuntime(),
    userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : '',
    hasReactNativeWebView,
  });

  if (preferRedirect) {
    markGoogleRedirectPending();
    await signInWithRedirect(auth, googleProvider);
    return { status: 'redirecting' };
  }

  try {
    // Invoke signInWithPopup synchronously inside the user's click gesture (no prior await)
    const result = await signInWithPopup(auth, googleProvider);
    clearGoogleRedirectPending();
    return { status: 'signed-in', user: result.user };
  } catch (err) {
    if (shouldFallbackPopupErrorToRedirect(err)) {
      markGoogleRedirectPending();
      await signInWithRedirect(auth, googleProvider);
      return { status: 'redirecting' };
    }
    throw err;
  }
}

export async function signInWithAppleFirebase(): Promise<GoogleSignInResult> {
  const win = typeof window !== 'undefined'
    ? (window as unknown as { ReactNativeWebView?: unknown; __FSDA_MOBILE_APP__?: boolean })
    : undefined;
  const hasReactNativeWebView = Boolean(
    win && (typeof win.ReactNativeWebView !== 'undefined' || win.__FSDA_MOBILE_APP__ === true)
  );

  const preferRedirect = shouldPreferGoogleRedirectAuth({
    isInstalledMobileApp: detectInstalledMobileAppRuntime(),
    userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : '',
    hasReactNativeWebView,
  });

  if (preferRedirect) {
    markGoogleRedirectPending();
    await signInWithRedirect(auth, appleProvider);
    return { status: 'redirecting' };
  }

  try {
    // Invoke signInWithPopup synchronously inside the user's click gesture (no prior await)
    const result = await signInWithPopup(auth, appleProvider);
    clearGoogleRedirectPending();
    return { status: 'signed-in', user: result.user };
  } catch (err) {
    if (shouldFallbackPopupErrorToRedirect(err)) {
      markGoogleRedirectPending();
      await signInWithRedirect(auth, appleProvider);
      return { status: 'redirecting' };
    }
    throw err;
  }
}

export async function resolveGoogleRedirectSignIn(): Promise<FirebaseUser | null> {
  try {
    const { value: result } = await raceWithTimeout(
      getRedirectResult(auth),
      GOOGLE_REDIRECT_RESULT_TIMEOUT_MS,
      null
    );
    clearGoogleRedirectPending();
    return result?.user ?? null;
  } catch (err) {
    clearGoogleRedirectPending();
    throw err;
  }
}

export async function signUpWithEmailFirebase(
  email: string,
  password: string,
  displayName?: string
): Promise<FirebaseUser> {
  const result = await createUserWithEmailAndPassword(auth, email, password);
  if (displayName && displayName.trim()) {
    try {
      await updateProfile(result.user, { displayName: displayName.trim() });
    } catch {
      // ignore non-fatal displayName update error; Firestore keeps authoritative profile name
    }
  }
  return result.user;
}

export async function signInWithEmailFirebase(
  email: string,
  password: string
): Promise<FirebaseUser> {
  const result = await signInWithEmailAndPassword(auth, email, password);
  return result.user;
}

export async function sendPasswordResetFirebase(email: string): Promise<void> {
  await sendPasswordResetEmail(auth, email);
}

export async function updateFirebaseUserProfile(updates: {
  displayName?: string;
  newPassword?: string;
}): Promise<void> {
  const current = auth.currentUser;
  if (!current) return;
  if (updates.displayName && updates.displayName.trim() && updates.displayName.trim() !== current.displayName) {
    await updateProfile(current, { displayName: updates.displayName.trim() });
  }
  if (updates.newPassword && updates.newPassword.trim().length >= 6) {
    await updatePassword(current, updates.newPassword.trim());
  }
}

export async function signOutFromFirebase(): Promise<void> {
  if (auth.currentUser) {
    await firebaseSignOut(auth);
  }
}

export async function deleteCurrentFirebaseAccount(): Promise<{
  ok: boolean;
  requiresRecentLogin?: boolean;
  error?: unknown;
}> {
  const current = auth.currentUser;
  if (!current) {
    return { ok: true };
  }

  const uid = current.uid;

  try {
    // Delete the Firestore profile while the user still holds a valid Auth token
    try {
      await deleteDoc(doc(db, 'users', uid));
    } catch (docErr) {
      handleFirestoreError(docErr, OperationType.DELETE, `users/${uid}`);
      // Continue attempting Firebase Auth deletion unless permission failed on auth itself
    }

    await deleteFirebaseAuthUser(current);
    return { ok: true };
  } catch (error) {
    const code = (error as { code?: string })?.code || '';
    if (code === 'auth/requires-recent-login') {
      return { ok: false, requiresRecentLogin: true, error };
    }
    return { ok: false, error };
  }
}

export { onAuthStateChanged };
export type { FirebaseUser };

export type NativeAdmobRewardType = 'heart' | 'xp_bonus' | 'streak_freeze' | 'hint';

export async function beginAdmobHeart(
  rewardType: NativeAdmobRewardType = 'heart',
  lessonId?: string
): Promise<string> {
  const res = await invokeCloudCallable<
    { rewardType?: NativeAdmobRewardType; lessonId?: string },
    { token: string }
  >('beginAdmobHeart', { rewardType, ...(lessonId ? { lessonId } : {}) });

  if (res.status === 'rejected') {
    throw new Error('Reward unavailable or cooldown active.');
  }

  if (res.status === 'ok' && res.data?.token) {
    // Cloud Function SSV is active; Firestore will be updated authoritatively by verifyAdmobHeart
    return res.data.token;
  }

  throw new Error('Reward service unavailable.');
}

export function notifyNativeLessonCompleteInterstitial() {
  if (typeof window === 'undefined') return;
  const win = window as Window & {
    __FSDA_NATIVE_ADS__?: boolean;
    ReactNativeWebView?: { postMessage(message: string): void };
  };
  if (!win.__FSDA_NATIVE_ADS__ || !win.ReactNativeWebView) return;
  win.ReactNativeWebView.postMessage('fsda:interstitial:lesson-complete');
}



import type { BoardResponse, Period } from './utils/xpBoard';
export async function fetchXpBoard(uid: string, period: Period, visible?: boolean) {
  if (auth.currentUser?.uid !== uid) throw new Error('Session changed');
  const call = httpsCallable<{ period: Period; visible?: boolean }, BoardResponse>(
    cloudFunctions, 'getXpBoard', { timeout: 15000 });
  const response = await call(visible === undefined ? { period } : { period, visible });
  if (auth.currentUser?.uid !== uid) throw new Error('Session changed');
  return response.data;
}
