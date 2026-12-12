import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  validateEmailFormat,
  getPasswordStrength,
  authenticateUserCredentials,
  validateAndCreateUser,
  canSwitchToUser,
  canResetUserPassword,
  sanitizeImportedUser,
  createGuestUser,
  isGuestUser,
  checkProtectedRouteAccess,
  getRecommendedAuthorizedDomains,
  classifyGoogleAuthError,
  classifyAppleAuthError,
  classifyEmailAuthError,
  resolveFirebaseAuthDomain,
  shouldPreferGoogleRedirectAuth,
  shouldFallbackPopupErrorToRedirect,
} from './authValidation';
import { User } from '../types';

const MOCK_USERS: User[] = [
  {
    id: 'user-admin',
    name: 'Administrator (Zordon)',
    email: 'zordonzordon1@gmail.com',
    role: 'admin',
    status: 'active',
    antiBotVerified: true,
    xp: 9999,
    level: 10,
    streakDays: 45,
    lastActiveDate: '2026-10-20',
    weeklyGoalMinutes: 300,
    weeklySpentMinutes: 280,
    completedLessons: ['html-1'],
    completedProjects: [],
    quizScores: {},
    unlockedBadges: [],
    savedCode: {},
    lives: 5,
    maxLives: 5,
    isPro: true,
    streakFreezes: 5,
    createdAt: '2026-09-01',
  },
  {
    id: 'u-1',
    name: 'Anna Nowak',
    email: 'anna@akademia.pl',
    password: 'Secret123!',
    role: 'student',
    status: 'active',
    antiBotVerified: true,
    xp: 450,
    level: 2,
    streakDays: 5,
    lastActiveDate: '2026-10-20',
    weeklyGoalMinutes: 180,
    weeklySpentMinutes: 90,
    completedLessons: ['html-1'],
    completedProjects: [],
    quizScores: {},
    unlockedBadges: [],
    savedCode: {},
    lives: 5,
    maxLives: 5,
    isPro: false,
    streakFreezes: 1,
    createdAt: '2026-10-01',
  },
  {
    id: 'u-banned',
    name: 'Spam Bot',
    email: 'bot@spam.pl',
    password: 'botpassword',
    role: 'student',
    status: 'banned',
    banReason: 'Automatyczny skrypt spamujący.',
    antiBotVerified: false,
    xp: 0,
    level: 1,
    streakDays: 0,
    lastActiveDate: '2026-10-01',
    weeklyGoalMinutes: 180,
    weeklySpentMinutes: 0,
    completedLessons: [],
    completedProjects: [],
    quizScores: {},
    unlockedBadges: [],
    savedCode: {},
    lives: 0,
    maxLives: 5,
    isPro: false,
    streakFreezes: 0,
    createdAt: '2026-10-01',
  },
];

test('validateEmailFormat validates correct and incorrect email addresses', () => {
  assert.equal(validateEmailFormat('student@example.com'), true);
  assert.equal(validateEmailFormat('  zordonzordon1@gmail.com  '), true);
  assert.equal(validateEmailFormat('invalid-email'), false);
  assert.equal(validateEmailFormat('missing@domain'), false);
  assert.equal(validateEmailFormat(''), false);
});

test('getPasswordStrength scores weak, medium, and strong passwords', () => {
  assert.equal(getPasswordStrength('').score, 0);
  assert.equal(getPasswordStrength('abc').score, 1);
  assert.equal(getPasswordStrength('haslo123').score, 2);
  assert.equal(getPasswordStrength('SilneHaslo2026!').score, 3);
});

test('authenticateUserCredentials succeeds with valid student email and password', () => {
  const res = authenticateUserCredentials(MOCK_USERS, '  ANNA@akademia.pl ', 'Secret123!');
  assert.equal(res.success, true);
  assert.equal(res.user?.id, 'u-1');
  assert.equal(res.user?.role, 'student');
  assert.ok(res.user?.lastLoginAt);
});

test('authenticateUserCredentials blocks password login to administrator account', () => {
  const adminAttempt = authenticateUserCredentials(MOCK_USERS, 'zordonzordon1@gmail.com', 'admin123');
  assert.equal(adminAttempt.success, false);
  assert.ok(adminAttempt.error?.includes('Google Firebase Auth'));
});

