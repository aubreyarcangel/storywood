import { CLEARINGS, type ClearingId } from '../content/types'
import sizes from './pictures/sizes.json'

/**
 * Where things stand in the wood. Plain arithmetic, no screen code.
 *
 * Every screen in the wood is 1000 units high and as wide as the device's shape makes it, so nothing is cut off and
 * nothing is letterboxed.
 */
export const HEIGHT = 1000

export interface Point {
  x: number
  y: number
}

/** `mix` is the tiles that open mixed questions, which stand beside the path. */
export type Spot = ClearingId | 'treehouse' | 'mix'

type Places = Partial<Record<Spot, Point>>

/** The places of the first four clearings, for as long as there are no others. The path visits them in this order. */
const WIDE: Places = {
  'short-vowels': { x: 0.17, y: 0.76 },
  'two-letters-one-sound': { x: 0.3, y: 0.4 },
  'magic-e': { x: 0.52, y: 0.74 },
  'gliding-vowels': { x: 0.61, y: 0.31 },
  treehouse: { x: 0.86, y: 0.76 },
  mix: { x: 0.345, y: 0.93 },
}

const TALL: Places = {
  'short-vowels': { x: 0.29, y: 0.84 },
  'two-letters-one-sound': { x: 0.72, y: 0.67 },
  'magic-e': { x: 0.28, y: 0.51 },
  'gliding-vowels': { x: 0.73, y: 0.37 },
  treehouse: { x: 0.4, y: 0.27 },
  mix: { x: 0.74, y: 0.9 },
}

/** Room for all eight clearings. The first four stay as near as they can to where a child knows them. */
const WIDE_FULL: Record<Spot, Point> = {
  'short-vowels': { x: 0.15, y: 0.875 },
  'long-vowels': { x: 0.16, y: 0.595 },
  'two-letters-one-sound': { x: 0.17, y: 0.315 },
  'gliding-vowels': { x: 0.5, y: 0.3 },
  'vowels-with-r': { x: 0.5, y: 0.578 },
  'magic-e': { x: 0.5, y: 0.855 },
  treehouse: { x: 0.85, y: 0.87 },
  'long-words': { x: 0.84, y: 0.555 },
  'word-endings': { x: 0.84, y: 0.3 },
  mix: { x: 0.325, y: 0.945 },
}

const TALL_FULL: Record<Spot, Point> = {
  'short-vowels': { x: 0.26, y: 0.9 },
  'two-letters-one-sound': { x: 0.74, y: 0.815 },
  'long-vowels': { x: 0.26, y: 0.73 },
  'vowels-with-r': { x: 0.74, y: 0.645 },
  'magic-e': { x: 0.26, y: 0.56 },
  'gliding-vowels': { x: 0.74, y: 0.475 },
  'long-words': { x: 0.26, y: 0.39 },
  'word-endings': { x: 0.74, y: 0.305 },
  treehouse: { x: 0.27, y: 0.235 },
  mix: { x: 0.74, y: 0.945 },
}

/** Every spot there is room for, on the first wood or the full one. */
export const spotsOf = (full: boolean): Spot[] => Object.keys(full ? WIDE_FULL : WIDE) as Spot[]

/** Whether any of these clearings is one that the first wood has no place for. */
export const needsFullWood = (clearings: Iterable<Spot>): boolean => [...clearings].some((clearing) => !(clearing in WIDE))

export const isTall = (width: number): boolean => width < 800

export interface Tree extends Point {
  size: number
  /** The clearing it grows nearest, which decides its kind. */
  near: ClearingId
}

export interface WholeWood {
  /** Half the width of a clearing. */
  radius: number
  spots: ReadonlyMap<Spot, Point>
  path: string
  trees: readonly Tree[]
  width: number
  /** Whether it has room for all eight clearings. */
  full: boolean
}

/**
 * The whole wood, showing only the spots that have something in them. Trees grow where the others will be. Whether it is `full`
 * must not depend on the grades that are on, or clearings would jump about when a child turns one off.
 */
