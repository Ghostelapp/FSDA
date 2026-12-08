import React from 'react';
import { useApp } from '../context/AppContext';
import { UserRole } from '../types';
import {
  AuthModalMode,
  GoogleAuthErrorClassification,
  checkProtectedRouteAccess,
  isGuestUser,
} from '../utils/authValidation';
import { activeFirebaseConfig } from '../firebase';
import { ShieldAlert, Lock, LogIn, ArrowLeft, UserCheck, UserPlus, AlertCircle, Check, Globe } from 'lucide-react';

export interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: UserRole;
  allowGuests?: boolean;
  onOpenAuthModal?: (preferredMode?: AuthModalMode) => void;
  fallbackTitle?: string;
  fallbackMessage?: string;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  requiredRole = 'admin',
  allowGuests = false,
  onOpenAuthModal,
  fallbackTitle,
  fallbackMessage,
}) => {
  const { currentUser, isAuthenticated, isSyncingCloud, loginWithGoogle, loginWithApple, setActiveTab, language, setLanguage } = useApp();
  const isEn = language === 'en';
  const [googleAuthIssue, setGoogleAuthIssue] = React.useState<GoogleAuthErrorClassification | null>(null);
  const [copiedHost, setCopiedHost] = React.useState<string | null>(null);

  const access = checkProtectedRouteAccess(currentUser, isAuthenticated, {
    requiredRole,
    allowGuests,
    language,
  });

  if (access.allowed) {
    return <>{children}</>;
  }

  const isGuest = isGuestUser(currentUser, isAuthenticated);
  const isStudentAuthGate = requiredRole === 'student' && access.reason === 'guest_blocked';

  const handleTriggerLogin = (preferredMode?: AuthModalMode) => {
    if (onOpenAuthModal) {
      onOpenAuthModal(preferredMode);
    } else {
      window.dispatchEvent(
        new CustomEvent('akademia:open-auth-modal', {
          detail: preferredMode ? { mode: preferredMode } : undefined,
        })
      );
    }
  };

  const handleGoogleLoginClick = async () => {
    setGoogleAuthIssue(null);
    const res = await loginWithGoogle();
    if (!res.success) {
      if (res.classification) {
        setGoogleAuthIssue(res.classification);
      } else if (res.error) {
        setGoogleAuthIssue({
          code: 'unknown',
          rawCode: 'auth/unknown',
          hostname: typeof window !== 'undefined' ? window.location.hostname : 'localhost',
          recommendedDomains: [],
          userTitle: isEn ? 'Google Sign-In unavailable' : 'Logowanie przez Google niedostępne',
          userMessage: res.error,
          toastMessage: res.error,
          recommendEmailAuth: true,
          isDomainConfigIssue: false,
        });
      }
    }
  };

  const handleAppleLoginClick = async () => {
    setGoogleAuthIssue(null);
    const res = await loginWithApple();
    if (!res.success) {
      if (res.classification) {
        setGoogleAuthIssue(res.classification);
      } else if (res.error) {
        setGoogleAuthIssue({
          code: 'unknown',
          rawCode: 'auth/unknown',
          hostname: typeof window !== 'undefined' ? window.location.hostname : 'localhost',
          recommendedDomains: [],
          userTitle: isEn ? 'Apple Sign-In unavailable' : 'Logowanie przez Apple niedostępne',
          userMessage: res.error,
          toastMessage: res.error,
          recommendEmailAuth: true,
          isDomainConfigIssue: false,
        });
      }
    }
  };

  return (
    <section
      data-testid="protected-route-guard"
      role="region"
      aria-label={isEn ? 'ProtectedRoute Access Guard' : 'Zabezpieczenie dostępu ProtectedRoute'}
      className="mx-auto max-w-2xl px-3 py-4 sm:px-4 sm:py-16"
    >
      <div className="rounded-2xl sm:rounded-3xl border border-slate-800 bg-slate-900/90 p-4 sm:p-8 shadow-2xl space-y-4 sm:space-y-6">
        {/* Icon & Security Header */}
        <div className="flex flex-col items-center text-center space-y-3 sm:space-y-4">
          <div
            className={`flex h-12 w-12 sm:h-16 sm:w-16 items-center justify-center rounded-2xl border ${
              isStudentAuthGate
                ? 'bg-indigo-500/15 border-indigo-500/30 text-indigo-400'
                : access.reason === 'guest_blocked'
                ? 'bg-amber-500/15 border-amber-500/30 text-amber-400'
                : 'bg-rose-500/15 border-rose-500/30 text-rose-400'
            }`}
          >
            {access.reason === 'guest_blocked' ? (
              <Lock className="h-6 w-6 sm:h-8 sm:w-8" />
            ) : (
              <ShieldAlert className="h-6 w-6 sm:h-8 sm:w-8" />
            )}
          </div>

          <div className="space-y-1.5 sm:space-y-2">
            <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-indigo-400">
              {isStudentAuthGate
                ? isEn
                  ? 'Student Area · Sign In Required'
                  : 'Strefa Kursanta · Wymagane Logowanie'
                : isEn
                ? 'Route Guard · ProtectedRoute'
                : 'Ochrona Trasy · ProtectedRoute'}
            </p>
            <h1 className="text-lg sm:text-3xl font-extrabold text-white tracking-tight">
              {fallbackTitle ||
                (isStudentAuthGate
                  ? isEn
                    ? 'Sign in to start learning'
                    : 'Zaloguj się, aby rozpocząć naukę'
                  : access.title)}
            </h1>
            <p className="text-xs sm:text-base text-slate-300 leading-relaxed max-w-xl">
              {fallbackMessage ||
                (isStudentAuthGate
                  ? isEn
                    ? 'Access to the 15 course modules, 96 interactive lessons, code editor, and projects is available to signed-in users. Sign in with Apple, Google, or create a free email account.'
                    : 'Dostęp do 15 modułów kursu, 96 interaktywnych lekcji, edytora kodu oraz projektów jest dostępny wyłącznie dla zalogowanych użytkowników. Zaloguj się przez Apple, Google lub utwórz darmowe konto e-mail.'
                  : access.message)}
            </p>
          </div>
        </div>

        {/* Clean Unboxed Diagnostic Metadata */}
        <div className="border-y border-slate-800/80 py-2.5 sm:py-3.5 px-2 sm:px-4 flex flex-col sm:flex-row sm:flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[11px] sm:text-xs text-slate-400 text-center">
          <span>
            {isEn ? 'Session status:' : 'Status sesji:'}{' '}
            <strong className={isGuest ? 'text-amber-300 font-semibold' : 'text-emerald-300 font-semibold'}>
              {isGuest
                ? isEn
                  ? 'Signed out (Account required)'
                  : 'Niezalogowany (Wymagane konto)'
                : isEn
                ? 'Signed-in user'
                : 'Zalogowany użytkownik'}
            </strong>
          </span>
          <span aria-hidden="true" className="hidden sm:inline">·</span>
          <span>
            {isEn ? 'Workspace access:' : 'Dostęp do nauki:'}{' '}
            <strong className="text-slate-200 font-semibold">
              {isEn ? 'Signed-in students only' : 'Tylko dla zalogowanych kursantów'}
            </strong>
          </span>
          {requiredRole === 'admin' && (
            <>
              <span aria-hidden="true" className="hidden sm:inline">·</span>
              <span>
                {isEn ? 'Required role:' : 'Wymagana rola:'}{' '}
                <strong className="text-rose-300 font-semibold">
                  {isEn ? 'Administrator' : 'Administrator'}
                </strong>
              </span>
            </>
          )}
        </div>

        {googleAuthIssue && (
          <div
            role="alert"
            className="rounded-2xl bg-amber-950/40 border border-amber-500/40 p-4 text-xs text-amber-100 space-y-3"
          >
            <div className="flex items-start gap-2.5">
              <AlertCircle className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-bold text-white">{googleAuthIssue.userTitle}</p>
                <p className="text-slate-200 leading-relaxed">{googleAuthIssue.userMessage}</p>
              </div>
            </div>

            {googleAuthIssue.recommendEmailAuth && access.reason === 'guest_blocked' && (
              <div className="flex flex-wrap items-center gap-2 pt-0.5">
                <button
                  type="button"
                  onClick={() => handleTriggerLogin('register')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors shadow-sm cursor-pointer"
                >
                  <UserPlus className="h-3.5 w-3.5" />
                  <span>{isEn ? 'Create free email account' : 'Załóż darmowe konto e-mail'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleTriggerLogin('login')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 text-xs font-semibold transition-colors cursor-pointer"
                >
                  <LogIn className="h-3.5 w-3.5" />
                  <span>{isEn ? 'Sign in with email' : 'Mam już konto — Zaloguj'}</span>
                </button>
              </div>
            )}

            {googleAuthIssue.isProviderConfigIssue && (
              <details
                open
                className="rounded-xl bg-slate-950/90 border border-slate-800 px-3 py-2.5 text-[11px] text-slate-300"
              >
                <summary className="cursor-pointer font-semibold text-amber-300 hover:text-white select-none">
                  {isEn
                    ? 'Site owner instructions: Enable Sign-in providers in Firebase Console'
                    : 'Instrukcja dla właściciela: włącz dostawców logowania w Firebase Console'}
                </summary>
                <div className="mt-2 space-y-1.5 pt-2 border-t border-slate-800/80">
                  <p>
                    {isEn ? 'Open' : 'Otwórz'}{' '}
                    <a
                      href={`https://console.firebase.google.com/project/${activeFirebaseConfig.projectId}/authentication/providers`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-indigo-400 hover:text-indigo-300 underline font-semibold"
                    >
                      Firebase Console ({activeFirebaseConfig.projectId}) → Authentication → Sign-in method
                    </a>{' '}
                    {isEn
                      ? 'and enable Apple, Google, and Email/Password providers.'
                      : 'i włącz dostawców Apple, Google oraz Email/Password.'}
                  </p>
                </div>
              </details>
            )}

            {googleAuthIssue.isDomainConfigIssue && (
              <details className="rounded-xl bg-slate-950/90 border border-slate-800 px-3 py-2.5 text-[11px] text-slate-300">
                <summary className="cursor-pointer font-semibold text-slate-300 hover:text-white select-none">
                  {isEn
                    ? 'Site owner instructions: Enable Google Sign-In in Firebase Console'
                    : 'Informacja dla administratora domeny (Firebase Console)'}
                </summary>
                <div className="mt-2.5 space-y-2 pt-2 border-t border-slate-800/80">
                  <p>
                    {isEn ? 'Firebase project ID:' : 'ID projektu Firebase:'}{' '}
                    <strong className="text-amber-300 font-mono">{activeFirebaseConfig.projectId}</strong>.{' '}
                    {isEn ? 'Open' : 'Otwórz'}{' '}
                    <a
                      href={`https://console.firebase.google.com/project/${activeFirebaseConfig.projectId}/authentication/settings`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-indigo-400 hover:text-indigo-300 underline font-semibold"
                    >
                      Firebase Console → Authentication → Settings → Authorized domains
                    </a>{' '}
                    {isEn ? 'and add:' : 'i dodaj poniższą domenę (Add domain):'}
                  </p>
                  <div className="space-y-1.5">
                    {googleAuthIssue.recommendedDomains.map((domainHost) => (
                      <div
                        key={domainHost}
                        className="flex items-center justify-between gap-2 rounded-lg bg-slate-900 border border-slate-700 px-2.5 py-1.5 font-mono text-emerald-300"
                      >
                        <span className="truncate">{domainHost}</span>
                        <button
                          type="button"
                          onClick={() => {
                            if (navigator.clipboard) {
                              void navigator.clipboard.writeText(domainHost);
                              setCopiedHost(domainHost);
                            }
                          }}
                          className="shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded bg-indigo-600 hover:bg-indigo-500 text-white font-sans font-semibold text-[10px] cursor-pointer"
                        >
                          {copiedHost === domainHost ? (
                            <>
                              <Check className="h-3 w-3" />
                              <span>{isEn ? 'Copied' : 'Skopiowano'}</span>
                            </>
                          ) : (
                            <span>{isEn ? 'Copy' : 'Kopiuj'}</span>
                          )}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </details>
            )}
          </div>
        )}

        {/* Visible Language Switcher (English / Polski) directly above Login Buttons */}
        <div
          data-testid="protected-route-language-bar"
          className="flex flex-col items-center justify-center gap-1.5 pt-1"
        >
          <div className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700/90 bg-slate-950/90 p-1 shadow-sm">
            <button
              type="button"
              data-testid="protected-route-lang-en"
              onClick={() => setLanguage('en')}
              aria-pressed={isEn}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                isEn
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-indigo-500/15 text-indigo-200 hover:bg-indigo-500/25 hover:text-white border border-indigo-500/30'
              }`}
            >
              <Globe className="h-3.5 w-3.5 shrink-0" />
              <span>English</span>
            </button>
            <button
              type="button"
              data-testid="protected-route-lang-pl"
              onClick={() => setLanguage('pl')}
              aria-pressed={!isEn}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                !isEn
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <span>Polski</span>
            </button>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row sm:flex-wrap items-center justify-center gap-2.5 pt-1">
          {access.reason === 'guest_blocked' ? (
            <>
              <button
                type="button"
                data-testid="protected-route-apple-login"
                onClick={() => void handleAppleLoginClick()}
                disabled={isSyncingCloud}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-black hover:bg-neutral-900 border border-slate-700 text-white text-xs sm:text-[13px] font-bold transition-colors shadow-lg cursor-pointer disabled:opacity-60 whitespace-nowrap"
              >
                <svg
                  className="h-4 w-4 shrink-0 fill-current"
                  viewBox="0 0 170 170"
                  aria-hidden="true"
                >
                  <path d="M150.37 130.25c-2.45 5.66-5.35 10.87-8.71 15.66-4.58 6.53-8.33 11.05-11.22 13.56-4.48 4.12-9.28 6.23-14.42 6.35-3.69 0-8.14-1.05-13.32-3.18-5.19-2.12-9.97-3.17-14.34-3.17-4.58 0-9.49 1.05-14.75 3.17-5.26 2.13-9.5 3.24-12.74 3.35-4.35.13-9.13-1.9-14.34-6.08-3.69-3.03-7.61-7.82-11.77-14.37-5.73-9.03-10.37-19.51-13.91-31.44-3.54-11.93-5.31-22.97-5.31-33.14 0-12.69 3.17-22.94 9.52-30.76 6.35-7.81 14.34-11.83 23.97-12.05 4.69 0 9.95 1.38 15.77 4.12 5.81 2.75 9.56 4.18 11.24 4.3 1.34 0 5.48-1.64 12.41-4.91 6.94-3.28 12.78-4.69 17.52-4.24 13.53 1.09 23.7 5.75 30.52 13.98-12.08 7.33-18.01 17.58-17.78 30.76.22 10.29 4.02 18.84 11.4 25.66 5.26 4.91 11.52 7.82 18.78 8.71-1.45 4.35-3.06 8.53-4.82 12.53zM119.22 31.01c0 8.04-2.94 15.53-8.81 22.46-7.08 8.27-15.65 13.05-24.99 12.3-.12-.97-.19-1.99-.19-3.07 0-7.72 3.25-15.98 9.03-22.69 2.89-3.35 6.56-6.13 11.02-8.35 4.46-2.21 8.68-3.44 12.67-3.68.18 1.05.27 2.06.27 3.03z" />
                </svg>
                <span>
                  {isSyncingCloud
                    ? isEn
                      ? 'Connecting...'
                      : 'Łączenie...'
                    : isEn
                    ? 'Sign in with Apple'
                    : 'Zaloguj przez Apple'}
                </span>
              </button>
              <button
                type="button"
                data-testid="protected-route-google-login"
                onClick={() => void handleGoogleLoginClick()}
                disabled={isSyncingCloud}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-slate-100 text-slate-900 text-xs sm:text-[13px] font-bold transition-colors shadow-lg cursor-pointer disabled:opacity-60 whitespace-nowrap"
              >
                <UserCheck className="h-4 w-4 text-indigo-600 shrink-0" />
                <span>
                  {isSyncingCloud
                    ? isEn
                      ? 'Connecting...'
                      : 'Łączenie...'
                    : isEn
                    ? 'Sign in with Google'
                    : 'Zaloguj przez Google'}
                </span>
              </button>
              <button
                type="button"
                onClick={() => handleTriggerLogin('register')}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs sm:text-[13px] font-bold transition-colors shadow-lg shadow-indigo-600/20 cursor-pointer whitespace-nowrap"
              >
                <UserPlus className="h-4 w-4 shrink-0" />
                <span>{isEn ? 'Create free account' : 'Załóż darmowe konto'}</span>
              </button>
              <button
                type="button"
                onClick={() => handleTriggerLogin('login')}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-700 bg-slate-800/80 hover:bg-slate-800 text-slate-100 text-xs sm:text-[13px] font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                <LogIn className="h-4 w-4 text-indigo-400 shrink-0" />
                <span>{isEn ? 'Sign in with email' : 'Logowanie e-mail'}</span>
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setActiveTab('dashboard')}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-colors shadow-lg shadow-indigo-600/20 cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>{isEn ? 'Back to Student Dashboard' : 'Powrót do Pulpitu Kursanta'}</span>
              </button>
              <button
                type="button"
                onClick={() => void handleGoogleLoginClick()}
                disabled={isSyncingCloud}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-slate-700 bg-slate-800/80 hover:bg-slate-800 text-slate-200 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60"
              >
                <UserCheck className="h-4 w-4 text-indigo-400" />
                <span>
                  {isSyncingCloud
                    ? isEn
                      ? 'Connecting to Google...'
                      : 'Łączenie z Google...'
                    : isEn
                    ? 'Administrator Auth (Google OAuth)'
                    : 'Autoryzacja Administratora (Google OAuth)'}
                </span>
              </button>
            </>
          )}
        </div>
      </div>
    </section>
  );
};

