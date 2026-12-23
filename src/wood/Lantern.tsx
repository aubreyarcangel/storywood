import { useLayoutEffect, useRef } from 'react'
import type { Point } from './layout'
import { LanternArt } from './standInArt'

/** Where the lantern last stood on each screen, as a share of its width, so that it can travel from there. */
const lastStood = new Map<string, Point>()

/** The light that marks the suggestion. It travels when the suggestion has changed since this screen was last seen. */
export function Lantern({ screen, at, size, width }: { screen: string; at: Point; size: number; width: number }) {
  const lantern = useRef<SVGGElement>(null)
  const { x, y } = at

  useLayoutEffect(() => {
    const before = lastStood.get(screen)
    lastStood.set(screen, { x: x / width, y })
    if (!before || (Math.abs(before.x * width - x) < 1 && before.y === y)) return
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const place = (px: number, py: number) => ({ transform: `translate(${px}px, ${py}px) scale(${size})` })
    lantern.current?.animate([place(before.x * width, before.y), place(x, y)], {
      duration: 1300,
      delay: 500,
      fill: 'backwards',
      easing: 'cubic-bezier(.45, 0, .2, 1)',
    })
  }, [screen, x, y, size, width])

  return (
    <g ref={lantern} className="lantern" data-testid="lantern" style={{ transform: `translate(${x}px, ${y}px) scale(${size})` }}>
      <LanternArt />
    </g>
  )
}
