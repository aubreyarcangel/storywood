import { describe, expect, it } from 'vitest'
import short_a from '../../content/patterns/short-a.json'
import short_vowels from '../../content/patterns/short-vowels.json'
import sh from '../../content/patterns/sh.json'
import a_e from '../../content/patterns/a_e.json'
import o_e from '../../content/patterns/o_e.json'
import ou from '../../content/patterns/ou.json'
import { pictureNames } from '../activities/story/pictures'
import { spelled, trickyWord } from './spellings'
import { allStories } from './stories'
import { tokens, wordsIn } from './story'
import { graphemesOf } from './word'

const patterns = [short_a, short_vowels, sh, a_e, o_e, ou]
/** A reminder, not a filter: the rule is in content/README.md, and a person has to read for it. */
const NOT_HAPPY = new Set(
  'sad mad bad cry cried afraid scared scary mean hate hurt hit lost stuck alone yell yelled ugh help dead die fell fight sick ill ugly dim'.split(' '),
)
/** Letters a child knows before the first pattern. */
const KNOWN_LETTERS = new Set('b c d f g h j k l m n p r s se t v w x y z'.split(' '))

const graphemes = (text: string) => graphemesOf(spelled(text))

describe.each(allStories.map((story) => [story.title, story] as const))('%s', (_title, story) => {
  const taught = patterns.filter((pattern) => story.patterns.includes(pattern.id)).flatMap((pattern) => pattern.graphemes)
  const plainWords = wordsIn(story).filter((word) => !story.trickyWords.includes(word))

  it('names patterns that exist, and uses each of them', () => {
    expect(patterns.filter((pattern) => story.patterns.includes(pattern.id))).toHaveLength(story.patterns.length)
    for (const pattern of patterns.filter(({ id }) => story.patterns.includes(id))) {
      expect(plainWords.some((word) => graphemes(word).some((g) => pattern.graphemes.includes(g))), pattern.id).toBe(true)
    }
  })

  it('has only words its patterns teach, or tricky words', () => {
    const unread = plainWords.filter((word) =>
      graphemes(word).some((g) => !KNOWN_LETTERS.has(g) && !taught.includes(g)),
    )
    expect(unread).toEqual([])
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
