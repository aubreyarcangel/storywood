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

const pages = (story: string, count: number) => Array.from({ length: count }, (_, i) => `stories/${story}-${i + 1}`)

export const sets: readonly PictureSet[] = [
  {
    to: 'src/wood/pictures',
    sheets: woodSheets,
    scenes: ['wood/inside-green', 'wood/inside-birch', 'wood/inside-plum', 'wood/inside-autumn', 'stories/treehouse-room'],
    sceneWidth: 1536,
  },
  {
    to: 'src/activities/story/pictures',
    sheets: {
      'stories/animals-1': ['mouse', 'dog', 'cow', 'frog'],
      'stories/animals-2': ['pig', 'hen', 'fox', 'cat'],
      'stories/things-1': ['cake', 'dish', 'rope', 'hat'],
      'stories/things-2': ['box', 'log', 'net', 'bone', 'bed'],
      'stories/things-3': ['bug', 'bus', 'van', 'shed'],
      'stories/things-4': ['snake', 'robe', 'rug', 'rose'],
    },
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
]
