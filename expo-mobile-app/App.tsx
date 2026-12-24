import React, { Component, useEffect, useRef, useState } from 'react';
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

const ACADEMY_URL = 'https://fsda.tech/app';
const googleIosClientId = process.env.EXPO_PUBLIC_FSDA_GOOGLE_IOS_CLIENT_ID;
const canSignInWithNativeGoogle = Platform.OS === 'ios' && Boolean(googleIosClientId);

type NativeGoogleResult =
  | { status: 'signed-in'; idToken: string }
  | { status: 'cancelled' | 'unavailable' };

async function signInWithNativeGoogle(): Promise<NativeGoogleResult> {
  try {
    const { GoogleSignin, isSuccessResponse } = await import('@react-native-google-signin/google-signin');
    GoogleSignin.configure({ iosClientId: googleIosClientId });
    const result = await GoogleSignin.signIn();
    if (!isSuccessResponse(result)) return { status: 'cancelled' };
    return result.data.idToken
      ? { status: 'signed-in', idToken: result.data.idToken }
      : { status: 'unavailable' };
  } catch {
    return { status: 'unavailable' };
  }
}

// Standard Chrome Mobile UA for Android (on iOS/iPadOS we use native WKWebView Safari UA + applicationNameForUserAgent)
const ANDROID_BROWSER_UA =
  'Mozilla/5.0 (Linux; Android 15; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36';
const IOS_SAFARI_APP_NAME = 'Version/18.0 Mobile/15E148 Safari/604.1';

const ALLOWED_IN_APP_HOSTS = [
  'fsda.tech',
  'www.fsda.tech',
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
  'apple.com',
  'icloud.com',
];

interface ParsedHttpUrl {
  protocol: string;
  hostname: string;
  pathname: string;
  search: string;
  hash: string;
}

/**
 * Pure regex URL parser safe for React Native Hermes (where built-in new URL().hostname
 * can throw "URL.hostname is not implemented" without an external polyfill).
 */
function parseHttpUrlSafe(rawUrl: string): ParsedHttpUrl | null {
  if (!rawUrl || typeof rawUrl !== 'string') return null;
  const match = rawUrl.trim().match(/^(https?:)\/\/([^/?#:]+)(?::\d+)?(\/[^?#]*)?(\?[^#]*)?(#.*)?$/i);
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
  if (
    ALLOWED_IN_APP_HOSTS.some((allowed) => host === allowed || host.endsWith(`.${allowed}`))
  ) {
    return true;
  }
  // Keep all regional Google country domains (e.g. accounts.google.de, google.co.uk, google.nl) inside WebView
  return /(^|\.)google\.[a-z]{2,3}(\.[a-z]{2})?$/.test(host);
}

function shouldKeepInWebView(url: string): boolean {
  if (!url) return true;
  if (url.startsWith('about:') || url.startsWith('blob:') || url.startsWith('data:')) {
    return true;
  }
  if (url.startsWith('intent://')) {
    return false;
  }
  const parsed = parseHttpUrlSafe(url);
  if (!parsed) {
    return false;
  }
  return isGoogleOrAuthHost(parsed.hostname);
}

function resolveAcademyDeepLink(incomingUrl: string | null | undefined): string | null {
  if (!incomingUrl) return null;
  const parsed = parseHttpUrlSafe(incomingUrl);
  if (!parsed) return null;
  if (parsed.hostname !== 'fsda.tech' && parsed.hostname !== 'www.fsda.tech') return null;
  return `https://fsda.tech${parsed.pathname}${parsed.search}${parsed.hash}`;
}

/**
 * Pure React Native SafeAreaProvider wrapper that avoids any third-party
 * RNCSafeAreaProvider native view conflicts on iOS and iPadOS.
 */
function SafeAreaProvider({ children }: { children: React.ReactNode }) {
  return <View style={styles.container}>{children}</View>;
}

const IS_DEVICE_POLISH = (() => {
  try {
    const locale = Intl?.DateTimeFormat?.().resolvedOptions?.().locale || '';
    return locale.trim().toLowerCase().startsWith('pl');
  } catch {
    return false;
  }
})();

class AppErrorBoundary extends Component<
  { children: React.ReactNode },
  { hasFatalError: boolean }
> {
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
          <Text style={styles.errorBadge}>FULL STACK ACADEMY</Text>
          <Text style={styles.errorTitle}>
            {IS_DEVICE_POLISH ? 'Odświeżanie widoku aplikacji' : 'Refreshing application view'}
          </Text>
          <TouchableOpacity
            style={styles.retryButton}
            onPress={() => this.setState({ hasFatalError: false })}
          >
            <Text style={styles.retryButtonText}>
              {IS_DEVICE_POLISH ? 'Uruchom ponownie' : 'Restart'}
            </Text>
          </TouchableOpacity>
        </SafeAreaView>
      );
    }
    return this.props.children;
  }
}

