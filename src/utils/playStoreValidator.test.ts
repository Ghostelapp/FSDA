import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { EXPO_FMT_PLUGIN_JS, EXPO_PACKAGE_JSON } from './playStoreDownload';
import {
  validateAppleAssociation,
  validateAppStoreListing,
  validateAssetLinks,
  validateStoreListing,
  validateTwaManifest,
  type AppleAppSiteAssociation,
  type AppStoreListingMeta,
  type AssetLinkEntry,
  type PlayStoreListingMeta,
  type TwaManifestConfig,
} from './playStoreValidator';
import { buildZipArchive, isNotHtmlFallback, isValidZipBuffer } from './zipBuilder';

test('twa-manifest.json and public/twa-manifest.json are identical and pass Google Play TWA validation', () => {
  const rootManifest = JSON.parse(
    fs.readFileSync(path.resolve('twa-manifest.json'), 'utf-8')
  ) as TwaManifestConfig;
  const publicManifest = JSON.parse(
    fs.readFileSync(path.resolve('public/twa-manifest.json'), 'utf-8')
  ) as TwaManifestConfig;

  assert.deepEqual(rootManifest, publicManifest);
  const validation = validateTwaManifest(rootManifest);
  assert.equal(validation.valid, true, `Errors: ${validation.errors.join(', ')}`);
  assert.equal(rootManifest.packageId, 'com.fullstackacademy.app');
  assert.equal(rootManifest.host, 'fsda.tech');
  assert.equal(rootManifest.startUrl, '/app');
  assert.equal(rootManifest.appVersionCode, 11);
  assert.equal(rootManifest.appVersionName, '3.2.1');

  const appGradle = fs.readFileSync(path.resolve('android/app/build.gradle'), 'utf-8');
  assert.ok(appGradle.includes('compileSdk 36'), 'android/app/build.gradle must declare compileSdk 36');
  assert.ok(appGradle.includes('targetSdk 36'), 'android/app/build.gradle must declare targetSdk 36 for Google Play 2026');
  assert.ok(appGradle.includes('minSdk 24'), 'android/app/build.gradle must declare minSdk 24 for Google Play Automatic Protection');
  assert.ok(appGradle.includes('versionCode 11'), 'android/app/build.gradle must declare versionCode 11');
  assert.ok(appGradle.includes('versionName "3.2.1"'), 'android/app/build.gradle must declare versionName "3.2.1"');

  const rootGradle = fs.readFileSync(path.resolve('android/build.gradle'), 'utf-8');
  assert.ok(rootGradle.includes('com.android.tools.build:gradle:8.9.1'), 'android/build.gradle must use AGP 8.9.1 for compileSdk 36');
});

test('public/.well-known/assetlinks.json passes Digital Asset Links SHA-256 verification', () => {
  const assetLinks = JSON.parse(
    fs.readFileSync(path.resolve('public/.well-known/assetlinks.json'), 'utf-8')
  ) as AssetLinkEntry[];
  const listing = JSON.parse(
    fs.readFileSync(path.resolve('public/play-store/karta-sklepu-play.json'), 'utf-8')
  );

  const res = validateAssetLinks(
    assetLinks,
    'com.fullstackacademy.app',
    listing.keystoreInfo.sha256Fingerprint
  );
  assert.equal(res.valid, true, `AssetLinks errors: ${res.errors.join(', ')}`);
});

test('public/play-store/karta-sklepu-play.json passes all Google Play Console limits and SDK 36 checks', () => {
  const listing = JSON.parse(
    fs.readFileSync(path.resolve('public/play-store/karta-sklepu-play.json'), 'utf-8')
  ) as PlayStoreListingMeta;

  const checks = validateStoreListing(listing);
  assert.equal(checks.length, 5);
  for (const check of checks) {
    assert.equal(check.passed, true, `Failed check ${check.id}: ${check.title} (${check.details})`);
  }
});

