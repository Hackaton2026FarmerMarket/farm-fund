<div align="center">

<img src=".github/readme/hero.gif" width="100%" alt="Farm Fund: an animated pixel-art farm with cows, sheep and pigs walking in a pen while gold coins rise out of it. The opening slide of our pitch deck.">

<h3>A pixel-art farm game that teaches kids to manage money<br>with the <em>real</em> stock market of 2002–2011, without ever telling you the year.</h3>

<a href="#-run-it-locally"><img src="https://img.shields.io/badge/React-19-5a9e3e?style=for-the-badge&logo=react&logoColor=white&labelColor=3b2f22" alt="React 19"></a>
<a href="#-run-it-locally"><img src="https://img.shields.io/badge/Vite-8-5a9e3e?style=for-the-badge&logo=vite&logoColor=white&labelColor=3b2f22" alt="Vite 8"></a>
<a href="#-tested-not-just-demoed"><img src="https://img.shields.io/badge/tests-47_passing-5a9e3e?style=for-the-badge&logo=nodedotjs&logoColor=white&labelColor=3b2f22" alt="47 tests passing"></a>
<a href="#-under-the-hood"><img src="https://img.shields.io/badge/backend-none-d9a420?style=for-the-badge&labelColor=3b2f22" alt="No backend"></a>
<a href="#-how-4-people-and-their-ai-agents-built-it-in-6-hours"><img src="https://img.shields.io/badge/built_in-6_hours-d9a420?style=for-the-badge&labelColor=3b2f22" alt="Built in 6 hours"></a>

