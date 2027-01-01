/**
 * Where someone goes in each place, and on it. A place is drawn 100 wide. Points are shares of the picture's own width and
 * height, from its top left, read off the pictures in `../pieces/pictures/`. `who` is how tall someone stands there.
 */

/** Rising out of an opening, behind its near rim. The rim is the lower half of an oval, or a straight edge if `ry` is 0. */
interface Rim {
  how: 'rim'
  x: number
  y: number
  rx: number
  ry: number
  who: number
}
/** Seen through a doorway or a window, which is as large as they can be. In a window, only their upper part shows. */
interface Opening {
  how: 'door' | 'window'
  left: number
  top: number
  right: number
  bottom: number
}
/** Standing at a point. */
interface Stand {
  how: 'stand'
  x: number
  y: number
  who: number
}
/**
 * `piece` is the picture to use, when it is not the one with the place's own name. `until` is how much of the place's width
 * is shown, when the rest runs off the card so that whoever is in it can be larger. `twoRows` is the rim's `y` for eight of
 * something, when they need to be nearer the front.
 */
export type Way = (Rim | Opening | Stand) & { piece?: string; until?: number; twoRows?: number }

const rim = (x: number, y: number, rx: number, ry: number, who: number): Rim => ({ how: 'rim', x, y, rx, ry, who })
const door = (left: number, top: number, right: number, bottom: number): Opening => ({ how: 'door', left, top, right, bottom })
const window = (left: number, top: number, right: number, bottom: number): Opening => ({ how: 'window', left, top, right, bottom })
const stand = (x: number, y: number, who: number): Stand => ({ how: 'stand', x, y, who })

