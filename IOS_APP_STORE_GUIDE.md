# Full Stack Academy — Przewodnik Publikacji w Apple App Store (iOS / iPadOS)

Kompletny pakiet konfiguracji iOS dla aplikacji **Full Stack Academy** (`com.fullstackacademy.app`, wersja **`3.2.4`**, `buildNumber: "16"`, domena produkcyjna `https://fsda.tech`).

---

## 1. Co zostało przygotowane w repozytorium (v3.2.4 / Build 16)?

1. **Projekt Expo SDK 54 + React Native WebView (`expo-mobile-app/`)**:
   - `app.json` zawiera:
     - `bundleIdentifier`: `com.fullstackacademy.app`
     - `version`: `"3.2.4"` oraz `buildNumber`: `"16"`
     - `supportsTablet`: `true` (natywne wsparcie dla iPhone oraz iPad)
     - `icon`: `./assets/ios-icon-1024x1024.png` (1024×1024 px, RGB bez kanału alpha — wymagane przez App Store Connect)
     - `associatedDomains`: `["applinks:fsda.tech", "webcredentials:fsda.tech"]`
     - `infoPlist.ITSAppUsesNonExemptEncryption`: `false` oraz `CFBundleLocalizations: ["pl", "en"]`
     - `privacyManifests` (`PrivacyInfo.xcprivacy`): deklaracja `NSPrivacyTracking: false` oraz `NSPrivacyAccessedAPICategoryUserDefaults` (`CA92.1`), wymagana przez Apple od 2024 roku.
   - `plugins/withFmtConstevalFix.js` — poprawka Podfile dla Xcode 16 / Xcode 26 (`FMT_USE_CONSTEVAL=0`).
   - `plugins/withIosSceneLifecycle.js` — generuje manifest sceny i uruchamia React Native przez `SceneDelegate` na iOS i iPadOS.
   - `App.tsx` — natywny kontener `WKWebView` z `SafeAreaView` (pełna zgodność z Dynamic Island, Home Indicator i iPadOS), obsługą Apple Universal Links (`Linking.getInitialURL` + listener), gestów wstecz/dalej (`allowsBackForwardNavigationGestures`), płynnego przewijania (`decelerationRate="normal"`), automatycznego odzyskiwania po zakończeniu procesu WebContent (`onContentProcessDidTerminate`) i ekranu Offline.
2. **Zgodność z wymogami Apple App Review**:
   - **Guideline 5.1.1(v) — Samodzielne usuwanie konta w aplikacji**: zalogowany kursant może trwale usunąć swoje konto (profil Firestore + konto Firebase Auth) w zakładce **Kariera & Backup → Strefa Konta → Usuń moje konto** z dwuetapowym potwierdzeniem.
   - **Otwarty dostęp do treści**: cała Baza Wiedzy (96 lekcji w `/baza-wiedzy`) oraz 13 Poradników Eksperckich (`/poradniki`) działają bez wymuszania logowania.
3. **Apple Universal Links (`public/.well-known/apple-app-site-association`)**:
   - Skonfigurowane trasy: `/baza-wiedzy/*`, `/poradniki`, `/poradniki/*`, `/app/*`, `/o-nas`, `/kontakt` + nagłówek `Content-Type: application/json` w `vercel.json`.
   - Prefiks aplikacji uzupełniono identyfikatorem zespołu z buildu 12. Przy dystrybucji sprawdź zgodność z uprawnieniem `application-identifier` w podpisanej aplikacji.
4. **Zasoby App Store Connect (`public/app-store/`)**:
   - `karta-app-store.json` — opisy, słowa kluczowe (≤100 znaków), podtytuł (≤30 znaków), informacje o wersji `3.2.3` (PL/EN) oraz notatka dla recenzentów Apple (`appReviewNotes`).
   - `app-store-icon-1024x1024.png` — nieprzezroczysta ikona 1024×1024 px RGB.
   - `app-store-header-universal-5244x2950.png` — uniwersalna grafika **Header + Search Results** (`5244×2950` px, 16:9, PNG24 RGB bez alpha).
   - `app-store-header-3840x1646.png` — dedykowana grafika **Header** (`3840×1646` px, 21:9, PNG24 RGB bez alpha).
   - `app-store-search-3840x2560.png` — dedykowana grafika **Search Results** (`3840×2560` px, 3:2, PNG24 RGB bez alpha).
   - **4 zrzuty ekranu iPhone 6.7"** (`1290×2796` px, RGB bez alpha): Start, Mapa Kursu, Lekcja, Poradniki Eksperckie.
   - **3 zrzuty ekranu iPad 13"** (`2048×2732` px, RGB bez alpha — wymagane przez App Store Connect dla `supportsTablet: true`): Start, Poradniki, Lekcja.
   - Gotowa paczka archiwum: `public/fullstack-academy-ios-app-pack.zip`.
