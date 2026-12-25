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
  // Every way a child who knows no letters can tap at random. Without the rule one in eight would skip a lesson they need.
  let skips = 0
  const ways = 4 ** 8
  for (let way = 0; way < ways; way++) {
    const taps = questions.map((_, i) => (Math.floor(way / 4 ** i) % 4 === 0 ? ('right' as const) : ('missed' as const)))
    let end = 1
    while (nextInLetterCheck(questions, taps.slice(0, end)).ask) end += 1
    const { found } = nextInLetterCheck(questions, taps.slice(0, end))
    if (['am', 'st', 'ip', 'fn'].some((pair) => [...pair].every((letter) => found.includes(letter)))) skips += 1
  }
  expect(RIGHT_TO_COUNT).toBe(4)
  expect(skips / ways).toBeCloseTo(1 / 27, 2)
})

it('asks for the eight letters of the first four lessons, once each', () => {
  expect(questions.map(({ letter }) => letter).sort()).toEqual([...'afimnpst'])
})

it('has fair choices, with the right one in every place equally often', () => {
  for (const { letter, choices } of questions) {
    expect(choices).toContain(letter)
    expect(new Set(choices.map(soundOfLetter)).size, choices.join('')).toBe(4)
    // Too alike to the ear or the eye for a first question.
    for (const alike of ['mn', 'pt', 'fs', 'ft', 'ai', 'ie', 'il', 'tl', 'pbdq']) {
      if (alike.includes(letter)) expect(choices.filter((one) => alike.includes(one)), choices.join('')).toEqual([letter])
    }
  }
  const places = questions.map(({ letter, choices }) => choices.indexOf(letter)).sort()
  expect(places).toEqual([0, 0, 1, 1, 2, 2, 3, 3])
})

// What a grown-up may read in letters that are no word: slang and abbreviations, and a "no" that looks like an answer.
const SLANG = ['kms', 'kys', 'ko', 'mf', 'pmo', 'no', 'omg', 'wtf', 'stfu', 'af', 'fu', 'bs', 'ff', 'pos', 'sob', 'std', 'pms']

it('spells nothing unkind across, down or corner to corner, in a row or two by two', () => {
  const rows = questions.flatMap(({ choices: [a = '', b = '', c = '', d = ''] }) => [a + b + c + d, a + c, b + d, a + d, b + c])
  const parts = rows.flatMap((row) => [row, [...row].reverse().join('')]).flatMap((text) => [0, 1, 2].flatMap((from) => [2, 3, 4].map((to) => text.slice(from, to))))
  expect(parts.filter((part) => part.length > 1 && (wrongWith(part) || SLANG.includes(part)))).toEqual([])
})

it('offers every letter it asks for as a wrong choice too', () => {
  for (const { letter } of questions) expect(questions.some((one) => one.letter !== letter && one.choices.includes(letter)), letter).toBe(true)
})

it('asks the grown-up by name, whatever the name is', () => {
  expect(canTheyRead('Ada').join('')).toBe('Can Ada read short words, like cat and sun?')
  expect(canTheyRead('*$&*')[0]).toBe('Can *$&* read short words, like ')
  expect(canTheyRead('')).toEqual(['Can they read short words, like ', 'cat', ' and ', 'sun', '?'])
})
