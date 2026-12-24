import { pieceNamed } from '../pieces/pieces'
import { type Story, type StoryPage, tokens } from '../../content/story'

const files = import.meta.glob<string>('./pictures/*.webp', { eager: true, query: '?url', import: 'default' })

/* Things a question names whose cut-out is called something else, because sentences need it in more than one color. */
const CUT_OUTS: Record<string, string> = { ball: 'red-ball', boat: 'red-boat', coat: 'red-coat', leaf: 'green-leaf' }

/** The picture of a thing by name. Undefined until it has been made and cut (`npm run pictures`), as for a page. */
export const pictureOf = (name: string): string | undefined =>
  files[`./pictures/${name}.webp`] ?? pieceNamed(CUT_OUTS[name] ?? name)?.file

/** The picture of a story's page, counting pages from 0. */
export const pictureOfPage = (story: Story, page: number): string | undefined => pictureOf(`${story.id}-${page + 1}`)

/* Stand-ins for things whose picture is not made yet. They exist so the activity can be played, and are never final. */
const STAND_INS: Record<string, string> = {
  apple: '🍎',
  badge: '📛',
  baker: '👨‍🍳',
  ball: '🔴',
  basket: '🧺',
  beaver: '🦫',
  bed: '🛏️',
  bee: '🐝',
  beetle: '🪲',
  bell: '🔔',
  boat: '🚣',
  bone: '🦴',
  bottle: '🧴',
  box: '📦',
  bug: '🐞',
  bunnies: '🐇',
  bus: '🚌',
  cake: '🎂',
  camel: '🐫',
  candle: '🕯️',
  cat: '🐱',
  chair: '🪑',
  coat: '🧥',
  cow: '🐮',
  crab: '🦀',
  crow: '🐦‍⬛',
  cup: '🥤',
  deer: '🦌',
  dish: '🍽️',
  dog: '🐶',
  drum: '🥁',
  duck: '🦆',
  eggs: '🥚',
  elk: '🫎',
  farmer: '👩‍🌾',
  fawn: '🦌',
  fish: '🐟',
  flag: '🚩',
  flies: '🪰',
  fox: '🦊',
  frog: '🐸',
  fudge: '🍫',
  gate: '🚧',
  gerbil: '🐹',
  giraffe: '🦒',
  goat: '🐐',
  grape: '🍇',
  hare: '🐇',
  hat: '👒',
  hawk: '🦅',
  hedgehog: '🦔',
  hen: '🐔',
  hill: '⛰️',
  kitten: '🐈',
  leaf: '🍃',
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
  painter: '👩‍🎨',
  pickle: '🥒',
  peach: '🍑',
  pie: '🥧',
  pig: '🐷',
  plum: '🟣',
  pond: '💧',
  ponies: '🐎',
  puppies: '🐶',
  queen: '👸',
  rabbit: '🐰',
  river: '🏞️',
  robe: '👘',
  robot: '🤖',
  rope: '🪢',
  rose: '🌹',
  rug: '🟫',
  scarf: '🧣',
  seal: '🦭',
  shed: '🛖',
  sheep: '🐑',
  ship: '🚢',
  skunk: '🦨',
  sled: '🛷',
  snail: '🐌',
  snake: '🐍',
  sock: '🧦',
  suit: '🤵',
  sun: '☀️',
  swan: '🦢',
  table: '🪵',
  tiger: '🐯',
  toad: '🐸',
  tractor: '🚜',
  tree: '🌳',
  truck: '🚚',
  turtle: '🐢',
  van: '🚐',
  wreath: '🌿',
  wrench: '🔧',
}

export const pictureNames = Object.keys(STAND_INS)

export const standIn = (name: string): string => STAND_INS[name] ?? ''

/** The things a page names, in the order it names them, for a stand-in scene. */
export function thingsOn(page: StoryPage): string[] {
  const named = tokens(page.text).flatMap((token) => (token.word && token.word in STAND_INS ? token.word : []))
  return [...new Set(named)]
}
