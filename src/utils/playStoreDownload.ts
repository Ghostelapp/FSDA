import { buildZipArchive, isNotHtmlFallback, isValidZipBuffer, type ZipEntryInput } from './zipBuilder';

const SHA256_FINGERPRINT =
  'A6:5D:54:DB:3F:7C:C1:DF:CF:E4:45:1D:26:21:41:15:B8:49:58:D4:D2:D8:93:9D:AF:81:34:4F:81:23:86:23';
const PRODUCTION_HOST = 'fsda.tech';

const EXPO_METRO_CONFIG_JS = `const { getDefaultConfig } = require('expo/metro-config');

module.exports = getDefaultConfig(__dirname);
`;

const EXPO_INDEX_JS = `import { registerRootComponent } from 'expo';
import App from './App';

registerRootComponent(App);
`;

export const EXPO_PACKAGE_JSON = JSON.stringify(
  {
    name: 'fullstack-academy-expo',
    version: '3.2.5',
    private: true,
    main: 'index.js',
    scripts: {
      start: 'expo start',
      android: 'expo start --android',
      ios: 'expo start --ios',
      web: 'expo start --web',
      'build:apk': 'eas build -p android --profile preview',
      'build:aab': 'eas build -p android --profile production',
      'build:ios-sim': 'eas build -p ios --profile simulator',
      'build:ios-preview': 'EXPO_NO_CAPABILITY_SYNC=1 eas build -p ios --profile preview',
      'build:ios': 'EXPO_NO_CAPABILITY_SYNC=1 eas build -p ios --profile production',
      'submit:ios': 'eas submit -p ios --profile production',
      postinstall:
        'node -e "const fs=require(\'fs\'),p=\'node_modules/metro/private/lib\';try{if(fs.existsSync(\'node_modules/metro/src/lib/TerminalReporter.js\')&&!fs.existsSync(p+\'/TerminalReporter.js\')){fs.mkdirSync(p,{recursive:true});fs.writeFileSync(p+\'/TerminalReporter.js\',\'module.exports = require(\\"../../src/lib/TerminalReporter\\");\\n\');}}catch(e){}try{const w=\'node_modules/react-native-webview/apple/RNCWebView.mm\';if(fs.existsSync(w)){const s=fs.readFileSync(w,\'utf8\'),u=s.replace(/UTF8String\\]\\)/g,\'UTF8String] ?: \\"\\")\');if(u!==s)fs.writeFileSync(w,u);}}catch(e){}"',
    },
    dependencies: {
      expo: '~54.0.0',
      metro: '^0.83.3',
      'metro-config': '^0.83.3',
      'metro-core': '^0.83.3',
      'metro-resolver': '^0.83.3',
      'metro-runtime': '^0.83.3',
      react: '19.1.0',
      'react-native': '0.81.5',
      'react-native-google-mobile-ads': '15.7.0',
      'react-native-webview': '13.15.0',
    },
    overrides: {
      metro: '^0.83.3',
      'metro-config': '^0.83.3',
      'metro-core': '^0.83.3',
      'metro-resolver': '^0.83.3',
      'metro-runtime': '^0.83.3',
    },
    devDependencies: {
      '@babel/core': '^7.25.2',
      '@types/react': '~19.1.10',
      typescript: '~5.9.2',
    },
  },
  null,
  2
);

const EXPO_APP_JSON = JSON.stringify(
  {
    expo: {
      name: 'Full Stack Academy',
      slug: 'fullstack-academy',
      version: '3.2.5',
      orientation: 'default',
      icon: './assets/icon.png',
      userInterfaceStyle: 'dark',
      newArchEnabled: true,
      splash: {
        image: './assets/splash.png',
        resizeMode: 'contain',
        backgroundColor: '#020617',
      },
      ios: {
        supportsTablet: true,
        bundleIdentifier: 'com.fullstackacademy.app',
        buildNumber: '18',
        icon: './assets/ios-icon-1024x1024.png',
        associatedDomains: [`applinks:${PRODUCTION_HOST}`, `webcredentials:${PRODUCTION_HOST}`],
        config: {
          usesNonExemptEncryption: false,
        },
        infoPlist: {
          GADApplicationIdentifier: 'ca-app-pub-4030062340198648~5858578634',
          GADDelayAppMeasurementInit: true,
          ITSAppUsesNonExemptEncryption: false,
          UIRequiresFullScreen: false,
          CFBundleLocalizations: ['pl', 'en'],
          UISupportedInterfaceOrientations: [
            'UIInterfaceOrientationPortrait',
            'UIInterfaceOrientationPortraitUpsideDown',
            'UIInterfaceOrientationLandscapeLeft',
            'UIInterfaceOrientationLandscapeRight',
          ],
          'UISupportedInterfaceOrientations~ipad': [
            'UIInterfaceOrientationPortrait',
            'UIInterfaceOrientationPortraitUpsideDown',
            'UIInterfaceOrientationLandscapeLeft',
            'UIInterfaceOrientationLandscapeRight',
          ],
        },
        privacyManifests: {
          NSPrivacyTracking: false,
          NSPrivacyTrackingDomains: [],
          NSPrivacyCollectedDataTypes: [],
          NSPrivacyAccessedAPITypes: [
            {
              NSPrivacyAccessedAPIType: 'NSPrivacyAccessedAPICategoryUserDefaults',
              NSPrivacyAccessedAPITypeReasons: ['CA92.1'],
            },
          ],
        },
      },
      android: {
        package: 'com.fullstackacademy.app',
        versionCode: 18,
        adaptiveIcon: {
          foregroundImage: './assets/adaptive-icon.png',
          backgroundColor: '#020617',
        },
        permissions: ['INTERNET', 'ACCESS_NETWORK_STATE'],
      },
      plugins: [
        './plugins/withFmtConstevalFix.js',
        './plugins/withIosSceneLifecycle.js',
        [
          'react-native-google-mobile-ads',
          {
            iosAppId: 'ca-app-pub-4030062340198648~5858578634',
            androidAppId: 'ca-app-pub-3940256099942544~3347511713',
            delayAppMeasurementInit: true,
          },
        ],
      ],
      extra: {
        appUrl: `https://${PRODUCTION_HOST}/app`,
      },
    },
  },
  null,
  2
);

