import type { SoundId } from '../content/sounds'
import type { Word } from '../content/types'
import type { Sounding } from './useSoundOut'

interface Props {
  word: Word
  /** Letters that make one of these sounds are lit. */
  lit?: readonly SoundId[]
  sounding?: Sounding
  /** How to write the word when a sentence needs a capital or a full stop. The letters must stay in the same places. */
  shown?: string
}

export function Letters({ word, lit = [], sounding = null, shown = word.text }: Props) {
  return (
    <span className="letters reading">
      {[...shown].map((letter, place) => {
        const index = word.parts.findIndex((part) => part.at.includes(place))
        const part = word.parts[index]
        const isLit = part !== undefined && lit.includes(part.sound)
        const isSounding = part !== undefined && (sounding === 'whole' || sounding === index)
        return (
          <span key={place} data-lit={isLit || undefined} data-sounding={isSounding || undefined}>
            {letter}
          </span>
        )
      })}
    </span>
  )
}
