# Kolorowanki — odpowiedzi do Google Play Console (krok po kroku)

Pakiet: `com.tobob.kolorowanki` · wersja w app.json: 1.0.7 · aplikacja do kolorowania dla dzieci 2–5 lat · 17 języków w aplikacji, 21 wersji językowych w Apple (u nas w Play: patrz `listing/`).
Kolejność jak w Konsoli (Utwórz aplikację → Dashboard „Skonfiguruj aplikację” → Obecność w sklepie). Gdzie brzmienie pytań może się różnić, odpowiadaj według sensu. `<...>` = wpisz własne dane (w plikach nie ma danych osobowych).

## 0. Utwórz aplikację

| Pole | Odpowiedź |
|---|---|
| Nazwa aplikacji | `Kolorowanki – dla maluchów` (pl-PL, 26/30 znaków; w en-US: `Kolorowanki – Calm Coloring`) |
| Domyślny język | **polski – pl-PL** (Apple: polski jako główny; nazwa „Kolorowanki” jest polska) |
| Aplikacja czy gra | **Aplikacja** (to kolorowanka/zabawka twórcza bez poziomów, punktów i wyników — nie gra) |
| Bezpłatna czy płatna | **Bezpłatna** (zmiana na płatną później niemożliwa; ewentualne płatne dodatki w przyszłości = zakupy w aplikacji za bramką rodzica) |
| Deklaracje | zasady programu dla deweloperów + przepisy eksportowe USA: zaznacz |

## 1. Dostęp do aplikacji

**„Wszystkie funkcje są dostępne bez specjalnego dostępu”** (brak konta/logowania). Dla recenzenta wklej (po angielsku) w instrukcjach/notatkach:

```
No login or account exists. All features are available right away (a short tutorial opens on first launch).
Restricted area: the "For grown-ups" screen and the share function are behind a parental gate.
How to pass the gate: on the home screen tap the "For grown-ups" button, then press and HOLD the button
"Hold for 3 seconds" for 3 seconds (a bar fills; keep your finger down until it is full, then lift the finger).
A question appears: "What is <number> times <number>?" (numbers as words, e.g. "What is six times eight?")
with four large answer buttons. Tap the correct product (e.g. 48). A wrong answer quietly closes the gate;
open it again - the question is new each time. Gate text follows the device language.
"Save picture" (finished coloring page) saves a PNG to the device gallery; it needs no gate. Sharing the
picture (system share sheet) is behind the same parental gate.
```

## 2. Reklamy

**Nie, moja aplikacja nie zawiera reklam.** Na Androidzie ukryty jest nawet link do Pasujek (to link do App Store, więc `src/components/feedback.tsx` pokazuje go tylko na iOS); pozostałe linki (ocena w Google Play, formularz pastelki.club, YouTube, pastelki.club) są w strefie dorosłych za bramką.

## 3. Ocena treści (IARC)

E-mail do certyfikatu: `<twój e-mail kontaktowy>`.

| Pytanie | Odpowiedź |
|---|---|
| Kategoria | **„Referencyjna, informacyjna lub edukacyjna”** (jeśli jest tylko „wszystkie inne typy aplikacji” — wybierz to; wynik ten sam) |
| Przemoc (też kreskówkowa), krew | **Nie** |
| Strach / horror / treści niepokojące | **Nie** |
| Seksualność, nagość | **Nie** |
| Wulgaryzmy, grubiański humor | **Nie** |
| Substancje kontrolowane | **Nie** |
| Hazard, symulowany hazard, loot boxy | **Nie** |
| Użytkownicy komunikują się / wymieniają treści | **Nie** (brak czatu, kont, galerii społecznej; rysunek można tylko zapisać lokalnie albo wysłać przez systemowe „Udostępnij” za bramką rodzica) |
| Treści generowane przez użytkowników widoczne dla innych | **Nie** |
| Udostępnianie lokalizacji / danych osobowych | **Nie** |
| Zakupy cyfrowe | **Nie** |
| Nieograniczony dostęp do internetu / przeglądarka | **Nie** (brak przeglądarki/WebView w aplikacji; linki otwierają przeglądarkę systemową po bramce) |
| Reklamy / konkursy / produkty z ograniczeniem wieku | **Nie** |

Spodziewany wynik: PEGI 3 / ESRB Everyone / USK 0 (ocenia IARC).

## 4. Grupa docelowa i treść

| Krok | Odpowiedź |
|---|---|
| Grupy wiekowe | **TYLKO „5 lat i mniej”** |
| Czy aplikacja przyciąga dzieci | **Tak** |
| Reklamy | brak → nie dotyczy certyfikowanych SDK Families |
| Polityka Families | zaakceptuj / potwierdź zgodność (§4a) |
| Teacher Approved | opcjonalnie włącz; w opisie nie wspominaj o odznace przed przyznaniem |

Dlaczego tylko 5 i mniej: opisy obu aplikacji mówią „od 2 do 5 lat”, treść (jedno stuknięcie, zero czytania) jest dla maluchów; Google porównuje deklarację z treścią i listingiem. Marka mówi „2–6”, ale w opisach stoi 2–5, więc trzymamy się 5 i mniej. Starsze grupy można dodać później.

