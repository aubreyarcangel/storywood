import { useEffect } from 'react'
import { getReady } from '../voice/ready'
import { clipKey, type Speech } from '../voice/speech'

/** Fetches what a tap on this screen is likely to say, so that it is heard at once. */
export function useReady(speech: readonly Speech[]): void {
  const names = speech.map(clipKey).join(' ')
  useEffect(() => {
    getReady(speech)
    // The list is new each time a screen renders. Only other recordings matter.
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [names])
}