export const waysIn: Readonly<Record<string, Way>> = {
  airplane: rim(0.51, 0.26, 0.15, 0.13, 44),
  backpack: { ...rim(0.5, 0.31, 0.32, 0.09, 55), piece: 'backpack-open' },
  bag: rim(0.5, 0.16, 0.24, 0.09, 55),
  barn: door(0.24, 0.42, 0.77, 0.96),
  basket: rim(0.5, 0.2, 0.4, 0.13, 62),
  bath: rim(0.5, 0.3, 0.45, 0.12, 60),
  bathtub: { ...rim(0.5, 0.3, 0.45, 0.12, 60), piece: 'bath' },
  bed: rim(0.5, 0.44, 0.4, 0, 62),
  // Blue ones, for a red thing: red with green looks like Christmas. Every picture of the sentence uses the same one.
  'blue-bowl': rim(0.5, 0.26, 0.4, 0.2, 62),
  'blue-box': { ...rim(0.45, 0.67, 0.4, 0, 70), piece: 'blue-box-open' },
  'blue-pan': stand(0.42, 0.8, 58),
  boat: { ...rim(0.5, 0.3, 0.42, 0.13, 62), piece: 'red-boat' },
  bowl: { ...rim(0.5, 0.26, 0.4, 0.2, 62), piece: 'red-bowl' },
  box: rim(0.45, 0.67, 0.4, 0, 70),
  bunk: door(0.1, 0.35, 0.74, 0.68),
  // Its windows are small, so they lean out over the sill, and the back of it is off the card.
  bus: { ...rim(0.355, 0.52, 0.12, 0, 28), until: 0.66 },
  cabin: door(0.31, 0.44, 0.69, 0.91),
  cottage: door(0.335, 0.58, 0.67, 0.985),
  car: { ...window(0.25, 0.14, 0.76, 0.52), piece: 'red-car' },
  cart: { ...rim(0.65, 0.36, 0.3, 0, 50), piece: 'wagon' },
  cave: door(0.27, 0.31, 0.73, 0.87),
  chest: rim(0.5, 0.65, 0.4, 0, 62),
  cup: rim(0.38, 0.2, 0.33, 0.15, 62),
  dish: stand(0.5, 0.41, 50),
  field: rim(0.5, 0.36, 0.44, 0, 58),
  fort: door(0.35, 0.34, 0.65, 0.97),
  fridge: door(0.23, 0.25, 0.63, 0.85),
  glass: rim(0.5, 0.13, 0.42, 0.09, 66),
  grass: rim(0.5, 0.5, 0.3, 0.12, 66),
  hat: { ...rim(0.5, 0.32, 0.28, 0.21, 55), piece: 'hat-open' },
  hive: door(0.25, 0.43, 0.74, 0.89),
  hole: rim(0.5, 0.27, 0.22, 0.2, 50),
  house: door(0.31, 0.32, 0.69, 0.88),
  hut: door(0.25, 0.47, 0.76, 0.9),
  jar: rim(0.5, 0.15, 0.4, 0.1, 62),
  kitchen: stand(0.75, 0.9, 42),
  lake: rim(0.5, 0.52, 0.3, 0.06, 55),
  'light-nest': rim(0.5, 0.42, 0.31, 0.24, 62),
  lodge: door(0.29, 0.28, 0.72, 0.9),
  mud: rim(0.5, 0.52, 0.3, 0.06, 65),
  nest: rim(0.5, 0.42, 0.31, 0.24, 62),
  net: stand(0.5, 0.42, 80),
  pail: rim(0.5, 0.36, 0.34, 0.07, 66),
  pan: stand(0.42, 0.8, 58),
  plane: rim(0.52, 0.28, 0.13, 0.13, 48),
  pond: { ...rim(0.5, 0.56, 0.34, 0.08, 52), twoRows: 0.69 },
  pool: rim(0.5, 0.62, 0.36, 0.14, 50),
  pot: rim(0.5, 0.2, 0.33, 0.17, 60),
  puddle: rim(0.5, 0.56, 0.32, 0.08, 56),
  purse: { ...rim(0.5, 0.35, 0.36, 0.08, 55), piece: 'purse-open' },
  river: rim(0.55, 0.57, 0.26, 0.06, 46),
  robe: rim(0.5, 0.13, 0.16, 0.16, 72),
  sandbox: rim(0.5, 0.69, 0.41, 0, 58),
  school: door(0.35, 0.53, 0.65, 0.96),
  shed: { ...door(0.21, 0.42, 0.62, 0.93), piece: 'shed-open' },
  ship: rim(0.5, 0.7, 0.42, 0.04, 62),
  shop: rim(0.5, 0.74, 0.34, 0, 56),
  sink: rim(0.5, 0.45, 0.34, 0, 60),
  sky: stand(0.5, 0.72, 40),
  sleigh: rim(0.47, 0.36, 0.3, 0.13, 62),
  snow: rim(0.5, 0.42, 0.3, 0.12, 66),
  soil: { ...rim(0.5, 0.34, 0.34, 0.02, 46), piece: 'planter' },
  store: { ...rim(0.5, 0.74, 0.34, 0, 56), piece: 'shop' },
  stream: rim(0.5, 0.5, 0.3, 0.12, 48),
  tank: door(0.08, 0.22, 0.92, 0.84),
  tent: door(0.2, 0.36, 0.8, 0.9),
  tractor: rim(0.67, 0.36, 0.13, 0.03, 54),
  // Its window is small, so they lean out over the sill.
  train: rim(0.24, 0.55, 0.12, 0, 40),
  tree: door(0.27, 0.24, 0.77, 0.64),
  truck: rim(0.73, 0.33, 0.24, 0.02, 45),
  trunk: rim(0.5, 0.66, 0.4, 0, 62),
  tub: rim(0.5, 0.22, 0.36, 0.2, 68),
  van: window(0.29, 0.18, 0.89, 0.53),
  wagon: rim(0.65, 0.36, 0.3, 0, 50),
}

