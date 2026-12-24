import { describe, expect, it } from 'vitest'
import { patternFiles } from './pattern-files'
import { allPatterns, allSentences } from './patterns'
import type { Word } from './types'
import { chainMove } from '../activities/questions/chainMove'
import { graphemesOf } from './word'

describe.each(allPatterns.map((pattern) => [pattern.id, pattern] as const))('%s', (_id, pattern) => {
  const hasPattern = (word: Word) => word.parts.some((part) => pattern.sounds.includes(part.sound))

  it('makes every step of a chain with one move', () => {
    for (const { start, steps } of pattern.chains) {
      let before = start
      for (const { word, decoy } of steps) {
        const { at, out, letters } = chainMove(before, word)
        expect(before.text.slice(0, at) + letters + before.text.slice(at + out)).toBe(word.text)
        expect(letters === '', `${word.text} has a decoy only when a letter is added`).toBe(decoy === null)
        expect(decoy).not.toBe(letters)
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

  // Letters are lit by sound, so the c of *clock* would light up in a lesson on ck.
  it('lights up only its own spellings', () => {
    const { graphemes } = patternFiles.find(({ id }) => id === pattern.id)!
    const shown = [
      pattern.example,
      ...pattern.lesson.words,
      ...pattern.pairs.flatMap(({ word, other }) => [word, other]),
      ...pattern.chains.flatMap(({ start, steps }) => [start, ...steps.map((step) => step.word)]),
      ...allSentences.find(({ id }) => id === pattern.sentence)!.words,
    ]
    const wrong = shown.filter((word) => {
      const spellings = graphemesOf(word)
      return word.parts.some((part, i) => pattern.sounds.includes(part.sound) && !graphemes.includes(spellings[i]!))
    })
    expect(wrong.map((word) => word.text)).toEqual([])
  })

  it('ends on a sentence that uses it', () => {
    const sentence = allSentences.find(({ id }) => id === pattern.sentence)
    expect(sentence?.words.some(hasPattern)).toBe(true)
  })
})

it('writes each sentence and its words the same way', () => {
  for (const { text, words } of allSentences) {
    expect(text.toLowerCase().replace(/[^a-z' ]/g, '').split(' ')).toEqual(words.map((word) => word.text.toLowerCase()))
  }
})
