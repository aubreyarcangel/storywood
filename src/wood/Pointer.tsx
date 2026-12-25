import { useLayoutEffect, useRef } from 'react'
import { HEIGHT, type Point } from './layout'
import { type Pointer as Place, POINTER } from './pointing'
import { ArrowArt } from './pictures'

/** Where the arrow last pointed on each screen, as a share of its width, so that it can travel from there. */
const lastPointed = new Map<string, Point>()

const share = (part: number, whole: number) => `${(100 * part) / whole}%`

/** How long the arrow takes to travel, and how long it waits first. */
const TRAVEL = { duration: 1300, delay: 500 }

/**
 * The arrow that marks the suggestion. It dips twice when the screen opens and is then still. It travels first when the suggestion has changed
 * since this screen was last seen. It lies over the wood's drawing, not in it, and is placed in the drawing's units.
 */
export function Pointer({ screen, at, width, byWayOut = false }: { screen: string; at: Place; width: number; byWayOut?: boolean }) {
  const pointer = useRef<HTMLDivElement>(null)
  const dips = useRef<HTMLDivElement>(null)
  const { x, y, size, turn } = at

  useLayoutEffect(() => {
    const before = lastPointed.get(screen)
    lastPointed.set(screen, { x: x / width, y })
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const travels = before !== undefined && (Math.abs(before.x * width - x) >= 1 || before.y !== y)
    const pixels = innerHeight / HEIGHT
    if (travels)
      pointer.current?.animate([{ transform: `translate(${(before.x * width - x) * pixels}px, ${(before.y - y) * pixels}px)` }, { transform: 'none' }], {
        ...TRAVEL,
        fill: 'backwards',
        easing: 'cubic-bezier(.45, 0, .2, 1)',
      })
    dips.current?.animate([{ transform: 'none' }, { transform: 'translateY(-16%)' }, { transform: 'none' }], {
      duration: 700,
      delay: travels ? TRAVEL.delay + TRAVEL.duration : TRAVEL.delay,
      iterations: 2,
      easing: 'ease-in-out',
    })
  }, [screen, x, y, size, turn, width])

  return (
    <div
      ref={pointer}
      className={byWayOut ? 'pointer pointer-by-way-out' : 'pointer'}
      style={{
        left: share(x - (POINTER.width / 2) * size, width),
        top: share(y - POINTER.length * size, HEIGHT),
        width: share(POINTER.width * size, width),
        aspectRatio: `${POINTER.width} / ${POINTER.length}`,
      }}
    >
      <div className="pointer-turned" data-testid="pointer" style={{ transform: `rotate(${turn}deg)` }}>
        <div ref={dips}>
          <ArrowArt />
        </div>
      </div>
    </div>
  )
}
