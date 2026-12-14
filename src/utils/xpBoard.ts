export type Period = 'day' | 'week' | 'total';
export type XpSource = 'exercise' | 'lesson' | 'project' | 'activity' | 'practice' | 'shop' | 'ad';
export const thresholds = [0, 100, 250, 500, 900];
export const tiers = {
  pl: ['Brąz', 'Srebro', 'Złoto', 'Szmaragd', 'Diament'],
  en: ['Bronze', 'Silver', 'Gold', 'Emerald', 'Diamond'],
};
type State = {
  day: string; week: string; today: number; weekly: number; total: number;
  alias: string | null; league: number; previous: number;
  history: { at: number; source: XpSource; delta: number }[];
};
type Profile = { xp?: number; xpBoard?: State; status?: string };
const warsaw = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Warsaw', dateStyle: 'short' });
export function calendar(now: number) {
  const day = warsaw.format(now);
  const monday = new Date(day);
  monday.setUTCDate(monday.getUTCDate() - (monday.getUTCDay() + 6) % 7);
  return { day, week: monday.toISOString().slice(0, 10) };
}

export function projected(weekly: number) {
  return thresholds.filter(n => weekly >= n).length - 1;
}

// Resolve closed weeks on read as well as write, including weeks without activity.
export function stateFor(profile: Profile, now: number): State {
  const { day, week } = calendar(now);
  const old = profile.xpBoard;
  if (!old) return { day, week, today: 0, weekly: 0, total: Math.max(0, Number(profile.xp) || 0),
    alias: null, league: 0, previous: 0, history: [] };
  const lastWeek = Date.parse(week) - Date.parse(old.week) === 7 * 86400000;
  const previous = week === old.week ? old.previous : lastWeek ? old.weekly : 0;
  return { day, week, previous, league: projected(previous), today: day === old.day ? old.today : 0,
    weekly: week === old.week ? old.weekly : 0, total: old.total, history: old.history, alias: old.alias };
}

export function prefix(state: State, period: Period) {
  return (period === 'total' ? 'all' : state[period]) + ':';
}
export function points(state: State, period: Period) {
  return period === 'day' ? state.today : period === 'week' ? state.weekly : state.total;
}

// A single indexed field per period avoids querying or listing private profiles.
export function indexed(state: State) {
  const key = (p: Period) => prefix(state, p) + String(points(state, p)).padStart(12, '0');
  return state.alias ? { ...state, scores: { day: key('day'), week: key('week'), total: key('total') } } : state;
}
export function xpPatch(profile: Profile, delta: number, source: XpSource, at: number) {
  if (!delta) return {};
  const state = stateFor(profile, at);
  const earned = Math.max(0, delta);
  state.today += earned;
  state.weekly += earned;
  state.total += earned;
  state.history = [{ at, delta, source }, ...state.history].slice(0, 30);
  return { xpBoard: indexed(state) };
}

export function rankRows(entries: { profile: Profile; isMe: boolean }[], period: Period, now: number) {
  let last = -1, rank = 0;
  return entries.flatMap(({ profile, isMe }) => {
    if (profile.status !== 'active' || !profile.xpBoard?.alias) return [];
    const state = stateFor(profile, now);
    const score = points(state, period);
    return score > 0 ? [{ alias: profile.xpBoard.alias, score, league: state.league, isMe }] : [];
  }).sort((a,b) => b.score - a.score).slice(0, 50).map((row, i) => {
    if (last !== row.score) rank = i + 1;
    last = row.score;
    return { ...row, rank };
  });
}
export type BoardResponse = { self: State; rows: ReturnType<typeof rankRows> };
