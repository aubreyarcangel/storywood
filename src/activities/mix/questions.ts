import type { Pattern, SoundAlike, SoundAlikes, Word } from '../../content/types'
import { askPairs } from '../questions/pairs'
import type { Shuffle } from '../shuffle'
import type { PatternQuestion } from '../questions/QuestionRun'
import type { Question } from '../questions/types'

/**
 * Two questions about each pattern: a word to find and a word to spell. The next question is always about another pattern.
 * Each keeps its own pattern's words and tiles, so look-alikes come one after another but are seldom choices in the same question. No word comes twice while there is another.
 * It takes an odd number of patterns, which is `PATTERNS_IN_A_MIX`.
 */
export function mixQuestions(patterns: readonly Pattern[], shuffle: Shuffle): PatternQuestion[] {
  const seen = new Set<string>()
  function fresh<T>(all: readonly T[], wordsOf: (one: T) => readonly Word[]): T {
    const one = all.find((each) => !wordsOf(each).some(({ text }) => seen.has(text))) ?? all[0]!
    for (const { text } of wordsOf(one)) seen.add(text)
    return one
  }

  const askGap = ({ pairs, hint }: SoundAlikes): Question => {
    const pair = fresh(shuffle(pairs), (each) => each.map(({ word }) => word))
    return { kind: 'gap', pair: shuffle(pair) as [SoundAlike, SoundAlike], asked: shuffle(pair)[0]!, hint }
  }

  // Once around for each kind. With an odd number of patterns the turns fall the other way the second time, so each gets one of both.
  return [...patterns, ...patterns].map((pattern, i) => ({
    pattern,
    question:
      i % 2 === 0
        ? pattern.soundAlikes ? askGap(pattern.soundAlikes) : { kind: 'pair', ...fresh(askPairs(pattern, shuffle), ({ shown }) => shown) }
        : { kind: 'spelling', spelling: fresh(shuffle(pattern.spelling), ({ word }) => [word]) },
  }))
}
