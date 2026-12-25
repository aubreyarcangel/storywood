import { useEffect, useRef } from 'react'

/**
 * Plays the wobble of a wrong button again each time it is tried. A new `key` would do it too, but a button that is built again does nothing
 * for a moment (`doubleTaps.ts`). The button has `data-bounced` when `misses`,
 * the number of the miss, is more than 0.
 */
export function useWobble(misses: number) {
  const button = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (misses < 2) return
    // The style is read in between, so that a wobble that has ended starts again too.
    button.current!.removeAttribute('data-bounced')
    void button.current!.offsetWidth
    button.current!.setAttribute('data-bounced', 'true')
  }, [misses])
  return button
}
