// Short (≤5s) "an animal died" cutscene (gated by GORE in Farm.jsx; ?soft turns it off).
// Black & white night field: the animal fades away, then a gravestone rises with
// "RIP <name>", to a dramatic sting. Told gently: no blood, nothing scary.
// Owner #4 (branch job-farm). Art: animals/*-weak + farm/gravestone. Docs: docs/modules/farm-scene.md
import { useEffect } from 'react'
import { play } from './sound.js'
import { animalStill, farm } from './art.js'
import './scene.css'

// ONE cutscene for every animal lost at the same time: all of them fade together, one gravestone each.
export default function DeathCutscene({ animals, onDone }) {
  useEffect(() => {
    play('death') // dramatic sting (sample if present, synth fallback)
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
            <img className="death__victim" src={animalStill(a.type ?? 'cow', 'weak')} alt="" draggable="false" />
          </div>
        ))}
      </div>
      <div className="death__graves">
        {animals.map((a) => (
          <div key={a.id} className="death__grave">
            <img className="death__stone" src={farm('gravestone')} alt="" draggable="false" />
            <span className="death__rip">R.I.P.<br />{a.name}</span>
          </div>
        ))}
      </div>
      <div className="death__flash" aria-hidden="true" />
    </div>
  )
}
