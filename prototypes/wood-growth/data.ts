/** PROTOTYPE. The 82 patterns (docs/pattern-order.md), with proposed tiles and a proposed way to group them. */
import type { ClearingId, Grade } from '../../src/content/types'
import type { Spot } from '../../src/wood/layout'

/** Every pattern in its order: its number in docs/pattern-order.md, its tile and its grade. The tiles after the twelfth are proposals. */
const ORDER: readonly (readonly [string, string, Grade])[] = [
  ['1', 'a', 'K'], ['2a', 'i', 'K'], ['2b', 'o', 'K'], ['2c', 'u', 'K'], ['2d', 'e', 'K'], ['2', 'e i o u', 'K'], ['3', 'sh', 'K'], ['4', 'a_e', '1'], ['5', 'o_e', '1'],
  ['6', 'ou ow', '2'], ['7', 'ck', 'K'], ['8', 'ch', 'K'], ['9', 'th', 'K'], ['10', 'i_e', '1'], ['11', 'ng', '1'], ['12', 'u_e', '1'],
  ['13', 'fr cl', '1'], ['14', 'st mp', '1'], ['15', 'ff ll', '1'], ['16', 'c k', '1'], ['17', 'nk', '1'], ['18', 'qu', '1'], ['19', 'wh', '1'], ['20', 'all', '1'],
  ['21', '-s', '1'], ['22', '-es', '1'], ['23', 'go he', '1'], ['24', 'ee', '1'], ['25', 'ea', '1'], ['26', 'ai ay', '1'], ['27', 'oa', '1'], ['28', 'ow oe', '1'],
  ['29', '-ing', '1'], ['30', '-ed', '1'], ['31', 'str spl', '1'], ['32', 'igh', '1'], ['33', 'my', '1'], ['34', 'old ind', '1'], ['35', 'ar', '1'], ['36', 'or', '1'],
  ['37', 'ore oar', '1'], ['38', 'er ir', '1'], ['39', 'y ey', '1'], ['40', 'sunset', '1'], ['41', 'moon', '2'], ['42', 'book', '2'], ['43', 'oi oy', '2'], ['44', 'aw au', '2'],
  ['45', 'al', '2'], ['46', 'ew ue', '2'], ['47', 'ie', '2'], ['48', 'tch', '2'], ['49', 'dge', '2'], ['50', 'ce ci', '2'], ['51', 'ge gi', '2'], ['52', 'rabbit', '2'],
  ['53', 'tiger', '2'], ['54', 'away', '2'], ['55', '-le', '2'], ['56', 'hopping', '2'], ['57', 'hoping', '2'], ['58', '-est', '2'], ['59', 'happier', '2'], ['60', 'dollar', '2'],
  ['61', 'teacher', '2'], ['62', 'air are', '2'], ['63', 'ear eer', '2'], ['64', 'wa wor', '2'], ['65', 'kn gn', '2'], ['66', 'wr', '2'], ['67', 'mb st', '2'], ['68', 'ph gh', '2'],
  ['69', 'school', '2'], ['70', 'eigh', '2'], ['71', 'ough', '2'], ['72', 'un- dis', '2'], ['73', 're-', '2'], ['74', '-ful', '2'], ['75', '-ly', '2'], ['76', '-ness', '2'],
  ['77', 'n’t', '2'], ['78', '’ll ’m', '2'],
]

export const EVERY = ORDER.length

/** Only the first twelve have a creature, so the rest borrow one. */
const DRAWN = ['short-a', 'short-vowels', 'sh', 'a_e', 'o_e', 'ou', 'ck', 'ch', 'th', 'i_e', 'ng', 'u_e']

const IDS: Record<string, string> = { '1': 'short-a', '2': 'short-vowels', '3': 'sh', '4': 'a_e', '5': 'o_e', '6': 'ou', '7': 'ck', '8': 'ch', '9': 'th', '10': 'i_e', '11': 'ng', '12': 'u_e' }

/** The live twelve first, then the others as they will be made: 13 to 78, and the single short vowels last. */
const MADE = [...ORDER].sort((a, b) => (/[a-d]/.test(a[0]) ? 1000 : Number.parseInt(a[0])) - (/[a-d]/.test(b[0]) ? 1000 : Number.parseInt(b[0]))).map(([number]) => number)

export interface Nest {
  number: string
  /** Its place in the order in which patterns are made, from 1. */
  n: number
  label: string
  grade: Grade
  creature: string
}

export function nest(number: string): Nest {
  const n = MADE.indexOf(number) + 1
  const [, label, grade] = ORDER.find(([one]) => one === number)!
  return { number, n, label, grade, creature: IDS[number] ?? DRAWN[(n - 1 + Math.floor((n - 1) / 12) * 5) % 12]! }
}

/** A made picture, tinted where there is none yet. */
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
const LIME: Land = { base: 'short-vowels', trees: 'hue-rotate(-12deg) brightness(1.8)', grass: 'hue-rotate(-20deg) brightness(1.3)' }

export interface Group {
  spot: Exclude<Spot, 'treehouse'>
  land: Land
  patterns: readonly string[]
}

const group = (spot: Group['spot'], land: Land, patterns: string): Group => ({ spot, land, patterns: patterns.split(' ') })

/** Eight clearings by kind of spelling. The four that exist keep their patterns. The last one's pictures are not made. */
export const EIGHT: readonly Group[] = [
  group('short-vowels', GREEN, '1 2a 2b 2c 2d 2 7 13 14 15 31 48'),
  group('two-letters-one-sound', BIRCH, '3 8 9 11 17 18 19 65 66 67 68 69'),
  group('magic-e', PLUM, '4 5 10 12 16 49 50 51'),
  group('long-vowels', { base: 'short-vowels', made: 'blossom' }, '23 24 25 26 27 28 32 33 34 39 47 70'),
  group('gliding-vowels', AUTUMN, '6 20 41 42 43 44 45 46 71'),
  group('vowels-with-r', { base: 'short-vowels', made: 'sand' }, '35 36 37 38 60 62 63 64'),
  group('word-endings', { base: 'short-vowels', made: 'fir' }, '21 22 29 30 56 57 58 59 61 74 75 76'),
  group('long-words', LIME, '40 52 53 54 55 72 73 77 78'),
]
