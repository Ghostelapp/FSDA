# Full Stack Academy 3.2.5 (18)

Projekt Expo dla iOS i Androida ma identyfikator `com.fullstackacademy.app`. Buduj z katalogu expo-mobile-app. Do EAS używaj konta i projektu powiązanych z poprzednim wydaniem. Jeśli brakuje połączenia, wybierz istniejący projekt przez `npx eas-cli init --id ID_PROJEKTU`.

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
