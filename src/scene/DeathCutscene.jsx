// Over-the-top ≤5s "a cow died" cutscene (easter-egg tone, gated by GORE in Farm.jsx).
// Black & white night graveyard, a red blood splat (Sin City: only the blood stays red),
// a tombstone rising with "RIP <name>", a zombie hand, and a horror sting.
// Owner #4 (branch job-farm). Assets: public/assets/gore + graveyard. Docs: docs/modules/farm-scene.md
import { useEffect } from 'react'
import { play } from './sound.js'
import './scene.css'

// Purple "gone" sprite per animal (sheep's colour token and the chicken's folder differ).
const VICTIM = {
  cow: '/assets/sprites/cow/cow_01_purple_idle_down_32x32.png',
  pig: '/assets/sprites/pig/pig_01_purple_idle_down_32x32.png',
  sheep: '/assets/sprites/sheep/sheep_01_purple_purple_wooly_idle_down_32x32.png',
  chicken: '/assets/sprites/bird/bird_01_idle_right_16x20.png',
}

// ONE cutscene for every animal lost at the same time: all victims fall together, one tombstone each.
export default function DeathCutscene({ animals, onDone }) {
  useEffect(() => {
    play('death') // horror sting (real CC0 sample, synth fallback)
    const t = setTimeout(onDone, 5000)
    return () => clearTimeout(t)
  }, [onDone])

  const n = animals.length
  const size = Math.max(40, Math.min(150, Math.floor(Math.min(window.innerWidth * 0.9, 900) / n) - 10)) // shrink so a big herd fits
  const names = animals.map((a) => a.name).join(', ')

  return (
    <div className="death" role="dialog" aria-label={`${names} ${n > 1 ? 'have' : 'has'} died`} style={{ '--size': `${size}px` }}>
      <div className="death__bg" />
      <div className="death__stage">
        {animals.map((a) => (
          <div key={a.id} className="death__one">
            <img className="death__victim" src={VICTIM[a.type ?? 'cow'] ?? VICTIM.cow} alt="" draggable="false" />
            <span className="death__blood" aria-hidden="true" />
          </div>
        ))}
      </div>
      <div className="death__graves">
        {animals.map((a) => (
          <div key={a.id} className="death__grave">
            <img className="death__stone" src="/assets/graveyard/graveStone.png" alt="" draggable="false" />
            <span className="death__rip">R.I.P.<br />{a.name}</span>
          </div>
        ))}
      </div>
      <img className="death__hand" src="/assets/graveyard/zombieHand.png" alt="" draggable="false" />
      <div className="death__flash" aria-hidden="true" />
    </div>
  )
}
