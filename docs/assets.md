# Assets

**Status:** 🟢 added · **Owner:** P3 (scene) / P4 (licences)

## Sources

| Asset | Source | Licence | Use |
|---|---|---|---|
| Tileset: ground, fences, trees, rocks, cliffs, water | SuperRetroRanch Premium v35 | check pack licence | Farm scene background |
| Coin sprite | SuperRetroRanch | check pack licence | Money gains |
| Heart sprite | SuperRetroRanch | check pack licence | Animal health |
| Cows (brown/green/purple, idle + move, 32×32) | SuperRetroRanch | check pack licence | Cows: healthy / sick / dying |
| Pigs (pink/green/purple, idle, 32×32) | SuperRetroRanch | check pack licence | Pigs: healthy / sick / dying |
| Sheep (brown/green/purple, wooly idle, 32×32) | SuperRetroRanch | check pack licence | Sheep: healthy / sick / dying |
| Birds (idle, 16×20) + nest | SuperRetroRanch | check pack licence | Chickens |
| Wheat crops (growth + icon) | SuperRetroRanch | check pack licence | Hay/feed icon |
| Building sprite | SuperRetroRanch | check pack licence | Barn / stable |
| Object sheets | SuperRetroRanch | check pack licence | Scene props |
| Background music (village.wav, field.wav) | SuperRetroRanch | check pack licence | Loop, with mute button |

### Scene crops (`public/assets/scene/`)

The pack's tiles come as 256×256 sheets. The farm scene uses small PNGs cropped from them, so CSS can show one piece without `object-position` tricks:

| File | Cropped from | Use |
|---|---|---|
| `grass.png` | `tiles/ground_01` (4,9) | Field background, tiled at 48px |
| `dirt_9.png` | `tiles/ground_01` (0–2, 3–5) | Pen floor, CSS `border-image` 9-slice |
| `fence_9.png` | `tiles/fence_01` (0–2, 1–3), rails rebuilt | Pen fence, CSS `border-image` 9-slice |
| `farmhouse.png` | `buildings/building_01` (0–3, 1–3) | Farmhouse in the center |
| `tree_*.png` | `tiles/tree_02` | Trees at the edges (green + orange) |
| `rock_1/2.png` | `tiles/rock_01` | Decoration |
| `well`, `barrel*`, `lamp` | `objects/objects_01/02` | Decoration around the house |
| `hay.png` | `crops/wheat/icon` frame 5 | Hay counter + hungry bubble |
| `coin_spin.png` | `objects/coins/coin_01` (8 frames) | Spinning coin on the Stocks & Bank board |
| `sign_*`, `crate`, `bench`, `sack`, `chest` | `objects/objects_01` | Props |
| `crops/*.png` | ripe frame of each `crops/<name>/growth_basic` strip (+ `wheat` frame 6 = haystack, `tallgrass` frame 4) | Vegetable plots, bushes, tall grass |
| `critters/*.png` | `animals/{bunnies,cats,mouses,birds,egg}` (16×20; move strips = 4 frames) | Wild animals in the decor layer |
| `critters/{pig,pig_black,piglet,sheep,sheep_brown,lamb}_walk.png` | `animals/pigs/pig_01/{pink,black}`, `animals/sheeps/sheep_01/{lightgrey_lightgrey,darkbrown_lightgrey}` move right (32×32, lamb 16×16) | Decorative animals in the Pigs/Sheep pens (+ `pig_orange`, `piglet_black`, `sheep_tan`, `lamb_brown`, `fox_walk`) |
| `critters/farmer.png` | `characters/males/male_01` hat: walk (rows 0-3) + water (4-7) + idle ×3 (8-11), 3 frames of 32×32 per row | The farmer |
| `critters/egg_wobble.png` | `animals/egg/move` (4 frames) | Eggs in the nests |
| `public/assets/fonts/PixelOperator8(-Bold).ttf` | Brackeys platformer pack (CC0; SuperRetroRanch only ships Roboto) | UI font (`--pixel` in index.css) |

### Licence

SuperRetroRanch Premium licence: commercial and non-commercial use and modifications are allowed; **redistributing the assets themselves is not** (even modified), and the author asks for credit to *Gif*. Keep the repo private if it contains the raw pack, and credit "Gif" in the README.

### Animal health states

Each animal (except birds) has 3 color variants to show health:

| State | Color | Meaning |
|---|---|---|
| Healthy | brown (cow/sheep) / pink (pig) | Fed this year |
| Sick | green | Underfed 1 year |
| Dying | purple | Underfed 2 years in a row → leaves the farm |

### Death-cutscene + computer packs (downloaded 2026-11-29, ⚠️ licence TBD)

External packs Ariane downloaded; **source/licence still to confirm before the demo** (ask Ariane for the itch.io/OpenGameArt links, then fill this in).