export const EXPO_FMT_PLUGIN_JS = `const fs = require('fs');
const path = require('path');

let withDangerousMod;
try {
  ({ withDangerousMod } = require('expo/config-plugins'));
} catch {
  try {
    ({ withDangerousMod } = require('@expo/config-plugins'));
  } catch {
    withDangerousMod = null;
  }
}

const PATCH_MARKER = 'WITH_FMT_CONSTEVAL_FIX_APPLIED';

const RUBY_POST_INSTALL_PATCH = \`
    # \${PATCH_MARKER}
    # [Xcode 26 / Apple Clang 17+ Fix] Disable C++20 consteval in Pods/fmt
    # 1) Compile fmt target with C++17, enforce IPHONEOS_DEPLOYMENT_TARGET >= 15.1 for Xcode 26 (e.g. GoogleMobileAdsResources / UMP 12.0 bundles), and pass FMT_USE_CONSTEVAL=0
    installer.pods_project.build_configurations.each do |build_config|
      dep_target = build_config.build_settings['IPHONEOS_DEPLOYMENT_TARGET'].to_s
      if dep_target.empty? || dep_target.to_f < 15.1
        build_config.build_settings['IPHONEOS_DEPLOYMENT_TARGET'] = '15.1'
      end
    end
    installer.pods_project.targets.each do |target|
      target.build_configurations.each do |build_config|
        dep_target = build_config.build_settings['IPHONEOS_DEPLOYMENT_TARGET'].to_s
        if dep_target.empty? || dep_target.to_f < 15.1
          build_config.build_settings['IPHONEOS_DEPLOYMENT_TARGET'] = '15.1'
        end
        if target.name == 'fmt'
          build_config.build_settings['CLANG_CXX_LANGUAGE_STANDARD'] = 'c++17'
        end

        defs = build_config.build_settings['GCC_PREPROCESSOR_DEFINITIONS'] || ['$(inherited)']
        defs = [defs] if defs.is_a?(String)
        defs << 'FMT_USE_CONSTEVAL=0' unless defs.include?('FMT_USE_CONSTEVAL=0')
        build_config.build_settings['GCC_PREPROCESSOR_DEFINITIONS'] = defs

        cpp_flags = build_config.build_settings['OTHER_CPLUSPLUSFLAGS'] || ['$(inherited)']
        cpp_flags = [cpp_flags] if cpp_flags.is_a?(String)
        cpp_flags << '-DFMT_USE_CONSTEVAL=0' unless cpp_flags.include?('-DFMT_USE_CONSTEVAL=0')
        build_config.build_settings['OTHER_CPLUSPLUSFLAGS'] = cpp_flags
      end
    end
    if installer.respond_to?(:generated_projects)
      installer.generated_projects.each do |project|
        project.targets.each do |target|
          target.build_configurations.each do |build_config|
            dep_target = build_config.build_settings['IPHONEOS_DEPLOYMENT_TARGET'].to_s
            if dep_target.empty? || dep_target.to_f < 15.1
              build_config.build_settings['IPHONEOS_DEPLOYMENT_TARGET'] = '15.1'
            end
          end
        end
      end
    end

    # 2) Safely append FMT_USE_CONSTEVAL=0 to aggregate xcconfig files without dropping existing macros
    installer.aggregate_targets.each do |agg_target|
      agg_target.xcconfigs.each_key do |config_name|
        xcconfig_path = agg_target.xcconfig_path(config_name)
        next unless File.exist?(xcconfig_path)
        xc_content = File.read(xcconfig_path)
        next if xc_content.include?('FMT_USE_CONSTEVAL=0')
        if xc_content.match?(/^GCC_PREPROCESSOR_DEFINITIONS\\\\s*=/)
          xc_content = xc_content.sub(/^GCC_PREPROCESSOR_DEFINITIONS\\\\s*=(.*)$/, 'GCC_PREPROCESSOR_DEFINITIONS =\\\\1 FMT_USE_CONSTEVAL=0')
        else
          xc_content << "\\\\nGCC_PREPROCESSOR_DEFINITIONS = $(inherited) FMT_USE_CONSTEVAL=0\\\\n"
        end
        if xc_content.match?(/^OTHER_CPLUSPLUSFLAGS\\\\s*=/)
          xc_content = xc_content.sub(/^OTHER_CPLUSPLUSFLAGS\\\\s*=(.*)$/, 'OTHER_CPLUSPLUSFLAGS =\\\\1 -DFMT_USE_CONSTEVAL=0')
        else
          xc_content << "\\\\nOTHER_CPLUSPLUSFLAGS = $(inherited) -DFMT_USE_CONSTEVAL=0\\\\n"
        end
        File.write(xcconfig_path, xc_content)
      end
    end

    # 3) Patch ALL fmt headers directly (fmt 11.0.2 uses '#  define FMT_USE_CONSTEVAL 1'
    #    with spaces after '#' and without '#ifndef FMT_USE_CONSTEVAL')
    sandbox_root = installer.sandbox.root.to_s
    fmt_headers = Dir.glob(File.join(sandbox_root, '**', 'fmt', '{base,core}.h'))
    fmt_headers += [
      File.join(sandbox_root, 'fmt', 'include', 'fmt', 'base.h'),
      File.join(sandbox_root, 'fmt', 'include', 'fmt', 'core.h'),
      File.join(__dir__, 'Pods', 'fmt', 'include', 'fmt', 'base.h'),
      File.join(__dir__, 'Pods', 'fmt', 'include', 'fmt', 'core.h')
    ]
    fmt_headers.select { |p| File.exist?(p) }.map { |p| File.realpath(p) }.uniq.each do |header_path|
      File.chmod(0644, header_path)
      src = File.read(header_path)
      patched = src.gsub(/#\\\\s*define\\\\s+FMT_USE_CONSTEVAL\\\\s+1\\\\b/, '#  define FMT_USE_CONSTEVAL 0')
      if patched != src
        File.write(header_path, patched)
        Pod::UI.puts "[withFmtConstevalFix] Patched #{header_path} (FMT_USE_CONSTEVAL=0)"
      end
    end

    # 4) Guard RNCWebView.mm against std::string(nullptr) when mainDocumentURL or title is nil on iOS/iPadOS
    rnc_webview_mm = File.join(__dir__, '..', 'node_modules', 'react-native-webview', 'apple', 'RNCWebView.mm')
    if File.exist?(rnc_webview_mm)
      File.chmod(0644, rnc_webview_mm)
      wv_src = File.read(rnc_webview_mm)
      wv_patched = wv_src.gsub(/UTF8String\\\\]\\\\)/, 'UTF8String] ?: "")')
      if wv_patched != wv_src
        File.write(rnc_webview_mm, wv_patched)
        Pod::UI.puts "[withFmtConstevalFix] Patched RNCWebView.mm for null-safe std::string conversion"
      end
    end
\`;

/**
 * Injects the Ruby post_install patch AFTER react_native_post_install(...) so that
 * react_native_post_install cannot overwrite CLANG_CXX_LANGUAGE_STANDARD or flags.
 */
function injectPostInstallPatch(podfile) {
  if (podfile.includes(PATCH_MARKER)) {
    return podfile;
  }

  const postInstallIdx = podfile.indexOf('post_install do |installer|');
  if (postInstallIdx !== -1) {
    const rnCallIdx = podfile.indexOf('react_native_post_install(', postInstallIdx);
    if (rnCallIdx !== -1) {
      let depth = 0;
      let closeIdx = -1;
      for (let i = rnCallIdx + 'react_native_post_install'.length; i < podfile.length; i += 1) {
        const ch = podfile[i];
        if (ch === '(') depth += 1;
        else if (ch === ')') {
          depth -= 1;
          if (depth === 0) {
            closeIdx = i;
            break;
          }
        }
      }
      if (closeIdx !== -1) {
        const lineEnd = podfile.indexOf('\\n', closeIdx);
        const insertPos = lineEnd === -1 ? podfile.length : lineEnd + 1;
        return \`\${podfile.slice(0, insertPos)}\${RUBY_POST_INSTALL_PATCH}\${podfile.slice(insertPos)}\`;
      }
    }

    return podfile.replace(
      'post_install do |installer|',
      \`post_install do |installer|\${RUBY_POST_INSTALL_PATCH}\`
    );
  }

  return \`\${podfile}\\npost_install do |installer|\${RUBY_POST_INSTALL_PATCH}\\nend\\n\`;
}

/**
 * Fixes Xcode 26 / Apple Clang 17+ C++20 consteval compilation error in Pods/fmt
 * and guards RNCWebView.mm against null std::string crashes on iOS/iPadOS.
 */
function withFmtConstevalFix(config) {
  if (!withDangerousMod) {
    throw new Error('withFmtConstevalFix requires expo/config-plugins or @expo/config-plugins');
  }
  return withDangerousMod(config, [
    'ios',
    async (cfg) => {
      const podfilePath = path.join(cfg.modRequest.platformProjectRoot, 'Podfile');
      if (!fs.existsSync(podfilePath)) {
        return cfg;
      }

      const podfile = fs.readFileSync(podfilePath, 'utf8');
      const updated = injectPostInstallPatch(podfile);
      if (updated !== podfile) {
        fs.writeFileSync(podfilePath, updated, 'utf8');
      }
      return cfg;
    },
  ]);
}

withFmtConstevalFix.injectPostInstallPatch = injectPostInstallPatch;
withFmtConstevalFix.PATCH_MARKER = PATCH_MARKER;

module.exports = withFmtConstevalFix;
`;

