import { describe, expect, it } from 'vitest'
import { allPatterns, patterns, sentences } from '../content'
import { pairsMeeting } from '../content/apart'
import { mixedSheetFile, notBeside, notTogether } from '../content/lines'
import type { PatternId } from '../content/types'
import { patternsIn } from '../content/spellings'
import { mixedSheets } from './mixed'

it('has every sheet that is written', () => {
  expect(mixedSheets.map(({ id }) => id)).toEqual(mixedSheetFile.sheets.map(({ id }) => id))
  for (const { id } of mixedSheets) expect(patterns.map((pattern) => pattern.id)).not.toContain(id)
})

it('goes with the latest grade of its patterns, and every grade has one', () => {
  const grades = new Map(mixedSheets.map(({ id, grade }) => [id, grade]))
  expect(grades.get('mixed-short-vowels')).toBe('K')
  // Three of its patterns are for kindergarten, and three for first grade.
  expect(grades.get('mixed-two-letters')).toBe('1')
  // Only one of its six is for second grade.
  expect(grades.get('mixed-blends')).toBe('2')
  expect(new Set(grades.values())).toEqual(new Set(['K', '1', '2']))
})

it('has every pattern on just one sheet', () => {
  const on = mixedSheetFile.sheets.flatMap(({ patterns: ids }) => ids)
  // Its words are those of the four short vowels, which have patterns of their own.
  expect([...on, ...SHEET_COMES_LATER, 'short-vowels'].sort()).toEqual(allPatterns.map(({ id }) => id).sort())
})

/** The first of the fourth set of lessons. Its sheet is made once the rest of the set is, so take it out of here then. */
const SHEET_COMES_LATER: readonly PatternId[] = ['en', 'pre', 'mis', 'over_under', 'non', 'ment', 'or_ist', 'able', 'in_im', 'uni_bi_tri', 'ic', 'ous']

/** Patterns that add to another on their sheet, so that their words have its spelling too: *hopping* also has the -ing of *jumping*. */
const ADDS_TO: Partial<Record<PatternId, readonly PatternId[]>> = {
  start3: ['start-blends'],
  es_end: ['s_end'],
  dbl: ['ing_end'],
  drop_e: ['ing_end'],
  y_to_i: ['er_est'],
  // Neither adds to the other. The -er of *taller* and of *baker* is spelled the same and means something else.
  er_est: ['er_who'],
  er_who: ['er_est'],
  le: ['rabbit', 'tiger'],
}

/** `patternsIn` never finds the first or the last, which is about pairs of words and not a spelling, and leaves the second out where *er* was taught before. */
const NOT_FOUND: readonly PatternId[] = ['c_or_k', 'er_end', 'same']

/** Patterns that no sentence on their sheet practises, because four sentences cannot reach all six. */
const NO_SENTENCE: Record<string, readonly PatternId[]> = {
  'mixed-long-endings': ['er_who', 'ly'],
  'mixed-night-and-sky': ['y_eye', 'old'],
  'mixed-big-words': ['tion'],
}

describe.each(mixedSheets.map((mixed) => [mixed.id, mixed] as const))('the mixed sheet %s', (mixedId, { patterns: its, sheet }) => {
  const words = sheet.rows.flat()
  /** On the sheet for the short vowels, each counts by itself. */
  const spellingsIn = (text: string) => patternsIn(text, its.at(-1)!.id)
  const patternsOf = (word: string) => its.filter((pattern) => pattern.words.some(({ text }) => text === word)).map(({ id }) => id)
  const shown = sheet.sentences.map((text) => sentences.find((sentence) => sentence.text === text)!)
  const last = Math.max(...its.map(({ id }) => allPatterns.findIndex((pattern) => pattern.id === id)))
  const taught = allPatterns.slice(0, last + 1).map(({ id }) => id)

  it('has 16 different words, each of just one of its patterns', () => {
    expect(new Set(words).size).toBe(16)
    for (const word of words) {
      expect(patternsOf(word), word).toHaveLength(1)
      const own = patternsOf(word)[0]!
      // Each of its patterns is asked as in its own lesson: *chef* was read long before the lesson on its ch, and does not count as ch anywhere else.
      const found = [...new Set([...spellingsIn(word), ...its.map(({ id }) => id).filter((id) => patternsIn(word, id).includes(id))])]
      if (!NOT_FOUND.includes(own)) expect(found, word).toContain(own)
      // *Water* has the end of *letter* too.
      if (own !== 'er_end' && its.some(({ id }) => id === 'er_end')) expect(word).not.toMatch(/(?<!e)(er|ar)$|or$/)
      const others = found.filter((id) => id !== own && its.some((pattern) => pattern.id === id))
      expect(ADDS_TO[own] ?? [], word).toEqual(expect.arrayContaining(others))
    }
  })

  // Tests show drafts, so only the approval itself can say.
  it('has only what the owner has approved', () => {
    for (const { id, approval } of [...its, ...shown]) expect(approval, id).toBe('approved')
  })

  it('gives each pattern an equal share', () => {
    const shares = its.map(({ id }) => words.filter((word) => patternsOf(word)[0] === id).length)
    expect(Math.max(...shares) - Math.min(...shares), shares.join()).toBeLessThanOrEqual(1)
  })

  it('never sets two words of one pattern together, across, down or from row to row', () => {
    const samePattern = words.flatMap((one) => words.filter((other) => other !== one && patternsOf(one)[0] === patternsOf(other)[0]).map((other) => [one, other]))
    expect(pairsMeeting(words, samePattern, [1, sheet.columns])).toEqual([])
  })

  it('keeps rhymes apart', () => {
    const end = (word: string) => word.slice(word.replace(/qu/, 'qq').search(/[aeiou]/))
    const rhymes = words.flatMap((one) => words.filter((other) => other !== one && end(one) === end(other)).map((other) => [one, other]))
    expect(pairsMeeting(words, rhymes, [1, sheet.columns])).toEqual([])
  })

  it('sets nothing together that reads badly', () => {
    expect(pairsMeeting(words, [...notBeside, ...mixedSheetFile.notBeside], [1, sheet.columns])).toEqual([])
    for (const pair of notTogether) expect(shown.filter(({ id }) => pair.includes(id)).length).toBeLessThan(2)
  })

  it('has four sentences of its patterns, and between them every pattern that they can reach', () => {
    expect(shown).toHaveLength(4)
    for (const { pattern } of shown) expect(its.map(({ id }) => id)).toContain(pattern)
    const used = shown.flatMap(({ pattern, words: all }) => [pattern, ...all.flatMap(({ text }) => spellingsIn(text))])
    const without = NO_SENTENCE[mixedId] ?? []
    expect(used).toEqual(expect.arrayContaining(its.map(({ id }) => id).filter((id) => !without.includes(id))))
  })

  it('needs no pattern later than its last', () => {
    const plain = shown.flatMap(({ words: all, trickyWords }) => all.map(({ text }) => text).filter((text) => !trickyWords.some(({ word }) => word.text === text)))
    for (const text of [...words, ...plain]) for (const id of spellingsIn(text)) expect(taught, text).toContain(id)
  })
})
