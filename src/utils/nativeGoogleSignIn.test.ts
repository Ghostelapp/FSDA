import test from 'node:test';
import assert from 'node:assert/strict';
import { classifyGoogleAuthError } from './authValidation';
import { googleSignInMode, requestNativeGoogleIdToken } from './nativeGoogleSignIn';

test('installed iOS uses native Google auth or Safari guidance while web keeps its normal flow', () => {
  assert.equal(googleSignInMode(true, 'iPhone', 'iPhone', 5, true), 'native');
  assert.equal(googleSignInMode(true, 'iPhone', 'iPhone', 5, false), 'safari');
  assert.equal(googleSignInMode(true, 'Macintosh', 'MacIntel', 5, false), 'safari');
  assert.equal(googleSignInMode(false, 'iPhone', 'iPhone', 5, false), 'web');
  assert.equal(googleSignInMode(true, 'Android', 'Linux', 5, false), 'web');
  const fallback = classifyGoogleAuthError({ code: 'auth/fsda-open-safari' }, 'fsda.tech', 'pl');
  assert.match(fallback.userMessage, /Safari.*tym samym koncie/);
  assert.equal(fallback.recommendEmailAuth, false);
});

function bridgeFixture() {
  const events = new EventTarget();
  let sent = '';
  const session = Object.assign(events, {
    __FSDA_NATIVE_GOOGLE__: true,
    crypto: globalThis.crypto,
    setTimeout,
    clearTimeout,
    ReactNativeWebView: {
      postMessage(message: string) { sent = message; },
    },
  });
  return {
    result: requestNativeGoogleIdToken(session as unknown as Window),
    receive(id: string, status: string, idToken?: string) {
      events.dispatchEvent(new CustomEvent('fsda:google:result', { detail: { id, status, idToken } }));
    },
    get id() { return sent.slice('fsda:google:sign-in:'.length); },
  };
}

test('native Google accepts the result for this request only', async () => {
  const bridge = bridgeFixture();
  assert.match(bridge.id, /^[0-9a-f]{32}$/);
  bridge.receive('unrelated-request', 'signed-in', 'other');
  bridge.receive(bridge.id, 'signed-in', 'test-credential');
  assert.equal(await bridge.result, 'test-credential');
});

test('native Google cancellation and unavailable SDK end the pending request', async () => {
  const cancelled = bridgeFixture();
  cancelled.receive(cancelled.id, 'cancelled');
  await assert.rejects(cancelled.result, { code: 'auth/cancelled-popup-request' });

  const unavailable = bridgeFixture();
  unavailable.receive(unavailable.id, 'unavailable');
  await assert.rejects(unavailable.result, { code: 'auth/fsda-open-safari' });
});
