import React, { useState } from 'react';
import { tickets, type Ticket } from '../data/teamTickets';
import { checkTicket } from '../utils/ticketChecks';
import StepDebug from './StepDebug';

const btn =
  'min-h-11 rounded-lg px-3 py-2 text-sm border border-slate-600 hover:bg-slate-800 disabled:opacity-50';
const primary =
  'min-h-11 rounded-lg px-4 py-2 text-sm font-semibold bg-sky-300 text-slate-950 disabled:opacity-50';

function Review({ t, en, approve }: { t: Ticket; en: boolean; approve: () => void }) {
  const l = Number(en);
  const lines = t.source.split('\n');
  const [line, pick] = useState(0);
  const [cause, comment] = useState(-1);
  const [checked, check] = useState(false);
  const [patch, edit] = useState('');
  const [results, set] = useState<ReturnType<typeof checkTicket>>([]);
  const [error, warn] = useState('');
  const [debug, inspect] = useState('');
  const ready = checked && line === t.line && cause === t.cause;
  const passed = results.length === t.cases.length && results.every((r) => r.pass);
  function clear() {
    set([]);
    warn('');
    inspect('');
  }
  function run() {
    clear();
    try {
      set(checkTicket(t, line, patch, en));
    } catch (e) {
      warn(e instanceof Error ? e.message : String(e));
    }
  }
  return (
    <div className="space-y-4 min-w-0">
      <h2 className="font-bold text-lg">
        {t.team} · {t.title[l]}
      </h2>
      <p>{t.brief[l]}</p>
      <p className="text-sky-200 break-all font-mono">
        check({t.cases[0][0]}) → {t.cases[0][1]}
      </p>
      <p>
        {en
          ? '1. Select the defective line and review comment.'
          : '1. Wskaż wadliwy wiersz i wybierz komentarz do zmiany.'}
      </p>
      <div className="bg-slate-950 rounded-xl p-2 font-mono text-xs sm:text-sm">
        {lines.map((s, i) => (
          <button
            type="button"
            key={i}
            aria-pressed={line === i + 1}
            className={
              'min-h-9 w-full text-left px-2 whitespace-pre-wrap break-all rounded ' +
              (line === i + 1 ? 'bg-sky-900' : 'hover:bg-slate-800')
            }
            onClick={() => {
              if (line === i + 1) return;
              pick(i + 1);
              check(false);
              edit(s);
              clear();
            }}
          >
            <span className="text-sky-300">{i + 1} </span>
            {s}
          </button>
        ))}
      </div>
      <div className="space-y-2">
        {t.comments.map((c, i) => (
          <label className="flex items-start gap-2 cursor-pointer py-1" key={i}>
            <input
              className="mt-1"
              type="radio"
              name={t.id}
              checked={cause === i}
              onChange={() => {
                comment(i);
                check(false);
                clear();
              }}
            />
            {c[l]}
          </label>
        ))}
      </div>
      <button type="button" className={btn} disabled={!line || cause < 0} onClick={() => check(true)}>
        {en ? 'Check review' : 'Sprawdź ocenę'}
      </button>
      <div role="status">
        {checked &&
          (ready
            ? t.why[l]
            : line !== t.line
              ? en
                ? 'Trace the example and find where the value goes wrong.'
                : 'Prześledź przykład i sprawdź, w którym miejscu wartość staje się błędna.'
              : en
                ? 'Right line. Reconsider the cause.'
                : 'Trafny wybór wiersza. Sprawdź jeszcze przyczynę.')}
      </div>
      {ready && (
        <>
          <label className="block">
            {en ? '2. Replace line ' : '2. Popraw wiersz '}
            {line}
            <input
              spellCheck={false}
              className="block w-full bg-slate-950 rounded-lg font-mono p-3 mt-2 border border-slate-600"
              value={patch}
              maxLength={200}
              onChange={(e) => {
                edit(e.target.value);
                clear();
              }}
            />
          </label>
          <button type="button" className={primary} onClick={run}>
            {en ? 'Run checks' : 'Uruchom testy'}
          </button>
          {error && (
            <p role="alert" className="break-all text-amber-300">
              {error}
            </p>
          )}
          {results.length > 0 && (
            <div aria-live="polite">
              {results.map((r) => (
                <div
                  key={r.args}
                  className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-700 py-2"
                >
                  <code className="break-all">
                    {r.pass ? '✓' : '✗'} check({r.args}) → {String(r.actual)}{' '}
                    {!r.pass && ' · ' + (en ? 'Expected ' : 'Oczekiwano ') + r.expected}
                  </code>
                  <button
                    className={btn}
                    type="button"
                    onClick={() => inspect(debug === r.source ? '' : r.source)}
                  >
                    {debug === r.source ? (en ? 'Close' : 'Zamknij') : 'Debugger'}
                  </button>
                </div>
              ))}
            </div>
          )}
          {passed && (
            <button type="button" className={primary} onClick={approve}>
              {en ? '3. Approve patch' : '3. Zatwierdź poprawkę'}
            </button>
          )}
        </>
      )}
      {!ready && (
        <button
          className={btn}
          type="button"
          onClick={() => inspect(debug ? '' : t.source + '\nconsole.log(check(' + t.cases[0][0] + '));')}
        >
          {debug ? (en ? 'Close' : 'Zamknij') : en ? 'Debug example' : 'Prześledź przykład'}
        </button>
      )}
      {debug && <StepDebug key={debug} js={debug} initial={debug} en={en} />}
    </div>
  );
}

