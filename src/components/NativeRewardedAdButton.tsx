import React, { useEffect, useRef, useState } from 'react';
import { beginAdmobHeart, consumeSparkAdmobSession, NativeAdmobRewardType } from '../firebase';
import { useApp } from '../context/AppContext';
import { Play, Sparkles, CheckCircle2, Clock } from 'lucide-react';

interface NativeRewardedAdButtonProps {
  rewardType: NativeAdmobRewardType;
  lessonId?: string;
  labelPl: string;
  labelEn: string;
  onRewardEarned?: () => void;
  className?: string;
  dataTestId?: string;
}

export const NativeRewardedAdButton: React.FC<NativeRewardedAdButtonProps> = ({
  rewardType,
  lessonId,
  labelPl,
  labelEn,
  onRewardEarned,
  className = '',
  dataTestId,
}) => {
  const {
    isAuthenticated,
    activeTab,
    adSenseConfig,
    claimNativeAdmobReward,
    language,
  } = useApp();
  const isEn = language === 'en';

  const win =
    typeof window !== 'undefined'
      ? (window as Window & {
          __FSDA_HEART_AD__?: boolean;
          ReactNativeWebView?: { postMessage(message: string): void };
        })
      : undefined;

  const bridge = win?.ReactNativeWebView;
  const hasNativeAdmobBridge = Boolean(win?.__FSDA_HEART_AD__ && bridge);
  const isEligible = Boolean(
    isAuthenticated &&
      activeTab !== 'roblox_junior' &&
      adSenseConfig.enabled &&
      adSenseConfig.placements.rewarded
  );

  const [busy, setBusy] = useState(false);
  const [webCountdown, setWebCountdown] = useState<number | null>(null);
  const [message, setMessage] = useState('');
  const [completedOnce, setCompletedOnce] = useState(false);
  const pendingTokenRef = useRef<string | null>(null);
  const onRewardEarnedRef = useRef(onRewardEarned);
  onRewardEarnedRef.current = onRewardEarned;
  const claimRewardRef = useRef(claimNativeAdmobReward);
  claimRewardRef.current = claimNativeAdmobReward;

  useEffect(() => {
    if (!isEligible || !hasNativeAdmobBridge) return;
    function onResult(event: Event) {
      const detail = (event as CustomEvent).detail;
      if (!pendingTokenRef.current || detail?.token !== pendingTokenRef.current) return;
      const finishedToken = pendingTokenRef.current;
      pendingTokenRef.current = null;
      setBusy(false);

      if (detail.status === 'pending' || detail.status === 'demo') {
        setCompletedOnce(true);
        onRewardEarnedRef.current?.();
        const sparkSession = consumeSparkAdmobSession(finishedToken);
        if (sparkSession) {
          const res = claimRewardRef.current(sparkSession.rewardType, sparkSession.lessonId);
          setMessage(res.message);
        } else if (detail.status === 'pending') {
          setMessage(
            isEn
              ? 'Ad completed! Verifying your reward on the server...'
              : 'Reklama obejrzana! Trwa serwerowe przyznawanie nagrody...'
          );
        } else {
          setMessage(isEn ? 'Test ad completed!' : 'Reklama testowa zakończona!');
        }
      } else if (detail.status === 'unavailable') {
        consumeSparkAdmobSession(finishedToken);
        setMessage(
          isEn
            ? 'Ad unavailable right now. Try again shortly.'
            : 'Reklama chwilowo niedostępna. Spróbuj ponownie za chwilę.'
        );
      } else {
        consumeSparkAdmobSession(finishedToken);
      }
    }

    window.addEventListener('fsda:heart:result', onResult);
    return () => {
      window.removeEventListener('fsda:heart:result', onResult);
      if (pendingTokenRef.current) {
        consumeSparkAdmobSession(pendingTokenRef.current);
        bridge?.postMessage('fsda:heart:cancel');
      }
      pendingTokenRef.current = null;
    };
  }, [bridge, hasNativeAdmobBridge, isEligible, isEn]);

  useEffect(() => {
    if (webCountdown === null) return;
    if (webCountdown <= 0) {
      setWebCountdown(null);
      setBusy(false);
      setCompletedOnce(true);
      onRewardEarnedRef.current?.();
      const res = claimRewardRef.current(rewardType, lessonId);
      setMessage(res.message);
      return;
    }
    const timer = setTimeout(() => {
      setWebCountdown((prev) => (prev !== null ? prev - 1 : null));
    }, 1000);
    return () => clearTimeout(timer);
  }, [webCountdown, rewardType, lessonId]);

  if (!isEligible) return null;

  const handleWatch = async () => {
    if (pendingTokenRef.current || busy) return;
    setBusy(true);
    setMessage('');

    if (hasNativeAdmobBridge && bridge) {
      pendingTokenRef.current = 'starting';
      try {
        const token = await beginAdmobHeart(rewardType, lessonId);
        if (pendingTokenRef.current !== 'starting') return;
        pendingTokenRef.current = token;
        bridge.postMessage('fsda:heart:' + token);
      } catch {
        pendingTokenRef.current = null;
        setBusy(false);
        setMessage(
          isEn
            ? 'Reward limit or cooldown active (45s / max 5 per day).'
            : 'Limit nagród lub przerwa 45s aktywna (maks. 5 dziennie).'
        );
      }
      return;
    }

    // Web / non-AdMob WebView fallback: 5-second interactive sponsor ad preview
    setWebCountdown(5);
  };

  return (
    <div className="space-y-1.5">
      <button
        type="button"
        disabled={busy || (completedOnce && rewardType !== 'heart')}
        onClick={handleWatch}
        data-testid={dataTestId || `native-rewarded-ad-${rewardType}`}
        className={
          className ||
          'inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 px-4 py-2 text-xs font-bold text-white shadow-md transition-all disabled:opacity-60 cursor-pointer'
        }
      >
        {webCountdown !== null ? (
          <Clock className="h-3.5 w-3.5 text-amber-300 animate-spin shrink-0" />
        ) : completedOnce && rewardType !== 'heart' ? (
          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-300 shrink-0" />
        ) : rewardType === 'xp_bonus' ? (
          <Sparkles className="h-3.5 w-3.5 text-amber-300 shrink-0" />
        ) : (
          <Play className="h-3.5 w-3.5 shrink-0" />
        )}
        <span>
          {webCountdown !== null
            ? isEn
              ? `Watching ad (${webCountdown}s)…`
              : `Trwa reklama (${webCountdown}s)…`
            : busy
            ? isEn
              ? 'Loading ad…'
              : 'Ładowanie reklamy…'
            : isEn
            ? labelEn
            : labelPl}
        </span>
      </button>
      {message && (
        <p role="status" className="text-xs text-indigo-200 font-medium">
          {message}
        </p>
      )}
    </div>
  );
};