const EXPO_EAS_JSON = JSON.stringify(
  {
    cli: {
      version: '>= 12.0.0',
      appVersionSource: 'local',
    },
    build: {
      development: {
        developmentClient: true,
        distribution: 'internal',
        android: { buildType: 'apk' },
      },
      simulator: {
        distribution: 'internal',
        ios: { simulator: true, image: 'latest' },
      },
      preview: {
        distribution: 'internal',
        android: { buildType: 'apk' },
        ios: { image: 'latest' },
      },
      production: {
        android: { buildType: 'app-bundle' },
        ios: { image: 'latest' },
      },
    },
    submit: {
      production: {},
    },
  },
  null,
  2
);

const EXPO_APP_TSX = `import React, { Component, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  BackHandler,
  Linking,
  Platform,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { WebView } from 'react-native-webview';

const ACADEMY_URL = 'https://${PRODUCTION_HOST}/app';
const ANDROID_BROWSER_UA =
  'Mozilla/5.0 (Linux; Android 15; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36';
const IOS_SAFARI_APP_NAME = 'Version/18.0 Mobile/15E148 Safari/604.1';

const ALLOWED_IN_APP_HOSTS = [
  '${PRODUCTION_HOST}',
  'www.${PRODUCTION_HOST}',
  'google.com',
  'google.pl',
  'googleapis.com',
  'googleusercontent.com',
  'gstatic.com',
  'youtube.com',
  'accounts.youtube.com',
  'withgoogle.com',
  'g.co',
  'firebaseapp.com',
  'web.app',
  'appleid.apple.com',
];

function parseHttpUrlSafe(rawUrl: string) {
  if (!rawUrl || typeof rawUrl !== 'string') return null;
  const match = rawUrl.trim().match(/^(https?:)\\/\\/([^/?#:]+)(?::\\d+)?(\\/[^?#]*)?(\\?[^#]*)?(#.*)?$/i);
  if (!match) return null;
  return {
    protocol: match[1].toLowerCase(),
    hostname: match[2].toLowerCase(),
    pathname: match[3] || '/',
    search: match[4] || '',
    hash: match[5] || '',
  };
}

function isGoogleOrAuthHost(hostname: string): boolean {
  const host = hostname.toLowerCase();
  if (ALLOWED_IN_APP_HOSTS.some((allowed) => host === allowed || host.endsWith(\`.\${allowed}\`))) {
    return true;
  }
  return /(^|\\.)google\\.[a-z]{2,3}(\\.[a-z]{2})?$/.test(host);
}

function shouldKeepInWebView(url: string): boolean {
  if (!url || url.startsWith('about:') || url.startsWith('blob:') || url.startsWith('data:')) return true;
  if (url.startsWith('intent://')) return false;
  const parsed = parseHttpUrlSafe(url);
  if (!parsed) return false;
  return isGoogleOrAuthHost(parsed.hostname);
}

function resolveAcademyDeepLink(incomingUrl: string | null | undefined): string | null {
  if (!incomingUrl) return null;
  const parsed = parseHttpUrlSafe(incomingUrl);
  if (!parsed) return null;
  if (parsed.hostname !== '${PRODUCTION_HOST}' && parsed.hostname !== 'www.${PRODUCTION_HOST}') return null;
  return \`https://${PRODUCTION_HOST}\${parsed.pathname}\${parsed.search}\${parsed.hash}\`;
}

function SafeAreaProvider({ children }: { children: React.ReactNode }) {
  return <View style={styles.container}>{children}</View>;
}

class AppErrorBoundary extends Component<{ children: React.ReactNode }, { hasFatalError: boolean }> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasFatalError: false };
  }
  static getDerivedStateFromError() {
    return { hasFatalError: true };
  }
  render() {
    if (this.state.hasFatalError) {
      return (
        <SafeAreaView style={styles.errorContainer}>
          <Text style={styles.errorTitle}>Odświeżanie widoku aplikacji</Text>
          <TouchableOpacity style={styles.retryButton} onPress={() => this.setState({ hasFatalError: false })}>
            <Text style={styles.retryButtonText}>Uruchom ponownie</Text>
          </TouchableOpacity>
        </SafeAreaView>
      );
    }
    return this.props.children;
  }
}

function AcademyShell() {
  const webViewRef = useRef<WebView>(null);
  const [currentUri, setCurrentUri] = useState(ACADEMY_URL);
  const [canGoBack, setCanGoBack] = useState(false);
  const [hasLoadedInitialPage, setHasLoadedInitialPage] = useState(false);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    let isMounted = true;
    Linking.getInitialURL()
      .then((initialUrl) => {
        if (!isMounted) return;
        const resolved = resolveAcademyDeepLink(initialUrl);
        if (resolved) setCurrentUri(resolved);
      })
      .catch(() => {});
    const sub = Linking.addEventListener('url', ({ url }) => {
      const resolved = resolveAcademyDeepLink(url);
      if (resolved) {
        setHasError(false);
        setCurrentUri(resolved);
      }
    });
    return () => {
      isMounted = false;
      sub.remove();
    };
  }, []);

  useEffect(() => {
    if (hasLoadedInitialPage) return;
    const timeout = setTimeout(() => setHasLoadedInitialPage(true), 8000);
    return () => clearTimeout(timeout);
  }, [hasLoadedInitialPage]);

  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const onBackPress = () => {
      if (canGoBack && webViewRef.current) {
        webViewRef.current.goBack();
        return true;
      }
      return false;
    };
    const sub = BackHandler.addEventListener('hardwareBackPress', onBackPress);
    return () => sub.remove();
  }, [canGoBack]);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#020617" />
      {hasError ? (
        <View style={styles.errorContainer}>
          <Text style={styles.errorTitle}>Brak połączenia z Internetem</Text>
          <TouchableOpacity
            style={styles.retryButton}
            onPress={() => {
              setHasError(false);
              setHasLoadedInitialPage(false);
              webViewRef.current?.reload();
            }}
          >
            <Text style={styles.retryButtonText}>Spróbuj ponownie</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.webviewWrapper}>
          <WebView
            ref={webViewRef}
            source={{ uri: currentUri }}
            style={styles.webview}
            javaScriptEnabled={true}
            domStorageEnabled={true}
            thirdPartyCookiesEnabled={true}
            sharedCookiesEnabled={true}
            incognito={false}
            cacheEnabled={true}
            setSupportMultipleWindows={false}
            javaScriptCanOpenWindowsAutomatically={true}
            allowsInlineMediaPlayback={true}
            allowsBackForwardNavigationGestures={true}
            allowsLinkPreview={false}
            bounces={true}
            decelerationRate="normal"
            contentInsetAdjustmentBehavior="automatic"
            originWhitelist={['*']}
            applicationNameForUserAgent={IOS_SAFARI_APP_NAME}
            userAgent={Platform.OS === 'android' ? ANDROID_BROWSER_UA : undefined}
            injectedJavaScriptBeforeContentLoaded="window.__FSDA_MOBILE_APP__ = true; true;"
            onMessage={() => {}}
            onShouldStartLoadWithRequest={(request) => {
              try {
                if (!request || !request.url) return true;
                if (request.url.startsWith('intent://')) return false;
                if (shouldKeepInWebView(request.url)) return true;
                Linking.openURL(request.url).catch(() => {});
                return false;
              } catch {
                return true;
              }
            }}
            onNavigationStateChange={(navState) => {
              try {
                if (!navState) return;
                setCanGoBack(Boolean(navState.canGoBack));
                if (!navState.loading) {
                  setHasLoadedInitialPage(true);
                  if (navState.url === 'about:blank' && webViewRef.current) {
                    webViewRef.current.injectJavaScript(
                      \`window.location.replace(\${JSON.stringify(ACADEMY_URL)}); true;\`
                    );
                  }
                }
              } catch {
                setHasLoadedInitialPage(true);
              }
            }}
            onLoad={() => setHasLoadedInitialPage(true)}
            onLoadEnd={() => setHasLoadedInitialPage(true)}
            onRenderProcessGone={() => {
              setHasLoadedInitialPage(true);
              webViewRef.current?.reload();
            }}
            onContentProcessDidTerminate={() => {
              setHasLoadedInitialPage(true);
              webViewRef.current?.reload();
            }}
            onError={() => {
              setHasLoadedInitialPage(true);
              setHasError(true);
            }}
          />
          {!hasLoadedInitialPage && (
            <View style={styles.loadingOverlay} pointerEvents="none">
              <ActivityIndicator size="large" color="#6366f1" />
              <Text style={styles.loadingText}>Uruchamianie Full Stack Academy...</Text>
            </View>
          )}
        </View>
      )}
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <AppErrorBoundary>
      <SafeAreaProvider>
        <AcademyShell />
      </SafeAreaProvider>
    </AppErrorBoundary>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#020617', paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight ?? 0 : 0 },
  webviewWrapper: { flex: 1, backgroundColor: '#020617' },
  webview: { flex: 1, backgroundColor: '#020617' },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#020617',
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: { marginTop: 14, color: '#cbd5e1', fontSize: 13, fontWeight: '600' },
  errorContainer: { flex: 1, backgroundColor: '#020617', alignItems: 'center', justifyContent: 'center', padding: 28 },
  errorTitle: { color: '#ffffff', fontSize: 18, fontWeight: '800', marginBottom: 16 },
  retryButton: { backgroundColor: '#4f46e5', paddingHorizontal: 24, paddingVertical: 12, borderRadius: 12 },
  retryButtonText: { color: '#ffffff', fontSize: 14, fontWeight: '700' },
});
`;

