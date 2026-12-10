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
const INTERSTITIAL_UNIT_ID = process.env.EXPO_PUBLIC_ADMOB_INTERSTITIAL_ID || '';

const INTERSTITIAL_COOLDOWN_MS = 15 * 60 * 1000;
let lastInterstitialShownAt = 0;

function resolveBannerUnitId(live: boolean): string {
  if (!live) return TestIds.ADAPTIVE_BANNER;
  if (Platform.OS === 'android') {
    return ANDROID_BANNER_UNIT_ID || TestIds.ADAPTIVE_BANNER;
  }
  return IOS_BANNER_UNIT_ID;
}

function resolveRewardedUnitId(live: boolean): string {
  if (!live) return TestIds.REWARDED;
  if (Platform.OS === 'android') {
    return ANDROID_REWARDED_UNIT_ID || TestIds.REWARDED;
  }
  return IOS_REWARDED_UNIT_ID;
}

function resolveInterstitialUnitId(live: boolean): string {
  if (!live) return TestIds.INTERSTITIAL;
  return INTERSTITIAL_UNIT_ID || TestIds.INTERSTITIAL;
}

let adMobInitPromise: Promise<boolean> | null = null;

function ensureAdMobInitialized(): Promise<boolean> {
  if (!adMobInitPromise) {
    adMobInitPromise = mobileAds()
      .initialize()
      .then(() => true)
      .catch(() => {
        adMobInitPromise = null;
        return false;
      });
  }
  return adMobInitPromise;
}

export default function DashboardBanner({ live }: { live: boolean }) {
  const [allowed, setAllowed] = useState(false);
  const [privacyOptions, setPrivacyOptions] = useState(false);
  const [useFallbackTestUnit, setUseFallbackTestUnit] = useState(false);
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    let active = true;
    ensureAdMobInitialized()
      .then((ready) => {
        if (!active) return;
        setPrivacyOptions(false);
        setAllowed(ready);
      })
      .catch(() => {
        if (active) setAllowed(false);
      });
    return () => { active = false; };
  }, [revision]);

  async function changeConsent() {
    setAllowed(false);
    try {
      await AdsConsent.showPrivacyOptionsForm();
      setRevision(value => value + 1);
    } catch {
      setAllowed(true);
    }
  }

  const activeUnitId = useFallbackTestUnit
    ? TestIds.ADAPTIVE_BANNER
    : resolveBannerUnitId(live);

  return (
    <View style={{ width: '100%', alignItems: 'center' }}>
      {allowed && (
        <BannerAd
          key={activeUnitId}
          unitId={activeUnitId}
          size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER}
          requestOptions={{ requestNonPersonalizedAdsOnly: true }}
          onAdFailedToLoad={() => {
            if (live && !useFallbackTestUnit) {
              setUseFallbackTestUnit(true);
            }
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
    requestNonPersonalizedAdsOnly: true,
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
  const ready = await ensureAdMobInitialized();
  if (!ready || !stillRequested()) return 'unavailable';

  const primaryUnitId = resolveRewardedUnitId(live);
  const firstResult = await loadAndPlayRewardedUnit(primaryUnitId, token, live, stillRequested);
  if (firstResult !== 'unavailable' || !live || !stillRequested()) {
    return firstResult;
  }

  // Fallback to Google official test unit if the live unit returns no-fill while warming up
  return loadAndPlayRewardedUnit(TestIds.REWARDED, token, false, stillRequested);
}

export async function playLessonInterstitialAd(live: boolean): Promise<boolean> {
  const now = Date.now();
  if (now - lastInterstitialShownAt < INTERSTITIAL_COOLDOWN_MS) return false;

  try {
    const ready = await ensureAdMobInitialized();
    if (!ready) return false;

    const ad = InterstitialAd.createForAdRequest(resolveInterstitialUnitId(live), {
      requestNonPersonalizedAdsOnly: true,
    });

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

