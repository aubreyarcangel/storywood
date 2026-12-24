import { describe, expect, it } from 'vitest'
import { pictureNames } from '../activities/story/pictures'
import { patternFiles as patterns } from './pattern-files'
import { patternsIn, spelled, trickyWord } from './spellings'
import { allStories } from './stories'
import { tokens, wordsIn } from './story'

/** A reminder, not a filter: the rule is in content/README.md, and a person has to read for it. */
const NOT_HAPPY = new Set(
  'sad mad bad cry cried afraid scared scary mean hate hurt hit lost stuck alone yell yelled ugh dead die fell fight sick ill ugly dim'.split(' '),
)
/** Written before the patterns for blends, and still offered before them. Each has a word or two such as *frog* or *went*. */
const OFFERED_BEFORE_BLENDS = new Set(['the-note', 'snake-at-the-shop', 'the-loud-cave'])
/** Written before the limit on talking in content/README.md. Add no new story here. */
const TALKS_FREELY = new Set(['the-cake', 'the-loud-cave', 'got-you', 'hop-in', 'the-note', 'snake-at-the-shop'])
/**
 * Words a child reads well before the lesson that comes back to their letters: *er* is taught in lesson 38 and *un* is just two short sounds in *under*.
 * A story for an earlier lesson leaves the later one out, or it would wait for it.
 */
const TAUGHT_EARLIER: Readonly<Record<string, readonly string[]>> = { er_end: ['her', 'under', 'river', 'tiger'], un: ['under'] }

describe.each(allStories.map((story) => [story.title, story] as const))('%s', (_title, story) => {
  const plainWords = wordsIn(story).filter((word) => !story.trickyWords.includes(word))

  it('names every pattern its words use, and no other', () => {
    const used = new Set(plainWords.flatMap(patternsIn))
    if (OFFERED_BEFORE_BLENDS.has(story.id)) for (const id of ['start-blends', 'end-blends']) used.delete(id)
    for (const [id, early] of Object.entries(TAUGHT_EARLIER)) {
      const users = plainWords.filter((word) => patternsIn(word).some((one) => one === id))
      if (!story.patterns.some((one) => one === id) && users.every((word) => early.includes(word))) used.delete(id)
    }
    expect([...used].sort()).toEqual([...story.patterns].sort())
    expect(story.patterns).toEqual(patterns.map(({ id }) => id).filter((id) => story.patterns.includes(id)))
  })

  it('has only words that are written out with their spellings, or tricky words', () => {
    for (const word of plainWords) expect(spelled(word).text).toBe(word)
  })

  it('can teach every tricky word it lists, and lists none it does not use', () => {
    for (const word of story.trickyWords) expect(trickyWord(word).word.text).toBe(word)
    expect(story.trickyWords.filter((word) => !wordsIn(story).includes(word))).toEqual([])
  })

  it('stays happy', () => {
    const asked = story.questions.map((question) => question.ask)
    const words = [story.title, ...story.pages.map((page) => page.text), ...asked].join(' ').toLowerCase().match(/[a-z]+/g) ?? []
    expect(words.filter((word) => NOT_HAPPY.has(word))).toEqual([])
  })

  it.skipIf(TALKS_FREELY.has(story.id))('keeps talking to a minimum', () => {
    const lastPattern = Math.max(...patterns.filter(({ id }) => story.patterns.includes(id)).map(({ order }) => order))
    const spoken = story.pages.flatMap((page) => page.text.match(/["“][^"”]*["”]/g) ?? [])
    expect(spoken.length, spoken.join(' ')).toBeLessThanOrEqual(lastPattern <= 22 ? 0 : 2)
  })

  it('gives every page back unchanged from its words', () => {
    for (const page of story.pages) {
      expect(tokens(page.text).map((token) => token.text).join('')).toBe(page.text)
    }
  })

  it('asks three questions, each with four different pictures that exist', () => {
    expect(story.questions).toHaveLength(3)
    for (const { answer, wrong } of story.questions) {
      expect(new Set([answer, ...wrong]).size).toBe(4)
      expect([answer, ...wrong].filter((name) => !pictureNames.includes(name))).toEqual([])
    }
  })
})

it('keeps a shortened word in one piece, so a tap says all of it', () => {
  const tapped = (text: string) => tokens(text).flatMap(({ word }) => word ?? [])
  expect(tapped(`"It's a shadow. I'm Giraffe!" It wasn't.`)).toEqual(["it's", 'a', 'shadow', "I'm", 'giraffe', 'it', "wasn't"])
})
