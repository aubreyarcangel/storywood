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
  anchor: '⚓',
  badge: '📛',
  ball: '🔴',
  barn: '🏚️',
  basket: '🧺',
  bed: '🛏️',
  bee: '🐝',
  bell: '🔔',
  bench: '🪑',
  boat: '🚣',
  bone: '🦴',
  box: '📦',
  bug: '🐞',
  bus: '🚌',
  bush: '🌿',
  cake: '🎂',
  camel: '🐫',
  cat: '🐱',
  chameleon: '🦎',
  coat: '🧥',
  cow: '🐮',
  crab: '🦀',
  crow: '🐦‍⬛',
  cup: '🥤',
  dish: '🍽️',
  dog: '🐶',
  dolphin: '🐬',
  drum: '🥁',
  duck: '🦆',
  ear: '👂',
  egg: '🥚',
  elephant: '🐘',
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
  gopher: '🦫',
  grass: '🌱',
  hat: '👒',
  hawk: '🦅',
  hedgehog: '🦔',
  hen: '🐔',
  hill: '⛰️',
  kitten: '🐈',
  knee: '🦵',
  lake: '🏞️',
  leaf: '🍃',
  log: '🪵',
  map: '🗺️',
  mice: '🐁',
  mitten: '🧤',
  mouse: '🐭',
  muffin: '🧁',
  net: '🥅',
  newt: '🦎',
  nose: '👃',
  note: '💌',
  octopus: '🐙',
  orange: '🍊',
  orchid: '🌸',
  owl: '🦉',
  panda: '🐼',
  pie: '🥧',
  pig: '🐷',
  plum: '🟣',
  pond: '💧',
  queen: '👸',
  rabbit: '🐰',
  robe: '👘',
  robot: '🤖',
  rock: '🪨',
  rope: '🪢',
  rose: '🌹',
  rug: '🟫',
  school: '🏫',
  seal: '🦭',
  shed: '🛖',
  sheep: '🐑',
  shell: '🐚',
  ship: '🚢',
  skunk: '🦨',
  sled: '🛷',
  sleigh: '🛷',
  sloth: '🦥',
  snail: '🐌',
  snake: '🐍',
  sock: '🧦',
  suit: '🤵',
  sun: '☀️',
  swan: '🦢',
  tail: '🐒',
  tent: '⛺',
  thumb: '👍',
  tiger: '🐯',
  toad: '🐸',
  tree: '🌳',
  truck: '🚚',
  trunk: '🐘',
  van: '🚐',
  wagon: '🛒',
}

export const pictureNames = Object.keys(STAND_INS)

export const standIn = (name: string): string => STAND_INS[name] ?? ''

/** The things a page names, in the order it names them, for a stand-in scene. */
export function thingsOn(page: StoryPage): string[] {
  const named = tokens(page.text).flatMap((token) => (token.word && token.word in STAND_INS ? token.word : []))
  return [...new Set(named)]
}