const QUICK_START_TXT = `========================================================================
  FULL STACK ACADEMY — PAKIET PUBLIKACJI GOOGLE PLAY & EXPO APK (v3.2.1)
  Pakiet Android: com.fullstackacademy.app | Target SDK: 36 (Android 16)
  Wersja: 3.2.1 (versionCode 11)
========================================================================

SPOSÓB 1 — NAJSZYBSZY: GENEROWANIE .APK PRZEZ EXPO (EAS BUILD W CHMURZE)
Nie wymaga instalowania Android Studio ani Java JDK na komputerze!
1. Wejdź do folderu expo-mobile-app:
     cd expo-mobile-app
     npm install
2. Zaloguj się do darmowego konta Expo (https://expo.dev):
     npx eas-cli login
3. Wygeneruj instalator .APK (do bezpośredniej instalacji na telefonie):
     npx eas-cli build -p android --profile preview
   (Lub wygeneruj plik .AAB do sklepu Google Play Console):
     npx eas-cli build -p android --profile production
4. Po zakończeniu kompilacji w chmurze otrzymasz link oraz kod QR do pobrania
   gotowego pliku .apk prosto na telefon!

------------------------------------------------------------------------
SPOSÓB 2 — BEZPOŚREDNIA INSTALACJA NA TELEFONIE (WebAPK / Chrome):
1. Otwórz adres aplikacji w Chrome na telefonie Android:
     https://${PRODUCTION_HOST}
2. W menu Chrome (⋮) wybierz "Zainstaluj aplikację".

------------------------------------------------------------------------
SPOSÓB 3 — ANDROID STUDIO / GRADLE (FOLDER android/):
1. Otwórz folder "android" w Android Studio lub uruchom:
     cd android && gradle bundleRelease assembleRelease
2. Klucz przesyłania skonfiguruj poza repozytorium w bezpiecznym magazynie.
========================================================================
`;

