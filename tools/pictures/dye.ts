/** Dyes the plain spotted egg, and the shell a hatching creature sits in, to match `eggs.ts`. */
import sharp from 'sharp'
import type { Egg } from './eggs.ts'

interface Raw {
  data: Buffer
  width: number
  height: number
}

/** The widest spot on a hatching creature's shell, as a share of the picture. */
const SHELL_SPOT = 0.15
const GOLD_THREAD = '#eeb02f'
const CREAM_THREAD = '#f3e4c6'

const pixelsOf = async (picture: Buffer): Promise<Raw> => {
  const { data, info } = await sharp(picture).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  return { data, width: info.width, height: info.height }
}

const lightness = (data: Uint8Array, at: number) => 0.3 * data[at]! + 0.59 * data[at + 1]! + 0.11 * data[at + 2]!
const rgbOf = (color: string): readonly [number, number, number] => [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16)) as [number, number, number]
const isYellow = (color: string) => {
  const [red, green, blue] = rgbOf(color)
  return green > 170 && blue < 130 && red > 200
}

/** Averages over a square, three times, which is close to a soft blur. */
function blur(from: Float32Array, width: number, height: number, radius: number): Float32Array {
  let now = from
  for (let pass = 0; pass < 3; pass++) {
    for (const [lines, length, step, next] of [[height, width, 1, width], [width, height, width, 1]] as const) {
      const out = new Float32Array(now.length)
      for (let l = 0; l < lines; l++) {
        const at = (i: number) => now[l * next + Math.min(length - 1, Math.max(0, i)) * step]!
        let sum = 0
        for (let i = -radius; i <= radius; i++) sum += at(i)
        for (let i = 0; i < length; i++) {
          out[l * next + i * step] = sum / (2 * radius + 1)
          sum += at(i + radius + 1) - at(i - radius)
        }
      }
      now = out
    }
  }
  return now
}

const isPlum = (red: number, green: number, blue: number) => green < 165 && red - green > 28 && blue > green - 14 && blue < red - 8

/** The shell's plum spots. A paw or a wing can be plum too, but it is bigger. */
function spotsOf({ data, width, height }: Raw, largest: number): Uint8Array {
  const plum = Uint8Array.from({ length: width * height }, (_, i) => (data[i * 4 + 3]! > 128 && isPlum(data[i * 4]!, data[i * 4 + 1]!, data[i * 4 + 2]!) ? 1 : 0))
  const spots = new Uint8Array(plum.length)
  for (let i = 0; i < plum.length; i++) {
    if (!plum[i]) continue
    const found = [i]
    plum[i] = 0
    let [left, right, bottom] = [i % width, i % width, 0]
    for (let next = 0; next < found.length; next++) {
      const at = found[next]!
      const x = at % width
      left = Math.min(left, x)
      right = Math.max(right, x)
      bottom = Math.max(bottom, Math.floor(at / width))
      for (const to of [x > 0 ? at - 1 : -1, x < width - 1 ? at + 1 : -1, at - width, at + width]) {
        if (to < 0 || to >= plum.length || !plum[to]) continue
        plum[to] = 0
        found.push(to)
      }
    }
    if (right - left < largest && bottom - Math.floor(i / width) < largest) for (const at of found) spots[at] = 1
  }
  return spots
}

function grow(mask: Uint8Array, width: number, height: number, by: number): Uint8Array {
  const near = blur(Float32Array.from(mask), width, height, by)
  return Uint8Array.from(near, (value) => (value > 0.02 ? 1 : 0))
}

/**
 * How light the felt is at each place, where 1 is the shell's own color. The spots are plum, so there the light is taken from around them,
 * with a little grain.
 */
function feltOf(raw: Raw, shell: Uint8Array, largestSpot: number): { light: Float32Array; thread: Float32Array } {
  const { data, width, height } = raw
  const count = width * height
  const spot = spotsOf(raw, largestSpot)
  const thread = new Float32Array(count)
  for (let i = 0; i < count; i++) {
    if (!shell[i]) continue
    if (!spot[i]) thread[i] = Math.min(1, Math.max(0, (data[i * 4]! - data[i * 4 + 2]! - 110) / 45))
  }
  const covered = grow(spot, width, height, 2)
  const kept = new Float32Array(count)
  const lit = new Float32Array(count)
  for (let i = 0; i < count; i++) {
    if (!shell[i] || covered[i] || thread[i]! > 0.2) continue
    kept[i] = 1
    lit[i] = lightness(data, i * 4)
  }
  const sum = blur(lit, width, height, 9)
  const weight = blur(kept, width, height, 9)
  const all = [...lit].filter((value) => value > 0).sort((a, b) => a - b)
  const usual = all[Math.floor(all.length * 0.6)] ?? 1
  // The same grain every time, so that a picture changes only when its egg does.
  let state = 4242
  const grain = Float32Array.from({ length: count }, () => ((state = (state * 16807) % 2147483647) / 2147483647 - 0.5) * 70)
  const soft = blur(grain, width, height, 1)
  const light = new Float32Array(count)
  for (let i = 0; i < count; i++) {
    const around = weight[i]! > 0.001 ? sum[i]! / weight[i]! : usual
    // Never much darker than what is around it, which would be the seam round a spot.
    light[i] = Math.min(1.12, Math.max(0.35, (kept[i] ? Math.max(lit[i]!, around * 0.78) : around + soft[i]!) / usual))
  }
  return { light, thread }
}

