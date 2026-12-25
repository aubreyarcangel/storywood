import { pieceNamed } from '../pieces/pieces'
import { type Story, type StoryPage, tokens } from '../../content/story'

const files = import.meta.glob<string>('./pictures/*.webp', { eager: true, query: '?url', import: 'default' })

/* Things a question names whose cut-out is called something else: sentences need it in more than one color, or one stands for several. */
const CUT_OUTS: Record<string, string> = {
  badge: 'gold-badge',
  ball: 'red-ball',
  boat: 'red-boat',
  book: 'green-book',
  boot: 'red-boot',
  candy: 'purple-candy',
  coat: 'red-coat',
  flags: 'flag',
  key: 'red-key',
  leaf: 'green-leaf',
  mitten: 'red-mitten',
  socks: 'sock',
  suit: 'blue-suit',
}

/** The picture of a thing by name. Undefined until it has been made and cut (`npm run pictures`), as for a page. */
export const pictureOf = (name: string): string | undefined =>
  files[`./pictures/${name}.webp`] ?? pieceNamed(CUT_OUTS[name] ?? name)?.file

/** The picture of a story's page, counting pages from 0. */
export const pictureOfPage = (story: Story, page: number): string | undefined => pictureOf(`${story.id}-${page + 1}`)

/** The small copy of a story's first page, for the shelf, where every finished story shows at once. */
export const coverOf = (story: Story): string | undefined => files[`./pictures/${story.id}-1-small.webp`] ?? pictureOfPage(story, 0)

/* Stand-ins for things whose picture is not made yet. They exist so the activity can be played, and are never final. */
const STAND_INS: Record<string, string> = {
  badge: '📛',
  ball: '🔴',
  barn: '🏠',
  basket: '🧺',
  bed: '🛏️',
  bee: '🐝',
  bell: '🔔',
  bells: '🔔',
  bird: '🐦',
  boat: '⛵',
  bone: '🦴',
  book: '📗',
  boot: '🥾',
  box: '📦',
  broom: '🧹',
  bug: '🐞',
  bus: '🚌',
  cake: '🎂',
  camel: '🐫',
  candy: '🍬',
  cat: '🐱',
  coat: '🧥',
  corn: '🌽',
  cow: '🐮',
  crab: '🦀',
  crow: '🐦‍⬛',
  cub: '🐻',
  cup: '🥤',
  dish: '🍽️',
  dog: '🐶',
  donkey: '🫏',
  drum: '🥁',
  duck: '🦆',
  elk: '🫎',
  fawn: '🦌',
  fish: '🐟',
  flag: '🚩',
  flags: '🚩',
  fox: '🦊',
  frog: '🐸',
  fudge: '🍫',
  gate: '🚧',
  gerbil: '🐹',
  giraffe: '🦒',
  goat: '🐐',
  goose: '🪿',
  hat: '👒',
  hawk: '🦅',
  hedgehog: '🦔',
  hen: '🐔',
  hill: '⛰️',
  horse: '🐴',
  jam: '🍓',
  key: '🔑',
  kite: '🪁',
  kitten: '🐈',
  leaf: '🍃',
  lights: '💡',
  log: '🪵',
  mice: '🐁',
  mitten: '🧤',
  moose: '🫎',
  mouse: '🐭',
  muffin: '🧁',
  net: '🥅',
  newt: '🦎',
  note: '💌',
  orange: '🍊',
  owl: '🦉',
  pie: '🥧',
  pig: '🐷',
  plum: '🟣',
  pond: '💧',
  pool: '💦',
  rabbit: '🐰',
  robe: '👘',
  robot: '🤖',
  rock: '🪨',
  roof: '🏘️',
  rope: '🪢',
  rose: '🌹',
  rug: '🟫',
  seal: '🦭',
  shark: '🦈',
  shed: '🛖',
  sheep: '🐑',
  shell: '🐚',
  ship: '🚢',
  skunk: '🦨',
  sky: '🌤️',
  sled: '🛷',
  snail: '🐌',
  snake: '🐍',
  sock: '🧦',
  socks: '🧦',
  spoon: '🥄',
  stork: '🕊️',
  suit: '🥼',
  sun: '☀️',
  tent: '⛺',
  tiger: '🐯',
  toad: '🐸',
  tree: '🌳',
  truck: '🚚',
  turkey: '🦃',
  van: '🚐',
}

export const pictureNames = Object.keys(STAND_INS)

export const standIn = (name: string): string => STAND_INS[name] ?? ''

/** The things a page names, in the order it names them, for a stand-in scene. */
export function thingsOn(page: StoryPage): string[] {
  const named = tokens(page.text).flatMap((token) => (token.word && token.word in STAND_INS ? token.word : []))
  return [...new Set(named)]
}