export default function TeamReview({ uid, en }: { uid: string; en: boolean }) {
  const key = 'fsda.reviews.team.v1.' + uid;
  const [done, save] = useState(() =>
    tickets
      .filter((t) => {
        try {
          return localStorage.getItem(key + t.id) === '1';
        } catch {
          return false;
        }
      })
      .map((t) => t.id),
  );
  const [index, select] = useState(() =>
    Math.max(
      0,
      tickets.findIndex((t) => !done.includes(t.id)),
    ),
  );
  const [failed, warn] = useState(false);
  const [approved, finish] = useState(false);
  const t = tickets[index];
  function approve() {
    try {
      localStorage.setItem(key + t.id, '1');
    } catch {
      warn(true);
    }
    if (!done.includes(t.id)) save([...done, t.id]);
    finish(true);
  }
  return (
    <section className="mx-auto max-w-3xl p-4 sm:p-6 rounded-2xl bg-slate-900 border border-slate-700 text-sm text-slate-200 space-y-4">
      <h2 className="font-bold text-lg">
        {en ? 'Team sprint' : 'Sprint zespołu'} · {done.length}/{tickets.length}
      </h2>
      <p className="text-xs text-slate-400">
        {en
          ? 'Practice only · Approvals saved on this device · No XP or hearts'
          : 'Trening · Zatwierdzenia na tym urządzeniu · Bez zmian XP i serc'}
      </p>
      <select
        aria-label={en ? 'Ticket' : 'Zgłoszenie'}
        value={index}
        className="bg-slate-950 w-full rounded-lg p-3"
        onChange={(e) => {
          select(Number(e.target.value));
          finish(false);
        }}
      >
        {tickets.map((ticket, i) => (
          <option value={i} key={ticket.id}>
            {done.includes(ticket.id) ? '✓ ' : ''}
            {ticket.id} · {ticket.title[Number(en)]}
          </option>
        ))}
      </select>
      {failed && <p role="alert">{en ? 'Local save unavailable.' : 'Zapis lokalny niedostępny.'}</p>}
      {approved ? (
        <div role="status" className="space-y-3">
          <p>
            ✓ {t.id} · {en ? 'Approved' : 'Zatwierdzono'} · 4/4
          </p>
          {done.length === tickets.length ? (
            <p>{en ? 'Sprint complete.' : 'Sprint ukończony.'}</p>
          ) : (
            <button
              className={primary}
              type="button"
              onClick={() => {
                select(tickets.findIndex((x) => !done.includes(x.id)));
                finish(false);
              }}
            >
              {en ? 'Next ticket' : 'Następne zgłoszenie'}
            </button>
          )}
          <button type="button" className={btn} onClick={() => finish(false)}>
            {en ? 'Repeat' : 'Powtórz'}
          </button>
        </div>
      ) : (
        <Review key={t.id} t={t} en={en} approve={approve} />
      )}
    </section>
  );
}