test('validateTwaManifest rejects invalid packageId and HTTP URLs', () => {
  const badManifest: TwaManifestConfig = {
    packageId: 'InvalidPackage',
    host: 'https://bad-host-with-protocol.com',
    name: 'Test',
    launcherName: 'TooLongLauncherName12345',
    display: 'browser',
    themeColor: '#000000',
    backgroundColor: '#000000',
    startUrl: '/',
    iconUrl: 'http://insecure.com/icon.png',
    maskableIconUrl: 'http://insecure.com/mask.png',
    appVersionCode: 0,
    appVersionName: '0.0',
    signingKey: { path: '', alias: '' },
    webManifestUrl: 'http://insecure.com/manifest.json',
  };

  const res = validateTwaManifest(badManifest);
  assert.equal(res.valid, false);
  assert.ok(res.errors.length >= 5);
});

test('buildZipArchive produces valid PKZIP and release files exclude private keys', () => {
  const sampleZip = buildZipArchive([
    { path: 'README.txt', data: 'Full Stack Academy Google Play Pack' },
    { path: 'android/build.gradle', data: 'apply plugin: "com.android.application"' },
  ]);
  assert.equal(isValidZipBuffer(sampleZip), true);
  assert.equal(isNotHtmlFallback(sampleZip), true);

  const htmlFallback = new TextEncoder().encode('<!doctype html><html><body>SPA</body></html>');
  assert.equal(isValidZipBuffer(htmlFallback), false);
  assert.equal(isNotHtmlFallback(htmlFallback), false);

  for (const name of ['public/play-store/android.keystore','public/fullstack-academy-google-play-pack.zip']) {
    assert.equal(fs.existsSync(path.resolve(name)), false, name);
  }

  const easConfig = JSON.parse(fs.readFileSync(path.resolve('expo-mobile-app/eas.json'), 'utf-8'));
  assert.equal(easConfig.build.preview.android.buildType, 'apk');
  assert.equal(easConfig.build.production.android.buildType, 'app-bundle');

  const releaseAab = new Uint8Array(
    fs.readFileSync(path.resolve('public/play-store/fullstack-academy-v3.2.1-vc11.aab'))
  );
  assert.equal(isValidZipBuffer(releaseAab), true, 'Signed Google Play .aab must be a valid PKZIP bundle');
  assert.ok(releaseAab.length > 1_000_000, 'Signed .aab bundle should be > 1 MB');

  const releaseApk = new Uint8Array(
    fs.readFileSync(path.resolve('public/play-store/fullstack-academy-v3.2.1-vc11.apk'))
  );
  assert.equal(isValidZipBuffer(releaseApk), true, 'Signed Android .apk must be a valid PKZIP archive');
  assert.ok(releaseApk.length > 1_000_000, 'Signed .apk should be > 1 MB');
});

