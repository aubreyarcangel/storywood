import { existsSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { wrongWith } from '../../content/kind-words.mjs'
import { allLetterLessons, firstLetterLine, soundOfLetter } from './letters'

describe.each(allLetterLessons)('the letter lesson $id', ({ letters, lookBack, find, firsts, makes, read }) => {
  const taught = letters.map(({ letter }) => letter)
  const known = [...lookBack.map(({ letter }) => letter), ...taught]
  const questions = [...lookBack, ...find, ...firsts]

  it('has one right answer to every question, and every choice is a letter the child has met', () => {
    for (const { letter, choices } of questions) {
      expect(choices).toContain(letter)
      expect(new Set(choices.map(soundOfLetter)).size).toBe(choices.length)
      expect(choices.filter((choice) => !known.includes(choice))).toEqual([])
    }
  })

  it('does not always have the right answer in the same place', () => {
    for (const step of [find, firsts]) expect(new Set(step.map(({ letter, choices }) => choices.indexOf(letter))).size).toBeGreaterThan(1)
  })

  it('spells nothing unkind in a row of choices, from either end', () => {
    const rows = questions.flatMap(({ choices }) => [choices.join(''), [...choices].reverse().join('')])
    expect(rows.filter((row) => wrongWith(row))).toEqual([])
  })

  it('names the letter it teaches or asks for', () => {
    for (const { letter, line } of letters) expect(line).toMatch(new RegExp(`^This is the letter ${letter}\\. It says `))
    for (const { word, at, line } of makes) expect(line).toMatch(new RegExp(`^Drag the ${word.text[at]} to the ${at === 0 ? 'start' : 'end'}\\.$`))
    for (const { word } of firsts) expect(firstLetterLine(word)).toBe(`What sound does ${word.text} start with? Tap the letter.`)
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
