import { useEffect, useRef, useState, type PointerEvent } from 'react'

interface Props {
  letters: string
  onChoose: () => void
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

/** A wooden letter. A child can tap it, or drag it onto the element marked `data-drop`, or off it. */
export function Tile({ letters, onChoose, wrong = false, bounced = 0, hinted = false, gone = false, comesOff = false }: Props) {
  const from = useRef<{ x: number; y: number } | null>(null)
  const dragged = useRef(false)
  const [offset, setOffset] = useState<{ x: number; y: number } | null>(null)
  const tile = useRef<HTMLButtonElement>(null)
  // A new `key` would play it again too, but a button that is built again does nothing for a moment (`doubleTaps.ts`).
  useEffect(() => {
    if (bounced > 0) for (const wobble of tile.current!.getAnimations()) wobble.currentTime = 0
  }, [bounced])

  function press(event: PointerEvent<HTMLButtonElement>) {
    if (!event.isPrimary || event.button !== 0) return
    dragged.current = false
    from.current = { x: event.clientX, y: event.clientY }
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function move(event: PointerEvent) {
    if (!from.current) return
    const x = event.clientX - from.current.x
    const y = event.clientY - from.current.y
    if (!dragged.current && Math.hypot(x, y) < DRAG_STARTS_AT) return
    dragged.current = true
    setOffset({ x, y })
  }

  function release(event: PointerEvent) {
    const wasDragged = from.current !== null && dragged.current
    letGo()
    if (wasDragged && isOverBoard(event) !== comesOff) onChoose()
  }

  function letGo() {
    from.current = null
    setOffset(null)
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
      data-dragging={offset !== null || undefined}
      disabled={gone || wrong}
      style={offset ? { transform: `translate(${offset.x}px, ${offset.y}px)` } : undefined}
      onPointerDown={press}
      onPointerMove={move}
      onPointerUp={release}
      onPointerCancel={letGo}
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

function isOverBoard({ clientX, clientY }: PointerEvent): boolean {
  const board = document.querySelector('[data-drop]')?.getBoundingClientRect()
  return (
    board !== undefined &&
    clientX >= board.left &&
    clientX <= board.right &&
    clientY >= board.top &&
    clientY <= board.bottom
  )
}
