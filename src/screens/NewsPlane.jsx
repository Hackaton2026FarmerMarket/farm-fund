// A little plane drags a "NEWS" banner across the top of the screen when a year's news arrives.
// Click it to open the news basket. Display only: App decides what clicking does.
// Docs: docs/modules/news-basket.md
import { useState } from 'react'
import Sprite from '../scene/Sprite.jsx'
import { strip } from '../scene/art.js'

export default function NewsPlane({ count, onOpen }) {
  const [gone, setGone] = useState(false) // after the flight ends, the basket badge keeps the alert
  if (gone) return null
  return (
    <div className="newsplane" onAnimationEnd={() => setGone(true)}>
      <button type="button" className="newsplane__btn" onClick={onOpen} aria-label={`${count} new stories: open the news basket`}>
        <span className="newsplane__banner">
          {count} new {count === 1 ? 'story' : 'stories'}! Click me
        </span>
        <span className="newsplane__rope" />
        <span className="newsplane__puffs" aria-hidden="true"><i /><i /><i /></span>
        <Sprite className="newsplane__plane" src={strip('plane-fly-32x16-2f')} frames={2} w={96} h={48} fps={10} />
      </button>
    </div>
  )
}
