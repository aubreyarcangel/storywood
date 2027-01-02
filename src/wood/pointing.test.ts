import { describe, expect, test } from 'vitest'
import { patterns } from '../content'
import { letterNests } from '../content/garden'
import { CLEARINGS, type ClearingId } from '../content/types'
import { ARCH, archIn, HEIGHT, insideClearing, MIX, mixSize, type Spot, seatsFromAbove, spotsOf, WAY_OUT_REACHES, wholeWood } from './layout'
import { creatureTop } from './pictures'
import { buttonsEnd, pointAtArch, pointAtClearing, pointAtMix, pointAtNest, pointAtPond, pointAtTreehouse, pointAtWayOut, pointAtWayToWood, type Pointer, pointerRoom } from './pointing'

const screens = { 'iPad landscape': [1180, 820], 'iPad portrait': [820, 1180], 'older iPad portrait': [768, 1024], phone: [390, 844], 'phone with its bars': [390, 664], 'small phone': [320, 568], 'phone on its side': [844, 390], computer: [1920, 1080], 'iPad beside another app': [694, 768], 'narrow beside another app': [375, 1180], 'narrow phone': [320, 820], 'older iPad with its bars': [768, 954] } as const
const stages = ['egg', 'baby', 'growing', 'grown'] as const
const inClearing = (clearing: ClearingId) => patterns.filter((pattern) => pattern.clearing === clearing)

