/** Finding the things on a white sheet. Plain arithmetic on pixels, one byte each, 1 for on. */
export interface Mask {
  width: number
  height: number
  on: Uint8Array
}

export interface Box {
  left: number
  top: number
  width: number
  height: number
}

/** White joined to the sheet's edge may be a little off white, because picture tools rarely give pure white. */
const NEAR_WHITE = 246
/** White closed in by a thing, such as between a ladder's rungs, must be purer and bigger, or a glint in an eye would go. */
const PURE_WHITE = 251
const SMALLEST_HOLE = 250
/** Things closer than this count as one. */
const SMALLEST_GAP = 8
/** Anything narrower is a speck. */
const SMALLEST_THING = 24

export function backgroundOf(rgba: Uint8Array, width: number, height: number): Uint8Array {
  const whiteness = new Uint8Array(width * height)
  for (let i = 0; i < whiteness.length; i++) whiteness[i] = Math.min(rgba[i * 4]!, rgba[i * 4 + 1]!, rgba[i * 4 + 2]!)
  const background = new Uint8Array(whiteness.length)
  const seen = new Uint8Array(whiteness.length)
  const flood = (start: number, least: number): number[] => {
    const found = [start]
    seen[start] = 1
    for (let next = 0; next < found.length; next++) {
      const at = found[next]!
      const x = at % width
      for (const to of [x > 0 ? at - 1 : -1, x < width - 1 ? at + 1 : -1, at - width, at + width]) {
        if (to < 0 || to >= whiteness.length || seen[to] || whiteness[to]! < least) continue
        seen[to] = 1
        found.push(to)
      }
    }
    return found
  }
  for (let i = 0; i < whiteness.length; i++) {
    const x = i % width
    const onEdge = x === 0 || x === width - 1 || i < width || i >= whiteness.length - width
    if (onEdge && !seen[i] && whiteness[i]! >= NEAR_WHITE) for (const at of flood(i, NEAR_WHITE)) background[at] = 1
  }
  for (let i = 0; i < whiteness.length; i++) {
    if (seen[i] || whiteness[i]! < PURE_WHITE) continue
    const hole = flood(i, PURE_WHITE)
    if (hole.length >= SMALLEST_HOLE) for (const at of hole) background[at] = 1
  }
  return background
}

/** The box round each thing, from left to right. `from` and `to` are the first row to look at, and the one after the last. */
export function columnsOf({ width, height, on }: Mask, from = 0, to = height): Box[] {
  const inColumn = new Uint32Array(width)
  for (let i = from * width; i < to * width; i++) if (on[i]) inColumn[i % width]!++
  const spans: [number, number][] = []
  for (let x = 0; x < width; x++) {
    if (inColumn[x]! < 3) continue
    const last = spans.at(-1)
    if (last && x - last[1] <= SMALLEST_GAP) last[1] = x
    else spans.push([x, x])
  }
  return spans
    .filter(([left, right]) => right - left >= SMALLEST_THING)
    .map(([left, right]) => {
      let top = height
      let bottom = 0
      for (let y = from; y < to; y++) {
        let across = 0
        for (let x = left; x <= right; x++) across += on[y * width + x]!
        if (across < 3) continue
        top = Math.min(top, y)
        bottom = y
      }
      return { left, top, width: right - left + 1, height: bottom - top + 1 }
    })
}

/** The middle of the tallest empty band between the things, for a sheet with two rows of them. */
export function betweenRows({ width, height, on }: Mask): number {
  let best = { size: 0, middle: height }
  let lastFull = -1
  for (let y = 0; y < height; y++) {
    let across = 0
    for (let x = 0; x < width; x++) across += on[y * width + x]!
    if (across < 3) continue
    const size = y - lastFull - 1
    if (lastFull >= 0 && size > best.size) best = { size, middle: lastFull + 1 + Math.floor(size / 2) }
    lastFull = y
  }
  return best.middle
}

/** Whole pictures in a grid may be told apart by a gap that is a little gray, and not quite straight. */
const GAP_WHITE = 232
const GAP_SHARE = 0.96
/** How far from where it should be a gap may be, as a share of a card. */
const GAP_DRIFT = 0.1
/** The edge of a card is mixed with the white of the gap. */
const CARD_EDGE = 4

/** The largest square in each card of a grid, along each row in turn. Undefined if there is no white gap where one should be. */
export function cardsOf(rgba: Uint8Array, width: number, height: number, across: number, down: number): Box[] | undefined {
  const isWhite = (x: number, y: number) => {
    const at = (y * width + x) * 4
    return Math.min(rgba[at]!, rgba[at + 1]!, rgba[at + 2]!) >= GAP_WHITE
  }
  const share = (length: number, white: (i: number) => boolean) => {
    let count = 0
    for (let i = 0; i < length; i++) if (white(i)) count++
    return count / length
  }
  const columns = spansOf(width, across, (x) => share(height, (y) => isWhite(x, y)) >= GAP_SHARE)
  const rows = spansOf(height, down, (y) => share(width, (x) => isWhite(x, y)) >= GAP_SHARE)
  if (!columns || !rows) return undefined
  return rows.flatMap(([top, bottom]) =>
    columns.map(([left, right]) => {
      const side = Math.min(right - left, bottom - top)
      return { left: left + Math.floor((right - left - side) / 2), top: top + Math.floor((bottom - top - side) / 2), width: side, height: side }
    }),
  )
}

