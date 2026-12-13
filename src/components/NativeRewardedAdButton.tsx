import React, { useEffect, useRef, useState } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import { db, beginAdmobHeart, NativeAdmobRewardType } from '../firebase';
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
  const [session, setSession] = useState<string | null>(null);
  const pendingTokenRef = useRef<string | null>(null);
  const onRewardEarnedRef = useRef(onRewardEarned);
  onRewardEarnedRef.current = onRewardEarned;
  useEffect(() => {
    if (!isEligible || !hasNativeAdmobBridge) return;
    function onResult(event: Event) {
      const detail = (event as CustomEvent).detail;
      if (!pendingTokenRef.current || detail?.token !== pendingTokenRef.current) return;
      pendingTokenRef.current = null;
      setBusy(false);

      if (detail.status === 'pending' || detail.status === 'demo') {

        if (detail.status === 'pending') {
          setSession(detail.token);
          setMessage(
            isEn
              ? 'Ad completed! Verifying your reward on the server...'
              : 'Reklama obejrzana! Trwa serwerowe przyznawanie nagrody...'
          );
        } else {
          setMessage(isEn ? 'Test ad only. No account reward.' : 'Reklama testowa. Nie przyznaje nagrody na koncie.');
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
    if (!session || !isEligible) return;
    let active = true;
    const finish = (text: string) => {
      active = false;
      setSession(null);
      setMessage(text);
    };
    const delayed = () => {
      if (active) finish(isEn ? 'Reward not confirmed. Check your balance later.' : 'Brak potwierdzenia nagrody. Sprawdź saldo później.');
    };
    // A snapshot also delivers an award committed before the native ad closed.
    const unsubscribe = onSnapshot(doc(db, 'admobHeartSessions', session), snapshot => {
      const row = snapshot.data();
      if (!active || !row?.redeemed || row.uid !== currentUser.id || snapshot.metadata.hasPendingWrites) return;
      if (row.outcome === 'limit') return finish(isEn ? 'Daily reward limit reached.' : 'Osiągnięto dzienny limit nagród.');
      if (row.outcome === 'ineligible') return finish(isEn ? 'Account not eligible.' : 'Nagroda niedostępna dla tego konta.');
      if (row.outcome !== 'granted' || !row.award) return delayed();
      const unit = row.award.unit === 'heart' ? '❤️' : row.award.unit === 'freeze' ? (isEn ? 'Streak Freeze' : 'Tarcza Serii') : 'XP';
      finish('+' + row.award.amount + ' ' + unit + (isEn ? ' added!' : ' na koncie!'));
      setCompletedOnce(true);
      onRewardEarnedRef.current?.();
      soundManager.playSuccess();
    }, delayed);
    const timer = setTimeout(delayed, 60000);
    return () => { active = false; clearTimeout(timer); unsubscribe(); };
  }, [session, currentUser.id, isEligible, isEn]);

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
        disabled={busy || !!session || (completedOnce && rewardType !== 'heart')}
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