5. **Automatyczny workflow GitHub Actions (`.github/workflows/ios-app-store-publish.yml`)**:
   - Weryfikuje `app.json` i ikonę 1024×1024 RGB, uruchamia `tsc --noEmit`, buduje projekt Xcode na `macos-latest` lub zleca podpisany build `.ipa` + wysyłkę do TestFlight przez Expo EAS (`EXPO_TOKEN`).

---

## 2. Sposób 1 (Najszybszy — bez komputera Mac): Expo EAS Cloud Build -> TestFlight / App Store

Expo EAS kompiluje podpisany plik **`.ipa`** na serwerach macOS w chmurze Expo — nie potrzebujesz lokalnego komputera Mac ani Xcode.

> **Wymagania:** aktywne konto **Apple Developer Program** ($99/rok) do wygenerowania podpisanego `.ipa` dla TestFlight / App Store (lub darmowe konto Expo do buildu na symulator iOS).

```bash
# 1. Wejdź do folderu expo-mobile-app (lub wypakuj public/fullstack-academy-ios-app-pack.zip)
cd expo-mobile-app
npm install

# 2. Zaloguj się do konta Expo (https://expo.dev)
npx eas-cli login

# 3a. Opcjonalnie — testowy build na Symulator iOS (bez płatnego Apple Developer):
npx eas-cli build -p ios --profile simulator

# 3b. Wygeneruj podpisany plik .IPA gotowy do TestFlight i App Store Connect:
EXPO_NO_CAPABILITY_SYNC=1 npx eas-cli build -p ios --profile production

# 4. Wyślij zbudowane .IPA bezpośrednio do App Store Connect (TestFlight):
npx eas-cli submit -p ios --profile production
```

Podczas pierwszego uruchomienia `npm run build:ios` narzędzie EAS zapyta o login Apple ID i automatycznie wygeneruje certyfikat dystrybucyjny oraz `Distribution Provisioning Profile`.

---

## 3. Sposób 2 (GitHub Actions z `EXPO_TOKEN` lub lokalnie na macOS + Xcode)

### Przez GitHub Actions (automatycznie w chmurze):
1. Dodaj sekret `EXPO_TOKEN` w ustawieniach repozytorium GitHub (*Settings → Secrets and variables → Actions*).
2. W zakładce **Actions → Build iOS App (Xcode / EAS) & Prepare App Store Release** kliknij **Run workflow** i wybierz `eas-cloud` (lub `eas-cloud-and-submit`).

### Lokalnie na macOS z Xcode 16+:
```bash
cd expo-mobile-app
npm install
npx expo prebuild --platform ios --clean
cd ios && pod install && cd ..
open ios/FullStackAcademy.xcworkspace
# W Xcode: Product -> Archive -> Distribute App -> App Store Connect
```

---

## 4. Lista kontrolna przed wysłaniem do Apple App Review

1. W [App Store Connect](https://appstoreconnect.apple.com) utwórz aplikację z Bundle ID **`com.fullstackacademy.app`**.
2. Wdróż `public/.well-known/apple-app-site-association` na `fsda.tech` i porównaj identyfikator z uprawnieniem `application-identifier` podpisanej aplikacji.
3. Wgraj plik `.ipa` przez `npx eas-cli submit -p ios --profile production` (lub aplikację Apple **Transporter**).
4. W karcie aplikacji uzupełnij teksty i „Co nowego w tej wersji” z `public/app-store/karta-app-store.json` oraz wgraj:
   - Zrzuty iPhone 6.7": `public/app-store/iphone-67-*.png` (4 szt., `1290×2796` px)
   - Zrzuty iPad 13": `public/app-store/ipad-13-*.png` (3 szt., `2048×2732` px)
   - Ikonę `public/app-store/app-store-icon-1024x1024.png`
5. Ustaw **Privacy Policy URL**: `https://fsda.tech/privacy-policy.html` oraz **Support URL**: `https://fsda.tech/kontakt`.
6. **App Review Information → Sign-In Required**: podaj testowy e-mail i hasło konta kursanta oraz wklej notatkę `appReviewNotes` z `karta-app-store.json`.
7. **Uwaga nt. Guideline 4.8 (Sign in with Apple):** aplikacja oferuje logowanie przez e-mail/hasło oraz Google Sign-In. Jeśli Apple App Review w trakcie weryfikacji poprosi o dodanie **Sign in with Apple**, włącz dostawcę *Apple* w Firebase Console (*Authentication → Sign-in method*) i dodaj klucz Services ID dla `fsda.tech`.
