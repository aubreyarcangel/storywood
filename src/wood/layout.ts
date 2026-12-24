import type { ClearingId } from '../content/types'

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

export type Spot = ClearingId | 'treehouse'

/** The order the path visits them in. */
export const SPOTS: readonly Spot[] = ['short-vowels', 'two-letters-one-sound', 'magic-e', 'gliding-vowels', 'treehouse']

const WIDE: Record<Spot, Point> = {
  'short-vowels': { x: 0.17, y: 0.76 },
  'two-letters-one-sound': { x: 0.3, y: 0.4 },
  'magic-e': { x: 0.52, y: 0.74 },
  'gliding-vowels': { x: 0.61, y: 0.31 },
  treehouse: { x: 0.86, y: 0.76 },
}

const TALL: Record<Spot, Point> = {
  'short-vowels': { x: 0.29, y: 0.84 },
  'two-letters-one-sound': { x: 0.72, y: 0.67 },
  'magic-e': { x: 0.28, y: 0.51 },
  'gliding-vowels': { x: 0.73, y: 0.37 },
  treehouse: { x: 0.4, y: 0.27 },
}

export const isTall = (width: number): boolean => width < 800

export interface Tree extends Point {
  size: number
  /** The clearing it grows nearest, which decides its kind. */
  near: Spot
}

export interface WholeWood {
  /** Half the width of a clearing. */
  radius: number
  spots: ReadonlyMap<Spot, Point>
  path: string
  trees: readonly Tree[]
}

/** The whole wood, showing only the spots that have something in them. Trees grow where the others will be. */
export function wholeWood(width: number, shown: readonly Spot[]): WholeWood {
  const tall = isTall(width)
  const radius = tall ? width * 0.235 : Math.min(190, width * 0.135)
  const place = (spot: Spot): Point => ({ x: (tall ? TALL : WIDE)[spot].x * width, y: (tall ? TALL : WIDE)[spot].y * HEIGHT })
  const spots = new Map(SPOTS.filter((spot) => shown.includes(spot)).map((spot) => [spot, place(spot)]))
  const { path, along } = pathThrough([{ x: -40, y: 960 }, ...spots.values()])
  return { radius, spots, path, trees: plant(width, tall, radius, spots, along, place) }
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

/** A tree's height at size 1. Its place is the foot of its trunk. */
const TREE_HEIGHT = 250

function plant(
  width: number,
  tall: boolean,
  radius: number,
  spots: ReadonlyMap<Spot, Point>,
  path: readonly Point[],
  place: (spot: Spot) => Point,
): Tree[] {
  const random = steadyRandom(4242)
  const [smallest, apart, fromPath] = tall ? [0.4, 36, 44] : [0.55, 54, 62]
  const trees: Tree[] = []
  for (let tries = 0; tries < 900 && trees.length < (tall ? 90 : 200); tries++) {
    const x = random() * width
    const y = 70 + random() * 960
    const size = smallest + random() * 0.12
    const crown = TREE_HEIGHT * size
    if (path.some((point) => Math.hypot(point.x - x, point.y - y + 30) < fromPath)) continue
    if (trees.some((tree) => Math.hypot(tree.x - x, (tree.y - y) * 1.5) < apart)) continue
    const covers = [...spots].some(([spot, at]) => {
      const across = Math.abs(at.x - x)
      const below = y - at.y
      if (spot === 'treehouse') return across < radius * 1.05 && below > -radius * 2.2 && below < radius * 0.35 + crown
      return across < radius + 30 * size && below > -radius * 0.55 && below < radius * 0.5 + crown
    })
    if (covers) continue
    const far = (spot: Spot) => Math.hypot(place(spot).x - x, place(spot).y - y)
    trees.push({ x, y, size, near: SPOTS.filter((s) => s !== 'treehouse').reduce((a, b) => (far(b) < far(a) ? b : a)) })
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

/** Inside one clearing, with room for up to four nests. */
export function insideClearing(width: number, nestCount: number): InsideClearing {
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
