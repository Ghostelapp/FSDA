import React, { useEffect, useState } from 'react';
import { Button, View } from 'react-native';
import mobileAds, { AdsConsent, BannerAd, BannerAdSize, RewardedAd, RewardedAdEventType, AdEventType, TestIds } from 'react-native-google-mobile-ads';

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
    {allowed && <BannerAd unitId={live ? 'ca-app-pub-4030062340198648/2357784493' : TestIds.ADAPTIVE_BANNER}
      size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER} requestOptions={{ requestNonPersonalizedAdsOnly: true }} />}
    {privacyOptions && <Button title="Prywatność reklam" onPress={changeConsent} />}
  </View>;
}


export async function playHeartAd(token: string, live: boolean, stillRequested: () => boolean) {
  const consent = await AdsConsent.gatherConsent();
  if (!consent.canRequestAds || !stillRequested()) return 'unavailable';
  await mobileAds().initialize();
  if (!stillRequested()) return 'unavailable';
  const ad = RewardedAd.createForAdRequest(live ? 'ca-app-pub-4030062340198648/8368814603' : TestIds.REWARDED, {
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