test('authenticateUserCredentials rejects empty or wrong password', () => {
  const emptyPass = authenticateUserCredentials(MOCK_USERS, 'anna@akademia.pl', '');
  assert.equal(emptyPass.success, false);
  assert.ok(emptyPass.error?.includes('hasło'));

  const wrongPass = authenticateUserCredentials(MOCK_USERS, 'anna@akademia.pl', 'wrongpass');
  assert.equal(wrongPass.success, false);
  assert.ok(wrongPass.error?.includes('Nieprawidłowe hasło'));
});

test('authenticateUserCredentials blocks banned accounts with reason', () => {
  const banned = authenticateUserCredentials(MOCK_USERS, 'bot@spam.pl', 'botpassword');
  assert.equal(banned.success, false);
  assert.ok(banned.error?.includes('zablokowane'));
  assert.ok(banned.error?.includes('Automatyczny skrypt'));
});

test('validateAndCreateUser registers new verified student and blocks self-registration as admin', () => {
  const duplicate = validateAndCreateUser(MOCK_USERS, {
    name: 'Anna Druga',
    email: 'ANNA@akademia.pl',
    password: 'password123',
    role: 'student',
    antiBotPassed: true,
  });
  assert.equal(duplicate.success, false);
  assert.ok(duplicate.error?.includes('już istnieje'));

  const adminEscalation = validateAndCreateUser(MOCK_USERS, {
    name: 'Haker Admin',
    email: 'hacker@fullstack.pl',
    password: 'SafePassword99!',
    role: 'admin',
    antiBotPassed: true,
  });
  assert.equal(adminEscalation.success, false);
  assert.ok(adminEscalation.error?.includes('Administratora jest zablokowana'));

  const valid = validateAndCreateUser(MOCK_USERS, {
    name: 'Karol Kowalski',
    email: 'karol@fullstack.pl',
    password: 'SafePassword99!',
    role: 'student',
    antiBotPassed: true,
    antiBotScore: 100,
    bio: 'Pasjonat TypeScriptu',
  });
  assert.equal(valid.success, true);
  assert.equal(valid.user?.email, 'karol@fullstack.pl');
  assert.equal(valid.user?.role, 'student');
  assert.equal(valid.user?.status, 'active');
  assert.equal(valid.user?.antiBotVerified, true);
});

test('canSwitchToUser allows active student accounts and blocks switching to admin or banned accounts', () => {
  const guest = createGuestUser();
  assert.equal(canSwitchToUser(MOCK_USERS[1], guest, false).allowed, true);

  // Guest or student cannot switch to admin
  const adminSwitchAsGuest = canSwitchToUser(MOCK_USERS[0], guest, false);
  assert.equal(adminSwitchAsGuest.allowed, false);
  assert.ok(adminSwitchAsGuest.error?.includes('Google Firebase OAuth'));

  const adminSwitchAsStudent = canSwitchToUser(MOCK_USERS[0], MOCK_USERS[1], true);
  assert.equal(adminSwitchAsStudent.allowed, false);

  // Verified admin can stay on admin
  const adminSwitchAsAdmin = canSwitchToUser(MOCK_USERS[0], MOCK_USERS[0], true);
  assert.equal(adminSwitchAsAdmin.allowed, true);

  const blocked = canSwitchToUser(MOCK_USERS[2], guest, false);
  assert.equal(blocked.allowed, false);
  assert.ok(blocked.error?.includes('zablokowane'));
});

test('canResetUserPassword blocks public password reset for administrator account', () => {
  assert.equal(canResetUserPassword(MOCK_USERS[1]).allowed, true);
  const adminReset = canResetUserPassword(MOCK_USERS[0]);
  assert.equal(adminReset.allowed, false);
  assert.ok(adminReset.error?.includes('Administratora'));
});

