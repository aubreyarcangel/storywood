import type { ReactNode } from 'react'
import { soundOfLetter } from '../../content/letters'
import { saySound } from '../../voice/speech'
import { say } from '../../voice/voice'

/** A letter by itself, as large as it can be, with its feet on the line that every other letter stands on. A tap says its sound once the child has `heard` about it.
 *  `lowTail` lifts the letter to make room for a tail below the line. */
export function LetterCard({ letter, lowTail, heard, onTap, children }: { letter: string; lowTail: boolean; heard: boolean; onTap?: () => void; children?: ReactNode }) {
  return (
    <button
      type="button"
      className="word-card letter-card reading"
      data-low={lowTail || undefined}
      data-wide={/[mw]/i.test(letter) || undefined}
      aria-disabled={!heard}
      onClick={() => {
        if (!heard) return
        void say(saySound(soundOfLetter(letter.toLowerCase())))
        onTap?.()
      }}
    >
      {letter}
      {children}
    </button>
  )
}
