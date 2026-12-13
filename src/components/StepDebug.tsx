import React, { useState } from 'react';
import { traceCode, exampleLoop, type Frame } from '../utils/stepDebug';

const btn = 'min-h-11 rounded-lg border border-slate-600 px-3 text-xs hover:bg-slate-800 disabled:opacity-40';
const arrayExample = `function sum(prices) {
  let total = 0;
  for (let i = 0; i < prices.length; i++) {
    total += prices[i];
  }
  return total;
}
const cart = [8, 15, 7];
console.log(sum(cart));`;
export default function StepDebug({
  js,
  en,
  initial = exampleLoop,
}: {
  js: string;
  en: boolean;
  initial?: string;
}) {
  const [text, change] = useState(initial);
  const [frames, set] = useState<Frame[]>([]);
  const [error, warn] = useState('');
  const [at, move] = useState(0);
  const [stop, mark] = useState<number>();
  function reset(s: string) {
    change(s);
    set([]);
    warn('');
    move(0);
    mark(undefined);
  }
  function start() {
    try {
      set(traceCode(text, en));
      move(0);
      warn('');
    } catch (e) {
      set([]);
      warn(e instanceof Error ? e.message : String(e));
    }
  }
  const current = frames[at];
  const target = frames.findIndex((f, j) => j > at && f.line === stop);
  const previous = new Map(frames[at - 1]?.vars);
  return (
    <div className="space-y-3 pt-3">
      <p>
        {en
          ? 'Separate scratchpad for numbers, let/const, arithmetic, comparisons, if, for, while and console.log. Use function declarations with local variables, numeric returns and read-only number arrays. No DOM.'
          : 'Osobny brudnopis do liczb, let/const, działań, porównań, if, for, while i console.log. Możesz deklarować funkcje z lokalnymi zmiennymi i liczbowym wynikiem oraz odczytywać tablice liczb. Bez DOM.'}
      </p>
      <div className="flex flex-wrap gap-2">
        <button className={btn} type="button" disabled={!js.trim()} onClick={() => reset(js)}>
          {en ? 'Copy from editor' : 'Skopiuj z edytora'}
        </button>
        <button className={btn} type="button" onClick={() => reset(arrayExample)}>
          {en ? 'Cart and function' : 'Koszyk i funkcja'}
        </button>
        <button className={btn} type="button" onClick={() => reset(exampleLoop)}>
          {en ? 'Loop example' : 'Przykład pętli'}
        </button>
      </div>
      {!current ? (
        <textarea
          aria-label="JavaScript"
          className="w-full font-mono p-3 bg-slate-950 text-sm rounded-lg"
          rows={6}
          value={text}
          onChange={(e) => reset(e.target.value)}
        />
      ) : (
        <>
          <p>
            {en
              ? 'Select a line for a breakpoint. Values are shown after each step.'
              : 'Kliknij wiersz, aby ustawić punkt przerwania. Wartości widać po każdym kroku.'}
          </p>
          <div className="max-h-64 overflow-auto bg-slate-950 rounded-lg font-mono">
            {text.split(/\r\n?|\n|\u2028|\u2029/).map((s, i) => (
              <button
                type="button"
                key={i}
                aria-pressed={stop === i + 1}
                disabled={!frames.some((f) => f.line === i + 1)}
                onClick={() => mark(stop === i + 1 ? undefined : i + 1)}
                className={
                  'text-left block w-full px-2 py-1.5 whitespace-pre-wrap break-all ' +
                  (current.line === i + 1 ? 'bg-sky-900 text-white' : 'text-slate-300')
                }
              >
                <span className="text-sky-300">
                  {stop === i + 1 ? '● ' : ''}
                  {i + 1}{' '}
                </span>
                {s}
              </button>
            ))}
          </div>
          <div aria-live="polite" className="flex gap-2 flex-wrap">
            <strong>
              {at + 1}/{frames.length} · L{current.line}
            </strong>
            {current.stack && <span className="break-all">{current.stack.join(' → ')}</span>}
            {current.returned !== undefined && <code>return {String(current.returned)}</code>}
            {current.vars.map(([k, v]) => (
              <code className={previous.get(k) !== v ? 'text-sky-300 break-all' : 'break-all'} key={k}>
                {k} = {Array.isArray(v) ? '[' + v.join(', ') + ']' : String(v)}
              </code>
            ))}
            {current.test !== undefined && (
              <span>
                {en ? 'Condition' : 'Warunek'} → {String(current.test)}
              </span>
            )}
          </div>
          <p className="break-all">
            {en ? 'Output' : 'Konsola'} →{' '}
            {frames
              .slice(0, at + 1)
              .filter((f) => f.output !== undefined)
              .map((f) => String(f.output))
              .join(' · ') || '—'}
          </p>
        </>
      )}
      {error && (
        <p role="alert" className="text-amber-300 break-all">
          {error}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        {!current ? (
          <button type="button" className={btn} onClick={start}>
            {en ? 'Start debugging' : 'Uruchom debugger'}
          </button>
        ) : (
          <>
            <button type="button" className={btn} disabled={!at} onClick={() => move(at - 1)}>
              {en ? 'Back' : 'Wstecz'}
            </button>
            <button
              type="button"
              className={btn}
              disabled={at === frames.length - 1}
              onClick={() => move(at + 1)}
            >
              {en ? 'Step' : 'Krok'}
            </button>
            <button
              type="button"
              className={btn}
              disabled={at === frames.length - 1}
              onClick={() => move(target < 0 ? frames.length - 1 : target)}
            >
              {target < 0 ? (en ? 'Finish' : 'Do końca') : en ? 'To breakpoint' : 'Do punktu'}
            </button>
            <button type="button" className={btn} onClick={() => reset(text)}>
              {en ? 'Edit' : 'Edytuj'}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
