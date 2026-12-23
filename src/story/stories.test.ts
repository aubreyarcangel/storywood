import { describe, expect, it } from 'vitest'
import { everyStory } from './library'
import { pictureNames } from './pictures'
import { tokens, wordsIn } from './story'

/* What a machine can check in a story's words. That each word fits its patterns is checked against the pattern lists. */
describe.each(everyStory.map((story) => [story.title, story] as const))('%s', (_title, story) => {
  it('gives every page back unchanged from its words', () => {
    for (const page of story.pages) expect(tokens(page.text).map((t) => t.text).join('')).toBe(page.text)
  })

  it('lists no tricky word that it does not use', () => {
    expect(story.tricky.filter((word) => !wordsIn(story).includes(word.toLowerCase()))).toEqual([])
  })

  it('asks three questions, each with four different pictures that exist', () => {
    expect(story.questions).toHaveLength(3)
    for (const { answer, wrong } of story.questions) {
      const shown = [answer, ...wrong]
      expect(new Set(shown).size).toBe(4)
      expect(shown.filter((name) => !pictureNames.includes(name))).toEqual([])
    }
  })
})
