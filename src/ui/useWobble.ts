import { useEffect, useRef } from 'react'

/**
 * Plays the wobble of a wrong button again each time it is tried. A new `key` would do it too, but a button that is built again does nothing
 * for a moment (`doubleTaps.ts`). `misses` is the number of the miss, and 0 when it has not been tried.
 */
export function useWobble(misses: number) {
  const button = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (misses > 0) for (const wobble of button.current!.getAnimations({ subtree: true })) wobble.currentTime = 0
  }, [misses])
  return button
}
