import { readdirSync } from 'node:fs'

const ages = (creature: string) => [`${creature}-hatching`, `${creature}-baby`, `${creature}-grown`]

/** What is on a sheet, from left to right: one row, or an upper and a lower one. What is named `~` is not cut. */
export type Names = readonly string[] | readonly (readonly string[])[]

/** A picture made by repeating another. */
export interface Several {
  of: string
  count: number
  /** Friends sit close, overlapping. Things in a row are apart. */
  as: 'friends' | 'row' | 'stack'
}

/** Pictures for one part of the app. They are named by where they are in `docs/art/`, whose `.md` files hold the prompts. */
export interface PictureSet {
  /** The folder the cut pictures go in. */
  to: string
  sheets: Readonly<Record<string, Names>>
  /** Whole pictures in a grid of two rows, with the names along each row in turn. */
  cards?: Readonly<Record<string, readonly string[]>>
  several?: Readonly<Record<string, Several>>
  /** Pictures that are kept whole. */
  scenes: readonly string[]
  /** Scenes and cards wider than this are made smaller. */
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
  'creatures/creature-frog': ages('frog'),
  'creatures/creature-elephant': ages('elephant'),
  'creatures/creature-puffin': ages('puffin'),
  'creatures/creature-camel': ages('camel'),
  'creatures/creature-skunk': ages('skunk'),
  'creatures/creature-squirrel': ages('squirrel'),
  'creatures/creature-whale': ages('whale'),
  'creatures/creature-wallaby': ages('wallaby'),
  'creatures/creature-ducklings': ages('ducklings'),
  'creatures/creature-foxes': ages('foxes'),
  'creatures/creature-hippo': ages('hippo'),
  'creatures/creature-bee': ages('bee'),
  'creatures/creature-seal': ages('seal'),
  'creatures/creature-snail': ages('snail'),
  'creatures/creature-goat': ages('goat'),
  'creatures/creature-crow': ages('crow'),
  'creatures/creature-starling': ages('starling'),
  'creatures/creature-red-panda': ages('red-panda'),
  'creatures/creature-chimp': ages('chimp'),
  'creatures/creature-dog': ages('dog'),
  'creatures/creature-cub': ages('cub'),
  'creatures/creature-hen': ages('hen'),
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
      ...pages('the-band-on-the-hill', 10),
      ...pages('the-pink-thing', 10),
      ...pages('a-box-for-hen', 10),
      ...pages('three-sheep', 10),
      ...pages('snail-mail', 10),
      ...pages('pig-and-the-wind', 10),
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
      'stories/friends-1': ['elk', 'flag'],
      // The grown ones of the wood's creatures.
      'wood/creature-owl': ['~', '~', 'owl'],
      'creatures/creature-duck': ['~', '~', 'duck'],
      'creatures/creature-chick': ['~', '~', 'chick'],
      'creatures/creature-moth': ['~', '~', 'moth'],
      'creatures/creature-mule': ['~', '~', 'mule'],
      'wood/creature-sheep': ['~', '~', 'sheep'],
      'creatures/creature-skunk': ['~', '~', 'skunk'],
      'creatures/creature-whale': ['~', '~', 'whale'],
      'creatures/creature-bee': ['~', '~', 'bee'],
      'creatures/creature-seal': ['~', '~', 'seal'],
      'creatures/creature-snail': ['~', '~', 'snail'],
      'creatures/creature-goat': ['~', '~', 'goat'],
      'creatures/creature-crow': ['~', '~', 'crow'],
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
      'wood/nest': ['nest', '~', '~'],
      'wood/ponds': ['pond', '~'],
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
      'pieces/animals-4': [['crab', 'ant', 'squid', 'cub'], ['toad', 'doe', 'white-cat', 'white-mouse']],
      'pieces/people-2': [['she', '~', 'queen', 'doll'], ['white-duck', 'black-duck', 'gift', 'plant']],
      'pieces/things-5': [['drum', 'plum', 'peach', 'seed'], ['whisk', 'quill', 'wheel', 'loaf']],
      'pieces/things-6': [['soap', 'tall-lamp', 'brush', 'tall-hat'], ['white-sock', 'red-coat', 'red-dress', 'green-dress']],
      'pieces/colors-7': [['bell', 'red-bell', 'black-bell', 'green-bell'], ['red-flag', 'black-flag', 'red-belt', 'black-belt']],
      'pieces/colors-8': [['black-cap', 'pink-cap', 'green-cap', 'gray-cap'], ['black-hat', 'white-hat', 'green-hat', 'gray-hat']],
      'pieces/colors-9': [['red-ball', 'black-ball', 'pink-cup', 'green-cup'], ['red-box', 'black-box', 'red-shell', 'red-bowl']],
      'pieces/colors-10': [['green-leaf', 'red-leaf', 'green-bowl', 'pail'], ['red-boat', 'green-boat', 'pink-quilt', 'black-quilt']],
      'places/more-1': [['sled', 'tent', 'desk'], ['raft', 'sand', 'hill']],
      'places/more-2': [['grass', 'glass', 'bunk'], ['trunk', 'trunk-shut', 'tank']],
      'places/more-3': [['sink', 'wall', 'tree'], ['beach', 'seat', 'train']],
      'places/more-4': ['tray', 'road', 'snow'],
    },
    several: {
      cats: { of: 'cat', count: 2, as: 'friends' },
      dogs: { of: 'dog', count: 2, as: 'friends' },
      ducks: { of: 'duck', count: 2, as: 'friends' },
      frogs: { of: 'frog', count: 2, as: 'friends' },
      pigs: { of: 'pig', count: 2, as: 'friends' },
      hens: { of: 'hen', count: 2, as: 'friends' },
      hats: { of: 'hat', count: 2, as: 'row' },
      bones: { of: 'bone', count: 2, as: 'row' },
      rocks: { of: 'rock', count: 2, as: 'row' },
      shells: { of: 'shell', count: 2, as: 'row' },
      bells: { of: 'bell', count: 2, as: 'row' },
      kites: { of: 'kite', count: 2, as: 'row' },
      cakes: { of: 'cake', count: 2, as: 'row' },
      cups: { of: 'cup', count: 2, as: 'row' },
      dresses: { of: 'red-dress', count: 2, as: 'row' },
      drums: { of: 'drum', count: 2, as: 'row' },
      foxes: { of: 'fox', count: 2, as: 'friends' },
      boxes: { of: 'box', count: 2, as: 'row' },
      dishes: { of: 'dish', count: 2, as: 'stack' },
      brushes: { of: 'brush', count: 2, as: 'row' },
      seeds: { of: 'seed', count: 3, as: 'row' },
      'red-boxes': { of: 'red-box', count: 2, as: 'row' },
      'black-boxes': { of: 'black-box', count: 2, as: 'row' },
      'two-seeds': { of: 'seed', count: 2, as: 'row' },
      'three-seeds': { of: 'seed', count: 3, as: 'row' },
      'three-shells': { of: 'shell', count: 3, as: 'row' },
    },
    scenes: [],
    sceneWidth: 0,
  },
  {
    // The sentences whose pictures are drawn whole.
    to: 'src/activities/sentence/pictures',
    sheets: {},
    cards: {
      'cards/start-blends-9': ['frog-and-crab-swim', 'frog-and-duck-swim', 'frog-and-crab-clap', 'pig-and-crab-swim'],
      'cards/start-blends-10': ['cat-can-clap-with-frog', 'crab-can-clap-with-frog', 'cat-can-swim-with-frog', 'cat-can-clap-with-dog'],
      'cards/end-blends-9': ['cat-can-jump-on-bed', 'dog-can-jump-on-bed', 'cat-can-nap-on-bed', 'cat-can-jump-on-raft'],
      'cards/end-blends-10': ['kid-has-milk-and-pig-has-plum', 'kid-has-jam-and-pig-has-plum', 'kid-has-milk-and-chimp-has-plum', 'kid-has-milk-and-pig-has-cake'],
      'cards/ff-9': ['dog-can-smell-rose', 'frog-can-smell-rose', 'dog-can-pick-rose', 'dog-can-smell-cake'],
      'cards/ff-10': ['dog-and-duck-ran-up-hill', 'pig-and-duck-ran-up-hill', 'dog-and-frog-ran-up-hill', 'dog-and-duck-ran-up-slide'],
      'cards/c_or_k-9': ['cow-can-kiss-cat', 'king-can-kiss-cat', 'cow-can-ride-cat', 'cow-can-kiss-kid'],
      'cards/c_or_k-10': ['cat-and-kid-nap-on-couch', 'cow-and-kid-nap-on-couch', 'cat-and-kid-sing-on-couch', 'cat-and-kid-nap-on-raft'],
      'cards/nk-9': ['skunk-can-drink-milk', 'cow-can-drink-milk', 'duck-can-drink-milk', 'skunk-can-hug-milk'],
      'cards/nk-10': ['king-and-skunk-wink-at-clown', 'cow-and-skunk-wink-at-clown', 'king-and-duck-wink-at-clown', 'king-and-skunk-wink-at-frog'],
      'cards/qu-9': ['duck-can-quack-at-squid', 'duck-can-quack-at-frog', 'duck-can-quack-at-king', 'chick-can-quack-at-squid'],
      'cards/qu-10': ['quick-fox-ran-up-hill-with-quilt', 'quick-chimp-ran-up-hill-with-quilt', 'quick-fox-ran-up-slide-with-quilt', 'quick-fox-ran-up-hill-with-kite'],
      'cards/wh-9': ['whale-can-swim-with-duck', 'frog-can-swim-with-duck', 'whale-can-sing-with-duck', 'whale-can-swim-with-crab'],
      'cards/wh-10': ['king-can-mix-cake-with-whisk', 'clown-can-mix-cake-with-whisk', 'king-can-mix-jam-with-whisk', 'king-can-mix-cake-with-stick'],
      'cards/all-9': ['dog-and-cub-kick-ball', 'duck-and-cub-kick-ball', 'dog-and-cat-kick-ball', 'dog-and-cub-kick-rock'],
      'cards/all-10': ['kid-can-jump-up-on-small-wall', 'cub-can-jump-up-on-small-wall', 'kid-can-sit-up-on-small-wall', 'kid-can-jump-up-on-tall-wall'],
      'cards/s_end-9': ['dogs-and-cats-nap-in-sun', 'dog-and-cats-nap-in-sun', 'dogs-and-hens-nap-in-sun', 'dogs-and-cats-run-in-sun'],
      'cards/s_end-10': ['ducks-and-frogs-swim-in-lake', 'dogs-and-frogs-swim-in-lake', 'ducks-and-frog-swim-in-lake', 'ducks-and-frogs-jump-in-lake'],
      'cards/es_end-9': ['foxes-munch-lunch-on-bench', 'fox-munch-lunch-on-bench', 'hens-munch-lunch-on-bench', 'foxes-munch-lunch-on-raft'],
      'cards/es_end-10': ['foxes-and-frogs-jump-on-boxes', 'dogs-and-frogs-jump-on-boxes', 'foxes-and-frogs-nap-on-boxes', 'foxes-and-frogs-jump-on-box'],
      'cards/open-5': ['we-nap-in-tent', 'he-nap-in-tent', 'we-sing-in-tent', 'we-nap-in-bus'],
      'cards/open-6': ['he-said-hi-to-duck', 'she-said-hi-to-duck', 'he-said-hi-to-frog', 'he-said-hi-to-pig'],
      'cards/open-7': ['we-go-down-slide', 'he-go-down-slide', 'we-go-down-hill', 'we-go-down-path'],
      'cards/open-8': ['she-can-hop-and-he-can-clap', 'we-can-hop-and-he-can-clap', 'she-can-nap-and-he-can-clap', 'she-can-hop-and-he-can-sing'],
      'cards/open-9': ['we-had-so-much-jam', 'she-had-so-much-jam', 'he-had-so-much-jam', 'we-had-so-much-cake'],
      'cards/open-10': ['he-can-hug-dog-and-she-can-hug-cat', 'we-can-hug-dog-and-she-can-hug-cat', 'he-can-hug-duck-and-she-can-hug-cat', 'he-can-hug-dog-and-she-can-hug-cub'],
      'cards/ee-9': ['sheep-can-sleep-in-tree', 'bee-can-sleep-in-tree', 'sheep-can-sing-in-tree', 'sheep-can-sleep-in-tent'],
      'cards/ee-10': ['king-and-queen-feed-sheep', 'kid-and-queen-feed-sheep', 'king-and-queen-hug-sheep', 'king-and-queen-feed-duck'],
      'cards/ea-9': ['cat-and-seal-eat-peach', 'cat-and-sheep-eat-peach', 'cat-and-seal-pick-peach', 'cat-and-seal-eat-cake'],
      'cards/ea-10': ['king-and-queen-dream-on-beach', 'king-and-bee-dream-on-beach', 'king-and-queen-sing-on-beach', 'king-and-queen-dream-on-bench'],
      'cards/ai-9': ['duck-can-play-in-rain', 'snail-can-play-in-rain', 'duck-can-nap-in-rain', 'duck-can-play-in-tent'],
      'cards/ai-10': ['king-and-queen-wait-for-train', 'king-and-snail-wait-for-train', 'king-and-queen-sing-for-train', 'king-and-queen-wait-for-bus'],
      'cards/oa-9': ['toad-can-float-in-lake', 'goat-can-float-in-lake', 'toad-can-jump-in-lake', 'toad-can-float-in-tub'],
      'cards/oa-10': ['goat-and-toad-eat-toast', 'snail-and-toad-eat-toast', 'goat-and-seal-eat-toast', 'goat-and-toad-eat-cake'],
      'cards/ow-9': ['doe-and-crow-play-in-snow', 'dog-and-crow-play-in-snow', 'doe-and-crow-nap-in-snow', 'doe-and-crow-play-in-rain'],
      'cards/ow-10': ['cub-can-throw-ball-to-crow', 'cow-can-throw-ball-to-crow', 'cub-can-kick-ball-to-crow', 'cub-can-throw-bowl-to-crow'],
      'cards/ing_end-1': ['cat-is-jumping', 'dog-is-jumping', 'cat-is-singing', 'dog-is-singing', 'cat-is-sleeping', 'dog-is-sleeping'],
      'cards/ing_end-3': ['pig-is-fishing', 'seal-is-fishing', 'pig-is-eating', 'seal-is-eating', 'pig-is-drinking', 'seal-is-drinking'],
      'cards/ing_end-5': ['queen-is-kicking-ball', 'king-is-kicking-ball', 'queen-is-throwing-ball', 'king-is-throwing-ball', 'queen-is-kicking-bell', 'king-is-throwing-bell'],
      'cards/ing_end-7': ['duck-is-sleeping-in-nest', 'crow-is-sleeping-in-nest', 'duck-is-singing-in-nest', 'duck-is-sleeping-in-boat'],
      'cards/ing_end-8': ['sheep-is-eating-grass', 'goat-is-eating-grass', 'sheep-is-smelling-grass', 'sheep-is-eating-leaf'],
      'cards/ing_end-9': ['it-is-raining-on-tent', 'it-is-snowing-on-tent', 'it-is-raining-on-train', 'it-is-raining-on-boat'],
      'cards/ing_end-10': ['frog-and-duck-are-playing-in-snow', 'dog-and-duck-are-playing-in-snow', 'frog-and-duck-are-sleeping-in-snow', 'frog-and-duck-are-playing-in-sand'],
      'cards/ed_end-8': ['kid-painted-tree', 'king-painted-tree', 'kid-planted-tree', 'kid-painted-train'],
      'cards/ed_end-9': ['queen-filled-bowl-with-milk', 'crow-filled-bowl-with-milk', 'queen-licked-bowl-with-milk', 'queen-filled-bowl-with-jam'],
    },
    scenes: made('sentences'),
    sceneWidth: 560,
  },
]
