import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { buildZipArchive, isValidZipBuffer, type ZipEntryInput } from '../src/utils/zipBuilder';

const root = path.resolve(import.meta.dirname, '..');
const archiveName = 'fullstack-academy-ios-app-pack.zip';

function filesIn(directory: string, extensions: string[]) {
  return fs.readdirSync(path.join(root, directory), { withFileTypes: true })
    .filter(entry => entry.isFile() && extensions.includes(path.extname(entry.name)))
    .map(entry => directory + '/' + entry.name)
    .sort();
}

export function writeIosPack(destination = 'public/' + archiveName) {
  const project = 'expo-mobile-app/';
  const { expo } = JSON.parse(fs.readFileSync(path.join(root, project, 'app.json'), 'utf8'));
  const { version, ios, android } = expo;
  const pkg = JSON.parse(fs.readFileSync(path.join(root, project, 'package.json'), 'utf8'));
  const listing = JSON.parse(fs.readFileSync(path.join(root, 'public/app-store/karta-app-store.json'), 'utf8'));
  if (version !== pkg.version || version !== listing.version || ios.buildNumber !== listing.buildNumber ||
      ios.bundleIdentifier !== listing.bundleId || android.package !== ios.bundleIdentifier) {
    throw new Error('Mobile release metadata mismatch');
  }
  const instructions = `Full Stack Academy ${version} (build ${ios.buildNumber})
Bundle ID ${ios.bundleIdentifier}

W katalogu expo-mobile-app uruchom:
  npm install
  npx eas-cli login
  EXPO_NO_CAPABILITY_SYNC=1 npx eas-cli build -p ios --profile production
  npx eas-cli submit -p ios --profile production

Zainstaluj build z TestFlight po usunięciu poprzedniej wersji testowej.
Na iPadzie sprawdź start z ikony oraz otwarcie linku fsda.tech przy
zamkniętej i uruchomionej aplikacji. Sprawdź również start na iPhonie.
Po poprawnym teście wybierz ten build do recenzji w App Store Connect.

Aby budować lokalnie na macOS, uruchom w expo-mobile-app:
  npx expo prebuild --platform ios --clean
Otwórz wygenerowany ios/*.xcworkspace w Xcode i użyj Product > Archive.

Szczegóły znajdują się w IOS_APP_STORE_GUIDE.md.
`;
  const paths = [
    ...['App.tsx', 'TestBanner.tsx', 'index.js', 'metro.config.js', 'app.json', 'app.config.js', 'eas.json', 'package.json',
      'tsconfig.json', '.gitignore', '.easignore', 'INSTRUKCJA_EXPO_APK.md'].map(name => project + name),
    ...filesIn(project + 'assets', ['.png']),
    ...filesIn(project + 'plugins', ['.js', '.swift']),
    ...filesIn('public/app-store', ['.png', '.json']),
    ...filesIn('public/app-store/en', ['.png', '.json', '.txt']),
    'IOS_APP_STORE_GUIDE.md',
    'public/.well-known/apple-app-site-association',
    'public/privacy-policy.html',
    'public/privacy-policy-en.html',
    'public/support-en.html',
    'public/apple-touch-icon.png',
    '.github/workflows/ios-app-store-publish.yml',
  ];
  const entries: ZipEntryInput[] = [
    { path: 'INSTRUKCJA_IOS_SZYBKI_START.txt', data: instructions },
    { path: 'expo-mobile-app/.env', data: 'EXPO_NO_CAPABILITY_SYNC=1\nEXPO_PUBLIC_FSDA_BANNER_MODE=live\n' },
    ...paths.map(relative => ({ path: relative, data: fs.readFileSync(path.join(root, relative)) })),
  ];
  const archive = buildZipArchive(entries);
  if (!isValidZipBuffer(archive)) throw new Error('Generated iOS package is not a valid ZIP.');

  const output = path.resolve(root, destination);
  fs.mkdirSync(path.dirname(output), { recursive: true });
  fs.writeFileSync(output, archive);
  const expoOnly = entries.filter(entry => entry.path.startsWith(project) && !entry.path.endsWith('/.env'));
  fs.writeFileSync(path.join(path.dirname(output), 'fullstack-academy-expo-apk.zip'), buildZipArchive(expoOnly));
  console.log(`Built iOS package ${version} (${ios.buildNumber}): ${output}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  writeIosPack(process.argv[2]);
}
