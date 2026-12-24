import { useCallback, useState } from 'react'
import type { SoundId } from '../content/sounds'
import type { Word } from '../content/types'
import { sayLine, saySmooth, saySound, sayWord, type Speech } from '../voice/speech'
import { canSay, say, saySmoothly, type Heard } from '../voice/voice'

/** How far into a word the voice is: the last of its `parts` to start, or all of it said whole. */
export type Sounding = number | 'whole' | null

/** A word sounded out and then said whole, for when no letters light with it. */
export const soundsOf = (word: Word): Speech[] => {
  const sounds = word.parts.map((part) => part.sound)
  const smooth = saySmooth(sounds)
  return [...(canSay(smooth) ? [smooth] : sounds.map(saySound).filter(canSay)), sayWord(word)]
}

export interface FirstTry {
  sounds: readonly SoundId[]
  /** Said after it, when it has not made a word. */
  line: string
}

/** Sounds a word out in one stretch and then says it whole, and tells where it has got to so the letters can light. */
export function useSoundOut() {
  const [sounding, setSounding] = useState<Sounding>(null)

  const soundOut = useCallback(async (word: Word, before: readonly Speech[] = [], firstTry?: FirstTry): Promise<Heard> => {
    if (before.length > 0) {
      setSounding(null)
      const heard = await say(...before)
      if (heard !== 'heard') return heard
    }
    const light = async (sounds: readonly SoundId[]): Promise<Heard> => {
      const smooth = saySmooth(sounds)
      if (canSay(smooth)) {
        setSounding(null)
        return saySmoothly(smooth, setSounding)
      }
      // Not recorded in one stretch: one sound at a time.
      for (const [index, id] of sounds.entries()) {
        const sound = saySound(id)
        if (!canSay(sound)) continue
        setSounding(index)
        const heard = await say(sound)
        if (heard === 'cut') return heard
      }
      return 'heard'
    }
    if (firstTry) {
      if ((await light(firstTry.sounds)) === 'cut') return 'cut'
      setSounding(null)
      const heard = await say(sayLine(firstTry.line))
      if (heard !== 'heard') return heard
    }
    if ((await light(word.parts.map((part) => part.sound))) === 'cut') return 'cut'
    setSounding('whole')
    const heard = await say(sayWord(word))
    if (heard !== 'cut') setSounding(null)
    return heard
  }, [])

  const settle = useCallback(() => setSounding(null), [])
  return { sounding, soundOut, settle }
}
