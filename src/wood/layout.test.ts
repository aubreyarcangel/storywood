import { describe, expect, test } from 'vitest'
import { HEIGHT, insideClearing, SPOTS, wholeWood } from './layout'

const screens = { 'iPad landscape': [1180, 820], 'iPad portrait': [820, 1180], 'older iPad portrait': [768, 1024], phone: [390, 844], 'phone on its side': [844, 390], computer: [1920, 1080] } as const

describe.each(Object.entries(screens))('on %s', (_name, [across, down]) => {
  const width = (HEIGHT * across) / down
  const pixels = down / HEIGHT
  const wood = wholeWood(width, SPOTS)

  test('every clearing is fully on screen and big enough for a finger', () => {
    for (const { x, y } of wood.spots.values()) {
      expect(x - wood.radius).toBeGreaterThanOrEqual(0)
      expect(x + wood.radius).toBeLessThanOrEqual(width)
      expect(y + wood.radius * 0.62).toBeLessThanOrEqual(HEIGHT)
    }
    expect(wood.radius * 2 * 0.62 * pixels).toBeGreaterThanOrEqual(64)
  })

  test('clearings do not overlap', () => {
    const at = [...wood.spots.entries()].filter(([spot]) => spot !== 'treehouse').map(([, point]) => point)
    at.forEach((a, i) =>
      at.slice(i + 1).forEach((b) => {
        const apart = Math.hypot((a.x - b.x) / (2 * wood.radius), (a.y - b.y) / (2 * 0.62 * wood.radius))
        expect(apart).toBeGreaterThan(1)
      }),
    )
  })

  test.each([1, 2, 3, 4])('%i nests and the pond are apart and big enough for a finger', (count) => {
    const { nests, pond, size } = insideClearing(width, count)
    expect(nests).toHaveLength(count)
    const boxes = [
      // From the ears of the tallest creature, the grown mule, to the foot of the tile.
      ...nests.map(({ x, y }) => ({ x, y: y - 33 * size, w: 200 * size, h: 316 * size })),
      { x: pond.x, y: pond.y, w: 300 * size, h: 116 * size },
    ]
    for (const box of boxes) {
      expect(Math.min(box.w, box.h) * pixels).toBeGreaterThanOrEqual(44)
      expect(box.x - box.w / 2).toBeGreaterThanOrEqual(0)
      expect(box.x + box.w / 2).toBeLessThanOrEqual(width)
      expect(box.y + box.h / 2).toBeLessThanOrEqual(HEIGHT)
    }
    boxes.forEach((a, i) =>
      boxes.slice(i + 1).forEach((b) => {
        const overlap = Math.abs(a.x - b.x) < (a.w + b.w) / 2 && Math.abs(a.y - b.y) < (a.h + b.h) / 2
        expect(overlap).toBe(false)
      }),
    )
  })
})

test('the trees stand in the same places every time', () => {
  expect(wholeWood(1439, SPOTS).trees).toEqual(wholeWood(1439, SPOTS).trees)
})

test('a spot with nothing in it is left out, and trees grow there', () => {
  const some = wholeWood(1439, ['short-vowels'])
  expect([...some.spots.keys()]).toEqual(['short-vowels'])
  expect(some.trees.length).toBeGreaterThan(wholeWood(1439, SPOTS).trees.length)
})
