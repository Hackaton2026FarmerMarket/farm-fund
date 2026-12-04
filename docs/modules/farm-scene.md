# Farm scene

**Status:** 🟢 pixel-art farm (the team's own sprites) + sound (synth SFX, real moo, music loop, mute) + ≤5s death cutscene when a cow leaves · **Owner:** #4 (branch `job-farm`) · Files: `src/scene/Farm.jsx`, `Animal.jsx`, `Decor.jsx`, `Sprite.jsx`, `art.js`, `Farm.css`, `MuteButton.jsx`, `useGameSounds.js`, `sound.js`, `DeathCutscene.jsx`, `scene.css`

## Purpose
The heart of the screen: a pixel-art farm with cows in a pen that kids click to feed. It makes "needs first" something the player *does*.

## Contract
```jsx
<Farm game={game} act={act} onOpenComputer={fn} />  // field, pens, props, board, hay; runs useGameSounds + death cutscene
<Animal animal={animal} onClick={fn} />             // onClick → act(feedAnimal, animal.id)
<DeathCutscene animals={[animal, …]} onDone={fn} />          // ≤5s gentle B&W cutscene, auto-dismiss
```
Engine calls: `feedAnimal(state, id)` (click an animal) and `feedType(state, type)` (the pen's **Feed all** button, shown while some animal of that pen is hungry). Feeding rules (hay needed, already fed) live in the engine; the scene just clicks.

**Death cutscene:** `Farm.jsx` diffs `game.animals` (useRef); for the animals that leave it shows ONE `DeathCutscene` with all of them (one victim and one tombstone each, sized to fit) — black & white CSS night sky with a moon over grass tiles, the animal's `-weak` sprite fading, a gravestone with flowers rising with "R.I.P. <name>", a sting. No blood (told gently, like the rest of the game). Gated by `GORE` (ON by default per the team's reversal of "animals never die"; `?soft` = off). Art: `animals/*-weak.svg` + `farm/gravestone.svg`.

**Sound:** `sound.js` plays real samples (`moo.ogg` CC BY-SA on feed, `sting.wav` CC0 on death) with synth fallback; `music_lite.wav` loop; `MuteButton` + `useGameSounds(game)` diff. Scene owns all sound.

## Reads from state
`animals[]` (`id, name, fed, weak`), `hay`, `phase`.

## Rules (visual states)
| Cow state | Look |
|---|---|
| healthy & fed | bobs gently |
| hungry (`!fed`) | hay bubble above the head |
| sick / recovering | green palette swap (`-sick` strip) + pulsing heart |
| weak (`weak`) | lilac palette swap (`-weak` strip), walks slower + pulsing heart |
| leaves (removed from `animals`) | optional walk-off animation before disappearing |
| new (calf / bought) | optional pop-in |

One click = one bale. **Clicks, not drag-and-drop** (faster to build, reliable on trackpads during the demo).

## UI
Layout (inside `.farm-area`, between the HUD and the bottom bar):
- **Field:** tiled `tiles-and-ui/grass-tile.svg` at 3× (48px) + soft radial-gradient patches.
- **Farmhouse** (48×40 at 4×) centered, with a "Farm" plaque; a wheat sign, the well and two barrels around it.
- **4 pens** (35% × 34%) around the house: Cows top-left, Pigs top-right, Sheep bottom-left, Chickens bottom-right. Each pen = repeated dirt tile (`background`) + fence 9-slice on top (`border-image … 33.334% / 24px round`) + a wooden sign "Label N". Every pen shows its **real** animals only (the count is the truth). Pigs, sheep and chickens follow the motion templates `PEN_CRITTERS` in `Decor.jsx` (by index), drawn with `animalWalk(type, health)`; eggs sit on the Chickens pen floor.
- **Sprite strips** (`Sprite.jsx`): a one-frame window with the strip `<img>` inside, slid left with `translateX(-100%)` and `steps(N)` (classes `sprite__strip--2/3/4`). **No CSS variables inside keyframes or timing functions** (Safari slides or flickers with them); per-animal movement keyframes are generated with literal values in `Decor.jsx`.
- **Game cows roam their pen** like the decorative animals: each walks back and forth in its own lane (4 lanes × 3 rows), using the 4-frame walk strip of its health (`animalWalk('cow', healthOf(a))`); no name label (name in the tooltip). Hungry animals carry the `bubble-hay` speech bubble and weak ones walk slower; **hovering a cow pauses it** so it's easy to click. Colour = health (palette swap): natural healthy, green sick or recovering, lilac weak.
- **Farmer** (`Farmer` in `Decor.jsx`, strips `farmer-walk-16x24-4f` and `farmer-idle-16x24-4f` at 3×, stacked): waits by the door, walks down to the vegetable plot, stops at two spots, walks back. 24s CSS loop: `farmer-path` moves him, `farmer-walking` / `farmer-standing` show the walk strip while he moves and the idle strip (breathe + blink) while he stands. He faces the player, so no flipping.
- **Farm computer** (`icons/computer` at 4×) between the two right pens → `onOpenComputer`. **News basket** (`icons/news-basket` + three `icons/newspaper`) on the left.
- **Hay counter** bottom center.
- **6 trees (2 autumn) + 2 bushes** at the edges (decoration, `pointer-events: none`).
- **Decor layer** (`src/scene/Decor.jsx`, no game state, not clickable): a vegetable plot below the house (watered farmland tiles with ripe corn and tomatoes), bushes, pumpkins, a barrel, crates and a seed bag, haystacks; wildlife animated in CSS only: 6 ducks waddling, 3 bees flying across. Positions/timings are data arrays at the top of the file.
- Art: the team's own sprites in `public/assets/<group>/`, always through the helpers in `src/scene/art.js` (see [assets.md](../assets.md)). Styles in `src/scene/Farm.css`.
- Pen layout fits 12 cows (`maxCows`): 3 rows × 4 lanes.
- Hay stack shows bales in stock.
- Sounds: **the scene owns all game sounds** (`useGameSounds` diffs state): hurt when a cow gets weak/leaves, power_up on calf, coin on gains. Screens play none; they may call the exported `play()` for click sounds.
- Hint when clicking a hungry cow with 0 hay: "Buy hay at the 🏪 shop first" (check `game.hay === 0` for display only).

## Edge cases
- Clicking a fed cow does nothing (engine returns same state); maybe a happy "moo".
- During `event` / `results` phases the popup covers the farm; clicks shouldn't matter.

## Open questions / TODO
- [x] Sprites: the team's own cows/pigs/sheep/chickens in 3 health states (replaced SuperRetroRanch, 2026-12-03).
- [x] Animals have a `type`: every pen shows its real animals.
- [ ] Detect "cow left" for animation: compare previous `animals` ids in a `useRef`.

- 2026-11-29: `Animal.jsx` shows sick/recovering cows green (sick/healing cows use the green sprite, class `animal--sick`).

- 2026-11-29: `Farm.jsx` renders a news basket button (left of the farmhouse) with an unread badge from `game.newsAlert`; styles `.farm__basket*` in `Farm.css`. Opens the news book (news-basket.md).

- 2026-12-03: all art replaced by the team's own SVG sprites (`art.js`); health strips for every animal; ducks and bees as wildlife; gentle death cutscene; mute button uses the sound icons.

**Last updated:** 2026-12-04 — cuter farmer: walk strip while he moves, idle strip (breathe + blink) while he stands. Before: the team's own 8-bit art everywhere (`src/scene/art.js`), health palette swap for every animal, gentle death cutscene.
