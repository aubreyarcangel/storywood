import { useEffect, useRef } from 'react'
import type { SoundId } from '../content/sounds'
import type { Word } from '../content/types'
import { hush } from '../voice/voice'
import { Letters } from './Letters'
import { useSoundOut, type FirstTry } from './useSoundOut'

interface Props {
  word: Word
  lit?: readonly SoundId[]
  shown?: string
  /** Sounds to try before the word's own. */
  firstTry?: FirstTry
  /** The child heard it to the end. */
  onSounded?: () => void
  /** The child heard any of it, even if something else then cut it short. */
  onHelped?: () => void
}

/** A word a child can tap to hear sounded out, one spelling at a time, and then said whole. */
export function SoundedWord({ word, lit, shown, firstTry, onSounded, onHelped }: Props) {
  const { sounding, soundOut, settle } = useSoundOut()
  const taps = useRef(0)
  useEffect(
    () => () => {
      if (taps.current > 0) hush()
    },
    [],
  )

  async function tap() {
    const mine = ++taps.current
    const heard = await soundOut(word, [], firstTry)
    // A later tap on this same word has already taken over the lights.
    if (mine !== taps.current) return
    settle()
    if (heard === 'heard') onSounded?.()
    if (heard !== 'unheard') onHelped?.()
  }

  return (
    <button type="button" className="sounded-word" aria-label={word.text} onClick={() => void tap()}>
      <Letters word={word} lit={lit} sounding={sounding} shown={shown} />
    </button>
  )
}
