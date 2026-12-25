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
  springbok: { felt: '#dba263', sewn: [[CREAM, below(flat(88, -4))], [BROWN, band((x) => 58 + x * 0.34, 13)]],
    rim: [[4, 60], [7, 52], [10.5, 47.8], [14, 55], [20, 51.8], [25, 58], [28, 60.5], [33, 61.5], [39, 60], [42, 58], [52, 54.3], [61, 59.8], [65, 60.5], [71, 61.3], [77, 59.5], [80, 55], [83, 51], [89, 51.7], [92, 46.4], [95, 48], [99, 56]] },
  nightingale: { felt: '#a8683c', sewn: [[CREAM, spots([50, 92, 27, 34])], [GOLD, shape('M41 36H59L50 50Z') + vees([40, 86], [60, 86], [50, 101])]],
    rim: [[1, 57], [4, 51], [10, 52.3], [15, 51.5], [20, 55.3], [28, 60.5], [34, 57.5], [41, 55.5], [48, 59], [55, 62], [62, 59], [69, 55.5], [74, 57.5], [79, 60.5], [84, 56], [89, 51.5], [94, 53], [98, 57]] },
  butterfly: { felt: '#7cc8e8', sewn: [[PLUM, spots([50, 74, 11, 50])], [GOLD, drops([25, 46], [75, 46], [22, 101], [78, 101])], [PLUM, drops([22, 74], [78, 74])]],
    rim: [[6, 56], [10, 48.5], [12.5, 48], [17.5, 54], [21.7, 53], [26, 58], [31, 63], [36, 60], [42, 57.5], [48, 60.5], [54, 64.5], [58, 61], [63, 58], [68, 60.5], [73, 63.5], [77.5, 59], [82, 55.3], [84, 56], [87.5, 48.5], [91.7, 52], [94, 58]] },
  goldfish: { felt: '#ee7a1c', sewn: [[CREAM, [34, 60, 86, 112].map((y, i) => band(cups(y, 7, i % 2 ? 2.5 : 3), 6)).join('')]] },
  shark: { felt: '#6c93c4', sewn: [[CREAM, shape('M50 44Q92 96 88 132H12Q8 96 50 44Z')]],
    rim: [[1, 55.5], [3, 48.8], [5, 47.5], [7.5, 50.6], [10, 54.3], [16, 56], [20, 60.5], [24, 64], [31, 61], [39, 57.4], [45, 59], [52.5, 63], [57.5, 60.5], [63.5, 56.8], [70, 59.3], [77, 62], [82.5, 56], [86.5, 53.7], [91, 47.5], [94, 50.6], [98, 58]] },
  stork: { felt: '#fbf6ea', sewn: [[BLACK, below(flat(88, 5)) + spots([34, 44, 4.6, 6], [66, 44, 4.6, 6])], [ORANGE, shape('M41 52H59L50 76Z')]],
    rim: [[1, 56], [2, 49], [4, 48.4], [6, 51], [10, 55], [13, 56], [16, 57.7], [21, 62], [24.5, 64.6], [30, 62.5], [35, 59.5], [40, 57.7], [46.7, 60.7], [53.5, 64], [58, 60.7], [64, 57.7], [70, 59.5], [77.5, 62.8], [81.7, 57.7], [86.7, 55], [91, 48], [94, 51.6], [98, 58]] },
  boar: { felt: '#8f98a6', sewn: [[CREAM, shape('M28 0H38V58H28ZM46 0H56V58H46ZM64 0H74V58H64Z')], [PINK, spots([50, 88, 24, 18])], [PLUM, spots([42, 88, 4.6, 6.4], [58, 88, 4.6, 6.4])]],
    rim: [[1, 58], [2.5, 53], [6, 52], [8, 57], [16, 60.5], [24, 67], [38.7, 60.2], [55.3, 67.2], [66.7, 60.5], [69, 62.5], [76, 64.8], [81, 65.5], [84.5, 62], [86.5, 56], [92, 52], [97, 57]] },
  turtle: { felt: '#2f7a5c', sewn: [[GOLD, line(5, 'M50 42L72 55V81L50 94L28 81V55ZM50 42V8M72 55L98 42M72 81L98 96M50 94V130M28 81L2 96M28 55L2 42')]],
    rim: [[1, 53], [2, 48.5], [8, 50], [11, 55], [16, 59], [24, 61], [27, 62.7], [33, 59.8], [40, 57.4], [47, 60.3], [53, 64], [60, 60.3], [66.7, 58], [73, 61], [78, 62.7], [83, 60], [90, 54.5], [94, 52], [99, 56]] },
  donkey: { felt: '#cfd3da', sewn: [['#4a4d55', above(points(24, 7, 5))], [PINK, spots([26, 56, 8, 19], [74, 56, 8, 19])], [CREAM, spots([50, 108, 31, 23])], ['#4a4d55', spots([41, 105, 4, 5], [59, 105, 4, 5])]],
    rim: [[1, 57], [3, 52], [6, 52], [10, 56.7], [16.7, 60], [20, 63.5], [23, 66], [27.5, 67], [32, 66], [35, 63.5], [40, 61], [46.7, 64], [53.5, 66.5], [57, 64.5], [60, 65.5], [64, 66.2], [69, 65], [72, 63.7], [77.5, 65], [81.7, 60.7], [86, 57.8], [91, 51.8], [94, 53], [98, 61]] },
  starfish: { felt: '#e8654a', sewn: [[CREAM, shape('M50 32L60 58L88 60L66 77L74 104L50 88L26 104L34 77L12 60L40 58Z') + spots([20, 90, 4], [80, 90, 4], [32, 34, 4], [68, 34, 4], [50, 112, 4])]] },
  moose: { felt: '#a06a48', sewn: [[CREAM, line(8, 'M42 58Q22 60 8 46M31 58L30 38M19 53L15 34M58 58Q78 60 92 46M69 58L70 38M81 53L85 34') + shape('M50 74L78 132H22Z')]],
    rim: [[8.5, 62.5], [9.5, 56.5], [11.5, 54.7], [14, 56.5], [17, 60.3], [20, 62.5], [21, 67], [23, 69.3], [28.5, 70], [34, 69.5], [36.5, 66.5], [43, 62.8], [48.5, 65], [54, 68], [59, 65.8], [63, 67], [66, 69.5], [71.5, 70], [77.5, 69], [80, 65], [83, 61.4], [85.5, 59.4], [88, 54.5], [91.7, 58.2], [94, 62]] },
  woodpecker: { felt: CREAM, sewn: [['#d8322b', above((x) => 26 + 30 * (1 - Math.abs(x / 50 - 1)))], [BLACK, band(flat(72, 4), 9) + band(flat(92, 4), 9) + band(flat(112, 4), 9)]] },
  koi: { felt: '#fbf4e4', sewn: [[ORANGE, spots([28, 34, 26, 20], [66, 98, 30, 27])], [BLACK, spots([72, 46, 15, 12], [24, 76, 11, 9])]] },
  fawn: { felt: '#cf9558', sewn: [[CREAM, spots([30, 34, 7], [54, 26, 7], [74, 42, 7], [44, 54, 7], [22, 62, 7], [68, 66, 7]) + below(flat(90, -5))]],
    rim: [[1, 60], [4, 53], [8, 50.5], [11, 57.5], [18, 54], [22, 58.5], [25, 62], [31, 63.2], [38, 61.5], [42, 59.5], [52, 56.2], [61, 60], [65, 61.5], [72, 62], [78, 60], [81, 57], [83, 53], [88, 54], [92, 49.5], [95, 52], [99, 60]] },
  walrus: { felt: '#a98a78', sewn: [[CREAM, spots([36, 62, 20, 16], [64, 62, 20, 16]) + shape('M30 72H43L38 108ZM57 72H70L62 108Z')], [BROWN, spots([50, 50, 8, 6])]] },
  newt: { felt: '#f07a22', sewn: [[CREAM, shape('M34 0H66Q76 66 66 132H34Q24 66 34 0Z')], [PLUM, spots([44, 34, 4.6], [57, 50, 4.6], [43, 67, 4.6], [57, 84, 4.6], [44, 101, 4.6], [56, 117, 4.6])]],
    rim: [[1, 50], [4, 40], [7.5, 36], [10, 36.5], [17, 45], [26, 53], [33, 48], [41, 43], [47, 48], [53, 53], [60, 48], [64, 49], [68, 52.5], [74, 54], [81, 51.5], [84, 47.5], [89, 40], [92.5, 36.6], [97, 38], [99.5, 45]] },
  magpie: { felt: BLACK, sewn: [[CREAM, below(flat(50, 8))], ['#2f6fd0', below(flat(98, 0))]] },
  nuthatch: { felt: CREAM, sewn: [['#6f8aa8', above(flat(34, 4))], [BLACK, band(flat(48, 4), 8)], ['#e8924f', below(flat(72, 4))]] },
  badger: { felt: '#fbf6ea', sewn: [[BLACK, shape('M18 0H38V76H18ZM62 0H82V76H62Z')], ['#777a82', below(flat(76))]] },
  mice: { felt: '#a9a6a6', sewn: [[PINK, spots([18, 48, 8], [38, 48, 8], [62, 48, 8], [82, 48, 8])], [BLACK, spots([24, 64, 2.6], [32, 64, 2.6], [68, 64, 2.6], [76, 64, 2.6])], [CREAM, spots([27, 104, 17, 22], [73, 104, 17, 22])]],
    rim: [[2, 49], [4, 43], [6, 43], [11, 53], [16, 49], [21, 52], [28, 56], [34, 51], [41, 47.5], [47, 52], [53, 57.5], [60, 51], [69, 47], [73, 50], [78, 54], [83, 51], [89, 54], [93, 46], [96, 42.5], [99, 50]] },
  giraffe: { felt: '#eec04a', sewn: [['#a5562c', shape('M10 30L34 20L40 42L20 52ZM52 14L76 24L70 46L48 38ZM80 56L98 50V80L78 78ZM42 54L68 58L64 82L40 78ZM6 66L30 64L30 90L8 92ZM70 92L92 92L82 114L64 110ZM36 92L56 96L52 120L32 112Z')]],
    rim: [[1, 61], [4, 53], [8, 51.5], [11, 58], [17, 54.7], [21, 58.5], [24, 62.5], [31, 64.2], [38, 62.5], [42, 60], [51, 56.5], [60, 61], [64, 62.2], [70, 63.2], [77, 60.5], [80, 57.5], [83, 54], [88, 55], [92, 50], [95, 53], [99, 60]] },
  rabbit: { felt: '#c08a52', sewn: [[CREAM, spots([35, 42, 13, 35], [65, 42, 13, 35], [50, 105, 25])], [PINK, spots([35, 44, 7, 27], [65, 44, 7, 27])]],
    rim: [[1, 65], [5, 57], [6.7, 55.5], [13, 59], [20, 64], [26, 67.7], [34, 67], [39, 65], [41.5, 63.7], [48, 67], [55, 71], [62, 66.5], [68, 63], [73, 66], [79, 68], [84, 64], [89, 57.5], [94, 54.4], [99, 61.6]] },
  tiger: { felt: '#ef8f2e', sewn: [[BLACK, [28, 54, 80, 106].map((y) => shape(`M0 ${y - 7}L36 ${y}L0 ${y + 7}ZM100 ${y - 7}L64 ${y}L100 ${y + 7}Z`)).join('')]] },
  agouti: { felt: '#a5502c', sewn: [[GOLD, [...Array(6).keys()].flatMap((row) => [18, 38, 58, 78].map((x) => line(4, `M${x + (row % 2 ? 10 : 0)} ${16 + row * 20}v9`))).join('')]] },
  beetle: { felt: '#8a4296', sewn: [[CREAM, spots([50, 36, 27, 19])], [GOLD, shape('M47.4 62h5.2v70h-5.2Z') + spots([27, 78, 7], [73, 78, 7], [30, 106, 7], [70, 106, 7])]] },
  otter: { felt: '#94765c', sewn: [[CREAM, spots([50, 50, 28, 17]) + below(cups(98, -8, 1))], [BLACK, spots([50, 42, 8, 6]) + line(2, 'M14 46L34 50M14 58L34 55M86 46L66 50M86 58L66 55')]] },
  glider: { felt: '#a3a6ab', sewn: [[CREAM, shape('M0 62L36 74L30 122L0 132ZM100 62L64 74L70 122L100 132Z')], [BLACK, shape('M41 0H59L55 60L50 70L45 60Z')]] },
  ostrich: { felt: '#f0b6a6', sewn: [[BLACK, below(cups(66, 5, 3))], [CREAM, spots([14, 86, 15, 19], [86, 86, 15, 19])]] },
  ponies: { felt: '#bd5d30', sewn: [[CREAM, above(cups(24, 7, 3)) + shape('M33 34L43 49L33 64L23 49ZM67 34L77 49L67 64L57 49Z') + below(flat(110))]] },
  beaver: { felt: '#b9824f', sewn: [[BROWN, spots([50, 74, 27, 44])], [GOLD, line(2.6, 'M32 44L70 104M42 33L75 86M25 62L58 116M68 44L30 104M58 33L25 86M75 62L42 116')]],
    rim: [[1, 50], [3.5, 43.7], [6, 45], [11, 50.5], [15.5, 53.7], [16.5, 57], [20, 59.8], [25, 60.5], [31, 59.5], [35, 57.5], [36, 55.5], [42, 53], [49, 51.2], [56, 53], [62, 55.5], [65, 58.5], [70, 60], [76, 60.4], [81, 58.5], [83, 54], [88, 50.5], [94, 45], [96, 43.7], [98.5, 50]] },
  grasshopper: { felt: '#6cc23e', sewn: [['#d6ebae', [34, 56, 78, 100].map((y) => band(points(y, 6, 1), 8)).join('')]] },
  hare: { felt: '#e3bd80', sewn: [[CREAM, line(15, 'M38 70L30 18M62 70L70 18') + below(flat(104, -8))], [BLACK, shape('M14 0H46L41 34L23 37ZM86 0H54L59 34L77 37Z')]] },
  reindeer: { felt: '#8d6e55', sewn: [['#e0b05e', line(7, 'M42 74V30M42 58L22 42V26M58 74V30M58 58L78 42V26')], [CREAM, below(cups(100, 5, 3))]] },
  swan: { felt: '#f7f5f0', sewn: [[ORANGE, above(points(30, 8, 1))], [BLACK, band(points(30, 8, 1), 9)], ['#b3bac4', [72, 91, 110].map((y, i) => band(cups(y, 5, i % 2 ? 2.5 : 3), 4)).join('')]] },
  gnu: { felt: '#a9c0e0', sewn: [['#6b3a78', above(points(26, 6, 5))], ['#c08a3e', line(9, 'M20 38Q18 66 50 66Q82 66 80 38')], [CREAM, spots([50, 101, 28, 19])], [BROWN, spots([41, 100, 4, 5], [59, 100, 4, 5])]],
    rim: [[1, 57], [4, 50.5], [6, 52.5], [11, 56.5], [15.5, 59.5], [17, 62], [22, 64.2], [29, 64], [35, 62], [36, 60.5], [42, 59], [49, 57.3], [56, 59], [62, 61.5], [65, 63], [70, 64], [76, 64], [81, 62], [83, 59.5], [88, 56], [93.5, 52], [96, 50.5], [98.5, 57]] },
  wren: { felt: '#a4602f', sewn: [[CREAM, spots([50, 86, 24, 28]) + line(5, 'M14 42Q28 28 42 40M58 40Q72 28 86 42')], [BROWN, shape('M42 46H58L50 60Z') + line(4.5, 'M2 74L20 80M0 88L20 94M4 102L24 107M98 74L80 80M100 88L80 94M96 102L76 107')]] },
  penguin: { felt: '#fbf6ea', sewn: [[BLACK, above(flat(22, 5)) + shape('M0 20Q34 62 12 118L0 132ZM100 20Q66 62 88 118L100 132Z')], [ORANGE, shape('M40 50H60L50 68Z') + spots([36, 124, 13, 9], [64, 124, 13, 9])]] },
  parrot: { felt: '#f5c93c', sewn: [['#d8322b', above(cups(52, 7, 1.5))], [CREAM, shape('M37 24Q50 17 63 24Q63 42 50 51Q37 42 37 24Z')], ['#2f6fb8', [84, 106].map((y, i) => band(cups(y, 6, i ? 3 : 2.5), 7)).join('')]] },
  koala: { felt: '#b9bbc4', sewn: [[CREAM, spots([16, 26, 15, 17], [84, 26, 15, 17])], ['#6a3f96', spots([50, 74, 17, 25])]] },
  dolphin: { felt: '#4f8fc9', sewn: [[CREAM, [38, 72, 106].map((y) => band(waves(y, 7, 1.5), 9)).join('')]] },
  chameleon: { felt: '#4f9e2a', sewn: [[ORANGE, spiral(50, 82, 32, 1.8, 9) + [30, 50, 70].map((x) => line(6, `M${x} 12v20`)).join('')]] },
  octopus: { felt: '#7d2b72', sewn: [[PINK, [14, 38, 62, 86].flatMap((x, i) => [0, 1, 2].map((n): Spot => [x + (i < 2 ? 1 : -1) * n * n, 72 + n * 18, 6.4 - n * 0.6])).map((spot) => spots(spot)).join('')]] },
  kangaroo: { felt: '#d98536', sewn: [[BROWN, spots([50, 76, 33, 9])], ['#f5c48a', spots([50, 64, 13, 12], [41, 46, 5, 13], [59, 46, 5, 13])], [BLACK, spots([45, 62, 2.4], [55, 62, 2.4])], [CREAM, shape('M17 76Q50 90 83 76Q87 123 50 123Q13 123 17 76Z')]] },
  armadillo: { felt: '#b99b74', sewn: [[BROWN, [12, 31, 50, 69, 88].map((x) => line(4, `M${x} 0Q${x + (x - 50) * 0.3} 66 ${x} 132`)).join('')], [PINK, spots([40, 24, 5, 12], [60, 24, 5, 12])]] },
  retriever: { felt: '#e0a63a', sewn: [['#9c5f1d', spots([10, 62, 17, 36], [90, 62, 17, 36])], [CREAM, spots([50, 74, 24, 19])], [BLACK, spots([50, 64, 10, 7.6]) + line(3, 'M50 70V80M40 79Q45 86 50 80Q55 86 60 79')]] },
  panda: { felt: '#fbf6ea', sewn: [[BLACK, spots([20, 22, 17, 15], [80, 22, 17, 15]) + band(flat(56, 6), 26)], ['#5f9a3c', line(5, 'M50 132V96') + shape('M50 112Q62 94 78 98Q70 114 50 112ZM50 118Q38 100 22 104Q30 120 50 118Z')]] },
  sloth: { felt: '#c4a68a', sewn: [[CREAM, spots([50, 62, 37, 30])], [BROWN, shape('M46 54Q28 44 16 68Q30 74 46 62ZM54 54Q72 44 84 68Q70 74 54 62Z') + spots([50, 74, 7, 5])]] },
  alpaca: { felt: '#f3e4c6', sewn: [['#c9a477', above(cups(42, 7, 2.5))], [PINK, spots([50, 74, 9, 6])], ['#c9a477', [100, 118].map((y, i) => band(cups(y, 5, i ? 3 : 2.5), 4)).join('')]] },
  // The letter garden.
  seahorse: { felt: '#36b0a4', sewn: [[GOLD, spots([93, 47, 14], [98, 68, 14], [93, 89, 14])], [CREAM, spots([50, 92, 25, 32])], [GOLD, [76, 92, 108].map((y) => line(3.6, `M30 ${y}Q50 ${y + 7} 70 ${y}`)).join('')]] },
  /** For a letter lesson whose creature is not made yet. */
  plain: { felt: CREAM, sewn: [] },
}
