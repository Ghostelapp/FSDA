import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import { fetchXpBoard } from '../firebase';
import { calendar, points, projected, thresholds, tiers, type BoardResponse, type Period } from '../utils/xpBoard';

export function XpBoard() {
  const { currentUser, firebaseUid, language } = useApp();
  const en = language === 'en';
  const names = tiers[en ? 'en' : 'pl'];
  const sources = en
    ? { exercise:'Exercise', lesson:'Lesson', project:'Project', activity:'Activity', practice:'Practice', shop:'Shop', ad:'Ad' }
    : { exercise:'Ćwiczenie', lesson:'Lekcja', project:'Projekt', activity:'Aktywność', practice:'Trening', shop:'Sklep', ad:'Reklama' };
  const [period, setPeriod] = useState<Period>('week');
  const [data, setData] = useState<BoardResponse>();
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);
  const [revision, refresh] = React.useReducer(n => n + 1, 0);
  const ticket = useRef(0);

  useEffect(() => {
    if (!firebaseUid) return;
    let day = calendar(Date.now()).day;
    const timer = setInterval(() => {
      const current = calendar(Date.now()).day;
      if (day !== current) { day = current; refresh(); }
    }, 30000);
    return () => clearInterval(timer);
  }, [firebaseUid]);

  const load = React.useCallback(async (visible?: boolean) => {
    if (!firebaseUid) return;
    const id = ++ticket.current;
    setBusy(true);
    setError(false);
    try {
      const result = await fetchXpBoard(firebaseUid, period, visible);
      if (id === ticket.current) setData(result);
    } catch {
      if (id === ticket.current) { setError(true); setData(undefined); }
    } finally {
      if (id === ticket.current) setBusy(false);
    }
  }, [firebaseUid, period]);

  useEffect(() => {
    void load();
    return () => { ticket.current++; };
  }, [load, revision, currentUser.xp]);

  const self = data?.self;
  const button = 'rounded-lg bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-100 hover:bg-slate-700 disabled:opacity-60';
  return <section className="lg:col-span-6 min-w-0 space-y-4 rounded-2xl border border-slate-800 bg-slate-900 p-5 text-sm text-slate-200">
    <div className="flex items-center justify-between gap-2">
      <h2 className="font-bold text-white">{en ? 'XP leaderboard' : 'Ranking XP'} · Top 50</h2>
      {firebaseUid && <button className={button} disabled={busy} onClick={() => refresh()}>{en ? 'Refresh' : 'Odśwież'}</button>}
    </div>
    {!firebaseUid ? <p>{en ? 'Sign in to see the leaderboard.' : 'Zaloguj się, aby zobaczyć ranking.'}</p> : <>
      <div className="grid grid-cols-3 gap-1">
        {(['day','week','total'] as const).map((p,i) => <button key={p} disabled={busy} aria-pressed={p === period}
          onClick={() => { if (p !== period) { setData(undefined); setPeriod(p); } }}
          className={p === period ? 'rounded-lg bg-indigo-600 py-2 text-xs font-bold text-white' : button}>
          {(en ? ['Today','Week','All time'] : ['Dzisiaj','Tydzień','Ogólny'])[i]}</button>)}
      </div>
      {busy && <p role="status">{en ? 'Updating…' : 'Aktualizuję…'}</p>}
      {error && <p role="alert">{en ? 'Could not confirm the results. Refresh to retry.' : 'Nie udało się potwierdzić wyników. Kliknij „Odśwież”, aby spróbować ponownie.'}</p>}
      {self && data && <>
        <div className="rounded-xl border border-indigo-400/30 bg-indigo-500/10 p-4 space-y-2">
          <div className="flex flex-wrap justify-between gap-2 font-bold text-indigo-200">
            <span>{self.alias || (en ? 'Private' : 'Wynik prywatny')}</span><span>{points(self,period)} XP</span>
          </div>
          <p>{en ? 'League' : 'Liga'} · {names[self.league]} ({self.previous} XP {en ? 'last week' : 'w poprzednim tygodniu'})</p>
          <p className="text-xs">{self.weekly} XP {en ? 'this week' : 'w tym tygodniu'} · {en ? 'Forecast' : 'Prognoza'} · {names[projected(self.weekly)]}</p>
          <details className="text-xs text-slate-300">
            <summary className="cursor-pointer">{en ? 'How leagues work' : 'Zasady awansu i spadku'}</summary>
            <p className="my-2">{en ? 'Every Monday at midnight in Warsaw, XP earned last week sets your league. Spending XP keeps your score intact. All time starts with your opening balance.' : 'W poniedziałek o północy czasu polskiego o lidze decydują XP zdobyte w poprzednim tygodniu. Wydatki nie obniżają wyniku. Ranking ogólny uwzględnia saldo początkowe.'}</p>
            {names.map((name,i) => <div key={name}>{name} · {thresholds[i]}+ XP</div>)}
          </details>
          <p className="text-xs text-slate-300">{en ? 'Joining shares your random alias, league and scores with other members.' : 'Po dołączeniu inni użytkownicy zobaczą Twój losowy pseudonim, ligę i wyniki.'}</p>
          <button disabled={busy} className={button} onClick={() => void load(!self.alias)}>
            {self.alias ? (en ? 'Hide my scores' : 'Ukryj moje wyniki') : (en ? 'Join leaderboard' : 'Dołącz do rankingu')}
          </button>
        </div>
        <details>
          <summary className="cursor-pointer font-semibold">{en ? 'My XP history · last 30' : 'Moja historia XP · ostatnie 30 zmian'}</summary>
          {!self.history.length && <p className="py-2">{en ? 'New transactions will appear here.' : 'Tu pojawią się nowe zmiany XP.'}</p>}
          <ul className="max-h-60 overflow-auto">{self.history.map((item,i) => <li key={i} className="flex flex-wrap justify-between gap-2 border-b border-slate-800 py-2 text-xs">
            <span>{new Date(item.at).toLocaleString(en ? 'en-GB' : 'pl-PL',{timeZone:'Europe/Warsaw',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})} · {sources[item.source]}</span>
            <strong>{item.delta > 0 ? '+' : ''}{item.delta} XP</strong>
          </li>)}</ul>
        </details>
        {!data.rows.length && <p>{en ? 'No shared results yet for this period.' : 'W tym okresie nikt jeszcze nie udostępnił wyniku.'}</p>}
        <ol className="max-h-96 overflow-auto">{data.rows.map((row,i) => <li key={i}
          className={'flex items-center gap-3 border-b border-slate-800 p-2 ' + (row.isMe ? 'bg-indigo-500/20 text-indigo-200' : '')}>
          <span className="w-7 text-amber-300">#{row.rank}</span>
          <div className="flex-1 text-xs">{row.alias} {row.isMe && (en ? '(you)' : '(Ty)')}<div className="text-slate-400">{names[row.league]}</div></div>
          <strong>{row.score} XP</strong>
        </li>)}</ol>
      </>}
    </>}
  </section>;
}
