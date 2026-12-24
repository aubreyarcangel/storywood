/** PROTOTYPE. The approved order of patterns (docs/pattern-order.md), with stand-in tiles and two ways to group them. */
import type { ClearingId, Grade } from '../../src/content/types'

const TILES =
  'a|e i o u|sh|a_e|o_e|ou ow|ck|ch|th|i_e|ng|u_e|bl fr|nd st|ff ll|nk|qu wh|all|s es|go he|ee|ea|ai ay|oa ow|ing ed|str|igh y|old|ar|or|er ir|y ey|sunset|oo|oo|oi oy|aw au|ew ue|oe ie|tch|ce ge|rabbit|tiger|le|hopping|er est|teacher|air ear|wa wor|kn wr|ph gh|eigh|un re|ful ly|n’t'.split('|')

const KINDERGARTEN = [1, 2, 3, 7, 8, 9]
const gradeOf = (n: number): Grade => (KINDERGARTEN.includes(n) ? 'K' : n === 6 || n > 33 ? '2' : '1')

/** Only the first twelve have a creature, so the rest borrow one. */
const DRAWN = ['short-a', 'short-vowels', 'sh', 'a_e', 'o_e', 'ou', 'ck', 'ch', 'th', 'i_e', 'ng', 'u_e']

export interface Nest {
  n: number
  label: string
  grade: Grade
  creature: string
}

export const nest = (n: number): Nest => ({ n, label: TILES[n - 1]!, grade: gradeOf(n), creature: DRAWN[(n - 1 + Math.floor((n - 1) / 12) * 5) % 12]! })

/** A made picture. The two versions with fourteen clearings tint some to stand in for pictures that were never made. */
export interface Land {
  base: ClearingId
  trees?: string
  grass?: string
  /** One of the three lands made after the owner chose this version. */
  made?: 'blossom' | 'fir' | 'sand'
}

const GREEN: Land = { base: 'short-vowels' }
const BIRCH: Land = { base: 'two-letters-one-sound' }
const PLUM: Land = { base: 'magic-e' }
const AUTUMN: Land = { base: 'gliding-vowels' }
const BLOSSOM: Land = { base: 'magic-e', trees: 'hue-rotate(12deg) brightness(2.1) saturate(.75)', grass: 'hue-rotate(-95deg) brightness(1.35) saturate(.7)' }
const LAKE: Land = { base: 'two-letters-one-sound', trees: 'hue-rotate(45deg) brightness(1.7) saturate(1.3)', grass: 'hue-rotate(40deg) brightness(1.7) saturate(1.2)' }
const SAND: Land = { base: 'gliding-vowels', trees: 'hue-rotate(-28deg) saturate(1.1) brightness(.85)', grass: 'hue-rotate(-42deg) brightness(1.25) saturate(.8)' }
const LILAC: Land = { base: 'magic-e', trees: 'hue-rotate(-55deg) brightness(1.7) saturate(.8)', grass: 'hue-rotate(170deg) brightness(1.3) saturate(.5)' }
const LIME: Land = { base: 'short-vowels', trees: 'hue-rotate(-12deg) brightness(1.8)', grass: 'hue-rotate(-20deg) brightness(1.3)' }
const SNOW: Land = { base: 'two-letters-one-sound', trees: 'saturate(.35) brightness(2.3)', grass: 'saturate(.3) brightness(2.6)' }
const TEAL: Land = { base: 'short-vowels', trees: 'hue-rotate(75deg) brightness(1.25)', grass: 'hue-rotate(80deg) brightness(1.05) saturate(.8)' }
const RED: Land = { base: 'gliding-vowels', trees: 'hue-rotate(-42deg) brightness(.75) saturate(1.2)', grass: 'hue-rotate(-60deg) brightness(1) saturate(.7)' }
const ROSE: Land = { base: 'magic-e', trees: 'hue-rotate(35deg) brightness(1.6)', grass: 'hue-rotate(-75deg) brightness(1.1) saturate(.8)' }
const NIGHT: Land = { base: 'two-letters-one-sound', trees: 'hue-rotate(90deg) brightness(1.3)', grass: 'hue-rotate(80deg) brightness(1.2)' }

export interface Group {
  land: Land
  patterns: readonly number[]
}

/** Seven clearings by kind of spelling. The four that exist keep their patterns. */
export const SEVEN: readonly Group[] = [
  { land: GREEN, patterns: [1, 2, 7, 13, 14, 15, 18, 26] },
  { land: BIRCH, patterns: [3, 8, 9, 11, 16, 17, 40, 41, 50, 51] },
  { land: PLUM, patterns: [4, 5, 10, 12, 20, 27, 28, 32] },
  { land: { base: 'short-vowels', made: 'blossom' }, patterns: [21, 22, 23, 24, 39, 52] },
  { land: { base: 'short-vowels', made: 'sand' }, patterns: [29, 30, 31, 48, 49] },
  { land: AUTUMN, patterns: [6, 34, 35, 36, 37, 38] },
  { land: { base: 'short-vowels', made: 'fir' }, patterns: [19, 25, 33, 42, 43, 44, 45, 46, 47, 53, 54, 55] },
]

/** Fourteen clearings of up to four, as today. */
export const FOURTEEN: readonly Group[] = [
  { land: GREEN, patterns: [1, 2, 7, 18] },
  { land: BIRCH, patterns: [3, 8, 9, 11] },
  { land: PLUM, patterns: [4, 5, 10, 12] },
  { land: AUTUMN, patterns: [6, 36, 39, 52] },
  { land: LIME, patterns: [13, 14, 15, 26] },
  { land: LAKE, patterns: [16, 17, 40, 41] },
  { land: BLOSSOM, patterns: [21, 22, 23, 24] },
  { land: SAND, patterns: [19, 25, 45, 46] },
  { land: NIGHT, patterns: [20, 27, 28, 32] },
  { land: ROSE, patterns: [29, 30, 31, 48] },
  { land: SNOW, patterns: [33, 42, 43, 44] },
  { land: TEAL, patterns: [34, 35, 37, 38] },
  { land: LILAC, patterns: [47, 53, 54, 55] },
  { land: RED, patterns: [49, 50, 51] },
]