export function wholeWood(width: number, shown: readonly Spot[], full = false): WholeWood {
  const tall = isTall(width)
  let radius = tall ? width * 0.235 : Math.min(190, width * 0.135)
  if (full) radius = tall ? Math.min(118, width * 0.22) : Math.min(165, width * 0.115)
  const places = tall ? (full ? TALL_FULL : TALL) : full ? WIDE_FULL : WIDE
  const all = new Map(Object.entries(places).map(([spot, { x, y }]) => [spot as Spot, { x: x * width, y: y * HEIGHT }]))
  const spots = new Map([...all].filter(([spot]) => shown.includes(spot)))
  const { path, along } = pathThrough([{ x: -40, y: 960 }, ...[...spots].flatMap(([spot, at]) => (spot === 'mix' ? [] : [at]))])
  return { radius, spots, path, width, full, trees: plant(width, tall, radius, spots, along, all) }
}

function pathThrough(stops: readonly Point[]): { path: string; along: Point[] } {
  const along: Point[] = []
  let path = ''
  stops.forEach((to, i) => {
    const from = stops[i - 1]
    if (!from) {
      path = `M${to.x} ${to.y}`
      return
    }
    const middle = (from.x + to.x) / 2
    path += `C${middle} ${from.y} ${middle} ${to.y} ${to.x} ${to.y}`
    for (let t = 0; t <= 1; t += 0.05) {
      const u = 1 - t
      const start = u ** 3 + 3 * u * u * t
      along.push({ x: u ** 3 * from.x + 3 * u * t * middle + t ** 3 * to.x, y: start * from.y + (1 - start) * to.y })
    }
  })
  return { path, along }
}

/** The tiles of the mix with the room a finger needs around them, at size 1. Their place is the middle of it. */
export const MIX = { width: 250, height: 165 }
export const mixSize = (radius: number, tall: boolean): number => radius / (tall ? 165 : 235)

/** The lantern's own shape at size 1. It hangs `foot` above its place. */
export const LANTERN = { width: 84, height: 133, foot: 20 }
/** The light around it: half its width at size 1, and how far its middle is above the lantern's place. */
export const LIGHT = { radius: 150, up: 74 }
/** Smaller beside a small clearing, or it would hide a nest. */
export const lanternSize = (radius: number, tall: boolean): number => Math.min(tall ? 0.62 : 0.85, radius * 0.0055)

/** The room the lantern takes when it stands here. Its place is the middle of it. */
export function lanternRoom({ x, y }: Point, radius: number, tall: boolean): Point & { width: number; height: number } {
  const size = lanternSize(radius, tall)
  const height = LANTERN.height * size
  return { x, y: y - LANTERN.foot * size - height / 2, width: LANTERN.width * size, height }
}

/**
 * Where the lantern stands so that it covers nothing: at a clearing's lower left, or else a little lower or on the right, off the
 * tiles of the mix, the clearings next door and the arch. By the mix on a wide screen it is behind the tiles, which lie close between two
 * clearings. On a tall one it is on their left, or on their right when the arch is there.
 */
export function standsBy(spot: Spot, { radius, spots, width, full }: Pick<WholeWood, 'radius' | 'spots' | 'width' | 'full'>, tall: boolean, arch?: Arch): Point | undefined {
  const at = spots.get(spot)
  if (!at) return undefined
  const { x, y } = at
  if (spot === 'treehouse') return { x: x - radius * 0.6, y: y + radius * 0.5 }
  const room = lanternRoom(at, radius, tall)
  if (spot === 'mix') {
    if (!tall) return { x, y: y - radius * 0.35 }
    return { x: arch ? Math.min(width - room.width / 2, x + radius * 0.95) : x - radius * 0.95, y: y + radius * 0.2 }
  }
  const mix = spots.get('mix')
  // The first wood is left behind before a clearing is crowded.
  const seats = seatsFromAbove(full ? MOST_NESTS : 4)
  const nests = seats.map((seat) => ({ x: x + (seat.x * radius) / 190, y: y + (seat.y * radius) / 190 }))
  const nextDoor = [...spots].filter(([other]) => other !== spot && other !== 'mix' && other !== 'treehouse')
  const isClear = (place: Point) => {
    const box = lanternRoom(place, radius, tall)
    const covers = (thing: Point, width = 0, height = 0) =>
      Math.abs(thing.x - box.x) < (width + box.width) / 2 && Math.abs(thing.y - box.y) < (height + box.height) / 2
    if (mix && covers(mix, MIX.width * mixSize(radius, tall), MIX.height * mixSize(radius, tall))) return false
    if (arch && covers({ x: arch.x, y: arch.y + (ARCH.height / 2 - ARCH.top) * arch.size }, ARCH.width * arch.size, ARCH.height * arch.size)) return false
    // Its edge may touch a nest of its own clearing, but it must not look as if it belongs to another.
    return !nests.some((nest) => covers(nest, -0.2 * box.width)) && !nextDoor.some(([, mat]) => covers(mat, radius * 1.7, radius * 0.8))
  }
  const lowest = HEIGHT + LANTERN.foot * lanternSize(radius, tall)
  const places = [-1, 1].flatMap((side) =>
    [0.78, 1.1].map((down) => ({ x: Math.min(width - room.width / 2, Math.max(room.width / 2, x + side * radius * 1.08)), y: Math.min(lowest, y + radius * down) })),
  )
  return places.find(isClear) ?? places[0]
}

