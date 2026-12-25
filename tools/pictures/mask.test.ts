import { expect, test } from 'vitest'
import { backgroundOf, betweenRows, cardsOf, columnsOf, softEdge, thingOnWater } from './mask'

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

test('finds each thing in two rows', () => {
  const all = things(sheet({ x: 20, y: 5, w: 60, h: 25, shade: 90 }, { x: 10, y: 45, w: 40, h: 30, shade: 60 }, { x: 60, y: 50, w: 40, h: 25, shade: 60 }))
  const middle = betweenRows(all)
  expect(middle).toBe(37)
  expect(columnsOf(all, 0, middle)).toEqual([{ left: 20, top: 5, width: 60, height: 25 }])
  expect(columnsOf(all, middle).map(({ left }) => left)).toEqual([10, 60])
})

test('cuts a grid into square cards, where its gaps really are', () => {
  const grid = sheet(
    { x: 0, y: 0, w: 98, h: 36, shade: 90 }, { x: 106, y: 0, w: 94, h: 36, shade: 60 },
    { x: 0, y: 42, w: 98, h: 38, shade: 60 }, { x: 106, y: 42, w: 94, h: 38, shade: 90 },
  )
  const cards = cardsOf(grid, WIDTH, HEIGHT, 2, 2)!
  expect(cards.map(({ width, height }) => [width, height])).toEqual([[28, 28], [28, 28], [30, 30], [30, 30]])
  expect(cards[1]!.left).toBeGreaterThan(106)
  expect(cards[2]!.top).toBe(46)
})

test('a grid without a gap is not cut', () => {
  expect(cardsOf(sheet({ x: 0, y: 0, w: WIDTH, h: HEIGHT, shade: 90 }), WIDTH, HEIGHT, 2, 2)).toBeUndefined()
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

test('lifts one thing off the water, without the rim or the water', () => {
  const size = 60
  const rgba = new Uint8Array(size * size * 4)
  const paint = (from: number, to: number, color: readonly number[]) => {
    for (let y = from; y < to; y++) for (let x = from; x < to; x++) rgba.set([...color, 255], (y * size + x) * 4)
  }
  paint(4, 56, [120, 120, 120])
  paint(10, 50, [80, 150, 200])
  paint(20, 40, [90, 130, 30])
  // A bit of blue that the leaf closes in is part of it.
  paint(29, 31, [80, 150, 200])
  const on = thingOnWater(rgba, size, size)
  const inside = (x: number, y: number) => x >= 20 && x < 40 && y >= 20 && y < 40
  expect([...on].every((value, i) => value === (inside(i % size, Math.floor(i / size)) ? 1 : 0))).toBe(true)
})
