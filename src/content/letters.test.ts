import { existsSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { NEVER_SPELLED, wrongWith, wrongWithTry } from '../../content/kind-words.mjs'
import garden from '../../content/garden-lines.json'
import pieces from '../../content/pieces.json'
import { allAloud } from './letter-aloud'
import { allLetterLessons, firstLetterLine, type LetterLesson, soundOfLetter } from './letters'
import { notNeighbors } from './made-words'

const lettersOf = ({ letters }: LetterLesson | { letters: [] }) => letters.map(({ letter }) => letter)

/** Letters that look alike, or whose sounds a child mixes up by ear. */
const ALIKE = new Set(
  'mn hl bh nu hn nr un il ij jl ij hb hu db dp dq pb pq gq gy uv vw wm vy wy ft ce co oa oe ae ai ei eu ou au fs fv fh vb vz sz pt pk pc dt dg gk gc gj kt ct td hk hp ck rw rl wl'.split(' ').flatMap((two) => [two, two[1]! + two[0]!]),
)

/** Slang, short forms and brands that no list of words has. Reviewers found the first of these in a draft. */
const SHORT_FOR = /ho$|hos|fu|vd|ky|ju|mf|bs|bj|jb|fk|kf|kk|ipa|pcp|std|uds|gfe|foh|fro|lfg|bfe|smh|kjv/

/** What a wrong letter on the front of a picture's word can sound like, which no list of words has. Reviewers found each: *dumb-rella*, *semon*, *parn*, and *meal* for a seal. */
const SOUNDS_LIKE = /^(dum|semon|parn|meal|yemon)/

const inARow = (words: readonly string[]) => words.slice(1).map((word, i) => [words[i]!, word])

/** A pot or a pan beside an animal can suggest cooking it. */
const ANIMALS = new Set([...pieces.who.filter(({ kind }) => kind === 'animal').map(({ word }) => word), 'octopus', 'zebra'])
const sorted = (pair: readonly string[]) => [...pair].sort().join(' ')
const NOT_NEIGHBORS = new Set(notNeighbors.map(sorted))
const cooksAnAnimal = (pair: readonly string[]) => pair.some((word) => ['pot', 'pan'].includes(word)) && pair.some((word) => ANIMALS.has(word))

it('teaches the lessons and letters of the letter garden, in its order', () => {
  expect(allLetterLessons.map((lesson) => lettersOf(lesson).join(' '))).toEqual(garden.nests)
})

describe.each(allLetterLessons)('the letter lesson $id', ({ id, letters, lookBack, find, firsts, makes, read }) => {
  const place = allLetterLessons.findIndex((one) => one.id === id)
  const taught = letters.map(({ letter }) => letter)
  const known = allLetterLessons.slice(0, place + 1).flatMap(lettersOf)
  const questions = [...lookBack, ...find, ...firsts]

  it('has one right answer to every question, and every choice is a letter the child has met', () => {
    for (const { letter, choices } of questions) {
      expect(choices).toContain(letter)
      expect(new Set(choices.map(soundOfLetter)).size).toBe(choices.length)
      expect(choices.filter((choice) => !known.includes(choice))).toEqual([])
    }
  })

  it('looks back at the letters of the lesson before, and at an older vowel now and then', () => {
    const before = lettersOf(allLetterLessons[place - 1] ?? { letters: [] })
    const asked = lookBack.map(({ letter }) => letter)
    expect(asked.slice(0, before.length).sort()).toEqual([...before].sort())
    for (const older of asked.slice(before.length)) expect('aeiou'.includes(older) && known.includes(older) && ![...before, ...taught].includes(older), older).toBe(true)
  })

  it('has no choice that looks or sounds like the right one', () => {
    expect(questions.flatMap(({ letter, choices }) => choices.map((choice) => letter + choice)).filter((two) => ALIKE.has(two))).toEqual([])
  })

  it('asks for both new letters, and offers them when they are wrong too', () => {
    for (const letter of taught) {
      expect(find.filter((one) => one.letter === letter)).toHaveLength(2)
      expect([...find, ...firsts].some((one) => one.letter !== letter && one.choices.includes(letter)), letter).toBe(true)
    }
  })

  it('does not always have the right answer in the same place', () => {
    for (const step of [find, firsts]) expect(new Set(step.map(({ letter, choices }) => choices.indexOf(letter))).size).toBeGreaterThan(1)
  })

  it('spells nothing unkind in a row of choices, from either end', () => {
    const rows = questions.flatMap(({ choices }) => [choices.join(''), [...choices].reverse().join('')])
    expect(rows.filter((row) => wrongWith(row) || SHORT_FOR.test(row))).toEqual([])
  })

  // *Duck* with an f to choose, or *ring* with a c, which says k. A child tries the wrong letter on the front, by its sound.
  it('makes nothing unkind with a wrong letter on the front of a word', () => {
    const tries = firsts.flatMap(({ word: { text }, letter, choices }) =>
      choices
        .filter((choice) => choice !== letter)
        // Before a vowel, a child may keep the whole word: *d* and *umbrella*.
        .flatMap((choice) => ['', ...('aeiou'.includes(letter) ? [letter] : [])].map((kept) => soundOfLetter(choice) + kept + text.slice(1))),
    )
    expect(tries.filter((made) => wrongWithTry(made, () => false) || SOUNDS_LIKE.test(made))).toEqual([])
  })

  it('says no two words in a row that read badly together', () => {
    const asked = firsts.map(({ word }) => word.text)
    const made = makes.map(({ word }) => word.text)
    // The pictures are named right after the last word is made, and then any of them may be tapped.
    const named = read.flatMap(({ pictures }) => pictures.map(({ text }) => text))
    const last = [...made, ...named]
    const pairs = [...inARow([...asked, made[0]!]), ...last.flatMap((one, i) => last.slice(i + 1).map((other) => [one, other]))]
    expect(pairs.filter((pair) => NOT_NEIGHBORS.has(sorted(pair)) || cooksAnAnimal(pair))).toEqual([])
    // Missed questions come back at the end, so a pot stays out of a lesson that asks for an animal at all.
    expect(asked.flatMap((one) => asked.map((other) => [one, other])).filter(cooksAnAnimal)).toEqual([])
  })

  it('names the letter it teaches or asks for', () => {
    for (const { letter, line } of letters) expect(line).toMatch(new RegExp(`^This is the letter ${letter}\\. It says `))
    for (const { word, at, line } of makes) expect(line).toMatch(new RegExp(`^Drag the ${word.text[at]} to the ${at === 0 ? 'start' : at === word.text.length - 1 ? 'end' : 'middle'}\\.$`))
    for (const { word } of firsts) expect(firstLetterLine(word)).toBe(`What sound does ${word.text} start with? Tap the letter.`)
  })

  // A child who listens to the end of "mop" would tap p.
  it('offers no letter for the sound that ends the word', () => {
    for (const { word, letter, choices } of firsts) {
      const last = word.parts.filter(({ sound }) => sound).at(-1)?.sound
      expect(choices.filter((choice) => choice !== letter && soundOfLetter(choice) === last), word.text).toEqual([])
    }
  })

  // "ship" starts with s and not with its sound, and "ice" starts with a sound that i is not taught with.
  it('asks only for a first letter that says its own sound', () => {
    for (const { word, letter } of firsts) expect(word.parts[0], word.text).toMatchObject({ sound: soundOfLetter(letter), at: [0] })
  })

  it('has the child read only words made of letters they have met', () => {
    for (const { word } of [...makes, ...read]) {
      expect([...word.text].filter((letter) => !known.includes(letter)), word.text).toEqual([])
      expect(word.parts.map(({ sound }) => sound)).toEqual([...word.text].map(soundOfLetter))
    }
    // A picture that starts like the word cannot be ruled out by its first letter alone.
    for (const { word, pictures } of read) expect(pictures.filter(({ text }) => text[0] === word.text[0]).length).toBeGreaterThan(1)
  })

  it('has no word to make that may only be read', () => {
    expect(makes.filter(({ word }) => NEVER_SPELLED.includes(word.text))).toEqual([])
  })

  // A child who has just heard a word can say it from memory.
  it('has the child read a word they did not make a moment ago', () => {
    const made = makes.map(({ word }) => word.text)
    expect(read.filter(({ word }) => made.includes(word.text))).toEqual([])
  })

  it('has every picture', () => {
    for (const { picture } of letters) expect(existsSync(`src/activities/letters/pictures/${picture}.webp`), picture).toBe(true)
    for (const { text } of [...firsts.map(({ word }) => word), ...read.flatMap(({ word, pictures }) => [word, ...pictures])]) {
      expect(existsSync(`src/activities/pieces/pictures/${text}.webp`), text).toBe(true)
    }
  })
})

it('has something to say out loud in every lesson', () => {
  expect([...allAloud.keys()].sort()).toEqual(allLetterLessons.map(({ id }) => id).sort())
})

// The words come before the last one to read, which must still be new, and a row is read across.
it.each([...allAloud])('has words to say out loud in %s that the child can read, in an order that says nothing unkind', (id, { together, alone }) => {
  const place = allLetterLessons.findIndex((one) => one.id === id)
  const { makes, read } = allLetterLessons[place]!
  const known = allLetterLessons.slice(0, place + 1).flatMap(lettersOf)
  const words = [together, ...alone]
  for (const { text, parts } of words) {
    expect([...text].filter((letter) => !known.includes(letter)), text).toEqual([])
    expect(parts.map(({ sound }) => sound)).toEqual([...text].map(soundOfLetter))
    expect(read.map(({ word }) => word.text)).not.toContain(text)
    expect(text, 'Two consonants together come much later.').not.toMatch(/[^aeiou]{2}/)
  }
  expect(alone.map(({ text }) => text), 'A child who has just heard a word can say it from memory.').not.toContain(together.text)
  // The first lesson has only "am", which the voice has just said.
  expect(alone.length).toBe(place === 0 ? 0 : 2)
  const made = makes.map(({ word }) => word.text)
  expect(alone.map(({ text }) => text).filter((text) => made.includes(text) && !(id === 's-t' && text === 'at'))).toEqual([])
  const row = alone.map(({ text }) => text)
  expect(new Set(row).size).toBe(row.length)
  expect(inARow([made.at(-1)!, together.text, ...row, ...read.flatMap(({ pictures }) => pictures.map(({ text }) => text))]).filter((pair) => NOT_NEIGHBORS.has(sorted(pair)))).toEqual([])
  expect([row.join(''), [...row].reverse().join('')].filter((made) => wrongWith(made))).toEqual([])
})
