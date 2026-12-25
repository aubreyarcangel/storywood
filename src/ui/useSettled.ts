import { useEffect, useState } from 'react'

/** Long enough that the second tap of a double tap does not land on what has just appeared. */
const SETTLE_MS = 500

/**
 * It is counted in short turns. A busy iPad can stand still for half a second, and then handles a waiting tap and a timer that has run out in
 * either order. Standing still uses up one turn at most, so a tap made in the first four is always handled while there are turns left.
 */
const TURNS = 5

/**
 * False for a moment after something appears. Its buttons do nothing until it is true.
 * For a button that stays while what it is about changes, such as the page of a story, pass what is `showing`.
 */
export function useSettled(showing: string | number = ''): boolean {
  const [settledOn, setSettledOn] = useState<string | number>()
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>
    const wait = (turns: number) => {
      timer = setTimeout(() => (turns > 1 ? wait(turns - 1) : setSettledOn(showing)), SETTLE_MS / TURNS)
    }
    wait(TURNS)
    return () => {
      clearTimeout(timer)
      // What was showing may come back, and then it waits again.
      setSettledOn(undefined)
    }
  }, [showing])
  return settledOn === showing
}
