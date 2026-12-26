import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { comesOffBoard, landsOn } from './drop'
import { useWobble } from './useWobble'

interface Props {
  letters: string
  onChoose: () => void
  /** False while the child has not heard what to do. A tile dropped before that waits where it landed, and counts once they have. */
  ready: boolean
  /** A wrong tile goes back to its place and stays there. */
  wrong?: boolean
  /** Wrong for now, but it may be right later in the word. The number of the miss, so that it wobbles again when it is tried again. */
  bounced?: number
  /** The right one, shown after a miss. */
  hinted?: boolean
  /** It has landed on the board, so its place is empty. */
  gone?: boolean
  /** It is on the board, and a child drags it off. */
  comesOff?: boolean
}

/** A finger that has moved this far, in pixels, is dragging and not tapping. */
export const DRAG_STARTS_AT = 8

interface Offset {
  x: number
  y: number
}

/** Sends the tile that waits on the board back to its place. Only one waits at a time, the last one dropped. */
let sendBack: (() => void) | undefined

/** A wooden letter. A child can tap it, or drag it onto the element marked `data-drop`, or off it. */
export function Tile({ letters, onChoose, ready, wrong = false, bounced = 0, hinted = false, gone = false, comesOff = false }: Props) {
  /** Where the finger went down, and how far from its place the tile was then. */
  const from = useRef<{ finger: Offset; tile: Offset } | null>(null)
  const dragged = useRef(false)
  const [offset, setOffset] = useState<Offset | null>(null)
  const [waiting, setWaiting] = useState(false)
  const tile = useWobble(bounced)

  useEffect(() => {
    if (!waiting) return
    if (ready) {
      goBack()
      onChoose()
      return
    }
    sendBack?.()
    sendBack = goBack
    return () => {
      if (sendBack === goBack) sendBack = undefined
    }
    // Once, when it can count. `onChoose` is new each time this renders.
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [waiting, ready])

  function press(event: PointerEvent<HTMLButtonElement>) {
    if (!event.isPrimary || event.button !== 0) return
    dragged.current = false
    from.current = { finger: { x: event.clientX, y: event.clientY }, tile: offset ?? { x: 0, y: 0 } }
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function move(event: PointerEvent) {
    if (!from.current) return
    const { finger, tile } = from.current
    const x = event.clientX - finger.x
    const y = event.clientY - finger.y
    if (!dragged.current && Math.hypot(x, y) < DRAG_STARTS_AT) return
    dragged.current = true
    // Picked up again, it no longer waits.
    setWaiting(false)
    setOffset({ x: tile.x + x, y: tile.y + y })
  }

  function release(event: PointerEvent<HTMLButtonElement>) {
    const wasDragged = from.current !== null && dragged.current
    from.current = null
    if (!wasDragged) return
    const landed = whereItLands(event, offset ?? { x: 0, y: 0 }, comesOff)
    if (landed && !ready) {
      setOffset(landed)
      setWaiting(true)
      return
    }
    goBack()
    if (landed) onChoose()
  }

  function goBack() {
    from.current = null
    setOffset(null)
    setWaiting(false)
  }

  return (
    <button
      ref={tile}
      type="button"
      className="tile reading"
      data-wrong={wrong || undefined}
      data-bounced={bounced > 0 || undefined}
      data-hinted={hinted || undefined}
      data-gone={gone || undefined}
      data-dragging={(offset !== null && !waiting) || undefined}
      data-waiting={waiting || undefined}
      disabled={gone || wrong}
      style={offset ? { transform: `translate(${offset.x}px, ${offset.y}px)` } : undefined}
      onPointerDown={press}
      onPointerMove={move}
      onPointerUp={release}
      onPointerCancel={goBack}
      // A drag ends in a click too, and has already been dealt with.
      onClick={() => {
        if (!dragged.current) onChoose()
        dragged.current = false
      }}
    >
      {letters}
    </button>
  )
}

/** How far from its place the tile comes to rest, or nothing if it goes back. One that is put on the board rests over the empty place. */
function whereItLands({ clientX, clientY, currentTarget }: PointerEvent<HTMLButtonElement>, offset: Offset, comesOff: boolean): Offset | undefined {
  const onto = document.querySelector('[data-drop]')
  if (!onto) return undefined
  const [tile, board] = [currentTarget.getBoundingClientRect(), onto.getBoundingClientRect()]
  const home = new DOMRect(tile.x - offset.x, tile.y - offset.y, tile.width, tile.height)
  const drop = { finger: { x: clientX, y: clientY }, tile, home, board }
  if (comesOff) return comesOffBoard(drop) ? offset : undefined
  if (!landsOn(drop)) return undefined
  const place = (onto.querySelector('[data-next]') ?? onto.querySelector('.slot:not([data-filled])') ?? onto).getBoundingClientRect()
  return { x: place.x + place.width / 2 - home.x - home.width / 2, y: place.y + place.height / 2 - home.y - home.height / 2 }
}
