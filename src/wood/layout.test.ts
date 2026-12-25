import { describe, expect, test } from 'vitest'
import { patterns } from '../content'
import { ARCH, archFinger, archIn, HEIGHT, insideClearing, isCrowded, lanternSize, MIX, mixSize, MOST_NESTS, needsFullWood, seatsFromAbove, spotsOf, standsBy, treesBeside, treeWidth, WAY_OUT_REACHES, wholeWood } from './layout'

const SPOTS = spotsOf(false)

const screens = { 'iPad landscape': [1180, 820], 'iPad portrait': [820, 1180], 'older iPad portrait': [768, 1024], phone: [390, 844], 'phone on its side': [844, 390], computer: [1920, 1080], 'iPad mini 4 landscape': [1024, 768], 'iPad Pro landscape': [1366, 1024], 'iPad beside another app': [694, 768], 'square window': [810, 800], 'nearly square window': [900, 800] } as const

describe.each(Object.entries(screens))('on %s', (_name, [across, down]) => {
  const width = (HEIGHT * across) / down
  const pixels = down / HEIGHT
  const top = WAY_OUT_REACHES / pixels

  describe.each([['the first wood', false], ['the full wood', true]] as const)('%s', (_wood, full) => {
    const wood = wholeWood(width, spotsOf(full), full)
    const clearings = [...wood.spots].filter(([spot]) => spot !== 'mix')

    test('every clearing is fully on screen and big enough for a finger', () => {
      for (const [, { x, y }] of clearings) {
        expect(x - wood.radius).toBeGreaterThanOrEqual(0)
        expect(x + wood.radius).toBeLessThanOrEqual(width)
        expect(y + wood.radius * 0.62).toBeLessThanOrEqual(HEIGHT)
      }
      expect(wood.radius * 2 * 0.62 * pixels).toBeGreaterThanOrEqual(64)
    })

    test('no clearing is under the buttons at the top', () => {
      // They reach 80 pixels down, and the child's name can be half the screen wide.
      for (const [spot, { x, y }] of wood.spots) if (spot !== 'treehouse') expect((y - wood.radius * 0.53) * pixels, `${spot} at ${x}`).toBeGreaterThanOrEqual(80)
    })

    test('no tree hides a nest, however many a clearing holds', () => {
      const hidden: string[] = []
      for (const [spot, at] of clearings) {
        if (spot === 'treehouse') continue
        const counts = Array.from({ length: full ? MOST_NESTS : 4 }, (_, i) => i + 1)
        for (const seat of counts.flatMap(seatsFromAbove)) {
          // A nest and the tallest creature in it, as `pictures.tsx` draws them.
          const scale = wood.radius / 190
          const x = at.x + seat.x * scale
          const [top, bottom] = [-191, 74].map((edge) => at.y + (seat.y + edge * seat.size) * scale) as [number, number]
          for (const tree of wood.trees) {
            // What stands lower on the screen is drawn over what is behind it.
            if (tree.y <= at.y) continue
            const beside = Math.abs(tree.x - x) >= 88 * seat.size * scale + (treeWidth(tree.near) / 2) * tree.size
            if (!beside && tree.y > top && tree.y - 270 * tree.size < bottom) hidden.push(`${spot} by the tree at ${Math.round(tree.x)},${Math.round(tree.y)}`)
          }
        }
      }
      expect([...new Set(hidden)]).toEqual([])
    })

    test('it is still a wood', () => {
      expect(wood.trees.length).toBeGreaterThanOrEqual(15)
    })

    test('clearings do not overlap', () => {
      const at = clearings.filter(([spot]) => spot !== 'treehouse').map(([, point]) => point)
      at.forEach((a, i) =>
        at.slice(i + 1).forEach((b) => {
          const apart = Math.hypot((a.x - b.x) / (2 * wood.radius), (a.y - b.y) / (2 * 0.62 * wood.radius))
          expect(apart).toBeGreaterThan(1)
        }),
      )
    })

    test('the tiles of the mix are on screen, big enough for a finger, and stand on nothing', () => {
      const mix = wood.spots.get('mix')!
      const size = mixSize(wood.radius, width < 800)
      const [w, h] = [MIX.width * size, MIX.height * size]
      expect(Math.min(w, h) * pixels).toBeGreaterThanOrEqual(44)
      expect(mix.x - w / 2).toBeGreaterThanOrEqual(0)
      expect(mix.x + w / 2).toBeLessThanOrEqual(width)
      // Only the room for a finger may reach past the edge, and not by more than a hair. The tiles end above it.
      expect(mix.y + h / 2).toBeLessThanOrEqual(HEIGHT + 10)
      for (const [spot, { x, y }] of clearings) {
        // The nearest point of the tiles, from the middle of the clearing's oval.
        const across = Math.max(0, Math.abs(x - mix.x) - w / 2) / wood.radius
        const down = Math.max(0, Math.abs(y - mix.y) - h / 2) / (0.53 * wood.radius)
        expect(Math.hypot(across, down), spot).toBeGreaterThan(1)
      }
    })

    test('the lantern is on screen, stands off the tiles of the mix, and covers the middle of no nest', () => {
      const tall = width < 800
      const size = lanternSize(wood.radius, tall)
      const mix = wood.spots.get('mix')!
      const tiles = { width: MIX.width * mixSize(wood.radius, tall), height: MIX.height * mixSize(wood.radius, tall) }
      const nests = clearings.flatMap(([, at]) =>
        // The first wood is left behind before a clearing is crowded.
        seatsFromAbove(full ? MOST_NESTS : 4).map((seat) => ({ x: at.x + (seat.x * wood.radius) / 190, y: at.y + (seat.y * wood.radius) / 190 })),
      )
      for (const [spot] of clearings) {
        const at = standsBy(spot, wood, tall)!
        // Written out, and not taken from `lanternRoom`, so that a mistake there shows.
        const [w, h] = [84 * size, 133 * size]
        const [x, y] = [at.x, at.y - 20 * size - h / 2]
        expect(x - w / 2, spot).toBeGreaterThanOrEqual(0)
        expect(x + w / 2, spot).toBeLessThanOrEqual(width)
        expect(y + h / 2, spot).toBeLessThanOrEqual(HEIGHT)
        const besideTiles = Math.abs(mix.x - x) >= (tiles.width + w) / 2 || Math.abs(mix.y - y) >= (tiles.height + h) / 2
        expect(besideTiles, `by ${spot}, on the mix`).toBe(true)
        if (spot === 'treehouse') continue
        for (const [other, mat] of clearings)
          if (other !== spot && other !== 'treehouse')
            expect(Math.abs(mat.x - x) < wood.radius * 0.7 + w / 2 && Math.abs(mat.y - y) < wood.radius * 0.35 + h / 2, `by ${spot}, on ${other}`).toBe(false)
        for (const nest of nests) expect(Math.abs(nest.x - x) < w * 0.4 && Math.abs(nest.y - y) < h / 2, `by ${spot}, on a nest`).toBe(false)
      }
    })

    // The arch came when the wood already had room for all eight.
    if (full) test.each([[true], [false]])('the arch stands on nothing and is big enough for a finger, with the tiles of the mix there: %s', (hasMix) => {
      const wood = wholeWood(width, spotsOf(full).filter((spot) => hasMix || spot !== 'mix'), full)
      const arch = archIn(wood)
      const [w, h] = [ARCH.width * arch.size, ARCH.height * arch.size]
      const [left, top] = [arch.x - w / 2, arch.y - ARCH.top * arch.size]
      expect(Math.min(w, h) * pixels).toBeGreaterThanOrEqual(44)
      expect(left).toBeGreaterThanOrEqual(0)
      expect(left + w).toBeLessThanOrEqual(width)
      expect(top + h).toBeLessThanOrEqual(HEIGHT)
      for (const [spot, { x, y }] of wood.spots) {
        if (spot === 'mix') {
          const size = mixSize(wood.radius, width < 800)
          const beside = Math.abs(x - arch.x) >= (MIX.width * size + w) / 2 - 1
          expect(beside || y - (MIX.height * size) / 2 >= top + h, 'mix').toBe(true)
          continue
        }
        // The nearest point of the arch, from the middle of the clearing's oval.
        const across = Math.max(0, left - x, x - left - w) / wood.radius
        const down = Math.max(0, top - y, y - top - h) / (0.53 * wood.radius)
        expect(Math.hypot(across, down), spot).toBeGreaterThan(1)
      }
      for (const spot of wood.spots.keys()) {
        const size = lanternSize(wood.radius, width < 800)
        const at = standsBy(spot, wood, width < 800, arch)!
        const [across, up] = [84 * size, 133 * size]
        const [x, y] = [at.x, at.y - 20 * size - up / 2]
        expect(x - across / 2, `the lantern by ${spot}`).toBeGreaterThanOrEqual(-1e-6)
        expect(x + across / 2, `the lantern by ${spot}`).toBeLessThanOrEqual(width + 1e-6)
        const overlaps = Math.abs(x - arch.x) < (across + w) / 2 && y - up / 2 < top + h && y + up / 2 > top
        expect(overlaps, `the lantern by ${spot}, on the arch`).toBe(false)
      }
      for (const tree of treesBeside(wood.trees, arch)) {
        // What stands lower on the screen is drawn over what is behind it.
        const overlaps = Math.abs(tree.x - arch.x) < w / 2 + (treeWidth(tree.near) / 2) * tree.size && tree.y > arch.y + ARCH.foot * arch.size && tree.y - 250 * tree.size < top + h
        expect(overlaps, `the tree at ${Math.round(tree.x)},${Math.round(tree.y)}`).toBe(false)
      }
    })

    // The first wood was looked at by hand: on an iPad held upright, one clearing's empty corner reaches the box around the oak.
    if (full) test('nothing stands on the treehouse', () => {
      const house = wood.spots.get('treehouse')!
      const size = (wood.radius / 185) * (width < 800 ? 0.62 : 0.8)
      for (const [spot, { x, y }] of wood.spots) {
        if (spot === 'treehouse') continue
        const beside = Math.abs(x - house.x) >= wood.radius + 150 * size
        const above = y + wood.radius * 0.55 <= house.y - 300 * size
        const below = y - wood.radius * 0.55 >= house.y + 70 * size
        expect(beside || above || below, spot).toBe(true)
      }
    })
  })

  test.each(Array.from({ length: MOST_NESTS }, (_, i) => i + 1))('%i nests and the pond are apart and big enough for a finger', (count) => {
    const { nests, pond, size } = insideClearing(width, count, top)
    expect(nests).toHaveLength(count)
    const boxes = [
      // From the ears of the tallest creature, the grown mule, to the foot of the tile.
      ...nests.map(({ x, y }) => ({ x, y: y - 33 * size, w: 200 * size, h: 316 * size })),
      { x: pond.x, y: pond.y, w: 300 * size, h: 116 * size },
    ]
    if (isCrowded(count)) for (const box of boxes) expect(box.y - box.h / 2).toBeGreaterThanOrEqual(top - 1e-6)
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

test.each([[320, 568], [375, 667], [568, 320], [667, 375]])('a finger can tap the arch on a small phone, %i by %i, and still every nest and the mix', (across, down) => {
  const [width, pixels] = [(HEIGHT * across) / down, down / HEIGHT]
  const wood = wholeWood(width, spotsOf(true), true)
  const arch = archIn(wood)
  const finger = archFinger(arch, pixels)
  expect(Math.min(finger.width, finger.height) * arch.size * pixels).toBeGreaterThanOrEqual(44 - 1e-6)
  const [left, top] = [arch.x + finger.x * arch.size, arch.y + finger.y * arch.size]
  const [right, bottom] = [left + finger.width * arch.size, top + finger.height * arch.size]
  expect(left).toBeGreaterThanOrEqual(0)
  expect(bottom).toBeLessThanOrEqual(HEIGHT)
  const mix = wood.spots.get('mix')!
  const size = mixSize(wood.radius, width < 800)
  expect(right <= mix.x - (MIX.width / 2) * size + 1 || bottom <= mix.y - (MIX.height / 2) * size, 'beside or above the mix').toBe(true)
  for (const [spot, at] of wood.spots) {
    if (spot === 'mix' || spot === 'treehouse') continue
    for (const seat of seatsFromAbove(MOST_NESTS)) {
      const [x, y] = [at.x + (seat.x * wood.radius) / 190, at.y + (seat.y * wood.radius) / 190]
      expect(x > left && x < right && y > top && y < bottom, `a nest of ${spot}`).toBe(false)
    }
  }
})

test('the wood is full only once a clearing opens that the first wood has no place for', () => {
  expect(needsFullWood(['short-vowels', 'gliding-vowels'])).toBe(false)
  expect(needsFullWood(['short-vowels', 'long-vowels'])).toBe(true)
})

test('nests seen from above stay on their clearing', () => {
  for (let count = 1; count <= MOST_NESTS; count++) {
    const seats = seatsFromAbove(count)
    expect(seats).toHaveLength(count)
    // A nest is 176 wide, and its foot is 74 below its place. The clearing is an oval, 203 by 101.
    for (const { x, y, size } of seats) expect(Math.hypot(x / 203, Math.max(0, y + 40 * size) / 101), `${count} nests`).toBeLessThan(1)
  }
})

test('no clearing holds more patterns than there is room for', () => {
  const inside = new Map<string, number>()
  for (const { clearing } of patterns) {
    inside.set(clearing, (inside.get(clearing) ?? 0) + 1)
  }
  expect(Math.max(...inside.values())).toBeLessThanOrEqual(MOST_NESTS)
})

test('the trees stand in the same places every time', () => {
  expect(wholeWood(1439, SPOTS).trees).toEqual(wholeWood(1439, SPOTS).trees)
})

test('a spot with nothing in it is left out, and trees grow there', () => {
  const some = wholeWood(1439, ['short-vowels'])
  expect([...some.spots.keys()]).toEqual(['short-vowels'])
  expect(some.trees.length).toBeGreaterThan(wholeWood(1439, SPOTS).trees.length)
})