### 4a. Zgodność z Families
- Brak reklam, brak SDK analitycznych/reklamowych/crash, brak konta.
- Brak AD_ID (blokowane), brak lokalizacji, kamery, mikrofonu (zablokowane w `blockedPermissions`).
- Brak odczytu galerii: zablokowane READ_MEDIA_IMAGES/VIDEO/AUDIO, READ_MEDIA_VISUAL_USER_SELECTED, READ/WRITE_EXTERNAL_STORAGE, ACCESS_MEDIA_LOCATION. Aplikacja tylko dodaje obrazek do galerii (expo-media-library `Asset.create`) i nigdy jej nie czyta.
- Udostępnianie (systemowe okno „Udostępnij”) i wszystkie linki wychodzące są za bramką rodzica. Zapis obrazka do galerii działa bez bramki (zostaje na urządzeniu — decyzja Boba 2026-11-19: dziecko może zachować własny rysunek).
- Polityka prywatności w Konsoli i w aplikacji (strefa dorosłych za bramką).

## 5. Bezpieczeństwo danych

| Pytanie | Odpowiedź |
|---|---|
| Czy aplikacja zbiera lub udostępnia wymagane typy danych? | **Nie** |
| Szyfrowanie / usuwanie danych | nie dotyczy |
| Znacznik zgodności z Play Families | zaznacz, jeśli oferowany |
| Polityka prywatności | `https://pastelki.club/en/apps/kolorowanki/privacy` (wersja angielska; jedna na całą aplikację; wersje językowe są pod `/<język>/privacy/`) |

Sprawdzone w kodzie (`src/`):
- Brak `fetch`/XHR/pobierania paczek z sieci: ilustracje z Pastelek są wbudowane w aplikację (potwierdza docs/PRIVACY.md: „nothing is downloaded from there while your child plays”). Nic nie wychodzi z urządzenia poza linkami otwieranymi w przeglądarce przez rodzica po bramce.
- Zapis obrazka: PNG 1500×2000 trafia do cache, potem do galerii (`expo-media-library`, tylko dodawanie) lub do okna udostępniania (`expo-sharing`) — lokalnie, decyzja użytkownika.
- Link formularza opinii dopisuje do adresu: app, wersję, build, platformę (android), język strony oraz opcjonalnie odpowiedź „czy lubisz” (1/0). Otwiera przeglądarka na żądanie dorosłego. Uznajemy za brak „zbierania przez aplikację” (patrz pytanie otwarte w README).
- Postępy/ustawienia: lokalnie (expo-sqlite kv-store).
- Auto Backup Androida do Dysku Google użytkownika to funkcja systemu, nie zbieranie przez dewelopera.

## 6. Identyfikator reklamy

**Nie** — `com.google.android.gms.permission.AD_ID` w `android.blockedPermissions`. Zweryfikuj w scalonym manifeście po pierwszym buildzie.

## 7. Pozostałe deklaracje

| Deklaracja | Odpowiedź |
|---|---|
| Aplikacje rządowe | **Nie** |
| Funkcje finansowe | **Brak** |
| Zdrowie | **Brak** (nie aplikacja zdrowotna) |
| Aplikacje informacyjne | **Nie** |
| COVID-19 | **Nie** (jeśli sekcja jest) |
| Foreground service | brak |
| Uprawnienia do zdjęć i filmów | **nie dotyczy / nie używa** — po buildzie upewnij się w App bundle explorer, że w manifeście nie ma READ_MEDIA_IMAGES ani READ_MEDIA_VIDEO (w app.json `permissions` wymienia READ/WRITE_EXTERNAL_STORAGE i READ_MEDIA_VISUAL_USER_SELECTED, ale `blockedPermissions` je usuwa; blokada wygrywa — do potwierdzenia na realnym manifeście) |
| Polityka prywatności | `https://pastelki.club/en/apps/kolorowanki/privacy` |
| DSA (UE) | zgodnie z kontem (osoba fizyczna) |

## 8. Kategoria i tagi

| Pole | Odpowiedź |
|---|---|
| Aplikacja/gra | Aplikacja |
| Kategoria | **Edukacja** (rekomendacja; alternatywa: Sztuka i projektowanie). Powód: odbiorca to maluchy, dostępne w Edukacji obok Families/Teacher Approved; „Sztuka i projektowanie” kieruje do dorosłych narzędzi do rysowania i słabo pasuje; Apple ma Education/Entertainment. Kategorię można zmienić później. |
| Tagi | do 5 z listy Konsoli: dziecięce/dla maluchów, kolorowanki / rysowanie, edukacja (przedszkole), kreatywne, offline |
| Dane kontaktowe | E-mail `<publiczny e-mail kontaktowy>` (wymagany), strona `https://pastelki.club/en/apps/kolorowanki/support` (pl: `.../pl/`), telefon opcjonalnie |

## 9. Główna wersja sklepowa

Dla każdego z 21 języków (`listing/*.json`): tytuł, krótki opis, pełny opis; „Co nowego” z `release_notes`.
Kolejność: pl-PL (domyślny), potem en-US, en-GB, de-DE, fr-FR, fr-CA, es-ES, es-419, it-IT, pt-BR, pt-PT, nl-NL, uk, cs-CZ, sk, sv-SE, ro, hu-HU, tr-TR, ja-JP, zh-CN.
Grafika: `graphics/icon-512.png`, `graphics/feature-graphic.png` (bez tekstu), zrzuty w `screenshots/` (patrz README).
Uwaga: zapis do galerii zmieniono w opisach na „galeria” (na iOS było „Zdjęcia”). Opis pl zawiera słowo „darmowej” przy bibliotece Pastelek (opis biblioteki, nie aplikacji) — jeśli chcesz uniknąć słowa „free/darmowy” w metadanych Play, usuń to zdanie; nie obiecuje ono, że aplikacja będzie darmowa zawsze.