**[The idea](#-the-idea)** · **[A year on the farm](#-a-year-on-the-farm)** · **[Screens](#-screens)** · **[Under the hood](#-under-the-hood)** · **[Run it](#-run-it-locally)** · **[Pitch deck](#-the-pitch-deck)** · **[Team](#-team)** · **[Credits](#-credits)**

</div>

> [!IMPORTANT]
> **This is the public showcase of Farm Fund.** It holds the full code, docs and tests, but **no asset files**: no sprites, sounds, music or fonts. The game uses the *SuperRetroRanch* pixel-art pack by **Gif**, whose licence allows using it in the game but not sharing the files. So the playable version, with all the art, lives in our team's private repository. The GIFs and screenshots below are the real game, and every artist is credited in [Credits](#-credits).

> ### ✋ Raise your hand if you've ever thought: *“I should have bought Bitcoin when I was 10.”*
>
> **Farm Fund** sends you back. You're 25, you own a small farm and **$10,000**, and the market in front of you is the real one from 2002 to 2011: the dot-com hangover, the mad-cow crisis, the first iPhone, Lehman Brothers, the flash crash. You don't know the date, though, so hindsight can't help you. You only have the news, your animals, and your own judgment.

<table align="center">
  <tr>
    <td align="center"><h3>6 h</h3><sub>from empty repo<br>to live demo</sub></td>
    <td align="center"><h3>4</h3><sub>people, each with<br>their own AI agent</sub></td>
    <td align="center"><h3>12</h3><sub>real companies,<br>real yearly returns</sub></td>
    <td align="center"><h3>10</h3><sub>hidden years,<br>41 news stories</sub></td>
    <td align="center"><h3>47</h3><sub>tests on a<br>pure game engine</sub></td>
    <td align="center"><h3>0</h3><sub>backends, APIs<br>or game engines</sub></td>
  </tr>
</table>

---

## 🌱 The idea

We rarely practice money decisions before they get expensive. Saving, diversifying, keeping an emergency fund, inflation: school teaches them as **rules to memorize**, never as **choices to live**. So we built a farm where you live them.

- **You start right away**: age 25, $10,000, 3 cows, 2 pigs, 2 sheep and 3 chickens. No setup screen.
- **Each turn is one year.** Read the news, feed your animals, then choose: buy animals, save at 3%, or invest in the companies on the farm computer.
- **The companies are real, with kid-friendly names.** *Shiny Fruit*, *Searchy*, *BerryPhone*, *Royal Piggy Bank*… Their yearly returns are the **real annual price performance** of the actual stocks.
- **The calendar is never shown.** The screen only says *Year 4 · Age 28*. You reason from clues like a real investor, not from memory.
- **At 35 you retire**, and the game explains *why* you reached your goal or missed it, using what *you* did.

<div align="center">
  <img src=".github/readme/gameplay.gif" width="100%" alt="Gameplay recording: a BREAKING NEWS bubble about a mad-cow crisis, the player feeds every pen, opens the farm computer, buys Shiny Fruit shares, a calf is born mid-year, and the year recap shows every company going up.">
  <br>
  <sub><b>Real gameplay, Year 2.</b> The mad-cow crisis breaks · feed every pen · buy <i>Shiny Fruit</i> on the farm computer · a calf is born · one year later, the market has bounced back.</sub>
</div>

### What makes it more than a budgeting quiz

| | |
|---|---|
| 🗓️ **The year is hidden, by design** | Real data plus no dates means no hindsight. A test scans **every player-facing string** in the database for a four-digit year, so a careless news text can't leak the answer. |
| 🌾 **Needs first, taught by consequence** | Nothing is locked behind a "feed first" rule. If you skip the hay, an animal gets sick. If you skip the vet, she doesn't make it (told gently, it's a kids' game). You learn the lesson by living it, not by hitting a wall. |
| 📰 **Clues, never answers** | 41 undated news stories, sorted into *tech / energy / world*, plus a **BREAKING NEWS** bubble on the big years. They hint at what's coming but never say it. |
| 🧾 **A debrief written about *your* game** | The engine tracks what you did (all-in bets, idle cash, forced sales, untreated animals, the growth your goal needed) and turns your worst habits into reasons and short lessons. |
| 🎲 **Same game, every time** | The scenario is deterministic, so a whole class can play the same market and compare results. Everywhere else, randomness comes from a seeded generator stored in the state. |

---

## 🔁 A year on the farm

<div align="center">
  <img src=".github/readme/slide-year.png" width="100%" alt="Pitch slide: One turn = one year in the farmer's life. 1 Read, 2 Feed (or they get sick), 3 Decide, 4 Surprise, 5 Results.">
</div>

```mermaid
stateDiagram-v2
    direction LR
    [*] --> Year
    Year --> Event : Next year
    Event --> Results : One year later
    Results --> Year : age + 1
    Results --> Retirement : age 35
    Results --> GameOver : no animal left
    Retirement --> [*]
    GameOver --> [*]
```

| Phase | What you do | Engine calls |
|---|---|---|
| **Year** | Read the news basket, buy hay, feed each pen, buy or sell shares, move money to the bank | `readNews` · `buyHay` · `feedType` · `buyShares` · `sellStock` · `deposit` |
| **Event** | Deal with a mid-year surprise: a calf, twins, a drought, the county fair, or a sick cow and a vet bill | `midYearEvent` · `treatAnimal` · `skipTreatment` |
| **Results** | One year later: farm produce, interest, every holding *before → after*, inflation, your new age | `endYear` |
| **Retirement / Game over** | At 35 you get the debrief. If your last animal is gone, the game ends early | `continueGame` · `summarize` · `summarizeGameOver` |

---

## 📸 Screens

<table>
  <tr>
    <td width="50%"><img src=".github/readme/screen-tutorial.png" alt="Tutorial: the farmer welcomes you to the farm"></td>
    <td width="50%"><img src=".github/readme/screen-farm.png" alt="The farm: four pens, every hungry animal shows a hay bubble"></td>
  </tr>
  <tr>
    <td align="center"><sub><b>Tutorial.</b> The farmer walks you through your first year.</sub></td>
    <td align="center"><sub><b>The farm.</b> Four pens. Every hungry animal shows a hay bubble.</sub></td>
  </tr>
  <tr>
    <td><img src=".github/readme/screen-breaking.png" alt="BREAKING NEWS: Lemon Brothers goes bankrupt"></td>
    <td><img src=".github/readme/screen-news.png" alt="The news basket, sorted into tech, energy and world"></td>
  </tr>
  <tr>
    <td align="center"><sub><b>Breaking news.</b> The big years interrupt your farm, like TV does.</sub></td>
    <td align="center"><sub><b>The news basket.</b> Clues sorted into tech / energy / world.</sub></td>
  </tr>
  <tr>
    <td><img src=".github/readme/screen-computer.png" alt="The farm computer: stocks with price, last year's change, holdings, and buy steppers"></td>
    <td><img src=".github/readme/screen-event.png" alt="Mid-year event: a cow hurt her leg and there is no cash for the vet"></td>
  </tr>
  <tr>
    <td align="center"><sub><b>The farm computer.</b> Share price, last year's change, what you own, and the bank.</sub></td>
    <td align="center"><sub><b>Mid-year surprise.</b> The vet wants 1,500 in cash. You have 1,494…</sub></td>
  </tr>
  <tr>
    <td><img src=".github/readme/screen-results.png" alt="Year 7 recap: the crash, every holding before and after, total stocks down 49%"></td>
    <td><img src=".github/readme/screen-end.png" alt="Retirement day: what happened, good to know, your fortune"></td>
  </tr>
  <tr>
    <td align="center"><sub><b>The crash year.</b> Every holding before → after. Only the burger chain grew.</sub></td>
    <td align="center"><sub><b>Retirement day.</b> What happened, why, and what to do next time.</sub></td>
  </tr>
</table>

<details>
<summary><b>🕵️ Spoilers: the real companies behind the kid names, and the ten hidden years</b></summary>

<br>

| In the game | Real company | Sector | On the market from | ×, first year → end |
|---|---|---|---|---|
| 🍎 Shiny Fruit | Apple | Technology | Year 2 | **×50.2** |
| 🍔 Happy Burger | McDonald's | Restaurants | Year 4 | ×3.84 |
| 🏦 Royal Piggy Bank | Royal Bank of Canada | Bank | Year 1 | ×4.39 |
| ⛽ Sunny Oil | Suncor | Oil | Year 1 | ×3.28 |
| 🪙 Golden Digger | Barrick Gold | Gold mining | Year 2 | ×2.93 |
| 🔍 Searchy | Google | Internet | Year 4 | ×2.81 |
| 🥤 Fizzy Cola | Coca-Cola | Soft drinks | Year 1 | ×1.85 |
| 📱 BerryPhone | BlackBerry (RIM) | Phones | Year 3 | ×1.26 |
| 💻 Mega Soft | Microsoft | Software | Year 4 | ×1.02 |
| ✈️ SkyTrain Works | Bombardier | Planes and trains | Year 3 | ×1.00 |
| 🚗 Bolt Motors | Ford | Cars | Year 4 | ×0.70 |
| 📡 Net Nest | Nortel | Telecom equipment | Year 1 | **×0 (bankrupt)** |

The market opens with 4 companies, then grows to 6, 8, and finally all 12. Spreading out beats chasing last year's winner: Net Nest was once Canada's most valuable company.

| Year | Hidden date | BREAKING NEWS | On the farm |
|---|---|---|---|
| 1 | 2002 | — | Drought: hay costs 30% more |
| 2 | 2003 | Mad cow crisis in Canada (cow prices halve) | A calf is born |
| 3 | 2004 | Searchy goes public! | Sick cow: pay the vet or lose her |
| 4 | 2005 | Hurricane Katrina | First prize at the county fair |
| 5 | 2006 | — | Twin calves |
| 6 | 2007 | Shiny Fruit reveals the FruitPhone | A cow hurts her leg |
| 7 | 2008 | Lemon Brothers goes bankrupt | Food prices: hay +20% |
| 8 | 2009 | Net Nest and Big Wheels Motors go bankrupt | A quiet year |
| 9 | 2010 | Flash crash! | A calf is born |
| 10 | 2011 | BerryPhone loses the phone war | Sick cow |

</details>

---

## 🧠 Under the hood

<div align="center">
  <img src=".github/readme/slide-stack.png" width="100%" alt="Pitch slide: A simple stack, strict rules. data JSON to engine.js to App.jsx to screens and farm.">
</div>

```mermaid
flowchart LR
    subgraph data ["src/data · JSON"]
        S["scenario.json<br/>10 years · 12 companies · 41 news"]
        M["investment_market.json<br/>+ extras.json overlay"]
    end
    DB["database.js<br/>detect format · merge · validate"]
    C["config.js<br/>every number"]
    E["engine.js<br/>pure functions<br/>(state, …) → newState"]
    A["App.jsx<br/>the only setState<br/>+ versioned save"]
    UI["screens/ + scene/<br/>display only"]
    S --> DB
    M --> DB
    DB --> E
    C --> E
    E --> A
    A -- "game (read-only)" --> UI
    UI -- "act(fn, …args)" --> A
    classDef paper fill:#fff7e0,stroke:#6b4a2b,stroke-width:2px,color:#3b2f22
    classDef core fill:#5a9e3e,stroke:#3b2f22,stroke-width:2px,color:#ffffff
    class S,M,DB,C,A,UI paper
    class E core
```

The whole game is one idea, applied strictly. **The rules are pure functions, and React only displays.**

```js
// engine.js: every rule is (state, ...args) → new state. No React, no DOM, no Math.random.
export function buyHay(state, qty) {
  const n = Math.floor(qty)
  const cost = n * price(state.feedPrice)
  if (!inYear(state) || n <= 0 || cost > state.cash) return state
  return { ...state, cash: state.cash - cost, hay: state.hay + n }
}

// App.jsx: the ONLY place that holds state. One line wires every screen to every rule.
const act = (fn, ...args) => setGame((s) => fn(s, ...args))

// Any screen: display, then call the engine. Screens never calculate.
<button onClick={() => act(feedType, 'cow')}>Feed all</button>
```

| Decision | Why it paid off |
|---|---|
| **Pure engine, a single `setState`** | Every rule runs in plain Node, so it's testable without a browser. The UI was built against a fake state (`?fake`) before the engine existed. No Redux needed. |
| **Seeded randomness in the state** (mulberry32) | Same seed, same game, so bugs and demos are reproducible. The state is plain JSON, so saving a game is just `JSON.stringify`. |
| **Database-driven, validated content** | No ticker, year or event is hard-coded. `database.js` auto-detects **two data formats**: the data arrived in a different shape than planned, so we wrote an adapter instead of a rewrite. `validateDatabase()` runs in the tests, so broken data fails the build, not the demo. |
| **Every number in `config.js`** | Prices, milk, interest, inflation fallback, vet costs, star thresholds. We rebalanced the economy with the simulator without touching game code. |
| **Versioned `localStorage` save** | Refresh and you're exactly where you were. Bumping `SAVE_VERSION` drops saves from an older state shape instead of crashing. |
| **Pixel art in pure CSS** | Sprite strips animated with `steps()`, fences and fields drawn with `border-image` 9-slices, `image-rendering: pixelated`. No canvas, no game engine. |
| **Web Audio API** | Real animal samples, with synthesized fallbacks, behind a mute button. |

### 🧪 Tested, not just demoed

```console
$ npm test
✔ same seed → same game
✔ the real year never appears in player-facing text
✔ bill paid cash → savings → stocks at mid price
✔ scenario: companies unlock 4 → 6 → 8 → all
✔ scenario: Nortel shares become worthless after the bankruptcy
✔ scenario: an untreated cow dies the following year
✔ validation catches broken data
✔ a 45-year game never crashes
  … 39 more
ℹ tests 47
ℹ pass 47
ℹ fail 0
```

- **`npm run sim`** plays **5 strategies** (balanced, all-in, cash hoarder, saver, farmer) through the real engine, from start to retirement, and checks that the balanced player ends richer than the all-in and cash-only ones. That's how we tuned the economy with numbers instead of guesses.
- **`npm run lint`** runs [oxlint](https://oxc.rs).

---

## 🤝 How 4 people (and their AI agents) built it in 6 hours

Four people working in parallel on one small codebase usually means merge conflicts. We designed the repo so that couldn't happen.

- **One role, one branch, one folder.** UI owns `src/screens/`, data owns `src/data/`, engine owns `engine.js` + `config.js`, farm owns `src/scene/` + `public/assets/`. The map lives in [`docs/ownership.json`](docs/ownership.json).
- **Ownership enforced by tooling, not goodwill.** A Claude Code `PreToolUse` hook blocks an agent from editing another role's files, and a git pre-commit hook refuses the commit. To ask for a change, you append to that person's inbox in `docs/requests/<role>.md`.
- **Contracts first.** At 0:30 the state shape was frozen in [`docs/modules/engine.md`](docs/modules/engine.md) and mirrored in `src/mock/fakeState.js`. The UI and the farm scene were built against it before a single rule existed.
- **A knowledge base that updates itself.** After every code edit, a hook tells the agent which doc now needs updating. A stop hook blocks it from finishing while a doc is owed. `npm run kb:check` lists stale docs, and a `/kb-sync` skill repairs drift after a `git pull`. A `/job` skill loads each role's brief, so a fresh agent starts productive in seconds.
- **Append-only docs merge themselves** (`.gitattributes` `merge=union` on the changelog, decisions and inboxes).

| Time | Milestone |
|---|---|
| 0:00 – 0:30 | Rules and state contract locked; repo, hooks and deploy ready |
| 0:30 – 2:45 | Parallel work: engine + tests, every screen on fake state, pixel farm, market data |
| **2:45 – 3:15** | **Integration: playable end to end** |
| 3:15 – 5:15 | Balancing with the simulator, scripted scenario, polish. **Feature freeze at 5:15** |
| 5:15 – 6:00 | Demo rehearsals, offline backup build, Q&A prep |

---

## 🚀 Run it locally

```bash
git clone https://github.com/Hackaton2026FarmerMarket/farm-fund.git
cd farm-fund
npm install        # Node 22+ (also turns on the docs pre-commit reminder)
npm run dev        # → http://localhost:5173
```

| Command | What it does |
|---|---|
| `npm run dev` | Play at `localhost:5173` · `?fake` loads a fake state for UI work · `?soft` uses a gentler game-over scene |
| `npm test` | The 47-test engine spec + database validation |
| `npm run sim` | Balance check: 5 strategies played through the real engine |
| `npm run lint` | oxlint |
| `npm run build` / `npm run preview` | Static production build in `dist/` (works offline, deploys anywhere) |
| `npm run kb:check` / `npm run kb:status` | Stale docs / team status board |

> **🎨 No assets in this repository.** `public/assets/` is empty on purpose (see [why](public/assets/README.md)). The engine, the tests (`npm test`), the simulator and the build all work, but the game runs without its art, sounds and font. The GIFs and screenshots above show the full game.

<details>
<summary><b>📁 Project map</b></summary>

```
src/
├── engine.js          all game rules: pure functions, no React
├── engine.test.js     the executable spec (47 tests)
├── config.js          every number in the game
├── database.js        loads, auto-detects, merges and validates the data
├── data/              scenario.json · investment_market.json · extras.json
├── App.jsx            the only setState, modals, versioned save
├── screens/           HUD, computer (stocks + bank), shop, news basket, events, results, end
├── scene/             pixel farm, animals, decor, sounds, death cutscene
└── mock/fakeState.js  a full fake state to build UI before the engine exists
public/
├── pitch.html         the pitch deck: one self-contained file
└── assets/            empty in this public repo (art, fonts and sounds: see Credits)
scripts/
├── simulate.mjs       the balance simulator
└── kb/kb.mjs          the knowledge-base sync engine (hooks, pre-commit, CLI)
docs/                  knowledge base: game design, contracts, decisions, judging, demo
```

Start with [`CLAUDE.md`](CLAUDE.md) (the 2-minute brief and golden rules) or [`docs/README.md`](docs/README.md).

</details>

---

## 🎬 The pitch deck

[`public/pitch.html`](public/pitch.html) is a single HTML file: no build, no library, no network. It reuses the game's own sprites and font, and slide 1 is a living farm made only of CSS animations (it's the GIF at the top of this page). Open it at `localhost:5173/pitch.html`, then use **→ / Space / click** for next, **←** for back, **F** for fullscreen, and `#N` in the URL to jump to slide *N*.

<table>
  <tr>
    <td width="50%"><img src=".github/readme/slide-hook.png" alt="Slide: Raise your hand if you've ever thought: I should have bought Bitcoin when I was 10."></td>
    <td width="50%"><img src=".github/readme/slide-problem.png" alt="Slide: We rarely practice money decisions before they get expensive."></td>
  </tr>
  <tr>
    <td colspan="2"><img src=".github/readme/slide-lessons.png" alt="Slide: Five lessons you live instead of read. Needs first, an emergency fund, many baskets, inflation is real, time does the work."></td>
  </tr>
</table>

<sub>We presented the deck in French. The slides on this page are an English rendering of the same file.</sub>

---

## 🔭 What's next

- **Classroom mode.** A teacher shares one game, the whole class plays the same market, then everyone compares debriefs.
- **More history.** The engine already supports a 14-company random mode and longer games. Adding years is a data-only change.
- **Deeper farm.** Crops, loans with interest, more animal types (the sprites are already in the pack).
- **Translations**, French first. Almost all player text lives in the data files.

---

## 👥 Team

<table>
  <tr>
    <td align="center" width="25%"><h3>🧠</h3><b>Léo Garant</b><br><a href="https://github.com/exingous">@exingous</a><br><sub>Engine, integration, team tooling & pitch deck</sub></td>
    <td align="center" width="25%"><h3>🖥️</h3><b>Soukaina El Bikri</b><br><a href="https://github.com/reganpy">@reganpy</a><br><sub>UI screens & pixel-art interface</sub></td>
    <td align="center" width="25%"><h3>🐄</h3><b>Ariane Lalancette</b><br><a href="https://github.com/LALARI7">@LALARI7</a><br><sub>Farm scene, animal sounds & game-over scene</sub></td>
    <td align="center" width="25%"><h3>📈</h3><b>Maria Germain</b><br><a href="https://github.com/mariagermain">@mariagermain</a><br><sub>Market data & scenario</sub></td>
  </tr>
</table>

---

## 🎨 Credits

Farm Fund stands on the work of these artists. Thank you! These files are used in the game, but **none of them are included in this public repository**.

| Asset | Author | Licence |
|---|---|---|
| **SuperRetroRanch** pack: farm tiles, animals (cows, pigs, sheep, birds), farmer, crops, buildings, props, coins, music loop | **Gif**, *Super Retro World* series ([itch.io](https://gif-superretroworld.itch.io)) | Commercial licence. Credit to **Gif**. The files may not be redistributed. |
| **Pixel Operator** font (`PixelOperator8`) | **Jayvee Enaguas** (HarvettFox96) | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) |
| Cow moo, *“Mudchute cow 1”* | **Secretlondon**, [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Mudchute_cow_1.ogg) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| Pig oink, sheep baa, hen cluck | [SoundBible.com](https://soundbible.com) (sounds #1220, #1012, #1022) | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) |
| *“2D 16px Graveyard”* tileset (game-over scene) | **segart** ([itch.io](https://segart.itch.io/2d-16px-graveyard-tileset)) | Per the author's itch.io terms |
| *“Simple blood splatter”* (game-over scene) | [OpenGameArt](https://opengameart.org) | CC0 |
| *“Bassy 11”* from *Horror Hit Soundpack 1* (game-over sting) | [OpenGameArt](https://opengameart.org) | CC0 |
| News plane, from *Pixel Shmup* | **Kenney** ([kenney.nl](https://kenney.nl/assets/pixel-shmup)) | CC0 |
| Newspaper, farm-computer and UI panel sprites | Gathered by the team | Source and licence being confirmed |
| Market data: annual price performance, 2002–2011 | [companiesmarketcap.com](https://companiesmarketcap.com) | Used for education |

The art and sounds belong to their authors and are used under their own licences. Company names in the game are kid-friendly parodies, and nothing here is financial advice.

<div align="center">
  <br>
  <sub>Made with 🌾 and a lot of hay in six hours · <a href="docs/README.md">Read the docs</a> · <a href="public/pitch.html">See the deck</a></sub>
</div>
