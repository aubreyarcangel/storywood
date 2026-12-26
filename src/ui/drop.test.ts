import { expect, it } from 'vitest'
import { comesOffBoard, landsOn, type Box } from './drop'

const box = (left: number, top: number, width: number, height: number): Box => ({ left, top, right: left + width, bottom: top + height })
const board = box(300, 200, 400, 120)
/** Under the board, 40 away from it. */
const home = box(450, 360, 100, 100)
const moved = (x: number, y: number) => box(home.left + x, home.top + y, 100, 100)
/** The finger holds the tile by its right edge, as a child often does. */
const letGo = (tile: Box) => ({ finger: { x: tile.right - 2, y: tile.bottom - 5 }, tile, home, board })

it('takes a tile that covers the end of the board, though the finger is past it', () => {
  const drop = letGo(moved(200, -140))
  expect(drop.finger.x).toBeGreaterThan(board.right)
  expect(landsOn(drop)).toBe(true)
})

it.each([
  ['below', moved(0, -40)],
  ['above', box(450, 0, 100, 100)],
  ['left', box(100, 210, 100, 100)],
  ['right', box(800, 210, 100, 100)],
])('takes a tile let go just %s the board', (_, tile) => {
  expect(landsOn(letGo(tile))).toBe(true)
})

it.each([
  ['hardly left its place', moved(0, -30)],
  ['went sideways', moved(200, 0)],
  ['went down', moved(0, 80)],
  ['went far past the board', box(900, 210, 100, 100)],
])('sends a tile back that %s', (_, tile) => {
  expect(landsOn(letGo(tile))).toBe(false)
})

it('takes a letter off once the finger or most of the letter is off the board', () => {
  const off = (x: number, y: number, finger: { x: number; y: number }) => comesOffBoard({ finger, tile: box(x, y, 80, 100), home: box(320, 210, 80, 100), board })
  expect(off(330, 220, { x: 380, y: 300 })).toBe(false)
  expect(off(330, 280, { x: 370, y: 310 })).toBe(true)
  expect(off(330, 240, { x: 370, y: 330 })).toBe(true)
})

it('sends back a tile that was only nudged where the tray all but touches the board', () => {
  const close = box(450, board.bottom + 8, 100, 100)
  const up = (y: number) => {
    const tile = box(450, close.top - y, 100, 100)
    return landsOn({ finger: { x: 500, y: tile.bottom - 5 }, tile, home: close, board })
  }
  expect(up(35)).toBe(false)
  expect(up(45)).toBe(true)
})
