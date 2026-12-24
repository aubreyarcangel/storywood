import { describe, expect, it } from 'vitest'
import { allPatterns, allSentences } from './patterns'
import type { Word } from './types'
import { chainMove } from '../activities/questions/chainMove'
import { patternsIn } from './spellings'
import { partsTaught } from './uses'

describe.each(allPatterns.map((pattern) => [pattern.id, pattern] as const))('%s', (_id, pattern) => {
  const hasPattern = (word: Word) => partsTaught(word, pattern).length > 0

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

  // "That one says er" is no help in *bigger*, which does end in er. The lesson's rule has to say what is missing.
  it('has a wrong tile that the reason after a miss can explain', () => {
    const hint = pattern.teaching?.hint ?? ''
    for (const { start, steps } of pattern.chains) {
      let before = start
      for (const { word, decoy } of steps) {
        const { at, out, letters } = chainMove(before, word)
        const taken = before.text.slice(at, at + out)
        if (decoy && decoy.length > 1 && letters.endsWith(decoy)) expect(hint, `${decoy} is the end of ${word.text}`).toMatch(/double/i)
        if (decoy && taken === 'y' && letters.startsWith('i')) expect(decoy, `${word.text}: a tile with i has changed the y already`).toMatch(/^y/)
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

  it('has its own spelling lit in every example', () => {
    const shown = [pattern.example, ...pattern.lesson.words, ...pattern.closeWords.sets.map(({ word }) => word)]
    expect(shown.filter((word) => !hasPattern(word)).map((word) => word.text)).toEqual([])
    for (const { word, other } of pattern.pairs) expect(hasPattern(word) || hasPattern(other), `${word.text} or ${other.text}`).toBe(true)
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

// Early sentences use a few words with patterns taught later, such as the blend in *black*. They may leave those out.
it.each(allSentences.map((sentence) => [sentence.id, sentence] as const))('%s needs the patterns its words use', (_id, { pattern, words, needs, trickyWords }) => {
  const orderOf = (id: string) => allPatterns.findIndex((one) => one.id === id)
  const tricky = trickyWords.map(({ word }) => word.text.toLowerCase())
  const plain = words.map(({ text }) => text.toLowerCase()).filter((text) => !tricky.includes(text))
  const used = new Set([pattern, ...plain.flatMap(patternsIn)])
  expect(needs.filter((id) => !used.has(id)), 'listed, but not used').toEqual([])
  expect([...used].filter((id) => !needs.includes(id) && orderOf(id) <= orderOf(pattern)), 'used, but not listed').toEqual([])
})

// A child can't be asked to tell these pictures apart: the baker is a pig, and the baker and the cook both wear an apron and a white hat.
it('never offers a picture that could be the job in the sentence', () => {
  const animals: Readonly<Record<string, string>> = {
    teacher: 'owl', doctor: 'goose', pilot: 'crow', mechanic: 'badger', farmer: 'goat', painter: 'fox', baker: 'pig', cook: 'moose', sailor: 'walrus',
  }
  // Lesson 75 is getting another wrong picture. Take it off this list then.
  const waiting = ['re-10']
  const alike = (a: string, b: string) => animals[a] === b || animals[b] === a || (a === 'baker' && b === 'cook') || (a === 'cook' && b === 'baker')
  const found = allSentences.filter(({ wrong }) => wrong.some(({ from, to }) => alike(from, to))).map(({ id }) => id)
  expect(found).toEqual(waiting)
})
