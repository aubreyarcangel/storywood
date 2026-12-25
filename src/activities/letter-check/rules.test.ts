import { expect, it } from 'vitest'
import { wrongWith } from '../../../content/kind-words.mjs'
import { canTheyRead, letterCheckQuestions as questions } from '../../content/letter-start'
import { soundOfLetter } from '../../content/letters'
import { MISSES_TO_STOP, nextInLetterCheck, RIGHT_TO_COUNT } from './rules'

/** Runs the whole check for a child who answers by this rule. */
function run(knows: (letter: string) => boolean) {
  const answers: ('right' | 'missed')[] = []
  let before: readonly string[] = []
  for (;;) {
    const step = nextInLetterCheck(questions, answers)
    expect(step.found, 'what was saved is never taken back').toEqual(expect.arrayContaining([...before]))
    before = step.found
    if (!step.ask) return { ...step, asked: answers.length }
    answers.push(knows(step.ask.letter) ? 'right' : 'missed')
  }
}

it('ends after three misses and finds nothing for a child who knows no letters', () => {
  expect(run(() => false)).toEqual({ found: [], readyForWords: false, asked: MISSES_TO_STOP })
})

it('sends a child who knows them all on to words, one slip forgiven and two not', () => {
  const all = questions.map(({ letter }) => letter)
  expect(run(() => true)).toEqual({ found: all, readyForWords: true, asked: 8 })
  expect(run((letter) => letter !== 'm')).toMatchObject({ readyForWords: true, found: all.filter((letter) => letter !== 'm') })
  expect(run((letter) => !'mn'.includes(letter))).toMatchObject({ readyForWords: false, asked: 8 })
})

it('counts a letter only when enough were right that it was not luck', () => {
  expect(run((letter) => 'mas'.includes(letter)).found).toEqual([])
  expect(run((letter) => 'mast'.includes(letter)).found).toEqual(['m', 'a', 's', 't'])
  // Every child who knows no letters taps at random. One in sixteen would skip a lesson if two lucky taps were enough.
  let skips = 0
  const ways = 4 ** 6
  for (let way = 0; way < ways; way++) {
    const taps = Array.from({ length: 6 }, (_, i) => (Math.floor(way / 4 ** i) % 4 === 0 ? ('right' as const) : ('missed' as const)))
    const stop = taps.findIndex((_, i) => nextInLetterCheck(questions, taps.slice(0, i + 1)).ask === undefined)
    const { found } = nextInLetterCheck(questions, stop < 0 ? taps : taps.slice(0, stop + 1))
    if (['am', 'st', 'pi'].some((pair) => [...pair].every((letter) => found.includes(letter)))) skips += 1
  }
  expect(RIGHT_TO_COUNT).toBe(4)
  expect(skips / ways).toBeLessThan(0.04)
})

it('asks for the eight letters of the first four lessons, once each', () => {
  expect(questions.map(({ letter }) => letter).sort()).toEqual([...'afimnpst'])
})

it('has fair choices, with the right one in every place equally often', () => {
  for (const { letter, choices } of questions) {
    expect(choices).toContain(letter)
    expect(new Set(choices.map(soundOfLetter)).size, choices.join('')).toBe(4)
    // Too alike to the ear or the eye for a first question.
    for (const alike of ['mn', 'pt', 'fs', 'ft', 'ai', 'ie', 'il', 'pbdq']) {
      if (alike.includes(letter)) expect(choices.filter((one) => alike.includes(one)), choices.join('')).toEqual([letter])
    }
  }
  const places = questions.map(({ letter, choices }) => choices.indexOf(letter)).sort()
  expect(places).toEqual([0, 0, 1, 1, 2, 2, 3, 3])
})

it('spells nothing unkind in any part of a row, from either end', () => {
  const parts = questions.flatMap(({ choices }) => [choices, [...choices].reverse()]).flatMap((row) => {
    const text = row.join('')
    return [0, 1, 2].flatMap((from) => [2, 3, 4].map((to) => text.slice(from, to)).filter((part) => part.length > 1))
  })
  expect(parts.filter((part) => wrongWith(part))).toEqual([])
})

it('asks the grown-up by name, whatever the name is', () => {
  expect(canTheyRead('Ada').join('')).toBe('Can Ada read short words, like cat and sun?')
  expect(canTheyRead('*$&*')[0]).toBe('Can *$&* read short words, like ')
  expect(canTheyRead('')).toEqual(['Can they read short words, like ', 'cat', ' and ', 'sun', '?'])
})
