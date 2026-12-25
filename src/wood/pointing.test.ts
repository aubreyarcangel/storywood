import { describe, expect, test } from 'vitest'
import { patterns } from '../content'
import { letterNests } from '../content/garden'
import { CLEARINGS, type ClearingId } from '../content/types'
import { ARCH, archIn, HEIGHT, insideClearing, MIX, mixSize, seatsFromAbove, spotsOf, WAY_OUT_REACHES, wholeWood } from './layout'
import { creatureTop } from './pictures'
import { buttonsEnd, pointAtArch, pointAtClearing, pointAtMix, pointAtNest, pointAtPond, pointAtTreehouse, pointAtWayOut, pointAtWayToWood, type Pointer, pointerRoom } from './pointing'

const screens = { 'iPad landscape': [1180, 820], 'iPad portrait': [820, 1180], 'older iPad portrait': [768, 1024], phone: [390, 844], 'phone with its bars': [390, 664], 'small phone': [320, 568], 'phone on its side': [844, 390], computer: [1920, 1080], 'iPad beside another app': [694, 768] } as const
const stages = ['egg', 'baby', 'growing', 'grown'] as const
const inClearing = (clearing: ClearingId) => patterns.filter((pattern) => pattern.clearing === clearing)

describe.each(Object.entries(screens))('on %s, the arrow', (_name, [across, down]) => {
  const width = (HEIGHT * across) / down
  const pixels = down / HEIGHT
  const tall = width < 800
  const wood = wholeWood(width, spotsOf(true), true)
  const arch = archIn(wood)

  /** All of it is on the screen, and it is big enough to notice: the lantern was 33 pixels wide on a phone. */
  function expectSeen(pointer: Pointer, name: string, least = 20) {
    const { left, right, top, bottom } = pointerRoom(pointer)
    expect(left, name).toBeGreaterThanOrEqual(-1e-6)
    expect(right, name).toBeLessThanOrEqual(width + 1e-6)
    expect(top, name).toBeGreaterThanOrEqual(-1e-6)
    expect(bottom, name).toBeLessThanOrEqual(HEIGHT + 1e-6)
    expect(112 * pointer.size * pixels, name).toBeGreaterThanOrEqual(least)
  }

  test.each(stages)('points at every clearing, and hides no nest next door, with every creature at: %s', (stage) => {
    for (const clearing of CLEARINGS) {
      const inside = inClearing(clearing)
      const seats = seatsFromAbove(inside.length)
      const nests = inside.map(({ id }, i) => ({ x: seats[i]!.x, top: seats[i]!.y - creatureTop(id, stage) * seats[i]!.size }))
      for (const [i, { id }] of inside.entries()) {
        const pointer = pointAtClearing(clearing, nests[i]!.x, nests, wood, buttonsEnd(down))
        expectSeen(pointer, id)
        const room = pointerRoom(pointer)
        expect(room.top, `${id}, under the buttons`).toBeGreaterThanOrEqual(pointer.turn === 0 ? buttonsEnd(down) - 1e-6 : 0)
        // Its tip is at its own clearing.
        const at = wood.spots.get(clearing)!
        expect(Math.hypot((pointer.x - at.x) / wood.radius, (pointer.y - at.y) / wood.radius), id).toBeLessThan(1.2)
        for (const [other, spot] of wood.spots) {
          if (other === clearing || other === 'treehouse' || other === 'mix') continue
          for (const seat of seatsFromAbove(inClearing(other).length)) {
            const [x, y] = [spot.x + (seat.x * wood.radius) / 190, spot.y + (seat.y * wood.radius) / 190]
            expect(x > room.left && x < room.right && y > room.top && y < room.bottom, `${id}, on a nest of ${other}`).toBe(false)
          }
        }
      }
    }
  })

  test('points at the treehouse, the arch and the mix, and off the clearings and the arch', () => {
    expectSeen(pointAtTreehouse(wood), 'treehouse')
    expectSeen(pointAtArch(arch, tall), 'arch')
    const mix = pointAtMix(wood)
    expectSeen(mix, 'mix')
    const at = wood.spots.get('mix')!
    expect(Math.abs(mix.y - at.y)).toBeLessThanOrEqual((MIX.height / 2) * mixSize(wood.radius, tall))
    const room = pointerRoom(mix)
    const overArch = room.left < arch.x + (ARCH.width / 2) * arch.size && room.right > arch.x - (ARCH.width / 2) * arch.size && room.bottom > arch.y - ARCH.top * arch.size && room.top < arch.y + ARCH.foot * arch.size
    expect(overArch, 'the mix, on the arch').toBe(false)
  })

  const top = WAY_OUT_REACHES / pixels
  const places = [...CLEARINGS.map((clearing) => [clearing, inClearing(clearing)] as const), ['letter-garden', letterNests] as const]
  test.each(places)('points at every nest in %s, at any age, off the signs above, the buttons and the face', (_place, inside) => {
    const { size, nests } = insideClearing(width, inside.length, top)
    for (const [i, { id }] of inside.entries())
      for (const stage of stages) {
        const name = `${id}, ${stage}`
        const height = creatureTop(id, stage)
        const pointer = pointAtNest(nests, i, size, height, top)
        expectSeen(pointer, name)
        const nest = nests[i]!
        const room = pointerRoom(pointer)
        // Ears, horns and long necks may be behind it.
        if (pointer.turn === 0) expect((nest.y - pointer.y) / size, name).toBeGreaterThanOrEqual(height - 35)
        nests.forEach((other, j) => {
          if (j === i) return
          expect(room.left < other.x + 60 * size && room.right > other.x - 60 * size && room.top < other.y + 123 * size && room.bottom > other.y - 60 * size, `${name}, on ${inside[j]!.id}`).toBe(false)
        })
        // The way out is on the left, and in the garden the child's name is on the right.
        if (nest.x === Math.min(...nests.map(({ x }) => x))) expect(room.top, `${name}, on the way out`).toBeGreaterThanOrEqual(top - 1e-6)
      }
  })

  test('points at the pond, the way out and the way to the wood', () => {
    for (const { length } of CLEARINGS.map(inClearing)) {
      const { size, pond } = insideClearing(width, length, top)
      expectSeen(pointAtPond(pond, size), 'pond')
    }
    const { size, pond } = insideClearing(width, letterNests.length, top)
    expectSeen(pointAtWayToWood({ ...pond, size: size * 0.8 }), 'way to the wood')
    const out = pointAtWayOut(1 / pixels)
    expectSeen(out, 'way out')
    expect(pointerRoom(out).left * pixels).toBeGreaterThanOrEqual(88)
    expect(pointerRoom(out).bottom).toBeLessThanOrEqual(top)
  })
})
