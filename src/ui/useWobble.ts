import { useEffect, useRef } from 'react'
import { afterSettling } from './doubleTaps'

/**
 * Plays the wobble of a wrong button again each time it is tried. A new `key` would do it too, but a button that is built again does nothing
 * for a moment (`doubleTaps.ts`). The button has `data-bounced` when `misses`,
 * the number of the miss, is more than 0.
 *
 * A second tap right after a miss belongs to the same double tap, so it is not another miss: the button asks `isSameMiss` on a tap. The other
 * buttons go on working, and so does this one as soon as `misses` is 0 again: another was right, and now this one may be.
 */
export function useWobble(misses: number) {
  const button = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (misses === 0) return
    const missed = button.current!
    missed.setAttribute('data-just-missed', '')
    const rested = () => missed.removeAttribute('data-just-missed')
    const stop = afterSettling(rested)
    return () => {
      stop()
      rested()
    }
  }, [misses])
  useEffect(() => {
    if (misses < 2) return
    // The style is read in between, so that a wobble that has ended starts again too.
    button.current!.removeAttribute('data-bounced')
    void button.current!.offsetWidth
    button.current!.setAttribute('data-bounced', 'true')
  }, [misses])
  return button
}

/** Whether a tap on this button is the second of a double tap that has been counted as a miss. */
export const isSameMiss = (button: Element): boolean => button.hasAttribute('data-just-missed')
