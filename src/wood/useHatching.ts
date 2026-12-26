import type { PatternView } from '../record'
import { type LastSeen, useLastSeen } from './useLastSeen'

type Stage = PatternView['creature']

/** How each creature looked when the child last saw it. */
const lastSeen: LastSeen<Stage> = new Map()

/** Tells which creatures are not as this child last saw them, so that a new one can be seen to hatch or grow. `stages` must not be made anew each time. */
export function useHatching(childId: string, stages: ReadonlyMap<string, Stage>): (id: string) => boolean {
  const before = useLastSeen(lastSeen, childId, stages)
  return (id) => {
    const seen = before(id)
    return seen !== undefined && seen !== stages.get(id)
  }
}
