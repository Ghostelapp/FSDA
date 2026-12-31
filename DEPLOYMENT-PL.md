# Wdrożenia FSDA poza GitHub Actions

Vercel nadal publikuje stronę z main. Samo scalenie konfiguracji nie łączy kont. Zacznij od ochrony gałęzi main i przeglądu zmian w konfiguracji CI. Dostęp do modyfikacji tych plików pozwala uruchamiać kod z uprawnieniami wdrożeniowymi. Sprawdź limity, rozliczenia i alerty kosztów u obu dostawców.

## Firebase Functions

1. W [Cloud Build](https://console.cloud.google.com/cloud-build/repositories/2nd-gen?project=fsda-1d673) włącz API i połącz GitHub z repozytorium Ghostelapp/FSDA w drugiej generacji. Skopiuj pełną nazwę zasobu repozytorium z identyfikatorem projektu.
2. Użyj istniejącego konta fsda-deploy@fsda-1d673.iam.gserviceaccount.com. Sprawdź uprawnienia do wdrażania Functions, użycia konta wykonawczego i zapisu logów (roles/logging.logWriter). Operator tworzący wyzwalacz potrzebuje uprawnień do zarządzania wyzwalaczami i iam.serviceAccounts.actAs dla fsda-deploy. Nie eksportuj klucza JSON. Ogranicz dostęp do ręcznego uruchamiania wyzwalacza.
3. Po scaleniu w aktualnym katalogu repozytorium w Cloud Shell podstaw region oraz nazwy połączenia i repozytorium. Pierwsze polecenie skryptu tworzy wyzwalacz w trybie testowym. Drugie polecenie gcloud uruchamia testy bez publikacji.

```bash
REGION=europe-west1
REPO="projects/fsda-1d673/locations/$REGION/connections/NAZWA_POLACZENIA/repositories/NAZWA_REPO"
scripts/create-cloud-trigger.sh "$REPO" verify
gcloud builds triggers run fsda-functions-main --branch=main --region="$REGION" --project=fsda-1d673
```

4. Sprawdź [historię](https://console.cloud.google.com/cloud-build/builds?project=fsda-1d673). Oczekiwany wynik to SUCCESS i komunikat „Verification only”. Ten test nie sprawdza uprawnień do publikacji.
5. Przed aktywacją wyłącz automatyczne uruchamianie starego zadania FSDA Firebase Functions w GitHub Actions. W tej samej sesji wykonaj `scripts/create-cloud-trigger.sh "$REPO" activate`. Kolejna pasująca zmiana na main uruchomi testy i wdroży dziewięć funkcji wskazanych w cloudbuild.yaml. Filtr uwzględnia też współdzielone pliki src/data, src/types i src/utils. Przed pierwszym wdrożeniem sprawdź różnice względem działającego backendu.
6. Aby zatrzymać kolejne wdrożenia, wyłącz wyzwalacz w Cloud Build lub zmień _DEPLOY na false. Wyłączenie nie cofa wydania. W razie regresji przywróć sprawdzony kod przez PR i opublikuj ponownie.

## Android

1. Dodaj Ghostelapp/FSDA w [Codemagic](https://codemagic.io/apps) w trybie codemagic.yaml. Ogranicz dostęp do sekretów i uruchomień do zaufanych osób i gałęzi. Nie uruchamiaj wersji z niezaufanych PR z kluczami.
2. W Team settings → Code signing identities dodaj dotychczasowy klucz przesyłania Google Play jako fsda_upload wraz z aliasem i hasłami. Porównaj odcisk certyfikatu z Play Console. W grupie fsda_play dodaj zaszyfrowaną zmienną GCLOUD_SERVICE_ACCOUNT_CREDENTIALS zawierającą JSON konta Google Play z dostępem do odczytu wersji oraz publikacji testowych tylko dla tej aplikacji. Nie używaj konta Firebase. Sekretów z GitHub Actions nie można pobrać w postaci jawnej.
3. Wyłącz stary workflow Google Play przed włączeniem webhooka Codemagic. Push do main obejmujący android/** tworzy podpisane AAB i APK. Numer kompilacji to najwyższy znaleziony w Play plus jeden. Brak wyniku zatrzymuje publikację. Uruchamiaj jedno wydanie naraz.
4. Pierwsze uruchomienie android-internal z main publikuje AAB w testach wewnętrznych. APK jest w archiwum fsda-apk.zip. Sprawdź numer wersji i instalację w Play Console. Aby wstrzymać kolejne wydania, wyłącz webhook. Promocja do produkcji pozostaje ręczna.

## iOS

Workflow ios-manual uruchamiaj ręcznie z main na macOS. W Codemagic dodaj certyfikat Apple Distribution z kluczem prywatnym i profil App Store dla com.fullstackacademy.app. Dla logowania Google ustaw EXPO_PUBLIC_FSDA_GOOGLE_IOS_CLIENT_ID w środowisku aplikacji. Przed wysyłką zwiększ ios.buildNumber w expo-mobile-app/app.json. Wynikiem jest podpisany plik IPA do ręcznej wysyłki przez Transporter. Nie ma automatycznej publikacji w App Store.
