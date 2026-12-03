# Feature ideas

Seven features the game could grow into, each built around one money lesson and each with a starter sprite set already in **Assets**, so the team can pick any of them without waiting for art. They follow the game's rules: rules live in pure engine functions, numbers live in `config.js`, randomness is seeded, the player learns by consequence and never sees a calendar year. None of these is decided; they are options. The sprites are in `public/assets/<group>/` (kebab-case folder names, e.g. `weather-and-seasons/`), see [assets.md](assets.md).

| Feature | Lesson | Effort | Asset group |
| --- | --- | --- | --- |
| Weather and seasons | Plan for bad years | Small | Weather and Seasons |
| Farmers' market | Supply and demand | Medium | Market |
| Bank loans | Debt costs interest | Medium | Loans |
| Insurance | Pay a little to avoid losing a lot | Small | Insurance |
| Badges | Celebrate good habits | Small | Badges |
| News desk: rumor or fact? | Check before you act | Medium | News Desk |
| Expansion: new animals and buildings | Many baskets, upfront costs | Large | Expansion |

## Weather and seasons

**Lesson:** good and bad years both happen; keep a cushion. **How it plays:** each year splits into four seasons (spring, summer, autumn, winter), which also gives FarmPlot crops their clock. A seeded forecast shows next season's weather: rain waters every plot for free, a storm can break a fence, snow stops crops growing, a rainbow is a lucky bonus. The existing drought event becomes one weather type among several. **Engine:** `state.season` (0–3), `nextSeason(state)` inside the year, weather from the seeded RNG. **Assets:** `season-spring`, `season-summer`, `season-autumn`, `season-winter`, `weather-rain`, `weather-storm`, `weather-snow`, `weather-rainbow`, `tree-winter`, and the `rain-16x16-4f` and `snow-16x16-4f` overlay loops (tile them over the farm).

## Farmers' market

**Lesson:** prices move with supply and demand. **How it plays:** sell eggs, milk, wool, honey and crops at a stall instead of getting a fixed price. A chalk price board shows this year's prices; when everyone grows pumpkins the pumpkin price drops, and a bad harvest makes carrots dear. Selling a lot at once lowers your own price. **Engine:** `sellProduce(state, item, qty)`, prices in `config.js` with a demand curve. **Assets:** `market-stall` (48×40), `price-board`, `price-tag-up`, `price-tag-down`, `produce-crate`, `scale`, and the `shopper` with its `shopper-idle-16x24-2f` strip.

## Bank loans

**Lesson:** borrowing lets you buy sooner, but you pay back more. **How it plays:** the banker lends cash for a new animal or building. Each year the loan grows by its interest rate and shows on the HUD next to savings, so players see 3% earned against, say, 8% owed. The end-of-game debrief counts the interest paid. **Engine:** `takeLoan(state, amount)`, `repayLoan(state, amount)`, interest applied in `endYear`; extends the existing "bill paid cash → savings → stocks" order. **Assets:** `loan-scroll`, `iou-note`, `interest-coin`, `hourglass` (due date), and the `banker` with `banker-idle-16x24-2f`.

## Insurance

**Lesson:** a small sure cost can protect you from a big unsure one. **How it plays:** a yearly premium covers the farm. When a storm breaks a fence or a cow needs the vet, insured players pay a small excess and uninsured players pay the full bill. Over ten years players can see whether it was worth it. **Engine:** `buyInsurance(state)`, checked by the existing vet and event code. **Assets:** `shield`, `umbrella-barn`, `policy`, `fence-broken`, `repair-hammer`.

## Badges

**Lesson:** the habits from the pitch deck (needs first, an emergency fund, many baskets, time does the work), rewarded when they happen rather than only in the final debrief. **How it plays:** a medal pops up the first time you keep a year of expenses in savings, own four or more companies, hold a stock five years, and so on. A trophy case on the end screen shows them all. **Engine:** a pure `earnedBadges(state)` that reads the history the debrief already tracks. **Assets:** `badge-emergency-fund`, `badge-many-baskets`, `badge-patience`, `badge-saver`, `badge-first-harvest`, `badge-diversified`, `trophy`, `goal-target`.

## News desk: rumor or fact?

**Lesson:** not everything you hear is true; check the source. **How it plays:** besides the newspaper, some clues arrive by TV (`tv-news`), radio, or a neighbour's megaphone. Megaphone clues are rumors: some come true, some don't. Spending a little to fact-check stamps a story *Fact* or *Rumor* before you invest on it. The three categories in the news basket get their own icons. **Engine:** a `source` and `reliable` flag on news items in `scenario.json`, plus `factCheck(state, newsId)`; the no-year test still applies to every new string. **Assets:** `tv-news`, `radio`, `megaphone`, `rumor-bubble`, `fact-check`, `stamp-fact`, `stamp-rumor`, `category-tech`, `category-energy`, `category-world`.

