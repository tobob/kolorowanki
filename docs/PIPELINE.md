# PIPELINE: Kolorowanki (kolorowanki)

**Etap teraz:** 7 Wydanie (iOS 1.0.15 build 17 w App Store Connect 2026-12-24, czeka na wysłanie do review)  |  **Wersja:** 1.0.15  |  **Ostatnia zmiana:** 2026-12-24
**Metro:** port 8091 (`studio dev kolorowanki`)  |  **Urządzenia testowe:** iPhone Boba, Galaxy Tab S6 Lite

(Utworzone wstecznie 2026-12-21 z STUDIO.md i apps.json; aplikacja powstała przed pipeline, więc dowody etapów 0-2 to STUDIO.md.)

## Bramki
| Etap | Status | Data | Dowód (plik/commit) |
|---|---|---|---|
| 0 Pomysł + formularz | ok (przed pipeline) | 2026-11 | STUDIO.md |
| 1 UI-PLAN | ok (przed pipeline) | 2026-11 | STUDIO.md |
| 2 Vertical slice | ok (przed pipeline) | 2026-11 | STUDIO.md |
| 3 Treść i głębia | ok | 2026-12 | 58 stron, 17 języków, samouczek z Edytą (STUDIO.md) |
| 4 Wow pass | nie zrobiony |  | brak docs/POLISH.md |
| 5 Bramki jakości | częściowo | 2026-12-19 | profil wydajności Tab S6 Lite w STUDIO.md; docs/QA-1.0.14.md (23.12 tablet; 24.12 automat kolorujący 10/10 na symulatorze iOS), docs/TEST_PLAN.md |
| 6 Zestaw sklepowy | ok | 2026-12 | docs/ASO.md, PLAY_ASO.md, STORE_COMPLIANCE.md, store/ |
| 7 Wydanie | do potwierdzenia | 2026-12-19 | build all + metadata:push 1.0.13; apps.json mówi 'nie wydana', STUDIO.md wskazuje id sklepu |
| 8 Launch | - |  |  |
| 9 Po starcie | - |  |  |

## Otwarte decyzje Boba
- bramka rodzica na Androidzie palcem (QA-1.0.14, U1); na iOS nie powtarza się
- ocena poprawek plansz poziomów 1-4 (assets/levels1-4-fixes-before-after.png)

## Następny krok
Bob: wybrać build 17 przy wersji 1.0.15 w App Store Connect i wysłać do review. Android 1.0.15 (nie budowany): po sprawdzeniu bramki rodzica palcem na tablecie.

## Blokery / pułapki
- Sesja wydania kolorowanek działa równolegle; ten plik tworzono bez dotykania kodu.
