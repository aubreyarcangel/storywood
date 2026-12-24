import { useEffect, useRef } from 'react'
import type { Heard } from '../voice/voice'

const BEAT_MS = 1000
/** A beat this late means the iPad had put the app to sleep. */
const ASLEEP_MS = 5000

/**
 * Asks again when the child comes back to the app, whether or not they had heard it all before, until they have `answered`.
 * If the iPad gives no sound yet, their first tap asks instead, and does nothing else.
 */
export function useAskAgain(ask: () => Promise<Heard>, answered: boolean): void {
  const latest = useRef({ ask, answered })
  useEffect(() => {
    latest.current = { ask, answered }
  })

  useEffect(() => {
    let forgetTap = () => {}
    let returns = 0

    const comeBack = async () => {
      const mine = ++returns
      forgetTap()
      if (latest.current.answered) return
      const heard = await latest.current.ask()
      if (heard === 'unheard' && mine === returns && !document.hidden) forgetTap = askOnNextTap(() => void latest.current.ask())
    }

    // An iPad can fall asleep before it says that the app is hidden, and then says nothing on waking either.
    let lastBeat = Date.now()
    const beat = setInterval(() => {
      const late = Date.now() - lastBeat > ASLEEP_MS
      lastBeat = Date.now()
      if (late && !document.hidden) void comeBack()
    }, BEAT_MS)
    const look = () => {
      lastBeat = Date.now()
      if (!document.hidden) void comeBack()
    }
    document.addEventListener('visibilitychange', look)
    return () => {
      returns += 1
      forgetTap()
      clearInterval(beat)
      document.removeEventListener('visibilitychange', look)
    }
  }, [])
}

/** Takes the next tap anywhere but on the way back to the wood. Returns how to stop waiting for it. */
function askOnNextTap(ask: () => void): () => void {
  const take = (event: Event) => {
    if (event.target instanceof Element && event.target.closest('.back-to-wood')) return
    // Pressing is taken too, so that a letter tile is not picked up.
    event.stopPropagation()
    if (event.type !== 'click') return
    event.preventDefault()
    forget()
    ask()
  }
  const forget = () => {
    removeEventListener('pointerdown', take, true)
    removeEventListener('click', take, true)
  }
  addEventListener('pointerdown', take, true)
  addEventListener('click', take, true)
  return forget
}
