import React, { useEffect, useState } from 'react';
import { Button, Platform, View } from 'react-native';
import mobileAds, {
  AdsConsent,
  BannerAd,
  BannerAdSize,
  InterstitialAd,
  RewardedAd,
  RewardedAdEventType,
  AdEventType,
  TestIds,
} from 'react-native-google-mobile-ads';

const IOS_BANNER_UNIT_ID = 'ca-app-pub-4030062340198648/2357784493';
const IOS_REWARDED_UNIT_ID = 'ca-app-pub-4030062340198648/8368814603';
const ANDROID_BANNER_UNIT_ID = process.env.EXPO_PUBLIC_ADMOB_ANDROID_BANNER_ID || '';
const ANDROID_REWARDED_UNIT_ID = process.env.EXPO_PUBLIC_ADMOB_ANDROID_REWARDED_ID || '';
const INTERSTITIAL_UNIT_ID = Platform.OS === 'ios' ? process.env.EXPO_PUBLIC_ADMOB_INTERSTITIAL_ID || '' : '';

const INTERSTITIAL_COOLDOWN_MS = 15 * 60 * 1000;
let lastInterstitialShownAt = 0;

function resolveBannerUnitId(live: boolean): string {
  if (!live) return TestIds.ADAPTIVE_BANNER;
  if (Platform.OS === 'android') {
    return ANDROID_BANNER_UNIT_ID;
  }
  return IOS_BANNER_UNIT_ID;
}

function resolveRewardedUnitId(live: boolean): string {
  if (!live) return TestIds.REWARDED;
  if (Platform.OS === 'android') {
    return ANDROID_REWARDED_UNIT_ID;
  }
  return IOS_REWARDED_UNIT_ID;
}

function resolveInterstitialUnitId(live: boolean): string {
  if (!live) return TestIds.INTERSTITIAL;
  return INTERSTITIAL_UNIT_ID || TestIds.INTERSTITIAL;
}

let adMobInitPromise: Promise<{ ready: boolean; privacyRequired: boolean }> | null = null;

function ensureAdMobInitialized(): Promise<{ ready: boolean; privacyRequired: boolean }> {
  if (!adMobInitPromise) {
    adMobInitPromise = (async () => {
      let canRequestAds = false;
      let privacyRequired = false;
      try {
        const consent = await AdsConsent.gatherConsent();
        canRequestAds = Boolean(consent?.canRequestAds);
        privacyRequired = consent?.privacyOptionsRequirementStatus === 'REQUIRED';
      } catch {
        try {
          const info = await AdsConsent.getConsentInfo();
          canRequestAds = Boolean(info?.canRequestAds);
          privacyRequired = info?.privacyOptionsRequirementStatus === 'REQUIRED';
        } catch {
          canRequestAds = false;
        }
      }
      if (!canRequestAds) {
        adMobInitPromise = null;
        return { ready: false, privacyRequired };
      }
      await mobileAds().initialize();
      return { ready: true, privacyRequired };
    })().catch(() => {
      adMobInitPromise = null;
      return { ready: false, privacyRequired: false };
    });
  }
  return adMobInitPromise;
}

export default function DashboardBanner({ live }: { live: boolean }) {
  const [allowed, setAllowed] = useState(false);
  const [privacyOptions, setPrivacyOptions] = useState(false);
  const [adFailed, setAdFailed] = useState(false);
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    let active = true;
    setAdFailed(false);
    ensureAdMobInitialized()
      .then(({ ready, privacyRequired }) => {
        if (!active) return;
        setPrivacyOptions(privacyRequired);
        setAllowed(ready);
      })
      .catch(() => {
        if (active) setAllowed(false);
      });
    return () => { active = false; };
  }, [revision]);

  async function changeConsent() {
    setAllowed(false);
    adMobInitPromise = null;
    try {
      await AdsConsent.showPrivacyOptionsForm();
      setRevision(value => value + 1);
    } catch {
      setRevision(value => value + 1);
    }
  }

  const activeUnitId = resolveBannerUnitId(live);

  return (
    <View style={{ width: '100%', alignItems: 'center' }}>
      {allowed && !adFailed && (
        <BannerAd
          key={`${activeUnitId}-${revision}`}
          unitId={activeUnitId}
          size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER}
          onAdFailedToLoad={() => {
            setAdFailed(true);
          }}
        />
      )}
      {privacyOptions && <Button title="Prywatność reklam" onPress={changeConsent} />}
    </View>
  );
}

function loadAndPlayRewardedUnit(
  unitId: string,
  token: string,
  isLiveUnit: boolean,
  stillRequested: () => boolean
): Promise<string> {
  const ad = RewardedAd.createForAdRequest(unitId, {
    serverSideVerificationOptions: { customData: token },
  });
  return new Promise<string>(resolve => {
    let earned = false;
    const finish = (status: string) => {
      clearTimeout(timer);
      ad.removeAllListeners();
      resolve(status);
    };
    const timer = setTimeout(() => finish('unavailable'), 25000);
    ad.addAdEventListener(RewardedAdEventType.LOADED, () => {
      if (!stillRequested()) return finish('closed');
      clearTimeout(timer);
      ad.show().catch(() => finish('unavailable'));
    });
    ad.addAdEventListener(RewardedAdEventType.EARNED_REWARD, () => { earned = true; });
    ad.addAdEventListener(AdEventType.CLOSED, () => finish(earned ? (isLiveUnit ? 'pending' : 'demo') : 'closed'));
    ad.addAdEventListener(AdEventType.ERROR, () => finish('unavailable'));
    ad.load();
  });
}

export async function playHeartAd(token: string, live: boolean, stillRequested: () => boolean) {
  const { ready } = await ensureAdMobInitialized();
  if (!ready || !stillRequested()) return 'unavailable';

  const unitId = resolveRewardedUnitId(live);
  if (!unitId) return 'unavailable';
  return loadAndPlayRewardedUnit(unitId, token, live, stillRequested);
}

export async function playLessonInterstitialAd(live: boolean): Promise<boolean> {
  const now = Date.now();
  if (now - lastInterstitialShownAt < INTERSTITIAL_COOLDOWN_MS) return false;
  if (live && !INTERSTITIAL_UNIT_ID) return false;

  try {
    const { ready } = await ensureAdMobInitialized();
    if (!ready) return false;

    const ad = InterstitialAd.createForAdRequest(resolveInterstitialUnitId(live));

    return await new Promise<boolean>(resolve => {
      const finish = (shown: boolean) => {
        clearTimeout(timer);
        ad.removeAllListeners();
        if (shown) {
          lastInterstitialShownAt = Date.now();
        }
        resolve(shown);
      };
      const timer = setTimeout(() => finish(false), 15000);
      ad.addAdEventListener(AdEventType.LOADED, () => {
        clearTimeout(timer);
        ad.show().catch(() => finish(false));
      });
      ad.addAdEventListener(AdEventType.CLOSED, () => finish(true));
      ad.addAdEventListener(AdEventType.ERROR, () => finish(false));
      ad.load();
    });
  } catch {
    return false;
  }
}