/** Where each of `count` cards starts and ends along one side of a grid. */
function spansOf(length: number, count: number, isGap: (at: number) => boolean): [number, number][] | undefined {
  const drift = Math.round((length / count) * GAP_DRIFT)
  let start = 0
  while (start < drift && isGap(start)) start++
  let end = length
  while (end > length - drift && isGap(end - 1)) end--
  const spans: [number, number][] = []
  for (let n = 1; n < count; n++) {
    const middle = Math.round((length * n) / count)
    let gap: [number, number] | undefined
    let from: number | undefined
    for (let at = middle - drift; at <= middle + drift + 1; at++) {
      if (at <= middle + drift && isGap(at)) from ??= at
      else if (from !== undefined) {
        if (!gap || at - from > gap[1] - gap[0]) gap = [from, at]
        from = undefined
      }
    }
    if (!gap) return undefined
    spans.push([start, gap[0]])
    start = gap[1]
  }
  spans.push([start, end])
  return spans.map(([from, to]) => [from + CARD_EDGE, to - CARD_EDGE])
}

/** How solid each pixel is. The outermost pixel is dropped, since it is mixed with white, and the next ones fade. */
export function softEdge({ width, height, on }: Mask): Uint8Array {
  const near = (from: ArrayLike<number>, i: number): number[] => {
    const x = i % width
    const values: number[] = []
    for (const dy of [-width, 0, width]) for (const dx of [-1, 0, 1]) {
      const at = i + dy + dx
      values.push(x + dx < 0 || x + dx >= width || at < 0 || at >= width * height ? 0 : from[at]!)
    }
    return values
  }
  const trimmed = new Uint8Array(on.length)
  for (let i = 0; i < on.length; i++) trimmed[i] = on[i] && near(on, i).every(Boolean) ? 255 : 0
  const soft = new Uint8Array(on.length)
  const weights = [1, 2, 1, 2, 4, 2, 1, 2, 1]
  for (let i = 0; i < on.length; i++) soft[i] = Math.round(near(trimmed, i).reduce((sum, value, n) => sum + value * weights[n]!, 0) / 16)
  return soft
}

/** The one thing on blue water: the largest patch with little blue in it that does not reach the pond's rim, and any holes in it. */
export function thingOnWater(rgba: Uint8Array, width: number, height: number): Uint8Array {
  const isWater = new Uint8Array(width * height)
  for (let i = 0; i < isWater.length; i++) {
    const [red, green, blue] = [rgba[i * 4]!, rgba[i * 4 + 1]!, rgba[i * 4 + 2]!]
    isWater[i] = blue - Math.max(red, green) > 4 ? 1 : 0
  }
  /** Every patch where `isWater` is `value`, each with whether it reaches the edge of the picture or, for the rim, anything see-through. */
  const patches = (value: number, from: Uint8Array) => {
    const seen = new Uint8Array(from.length)
    const found: { at: number[]; reachesEdge: boolean }[] = []
    for (let start = 0; start < from.length; start++) {
      if (seen[start] || from[start] !== value) continue
      const patch = { at: [start], reachesEdge: false }
      seen[start] = 1
      for (let next = 0; next < patch.at.length; next++) {
        const at = patch.at[next]!
        const x = at % width
        for (const to of [x > 0 ? at - 1 : -1, x < width - 1 ? at + 1 : -1, at - width, at + width]) {
          if (to < 0 || to >= from.length || rgba[to * 4 + 3] === 0) patch.reachesEdge = true
          else if (!seen[to] && from[to] === value) {
            seen[to] = 1
            patch.at.push(to)
          }
        }
      }
      found.push(patch)
    }
    return found
  }
  const thing = patches(0, isWater)
    .filter(({ reachesEdge }) => !reachesEdge)
    .reduce<number[]>((largest, { at }) => (at.length > largest.length ? at : largest), [])
  const on = new Uint8Array(isWater.length)
  for (const at of thing) on[at] = 1
  // What it closes in is part of it. The water around it is the largest patch that is not.
  const around = patches(0, on).reduce((largest, patch) => (patch.at.length > largest.at.length ? patch : largest))
  const outside = new Set(around.at)
  return on.map((_, i) => (outside.has(i) || rgba[i * 4 + 3] === 0 ? 0 : 1))
}
