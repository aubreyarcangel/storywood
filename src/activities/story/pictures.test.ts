import { expect, it } from 'vitest'
import { allStories } from '../../content/stories'
import { pictureOf, pictureOfPage, TO_REMAKE } from './pictures'

it.each(allStories.map((story) => [story.title, story] as const))('%s has a made picture for every page and every choice', (_title, story) => {
  const pages = story.pages.map((_, page) => page).filter((page) => !pictureOfPage(story, page))
  const choices = story.questions.flatMap(({ answer, wrong }) => [answer, ...wrong]).filter((name) => !TO_REMAKE.has(name) && !pictureOf(name))
  expect({ pages, choices }).toEqual({ pages: [], choices: [] })
})