test('sanitizeImportedUser strips admin privileges when imported by guest or student', () => {
  const guest = createGuestUser();
  const maliciousBackup: User = {
    ...MOCK_USERS[0],
    id: 'user-admin',
    email: 'zordonzordon1@gmail.com',
    role: 'admin',
  };
  const sanitized = sanitizeImportedUser(maliciousBackup, guest, false);
  assert.equal(sanitized.role, 'student');
  assert.notEqual(sanitized.id, 'user-admin');
  assert.notEqual(sanitized.email, 'zordonzordon1@gmail.com');
});

test('createGuestUser returns a clean unauthenticated guest profile', () => {
  const guest = createGuestUser();
  assert.equal(guest.id, 'user-guest');
  assert.equal(guest.role, 'student');
  assert.equal(guest.xp, 0);
});

test('isGuestUser identifies unauthenticated and guest users accurately', () => {
  const guest = createGuestUser();
  assert.equal(isGuestUser(guest, false), true);
  assert.equal(isGuestUser(guest, true), true);
  assert.equal(isGuestUser(MOCK_USERS[1], false), true);
  assert.equal(isGuestUser(MOCK_USERS[1], true), false);
  assert.equal(isGuestUser(null, true), true);
});

test('checkProtectedRouteAccess blocks guests from AdminPanelView and protected routes', () => {
  const guest = createGuestUser();
  const resUnauth = checkProtectedRouteAccess(guest, false, { requiredRole: 'admin', allowGuests: false });
  assert.equal(resUnauth.allowed, false);
  assert.equal(resUnauth.reason, 'guest_blocked');
  assert.ok(resUnauth.title?.includes('Zablokowany dla Gości'));

  // Even if guest spoofed role='admin', isGuestUser blocks them with guest_blocked
  const spoofedGuest: User = { ...guest, role: 'admin' };
  const resSpoofed = checkProtectedRouteAccess(spoofedGuest, true, { requiredRole: 'admin' });
  assert.equal(resSpoofed.allowed, false);
  assert.equal(resSpoofed.reason, 'guest_blocked');
});

test('checkProtectedRouteAccess blocks non-admin students from AdminPanelView and allows verified admin', () => {
  const student = MOCK_USERS[1];
  const studentAccess = checkProtectedRouteAccess(student, true, { requiredRole: 'admin', allowGuests: false });
  assert.equal(studentAccess.allowed, false);
  assert.equal(studentAccess.reason, 'insufficient_role');
  assert.ok(studentAccess.title?.includes('Administratora'));

  // Student is allowed when requiredRole is 'student' and allowGuests is false
  const studentRouteAccess = checkProtectedRouteAccess(student, true, { requiredRole: 'student', allowGuests: false });
  assert.equal(studentRouteAccess.allowed, true);

  // Banned user is blocked with account_inactive
  const bannedAccess = checkProtectedRouteAccess(MOCK_USERS[2], true, { requiredRole: 'student' });
  assert.equal(bannedAccess.allowed, false);
  assert.equal(bannedAccess.reason, 'account_inactive');

  // Verified admin is allowed into AdminPanelView
  const adminAccess = checkProtectedRouteAccess(MOCK_USERS[0], true, { requiredRole: 'admin', allowGuests: false });
  assert.equal(adminAccess.allowed, true);
});

test('getRecommendedAuthorizedDomains includes both apex and www variants cleanly', () => {
  assert.deepEqual(getRecommendedAuthorizedDomains('fsda.tech'), ['fsda.tech', 'www.fsda.tech']);
  assert.deepEqual(getRecommendedAuthorizedDomains('www.fsda.tech'), ['www.fsda.tech', 'fsda.tech']);
  assert.deepEqual(getRecommendedAuthorizedDomains('app.fsda.tech'), ['app.fsda.tech']);
  assert.deepEqual(getRecommendedAuthorizedDomains('localhost'), ['localhost']);
});