describe.each(Object.entries(screens))('on %s, the arrow', (_name, [across, down]) => {
  const width = (HEIGHT * across) / down
  const pixels = down / HEIGHT
  const tall = width < 800
  const wood = wholeWood(width, spotsOf(true), true)
  const arch = archIn(wood)
  /** The arch has more room while there is no mix. */
  const noMix = wholeWood(width, spotsOf(true).filter((spot) => spot !== 'mix'), true)
  // In pixels, how wide it is at least. The lantern was 33 on a phone. The smallest screens, where nests are small too, have no room for more.
  const small = down < 700 || across < 350
  const least = { wood: small ? 24 : 43, inside: small ? 22 : 33 }

  /** All of it is on the screen, and it is big enough to notice. */
  function expectSeen(pointer: Pointer, name: string, floor = least.wood) {
    const { left, right, top, bottom } = pointerRoom(pointer)
    expect(left, name).toBeGreaterThanOrEqual(-1e-6)
    expect(right, name).toBeLessThanOrEqual(width + 1e-6)
    expect(top, name).toBeGreaterThanOrEqual(-1e-6)
    expect(bottom, name).toBeLessThanOrEqual(HEIGHT + 1e-6)
    expect(112 * pointer.size * pixels, name).toBeGreaterThanOrEqual(floor)
  }

  type Room = ReturnType<typeof pointerRoom>
  const touch = (a: Room, b: Room) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top
  const boxOfArch = ({ x, y, size }: typeof arch): Room => ({ left: x - (ARCH.width / 2) * size, right: x + (ARCH.width / 2) * size, top: y - ARCH.top * size, bottom: y + ARCH.foot * size })
  const mixAt = wood.spots.get('mix')!
  const tiles = mixSize(wood.radius, tall)
  const boxOfMix: Room = { left: mixAt.x - (MIX.width / 2) * tiles, right: mixAt.x + (MIX.width / 2) * tiles, top: mixAt.y - (MIX.height / 2) * tiles, bottom: mixAt.y + (MIX.height / 2) * tiles }

  /** Off the eggs and nests of every clearing but this one. A creature's ears may reach behind it. */
  function expectOffNests(room: Room, name: string, own?: Spot) {
    for (const [other, spot] of wood.spots) {
      if (other === own || other === 'treehouse' || other === 'mix') continue
      const scale = wood.radius / 190
      for (const seat of seatsFromAbove(inClearing(other).length)) {
        const [x, y] = [spot.x + seat.x * scale, spot.y + seat.y * scale]
        const nest = { left: x - 70 * seat.size * scale, right: x + 70 * seat.size * scale, top: y - 40 * seat.size * scale, bottom: y + 62 * seat.size * scale }
        expect(touch(room, nest), `${name}, on a nest of ${other}`).toBe(false)
      }
    }
  }

  test.each(stages)('points at every clearing, and hides no nest next door, with every creature at: %s', (stage) => {
    for (const clearing of CLEARINGS) {
      const inside = inClearing(clearing)
      const seats = seatsFromAbove(inside.length)
      const nests = inside.map(({ id }, i) => ({ x: seats[i]!.x, top: seats[i]!.y - creatureTop(id, stage) * seats[i]!.size }))
      for (const [i, { id }] of inside.entries()) {
        const pointer = pointAtClearing(clearing, nests[i]!.x, nests, wood, buttonsEnd(down), arch)
        expectSeen(pointer, id)
        const room = pointerRoom(pointer)
        expect(room.top, `${id}, under the buttons`).toBeGreaterThanOrEqual(pointer.turn === 0 ? buttonsEnd(down) - 1e-6 : 0)
        // Its tip is at its own clearing.
        const at = wood.spots.get(clearing)!
        expect(Math.hypot((pointer.x - at.x) / wood.radius, (pointer.y - at.y) / wood.radius), id).toBeLessThan(1.2)
        expectOffNests(room, id, clearing)
        expect(touch(room, boxOfMix), `${id}, on the mix`).toBe(false)
        expect(touch(room, boxOfArch(arch)), `${id}, on the arch`).toBe(false)
      }
    }
  })

  test('points at the treehouse, the mix and the arch, off every nest', () => {
    const treehouse = pointAtTreehouse(wood)
    expectSeen(treehouse, 'treehouse')
    expectOffNests(pointerRoom(treehouse), 'treehouse')
    const mix = pointAtMix(wood)
    expectSeen(mix, 'mix')
    expectOffNests(pointerRoom(mix), 'mix')
    // The middle tile shows under its tip.
    expect(mix.y).toBeGreaterThanOrEqual(boxOfMix.top - 1e-6)
    expect(mix.y).toBeLessThanOrEqual(mixAt.y - 30 * tiles)
    for (const [name, one] of [['with the mix', wood], ['without it', noMix]] as const) {
      const at = archIn(one)
      const pointer = pointAtArch(at, one, buttonsEnd(down))
      expectSeen(pointer, `arch ${name}`)
      // Down at its tip it is narrow, and beside a nest there on a phone.
      const room = pointerRoom(pointer)
      // The button with the child's name is over the arch on a wide screen, and hides what is under it.
      if (!tall) expect(Math.min(room.top, boxOfArch(at).top), `arch ${name}, under the buttons`).toBeGreaterThanOrEqual(buttonsEnd(down) - 1e-6)
      const besideTip = pointer.turn === 0 ? { ...room, bottom: room.bottom - 43 * pointer.size } : room
      // With the tiles there too, the narrowest screens have no room at all, and the side of its head lies over the rim of the last nest.
      const squeezed = one === wood && width < 400
      expectOffNests(squeezed ? { ...besideTip, left: besideTip.left + 24 } : besideTip, `arch ${name}`)
      // Its tip may reach over the flowers on top, and not over the sign.
      expect(touch({ ...room, bottom: room.bottom - 0.25 * ARCH.height * at.size }, boxOfArch(at)), `arch ${name}`).toBe(false)
      // The tiles have room for a finger around them.
      if (one === wood) expect(touch(room, { ...boxOfMix, left: boxOfMix.left + 4 }), 'the arch, on the mix').toBe(false)
    }
  })

  test('is seen in the first wood too, with up to four nests in a clearing', () => {
    const first = wholeWood(width, spotsOf(false))
    for (const clearing of spotsOf(false)) {
      if (clearing === 'treehouse' || clearing === 'mix') continue
      for (const x of [-135, -78, -46, 0, 62, 135]) expectSeen(pointAtClearing(clearing, x, [{ x, top: -120 }], first, buttonsEnd(down)), clearing)
    }
    expectSeen(pointAtTreehouse(first), 'treehouse')
    expectSeen(pointAtMix(first), 'mix')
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
        expectSeen(pointer, name, least.inside)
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
      expectSeen(pointAtPond(pond, size), 'pond', least.inside)
    }
    const { size, pond } = insideClearing(width, letterNests.length, top)
    expectSeen(pointAtWayToWood({ ...pond, size: size * 0.8 }), 'way to the wood', least.inside)
    const out = pointAtWayOut(1 / pixels)
    expectSeen(out, 'way out', least.inside)
    expect(pointerRoom(out).left * pixels).toBeGreaterThanOrEqual(88)
    expect(pointerRoom(out).bottom).toBeLessThanOrEqual(top)
  })
})
