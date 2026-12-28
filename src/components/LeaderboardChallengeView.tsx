import React, { useState, useMemo } from 'react';
import { XpBoard } from './XpBoard';
import { confirmedRewards } from '../utils/confirmedRewards';
import { useApp } from '../context/AppContext';
import {
  DAILY_CHALLENGES,
  getLocalizedDailyChallenges,
  evaluateDailyChallenge,
  ChallengeEvalResult,
} from '../utils/developerSimulators';
import {
  Sparkles,
  CheckCircle2,
  XCircle,
  Play,
  Code2,
  Trophy,
  RotateCcw,
} from 'lucide-react';

type ArenaView = 'ranking' | 'kata';

export const LeaderboardChallengeView: React.FC = () => {
  const { currentUser, awardCustomXp, language, firebaseUid } = useApp();
  const rewards = confirmedRewards(currentUser, firebaseUid);
  const isEn = language === 'en';

  const [activeView, setActiveView] = useState<ArenaView>('ranking');

  const dailyChallenges = useMemo(
    () => getLocalizedDailyChallenges(language),
    [language]
  );

  const [selectedChallengeId, setSelectedChallengeId] = useState<string>(DAILY_CHALLENGES[0].id);
  const activeChallenge =
    dailyChallenges.find((c) => c.id === selectedChallengeId) || dailyChallenges[0];

  const [codeMap, setCodeMap] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    DAILY_CHALLENGES.forEach((c) => {
      initial[c.id] = c.starterCode;
    });
    return initial;
  });

  const [evalResult, setEvalResult] = useState<ChallengeEvalResult | null>(null);
  // Local tests are feedback only. A reward appears after the profile confirms it.
  const solvedIds = dailyChallenges
    .filter((challenge) => rewards.has(`daily-${challenge.id}`))
    .map((challenge) => challenge.id);

  const handleRunTests = () => {
    const userCode = codeMap[activeChallenge.id] || '';
    const res = evaluateDailyChallenge(activeChallenge, userCode, language);
    setEvalResult(res);

    if (res.passedAll && !solvedIds.includes(activeChallenge.id)) {
      awardCustomXp(
        activeChallenge.xpReward,
        isEn
          ? `Solved Daily Challenge: ${activeChallenge.title}`
          : `Rozwiązano Wyzwanie Dnia: ${activeChallenge.title}`,
        `daily-${activeChallenge.id}`,
        { code: userCode }
      );
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      {/* Header & Clean Two-View Switcher */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-800 pb-6">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-amber-400">
            {isEn ? 'Competition · Weekly Leagues & Daily Kata' : 'Rywalizacja · Ligi Tygodniowe i Wyzwanie Dnia'}
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            {activeView === 'ranking'
              ? isEn
                ? 'XP Leaderboard & Leagues'
                : 'Ranking XP i Ligi Tygodniowe'
              : isEn
              ? 'Daily Coding Challenge (Kata)'
              : 'Wyzwanie Dnia (Daily Kata)'}
          </h1>
          <p className="text-sm text-slate-400 max-w-2xl">
            {activeView === 'ranking'
              ? isEn
                ? 'Track your weekly promotion forecast, chase the next spot in Top 50, and climb toward the Diamond League.'
                : 'Śledź swoją prognozę awansu, wyprzedzaj kolejnych kursantów w Top 50 i wspinaj się do Ligi Diamentowej.'
              : isEn
              ? 'Solve short algorithmic JavaScript challenges to earn verified bonus XP toward your weekly league.'
              : 'Rozwiązuj krótkie zadania algorytmiczne w JavaScript, aby zdobywać dodatkowe XP do ligi tygodniowej.'}
          </p>
        </div>

        <div
          role="tablist"
          aria-label={isEn ? 'Leaderboard sections' : 'Sekcje rankingu'}
          className="inline-flex items-center gap-1 rounded-xl border border-slate-800 bg-slate-900 p-1 self-start md:self-auto shrink-0"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeView === 'ranking'}
            onClick={() => setActiveView('ranking')}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeView === 'ranking'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/70'
            }`}
          >
            <Trophy className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{isEn ? 'Ranking & Leagues' : 'Ranking i Ligi'}</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeView === 'kata'}
            onClick={() => setActiveView('kata')}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
              activeView === 'kata'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/70'
            }`}
          >
            <Code2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>
              {isEn ? 'Daily Kata' : 'Wyzwanie Dnia'} ({solvedIds.length}/{dailyChallenges.length})
            </span>
          </button>
        </div>
      </div>

      {/* Main Content */}
      {activeView === 'ranking' ? (
        <XpBoard
          key={firebaseUid || 'guest'}
          onOpenDailyKata={() => setActiveView('kata')}
        />
      ) : (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
            <div className="flex items-center gap-2.5">
              <Code2 className="h-5 w-5 text-cyan-400 shrink-0" aria-hidden="true" />
              <div>
                <h2 className="text-base font-bold text-white">
                  {activeChallenge.title}
                </h2>
                <p className="text-xs text-slate-400 tabular-nums">
                  {isEn
                    ? `Bonus reward: +${activeChallenge.xpReward} XP · Completed ${solvedIds.length}/${dailyChallenges.length}`
                    : `Nagroda: +${activeChallenge.xpReward} XP · Zaliczone ${solvedIds.length}/${dailyChallenges.length}`}
                </p>
              </div>
            </div>

            {solvedIds.includes(activeChallenge.id) && (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{isEn ? 'Solved' : 'Zaliczone'}</span>
              </span>
            )}
          </div>

          <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
            {dailyChallenges.map((ch, idx) => {
              const isSolved = solvedIds.includes(ch.id);
              const isActive = ch.id === activeChallenge.id;
              return (
                <button
                  key={ch.id}
                  type="button"
                  title={ch.title}
                  onClick={() => {
                    setSelectedChallengeId(ch.id);
                    setEvalResult(null);
                  }}
                  className={`flex items-center justify-center gap-1 px-2.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer tabular-nums ${
                    isActive
                      ? 'bg-indigo-600 text-white'
                      : isSolved
                      ? 'bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 hover:bg-emerald-900/50'
                      : 'bg-slate-950 border border-slate-800 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <span>#{idx + 1}</span>
                  {isSolved && <CheckCircle2 className="h-3 w-3 shrink-0" aria-hidden="true" />}
                </button>
              );
            })}
          </div>

          <p className="text-sm text-slate-300 leading-relaxed max-w-[75ch]">
            {activeChallenge.description}
          </p>

          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="daily-challenge-editor" className="text-xs font-semibold text-slate-300">
                {isEn ? 'Your JavaScript solution:' : 'Twój kod JavaScript:'}
              </label>
              <button
                type="button"
                onClick={() => {
                  setCodeMap((prev) => ({ ...prev, [activeChallenge.id]: activeChallenge.starterCode }));
                  setEvalResult(null);
                }}
                className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                <span>{isEn ? 'Reset starter' : 'Resetuj kod'}</span>
              </button>
            </div>
            <textarea
              id="daily-challenge-editor"
              rows={9}
              spellCheck={false}
              value={codeMap[activeChallenge.id] || ''}
              onChange={(e) =>
                setCodeMap((prev) => ({ ...prev, [activeChallenge.id]: e.target.value }))
              }
              className="w-full rounded-xl border border-slate-800 bg-slate-950 p-4 font-mono text-xs sm:text-sm text-cyan-200 focus:border-indigo-500 focus:outline-none leading-relaxed"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleRunTests}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 px-5 py-2.5 text-xs font-bold text-white transition-colors whitespace-nowrap cursor-pointer"
            >
              <Play className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{isEn ? 'Run unit tests' : 'Uruchom testy jednostkowe'}</span>
            </button>

            <span className="text-xs font-mono text-indigo-300 tabular-nums inline-flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>
                {isEn
                  ? `Reward: +${activeChallenge.xpReward} XP`
                  : `Nagroda: +${activeChallenge.xpReward} XP`}
              </span>
            </span>
          </div>

          {evalResult && (
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-2.5">
              {evalResult.error ? (
                <p className="text-xs text-rose-400 font-mono">{evalResult.error}</p>
              ) : (
                <div className="space-y-2">
                  {evalResult.results.map((r, i) => (
                    <div key={i} className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                      <span className="text-slate-300">{r.inputDesc}</span>
                      <span
                        className={`inline-flex items-center gap-1 font-bold ${
                          r.passed ? 'text-emerald-400' : 'text-rose-400'
                        }`}
                      >
                        {r.passed ? (
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        ) : (
                          <XCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        )}
                        {r.passed
                          ? `OK (${r.actual})`
                          : isEn
                          ? `Got ${r.actual}, expected ${r.expected}`
                          : `Otrzymano ${r.actual}, oczekiwano ${r.expected}`}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
