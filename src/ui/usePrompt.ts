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
  const missed = useRef(false)
  useEffect(() => {
    latest.current = speech
  })

  const ask = useCallback(async () => {
    setUnheard(false)
    const result = await say(...latest.current)
    if (result !== 'cut') missed.current = result === 'unheard'
    if (result === 'heard') setHeard(true)
    if (result === 'unheard') setUnheard(true)
  }, [])

  useEffect(() => {
    void ask()
    return hush
  }, [ask])

  // A child who comes back to a question that was cut off hears it again, without having to know to ask. It reads
  // `missed` and not `unheard`, because an iPad can stop the app before React has drawn the change.
  useEffect(() => {
    const comeBack = () => {
      if (!document.hidden && missed.current) void ask()
    }
    document.addEventListener('visibilitychange', comeBack)
    return () => document.removeEventListener('visibilitychange', comeBack)
  }, [ask])

  return { heard, unheard, ask: () => void ask() }
}
