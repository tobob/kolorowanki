# Kolorowanki on Google Play: audit, proposals, production checklist

Audit date: 2026-12-17. Package `com.tobob.kolorowanki`. Live state was read with the Play Developer API (read-only
edit, deleted without commit). App Store text work and keyword rationale: `docs/ASO.md`. Source of truth for all
store texts: `tools/store/listings.py`.

## 1. Live state (2026-12-17)

| Item | Live | Verdict |
|---|---|---|
| Track | `alpha` (closed testing): release "1.0.10", versionCode 4, completed, no release notes | OK for a test (notes are optional); iOS is at 1.0.12, Android landscape not released on purpose |
| Testers | Google Group `testers-community@googlegroups.com` on `alpha` | OK. Feedback email field: check in Play Console (not in the API) |
| Countries | 177 + rest of world | OK |
| Locales | 21: pl-PL (default), en-US, en-GB, de-DE, fr-FR, fr-CA, es-ES, es-419, it-IT, pt-BR, pt-PT, nl-NL, uk, cs-CZ, sk, sv-SE, ro, hu-HU, tr-TR, ja-JP, zh-CN | OK: matches the 21 App Store locales |
| Texts | identical to `store/play/listing/*.json` (ASO pass 2026-12-16) | OK. Titles 18-30, short 30-80 (CJK dense), full 603-1819 of 4000 |
| Icon 512 | `store/play/graphics/icon-512.png` | OK |
| Feature graphic | one image for all locales: kitten with a pencil and a ring of colours, no characters, no text | Works, but weak (see 3.3) |
| Phone screenshots | 4, the same Polish-UI frames ("Jeden duży obrazek", "Mała scenka", "Pomiń") in all 21 locales, no captions | Weak: below 6-8, Polish UI for every language |
| 7" / 10" tablet screenshots | none | **Fixed 2026-12-17** (see 2) |
| Video | none | Optional |
| Contact | `https://pastelki.club/en/apps/kolorowanki/support`, public email set | OK |
| Privacy policy | `https://pastelki.club/en/apps/kolorowanki/privacy` answers 200 | OK (Console value not readable through the API) |

Check in Play Console (expected answers in `store/play/console-answers.md`; STUDIO.md says they were filed on
2026-12-12): category Education, tags, target audience "5 and under", Families, Teacher Approved, PEGI 3, Data safety
"No data collected", Ads "No", Advertising ID "No", Photo and video permissions "not used".

Risk to verify (app code, not changed here): saving a picture uses `expo-media-library` with
WRITE_EXTERNAL_STORAGE blocked. On Android 9 and older (minSdk is 24) adding to the gallery may need that permission.
Test "Save picture" on an Android 7-9 emulator before production; the description promises it.

## 2. Pushed to Google Play on 2026-12-17 (additive, no text)

