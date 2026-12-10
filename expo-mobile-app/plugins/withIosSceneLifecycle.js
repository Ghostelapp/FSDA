const fs = require('node:fs');
const path = require('node:path');
const { withAppDelegate, withInfoPlist } = require('expo/config-plugins');

const SCENE_DELEGATE = '$(PRODUCT_MODULE_NAME).SceneDelegate';
const APPLICATION_ROLE = 'UIWindowSceneSessionRoleApplication';
const MARKER = '// FSDA iOS scene lifecycle';

function withIosSceneLifecycle(config) {
  config = withInfoPlist(config, mod => {
    const manifest = mod.modResults.UIApplicationSceneManifest ?? {};
    const configurations = manifest.UISceneConfigurations ?? {};
    const applicationScenes = configurations[APPLICATION_ROLE] ?? [];
    if (applicationScenes.some(scene => scene.UISceneDelegateClassName !== SCENE_DELEGATE)) {
      throw new Error('Review the existing iOS scene configuration before applying the FSDA SDK 54 plugin.');
    }

    mod.modResults.UIApplicationSceneManifest = {
      ...manifest,
      UIApplicationSupportsMultipleScenes: false,
      UISceneConfigurations: {
        ...configurations,
        [APPLICATION_ROLE]: applicationScenes.length ? applicationScenes : [{
          UISceneConfigurationName: 'Default Configuration',
          UISceneDelegateClassName: SCENE_DELEGATE,
        }],
      },
    };
    return mod;
  });

  return withAppDelegate(config, mod => {
    if (mod.modResults.language !== 'swift') {
      throw new Error('The FSDA iOS scene plugin requires the Expo SDK 54 Swift AppDelegate.');
    }
    const source = mod.modResults.contents;
    if (source.includes(MARKER)) return mod;

    const windowProperty = '  var window: UIWindow?';
    const legacyStartup = [
      '#if os(iOS) || os(tvOS)',
      '    window = UIWindow(frame: UIScreen.main.bounds)',
      '    factory.startReactNative(',
      '      withModuleName: "main",',
      '      in: window,',
      '      launchOptions: launchOptions)',
      '#endif',
    ].join('\n');
    if (!source.includes(windowProperty) || !source.includes(legacyStartup)) {
      throw new Error('The generated AppDelegate changed. Review the iOS scene plugin against the installed Expo template.');
    }

    const sceneDelegate = fs.readFileSync(path.join(__dirname, 'SceneDelegate.swift'), 'utf8').trimEnd();
    // Keep SceneDelegate in the generated AppDelegate compilation unit and preserve var window: UIWindow? for AdMob / RCTPresentedViewController.
    mod.modResults.contents = [
      'import UIKit',
      source.replace(
        windowProperty,
        '  var window: UIWindow?\n  fileprivate var reactNativeLaunchOptions: [UIApplication.LaunchOptionsKey: Any]?'
      )
        .replace(legacyStartup, '    reactNativeLaunchOptions = launchOptions')
        .trimEnd(),
      '',
      MARKER,
      sceneDelegate,
      '',
    ].join('\n');
    return mod;
  });
}

module.exports = withIosSceneLifecycle;
