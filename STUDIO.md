# Kolorowanki — karta aplikacji

Plik studia: czytaj go zanim zaczniesz pracę nad aplikacją, a po każdej istotnej zmianie dopisz linijkę do **Historii**.

| | |
|---|---|
| Slug / folder | `kolorowanki` · `studio/apps/kolorowanki` |
| iOS bundle ID | `com.tobob.kolorowanki` |
| Android package | `com.tobob.kolorowanki` |
| EAS | konto `tobobu`, projectId w `app.json` → `extra.eas.projectId` (`studio link kolorowanki`) |
| Repo | [github.com/tobob/kolorowanki](https://github.com/tobob/kolorowanki) (publiczne, MIT) · strona: tobob/kolorowanki-site |
| Utworzona | 2026-11-18 |

## Co robi

Łagodne kolorowanki dla dzieci 2–5 lat z obrazków Pastelek: 58 stron: 4 poziomy po 12 (jeden obrazek → dwa, trzy → scenka → kolaż) + kategoria „Widzę, widzę” (10 scen z gry Widzę, widzę). Przytrzymanie palca = pierścień 7 kolorów, stuknięcie = ostatni kolor, tacka kolorów na dole, zoom/przesuwanie, cofanie, zapis do Zdjęć jednym stuknięciem (udostępnianie za bramką rodzica). Samouczek przy pierwszym uruchomieniu, muzyka z Pastelki Muzyka, 17 języków. Całość offline, zero zbieranych danych.

## Architektura i pułapki

- Kontrakt: `src/coloring/types.ts`; podział: `docs/ARCHITECTURE.md`; treści: `docs/CONTENT.md`.
- Strony generuje `tools/pages` (`npm run build-pages`, `check-pages`) z SVG Pastelek; każda zamknięta przestrzeń = pole, tło = pole 0, mapa trafień RLE. Ozdobniki `pk-shine-*`/`pk-shade-*` oznacza się W PASTELKACH (źródło prawdy), nie tu. `npm run sync-art` / `studio sync-art` + akcja GitHub co godzinę.
- Ekran: `src/coloring/ColoringScreen.tsx` (RNGH v3 + reanimated, ostre linie przy zoomie przez drugi SVG), zapis `SavePicture.tsx` (expo-media-library tylko dodawanie, Android bez uprawnień do odczytu; Android ≤ 9 → Udostępnij).
- Powłoka: `src/app` (home, level, page, tutorial, grown-ups), `src/i18n` (17 języków), `src/audio/music.ts` (expo-audio, bez mikrofonu i tła, szanuje wyciszenie).
- Grafika: `npm run brand` (`tools/brand/brand.mjs`); sklep: `store.config.json` z `tools/store/listings.py`.
- Samouczek = interaktywna gra z owcą Edytą (`src/components/tutorial/game.tsx`): dziecko samo stuka kolor, jabłuszko, przytrzymuje listek, tło, strzałkę; Edyta mówi, wskazuje, chwali. Teksty = klucze `edyta.<linia>` (`src/audio/edyta-lines.ts`), nagrania `assets/voice/edyta/<lang>/<linia>.m4a` + generowany `src/audio/edyta-voice.ts` z `tools/voice/build.sh` (Chatterbox/Piper → sheepify → m4a). Zmiana tekstu = ponowne nagranie tej linii. Brak nagrania = sam dymek. Obrazek w samouczku to prawdziwy `src/coloring/ZoomCanvas.tsx` (ten sam zoom/przesuwanie co na stronie, krok „rozsuń dwa palce”), górny pasek to `src/coloring/Toolbar.tsx` (Wstecz/Cofnij w tym samym miejscu). Nagrania najszybciej na Jacku: `~/pastelki-voice` (venv z Chatterbox/Whisper/Piper, `edyta-run.sh`, plik `GPU_BUSY` gdy GPU zajęte, max 31 % VRAM obok treningów). Głos ścisza muzykę (`duckMusic`), przełącznik „Głos owcy Edyty” u dorosłych.
- `ios/` jest generowane — po zmianie pluginów `npx expo prebuild --platform ios` przed `expo run:ios`.

## Sklepy

- **iOS:** nie wydana
- **Android:** nie wydana

## Historia
- 2026-11-18 15:01 — sync-art: Pastelki: 74 newer picture(s): acorn v1→v3, apple v1→v3, astronauta-mis v1→v3, autobus v1→v3, ball v1→v3, balloon v1→v3, banana v1→v3, bee v2→v4, bread v1→v3, cake v1→v3, cherry v1→v3, cloud v1→v3, cow v2→v4, cymbalki v1→v3, duck v2→v4, duckling v2→v4, elephant v2→v4, fish v2→v4, frog v2→v4, gasienica v3→v5, giraffe v2→v4, gitara v1→v3, grapes v1→v3, gwiazda-spadajaca v1→v3, heart-toy v1→v3, hedgehog v2→v4, hen v2→v4, honey v1→v3, horse v2→v4, kitten v2→v4, kometa v1→v3, konik-morski v2→v4, ladybug v3→v5, lemon v1→v3, lion v2→v4, lopata-do-sniegu v1→v3, maly-kosmita v1→v3, marakasy v1→v3, meduza v2→v4, monkey v2→v4, moon v1→v3, mushroom v1→v3, narwal v1→v3, octopus v3→v5, orange v1→v3, pear v1→v3, pig v2→v4, pilka-plazowa v2→v4, pillow v1→v3, pingwinek-na-lodzie v4→v6, planeta-z-pierscieniem v1→v3, plum v1→v3, puppy v2→v4, rabbit v2→v4, raindrop v1→v3, rozgwiazda v2→v4, sandwich v5→v7, satelita v1→v3, shovel v1→v3, skrzypce v1→v3, snail v2→v4, snowman v2→v4, soap v1→v3, strawberry v1→v3, sun v1→v3, teddy v1→v3, tiger v2→v4, tomato v1→v3, trabka v1→v3, tree v1→v3, ufo v1→v3, umbrella v1→v3, whale v2→v4, zolw-morski v3→v5 (następny build sklepowy dostarczy zmiany)
- 2026-11-18 — Samouczek: interaktywna gra z owcą Edytą jako mówiącą przewodniczką (dymek + głos w 17 językach, syntetyczny, opisany w „O aplikacji” i README), przełącznik głosu u dorosłych, `duckMusic()` w music.ts.
- 2026-11-18 21:36 — wersja 1.0.0 → 1.0.1 (każdy upload do sklepu = nowa wersja): New: Edyta the sheep shows your child how to color. In a short, gentle tutorial your child taps, holds and colors along while Edyta talks in their language and cheers them on. Her voice can be turned off in “For grown-ups”.
- 2026-11-18 22:00 — strona https://tobob.github.io/kolorowanki-site/ (repo tobob/kolorowanki-site, GitHub Pages main /): pomoc, prywatność i warunki w 17 językach (`npm run site -- ../../sites/kolorowanki-site`, `tools/site/gen-site.ts`); store.config.json: supportUrl/privacyPolicyUrl per język (`/<lang>/`), marketingUrl = repo; w aplikacji PRIVACY_URL → strona; review notes: jedyne uprawnienie to dodawanie do Zdjęć. URL-e do ASC wpisuje Bob.
- 2026-11-18 22:06 — nowa ikona: kotek z Pastelek w połowie pokolorowany, kredka, biały krążek jak w Pasujkach, miękka plama koloru (`npm run brand`, kandydaci: `npm run brand -- --candidates` → `tools/brand/out/candidates/`); iOS: warianty jasny/ciemny/tinted (`ios.icon`), Android: adaptive + monochrome; splash: ten sam znak na kremowym #FFF8EE (= TONE.bg), imageWidth 220, bez ciemnego wariantu (aplikacja jest tylko jasna, ciemny splash dawałby skok do kremowego ekranu).
- 2026-11-19 — głos Edyty od nowa (17 języków, 20 linii): czyste końcówki (koniec mowy z energii + słowa Whispera, +80 ms, wyciszenie do zera, cisza cyfrowa; automatyczny test ogonów w `trim_check.py --verify`), ~20 % wolniej (WSOLA przed sheepify; cs ~8 %, bo najwolniejszy głos), najlepsze z 3–6 nagrań na linię, bez „Beee”; teksty: kolory „pod obrazkiem”, strzałka „na górze, obok przycisku powrotu”, nowy krok samouczka „rozsuń dwa palce” (prawdziwy zoom, `ZoomCanvas` wspólny ze stroną), Wstecz/Cofnij w samouczku w tym samym pasku co na stronie (`Toolbar`). Nagrania na Jacku (`~/pastelki-voice`).
- 2026-11-19 02:10 — wersja 1.0.1 → 1.0.2 (każdy upload do sklepu = nowa wersja): Edyta the sheep now speaks more slowly and shows your child how to make a picture bigger with two fingers. Calmer music, a new icon, and the tutorial buttons now sit exactly where they are on every page.
- 2026-11-19 02:10 — build ios (production) wysłany na EAS
- 2026-11-19 02:40 — 1.0.2 (4) w ASC: wersja 1.0.2, build dołączony, 20 zrzutów (en-US + pl, iPhone 6.9" i iPad 13") wgrane przez iris API; czeka na „Add for Review” (Bob).
- 2026-11-19 14:17 — wersja 1.0.2 → 1.0.3 (każdy upload do sklepu = nowa wersja): Edyta the sheep has a new, warmer and calmer voice. While colouring, a few different gentle tunes play, and the music no longer starts over on each new picture. Save now puts the picture straight into Photos; sharing is still for grown-ups.
- 2026-11-19 14:18 — build ios (production) wysłany na EAS
- 2026-11-19 15:40 — wersja 1.0.3 → 1.0.4 (każdy upload do sklepu = nowa wersja): Edyta the sheep has a new, warmer and calmer voice. While colouring, a few different gentle tunes play, and the music no longer starts over on each new picture. Save now puts the picture straight into Photos; sharing is still for grown-ups. Sharing now opens right away after the grown-up check.
- 2026-11-19 15:41 — build ios (production) wysłany na EAS
- 2026-11-19 15:49 — wersja 1.0.4 → 1.0.5 (każdy upload do sklepu = nowa wersja): Edyta the sheep has a new, warmer and calmer voice. While colouring, a few different gentle tunes play, and the music no longer starts over on each new picture. Save now puts the picture straight into Photos; sharing is still for grown-ups. Sharing now opens right away after the grown-up check.
- 2026-11-19 15:50 — build ios (production) wysłany na EAS
- 2026-11-19 16:14 — wersja 1.0.5 → 1.0.6 (każdy upload do sklepu = nowa wersja): Edyta the sheep has a new, warmer and calmer voice. While colouring, a few different gentle tunes play, and the music no longer starts over on each new picture. Save now puts the picture straight into Photos; sharing is still for grown-ups. Sharing now opens right away after the grown-up check.
- 2026-11-19 16:15 — build ios (production) wysłany na EAS
- 2026-11-19 17:05 — 1.0.6 (8) w ASC: wersja 1.0.6, build 8 dołączony (iris), opisy/słowa kluczowe/promo w 21 językach wgrane (bez obietnicy „bez zakupów”); czeka na „Add for Review” (Bob).
- 2026-11-20 10:27 — wersja 1.0.6 → 1.0.7 (każdy upload do sklepu = nowa wersja): In the grown-ups area you can now send us feedback or leave a rating. Both stay behind the grown-up check, and the app itself still sends nothing.
- 2026-11-20 10:28 — build ios (production) wysłany na EAS
- 2026-11-20 13:40 — 1.0.6 (8): Apple poprosił o odpowiedzi z wytycznej 1.3 (Kids); odpowiedź w Messages, sekcja KIDS CATEGORY w notatkach, „Update Review” + „Resubmit” → Waiting for Review. 1.0.7 (9) wgrane do ASC, czeka na decyzję w sprawie 1.0.6.
- 2026-12-07 20:07 — wersja 1.0.7 → 1.0.8 (każdy upload do sklepu = nowa wersja): Refreshed pictures and small improvements.
- 2026-12-07 20:08 — build android (production) wysłany na EAS
- 2026-12-12 18:44 — wersja 1.0.8 → 1.0.9 (każdy upload do sklepu = nowa wersja): Refreshed pictures and small improvements.
- 2026-12-12 18:45 — build android (production) wysłany na EAS
- 2026-12-12 — Google Play: aplikacja założona, deklaracje (PEGI 3, 5 i mniej, Families, Teacher Approved, brak danych), listing/grafiki/zrzuty przez bin/play, build na teście zamkniętym (alpha, grupa testers-community@googlegroups.com, 178 krajów) wysłany do review Google.
- 2026-12-12 20:35 — wersja 1.0.9 → 1.0.10 (każdy upload do sklepu = nowa wersja): Refreshed pictures and small improvements.
- 2026-12-12 20:36 — build android (production) wysłany na EAS
- 2026-12-16 21:49 — wersja 1.0.10 → 1.0.11 (każdy upload do sklepu = nowa wersja): Refreshed pictures and small improvements.
- 2026-12-16 21:51 — build ios (production) wysłany na EAS
- 2026-12-16 - ASO tekstów (docs/ASO.md): nazwy/podtytuły/słowa kluczowe pod wyszukiwania w 21 językach, zimowy promoText, nowe krótkie opisy Google Play (bez „no ads” itp.), pierwsze zdanie opisu + 48 stron i Edyta; tools/store/listings.py generuje też store/play/listing/*.json i sprawdza reguły ASO. Do wgrania przez Boba (nazwa/podtytuł/słowa kluczowe z następną wersją).
- 2026-12-16 22:49 — metadata:push 1.0.11 (bez apple.review)
- 2026-12-16 22:50 — metadata:push 1.0.11 (bez apple.review)
- 2026-12-16 22:53 — metadata:push 1.0.11 (bez apple.review)
- 2026-12-17 10:58 — wersja 1.0.11 → 1.0.12 (każdy upload do sklepu = nowa wersja): Now in landscape too: on iPad and on an unfolded iPhone the app fills the whole screen. Plus small fixes.
- 2026-12-17 10:58 — build ios (production) wysłany na EAS
- 2026-12-17 11:06 — metadata:push 1.0.12 (bez apple.review)
- 2026-12-17 — auto-submit 1.0.12 (11) nie dotarł do ASC; ponownie eas submit --id 6956f095 (OK). Zrzuty APP_IPHONE_DUO (21 języków) wgrane.
- 2026-12-17 — 1.0.12 (11) wysłane do App Review przez Chrome/iris (What's New 21 języków, zrzuty Duo); automatyczne wydanie po akceptacji.
- 2026-12-17 13:45 — 2026-12-17 - Google Play: tablet screenshots 7" and 10" (portrait, Android emulator, pl + en) pushed to all listings via the API (additive); audit, text/graphic proposals and production checklist in docs/PLAY_ASO.md (proposals not live, waiting for Bob).
- 2026-12-19 - Grown-ups "Na naszej stronie" card: new row "Sprawdź aktualizacje" / "Check for updates", with the installed version under it (existing about.version, "Wersja 1.0.12"); tap = the same browser notice (store wording), then this app's store page (iOS apps.apple.com/app/id6836427478, Android play.google.com/store/apps/details?id=com.tobob.kolorowanki). No network check, no popup, no update SDK. Bob pre-approved the feature 2026-12-18; texts to review: site.update, site.storeTitle, site.storeIos, site.storeAndroid (pl/en drafted, the other 15 languages machine-translated). Review notes (store.config.json + tools/store/listings.py REVIEW_NOTES) got one line about it; to stay under 4000 characters, the outdated "only the two links above" lines now say all links out are behind the gate, and three asides were shortened.
- 2026-12-19 - Performance profile (agent, no code change). Bob's Galaxy Tab S6 Lite, local Release build arm64, `dumpsys gfxinfo`: cold start to first frame (`am start -W`, median of 5) 1713 ms; level list scrolling (level 4, 6 flings) frame p50 31 ms, 40/337 frames with a slow UI thread; pinch, pan and double-tap on a level-4 page p50 20 ms, 65 % of frames on time, GPU p50 9 ms (the page is one cached SVG bitmap scaled on the UI thread, crisp layer after the gesture: fine as it is); tutorial idle p50 36 ms, about half the frames with a slow UI thread (Edyta's SVG `useAnimatedProps` for eyes and mouth go through a ShadowTree commit each frame). Tried Reanimated's `ANDROID_SYNCHRONOUSLY_UPDATE_UI_PROPS`: tutorial runs gave 22/568, 287/545, 276/487, 212/553 slow-UI frames (baseline 239/478), no clear gain, and `PaletteRing.tsx` has RN `Pressable`s inside moving `Animated.View`s (the case the Reanimated docs warn about), so it was not kept.
- 2026-12-19 12:23 — wersja 1.0.12 → 1.0.13 (każdy upload do sklepu = nowa wersja): New in the grown-ups area: “On our website” with help, privacy and a way to check for updates.
- 2026-12-19 12:25 — build all (production) wysłany na EAS
- 2026-12-19 12:41 — metadata:push 1.0.13 (bez apple.review)
- 2026-12-21 - Nowa kategoria „Widzę, widzę” / „I Spy” (level 5, 10 stron l5-*: farm, playroom, pets, garden, forest, beach, zoo, winter, space, underwater) ze scen aplikacji Widzę, widzę, zbudowana tym samym tools/pages (scenes.ts, level5.ts); 17 nazw kategorii, ikona oka zamiast kropek; listingi: 48 → 58 stron.
- 2026-12-21 14:49 — wersja 1.0.13 → 1.0.14 (każdy upload do sklepu = nowa wersja): A new category to colour: “I Spy”, with 10 gentle scenes such as the farm, the zoo, the sea and space.
- 2026-12-23 - „Widzę, widzę” przerobione (Bob: „napchane”): 3–5 elementów zamiast 8–9, jeden duży motyw, marginesy; układy hero5/trio5 w scenes.ts, ostrzeżenie o ścisku w compose.ts. Przed/po: assets/level5-before-after.png. Czeka na ocenę Boba.
- 2026-12-23 - Test grywalności (npm run check-playable, w npm run check): 58 stron, przed naprawą 20 zepsutych, po naprawie 0. Uwaga: numery pól na poprawionych stronach się zmieniły (stare zapisane kolory na urządzeniach testowych mogą wylądować gdzie indziej).
- 2026-12-24 21:43 — wersja 1.0.14 → 1.0.15 (każdy upload do sklepu = nowa wersja): A new category to colour: “I Spy”, with 10 gentle scenes such as the farm, the zoo, the sea and space.
- 2026-12-24 21:57 — metadata:push 1.0.15 (bez apple.review)
- 2026-12-24 21:57 — 1.0.15 (build 17) iOS w App Store Connect. EAS: limit darmowych buildow, wiec lokalnie: eas build --local padl (asdf fastlane bez wersji Ruby; potem profil EAS kontra drugi certyfikat Apple Distribution w peku kluczy), zadzialalo expo prebuild + CFBundleVersion 17 w Info.plist + xcodebuild archive (podpis automatyczny) + exportArchive destination upload. What's New (I Spy, 21 jezykow) przez studio metadata. Przed wydaniem automat tools/qa/color-pages.ts: 10/10 scen Widze, widze pokolorowanych na symulatorze. Wyslanie do review: Bob. Android nie budowany.
- 2026-12-24 23:27 — 1.0.15 (17) wyslane do App Review przez Chrome/iris (build podpiety, What's New w 21 jezykach), stan WAITING_FOR_REVIEW, wydanie automatyczne po akceptacji. TODO #55 zamkniete na prosbe Boba. Android 1.0.15 nadal nie budowany.
- 2026-12-28 17:17 — ASO 2026-12-28: nowe słowa kluczowe/podtytuły na następną wersję w repo, czekają na OK Boba; studio metadata nie uruchamiane (studio/docs/ASO-2026-12-28.md)
- 2026-12-29 - Zimny start (Tab S6 Lite, mediana 10, speed-profile): 1.0.14 1242 ms, kod 1.0.15 1273 ms (do APP_READY od tapnięcia 1098 ms). Bez regresji: 2662 ms z QA nie powtarza się; świeżo po `adb install` jest 1,6-1,9 s, więc mierzyć po `cmd package compile -m speed-profile`. Sprawdzone pomiarem: katalog stron 6 ms, tłumaczenia 2 ms (nie ma co lazy-loadować). Dodany marker APP_READY, kodu startu nie zmieniano.
