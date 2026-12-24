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
  badge: '📛',
  ball: '🔴',
  basket: '🧺',
  bed: '🛏️',
  bee: '🐝',
  bell: '🔔',
  boat: '🚣',
  bone: '🦴',
  box: '📦',
  bug: '🐞',
  bus: '🚌',
  cake: '🎂',
  camel: '🐫',
  cat: '🐱',
  coat: '🧥',
  cow: '🐮',
  crab: '🦀',
  crow: '🐦‍⬛',
  cup: '🥤',
  dish: '🍽️',
  dog: '🐶',
  drum: '🥁',
  duck: '🦆',
  elk: '🫎',
  fawn: '🦌',
  fish: '🐟',
  flag: '🚩',
  fox: '🦊',
  frog: '🐸',
  fudge: '🍫',
  gate: '🚧',
  gerbil: '🐹',
  giraffe: '🦒',
  goat: '🐐',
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
  prince: '🤴',
  queen: '👸',
  rabbit: '🐰',
  robe: '👘',
  robot: '🤖',
  rope: '🪢',
  rose: '🌹',
  rug: '🟫',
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
  tiger: '🐯',
  toad: '🐸',
  tree: '🌳',
  truck: '🚚',
  van: '🚐',
}

export const pictureNames = Object.keys(STAND_INS)

export const standIn = (name: string): string => STAND_INS[name] ?? ''

/** The things a page names, in the order it names them, for a stand-in scene. */
export function thingsOn(page: StoryPage): string[] {
  const named = tokens(page.text).flatMap((token) => (token.word && token.word in STAND_INS ? token.word : []))
  return [...new Set(named)]
}
