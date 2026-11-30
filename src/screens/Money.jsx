// Money display: the number followed by the coin icon (no "$"). Display only.
import { num } from '../engine.js'

export const money = (n) => (
  <span className="money">{num(n)}<img src="/assets/scene/coin.png" alt="coins" className="money__coin" /></span>
)
