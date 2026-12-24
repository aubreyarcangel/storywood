import { lessonLines, line } from '../../content/lines'
import type { Make, Pattern } from '../../content/types'
import { sayLine, sayWord, type Speech } from '../../voice/speech'

/** One thing at a time in the lesson: the voice speaks, and then the child puts the letters in or takes them off, or only listens. */
export interface Turn {
  make: Make
  does: 'put' | 'take' | 'listen'
  says: readonly Speech[]
}

/** *hop*, put the e in, *hope* and the rule, take it off, *hop*, put it back, *hope*. The rule comes once, after the first word made. */
export function makeTurns(makes: readonly Make[], { lesson }: Pick<Pattern, 'lesson'>): Turn[] {
  return makes.flatMap((make, i): Turn[] => {
    const { word, from, letters, put, away } = make
    // A gap is not a word, so there the child hears which word it will be.
    const before = from ? [sayWord(from)] : [sayLine(line('chainAsk', word))]
    const back = letters.length > 1 ? lessonLines.putThemBack : lessonLines.putBack
    const made: Turn = { make, does: 'listen', says: [sayWord(word), ...(i === 0 ? lesson.lines.map(sayLine) : [])] }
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
