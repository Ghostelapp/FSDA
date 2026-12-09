import React, { useEffect, useRef, useState } from 'react';
import { beginAdmobHeart, consumeSparkAdmobSession, NativeAdmobRewardType } from '../firebase';
import { useApp } from '../context/AppContext';
import { Play, Sparkles, CheckCircle2 } from 'lucide-react';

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
    currentUser,
    firebaseUid,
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
  const isEligible = Boolean(
    win?.__FSDA_HEART_AD__ &&
      bridge &&
      firebaseUid &&
      isAuthenticated &&
      activeTab !== 'roblox_junior' &&
      !currentUser.isPro &&
      currentUser.role !== 'admin' &&
      adSenseConfig.enabled &&
      adSenseConfig.placements.rewarded
  );

  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [completedOnce, setCompletedOnce] = useState(false);
  const pendingTokenRef = useRef<string | null>(null);
  const onRewardEarnedRef = useRef(onRewardEarned);
  onRewardEarnedRef.current = onRewardEarned;
  const claimRewardRef = useRef(claimNativeAdmobReward);
  claimRewardRef.current = claimNativeAdmobReward;

  useEffect(() => {
    if (!isEligible) return;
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
  }, [bridge, isEligible, isEn]);

  if (!isEligible) return null;

  const handleWatch = async () => {
    if (!bridge || pendingTokenRef.current || busy) return;
    pendingTokenRef.current = 'starting';
    setBusy(true);
    setMessage('');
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
          'inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 px-4 py-2 text-xs font-bold text-white shadow-md transition-all disabled:opacity-60'
        }
      >
        {completedOnce && rewardType !== 'heart' ? (
          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-300 shrink-0" />
        ) : rewardType === 'xp_bonus' ? (
          <Sparkles className="h-3.5 w-3.5 text-amber-300 shrink-0" />
        ) : (
          <Play className="h-3.5 w-3.5 shrink-0" />
        )}
        <span>
          {busy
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
