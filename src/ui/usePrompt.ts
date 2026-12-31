import { useCallback, useEffect, useRef, useState } from 'react'
import type { Speech } from '../voice/speech'
import { hush, say, soundsStarted } from '../voice/voice'
import { useAskAgain } from './useAskAgain'

/**
 * Asks something out loud when the screen opens, and again when the child wants. `heard` turns true once the child has
 * heard all of it. Until then nothing may be answered or scored. A child who leaves the app and comes back hears it
 * again until it is `answered`. Without that, there is nothing to answer, and it is said again only if they had not heard it all.
 * `opening` is said before it, once: never again after anything has sounded here, not even when the child cuts it short.
 * If it alone cannot be played, the question is asked without it.
 * `hearings` counts the times they have heard all of it.
 * `retry` asks again, and is there only while nothing can be answered because it could not be heard. A tile or card that would answer
 * calls it instead when it is touched, so that the touch is not lost, and an iPad that gives sound only from a touch can say it.
 * `help` is said right after it, but the child may answer without waiting for that.
 */
export function usePrompt(speech: readonly Speech[], answered?: boolean, opening?: Speech, help: readonly Speech[] = []) {
  const [hearings, setHearings] = useState(0)
  const [unheard, setUnheard] = useState(false)
  const latest = useRef({ speech, opening, help })
  useEffect(() => {
    latest.current = { speech, opening, help }
  })
  const [soundsBefore] = useState(soundsStarted)

  const waiting = useRef<ReturnType<typeof setTimeout>>(undefined)
  const dropLater = useCallback(() => clearTimeout(waiting.current), [])
  /** Says this after a pause, unless the question is asked again or `dropLater` is called first. */
  const sayLater = useCallback((speech: readonly Speech[], ms: number) => {
    clearTimeout(waiting.current)
    waiting.current = setTimeout(() => void say(...speech).then((result) => result !== 'cut' && setUnheard(result === 'unheard')), ms)
  }, [])

  const ask = useCallback(async () => {
    dropLater()
    setUnheard(false)
    const { speech, opening } = latest.current
    if (opening && soundsStarted() === soundsBefore && (await say(opening)) === 'cut') return 'cut'
    let result = await say(...speech)
    if (result === 'heard') {
      setHearings((before) => before + 1)
      if (latest.current.help.length > 0) result = await say(...latest.current.help)
    }
    if (result === 'unheard') setUnheard(true)
    return result
  }, [soundsBefore, dropLater])

  useEffect(() => {
    void ask()
    return () => {
      dropLater()
      hush()
    }
  }, [ask, dropLater])

  const heard = hearings > 0
  useAskAgain(ask, answered ?? heard)

  const retry = unheard && !heard ? () => void ask() : undefined
  return { heard, hearings, unheard, ask: () => void ask(), retry, sayLater, dropLater }
}
