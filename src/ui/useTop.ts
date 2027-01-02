import { useEffect } from 'react'

/**
 * Scrolls to the top whenever what the screen is `about` changes. On a small phone, or one held sideways, Next may be below the screen, and
 * what comes after it would open as far down, with its first line and the way out of sight. Name only what makes it a new screen to a
 * child: an answer that is added, or a device that is turned, is none.
 */
export function useTop(...about: readonly unknown[]): void {
  const name = about.map(String).join(' ')
  useEffect(() => void scrollTo(0, 0), [name])
}
