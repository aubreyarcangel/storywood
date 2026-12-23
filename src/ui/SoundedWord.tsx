import { useEffect, useRef, useState } from 'react'
import type { SoundId } from '../content/sounds'
import type { Word } from '../content/types'
import { hush, say } from '../voice/voice'
import { saySound, sayWord } from '../voice/speech'

interface Props {
  word: Word
  /** Letters that make one of these sounds are lit. */
  lit?: readonly SoundId[]
  /** How to show the word when a sentence needs a capital or a full stop. The letters must stay in the same places. */
  shown?: string
  onSounded?: () => void
}

/** A word a child can tap to hear sounded out, one spelling at a time, and then said whole. */
export function SoundedWord({ word, lit = [], shown = word.text, onSounded }: Props) {
  const [sounding, setSounding] = useState<number | 'whole' | null>(null)
  const latest = useRef(0)
  useEffect(
    () => () => {
      if (latest.current) hush()
      latest.current = -1
    },
    [],
  )

  async function soundOut() {
    const mine = (latest.current = Math.max(latest.current, 0) + 1)
    const current = () => mine === latest.current
    for (const [index, part] of word.parts.entries()) {
      setSounding(index)
      // A sound with no recording is passed over. The whole word still follows.
      if ((await say(saySound(part.sound))) === 'cut') {
        if (current()) setSounding(null)
        return
      }
      if (!current()) return
    }
    setSounding('whole')
    const heard = await say(sayWord(word))
    if (!current()) return
    setSounding(null)
    if (heard === 'heard') onSounded?.()
  }

  return (
    <button type="button" className="sounded-word reading" aria-label={word.text} onClick={() => void soundOut()}>
      {[...shown].map((letter, place) => {
        const partIndex = word.parts.findIndex((part) => part.at.includes(place))
        const part = word.parts[partIndex]
        const classes = [
          part && lit.includes(part.sound) ? 'is-lit' : '',
          sounding === 'whole' || (sounding !== null && sounding === partIndex) ? 'is-sounding' : '',
        ]
        return (
          <span key={place} className={classes.join(' ').trim() || undefined}>
            {letter}
          </span>
        )
      })}
    </button>
  )
}
