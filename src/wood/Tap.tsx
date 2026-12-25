import type { ReactNode } from 'react'

interface TapProps {
  name: string
  x: number
  y: number
  size?: number
  /** For a button that is chosen by one tap and opened by the next: whether it is chosen. */
  chosen?: boolean
  onTap: () => void
  children: ReactNode
}

/** A button inside a drawing. The drawing's own button element cannot hold shapes, so this gives a shape a button's manners. */
export function Tap({ name, x, y, size = 1, chosen, onTap, children }: TapProps) {
  return (
    <g
      role="button"
      tabIndex={0}
      aria-label={name}
      aria-pressed={chosen}
      // The second tap of a double tap would open it, and cut its name off.
      data-showing={chosen}
      className="tap"
      transform={`translate(${x} ${y}) scale(${size})`}
      onClick={onTap}
      onKeyDown={(event) => {
        if (event.key !== 'Enter' && event.key !== ' ') return
        event.preventDefault()
        // `doubleTaps.ts` holds back clicks, and this is not one.
        if (!event.currentTarget.hasAttribute('data-arriving')) onTap()
      }}
    >
      <g className="tap-press">{children}</g>
    </g>
  )
}
