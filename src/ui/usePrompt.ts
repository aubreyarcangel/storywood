import { useCallback, useEffect, useRef, useState } from 'react'
import type { Speech } from '../voice/speech'
import { hush, say } from '../voice/voice'

/**
 * Asks something out loud when the screen opens, and again when the child wants. `heard` turns true once the child has
 * heard all of it. Until then nothing may be answered or scored.
 */
export function usePrompt(...speech: readonly Speech[]) {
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
  }, [])

  useEffect(() => {
    void ask()
    return hush
  }, [ask])

  return { heard, unheard, ask: () => void ask() }
}
