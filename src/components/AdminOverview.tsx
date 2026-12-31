import React from 'react';
import { Activity, ArrowUpRight, BookOpen, Crown, RefreshCw, Users } from 'lucide-react';
import type { VisitorAnalyticsSummary } from '../types';
import type { summarizeAcademy } from '../utils/adminMetrics';
import { availableTrafficSeries } from '../utils/visitorAnalytics';

type Metrics = ReturnType<typeof summarizeAcademy>;

interface AdminOverviewProps {
  en: boolean;
  metrics: Metrics | null;
  traffic: VisitorAnalyticsSummary | null;
  todayIncomplete: boolean;
  weekIncomplete: boolean;
  oldestEventAt: number;
  onNavigate: (tab: 'students' | 'traffic' | 'analytics' | 'curriculum') => void;
}

export function AdminOverview({ en, metrics, traffic, todayIncomplete, weekIncomplete, oldestEventAt, onNavigate }: AdminOverviewProps) {
  const format = new Intl.NumberFormat(en ? 'en-GB' : 'pl-PL');
  const number = (value: number | null | undefined) => value == null ? '—' : format.format(value);
  const items = [
    { label: en ? 'Accounts' : 'Konta', icon: Users, tab: 'students' as const, value: number(metrics?.accounts),
      note: metrics ? en ? `${number(metrics.enabledAccounts)} enabled · ${number(metrics.restrictedAccounts)} blocked or suspended`
        : `${number(metrics.enabledAccounts)} aktywnych · ${number(metrics.restrictedAccounts)} zablokowanych lub zawieszonych` : null },
    { label: en ? 'Students with PRO' : 'Kursanci z PRO', icon: Crown, tab: 'students' as const, value: number(metrics?.proStudents),
      note: metrics?.proShare != null ? en ? `${metrics.proShare}% of student accounts` : `${metrics.proShare}% kont kursantów` : null },
    { label: en ? 'Lesson completions' : 'Zaliczenia lekcji', icon: BookOpen, tab: 'analytics' as const, value: number(metrics?.completedLessons),
      note: metrics ? en ? `${number(metrics.lessonCount)} lessons in the curriculum` : `${number(metrics.lessonCount)} lekcji w programie` : null },
    { label: en ? 'Pageviews today' : 'Odsłony dzisiaj', icon: Activity, tab: 'traffic' as const,
      value: traffic ? (todayIncomplete ? '≥ ' : '') + number(traffic.todayPageviews) : '—',
      note: en ? 'Warsaw time' : 'Czas warszawski' },
  ];
  const maxViews = Math.max(1, ...(traffic?.dailySeries.map(day => day.pageviews) ?? []));

  return <div className="space-y-5">
    <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
      {items.map(({ label, icon: Icon, tab, value, note }) => (
        <button key={label} type="button" onClick={() => onNavigate(tab)}
          className="group min-w-0 rounded-2xl border border-slate-800 bg-slate-900 p-4 text-left transition hover:border-indigo-400/50 focus-visible:outline-2 focus-visible:outline-indigo-400">
          <div className="flex items-center justify-between gap-2 text-indigo-300">
            <Icon aria-hidden="true" className="h-4 w-4" />
            <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5 text-slate-400 group-hover:text-white" />
          </div>
          <p className="mt-4 text-sm text-slate-300">{label}</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums text-white">{value}</p>
          {note && <p className="mt-1 text-xs text-slate-400">{note}</p>}
        </button>
      ))}
    </div>

    <div className="grid gap-4 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <section className="min-w-0 rounded-2xl border border-slate-800 bg-slate-900 p-5">
        <h2 className="font-semibold text-white">{en ? 'Traffic over 7 calendar days' : 'Ruch w ostatnich 7 dniach'}</h2>
        {traffic ? <>
          <p className="mt-1 text-sm text-slate-400">
            {weekIncomplete
              ? en ? 'Sample from the latest recorded pageviews.' : 'Próbka z ostatnich zapisanych odsłon.'
              : en ? `${number(traffic.totalPageviews)} recorded pageviews` : `${number(traffic.totalPageviews)} zapisanych odsłon`}
          </p>
          <ul className="mt-5 grid grid-cols-7 gap-1.5 sm:gap-3">
            {availableTrafficSeries(traffic.dailySeries, oldestEventAt, '7d').map(day => <li key={day.key} className="min-w-0 text-center">
              <span className="text-xs tabular-nums text-slate-200">{number(day.pageviews)}</span>
              <div aria-hidden="true" className="mt-1 flex h-24 items-end rounded-md bg-slate-950">
                <div className="w-full rounded-md bg-indigo-400" style={{ height: `${(day.pageviews ?? 0) * 100 / maxViews}%` }} />
              </div>
              <span className="mt-2 block text-[11px] text-slate-400">{day.label}</span>
            </li>)}
          </ul>
        </> : <p className="mt-4 text-sm text-slate-400">{en ? 'Waiting for traffic data.' : 'Oczekiwanie na dane o ruchu.'}</p>}
      </section>

      <section className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
        <h2 className="font-semibold text-white">{en ? 'Learning progress' : 'Postępy w nauce'}</h2>
        <dl className="mt-3 divide-y divide-slate-800 text-sm">
          {[
            [en ? 'Student accounts' : 'Konta kursantów', number(metrics?.students)],
            [en ? 'Students who finished the HTML starter task' : 'Kursanci, którzy zaliczyli zadanie startowe HTML', number(metrics?.htmlStarterStudents)],
            [en ? 'Of those, no full lesson completed yet' : 'W tym bez ukończonej pełnej lekcji', number(metrics?.starterOnlyStudents)],
            [en ? 'Students with at least one completed lesson' : 'Kursanci z co najmniej jedną ukończoną lekcją', number(metrics?.studentsWithCompletedLesson)],
            [en ? 'Accounts awaiting verification' : 'Konta do weryfikacji', number(metrics?.pendingAccounts)],
            [en ? 'Average XP balance' : 'Średnie saldo XP', number(metrics?.averageXp)],
            [en ? 'Recorded quiz scores' : 'Zapisane wyniki quizów', number(metrics?.quizzes.totalRecordedScores)],
            [en ? 'Average best quiz score' : 'Średnia najlepszych wyników', metrics?.quizzes.totalRecordedScores
              ? `${metrics.quizzes.overallAvgScorePercent}%` : '—'],
          ].map(([label, value]) => <div key={label} className="flex items-baseline justify-between gap-3 py-3">
            <dt className="text-slate-400">{label}</dt>
            <dd className="font-semibold tabular-nums text-white">{value}</dd>
          </div>)}
        </dl>
        <button type="button" onClick={() => onNavigate('analytics')} className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-indigo-300 hover:text-indigo-200">
          {en ? 'See quiz results' : 'Zobacz wyniki quizów'} <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
        </button>
      </section>
    </div>
  </div>;
}

export function AdminDataStatus({ label, detail, loading, error, onRefresh, canRefresh }: {
  label: string; detail: string; loading?: boolean; error?: boolean; canRefresh: boolean; onRefresh: () => void;
}) {
  return <div className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-950 px-3 py-2">
    <span aria-hidden="true" className={`h-2 w-2 shrink-0 rounded-full ${error ? 'bg-amber-400' : loading ? 'bg-slate-500' : 'bg-emerald-400'}`} />
    <div className="min-w-0 flex-1 text-xs">
      <p className="font-semibold text-slate-200">{label}</p>
      <p className={error ? 'mt-0.5 text-amber-300' : 'mt-0.5 text-slate-400'} role="status">{detail}</p>
    </div>
    <button type="button" onClick={onRefresh} disabled={loading || !canRefresh} aria-label={label}
      className="rounded-lg p-2 text-slate-300 hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-indigo-400 disabled:opacity-40">
      <RefreshCw aria-hidden="true" className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
    </button>
  </div>;
}
