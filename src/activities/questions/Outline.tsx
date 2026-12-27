import type { CSSProperties } from 'react'

/** Measured, because older Safari may not take a `pathLength` on a rectangle. It sets off only then, because older Safari does not
 *  notice a length that changes once the outline is moving. */
function measure(rect: SVGRectElement | null) {
  if (!rect) return
  rect.style.setProperty('--around', `${rect.getTotalLength()}px`)
  rect.dataset.measured = ''
}

/** Draws itself around the card it is in, in this many milliseconds, while the child has a turn to say it. */
export function Outline({ ms }: { ms: number }) {
  return (
    <svg className="read-outline" aria-hidden="true" style={{ '--try-first': `${ms}ms` } as CSSProperties}>
      <rect ref={measure} />
    </svg>
  )
}
