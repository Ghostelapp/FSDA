import { useEffect, useRef, useState } from 'react';

type Result = 'ready' | 'running' | 'fell' | 'delivered';

export function BridgeMysteryPractice({ isEn, onComplete }: {isEn: boolean; onComplete: () => void}) {
  const [heavy, setHeavy] = useState(false);
  const [seconds, setSeconds] = useState(2);
  const [runningShoes, setRunningShoes] = useState(false);
  const [result, setResult] = useState<Result>('ready');
  const [progress, setProgress] = useState(0);
  const [hints, setHints] = useState(0);
  const [voiceUnavailable, setVoiceUnavailable] = useState(false);
  const clock = useRef<number | null>(null);
  const speech = useRef<SpeechSynthesisUtterance | null>(null);
  useEffect(() => () => {
    if (clock.current !== null) window.clearInterval(clock.current);
    if (speech.current) window.speechSynthesis?.cancel();
  }, []);
  const t = (pl: string, en: string) => isEn ? en : pl;
  const instruction = heavy
    ? t('Druga paczka jest cięższa. Czy ten sam most wystarczy? Wyślij ją i sprawdź.', 'The second parcel is heavier. Will the same bridge work? Send it and see.')
    : t('Przenieś paczkę na drugi brzeg. Gdy most zniknie za wcześnie, zmień zegar lub buty kuriera.', 'Carry the parcel across. If the bridge disappears too soon, change the timer or the courier’s shoes.');
  const locked = result === 'running' || result === 'delivered';
  const hintsText = [
    t('Gdzie jest kurier, gdy most znika?', 'Where is the courier when the bridge disappears?'),
    t('Zmień jedną rzecz. Co się stanie, jeśli most poczeka dłużej?', 'Change one thing. What happens if the bridge waits longer?'),
    t('Spróbuj sześciu sekund. Potem sprawdź, czy szybsze buty też pomogą.', 'Try six seconds. Then see if faster shoes help too.'),
  ];
  function send() {
    if (locked || clock.current !== null) return;
    const crossingTime = (heavy ? 6 : 4) / (runningShoes ? 2 : 1);
    const duration = Math.min(seconds, crossingTime);
    const start = performance.now();
    setResult('running');
    setProgress(0);
    clock.current = window.setInterval(() => {
      const elapsed = (performance.now() - start) / 1000;
      setProgress(Math.min(duration, elapsed) / crossingTime);
      if (elapsed < duration) return;
      window.clearInterval(clock.current!);
      clock.current = null;
      const success = crossingTime <= seconds;
      setResult(success ? 'delivered' : 'fell');
      if (heavy && success) onComplete();
    }, 40);
  }
  function readAloud() {
    try {
      const voice = new SpeechSynthesisUtterance(instruction);
      voice.lang = isEn ? 'en-US' : 'pl-PL';
      window.speechSynthesis.cancel();
      voice.onerror = e => {
        if (e.error !== 'interrupted' && e.error !== 'canceled') setVoiceUnavailable(true);
      };
      speech.current = voice;
      window.speechSynthesis.speak(voice);
    } catch { setVoiceUnavailable(true); }
  }
  const action = 'rounded-lg border border-cyan-400 px-3 py-2 text-sm font-bold disabled:opacity-50';
  return <section className="space-y-4">
    <h4 className="font-bold text-amber-300">{heavy ? t('Paczka 2 z 2 · ciężka', 'Parcel 2 of 2 · heavy') : t('Paczka 1 z 2 · lekka', 'Parcel 1 of 2 · light')}</h4>
    <p>{instruction}</p>
    <button type="button" className={action} onClick={readAloud}>{t('🔊 Przeczytaj polecenie', '🔊 Read the instructions')}</button>
    {voiceUnavailable && <p role="status">{t('Odczyt głosowy jest niedostępny w tej przeglądarce.', 'Read-aloud is unavailable in this browser.')}</p>}
    <div aria-hidden="true" className="relative h-28 overflow-hidden rounded-xl bg-sky-900">
      <div className="absolute inset-x-0 bottom-0 h-7 bg-cyan-600" />
      <div className="absolute bottom-7 left-0 h-6 w-[10%] rounded-r bg-emerald-500" />
      <div className="absolute bottom-7 right-0 h-6 w-[10%] rounded-l bg-emerald-500" />
      {result !== 'fell' && <div className="absolute bottom-10 left-[9%] right-[9%] h-2 rounded bg-amber-400" />}
      <span className="absolute right-1 top-1">🏁</span>
      <span className="absolute -translate-x-1/2 text-2xl" style={{left: (8 + 84 * progress) + '%', bottom: result === 'fell' ? 0 : '3rem'}}>📦</span>
    </div>
    <div className="flex flex-wrap gap-4">
      <label>{t('⏱ Czas mostu', '⏱ Bridge timer')} <select className="rounded bg-slate-800 p-2" disabled={locked} value={seconds} onChange={e => setSeconds(Number(e.target.value))}>{[2,4,6].map(n => <option key={n} value={n}>{n} s</option>)}</select></label>
      <label>{t('👟 Buty kuriera', '👟 Courier shoes')} <select className="rounded bg-slate-800 p-2" disabled={locked} value={Number(runningShoes)} onChange={e => setRunningShoes(e.target.value === '1')}><option value="0">{t('Spacer', 'Walk')}</option><option value="1">{t('Bieg', 'Run')}</option></select></label>
    </div>
    <p role="status">{result === 'running' ? t('Kurier jest na moście…', 'The courier is crossing…') : result === 'fell' ? t('Most zniknął za wcześnie. Paczka wróciła do wysyłki!', 'The bridge disappeared too soon. The parcel is ready to retry!') : result === 'delivered' ? (heavy ? t('Obie paczki doręczone!', 'Both parcels delivered!') : t('Pierwsza paczka doręczona!', 'First parcel delivered!')) : ''}</p>
    <div className="flex flex-wrap gap-2">
      {result === 'delivered' ? <button className={action} onClick={() => {
        setHeavy(!heavy); setResult('ready'); setProgress(0); setHints(0);
        if (heavy) { setSeconds(2); setRunningShoes(false); }
      }}>{heavy ? t('Zagraj ponownie', 'Play again') : t('Weź cięższą paczkę', 'Pick up the heavier parcel')}</button> :
        <button className={action} disabled={locked} onClick={send}>{t('Wyślij paczkę', 'Send parcel')}</button>}
      {hints < hintsText.length && <button className={action} onClick={() => setHints(hints + 1)}>{t('Podpowiedź', 'Hint')} {hints + 1}/3</button>}
    </div>
    {hints > 0 && <ol className="list-decimal space-y-1 pl-6">{hintsText.slice(0,hints).map(text => <li key={text}>{text}</li>)}</ol>}
  </section>;
}