/** The arch between the wood and the letter garden, at size 1. Its place is between its middle and its foot, `foot` above the ground. The lantern
 *  stands in its opening, below the sign, at this share of the arch's size. */
export const ARCH = { width: 184, height: 236, top: 146, foot: 82, lantern: 0.65 }

export interface Arch extends Point {
  size: number
}

/** The smallest arch that a finger can tap on a phone. */
const SMALLEST_ARCH = 0.285

/**
 * Where the arch stands in the wood, once the wood has room for all eight clearings: in the gap to the right of the first clearing.
 * Nothing else moves for it, so it is as big as that gap. On a wide screen the lantern of the mix has room below it. On a phone it is small and stands lower, past the widest part of the clearing.
 */
export function archIn({ radius, spots, width }: Pick<WholeWood, 'radius' | 'spots' | 'width'>): Arch {
  const tall = isTall(width)
  const places = tall ? TALL_FULL : WIDE_FULL
  const left = places['short-vowels'].x * width + radius * NESTS_REACH
  const mix = spots.get('mix')
  // Beside the tiles of the mix on a tall screen, and above them on a wide one.
  const right = tall ? (mix ? mix.x - (MIX.width / 2) * mixSize(radius, tall) : width) : places['magic-e'].x * width - radius * NESTS_REACH
  const size = Math.max(SMALLEST_ARCH, Math.min(tall ? 0.5 : 0.62, ((right - left) * 0.94) / ARCH.width))
  const x = Math.min((left + right) / 2, left + ARCH.width * size, right - (ARCH.width / 2) * size)
  return { x, y: tall ? HEIGHT - 96 * size : 700, size }
}

/** The least a finger needs, in the screen's own pixels. */
const FINGER = 44

/** Where a finger can tap the arch, from its place and at its size. On a small phone the arch is narrower than a finger needs, so this reaches further to
 *  the left, over the bare ground beside the first clearing, and up. The tiles of the mix are close on its right. `pixels` is how many there are to a unit. */
export function archFinger({ size }: Arch, pixels: number): Point & { width: number; height: number } {
  const least = FINGER / (size * pixels)
  const [width, height] = [Math.max(ARCH.width, least), Math.max(ARCH.height, least)]
  return { x: ARCH.width / 2 - width, y: ARCH.height - ARCH.top - height, width, height }
}

/** The trees that leave the arch in full view, and the way through it. */
export const treesBeside = (trees: readonly Tree[], { x, y, size }: Arch): Tree[] =>
  trees.filter((tree) => {
    const beside = Math.abs(tree.x - x) >= (ARCH.width / 2) * size + (treeWidth(tree.near) / 2) * tree.size
    return beside || tree.y < y - 40 * size || tree.y - TREE_HEIGHT * tree.size > y + ARCH.foot * size
  })

/** Each clearing's colors and trees. */
export const LANDS = {
  'short-vowels': 'green',
  'two-letters-one-sound': 'birch',
  'magic-e': 'plum',
  'gliding-vowels': 'autumn',
  'long-vowels': 'blossom',
  'vowels-with-r': 'sand',
  'word-endings': 'fir',
  'long-words': 'puff',
} as const satisfies Record<ClearingId, string>

/** A tree's height at size 1. Its place is the foot of its trunk. */
const TREE_HEIGHT = 250
/** A tree's width at size 1. Some kinds are twice as wide as others. */
export const treeWidth = (near: ClearingId): number => sizes[`tree-${LANDS[near]}`].width * TREE_SCALE
/** How big a tree's picture is drawn at size 1. */
export const TREE_SCALE = 0.46
/** How far from the middle of a clearing its nests reach, for a clearing half as wide as 1. They stick out a little over its edge. */
const NESTS_REACH = 1.02