/** The colors of an egg `across` wide, with the shadow each piece throws on the felt under it. Its bottom is the picture's. */
async function sewnColors({ felt, sewn }: Egg, width: number, height: number, left: number, across: number, foot: number) {
  const count = width * height
  const color = [0, 1, 2].map((channel) => new Float32Array(count).fill(rgbOf(felt)[channel]!))
  const shade = new Float32Array(count).fill(1)
  const scale = across / 100
  for (const [thread, shapes] of sewn) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><g transform="translate(${left} ${foot - 132 * scale}) scale(${scale})" fill="#fff" color="#fff">${shapes}</g></svg>`
    const { data } = await pixelsOf(await sharp(Buffer.from(svg)).png().toBuffer())
    const piece = Float32Array.from({ length: count }, (_, i) => data[i * 4 + 3]! / 255)
    const near = blur(piece, width, height, Math.max(1, Math.round(width / 160)))
    const dye = rgbOf(thread)
    for (let i = 0; i < count; i++) {
      const on = piece[i]!
      shade[i]! *= 1 - 0.3 * near[i]! * (1 - on)
      shade[i]! *= 1 + 0.16 * Math.max(0, on - near[i]!) * on
      for (const channel of [0, 1, 2]) color[channel]![i] = color[channel]![i]! * (1 - on) + dye[channel]! * on
    }
  }
  return { color, shade }
}

/** The whole egg, sewn round its edge with gold thread as every creature is. */
export async function dyeEgg(plain: Buffer, egg: Egg): Promise<Buffer> {
  const raw = await pixelsOf(plain)
  const { data, width, height } = raw
  const solid = Uint8Array.from({ length: width * height }, (_, i) => (data[i * 4 + 3]! > 128 ? 1 : 0))
  const { light } = feltOf(raw, solid, width * 0.3)
  const { color, shade } = await sewnColors(egg, width, height, 0, width, height)
  const out = Buffer.from(data)
  for (let i = 0; i < width * height; i++) for (const channel of [0, 1, 2]) out[i * 4 + channel] = Math.min(255, color[channel]![i]! * light[i]! * shade[i]!)

  const middle = { x: width / 2, y: height * 0.53 }
  const edge = Array.from({ length: 180 }, (_, i) => {
    const angle = (i * Math.PI) / 90
    let reach = 0
    const on = (r: number) => solid[Math.floor(middle.y + r * Math.sin(angle)) * width + Math.floor(middle.x + r * Math.cos(angle))]
    while (reach < width && on(reach)) reach++
    const at = reach - width * 0.047
    return `${(middle.x + at * Math.cos(angle)).toFixed(1)} ${(middle.y + at * Math.sin(angle)).toFixed(1)}`
  })
  const thread = isYellow(egg.felt) ? CREAM_THREAD : GOLD_THREAD
  const stitches = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><path d="M${edge.join('L')}Z" fill="none" stroke="${thread}" stroke-width="${width * 0.013}" stroke-linecap="round" stroke-dasharray="${width * 0.034} ${width * 0.027}"/></svg>`
  return sharp(out, { raw: { width, height, channels: 4 } })
    .composite([{ input: Buffer.from(stitches) }])
    .png()
    .toBuffer()
}

function rimAt(rim: NonNullable<Egg['rim']>, x: number): number {
  const after = rim.findIndex(([at]) => at >= x)
  if (after === 0) return rim[0]![1]
  if (after === -1) return rim.at(-1)![1]
  const [[x0, y0], [x1, y1]] = [rim[after - 1]!, rim[after]!]
  return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0)
}