const ANDROID_BUILD_GRADLE = `buildscript {
    repositories {
        google()
        mavenCentral()
    }
    dependencies {
        classpath 'com.android.tools.build:gradle:8.9.1'
    }
}

allprojects {
    repositories {
        google()
        mavenCentral()
    }
}

tasks.register('clean', Delete) {
    delete rootProject.layout.buildDirectory
}
`;

const ANDROID_APP_BUILD_GRADLE = `apply plugin: 'com.android.application'

android {
    namespace "com.fullstackacademy.app"
    compileSdk 36

    defaultConfig {
        applicationId "com.fullstackacademy.app"
        minSdk 24
        targetSdk 36
        versionCode 11
        versionName "3.2.1"

        testInstrumentationRunner "androidx.test.runner.AndroidJUnitRunner"

        manifestPlaceholders = [
            hostName: "${PRODUCTION_HOST}",
            defaultUrl: "https://${PRODUCTION_HOST}/app",
            launcherName: "@string/launcher_name"
        ]
    }

    buildTypes {
        release {
            minifyEnabled true
            shrinkResources true
            proguardFiles getDefaultProguardFile('proguard-android-optimize.txt'), 'proguard-rules.pro'
        }
    }

    compileOptions {
        sourceCompatibility JavaVersion.VERSION_17
        targetCompatibility JavaVersion.VERSION_17
    }
}

dependencies {
    implementation 'androidx.appcompat:appcompat:1.6.1'
    implementation 'com.google.android.material:material:1.11.0'
    implementation 'com.google.androidbrowserhelper:androidbrowserhelper:2.5.0'
}
`;

