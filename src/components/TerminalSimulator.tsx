import {createLab,runLab,shortPath,root} from '../utils/terminalLab';
import {BranchGraph,TerminalPractice} from './TerminalPractice';
import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { soundManager } from '../utils/audioFx';
import { 
  Terminal as TerminalIcon, 
  Play, 
  RotateCcw, 
  CheckCircle2, 
  HelpCircle, 
  Sparkles, 
  Maximize2, 
  Minimize2,
  FolderTree,
  ShieldCheck,
  ChevronRight,
  Code
} from 'lucide-react';

interface TerminalLine {
  id: string;
  type: 'input' | 'output' | 'error' | 'success' | 'system';
  text: string;
}

interface Mission {
  id: string;
  title: string;
  description: string;
  expectedCommandRegex: RegExp;
  xpReward: number;
  completed: boolean;
  hint: string;
}

export const TerminalSimulator: React.FC = () => {
  const { currentUser, awardCustomXp, language } = useApp();
  const isEn = language === 'en';

  const [inputVal, setInputVal] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [historyIdx, setHistoryIdx] = useState<number>(-1);
  const [lab,setLab]=useState(()=>createLab(isEn));
  const currentPath=shortPath(lab.cwd);
  const isGitInitialized=lab.repo;
  const gitBranch=lab.branch;
  const insert=(cmd:string)=>{setInputVal(cmd);inputRef.current?.focus()};
  const [sessionCompletedIds, setSessionCompletedIds] = useState<string[]>([]);

  const missionsBase: Omit<Mission, 'completed'>[] = isEn
    ? [
        {
          id: 'm-1',
          title: 'Initialize Git Repository',
          description: 'Initialize a local version-control repository by running git init.',
          expectedCommandRegex: /^git\s+init(\s+.*)?$/i,
          xpReward: 40,
          hint: 'Type: git init',
        },
        {
          id: 'm-2',
          title: 'Stage Project Files',
          description: 'Add all project files to the Git staging area with git add .',
          expectedCommandRegex: /^git\s+add\s+(\.|\*|-A)$/i,
          xpReward: 40,
          hint: 'Type: git add .',
        },
        {
          id: 'm-3',
          title: 'Create First Commit',
          description: 'Record a snapshot with a clear commit message using git commit -m "feat: init"',
          expectedCommandRegex: /^git\s+commit\s+-m\s+["'].*["']$/i,
          xpReward: 50,
          hint: 'Type: git commit -m "feat: initial commit"',
        },
        {
          id: 'm-4',
          title: 'Create Feature Branch',
          description: 'Create and switch to a new branch named feature/auth.',
          expectedCommandRegex: /^git\s+(checkout\s+-b|switch\s+-c)\s+feature\/auth$/i,
          xpReward: 50,
          hint: 'Type: git checkout -b feature/auth',
        },
        {
          id: 'm-5',
          title: 'Run Automated Tests',
          description: 'Execute the unit test suite by running npm test.',
          expectedCommandRegex: /^npm\s+(test|run\s+test)$/i,
          xpReward: 60,
          hint: 'Type: npm test',
        },
      ]
    : [
        {
          id: 'm-1',
          title: 'Inicjalizacja repozytorium Git',
          description: 'Zainicjalizuj lokalne repozytorium kontroli wersji poleceniem git init.',
          expectedCommandRegex: /^git\s+init(\s+.*)?$/i,
          xpReward: 40,
          hint: 'Wpisz: git init',
        },
        {
          id: 'm-2',
          title: 'Dodanie plików do poczekalni (Staging)',
          description: 'Dodaj wszystkie pliki projektu do poczekalni poleceniem git add .',
          expectedCommandRegex: /^git\s+add\s+(\.|\*|-A)$/i,
          xpReward: 40,
          hint: 'Wpisz: git add .',
        },
        {
          id: 'm-3',
          title: 'Utworzenie pierwszego commita',
          description: 'Zapisz migawkę zmian z czytelnym komunikatem za pomocą git commit -m "feat: init"',
          expectedCommandRegex: /^git\s+commit\s+-m\s+["'].*["']$/i,
          xpReward: 50,
          hint: 'Wpisz: git commit -m "feat: initial commit"',
        },
        {
          id: 'm-4',
          title: 'Nowa gałąź developerska',
          description: 'Utwórz i przełącz się na nową gałąź feature/auth.',
          expectedCommandRegex: /^git\s+(checkout\s+-b|switch\s+-c)\s+feature\/auth$/i,
          xpReward: 50,
          hint: 'Wpisz: git checkout -b feature/auth',
        },
        {
          id: 'm-5',
          title: 'Uruchomienie testów automatycznych',
          description: 'Uruchom zestaw testów jednostkowych za pomocą npm test.',
          expectedCommandRegex: /^npm\s+(test|run\s+test)$/i,
          xpReward: 60,
          hint: 'Wpisz: npm test',
        },
      ];

  const claimed = currentUser.claimedRewards || [];
  const missions: Mission[] = missionsBase.map((m) => ({
    ...m,
    completed: claimed.includes(`terminal-mission-${m.id}`) || sessionCompletedIds.includes(m.id),
  }));

  const getBootLines = (english: boolean): TerminalLine[] =>
    english
      ? [
          { id: 'boot-1', type: 'system', text: 'FSDA · Bash & Git · Sandbox' },
          { id: 'boot-2', type: 'system', text: 'Type "help" to list available commands or complete the missions on the right.' },
          { id: 'boot-3', type: 'output', text: 'Project loaded in ~/app (Node.js v22.14, TypeScript v5.5, Git v2.43)' },
        ]
      : [
          { id: 'boot-1', type: 'system', text: 'FSDA · Bash & Git · Sandbox' },
          { id: 'boot-2', type: 'system', text: 'Wpisz "help" aby wyświetlić listę dostępnych komend lub wykonaj misje po prawej.' },
          { id: 'boot-3', type: 'output', text: 'Projekt załadowany w katalogu ~/app (Node.js v22.14, TypeScript v5.5, Git v2.43)' },
        ];

  const [lines, setLines] = useState<TerminalLine[]>(() => getBootLines(isEn));

  useEffect(() => {
    setLines((prev) => (prev.length === 3 && prev.every((l) => l.id.startsWith('boot-')) ? getBootLines(isEn) : prev));
  }, [isEn]);

  const terminalEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [lines]);

  const handleCommandSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cmd = inputVal.trim();
    if (!cmd) return;

    // Add to history
    setHistory((prev) => [...prev, cmd].slice(-150));
    setHistoryIdx(-1);

    // Echo input
    const inputLine: TerminalLine = {
      id: `in-${Date.now()}`,
      type: 'input',
      text: `${currentUser.email.split('@')[0]}@academy:${currentPath}${isGitInitialized ? ` (${gitBranch})` : ''}$ ${cmd}`,
    };

    const newOutputs: TerminalLine[] = [inputLine];

    const reward = () => {
      const completed:string[]=[];
      for(const mission of missions){
        if(mission.completed||!mission.expectedCommandRegex.test(cmd))continue;
        if(mission.id==='m-3'&&!missions.find(m=>m.id==='m-2')?.completed){
          newOutputs.push({id:'missing-'+Date.now(),type:'system',text:isEn?'Commit saved. Complete mission 2 before collecting XP for a commit.':'Commit zapisany. Aby otrzymać XP za commit, najpierw zalicz misję 2.'});
          continue;
        }
        const granted=awardCustomXp(mission.xpReward,
          (isEn?'Terminal Mission · ':'Misja terminalowa · ')+mission.title,
          'terminal-mission-'+mission.id,{command:cmd});
        if(granted){
          completed.push(mission.id);
          soundManager.playSuccess();
          newOutputs.push({id:'mission-'+mission.id,type:'success',text:'✓ '+mission.title+' +'+mission.xpReward+' XP'});
        }
      }
      if(completed.length)setSessionCompletedIds(prev=>[...prev,...completed]);
    };
    // Process Command Logic
    const parts = cmd.split(/\s+/);
    const mainCmd = parts[0]?.toLowerCase();
    const arg1 = parts[1];
    const arg2 = parts[2];

    switch (mainCmd) {
      case 'clear':
      case 'cls':
        setLines([]);
        setInputVal('');
        return;

      case 'help':
        newOutputs.push({
          id: `out-${Date.now()}-h`,
          type: 'output',
          text: isEn
            ? `Available commands:
  git <init|status|add|commit|branch|checkout|switch|log|diff|merge|push>  - Git version control CLI
  npm <run dev|test|build|install>                       - Node.js package manager
  docker <ps|images|compose up>                          - Container management
  mkdir [-p] dir · touch file · tree · cp file copy · mv file new
  echo "abc" > file · echo "def" >> file · rm file · rm -r dir · rmdir dir
  git switch -c feature/plan · git merge feature/plan · git merge --abort
  ls [-la]                                               - List directory contents
  cat <file>                                             - Print file contents (e.g. cat package.json)
  pwd                                                    - Print working directory
  cd <dir>                                               - Change working directory
  curl <url>                                             - Send an HTTP request
  whoami                                                 - Display active student info
  date                                                   - Current server timestamp
  clear                                                  - Clear terminal output`
            : `Dostępne polecenia:
  git <init|status|add|commit|branch|checkout|switch|log|diff|merge|push>  - Narzędzie kontroli wersji Git
  npm <run dev|test|build|install>                       - Menedżer pakietów Node.js
  docker <ps|images|compose up>                          - Zarządzanie kontenerami
  mkdir [-p] dir · touch file · tree · cp file copy · mv file new
  echo "abc" > file · echo "def" >> file · rm file · rm -r dir · rmdir dir
  git switch -c feature/plan · git merge feature/plan · git merge --abort
  ls [-la]                                               - Wyświetl zawartość katalogu
  cat <plik>                                             - Pokaż treść pliku (np. cat package.json)
  pwd                                                    - Wyświetl bieżącą ścieżkę
  cd <katalog>                                           - Zmień katalog roboczy
  curl <url>                                             - Wyślij zapytanie HTTP
  whoami                                                 - Pokaż dane aktywnego użytkownika
  date                                                   - Aktualny czas serwera
  clear                                                  - Wyczyść ekran terminala`,
        });
        break;

      case 'whoami':
        newOutputs.push({
          id: `out-${Date.now()}`,
          type: 'output',
          text: `${currentUser.name} <${currentUser.email}> (${isEn ? 'Role' : 'Rola'}: ${currentUser.role}, XP: ${currentUser.xp})`,
        });
        break;

      case 'date':
        newOutputs.push({ id: `out-${Date.now()}`, type: 'output', text: new Date().toUTCString() });
        break;

      case 'pwd': case 'ls': case 'tree': case 'cat': case 'cd': case 'mkdir':
      case 'touch': case 'echo': case 'cp': case 'mv': case 'rm': case 'rmdir': case 'git': {
        const result=runLab(lab,cmd,isEn);
        if(result.ok){
          setLab(result.state);
          if(mainCmd==='git' && (arg1!=='add'||result.state.index.size>0)) reward();
        }
        if(result.text)newOutputs.push({id:'out-'+Date.now(),type:!result.ok?'error':result.state.merge?.conflicts.size?'system':'output',text:result.text});
        break;
      }

      // NPM COMMANDS
      case 'npm':
        if(!lab.files.has(root+'/package.json')||!(lab.cwd===root||lab.cwd.startsWith(root+'/'))){
          newOutputs.push({id:'err-'+Date.now(),type:'error',text:'npm · package.json ?'});
        } else if (arg1 === 'test'||(arg1==='run'&&arg2==='test')) {
          reward();
          newOutputs.push({
            id: `out-${Date.now()}`,
            type: 'success',
            text: `TAP version 13
# Subtest: calculateLevel properly assigns starting tier
ok 1 - calculateLevel properly assigns starting tier
# Subtest: deductLife deducts 1 life on free tier
ok 2 - deductLife deducts 1 life on free tier
# Subtest: verifyAntiBotSubmission rejects bot
ok 3 - verifyAntiBotSubmission rejects bot
# Subtest: filterAndSortUsers filters by role
ok 4 - filterAndSortUsers filters by role
1..4
# tests 4 | suites 0 | pass 4 | fail 0 | duration_ms 42.1ms
✓ ${isEn ? 'All tests passed!' : 'Wszystkie testy zaliczone pomyślnie!'}`,
          });
        } else if (arg1 === 'run' && arg2 === 'dev') {
          newOutputs.push({
            id: `out-${Date.now()}`,
            type: 'success',
            text: `  VITE v5.4.2  ready in 184 ms

  ➜  Local:   http://localhost:3000/
  ➜  Network: use --host to expose
  ➜  press h + enter to show help`,
          });
        } else if (arg1 === 'run' && arg2 === 'build') {
          newOutputs.push({
            id: `out-${Date.now()}`,
            type: 'output',
            text: `vite v5.4.2 building for production...
✓ 48 modules transformed.
dist/index.html                   1.34 kB │ gzip:  0.62 kB
dist/assets/index-D7pX8s2.css     14.20 kB │ gzip:  3.84 kB
dist/assets/index-Bq829Lm.js     182.40 kB │ gzip: 54.12 kB
✓ built in 420ms`,
          });
        } else if (arg1 === 'install' || arg1 === 'i') {
          newOutputs.push({
            id: `out-${Date.now()}`,
            type: 'output',
            text: `added 14 packages, and audited 320 packages in 1s
found 0 vulnerabilities`,
          });
        } else {
          newOutputs.push({ id: `out-${Date.now()}`, type: 'output', text: `npm v10.8.2\n${isEn ? 'Usage' : 'Użyj'}: npm test, npm run dev, npm run build` });
        }
        break;

      // DOCKER COMMANDS
      case 'docker':
        if (arg1 === 'ps') {
          newOutputs.push({
            id: `out-${Date.now()}`,
            type: 'output',
            text: `CONTAINER ID   IMAGE                 COMMAND                  CREATED         STATUS         PORTS                    NAMES
8f92a1c0d4e3   postgres:16-alpine    "docker-entrypoint.s…"   2 hours ago     Up 2 hours     0.0.0.0:5432->5432/tcp   fsda-postgres
b4129e847c21   node:22-alpine        "docker-entrypoint.s…"   2 hours ago     Up 2 hours     0.0.0.0:3000->3000/tcp   fsda-webapp`,
          });
        } else if (arg1 === 'images') {
          newOutputs.push({
            id: `out-${Date.now()}`,
            type: 'output',
            text: `REPOSITORY   TAG         IMAGE ID       CREATED        SIZE
postgres     16-alpine   74839201bcde   2 weeks ago    412MB
node         22-alpine   839201abc123   3 weeks ago    188MB`,
          });
        } else {
          newOutputs.push({ id: `out-${Date.now()}`, type: 'output', text: `Docker Engine v26.1.4\n${isEn ? 'Usage' : 'Użyj'}: docker ps, docker images` });
        }
        break;

      case 'curl':
        if (!arg1) {
          newOutputs.push({ id: `err-${Date.now()}`, type: 'error', text: `${isEn ? 'Usage' : 'Użycie'}: curl http://localhost:3000/api/health` });
        } else {
          newOutputs.push({
            id: `out-${Date.now()}`,
            type: 'output',
            text: `HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8
Content-Length: 48

{"status":"ok","database":"connected","uptime":7420}`,
          });
        }
        break;

      default:
        newOutputs.push({
          id: `err-${Date.now()}`,
          type: 'error',
          text: isEn
            ? `bash: ${mainCmd}: command not found. Type "help" to list available commands.`
            : `bash: ${mainCmd}: nie znaleziono polecenia. Wpisz "help" aby zobaczyć dostępne komendy.`,
        });
        break;
    }

    setLines((prev) => [...prev, ...newOutputs].slice(-250));
    setInputVal('');
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (history.length === 0) return;
      const nextIdx = historyIdx === -1 ? history.length - 1 : Math.max(0, historyIdx - 1);
      setHistoryIdx(nextIdx);
      setInputVal(history[nextIdx] || '');
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIdx === -1) return;
      const nextIdx = historyIdx + 1;
      if (nextIdx >= history.length) {
        setHistoryIdx(-1);
        setInputVal('');
      } else {
        setHistoryIdx(nextIdx);
        setInputVal(history[nextIdx] || '');
      }
    } else if (e.key === 'Tab') {
      e.preventDefault();
      // Simple autocompletion
      const cmds = ['mkdir ', 'touch ', 'echo ', 'cp ', 'mv ', 'rm ', 'rmdir ', 'tree', 'pwd', 'cd ', 'git switch ', 'git merge ', 'git diff', 'git log', 'git status', 'git init', 'git add .', 'git commit -m "', 'git branch', 'npm test', 'npm run dev', 'docker ps', 'clear', 'cat package.json'];
      const match = cmds.find((c) => c.startsWith(inputVal.trim()));
      if (match) {
        setInputVal(match);
      }
    }
  };

  const completedMissionsCount = missions.filter((m) => m.completed).length;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <div className="flex items-center gap-2 text-cyan-400 text-xs font-bold uppercase tracking-wider mb-1">
            <TerminalIcon className="h-4 w-4" />
            <span>{isEn ? 'Interactive CLI Simulator' : 'Interaktywny Symulator Konsoli'}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            {isEn ? 'Browser Bash, Git & Docker Terminal' : 'Terminal Bash, Git & Docker w Przeglądarce'}
          </h1>
          <p className="text-sm text-slate-400 mt-1 max-w-2xl">
            {isEn
              ? 'Virtual session. Files and Git history reset when you leave. Commands do not affect your computer or GitHub.'
              : 'Sesja wirtualna. Pliki i historia Git znikają po wyjściu. Polecenia nie zmieniają plików na komputerze ani na GitHubie.'}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 rounded-xl bg-slate-900 border border-slate-800 px-3.5 py-2 text-xs">
            <Sparkles className="h-4 w-4 text-amber-400" />
            <div>
              <span className="font-bold text-white">{completedMissionsCount} / {missions.length}</span>
              <span className="text-slate-400 ml-1.5">{isEn ? 'missions' : 'misji'}</span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              if(!window.confirm(isEn?'Reset this virtual session? Files, commits and training badges will be lost. Earned XP stays.':'Zresetować sesję? Stracisz wirtualne pliki, commity i odznaki treningowe. Zdobyte XP zostanie.'))return;
              setLines([
                {
                  id: `r-${Date.now()}`,
                  type: 'system',
                  text: isEn ? 'Terminal reset to initial state.' : 'Terminal zresetowany do stanu początkowego.',
                },
              ]);
              setLab(createLab(isEn));
              setInputVal('');
              setHistory([]);
              setHistoryIdx(-1);
            }}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 transition-colors"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{isEn ? 'Reset' : 'Reset'}</span>
          </button>
        </div>
      </div>

      {/* Grid: Terminal + Missions Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Terminal Window (2 cols) */}
        <div className="min-w-0 lg:col-span-2 space-y-3">
        <div className="fsda-keep-dark rounded-2xl border border-slate-800 bg-[#0d1117] shadow-2xl overflow-hidden flex flex-col h-[440px] sm:h-[560px] max-w-full">
          
          {/* Terminal Window Top Bar */}
          <div className="px-3 sm:px-4 py-2.5 sm:py-3 bg-[#161b22] border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2 min-w-0">
              <div className="h-3 w-3 rounded-full bg-rose-500/80 shrink-0" />
              <div className="h-3 w-3 rounded-full bg-amber-500/80 shrink-0" />
              <div className="h-3 w-3 rounded-full bg-emerald-500/80 shrink-0" />
              <span className="text-xs font-mono text-slate-400 ml-1 sm:ml-2 truncate max-w-[150px] sm:max-w-none">bash — student@academy:~/app</span>
            </div>
            <div className="flex items-center gap-2 text-[11px] font-mono text-slate-400 shrink-0">
              {isGitInitialized && (
                <span className="bg-indigo-950/80 border border-indigo-500/30 text-indigo-300 px-2 py-0.5 rounded text-[10px] sm:text-xs">
                  git: ({gitBranch})
                </span>
              )}
              <span className="text-slate-400 hidden sm:inline">UTF-8</span>
            </div>
          </div>

          {/* Terminal Body */}
          <div 
            className="flex-1 p-3 sm:p-4 font-mono text-xs overflow-y-auto space-y-1.5 select-text"
            onClick={() => inputRef.current?.focus()}
          >
            {lines.map((l) => (
              <div key={l.id} className="leading-relaxed whitespace-pre-wrap break-words">
                {l.type === 'system' && (
                  <span className="text-slate-400 italic">{l.text}</span>
                )}
                {l.type === 'input' && (
                  <span className="text-emerald-400 font-semibold">{l.text}</span>
                )}
                {l.type === 'output' && (
                  <span className="text-slate-300">{l.text}</span>
                )}
                {l.type === 'success' && (
                  <span className="text-emerald-300 font-bold">{l.text}</span>
                )}
                {l.type === 'error' && (
                  <span className="text-rose-400 font-semibold">{l.text}</span>
                )}
              </div>
            ))}

            {/* Input Line */}
            <form onSubmit={handleCommandSubmit} className="flex flex-wrap sm:flex-nowrap items-baseline gap-1.5 pt-1">
              <span className="text-emerald-400 font-bold text-xs break-all shrink-0">
                {currentUser.email.split('@')[0]}@academy:{currentPath}{isGitInitialized ? ` (${gitBranch})` : ''}$
              </span>
              <input
                ref={inputRef}
                type="text"
                autoFocus
                value={inputVal}
                onChange={(e) => setInputVal(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={isEn ? 'Enter a command...' : 'Wpisz komendę...'}
                className="flex-1 min-w-[120px] bg-transparent text-white focus:outline-none caret-cyan-400 text-xs font-mono"
              />
            </form>
            <div ref={terminalEndRef} />
          </div>

          {/* Quick Command Hints Bar */}
          <div className="px-4 py-2 border-t border-slate-800/80 bg-[#161b22]/80 flex flex-wrap gap-2 text-[11px] font-mono">
            <span className="text-slate-400">{isEn ? 'Quick commands:' : 'Szybkie komendy:'}</span>
            {['git status', 'git add .', 'git commit -m "feat: init"', 'npm test', 'npm run dev', 'docker ps', 'ls -la', 'clear'].map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => {
                  setInputVal(c);
                  inputRef.current?.focus();
                }}
                className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 hover:text-cyan-300 hover:bg-slate-700 transition-colors"
              >
                {c}
              </button>
            ))}
          </div>

        </div>

        <BranchGraph s={lab} en={isEn} insert={insert}/>
        </div>
        {/* Missions & Guided Tasks Panel (1 col) */}
        <div className="space-y-4 min-w-0">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                <h3 className="text-sm font-bold text-white">{isEn ? 'Terminal Missions (+XP)' : 'Misje Konsolowe (+XP)'}</h3>
              </div>
              <span className="text-xs font-mono text-indigo-400 font-bold">
                +{missions.reduce((acc, m) => acc + (m.completed ? m.xpReward : 0), 0)} XP
              </span>
            </div>

            <div className="space-y-3">
              {missions.map((m, idx) => (
                <div
                  key={m.id}
                  className={`p-3.5 rounded-xl border transition-all ${
                    m.completed
                      ? 'bg-emerald-950/20 border-emerald-500/40'
                      : 'bg-slate-950/70 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className={`text-[10px] font-mono px-1.5 py-0.2 rounded font-bold ${
                          m.completed ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-800 text-slate-400'
                        }`}>
                          #{idx + 1}
                        </span>
                        <h4 className={`text-xs font-bold ${m.completed ? 'text-emerald-200 line-through' : 'text-white'}`}>
                          {m.title}
                        </h4>
                      </div>
                      <p className="text-[11px] text-slate-400 leading-relaxed">
                        {m.description}
                      </p>
                    </div>

                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 shrink-0">
                      +{m.xpReward} XP
                    </span>
                  </div>

                  {!m.completed && (
                    <div className="mt-2.5 pt-2 border-t border-slate-800/80 flex items-center justify-between text-[11px]">
                      <span className="text-slate-400 font-mono text-[10px]">{m.hint}</span>
                      <button
                        type="button"
                        onClick={() => {
                          const cmd = m.hint.replace(/^(Wpisz|Type):\s*/i, '');
                          setInputVal(cmd);
                          inputRef.current?.focus();
                        }}
                        className="text-cyan-400 hover:text-cyan-300 font-semibold"
                      >
                        {isEn ? 'Paste >' : 'Wklej >'}
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          <TerminalPractice s={lab} en={isEn} insert={insert}/>
          {/* Quick Cheat Sheet Card */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-4 text-xs text-slate-400 space-y-2">
            <div className="font-bold text-slate-200 flex items-center gap-1.5">
              <Code className="h-3.5 w-3.5 text-cyan-400" />
              <span>{isEn ? 'Terminal Keyboard Shortcuts:' : 'Skróty klawiszowe terminala:'}</span>
            </div>
            <ul className="space-y-1 text-[11px]">
              <li><kbd className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 font-mono">Tab</kbd> — {isEn ? 'Smart command autocomplete' : 'Inteligentne autouzupełnianie poleceń'}</li>
              <li><kbd className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 font-mono">↑ / ↓</kbd> — {isEn ? 'Browse command history' : 'Przewijanie historii komend'}</li>
              <li><kbd className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 font-mono">clear</kbd> — {isEn ? 'Clear terminal screen buffer' : 'Czyszczenie bufora ekranu'}</li>
            </ul>
          </div>

        </div>

      </div>

    </div>
  );
};
