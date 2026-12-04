import { useState } from 'react';
import { Box, Rabbit } from 'lucide-react';
import type { JuniorMission } from '../data/robloxJuniorData';
import './juniorMissionScene.css';

const control = 'rounded-lg border border-slate-600 px-3 py-2 text-sm font-semibold hover:border-indigo-400 disabled:opacity-40';
const stage = 'relative overflow-hidden rounded-xl border border-slate-700 bg-slate-950';
type SceneProps = { isEn: boolean };

function JumpScene({ isEn }: SceneProps) {
  const [power, setPower] = useState(50);
  const [attempt, setAttempt] = useState(0);
  const [tested, setTested] = useState<number | null>(null);
  return <>
    <h3 className="font-semibold">{isEn ? 'Can the rabbit reach the ledge?' : 'Czy królik doskoczy do półki?'}</h3>
    <div className={stage + ' h-32'} aria-hidden="true">
      <div className="absolute inset-x-0 bottom-0 h-3 bg-slate-700" />
      <div className="absolute bottom-14 left-1/2 right-0 h-3 rounded-l bg-indigo-400" />
      <Rabbit key={attempt} data-jump={tested === null ? undefined : tested >= 85 ? 'high' : 'low'} className="junior-jumper absolute bottom-3 left-[16%] size-8 text-indigo-200" />
    </div>
    <div className="flex flex-wrap items-center gap-3"><label>JumpPower <select className={control + ' bg-slate-900'} value={power} onChange={e => { setPower(Number(e.target.value)); setTested(null); }}>
      {[50, 95].map(n => <option key={n}>{n}</option>)}</select></label>
      <button type="button" className={control} onClick={() => {setTested(power); setAttempt(n => n + 1);}}>{isEn ? 'Jump' : 'Skocz'}</button>
    </div>
    <p role="status">{tested === null ? '' : tested >= 85 ? (isEn ? 'On the ledge! More jump power lifted the rabbit higher.' : 'Na półce! Większa siła skoku uniosła królika wyżej.') : (isEn ? 'Too low. Try stronger boots.' : 'Za nisko. Wypróbuj mocniejsze buty.')}</p>
  </>;
}

const paints = [
  {name: 'Bright blue', pl: 'Niebieski', en: 'Blue', hex: '#268bd2'},
  {name: 'Bright yellow', pl: 'Złoty', en: 'Gold', hex: '#edbc46'},
  {name: 'Bright red', pl: 'Czerwony', en: 'Red', hex: '#ed5454'},
];
function PaintScene({ isEn }: SceneProps) {
  const [paint, setPaint] = useState(paints[0]);
  return <>
    <h3 className="font-semibold">{isEn ? 'What colour will your block turn?' : 'Jaki kolor będzie miał Twój klocek?'}</h3>
    <div className={stage + ' grid h-24 place-items-center'}><Box aria-hidden="true" size={60} className="motion-safe:transition-colors" style={{color:paint.hex}} /></div>
    <div className="flex flex-wrap gap-2">{paints.map(item => <button key={item.name} type="button" className={control} aria-pressed={paint === item} onClick={() => setPaint(item)}>{isEn ? item.en : item.pl}</button>)}</div>
    <code className="block break-words text-sm" role="status">part.BrickColor = BrickColor.new("{paint.name}")</code>
  </>;
}

function ShopScene({ isEn }: SceneProps) {
  const [coins, setCoins] = useState(4);
  const [result, setResult] = useState<'short' | 'bought' | null>(null);
  return <>
    <h3 className="font-semibold">{isEn ? 'Can you buy the upgrade for 5 coins?' : 'Czy kupisz ulepszenie za 5 monet?'}</h3>
    <div className={stage + ' p-4'}><p className="mb-2">{isEn ? 'Wallet' : 'Portfel'} · {coins}/5</p>
      <div aria-hidden="true" className="flex gap-2">{Array.from({length:5}, (_, i) => <span key={i} className={'size-5 rounded-full border border-amber-400 motion-safe:transition-colors ' + (i < coins ? 'bg-amber-400' : '')} />)}</div>
    </div>
    <div className="flex flex-wrap gap-2">
      <button type="button" className={control} disabled={coins === 5 || result === 'bought'} onClick={() => {setCoins(n => n + 1);setResult(null);}}>{isEn ? 'Collect a coin' : 'Zbierz monetę'}</button>
      <button type="button" className={control} disabled={result === 'bought'} onClick={() => {if (coins >= 5) {setCoins(n => n - 5);setResult('bought');} else setResult('short');}}>{isEn ? 'Buy' : 'Kup'}</button>
      {result === 'bought' && <button type="button" className={control} onClick={() => {setCoins(4);setResult(null);}}>{isEn ? 'Try again' : 'Spróbuj ponownie'}</button>}
    </div>
    <p role="status">{result === 'short' ? (isEn ? 'One more coin to go!' : 'Brakuje jednej monety!') : result === 'bought' ? (isEn ? 'Upgrade unlocked. Five coins spent.' : 'Ulepszenie odblokowane. Wydano pięć monet.') : ''}</p>
  </>;
}

export function JuniorMissionScene({ mission, isEn }: SceneProps & {mission: JuniorMission}) {
  const [index, setIndex] = useState(0);
  const steps = isEn ? mission.robloxStudioStepsEn : mission.robloxStudioStepsPl;
  const custom = mission.id === 'jr-blocks-1' ? <JumpScene isEn={isEn} /> :
    mission.id === 'jr-blocks-3' ? <PaintScene isEn={isEn} /> :
    mission.id === 'jr-tycoon-2' ? <ShopScene isEn={isEn} /> : null;
  if (!custom && (mission.practice || !steps.length)) return null;
  const current = Math.min(index, steps.length - 1);
  return <section aria-label={isEn ? 'Mission preview' : 'Pokaz misji'} className="space-y-3 rounded-xl border border-slate-700 bg-slate-900 p-4">
    {custom ?? <>
      <h3 className="font-semibold">{isEn ? 'Build it in Roblox Studio' : 'Zbuduj to w Roblox Studio'}</h3>
      <p key={current} className="junior-step leading-relaxed" aria-live="polite">{steps[current]}</p>
      <div className="flex flex-wrap items-center gap-2"><span className="mr-auto text-sm text-slate-400">{isEn ? 'Step' : 'Krok'} {current + 1}/{steps.length}</span>
        <button type="button" disabled={current === 0} className={control} onClick={() => setIndex(current - 1)}>{isEn ? 'Back' : 'Wstecz'}</button>
        {steps.length > 1 && <button type="button" className={control} onClick={() => setIndex((current + 1) % steps.length)}>{current + 1 === steps.length ? (isEn ? 'Restart' : 'Od początku') : (isEn ? 'Next' : 'Dalej')}</button>}
      </div>
    </>}
  </section>;
}
