// Every gameplay number lives here so the engine owner can rebalance after play-testing.
// Never hard-code a number in a screen. Docs: docs/game-design.md#4-the-economy
// Money is in dollars (whole numbers).

const COW_NAMES = ['Daisy', 'Bella', 'Rosie', 'Clover', 'Buttercup', 'Mabel', 'Hazel', 'Pearl', 'Lulu', 'Maple', 'Ginger', 'Olive']

// Animal kinds the farm can raise. Cows are the staple (untyped in state, for back-compat);
// pigs/sheep/chickens carry a `type`. priceMul/incomeMul scale the CURRENT cow price/income,
// so yearly inflation applies to every animal automatically. Tune the balance here.
const ANIMALS = {
  cow: { label: 'Cow', emoji: '🐄', produce: 'milk', hay: 5, priceMul: 1, incomeMul: 1, max: 12, names: COW_NAMES },
  pig: { label: 'Pig', emoji: '🐖', produce: 'truffles', hay: 3, priceMul: 0.6, incomeMul: 0.6, max: 8,
    names: ['Hamlet', 'Truffle', 'Porky', 'Babe', 'Wilbur', 'Snort', 'Pinky', 'Oink'] },
  sheep: { label: 'Sheep', emoji: '🐑', produce: 'wool', hay: 3, priceMul: 0.8, incomeMul: 0.6, max: 8,
    names: ['Woolly', 'Shaun', 'Cloud', 'Dolly', 'Cotton', 'Nimbus', 'Marshmallow', 'Fluff'] },
  chicken: { label: 'Chicken', emoji: '🐔', produce: 'eggs', hay: 1, priceMul: 0.2, incomeMul: 0.2, max: 12,
    names: ['Henrietta', 'Nugget', 'Clucky', 'Peck', 'Feathers', 'Goldie', 'Rusty', 'Omelette'] },
}

export const CONFIG = {
  defaultSharePrice: 50, // used when a company has no startPrice / initial_price
  // No setup screen: every game starts at this age with these defaults (URL params can override
  // retirement age and goal for a demo, see App.jsx / getSetupOptions in engine.js).
  startingAge: 25,
  retireAge: { min: 28, max: 70, default: 65 }, // min 28 = a 3-year game for the live demo
  goal: { min: 250_000, max: 5_000_000, step: 50_000, default: 1_000_000 },
  defaultBaseYear: 2000, // when the database numbers its years 1..N, year 1 = this calendar year

  startingCash: 10_000,
  startingCows: 6,
  cowNames: COW_NAMES,
  maxCows: ANIMALS.cow.max,
  animals: ANIMALS,

  // Year-one prices. Inflation raises hay, cows and milk every year.
  feedPrice: 100, // price of ONE bale. A year of feeding = ANIMALS[type].hay bales (cow 5, pig 3, sheep 3, chicken 1)
  cowPrice: 800,
  milkPrice: 600, // yearly milk income of a healthy cow = its 5 bales (500) + 20% margin. Other animals scale via incomeMul
  weakMilkShare: 0.4, // a weak cow gives 40% of the milk

  savingsRate: 0.03,
  defaultInflation: 0.035, // used when the database has no inflation for a year

  companiesPerYear: 4,

  // News basket sections. A news item uses its own `topic` if the database gives one; otherwise
  // the sector of the companies it mentions decides. Anything else goes to 'world'.
  newsTopics: {
    tech: ['Software', 'Technology', 'Internet', 'Phones', 'Telecom equipment'],
    energy: ['Oil'],
  },

  vetCost: 500, // the vet's price for a hungry (sick) animal
  weakCowValueShare: 0.5, // in the final fortune, a weak cow is worth half a cow

  // Lessons and end-of-game analysis
  allInShare: 0.8, // one company >= 80% of investments
  idleCashShare: 0.6, // cash >= 60% of fortune at year end = money sleeping
  investedShare: 0.1, // stocks >= 10% of fortune = "invested that year"

  // Stars when the goal is reached: fortune / goal
  stars: { three: 1.5, two: 1.2 },

  // Used when the database has no events. Amounts in dollars.
  defaultEvents: [
    { id: 'vet', kind: 'bad', effect: 'sick', cost: 4_000, weight: 4,
      text: 'One of your cows is sick! The vet can treat her for 4,000 coins.' },
    { id: 'fence', kind: 'bad', effect: 'bill', cost: 2_500, targetsAnimal: true, weight: 3,
      text: 'A storm broke the fence. Repairs cost 2,500 coins.',
      unpaid: "The fence stayed broken and a cow wandered off to a neighbor's farm." },
    { id: 'drought', kind: 'bad', effect: 'bill', cost: 3_000, weight: 2,
      text: 'A drought hit the region! Extra water and feed costs 3,000 coins.' },
    { id: 'calf', kind: 'good', effect: 'newCow', weight: 1, text: 'A calf is born on your farm!' },
    { id: 'fair', kind: 'good', effect: 'cash', amount: 2_000, weight: 1, text: 'Your produce won a prize at the county fair: +2,000 coins!' },
    { id: 'quiet', kind: 'neutral', effect: 'none', weight: 1, text: 'A calm year on the farm. Nothing special happened.' },
  ],
}

export const PHASES = {
  YEAR: 'year', // news + feeding + planning (locks via canAdvance)
  EVENT: 'event', // mid-year popup
  RESULTS: 'results', // "one year later"
  END: 'end', // retirement summary (won or not)
}
