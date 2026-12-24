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

/** The box round each thing, from left to right. */
export function columnsOf({ width, height, on }: Mask): Box[] {
  const inColumn = new Uint32Array(width)
  for (let i = 0; i < on.length; i++) if (on[i]) inColumn[i % width]!++
  const spans: [number, number][] = []
  for (let x = 0; x < width; x++) {
    if (inColumn[x]! < 3) continue
    const last = spans.at(-1)
    if (last && x - last[1] <= SMALLEST_GAP) last[1] = x
    else spans.push([x, x])
  }
  return spans
    .filter(([from, to]) => to - from >= SMALLEST_THING)
    .map(([from, to]) => {
      let top = height
      let bottom = 0
      for (let y = 0; y < height; y++) {
        let across = 0
        for (let x = from; x <= to; x++) across += on[y * width + x]!
        if (across < 3) continue
        top = Math.min(top, y)
        bottom = y
      }
      return { left: from, top, width: to - from + 1, height: bottom - top + 1 }
    })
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
