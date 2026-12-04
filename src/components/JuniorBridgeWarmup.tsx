import React, { useState } from 'react';
import { Flag, Footprints } from 'lucide-react';

const riverWidth = 4;

export function JuniorBridgeWarmup({ isEn }: { isEn: boolean }) {
  const [planks, setPlanks] = useState(2);
  const [tested, setTested] = useState(false);
  const reached = Math.min(planks, riverWidth);
  const success = tested && reached === riverWidth;
  return (
    <section aria-labelledby="bridge-warmup" className="mt-5 space-y-3 rounded-xl border border-teal-400/40 bg-slate-950 p-4">
      <h2 id="bridge-warmup" tabIndex={-1} className="text-xl font-bold text-teal-200">
        {isEn ? 'Warm-up · Build a bridge' : 'Rozgrzewka · Zbuduj most'}
      </h2>
      <p>{isEn ? 'The river is four planks wide. Can you help the explorer reach the flag?' : 'Rzeka ma szerokość czterech desek. Pomożesz odkrywcy dotrzeć do flagi?'}</p>
      <div aria-hidden="true" className="grid grid-cols-6 items-end overflow-hidden rounded-lg bg-cyan-900">
        {Array.from({ length: riverWidth + 2 }, (_, index) => {
          const bank = index === 0 || index === riverWidth + 1;
          const explorer = index === (tested ? (success ? riverWidth + 1 : reached) : 0);
          return (
            <div key={index} className="flex h-16 flex-col justify-end">
              <div className="flex h-8 items-end justify-center gap-1">
                {explorer && <Footprints className="h-6 w-6 text-white" />}
                {index === riverWidth + 1 && <Flag className="h-5 w-5 text-amber-300" />}
              </div>
              <div className={bank ? 'h-4 bg-emerald-500' : index <= planks ? 'h-4 rounded-sm border-x border-amber-950 bg-amber-400' : 'h-4'} />
            </div>
          );
        })}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <label className="font-semibold">{isEn ? 'Planks' : 'Liczba desek'}{' '}
          <select className="rounded bg-slate-800 px-3 py-2" value={planks} onChange={event => {
            setPlanks(Number(event.target.value));
            setTested(false);
          }}>
            {[1, 2, 3, 4].map(count => <option key={count} value={count}>{count}</option>)}
          </select>
        </label>
        <button type="button" onClick={() => setTested(true)} className="rounded-lg bg-teal-300 px-4 py-2 font-bold text-slate-950">
          {isEn ? 'Try crossing' : 'Przejdź przez most'}
        </button>
      </div>
      <div role="status" aria-live="polite">
        {tested && <>
          <p>{success
            ? (isEn ? 'Across! All four planks connect the two banks.' : 'Udało się! Cztery deski połączyły oba brzegi.')
            : (isEn ? 'The explorer stopped at the last plank. Lengthen the bridge and try again.' : 'Odkrywca stoi na ostatniej desce. Wydłuż most i spróbuj ponownie.')}</p>
          <p className="mt-2 text-sm text-slate-300"><code>local planks = {planks}</code> — {isEn ? 'this number tells the game how many planks to lay down.' : 'ta liczba mówi grze, ile desek ułożyć.'}</p>
        </>}
      </div>
      {success && <button type="button" className="rounded-lg border border-teal-300 px-4 py-2" onClick={() => document.getElementById('junior-mission-title')?.focus()}>
        {isEn ? 'Try the jump boots next' : 'Teraz wypróbuj superbuty'}
      </button>}
    </section>
  );
}