const PROGUARD_RULES = `# ProGuard / R8 rules for Full Stack Academy Trusted Web Activity (TWA)
-keepattributes *Annotation*,Signature,InnerClasses,EnclosingMethod
-keep class com.google.androidbrowserhelper.** { *; }
-keep class androidx.browser.** { *; }
-keepclassmembers class **.R$* {
    public static <fields>;
}
`;

function triggerBlobDownload(bytes: Uint8Array, filename: string, mimeType: string): void {
  const blob = new Blob([bytes as unknown as BlobPart], { type: mimeType });
  const blobUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = blobUrl;
  link.download = filename;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  setTimeout(() => {
    document.body.removeChild(link);
    URL.revokeObjectURL(blobUrl);
  }, 1500);
}

async function fetchBinarySafe(url: string): Promise<Uint8Array | null> {
  try {
    const res = await fetch(url, {
      cache: 'no-store',
      headers: { Accept: 'application/octet-stream, application/json, image/png, */*' },
    });
    if (!res.ok) return null;
    const buf = new Uint8Array(await res.arrayBuffer());
    if (!isNotHtmlFallback(buf)) return null;
    return buf;
  } catch {
    return null;
  }
}

/**
 * Downloads the dedicated Expo (React Native + EAS Build) project as a verified .zip archive
 * so the user can build a signed .apk or .aab in Expo Cloud without installing Android Studio.
 */
export async function downloadVerifiedExpoZip(): Promise<void> {
  const staticExpoZip = await fetchBinarySafe('/fullstack-academy-expo-apk.zip');
  if (staticExpoZip && isValidZipBuffer(staticExpoZip)) {
    triggerBlobDownload(staticExpoZip, 'fullstack-academy-expo-apk.zip', 'application/zip');
    return;
  }

  const gitignoreContent = `node_modules/\n.expo/\ndist/\nweb-build/\n*.jks\n*.keystore\ncredentials.json\n.env*\n*.pem\n*.p8\n*.p12\n*.key\n*.mobileprovision\n.DS_Store\n`;
  const easignoreContent = `node_modules/\n.expo/\ndist/\nweb-build/\n.git/\n/ios\n/android\n*.jks\n*.keystore\n*.key\n*.pem\n*.p8\n*.p12\ncredentials.json\n*.mobileprovision\n`;
  const [appConfig, dynamicConfig, scenePlugin, sceneDelegate, app, banner, eas] = await Promise.all([
    import('../../expo-mobile-app/app.json?raw'),
    import('../../expo-mobile-app/app.config.js?raw'),
    import('../../expo-mobile-app/plugins/withIosSceneLifecycle.js?raw'),
    import('../../expo-mobile-app/plugins/SceneDelegate.swift?raw'),
    import('../../expo-mobile-app/App.tsx?raw'),
    import('../../expo-mobile-app/TestBanner.tsx?raw'),
    import('../../expo-mobile-app/eas.json?raw'),
  ]);

  const entries: ZipEntryInput[] = [
    { path: 'expo-mobile-app/.gitignore', data: gitignoreContent },
    { path: 'expo-mobile-app/.easignore', data: easignoreContent },
    { path: 'expo-mobile-app/INSTRUKCJA_EXPO_APK.md', data: QUICK_START_TXT },
    { path: 'expo-mobile-app/package.json', data: EXPO_PACKAGE_JSON },
    { path: 'expo-mobile-app/index.js', data: EXPO_INDEX_JS },
    { path: 'expo-mobile-app/metro.config.js', data: EXPO_METRO_CONFIG_JS },
    { path: 'expo-mobile-app/app.json', data: appConfig.default },
    { path: 'expo-mobile-app/app.config.js', data: dynamicConfig.default },
    { path: 'expo-mobile-app/eas.json', data: eas.default },
    { path: 'expo-mobile-app/App.tsx', data: app.default },
    { path: 'expo-mobile-app/TestBanner.tsx', data: banner.default },
    { path: 'expo-mobile-app/plugins/withFmtConstevalFix.js', data: EXPO_FMT_PLUGIN_JS },
    { path: 'expo-mobile-app/plugins/withIosSceneLifecycle.js', data: scenePlugin.default },
    { path: 'expo-mobile-app/plugins/SceneDelegate.swift', data: sceneDelegate.default },
    {
      path: 'expo-mobile-app/tsconfig.json',
      data: `{\n  "extends": "expo/tsconfig.base",\n  "compilerOptions": { "strict": true }\n}\n`,
    },
  ];

  const icon512 = await fetchBinarySafe('/pwa-512x512.png');
  const maskable512 = await fetchBinarySafe('/pwa-maskable-512x512.png');
  if (icon512) {
    entries.push({ path: 'expo-mobile-app/assets/icon.png', data: icon512 });
    entries.push({ path: 'expo-mobile-app/assets/splash.png', data: icon512 });
  }
  if (maskable512) {
    entries.push({ path: 'expo-mobile-app/assets/adaptive-icon.png', data: maskable512 });
  }

  const zipBuffer = buildZipArchive(entries);
  triggerBlobDownload(zipBuffer, 'fullstack-academy-expo-apk.zip', 'application/zip');
}

/**
 * Downloads the complete Google Play Store Release Pack as a standard, verified .zip file.
 * Verifies PKZIP magic bytes ("PK\x03\x04") and automatically falls back to building
 * a fresh PKZIP archive in memory if a proxy or cached Service Worker alters the stream.
 */