const rawBannerMode = process.env.EXPO_PUBLIC_FSDA_BANNER_MODE;
const androidLive = process.env.EXPO_PUBLIC_FSDA_ANDROID_ADS === 'live' && rawBannerMode === 'live';
const bannerMode: 'live' | 'test' | 'off' =
  rawBannerMode === 'off' || (Platform.OS === 'android' && !__DEV__ && !androidLive && rawBannerMode !== 'test')
    ? 'off'
    : rawBannerMode === 'test'
    ? 'test'
    : __DEV__
    ? 'test'
    : 'live';
const isMobileNativePlatform = Platform.OS === 'ios' || Platform.OS === 'android';
const bannerEnabled = isMobileNativePlatform && bannerMode !== 'off';
const DashboardBanner = React.lazy(() => import('./TestBanner'));

function isTrustedAcademyMessageUrl(rawUrl: string | undefined): boolean {
  if (!rawUrl) return true;
  const parsed = parseHttpUrlSafe(rawUrl);
  if (!parsed) return false;
  return parsed.hostname === 'fsda.tech' || parsed.hostname === 'www.fsda.tech';
}

function AcademyShell() {
  const webViewRef = useRef<WebView>(null);
  const heartRequest = useRef<string | null>(null);
  const googleRequest = useRef<{ id: string; navigation: number } | null>(null);
  const navigationCount = useRef(0);
  const [currentUri, setCurrentUri] = useState(ACADEMY_URL);
  const [bannerEligible, setBannerEligible] = useState(false);
  const [canGoBack, setCanGoBack] = useState(false);
  const [hasLoadedInitialPage, setHasLoadedInitialPage] = useState(false);
  const [hasError, setHasError] = useState(false);

  // Obsługa Apple Universal Links i Android App Links (np. https://fsda.tech/poradniki/... lub /baza-wiedzy/...)
  useEffect(() => {
    let isMounted = true;

    Linking.getInitialURL()
      .then((initialUrl) => {
        if (!isMounted) return;
        const resolved = resolveAcademyDeepLink(initialUrl);
        if (resolved) {
          setCurrentUri(resolved);
        }
      })
      .catch(() => {});

    const subscription = Linking.addEventListener('url', ({ url }) => {
      const resolved = resolveAcademyDeepLink(url);
      if (resolved) {
        setHasError(false);
        setCurrentUri(resolved);
      }
    });

    return () => {
      isMounted = false;
      subscription.remove();
    };
  }, []);

  // Zabezpieczenie: ekran startowy nigdy nie może zablokować aplikacji na stałe
  useEffect(() => {
    if (hasLoadedInitialPage) return;
    const timeout = setTimeout(() => setHasLoadedInitialPage(true), 8000);
    return () => clearTimeout(timeout);
  }, [hasLoadedInitialPage]);

  // Obsługa fizycznego przycisku "Wstecz" w systemie Android (na iOS działa gest przesunięcia krawędzi)
  useEffect(() => {
    if (Platform.OS !== 'android') return;

    const onBackPress = () => {
      if (canGoBack && webViewRef.current) {
        webViewRef.current.goBack();
        return true;
      }
      return false;
    };

    const subscription = BackHandler.addEventListener('hardwareBackPress', onBackPress);
    return () => subscription.remove();
  }, [canGoBack]);

  const handleRetry = () => {
    setHasError(false);
    setHasLoadedInitialPage(false);
    webViewRef.current?.reload();
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#020617" />

      {hasError ? (
        <View style={styles.errorContainer}>
          <Text style={styles.errorBadge}>
            {IS_DEVICE_POLISH ? 'TRYB OFFLINE' : 'OFFLINE MODE'}
          </Text>
          <Text style={styles.errorTitle}>
            {IS_DEVICE_POLISH
              ? 'Brak połączenia z serwerem Akademii'
              : 'Unable to connect to the Academy server'}
          </Text>
          <Text style={styles.errorDesc}>
            {IS_DEVICE_POLISH
              ? 'Sprawdź połączenie z Internetem na swoim urządzeniu i spróbuj ponownie.'
              : 'Check the Internet connection on your device and try again.'}
          </Text>
          <TouchableOpacity style={styles.retryButton} onPress={handleRetry}>
            <Text style={styles.retryButtonText}>
              {IS_DEVICE_POLISH ? 'Spróbuj ponownie' : 'Try again'}
            </Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.webviewWrapper}>
          <WebView
            ref={webViewRef}
            source={{ uri: currentUri }}
            style={styles.webview}
            originWhitelist={['*']}
            javaScriptEnabled={true}
            domStorageEnabled={true}
            thirdPartyCookiesEnabled={true}
            sharedCookiesEnabled={true}
            incognito={false}
            cacheEnabled={true}
            setSupportMultipleWindows={false}
            javaScriptCanOpenWindowsAutomatically={true}
            allowsInlineMediaPlayback={true}
            mediaPlaybackRequiresUserAction={false}
            allowsBackForwardNavigationGestures={true}
            allowsLinkPreview={false}
            bounces={true}
            decelerationRate="normal"
            contentInsetAdjustmentBehavior="automatic"
            pullToRefreshEnabled={true}
            applicationNameForUserAgent={IOS_SAFARI_APP_NAME}
            userAgent={Platform.OS === 'android' ? ANDROID_BROWSER_UA : undefined}
            injectedJavaScriptBeforeContentLoaded={`window.__FSDA_MOBILE_APP__ = true; window.__FSDA_NATIVE_GOOGLE__ = ${canSignInWithNativeGoogle}; window.__FSDA_HEART_AD__ = ${bannerEnabled}; window.__FSDA_NATIVE_ADS__ = ${bannerEnabled}; true;`}
            onLoadStart={() => {
              heartRequest.current = null;
              navigationCount.current += 1;
            }}
            onMessage={({ nativeEvent }) => {
              if (canSignInWithNativeGoogle) {
                const request = /^fsda:google:sign-in:([0-9a-f]{32})$/.exec(nativeEvent.data);
                const trustedSource = /^https:\/\/fsda\.tech(?:\/|$)/.test(nativeEvent.url || '');
                if (request && trustedSource && !googleRequest.current) {
                  const call = { id: request[1], navigation: navigationCount.current };
                  googleRequest.current = call;
                  void signInWithNativeGoogle().then(result => {
                    googleRequest.current = null;
                    if (call.navigation !== navigationCount.current) return;
                    const detail = JSON.stringify({ id: call.id, ...result });
                    webViewRef.current?.injectJavaScript(
                      `if (location.origin === 'https://fsda.tech') { window.dispatchEvent(new CustomEvent('fsda:google:result', { detail: ${detail} })); } true;`
                    );
                  });
                  return;
                }
              }
              if (bannerEnabled && isTrustedAcademyMessageUrl(nativeEvent.url)) {
                if (nativeEvent.data === 'fsda:heart:cancel') { heartRequest.current = null; return; }
                if (nativeEvent.data === 'fsda:interstitial:lesson-complete') {
                  import('./TestBanner')
                    .then(({ playLessonInterstitialAd }) => playLessonInterstitialAd(bannerMode === 'live'))
                    .catch(() => {});
                  return;
                }
                const request = /^fsda:heart:([0-9a-f-]{36})$/.exec(nativeEvent.data);
                if (request && !heartRequest.current) {
                  const token = request[1];
                  heartRequest.current = token;
                  import('./TestBanner')
                    .then(({ playHeartAd }) => playHeartAd(token, bannerMode === 'live', () => heartRequest.current === token))
                    .catch(() => 'unavailable')
                    .then(status => {
                      if (heartRequest.current !== token) return;
                      heartRequest.current = null;
                      webViewRef.current?.injectJavaScript(
                        `window.dispatchEvent(new CustomEvent('fsda:heart:result',{detail:${JSON.stringify({ token, status })}}));true;`
                      );
                    });
                  return;
                }
                if (nativeEvent.data === 'fsda:dashboard-banner:show') {
                  setBannerEligible(true);
                  return;
                }
                if (nativeEvent.data === 'fsda:dashboard-banner:hide') {
                  setBannerEligible(false);
                  return;
                }
              }
            }}
            onShouldStartLoadWithRequest={(request) => {
              try {
                if (!request || !request.url) return true;
                // Prevent Android intent:// handoff from splitting Google OAuth into external Chrome
                if (request.url.startsWith('intent://')) {
                  return false;
                }
                if (shouldKeepInWebView(request.url)) {
                  return true;
                }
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
                      `window.location.replace(${JSON.stringify(ACADEMY_URL)}); true;`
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
              setBannerEligible(false);
              setHasLoadedInitialPage(true);
              webViewRef.current?.reload();
            }}
            onError={() => {
              setBannerEligible(false);
              setHasLoadedInitialPage(true);
              setHasError(true);
            }}
          />

          {bannerEnabled && bannerEligible && hasLoadedInitialPage && (
            <React.Suspense fallback={null}><DashboardBanner live={bannerMode === 'live'} /></React.Suspense>
          )}
          {!hasLoadedInitialPage && (
            <View style={styles.loadingOverlay} pointerEvents="none">
              <ActivityIndicator size="large" color="#6366f1" />
              <Text style={styles.loadingText}>
                {IS_DEVICE_POLISH
                  ? 'Uruchamianie Full Stack Academy...'
                  : 'Starting Full Stack Academy...'}
              </Text>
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
  container: {
    flex: 1,
    backgroundColor: '#020617',
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight ?? 0 : 0,
  },
  webviewWrapper: {
    flex: 1,
    backgroundColor: '#020617',
  },
  webview: {
    flex: 1,
    backgroundColor: '#020617',
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#020617',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  loadingText: {
    marginTop: 14,
    color: '#cbd5e1',
    fontSize: 13,
    fontWeight: '600',
  },
  errorContainer: {
    flex: 1,
    backgroundColor: '#020617',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 28,
  },
  errorBadge: {
    color: '#38bdf8',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.2,
    marginBottom: 8,
  },
  errorTitle: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 10,
  },
  errorDesc: {
    color: '#94a3b8',
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 24,
  },
  retryButton: {
    backgroundColor: '#4f46e5',
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 14,
  },
  retryButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '700',
  },
});
