import { useCallback, useEffect, useRef, useState } from 'react'
import type { Speech } from '../voice/speech'
import { hush, say } from '../voice/voice'
import { useAskAgain } from './useAskAgain'

/**
 * Asks something out loud when the screen opens, and again when the child wants. `heard` turns true once the child has
 * heard all of it. Until then nothing may be answered or scored. A child who leaves the app and comes back hears it
 * again until it is `answered`. Without that, there is nothing to answer, and it is said again only if they had not heard it all.
 */
export function usePrompt(speech: readonly Speech[], answered?: boolean) {
  const [heard, setHeard] = useState(false)
  const [unheard, setUnheard] = useState(false)
  const latest = useRef(speech)
  useEffect(() => {
    latest.current = speech
  })

  const ask = useCallback(async () => {
    setUnheard(false)
    const result = await say(...latest.current)
    if (result === 'heard') setHeard(true)
    if (result === 'unheard') setUnheard(true)
    return result
  }, [])

  useEffect(() => {
    void ask()
    return hush
  }, [ask])

  useAskAgain(ask, answered ?? heard)

  return { heard, unheard, ask: () => void ask() }
}
