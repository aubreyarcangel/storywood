import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react'
import { comesOffBoard, landsOn, type Point } from './drop'
import { isSameMiss, useWobble } from './useWobble'

interface Props {
  letters: string
  onChoose: () => void
  /** False while the child has not heard what to do. A tile dropped before that waits where it landed, and counts once they have. */
  ready: boolean
  /** From `usePrompt`: there when the child could not hear what to do. A tile that is touched then has it said again, and none goes on waiting for it. */
  retry: (() => void) | undefined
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
  /** It changes the word, and an ending goes on after it. Both can wait together, and this one counts first. */
  changes?: boolean
}

/** A finger that has moved this far, in pixels, is dragging and not tapping. */
export const DRAG_STARTS_AT = 8

/** Sends the waiting tile back to its place. Of those put on the board only one waits at a time, the last one dropped, and so it is with those taken off
 *  and those that change the word. One of each can wait together: a child who takes the e off *hope*, or doubles the p of *hop*, and puts *ing* on while the voice is talking has done both. */
const sendBack: Partial<Record<'on' | 'off' | 'change', (() => void) | undefined>> = {}
/** Moves the waiting letter that changes the word to the left, where there is no room for the ending after it. */
let makeRoom: ((by: number) => void) | undefined

/** A wooden letter. A child can tap it, or drag it onto the element marked `data-drop`, or off it. */
export function Tile({ letters, onChoose, ready, retry, wrong = false, bounced = 0, hinted = false, gone = false, comesOff = false, changes = false }: Props) {
  /** Where the finger went down, and how far from its place the tile was then. */
  const from = useRef<{ finger: Point; offset: Point } | null>(null)
  const dragged = useRef(false)
  const [offset, setOffset] = useState<Point | null>(null)
  const [waiting, setWaiting] = useState(false)
  const tile = useWobble(bounced)
  const goes = comesOff ? 'off' : changes ? 'change' : 'on'

  const goBack = useCallback(() => {
    from.current = null
    setOffset(null)
    setWaiting(false)
  }, [])

  useEffect(() => {
    if (!waiting) return
    if (ready) {
      // A finger that rests on it now has nothing left to choose when it lifts.
      if (from.current) dragged.current = true
      goBack()
      // The tiles lie in any order, and a change that waited too has to count before its ending.
      if (goes === 'on') queueMicrotask(onChoose)
      else onChoose()
    }
    return () => {
      if (sendBack[goes] === goBack) sendBack[goes] = undefined
    }
    // Once, when it can count. `onChoose` is new each time this renders.
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [waiting, ready])

  // Chrome on a touch screen takes a drag that is let go in motion for a throw, and then drops the next tap anywhere, for a second or more. It does
  // not once the page has said that it handles the drag. React's own listeners cannot say so.
  useEffect(() => {
    const button = tile.current!
    const handled = (event: TouchEvent) => {
      if (dragged.current && event.cancelable) event.preventDefault()
    }
    button.addEventListener('touchmove', handled, { passive: false })
    return () => button.removeEventListener('touchmove', handled)
  }, [tile])

  const unheard = retry !== undefined
  useEffect(() => {
    if (waiting && unheard) goBack()
  }, [waiting, unheard, goBack])

  function press(event: PointerEvent<HTMLButtonElement>) {
    // A tile that is switched off takes no taps, but a browser still tells it about a finger.
    if (!event.isPrimary || event.button !== 0 || wrong || gone) return
    dragged.current = false
    from.current = { finger: { x: event.clientX, y: event.clientY }, offset: offset ?? { x: 0, y: 0 } }
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function move(event: PointerEvent) {
    if (!from.current) return
    const { finger, offset: before } = from.current
    const x = event.clientX - finger.x
    const y = event.clientY - finger.y
    if (!dragged.current && Math.hypot(x, y) < DRAG_STARTS_AT) return
    dragged.current = true
    // Picked up again, it no longer waits.
    setWaiting(false)
    setOffset({ x: before.x + x, y: before.y + y })
  }

  function release(event: PointerEvent<HTMLButtonElement>) {
    const held = from.current
    from.current = null
    if (!held || !dragged.current) return
    // A mouse clicks as it lets go, and that click is part of the drag. A finger does not, and then a key or a screen reader may press next.
    setTimeout(() => (dragged.current = false))
    // Where the finger lifted, not where the tile was last drawn: after a fast drag that can be a move behind.
    const finger = { x: event.clientX, y: event.clientY }
    const moved = { x: held.offset.x + finger.x - held.finger.x, y: held.offset.y + finger.y - held.finger.y }
    const landed = whereItLands(event.currentTarget, finger, moved, goes)
    if (landed && !ready) {
      if (sendBack[goes] !== goBack) sendBack[goes]?.()
      sendBack[goes] = goBack
      if (goes === 'change') makeRoom = (by) => setOffset((rest) => rest && { x: rest.x - by, y: rest.y })
      setOffset(landed)
      setWaiting(true)
      retry?.()
      return
    }
    goBack()
    if (landed) onChoose()
  }

  /** The iPad took the touch away. A tile that waits, and was only touched, goes on waiting. */
  function cancel() {
    // No click comes after a drag that the iPad took away.
    if (dragged.current) {
      dragged.current = false
      goBack()
    } else from.current = null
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
      data-waiting={waiting ? goes : undefined}
      disabled={gone || wrong}
      style={offset ? { transform: `translate(${offset.x}px, ${offset.y}px)` } : undefined}
      onPointerDown={press}
      onPointerMove={move}
      onPointerUp={release}
      onPointerCancel={cancel}
      // A drag ends in a click too, and has already been dealt with.
      onClick={({ currentTarget }) => {
        if (!dragged.current && !isSameMiss(currentTarget)) (retry ?? onChoose)()
        dragged.current = false
      }}
    >
      {letters}
    </button>
  )
}

/**
 * How far from its place the tile comes to rest, or nothing if it goes back. One that is put on the board rests over the empty place, and one that
 * changes the word over the letter or place nearest to where it was let go, which may be right or not. One that is taken off rests in the empty place under the board, wherever it was let go, because above it would cover the button that says the question again.
 */
function whereItLands(button: HTMLElement, finger: Point, moved: Point, goes: 'on' | 'off' | 'change'): Point | undefined {
  const onto = document.querySelector('[data-drop]')
  if (!onto) return undefined
  const [drawn, board] = [button.getBoundingClientRect(), onto.getBoundingClientRect()]
  const shift = new DOMMatrixReadOnly(getComputedStyle(button).transform)
  const home = new DOMRect(drawn.x - shift.e, drawn.y - shift.f, drawn.width, drawn.height)
  const tile = new DOMRect(home.x + moved.x, home.y + moved.y, home.width, home.height)
  const drop = { finger, tile, home, board }
  if (goes === 'off') {
    // Every board that letters come off has an `OffPlace` under it.
    const off = document.querySelector('[data-off]')
    return off && comesOffBoard(drop) ? over(off, home) : undefined
  }
  if (!landsOn(drop)) return undefined
  if (goes === 'change') {
    const away = (place: Element) => Math.abs(over(place, home).x - moved.x)
    const near = over([...onto.querySelectorAll('.board-letter')].reduce((near, place) => (away(place) < away(near) ? place : near)), home)
    return beside(near, home, 'on')
  }
  return beside(over(onto.querySelector('[data-next]:not(.board-letter:not(.slot))') ?? onto.querySelector('.slot:not(.print, [data-filled])') ?? onto, home), home, 'change')
}

/** Moved over where a tile of the other kind waits in the same place already, so that a child sees both: a letter goes before the ending. */
function beside(rest: Point, home: DOMRect, waits: 'on' | 'change'): Point {
  const other = document.querySelector(`.tile[data-waiting='${waits}']`)?.getBoundingClientRect()
  const x = home.x + rest.x
  if (!other || x >= other.right || x + home.width <= other.left) return rest
  const clear = waits === 'on' ? other.left - home.width : other.right
  const fits = Math.min(Math.max(clear, 0), innerWidth - home.width)
  if (fits < clear) makeRoom?.(clear - fits)
  return { x: fits - home.x, y: rest.y }
}

/** How far a tile goes from its home to lie in the middle of this. */
function over(what: Element, home: DOMRect): Point {
  const place = what.getBoundingClientRect()
  return { x: place.x + place.width / 2 - home.x - home.width / 2, y: place.y + place.height / 2 - home.y - home.height / 2 }
}
