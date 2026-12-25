import { readdirSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import trickyFile from '../../content/tricky-words.json'
import { patternFiles } from './pattern-files'
import { allPatterns, allSentences } from './patterns'
import { patternsShown } from './ready'
import type { Word } from './types'
import { chainMove } from '../activities/questions/chainMove'
import { patternsIn } from './spellings'
import { partsTaught } from './uses'

const trickyWordNames = new Set(trickyFile.words.map(({ word }) => word.toLowerCase()))

it('goes live pattern by pattern, and stops at the first that is not ready', () => {
  const at = allPatterns.findIndex(({ id }) => id === 'start3')
  const waiting = allPatterns.map((pattern, i) => (i === at ? { ...pattern, waitsFor: 'pictures' as const } : pattern))
  expect(patternsShown(waiting, false)).toEqual(allPatterns.slice(0, at))
  const draft = allPatterns.map((pattern, i) => (i === at ? { ...pattern, approval: 'draft' as const } : pattern))
  expect(patternsShown(draft, false)).toEqual(allPatterns.slice(0, at))
  expect(patternsShown(waiting, true)).toEqual(waiting)
})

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

it('names a real, later pattern as the one that mixes others', () => {
  const places = allPatterns.map(({ id }) => id as string)
  for (const { id, partOf } of allPatterns) if (partOf) expect(places.indexOf(partOf), id).toBeGreaterThan(places.indexOf(id))
})

// The recorder and the American English check read this list, and pass over a pattern that is not on it.
it('lists every pattern file', () => {
  expect(patternFiles.map(({ id }) => `${id}.json`).sort()).toEqual(readdirSync('content/patterns').sort())
})

// A small thing in a bed is drawn almost the same as on it, so a child could not tell which picture is right.
it('never asks a child to tell in the bed from on the bed', () => {
  const sameBed = allSentences.filter(({ picture, wrong }) => {
    const beds = [picture, ...wrong.map((one) => one.picture)].flatMap((one) => (one.kind === 'scene' && one.place === 'bed' && one.relation !== 'has' ? [one] : []))
    return beds.some((one) => beds.some((other) => other.who === one.who && other.relation !== one.relation))
  })
  expect(sameBed.map(({ text }) => text)).toEqual([])
})

it('writes each sentence and its words the same way', () => {
  for (const { text, words } of allSentences) {
    expect(text.toLowerCase().replace(/[^a-z' ]/g, '').split(' ')).toEqual(words.map((word) => word.text.toLowerCase()))
  }
})

// *In* and *on* are tricky only until their letters are taught, as *for* and *my* are. After that a child sounds them out.
it.each(allSentences.map((sentence) => [sentence.id, sentence] as const))('%s lists a tricky word only until a child can sound out its letters', (_id, { pattern, words, trickyWords }) => {
  const orderOf = (id: string) => allPatterns.findIndex((one) => one.id === id)
  const listed = trickyWords.map(({ word }) => word.text.toLowerCase())
  const readable = (text: string) => {
    const patterns = patternsIn(text, pattern)
    return patterns.length > 0 && patterns.every((id) => orderOf(id) <= orderOf(pattern))
  }
  const tricky = words.map(({ text }) => text.toLowerCase()).filter((text) => trickyWordNames.has(text) && !readable(text))
  expect([...listed].sort()).toEqual([...new Set(tricky)].sort())
})

// Early sentences use a few words with patterns taught later, such as the blend in *black*. They may leave those out.
it.each(allSentences.map((sentence) => [sentence.id, sentence] as const))('%s needs the patterns its words use', (_id, { pattern, words, needs, trickyWords }) => {
  const orderOf = (id: string) => allPatterns.findIndex((one) => one.id === id)
  const tricky = trickyWords.map(({ word }) => word.text.toLowerCase())
  const plain = words.map(({ text }) => text.toLowerCase()).filter((text) => !tricky.includes(text))
  const used = new Set([pattern, ...plain.flatMap((text) => patternsIn(text, pattern))])
  expect(needs.filter((id) => !used.has(id)), 'listed, but not used').toEqual([])
  expect([...used].filter((id) => !needs.includes(id) && orderOf(id) <= orderOf(pattern)), 'used, but not listed').toEqual([])
})

// A child can't be asked to tell these pictures apart: the baker and the cook are the same pig, in an apron and a white hat.
it('never offers a picture that could be the job in the sentence', () => {
  const animals: Readonly<Record<string, string>> = {
    teacher: 'owl', doctor: 'goose', pilot: 'crow', mechanic: 'badger', farmer: 'goat', painter: 'fox', baker: 'pig', cook: 'pig', sailor: 'walrus',
  }
  const alike = (a: string, b: string) => animals[a] === b || animals[b] === a || (a === 'baker' && b === 'cook') || (a === 'cook' && b === 'baker')
  const found = allSentences.filter(({ wrong }) => wrong.some(({ from, to }) => alike(from, to))).map(({ id }) => id)
  expect(found).toEqual([])
})

// A word left out of a "squeezing" list would quietly be made the old way, by adding letters. These are left out on purpose.
const notSqueezed: Readonly<Record<string, readonly string[]>> = {
  // Can't loses two letters, and does, could and would are not taught.
  nt: ["can't", "couldn't", "doesn't", "wouldn't"],
}

it.each(allPatterns.flatMap(({ id, words, squeezing }) => (squeezing ? [[id, words, squeezing.words] as const] : [])))('%s squeezes two words into each of its words', (id, words, squeezed) => {
  const texts = squeezed.map(({ word }) => word.text)
  expect([...texts, ...(notSqueezed[id] ?? [])].sort()).toEqual(words.map(({ text }) => text).sort())
  // What a child does: the letters come out, and the mark takes their place.
  const made = squeezed.map(({ from: [first, second], out, outAt }) => {
    const at = outAt - first.text.length
    expect(second.text.slice(at, at + out.length)).toBe(out)
    return `${first.text}${second.text.slice(0, at)}'${second.text.slice(at + out.length)}`
  })
  expect(made).toEqual(texts)
})