test('classifyGoogleAuthError classifies unauthorized-domain, popup-blocked, closed, and network errors', () => {
  const domainErrPl = classifyGoogleAuthError(
    { code: 'auth/unauthorized-domain', message: 'Firebase: Error (auth/unauthorized-domain).' },
    'fsda.tech',
    'pl'
  );
  assert.equal(domainErrPl.code, 'unauthorized-domain');
  assert.equal(domainErrPl.isDomainConfigIssue, true);
  assert.equal(domainErrPl.recommendEmailAuth, true);
  assert.deepEqual(domainErrPl.recommendedDomains, ['fsda.tech', 'www.fsda.tech']);
  assert.equal(domainErrPl.userMessage.includes('poniżej'), false);

  const domainErrEn = classifyGoogleAuthError(
    { code: 'auth/unauthorized-domain' },
    'fsda.tech',
    'en'
  );
  assert.equal(domainErrEn.code, 'unauthorized-domain');
  assert.ok(domainErrEn.userMessage.includes('fsda.tech'));

  const popupBlocked = classifyGoogleAuthError({ code: 'auth/popup-blocked' }, 'fsda.tech', 'pl');
  assert.equal(popupBlocked.code, 'popup-blocked');
  assert.equal(popupBlocked.isDomainConfigIssue, false);
  assert.equal(popupBlocked.recommendEmailAuth, true);

  const popupClosed = classifyGoogleAuthError({ code: 'auth/popup-closed-by-user' }, 'fsda.tech', 'pl');
  assert.equal(popupClosed.code, 'popup-closed');
  assert.equal(popupClosed.recommendEmailAuth, false);

  const netErr = classifyGoogleAuthError(new Error('auth/network-request-failed'), 'fsda.tech', 'en');
  assert.equal(netErr.code, 'network');
  assert.equal(netErr.recommendEmailAuth, true);

  const opNotAllowed = classifyGoogleAuthError({ code: 'auth/operation-not-allowed' }, 'fsda.tech', 'pl');
  assert.equal(opNotAllowed.code, 'operation-not-allowed');
  assert.equal(opNotAllowed.isProviderConfigIssue, true);

  const configNotFound = classifyGoogleAuthError({ code: 'auth/configuration-not-found' }, 'fsda.tech', 'pl');
  assert.equal(configNotFound.code, 'configuration-not-found');
  assert.equal(configNotFound.isProviderConfigIssue, true);
});

test('classifyEmailAuthError classifies provider config, credentials, weak password, and rate-limit errors', () => {
  const providerDisabled = classifyEmailAuthError({ code: 'auth/operation-not-allowed' }, 'fsda.tech', 'pl');
  assert.equal(providerDisabled.code, 'operation-not-allowed');
  assert.equal(providerDisabled.isProviderConfigIssue, true);
  assert.ok(providerDisabled.userMessage.includes('Email/Password'));

  const configNotFound = classifyEmailAuthError({ code: 'auth/configuration-not-found' }, 'fsda.tech', 'pl');
  assert.equal(configNotFound.code, 'configuration-not-found');
  assert.equal(configNotFound.isProviderConfigIssue, true);
  assert.ok(configNotFound.userMessage.includes('Get started'));

  const alreadyInUse = classifyEmailAuthError({ code: 'auth/email-already-in-use' }, 'fsda.tech', 'en');
  assert.equal(alreadyInUse.code, 'email-already-in-use');
  assert.equal(alreadyInUse.isProviderConfigIssue, false);

  const invalidCred = classifyEmailAuthError({ code: 'auth/invalid-credential' }, 'fsda.tech', 'pl');
  assert.equal(invalidCred.code, 'invalid-credential');

  const weakPass = classifyEmailAuthError({ code: 'auth/weak-password' }, 'fsda.tech', 'pl');
  assert.equal(weakPass.code, 'weak-password');

  const tooMany = classifyEmailAuthError({ code: 'auth/too-many-requests' }, 'fsda.tech', 'en');
  assert.equal(tooMany.code, 'too-many-requests');

  const domainErr = classifyEmailAuthError({ code: 'auth/unauthorized-domain' }, 'fsda.tech', 'pl');
  assert.equal(domainErr.code, 'unauthorized-domain');
  assert.equal(domainErr.isDomainConfigIssue, true);
  assert.ok(domainErr.userMessage.includes('fsda.tech'));
});

