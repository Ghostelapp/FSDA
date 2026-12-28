import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDownRight,
  ArrowUpRight,
  Award,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Clock,
  Code2,
  Crosshair,
  Crown,
  Eye,
  EyeOff,
  Flame,
  Gem,
  History,
  Info,
  LogIn,
  Medal,
  Minus,
  RefreshCw,
  Search,
  Shield,
  Trophy,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { fetchXpBoard } from '../firebase';
import {
  calendar,
  thresholds,
  tiers,
  type BoardResponse,
  type Period,
  type XpSource,
} from '../utils/xpBoard';
import {
  getAliasVisual,
  getLeagueProgress,
  getStandingSummary,
  getWeekResetCountdown,
  summarizeXpHistory,
} from '../utils/xpBoardInsights';

interface XpBoardProps {
  onOpenDailyKata?: () => void;
}

const LEAGUE_STYLES = [
  {
    text: 'text-amber-500',
    softBg: 'bg-amber-500/10',
    ring: 'border-amber-500/35',
    bar: 'bg-amber-500',
    icon: Shield,
  },
  {
    text: 'text-slate-300',
    softBg: 'bg-slate-400/10',
    ring: 'border-slate-400/35',
    bar: 'bg-slate-300',
    icon: Medal,
  },
  {
    text: 'text-yellow-400',
    softBg: 'bg-yellow-400/10',
    ring: 'border-yellow-400/35',
    bar: 'bg-yellow-400',
    icon: Award,
  },
  {
    text: 'text-emerald-400',
    softBg: 'bg-emerald-400/10',
    ring: 'border-emerald-400/35',
    bar: 'bg-emerald-400',
    icon: Gem,
  },
  {
    text: 'text-sky-400',
    softBg: 'bg-sky-400/10',
    ring: 'border-sky-400/35',
    bar: 'bg-sky-400',
    icon: Crown,
  },
] as const;

const SOURCE_BAR_COLORS: Record<XpSource, string> = {
  lesson: 'bg-indigo-500',
  exercise: 'bg-emerald-500',
  project: 'bg-sky-500',
  practice: 'bg-amber-500',
  activity: 'bg-violet-500',
  ad: 'bg-teal-500',
  shop: 'bg-slate-500',
};

