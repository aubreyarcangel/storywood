import { describe, expect, it } from 'vitest'
import { allPatterns, allSentences } from '.'
import type { Word } from './types'
import { lettersOf } from './word'

/** The places where two words have different spellings, or null when they are not built alike. */
function changes(from: Word, to: Word): number[] | null {
  if (from.parts.length !== to.parts.length) return null
  return to.parts.flatMap((part, i) => (lettersOf(to, part) === lettersOf(from, from.parts[i]!) ? [] : [i]))
}

describe.each(allPatterns.map((pattern) => [pattern.id, pattern] as const))('%s', (_id, pattern) => {
  const hasPattern = (word: Word) => word.parts.some((part) => pattern.sounds.includes(part.sound))

  it('teaches its pattern in every word it asks for', () => {
    const words = [
      pattern.example,
      ...pattern.lesson.words,
      ...pattern.pairs.map((pair) => pair.word),
      ...pattern.chains.flatMap((chain) => [chain.start, ...chain.steps.map((step) => step.word)]),
      ...pattern.spelling.map((spelling) => spelling.word),
    ]
    expect(words.filter((word) => !hasPattern(word)).map((word) => word.text)).toEqual([])
  })

  it('has pairs that differ only by the pattern', () => {
    for (const { word, other } of pattern.pairs) {
      expect(hasPattern(other), other.text).toBe(false)
      const changed = changes(word, other)
      if (changed) expect(changed.map((i) => pattern.sounds.includes(word.parts[i]!.sound)), other.text).toEqual([true])
    }
  })

  it('changes one spelling at each step of a chain', () => {
    for (const { start, steps } of pattern.chains) {
      let before = start
      for (const { word, decoy } of steps) {
        const changed = changes(before, word)
        expect(changed, `${before.text} to ${word.text}`).toHaveLength(1)
        expect(decoy).not.toBe(lettersOf(word, word.parts[changed![0]!]!))
        before = word
      }
    }
  })

  it('has tiles that hold the word and more, without giving it away', () => {
    for (const { word, tiles } of pattern.spelling) {
      const left = [...tiles]
      for (const letter of word.text) {
        expect(left, `${word.text} needs ${letter}`).toContain(letter)
        left.splice(left.indexOf(letter), 1)
      }
      expect(left.length, word.text).toBeGreaterThan(0)
      expect(tiles.join('')).not.toContain(word.text)
    }
  })

  it('ends on a sentence that uses it', () => {
    const sentence = allSentences.find(({ id }) => id === pattern.sentence)
    expect(sentence?.words.some(hasPattern)).toBe(true)
  })
})

it('writes each sentence and its words the same way', () => {
  for (const { text, words } of allSentences) {
    expect(text.toLowerCase().replace(/[^a-z' ]/g, '').split(' ')).toEqual(words.map((word) => word.text))
  }
})
