import type { Pattern, Word } from '../../content/types'
import { partsTaught } from '../../content/uses'

export interface Question {
  word: Word
  choices: readonly Word[]
}

const hasPattern = (pattern: Pattern, word: Word) => partsTaught(word, pattern).length > 0

/**
 * One question on a pattern: hear a word and tap it. All the words come from the pattern's own lists, so nothing is made up.
 * Close-sounding sets come first, because hearing the first sound is no help with them. The pairs make up the number.
 */
export function startingQuestion(pattern: Pattern, number: number): Question {
  const close = pattern.closeWords.sets.map(({ word, others }) => ({ word, choices: [word, ...others] }))
  const isClose = (word: Word) => close.some((question) => question.word.text === word.text)
  const questions = [...close, ...fromPairs(pattern).filter(({ word }) => !isClose(word))]
  const { word, choices } = questions[number % questions.length]!
  // The answer's place changes from question to question, but not by chance, so a person can check every one.
  const turn = (pattern.id.length + number) % choices.length
  return { word, choices: [...choices.slice(turn), ...choices.slice(0, turn)] }
}

/** Four words from two pairs. One differs from the answer only by the pattern, and the other pair differs from both. */
function fromPairs(pattern: Pattern): Question[] {
  const pairs = pattern.pairs.map(({ word, other }) =>
    hasPattern(pattern, word) ? { has: word, lacks: other } : { has: other, lacks: word },
  )
  return pairs.map(({ has, lacks }, i) => {
    const next = pairs[(i + 1) % pairs.length]!
    return { word: has, choices: [has, lacks, next.has, next.lacks] }
  })
}
