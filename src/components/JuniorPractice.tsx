import { useState } from 'react';

interface PracticeProps {
  isEn: boolean;
  onComplete: () => void;
}

const button = 'rounded-lg border border-cyan-500/60 bg-slate-900 px-3 py-2 text-sm text-cyan-100 disabled:opacity-40';

export function CoinPractice({ isEn, onComplete }: PracticeProps) {
  const [coins, setCoins] = useState(0);
  const [vault, setVault] = useState<number | null>(null);
  const [away, setAway] = useState(false);
  const [save, setSave] = useState(false);
  const [read, setRead] = useState(false);
  const [result, setResult] = useState<number | null>(null);
  function leave() {
    if (save) setVault(coins);
    setCoins(0);
    setResult(null);
    setAway(true);
  }
  function rejoin() {
    const restored = read ? vault ?? 0 : 0;
    setCoins(restored);
    setResult(restored);
    setAway(false);
    if (restored === 3) onComplete();
  }
  return <section className="space-y-3">
    <p>{isEn ? 'Collect three coins. Choose when to save and load them, then leave and rejoin.' : 'Zbierz trzy monety. Wybierz, kiedy je zapisać i odczytać, a potem wyjdź z gry i wróć.'}</p>
    <label className="block"><input type="checkbox" checked={save} disabled={away} onChange={e => setSave(e.target.checked)} /> {isEn ? 'On exit: save (SetAsync)' : 'Przy wyjściu zapisz wynik (SetAsync)'}</label>
    <label className="block"><input type="checkbox" checked={read} onChange={e => setRead(e.target.checked)} /> {isEn ? 'On entry: load (GetAsync)' : 'Przy wejściu odczytaj wynik (GetAsync)'}</label>
    <p aria-live="polite">{isEn ? 'Wallet' : 'Portfel'}: {coins} · {isEn ? 'Vault' : 'Sejf'}: {vault ?? '—'}</p>
    <div className="flex flex-wrap gap-2">
      <button className={button} disabled={away || coins >= 3} onClick={() => setCoins(coins + 1)}>{isEn ? 'Collect a coin' : 'Zbierz monetę'}</button>
      <button className={button} onClick={away ? rejoin : leave}>{away ? (isEn ? 'Rejoin' : 'Wróć do gry') : (isEn ? 'Leave game' : 'Wyjdź z gry')}</button>
    </div>
    {result !== null && <p role="status">{result === 3 ? (isEn ? 'All three coins returned!' : 'Wszystkie trzy monety wróciły!') : (isEn ? 'Check the vault and both operations, then retry.' : 'Sprawdź sejf oraz obie operacje i spróbuj ponownie.')}</p>}
  </section>;
}

export function GuardPractice({ isEn, onComplete }: PracticeProps) {
  const [wall, setWall] = useState<number | null>(null);
  const [route, setRoute] = useState<number[]>([]);
  const [blocked, setBlocked] = useState(false);
  // A five-column board, with start and goal in the middle row.
  function run(detour: boolean) {
    const path = [5, 6, 7, 8, 9];
    const hit = wall !== null && !detour;
    if (wall !== null) {
      const i = path.indexOf(wall);
      if (hit) path.splice(i);
      else path.splice(i, 1, wall - 6, wall - 5, wall - 4);
    }
    setRoute(path);
    setBlocked(hit);
    if (wall !== null && detour) onComplete();
  }
  return <section className="space-y-3">
    <p>{isEn ? 'Put a wall between the guard and the flag. Try walking straight, then test a route using waypoints.' : 'Ustaw ścianę między strażnikiem a flagą. Sprawdź marsz prosto, a potem trasę przez punkty pośrednie.'}</p>
    <div className="grid max-w-xs grid-cols-5 gap-1">{Array.from({ length: 10 }, (_, cell) => {
      const obstacleCell = cell >= 6 && cell <= 8;
      return <button key={cell} disabled={!obstacleCell} aria-label={(isEn ? 'Cell ' : 'Pole ') + (cell + 1)} aria-pressed={wall === cell} className="h-10 rounded border border-slate-600 enabled:hover:border-cyan-300" onClick={() => { setWall(cell); setRoute([]); setBlocked(false); }}>
        {cell === wall ? '🧱' : cell === 9 ? '🏁' : cell === 5 ? '🤖' : route.includes(cell) ? '●' : obstacleCell ? '+' : '·'}
      </button>;
    })}</div>
    <div className="flex flex-wrap gap-2">
      <button className={button} onClick={() => run(false)}>{isEn ? 'Walk straight' : 'Idź prosto'}</button>
      <button className={button} onClick={() => run(true)}>{isEn ? 'Follow waypoints' : 'Idź przez punkty'}</button>
    </div>
    <p role="status">{route.length > 0 && (blocked ? (isEn ? 'The wall stopped the guard.' : 'Ściana zatrzymała strażnika.') : wall === null ? (isEn ? 'Clear route. Add a wall on a + tile.' : 'Droga wolna. Dodaj ścianę na polu +.') : (isEn ? 'The guard reached the flag around the wall.' : 'Strażnik dotarł do flagi, omijając ścianę.'))}</p>
  </section>;
}
