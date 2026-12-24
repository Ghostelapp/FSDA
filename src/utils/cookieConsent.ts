export const COOKIE_CONSENT_STORAGE_KEY = 'fsda_cookie_consent_v2';
export const COOKIE_CONSENT_EVENT = 'fsda:cookie-consent';
export type CookieConsentChoice = 'all' | 'essential';

export function readStoredCookieConsent(): CookieConsentChoice | null {
  try {
    const raw = typeof window === 'undefined' ? null : window.localStorage.getItem(COOKIE_CONSENT_STORAGE_KEY);
    return raw === 'all' || raw === 'essential' ? raw : null;
  } catch {
    return null;
  }
}

export function saveCookieConsent(choice: CookieConsentChoice): void {
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(COOKIE_CONSENT_STORAGE_KEY, choice);
      window.dispatchEvent(new Event(COOKIE_CONSENT_EVENT));
    }
  } catch {
    // Storage can be blocked in a browser or embedded web view.
  }
}
