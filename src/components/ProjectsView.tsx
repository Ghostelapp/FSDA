import { CourseStudio } from './CourseStudio';
import React, { useState, useEffect, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { CodeEditor } from './CodeEditor';
import { CodeBlock } from './CodeBlock';
import { RichInlineText } from './RichInlineText';
import { getProjectInteractiveExercise, ValidationSummary } from '../utils/codeRunner';
import {
  formatGithubSyncTimestamp,
  getGithubSyncStatusPresentation,
  sanitizeHttpUrl,
} from '../utils/githubService';
import {
  buildProjectLivePreviewHtml,
  createProjectZipBytes,
  getProjectFolderSlug,
} from '../utils/projectPackager';
import {
  FolderGit2,
  Sparkles,
  Clock,
  CheckCircle2,
  Layers,
  FileCode,
  CheckSquare,
  ExternalLink,
  Terminal,
  Cloud,
  ChevronRight,
  ShieldCheck,
  Check,
  Lock,
  Code2,
  FolderOpen,
  Github,
  GitCommitHorizontal,
  RefreshCw,
  AlertTriangle,
  UploadCloud,
  Download,
  Play,
  PackageCheck,
} from 'lucide-react';

export const ProjectsView: React.FC = () => {
  const {
    currentUser,
    allProjects,
    completeProject,
    selectedProjectId,
    saveCodeSnippet,
    awardCustomXp,
    isSyncingGithub,
    submitProjectFromGithub,
    language,
  } = useApp();
  const isEn = language === 'en';

  // Active selected project tracked by ID so toggling language refreshes localized copy immediately
  const [activeProjectId, setActiveProjectId] = useState<string>(
    selectedProjectId || allProjects[0]?.id || 'proj-1'
  );
  const [activeFileIndex, setActiveFileIndex] = useState<number>(0);
  const [explorerMode, setExplorerMode] = useState<'code' | 'preview'>('code');
  const [previewNonce, setPreviewNonce] = useState<number>(0);
  const [zipDownloaded, setZipDownloaded] = useState<boolean>(false);
  const [projectValidation, setProjectValidation] = useState<ValidationSummary | null>(null);
  const [repoInput, setRepoInput] = useState<string>('');
  const [githubSubmitFeedback, setGithubSubmitFeedback] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  useEffect(() => {
    if (selectedProjectId && allProjects.some((p) => p.id === selectedProjectId)) {
      setActiveProjectId(selectedProjectId);
    }
  }, [selectedProjectId, allProjects]);

  const activeProject =
    allProjects.find((p) => p.id === activeProjectId) || allProjects[0];

  const ghIntegration = currentUser.githubIntegration;
  const ghPresentation = getGithubSyncStatusPresentation(ghIntegration, language);
  const syncedRepos = ghIntegration?.repos || [];
  const activeSubmission = ghIntegration?.projectSubmissions?.[activeProject.id];

  useEffect(() => {
    setProjectValidation(null);
    setActiveFileIndex(0);
    setExplorerMode('code');
    setPreviewNonce(0);
    setZipDownloaded(false);
    setGithubSubmitFeedback(null);
    if (activeSubmission?.repoFullName) {
      setRepoInput(activeSubmission.repoFullName);
    } else if (syncedRepos.length > 0) {
      setRepoInput(syncedRepos[0].fullName);
    }
  }, [activeProject.id]);

  useEffect(() => {
    if (!repoInput && syncedRepos.length > 0) {
      setRepoInput(activeSubmission?.repoFullName || syncedRepos[0].fullName);
    }
  }, [syncedRepos, activeSubmission?.repoFullName, repoInput]);

  const sourceFiles = activeProject.sourceFiles || [];
  const activeSourceFile = sourceFiles[activeFileIndex] || sourceFiles[0];
  const totalSourceLines = sourceFiles.reduce((sum, f) => sum + f.code.split('\n').length, 0);
  const livePreviewHtml = useMemo(
    () => buildProjectLivePreviewHtml(sourceFiles),
    [sourceFiles]
  );

  const handleDownloadProjectZip = () => {
    if (sourceFiles.length === 0) return;
    const folderSlug = getProjectFolderSlug(activeProject.id, activeProject.number);
    const zipBytes = createProjectZipBytes(folderSlug, sourceFiles);
    const blob = new Blob([zipBytes], { type: 'application/zip' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${folderSlug}.zip`;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setZipDownloaded(true);
    window.setTimeout(() => setZipDownloaded(false), 2500);
  };

  const isCompleted = currentUser.completedProjects.includes(activeProject.id);
  const projectExercise = getProjectInteractiveExercise(activeProject, language);
  const hasClaimedProjectVerify = Boolean(
    currentUser.claimedRewards?.includes(`project-verify-${activeProject.id}`)
  );
  const isProjectVerified =
    isCompleted || Boolean(projectValidation?.allPassed) || hasClaimedProjectVerify;

  const handleSubmitFromGithub = async () => {
    setGithubSubmitFeedback(null);
    if (!repoInput.trim()) {
      setGithubSubmitFeedback({
        ok: false,
        message: isEn
          ? 'Pick a repository from the list or paste a repository slug (e.g. username/project).'
          : 'Wybierz repozytorium z listy lub wklej adres repozytorium (np. nazwa/projekt).',
      });
      return;
    }
    const res = await submitProjectFromGithub(activeProject.id, repoInput.trim());
    if (res.ok && res.submission) {
      if (res.validationSummary) {
        setProjectValidation(res.validationSummary);
      }
      setGithubSubmitFeedback({
        ok: true,
        message: res.submission.summary,
      });
    } else {
      setGithubSubmitFeedback({
        ok: false,
        message:
          res.error ||
          (isEn
            ? 'Failed to verify GitHub repository.'
            : 'Nie udało się zweryfikować repozytorium GitHub.'),
      });
    }
  };

  const handleCompleteProject = () => {
    if (!isProjectVerified && !isCompleted) {
      return;
    }
    completeProject(
      activeProject.id,
      activeProject.xpReward,
      currentUser.savedCode?.[projectExercise.id]
    );
  };

  const difficultyColors = {
    'Początkujący': 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
    'Średniozaawansowany': 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30',
    'Zaawansowany': 'bg-amber-500/10 text-amber-400 border-amber-500/30',
    'Ekspert': 'bg-rose-500/10 text-rose-400 border-rose-500/30',
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 text-xs font-semibold text-indigo-400 uppercase tracking-wider">
          <FolderGit2 className="h-4 w-4" />
          <span>{isEn ? 'Portfolio Project Track' : 'Ścieżka Projektowa Portfolio'}</span>
        </div>
        <h1 className="mt-2 text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
          {isEn ? '12 Real Commercial Projects' : '12 Realnych Projektów Komercyjnych'}
        </h1>
        <p className="mt-3 text-sm sm:text-base text-slate-300 max-w-3xl leading-relaxed">
          {isEn
            ? 'Shipping working software gets you hired. Each project solves realistic business problems and includes full file architecture, delivery stages, acceptance tests, and production deploy instructions.'
            : 'Klucz do zatrudnienia to działający kod. Każdy z poniższych projektów rozwiązuje realne problemy biznesowe, posiada architekturę plików, etapy realizacji, kryteria akceptacyjne oraz instrukcję wdrożenia na produkcję.'}
        </p>
      </div>

      <CourseStudio key={currentUser.id} uid={currentUser.id} en={isEn} />
      {/* Main Split: Projects Selector Grid & Active Project Detail */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* LEFT COLUMN: Project Picker List */}
        <div className="lg:col-span-4 space-y-3">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-400 px-1">
            {isEn ? `Select a project (${allProjects.length}):` : `Wybierz projekt (${allProjects.length}):`}
          </div>
          <div className="space-y-2 max-h-[750px] overflow-y-auto pr-1">
            {allProjects.map((proj) => {
              const isDone = currentUser.completedProjects.includes(proj.id);
              const isSelected = activeProject.id === proj.id;
              const filesCount = proj.sourceFiles?.length ?? 0;

              return (
                <button
                  key={proj.id}
                  type="button"
                  onClick={() => setActiveProjectId(proj.id)}
                  aria-pressed={isSelected}
                  className={`w-full p-3.5 rounded-2xl border transition-all cursor-pointer text-left ${
                    isSelected
                      ? 'border-indigo-500 bg-indigo-950/40 shadow-md ring-1 ring-indigo-500/50'
                      : 'border-slate-800 bg-slate-900/60 hover:bg-slate-800/80'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-md bg-slate-800 text-slate-300 font-mono">
                      #{proj.number} {proj.displayCategory}
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${difficultyColors[proj.difficulty]}`}>
                      {proj.displayDifficulty}
                    </span>
                  </div>

                  <h3 className={`text-xs font-bold leading-snug ${isSelected ? 'text-white' : 'text-slate-200'}`}>
                    {proj.title}
                  </h3>

                  <div className="mt-2.5 flex items-center justify-between gap-2 text-[11px] text-slate-400 font-mono">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {proj.estimatedHours}h
                    </span>
                    <span className="inline-flex items-center gap-1 text-emerald-300/90">
                      <FileCode className="h-3 w-3" />
                      {filesCount} {isEn ? 'files' : 'plików'}
                    </span>
                    <span className="text-indigo-300 font-semibold">
                      +{proj.xpReward} XP
                    </span>
                    <div className="flex items-center gap-1.5">
                      {ghIntegration?.projectSubmissions?.[proj.id] && (
                        <span
                          title={
                            isEn
                              ? `Submitted from GitHub: ${ghIntegration.projectSubmissions[proj.id].repoFullName}`
                              : `Przesłano z GitHub: ${ghIntegration.projectSubmissions[proj.id].repoFullName}`
                          }
                          className="inline-flex items-center gap-1 text-cyan-300 font-semibold font-sans"
                        >
                          <Github className="h-3 w-3" />
                          <span>GH</span>
                        </span>
                      )}
                      {isDone && (
                        <span className="flex items-center gap-1 text-emerald-400 font-semibold font-sans">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          {isEn ? 'Completed' : 'Zaliczony'}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* RIGHT COLUMN: Active Project Detail */}
        <div className="lg:col-span-8 space-y-6">
          <div className="rounded-3xl border border-slate-800 bg-slate-900/70 p-6 sm:p-8 space-y-6">
            
            {/* Project Header */}
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-slate-800 pb-5">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-mono font-bold text-indigo-400">
                    {isEn ? `Project #${activeProject.number}` : `Projekt #${activeProject.number}`}
                  </span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${difficultyColors[activeProject.difficulty]}`}>
                    {activeProject.displayDifficulty}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-300 border border-emerald-500/30">
                    <PackageCheck className="h-3 w-3" />
                    <span>
                      {isEn
                        ? `Complete project · ${sourceFiles.length} files`
                        : `Kompletny projekt · ${sourceFiles.length} plików`}
                    </span>
                  </span>
                </div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-white">{activeProject.title}</h2>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-2xl">
                  {activeProject.description}
                </p>
              </div>

              <div className="text-right shrink-0">
                <span className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-500/10 border border-indigo-500/30 px-3 py-1.5 text-xs font-bold text-indigo-300">
                  <Sparkles className="h-4 w-4 text-indigo-400" />
                  +{activeProject.xpReward} XP
                </span>
                <span className="block text-[11px] text-slate-400 mt-1 font-mono">
                  {isEn ? `Est. build time: ~${activeProject.estimatedHours}h` : `Czas realizacji: ~${activeProject.estimatedHours}h`}
                </span>
              </div>
            </div>

            {/* Tech Stack Tags */}
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                {isEn ? 'Tech stack:' : 'Wykorzystywane technologie:'}
              </span>
              <div className="flex flex-wrap gap-2">
                {activeProject.technologies.map((t, i) => (
                  <span key={i} className="px-2.5 py-1 rounded-lg bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-200">
                    {t}
                  </span>
                ))}
              </div>
            </div>

            {/* Requirements */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <CheckSquare className="h-4 w-4 text-indigo-400" />
                <span>
                  {isEn ? 'Technical & business requirements:' : 'Wymagania techniczne i biznesowe:'}
                </span>
              </h3>
              <ul className="space-y-2 text-xs text-slate-300">
                {activeProject.requirements.map((req, i) => (
                  <li key={i} className="flex items-start gap-2 bg-slate-950/60 p-2.5 rounded-xl border border-slate-800/80">
                    <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span><RichInlineText text={req} /></span>
                  </li>
                ))}
              </ul>
            </div>

            {/* File Structure Preview */}
            <div className="space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <FileCode className="h-4 w-4 text-cyan-400" />
                <span>
                  {isEn ? 'Reference project file structure:' : 'Wzorcowa architektura plików projektu:'}
                </span>
              </h3>
              <div className="rounded-xl bg-slate-950 p-4 font-mono text-xs border border-slate-800 overflow-x-auto leading-relaxed">
                {activeProject.fileStructure.map((line, i) => {
                  const isFolder = line.trim().endsWith('/');
                  const isTs = line.includes('.ts') || line.includes('.tsx');
                  const isCss = line.includes('.css');
                  const isHtml = line.includes('.html');
                  const isJson = line.includes('.json');
                  const isComment = line.trim().startsWith('#') || line.trim().startsWith('//');

                  let colorClass = 'text-slate-300';
                  if (isComment) colorClass = 'text-slate-500 italic';
                  else if (isFolder) colorClass = 'text-cyan-400 font-bold';
                  else if (isTs) colorClass = 'text-sky-400 font-medium';
                  else if (isCss) colorClass = 'text-teal-300';
                  else if (isHtml) colorClass = 'text-orange-400';
                  else if (isJson) colorClass = 'text-amber-400';

                  return (
                    <div key={i} className={`flex items-center gap-1.5 ${colorClass}`}>
                      <span>{line}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Full Source Code Explorer & Live Preview (Complete multi-file implementation) */}
            {sourceFiles.length > 0 && activeSourceFile && (
              <div id="project-full-source" className="space-y-3 pt-2 border-t border-slate-800">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-bold text-white flex items-center gap-2">
                      <Code2 className="h-4 w-4 text-cyan-400" />
                      <span>
                        {isEn
                          ? `Full project source code (${sourceFiles.length} files · ${totalSourceLines} lines of code)`
                          : `Pełny kod źródłowy projektu (${sourceFiles.length} plików · ${totalSourceLines} linii kodu)`}
                      </span>
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {livePreviewHtml
                        ? isEn
                          ? 'Complete multi-file codebase — inspect every file, test the live interactive app in your browser, or download a ready-to-run .ZIP.'
                          : 'Kompletna baza kodu — przeglądaj wszystkie pliki, uruchom interaktywny podgląd na żywo lub pobierz gotową paczkę .ZIP.'
                        : isEn
                          ? 'Complete production codebase (config, schemas, backend, frontend, README) — inspect all files or download as a ready-to-run .ZIP.'
                          : 'Kompletna baza produkcyjna (konfiguracja, schematy, backend, frontend, README) — przeglądaj pliki lub pobierz gotową paczkę .ZIP.'}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {livePreviewHtml && (
                      <div
                        role="tablist"
                        aria-label={isEn ? 'Project view mode' : 'Tryb podglądu projektu'}
                        className="inline-flex rounded-xl bg-slate-950 p-1 border border-slate-800"
                      >
                        <button
                          type="button"
                          role="tab"
                          aria-selected={explorerMode === 'code'}
                          onClick={() => setExplorerMode('code')}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                            explorerMode === 'code'
                              ? 'bg-indigo-600 text-white shadow-sm'
                              : 'text-slate-300 hover:text-white'
                          }`}
                        >
                          <FolderOpen className="h-3.5 w-3.5" />
                          <span>{isEn ? 'Source code' : 'Kod źródłowy'}</span>
                        </button>
                        <button
                          type="button"
                          role="tab"
                          aria-selected={explorerMode === 'preview'}
                          onClick={() => setExplorerMode('preview')}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                            explorerMode === 'preview'
                              ? 'bg-emerald-600 text-white shadow-sm'
                              : 'text-slate-300 hover:text-white'
                          }`}
                        >
                          <Play className="h-3.5 w-3.5" />
                          <span>{isEn ? 'Live preview' : 'Podgląd na żywo'}</span>
                        </button>
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={handleDownloadProjectZip}
                      data-testid="download-project-zip-btn"
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                        zipDownloaded
                          ? 'bg-emerald-600/20 text-emerald-300 border-emerald-500/40'
                          : 'bg-cyan-600 hover:bg-cyan-500 text-white border-cyan-500/40 shadow-sm'
                      }`}
                    >
                      {zipDownloaded ? (
                        <Check className="h-3.5 w-3.5" />
                      ) : (
                        <Download className="h-3.5 w-3.5" />
                      )}
                      <span>
                        {zipDownloaded
                          ? isEn
                            ? 'Downloaded .ZIP!'
                            : 'Pobrano .ZIP!'
                          : isEn
                          ? 'Download project (.ZIP)'
                          : 'Pobierz projekt (.ZIP)'}
                      </span>
                    </button>
                  </div>
                </div>

                {explorerMode === 'preview' && livePreviewHtml ? (
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-500/30 bg-emerald-950/20 px-4 py-2 text-xs text-emerald-200">
                      <span className="flex items-center gap-2">
                        <Play className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                        <span>
                          {isEn
                            ? `Running bundled live app from ${sourceFiles.length} project files inside an isolated sandbox.`
                            : `Uruchomiona na żywo aplikacja skompilowana z ${sourceFiles.length} plików projektu w izolowanej piaskownicy.`}
                        </span>
                      </span>
                      <button
                        type="button"
                        onClick={() => setPreviewNonce((n) => n + 1)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-900/90 hover:bg-slate-800 border border-slate-700 text-[11px] font-semibold text-slate-200 cursor-pointer"
                      >
                        <RefreshCw className="h-3 w-3" />
                        <span>{isEn ? 'Reload preview' : 'Odśwież podgląd'}</span>
                      </button>
                    </div>
                    <iframe
                      key={`${activeProject.id}-${previewNonce}`}
                      title={
                        isEn
                          ? `Live preview — ${activeProject.title}`
                          : `Podgląd na żywo — ${activeProject.title}`
                      }
                      data-testid="project-live-preview-iframe"
                      srcDoc={livePreviewHtml}
                      sandbox="allow-scripts allow-forms allow-modals allow-downloads"
                      className="w-full h-[560px] rounded-xl border border-slate-700 bg-slate-950"
                    />
                  </div>
                ) : (
                  <>
                    {/* File Switcher Tabs */}
                    <div className="flex flex-wrap gap-1.5 rounded-xl bg-slate-950/90 p-2 border border-slate-800">
                      {sourceFiles.map((file, idx) => {
                        const isFileActive = idx === activeFileIndex;
                        const linesCount = file.code.split('\n').length;
                        return (
                          <button
                            key={file.path}
                            type="button"
                            onClick={() => setActiveFileIndex(idx)}
                            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-mono transition-colors cursor-pointer ${
                              isFileActive
                                ? 'bg-indigo-600 text-white font-semibold shadow-sm'
                                : 'bg-slate-900/80 text-slate-300 hover:bg-slate-800 hover:text-white border border-slate-800'
                            }`}
                          >
                            <FileCode className="h-3.5 w-3.5 shrink-0 opacity-80" />
                            <span>{file.path}</span>
                            <span className={`text-[10px] tabular-nums ${isFileActive ? 'text-indigo-200' : 'text-slate-500'}`}>
                              ({linesCount}L)
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Active File Description */}
                    <div className="rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-2.5 text-xs text-slate-300 flex items-start gap-2">
                      <ChevronRight className="h-4 w-4 text-indigo-400 shrink-0 mt-0.5" />
                      <span>
                        <strong className="text-white font-mono">{activeSourceFile.path}:</strong>{' '}
                        <RichInlineText text={activeSourceFile.description} />
                      </span>
                    </div>

                    {/* Active File Code Block with Line Numbers & Copy Button */}
                    <CodeBlock
                      key={`${activeProject.id}-${activeSourceFile.path}`}
                      code={activeSourceFile.code}
                      language={activeSourceFile.language}
                      title={activeSourceFile.path}
                      badge={isEn ? 'Full code' : 'Pełny kod'}
                      badgeColor="indigo"
                      maxHeightClass="max-h-[520px]"
                    />
                  </>
                )}
              </div>
            )}

            {/* Stages & Milestones (Automatically Verified by Project Code Runner) */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <Layers className="h-4 w-4 text-amber-400" />
                  <span>
                    {isEn
                      ? 'Delivery milestones (auto-verified in code):'
                      : 'Etapy realizacji (weryfikowane automatycznie w kodzie):'}
                  </span>
                </h3>
                <span className="text-[11px] font-mono text-slate-400">
                  {isEn
                    ? 'Stage status tracks test results in the editor below'
                    : 'Status etapów zależy od wyników testów w edytorze poniżej'}
                </span>
              </div>
              <div className="space-y-3">
                {activeProject.stages.map((stage, sIdx) => {
                  const ruleForStage = projectValidation?.results[sIdx];
                  const isStageVerified =
                    isProjectVerified || Boolean(ruleForStage?.passed);

                  return (
                    <div
                      key={stage.stage}
                      className={`p-4 rounded-xl border space-y-2 transition-colors ${
                        isStageVerified
                          ? 'border-emerald-500/40 bg-emerald-950/20'
                          : 'border-slate-800 bg-slate-950/70'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span
                            className={`flex h-5 w-5 items-center justify-center rounded-md text-[11px] font-bold text-white ${
                              isStageVerified ? 'bg-emerald-600' : 'bg-indigo-600'
                            }`}
                          >
                            {stage.stage}
                          </span>
                          <h4 className="text-xs font-bold text-white">{stage.title}</h4>
                        </div>
                        <span
                          className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-md border ${
                            isStageVerified
                              ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                              : 'bg-slate-900 text-slate-400 border-slate-800'
                          }`}
                        >
                          {isStageVerified ? (
                            <>
                              <Check className="h-3 w-3 text-emerald-400" />
                              <span>{isEn ? 'Verified in code' : 'Zweryfikowano w kodzie'}</span>
                            </>
                          ) : (
                            <>
                              <Lock className="h-3 w-3 text-amber-400" />
                              <span>{isEn ? 'Requires code test' : 'Wymaga testu kodu'}</span>
                            </>
                          )}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 leading-relaxed">{stage.description}</p>
                      <div className="flex flex-wrap gap-2 pt-1">
                        {stage.tasks.map((task, idx) => (
                          <span key={idx} className="text-[11px] px-2 py-0.5 rounded bg-slate-900 text-slate-300 border border-slate-800">
                            • {task}
                          </span>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Submit Project Progress Directly from Linked GitHub Codebase */}
            <div
              id="project-github-submit"
              data-testid="project-github-submit"
              className="rounded-2xl border border-cyan-500/30 bg-cyan-950/15 p-5 space-y-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Github className="h-4 w-4 text-cyan-400" />
                    <h3 className="text-sm font-bold text-white">
                      {isEn
                        ? 'Submit project progress directly from a GitHub repository'
                        : 'Prześlij postęp projektu bezpośrednio z repozytorium GitHub'}
                    </h3>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {isEn
                      ? `Select your GitHub repository containing project #${activeProject.number}. The Academy will inspect the latest commit, check file structure, and record progress to your profile.`
                      : `Wskaż własne repozytorium GitHub zawierające kod projektu #${activeProject.number}. Akademia pobierze ostatni commit, sprawdzi strukturę plików i zapisze postęp w Twoim profilu.`}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-bold ${
                      ghPresentation.tone === 'emerald'
                        ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                        : ghPresentation.tone === 'rose'
                        ? 'bg-rose-500/15 border-rose-500/30 text-rose-300'
                        : 'bg-slate-800 border-slate-700 text-slate-300'
                    }`}
                  >
                    <span
                      className={`h-2 w-2 rounded-full ${
                        ghPresentation.tone === 'emerald'
                          ? 'bg-emerald-400'
                          : ghPresentation.tone === 'rose'
                          ? 'bg-rose-400'
                          : 'bg-slate-400'
                      }`}
                    />
                    <span>
                      {ghIntegration?.username ? `GitHub: @${ghIntegration.username}` : ghPresentation.shortLabel}
                    </span>
                  </span>

                  <button
                    type="button"
                    onClick={() => window.dispatchEvent(new CustomEvent('akademia:open-auth-modal'))}
                    className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-[11px] font-semibold text-indigo-300 transition-colors cursor-pointer"
                  >
                    {ghIntegration?.username
                      ? isEn
                        ? 'Sync Settings'
                        : 'Ustawienia Sync'
                      : isEn
                      ? 'Connect GitHub'
                      : 'Połącz konto GitHub'}
                  </button>
                </div>
              </div>

              {syncedRepos.length > 0 && (
                <div className="space-y-1">
                  <label htmlFor="github-repo-select" className="text-[11px] font-semibold text-slate-300 block">
                    {isEn
                      ? `Choose from synced repositories (@${ghIntegration?.username}):`
                      : `Wybierz z zsynchronizowanych repozytoriów (@${ghIntegration?.username}):`}
                  </label>
                  <select
                    id="github-repo-select"
                    value={syncedRepos.some((r) => r.fullName === repoInput) ? repoInput : ''}
                    onChange={(e) => {
                      if (e.target.value) setRepoInput(e.target.value);
                    }}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  >
                    <option value="">
                      {isEn
                        ? '-- Pick an account repository or enter a custom URL below --'
                        : '-- Wybierz repozytorium z konta lub wpisz własny adres poniżej --'}
                    </option>
                    {syncedRepos.map((repo) => (
                      <option key={repo.id} value={repo.fullName}>
                        {repo.fullName} ({repo.language || repo.defaultBranch})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-2.5">
                <div className="flex-1 space-y-1">
                  <label htmlFor="github-repo-url-input" className="text-[11px] font-semibold text-slate-300 block">
                    {isEn
                      ? 'GitHub Repository (owner/repo or full URL):'
                      : 'Repozytorium GitHub (właściciel/nazwa lub pełny URL):'}
                  </label>
                  <input
                    id="github-repo-url-input"
                    type="text"
                    value={repoInput}
                    onChange={(e) => setRepoInput(e.target.value)}
                    placeholder={
                      isEn
                        ? 'e.g. jane-doe/my-portfolio or https://github.com/jane-doe/my-portfolio'
                        : 'np. jan-kowalski/moje-portfolio lub https://github.com/jan-kowalski/moje-portfolio'
                    }
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 font-mono"
                  />
                </div>
                <div className="sm:self-end">
                  <button
                    type="button"
                    onClick={() => void handleSubmitFromGithub()}
                    disabled={isSyncingGithub}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 disabled:opacity-60 px-4 py-2 text-xs font-bold text-white shadow-md transition-colors cursor-pointer"
                  >
                    {isSyncingGithub ? (
                      <RefreshCw className="h-4 w-4 animate-spin" />
                    ) : (
                      <UploadCloud className="h-4 w-4" />
                    )}
                    <span>
                      {isSyncingGithub
                        ? isEn
                          ? 'Verifying codebase...'
                          : 'Weryfikacja codebase...'
                        : isEn
                        ? 'Submit from GitHub'
                        : 'Wyślij postęp z GitHub'}
                    </span>
                  </button>
                </div>
              </div>

              {githubSubmitFeedback && (
                <div
                  className={`rounded-xl border p-3 text-xs flex items-start gap-2 ${
                    githubSubmitFeedback.ok
                      ? 'border-emerald-500/40 bg-emerald-950/35 text-emerald-200'
                      : 'border-rose-500/40 bg-rose-950/35 text-rose-200'
                  }`}
                >
                  {githubSubmitFeedback.ok ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                  ) : (
                    <AlertTriangle className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" />
                  )}
                  <span>{githubSubmitFeedback.message}</span>
                </div>
              )}

              {activeSubmission && (
                <div
                  data-testid="github-submission-receipt"
                  className="rounded-xl border border-emerald-500/30 bg-slate-950/85 p-3.5 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <GitCommitHorizontal className="h-4 w-4 text-emerald-400 shrink-0" />
                      <a
                        href={sanitizeHttpUrl(
                          activeSubmission.repoUrl,
                          activeSubmission.repoFullName
                            ? `https://github.com/${activeSubmission.repoFullName}`
                            : 'https://github.com'
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-bold text-white hover:text-cyan-300 inline-flex items-center gap-1 truncate font-mono"
                      >
                        <span>{activeSubmission.repoFullName}</span>
                        <ExternalLink className="h-3 w-3 text-slate-400 shrink-0" />
                      </a>
                    </div>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${
                        activeSubmission.status === 'verified'
                          ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                          : 'bg-cyan-500/15 border-cyan-500/30 text-cyan-300'
                      }`}
                    >
                      {activeSubmission.status === 'verified'
                        ? isEn
                          ? 'Verified from GitHub (100%)'
                          : 'Zweryfikowano z GitHub (100%)'
                        : isEn
                        ? `Submitted from GitHub (${activeSubmission.checksPassed}/${activeSubmission.checksTotal} checks)`
                        : `Przesłano z GitHub (${activeSubmission.checksPassed}/${activeSubmission.checksTotal} testów)`}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-400 font-mono">
                    <span>{isEn ? `Branch: ${activeSubmission.branch}` : `Gałąź: ${activeSubmission.branch}`}</span>
                    <span>Commit: {activeSubmission.commitSha.slice(0, 7)}</span>
                    <span>
                      {isEn ? 'Submitted:' : 'Wysłano:'}{' '}
                      {formatGithubSyncTimestamp(activeSubmission.submittedAt, language)}
                    </span>
                  </div>

                  <p className="text-xs text-slate-300">
                    {isEn ? 'Latest commit:' : 'Ostatni commit:'}{' '}
                    <span className="text-white font-medium">{activeSubmission.commitMessage}</span>
                  </p>

                  {activeSubmission.matchedFiles.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {activeSubmission.matchedFiles.slice(0, 8).map((filePath) => (
                        <span
                          key={filePath}
                          className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-cyan-300"
                        >
                          {filePath}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Interactive Project Code Verification Workspace */}
            <div id="project-code-verifier" className="space-y-3 pt-2 border-t border-slate-800">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <Terminal className="h-4 w-4 text-indigo-400" />
                    <span>
                      {isEn
                        ? `Interactive Code Verifier — Project #${activeProject.number}`
                        : `Interaktywny Weryfikator Kodu Projektu #${activeProject.number}`}
                    </span>
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {isEn
                      ? 'Write code meeting the milestone requirements and click "Check code" to automatically unlock project completion.'
                      : 'Napisz kod spełniający wymagania etapów i kliknij "Sprawdź kod", aby automatycznie odblokować zaliczenie projektu.'}
                  </p>
                </div>
                <span
                  className={`text-xs font-bold px-2.5 py-1 rounded-lg border ${
                    isProjectVerified
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                      : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                  }`}
                >
                  {isProjectVerified
                    ? isEn
                      ? '100% project tests passed'
                      : '100% testów projektu zaliczone'
                    : projectValidation
                    ? isEn
                      ? `Passed ${projectValidation.passedCount}/${projectValidation.totalCount} tests`
                      : `Zaliczono ${projectValidation.passedCount}/${projectValidation.totalCount} testów`
                    : isEn
                    ? 'Tests not run yet'
                    : 'Testy nieuruchomione'}
                </span>
              </div>

              <CodeEditor
                key={projectExercise.id}
                exercise={projectExercise}
                onValidationChange={(res) => setProjectValidation(res)}
                onSuccess={(code) => {
                  awardCustomXp(
                    50,
                    isEn
                      ? `Verified project code: ${activeProject.title}`
                      : `Zweryfikowano kod projektu: ${activeProject.title}`,
                    `project-verify-${activeProject.id}`
                  );
                  completeProject(activeProject.id, activeProject.xpReward, code);
                }}
                savedCode={currentUser.savedCode?.[projectExercise.id]}
                onSave={(code) => saveCodeSnippet(projectExercise.id, code)}
              />
            </div>

            {/* Acceptance Tests */}
            <div className="space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
                <span>
                  {isEn
                    ? 'Acceptance Tests (Definition of Done):'
                    : 'Testy akceptacyjne (Definition of Done):'}
                </span>
              </h3>
              <ul className="space-y-1.5 text-xs text-slate-300">
                {activeProject.acceptanceTests.map((t, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    {isProjectVerified ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                    ) : (
                      <Lock className="h-4 w-4 text-slate-500 shrink-0 mt-0.5" />
                    )}
                    <span>{t}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Deployment Instructions */}
            <div className="rounded-2xl border border-slate-800 bg-slate-950 p-5 space-y-3">
              <div className="flex items-center gap-2 text-cyan-400">
                <Cloud className="h-4 w-4" />
                <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                  {isEn ? 'Production Deployment Instructions:' : 'Instrukcja wdrożenia na produkcję:'}
                </h3>
              </div>
              <div className="space-y-1.5 text-xs font-mono bg-slate-900/90 p-3.5 rounded-xl border border-slate-800/80">
                {activeProject.deployInstructions.map((inst, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <span className="text-emerald-400 select-none font-bold">$</span>
                    <span className="text-slate-200">
                      {inst.split(' ').map((word, wIdx) => {
                        const isCmd = wIdx === 0;
                        const isFlag = word.startsWith('-');
                        const isEnv = word.includes('=');
                        let wColor = 'text-slate-300';
                        if (isCmd) wColor = 'text-sky-400 font-semibold';
                        else if (isFlag) wColor = 'text-amber-400';
                        else if (isEnv) wColor = 'text-purple-400';
                        return <span key={wIdx} className={`${wColor} mr-1`}>{word}</span>;
                      })}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Action Bar */}
            <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-800">
              <div className="text-xs text-slate-400">
                {isCompleted
                  ? isEn
                    ? 'Congratulations! This project has been verified and added to your portfolio.'
                    : 'Gratulacje! Ten projekt został pomyślnie zweryfikowany i dodany do Twojego portfolio.'
                  : isProjectVerified
                  ? isEn
                    ? 'All automated project tests passed! You can now mark the project complete.'
                    : 'Wszystkie testy automatyczne projektu zostały zaliczone! Możesz zatwierdzić projekt.'
                  : isEn
                  ? 'Write code in the verifier above and pass 100% of tests to unlock completion.'
                  : 'Aby odblokować zaliczenie projektu, napisz kod w weryfikatorze powyżej i zalicz 100% testów.'}
              </div>

              <button
                type="button"
                disabled={!isProjectVerified && !isCompleted}
                onClick={handleCompleteProject}
                className={`inline-flex items-center gap-2 px-6 py-3 rounded-xl text-xs font-bold transition-all shadow-lg ${
                  isCompleted
                    ? 'bg-slate-800 text-slate-300 border border-slate-700'
                    : isProjectVerified
                    ? 'bg-gradient-to-r from-indigo-600 to-cyan-500 hover:from-indigo-500 hover:to-cyan-400 text-white shadow-indigo-900/40'
                    : 'bg-slate-900 text-slate-500 border border-slate-800 cursor-not-allowed opacity-75'
                }`}
              >
                {isCompleted || isProjectVerified ? (
                  <CheckCircle2 className="h-4 w-4" />
                ) : (
                  <Lock className="h-4 w-4" />
                )}
                <span>
                  {isCompleted
                    ? isEn
                      ? 'Project verified & completed'
                      : 'Projekt zweryfikowany i zaliczony'
                    : isProjectVerified
                    ? isEn
                      ? `Complete project (+${activeProject.xpReward} XP)`
                      : `Zatwierdź ukończenie projektu (+${activeProject.xpReward} XP)`
                    : isEn
                    ? `Locked — pass project code tests (+${activeProject.xpReward} XP)`
                    : `Zablokowane — zalicz testy kodu projektu (+${activeProject.xpReward} XP)`}
                </span>
              </button>
            </div>

          </div>
        </div>

      </div>

    </div>
  );
};
