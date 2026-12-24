import { useLayoutEffect, useRef } from 'react'
import { HEIGHT, LANTERN, type Point } from './layout'
import { LanternLight, lanternPicture } from './pictures'

/** Where the lantern last stood on each screen, as a share of its width, so that it can travel from there. */
const lastStood = new Map<string, Point>()

/** Half the width of the light at size 1, and how far its middle is above the lantern's place. */
const LIGHT = { radius: 150, up: 74 }
const share = (part: number, whole: number) => `${(100 * part) / whole}%`

/**
 * The light that marks the suggestion. It travels when the suggestion has changed since this screen was last seen. It lies over the wood's
 * drawing, not in it, and is placed in the drawing's units.
 */
export function Lantern({ screen, at, size, width }: { screen: string; at: Point; size: number; width: number }) {
  const lantern = useRef<HTMLDivElement>(null)
  const { x, y } = at

  useLayoutEffect(() => {
    const before = lastStood.get(screen)
    lastStood.set(screen, { x: x / width, y })
    if (!before || (Math.abs(before.x * width - x) < 1 && before.y === y)) return
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const pixels = innerHeight / HEIGHT
    lantern.current?.animate([{ transform: `translate(${(before.x * width - x) * pixels}px, ${(before.y - y) * pixels}px)` }, { transform: 'none' }], {
      duration: 1300,
      delay: 500,
      fill: 'backwards',
      easing: 'cubic-bezier(.45, 0, .2, 1)',
    })
  }, [screen, x, y, size, width])

  const across = LIGHT.radius * 2
  return (
    <div
      ref={lantern}
      className="lantern"
      data-testid="lantern"
      style={{ left: share(x - LIGHT.radius * size, width), top: share(y - (LIGHT.up + LIGHT.radius) * size, HEIGHT), width: share(across * size, width) }}
    >
      <LanternLight />
      <img
        src={lanternPicture}
        alt=""
        style={{ left: share(LIGHT.radius - LANTERN.width / 2, across), bottom: share(LIGHT.radius - LIGHT.up + LANTERN.foot, across), width: share(LANTERN.width, across) }}
      />
    </div>
  )
}
