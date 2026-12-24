// Production Android ads require all three Android IDs and an explicit opt-in.
// Keep previews, iOS builds and projects without AdMob credentials usable.
module.exports = ({ config }) => {
  const env = process.env;
  const googleIosClientId = env.EXPO_PUBLIC_FSDA_GOOGLE_IOS_CLIENT_ID;
  if (googleIosClientId) {
    const client = /^([a-z0-9-]+)\.apps\.googleusercontent\.com$/.exec(googleIosClientId);
    if (!client) throw new Error('Provide the Google OAuth iOS client ID for com.fullstackacademy.app.');
    config = {
      ...config,
      plugins: [...config.plugins, [
        '@react-native-google-signin/google-signin',
        { iosUrlScheme: 'com.googleusercontent.apps.' + client[1] },
      ]],
    };
  }
  if (env.EAS_BUILD_PLATFORM === 'ios' || env.EXPO_PUBLIC_FSDA_ANDROID_ADS !== 'live'
      || env.EXPO_PUBLIC_FSDA_BANNER_MODE !== 'live') return config;

  const app = env.EXPO_PUBLIC_ADMOB_ANDROID_APP_ID || '';
  const banner = env.EXPO_PUBLIC_ADMOB_ANDROID_BANNER_ID || '';
  const reward = env.EXPO_PUBLIC_ADMOB_ANDROID_REWARDED_ID || '';
  const publisher = 'ca-app-pub-4030062340198648';
  const unit = new RegExp('^' + publisher + '/[0-9]{10}$');
  const ios = [publisher + '/2357784493', publisher + '/8368814603', publisher + '/8212746403'];
  if (!new RegExp('^' + publisher + '~[0-9]{10}$').test(app) || app === publisher + '~5858578634'
      || !unit.test(banner) || !unit.test(reward) || banner === reward
      || ios.includes(banner) || ios.includes(reward)) {
    throw new Error('FSDA Android AdMob requires a production Android app ID and distinct Android banner and rewarded IDs.');
  }
  const pluginName = 'react-native-google-mobile-ads';
  const plugins = [...config.plugins];
  const index = plugins.findIndex(item => Array.isArray(item) && item[0] === pluginName);
  if (index < 0) throw new Error('Missing Google Mobile Ads plugin');
  plugins[index] = [pluginName, { ...plugins[index][1], androidAppId: app }];
  return { ...config, plugins };
};