test('iOS App Store config, Privacy Manifest, Universal Links, PNG specs, are valid', () => {
  const aasa = JSON.parse(
    fs.readFileSync(path.resolve('public/.well-known/apple-app-site-association'), 'utf-8')
  ) as AppleAppSiteAssociation;
  const aasaRes = validateAppleAssociation(aasa, 'com.fullstackacademy.app');
  assert.equal(aasaRes.valid, true, `AASA errors: ${aasaRes.errors.join(', ')}`);
  assert.match(aasa.applinks?.details?.[0]?.appIDs?.[0] ?? '', /^[A-Z0-9]{10}\.com\.fullstackacademy\.app$/);
  assert.deepEqual(aasa.webcredentials?.apps, aasa.applinks?.details?.[0]?.appIDs);
  const aasaComponents = aasa.applinks?.details?.[0]?.components || [];
  assert.ok(
    aasaComponents.some((c) => c['/'] === '/poradniki/*'),
    'apple-app-site-association must include /poradniki/* Universal Link route'
  );

  const badAasaRes = validateAppleAssociation({}, 'com.fullstackacademy.app');
  assert.equal(badAasaRes.valid, false);

  const appStoreRaw = fs.readFileSync(path.resolve('public/app-store/karta-app-store.json'), 'utf-8');
  assert.ok(!appStoreRaw.includes('appReviewSignInInfo'), 'karta-app-store.json must not expose appReviewSignInInfo credentials in repo');
  assert.ok(!/"(userName|password)"\s*:/.test(appStoreRaw), 'karta-app-store.json must not contain hardcoded reviewer credentials');
  const appStoreMeta = JSON.parse(appStoreRaw) as AppStoreListingMeta;
  assert.equal(appStoreMeta.version, '3.2.5');
  assert.equal(appStoreMeta.buildNumber, '18');
  assert.ok(appStoreMeta.releaseNotes?.['pl-PL'], 'karta-app-store.json must include Polish release notes');
  assert.ok(appStoreMeta.appReviewNotes, 'karta-app-store.json must include App Review notes');

  const iosChecks = validateAppStoreListing(appStoreMeta);
  assert.equal(iosChecks.length, 5);
  for (const check of iosChecks) {
    assert.equal(check.passed, true, `Failed iOS check ${check.id}: ${check.title}`);
  }

  const expoAppJson = JSON.parse(fs.readFileSync(path.resolve('expo-mobile-app/app.json'), 'utf-8'));
  assert.equal(expoAppJson.expo.version, appStoreMeta.version);
  assert.equal(expoAppJson.expo.android.versionCode, 18);
  assert.equal(expoAppJson.expo.android.package, appStoreMeta.bundleId);
  assert.equal(expoAppJson.expo.extra.eas.projectId, 'c9ec5dfc-bbbf-412c-b607-b8e09751a524');
  assert.equal(expoAppJson.expo.newArchEnabled, true, 'Expo SDK 54 / RN 0.81.5 requires newArchEnabled: true on iOS');
  assert.equal(expoAppJson.expo.ios.bundleIdentifier, 'com.fullstackacademy.app');
  assert.equal(expoAppJson.expo.ios.buildNumber, appStoreMeta.buildNumber);
  assert.ok(expoAppJson.expo.plugins.includes('./plugins/withIosSceneLifecycle.js'));
  assert.equal(expoAppJson.expo.ios.infoPlist.UIRequiresFullScreen, false);
  assert.equal(expoAppJson.expo.ios.infoPlist['UISupportedInterfaceOrientations~ipad'].length, 4);
  assert.ok(expoAppJson.expo.ios.associatedDomains.includes('applinks:fsda.tech'));
  assert.deepEqual(expoAppJson.expo.ios.infoPlist.CFBundleLocalizations, ['pl', 'en']);
  assert.equal(
    expoAppJson.expo.ios.privacyManifests.NSPrivacyAccessedAPITypes[0].NSPrivacyAccessedAPIType,
    'NSPrivacyAccessedAPICategoryUserDefaults'
  );
  assert.ok(
    expoAppJson.expo.ios.privacyManifests.NSPrivacyAccessedAPITypes[0].NSPrivacyAccessedAPITypeReasons.includes('CA92.1')
  );

  const expoIndexJs = fs.readFileSync(path.resolve('expo-mobile-app/index.js'), 'utf-8');
  assert.match(expoIndexJs, /registerRootComponent\(App\)/);

  const expoAppTsx = fs.readFileSync(path.resolve('expo-mobile-app/App.tsx'), 'utf-8');
  assert.match(expoAppTsx, /SafeAreaProvider/);
  assert.match(expoAppTsx, /resolveAcademyDeepLink/);
  assert.match(expoAppTsx, /allowsBackForwardNavigationGestures/);
  assert.match(expoAppTsx, /applicationNameForUserAgent/);

  const firestoreRules = fs.readFileSync(path.resolve('firestore.rules'), 'utf-8');
  assert.match(
    firestoreRules,
    /allow delete:\s*if \(isOwner\(userId\) && resource\.data\.role != 'admin'\) \|\| isAdmin\(\);/,
    'firestore.rules must allow non-admin owners to self-delete their profile (Apple Guideline 5.1.1(v))'
  );

  // Verify 1024x1024 iOS icon is RGB (color type 2 = opaque, no alpha channel)
  const iconBuf = fs.readFileSync(path.resolve('public/app-store/app-store-icon-1024x1024.png'));
  assert.equal(iconBuf.readUInt32BE(16), 1024);
  assert.equal(iconBuf.readUInt32BE(20), 1024);
  assert.equal(iconBuf[25], 2, 'iOS App Store icon must be opaque RGB (colorType 2)');

  // Verify all 4 iPhone 6.1" Dynamic Island (medium display) screenshots are 1179x2556 RGB
  for (const shotName of [
    'public/app-store/iphone-61-1-landing.png',
    'public/app-store/iphone-61-2-map.png',
    'public/app-store/iphone-61-3-lesson.png',
    'public/app-store/iphone-61-4-guides.png',
  ]) {
    const buf = fs.readFileSync(path.resolve(shotName));
    assert.equal(buf.readUInt32BE(16), 1179, `${shotName} width must be 1179`);
    assert.equal(buf.readUInt32BE(20), 2556, `${shotName} height must be 2556`);
    assert.equal(buf[25], 2, `${shotName} must be opaque RGB (colorType 2)`);
  }

  // Verify all 4 iPhone 6.3" Dynamic Island (medium display) screenshots are 1206x2622 RGB
  for (const shotName of [
    'public/app-store/iphone-63-1-landing.png',
    'public/app-store/iphone-63-2-map.png',
    'public/app-store/iphone-63-3-lesson.png',
    'public/app-store/iphone-63-4-guides.png',
  ]) {
    const buf = fs.readFileSync(path.resolve(shotName));
    assert.equal(buf.readUInt32BE(16), 1206, `${shotName} width must be 1206`);
    assert.equal(buf.readUInt32BE(20), 2622, `${shotName} height must be 2622`);
    assert.equal(buf[25], 2, `${shotName} must be opaque RGB (colorType 2)`);
  }

  // Verify all 4 iPhone 6.7" screenshots are 1290x2796 RGB
  for (const shotName of [
    'public/app-store/iphone-67-1-landing.png',
    'public/app-store/iphone-67-2-map.png',
    'public/app-store/iphone-67-3-lesson.png',
    'public/app-store/iphone-67-4-guides.png',
  ]) {
    const buf = fs.readFileSync(path.resolve(shotName));
    assert.equal(buf.readUInt32BE(16), 1290, `${shotName} width must be 1290`);
    assert.equal(buf.readUInt32BE(20), 2796, `${shotName} height must be 2796`);
    assert.equal(buf[25], 2, `${shotName} must be opaque RGB (colorType 2)`);
  }

  // Verify all 3 iPad 13" screenshots are 2048x2732 RGB (required when supportsTablet: true)
  for (const shotName of [
    'public/app-store/ipad-13-1-landing.png',
    'public/app-store/ipad-13-2-guides.png',
    'public/app-store/ipad-13-3-lesson.png',
  ]) {
    const buf = fs.readFileSync(path.resolve(shotName));
    assert.equal(buf.readUInt32BE(16), 2048, `${shotName} width must be 2048`);
    assert.equal(buf.readUInt32BE(20), 2732, `${shotName} height must be 2732`);
    assert.equal(buf[25], 2, `${shotName} must be opaque RGB (colorType 2)`);
  }

  const easConfig = JSON.parse(fs.readFileSync(path.resolve('expo-mobile-app/eas.json'), 'utf-8'));
  assert.equal(easConfig.build.simulator.ios.simulator, true);


});