## Expansion: new animals and buildings

**Lesson:** spreading out lowers risk, and big purchases take years to pay back. **How it plays:** goats (milk and cheese), ducks (eggs, and they like the rain) and bees (honey, and they help crops) each react differently to weather and news, so a mixed farm is safer, just like a mixed portfolio. Buildings cost a lot up front and pay back slowly: a greenhouse grows in winter, a silo stores hay when it's cheap, and a solar panel or windmill cuts costs when the energy news turns bad. **Engine:** new types in the animal table and a `buildings` list in the state. **Assets:** `goat`, `duck`, `beehive`, `honey-jar`, `greenhouse` (32×32), `silo` (24×40), `solar-panel` (32×24), `windmill` (32×48), and the strips `goat-walk-32x32-4f`, `duck-walk-16x16-4f`, `bee-fly-8x8-2f`, `windmill-spin-32x48-2f`. Health variants for goats and ducks are a palette swap away (rule 6 of the pixel-art rules).

## Farmland kit: the FarmPlot prototype

A field of movable farmland tiles: drag a plot to any free grass slot, plant seeds in it, water it, let a season pass to grow it, and harvest it for coins. The preview is a working prototype built only from the **Farmland** sprites; the crop values and growth rules in it are placeholders, not tuned game balance.

### Anatomy

Each cell is 16×16 art shown at ×4 (64px), stacked bottom to top:

1. **Ground**: the `grass-tile` background. While a plot is being moved, every free cell shows `plot-empty-slot` (dashed outline) so players see where it can go.
2. **Plot**: `plot-dry` or `plot-watered`. The tile *is* the movable object; its crop travels with it.
3. **Crop**: `grow-0-seeds` → `grow-1-sprout` → `<crop>-2-young` → `<crop>-3-ripe`, or `grow-withered`.
4. **Frame**: `frame-selected` (gold) on hover or focus, `frame-drop-ok` (green) over a free slot while dragging, `frame-drop-blocked` (red, with an ×) over a taken one. Red and green differ in shape too, so the state never depends on colour alone.

`water-splash-16x16-4f` plays once over a plot when it is watered (4 frames, about 0.5 s, `steps(4)`).

### Interaction

- **Tools** sit in a panel toolbar: Move (`tool-move`), Plant (`seed-bag`, which opens the six seed packets), Water (`tool-watering-can`), Harvest (`tool-sickle`), then **Next season** in the green Next-year button style. The active tool and seed use the gold pressed state.
- **Move** works two ways: drag with the pointer (a ghost of the plot follows it), or click the plot, then click a free slot. Escape or clicking the plot again puts it back. Dropping on a taken slot does nothing and says why.
- **Every cell is a button** with a label like "corn growing, dry, column 4, row 2", reachable by Tab and used with Enter. The status line under the field (`aria-live`) explains each result in the game's voice: short, kind, concrete ("Not ripe yet. Keep watering.").
- Hungry or thirsty states don't block anything. As with feeding animals, the player learns by consequence: a plot left dry for two seasons withers.

### Rules used in the preview (proposals)

| Event | Effect |
| --- | --- |
| Plant on an empty plot | stage 0 (seeds) |
| Next season, plot watered | stage +1, up to 3 (ripe) |
| Next season, plot dry | no growth; the second dry season in a row withers a sprout or bigger |
| Next season, always | every plot dries out |
| Harvest a ripe crop | coins (placeholder values: wheat 8, lettuce 9, corn 10, carrot 12, tomato 15, pumpkin 20); the plot is empty again |
| Harvest a withered crop | clears it, no coins |

### Building it into the game

Keep the repo's rule: rules are pure engine functions, React only displays. A shape that fits `engine.js`:

```js
// state.field = { cols: 7, rows: 4, plots: [{ id, x, y, crop: null|'corn', stage: -1..3, watered, thirsty, withered }] }
movePlot(state, id, x, y)      // refuses an occupied or out-of-bounds slot
plantSeed(state, id, crop)     // pays config.SEED_PRICE[crop] from cash
waterPlot(state, id)
harvestPlot(state, id)         // adds config.CROP_PRICE[crop] to cash
growField(state)               // the Next-season step above, seeded randomness only
```

Prices and growth times belong in `config.js`, so the simulator can balance farming against investing. Open question for the team: one game turn is one year, so growth needs its own clock (seasons inside a year, or one stage per year with fewer stages).

**Last updated:** 2026-12-03 — imported with the team's art set (options, none decided; crops were a "next step" in [decisions.md](decisions.md)).
