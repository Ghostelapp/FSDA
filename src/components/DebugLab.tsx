import React, { useEffect, useRef, useState } from 'react';
import { Bug as Icon, Play, Lightbulb, RotateCcw } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { bugs, rewardKey, type Bug } from '../data/debugLab';
import { checkBug, type Result } from '../utils/debugChecks';
const panel = 'rounded-2xl bg-slate-900 p-4 border border-slate-800 space-y-4 min-w-0';
const control =
  'min-h-11 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-200 hover:border-indigo-400 disabled:opacity-50';
function read(k: string, d = '') {
  try {
    return localStorage.getItem(k) ?? d;
  } catch {
    return d;
  }
}
function save(k: string, v: string) {
  try {
    localStorage.setItem(k, v);
    return true;
  } catch {
    return false;
  }
}
export default function DebugLab() {
  const { currentUser, language } = useApp();
  const en = language === 'en',
    l = en ? 1 : 0;
  const levels = en
    ? ['All levels', 'Easy', 'Intermediate', 'Advanced']
    : ['Wszystkie poziomy', 'Łatwy', 'Średni', 'Trudny'];
  const key = 'fsda:debug:v1:' + currentUser.id + ':';
  const [task, setTask] = useState(() => bugs.find((b) => b.id === read(key + 'last')) ?? bugs[0]);
  const [local, setLocal] = useState(() =>
    bugs.filter((b) => read(key + 'done:' + b.id) === '1').map((b) => b.id),
  );
  const [level, setLevel] = useState(0),
    [topic, setTopic] = useState('');
  const done = (b: Bug) => local.includes(b.id) || !!currentUser.claimedRewards?.includes(rewardKey(b));
  const count = bugs.filter(done).length;
  const matches = (n: number, t: string) =>
    bugs.filter((b) => (!n || b.level === n) && (!t || b.topic === t));
  const list = matches(level, topic);
  function choose(b: Bug) {
    setTask(b);
    save(key + 'last', b.id);
  }
  function filter(n: number, t: string) {
    const rows = matches(n, t);
    if (!rows.length) return;
    setLevel(n);
    setTopic(t);
    if (!rows.includes(task)) choose(rows.find((b) => !done(b)) ?? rows[0]);
  }
  const next = [...list.slice(list.indexOf(task) + 1), ...list.slice(0, list.indexOf(task))].find(
    (b) => !done(b),
  );
  return (
    <div className="mx-auto max-w-6xl px-3 sm:px-6 py-6 space-y-4 text-slate-100">
      <header className="flex items-center justify-between gap-2">
        <h1 className="flex gap-2 items-center text-2xl font-bold">
          <Icon className="text-indigo-400" />
          Debug Lab
        </h1>
        <label className="text-right text-xs text-slate-300">
          {en ? 'Solved' : 'Rozwiązane'} · {count}/{bugs.length}
          <progress className="block mt-1 w-28 accent-indigo-500 h-1.5" max={bugs.length} value={count} />
        </label>
      </header>
      <div className="flex flex-wrap gap-2">
        <select
          className={control + ' min-w-0 flex-1 sm:flex-none'}
          aria-label={en ? 'Level' : 'Poziom'}
          value={level}
          onChange={(e) => filter(Number(e.target.value), topic)}
        >
          {levels.map((x, i) => (
            <option key={i} value={i} disabled={!matches(i, topic).length}>
              {x}
            </option>
          ))}
        </select>
        <select
          className={control + ' min-w-0 flex-1 sm:flex-none'}
          aria-label={en ? 'Topic' : 'Temat'}
          value={topic}
          onChange={(e) => filter(level, e.target.value)}
        >
          <option value="">{en ? 'All topics' : 'Tematy'}</option>
          {[...new Set(bugs.map((b) => b.topic))].map((t) => (
            <option disabled={!matches(level, t).length} key={t}>
              {t}
            </option>
          ))}
        </select>
        <select
          className={control + ' w-full min-w-0 sm:w-auto sm:flex-1'}
          aria-label={en ? 'Task' : 'Zadanie'}
          value={task.id}
          onChange={(e) => choose(list.find((b) => b.id === e.target.value)!)}
        >
          {list.map((b) => (
            <option key={b.id} value={b.id}>
              {done(b) ? '✓ ' : ''}
              {bugs.indexOf(b) + 1}. {b.title[l]} · {b.topic}
            </option>
          ))}
        </select>
      </div>
      <Editor
        key={task.id}
        b={task}
        storage={key}
        complete={() => setLocal((ids) => (ids.includes(task.id) ? ids : [...ids, task.id]))}
        next={next ? () => choose(next) : undefined}
        solved={done(task)}
      />
    </div>
  );
}
function Editor({
  b,
  storage,
  complete,
  next,
  solved,
}: {
  b: Bug;
  storage: string;
  complete: () => void;
  next?: () => void;
  solved: boolean;
}) {
  const { language, currentUser, awardCustomXp, isAuthenticated, firebaseUid } = useApp();
  const en = language === 'en',
    l = en ? 1 : 0;
  const key = storage + 'draft:' + b.id;
  const [code, setCode] = useState(() => read(key, b.starter));
  const [results, setResults] = useState<Result[]>([]);
  const [hint, setHint] = useState(0),
    [busy, setBusy] = useState(false),
    [failed, setFailed] = useState(false),
    [saved, setSaved] = useState(true);
  const stop = useRef<() => void>(() => {});
  useEffect(() => () => stop.current(), []);
  const claimed = currentUser.claimedRewards?.includes(rewardKey(b));
  const online = isAuthenticated && firebaseUid === currentUser.id;
  const pass = results.length > 0 && results.every((r) => r.ok);
  function edit(v: string) {
    setCode(v);
    setResults([]);
    setFailed(false);
    setSaved(save(key, v));
  }
  function finish(rows: Result[] | null) {
    setBusy(false);
    if (!rows?.length) {
      setFailed(true);
      return;
    }
    setResults(rows);
    if (rows.every((r) => r.ok)) {
      complete();
      if (!save(storage + 'done:' + b.id, '1')) setSaved(false);
      if (!claimed && online)
        awardCustomXp(b.level * 10, 'Debug Lab · ' + b.title[l], rewardKey(b), { code });
    }
  }
  function run() {
    setFailed(false);
    if (b.slot) return finish(checkBug(b, code));
    setBusy(true);
    try {
      const worker = new Worker(new URL('../utils/debugWorker.ts', import.meta.url), { type: 'module' });
      let active = true;
      const timer = setTimeout(() => end(null), 15000);
      stop.current = () => {
        active = false;
        clearTimeout(timer);
        worker.terminate();
      };
      function end(rows: Result[] | null) {
        if (active) {
          stop.current();
          finish(rows);
        }
      }
      worker.onmessage = (e) => end(e.data);
      worker.onerror = () => end(null);
      worker.postMessage({ bug: b, code });
    } catch {
      stop.current();
      finish(null);
    }
  }
  return (
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
      <section className={panel}>
        <div className="flex justify-between gap-2 text-xs text-slate-300">
          <span>
            {b.topic} · {b.level}/3
          </span>
          <span>
            {claimed ? '✓ ' : ''}
            {b.level * 10} XP · {claimed ? (en ? 'awarded' : 'przyznano') : en ? 'once' : 'jednorazowo'}
          </span>
        </div>
        <h2 className="text-xl font-semibold">{b.title[l]}</h2>
        <p className="text-sm text-slate-300">
          {b.slot
            ? en
              ? 'Replace … with one token.'
              : 'Wpisz brakujący fragment w miejscu …'
            : en
              ? 'Fix the function without changing the input data.'
              : 'Popraw funkcję bez modyfikowania danych wejściowych.'}
        </p>
        {b.slot && (
          <pre className="whitespace-pre-wrap break-all text-indigo-200">{b.slot.replace('§', '…')}</pre>
        )}
        <textarea
          className="w-full rounded-xl bg-slate-950 text-slate-100 font-mono p-3 border border-slate-700 focus:border-indigo-400 text-base"
          aria-label={en ? 'Code' : 'Kod'}
          rows={b.slot ? 2 : 9}
          disabled={busy}
          maxLength={4000}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          value={code}
          onChange={(e) => edit(e.target.value)}
        />
        <div className="flex flex-wrap gap-2">
          <button
            className="min-h-11 rounded-xl bg-indigo-600 px-4 font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
            disabled={busy || !code.trim()}
            onClick={run}
          >
            <Play className="inline mr-2" size={16} />
            {busy ? '…' : en ? 'Check' : 'Sprawdź'}
          </button>
          <button className={control} disabled={busy} onClick={() => edit(b.starter)}>
            <RotateCcw size={15} className="inline mr-1" />
            Reset
          </button>
          <button className={control} onClick={() => setHint((hint + 1) % 3)}>
            <Lightbulb size={15} className="inline mr-1" />
            {hint === 2 ? (en ? 'Hide' : 'Ukryj') : (en ? 'Hint' : 'Wskazówka') + ' ' + (hint + 1) + '/2'}
          </button>
        </div>
        {hint > 0 && (
          <div className="text-sm text-slate-300 space-y-2">
            <p>{b.hint[l]}</p>
            {hint === 2 && (
              <code className="break-all">{b.slot ? b.slot.replace('§', b.answer!) : b.tip}</code>
            )}
          </div>
        )}
        {!saved && <p>{en ? 'Local save failed.' : 'Nie udało się zapisać lokalnie.'}</p>}
      </section>
      <section className={panel + ' self-start'} aria-live="polite">
        <h3 className="font-bold">
          {b.slot ? (en ? 'Fragment check' : 'Kontrola fragmentu') : en ? 'Test console' : 'Konsola testów'}{' '}
          {results.length > 0 && ' · ' + results.filter((r) => r.ok).length + '/' + results.length}
        </h3>
        {failed ? (
          <p>{en ? 'Cannot run tests. Try again.' : 'Nie udało się uruchomić testów. Spróbuj ponownie.'}</p>
        ) : (
          !results.length &&
          !b.slot && (
            <code className="block break-all">
              fix({JSON.stringify(b.cases[0][0]).slice(1, -1)}) → {JSON.stringify(b.cases[0][1])}
            </code>
          )
        )}
        {results.map((r, i) => (
          <div key={i} className="text-sm space-y-1 break-all">
            <p className={r.ok ? 'text-emerald-300' : 'text-amber-300'}>
              {r.ok ? '✓ OK' : '✗ ' + (en ? 'Try again' : 'Popraw')} · {i + 1}
            </p>
            {!b.slot && (
              <code className="block">
                fix({r.input}) → {r.expected}
              </code>
            )}
            {!r.ok && (
              <p>
                {r.mutated
                  ? en
                    ? 'Input mutated'
                    : 'Zmieniono dane wejściowe'
                  : r.error
                    ? en
                      ? 'Check syntax, function name and loops.'
                      : 'Sprawdź składnię, nazwę funkcji i pętle.'
                    : (en ? 'Received ' : 'Otrzymano ') + r.actual}
              </p>
            )}
          </div>
        ))}
        {pass && <p className="text-emerald-300">{en ? 'Fixed!' : 'Naprawione!'}</p>}
        {solved && !claimed && (
          <p className="text-xs text-slate-300">
            {!online
              ? en
                ? 'Local progress only. Sign in for XP.'
                : 'Postęp lokalny. Zaloguj się, by zdobyć XP.'
              : en
                ? 'XP not yet confirmed. Check again to retry.'
                : 'XP jeszcze niepotwierdzone. Możesz ponownie sprawdzić kod.'}
          </p>
        )}
        {solved && next && (
          <button className={control} onClick={next}>
            {en ? 'Next task' : 'Następne zadanie'} →
          </button>
        )}
      </section>
    </div>
  );
}
