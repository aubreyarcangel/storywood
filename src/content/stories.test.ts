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
import { lettersOf } from './word'

const patterns = [short_a, short_vowels, sh, a_e, o_e, ou]
/** Letters a child knows before the first pattern. */
const KNOWN_LETTERS = new Set('b c d f g h j k l m n p r s t v w x y z'.split(' '))

/** A word's spellings the way the pattern files write them: "a_e" for magic e. */
const graphemesOf = (text: string): string[] => {
  const word = spelled(text)
  return word.parts.map((part) => (part.at.length === 2 && part.at[1]! - part.at[0]! > 1 ? [...lettersOf(word, part)].join('_') : lettersOf(word, part)))
}

describe.each(allStories.map((story) => [story.title, story] as const))('%s', (_title, story) => {
  const taught = patterns.filter((pattern) => story.patterns.includes(pattern.id)).flatMap((pattern) => pattern.graphemes)
  const plainWords = wordsIn(story).filter((word) => !story.tricky.includes(word))

  it('names patterns that exist, and uses each of them', () => {
    expect(patterns.filter((pattern) => story.patterns.includes(pattern.id))).toHaveLength(story.patterns.length)
    for (const pattern of patterns.filter(({ id }) => story.patterns.includes(id))) {
      expect(plainWords.some((word) => graphemesOf(word).some((g) => pattern.graphemes.includes(g))), pattern.id).toBe(true)
    }
  })

  it('has only words its patterns teach, or tricky words', () => {
    const unread = plainWords.filter((word) =>
      graphemesOf(word).some((g) => !KNOWN_LETTERS.has(g) && !taught.includes(g) && !(word === 'mouse' && g === 'se')),
    )
    expect(unread).toEqual([])
  })

  it('can teach every tricky word it lists, and lists none it does not use', () => {
    for (const word of story.tricky) expect(trickyWord(word).word.text).toBe(word)
    expect(story.tricky.filter((word) => !wordsIn(story).includes(word))).toEqual([])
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
