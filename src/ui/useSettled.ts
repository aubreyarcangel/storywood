import { useEffect, useState } from 'react'

/** Long enough that the second tap of a double tap does not land on what has just appeared. */
export const SETTLE_MS = 500

/** False for a moment after something appears. Keep its buttons disabled until it is true. */
export function useSettled(): boolean {
  const [settled, setSettled] = useState(false)
  useEffect(() => {
    const timer = setTimeout(() => setSettled(true), SETTLE_MS)
    return () => clearTimeout(timer)
  }, [])
  return settled
}
