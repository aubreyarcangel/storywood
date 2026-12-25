import { useEffect, useState } from 'react'

/** Long enough that the second tap of a double tap does not land on what has just appeared. */
const SETTLE_MS = 500

/**
 * It is counted in short turns. A busy iPad can stand still for half a second, and then handles a waiting tap and a timer that has run out in
 * either order. However long a turn took, it counts for no more than `LONGEST_TURN_MS`, so there is still time to wait when such a tap is
 * handled.
 */
const TURN_MS = 100
const LONGEST_TURN_MS = 150

/**
 * False for a moment after something appears. Its buttons do nothing until it is true.
 * For a button that stays while what it is about changes, such as the page of a story, pass what is `showing`.
 */
export function useSettled(showing: string | number = ''): boolean {
  const [settledOn, setSettledOn] = useState<string | number>()
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>
    const wait = (left: number) => {
      const began = performance.now()
      timer = setTimeout(
        () => {
          const after = left - Math.min(performance.now() - began, LONGEST_TURN_MS)
          if (after > 0) wait(after)
          else setSettledOn(showing)
        },
        Math.min(left, TURN_MS),
      )
    }
    wait(SETTLE_MS)
    return () => {
      clearTimeout(timer)
      // What was showing may come back, and then it waits again.
      setSettledOn(undefined)
    }
  }, [showing])
  return settledOn === showing
}
