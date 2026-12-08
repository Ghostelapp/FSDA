import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  generateGithubPortfolioMarkdown,
  validateBackupPayload,
  sanitizeUserForExport,
} from '../utils/developerSimulators';
import { ProtectedRoute } from './ProtectedRoute';
import { CopyButton } from './CopyButton';
import { GithubSyncCard } from './GithubSyncCard';
import {
  FileText,
  Download,
  Upload,
  Copy,
  Check,
  Printer,
  Briefcase,
  Award,
  Code2,
  Cloud,
  RefreshCw,
  Trash2,
  AlertTriangle,
} from 'lucide-react';

export const CareerBackupView: React.FC = () => {
  const {
    currentUser,
    allModules,
    allProjects,
    language,
    importUserBackup,
    isCloudConnected,
    isSyncingCloud,
    loginWithGoogle,
    loginWithApple,
    syncNowToCloud,
    deleteOwnAccount,
  } = useApp();
  const isEn = language === 'en';
  const [copiedMd, setCopiedMd] = useState(false);
  const [backupJsonInput, setBackupJsonInput] = useState('');
  const [importStatus, setImportStatus] = useState<{ ok: boolean; message: string } | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [isDeletingAccount, setIsDeletingAccount] = useState(false);
  const [deleteFeedback, setDeleteFeedback] = useState<string | null>(null);

  const requiredDeleteKeyword = isEn ? 'DELETE' : 'USUŃ';
  const isDeleteKeywordValid = deleteConfirmText.trim().toUpperCase() === requiredDeleteKeyword;
  const isProtectedAdminAccount = currentUser.role === 'admin' || currentUser.id === 'user-admin';

  const handleConfirmDeleteAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isDeleteKeywordValid || isDeletingAccount || isProtectedAdminAccount) return;
    setIsDeletingAccount(true);
    setDeleteFeedback(null);
    try {
      const res = await deleteOwnAccount();
      if (!res.success) {
        setDeleteFeedback(res.message);
      }
    } finally {
      setIsDeletingAccount(false);
    }
  };

  const safeLessons = currentUser.completedLessons || [];
  const safeProjects = currentUser.completedProjects || [];
  const safeBadges = currentUser.unlockedBadges || [];

  const completedModules = allModules.filter((m) =>
    m.lessons.some((l) => safeLessons.includes(l.id))
  ).map((m) => m.title);

  const completedProjects = allProjects.filter((p) =>
    safeProjects.includes(p.id)
  ).map((p) => p.title);

  const portfolioMarkdown = generateGithubPortfolioMarkdown(
    currentUser,
    completedModules,
    completedProjects,
    language
  );

  const handleCopyMarkdown = () => {
    if (navigator.clipboard) {
      void navigator.clipboard.writeText(portfolioMarkdown);
    }
    setCopiedMd(true);
    setTimeout(() => setCopiedMd(false), 2000);
  };

  const handleExportJson = () => {
    const safeUser = sanitizeUserForExport(currentUser);
    const payload = JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        platform: 'Full Stack Developer Academy',
        version: '2.5',
        user: safeUser,
      },
      null,
      2
    );
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `fsda-backup-${currentUser.id}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const applyBackupString = (rawText: string) => {
    const validation = validateBackupPayload(rawText, language);
    if (!validation.valid || !validation.user) {
      setImportStatus({
        ok: false,
        message: validation.error || (isEn ? 'JSON validation failed.' : 'Błąd walidacji pliku JSON.'),
      });
      return;
    }
    importUserBackup(validation.user);
    setImportStatus({
      ok: true,
      message: isEn
        ? `Successfully imported and normalized profile: ${validation.user.name} (${validation.user.xp} XP, Level ${validation.user.level}).`
        : `Pomyślnie zaimportowano i znormalizowano profil: ${validation.user.name} (${validation.user.xp} XP, Poziom ${validation.user.level}).`,
    });
    setBackupJsonInput('');
  };

  const handleImportJson = (e: React.FormEvent) => {
    e.preventDefault();
    applyBackupString(backupJsonInput);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      setBackupJsonInput(content);
      applyBackupString(content);
    };
    reader.onerror = () => {
      setImportStatus({
        ok: false,
        message: isEn ? 'Failed to read the selected file from disk.' : 'Nie udało się odczytać wybranego pliku z dysku.',
      });
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <ProtectedRoute
      requiredRole="student"
      allowGuests={false}
      fallbackTitle={isEn ? 'Resume Builder & Backup Locked for Guests' : 'Kreator CV i Backup Zablokowany dla Gości'}
      fallbackMessage={
        isEn
          ? 'Sign in or create a free student account to generate a personalized Junior Full Stack Developer CV and download/restore encrypted progress backups (.JSON).'
          : 'Zaloguj się lub załóż bezpłatne konto kursanta, aby generować imienne CV Junior Full Stack Developera oraz pobierać i przywracać zaszyfrowane kopie zapasowe postępów (.JSON).'
      }
    >
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-6 print:hidden">
        <div>
          <p className="text-xs font-semibold text-emerald-400">
            {isEn ? 'Junior Developer Career & Data' : 'Kariera Junior Developera & Dane'}
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mt-1">
            {isEn ? 'Resume / GitHub Portfolio Builder & Backup' : 'Kreator CV / Portfolio GitHub & Kopia Zapasowa'}
          </h1>
          <p className="text-sm text-slate-300 mt-1 max-w-2xl">
            {isEn
              ? 'Generate a structured summary of your academy skills and commercial projects, and manage Firebase cloud sync or JSON account backups.'
              : 'Generuj profesjonalne podsumowanie umiejętności oraz projektów na podstawie postępów w akademii i zarządzaj kopią zapasową konta w chmurze Firebase lub pliku JSON.'}
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => window.print()}
            className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 hover:bg-slate-800 px-4 py-2.5 text-xs font-bold text-slate-200 transition-colors"
          >
            <Printer className="h-4 w-4 text-indigo-400" />
            <span>{isEn ? 'Print CV / Save PDF' : 'Drukuj CV / Zapisz PDF'}</span>
          </button>
          <button
            type="button"
            onClick={handleExportJson}
            className="flex items-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 px-4 py-2.5 text-xs font-bold text-white transition-colors"
          >
            <Download className="h-4 w-4" />
            <span>{isEn ? 'Download Backup (.JSON)' : 'Pobierz Backup (.JSON)'}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Live Developer CV Preview (7 cols) */}
        <div className="lg:col-span-7 print:col-span-12 rounded-2xl border border-slate-800 bg-slate-900/70 p-6 sm:p-8 space-y-6 print:border-slate-300 print:bg-white print:text-slate-900">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-5">
            <div>
              <h2 className="text-xl font-extrabold text-white print:text-slate-900">{currentUser.name}</h2>
              <p className="text-xs font-semibold text-indigo-400 print:text-indigo-700 mt-0.5">
                {isEn
                  ? `Junior Full Stack Developer · Level ${currentUser.level} (${currentUser.xp} XP)`
                  : `Junior Full Stack Developer · Poziom ${currentUser.level} (${currentUser.xp} XP)`}
              </p>
              <p className="text-xs text-slate-400 print:text-slate-600 mt-1">{currentUser.email}</p>
            </div>
            <div className="text-left sm:text-right text-xs text-slate-400 print:text-slate-600 font-mono tabular-nums">
              <p>{isEn ? 'Completed lessons:' : 'Ukończone lekcje:'} {safeLessons.length}</p>
              <p>{isEn ? 'Portfolio projects:' : 'Projekty w portfolio:'} {safeProjects.length} / 12</p>
              <p>{isEn ? 'Technical badges:' : 'Odznaki techniczne:'} {safeBadges.length}</p>
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="text-xs font-bold text-slate-300 print:text-slate-800 flex items-center gap-1.5">
              <Briefcase className="h-3.5 w-3.5 text-cyan-400 print:text-indigo-600" />
              <span>{isEn ? 'Professional Summary' : 'Profil Zawodowy'}</span>
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 print:text-slate-700 leading-relaxed">
              {currentUser.bio ||
                (isEn
                  ? 'Hands-on Full Stack developer building modern web applications with React, TypeScript, Node.js, and relational SQL databases.'
                  : 'Praktykujący programista Full Stack rozwijający nowoczesne aplikacje webowe w oparciu o React, TypeScript, Node.js oraz relacyjne bazy danych SQL.')}
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="text-xs font-bold text-slate-300 print:text-slate-800 flex items-center gap-1.5">
              <Code2 className="h-3.5 w-3.5 text-indigo-400 print:text-indigo-600" />
              <span>
                {isEn
                  ? `Verified Hands-On Projects (${completedProjects.length})`
                  : `Zweryfikowane Projekty Praktyczne (${completedProjects.length})`}
              </span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {completedProjects.length > 0 ? (
                completedProjects.map((title, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-slate-800 bg-slate-950/70 p-3 text-xs text-slate-200 print:border-slate-300 print:bg-slate-50 print:text-slate-800 font-medium"
                  >
                    {idx + 1}. {title}
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-400">
                  {isEn ? 'No completed projects in portfolio yet.' : 'Brak ukończonych projektów w portfolio.'}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="text-xs font-bold text-slate-300 print:text-slate-800 flex items-center gap-1.5">
              <Award className="h-3.5 w-3.5 text-amber-400 print:text-amber-600" />
              <span>
                {isEn
                  ? `Completed Full Stack Track Modules (${completedModules.length})`
                  : `Zrealizowane Moduły Ścieżki Full Stack (${completedModules.length})`}
              </span>
            </h3>
            <div className="space-y-1.5 text-xs text-slate-300 print:text-slate-700">
              {completedModules.map((modTitle, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-emerald-400 print:text-emerald-600 shrink-0" />
                  <span>{modTitle}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Cloud Sync, GitHub README Generator & JSON Backup Restore (5 cols) */}
        <div className="lg:col-span-5 space-y-6 print:hidden">
          <GithubSyncCard compact />

          {/* Cloud Firestore Real-time Sync Card */}
          <div className="rounded-2xl border border-indigo-500/30 bg-indigo-950/20 p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Cloud className="h-4 w-4 text-cyan-400" />
                <h3 className="text-sm font-bold text-white">
                  {isEn ? 'Cloud Firestore & Firebase Auth' : 'Chmura Cloud Firestore & Firebase Auth'}
                </h3>
              </div>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${
                  isCloudConnected
                    ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                    : 'bg-slate-800 border-slate-700 text-slate-400'
                }`}
              >
                {isCloudConnected
                  ? isEn ? 'Connected (Real-time)' : 'Połączono (Real-time)'
                  : isEn ? 'Local Mode' : 'Tryb Lokalny'}
              </span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              {isCloudConnected
                ? isEn
                  ? 'Your account is synced with Cloud Firestore. Every completed lesson, quiz, heart, and badge saves automatically in the cloud.'
                  : 'Twoje konto jest połączone z bazą Cloud Firestore. Każda ukończona lekcja, quiz, serce i odznaka zapisują się automatycznie w chmurze.'
                : isEn
                  ? 'Connect your account with Google Firebase Auth to automatically persist and sync your progress to Cloud Firestore.'
                  : 'Połącz konto z Google Firebase Auth, aby automatycznie przechowywać i synchronizować swoje postępy w bazie danych Cloud Firestore.'}
            </p>
            {isCloudConnected ? (
              <button
                type="button"
                onClick={() => void syncNowToCloud()}
                disabled={isSyncingCloud}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 py-2.5 px-4 text-xs font-bold text-white transition-colors disabled:opacity-60"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${isSyncingCloud ? 'animate-spin' : ''}`} />
                <span>
                  {isSyncingCloud
                    ? isEn ? 'Syncing to Firestore...' : 'Synchronizowanie z Firestore...'
                    : isEn ? 'Sync Now with Cloud Firestore' : 'Synchronizuj teraz z Cloud Firestore'}
                </span>
              </button>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => void loginWithApple()}
                  disabled={isSyncingCloud}
                  className="w-full flex items-center justify-center gap-2 rounded-xl bg-black hover:bg-neutral-900 border border-slate-700 py-2.5 px-4 text-xs font-bold text-white transition-colors disabled:opacity-60"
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
                      ? isEn ? 'Connecting...' : 'Łączenie...'
                      : isEn ? 'Sign in with Apple' : 'Połącz przez Apple'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => void loginWithGoogle()}
                  disabled={isSyncingCloud}
                  className="w-full flex items-center justify-center gap-2 rounded-xl bg-white hover:bg-slate-100 py-2.5 px-4 text-xs font-bold text-slate-900 transition-colors disabled:opacity-60"
                >
                  <Cloud className="h-4 w-4 text-indigo-600" />
                  <span>
                    {isSyncingCloud
                      ? isEn ? 'Connecting...' : 'Łączenie...'
                      : isEn ? 'Sign in with Google' : 'Połącz przez Google'}
                  </span>
                </button>
              </div>
            )}
          </div>

          {/* GitHub Profile Markdown */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-cyan-400" />
                <h3 className="text-sm font-bold text-white">
                  {isEn ? 'GitHub Profile README.md Generator' : 'Generator README.md na GitHub'}
                </h3>
              </div>
              <button
                type="button"
                onClick={handleCopyMarkdown}
                className="flex items-center gap-1 text-xs font-semibold text-indigo-400 hover:text-indigo-300"
              >
                {copiedMd ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                    <span className="text-emerald-400">{isEn ? 'Copied' : 'Skopiowano'}</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>{isEn ? 'Copy Markdown' : 'Kopiuj Markdown'}</span>
                  </>
                )}
              </button>
            </div>

            <div className="relative">
              <CopyButton
                text={portfolioMarkdown}
                className="absolute top-2.5 right-2.5 z-10"
              />
              <pre className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 pr-24 text-[11px] font-mono text-slate-300 overflow-x-auto max-h-64">
                {portfolioMarkdown}
              </pre>
            </div>
          </div>

          {/* Import Backup JSON */}
          <form
            onSubmit={handleImportJson}
            className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 space-y-4"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Upload className="h-4 w-4 text-emerald-400" />
                <h3 className="text-sm font-bold text-white">
                  {isEn ? 'Restore Progress from Backup (JSON)' : 'Przywracanie Postępów z Kopii (JSON)'}
                </h3>
              </div>
              <label className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 px-2.5 py-1 text-[11px] font-semibold text-slate-200 transition-colors">
                <Upload className="h-3 w-3 text-emerald-400" />
                <span>{isEn ? 'Upload .JSON file' : 'Wgraj plik .JSON'}</span>
                <input
                  type="file"
                  accept=".json,application/json"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>
            <p className="text-xs text-slate-400">
              {isEn
                ? 'Upload a file from disk or paste JSON contents below. The validator checks schema integrity and fills default fields automatically.'
                : 'Wgraj plik z dysku lub wklej zawartość pliku JSON poniżej. Walidator automatycznie sprawdzi spójność danych i uzupełni brakujące pola domyślne.'}
            </p>
            <label htmlFor="backup-json-textarea" className="sr-only">
              {isEn ? 'JSON backup payload' : 'Kod JSON kopii zapasowej'}
            </label>
            <textarea
              id="backup-json-textarea"
              rows={4}
              value={backupJsonInput}
              onChange={(e) => setBackupJsonInput(e.target.value)}
              placeholder={
                isEn
                  ? '{"user": {"id": "user-custom", "name": "Jane Doe", "email": "jane@academy.dev", "xp": 2500, "completedLessons": ["fund-1", "html-1"]}}'
                  : '{"user": {"id": "user-custom", "name": "Jan Kowalski", "email": "jan@akademia.pl", "xp": 2500, "completedLessons": ["fund-1", "html-1"]}}'
              }
              className="w-full rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs font-mono text-slate-200 focus:border-indigo-500 focus:outline-none"
            />
            {importStatus && (
              <p className={`text-xs font-medium ${importStatus.ok ? 'text-emerald-400' : 'text-rose-400'}`}>
                {importStatus.message}
              </p>
            )}
            <button
              type="submit"
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 py-2.5 px-4 text-xs font-bold text-white transition-colors"
            >
              <Upload className="h-3.5 w-3.5" />
              <span>{isEn ? 'Import & Restore Profile' : 'Zaimportuj i przywróć profil'}</span>
            </button>
          </form>

          {/* Self-Service Account Deletion (Apple App Store Guideline 5.1.1(v) & GDPR) */}
          <div className="rounded-2xl border border-rose-500/30 bg-rose-950/15 p-5 space-y-3">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-rose-400 shrink-0" />
              <h3 className="text-sm font-bold text-white">
                {isEn ? 'Account Management & Deletion' : 'Zarządzanie Kontem i Usuwanie Danych'}
              </h3>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              {isEn
                ? 'In accordance with GDPR and Apple App Store guidelines, you can permanently delete your Full Stack Academy account and all saved cloud progress at any time.'
                : 'Zgodnie z RODO i wytycznymi Apple App Store możesz w każdej chwili trwale usunąć swoje konto Full Stack Academy oraz wszystkie zapisane postępy w chmurze.'}
            </p>

            {isProtectedAdminAccount ? (
              <p className="text-xs text-amber-300 font-medium">
                {isEn
                  ? 'Administrator account is protected from self-deletion.'
                  : 'Konto administratora jest chronione przed samousunięciem.'}
              </p>
            ) : !showDeleteConfirm ? (
              <button
                type="button"
                onClick={() => {
                  setShowDeleteConfirm(true);
                  setDeleteConfirmText('');
                  setDeleteFeedback(null);
                }}
                className="w-full flex items-center justify-center gap-2 rounded-xl border border-rose-500/40 bg-rose-600/15 hover:bg-rose-600/25 py-2.5 px-4 text-xs font-bold text-rose-300 transition-colors"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>{isEn ? 'Delete My Account' : 'Usuń moje konto'}</span>
              </button>
            ) : (
              <form onSubmit={handleConfirmDeleteAccount} className="space-y-3 pt-1">
                <label
                  htmlFor="delete-account-confirm-input"
                  className="block text-xs font-semibold text-rose-200"
                >
                  {isEn
                    ? `Type "${requiredDeleteKeyword}" to permanently delete ${currentUser.email}:`
                    : `Wpisz „${requiredDeleteKeyword}”, aby trwale usunąć konto ${currentUser.email}:`}
                </label>
                <input
                  id="delete-account-confirm-input"
                  type="text"
                  value={deleteConfirmText}
                  onChange={(e) => setDeleteConfirmText(e.target.value)}
                  placeholder={requiredDeleteKeyword}
                  autoComplete="off"
                  className="w-full rounded-xl border border-rose-500/40 bg-slate-950 px-3 py-2 text-xs font-mono text-white focus:border-rose-400 focus:outline-none"
                />
                {deleteFeedback && (
                  <p className="text-xs font-medium text-rose-300">{deleteFeedback}</p>
                )}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setShowDeleteConfirm(false);
                      setDeleteConfirmText('');
                      setDeleteFeedback(null);
                    }}
                    className="flex-1 rounded-xl border border-slate-700 bg-slate-800 hover:bg-slate-700 py-2 px-3 text-xs font-semibold text-slate-200 transition-colors"
                  >
                    {isEn ? 'Cancel' : 'Anuluj'}
                  </button>
                  <button
                    type="submit"
                    disabled={!isDeleteKeywordValid || isDeletingAccount}
                    className="flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 disabled:opacity-45 disabled:cursor-not-allowed py-2 px-3 text-xs font-bold text-white transition-colors"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>
                      {isDeletingAccount
                        ? isEn ? 'Deleting...' : 'Usuwanie...'
                        : isEn ? 'Confirm Permanent Deletion' : 'Potwierdź trwałe usunięcie'}
                    </span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
    </ProtectedRoute>
  );
};
