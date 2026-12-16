# Kolorowanki: App Store and Google Play optimisation (ASO)

Text side only (screenshots, icon and feature graphic are handled separately). Last pass: 2026-12-16.

**Source of truth:** `tools/store/listings.py`. The `ASO` dict there overlays the per-language copy (name,
subtitle, keywords, promo, Play short description, first sentence, two extra "What's inside" bullets);
`APPLE_OVERRIDES` gives storefront-specific keywords (es-MX, fr-CA); `PLAY_OVERRIDES` gives the es-419
short description. `python3 tools/store/listings.py` writes `store.config.json`, `docs/store/GOOGLE_PLAY.md`
and `store/play/listing/<locale>.json` (keeps `release_notes`), and refuses to write if any limit or
ASO rule breaks (`check` + `aso_lint`: lengths, em dash, keywords repeating a name/subtitle word, repeats,
spaces after commas, "app", and Play short descriptions with "free", "no ads", "best", "#1", "new", CTAs
in every listing language).

Facts the copy relies on (checked in code/content, 2026-12-16): 48 pages on 4 levels (12 each); themes
from `tools/pages/scenes.ts` (farm, zoo, sea, vehicles, space, music, fruit, garden, beach, picnic, town,
three winter pages: "Winter" with a snowman, mittens and a hat, "A winter day" with a snowman and a fir
tree, "Winter fun" collage with a penguin on the ice, snowflake, scarf, boot...); Edyta the sheep's
spoken tutorial in 17 languages (voice can be turned off); 17 UI languages; fully offline; no data
collected; no ads, no purchases. Names of Edyta in non-Latin scripts follow the app UI (Едита, エディタ,
伊迪塔); the name itself is never translated.

## 1. Keyword strategy

Rules applied everywhere: words in the name or subtitle are not repeated in keywords (Apple indexes
them anyway), no duplicates, no "app", no competitor or brand names, comma-separated without spaces,
as close to 100 characters as possible. English uses singular forms (Apple matches plurals in English).
For Polish, Czech, Slovak, Ukrainian etc. Apple does little or no stemming, so the keyword uses the exact
form parents type ("gry dla dzieci" is typed as "gry", not "gra"); where both forms are searched, both are
there (gra/gry, hra/hry, joc/jocuri). Single digits ("3", "4") combine with "latka", "years", "anni"
etc. for "gry dla 3 latka", "3 year old games" style queries. "no ads"/"bez reklam" stay: parents search
for it explicitly and it is true.

### Cross-localization (which keyword sets are indexed together)

Per the commonly used AppTweak/Mobile Action tables (Apple does not publish the indexing rules; verify
with App Analytics search terms after a month):

