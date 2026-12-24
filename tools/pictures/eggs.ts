/**
 * The egg of each creature: its felt, and the pieces sewn on, which hint at who is inside.
 *
 * To add one, add an entry here and run `npm run pictures`. It dyes the plain egg, and the shell in `<creature>-hatching` to match.
 * `eggs.test.ts` fails if a lesson's creature has no egg, or if two eggs look too much alike.
 *
 * An egg is 100 wide and 132 high, with its middle at 50. The shell of a creature that has hatched shows its lower part, from about 65 down.
 * Keep the felt of a brown animal light, because the nest is brown.
 */
export interface Egg {
  felt: string
  /** SVG shapes with a color each, one on top of the other. What reaches past the egg is cut off. */
  sewn: readonly (readonly [color: string, shapes: string])[]
  /** Where the broken edge of the shell runs in the `-hatching` picture, from left to right, in hundredths of its width and height, going
   *  under the paws. Only for a picture where the edge is not found by itself: pale paws, or a pale chest. */
  rim?: readonly (readonly [x: number, y: number])[]
}

const CREAM = '#f3e4c6'
const GOLD = '#eeb02f'
const PLUM = '#6f2b47'
const BROWN = '#5b3524'
const BLACK = '#2f2c30'
const PINK = '#efa0ac'
const ORANGE = '#e8862a'

type Spot = readonly [x: number, y: number, across: number, down?: number]
const spots = (...all: readonly Spot[]) => all.map(([x, y, across, down = across]) => `<ellipse cx="${x}" cy="${y}" rx="${across}" ry="${down}"/>`).join('')
const shape = (path: string) => `<path d="${path}"/>`
const line = (width: number, path: string) => `<path d="${path}" fill="none" stroke="currentColor" stroke-width="${width}"/>`

type Edge = (x: number) => number
const flat = (y: number, bend = 0): Edge => (x) => y + bend * (1 - (x / 50 - 1) ** 2)
const waves = (y: number, high: number, times: number): Edge => (x) => y + high * Math.sin((x / 100) * times * 2 * Math.PI)
const points = (y: number, high: number, times: number): Edge => (x) => y + high * (4 * Math.abs((((x / 100) * times) % 1) - 0.5) - 1)
const cups = (y: number, high: number, times: number): Edge => (x) => y + high * (1 - 2 * Math.abs(Math.sin((x / 100) * times * Math.PI)))
const along = (edge: Edge) => Array.from({ length: 101 }, (_, x) => `${x} ${edge(x).toFixed(1)}`)
const below = (edge: Edge) => shape(`M${along(edge).join('L')}L100 132L0 132Z`)
const above = (edge: Edge) => shape(`M${along(edge).join('L')}L100 0L0 0Z`)
const band = (edge: Edge, thick: number) => shape(`M${along(edge).join('L')}L${along((x) => edge(x) + thick).reverse().join('L')}Z`)

const spiral = (x: number, y: number, size: number, turns: number, width: number) => {
  const at = Array.from({ length: 281 }, (_, i) => (i + 20) / 300).map((t) => `${(x + size * t * Math.cos(turns * 2 * Math.PI * t)).toFixed(1)} ${(y + size * t * Math.sin(turns * 2 * Math.PI * t)).toFixed(1)}`)
  return line(width, `M${at.join('L')}`)
}
const drops = (...all: readonly (readonly [number, number])[]) => all.map(([x, y]) => shape(`M${x} ${y - 16}Q${x + 8} ${y - 4} ${x + 8} ${y}A8 8 0 0 1 ${x - 8} ${y}Q${x - 8} ${y - 4} ${x} ${y - 16}Z`)).join('')
/** The small stitched V that every creature wears. */
const vees = (...all: readonly (readonly [number, number])[]) => all.map(([x, y]) => line(5.5, `M${x - 7} ${y - 5}L${x} ${y + 4}L${x + 7} ${y - 5}`)).join('')

