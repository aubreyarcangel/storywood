export type Box = Pick<DOMRect, 'left' | 'top' | 'right' | 'bottom'>

export interface Point {
  x: number
  y: number
}

export interface Drop {
  /** Where the finger let go. */
  finger: Point
  /** Where the tile was let go, and where it lay before. */
  tile: Box
  home: Box
  board: Box
}

/** How near the board counts as on it, as a share of the board's height. Spell Book takes 0.9 above and below. */
const REACH = 0.9
/** The tray is under the board, and can be closer to it than the reach. So the tile must also have come this much of the way up, */
const OF_THE_WAY_UP = 0.6
/** and this share of its own height, because on a phone on its side the tray all but touches the board. */
const OF_ITS_HEIGHT = 0.4

/** The board takes a tile when the finger is on it, or when the tile touches it or comes close. One that has hardly left the tray goes back. */
export function landsOn({ finger, tile, home, board }: Drop): boolean {
  if (holds(board, finger)) return true
  const near = apart(tile, board) <= (board.bottom - board.top) * REACH
  const enough = Math.max((home.top - board.bottom) * OF_THE_WAY_UP, (home.bottom - home.top) * OF_ITS_HEIGHT)
  return near && home.top - tile.top >= enough
}

/** A letter comes off once the finger or most of the letter is off the board. */
export function comesOffBoard({ finger, tile, board }: Drop): boolean {
  return !holds(board, finger) || !holds(board, { x: (tile.left + tile.right) / 2, y: (tile.top + tile.bottom) / 2 })
}

const holds = (box: Box, { x, y }: Point) => x >= box.left && x <= box.right && y >= box.top && y <= box.bottom

/** The gap between two boxes, or 0 when they touch. */
const apart = (a: Box, b: Box) => Math.hypot(Math.max(0, a.left - b.right, b.left - a.right), Math.max(0, a.top - b.bottom, b.top - a.bottom))
