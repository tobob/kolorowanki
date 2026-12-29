# QA Kolorowanki 1.0.14 (2026-12-23)

**Urządzenie:** Galaxy Tab S6 Lite (Android 13). **iPhone: nie testowany** (decyzja Boba: telefonu dziś nie ma).
**Build:** Release lokalnie, commit 34dceed; Android APK arm64 (podpis debug, instalacja na poprzedniej wersji, bez czyszczenia danych),
iOS `generic/platform=iOS`, podpis deweloperski, **nie instalowany i nie uruchamiany** nigdzie (ani symulator).

## Bramki
| Bramka | Wynik |
|---|---|
| tsc, lint, `npm run check` (z `check-playable`: 58/58) | passed |
| `expo install --check` / expo-doctor | **failed**: 15 pakietów za najnowszymi łatkami SDK 58 (nie aktualizowane); doctor zgłasza też CocoaPods |
| Build Android | passed po `-Dorg.gradle.jvmargs="-Xmx4g -XX:MaxMetaspaceSize=1g"`; z domyślnym 512m R8 kończy się `OutOfMemoryError: Metaspace` |
| Build iOS | passed z `DEVELOPMENT_TEAM` podanym w komendzie (po `prebuild --clean` projekt go nie ma) |

## Tablet
| Obszar | Wynik | Uwagi |
|---|---|---|
| Menu, „Widzę, widzę” (nowe strony), poziom 3 i 4 | ok | |
| Kolorowanie: stuknięcie, przytrzymanie, paleta, zoom | ok | |
| Autozapis po ubiciu aplikacji | ok | sprawdzone na poprzednim buildzie (przed nowymi stronami) |
| Zapis obrazka do Zdjęć | ok | przypadkowo; w Zdjęciach tabletu został jeden pusty obrazek |
| Offline (tryb samolotowy) | ok dla menu, bramki i panelu dorosłych | |
| Dla dorosłych | **usterka U1** | po pytaniu panel działa |
| Samouczek | otwiera się | nie przechodzony do końca |
| Zimny start (mediana z 5) | **2662 ms**, cel < 2000 | 19.12: 1713 ms |
| Zoom/przesuwanie strony „Muzyka” | p50 19 ms, p90 61 ms, 21/43 klatek z zacięciem | mała próbka |
| Pamięć (PSS) | 273 MB po starcie, 377 MB po zabawie | bez testu 10 min |

Nie sprawdzone: świeża instalacja, języki DE/FI/RU, TalkBack, duża czcionka, reduce motion, dźwięk i haptyka, obrót (pod automatem
współrzędne stukań rozjeżdżały się po obrocie, więc test w pionie), przycisk wstecz z każdego ekranu, e2e z powtórką.

## Na iPhonie zostaje niesprawdzone
Wszystko z T1-T13 w `TEST_PLAN.md`: w szczególności dźwięk, haptyka, VoiceOver, zapis do Zdjęć, bramka rodzica i płynność.

## Usterki
| # | Priorytet | Opis |
|---|---|---|
| U1 | P1 do potwierdzenia palcem | Bramka rodzica: przytrzymanie ponad 3 s i puszczenie nie pokazuje pytania; dopiero kolejne stuknięcie. Sprawdzone tylko wstrzykiwanym dotykiem (adb, Argent). Dodatkowo pasek postępu kończy się na ok. 80 % przycisku (`parental-gate.tsx`). |
| U2 | P2 | Zimny start wolniejszy niż 19.12. **Zamknięte 29.12:** to nie regresja, ten sam build po kompilacji ART ma 1,24 s (świeżo po instalacji ok. 1,9 s). |

## Decyzja
Gotowe do wydania: **nie**, do czasu sprawdzenia U1 i obejrzenia nowych plansz przez Boba.

## Dopisek 2026-12-24: automat kolorujący „Widzę, widzę” (symulator)

**Urządzenie:** symulator „Dev iPhone” (iOS 27.2), build Release z commita 6961da5 (decyzja Boba: symulator, bez telefonu).
**Automat:** `npm run qa-color -- --udid <id>` (`tools/qa/color-pages.ts`): otwiera każdą stronę poziomu, stuka w każde pole kolorem
najbliższym oryginałowi i zalicza stronę dopiero, gdy aplikacja sama pokaże kartę „Gotowe!” (pokazuje się tylko przy wszystkich polach).

| Obszar | Wynik | Dowód |
|---|---|---|
| 10 scen „Widzę, widzę”: każde pole da się pokolorować | **10/10**, 340 pól, bez powtórek stuknięć | `docs/images/qa-ispy-coloured.png` |
| Karta „Gotowe!” pojawia się dokładnie po ostatnim polu | ok na 10/10 | automat sprawdza przed ostatnim stuknięciem |
| Wygląd pokolorowanych scen | ok: 3-5 dużych motywów, nic nie wystaje, nic nie zostaje białe | ten sam obrazek |
| Lista kategorii (deep link `level/5`) | ok, kafelki opisane | drzewo Argenta |
| Bramka rodzica na iOS (U1) | **nie powtarza się**: przytrzymanie 3,3 s i puszczenie od razu pokazuje pytanie, dobra odpowiedź otwiera panel | wstrzyknięty dotyk, symulator |

Ograniczenia: stuknięcia są punktowe i bez zoomu (wielkość pól dla palca pilnuje `check-playable`); kolory dobiera automat, więc np.
niebo w „Kosmosie” jest zielone. U1 zostaje otwarte tylko dla Androida (tablet). Nadal niesprawdzone na prawdziwym iPhonie: dźwięk,
haptyka, VoiceOver, płynność.

**Decyzja (iOS):** gotowe do wydania: **tak** (Bob: wydać, gdy automat przejdzie i sceny dobrze wyglądają).
