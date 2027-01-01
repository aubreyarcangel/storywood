import { expect, it } from 'vitest'
import written from '../../content/read-to-me.json'
import { allReadToMeChecks, patternsInCheck, wordsOnPage } from './read-to-me'

it('blames a hard word on a pattern that is in it, by its sound too', () => {
  for (const { id, words, page, lessonFor } of allReadToMeChecks) {
    const { spellings } = written.checks.find((one) => one.id === id)!
    for (const word of [...words, ...wordsOnPage(page.text)]) {
      const lesson = lessonFor.get(word)
      if (lesson) expect(patternsInCheck(spellings, word), word).toContain(lesson)
    }
  }
})

it('has all its lessons in place', () => {
  // So that a changed word cannot quietly ask for a later lesson.
  expect(allReadToMeChecks.map(({ id, patterns }) => [id, patterns])).toMatchInlineSnapshot(`
    [
      [
        "the-frog-song",
        [
          "short-vowels",
          "ch",
          "nk",
          "rabbit",
          "start-blends",
          "oo",
          "end-blends",
          "ea",
          "er",
          "a_e",
          "short-a",
          "igh",
          "oa",
          "th",
          "ng",
          "o_e",
          "open",
          "ou",
          "oobook",
          "i_e",
          "s_end",
          "y_eye",
          "ff",
          "ow",
          "ar",
          "ee",
          "oi",
          "soft_c",
        ],
      ],
    ]
  `)
})
