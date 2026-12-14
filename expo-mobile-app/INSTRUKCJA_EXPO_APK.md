# Full Stack Academy 3.2.5 (18)

Projekt Expo dla iOS i Androida ma identyfikator `com.fullstackacademy.app`. Buduj z katalogu expo-mobile-app. Do EAS używaj konta i projektu powiązanych z poprzednim wydaniem. Przed budową sprawdź, czy `project:info` wskazuje `@coda666/fullstack-academy` i identyfikator z app.json.

## Przygotowanie

```bash
npm install
npx eas-cli login
npx eas-cli project:info
```

## Wersja sklepowa

```bash
npx eas-cli build --platform all --profile production
```

Powstaną dwa osobne zadania EAS dla IPA i AAB. Publikacja wymaga oddzielnej wysyłki do sklepów. Przed wysyłką porównaj numery kompilacji z historią w obu konsolach. Potwierdź zgodność certyfikatu przesyłania z Google Play. Nie importuj kluczy z archiwów pobranych z publicznych stron. Jeżeli dawny klucz był udostępniony publicznie, najpierw przeprowadź jego wymianę w Play Console i EAS.

## APK do testów

```bash
npx eas-cli build --platform android --profile preview
```

Sprawdź otwarcie kursu, logowanie, zadanie Debug Lab, zachowanie XP po ponownym uruchomieniu oraz brak reklam w Junior. W Androidzie produkcyjne reklamy pozostają wyłączone do czasu konfiguracji własnego identyfikatora aplikacji, jednostek reklamowych oraz weryfikacji serwerowej. Na iOS testuj reklamy za pomocą profilu admob-test.

## Reklamy na Androidzie

Domyślnie wersja produkcyjna Androida działa bez reklam. Do testów użyj profilu admob-test.
Przed włączeniem reklam dodaj identyfikator jednostki z nagrodą do ADMOB_ALLOWED_REWARDED_UNITS w Firebase Functions i wdroż verifyAdmobHeart. Skonfiguruj weryfikację SSV tej jednostki w AdMob. Sprawdź nagrodę na koncie testowym i brak reklam w Junior.
W środowisku production projektu EAS ustaw publiczne zmienne dostępne podczas generowania konfiguracji i kompilacji.

- EXPO_PUBLIC_ADMOB_ANDROID_APP_ID — identyfikator aplikacji Android z tyldą
- EXPO_PUBLIC_ADMOB_ANDROID_BANNER_ID — jednostka banera Android
- EXPO_PUBLIC_ADMOB_ANDROID_REWARDED_ID — jednostka z nagrodą Android
- EXPO_PUBLIC_FSDA_ANDROID_ADS — ustaw live dopiero po skonfigurowaniu powyższych wartości

Po zmianie identyfikatora aplikacji zbuduj ponownie AAB. Żadna z tych zmiennych nie służy do przechowywania kluczy prywatnych.
