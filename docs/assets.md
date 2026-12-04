# Assets

**Status:** 🟢 the team's own 8-bit art, 186 SVG sprites in `public/assets/` · **Owner:** #4 (scene)

## Our own art

Every sprite, tile and icon in the game was **drawn from scratch for Farm Fund** by the team: no pixel is traced from or derived from SuperRetroRanch, Kenney or any company's real logo. Because the team owns it, it ships in this public repository. (The hackathon build used the *SuperRetroRanch* pack by Gif, which may not be redistributed; it has been fully replaced.) **Licence:** the team's to choose; CC0 would match the font.

Each file is an SVG drawn at **4× its native pixel size** with `shape-rendering="crispEdges"`, so it stays sharp at any whole-number scale. Animation strips put frames side by side, left to right, at the size in their name (`cow-walk-32x32-4f` = four 32×32 frames). Each folder has a `README.md` with its usage notes.

| Folder (`public/assets/…`) | What | Used in the game |
|---|---|---|
| `animals/` | Idle stills of cow, pig, sheep, chicken in 3 health states (`-sick`, `-weak`) + calf | HUD, shop rows, death cutscene (`-weak`) |
| `animation-strips/` | 4-frame walks for every animal and health state, coin spin, farmer idle / walk / wave, news plane, duck, bee, rain/snow, … | Animals in the pens, ducks and bees, farmer, news plane, pitch deck |
| `icons/` | 27 objects at 16×16: coin, hay, heart, crate, sign-wheat, calendar, computer, news-basket, newspaper, vet, milk, egg, star, sound on/off, hay and heart speech bubbles, … | HUD, bottom bar, shop, events, recap, mute button, farm computer |
| `companies/` | One mark per company (a mascot object, never the real logo) | Farm computer rows, via `logo` in the data (`docs/database.md`) |
| `farm/` | Farmhouse, trees, bush, well, haystack, barrel, gravestone, farmer, crops | Farm scene, game over, pitch deck |
| `farmland/` | Movable plot tiles, growth stages for 6 crops, seed packets, tools | The vegetable plot (`plot-watered` + `*-3-ripe`); the rest is the FarmPlot kit ([feature-ideas.md](feature-ideas.md)) |
| `tiles-and-ui/` | Grass and dirt tiles, 9-slice fence, panel, buttons, tab | Field, pen floors and fences, news page |
| `weather-and-seasons/`, `market/`, `loans/`, `insurance/`, `badges/`, `news-desk/`, `expansion/` | Starter sets for seven possible features | Not in the game yet ([feature-ideas.md](feature-ideas.md)); the pitch deck uses a few badges. Ducks and bees from `animation-strips/` roam the farm as wildlife |

**In code, never hard-code a path:** use the helpers in `src/scene/art.js` (`icon('hay')`, `farm('tree')`, `animalStill(type, health)`, `animalWalk(type, health)`, `companyLogo(logo)`, …). CSS backgrounds (grass, dirt, fence, farmer, news page) use the paths directly.

## Pixel-art rules

New sprites must follow these:

1. **One palette**: only the 27 `px-*` colours of the design system (≈8 per sprite).
2. **A 1px `#3b2f22` outline** around every silhouette; inner details 1px, never anti-aliased.
3. **Light from the top-left**: highlights top-left, shading bottom-right.
4. **Native grids**: icons 16×16, animals 32×32 (chicken 16×16, calf 24×24), characters 16×24, props 16/24/32/48 px, 1px transparent margin.
5. **Whole-number scales only** (×2 on the farm, ×4 for hero shots; ×1.5 for 24px HUD icons is the one exception) and always `image-rendering: pixelated`.
6. **Health is a palette swap, not a new drawing**: natural = healthy, green body (`#d9efb4`) = sick or recovering, lilac (`#ece0f7`) = weak (went hungry).
7. **Never round, blur or rotate a sprite.** Flip with `scaleX(-1)` to face left.

## What changed when the pack was replaced (2026-12-03)

- Animals: one walk strip per type **and** health, so pigs, sheep and chickens now change colour with health like the cows (no more CSS hue filter). Chickens walk instead of pecking.
- Wildlife: the pack's bunnies, cats, mouse, fox and birds are gone; a few ducks waddle around and bees fly over.
- Props: tall grass and berries → bushes, rocks → bushes, lamp → a wheat sign, bench/sack → barrel and seed bag, nests → eggs on the floor.
- Farmer (redrawn 2026-12-04, cuter: big sparkly eyes, rosy cheeks, straw hat): three strips, `farmer-idle-16x24-4f` (breathes + blinks), `farmer-walk-16x24-4f` (a bouncy front-facing walk) and `farmer-wave-16x24-2f` (waves hello in the tutorial). On the farm he walks the same 24s path and switches strips when he stops; he faces the player, so no flipping.
- Farm computer: one still sprite (the old 3-frame plant computer animation is gone).
- News: basket + newspaper icons; the news page is the panel 9-slice with a masthead; the plane strip already faces right (no rotation).
- Death cutscene and game over: no graveyard backdrop, blood or zombie hand any more (no art for them, and the design rule is "told gently"). A CSS night sky with a moon over grass tiles, the animal's `-weak` sprite, and the new gravestone with flowers.

## Not in this repository

| Asset | Source | Licence |
|---|---|---|
| Font `public/assets/fonts/PixelOperator8(-Bold).ttf` (referenced by `src/index.css` and `pitch.html`; falls back to monospace) | "Pixel Operator" by Jayvee Enaguas | CC0 |
| Cow moo `sounds/moo.ogg` | "Mudchute cow 1" by Secretlondon, Wikimedia Commons | CC BY-SA 3.0 |
| Pig oink, sheep baa, hen cluck `sounds/{oink,baa,cluck}.mp3` | SoundBible.com #1220, #1012, #1022 | CC BY 3.0 |
| Music loop `sounds/music_lite.wav` | SuperRetroRanch pack | not redistributable |
| Death sting `gore/sting.wav` | "Bassy 11", Horror Hit Soundpack 1, OpenGameArt | CC0 |

`sound.js` synthesizes every sound when its file is missing, so the game is fully playable without them.

## README media (`.github/readme/`)

Screenshots and GIFs of the running game and of `pitch.html` (rendered in English), regenerated from real engine states with the new art. `slide-stack.png` has no sprites and was kept.

## Pitch deck (`public/pitch.html`)

Self-contained 9-slide deck (no build, no library, no network) that reuses the sprites via relative `assets/...` paths. Slide 1 is a living farm at 3×; the last slide is the asset library, rendered from the `ASSETS` list in the page's script (add a sprite there to show it).

**Last updated:** 2026-12-04 — the farmer redrawn cuter with idle, walk and wave strips (186 sprites). Before: 2026-12-03 — the SuperRetroRanch pack and every other external image replaced by the team's own 186-sprite 8-bit set (shipped publicly); `src/scene/art.js`; gentle death cutscene; README media regenerated.