| Storefront | Indexed locales we have | Consequence |
|---|---|---|
| United States | en-US + es-MX (+ fr-FR, pt-BR, zh-Hans) | es-MX holds Latin American Spanish terms, no overlap with en-US by construction |
| Mexico | es-MX + en-US | es-MX has its own Mexican set (kínder, nena, animalito, didáctico, sin internet-style terms) |
| United Kingdom | en-GB (+ en-AU, which we don't have) | en-GB has to carry the core English terms itself, in British spelling (colour, nursery) |
| Most EU stores (DE, FR, ES, IT, NL, PL, SE, CZ, ...) | local + en-GB | en-GB English terms add coverage for English-language searches in those stores, so en-GB uses a different name ("Kids Colouring") and subtitle ("toddlers") than en-US ("Toddler Coloring" / "kids"): a parent searching "toddler colouring" in Germany still hits |
| Canada | fr-CA (+ en-CA, which we don't have) | fr-CA gets Québec vocabulary (garderie, préscolaire, bambin) instead of France terms (maternelle) |
| Spain | es-ES (+ en-GB) | es-ES keeps Spain vocabulary (peques, sin conexión) |

Because en-US and en-GB never share a storefront, overlapping core terms (game, book, preschool...) are
deliberate: each must work alone in its main store.

### Per locale (App Store)

| Locale | Name | Subtitle | Keywords | Rationale |
|---|---|---|---|---|
| en-US | Kolorowanki – Toddler Coloring | Calm coloring pages for kids | game,book,preschool,color,paint,drawing,art,baby,girl,boy,animal,learn,offline,no ads,year,old,2,3,4 | "toddler coloring" in the name (less crowded than "kids coloring", exact age fit); subtitle adds "coloring pages for kids"; keywords cover "coloring game/book", "games for 2/3/4 year olds", "learning", "offline" |
| en-GB | Kolorowanki – Kids Colouring | Calm pages for toddlers, 2-5 | game,book,preschool,nursery,colour,paint,drawing,art,baby,girl,boy,animal,learn,offline,no ads,year | British spelling + "nursery"; name/subtitle swapped vs en-US so EU stores (where en-GB is a secondary) get both "kids colouring" and "toddler" |
| pl | Kolorowanki dla dzieci | Spokojne malowanie od 2 lat | gra,maluch,malowanka,rysowanie,kredki,przedszkolak,zwierzęta,bez reklam,latka,3,4,obrazki,edukacyjna | "kolorowanki dla dzieci" is the biggest Polish query, now the exact name; "maluch" moved to keywords; "gra dla 2/3/4 latka" (one form only, no "gry"/"kolorowanka" duplicates of indexed words), "malowanka", "kredki", "obrazki do kolorowania" |
| de-DE | Kolorowanki – Ausmalbilder | Ruhiges Malbuch für Kinder 2-5 | kleinkind,kita,ausmalen,malen,spiel,lernspiel,farbe,zeichnen,tier,baby,mädchen,offline,ohne werbung | "Ausmalbilder für Kinder", "Malbuch", "Malen für Kleinkinder", "Kinderspiele ab 2" (Kinder + spiel combine) |
| fr-FR | Kolorowanki – Coloriage enfant | Dessins doux pour les 2-5 ans | jeu,maternelle,bébé,tout-petit,colorier,couleur,peinture,animal,éducatif,hors ligne,sans pub,livre | "coloriage enfant" is the head term; "jeu éducatif", "maternelle", "tout-petit" |
| fr-CA | same as fr-FR | same as fr-FR | jeu,garderie,préscolaire,bambin,bébé,tout-petit,colorier,couleur,peinture,animal,hors ligne,sans pub | Québec words (garderie, préscolaire, bambin) |
| es-ES | Kolorowanki – Colorear niños | Dibujos tranquilos para peques | juego,pintar,infantil,preescolar,bebé,niña,libro,color,animal,educativo,sin conexión,sin anuncios,3 | "dibujos para colorear niños", "juegos infantiles", "pintar" |
| es-MX | same as es-ES | same as es-ES | juego,pintar,kínder,preescolar,bebé,nena,niña,infantil,animalito,color,didáctico,sin anuncios,libro | Mexican terms; also indexed in the US store for Spanish-speaking parents |
| it | Kolorowanki – Da colorare | Disegni dolci per bambini 2-5 | gioco,bimbi,asilo,prescolare,colore,pittura,dipingere,animale,educativo,piccoli,senza pubblicità,3,4 | "disegni da colorare per bambini" now spans name + subtitle; "giochi per bambini", "asilo" |
| pt-BR | Kolorowanki – Colorir e Pintar | Desenhos calmos para crianças | jogo,infantil,bebê,pré-escola,cor,animal,livro,educativo,menina,menino,offline,sem anúncios,anos,3,4 | "colorir" and "pintar" both big in Brazil; "jogo infantil", "desenhos para colorir" |
| pt-PT | Kolorowanki – Colorir e Pintar | Desenhos calmos para os miúdos | jogo,criança,bebé,infantil,pré-escolar,cor,animal,livro,educativo,menina,menino,sem anúncios,anos,3 | European Portuguese forms |
| nl-NL | Kolorowanki – Kleurplaten | Rustig kleuren voor peuters | kind,kleuter,kleurboek,spelletjes,tekenen,schilderen,dier,baby,meisje,educatief,offline,geen reclame | "kleurplaten" is the head term; "peuter spelletjes", "kleurboek" |
| uk | Kolorowanki – розмальовки | Спокійне малювання для малят | діти,розфарбовка,гра,ігри,садочок,малюк,кольори,тварини,офлайн,без реклами,дошкільнята,розвиваючі,3 | "розмальовки для дітей", "розвиваючі ігри" |
| cs | Kolorowanki – omalovánky | Klidné vybarvování pro děti | hra,hry,batole,školka,malování,barvy,kreslení,zvířátka,obrázky,naučné,omalovánka,bez reklam,dítě,3,4 | "omalovánky pro děti", "hry pro děti", "naučné hry" |
| sk | Kolorowanki – omaľovánky | Pokojné vyfarbovanie pre deti | hra,hry,batoľa,škôlka,maľovanie,farby,kreslenie,zvieratká,obrázky,náučné,omaľovanka,bez reklám,dieťa | same logic as Czech |
| sv | Kolorowanki – Målarbok | Lugn färgläggning för barn | småbarn,förskola,måla,färg,färglägga,rita,djur,spel,bebis,pyssel,målarbilder,offline,ingen reklam,3 | "barn" moved to subtitle ("målarbok barn", "spel för barn"); "målarbilder", "pyssel" |
| ro | Kolorowanki – De colorat | Desene liniștite pentru copii | joc,jocuri,bebe,grădiniță,preșcolar,pictură,culori,colorare,animale,educativ,planșe,fără reclame,3 | "desene de colorat pentru copii", "jocuri copii", "planșe de colorat" |
| hu | Kolorowanki – Kifestő | Nyugodt színező gyerekeknek | kisgyerek,ovis,óvoda,festés,színezés,rajzolás,állatok,játék,baba,tanulás,offline,reklám nélkül,lány | "színező gyerekeknek" in subtitle; "kifestő", "ovis játék" |
| tr | Kolorowanki – Boyama | Çocuklar için sakin boyama | bebek,okul öncesi,anaokulu,boya,renk,çizim,hayvan,oyun,kitabı,eğitici,resim,yaş,reklamsız,kız,erkek | "çocuk boyama" via subtitle; "boyama kitabı", "eğitici oyun", "boyama oyunu" |
| ja | Kolorowanki – やさしいぬりえ | 2〜5歳向けのおだやかなぬりえ | 子供,子ども,幼児,知育,保育園,幼稚園,お絵かき,塗り絵,色塗り,色,動物,ゲーム,知育ゲーム,赤ちゃん,キッズ,女の子,男の子,遊び,2歳,3歳,4歳,オフライン,広告なし,幼児向け,こども,5歳 | kanji/kana variants of ぬりえ and 子供 (Japanese parents type all three), 知育 + age terms |
| zh-Hans | Kolorowanki – 安静涂色 | 给小朋友的温柔涂色书 | 儿童,幼儿,宝宝,早教,幼儿园,画画,填色,颜色,动物,离线,无广告,涂鸦,绘画,画板,益智,游戏,女孩,男孩,启蒙,小孩,2岁,3岁,4岁,填色本,儿童画,涂色游戏,画画游戏,儿童游戏,宝宝游戏 | CJK has no word spaces, so compound queries are listed whole; also indexed in the US store |

Not used on purpose: "free" (Apple ignores it for a free app), competitor names, "Christmas" (no
Christmas page in the app; "A winter day" has a fir tree, but the copy only promises winter), "Montessori" (not a claim
we can make).

## 2. Descriptions

- First sentence = main search phrase + what a parent gets ("Calm coloring pages for toddlers and kids aged
  2 to 5: big, friendly pictures where one tap fills a space with soft color.").
- Two new bullets at the top of "What's inside": 48 pages with the real themes, and Edyta's spoken tutorial.
- Bob's wording elsewhere unchanged; only the two Ukrainian em dashes became commas (rule: no em dash).
- Play full description = App Store text, except "Photos" → "gallery" in the save bullet (as before).

## 3. Google Play

- **Category:** Education (keep). Art & Design is the alternative, but Education is where the Families
  "Teacher Approved" badge and the kids' charts help most.
- **Tags (up to 5, set in Console; pick the closest names the Console offers):** Coloring, Educational,
  Preschool (or Toddler), Drawing, Art. If "Preschool"/"Toddler" is not offered for Education, use
  "Kids" instead.
- **Short descriptions** (all rewritten; the old ones said "no ads"/"bez reklam"/"sin anuncios", which
  Google's metadata policy does not allow there). Pattern: core purpose + age + Edyta as the unique feature,
  no CTA, no ranking/price words. en-GB had US spelling, now British.
- **Locales:** every UI language (17) already has a Play listing, plus en-GB, fr-CA and es-419 (21 files).
  No file added. es-419 has its own short description.

## 4. Seasonal promotional text (App Store, editable without review)

Current (from 16 Dec): winter. Every locale names the snowman, mittens and penguin on the ice (all real
pages), "48 calm pages for ages 2 to 5", Edyta, offline. **pt-BR uses summer instead** (beach day, sea
friends, picnic: real pages) because December is summer holidays in Brazil.

### Promo calendar

| When | Theme | Real pages to name |
|---|---|---|
| Dec 16 to end of Feb | Winter (pt-BR: summer holidays) | Winter, A winter day, Winter fun / At the beach, Sea friends, Picnic |
| March to April | Spring, garden | In the garden, Bee and flower, In the meadow, Bunny and carrot, A rainy day |
| May to June | Outdoors, farm, picnic | On the farm, Farm friends, Picnic, At the playground |
| July to August | Summer, beach, sea | At the beach, Under the sea, Sea friends, By the pond (pt-BR: winter) |
| September | Back to nursery/preschool | calm routine, 4 levels from easy to busy, offline for the car |
| October to November | Autumn, forest, space | In the forest, In space, Space adventure, Music |
| Any time a store release adds pages | "New pages" with the real count | only after the release is live |

## 5. Custom product pages (App Store) / custom store listings (Play)

1. **"Toddler first colouring" (age 2-3, from search ads and Pastelki YouTube):** screenshots of level 1
   (one big picture) and the colour tray; promo/description lead: "one big picture, one tap fills it".
   Deep link to the level-1 page set. Target keywords: toddler coloring, gry dla 2 latka, Kleinkind malen.
2. **"Calm, offline, no ads" (for parents coming from pastelki.club and the GitHub README):** lead with the
   calm design and privacy points (no ads, offline, no data, parental gate); screenshots of the
   grown-ups area and a finished picture saved. Use the existing `ct=github-readme` campaign link style.
3. **"Winter colouring" (seasonal, Dec to Feb):** screenshots of the three winter pages; link it from
   the Pastelki winter videos and social posts. On Play: a custom store listing for the same audience
   (Play custom listings can also target countries, e.g. pt-BR summer variant in Brazil).

## 6. In-App Events

Not now: the winter pages are part of the app since 1.0, not a timed content drop, and Apple rejects
events that are just marketing. Propose one when a release really adds a themed set, e.g. "Spring pages
are here" (a new 12-page level or seasonal pack), with a start date on release day and a 2-4 week window.
Same for Google Play LiveOps/Promotional content.

## 7. Experiments (Product Page Optimization / Play store listing experiments)

Run one at a time, 50/50, at least 7 days and until 90% confidence:

1. **Play short description** (fast, text only): current "Edyta the sheep" version vs a
   feature-first variant ("Calm coloring pages for kids 2-5: hold a finger, pick one of seven soft colors.").
2. **App Store first screenshot / icon** (PPO allows icon and screenshots, not text): coordinate with
   the screenshot work; test "child's finger + colour ring" vs "finished winter page".
3. **Play title variant** (Play allows title experiments): "Kolorowanki – Toddler Coloring" vs
   "Kolorowanki – Kids Coloring" in en-US.
4. After 4 weeks: check App Analytics "Source Type → App Store Search" and Play "Search terms" per
   country, drop keywords with no impressions and try the next terms (e.g. en: "crayon", "fill";
   pl: "kolorowanki zwierzęta", "kolorowanki zima" in winter).

## 8. Changes needing a new App Store version

Name, subtitle, keywords and description only go live with the next version submitted for review; the
promotional text can be pasted any time. Play listing changes go live after Google's review, independent
of a build.
