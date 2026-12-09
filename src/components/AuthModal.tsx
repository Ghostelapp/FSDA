import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import {
  getLocalizedAntiBotChallengeById,
  getRandomAntiBotChallenge,
  verifyAntiBotSubmission,
  AntiBotChallenge,
} from '../utils/antiBot';
import {
  AuthModalMode,
  EmailAuthErrorClassification,
  GoogleAuthErrorClassification,
  getPasswordStrength,
  validateEmailFormat,
} from '../utils/authValidation';
import { activeFirebaseConfig } from '../firebase';
import { GithubSyncCard } from './GithubSyncCard';
import {
  X,
  Lock,
  Mail,
  User as UserIcon,
  ShieldCheck,
  ShieldAlert,
  Bot,
  CheckCircle2,
  ArrowRight,
  Eye,
  EyeOff,
  RefreshCw,
  KeyRound,
  LogOut,
  Settings,
  Save,
  Cloud,
  Trash2,
  AlertTriangle,
  Globe,
} from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode?: AuthModalMode;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, initialMode }) => {
  const {
    language,
    setLanguage,
    currentUser,
    isAuthenticated,
    isCloudConnected,
    isSyncingCloud,
    loginUser,
    loginWithGoogle,
    loginWithApple,
    syncNowToCloud,
    registerUser,
    updateCurrentUserProfile,
    resetUserPassword,
    logout,
    deleteOwnAccount,
  } = useApp();
  const isEn = language === 'en';

  const [mode, setMode] = useState<AuthModalMode>(() =>
    initialMode ?? (isAuthenticated ? 'profile' : 'login')
  );
  const wasOpenRef = React.useRef(false);

  // Form fields (Login / Register / Forgot)
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [bio, setBio] = useState('');

  // Profile Edit Fields
  const [profileName, setProfileName] = useState('');
  const [profileBio, setProfileBio] = useState('');
  const [profileNewPassword, setProfileNewPassword] = useState('');
  const [profileWeeklyGoal, setProfileWeeklyGoal] = useState(180);

  // Account Deletion Confirmation State
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isDeletingAccount, setIsDeletingAccount] = useState(false);

  // Anti-Bot Protection Fields
  const [challenge, setChallenge] = useState<AntiBotChallenge>(() => getRandomAntiBotChallenge(language));
  const [antiBotAnswer, setAntiBotAnswer] = useState('');
  const [honeypotValue, setHoneypotValue] = useState('');
  const [sliderProgress, setSliderProgress] = useState(0);
  const [formOpenTime, setFormOpenTime] = useState<number>(Date.now());
  const [isHumanConfirmed, setIsHumanConfirmed] = useState(false);

  // Status & Feedback
  const [isSubmittingAuth, setIsSubmittingAuth] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [googleAuthIssue, setGoogleAuthIssue] = useState<GoogleAuthErrorClassification | null>(null);
  const [emailAuthIssue, setEmailAuthIssue] = useState<EmailAuthErrorClassification | null>(null);
  const [successMessage, setSuccessMessage] = useState('');

  // Reset form timer when modal opens or mode changes
  useEffect(() => {
    if (isOpen && !wasOpenRef.current) {
      setMode(initialMode ?? (isAuthenticated ? 'profile' : 'login'));
    }
    wasOpenRef.current = isOpen;
  }, [isOpen, initialMode, isAuthenticated]);

  useEffect(() => {
    if (isOpen) {
      setFormOpenTime(Date.now());
      setChallenge(getRandomAntiBotChallenge(language));
      setAntiBotAnswer('');
      setSliderProgress(0);
      setIsHumanConfirmed(false);
      setIsSubmittingAuth(false);
      setShowDeleteConfirm(false);
      setIsDeletingAccount(false);
      setErrorMessage('');
      setGoogleAuthIssue(null);
      setEmailAuthIssue(null);
      setSuccessMessage('');
      setProfileName(currentUser.name);
      setProfileBio(currentUser.bio || '');
      setProfileNewPassword('');
      setProfileWeeklyGoal(currentUser.weeklyGoalMinutes || 180);
    }
  }, [isOpen, mode, currentUser.name, currentUser.bio, currentUser.weeklyGoalMinutes, language]);

  if (!isOpen) return null;

  const activeChallenge = getLocalizedAntiBotChallengeById(challenge.id, language) || challenge;
  const passwordStrength = getPasswordStrength(password, language);

  const handleRefreshChallenge = () => {
    setChallenge(getRandomAntiBotChallenge(language));
    setAntiBotAnswer('');
  };

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = Number(e.target.value);
    setSliderProgress(val);
    if (val >= 95) {
      setIsHumanConfirmed(true);
    } else {
      setIsHumanConfirmed(false);
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setGoogleAuthIssue(null);
    setEmailAuthIssue(null);
    setSuccessMessage('');

    if (!email.trim() || !password.trim()) {
      setErrorMessage(
        isEn
          ? 'Enter both your email address and password.'
          : 'Wprowadź adres e-mail oraz hasło dostępowe.'
      );
      return;
    }

    setIsSubmittingAuth(true);
    try {
      const res = await loginUser(email.trim(), password);
      if (res.success) {
        onClose();
      } else {
        if (res.classification) {
          setEmailAuthIssue(res.classification);
        }
        setErrorMessage(res.error || (isEn ? 'Sign-in error.' : 'Błąd logowania.'));
      }
    } finally {
      setIsSubmittingAuth(false);
    }
  };

  const handleGoogleLogin = async () => {
    setErrorMessage('');
    setGoogleAuthIssue(null);
    setEmailAuthIssue(null);
    setSuccessMessage('');
    const res = await loginWithGoogle();
    if (res.success) {
      if (!res.redirecting) {
        onClose();
      }
    } else {
      if (res.classification) {
        setGoogleAuthIssue(res.classification);
      }
      if (res.error) {
        setErrorMessage(res.error);
      }
    }
  };

  const handleAppleLogin = async () => {
    setErrorMessage('');
    setGoogleAuthIssue(null);
    setEmailAuthIssue(null);
    setSuccessMessage('');
    const res = await loginWithApple();
    if (res.success) {
      if (!res.redirecting) {
        onClose();
      }
    } else {
      if (res.classification) {
        setGoogleAuthIssue(res.classification);
      }
      if (res.error) {
        setErrorMessage(res.error);
      }
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setGoogleAuthIssue(null);
    setEmailAuthIssue(null);
    setSuccessMessage('');

    if (!name.trim() || !email.trim() || !password.trim()) {
      setErrorMessage(
        isEn ? 'Fill in all required form fields.' : 'Wypełnij wszystkie wymagane pola formularza.'
      );
      return;
    }

    if (name.trim().length < 2) {
      setErrorMessage(
        isEn
          ? 'Full name must be at least 2 characters long.'
          : 'Imię i nazwisko musi zawierać co najmniej 2 znaki.'
      );
      return;
    }

    if (!validateEmailFormat(email)) {
      setErrorMessage(
        isEn
          ? 'Enter a valid email address (e.g., name@domain.com).'
          : 'Podaj poprawny adres e-mail (np. imie@domena.pl).'
      );
      return;
    }

    if (password.length < 6) {
      setErrorMessage(
        isEn
          ? 'Password must be at least 6 characters long.'
          : 'Hasło musi mieć co najmniej 6 znaków.'
      );
      return;
    }

    // Run Anti-Bot heuristic check
    const timeSpentMs = Date.now() - formOpenTime;
    const botCheck = verifyAntiBotSubmission({
      challengeId: activeChallenge.id,
      userAnswer: antiBotAnswer,
      honeypotValue,
      sliderProgress,
      timeSpentMs,
      language,
    });

    if (!botCheck.isHuman) {
      setErrorMessage(
        isEn
          ? `Anti-Bot Protection: ${botCheck.reason || 'Human verification failed.'}`
          : `Ochrona Anty-Bot: ${botCheck.reason || 'Weryfikacja tożsamości nie powiodła się.'}`
      );
      return;
    }

    setIsSubmittingAuth(true);
    try {
      const res = await registerUser({
        name: name.trim(),
        email: email.trim(),
        password,
        role: 'student',
        antiBotPassed: botCheck.isHuman,
        antiBotScore: botCheck.score,
        bio: bio.trim(),
      });

      if (res.success) {
        onClose();
      } else {
        if (res.classification) {
          setEmailAuthIssue(res.classification);
        }
        setErrorMessage(
          res.error ||
            (isEn ? 'Could not register the user account.' : 'Nie udało się zarejestrować użytkownika.')
        );
      }
    } finally {
      setIsSubmittingAuth(false);
    }
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setGoogleAuthIssue(null);
    setEmailAuthIssue(null);
    setSuccessMessage('');

    if (!email.trim()) {
      setErrorMessage(
        isEn ? 'Enter the email address associated with your account.' : 'Podaj adres e-mail powiązany z kontem.'
      );
      return;
    }

    if (!validateEmailFormat(email)) {
      setErrorMessage(
        isEn ? 'Enter a valid email address format.' : 'Podaj poprawny format adresu e-mail.'
      );
      return;
    }

    setIsSubmittingAuth(true);
    try {
      const res = await resetUserPassword(email.trim());
      if (res.success) {
        setSuccessMessage(res.message);
      } else {
        if (res.classification) {
          setEmailAuthIssue(res.classification);
        }
        setErrorMessage(res.message);
      }
    } finally {
      setIsSubmittingAuth(false);
    }
  };

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setEmailAuthIssue(null);
    setSuccessMessage('');

    setIsSubmittingAuth(true);
    try {
      const res = await updateCurrentUserProfile({
        name: profileName,
        bio: profileBio,
        password: profileNewPassword.trim() ? profileNewPassword : undefined,
        weeklyGoalMinutes: profileWeeklyGoal,
      });

      if (res.success) {
        setSuccessMessage(res.message);
        setProfileNewPassword('');
      } else {
        if (res.classification) {
          setEmailAuthIssue(res.classification);
        }
        setErrorMessage(res.message);
      }
    } finally {
      setIsSubmittingAuth(false);
    }
  };

  const handleLogoutClick = () => {
    logout();
    setErrorMessage('');
    setSuccessMessage(
      isEn
        ? 'Signed out of your account. You can sign in to another account below.'
        : 'Wylogowano z konta. Możesz zalogować się na inne konto poniżej.'
    );
    setMode('login');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-modal-title"
        className={`w-full ${mode === 'profile' ? 'max-w-xl' : 'max-w-lg'} rounded-3xl border border-slate-800 bg-slate-900 shadow-2xl overflow-hidden flex flex-col max-h-[92vh]`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-4 sm:px-6 pt-4 sm:pt-6 pb-3 sm:pb-4 border-b border-slate-800 bg-slate-950/60 flex items-center justify-between">
          <div className="flex items-center gap-2.5 sm:gap-3">
            <div className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-xl bg-indigo-600/20 border border-indigo-500/30 text-indigo-400 shrink-0">
              <ShieldCheck className="h-4 w-4 sm:h-5 sm:w-5" />
            </div>
            <div>
              <h2 id="auth-modal-title" className="text-base sm:text-lg font-bold text-white leading-tight">
                {mode === 'login' && (isEn ? 'Sign In to the Academy' : 'Logowanie do Akademii')}
                {mode === 'register' &&
                  (isEn ? 'Register with Anti-Bot Shield' : 'Rejestracja z Ochroną Anty-Bot')}
                {mode === 'forgot' &&
                  (isEn ? 'Account Recovery & Password Reset' : 'Odzyskiwanie i Reset Hasła')}
                {mode === 'profile' &&
                  (isEn ? 'Account & Profile Settings' : 'Ustawienia Konta i Profilu')}
              </h2>
              <p className="text-[11px] sm:text-xs text-slate-400">
                {mode === 'login' &&
                  (isEn
                    ? 'Sign in with Apple, Google, or email via Firebase Auth & Cloud Firestore.'
                    : 'Zaloguj się przez Apple, Google lub e-mail w Firebase Auth & Cloud Firestore.')}
                {mode === 'register' &&
                  (isEn
                    ? 'Fill in your details and verify that you are human.'
                    : 'Wypełnij dane i potwierdź tożsamość człowieka.')}
                {mode === 'forgot' &&
                  (isEn
                    ? 'Receive a Firebase password reset link in your email inbox.'
                    : 'Otrzymaj oficjalny link resetujący hasło Firebase na swój adres e-mail.')}
                {mode === 'profile' &&
                  (isEn
                    ? 'Manage your profile details, password, and active session.'
                    : 'Zarządzaj swoimi danymi, hasłem i aktywną sesją.')}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isEn ? 'Close authentication dialog' : 'Zamknij okno autoryzacji'}
            className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Active Session Status Bar */}
        <div className="px-4 sm:px-6 py-2.5 border-b border-slate-800/80 bg-slate-950/90 flex items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <span
              className={`h-2 w-2 rounded-full shrink-0 ${
                isAuthenticated ? 'bg-emerald-400' : 'bg-amber-400'
              }`}
            />
            <span className="text-slate-400 truncate">
              {isEn ? 'Session:' : 'Sesja:'}{' '}
              <strong className="text-white font-semibold">
                {isAuthenticated
                  ? currentUser.name
                  : isEn
                  ? 'Guest (Not signed in)'
                  : 'Gość (Niezalogowany)'}
              </strong>
            </span>
            {isCloudConnected && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-[10px] font-bold shrink-0">
                <Cloud className="h-3 w-3" />
                {isSyncingCloud ? 'Sync...' : 'Firestore'}
              </span>
            )}
          </div>
          {isAuthenticated ? (
            <div className="flex items-center gap-1.5 shrink-0">
              {isCloudConnected && (
                <button
                  type="button"
                  onClick={() => void syncNowToCloud()}
                  disabled={isSyncingCloud}
                  title={
                    isEn
                      ? 'Force immediate progress sync to Cloud Firestore'
                      : 'Wymuś natychmiastowy zapis postępów do Cloud Firestore'
                  }
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/30 text-emerald-300 text-[11px] font-semibold transition-colors"
                >
                  <Cloud className="h-3 w-3" />
                  <span className="hidden sm:inline">
                    {isEn ? 'Save to Cloud' : 'Zapisz w Chmurze'}
                  </span>
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setMode('profile');
                  setErrorMessage('');
                  setSuccessMessage('');
                }}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors ${
                  mode === 'profile'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                }`}
              >
                <Settings className="h-3 w-3" />
                <span>{isEn ? 'Profile' : 'Profil'}</span>
              </button>
              <button
                type="button"
                onClick={handleLogoutClick}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-300 text-[11px] font-semibold transition-colors"
              >
                <LogOut className="h-3 w-3" />
                <span>{isEn ? 'Sign Out' : 'Wyloguj'}</span>
              </button>
            </div>
          ) : (
            <span className="text-[11px] text-amber-400 font-medium shrink-0">
              {isEn ? 'Guest Mode' : 'Tryb Gościa'}
            </span>
          )}
        </div>

        {/* Scrollable Container */}
        <div className="p-3.5 sm:p-6 overflow-y-auto space-y-4 sm:space-y-5 flex-1">
          {/* Visible Language Switcher (English / Polski) directly above Login Buttons */}
          {mode !== 'profile' && (
            <div
              data-testid="auth-modal-language-bar"
              className="flex items-center justify-between gap-2 rounded-2xl border border-slate-800 bg-slate-950/90 px-3 py-2"
            >
              <span className="text-[11px] font-semibold text-slate-300 flex items-center gap-1.5">
                <Globe className="h-3.5 w-3.5 text-indigo-400 shrink-0" />
                <span>{isEn ? 'Language / Język:' : 'Język / Language:'}</span>
              </span>
              <div className="inline-flex items-center gap-1.5">
                <button
                  type="button"
                  data-testid="auth-modal-lang-en"
                  onClick={() => setLanguage('en')}
                  aria-pressed={isEn}
                  className={`inline-flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    isEn
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'bg-indigo-500/15 text-indigo-200 hover:bg-indigo-500/25 hover:text-white border border-indigo-500/30'
                  }`}
                >
                  <span>English</span>
                </button>
                <button
                  type="button"
                  data-testid="auth-modal-lang-pl"
                  onClick={() => setLanguage('pl')}
                  aria-pressed={!isEn}
                  className={`inline-flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    !isEn
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <span>Polski</span>
                </button>
              </div>
            </div>
          )}

          {/* Mode Switcher Tabs */}
          <div className="flex rounded-2xl bg-slate-950 p-1 border border-slate-800 text-xs font-semibold">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setErrorMessage('');
              }}
              className={`flex-1 py-2 rounded-xl transition-all ${
                mode === 'login' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
              }`}
            >
              {isEn ? 'Sign In' : 'Logowanie'}
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setErrorMessage('');
              }}
              className={`flex-1 py-2 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
                mode === 'register' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Bot className="h-3.5 w-3.5 shrink-0" />
              <span className="hidden sm:inline">
                {isEn ? 'Register (Anti-Bot)' : 'Rejestracja (Anty-Bot)'}
              </span>
              <span className="sm:hidden">{isEn ? 'Register' : 'Rejestracja'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('forgot');
                setErrorMessage('');
              }}
              className={`py-2 px-3 rounded-xl transition-all ${
                mode === 'forgot' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
              }`}
            >
              {isEn ? 'Reset password' : 'Reset hasła'}
            </button>
          </div>

          {/* Firebase Cloud Apple & Google Sign-In Banner */}
          {mode !== 'profile' && (
            <div className="rounded-2xl border border-indigo-500/30 bg-indigo-950/25 p-3.5 space-y-3">
              <div className="space-y-0.5">
                <div className="flex items-center gap-1.5 text-xs font-bold text-white">
                  <Cloud className="h-4 w-4 text-cyan-400" />
                  <span>
                    {isEn
                      ? 'Firebase Auth & Cloud Firestore Sync'
                      : 'Chmura Firebase Auth & Cloud Firestore'}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400">
                  {isEn
                    ? 'Sign in with Apple ID, Google, or Email/Password to sync your XP, badges, hearts, and code in Cloud Firestore across iOS, Android, and Web.'
                    : 'Zaloguj się przez Apple ID, Google lub E-mail/Hasło, aby synchronizować XP, odznaki, serca i kod w Cloud Firestore na iOS, Androidzie i Web.'}
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  type="button"
                  data-testid="auth-modal-apple-login"
                  onClick={() => void handleAppleLogin()}
                  disabled={isSyncingCloud || isSubmittingAuth}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-black hover:bg-neutral-900 border border-slate-700 text-white text-xs font-bold shadow-md transition-all cursor-pointer disabled:opacity-60"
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
                  data-testid="auth-modal-google-login"
                  onClick={() => void handleGoogleLogin()}
                  disabled={isSyncingCloud || isSubmittingAuth}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-slate-100 text-slate-900 text-xs font-bold shadow-md transition-all cursor-pointer disabled:opacity-60"
                >
                  <Cloud className="h-4 w-4 text-indigo-600" />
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
              </div>
            </div>
          )}

          {/* Feedback Messages */}
          {(errorMessage || googleAuthIssue || emailAuthIssue) && (
            <div
              role="alert"
              className={`p-3.5 rounded-2xl text-xs space-y-2.5 animate-in slide-in-from-top-1 border ${
                googleAuthIssue?.isDomainConfigIssue ||
                googleAuthIssue?.isProviderConfigIssue ||
                emailAuthIssue?.isProviderConfigIssue ||
                emailAuthIssue?.isDomainConfigIssue
                  ? 'bg-amber-950/40 border-amber-500/40 text-amber-100'
                  : 'bg-rose-950/50 border-rose-500/40 text-rose-200'
              }`}
            >
              <div className="flex items-start gap-2.5">
                <ShieldAlert
                  className={`h-4 w-4 shrink-0 mt-0.5 ${
                    googleAuthIssue?.isDomainConfigIssue ||
                    googleAuthIssue?.isProviderConfigIssue ||
                    emailAuthIssue?.isProviderConfigIssue ||
                    emailAuthIssue?.isDomainConfigIssue
                      ? 'text-amber-400'
                      : 'text-rose-400'
                  }`}
                />
                <div className="flex-1 space-y-1 leading-relaxed">
                  {(googleAuthIssue || emailAuthIssue) && (
                    <p className="font-bold text-white">
                      {googleAuthIssue ? googleAuthIssue.userTitle : emailAuthIssue?.userTitle}
                    </p>
                  )}
                  <p>
                    {googleAuthIssue
                      ? googleAuthIssue.userMessage
                      : emailAuthIssue
                      ? emailAuthIssue.userMessage
                      : errorMessage}
                  </p>
                </div>
              </div>

              {googleAuthIssue?.recommendEmailAuth && mode !== 'register' && (
                <div className="flex items-center justify-between gap-2 pt-1 border-t border-white/10">
                  <span className="text-[11px] text-slate-300">
                    {isEn ? 'Create an instant email account instead:' : 'Załóż darmowe konto e-mail poniżej:'}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setMode('register');
                      setErrorMessage('');
                      setGoogleAuthIssue(null);
                      setEmailAuthIssue(null);
                    }}
                    className="shrink-0 px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold cursor-pointer"
                  >
                    {isEn ? 'Register free →' : 'Rejestracja e-mail →'}
                  </button>
                </div>
              )}

              {(emailAuthIssue?.isProviderConfigIssue || googleAuthIssue?.isProviderConfigIssue) && (
                <details
                  open
                  className="rounded-xl bg-slate-950/90 border border-slate-800 px-3 py-2 text-[11px] text-slate-300"
                >
                  <summary className="cursor-pointer font-semibold text-amber-300 hover:text-white select-none">
                    {isEn
                      ? 'Owner guide: Enable Sign-in providers in Firebase Console'
                      : 'Dla właściciela projektu: jak włączyć logowanie w Firebase Console'}
                  </summary>
                  <div className="mt-2 space-y-1.5 pt-2 border-t border-slate-800/80">
                    <ol className="list-decimal list-inside space-y-1 text-slate-300">
                      <li>
                        {isEn ? 'Open ' : 'Otwórz '}
                        <a
                          href={`https://console.firebase.google.com/project/${activeFirebaseConfig.projectId}/authentication/providers`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-indigo-400 hover:text-indigo-300 underline font-semibold"
                        >
                          Firebase Console ({activeFirebaseConfig.projectId}) → Authentication → Sign-in method
                        </a>
                      </li>
                      <li>
                        {isEn
                          ? 'Click "Email/Password", turn on Enable, and click Save.'
                          : 'Kliknij „Email/Password” (E-mail/Hasło), włącz przełącznik Enable i kliknij Save.'}
                      </li>
                      <li>
                        {isEn
                          ? 'Also verify "Google" and "Apple" providers are enabled.'
                          : 'Upewnij się też, że dostawcy „Google” oraz „Apple” są włączeni w Sign-in method.'}
                      </li>
                    </ol>
                  </div>
                </details>
              )}

              {googleAuthIssue?.isDomainConfigIssue && (
                <details className="rounded-xl bg-slate-950/90 border border-slate-800 px-3 py-2 text-[11px] text-slate-300">
                  <summary className="cursor-pointer font-semibold text-slate-300 hover:text-white select-none">
                    {isEn
                      ? 'Owner guide: Add this domain in Firebase Console'
                      : 'Dla właściciela domeny: jak odblokować Google OAuth'}
                  </summary>
                  <div className="mt-2 space-y-2 pt-2 border-t border-slate-800/80">
                    <ol className="list-decimal list-inside space-y-1 text-slate-300">
                      <li>
                        {isEn ? 'Open ' : 'Otwórz '}
                        <a
                          href={`https://console.firebase.google.com/project/${activeFirebaseConfig.projectId}/authentication/settings`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-indigo-400 hover:text-indigo-300 underline font-semibold"
                        >
                          Firebase Console ({activeFirebaseConfig.projectId}) → Authentication → Settings → Authorized domains
                        </a>
                      </li>
                      <li>
                        {isEn ? (
                          <>
                            Click <strong>Add domain</strong> and add these hostnames:
                          </>
                        ) : (
                          <>
                            Kliknij <strong>Add domain</strong> i dodaj poniższe domeny:
                          </>
                        )}
                      </li>
                    </ol>
                    <div className="space-y-1.5">
                      {googleAuthIssue.recommendedDomains.map((domainHost) => (
                        <div
                          key={domainHost}
                          className="flex items-center justify-between gap-2 rounded-lg bg-slate-900 border border-slate-700 px-2.5 py-1.5 font-mono text-[11px] text-emerald-300"
                        >
                          <span className="truncate">{domainHost}</span>
                          <button
                            type="button"
                            onClick={() => {
                              if (navigator.clipboard) {
                                void navigator.clipboard.writeText(domainHost);
                                setSuccessMessage(
                                  isEn ? `Copied domain: ${domainHost}` : `Skopiowano domenę: ${domainHost}`
                                );
                              }
                            }}
                            className="shrink-0 px-2 py-0.5 rounded bg-indigo-600 hover:bg-indigo-500 text-white font-sans font-semibold text-[10px] cursor-pointer"
                          >
                            {isEn ? 'Copy' : 'Kopiuj'}
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </details>
              )}
            </div>
          )}

          {successMessage && (
            <div className="p-3.5 rounded-2xl bg-emerald-950/50 border border-emerald-500/40 text-xs text-emerald-200 flex items-start gap-2.5 animate-in slide-in-from-top-1">
              <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
              <div className="flex-1 leading-relaxed">{successMessage}</div>
            </div>
          )}

          {/* LOGIN FORM */}
          {mode === 'login' && (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div className="space-y-1">
                <label htmlFor="login-email" className="text-xs font-semibold text-slate-300 block">
                  {isEn ? 'Email Address:' : 'Adres E-mail:'}
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
                  <input
                    id="login-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={isEn ? 'you@example.com' : 'twoj@email.pl'}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 pl-9 pr-3 py-2 text-xs text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label htmlFor="login-pass" className="text-xs font-semibold text-slate-300 block">
                    {isEn ? 'Password:' : 'Hasło dostępowe:'}
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setMode('forgot');
                      setErrorMessage('');
                    }}
                    className="text-[11px] text-indigo-400 hover:text-indigo-300"
                  >
                    {isEn ? 'Forgot password?' : 'Nie pamiętasz hasła?'}
                  </button>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
                  <input
                    id="login-pass"
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 pl-9 pr-10 py-2 text-xs text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-2.5 text-slate-500 hover:text-slate-300"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmittingAuth || isSyncingCloud}
                className="w-full rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white py-2.5 text-xs font-bold transition-all shadow-md shadow-indigo-900/40 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                <span>
                  {isSubmittingAuth
                    ? isEn
                      ? 'Signing in via Firebase...'
                      : 'Logowanie przez Firebase...'
                    : isEn
                    ? 'Sign In'
                    : 'Zaloguj się'}
                </span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>

              <p className="text-center text-xs text-slate-400 pt-1">
                {isEn ? "Don't have an account yet?" : 'Nie masz jeszcze konta?'}{' '}
                <button
                  type="button"
                  onClick={() => {
                    setMode('register');
                    setErrorMessage('');
                    setGoogleAuthIssue(null);
                  }}
                  className="font-semibold text-indigo-400 hover:text-indigo-300 underline underline-offset-2 cursor-pointer"
                >
                  {isEn ? 'Create a free account →' : 'Załóż darmowe konto →'}
                </button>
              </p>
            </form>
          )}

          {/* REGISTER FORM */}
          {mode === 'register' && (
            <form onSubmit={handleRegisterSubmit} className="space-y-4">
              {/* Invisible Honeypot Trap Field */}
              <div
                aria-hidden="true"
                className="sr-only pointer-events-none opacity-0 h-0 w-0 overflow-hidden"
              >
                <label htmlFor="bot_trap_field">Do not fill this</label>
                <input
                  id="bot_trap_field"
                  type="text"
                  tabIndex={-1}
                  value={honeypotValue}
                  onChange={(e) => setHoneypotValue(e.target.value)}
                  autoComplete="off"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label htmlFor="reg-name" className="text-xs font-semibold text-slate-300 block">
                    {isEn ? 'Full name:' : 'Imię i nazwisko:'}
                  </label>
                  <div className="relative">
                    <UserIcon className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
                    <input
                      id="reg-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder={isEn ? 'e.g. Alex Morgan' : 'np. Piotr Wiśniewski'}
                      className="w-full rounded-xl border border-slate-700 bg-slate-950 pl-9 pr-3 py-2 text-xs text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <span className="text-xs font-semibold text-slate-300 block">
                    {isEn ? 'Account type:' : 'Typ rejestrowanego konta:'}
                  </span>
                  <div className="w-full rounded-xl border border-slate-800 bg-slate-950/90 px-3 py-2 text-xs text-indigo-300 font-semibold flex items-center justify-between">
                    <span>{isEn ? 'Student Account' : 'Kursant (Student)'}</span>
                    <span className="text-[10px] text-slate-500 font-normal">Standard</span>
                  </div>
                </div>
              </div>

              <div className="space-y-1">
                <label htmlFor="reg-email" className="text-xs font-semibold text-slate-300 block">
                  {isEn ? 'Email Address:' : 'Adres E-mail:'}
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
                  <input
                    id="reg-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={isEn ? 'your.email@domain.com' : 'twoj.email@domena.pl'}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 pl-9 pr-3 py-2 text-xs text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label htmlFor="reg-pass" className="text-xs font-semibold text-slate-300 block">
                  {isEn ? 'Password:' : 'Hasło dostępowe:'}
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
                  <input
                    id="reg-pass"
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={isEn ? 'Minimum 6 characters' : 'Minimum 6 znaków'}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 pl-9 pr-10 py-2 text-xs text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-2.5 text-slate-500 hover:text-slate-300"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {password && (
                  <div className="pt-1 flex items-center gap-2">
                    <div className="flex-1 h-1.5 bg-slate-800 rounded-full overflow-hidden flex gap-1">
                      <div
                        className={`h-full flex-1 rounded-full ${
                          passwordStrength.score >= 1 ? passwordStrength.color : 'bg-slate-800'
                        }`}
                      />
                      <div
                        className={`h-full flex-1 rounded-full ${
                          passwordStrength.score >= 2 ? passwordStrength.color : 'bg-slate-800'
                        }`}
                      />
                      <div
                        className={`h-full flex-1 rounded-full ${
                          passwordStrength.score >= 3 ? passwordStrength.color : 'bg-slate-800'
                        }`}
                      />
                    </div>
                    <span className="text-[10px] text-slate-400 font-medium">
                      {passwordStrength.label}
                    </span>
                  </div>
                )}
              </div>

              <div className="space-y-1">
                <label htmlFor="reg-bio" className="text-xs font-semibold text-slate-300 block">
                  {isEn ? 'Short bio / Learning goal (optional):' : 'Krótki opis / Cel nauki (opcjonalnie):'}
                </label>
                <input
                  id="reg-bio"
                  type="text"
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder={
                    isEn
                      ? 'e.g. Becoming a Junior React & Node.js Developer'
                      : 'np. Chcę zostać Junior React & Node.js Developerem'
                  }
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              {/* ANTI-BOT VERIFICATION SECTION */}
              <div className="rounded-2xl border border-cyan-500/30 bg-cyan-950/20 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-cyan-300 uppercase tracking-wider">
                    <ShieldCheck className="h-4 w-4 text-cyan-400" />
                    <span>
                      {isEn ? 'Anti-Bot Verification (Human)' : 'Weryfikacja Anty-Botowa (Człowiek)'}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleRefreshChallenge}
                    title={isEn ? 'Change verification question' : 'Zmień pytanie weryfikacyjne'}
                    className="text-slate-400 hover:text-cyan-300 text-[11px] flex items-center gap-1"
                  >
                    <RefreshCw className="h-3 w-3" />
                    <span>{isEn ? 'Another question' : 'Inne pytanie'}</span>
                  </button>
                </div>

                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs space-y-1">
                  <div className="font-semibold text-slate-200">{activeChallenge.question}</div>
                  <div className="text-[10px] text-slate-500">
                    {isEn ? 'Hint:' : 'Wskazówka:'} {activeChallenge.hint}
                  </div>
                  <input
                    type="text"
                    required
                    value={antiBotAnswer}
                    onChange={(e) => setAntiBotAnswer(e.target.value)}
                    placeholder={isEn ? 'Your answer...' : 'Twoja odpowiedź...'}
                    className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white placeholder:text-slate-600 focus:outline-none focus:ring-1 focus:ring-cyan-400"
                  />
                </div>

                {/* Human Slider */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-slate-300">
                      {isHumanConfirmed
                        ? isEn
                          ? 'Human presence verified'
                          : 'Zweryfikowano obecność człowieka'
                        : isEn
                        ? 'Drag the slider to the right (min. 95%):'
                        : 'Przesuń suwak do prawej strony (min. 95%):'}
                    </span>
                    <span
                      className={`font-bold ${
                        isHumanConfirmed ? 'text-emerald-400' : 'text-slate-400'
                      }`}
                    >
                      {sliderProgress}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={sliderProgress}
                    onChange={handleSliderChange}
                    aria-label={isEn ? 'Human verification slider' : 'Suwak weryfikacji człowieka'}
                    className="w-full accent-cyan-500 cursor-pointer h-2 bg-slate-950 rounded-lg"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmittingAuth || isSyncingCloud}
                className="w-full rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white py-2.5 text-xs font-bold transition-all shadow-md shadow-indigo-900/40 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                <ShieldCheck className="h-4 w-4" />
                <span>
                  {isSubmittingAuth
                    ? isEn
                      ? 'Creating Firebase account...'
                      : 'Tworzenie konta Firebase...'
                    : isEn
                    ? 'Register Verified Account'
                    : 'Zarejestruj zweryfikowane konto'}
                </span>
              </button>

              <p className="text-center text-xs text-slate-400 pt-1">
                {isEn ? 'Already have an account?' : 'Masz już konto w akademii?'}{' '}
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setErrorMessage('');
                    setGoogleAuthIssue(null);
                  }}
                  className="font-semibold text-indigo-400 hover:text-indigo-300 underline underline-offset-2 cursor-pointer"
                >
                  {isEn ? 'Sign in instead →' : 'Zaloguj się →'}
                </button>
              </p>
            </form>
          )}

          {/* FORGOT / RESET PASSWORD FORM */}
          {mode === 'forgot' && (
            <form onSubmit={handleForgotSubmit} className="space-y-4">
              <div className="p-4 rounded-2xl bg-indigo-950/20 border border-indigo-500/20 text-xs text-slate-300 leading-relaxed">
                {isEn
                  ? 'Enter the email address linked to your account. Firebase Authentication will send a secure password-reset link directly to your inbox (check Spam/Promotions if needed).'
                  : 'Podaj adres e-mail powiązany z Twoim kontem. Firebase Authentication wyśle bezpieczny link do ustawienia nowego hasła na Twoją skrzynkę pocztową (sprawdź także folder Spam/Oferty).'}
              </div>

              <div className="space-y-1">
                <label htmlFor="forgot-email" className="text-xs font-semibold text-slate-300 block">
                  {isEn ? 'Account Email:' : 'Adres E-mail konta:'}
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
                  <input
                    id="forgot-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={isEn ? 'you@example.com' : 'twoj@email.pl'}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 pl-9 pr-3 py-2 text-xs text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmittingAuth || isSyncingCloud}
                className="w-full rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white py-2.5 text-xs font-bold transition-all shadow-md shadow-indigo-900/40 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                <KeyRound className="h-4 w-4" />
                <span>
                  {isSubmittingAuth
                    ? isEn
                      ? 'Sending reset link...'
                      : 'Wysyłanie linku resetującego...'
                    : isEn
                    ? 'Send Password Reset Email'
                    : 'Wyślij link resetujący hasło'}
                </span>
              </button>
            </form>
          )}

          {/* PROFILE SETTINGS FORM */}
          {mode === 'profile' && (
            <div className="space-y-4">
              <div className="p-3.5 rounded-2xl border border-slate-800 bg-slate-950/70 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={
                      currentUser.avatar ||
                      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=80'
                    }
                    alt={currentUser.name}
                    className="h-11 w-11 rounded-xl object-cover ring-2 ring-indigo-500/40 shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-bold text-white truncate">{currentUser.name}</p>
                      <button
                        type="button"
                        onClick={() => {
                          const el = document.getElementById('prof-name') as HTMLInputElement | null;
                          if (el) {
                            el.focus();
                            el.select();
                          }
                        }}
                        className="px-2 py-0.5 rounded-md bg-indigo-500/20 hover:bg-indigo-500/30 border border-indigo-500/30 text-[10px] font-semibold text-indigo-300 shrink-0 transition-colors"
                      >
                        {isEn ? 'Edit nickname' : 'Zmień nick'}
                      </button>
                    </div>
                    <p className="text-xs text-slate-400 truncate">{currentUser.email}</p>
                    <p className="text-[11px] text-indigo-400 mt-0.5">
                      {isEn ? 'Level' : 'Poziom'} {currentUser.level} • {currentUser.xp} XP •{' '}
                      {currentUser.role === 'admin'
                        ? isEn
                          ? 'Administrator'
                          : 'Administrator'
                        : isEn
                        ? 'Student'
                        : 'Kursant'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleLogoutClick}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-300 text-xs font-bold shrink-0 transition-colors"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>{isEn ? 'Sign Out' : 'Wyloguj się'}</span>
                </button>
              </div>

              {/* GitHub Synchronization Status Indicator & Controls */}
              <GithubSyncCard />

              <form onSubmit={handleProfileSave} className="space-y-4 pt-1 border-t border-slate-800/80">
                <div className="space-y-1">
                  <label htmlFor="prof-name" className="text-xs font-semibold text-slate-300 block">
                    {isEn
                      ? 'Your nickname / Full name (displayed in profile & certificate):'
                      : 'Twój nick / Imię i nazwisko (widoczne w profilu i na certyfikacie):'}
                  </label>
                  <input
                    id="prof-name"
                    data-testid="profile-nickname-input"
                    type="text"
                    required
                    maxLength={50}
                    placeholder={isEn ? 'Enter your nickname...' : 'Wpisz swój nick...'}
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div className="space-y-1">
                  <label htmlFor="prof-bio" className="text-xs font-semibold text-slate-300 block">
                    {isEn
                      ? 'Bio / Career specialization (shown in CV):'
                      : 'Bio / Specjalizacja zawodowa (widoczne w CV):'}
                  </label>
                  <textarea
                    id="prof-bio"
                    rows={2}
                    value={profileBio}
                    onChange={(e) => setProfileBio(e.target.value)}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label htmlFor="prof-goal" className="text-xs font-semibold text-slate-300 block">
                      {isEn ? 'Weekly study goal (minutes):' : 'Tygodniowy cel nauki (minuty):'}
                    </label>
                    <input
                      id="prof-goal"
                      type="number"
                      min={30}
                      max={1200}
                      step={15}
                      value={profileWeeklyGoal}
                      onChange={(e) => setProfileWeeklyGoal(Number(e.target.value))}
                      className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  <div className="space-y-1">
                    <label htmlFor="prof-pass" className="text-xs font-semibold text-slate-300 block">
                      {isEn ? 'Change password (optional):' : 'Zmień hasło (opcjonalnie):'}
                    </label>
                    <input
                      id="prof-pass"
                      type={showPassword ? 'text' : 'password'}
                      value={profileNewPassword}
                      onChange={(e) => setProfileNewPassword(e.target.value)}
                      placeholder={isEn ? 'Leave blank to keep current' : 'Pozostaw puste bez zmian'}
                      className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmittingAuth || isSyncingCloud}
                  className="w-full rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white py-2.5 text-xs font-bold transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  <Save className="h-4 w-4" />
                  <span>
                    {isSubmittingAuth
                      ? isEn
                        ? 'Saving to Firebase...'
                        : 'Zapisywanie w Firebase...'
                      : isEn
                      ? 'Save profile changes'
                      : 'Zapisz zmiany w profilu'}
                  </span>
                </button>
              </form>

              {/* Self-Service Account Deletion (Apple App Store Guideline 5.1.1(v) & GDPR) */}
              <div className="pt-3 border-t border-rose-500/25">
                <div className="rounded-xl border border-rose-500/30 bg-rose-950/20 p-3.5 space-y-2.5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h4 className="text-xs font-bold text-rose-300 flex items-center gap-1.5">
                        <Trash2 className="h-3.5 w-3.5 text-rose-400 shrink-0" />
                        <span>
                          {isEn
                            ? 'Delete Account & Personal Data'
                            : 'Usuwanie Konta i Danych Osobowych'}
                        </span>
                      </h4>
                      <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                        {isEn
                          ? 'Permanently delete your account, profile, and learning progress from Firebase Authentication, Cloud Firestore, and this device.'
                          : 'Trwale usuń swoje konto, profil oraz postępy w nauce z bazy Firebase Authentication, Cloud Firestore i tego urządzenia.'}
                      </p>
                    </div>
                  </div>

                  {currentUser.role === 'admin' ? (
                    <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-3 py-2 text-[11px] text-slate-400">
                      {isEn
                        ? 'The primary administrator account is protected from self-deletion. Log in with a standard student account to test or record account deletion.'
                        : 'Główne konto administratora jest chronione przed samousunięciem. Zaloguj się na standardowe konto kursanta, aby przetestować lub nagrać proces usuwania konta.'}
                    </div>
                  ) : !showDeleteConfirm ? (
                    <button
                      type="button"
                      data-testid="open-delete-account-confirm"
                      onClick={() => {
                        setErrorMessage('');
                        setShowDeleteConfirm(true);
                      }}
                      className="w-full py-2 px-3 rounded-xl bg-rose-600/20 hover:bg-rose-600/30 border border-rose-500/40 text-rose-200 text-xs font-bold transition-colors flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>{isEn ? 'Delete My Account' : 'Usuń moje konto'}</span>
                    </button>
                  ) : (
                    <div className="rounded-xl border border-rose-500/40 bg-slate-950/90 p-3 space-y-2.5">
                      <div className="flex items-start gap-2 text-rose-200 text-[11px] leading-relaxed">
                        <AlertTriangle className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" />
                        <span>
                          {isEn
                            ? 'Are you sure you want to permanently delete your account? This action is irreversible and all your data will be erased immediately.'
                            : 'Czy na pewno chcesz trwale usunąć swoje konto? Tej operacji nie można cofnąć, a wszystkie Twoje dane zostaną natychmiast wykasowane.'}
                        </span>
                      </div>
                      <div className="flex flex-col sm:flex-row gap-2">
                        <button
                          type="button"
                          data-testid="confirm-delete-account-btn"
                          disabled={isDeletingAccount}
                          onClick={async () => {
                            setIsDeletingAccount(true);
                            setErrorMessage('');
                            try {
                              const res = await deleteOwnAccount();
                              if (res.success) {
                                setShowDeleteConfirm(false);
                                onClose();
                              } else {
                                setErrorMessage(res.message);
                              }
                            } finally {
                              setIsDeletingAccount(false);
                            }
                          }}
                          className="flex-1 py-2 px-3 rounded-xl bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white text-xs font-bold transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>
                            {isDeletingAccount
                              ? isEn
                                ? 'Deleting account...'
                                : 'Usuwanie konta...'
                              : isEn
                              ? 'Confirm Permanent Account Deletion'
                              : 'Potwierdź trwałe usunięcie konta'}
                          </span>
                        </button>
                        <button
                          type="button"
                          disabled={isDeletingAccount}
                          onClick={() => setShowDeleteConfirm(false)}
                          className="py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition-colors cursor-pointer"
                        >
                          {isEn ? 'Cancel' : 'Anuluj'}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3 border-t border-slate-800 bg-slate-950/80 flex items-center justify-between text-[11px] text-slate-500">
          <span>{isEn ? 'Anybot & Anti-Spam Shield v2.4' : 'Ochrona Anybot & Anti-Spam v2.4'}</span>
          <span>{isEn ? 'TLS session encryption' : 'Szyfrowanie sesji TLS'}</span>
        </div>
      </div>
    </div>
  );
};