export async function downloadVerifiedPlayStoreZip(): Promise<void> {
  const gitignoreContent = `node_modules/\n.expo/\ndist/\nweb-build/\n*.jks\n*.keystore\ncredentials.json\n.env*\n*.pem\n*.p8\n*.p12\n*.key\n*.mobileprovision\n.DS_Store\n`;
  const easignoreContent = `node_modules/\n.expo/\ndist/\nweb-build/\n.git/\n/ios\n/android\n*.jks\n*.keystore\n*.key\n*.pem\n*.p8\n*.p12\ncredentials.json\n*.mobileprovision\n`;
  const [appConfig, dynamicConfig, scenePlugin, sceneDelegate, app, banner, eas] = await Promise.all([
    import('../../expo-mobile-app/app.json?raw'),
    import('../../expo-mobile-app/app.config.js?raw'),
    import('../../expo-mobile-app/plugins/withIosSceneLifecycle.js?raw'),
    import('../../expo-mobile-app/plugins/SceneDelegate.swift?raw'),
    import('../../expo-mobile-app/App.tsx?raw'),
    import('../../expo-mobile-app/TestBanner.tsx?raw'),
    import('../../expo-mobile-app/eas.json?raw'),
  ]);

  const entries: ZipEntryInput[] = [
    { path: 'INSTRUKCJA_SZYBKI_START.txt', data: QUICK_START_TXT },
    { path: 'expo-mobile-app/.gitignore', data: gitignoreContent },
    { path: 'expo-mobile-app/.easignore', data: easignoreContent },
    { path: 'expo-mobile-app/package.json', data: EXPO_PACKAGE_JSON },
    { path: 'expo-mobile-app/index.js', data: EXPO_INDEX_JS },
    { path: 'expo-mobile-app/metro.config.js', data: EXPO_METRO_CONFIG_JS },
    { path: 'expo-mobile-app/app.json', data: appConfig.default },
    { path: 'expo-mobile-app/app.config.js', data: dynamicConfig.default },
    { path: 'expo-mobile-app/eas.json', data: eas.default },
    { path: 'expo-mobile-app/App.tsx', data: app.default },
    { path: 'expo-mobile-app/TestBanner.tsx', data: banner.default },
    { path: 'expo-mobile-app/plugins/withFmtConstevalFix.js', data: EXPO_FMT_PLUGIN_JS },
    { path: 'expo-mobile-app/plugins/withIosSceneLifecycle.js', data: scenePlugin.default },
    { path: 'expo-mobile-app/plugins/SceneDelegate.swift', data: sceneDelegate.default },
    { path: 'android/build.gradle', data: ANDROID_BUILD_GRADLE },
    { path: 'android/settings.gradle', data: `rootProject.name = "FullStackAcademy"\ninclude ':app'\n` },
    {
      path: 'android/gradle.properties',
      data: `org.gradle.jvmargs=-Xmx2048m -Dfile.encoding=UTF-8\nandroid.useAndroidX=true\nandroid.nonTransitiveRClass=true\n`,
    },
    { path: 'android/app/build.gradle', data: ANDROID_APP_BUILD_GRADLE },
    { path: 'android/app/proguard-rules.pro', data: PROGUARD_RULES },
  ];

  const assetsToFetch: Array<{ url: string; zipPath: string }> = [
    { url: '/twa-manifest.json', zipPath: 'twa-manifest.json' },
    { url: '/.well-known/assetlinks.json', zipPath: 'public/.well-known/assetlinks.json' },
    { url: '/play-store/karta-sklepu-play.json', zipPath: 'public/play-store/karta-sklepu-play.json' },
    { url: '/pwa-192x192.png', zipPath: 'public/pwa-192x192.png' },
    { url: '/pwa-512x512.png', zipPath: 'public/pwa-512x512.png' },
    { url: '/pwa-512x512.png', zipPath: 'expo-mobile-app/assets/icon.png' },
    { url: '/pwa-512x512.png', zipPath: 'expo-mobile-app/assets/splash.png' },
    { url: '/pwa-maskable-512x512.png', zipPath: 'public/pwa-maskable-512x512.png' },
    { url: '/pwa-maskable-512x512.png', zipPath: 'expo-mobile-app/assets/adaptive-icon.png' },
    { url: '/play-store/feature-graphic-1024x500.png', zipPath: 'public/play-store/feature-graphic-1024x500.png' },
    { url: '/play-store/screenshot-1-dashboard.png', zipPath: 'public/play-store/screenshot-1-dashboard.png' },
    { url: '/play-store/screenshot-2-editor.png', zipPath: 'public/play-store/screenshot-2-editor.png' },
    { url: '/play-store/screenshot-3-certificate.png', zipPath: 'public/play-store/screenshot-3-certificate.png' },
  ];

  await Promise.all(
    assetsToFetch.map(async (item) => {
      const bytes = await fetchBinarySafe(item.url);
      if (bytes) {
        entries.push({ path: item.zipPath, data: bytes });
      }
    })
  );

  const zipBuffer = buildZipArchive(entries);
  triggerBlobDownload(zipBuffer, 'fullstack-academy-google-play-pack.zip', 'application/zip');
}

/**
 * Downloads the dedicated Apple App Store / iOS release archive (fullstack-academy-ios-app-pack.zip).
 */