test('GitHub Actions workflows avoid invalid secrets in step if-conditions and Android TWA manifest resources exist', () => {
  for (const wfPath of [
    '.github/workflows/google-play-publish.yml',
    '.github/workflows/ios-app-store-publish.yml',
  ]) {
    const content = fs.readFileSync(path.resolve(wfPath), 'utf-8');
    // GitHub Actions rejects `secrets.*` inside step `if:` at parse time
    const badIfMatches = content.match(/^\s*if:.*secrets\./gm);
    assert.equal(
      badIfMatches,
      null,
      `${wfPath} must not reference secrets.* inside step if: conditions`
    );
  }

  const androidWorkflow = fs.readFileSync(
    path.resolve('.github/workflows/google-play-publish.yml'),
    'utf-8'
  );
  assert.ok(
    androidWorkflow.includes('gradle/actions/setup-gradle@v4'),
    'google-play-publish.yml must pin Gradle version via setup-gradle@v4'
  );

  const manifest = fs.readFileSync(
    path.resolve('android/app/src/main/AndroidManifest.xml'),
    'utf-8'
  );
  assert.ok(
    !manifest.includes('@mipmap/ic_launcher_round'),
    'AndroidManifest.xml must not reference missing @mipmap/ic_launcher_round resource'
  );
  assert.ok(
    manifest.includes('android:resource="@string/asset_statements"'),
    'AndroidManifest.xml must reference @string/asset_statements via android:resource'
  );

  const stringsXml = fs.readFileSync(
    path.resolve('android/app/src/main/res/values/strings.xml'),
    'utf-8'
  );
  assert.ok(
    stringsXml.includes('name="asset_statements"') && stringsXml.includes('https://fsda.tech'),
    'strings.xml must define asset_statements pointing to https://fsda.tech'
  );
});

