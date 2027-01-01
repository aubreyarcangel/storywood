import { lessonLines, line } from '../../content/lines'
import type { Make, Pattern } from '../../content/types'
import { sayLine, sayWord, type Speech } from '../../voice/speech'
import { twoMovesTo } from '../questions/twoMoves'

/** One thing at a time in the lesson: the voice speaks, and then the child puts the letters in or takes them off, or only listens. */
export interface Turn {
  make: Make
  /** `change` is two moves: the word changes, and then its ending goes on. */
  does: 'put' | 'change' | 'take' | 'listen'
  says: readonly Speech[]
}

/** What the child makes in the lesson. Where words are made in two moves, the last one is of the kind the others leave out, so that a word that changes and one that does not are both seen before they are asked. */
export const makesIn = ({ teaching, twoMoves }: Pattern): readonly Make[] => (teaching ? [...(twoMoves?.makes ?? teaching.makes), ...(twoMoves?.shown ? [twoMoves.shown] : [])] : [])

/** *hop*, put the e in, *hope* and the rule, take it off, *hop*, put it back, *hope*. The rule comes once, after the first word made.
 *  A word made in two moves stays made, so that the lesson does not get longer. */
export function makeTurns(makes: readonly Make[], { lesson, twoMoves }: Pick<Pattern, 'lesson' | 'twoMoves'>): Turn[] {
  return makes.flatMap((make, i): Turn[] => {
    const { word, from, letters, put, away } = make
    // A gap is not a word, so there the child hears which word it will be.
    const before = from ? [sayWord(from)] : [sayLine(line('chainAsk', word))]
    const back = letters.length > 1 ? lessonLines.putThemBack : lessonLines.putBack
    const made: Turn = { make, does: 'listen', says: [sayWord(word), ...(i === 0 ? lesson.lines.map(sayLine) : [])] }
    if (twoMovesTo({ twoMoves }, from, word)) return [{ make, does: 'change', says: [...before, sayLine(put)] }, made]
    return [
      { make, does: 'put', says: [...before, sayLine(put)] },
      made,
      ...(away
        ? [
            { make, does: 'take', says: [sayLine(away)] } as const,
            { make, does: 'put', says: [...before, sayLine(back)] } as const,
            { make, does: 'listen', says: [sayWord(word)] } as const,
          ]
        : []),
    ]
  })
}
