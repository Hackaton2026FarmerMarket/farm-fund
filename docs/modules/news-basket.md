# News basket (plane + basket)

**Status:** 🟢 v2 · **Owner:** #1 UI (engine part: #3) · Files: `src/screens/NewsPlane.jsx`, `src/screens/NewsBasket.jsx`, `src/screens/BottomBar.jsx`

## Purpose
New stories arrive in a wicker basket that sits **in the farm scene** (left of the farmhouse, red badge = unread count). At the start of each year a small plane pulls a "N new stories!" banner left → right across the top. Click it (or the basket) to open **one newspaper page (Tech and Energy stories together)**: no modal;  (no modal, just the pages over a dimmed farm; ✕ or click outside to close)**: left page **Tech**, right page **Energy**. The Farm diary and "Around the world" strips were removed (2026-11-29).

## Contract
- Engine: `startYear` sets `state.newsAlert` (number of stories that year) and tags each `news` journal entry with `topic` (`tech|energy|world`) and `breaking: true` for the breaking story. `readNews(state)` sets `newsAlert` to 0. `newsBasket(state)` → `{ tech[], energy[], world[], diary[] }` (news = this year only) (diary = every non-news journal entry), newest first, each item has `fresh` (this year's).
- Topic: the news item's own `topic` in the database, else the sector of its `tickers` (`CONFIG.newsTopics`), else `world`. Breaking news may carry a `topic` too (`years[].breakingNews.topic`).
- UI: `<NewsPlane count onOpen />` (shown while `phase === year && newsAlert > 0`; flies 14 s, pauses on hover, then only the 🧺 badge remains); `<NewsBasket game onClose />` (uses `<Modal wide>`); the basket is a button in `scene/Farm.jsx` (`onOpenNews`, badge = `game.newsAlert`; styles in `Farm.css`). App opens it with `act(readNews)` + `setModal('news')`.

## Open questions

**Last updated:** 2026-12-03 — the plane is the `plane-fly-32x16-2f` strip (via `<Sprite>`, faces right), the basket and papers are the `news-basket` / `newspaper` icons, the page is the panel 9-slice.
