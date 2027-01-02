/** Cut-outs that stories and sentences share, made by `npm run pictures`. */
import sizes from './pictures/sizes.json'

export interface Piece {
  file: string
  /** Width and height, in the same unit for every piece. */
  width: number
  height: number
}

const files = import.meta.glob<string>('./pictures/*.webp', { eager: true, query: '?url', import: 'default' })
const measured: Readonly<Record<string, { width: number; height: number }>> = sizes

/** The cut-out with exactly this name. Undefined until it has been made. Stories and sentences ask `pieceFor`. */
export function pieceNamed(name: string): Piece | undefined {
  const file = files[`./pictures/${name}.webp`]
  const size = measured[name]
  return file && size ? { file, ...size } : undefined
}

/** Things whose picture has another name, in stories and sentences alike. A thing needed in several colors goes by one of them. */
const SAME_AS: Readonly<Record<string, string>> = {
  backpack: 'green-backpack', badge: 'gold-badge', ball: 'red-ball', belt: 'red-belt', board: 'red-board', boat: 'red-boat', book: 'green-book',
  boot: 'red-boot', bowl: 'red-bowl', car: 'red-car', coat: 'red-coat', dress: 'red-dress', gem: 'red-gem', lamp: 'tall-lamp', leaf: 'green-leaf',
  light: 'red-light', mitten: 'red-mitten', quilt: 'pink-quilt', skirt: 'red-skirt', string: 'green-string', suit: 'blue-suit', tie: 'red-tie',
  ear: 'photo-of-ear', egg: 'one-egg', eggs: 'three-eggs', knee: 'photo-of-knee', nose: 'photo-of-nose', tail: 'photo-of-tail', thumb: 'photo-of-thumb',
  'gold-bell': 'bell', 'gold-coin': 'coin', 'gold-loaf': 'loaf', 'gold-ring': 'ring', 'green-lime': 'lime', 'red-bike': 'bike', 'red-robe': 'robe',
  'wooden-spoon': 'spoon',
  'small-ball': 'red-ball', 'small-bell': 'bell', 'small-drum': 'drum', 'small-hat': 'hat',
  'large-hat': 'hat', 'large-horn': 'horn', 'tiny-hat': 'hat', 'tiny-horn': 'horn',
  'awake-cook': 'cook', 'awake-cub': 'cub', 'awake-duck': 'duck', 'awake-fox': 'fox', 'awake-frog': 'frog', 'awake-kitten': 'kitten', 'awake-owl': 'owl',
  'awake-pig': 'pig', 'awake-tiger': 'tiger', 'awake-turkey': 'turkey',
}

/** Where stories and sentences differ. These win over `SAME_AS`, and over a picture with the name itself. */
const ONLY_IN = {
  // A trunk is an elephant's, not the chest that a sentence puts things in. One flag or sock stands for several, which a sentence about how many could not do. The rest are the color or the look that the story's own pages show.
  story: { anchor: 'gray-anchor', bread: 'bread-roll', candy: 'purple-candy', flags: 'flag', horn: 'gold-horn', key: 'red-key', paper: 'drawing-paper', scarf: 'blue-scarf', sleigh: 'blue-sleigh', socks: 'sock', tape: 'blue-tape', tractor: 'silver-tractor', trunk: 'photo-of-trunk', violin: 'orange-violin' },
  // A ship someone has is a toy, not the one they sail in. *She* is the dog and *he* is the cat, and not the other way around, which is a stereotype.
  // Ice is cubes that fit in a cup, not a frozen pond. A bunny and a red rose have pictures of their own, and approved sentences show these instead.
  sentence: { bunny: 'rabbit', flag: 'red-flag', he: 'cat', ice: 'ice-cubes', 'red-rose': 'rose', scarf: 'red-scarf', she: 'dog', ship: 'toy-ship' },
} satisfies Record<string, Readonly<Record<string, string>>>

export type UsedIn = keyof typeof ONLY_IN

/** Every other name that is written down, with the name of its picture, for the test that each has been made. */
export const otherNames = { ...ONLY_IN, both: SAME_AS }

/** The cut-out for what a story or a sentence calls by this name. Undefined until it has been made. */
export function pieceFor(name: string, usedIn: UsedIn): Piece | undefined {
  const own: Readonly<Record<string, string>> = ONLY_IN[usedIn]
  return pieceNamed(own[name] ?? SAME_AS[name] ?? name)
}

/** The address of the picture for a word whose meaning is explained. */
export const pictureOf = ({ picture }: { picture?: string }): string | undefined => (picture ? pieceNamed(picture)?.file : undefined)