test('withFmtConstevalFix patches Expo 54 Podfile after react_native_post_install, handles indented fmt base.h defines, and stays synced with playStoreDownload.ts', () => {
  const pluginPath = path.resolve('expo-mobile-app/plugins/withFmtConstevalFix.js');
  const pluginSource = fs.readFileSync(pluginPath, 'utf-8');

  assert.equal(
    EXPO_FMT_PLUGIN_JS,
    pluginSource,
    'EXPO_FMT_PLUGIN_JS in src/utils/playStoreDownload.ts must match expo-mobile-app/plugins/withFmtConstevalFix.js byte-for-byte'
  );

  const require = createRequire(import.meta.url);
  const plugin = require(pluginPath);
  assert.equal(typeof plugin, 'function', 'Expo config plugin default export must be a function');
  assert.equal(typeof plugin.injectPostInstallPatch, 'function');

  const sampleExpo54Podfile = `target 'FullStackAcademy' do
  use_expo_modules!
  use_react_native!(
    :path => config[:reactNativePath],
    :hermes_enabled => true,
  )

  post_install do |installer|
    react_native_post_install(
      installer,
      config[:reactNativePath],
      :mac_catalyst_enabled => false,
      :ccache_enabled => ccache_enabled?(podfile_properties),
    )
  end
end
`;

  const patched = plugin.injectPostInstallPatch(sampleExpo54Podfile);

  const rnCallEnd = patched.indexOf(':ccache_enabled => ccache_enabled?(podfile_properties),');
  const markerPos = patched.indexOf(plugin.PATCH_MARKER);
  assert.ok(rnCallEnd > 0, 'Sample react_native_post_install must remain intact');
  assert.ok(
    markerPos > rnCallEnd,
    'withFmtConstevalFix must inject AFTER react_native_post_install(...) so settings are not overwritten'
  );

  assert.equal(plugin.injectPostInstallPatch(patched), patched);

  assert.ok(patched.includes("if target.name == 'fmt'"));
  assert.ok(patched.includes("build_config.build_settings['CLANG_CXX_LANGUAGE_STANDARD'] = 'c++17'"));
  assert.ok(patched.includes("Dir.glob(File.join(sandbox_root, '**', 'fmt', '{base,core}.h'))"));

  const regexMatch = patched.match(/src\.gsub\(\/([^/]+)\//);
  assert.ok(regexMatch, 'Generated Podfile must contain src.gsub regex for FMT_USE_CONSTEVAL');
  const jsMirrorRegex = new RegExp(regexMatch[1], 'g');

  const fmt11BaseH = `#elif defined(__cpp_consteval)
#  define FMT_USE_CONSTEVAL 1
#elif defined(OTHER)
# define FMT_USE_CONSTEVAL 1
#else
#define FMT_USE_CONSTEVAL 1
#endif`;
  const patchedHeader = fmt11BaseH.replace(jsMirrorRegex, '#  define FMT_USE_CONSTEVAL 0');
  assert.ok(!patchedHeader.includes('FMT_USE_CONSTEVAL 1'), 'All FMT_USE_CONSTEVAL 1 variants must be rewritten to 0');
  assert.equal((patchedHeader.match(/FMT_USE_CONSTEVAL 0/g) || []).length, 3);
});

test('expo-mobile-app/package.json pins matching metro 0.83.3 packages, overrides, metro.config.js, and postinstall TerminalReporter shim', () => {
  const pkgRaw = fs.readFileSync(path.resolve('expo-mobile-app/package.json'), 'utf-8').trim();
  assert.equal(
    pkgRaw,
    EXPO_PACKAGE_JSON.trim(),
    'expo-mobile-app/package.json must match EXPO_PACKAGE_JSON in src/utils/playStoreDownload.ts'
  );

  const pkg = JSON.parse(pkgRaw);
  assert.equal(pkg.version, '3.2.5');
  assert.equal(pkg.main, 'index.js');
  for (const metroPkg of ['metro', 'metro-config', 'metro-core', 'metro-resolver', 'metro-runtime']) {
    assert.equal(pkg.dependencies[metroPkg], '^0.83.3', `dependencies.${metroPkg} must be ^0.83.3`);
    assert.equal(pkg.overrides[metroPkg], '^0.83.3', `overrides.${metroPkg} must be ^0.83.3`);
  }
  assert.ok(
    typeof pkg.scripts.postinstall === 'string' &&
      pkg.scripts.postinstall.includes('TerminalReporter') &&
      pkg.scripts.postinstall.includes('RNCWebView.mm'),
    'package.json must include postinstall shim for metro/private/lib/TerminalReporter and RNCWebView.mm'
  );

  const metroConfigPath = path.resolve('expo-mobile-app/metro.config.js');
  assert.equal(fs.existsSync(metroConfigPath), true, 'expo-mobile-app/metro.config.js must exist');
  const metroConfigContent = fs.readFileSync(metroConfigPath, 'utf-8');
  assert.ok(metroConfigContent.includes("require('expo/metro-config')"));
});

test('Facebook Page & Ads graphics match official Meta pixel dimensions and fullstack-academy-facebook-pack.zip is valid', () => {
  const expectedFacebookSpecs: Array<{ file: string; width: number; height: number }> = [
    { file: 'public/facebook/fb-profile-1080x1080.png', width: 1080, height: 1080 },
    { file: 'public/facebook/fb-profile-360x360.png', width: 360, height: 360 },
    { file: 'public/facebook/fb-cover-820x312.png', width: 820, height: 312 },
    { file: 'public/facebook/fb-cover-retina-1640x624.png', width: 1640, height: 624 },
    { file: 'public/facebook/fb-cover-mobile-640x360.png', width: 640, height: 360 },
    { file: 'public/facebook/fb-post-landscape-1200x630.png', width: 1200, height: 630 },
    { file: 'public/facebook/fb-post-square-kids-1080x1080.png', width: 1080, height: 1080 },
    { file: 'public/facebook/fb-story-reels-1080x1920.png', width: 1080, height: 1920 },
    { file: 'public/facebook/fb-event-group-cover-1920x1005.png', width: 1920, height: 1005 },
  ];

  for (const spec of expectedFacebookSpecs) {
    const fullPath = path.resolve(spec.file);
    assert.equal(fs.existsSync(fullPath), true, `${spec.file} must exist`);
    const buf = fs.readFileSync(fullPath);
    assert.equal(buf.readUInt32BE(16), spec.width, `${spec.file} width must be ${spec.width}`);
    assert.equal(buf.readUInt32BE(20), spec.height, `${spec.file} height must be ${spec.height}`);
  }

  const fbZip = new Uint8Array(
    fs.readFileSync(path.resolve('public/fullstack-academy-facebook-pack.zip'))
  );
  assert.equal(isValidZipBuffer(fbZip), true, 'public/fullstack-academy-facebook-pack.zip must be a valid PKZIP archive');
  assert.ok(fbZip.length > 2_000_000, 'Facebook ZIP archive should include all 9 high-res PNG graphics');
});

test('English Apple App Store (en-US/en-GB) listing, 15 opaque RGB PNG screenshots, support/privacy pages, and ZIP pack are valid', () => {
  const listingRaw = fs.readFileSync(
    path.resolve('public/app-store/en/app-store-listing-en.json'),
    'utf-8'
  );
  assert.ok(!listingRaw.includes('appReviewSignInInfo'), 'English listing must not hardcode sign-in credentials');
  assert.ok(!listingRaw.includes('"password":'), 'English listing must not contain hardcoded passwords');

  const listing = JSON.parse(listingRaw);
  assert.equal(listing.defaultLanguage, 'en-US');
  assert.equal(listing.bundleId, 'com.fullstackacademy.app');
  assert.equal(listing.version, '3.2.5');
  assert.equal(listing.buildNumber, '18');

  const checks = validateAppStoreListing(listing);
  for (const check of checks) {
    assert.equal(check.passed, true, `English App Store check failed: ${check.id} (${check.details})`);
  }

  const expectedEnSpecs: Array<{ file: string; width: number; height: number }> = [
    { file: 'public/app-store/en/iphone-67-1-landing.png', width: 1290, height: 2796 },
    { file: 'public/app-store/en/iphone-67-2-career-map.png', width: 1290, height: 2796 },
    { file: 'public/app-store/en/iphone-67-3-debug-roblox.png', width: 1290, height: 2796 },
    { file: 'public/app-store/en/iphone-67-4-guides-simulators.png', width: 1290, height: 2796 },
    { file: 'public/app-store/en/iphone-63-1-landing.png', width: 1206, height: 2622 },
    { file: 'public/app-store/en/iphone-63-2-career-map.png', width: 1206, height: 2622 },
    { file: 'public/app-store/en/iphone-63-3-debug-roblox.png', width: 1206, height: 2622 },
    { file: 'public/app-store/en/iphone-63-4-guides-simulators.png', width: 1206, height: 2622 },
    { file: 'public/app-store/en/iphone-61-1-landing.png', width: 1179, height: 2556 },
    { file: 'public/app-store/en/iphone-61-2-career-map.png', width: 1179, height: 2556 },
    { file: 'public/app-store/en/iphone-61-3-debug-roblox.png', width: 1179, height: 2556 },
    { file: 'public/app-store/en/iphone-61-4-guides-simulators.png', width: 1179, height: 2556 },
    { file: 'public/app-store/en/ipad-13-1-landing.png', width: 2048, height: 2732 },
    { file: 'public/app-store/en/ipad-13-2-guides.png', width: 2048, height: 2732 },
    { file: 'public/app-store/en/ipad-13-3-lesson.png', width: 2048, height: 2732 },
  ];

  for (const spec of expectedEnSpecs) {
    const fullPath = path.resolve(spec.file);
    assert.equal(fs.existsSync(fullPath), true, `${spec.file} must exist`);
    const buf = fs.readFileSync(fullPath);
    assert.equal(buf.readUInt32BE(16), spec.width, `${spec.file} width must be ${spec.width}`);
    assert.equal(buf.readUInt32BE(20), spec.height, `${spec.file} height must be ${spec.height}`);
    assert.equal(buf[25], 2, `${spec.file} must be opaque 24-bit RGB (colorType 2)`);
  }

  assert.equal(fs.existsSync(path.resolve('public/app-store/en/APP_STORE_CONNECT_EN_COPY.txt')), true);
  assert.equal(fs.existsSync(path.resolve('public/privacy-policy-en.html')), true);
  assert.equal(fs.existsSync(path.resolve('public/support-en.html')), true);

  const enZip = new Uint8Array(
    fs.readFileSync(path.resolve('public/fullstack-academy-app-store-en.zip'))
  );
  assert.equal(isValidZipBuffer(enZip), true, 'public/fullstack-academy-app-store-en.zip must be a valid PKZIP archive');
  assert.ok(enZip.length > 5_000_000, 'English App Store ZIP archive should include all 15 high-res PNGs');
});