test('resolveFirebaseAuthDomain switches to same-origin proxy on https://fsda.tech and preserves default elsewhere', () => {
  assert.equal(
    resolveFirebaseAuthDomain({
      defaultAuthDomain: 'fsda-1d673.firebaseapp.com',
      hostname: 'fsda.tech',
      protocol: 'https:',
    }),
    'fsda.tech'
  );
  assert.equal(
    resolveFirebaseAuthDomain({
      defaultAuthDomain: 'fsda-1d673.firebaseapp.com',
      hostname: 'www.fsda.tech',
      protocol: 'https:',
    }),
    'www.fsda.tech'
  );
  assert.equal(
    resolveFirebaseAuthDomain({
      defaultAuthDomain: 'fsda-1d673.firebaseapp.com',
      hostname: 'localhost',
      protocol: 'http:',
    }),
    'fsda-1d673.firebaseapp.com'
  );
  assert.equal(
    resolveFirebaseAuthDomain({
      envAuthDomain: 'custom.auth.domain',
      defaultAuthDomain: 'fsda-1d673.firebaseapp.com',
      hostname: 'fsda.tech',
      protocol: 'https:',
    }),
    'custom.auth.domain'
  );
});

test('shouldPreferGoogleRedirectAuth and shouldFallbackPopupErrorToRedirect choose redirect for mobile TWA and blocked popups', () => {
  assert.equal(
    shouldPreferGoogleRedirectAuth({ isInstalledMobileApp: true, userAgent: 'Mozilla/5.0 Chrome/130' }),
    true
  );
  assert.equal(
    shouldPreferGoogleRedirectAuth({
      isInstalledMobileApp: false,
      userAgent: 'Mozilla/5.0 (Linux; Android 13; SM-A505FN; wv) AppleWebKit/537.36',
    }),
    true
  );
  assert.equal(
    shouldPreferGoogleRedirectAuth({
      isInstalledMobileApp: false,
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/131.0.0.0',
    }),
    false
  );

  assert.equal(shouldFallbackPopupErrorToRedirect({ code: 'auth/popup-blocked' }), true);
  assert.equal(
    shouldFallbackPopupErrorToRedirect({ code: 'auth/operation-not-supported-in-this-environment' }),
    true
  );
  assert.equal(shouldFallbackPopupErrorToRedirect({ code: 'auth/popup-closed-by-user' }), false);
});

test('classifyGoogleAuthError handles missing initial state and redirect_uri_mismatch', () => {
  const stateErr = classifyGoogleAuthError(
    new Error('Unable to process request due to missing initial state. storage-partitioned browser'),
    'fsda.tech',
    'pl'
  );
  assert.equal(stateErr.code, 'missing-initial-state');
  assert.equal(stateErr.recommendEmailAuth, true);

  const uriErr = classifyGoogleAuthError(
    new Error('Error 400: redirect_uri_mismatch'),
    'fsda.tech',
    'pl'
  );
  assert.equal(uriErr.code, 'redirect-uri-mismatch');
  assert.equal(uriErr.isDomainConfigIssue, true);
  assert.ok(uriErr.recommendedDomains.includes('https://fsda.tech/__/auth/handler'));
});

test('shouldPreferGoogleRedirectAuth respects ReactNativeWebView bridge, mobile Android/iOS UAs, and internal-error fallback', () => {
  assert.equal(
    shouldPreferGoogleRedirectAuth({
      isInstalledMobileApp: false,
      hasReactNativeWebView: true,
      userAgent:
        'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.6778.135 Mobile Safari/537.36',
    }),
    true
  );

  // Even without window.ReactNativeWebView (e.g. already-installed Expo APK or mobile Chrome/Safari),
  // mobile Android & iOS user agents MUST use redirect flow so WebView never hijacks a popup into a black screen
  assert.equal(
    shouldPreferGoogleRedirectAuth({
      isInstalledMobileApp: false,
      hasReactNativeWebView: false,
      userAgent:
        'Mozilla/5.0 (Linux; Android 15; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36',
    }),
    true
  );
  assert.equal(
    shouldPreferGoogleRedirectAuth({
      isInstalledMobileApp: false,
      hasReactNativeWebView: false,
      userAgent:
        'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1',
    }),
    true
  );

  // Desktop browsers continue to use popup flow
  assert.equal(
    shouldPreferGoogleRedirectAuth({
      isInstalledMobileApp: false,
      hasReactNativeWebView: false,
      userAgent:
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
    }),
    false
  );

  assert.equal(shouldFallbackPopupErrorToRedirect({ code: 'auth/internal-error' }), true);
});

