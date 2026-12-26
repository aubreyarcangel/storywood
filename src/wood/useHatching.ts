import { useEffect, useState } from 'react'
import type { PatternView } from '../record'

type Stage = PatternView['creature']

/** How each creature looked when the child last saw it. */
const lastSeen = new Map<string, Stage>()

/** Tells which creatures are not as this child last saw them, so that a new one can be seen to hatch or grow. `stages` must not be made anew each time. */
export function useHatching(childId: string, stages: ReadonlyMap<string, Stage>): (id: string) => boolean {
  const [before] = useState(() => new Map(lastSeen))
  useEffect(() => {
    for (const [id, stage] of stages) lastSeen.set(`${childId}/${id}`, stage)
  }, [childId, stages])
  return (id) => {
    const seen = before.get(`${childId}/${id}`)
    return seen !== undefined && seen !== stages.get(id)
  }
}
