interface NativeGoogleWindow extends Window {
  __FSDA_MOBILE_APP__?: boolean;
  __FSDA_NATIVE_GOOGLE__?: boolean;
  ReactNativeWebView?: { postMessage(message: string): void };
}

export function googleSignInMode(
  embedded: boolean, userAgent: string, platform: string, touchPoints: number, nativeAvailable: boolean
): 'web' | 'native' | 'safari' {
  const appleMobile = /iPhone|iPad|iPod/i.test(userAgent)
    || (platform === 'MacIntel' && touchPoints > 1);
  if (!embedded || !appleMobile) return 'web';
  return nativeAvailable ? 'native' : 'safari';
}

export function getIOSGoogleSignInMode() {
  if (typeof window === 'undefined') return 'web';
  const mobile = window as NativeGoogleWindow;
  return googleSignInMode(
    mobile.__FSDA_MOBILE_APP__ === true || Boolean(mobile.ReactNativeWebView),
    navigator.userAgent,
    navigator.platform,
    navigator.maxTouchPoints,
    mobile.__FSDA_NATIVE_GOOGLE__ === true && Boolean(mobile.ReactNativeWebView)
  );
}

export function requestNativeGoogleIdToken(mobile = window as NativeGoogleWindow): Promise<string> {
  const bridge = mobile.ReactNativeWebView;
  if (!bridge || mobile.__FSDA_NATIVE_GOOGLE__ !== true) {
    return Promise.reject({ code: 'auth/fsda-open-safari' });
  }

  return new Promise((resolve, reject) => {
    const requestBytes = mobile.crypto.getRandomValues(new Uint8Array(16));
    const id = Array.from(requestBytes, byte => byte.toString(16).padStart(2, '0')).join('');
    const cleanup = () => {
      mobile.clearTimeout(timeout);
      mobile.removeEventListener('fsda:google:result', receive);
    };
    const receive = (event: Event) => {
      const result = (event as CustomEvent<{
        id?: string;
        status?: 'signed-in' | 'cancelled' | 'unavailable';
        idToken?: unknown;
      }>).detail;
      if (result?.id !== id) return;
      cleanup();
      if (result.status === 'signed-in' && typeof result.idToken === 'string' && result.idToken) {
        resolve(result.idToken);
      } else {
        reject({ code: result.status === 'cancelled' ? 'auth/cancelled-popup-request' : 'auth/fsda-open-safari' });
      }
    };
    const timeout = mobile.setTimeout(() => {
      cleanup();
      reject({ code: 'auth/fsda-open-safari' });
    }, 180_000);

    mobile.addEventListener('fsda:google:result', receive);
    try {
      bridge.postMessage(`fsda:google:sign-in:${id}`);
    } catch {
      cleanup();
      reject({ code: 'auth/fsda-open-safari' });
    }
  });
}
