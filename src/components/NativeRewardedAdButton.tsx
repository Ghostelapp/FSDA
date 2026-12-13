import React, { useEffect, useRef, useState } from 'react';
import { beginAdmobHeart, NativeAdmobRewardType } from '../firebase';
import { useApp } from '../context/AppContext';
import { soundManager } from '../utils/audioFx';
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

export function useRewardedAvailability() {
  const {
    isAuthenticated,
    activeTab,
    adSenseConfig,
    currentUser,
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
    hasNativeAdmobBridge && isAuthenticated && !currentUser.isPro && currentUser.role !== 'admin' &&
      activeTab !== 'roblox_junior' &&
      adSenseConfig.enabled &&
      adSenseConfig.placements.rewarded
  );

  return { bridge, hasNativeAdmobBridge, isEligible, isEn };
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
  const { currentUser } = useApp();
  const { bridge, hasNativeAdmobBridge, isEligible, isEn } = useRewardedAvailability();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [completedOnce, setCompletedOnce] = useState(false);
  const [awaitingBaseline, setAwaitingBaseline] = useState<{
    xp: number;
    lives: number;
    streakFreezes: number;
  } | null>(null);
  const pendingTokenRef = useRef<string | null>(null);
  const onRewardEarnedRef = useRef(onRewardEarned);
  onRewardEarnedRef.current = onRewardEarned;
  const userSnapshotRef = useRef({
    xp: currentUser.xp,
    lives: currentUser.lives ?? 5,
    streakFreezes: currentUser.streakFreezes ?? 0,
  });
  userSnapshotRef.current = {
    xp: currentUser.xp,
    lives: currentUser.lives ?? 5,
    streakFreezes: currentUser.streakFreezes ?? 0,
  };

  useEffect(() => {
    if (!isEligible || !hasNativeAdmobBridge) return;
    function onResult(event: Event) {
      const detail = (event as CustomEvent).detail;
      if (!pendingTokenRef.current || detail?.token !== pendingTokenRef.current) return;
      pendingTokenRef.current = null;
      setBusy(false);

      if (detail.status === 'pending' || detail.status === 'demo') {
        setCompletedOnce(true);
        if (detail.status === 'pending') {
          setAwaitingBaseline({ ...userSnapshotRef.current });
          onRewardEarnedRef.current?.();
          setMessage(
            isEn
              ? 'Ad completed! Verifying your reward on the server...'
              : 'Reklama obejrzana! Trwa serwerowe przyznawanie nagrody...'
          );
        } else {
          setMessage(isEn ? 'Test ad completed!' : 'Reklama testowa zakończona!');
        }
      } else if (detail.status === 'unavailable') {
        setMessage(
          isEn
            ? 'Ad unavailable right now. Try again shortly.'
            : 'Reklama chwilowo niedostępna. Spróbuj ponownie za chwilę.'
        );
      }
    }

    window.addEventListener('fsda:heart:result', onResult);
    return () => {
      window.removeEventListener('fsda:heart:result', onResult);
      if (pendingTokenRef.current) {
        bridge?.postMessage('fsda:heart:cancel');
      }
      pendingTokenRef.current = null;
    };
  }, [bridge, hasNativeAdmobBridge, isEligible, isEn]);

  useEffect(() => {
    if (!awaitingBaseline) return;
    const livesDelta = (currentUser.lives ?? 5) - awaitingBaseline.lives;
    const xpDelta = currentUser.xp - awaitingBaseline.xp;
    const freezeDelta = (currentUser.streakFreezes ?? 0) - awaitingBaseline.streakFreezes;

    if (livesDelta > 0 || xpDelta > 0 || freezeDelta > 0) {
      setAwaitingBaseline(null);
      const confirmationText =
        livesDelta > 0
          ? isEn
            ? `+${livesDelta} ❤️ Heart added to your account!`
            : `+${livesDelta} ❤️ Serce zostało dopisane do Twojego konta!`
          : freezeDelta > 0
          ? isEn
            ? `+${freezeDelta} Streak Freeze Shield added to your account!`
            : `+${freezeDelta} Tarcza Serii została dopisana do Twojego konta!`
          : isEn
          ? `+${xpDelta} XP added to your account!`
          : `+${xpDelta} XP zostało dopisane do Twojego konta!`;
      setMessage(confirmationText);
      soundManager.playSuccess();
      return;
    }

    const timer = setTimeout(() => {
      setAwaitingBaseline(null);
      setMessage(
        isEn
          ? 'Server confirmation is taking longer than expected. Check your balance shortly or verify SSV settings.'
          : 'Potwierdzenie z serwera trwa dłużej niż zwykle. Jeśli nagroda nie pojawi się za chwilę, sprawdź konfigurację SSV.'
      );
    }, 20000);
    return () => clearTimeout(timer);
  }, [awaitingBaseline, currentUser.lives, currentUser.xp, currentUser.streakFreezes, isEn]);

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
            ? 'Reward unavailable. Try again later.'
            : 'Nagroda niedostępna. Spróbuj później.'
        );
      }
      return;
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
          'inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 px-4 py-2 text-xs font-bold text-white shadow-md transition-all disabled:opacity-60 cursor-pointer'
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
