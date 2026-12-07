import React, { useEffect, useState } from 'react';
import { Button, View } from 'react-native';
import mobileAds, { AdsConsent, BannerAd, BannerAdSize, TestIds } from 'react-native-google-mobile-ads';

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
