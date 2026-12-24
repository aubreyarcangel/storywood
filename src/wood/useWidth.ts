import { useSyncExternalStore } from 'react'
import { HEIGHT } from './layout'

function subscribe(onChange: () => void) {
  addEventListener('resize', onChange)
  return () => removeEventListener('resize', onChange)
}

/** How wide the wood is, in its own units, on this screen. */
export const useWidth = (): number => useSyncExternalStore(subscribe, () => (HEIGHT * innerWidth) / Math.max(innerHeight, 1))
