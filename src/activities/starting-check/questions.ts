import type { Pattern, Word } from '../../content/types'

export interface Question {
  word: Word
  choices: readonly Word[]
}

const hasPattern = (pattern: Pattern, word: Word) => word.parts.some((part) => pattern.sounds.includes(part.sound))

/**
 * One question on a pattern: hear a word and tap it out of three. All three come from the pattern's own pairs, so nothing
 * is made up. One differs from the answer only by the pattern, and one has the pattern too.
 */
export function startingQuestion(pattern: Pattern, number: number): Question {
  const words = pattern.pairs.map(({ word, other }) =>
    hasPattern(pattern, word) ? { has: word, lacks: other } : { has: other, lacks: word },
  )
  const { has, lacks } = words[number % words.length]!
  const another = words[(number + 1) % words.length]!.has
  const choices = [has, lacks, another]
  // The answer's place changes from question to question, but not by chance, so a person can check every one.
  const turn = (pattern.id.length + number) % 3
  return { word: has, choices: [...choices.slice(turn), ...choices.slice(0, turn)] }
}
