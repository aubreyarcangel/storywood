import { expect, it } from 'vitest'
import { allChapterBooks, chaptersOf } from '../../content/chapter-books'
import { allStories } from '../../content/stories'
import { answerPictureOf, isNumber, pictureOf, pictureOfPage, smallPictureOf, standIn } from './pictures'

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

// A book in chapters has pictures of its own for its pages, a small copy of the last for the list, and answers that are pictures or numbers.
it.each(allChapterBooks.filter((book) => !book.waitsFor).flatMap(chaptersOf).map((chapter) => [chapter.id, chapter] as const))('%s has every picture it shows, and no two the same', (_id, chapter) => {
  const { pictures } = chapter.chapter
  expect(pictures.filter(({ name }) => !pictureOf(name))).toEqual([])
  expect(smallPictureOf(pictures.at(-1)!.name)).not.toBe(pictureOf(pictures.at(-1)!.name))
  expect(new Set(pictures.map(({ name }) => pictureOf(name))).size).toBe(pictures.length)
  for (const { answer, wrong } of chapter.questions) {
    const names = [answer, ...wrong]
    const shown = names.map((name) => (isNumber(name) ? name : answerPictureOf(name, chapter)))
    expect(names.filter((_, i) => !shown[i])).toEqual([])
    expect(new Set(shown).size, answer).toBe(4)
    // One number among pictures would stand out.
    expect(new Set(names.map(isNumber)).size, answer).toBe(1)
  }
})

// The tests play by the name of an answer, so none of them would see a wrong number.
it('shows the number that the answer names', () => {
  const names = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten']
  expect(names.map(standIn)).toEqual(names.map((_, i) => String(i + 1)))
})
