import { ARCH, type Arch, HEIGHT, isTall, MIX, mixSize, type Point, type Spot, type WholeWood } from './layout'

/** Where the arrow that marks the suggestion points. Plain arithmetic, no screen code. */
export interface Pointer extends Point {
  /** `x` and `y` are its tip. */
  size: number
  /** 0 points down, 90 to the left, -90 to the right. */
  turn: number
}

type Wood = Pick<WholeWood, 'radius' | 'spots' | 'width'>

/** The arrow's own shape at size 1, pointing down. Its tip is in the middle of the bottom. */
export const POINTER = { width: 112, length: 132 }

/** Smaller than this, it would be as easy to miss as the lantern was. */
const SMALLEST = 0.5

/** The corners of the box around an arrow, however it is turned. */
export function pointerRoom({ x, y, size, turn }: Pointer): { left: number; right: number; top: number; bottom: number } {
  const [cos, sin] = [Math.cos((turn * Math.PI) / 180), Math.sin((turn * Math.PI) / 180)]
  const corners = [-1, 1].flatMap((side) =>
    [0, -1].map((along) => {
      const [across, up] = [(side * POINTER.width * size) / 2, along * POINTER.length * size]
      return { x: x + across * cos - up * sin, y: y + across * sin + up * cos }
    }),
  )
  const [xs, ys] = [corners.map((corner) => corner.x), corners.map((corner) => corner.y)]
  return { left: Math.min(...xs), right: Math.max(...xs), top: Math.min(...ys), bottom: Math.max(...ys) }
}

/** A nest seen from above: its middle, and the top of the creature in it, in the clearing's own units. */
export interface SeatedNest {
  x: number
  top: number
}

/** How far a clearing's nests reach below its middle, for a clearing half as wide as 1. */
const NESTS_BELOW = 0.3

/** Where the nests of the clearings above end that an arrow of this size over this place could reach. One whose middle is lower than `under` is beside it. */
const nestsOver = (over: number, under: number, size: number, { radius, spots }: Wood): number =>
  Math.max(
    0,
    ...[...spots].flatMap(([spot, { x, y }]) =>
      spot !== 'mix' && spot !== 'treehouse' && y < under && Math.abs(x - over) < radius * 0.98 + (POINTER.width / 2) * size ? [y + radius * NESTS_BELOW] : [],
    ),
  )

/**
 * Points at a clearing from above, over the suggested nest and at the top of the creatures there. `nests` are all of the clearing's, and `at` is
 * the one. Where there is too little room above, it points at the clearing's side, or on a tall screen, where another clearing is there, a
 * little lower. It moves aside for the `arch`. `top` is how far down the buttons at the top reach.
 */
export function pointAtClearing(spot: Spot, at: number, nests: readonly SeatedNest[], { radius, spots, width }: Wood, top: number, arch?: Arch): Pointer {
  const { x, y } = spots.get(spot)!
  const scale = radius / 190
  // On a nearly square screen the clearings are small and close together, and a bigger one would reach over the nests next door.
  const usual = isTall(width) ? 0.72 : Math.min(0.95, radius * 0.0057)
  const over = x + at * scale
  // The arrow's head is this wide, so a creature this near would be under it.
  const near = nests.filter((nest) => Math.abs(nest.x - at) * scale < (POINTER.width * usual) / 2)
  const tip = y + Math.min(-70, ...near.map((nest) => nest.top)) * scale
  const roof = Math.max(top, nestsOver(over, y - radius * 0.7, usual, { radius, spots, width }))
  const size = Math.min(usual, (tip - roof) / POINTER.length)
  const low = isTall(width) && size < SMALLEST
  if (size >= SMALLEST || low) {
    const pointer = low ? { y: roof + SMALLEST * POINTER.length, size: SMALLEST, turn: 0 } : { y: tip, size, turn: 0 }
    const half = (POINTER.width / 2) * pointer.size
    // A clearing's first nests are close to the edge of a phone.
    let [least, most] = [half, width - half]
    if (arch && pointer.y > arch.y - ARCH.top * arch.size && pointer.y - POINTER.length * pointer.size < arch.y + ARCH.foot * arch.size) {
      if (x < arch.x) most = arch.x - (ARCH.width / 2) * arch.size - half
      else least = arch.x + (ARCH.width / 2) * arch.size + half
    }
    return { ...pointer, x: Math.min(most, Math.max(least, over)) }
  }
  // On the side with more room, which is where the middle of the wood is.
  const side = x < width / 2 ? 1 : -1
  return { x: x + side * radius * 1.12, y, size: usual, turn: side * 90 }
}

