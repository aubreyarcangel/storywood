import { expect, it } from 'vitest'
import { homepage } from './homepage'
import { sentences } from '.'

// Its picture is a screen of the app, which nothing takes again by itself. When this fails, take src/homepage/pictures/sentence.webp again too.
it('shows a sentence the lesson still has', () => {
  const shows = homepage!.steps.all.find(({ picture }) => picture === 'sentence')!.shows
  const its = sentences.filter(({ pattern }) => pattern === homepage!.try.pattern).map(({ text }) => text.replace('.', ''))
  expect(its.filter((text) => shows === `The sentence ${text}, above four pictures.`)).toHaveLength(1)
})
