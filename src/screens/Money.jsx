// Money display: the number followed by the coin icon (no "$"). Display only.
import { num } from '../engine.js'
import { icon } from '../scene/art.js'

export const money = (n) => (
  <span className="money">{num(n)}<img src={icon('coin')} alt="coins" className="money__coin" /></span>
)
