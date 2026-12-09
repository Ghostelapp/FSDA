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

export default function DashboardBanner({ live }: { live: boolean }) {
  const [allowed, setAllowed] = useState(false);
  const [privacyOptions, setPrivacyOptions] = useState(false);
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    let active = true;
    async function prepare() {
      const info = await AdsConsent.requestInfoUpdate();
      if (!active) return;
      setPrivacyOptions(info.privacyOptionsRequirementStatus === 'REQUIRED');
      await AdsConsent.loadAndShowConsentFormIfRequired();
      if (!active || !(await AdsConsent.getConsentInfo()).canRequestAds) return;
      await mobileAds().initialize();
      if (active) setAllowed(true);
    }
    prepare().catch(() => { if (active) setAllowed(false); });
    return () => { active = false; };
  }, [revision]);

  async function changeConsent() {
    setAllowed(false);
    try {
      await AdsConsent.showPrivacyOptionsForm();
      setRevision(value => value + 1);
    } catch { /* Leave ad requests disabled until the next consent check. */ }
  }

  return <View style={{ alignItems: 'center' }}>
    {allowed && <BannerAd unitId={resolveBannerUnitId(live)}
      size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER} requestOptions={{ requestNonPersonalizedAdsOnly: true }} />}
    {privacyOptions && <Button title="Prywatność reklam" onPress={changeConsent} />}
  </View>;
}


export async function playHeartAd(token: string, live: boolean, stillRequested: () => boolean) {
  const consent = await AdsConsent.gatherConsent();
  if (!consent.canRequestAds || !stillRequested()) return 'unavailable';
  await mobileAds().initialize();
  if (!stillRequested()) return 'unavailable';
  const ad = RewardedAd.createForAdRequest(resolveRewardedUnitId(live), {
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
    const timer = setTimeout(() => finish('unavailable'), 30000);
    ad.addAdEventListener(RewardedAdEventType.LOADED, () => {
      if (!stillRequested()) return finish('closed');
      clearTimeout(timer);
      ad.show().catch(() => finish('unavailable'));
    });
    ad.addAdEventListener(RewardedAdEventType.EARNED_REWARD, () => { earned = true; });
    ad.addAdEventListener(AdEventType.CLOSED, () => finish(earned ? (live ? 'pending' : 'demo') : 'closed'));
    ad.addAdEventListener(AdEventType.ERROR, () => finish('unavailable'));
    ad.load();
  });
}

export async function playLessonInterstitialAd(live: boolean): Promise<boolean> {
  const now = Date.now();
  if (now - lastInterstitialShownAt < INTERSTITIAL_COOLDOWN_MS) return false;
  if (live && !INTERSTITIAL_UNIT_ID) return false;

  try {
    const consent = await AdsConsent.gatherConsent();
    if (!consent.canRequestAds) return false;
    await mobileAds().initialize();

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