/** How many rows down the shell's broken edge is, in each column. Outside the shell it is the picture's height. */
export function brokenEdge(raw: Raw, rim?: Egg['rim'], measured = false): Int32Array {
  const { data, width, height } = raw
  const count = width * height
  const strange = new Float32Array(count) // how unlike the shell a place is
  const seen = new Float32Array(count)
  const spots = grow(spotsOf(raw, width * SHELL_SPOT), width, height, 1)
  const bottom = Math.round(height * 0.8)
  const tone = [0, 1, 2].map((channel) => {
    const values: number[] = []
    for (let y = bottom; y < height * 0.92; y++) for (let x = Math.round(width * 0.25); x < width * 0.75; x++) if (data[(y * width + x) * 4 + 1]! > 165) values.push(data[(y * width + x) * 4 + channel]!)
    return values.sort((a, b) => a - b)[values.length >> 1] ?? 220
  })
  for (let i = 0; i < count; i++) {
    const [red, green, blue, alpha] = [data[i * 4]!, data[i * 4 + 1]!, data[i * 4 + 2]!, data[i * 4 + 3]!]
    seen[i] = alpha > 128 ? 1 : 0
    const off = Math.hypot(red - tone[0]!, green - tone[1]!, blue - tone[2]!)
    // Gold thread belongs to the shell, and to most animals.
    const gold = red > 190 && green > 120 && blue < 130 && red - green > 20
    strange[i] = !seen[i] ? 1 : spots[i] ? 0 : gold ? 0.35 : Math.min(1, Math.max(0, (off - 28) / 50))
  }
  const shellLight = lightness(Uint8Array.from(tone), 0)
  const smooth = blur(Float32Array.from({ length: count }, (_, i) => (!seen[i] ? 60 : spots[i] ? shellLight : lightness(data, i * 4))), width, height, 1)
  // The best line from side to side: shell below it, not much shell above it, and a dark seam on it.
  const top = Math.round(height * 0.3)
  const low = Math.round(height * 0.86)
  const rows = low - top
  const cost: Float32Array[] = []
  const from: Int16Array[] = []
  const STEEP = 4
  /** How far the edge may be from where `rim` says, as a share of the picture's height. */
  const NEAR = measured ? 0.004 : 0.022
  for (let x = 0; x < width; x++) {
    const own = new Float32Array(rows)
    let under = 0
    const about = rim && rimAt(rim, (x / width) * 100) / 100
    for (let y = height - 1; y >= top; y--) {
      const i = y * width + x
      under += seen[i] ? strange[i]! - 0.12 : 0
      if (y >= low) continue
      const drop = y > 5 && y < height - 5 ? Math.max(0, smooth[(y + 3) * width + x]! - Math.min(smooth[(y - 2) * width + x]!, smooth[(y - 4) * width + x]!)) : 0
      own[y - top] = under - Math.min(70, drop) * 0.22
      if (about !== undefined && Math.abs(y / height - about) > NEAR) own[y - top]! += 1000
    }
    const best = new Float32Array(rows)
    const back = new Int16Array(rows)
    for (let r = 0; r < rows; r++) {
      let least = Infinity
      for (let s = -STEEP; s <= STEEP; s++) {
        const before = x === 0 ? 0 : (cost[x - 1]![r + s] ?? Infinity)
        if (before + Math.abs(s) * 0.15 < least) {
          least = before + Math.abs(s) * 0.15
          back[r] = r + s
        }
      }
      best[r] = least + own[r]!
    }
    cost.push(best)
    from.push(back)
  }
  const edge = new Int32Array(width)
  let r = cost[width - 1]!.indexOf(Math.min(...cost[width - 1]!))
  for (let x = width - 1; x >= 0; x--) {
    edge[x] = r + top
    r = from[x]![r]!
  }
  return edge
}

/** Dyes the front of the shell that a creature hatches from. The creature, and the inside of the shell behind it, stay as they are. */
export async function dyeShell(hatching: Buffer, egg: Egg): Promise<Buffer> {
  const raw = await pixelsOf(hatching)
  const { data, width, height } = raw
  const edge = brokenEdge(raw, egg.rim, egg.measured)
  const shell = Uint8Array.from({ length: width * height }, (_, i) => (data[i * 4 + 3]! > 0 && Math.floor(i / width) >= edge[i % width]! ? 1 : 0))
  const across = shell.reduce((most, on, i) => (on ? { left: Math.min(most.left, i % width), right: Math.max(most.right, i % width) } : most), { left: width, right: 0 })
  const { light, thread } = feltOf(raw, shell, width * SHELL_SPOT)
  const { color, shade } = await sewnColors(egg, width, height, across.left, across.right - across.left + 1, height)
  const keepsThread = !isYellow(egg.felt)
  const out = Buffer.from(data)
  for (let i = 0; i < width * height; i++) {
    if (!shell[i]) continue
    const gold = keepsThread ? thread[i]! : 0
    for (const channel of [0, 1, 2]) out[i * 4 + channel] = Math.min(255, color[channel]![i]! * light[i]! * shade[i]! * (1 - gold) + data[i * 4 + channel]! * gold)
  }
  return sharp(out, { raw: { width, height, channels: 4 } }).png().toBuffer()
}