export const eggs: Readonly<Record<string, Egg>> = {
  cat: { felt: '#e08232', sewn: [[BROWN, shape('M44 7H56L50 40ZM24 16L34 11L36 38ZM76 16L66 11L64 38Z')], [CREAM, spots([50, 108, 30, 32])]] },
  pig: { felt: '#eda0ab', sewn: [['#f7c3c8', spots([50, 86, 27, 20])], [PLUM, spots([40, 86, 5.5, 7.3], [60, 86, 5.5, 7.3])]],
    rim: [[6, 57], [9, 49], [15, 51], [20, 56], [26, 59.5], [33, 58.5], [36, 55], [41, 52], [51, 58], [61, 52], [66, 54], [71, 57.5], [78, 58.5], [84, 53], [87, 51.5], [90, 49], [94, 55]] },
  sheep: { felt: CREAM, sewn: [['#d9c09a', [26, 47, 69, 90].map((y, i) => band(cups(y, 4.6, i % 2 ? 4.5 : 4), 2.4)).join('')], [PLUM, below(waves(111, 2.6, 3))]] },
  snake: { felt: '#6f8c35', sewn: [[GOLD, spots([30, 36, 8], [62, 26, 8], [50, 57, 8], [78, 59, 8], [22, 74, 8], [62, 84, 8], [36, 100, 8], [76, 105, 7])]] },
  mole: { felt: '#85807f', sewn: [['#c9bcae', spots([50, 98, 29, 30])], [PINK, spots([50, 40, 10, 8.6])]] },
  owl: { felt: CREAM, sewn: [['#7a4a2e', above(cups(47, 6.6, 1))], [GOLD, vees([38, 82], [62, 82], [50, 99])]] },
  duck: { felt: '#f0b93a', sewn: [[ORANGE, below(waves(95, 4.6, 3))]] },
  chick: { felt: '#f6d25e', sewn: [[CREAM, spots([50, 87, 32, 32])], [ORANGE, shape('M42 40H58L50 51Z')]] },
  moth: { felt: PLUM, sewn: [[GOLD, drops([30, 45], [70, 45], [50, 77], [26, 98], [74, 98])]],
    rim: [[1, 60], [8, 49.5], [11, 53], [13, 60], [19, 59.5], [23, 62], [32, 63.5], [37, 63.5], [43, 61.5], [54, 67.5], [64, 61.5], [70, 64], [78, 64], [83, 61], [88, 61], [92, 52], [99, 60]] },
  hedgehog: { felt: '#ead2ab', sewn: [[BROWN, above(points(62, 7, 6))]] },
  kingfisher: { felt: '#3b86b8', sewn: [[ORANGE, below(waves(73, 4, 1))], [CREAM, spots([25, 36, 5], [50, 26, 5], [75, 36, 5], [37, 50, 5], [63, 50, 5])]] },
  mule: { felt: '#cdb9a6', sewn: [[BROWN, shape('M40 0H60L57 66L50 77L43 66Z')], [CREAM, below(flat(106, -6.6))]] },
  frog: { felt: '#7ea032', sewn: [[CREAM, spots([50, 98, 26, 37])], ['#56741f', spots([27, 36, 9], [73, 36, 9])]] },
  elephant: { felt: '#8aa1ba', sewn: [[PINK, spots([20, 63, 16, 26], [80, 63, 16, 26])]] },
  puffin: { felt: BLACK, sewn: [[CREAM, spots([50, 95, 34, 44])], [ORANGE, shape('M36 44H64L50 74Z')], [GOLD, shape('M36 44H64L60 52H40Z')]] },
  camel: { felt: '#e6c288', sewn: [['#b07a3c', shape('M17 74A33 26 0 0 1 83 74Z') + below(waves(106, 2.6, 4))]] },
  skunk: { felt: BLACK, sewn: [[CREAM, shape('M36 0H64Q64 70 74 132H26Q36 70 36 0Z')]] },
  squirrel: { felt: '#cc6a34', sewn: [[CREAM, spiral(50, 71, 33, 2.2, 7.5)]] },
  whale: { felt: '#5fa0c8', sewn: [[CREAM, below(flat(74, 6.6))], ['#c9b083', [26, 42, 58, 74].map((x) => shape(`M${x - 1.3} 88h2.6v31h-2.6Z`)).join('')]] },
  wallaby: { felt: '#c9a283', sewn: [[BROWN, band(flat(78.5), 1)], [CREAM, shape('M24 80H76A26 32 0 0 1 24 80Z')]] },
  ducklings: { felt: '#f8dc80', sewn: [[ORANGE, shape('M50 0H100V132H50Z')], [ORANGE, spots([28, 80, 11])], ['#f8dc80', spots([72, 80, 11])]],
    rim: [[2, 58], [6, 52], [10, 57], [13, 61], [19, 63.5], [25, 61], [36, 54], [44, 59], [51, 63.5], [57, 61], [67, 54], [74, 59], [80, 61.5], [88, 61], [92, 57], [96, 52], [99, 57]] },
  foxes: { felt: '#dd5e2a', sewn: [[CREAM, below(points(79, 8, 2))]] },
  hippo: { felt: '#8a6478', sewn: [[PINK, below(flat(68, -10.5))], [PLUM, spots([36, 79, 5], [64, 79, 5])]] },
  bee: { felt: '#f0b93a', sewn: [[BROWN, [26, 59, 92].map((y) => band(flat(y, 5), 16)).join('')]],
    rim: [[5, 62], [10, 54], [13, 57], [16, 59.5], [21, 58], [25, 61], [31, 65], [36, 64], [43, 61], [55, 67], [67, 60], [72, 62.5], [76, 62.5], [79, 60.5], [82, 58], [85, 61], [91, 54], [95, 57], [98, 65]] },
  seal: { felt: '#9aa0a8', sewn: [['#6f757f', spots([30, 40, 7], [55, 29, 5], [72, 50, 8], [42, 62, 5], [24, 79, 6], [63, 82, 6], [45, 103, 7], [76, 100, 5])]] },
  snail: { felt: CREAM, sewn: [[PLUM, spiral(50, 69, 36, 2.4, 8.5)]] },
  goat: { felt: '#eadbbd', sewn: [['#b98d57', spots([24, 40, 20, 17], [78, 73, 20], [32, 108, 18, 13])]] },
  crow: { felt: '#2f3547', sewn: [['#8fa6d6', [40, 61, 82, 103].map((y, i) => band(cups(y, 4.6, i % 2 ? 3.5 : 3), 3.6)).join('')]] },
  starling: { felt: '#1f4d4c', sewn: [[CREAM, spots(...[0, 1, 2, 3, 4, 5].flatMap((row) => [20, 38, 56, 74].map((x): Spot => [x + (row % 2 ? 9 : 0), 21 + row * 17, 4.2])))]] },
  'red-panda': { felt: '#c0562a', sewn: [[CREAM, band(flat(30, 5), 13) + band(flat(72, 5), 13)], [BROWN, below(flat(104, 5))]],
    rim: [[1, 60], [7, 51], [12, 57], [16, 57], [18, 61], [23, 64], [32, 65], [38, 64], [43, 60], [52, 65.5], [62, 60], [66, 63], [73, 64], [80, 63], [85, 58], [90, 57], [94, 50], [98, 56]] },
  chimp: { felt: '#e9b98e', sewn: [[BROWN, above(cups(58, 9, 2)) + below(flat(112))]],
    rim: [[4, 60], [9, 51], [10, 56], [13, 61], [18, 64], [27, 65], [34, 61], [36, 58], [40, 57.5], [53, 64], [62, 58], [66, 60], [72, 64], [80, 66], [88, 63], [90, 58], [92, 51], [95, 56], [97, 62]] },
  dog: { felt: CREAM, sewn: [['#96532c', spots([82, 40, 30, 38], [22, 112, 24, 22])], [BLACK, spots([42, 66, 8, 6])]],
    rim: [[9, 57], [12, 50], [16, 50], [17, 55], [20, 61], [25, 63], [32, 63], [36, 59], [38, 58], [44, 60], [50, 63], [56, 59], [60, 57], [61, 59], [66, 63], [76, 63], [82, 60], [84, 54], [86, 50], [89, 55]] },
  cub: { felt: '#d9a866', sewn: [[BROWN, spots([50, 88, 20, 16], [24, 56, 8, 9], [42, 44, 8, 9], [60, 44, 8, 9], [77, 56, 8, 9])]],
    rim: [[1, 60], [5, 49], [9, 50], [12, 55], [15, 60], [20, 63], [28, 64], [34, 61], [37, 58], [41, 57.5], [52, 64], [63, 57.5], [68, 60], [73, 63], [80, 64], [86, 60], [89, 54], [92, 48], [96, 50], [99, 58]] },
  hen: { felt: '#fbf4e4', sewn: [['#c93a2e', above(cups(34, 7, 3))], [GOLD, vees([30, 70], [50, 70], [70, 70], [40, 90], [60, 90])]],
    rim: [[11, 60], [13, 57], [23, 57.5], [27, 61], [33, 65.5], [43, 61], [56, 67], [68, 61], [72, 63], [78, 66], [84, 67], [88, 63], [90, 57], [95, 50], [99, 56]] },
}
