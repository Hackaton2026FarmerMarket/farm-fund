import { useEffect, useState } from 'react'
import { isMuted, toggleMuted, onMuteChange, play } from './sound.js'
import { icon } from './art.js'
import './scene.css' // keeps the scene's CSS (mute button + death cutscene) loaded

// Mute toggle rendered in the corner of the farm. The scene owns all sounds,
// so this is the single place to silence the game. Owner #4 (branch job-farm).
// Docs: docs/modules/farm-scene.md
export default function MuteButton() {
  const [muted, setMuted] = useState(isMuted())

  useEffect(() => onMuteChange(setMuted), [])

  // Toggle, and on un-mute play a short blip (also resumes the AudioContext, so the
  // click doubles as "yes, sound works").
  const onToggle = () => {
    const nowMuted = toggleMuted()
    if (!nowMuted) play('click')
  }

  return (
    <button
      type="button"
      className="mute-btn"
      onClick={onToggle}
      aria-pressed={muted}
      aria-label={muted ? 'Unmute sounds' : 'Mute sounds'}
      title={muted ? 'Unmute' : 'Mute'}
    >
      <img src={icon(muted ? 'sound-off' : 'sound-on')} alt="" />
    </button>
  )
}
