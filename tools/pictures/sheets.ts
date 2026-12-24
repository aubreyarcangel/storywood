import { readdirSync } from 'node:fs'

const ages = (creature: string) => [`${creature}-hatching`, `${creature}-baby`, `${creature}-grown`]

/** Pictures for one part of the app. They are named by where they are in `docs/art/`, whose `.md` files hold the prompts. */
export interface PictureSet {
  /** The folder the cut pictures go in. */
  to: string
  /** What is on each sheet, from left to right. */
  sheets: Readonly<Record<string, readonly string[]>>
  /** Pictures that are kept whole. */
  scenes: readonly string[]
  /** Scenes wider than this are made smaller. */
  sceneWidth: number
}

const woodSheets = {
  'wood/trees': ['tree-green', 'tree-birch', 'tree-plum', 'tree-autumn'],
  'wood/clearings-1': ['clearing-green', 'clearing-birch'],
  'wood/clearings-2': ['clearing-plum', 'clearing-autumn'],
  'wood/trees-2': ['tree-blossom', 'tree-fir', 'tree-sand'],
  'wood/clearings-3': ['clearing-blossom', 'clearing-fir'],
  'wood/clearings-4': ['clearing-sand'],
  'wood/nest': ['nest', 'egg', 'tile'],
  'wood/ponds': ['pond', 'pond-lily'],
  'wood/lantern': ['lantern'],
  'wood/treehouse': ['treehouse'],
  'wood/creature-cat': ages('cat'),
  'wood/creature-pig': ages('pig'),
  'wood/creature-sheep': ages('sheep'),
  'wood/creature-snake': ages('snake'),
  'wood/creature-mole': ages('mole'),
  'wood/creature-owl': ages('owl'),
  'creatures/creature-duck': ages('duck'),
  'creatures/creature-chick': ages('chick'),
  'creatures/creature-moth': ages('moth'),
  'creatures/creature-hedgehog': ages('hedgehog'),
  'creatures/creature-kingfisher': ages('kingfisher'),
  'creatures/creature-mule': ages('mule'),
}

/** Every picture in one folder, for when each is kept whole. */
const made = (folder: string) =>
  readdirSync(`docs/art/${folder}`)
    .filter((file) => file.endsWith('.png'))
    .map((file) => `${folder}/${file.replace('.png', '')}`)

const pages = (story: string, count: number) => Array.from({ length: count }, (_, i) => `stories/${story}-${i + 1}`)

export const sets: readonly PictureSet[] = [
  {
    to: 'src/wood/pictures',
    sheets: woodSheets,
    scenes: [
      ...['green', 'birch', 'plum', 'autumn', 'blossom', 'fir', 'sand'].map((land) => `wood/inside-${land}`),
      'stories/treehouse-room',
    ],
    sceneWidth: 1536,
  },
  {
    to: 'src/activities/story/pictures',
    sheets: {},
    scenes: [
      ...pages('the-cake', 5),
      ...pages('the-loud-cave', 10),
      ...pages('got-you', 5),
      ...pages('hop-in', 5),
      ...pages('snake-at-the-shop', 10),
      ...pages('the-note', 10),
    ],
    sceneWidth: 1280,
  },
  {
    // The cut-outs that stories and sentences share.
    to: 'src/activities/pieces/pictures',
    sheets: {
      'stories/animals-1': ['mouse', 'dog', 'cow', 'frog'],
      'stories/animals-2': ['pig', 'hen', 'fox', 'cat'],
      'stories/things-1': ['cake', 'dish', 'rope', 'hat'],
      'stories/things-2': ['box', 'log', 'net', 'bone', 'bed'],
      'stories/things-3': ['bug', 'bus', 'van', 'shed'],
      'stories/things-4': ['snake', 'robe', 'rug', 'rose'],
      // The grown ones of the wood's creatures. What is named `~` is not cut.
      'wood/creature-owl': ['~', '~', 'owl'],
      'creatures/creature-duck': ['~', '~', 'duck'],
      'creatures/creature-chick': ['~', '~', 'chick'],
      'creatures/creature-moth': ['~', '~', 'moth'],
      'creatures/creature-mule': ['~', '~', 'mule'],
      'pieces/animals-3': ['rat', 'bat', 'fish', 'chimp'],
      'pieces/people': ['man', 'kid', 'clown', 'king'],
      'pieces/food': ['ham', 'jam', 'yam', 'grape', 'chip'],
      'pieces/food-2': ['lime', 'can', 'note', 'map'],
      'pieces/clothes': ['cap', 'cape', 'gown', 'crown', 'sock'],
      'pieces/tools': ['fan', 'pan', 'pen', 'pin', 'tape'],
      'pieces/tools-2': ['rake', 'cane', 'lock', 'clock', 'stick'],
      'pieces/toys': ['shell', 'toy-ship', 'block', 'cube', 'tube'],
      'pieces/toys-2': ['kite', 'bike', 'ring', 'flute'],
      'pieces/colors-1': ['black-cat', 'brown-cat', 'red-cat', 'wet-cat'],
      'pieces/colors-2': ['black-dog', 'brown-dog', 'red-dog', 'wet-dog'],
      'pieces/colors-3': ['black-chimp', 'brown-chimp', 'brown-chick', 'wet-chick'],
      'pieces/colors-4': ['cute-pig', 'cute-chick', 'red-fish', 'red-dish'],
      'pieces/colors-5': ['red-cube', 'black-cube', 'red-tube', 'red-cup', 'red-pen'],
      'pieces/colors-6': ['red-hat', 'red-ship', 'red-rope', 'long-robe'],
      'pieces/sizes-1': ['thick-rope', 'thin-rope', 'long-rope', 'thick-sock'],
      'pieces/sizes-2': ['thick-stick', 'thin-stick'],
      'places/open-1': ['bag', 'tub', 'bath'],
      'places/open-2': ['cup', 'pot', 'hat-open', 'chest'],
      'places/ground-1': ['mud', 'lake', 'hole'],
      'places/homes-1': ['house', 'hut', 'shed-open'],
      'places/homes-2': ['shop', 'cave'],
      'places/hive': ['hive'],
      'places/ride-1': ['plane', 'truck'],
      'places/ride-2': ['ship', 'slide', 'swing'],
      'places/flat-1': ['mat', 'plate', 'stone', 'rock'],
      'places/flat-2': ['couch', 'bench', 'cloud'],
      'places/flat-3': ['gate', 'pole', 'path'],
      'places/shut-1': ['box-shut', 'chest-shut', 'bag-shut'],
    },
    scenes: [],
    sceneWidth: 0,
  },
  {
    // The sentences whose pictures are drawn whole.
    to: 'src/activities/sentence/pictures',
    sheets: {},
    scenes: made('sentences'),
    sceneWidth: 560,
  },
]