export async function downloadVerifiedIosZip(): Promise<void> {
  const staticIosZip = await fetchBinarySafe('/fullstack-academy-ios-app-pack.zip');
  if (staticIosZip && isValidZipBuffer(staticIosZip)) {
    triggerBlobDownload(staticIosZip, 'fullstack-academy-ios-app-pack.zip', 'application/zip');
    return;
  }

  const gitignoreContent = `node_modules/\n.expo/\ndist/\nweb-build/\n*.jks\n*.keystore\ncredentials.json\n.env*\n*.pem\n*.p8\n*.p12\n*.key\n*.mobileprovision\n.DS_Store\n`;
  const easignoreContent = `node_modules/\n.expo/\ndist/\nweb-build/\n.git/\n/ios\n/android\n*.jks\n*.keystore\n*.key\n*.pem\n*.p8\n*.p12\ncredentials.json\n*.mobileprovision\n`;
  const [appConfig, dynamicConfig, scenePlugin, sceneDelegate, app, banner, eas] = await Promise.all([
    import('../../expo-mobile-app/app.json?raw'),
    import('../../expo-mobile-app/app.config.js?raw'),
    import('../../expo-mobile-app/plugins/withIosSceneLifecycle.js?raw'),
    import('../../expo-mobile-app/plugins/SceneDelegate.swift?raw'),
    import('../../expo-mobile-app/App.tsx?raw'),
    import('../../expo-mobile-app/TestBanner.tsx?raw'),
    import('../../expo-mobile-app/eas.json?raw'),
  ]);

  const entries: ZipEntryInput[] = [
    { path: 'expo-mobile-app/.gitignore', data: gitignoreContent },
    { path: 'expo-mobile-app/.easignore', data: easignoreContent },
    { path: 'expo-mobile-app/package.json', data: EXPO_PACKAGE_JSON },
    { path: 'expo-mobile-app/index.js', data: EXPO_INDEX_JS },
    { path: 'expo-mobile-app/metro.config.js', data: EXPO_METRO_CONFIG_JS },
    { path: 'expo-mobile-app/app.json', data: appConfig.default },
    { path: 'expo-mobile-app/app.config.js', data: dynamicConfig.default },
    { path: 'expo-mobile-app/eas.json', data: eas.default },
    { path: 'expo-mobile-app/App.tsx', data: app.default },
    { path: 'expo-mobile-app/TestBanner.tsx', data: banner.default },
    { path: 'expo-mobile-app/plugins/withFmtConstevalFix.js', data: EXPO_FMT_PLUGIN_JS },
    { path: 'expo-mobile-app/plugins/withIosSceneLifecycle.js', data: scenePlugin.default },
    { path: 'expo-mobile-app/plugins/SceneDelegate.swift', data: sceneDelegate.default },
  ];

  const assetsToFetch: Array<{ url: string; zipPath: string }> = [
    { url: '/.well-known/apple-app-site-association', zipPath: 'public/.well-known/apple-app-site-association' },
    { url: '/app-store/karta-app-store.json', zipPath: 'public/app-store/karta-app-store.json' },
    { url: '/app-store/app-store-icon-1024x1024.png', zipPath: 'public/app-store/app-store-icon-1024x1024.png' },
    { url: '/app-store/app-store-icon-1024x1024.png', zipPath: 'expo-mobile-app/assets/ios-icon-1024x1024.png' },
    { url: '/app-store/iphone-61-1-landing.png', zipPath: 'public/app-store/iphone-61-1-landing.png' },
    { url: '/app-store/iphone-61-2-map.png', zipPath: 'public/app-store/iphone-61-2-map.png' },
    { url: '/app-store/iphone-61-3-lesson.png', zipPath: 'public/app-store/iphone-61-3-lesson.png' },
    { url: '/app-store/iphone-61-4-guides.png', zipPath: 'public/app-store/iphone-61-4-guides.png' },
    { url: '/app-store/iphone-63-1-landing.png', zipPath: 'public/app-store/iphone-63-1-landing.png' },
    { url: '/app-store/iphone-63-2-map.png', zipPath: 'public/app-store/iphone-63-2-map.png' },
    { url: '/app-store/iphone-63-3-lesson.png', zipPath: 'public/app-store/iphone-63-3-lesson.png' },
    { url: '/app-store/iphone-63-4-guides.png', zipPath: 'public/app-store/iphone-63-4-guides.png' },
    { url: '/app-store/iphone-67-1-landing.png', zipPath: 'public/app-store/iphone-67-1-landing.png' },
    { url: '/app-store/iphone-67-2-map.png', zipPath: 'public/app-store/iphone-67-2-map.png' },
    { url: '/app-store/iphone-67-3-lesson.png', zipPath: 'public/app-store/iphone-67-3-lesson.png' },
    { url: '/app-store/iphone-67-4-guides.png', zipPath: 'public/app-store/iphone-67-4-guides.png' },
    { url: '/app-store/ipad-13-1-landing.png', zipPath: 'public/app-store/ipad-13-1-landing.png' },
    { url: '/app-store/ipad-13-2-guides.png', zipPath: 'public/app-store/ipad-13-2-guides.png' },
    { url: '/app-store/ipad-13-3-lesson.png', zipPath: 'public/app-store/ipad-13-3-lesson.png' },
    { url: '/apple-touch-icon.png', zipPath: 'public/apple-touch-icon.png' },
    { url: '/pwa-512x512.png', zipPath: 'expo-mobile-app/assets/icon.png' },
    { url: '/pwa-512x512.png', zipPath: 'expo-mobile-app/assets/splash.png' },
  ];

  await Promise.all(
    assetsToFetch.map(async (item) => {
      const bytes = await fetchBinarySafe(item.url);
      if (bytes) {
        entries.push({ path: item.zipPath, data: bytes });
      }
    })
  );

  const zipBuffer = buildZipArchive(entries);
  triggerBlobDownload(zipBuffer, 'fullstack-academy-ios-app-pack.zip', 'application/zip');
}

/**
 * Downloads an individual Play Store / App Store configuration/asset file via fetch + Blob,
 * bypassing Service Worker NavigationRoute so it never saves index.html by mistake.
 */
export async function downloadVerifiedAssetFile(
  url: string,
  filename: string,
  mimeType: string,
  fallbackText?: string
): Promise<void> {
  const bytes = await fetchBinarySafe(url);
  if (bytes) {
    triggerBlobDownload(bytes, filename, mimeType);
    return;
  }
  if (fallbackText) {
    const encoded = new TextEncoder().encode(fallbackText);
    triggerBlobDownload(encoded, filename, mimeType);
  }
}
