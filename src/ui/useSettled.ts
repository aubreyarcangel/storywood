import { useEffect, useState } from 'react'

/** Long enough that the second tap of a double tap does not land on what has just appeared. */
export const SETTLE_MS = 500

/**
 * False for a moment after something appears. Keep its buttons disabled until it is true.
 * For a button that stays while what it is about changes, such as the page of a story, pass what is `showing`.
 */
export function useSettled(showing: string | number = ''): boolean {
  const [settledOn, setSettledOn] = useState<string | number>()
  useEffect(() => {
    const timer = setTimeout(() => setSettledOn(showing), SETTLE_MS)
    return () => clearTimeout(timer)
  }, [showing])
  return settledOn === showing
}
