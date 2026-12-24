import { useEffect, useRef } from 'react'
import { soundsStarted, type Heard } from '../voice/voice'
import { DRAG_STARTS_AT } from './Tile'

const BEAT_MS = 1000
/** A beat this late means the iPad had put the app to sleep. */
const ASLEEP_MS = 5000

/**
 * Asks again when the child comes back to the app, whether or not they had heard it all before, until they have `answered`.
 * An iPad may give no sound until it is touched. So if nothing has sounded yet, the first tap asks, and does nothing else.
 */
export function useAskAgain(ask: () => Promise<Heard>, answered: boolean): void {
  const latest = useRef({ ask, answered })
  useEffect(() => {
    latest.current = { ask, answered }
  })

  useEffect(() => {
    let forgetTap = () => {}
    // An iPad can fall asleep before it says that the app is hidden, and then says nothing on waking either.
    let lastBeat = Date.now()

    const look = () => {
      lastBeat = Date.now()
      if (document.hidden) return
      forgetTap()
      if (latest.current.answered) return
      const before = soundsStarted()
      const isSilent = () => soundsStarted() === before && !latest.current.answered
      forgetTap = askOnFirstTap(isSilent, () => void latest.current.ask())
      void latest.current.ask()
    }
    const beat = setInterval(() => {
      if (Date.now() - lastBeat > ASLEEP_MS) look()
      lastBeat = Date.now()
    }, BEAT_MS)
    document.addEventListener('visibilitychange', look)
    return () => {
      forgetTap()
      clearInterval(beat)
      document.removeEventListener('visibilitychange', look)
    }
  }, [])
}

/**
 * Takes the first tap or drag if it is still silent by then, except on a way out (`data-way-out`). It takes only one, so an iPad with
 * no sound at all does not keep a child from going on. Returns how to stop waiting for it.
 */
function askOnFirstTap(isSilent: () => boolean, ask: () => void): () => void {
  /** Where the finger went down, once that has been taken. */
  let pressed: { x: number; y: number } | undefined
  let asked = false

  const isWayOut = ({ target }: Event) => target instanceof Element && target.closest('[data-way-out]') !== null
  const press = (event: PointerEvent) => {
    pressed = undefined
    if (asked || !isSilent()) return forget()
    if (isWayOut(event)) return
    // Kept from a letter tile, which would otherwise be picked up.
    event.stopPropagation()
    pressed = { x: event.clientX, y: event.clientY }
  }
  const lift = (event: PointerEvent) => {
    // A tap asks when its click comes, because every iPad lets a click start sound. A drag may not end in one.
    if (!pressed || Math.hypot(event.clientX - pressed.x, event.clientY - pressed.y) < DRAG_STARTS_AT) return
    asked = true
    if (isSilent()) ask()
  }
  const click = (event: MouseEvent) => {
    if (!pressed && !isSilent()) return forget()
    if (isWayOut(event)) return
    event.stopPropagation()
    event.preventDefault()
    forget()
    if (!asked && isSilent()) ask()
  }
  const forget = () => {
    removeEventListener('pointerdown', press, true)
    removeEventListener('pointerup', lift, true)
    removeEventListener('click', click, true)
  }
  addEventListener('pointerdown', press, true)
  addEventListener('pointerup', lift, true)
  addEventListener('click', click, true)
  return forget
}