| Folder | Files | Use | Licence |
|---|---|---|---|
| `graveyard/` | gravestones, zombie hand, shovel, stones, fences, flowers, trees, `parallax/bg.png` (night cemetery), tileset | **Death cutscene** (RIP tombstone, dark B&W backdrop) | "2D 16px Graveyard" by **segart** (itch.io) — verify terms |
| `gore/blood_splatter.png` | 7-frame red blood splat (224×32) | **Death cutscene** — the splat (stays red / Sin City) | **CC0** — OpenGameArt "Simple blood splatter" |
| `gore/sting.wav` | deep horror hit ("Bassy 11") | **Death cutscene** — the sting on death | **CC0** — OpenGameArt "Horror Hit Soundpack 1" |
| `computer/plant/` | `Computer Plant *.png` | Decoration for the **Computer modal** (UI/Soukaina's screen) | ⚠️ TBD (ask Ariane) |
| `computer/icons/` | `buttons.png`, `file_icons.png`, `panels.png` | Icons for the **Computer modal** (UI/Soukaina's screen) | ⚠️ TBD (ask Ariane) |

## Where files go

```
public/assets/
├── fonts/
├── tiles/                        ← ground, fences, trees, rocks, water PNGs
├── sprites/
│   ├── cow/                      ← brown (healthy), green (sick), purple (dying)
│   ├── pig/                      ← pink (healthy), green (sick), purple (dying)
│   ├── sheep/                    ← brown (healthy), green (sick), purple (dying)
│   ├── bird/                     ← idle + nest
│   ├── crops/                    ← wheat growth + icon
│   ├── coin.png
│   ├── heart.png
│   ├── building.png
│   ├── objects_01.png
│   └── objects_02.png
├── graveyard/                   ← death-cutscene pack (tombstones, zombie hand, night bg) — segart (itch.io)
├── gore/                        ← blood_splatter.png + sting.wav (CC0, death cutscene)
├── computer/                    ← Computer-modal pack (plant + icons), UI's screen — licence TBD
└── sounds/
    ├── music_lite.wav           ← mono 16kHz ~2MB (big originals removed)
    └── moo.ogg                  ← real cow moo (CC BY-SA 3.0, see Credits)
```

Reference them from code as `/assets/...` (Vite serves `public/` at the root). Pixel art: add `image-rendering: pixelated` when scaling.

## Credits

Keep the README "Credits" section updated with every external asset and its licence.

- **Cow moo** (`public/assets/sounds/moo.ogg`): "Mudchute cow 1" by Secretlondon, via Wikimedia Commons, licensed **CC BY-SA 3.0** — https://commons.wikimedia.org/wiki/File:Mudchute_cow_1.ogg . Downsampled music loop is from the SuperRetroRanch pack (check its licence).
- **Pig oink, sheep baa, hen cluck** (`public/assets/sounds/{oink,baa,cluck}.mp3`): SoundBible.com sounds #1220, #1012, #1022, licensed **CC BY 3.0** (Attribution 3.0, per `src/scene/sound.js`). ⚠️ Author names still to add: CC BY requires them.
- **README media** (`.github/readme/`): screenshots and GIFs of the running game and of `pitch.html` (rendered in English), regenerated from real engine states. They show the game, not the raw sprite sheets.
- **Death cutscene** — blood: "Simple blood splatter" (**CC0**, OpenGameArt); sting: "Horror Hit Soundpack 1" (**CC0**, OpenGameArt); tombstone/graveyard: "2D 16px Graveyard" by **segart** (https://segart.itch.io/2d-16px-graveyard-tileset — confirm terms).

### Pitch deck (`public/pitch.html`)

A self-contained 13-slide pitch (no build, no JS library, no network) that reuses the scene sprites, `PixelOperator8` and the game's colours via relative `assets/...` paths. Served at `/pitch.html` by `npm run dev` and `npm run preview` (Vite copies `public/` into `dist/`). Keys: → / Space / click = next, ← = back, F = fullscreen; `#N` in the URL opens slide N. "Open the game" on the demo slide links to `./`. It carries the "Gif" credit on the "Thank you" slide.

- **Slide 1** is a living farm at 3× scale: the card drops in, props pop in one by one (replays each time the slide opens), animals walk and turn inside the fence (`.roam` track + `.face` walker, `wander`/`face` keyframes), coins rise from the pen, birds fly over, chickens peck, a cat sleeps on the bench.
- **Slide 13 (appendix)** is the asset library: every scene sprite and tile, animated at its real frame count. It's rendered from the `ASSETS` list in the page's script, so add a new sprite there to show it.

### News basket sprites (`public/assets/news/`)

- `plane.png`: `ship_0005.png` from Kenney "Pixel Shmup" (Ships), licence **CC0** (see the pack's `License.txt`). Rotated 90° in CSS to fly right.
- `newspaper_filled.png`, `newspaper_blank.png`: pixel newspaper sprites supplied by the team (from Downloads: `FilledNewspaper_New2.png`, `BlankNewspaper_New_1.png`); **source/licence to confirm** before publishing. The blank one is the 9-slice background of the two news pages; the filled one is in the farm basket and on the plane banner.

- `newspaper_*_small.png`: the same two sprites box-downscaled to 12×14 px so the papers in the farm basket use the same 3 px-per-pixel grid as `basket.svg`.

**Last updated:** 2026-11-30 — README credits table (all external assets) + SoundBible animal sounds listed; death cutscene assets wired (graveyard, CC0 blood + sting; computer packs licence-TBD); pitch deck; news basket sprites (plane, newspapers, basket).