function plant(
  width: number,
  tall: boolean,
  radius: number,
  spots: ReadonlyMap<Spot, Point>,
  path: readonly Point[],
  all: ReadonlyMap<Spot, Point>,
): Tree[] {
  const random = steadyRandom(4242)
  const [smallest, apart, fromPath] = tall ? [0.4, 36, 44] : [0.55, 54, 62]
  const trees: Tree[] = []
  const lands = CLEARINGS.flatMap((clearing) => (all.has(clearing) ? [{ clearing, ...all.get(clearing)! }] : []))
  for (let tries = 0; tries < 900 && trees.length < (tall ? 90 : 200); tries++) {
    const x = random() * width
    const y = 70 + random() * 960
    const size = smallest + random() * 0.12
    const crown = TREE_HEIGHT * size
    if (path.some((point) => Math.hypot(point.x - x, point.y - y + 30) < fromPath)) continue
    if (trees.some((tree) => Math.hypot(tree.x - x, (tree.y - y) * 1.5) < apart)) continue
    const far = (land: Point) => Math.hypot(land.x - x, land.y - y)
    const near = lands.reduce((a, b) => (far(b) < far(a) ? b : a)).clearing
    const covers = [...spots].some(([spot, at]) => {
      const across = Math.abs(at.x - x)
      const below = y - at.y
      if (spot === 'mix') return across < MIX.width * mixSize(radius, tall) * 0.6 + 60 * size && below > -20 && below < 40 + crown
      if (spot === 'treehouse') return across < radius * 1.05 && below > -radius * 2.2 && below < radius * 0.35 + crown
      // One standing behind a clearing may reach over its edge. One in front would hide a nest.
      const room = below > 0 ? radius * NESTS_REACH + (treeWidth(near) / 2) * size : radius + 30 * size
      return across < room && below > -radius * 0.55 && below < radius * 0.5 + crown
    })
    if (covers) continue
    trees.push({ x, y, size, near })
  }
  return trees
}

/** The same trees every time, so a child can learn their way around. */
export function steadyRandom(seed: number): () => number {
  let state = seed
  return () => (state = (state * 16807) % 2147483647) / 2147483647
}

export interface InsideClearing {
  /** How big a nest and the pond are drawn. */
  size: number
  nests: readonly Point[]
  pond: Point
}

/** How far down the way out reaches, in the screen's own pixels. */
export const WAY_OUT_REACHES = 88
/** The most nests a clearing holds. */
export const MOST_NESTS = 12
/** More nests than fit in one row seen from above, or in the open arrangement inside. */
export const isCrowded = (nestCount: number): boolean => nestCount > 4

/** Inside one clearing. `top` is how far down the way out reaches, in the wood's units. A crowded clearing stays below it. */
export function insideClearing(width: number, nestCount: number, top: number): InsideClearing {
  if (isCrowded(nestCount)) return insideCrowdedClearing(width, nestCount, top)
  const tall = isTall(width)
  const many = nestCount > 2
  const places: readonly (readonly [number, number])[] = tall
    ? many
      ? [[0.28, 0.36], [0.72, 0.36], [0.28, 0.66], [0.72, 0.66]]
      : nestCount === 2
        ? [[0.29, 0.42], [0.7, 0.55]]
        : [[0.5, 0.5]]
    : many
      ? nestCount === 3
        ? [[0.2, 0.5], [0.5, 0.5], [0.8, 0.5]]
        : [[0.14, 0.5], [0.38, 0.5], [0.62, 0.5], [0.86, 0.5]]
      : nestCount === 2
        ? [[0.2, 0.62], [0.48, 0.68]]
        : [[0.34, 0.64]]
  const pond = tall ? { x: 0.5, y: 0.87 } : many ? { x: 0.5, y: 0.83 } : { x: 0.81, y: 0.8 }
  return {
    // Two rows of nests are limited by how tall the screen is, however wide it is.
    size: tall && many ? Math.min(0.92, (width / 560) * 0.74) : Math.min(1.35, width / (tall ? 560 : 920)) * (many ? 0.8 : 1),
    nests: places.slice(0, nestCount).map(([x, y]) => ({ x: x * width, y: y * HEIGHT })),
    pond: { x: pond.x * width, y: pond.y * HEIGHT },
  }
}

/** A nest from the tallest creature's ears to the foot of its tile, with a little air. Its tile is never wider than `WIDEST_SIGN`. */
const NEST = { width: 236, height: 326, above: 191 }
const POND = { width: 310, height: 200 }

