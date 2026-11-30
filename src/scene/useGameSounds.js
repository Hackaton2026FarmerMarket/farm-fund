import { useEffect, useRef } from 'react'
import { play } from './sound.js'

// Diffs the game state between renders and fires a sound once per change.
// The scene owns ALL game sounds; screens play none, so nothing doubles.
// Owner #4 (branch job-farm). Docs: docs/modules/farm-scene.md
//
//   cash up                → coin
//   a cow left the herd    → hurt
//   a new cow (calf/bought) → power_up
//   a cow became weak      → hurt
//   an animal got fed      → moo / oink / baa / cluck per type
//
// Never fires on the first render (no previous state to diff against).
export function useGameSounds(game) {
  const prev = useRef(null)

  useEffect(() => {
    const before = prev.current
    prev.current = game
    if (!before || !game) return

    if (game.cash > before.cash) play('coin')

    const beforeAnimals = before.animals || []
    const afterAnimals = game.animals || []
    const beforeIds = new Set(beforeAnimals.map((a) => a.id))
    const afterIds = new Set(afterAnimals.map((a) => a.id))

    const someLeft = beforeAnimals.some((a) => !afterIds.has(a.id))
    const someNew = afterAnimals.some((a) => !beforeIds.has(a.id))
    const becameWeak = afterAnimals.some(
      (a) => (a.weak || a.sick) && beforeAnimals.some((b) => b.id === a.id && !b.weak && !b.sick),
    )
    const fedAnimals = afterAnimals.filter(
      (a) => a.fed && beforeAnimals.some((b) => b.id === a.id && !b.fed),
    )

    if (someLeft) play('hurt')
    else if (someNew) play('power_up')
    else if (becameWeak) play('hurt')

    const ANIMAL_SOUND = { pig: 'oink', sheep: 'baa', chicken: 'cluck' }
    const fedTypes = [...new Set(fedAnimals.map((a) => a.type || 'cow'))]
    fedTypes.forEach((t) => play(ANIMAL_SOUND[t] || 'moo'))
  }, [game])
}
