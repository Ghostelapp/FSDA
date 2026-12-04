import React, { useEffect, useState } from 'react';
import { Flame, Moon, Sunrise, Trees } from 'lucide-react';
import { chapters, forestScript } from '../data/forest99/course';

function FirstNight({ en }: { en: boolean }) {
  const [log, setLog] = useState(4);
  const [elapsed, setElapsed] = useState<number | null>(null);
  const available = 6 + log;
  const limit = Math.min(10, available);
  const running = elapsed !== null && elapsed < limit;
  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => setElapsed(n => n === null ? null : Math.min(n + 1, limit)), 450);
    return () => window.clearInterval(id);
  }, [running, limit]);
  const won = elapsed === 10;
  return <section className="space-y-3 rounded-xl border border-slate-700 bg-slate-900 p-4">
    <h3 className="font-bold">{en ? 'Keep the campfire alive' : 'Utrzymaj ogień do świtu'}</h3>
    <p>{en ? 'Ten seconds until dawn. Six seconds of fuel left. How much time should one log add?' : 'Do świtu zostało 10 sekund. Ogień ma paliwo na 6. Ile sekund powinno dodać jedno polano?'}</p>
    <div aria-hidden="true" className={'flex h-24 items-end justify-around rounded-xl p-3 motion-safe:transition-colors ' + (won ? 'bg-amber-900/50' : 'bg-slate-950')}>
      <Trees className="size-12 text-emerald-500" /><Flame className={'size-9 ' + (elapsed !== null && elapsed >= available ? 'text-slate-600' : 'text-amber-400')} />{won ? <Sunrise className="self-start text-amber-300" /> : <Moon className="self-start text-indigo-300" />}
    </div>
    <div className="flex flex-wrap items-center gap-3"><label>{en ? 'One log' : 'Jedno polano'} <select className="rounded bg-slate-800 p-2" value={log} disabled={running} onChange={e => { setLog(Number(e.target.value)); setElapsed(null); }}>{[2,4,8].map(n => <option key={n} value={n}>{n} s</option>)}</select></label>
      <button disabled={running} className="rounded-lg bg-indigo-600 px-4 py-2 font-semibold text-white disabled:opacity-50" onClick={() => setElapsed(0)}>{en ? 'Test the night' : 'Sprawdź noc'}</button>
    </div>
    {elapsed !== null && <p className="font-mono text-sm">{en ? 'Dawn in' : 'Do świtu'} {10-elapsed} s · {en ? 'Fuel' : 'Paliwo'} {available-elapsed} s</p>}
    <p role="status">{elapsed === limit && (won ? (en ? 'Dawn! Your log lasted long enough.' : 'Świt! Polano wystarczyło na całą noc.') : (en ? 'The fire went out two seconds early. Try a larger log.' : 'Ogień zgasł dwie sekundy za wcześnie. Spróbuj większego polana.'))}</p>
  </section>;
}

export function ForestJuniorCourse({ en, userId }: { en: boolean; userId: string }) {
  const lang = en ? 1 : 0;
  const key = 'fsda_forest99_progress_' + userId;
  const [completed, setCompleted] = useState<number[]>(() => {
    try {
      const value: unknown = JSON.parse(localStorage.getItem(key) || '[]');
      return Array.isArray(value) ? chapters.map((_, i) => i).filter(i => value.includes(i)) : [];
    } catch { return []; }
  });
  const [index, setIndex] = useState(() => Math.max(0, chapters.findIndex((_, i) => !completed.includes(i))));
  const chapter = chapters[index];
  function finish() {
    const next = Array.from(new Set([...completed, index]));
    setCompleted(next);
    try { localStorage.setItem(key, JSON.stringify(next)); } catch { /* Session progress stays available. */ }
    if (index < chapters.length - 1) setIndex(index + 1);
  }
  function download() {
    const url = URL.createObjectURL(new Blob([forestScript(index)], {type:'text/plain;charset=utf-8'}));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Forest99-chapter-' + (index + 1) + '.server.lua';
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return <div className="mx-auto max-w-4xl space-y-5 px-4 py-6">
    <h1 className="text-3xl font-bold">{en ? 'Survive 99 Nights in the Forest' : 'Przetrwaj 99 nocy w lesie'}</h1>
    <p>{en ? 'Build one Roblox Studio game across six chapters. Gather supplies by day and keep your campfire burning by night.' : 'Zbuduj jedną grę w Roblox Studio w sześciu rozdziałach. Za dnia zbieraj zapasy, a w nocy pilnuj ogniska.'}</p>
    <label className="flex flex-wrap items-center gap-3">{en ? 'Chapter' : 'Rozdział'}
      <select className="max-w-full rounded-lg bg-slate-800 p-2" value={index} onChange={e => setIndex(Number(e.target.value))}>{chapters.map((ch,i) => <option value={i} key={ch.title[0]}>{i+1}. {ch.title[lang]} {completed.includes(i) ? '✓' : ''}</option>)}</select>
      <span>{completed.length}/6</span>
    </label>
    <article key={index} className="space-y-4">
      <h2 className="text-xl font-semibold">{chapter.title[lang]}</h2>
      {index === 0 && <FirstNight en={en} />}
      {index > 0 && <p>{en ? 'Open the same place in Studio. Stop Play and replace the old script with the full script for this chapter.' : 'Otwórz ten sam projekt w Studio. Zatrzymaj grę i zastąp poprzedni skrypt pełnym kodem tego rozdziału.'}</p>}
      <p>{chapter.task[lang]}</p>
      <details className="rounded-xl border border-slate-700 p-4"><summary className="cursor-pointer font-semibold">{en ? 'Full chapter script' : 'Pełny skrypt rozdziału'}</summary>
        <p className="my-3">{en ? 'Stop the game. Replace the contents of the same Script in ServerScriptService with this entire file, then press Play.' : 'Zatrzymaj grę. Zastąp całą zawartość tego samego Script w ServerScriptService kodem poniżej, a następnie naciśnij Play.'}</p>
        <button className="rounded border border-slate-600 px-3 py-2" onClick={download}>{en ? 'Download script' : 'Pobierz skrypt'}</button>
        <pre className="mt-3 max-h-80 overflow-auto rounded bg-slate-950 p-3 text-xs" tabIndex={0}><code>{forestScript(index)}</code></pre>
      </details>
      <p><strong>{en ? 'Test in Studio. ' : 'Próba w Studio. '}</strong>{chapter.test[lang]}</p>
      <button className="rounded-lg bg-indigo-600 px-4 py-2 font-semibold text-white disabled:opacity-50" disabled={index === 5 && completed.includes(index)} onClick={finish}>{en ? 'I tested this chapter' : 'Ten rozdział mam już przetestowany'}</button>
      {completed.length === 6 && <p role="status">{en ? 'All six chapters completed!' : 'Wszystkie sześć rozdziałów ukończone!'}</p>}
    </article>
  </div>;
}
