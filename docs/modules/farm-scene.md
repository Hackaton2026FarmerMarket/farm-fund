# Farm scene

**Status:** 🟢 pixel-art farm + sound (synth SFX, real moo, music loop, mute) + ≤5s death cutscene when a cow leaves · **Owner:** #4 (branch `job-farm`) · Files: `src/scene/Farm.jsx`, `Animal.jsx`, `Decor.jsx`, `Sprite.jsx`, `Farm.css`, `MuteButton.jsx`, `useGameSounds.js`, `sound.js`, `DeathCutscene.jsx`, `scene.css`

## Purpose
The heart of the screen: a pixel-art farm with cows in a pen that kids click to feed. It makes "needs first" something the player *does*.

## Contract
```jsx
<Farm game={game} act={act} onOpenComputer={fn} />  // field, pens, props, board, hay; runs useGameSounds + death cutscene
<Animal animal={animal} onClick={fn} />             // onClick → act(feedAnimal, animal.id)
<DeathCutscene animals={[animal, …]} onDone={fn} />          // ≤5s B&W/blood cutscene, auto-dismiss
```
Engine calls: `feedAnimal(state, id)` (click an animal) and `feedType(state, type)` (the pen's **Feed all** button, shown while some animal of that pen is hungry). Feeding rules (hay needed, already fed) live in the engine; the scene just clicks.

**Death cutscene:** `Farm.jsx` diffs `game.animals` (useRef); for the animals that leave it shows ONE `DeathCutscene` with all of them (one victim and one tombstone each, sized to fit) — grayscale night graveyard, red blood splat (Sin City), tombstone "R.I.P. <name>", zombie hand, horror sting. Gated by `GORE` (ON by default per the team's reversal of "animals never die"; `?soft` = gentle). Assets: `public/assets/gore` + `graveyard`.

**Sound:** `sound.js` plays real samples (`moo.ogg` CC BY-SA on feed, `sting.wav` CC0 on death) with synth fallback; `music_lite.wav` loop; `MuteButton` + `useGameSounds(game)` diff. Scene owns all sound.

## Reads from state
`animals[]` (`id, name, fed, weak`), `hay`, `phase`.

## Rules (visual states)
| Cow state | Look |
|---|---|
| healthy & fed | bobs gently |
| hungry (`!fed`) | hay bubble above the head |
| weak (`weak`) | gray + red "!" |
| leaves (removed from `animals`) | optional walk-off animation before disappearing |
| new (calf / bought) | optional pop-in |

One click = one bale. **Clicks, not drag-and-drop** (faster to build, reliable on trackpads during the demo).

## UI
Layout (inside `.farm-area`, between the HUD and the bottom bar):
- **Field:** tiled `grass.png` + soft radial-gradient patches.
- **Farmhouse** centered, with a "Farm" plaque; lamp, well and barrels around it.
- **4 pens** (35% × 34%) around the house: Cows top-left, Pigs top-right, Sheep bottom-left, Chickens bottom-right. Each pen = dirt 9-slice (`border-image`) + fence 9-slice on top + a wooden sign "Label N". Animals without a `type` go to the cow pen (the engine only has cows today). While the engine has none of a type, its pen shows **decorative** animals (`PEN_AMBIENT` in `Decor.jsx`: 4 pigs + 3 piglets, 4 sheep + 3 lambs, 8 hens + 2 nests), not clickable, and the sign drops the count. As soon as the engine adds animals of that type, the real (clickable) ones replace them.
- **Sprite strips** (`Sprite.jsx`): a one-frame window with the strip `<img>` inside, slid left with `translateX(-100%)` and `steps(N)` (classes `sprite__strip--2/3/4`). **No CSS variables inside keyframes or timing functions** (Safari slides or flickers with them); per-animal movement keyframes are generated with literal values in `Decor.jsx`.
- **Game cows roam their pen** like the decorative animals: each walks back and forth in its own lane (4 lanes × 3 rows), using the pack's 4-frame move strip; no name label (name in the tooltip). Hungry cows carry a hay bubble and walk slower; **hovering a cow pauses it** so it's easy to click. Colour = health: brown healthy, green weak, purple weak and unfed.
- **Farmer** (`Farmer` in `Decor.jsx`, sheet `critters/farmer.png`): idles by the door, walks down to the corn plot, waters two spots, walks back. 24s CSS loop (`farmer-path` moves him, `farmer-pose` picks the row: walk/water/idle × direction); walk cycle uses the 3 frames as 1-2-3-2.
- **Stocks & Bank board** (spinning coin) between the two right pens → `onOpenComputer`.
- **Hay counter** bottom center.
- **6 trees + 2 rocks** at the edges (decoration, `pointer-events: none`).
- **Decor layer** (`src/scene/Decor.jsx`, no game state, not clickable): 2 vegetable plots (top center, below the house), tall grass, berry bushes, pumpkins, bench/crates/sacks, haystacks by the hay counter, a nest with eggs; wild animals animated in CSS only: 2 bunnies and a mouse roaming, a cat walking + one sleeping + one sitting, 3 pecking hens, 2 birds flying across. Positions/timings are data arrays at the top of the file.
- Art: SuperRetroRanch crops in `public/assets/scene/`, see [assets.md](../assets.md). Styles in `src/scene/Farm.css`.
- Pen layout fits 12 cows (`maxCows`): 3 rows × 4 lanes.
- Hay stack shows bales in stock.
- Sounds: **the scene owns all game sounds** (`useGameSounds` diffs state): hurt when a cow gets weak/leaves, power_up on calf, coin on gains. Screens play none; they may call the exported `play()` for click sounds.
- Hint when clicking a hungry cow with 0 hay: "Buy hay at the 🏪 shop first" (check `game.hay === 0` for display only).

## Edge cases
- Clicking a fed cow does nothing (engine returns same state); maybe a happy "moo".
- During `event` / `results` phases the popup covers the farm; clicks shouldn't matter.

## Open questions / TODO
- [x] Sprites: SuperRetroRanch cows/pigs/sheep/birds.
- [ ] Engine has only cows: Pigs, Sheep and Chickens pens show decorative animals until animals get a `type` (engine contract change, #3).
- [ ] Detect "cow left" for animation: compare previous `animals` ids in a `useRef`.

- 2026-11-29: `Animal.jsx` shows sick/recovering cows green (sick/healing cows use the green sprite, class `animal--sick`).

- 2026-11-29: `Farm.jsx` renders a news basket button (left of the farmhouse) with an unread badge from `game.newsAlert`; styles `.farm__basket*` in `Farm.css`. Opens the news book (news-basket.md).

**Last updated:** 2026-11-29 — added sound (synth SFX + real moo + music + mute) and a ≤5s death cutscene (B&W graveyard, red blood, R.I.P., sting) gated by `GORE`.