export const XpBoard: React.FC<XpBoardProps> = ({ onOpenDailyKata }) => {
  const { currentUser, firebaseUid, language, setActiveTab } = useApp();
  const en = language === 'en';
  const names = tiers[en ? 'en' : 'pl'];
  const sources: Record<XpSource, string> = en
    ? {
        exercise: 'Exercise',
        lesson: 'Lesson',
        project: 'Project',
        activity: 'Activity',
        practice: 'Practice',
        shop: 'Shop',
        ad: 'Ad',
      }
    : {
        exercise: 'Ćwiczenie',
        lesson: 'Lekcja',
        project: 'Projekt',
        activity: 'Aktywność',
        practice: 'Trening',
        shop: 'Sklep',
        ad: 'Reklama',
      };

  const [period, setPeriod] = useState<Period>('week');
  const [data, setData] = useState<BoardResponse>();
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);
  const [revision, refresh] = React.useReducer((n: number) => n + 1, 0);
  const [nowTs, setNowTs] = useState(() => Date.now());
  const [leagueFilter, setLeagueFilter] = useState<number | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showRules, setShowRules] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [highlightMe, setHighlightMe] = useState(false);

  const ticket = useRef(0);
  const myRowRef = useRef<HTMLTableRowElement | null>(null);

  // Keep countdown & Warsaw day boundary fresh
  useEffect(() => {
    let day = calendar(Date.now()).day;
    const timer = window.setInterval(() => {
      const now = Date.now();
      setNowTs(now);
      if (firebaseUid) {
        const current = calendar(now).day;
        if (day !== current) {
          day = current;
          refresh();
        }
      }
    }, 30000);
    return () => window.clearInterval(timer);
  }, [firebaseUid]);

  const load = useCallback(
    async (visible?: boolean) => {
      if (!firebaseUid) return;
      const id = ++ticket.current;
      setBusy(true);
      setError(false);
      try {
        const result = await fetchXpBoard(firebaseUid, period, visible);
        if (id === ticket.current) setData(result);
      } catch {
        if (id === ticket.current) {
          setError(true);
          setData(undefined);
        }
      } finally {
        if (id === ticket.current) setBusy(false);
      }
    },
    [firebaseUid, period]
  );

  useEffect(() => {
    void load();
    return () => {
      ticket.current++;
    };
  }, [load, revision, currentUser.xp]);

  const countdown = useMemo(() => getWeekResetCountdown(nowTs), [nowTs]);
  const self = data?.self;

  const leagueProgress = useMemo(
    () => (self ? getLeagueProgress(self.weekly, self.league) : null),
    [self]
  );

  const standing = useMemo(
    () => (self && data ? getStandingSummary(data.rows, self, period) : null),
    [data, self, period]
  );

  const historySummary = useMemo(
    () => (self ? summarizeXpHistory(self.history) : []),
    [self]
  );

  const filteredRows = useMemo(() => {
    if (!data) return [];
    const q = searchQuery.trim().toLowerCase();
    return data.rows.filter((row) => {
      if (leagueFilter !== 'all' && row.league !== leagueFilter) return false;
      if (q && !row.alias.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [data, leagueFilter, searchQuery]);

  const handleJumpToMe = () => {
    setLeagueFilter('all');
    setSearchQuery('');
    window.requestAnimationFrame(() => {
      myRowRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setHighlightMe(true);
      window.setTimeout(() => setHighlightMe(false), 1800);
    });
  };

  const handleOpenSignIn = () => {
    window.dispatchEvent(new CustomEvent('akademia:open-auth-modal'));
  };

  const periodLabels: Record<Period, string> = en
    ? { day: 'Today', week: 'This week', total: 'All time' }
    : { day: 'Dzisiaj', week: 'Ten tydzień', total: 'Ogólny' };

  const formatCountdown = () =>
    en
      ? `${countdown.days}d ${countdown.hours}h ${countdown.minutes}m`
      : `${countdown.days} dni ${countdown.hours} godz. ${countdown.minutes} min`;

  // Signed-out guest view: clear preview of the 5-tier league ladder + real sign-in CTA
  if (!firebaseUid) {
    return (
      <section className="rounded-2xl border border-slate-800 bg-slate-900/90 overflow-hidden">
        <div className="p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6 border-b border-slate-800">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-medium text-amber-400">
              {en ? 'Weekly XP Leagues · Top 50' : 'Tygodniowe Ligi XP · Top 50'}
            </p>
            <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              {en
                ? 'Compete across 5 leagues and climb every Monday'
                : 'Rywalizuj w 5 ligach i awansuj w każdy poniedziałek'}
            </h2>
            <p className="text-sm text-slate-400 leading-relaxed">
              {en
                ? 'Sign in to unlock the live Top 50 leaderboard, track your weekly promotion forecast, and compare your progress with other learners under a private random alias.'
                : 'Zaloguj się, aby zobaczyć żywy ranking Top 50, sprawdzać swoją prognozę awansu na poniedziałek i rywalizować z innymi kursantami pod losowym pseudonimem.'}
            </p>
          </div>
          <button
            type="button"
            onClick={handleOpenSignIn}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 px-5 py-3 text-sm font-semibold text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <LogIn className="h-4 w-4 shrink-0" />
            <span>{en ? 'Sign in to view ranking' : 'Zaloguj się, aby zobaczyć ranking'}</span>
          </button>
        </div>

        <div className="p-6 sm:p-8 grid grid-cols-2 sm:grid-cols-5 gap-3">
          {names.map((tierName, idx) => {
            const style = LEAGUE_STYLES[idx];
            const TierIcon = style.icon;
            return (
              <div
                key={tierName}
                className="rounded-xl border border-slate-800 bg-slate-950/70 p-4 flex flex-col gap-2"
              >
                <TierIcon className={`h-5 w-5 ${style.text}`} aria-hidden="true" />
                <span className="text-sm font-semibold text-white">{tierName}</span>
                <span className="text-xs font-mono text-slate-400 tabular-nums">
                  {thresholds[idx]}+ XP / {en ? 'wk' : 'tydz.'}
                </span>
              </div>
            );
          })}
        </div>
      </section>
    );
  }

  const currentLeagueStyle = LEAGUE_STYLES[leagueProgress?.currentLeague ?? 0];
  const CurrentLeagueIcon = currentLeagueStyle.icon;

  // Arrange podium visually as #2, #1, #3 when 3 players exist
  const podiumOrder =
    standing && standing.podium.length === 3
      ? [standing.podium[1], standing.podium[0], standing.podium[2]]
      : standing?.podium ?? [];

  return (
    <section className="space-y-6 min-w-0">
      {/* Top Toolbar: Period Switcher + Live Reset Countdown + Refresh */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="group"
          aria-label={en ? 'Ranking period' : 'Okres rankingu'}
          className="inline-flex items-center gap-1 rounded-xl border border-slate-800 bg-slate-900 p-1"
        >
          {(['day', 'week', 'total'] as const).map((p) => {
            const active = p === period;
            return (
              <button
                key={p}
                type="button"
                disabled={busy}
                aria-pressed={active}
                onClick={() => {
                  if (p !== period) {
                    setData(undefined);
                    setLeagueFilter('all');
                    setPeriod(p);
                  }
                }}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60 ${
                  active
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/70'
                }`}
              >
                {periodLabels[p]}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400">
          <div className="inline-flex items-center gap-1.5 tabular-nums">
            <Clock className="h-3.5 w-3.5 text-amber-400 shrink-0" aria-hidden="true" />
            <span>
              {en ? 'Week closes in' : 'Koniec tygodnia za'}{' '}
              <strong className="font-mono text-slate-200">{formatCountdown()}</strong>
            </span>
          </div>

          <button
            type="button"
            disabled={busy}
            onClick={() => refresh()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${busy ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span>{en ? 'Refresh' : 'Odśwież'}</span>
          </button>
        </div>
      </div>

      {/* Error State */}
      {error && (
        <div
          role="alert"
          className="rounded-2xl border border-rose-500/35 bg-rose-950/20 px-5 py-4 flex flex-wrap items-center justify-between gap-3 text-sm text-rose-200"
        >
          <span>
            {en
              ? 'Could not load the latest leaderboard standings. Please retry.'
              : 'Nie udało się potwierdzić wyników rankingu. Spróbuj odświeżyć.'}
          </span>
          <button
            type="button"
            onClick={() => refresh()}
            className="rounded-lg bg-rose-600 hover:bg-rose-500 px-3.5 py-1.5 text-xs font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            {en ? 'Try again' : 'Spróbuj ponownie'}
          </button>
        </div>
      )}

      {/* Loading Skeleton (Initial Load or Period Switch) */}
      {busy && !data && !error && (
        <div role="status" aria-label={en ? 'Loading leaderboard' : 'Ładowanie rankingu'} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-px rounded-2xl border border-slate-800 bg-slate-800 overflow-hidden">
            {[0, 1, 2, 3].map((idx) => (
              <div key={idx} className="bg-slate-900 p-5 space-y-2.5 animate-pulse">
                <div className="h-3 w-24 rounded bg-slate-800" />
                <div className="h-6 w-32 rounded bg-slate-800" />
                <div className="h-3 w-40 rounded bg-slate-800/70" />
              </div>
            ))}
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-900 overflow-hidden divide-y divide-slate-800/80">
            {[0, 1, 2, 3, 4, 5].map((idx) => (
              <div key={idx} className="h-12 px-5 flex items-center justify-between gap-4 animate-pulse">
                <div className="flex items-center gap-3">
                  <div className="h-4 w-7 rounded bg-slate-800" />
                  <div className="h-7 w-7 rounded-full bg-slate-800" />
                  <div className="h-4 w-28 rounded bg-slate-800" />
                </div>
                <div className="h-4 w-16 rounded bg-slate-800" />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Loaded Content */}
      {self && data && leagueProgress && standing && (
        <>
          {/* 1. Personal Standing & League KPI Strip (Single-Elevation, Hairline-Divided) */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900 overflow-hidden">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-800">
              {/* Cell 1: Current League & Forecast */}
              <div className="p-5 space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
                  <span>{en ? 'Your league' : 'Twoja liga'}</span>
                  <span
                    className={`inline-flex items-center gap-1 font-medium ${
                      leagueProgress.movement === 'promotion'
                        ? 'text-emerald-400'
                        : leagueProgress.movement === 'demotion'
                        ? 'text-amber-400'
                        : 'text-slate-300'
                    }`}
                  >
                    {leagueProgress.movement === 'promotion' ? (
                      <>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{en ? 'Promotion' : 'Awans'}</span>
                      </>
                    ) : leagueProgress.movement === 'demotion' ? (
                      <>
                        <ArrowDownRight className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{en ? 'Risk of drop' : 'Strefa spadku'}</span>
                      </>
                    ) : (
                      <>
                        <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{en ? 'Holding' : 'Utrzymanie'}</span>
                      </>
                    )}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <CurrentLeagueIcon className={`h-5 w-5 shrink-0 ${currentLeagueStyle.text}`} aria-hidden="true" />
                  <span className="text-xl font-bold text-white tracking-tight">
                    {names[leagueProgress.currentLeague]}
                  </span>
                </div>
                <p className="text-xs text-slate-400 tabular-nums">
                  {en ? 'Monday forecast:' : 'Prognoza na poniedziałek:'}{' '}
                  <span className="text-slate-200 font-medium">
                    {names[leagueProgress.projectedLeague]}
                  </span>
                </p>
              </div>

              {/* Cell 2: Selected Period Score & Rank */}
              <div className="p-5 space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
                  <span>
                    {en ? 'Score' : 'Wynik'} · {periodLabels[period]}
                  </span>
                  {standing.myRow ? (
                    <span className="font-mono font-semibold text-indigo-300 tabular-nums">
                      #{standing.myRow.rank}
                      {standing.topPercentile !== null ? ` · Top ${standing.topPercentile}%` : ''}
                    </span>
                  ) : standing.projectedPrivateRank !== null ? (
                    <span className="font-mono text-slate-400 tabular-nums">
                      ~#{standing.projectedPrivateRank}
                    </span>
                  ) : null}
                </div>
                <div className="text-2xl font-bold font-mono text-white tabular-nums tracking-tight">
                  {standing.myScore.toLocaleString(en ? 'en-US' : 'pl-PL')}{' '}
                  <span className="text-sm font-sans font-semibold text-slate-400">XP</span>
                </div>
                <p className="text-xs text-slate-400 truncate">
                  {standing.myRow && standing.rivalAhead ? (
                    <>
                      <span className="font-mono text-emerald-400 font-semibold tabular-nums">
                        +{standing.rivalAhead.xpToOvertake} XP
                      </span>{' '}
                      {en
                        ? `to pass #${standing.rivalAhead.rank}`
                        : `do wyprzedzenia #${standing.rivalAhead.rank}`}
                    </>
                  ) : standing.myRow?.rank === 1 ? (
                    <span className="text-amber-300 font-medium">
                      {en ? 'Leading the board right now' : 'Prowadzisz w tym rankingu'}
                    </span>
                  ) : !self.alias && standing.projectedPrivateRank !== null ? (
                    <span>
                      {en
                        ? `Would rank #${standing.projectedPrivateRank} if shared`
                        : `Dałoby to #${standing.projectedPrivateRank} miejsce po dołączeniu`}
                    </span>
                  ) : (
                    <span>
                      {en
                        ? `${self.previous} XP earned last week`
                        : `${self.previous} XP zdobyte w zeszłym tygodniu`}
                    </span>
                  )}
                </p>
              </div>

              {/* Cell 3: Next League Target */}
              <div className="p-5 space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
                  <span>{en ? 'Weekly target' : 'Cel tygodniowy'}</span>
                  <span className="font-mono text-slate-300 tabular-nums">
                    {self.weekly} XP
                  </span>
                </div>
                {leagueProgress.nextLeagueIndex !== null ? (
                  <>
                    <div className="text-xl font-bold text-white tracking-tight tabular-nums">
                      {leagueProgress.xpToNextLeague} XP{' '}
                      <span className="text-xs font-medium text-slate-400">
                        {en ? 'to' : 'do'} {names[leagueProgress.nextLeagueIndex]}
                      </span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden mt-2">
                      <div
                        style={{ width: `${leagueProgress.segmentProgressPct}%` }}
                        className={`h-full rounded-full transition-all duration-300 ${
                          LEAGUE_STYLES[leagueProgress.nextLeagueIndex].bar
                        }`}
                      />
                    </div>
                  </>
                ) : (
                  <>
                    <div className="text-xl font-bold text-sky-300 tracking-tight">
                      {en ? 'Max league secured' : 'Maksymalna liga'}
                    </div>
                    <p className="text-xs text-slate-400">
                      {en ? '900+ XP weekly Diamond tier reached' : 'Osiągnięto próg 900+ XP (Diament)'}
                    </p>
                  </>
                )}
              </div>

              {/* Cell 4: Opt-in / Privacy Control */}
              <div className="p-5 flex flex-col justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
                    <span>{en ? 'Visibility' : 'Widoczność'}</span>
                    <span className="font-mono text-slate-300 truncate max-w-[130px]">
                      {self.alias || (en ? 'Private' : 'Prywatny')}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 leading-snug">
                    {self.alias
                      ? en
                        ? 'Your random alias and league are visible in Top 50.'
                        : 'Twój losowy pseudonim i liga są widoczne w Top 50.'
                      : en
                      ? 'Opt in to appear in Top 50 under a random alias.'
                      : 'Dołącz, aby pojawić się w Top 50 pod losowym aliasem.'}
                  </p>
                </div>

                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void load(!self.alias)}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60 ${
                    self.alias
                      ? 'border border-slate-700 bg-slate-950 text-slate-200 hover:bg-slate-800'
                      : 'bg-indigo-600 hover:bg-indigo-500 text-white'
                  }`}
                >
                  {self.alias ? (
                    <>
                      <EyeOff className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{en ? 'Hide my scores' : 'Ukryj moje wyniki'}</span>
                    </>
                  ) : (
                    <>
                      <Eye className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{en ? 'Join leaderboard' : 'Dołącz do rankingu'}</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Interactive 5-Tier League Ladder Strip */}
            <div className="border-t border-slate-800 bg-slate-950/60 px-5 py-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-300">
                  {en ? 'Weekly League Ladder' : 'Drabinka lig tygodniowych'}
                </span>
                <button
                  type="button"
                  onClick={() => setShowRules((v) => !v)}
                  aria-expanded={showRules}
                  className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-white transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Info className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{en ? 'How leagues work' : 'Zasady awansu i spadku'}</span>
                  {showRules ? (
                    <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                </button>
              </div>

              {/* Progress Track + 5 Nodes */}
              <div className="space-y-2">
                <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                  <div
                    style={{ width: `${leagueProgress.ladderProgressPct}%` }}
                    className="h-full rounded-full bg-gradient-to-r from-amber-500 via-emerald-400 to-sky-400 transition-all duration-300"
                  />
                </div>
                <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
                  {names.map((tierName, idx) => {
                    const style = LEAGUE_STYLES[idx];
                    const TierIcon = style.icon;
                    const reached = leagueProgress.projectedLeague >= idx;
                    const isProjected = leagueProgress.projectedLeague === idx;
                    const isCurrent = leagueProgress.currentLeague === idx;

                    return (
                      <div
                        key={tierName}
                        className={`rounded-lg border px-2 py-2 sm:px-3 transition-colors ${
                          isProjected
                            ? `${style.ring} ${style.softBg}`
                            : 'border-slate-800/90 bg-slate-900/50'
                        }`}
                      >
                        <div className="flex items-center gap-1.5 min-w-0">
                          <TierIcon
                            className={`h-3.5 w-3.5 shrink-0 ${
                              reached ? style.text : 'text-slate-600'
                            }`}
                            aria-hidden="true"
                          />
                          <span
                            className={`text-xs font-semibold truncate ${
                              reached ? 'text-white' : 'text-slate-400'
                            }`}
                          >
                            {tierName}
                          </span>
                        </div>
                        <div className="mt-1 flex items-center justify-between gap-1 text-[11px] font-mono text-slate-400 tabular-nums">
                          <span>{thresholds[idx]}+</span>
                          {isCurrent && (
                            <span className="font-sans text-[10px] font-medium text-indigo-300 truncate">
                              {en ? 'Now' : 'Teraz'}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {showRules && (
                <p className="text-xs text-slate-400 leading-relaxed pt-1 border-t border-slate-800/70">
                  {en
                    ? 'Every Monday at 00:00 Europe/Warsaw, the XP earned during the previous week sets your league for the new week (Bronze 0+, Silver 100+, Gold 250+, Emerald 500+, Diamond 900+). Spending XP in the shop never lowers your leaderboard score. All-time totals include your opening balance.'
                    : 'W każdy poniedziałek o 00:00 czasu polskiego suma XP zdobytych w poprzednim tygodniu wyznacza Twoją ligę (Brąz 0+, Srebro 100+, Złoto 250+, Szmaragd 500+, Diament 900+). Wydatki w sklepie nie obniżają wyniku w rankingu. Ranking ogólny uwzględnia saldo początkowe.'}
                </p>
              )}
            </div>
          </div>

          {/* 2. Top 3 Podium Stage (Real Ranked Players Only) */}
          {podiumOrder.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-slate-200">
                  {en ? `Top performers · ${periodLabels[period]}` : `Podium · ${periodLabels[period]}`}
                </h2>
                <span className="text-xs text-slate-400 tabular-nums">
                  {data.rows.length}{' '}
                  {en
                    ? data.rows.length === 1
                      ? 'active player'
                      : 'active players'
                    : data.rows.length === 1
                    ? 'aktywny kursant'
                    : 'aktywnych kursantów'}
                </span>
              </div>

              <div
                className={`grid grid-cols-1 gap-3 ${
                  podiumOrder.length === 1
                    ? 'sm:grid-cols-1 max-w-md'
                    : podiumOrder.length === 2
                    ? 'sm:grid-cols-2'
                    : 'sm:grid-cols-3 items-end'
                }`}
              >
                {podiumOrder.map((entry) => {
                  const visual = getAliasVisual(entry.alias);
                  const leagueStyle = LEAGUE_STYLES[entry.league] ?? LEAGUE_STYLES[0];
                  const LeagueIcon = leagueStyle.icon;
                  const isFirst = entry.rank === 1;
                  const rankAccent =
                    entry.rank === 1
                      ? 'border-amber-400/45 bg-slate-900'
                      : entry.rank === 2
                      ? 'border-slate-500/40 bg-slate-900/90'
                      : 'border-amber-700/40 bg-slate-900/80';
                  const rankText =
                    entry.rank === 1
                      ? 'text-amber-300'
                      : entry.rank === 2
                      ? 'text-slate-200'
                      : 'text-amber-500';

                  return (
                    <div
                      key={`${entry.rank}-${entry.alias}`}
                      className={`rounded-2xl border p-5 flex flex-col gap-3 transition-colors ${rankAccent} ${
                        isFirst && podiumOrder.length === 3 ? 'sm:py-6' : ''
                      } ${entry.isMe ? 'ring-1 ring-indigo-400/70' : ''}`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className={`inline-flex items-center gap-1.5 text-sm font-bold font-mono tabular-nums ${rankText}`}>
                          {isFirst ? (
                            <Crown className="h-4 w-4 shrink-0" aria-hidden="true" />
                          ) : (
                            <Trophy className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          )}
                          <span>#{entry.rank}</span>
                        </span>
                        <span className={`inline-flex items-center gap-1 text-xs font-medium ${leagueStyle.text}`}>
                          <LeagueIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>{names[entry.league]}</span>
                        </span>
                      </div>

                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          aria-hidden="true"
                          className={`h-10 w-10 rounded-full border flex items-center justify-center text-xs font-bold font-mono shrink-0 ${visual.toneClass}`}
                        >
                          {visual.initials}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold text-white truncate">
                            {entry.alias}
                            {entry.isMe && (
                              <span className="ml-1.5 text-xs font-medium text-indigo-300">
                                {en ? '(You)' : '(Ty)'}
                              </span>
                            )}
                          </p>
                          <p className="text-lg font-bold font-mono text-white tabular-nums">
                            {entry.score.toLocaleString(en ? 'en-US' : 'pl-PL')}{' '}
                            <span className="text-xs font-sans font-medium text-slate-400">XP</span>
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 3. Full Top 50 Table with League Filter, Search, and Jump-to-Me */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900 overflow-hidden">
            {/* Table Controls Bar */}
            <div className="p-4 sm:px-5 border-b border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              {/* League Filter Tabs */}
              <div
                role="group"
                aria-label={en ? 'Filter by league' : 'Filtruj po lidze'}
                className="flex items-center gap-1 overflow-x-auto pb-0.5 lg:pb-0"
              >
                <button
                  type="button"
                  onClick={() => setLeagueFilter('all')}
                  aria-pressed={leagueFilter === 'all'}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                    leagueFilter === 'all'
                      ? 'bg-slate-800 text-white'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                  }`}
                >
                  {en ? 'All' : 'Wszystkie'} ({data.rows.length})
                </button>
                {[4, 3, 2, 1, 0].map((idx) => {
                  const count = standing.leagueCounts[idx];
                  const active = leagueFilter === idx;
                  const style = LEAGUE_STYLES[idx];
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setLeagueFilter(idx)}
                      aria-pressed={active}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                        active
                          ? 'bg-slate-800 text-white'
                          : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                      }`}
                    >
                      <span className={active ? style.text : undefined}>{names[idx]}</span>{' '}
                      <span className="text-slate-500">{count}</span>
                    </button>
                  );
                })}
              </div>

              {/* Search & Find Me */}
              <div className="flex items-center gap-2 shrink-0">
                <div className="relative flex-1 sm:w-52">
                  <Search
                    className="h-3.5 w-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={en ? 'Search alias…' : 'Szukaj pseudonimu…'}
                    aria-label={en ? 'Search player alias' : 'Szukaj pseudonimu w rankingu'}
                    className="w-full rounded-lg border border-slate-800 bg-slate-950 pl-8 pr-3 py-1.5 text-xs text-slate-200 placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none"
                  />
                </div>

                {standing.myRow && (
                  <button
                    type="button"
                    onClick={handleJumpToMe}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-500/35 bg-indigo-500/10 px-3 py-1.5 text-xs font-semibold text-indigo-200 hover:bg-indigo-500/20 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Crosshair className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{en ? 'Find me' : 'Pokaż mnie'}</span>
                  </button>
                )}
              </div>
            </div>

            {/* Empty Period State */}
            {data.rows.length === 0 ? (
              <div className="p-10 text-center space-y-4">
                <Users className="h-8 w-8 text-slate-600 mx-auto" aria-hidden="true" />
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-white">
                    {en
                      ? 'No shared scores yet for this period'
                      : 'W tym okresie nikt jeszcze nie udostępnił wyniku'}
                  </p>
                  <p className="text-xs text-slate-400 max-w-md mx-auto">
                    {en
                      ? 'Complete a lesson or solve today’s coding challenge and opt in to take the #1 spot.'
                      : 'Ukończ lekcję lub rozwiąż Wyzwanie Dnia i dołącz do rankingu, aby otworzyć tabelę na 1. miejscu.'}
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => setActiveTab('modules')}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 px-4 py-2 text-xs font-semibold text-white transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <BookOpen className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{en ? 'Go to lessons' : 'Przejdź do lekcji'}</span>
                  </button>
                  {onOpenDailyKata && (
                    <button
                      type="button"
                      onClick={onOpenDailyKata}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-950 hover:bg-slate-800 px-4 py-2 text-xs font-semibold text-slate-200 transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <Code2 className="h-3.5 w-3.5 shrink-0 text-cyan-400" aria-hidden="true" />
                      <span>{en ? 'Solve Daily Kata' : 'Rozwiąż Wyzwanie Dnia'}</span>
                    </button>
                  )}
                </div>
              </div>
            ) : filteredRows.length === 0 ? (
              <div className="p-8 text-center space-y-2">
                <p className="text-sm text-slate-300">
                  {en ? 'No players match this filter.' : 'Brak graczy spełniających wybrane filtry.'}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setLeagueFilter('all');
                    setSearchQuery('');
                  }}
                  className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 cursor-pointer"
                >
                  {en ? 'Clear filters' : 'Wyczyść filtry'}
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto max-h-[520px] overflow-y-auto">
                <table className="w-full text-left border-collapse">
                  <thead className="sticky top-0 z-10 bg-slate-950/95 backdrop-blur-sm border-b border-slate-800 text-[11px] font-semibold text-slate-400">
                    <tr>
                      <th className="py-2.5 pl-5 pr-3 w-16">{en ? 'Rank' : 'Poz.'}</th>
                      <th className="py-2.5 px-3">{en ? 'Player' : 'Kursant'}</th>
                      <th className="py-2.5 px-3">{en ? 'League' : 'Liga'}</th>
                      <th className="py-2.5 pl-3 pr-5 text-right">{en ? 'XP Score' : 'Wynik XP'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70 text-sm">
                    {filteredRows.map((row) => {
                      const visual = getAliasVisual(row.alias);
                      const lStyle = LEAGUE_STYLES[row.league] ?? LEAGUE_STYLES[0];
                      const LeagueIcon = lStyle.icon;
                      const barPct = Math.max(
                        4,
                        Math.min(100, Math.round((row.score / standing.topScore) * 100))
                      );

                      return (
                        <tr
                          key={`${row.rank}-${row.alias}`}
                          ref={row.isMe ? myRowRef : undefined}
                          className={`transition-colors ${
                            row.isMe
                              ? highlightMe
                                ? 'bg-indigo-500/25'
                                : 'bg-indigo-500/12'
                              : 'hover:bg-slate-800/40'
                          }`}
                        >
                          <td className="py-3 pl-5 pr-3 font-mono text-xs font-bold tabular-nums whitespace-nowrap">
                            <span
                              className={
                                row.rank === 1
                                  ? 'text-amber-300'
                                  : row.rank === 2
                                  ? 'text-slate-200'
                                  : row.rank === 3
                                  ? 'text-amber-500'
                                  : 'text-slate-400'
                              }
                            >
                              #{row.rank}
                            </span>
                          </td>

                          <td className="py-3 px-3 min-w-[160px]">
                            <div className="flex items-center gap-2.5">
                              <span
                                aria-hidden="true"
                                className={`h-7 w-7 rounded-full border flex items-center justify-center text-[11px] font-bold font-mono shrink-0 ${visual.toneClass}`}
                              >
                                {visual.initials}
                              </span>
                              <span className="font-medium text-slate-100 truncate">
                                {row.alias}
                              </span>
                              {row.isMe && (
                                <span className="text-xs font-semibold text-indigo-300 whitespace-nowrap">
                                  {en ? '(You)' : '(Ty)'}
                                </span>
                              )}
                            </div>
                          </td>

                          <td className="py-3 px-3 whitespace-nowrap">
                            <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${lStyle.text}`}>
                              <LeagueIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                              <span>{names[row.league]}</span>
                            </span>
                          </td>

                          <td className="py-3 pl-3 pr-5 text-right whitespace-nowrap">
                            <div className="inline-flex flex-col items-end gap-1 min-w-[96px]">
                              <span className="font-mono text-sm font-bold text-white tabular-nums">
                                {row.score.toLocaleString(en ? 'en-US' : 'pl-PL')} XP
                              </span>
                              <div className="w-24 h-1 rounded-full bg-slate-800 overflow-hidden">
                                <div
                                  style={{ width: `${barPct}%` }}
                                  className={`h-full rounded-full ${
                                    row.isMe ? 'bg-indigo-400' : 'bg-slate-600'
                                  }`}
                                />
                              </div>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {/* Footer Callout Bar: Quick boost to Daily Kata or Lead Summary */}
            <div className="border-t border-slate-800 bg-slate-950/70 px-5 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="text-slate-400">
                {standing.myRow && standing.leadBehind ? (
                  <span>
                    {en ? 'Lead over next player:' : 'Przewaga nad kolejną osobą:'}{' '}
                    <strong className="font-mono text-slate-200 tabular-nums">
                      +{standing.leadBehind.margin} XP
                    </strong>
                  </span>
                ) : (
                  <span>
                    {en
                      ? 'Top 50 active opt-in learners · updated live'
                      : 'Top 50 aktywnych kursantów · aktualizacja na żywo'}
                  </span>
                )}
              </div>

              {onOpenDailyKata && (
                <button
                  type="button"
                  onClick={onOpenDailyKata}
                  className="inline-flex items-center gap-1.5 font-semibold text-cyan-300 hover:text-cyan-200 transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Flame className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>
                    {en ? 'Earn bonus XP in Daily Kata →' : 'Zdobądź bonusowe XP w Wyzwaniu Dnia →'}
                  </span>
                </button>
              )}
            </div>
          </div>

          {/* 4. Personal XP History & Activity Source Breakdown */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900 overflow-hidden">
            <button
              type="button"
              onClick={() => setShowHistory((v) => !v)}
              aria-expanded={showHistory}
              className="w-full px-5 py-4 flex items-center justify-between gap-3 text-left hover:bg-slate-800/40 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <History className="h-4 w-4 text-indigo-400 shrink-0" aria-hidden="true" />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-white">
                    {en ? 'My XP history' : 'Moja historia XP'}
                  </p>
                  <p className="text-xs text-slate-400 tabular-nums">
                    {en
                      ? `Last ${self.history.length} confirmed changes`
                      : `Ostatnie ${self.history.length} potwierdzonych zmian`}
                  </p>
                </div>
              </div>
              {showHistory ? (
                <ChevronUp className="h-4 w-4 text-slate-400 shrink-0" aria-hidden="true" />
              ) : (
                <ChevronDown className="h-4 w-4 text-slate-400 shrink-0" aria-hidden="true" />
              )}
            </button>

            {showHistory && (
              <div className="border-t border-slate-800 p-5 space-y-4">
                {historySummary.length > 0 && (
                  <div className="space-y-2.5">
                    <div className="flex h-2 w-full rounded-full overflow-hidden bg-slate-800 gap-0.5">
                      {historySummary.map((item) => (
                        <div
                          key={item.source}
                          style={{ width: `${item.sharePct}%` }}
                          title={`${sources[item.source]}: +${item.total} XP (${item.sharePct}%)`}
                          className={SOURCE_BAR_COLORS[item.source]}
                        />
                      ))}
                    </div>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400 tabular-nums">
                      {historySummary.map((item) => (
                        <span key={item.source} className="inline-flex items-center gap-1.5">
                          <span
                            aria-hidden="true"
                            className={`h-2 w-2 rounded-sm ${SOURCE_BAR_COLORS[item.source]}`}
                          />
                          <span className="text-slate-200 font-medium">{sources[item.source]}</span>
                          <span className="font-mono text-slate-400">+{item.total} XP</span>
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {self.history.length === 0 ? (
                  <p className="text-xs text-slate-400">
                    {en
                      ? 'New XP changes will appear here as soon as you finish a lesson or exercise.'
                      : 'Nowe zmiany XP pojawią się tutaj zaraz po ukończeniu lekcji lub ćwiczenia.'}
                  </p>
                ) : (
                  <ul className="max-h-64 overflow-y-auto divide-y divide-slate-800/80">
                    {self.history.map((item, idx) => (
                      <li
                        key={`${item.at}-${idx}`}
                        className="flex items-center justify-between gap-3 py-2.5 text-xs"
                      >
                        <div className="flex items-center gap-2 text-slate-300 min-w-0">
                          <span className="font-mono text-slate-500 tabular-nums whitespace-nowrap">
                            {new Date(item.at).toLocaleString(en ? 'en-GB' : 'pl-PL', {
                              timeZone: 'Europe/Warsaw',
                              day: 'numeric',
                              month: 'short',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                          <span aria-hidden="true" className="text-slate-600">
                            ·
                          </span>
                          <span className="truncate font-medium text-slate-200">
                            {sources[item.source]}
                          </span>
                        </div>
                        <span
                          className={`font-mono font-bold tabular-nums whitespace-nowrap ${
                            item.delta > 0 ? 'text-emerald-400' : 'text-slate-400'
                          }`}
                        >
                          {item.delta > 0 ? '+' : ''}
                          {item.delta} XP
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        </>
      )}
    </section>
  );
};
