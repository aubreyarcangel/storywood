import { expect, test } from 'vitest'
import { backgroundOf, columnsOf, softEdge } from './mask'

const WIDTH = 200
const HEIGHT = 80

/** A slightly off-white sheet with squares painted on it. */
function sheet(...squares: { x: number; y: number; w: number; h: number; shade: number }[]): Uint8Array {
  const rgba = new Uint8Array(WIDTH * HEIGHT * 4).fill(254)
  for (const { x, y, w, h, shade } of squares)
    for (let row = y; row < y + h; row++) for (let at = x; at < x + w; at++) rgba.fill(shade, (row * WIDTH + at) * 4, (row * WIDTH + at) * 4 + 3)
  return rgba
}
const things = (rgba: Uint8Array) => ({ width: WIDTH, height: HEIGHT, on: backgroundOf(rgba, WIDTH, HEIGHT).map((on) => 1 - on) })

test('finds each thing, from left to right', () => {
  const found = columnsOf(things(sheet({ x: 120, y: 10, w: 50, h: 60, shade: 90 }, { x: 10, y: 20, w: 40, h: 30, shade: 60 })))
  expect(found).toEqual([
    { left: 10, top: 20, width: 40, height: 30 },
    { left: 120, top: 10, width: 50, height: 60 },
  ])
})

test('a speck is not a thing', () => {
  expect(columnsOf(things(sheet({ x: 10, y: 20, w: 40, h: 30, shade: 60 }, { x: 100, y: 5, w: 5, h: 5, shade: 90 })))).toHaveLength(1)
})

test('a big white gap inside a thing is cut out, and a small glint is kept', () => {
  const { on } = things(sheet({ x: 10, y: 10, w: 60, h: 60, shade: 90 }, { x: 20, y: 20, w: 20, h: 20, shade: 254 }, { x: 55, y: 55, w: 4, h: 4, shade: 255 }))
  expect(on[30 * WIDTH + 30]).toBe(0)
  expect(on[56 * WIDTH + 56]).toBe(1)
})

test('cream inside a thing is kept', () => {
  const { on } = things(sheet({ x: 10, y: 10, w: 60, h: 60, shade: 90 }, { x: 20, y: 20, w: 30, h: 30, shade: 240 }))
  expect(on[30 * WIDTH + 30]).toBe(1)
})

test('the edge fades, and nothing is left outside the thing', () => {
  const alpha = softEdge(things(sheet({ x: 10, y: 20, w: 40, h: 30, shade: 60 })))
  const row = Array.from(alpha.slice(35 * WIDTH + 8, 35 * WIDTH + 15))
  expect(row[0]).toBe(0)
  expect(row[1]).toBe(0)
  expect(row.at(-1)).toBe(255)
  expect(row).toEqual([...row].sort((a, b) => a - b))
})