/** Points at the treehouse, from above, or from the side on a tall screen, where the buttons are close above it. */
export function pointAtTreehouse(wood: Wood): Pointer {
  const { radius, spots, width } = wood
  const { x, y } = spots.get('treehouse')!
  const side = x < width / 2 ? 1 : -1
  if (isTall(width)) return { x: x + side * radius * 0.5, y: y - radius * 0.12, size: 0.62, turn: side * 90 }
  const tip = y - radius * 0.95
  return { x, y: tip, size: Math.min(0.9, (tip - nestsOver(x, y - radius * 0.7, 0.9, wood)) / POINTER.length), turn: 0 }
}

/** Points at the tiles of the mix, from above. On a tall screen a clearing is close above them, so there its tip may reach over the middle tile. */
export function pointAtMix(wood: Wood): Pointer {
  const { x, y } = wood.spots.get('mix')!
  const tall = isTall(wood.width)
  const size = tall ? SMALLEST : 0.8
  const above = y - (MIX.height / 2 - 14) * mixSize(wood.radius, tall)
  return { x, y: Math.max(above, nestsOver(x, y - wood.radius * 0.7, size, wood) + POINTER.length * size), size, turn: 0 }
}

/**
 * Points at the arch to the letter garden from above. On a tall screen a clearing may be close above it. Then it points from the side, or, where
 * the tiles of the mix or the edge of the screen are too near for that, its tip reaches over the arch's flowers. On a wide screen the button
 * with the child's name is above the arch and reaches down to `top`, so the arrow is smaller there, or points from the open ground on the left.
 */
export function pointAtArch({ x, y, size }: Arch, wood: Wood, top: number): Pointer {
  if (!isTall(wood.width)) {
    const tip = y - ARCH.top * size - 10
    const fits = Math.min(0.8, (tip - top) / POINTER.length)
    if (fits >= SMALLEST) return { x, y: tip, size: fits, turn: 0 }
    return { x: x - (ARCH.width / 2) * size - 6, y, size: 0.62, turn: -90 }
  }
  const above = { x, y: y - ARCH.top * size - 10, size: SMALLEST, turn: 0 }
  const lowest = nestsOver(x, above.y - wood.radius * 0.35, above.size, wood) + POINTER.length * above.size
  if (above.y >= lowest) return above
  const beside = x + (ARCH.width / 2) * size + 6
  const room = Math.min(0.62, (wood.width - beside) / POINTER.length)
  if (wood.spots.has('mix') || room < SMALLEST) return { ...above, y: lowest }
  return { x: beside, y, size: room, turn: 90 }
}

/** How far a nest's sign reaches below the nest's place, at size 1. */
const SIGN_FOOT = 124

/** How far the tip may reach over the top of a creature: over its ears, and not over its face. */
const OVER_EARS = 34

/**
 * Points at a nest inside a clearing or the letter garden: from above, or past a tall creature's shoulder where there is too little room over
 * its head. `creature` is how high the creature reaches above the nest's place at size 1, and `top` is how far down the buttons in the
 * corners reach.
 */
export function pointAtNest(nests: readonly Point[], at: number, size: number, creature: number, top: number): Pointer {
  const { x, y } = nests[at]!
  const across = nests.map((nest) => nest.x)
  const inCorner = x - 1 < Math.min(...across) || x + 1 > Math.max(...across)
  const signs = nests.filter((nest) => nest.y < y - 1).map((nest) => nest.y + SIGN_FOOT * size)
  const roof = Math.max(inCorner ? top : 0, ...signs)
  const highest = y - creature * size
  // In a full clearing on a phone the nests are small, and the arrow has to stay big enough to notice.
  const [least, beside] = size < 0.6 ? [0.73, 0.73] : [0.6, 0.68]
  const arrow = Math.min(size * 0.85, Math.max(size * least, (highest - roof) / POINTER.length))
  const tip = Math.max(highest, roof + arrow * POINTER.length)
  if (tip <= highest + OVER_EARS * size) return { x, y: tip, size: arrow, turn: 0 }
  // On the side where the middle of the screen is, or its end would be cut off.
  const side = x + 1 > Math.max(...across) ? -1 : 1
  return { x: x + side * 54 * size, y: y - 66 * size, size: size * beside, turn: side * 45 }
}

/** Points at the near side of a clearing's pond. */
export const pointAtPond = ({ x, y }: Point, size: number): Pointer => ({ x, y: y - 20 * size, size: size * 0.8, turn: 0 })

/** Points at the arch in the letter garden from the side, because its sign and a nest are above it. */
export const pointAtWayToWood = ({ x, y, size }: Arch): Pointer => ({ x: x - (ARCH.width / 2 + 6) * size, y: y + 10 * size, size: size * 0.78, turn: -90 })

/** Points at the round button that leads out, whose middle is 52 pixels down and whose right side is at 88. `pixel` is how many units one is. */
export const pointAtWayOut = (pixel: number): Pointer => ({ x: 95 * pixel, y: 52 * pixel, size: 0.55 * pixel, turn: 90 })

/** Where the buttons at the top of the whole wood end. */
export const buttonsEnd = (screenHeight: number): number => (80 * HEIGHT) / screenHeight
