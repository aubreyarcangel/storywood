import { expect, it } from 'vitest'
import { allStories } from '../../content/stories'
import { pictureOf, pictureOfPage } from './pictures'

// The bus waits to be made again, so its two questions show stand-ins.
/** Stories still shown with stand-ins, by id. Take a story out once its pictures are made. */
const WAITING: readonly string[] = []

it.each(allStories.filter(({ id }) => !WAITING.includes(id)).map((story) => [story.title, story] as const))('%s has a made picture for every page and every choice', (_title, story) => {
  const pages = story.pages.map((_, page) => page).filter((page) => !pictureOfPage(story, page))
  const choices = story.questions.flatMap(({ answer, wrong }) => [answer, ...wrong]).filter((name) => name !== 'bus' && !pictureOf(name))
  expect({ pages, choices }).toEqual({ pages: [], choices: [] })
})
