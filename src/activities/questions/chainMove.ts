import type { Word } from '../../content/types'
import { lettersOf } from '../../content/word'

/** What changes between two words of a chain: `letters` go in at `at`, in place of the `out` letters there now. */
export interface ChainMove {
  at: number
  out: number
  letters: string
}

export function chainMove(from: Word, to: Word): ChainMove {
  // A spelling swapped whole, such as the ch of chip for the sh of ship, is one move.
  if (from.parts.length === to.parts.length) {
    const swapped = to.parts.flatMap((part, i) => {
      const before = from.parts[i]!
      return lettersOf(to, part) === lettersOf(from, before) ? [] : [{ part, before }]
    })
    const [only] = swapped
    // Not for magic e, whose letters are apart: *whale* to *while* changes one letter.
    const together = only?.part.at.every((place, i) => place === only.part.at[0]! + i)
    if (swapped.length === 1 && only && together && only.part.at.length === only.before.at.length) {
      return { at: only.before.at[0]!, out: only.before.at.length, letters: lettersOf(to, only.part) }
    }
  }
  return textMove(from.text, to.text)
}

/** The same for any letters on the board, which need not be a word: *hop* to *hopp*. */
export function textMove(from: string, to: string): ChainMove {
  // A part that goes in front stays whole: *mis* before *match*, which starts with the same m.
  if (to.length > from.length && to.endsWith(from)) return { at: 0, out: 0, letters: to.slice(0, to.length - from.length) }
  if (from.length > to.length && from.endsWith(to)) return { at: 0, out: from.length - to.length, letters: '' }
  let start = 0
  while (start < from.length && from[start] === to[start]) start++
  let end = 0
  while (end < Math.min(from.length, to.length) - start && from.at(-1 - end) === to.at(-1 - end)) end++
  return { at: start, out: from.length - start - end, letters: to.slice(start, to.length - end) }
}

/** The letters of a word that can each be taken off, with where each starts. A whole ending comes off in one move, so its letters stay together. */
export function comeOff(from: Word, to: Word): { place: number; letters: string }[] {
  const { at, out } = chainMove(from, to)
  return [...from.text].flatMap((letter, place) => {
    if (place > at && place < at + out) return []
    return [{ place, letters: place === at ? from.text.slice(at, at + out) : letter }]
  })
}

/** Whether taking off what starts at `place` makes the word. Either e of *meet* makes *met*. */
export function takesAway(from: Word, to: Word, place: number): boolean {
  const without = from.text.slice(0, place) + from.text.slice(place + 1)
  return without === to.text || place === chainMove(from, to).at
}