- 7" tablet screenshots (5, 1080x1920) and 10" tablet screenshots (5, 1440x2560) in all 21 locales, portrait only.
  Real Android tablet layout (Android emulator with a tablet-sized window, build 1.0.9 = same UI as the alpha 1.0.10,
  which was a maintenance release). No captions. pl-PL gets the Polish UI, every other locale the English UI.
  Files: `store/play/screenshots/tablet7/<pl|en>/`, `store/play/screenshots/tablet10/<pl|en>/`
  (home, colouring in progress, the colour ring under the finger, Edyta's tutorial, "All done").

## 3. Proposals for Bob (not pushed)

### 3.1 Full description: one "who it's for" paragraph

Play indexes the full description. The live one is short (1550-1820 characters in the main languages) and misses
words parents search on Play: pl "gra", "malowanka/obrazki do kolorowania", "2-latka", "przedszkolak", "tablet"; en
"coloring book", "coloring game", "2/3/4 year olds", "preschool", "draw", "paint", "tablet". One paragraph is added
before the parents' section in pl, en-US, en-GB, de, fr-FR, fr-CA, es-ES, es-419, it, pt-BR, pt-PT, nl. The other 9
locales stay as they are (a native check first).

Files: `store/play/proposed/listing/<locale>.json` (title and short description unchanged). If Bob approves, move the
paragraph into `tools/store/listings.py` (Play-only body section) so a regeneration keeps it, then
`bin/play push-listing com.tobob.kolorowanki store/play` as usual.

pl-PL (added):
> DLA KOGO
> Kolorowanki dla 2-latka, 3-latka i 4-latka, dla maluchów i przedszkolaków. To spokojna gra do kolorowania na
> telefon i tablet, bez kredek do sprzątania: obrazki do kolorowania ze zwierzętami, pojazdami i zimowymi zabawami.

en-US (added):
> WHO IT'S FOR
> A coloring book for 2, 3 and 4 year olds: toddlers, preschoolers and kids who are just starting to draw and paint.
> A calm coloring game for phones and tablets, with animal, vehicle and winter coloring pages and no crayons to tidy
> up.

### 3.2 Short description: keep, test one variant (store listing experiment)

| Locale | Live (A) | Variant (B) |
|---|---|---|
| pl-PL | Spokojne kolorowanki dla dzieci 2-5 lat. Owca Edyta pokazuje, jak kolorować. (76) | Kolorowanki dla dzieci 2-5 lat: zwierzęta, pojazdy i zima. Kolor jednym dotykiem (80) |
| en-US | Calm coloring pages for kids aged 2-5, with Edyta the sheep to show the way. (76) | Toddler coloring book: 48 calm pages, one tap fills a space. Ages 2 to 5 (72) |

Why B: the content words (animals, vehicles, winter, coloring book, 48 pages) are what parents compare; "Edyta" only
means something to Pastelki viewers. Test, do not swap blindly.

### 3.3 Graphics

- **Feature graphic per locale with Edyta and Bob**, approved title text:
  `node studio/tools/store-shots/compose.mjs kolorowanki --store play --device feature` ->
  `store/marketing/play/graphics/feature-graphic-<locale>.png` (gitignored, 21 locales, regenerated 2026-12-17).
  Preview copies: `store/play/proposed/graphics/feature-graphic-pl-PL.png`, `...-en-US.png`.
- **Phone screenshots:** do NOT upload the captioned Play set from 2026-12-16
  (`store/marketing/play/screenshots/<locale>/phone`): its frames are iPhone captures (iOS status bar, Dynamic Island).
  Re-render with Android phone frames (an emulator pass at 1080x1920, same scenes as the tablet frames) and the
  captions in `studio/tools/store-shots/captions.mjs`. Target 6 shots, English UI for non-Polish locales.
- No landscape on Play until Android landscape ships.

## 4. Production launch checklist (in order)

1. Closed testing > Alpha > Testers: Google Group set (verified); check the feedback email field holds Bob's feedback
   address; copy the "Join on the web" link.
2. At least 12 testers opted in without a break for 14 days (counted from the 12th opt-in); aim for 15-20.
3. During the test: pre-launch report, Android vitals (crash under 1.09%, ANR under 0.47%), tester notes, one
   closed-test update with a real fix (for example the old-Android save check above).
4. Listing: decide 3.1-3.3, localized phone screenshots (6), keep the tablet sets.
5. App content recheck against `store/play/console-answers.md` (privacy policy, App access with the parental gate
   steps, Ads No, rating, target audience 5 and under, Data safety no data, Advertising ID No, photo permissions not
   used).
6. Dashboard > **Apply for production** (draft answers: see `apps/pasujki/docs/PLAY_ASO.md` §4.6, same testers, fill
   in the real Kolorowanki fixes).
7. After approval: promote the tested build to Production, 100%, Managed publishing off, all countries, release notes
   from `store/whats-new.json`.
8. After launch: URL custom store listing for pastelki.club / YouTube traffic, the 3.2 experiment, then feature
   graphic + first screenshot; after 4 weeks read Store performance > search terms and adjust.
