# Plan testów: Kolorowanki (od wersji 1.0.14)

Urządzenia: iPhone 17 Pro i Galaxy Tab S6 Lite (tablet jest wzorcem wydajności). Tylko build Release, przed użyciem
`studio device lock <iphone|tab> --app kolorowanki`, po pracy `unlock`. Urządzenie zajęte albo z blokadą ekranu = pominąć
i wpisać `blocked` w raporcie `docs/QA-<wersja>.md`. Symulator tylko awaryjnie i to nie jest pełne QA.

## 0. Bramki przed urządzeniem
- `npm run check` (lint, typy, 58 stron, logika opinii) i `npx tsx src/coloring/__checks__/hit.check.ts` (mapa trafień; nie wchodzi w `npm run check`).
- `npx expo-doctor` i `npx expo install --check`.
- `npx expo prebuild --clean` przed buildem: `ios/` i `android/` nie są w repo i zostają ze starą wersją po podbiciu numeru.

## 1. Przypadki (każdy na obu urządzeniach)
| # | Obszar | Kroki | Zaliczone, gdy |
|---|---|---|---|
| T1 | Pierwsze uruchomienie | świeża instalacja, start, samouczek z Edytą do końca; drugi raz „Pomiń” | brak pytań o uprawnienia i błędów; samouczek nie wraca sam |
| T2 | Menu | ekran główny, poziomy 1-4 i „Widzę, widzę”, powrót z każdego | 12/12/12/12/10 stron, miniatury widoczne |
| T3 | Kolorowanie | przytrzymanie = 7 kolorów, stuknięcie = ostatni kolor, tacka, tło, cofnij | kolor trafia w stuknięte pole |
| T4 | Zoom | dwa palce, przesuwanie, podwójne stuknięcie | ostre linie po puszczeniu, brak przypadkowego kolorowania |
| T5 | „Widzę, widzę” (nowe w 1.0.14) | wszystkie 10 scen, małe pola przy zoomie | każda się otwiera i da się w niej kolorować; bez zacięć; automat: `npm run qa-color -- --udid <id>` |
| T6 | Zapis | wyjść i wrócić, zabić aplikację i uruchomić; „Zapisz obrazek” | kolory zostają; obrazek w Zdjęciach po bramce |
| T7 | Bramka rodzica | przytrzymanie 3 s, zła i dobra odpowiedź | zła nie wpuszcza |
| T8 | Dla dorosłych | muzyka, głos Edyty, język, „Na naszej stronie”, opinia i ocena, wyczyść obrazki | linki otwierają się dopiero po komunikacie o przeglądarce |
| T9 | Języki | PL, EN, DE, FI, RU, przejść 3 ekrany | brak uciętych tekstów, głos w wybranym języku |
| T10 | Dostępność | duża czcionka, VoiceOver/TalkBack u dorosłych, reduce motion | wszystko osiągalne i opisane |
| T11 | Offline | tryb samolotowy, T2-T6 | wszystko działa, żadnych komunikatów o sieci |
| T12 | Dźwięk i haptyka | muzyka, efekty, przełącznik wyciszenia, wyjście w tło | cisza po wyciszeniu i w tle, bez trzasków |
| T13 | Obrót i przerwania | pion/poziom na stronie i w menu, tło i powrót | układ wypełnia ekran, stan zostaje |
| T14 | Android | przycisk wstecz z każdego ekranu | cofa o jeden ekran, z głównego zamyka |

## 2. Liczby (Release)
| Pomiar | Cel | Punkt odniesienia (Tab S6 Lite, 2026-12-19, STUDIO.md) |
|---|---|---|
| Zimny start (`am start -W`, mediana z 10, po `compile -m speed-profile`) | < 2 s | 1273 ms (2026-12-29, `quality/perf/baseline.jsonl`) |
| Przewijanie listy poziomu | 60 fps | p50 31 ms (poniżej celu) |
| Zoom i przesuwanie strony | 60 fps | p50 20 ms, 65 % klatek na czas |
| Samouczek w spoczynku | 60 fps | p50 36 ms (poniżej celu) |
| Pamięć po 10 min | bez stałego wzrostu | brak |

Pomiar startu: po `adb install` system nie ma jeszcze skompilowanej aplikacji i start jest o ok. 0,5 s wolniejszy. Przed porównaniem:
kilka uruchomień, `adb shell cmd package compile -m speed-profile -f com.tobob.kolorowanki`, potem mediana. „Gotowe do dotyku”: linia
`APP_READY <ms od startu JS>` w logcat (`src/perf/`).

## 3. Poza zakresem
Wysyłka do sklepów, TestFlight i nagranie dla App Review.
