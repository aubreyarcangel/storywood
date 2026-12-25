import { useLayoutEffect, useRef, useState } from 'react'
import { HEIGHT, type Point } from './layout'
import { type Pointer as Place, POINTER } from './pointing'
import { ArrowArt } from './pictures'

/** What the arrow last pointed at on each child's screens, and where, as a share of the width, so that it can travel from there. */
const lastPointed = new Map<string, Point & { target: string }>()

const share = (part: number, whole: number) => `${(100 * part) / whole}%`

/** How long the arrow takes to travel, and how long it waits first. It is there soon, because until then it marks the wrong place. */
const TRAVEL = { duration: 900, delay: 200 }

interface PointerProps {
  /** Whose screen it is, and which. */
  screen: string
  /** What it points at. Give it as the key too, so that a new target starts over. */
  target: string
  at: Place
  width: number
  byWayOut?: boolean
  /** Out of sight for now. It does not dip again when it comes back. */
  hidden?: boolean
}

/**
 * The arrow that marks the suggestion. It dips twice when the screen opens and is then still, also when the device is turned. It travels first
 * when the suggestion has changed since this screen was last seen. It lies over the wood's drawing, not in it, and is placed in the drawing's units.
 */
export function Pointer({ screen, target, at, width, byWayOut = false, hidden = false }: PointerProps) {
  const pointer = useRef<HTMLDivElement>(null)
  const dips = useRef<HTMLDivElement>(null)
  const { x, y, size, turn } = at
  const [opened] = useState(() => ({ x, y, width, before: lastPointed.get(screen) }))

  useLayoutEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const { before } = opened
    const travels = before !== undefined && before.target !== target
    const pixels = innerHeight / HEIGHT
    const travel = travels
      ? pointer.current?.animate(
          [{ transform: `translate(${(before.x * opened.width - opened.x) * pixels}px, ${(before.y - opened.y) * pixels}px)` }, { transform: 'none' }],
          { ...TRAVEL, fill: 'backwards', easing: 'cubic-bezier(.45, 0, .2, 1)' },
        )
      : undefined
    const dip = dips.current?.animate([{ transform: 'none' }, { transform: 'translateY(-16%)' }, { transform: 'none' }], {
      duration: 700,
      delay: travels ? TRAVEL.delay + TRAVEL.duration : 500,
      iterations: 2,
      easing: 'ease-in-out',
    })
    return () => {
      travel?.cancel()
      dip?.cancel()
    }
  }, [opened, target])

  useLayoutEffect(() => {
    lastPointed.set(screen, { target, x: x / width, y })
  }, [screen, target, x, y, width])

  return (
    <div
      ref={pointer}
      className={byWayOut ? 'pointer pointer-by-way-out' : 'pointer'}
      hidden={hidden}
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
