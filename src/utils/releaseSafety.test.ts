import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { checkPublicFiles } from '../../scripts/releaseGuard';
import { writeIosPack } from '../../scripts/build-ios-pack';
import { isValidZipBuffer } from './zipBuilder';

test('web release rejects signing files and permits the public certificate', t => {
  checkPublicFiles('public');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'fsda-public-'));
  t.after(() => fs.rmSync(dir, {recursive: true, force: true}));
  fs.writeFileSync(path.join(dir, 'upload_certificate.pem'), '-----BEGIN CERTIFICATE-----');
  checkPublicFiles(dir);
  for (const name of ['app.jks', 'android.keystore', 'credentials.json', '.env.local',
    'fullstack-academy-google-play-pack.zip', 'private.pem', 'account.json']) {
    const file = path.join(dir, name);
    fs.writeFileSync(file, '-----BEGIN PRIVATE KEY-----');
    assert.throws(() => checkPublicFiles(dir), /Blocked/);
    fs.unlinkSync(file);
  }
});

test('both generated archives include current Expo source and signing exclusions', t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'fsda-packs-'));
  t.after(() => fs.rmSync(dir, {recursive:true, force:true}));
  writeIosPack(path.join(dir, 'ios.zip'));
  for (const file of ['ios.zip', 'fullstack-academy-expo-apk.zip']) {
    const zip = fs.readFileSync(path.join(dir, file));
    assert.ok(isValidZipBuffer(zip));
    for (const name of ['app.config.js','app.json','App.tsx','TestBanner.tsx','.easignore','package.json']) {
      assert.ok(zip.includes(fs.readFileSync('expo-mobile-app/' + name)), name);
    }
    assert.ok(!zip.includes('android.keystore'));
    assert.ok(!zip.includes('-----BEGIN PRIVATE KEY-----'));
  }
});

test('Android ads are opt-in and reject invalid or shared unit IDs', t => {
  const configure = createRequire(import.meta.url)('../../expo-mobile-app/app.config.js');
  const config = JSON.parse(fs.readFileSync('expo-mobile-app/app.json', 'utf8')).expo;
  const env = (key: string, value: string) => {
    const old = process.env[key];
    t.after(() => { if (old === undefined) delete process.env[key]; else process.env[key] = old; });
    process.env[key] = value;
  };
  env('EAS_BUILD_PLATFORM','android');
  env('EXPO_PUBLIC_FSDA_BANNER_MODE','live');
  env('EXPO_PUBLIC_FSDA_ANDROID_ADS','off');
  assert.equal(configure({config}), config);
  env('EXPO_PUBLIC_FSDA_ANDROID_ADS','live');
  const prefix = 'ca-app-pub-4030062340198648';
  env('EXPO_PUBLIC_ADMOB_ANDROID_APP_ID', prefix+'~1234567890');
  env('EXPO_PUBLIC_ADMOB_ANDROID_BANNER_ID', prefix+'/1234567890');
  env('EXPO_PUBLIC_ADMOB_ANDROID_REWARDED_ID', prefix+'/1234567890');
  assert.throws(() => configure({config}), /distinct/);
  process.env.EXPO_PUBLIC_ADMOB_ANDROID_REWARDED_ID = prefix+'/8368814603';
  assert.throws(() => configure({config}), /distinct/);
  process.env.EXPO_PUBLIC_ADMOB_ANDROID_REWARDED_ID = prefix+'/1234567891';
  const plugin = configure({config}).plugins.find((p: unknown[]) => p[0] === 'react-native-google-mobile-ads');
  assert.equal(plugin[1].androidAppId, prefix+'~1234567890');
  env('EAS_BUILD_PLATFORM','ios');
  assert.equal(configure({config}),config);
});
