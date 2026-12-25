import { expect, it } from 'vitest'
import { allStories } from '../../content/stories'
import { pictureOf, pictureOfPage } from './pictures'

// A story marked `waitsFor` shows stand-ins until its pictures are made. The live site leaves it out.
it.each(allStories.filter((story) => !story.waitsFor).map((story) => [story.title, story] as const))('%s has a made picture for every page and every choice', (_title, story) => {
  const pages = story.pages.map((_, page) => page).filter((page) => !pictureOfPage(story, page))
  const choices = story.questions.flatMap(({ answer, wrong }) => [answer, ...wrong]).filter((name) => !pictureOf(name))
  expect({ pages, choices }).toEqual({ pages: [], choices: [] })
})

// Two names can lead to one picture, as *small-hat* and *large-hat* do.
it.each(allStories.map((story) => [story.title, story] as const))('%s never shows the same picture twice in a question', (_title, story) => {
  for (const { answer, wrong } of story.questions) {
    const shown = [answer, ...wrong].flatMap((name) => pictureOf(name) ?? [])
    expect(new Set(shown).size, answer).toBe(shown.length)
  }
})