export const waysOn: Readonly<Record<string, Way>> = {
  bag: { ...stand(0.55, 0.5, 60), piece: 'bag-shut' },
  barn: stand(0.5, 0.08, 48),
  beach: stand(0.5, 0.74, 66),
  beanstalk: stand(0.5, 0.15, 56),
  bed: stand(0.5, 0.66, 66),
  bench: stand(0.5, 0.62, 68),
  bike: stand(0.38, 0.62, 66),
  block: stand(0.45, 0.12, 80),
  'blue-book': { ...stand(0.5, 0.4, 66), piece: 'blue-book-flat' },
  'blue-box': { ...stand(0.5, 0.24, 66), piece: 'blue-box-shut' },
  'blue-mat': stand(0.5, 0.62, 80),
  board: { ...stand(0.5, 0.5, 60), piece: 'red-board' },
  book: { ...stand(0.5, 0.4, 66), piece: 'book-flat' },
  box: { ...stand(0.5, 0.24, 66), piece: 'box-shut' },
  bridge: stand(0.5, 0.3, 50),
  bunk: stand(0.45, 0.22, 56),
  bus: stand(0.52, 0.06, 44),
  cake: stand(0.5, 0.4, 72),
  chair: stand(0.5, 0.6, 84),
  camel: { ...stand(0.62, 0.27, 50), piece: 'camel-side' },
  car: { ...stand(0.48, 0.05, 50), piece: 'gray-car' },
  cart: stand(0.42, 0.42, 58),
  chest: { ...stand(0.5, 0.26, 66), piece: 'chest-shut' },
  cloud: stand(0.5, 0.45, 66),
  couch: stand(0.5, 0.74, 66),
  desk: stand(0.5, 0.1, 62),
  donkey: { ...stand(0.7, 0.45, 46), piece: 'donkey-side' },
  fence: stand(0.5, 0.08, 60),
  fern: stand(0.5, 0.3, 60),
  fort: stand(0.5, 0.06, 60),
  gate: stand(0.5, 0.09, 60),
  grass: stand(0.5, 0.96, 66),
  hat: stand(0.48, 0.07, 58),
  hill: stand(0.5, 0.2, 62),
  cottage: stand(0.45, 0.1, 50),
  house: stand(0.5, 0.05, 55),
  hut: stand(0.5, 0.04, 58),
  ladder: stand(0.5, 0.05, 62),
  hutch: stand(0.5, 0.06, 56),
  ice: stand(0.5, 0.72, 52),
  lawn: stand(0.5, 0.78, 54),
  leaf: { ...stand(0.5, 0.66, 66), piece: 'green-leaf' },
  light: { ...stand(0.5, 0.08, 90), piece: 'red-light' },
  log: stand(0.58, 0.46, 72),
  mat: stand(0.5, 0.62, 80),
  moon: stand(0.5, 0.54, 56),
  napkin: stand(0.5, 0.66, 62),
  path: stand(0.36, 0.68, 62),
  peach: stand(0.4, 0.32, 60),
  // On the nose, clear of the seat.
  plane: stand(0.24, 0.27, 46),
  'plain-cake': stand(0.5, 0.26, 60),
  plate: stand(0.5, 0.64, 60),
  pole: stand(0.5, 0.08, 130),
  porch: stand(0.5, 0.89, 46),
  quilt: { ...stand(0.5, 0.66, 74), piece: 'pink-quilt' },
  raft: stand(0.5, 0.62, 66),
  road: stand(0.5, 0.62, 70),
  robe: stand(0.5, 0.62, 62),
  rock: stand(0.5, 0.18, 66),
  roof: stand(0.45, 0.2, 46),
  rope: stand(0.5, 0.62, 68),
  rose: stand(0.5, 0.14, 78),
  rug: stand(0.5, 0.62, 78),
  sand: stand(0.5, 0.2, 66),
  seat: stand(0.5, 0.58, 66),
  shed: stand(0.48, 0.09, 60),
  // Up on the mast, because anyone on the deck looks as if they are in the ship.
  ship: stand(0.49, 0.02, 50),
  shore: { ...stand(0.5, 0.74, 66), piece: 'beach' },
  sidewalk: stand(0.5, 0.74, 54),
  sled: stand(0.62, 0.14, 66),
  slide: stand(0.36, 0.66, 58),
  snow: stand(0.5, 0.36, 66),
  stairs: stand(0.5, 0.05, 50),
  stage: stand(0.5, 0.85, 54),
  stone: stand(0.5, 0.6, 76),
  stool: stand(0.5, 0.2, 62),
  street: stand(0.5, 0.85, 46),
  string: { ...stand(0.5, 0.28, 34), piece: 'string-line' },
  swing: stand(0.5, 0.75, 55),
  table: stand(0.5, 0.24, 62),
  tent: stand(0.5, 0.03, 55),
  train: stand(0.24, 0.05, 48),
  tray: stand(0.5, 0.7, 64),
  truck: stand(0.36, 0.04, 50),
  trunk: { ...stand(0.5, 0.12, 66), piece: 'trunk-shut' },
  van: stand(0.56, 0.05, 55),
  wall: stand(0.5, 0.07, 66),
  whale: stand(0.36, 0.2, 58),
}