test('Firebase auth proxy and static init.json are configured cleanly for fsda.tech', () => {
  const initJsonPath = path.resolve(process.cwd(), 'public/__/firebase/init.json');
  assert.ok(fs.existsSync(initJsonPath), 'public/__/firebase/init.json must exist');
  const initConfig = JSON.parse(fs.readFileSync(initJsonPath, 'utf8'));
  assert.equal(initConfig.projectId, 'fsda-1d673');
  assert.equal(initConfig.authDomain, 'fsda.tech');
  assert.ok(typeof initConfig.apiKey === 'string' && initConfig.apiKey.length > 10);

  const vercelJsonPath = path.resolve(process.cwd(), 'vercel.json');
  const vercelConfig = JSON.parse(fs.readFileSync(vercelJsonPath, 'utf8'));
  const rewrites: Array<{ source: string; destination: string }> = vercelConfig.rewrites || [];
  assert.ok(
    rewrites.some(
      (r) =>
        r.source === '/__/auth/:path*' &&
        r.destination === 'https://fsda-1d673.firebaseapp.com/__/auth/:path*'
    ),
    'vercel.json must proxy /__/auth/:path* to fsda-1d673.firebaseapp.com'
  );
  assert.equal(
    rewrites.some((r) => r.source === '/__/firebase/init.json'),
    false,
    'vercel.json must not rewrite /__/firebase/init.json to missing Firebase Hosting'
  );

  const headers: Array<{ source: string; headers: Array<{ key: string; value: string }> }> =
    vercelConfig.headers || [];
  const initHeaderRule = headers.find((h) => h.source === '/__/firebase/init.json');
  assert.ok(initHeaderRule, 'vercel.json must set explicit headers for /__/firebase/init.json');
  assert.ok(
    initHeaderRule.headers.some(
      (h) => h.key.toLowerCase() === 'content-type' && h.value.includes('application/json')
    )
  );
});

test('expo-mobile-app/App.tsx keeps all Google OAuth domains inside WebView with clean mobile User-Agent and bridge', () => {
  const expoAppPath = path.resolve(process.cwd(), 'expo-mobile-app/App.tsx');
  const expoAppSource = fs.readFileSync(expoAppPath, 'utf8');

  assert.ok(expoAppSource.includes("'google.pl'"), 'Expo WebView must allow regional google.pl OAuth hops');
  assert.ok(
    expoAppSource.includes("'accounts.youtube.com'"),
    'Expo WebView must allow accounts.youtube.com session sync hops'
  );
  assert.ok(
    expoAppSource.includes('setSupportMultipleWindows={false}'),
    'Expo WebView must keep OAuth redirects in the same WebView window'
  );
  assert.ok(
    expoAppSource.includes('onMessage={'),
    'Expo WebView must pass onMessage so Android injects window.ReactNativeWebView'
  );
  assert.ok(
    expoAppSource.includes('__FSDA_MOBILE_APP__'),
    'Expo WebView must inject __FSDA_MOBILE_APP__ before content loads'
  );
  assert.ok(
    expoAppSource.includes("navState.url === 'about:blank'"),
    'Expo WebView must recover automatically if an auth page closes to about:blank'
  );
  assert.ok(
    expoAppSource.includes("request.url.startsWith('intent://')"),
    'Expo WebView must block Android intent:// OAuth handoff into external Chrome'
  );
  assert.ok(
    expoAppSource.includes('isGoogleOrAuthHost'),
    'Expo WebView must allow all regional Google country TLDs inside WebView'
  );
  assert.equal(
    expoAppSource.includes('FullStackAcademyExpo/'),
    false,
    'Expo WebView must not append custom app token to User-Agent (avoids Google disallowed_useragent)'
  );
  assert.ok(
    expoAppSource.includes("'appleid.apple.com'") && expoAppSource.includes("'apple.com'"),
    'Expo WebView must allow appleid.apple.com and apple.com OAuth hops inside WebView'
  );
});