/** Rows of nests as big as the screen allows. The pond has a row of its own, or the middle of the last one when that leaves more room. */
function insideCrowdedClearing(width: number, nestCount: number, top: number): InsideClearing {
  // Only a phone on its side is this wide, and its camera takes up to 59 pixels of 390 at one end.
  const side = width > 1900 ? 125 : 0
  const open = width - side * 2
  const room = HEIGHT - top - 14
  let best = { size: 0, columns: 0, shared: false }
  for (let columns = 2; columns <= nestCount; columns++) {
    const rows = Math.ceil(nestCount / columns)
    const last = nestCount - (rows - 1) * columns
    const across = open / columns
    const own = Math.min(room / (rows * NEST.height + POND.height), across / NEST.width)
    // With an odd number of columns, the pond can stand in the middle one.
    const sharing = columns % 2 === 1 && last < columns ? Math.min(room / (rows * NEST.height), (2 * across) / (POND.width + NEST.width)) : 0
    const size = Math.min(1, Math.max(own, sharing))
    if (size > best.size + 0.01) best = { size, columns, shared: sharing > own }
  }
  const { size, columns, shared } = best
  const rows = Math.ceil(nestCount / columns)
  const across = open / columns
  // What is left over goes between the rows.
  const pondRoom = shared ? 0 : POND.height * size
  const down = Math.min((room - pondRoom) / rows, NEST.height * size * 1.25)
  const start = top + (room - pondRoom - down * rows) / 2
  const nests = Array.from({ length: nestCount }, (_, i): Point => {
    const row = Math.floor(i / columns)
    const inRow = row === rows - 1 ? nestCount - row * columns : columns
    const at = i % columns
    let column = at + (columns - inRow) / 2
    if (shared && row === rows - 1) {
      const middle = (columns - 1) / 2
      const left = Math.ceil(inRow / 2)
      column = at < left ? middle - left + at : middle + 1 + at - left
    }
    return { x: side + (column + 0.5) * across, y: start + down * row + (down - NEST.height * size) / 2 + NEST.above * size }
  })
  const pondY = shared ? nests.at(-1)!.y + 20 * size : HEIGHT - 14 - (POND.height / 2) * size
  return { size, nests, pond: { x: width / 2, y: pondY } }
}

/** How wide each letter is on a sign, when nothing is made smaller to fit. */
const LETTER = 33
const LETTERS: Readonly<Record<string, number>> = { ' ': 15, i: 18, j: 18, l: 18, '-': 25, f: 23, r: 26, s: 27, t: 24, m: 46, w: 41 }
const SIGN_PICTURE = 60
/** In a crowded clearing on a phone, a wider sign would touch the next one. */
export const WIDEST_SIGN = 200

export interface Sign {
  width: number
  /** What the letters and the picture are drawn at, so that a long sign fits. */
  scale: number
  /** The middle of the picture and of the letters, from the middle of the sign, and the picture's room, all at `scale` 1. */
  pictureAt: number
  lettersAt: number
  room: number
}

/** A sign with its letters, and a picture beside them if it has one. */
export function signFor(label: string, hasPicture: boolean): Sign {
  const letters = [...label].reduce((sum, letter) => sum + (LETTERS[letter] ?? LETTER), 0)
  const beside = hasPicture ? 12 + SIGN_PICTURE + 10 : 14
  const natural = Math.max(hasPicture ? 0 : 92, beside + letters + 14)
  const scale = Math.min(1, WIDEST_SIGN / natural)
  return {
    width: natural * scale,
    scale,
    pictureAt: -natural / 2 + 12 + SIGN_PICTURE / 2,
    lettersAt: hasPicture ? natural / 2 - 14 - letters / 2 : 0,
    room: SIGN_PICTURE,
  }
}

export interface Seat extends Point {
  size: number
}

/** Where the nests sit on a clearing seen from above, when they have no tiles there: one row, or two for more than four. */
export function seatsFromAbove(nestCount: number): Seat[] {
  const row = (count: number, across: number, y: number, size: number): Seat[] =>
    Array.from({ length: count }, (_, i) => ({ x: (i - (count - 1) / 2) * (across / count), y, size }))
  if (!isCrowded(nestCount)) return row(nestCount, nestCount === 2 ? 340 : 360, nestCount > 2 ? -8 : -16, Math.min(0.72, 1.85 / nestCount))
  const size = Math.min(0.5, 1.72 / nestCount + 0.22)
  const back = Math.floor(nestCount / 2)
  return [...row(back, 320, -42, size), ...row(nestCount - back, 385, 24, size)]
}
