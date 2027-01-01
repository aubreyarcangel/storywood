import { expect, test } from 'vitest'
import { patterns } from '../../content'
import { alikeTo, LIKE_NO_OTHER, LOOK_ALIKES } from '../../content/alike'
import { PATTERNS_IN_A_MIX } from '../../record'
import { mixQuestions } from './questions'

const same = <T,>(items: readonly T[]) => [...items]

test('six questions, one to find and one to spell from each pattern, never the same pattern twice in a row', () => {
  for (const [i] of patterns.entries()) {
    const three = Array.from({ length: PATTERNS_IN_A_MIX }, (_, n) => patterns[(i + n) % patterns.length]!)
    const asked = mixQuestions(three, same)
    // Only words that sound the same have a sentence with a gap, in place of two words to choose from.
    for (const { pattern, question } of asked) if (question.kind === 'pair' || question.kind === 'gap') expect(question.kind, pattern.id).toBe(pattern.soundAlikes ? 'gap' : 'pair')
    expect(asked.map(({ question }) => question.kind.replace('gap', 'pair'))).toEqual(['pair', 'spelling', 'pair', 'spelling', 'pair', 'spelling'])
    for (const pattern of three) expect(asked.filter((one) => one.pattern === pattern).map(({ question }) => question.kind.replace('gap', 'pair')).sort()).toEqual(['pair', 'spelling'])
    asked.slice(1).forEach((one, n) => expect(one.pattern).not.toBe(asked[n]!.pattern))

    const words = asked.flatMap(({ question }) => (question.kind === 'pair' ? question.shown : question.kind === 'gap' ? question.pair.map(({ word }) => word) : question.kind === 'spelling' ? [question.spelling.word] : [])).map(({ text }) => text)
    expect(new Set(words).size, words.join(' ')).toBe(words.length)
  }
})

test('look-alikes are patterns there are, and go both ways', () => {
  const ids = patterns.map(({ id }) => id)
  for (const id of LOOK_ALIKES.flat()) expect(ids).toContain(id)
  expect([...new Set(LOOK_ALIKES.flat()), ...LIKE_NO_OTHER].sort()).toEqual([...ids].sort())
  expect(alikeTo('ow')).toEqual(['o_e', 'oa', 'ou'])
  expect(alikeTo('ou')).toEqual(['ow', 'o_u', 'our_or'])
  expect(alikeTo('qu')).toEqual([])
})