test('Sign in with Apple (OAuthProvider apple.com) is configured in firebase.ts, ProtectedRoute, AuthModal, and classifyAppleAuthError', () => {
  const firebaseSource = fs.readFileSync(path.resolve(process.cwd(), 'src/firebase.ts'), 'utf8');
  assert.ok(
    firebaseSource.includes("new OAuthProvider('apple.com')"),
    'src/firebase.ts must configure OAuthProvider("apple.com")'
  );
  assert.ok(
    firebaseSource.includes('export async function signInWithAppleFirebase'),
    'src/firebase.ts must export signInWithAppleFirebase'
  );

  const protectedRouteSource = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/ProtectedRoute.tsx'),
    'utf8'
  );
  assert.ok(
    protectedRouteSource.includes('data-testid="protected-route-apple-login"'),
    'ProtectedRoute.tsx must render Sign in with Apple button'
  );
  assert.ok(
    protectedRouteSource.includes('Sign in with Apple') &&
      protectedRouteSource.includes('Zaloguj przez Apple'),
    'ProtectedRoute.tsx must localize Sign in with Apple button in English and Polish'
  );

  const authModalSource = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/AuthModal.tsx'),
    'utf8'
  );
  assert.ok(
    authModalSource.includes('data-testid="auth-modal-apple-login"'),
    'AuthModal.tsx must render Sign in with Apple button'
  );

  const notAllowedPl = classifyAppleAuthError({ code: 'auth/operation-not-allowed' }, 'fsda.tech', 'pl');
  assert.equal(notAllowedPl.code, 'operation-not-allowed');
  assert.equal(notAllowedPl.isProviderConfigIssue, true);
  assert.ok(notAllowedPl.userTitle.includes('Apple'));

  const notAllowedEn = classifyAppleAuthError({ code: 'auth/operation-not-allowed' }, 'fsda.tech', 'en');
  assert.equal(notAllowedEn.code, 'operation-not-allowed');
  assert.ok(notAllowedEn.userTitle.includes('Apple Sign-In'));

  const redirectMismatch = classifyAppleAuthError({ message: 'invalid_client' }, 'fsda.tech', 'en');
  assert.equal(redirectMismatch.code, 'redirect-uri-mismatch');
  assert.ok(redirectMismatch.recommendedDomains.includes('https://fsda.tech/__/auth/handler'));
});

test('Nickname editing is available on DashboardView and AuthModal and persists via owner-editable Firestore fields', () => {
  const dashboardSource = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/DashboardView.tsx'),
    'utf8'
  );
  assert.ok(
    dashboardSource.includes('data-testid="dashboard-edit-nickname-btn"'),
    'DashboardView.tsx must provide an inline button to change nickname'
  );
  assert.ok(
    dashboardSource.includes('data-testid="dashboard-nickname-input"') &&
      dashboardSource.includes('data-testid="dashboard-save-nickname-btn"'),
    'DashboardView.tsx must render inline nickname input and save button'
  );
  assert.ok(
    dashboardSource.includes('isDefaultStudentNickname'),
    'DashboardView.tsx must detect default Apple/OAuth nicknames like Kursant Akademii'
  );

  const authModalSource = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/AuthModal.tsx'),
    'utf8'
  );
  assert.ok(
    authModalSource.includes('data-testid="profile-nickname-input"'),
    'AuthModal.tsx must expose profile nickname input'
  );

  const firebaseSource = fs.readFileSync(path.resolve(process.cwd(), 'src/firebase.ts'), 'utf8');
  const update = firebaseSource.slice(
    firebaseSource.indexOf('if (exists) {', firebaseSource.indexOf('export async function saveUserProfileToCloud')),
    firebaseSource.indexOf('const email = (user.email', firebaseSource.indexOf('export async function saveUserProfileToCloud'))
  );
  assert.match(update, /await setDoc\(profileRef, profileOnlyPayload, \{ merge: true \}\)/);
  assert.doesNotMatch(update, /progressPayload|serializeUserProgressForFirestore|user\.role/,
    'Profile autosave must preserve server-confirmed rewards for students and administrators');
});



