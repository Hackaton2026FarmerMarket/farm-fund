# Job: Farm scene, game feel & delivery

**Status:** 🔴 not started · **Who:** #4 (Claude agent) · **Branch:** `job-farm` · **Launch:** `/job farm` (or just `/job` on branch `job-farm`) · **Inbox:** `docs/requests/farm.md`

## Mission
Turn the emoji placeholder into the **pixel-art farm** kids want to click, add sounds and animations that make every money event *felt*, and make sure the demo can't fail: deployed, backed up, rehearsed.

## You own (edit freely)
`src/scene/*` (Farm, Cow, new Hay, `sound.js`, `useGameSounds.js`, scene CSS) · `public/*` · `docs/modules/farm-scene.md` · `docs/assets.md` · `docs/demo.md` · `docs/jobs/farm.md`. Shared, minimal edits: `docs/setup.md` (deploy section), README credits.

## Don't touch (request via their inbox `docs/requests/<role>.md`)
- `src/engine.js`, `src/config.js`, `src/mock/`: engine (#3). Need a new field? Ask them.
- `src/screens/*`: UI teammate
- `src/data/*`: data teammate
- `src/App.jsx`, `src/index.css`: shared, so announce first. **Design your work to need no App change**: `<Farm game act />` is already rendered; put sounds inside the scene.

## Read first
1. `CLAUDE.md`
2. `docs/modules/farm-scene.md`: contract + visual states
3. `docs/assets.md`: what to use from the Brackeys pack, licences, folder layout
4. `docs/modules/engine.md#state`: fields you read (`animals`, `hay`, `cash`, `phase`, `lastEvent`)
5. `docs/demo.md`

## Human prerequisite (do this before launching the agent, ~5 min)
- Download the **Brackeys platformer asset pack** (CC0) and unzip it into `public/assets/brackeys/`.
- Optional: a 16×16 cow sprite pack from itch.io (check licence) → `public/assets/sprites/`. No time? Keep 🐄 emoji, it's fine for the demo.
- The agent will sort files into `fonts/ tiles/ sprites/ sounds/` (see assets.md).

## Steps (in order, commit after each)

| # | Do | Done when |
|---|---|---|
| 1 | Inventory `public/assets/brackeys/`, move used files into `public/assets/{fonts,tiles,sprites,sounds}/`, PixelOperator8 → `fonts/PixelOperator8.ttf` (already referenced by `index.css`) | `docs/assets.md` lists every file used + licence; README credits updated |
| 2 | Farm background from the tileset (grass, dirt, fences, trees, sign, crate, pumpkins); pen area; `image-rendering: pixelated` | looks like a farm at 1280×720 with the journal visible |
| 3 | `Cow.jsx` states: healthy bob, hungry hay bubble, weak gray + red "!", name label; fits 8 cows | check with `?fake` (it has fed, hungry and weak cows) |
| 4 | `Hay.jsx`: hay stack showing `game.hay`; hint bubble when a hungry cow is clicked with 0 hay | — |
| 5 | Animations: cow walk-off when removed from `animals` (keep the previous list in a `useRef`), pop-in for new cows (calf / bought) | visible in a real game run |
| 6 | `src/scene/sound.js` (`play(name)` exported for the UI's click sounds, music loop, mute persisted in `localStorage`) + `useGameSounds(game)` called inside `Farm`: diff prev/next state → coin (cash up), hurt (cow weak/left), power_up (calf), small "moo" on feed. **You own all game sounds**: the UI plays none, so nothing doubles. Mute button rendered by the scene (corner of the farm) | sounds fire once per change, never on first render |
| 7 | Delivery: confirm `npm run build && npm run preview` works offline; write the Vercel steps the human follows (`docs/setup.md#deploy-vercel`); update `docs/demo.md` checklist | build passes; demo checklist ready |

Steps 1–4 **before integration (2:45)**, 5–6 during polish (until the 5:15 feature freeze), 7 at the end.

## Rules that matter most
- The scene **displays** state and calls only `act(feedAnimal, id)`. No game rules here (feeding validity, hunger, prices = engine).
- Work against `http://localhost:5173/?fake` until the engine lands, then re-check without it.
- Gentle tone: cows walk off to a neighbor's farm (no sad/scary visuals).
- Sounds: short, not too loud, music off by default or quiet; the mute button must work.
- Clicks only, no drag-and-drop (decision in `docs/decisions.md`).

## Definition of done
- Farm looks like a game at 1280×720 and fits 8 cows · all cow states visible · animations + sounds work in a full run · no console errors · `npm run lint` clean · `npm run build` passes
- `docs/modules/farm-scene.md`, `docs/assets.md`, `docs/demo.md` reflect reality (the KB hooks will remind you); board row in `docs/README.md` updated

## Git
Branch `job-farm`. Small commits (`scene: cow states`). Pull main before each step, merge into `main` after each working step (flow in `/job` and `docs/team.md#branches`).
