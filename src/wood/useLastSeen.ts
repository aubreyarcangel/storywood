import { useEffect, useState } from 'react'

/** How each thing on a screen looked when a child last saw it. */
export type LastSeen<Look> = Map<string, Look>

/** Tells how a thing looked when this child last saw it, so that what is new can be seen to arrive. `now` must not be made anew each time. */
export function useLastSeen<Look>(lastSeen: LastSeen<Look>, childId: string, now: ReadonlyMap<string, Look>): (id: string) => Look | undefined {
  const [before] = useState(() => new Map(lastSeen))
  useEffect(() => {
    for (const [id, look] of now) lastSeen.set(`${childId}/${id}`, look)
  }, [lastSeen, childId, now])
  return (id) => before.get(`${childId}/${id}`)
}
