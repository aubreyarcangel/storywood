import type { Pattern, Word } from '../content/types'
import { partsTaught } from '../content/uses'
import type { Sounding } from './useSoundOut'

interface Props {
  word: Word
  /** The letters that are this pattern's are lit. */
  lit?: Pattern | undefined
  /** The letters light as their sounds start and stay lit, because a p or a t is over too soon to see. */
  sounding?: Sounding
  /** How to write the word when a sentence needs a capital or a full stop. The letters must stay in the same places. */
  shown?: string
}

export function Letters({ word, lit, sounding = null, shown = word.text }: Props) {
  const litParts = lit ? partsTaught(word, lit) : []
  return (
    <span className="letters reading">
      {[...shown].map((letter, place) => {
        const index = word.parts.findIndex((part) => part.at.includes(place))
        const part = word.parts[index]
        const isLit = litParts.includes(index)
        const isSounding = part !== undefined && (sounding === 'whole' || (sounding !== null && index <= sounding))
        return (
          <span key={place} data-lit={isLit || undefined} data-sounding={isSounding || undefined}>
            {letter}
          </span>
        )
      })}
    </span>
  )
}
