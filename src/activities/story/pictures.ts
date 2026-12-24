import { pieceNamed } from '../pieces/pieces'
import { type Story, type StoryPage, tokens } from '../../content/story'

const files = import.meta.glob<string>('./pictures/*.webp', { eager: true, query: '?url', import: 'default' })

/** Made, but to be made again: the bus differs from the van only in color, and a question shows both. */
export const TO_REMAKE: ReadonlySet<string> = new Set(['bus'])

/** The picture of a thing by name. Undefined until it has been made and cut (`npm run pictures`), as for a page. */
export const pictureOf = (name: string): string | undefined =>
  TO_REMAKE.has(name) ? undefined : (files[`./pictures/${name}.webp`] ?? pieceNamed(name)?.file)

/** The picture of a story's page, counting pages from 0. */
export const pictureOfPage = (story: Story, page: number): string | undefined => pictureOf(`${story.id}-${page + 1}`)

/* Stand-ins for things whose picture is not made yet. They exist so the activity can be played, and are never final. */
const STAND_INS: Record<string, string> = {
  bed: '🛏️',
  bone: '🦴',
  box: '📦',
  bug: '🐞',
  bus: '🚌',
  cake: '🎂',
  cat: '🐱',
  cow: '🐮',
  dish: '🍽️',
  dog: '🐶',
  fox: '🦊',
  frog: '🐸',
  hat: '👒',
  hen: '🐔',
  log: '🪵',
  mouse: '🐭',
  net: '🥅',
  pig: '🐷',
  robe: '👘',
  rope: '🪢',
  rose: '🌹',
  rug: '🟫',
  shed: '🛖',
  snake: '🐍',
  sun: '☀️',
  van: '🚐',
}

export const pictureNames = Object.keys(STAND_INS)

export const standIn = (name: string): string => STAND_INS[name] ?? ''

/** The things a page names, in the order it names them, for a stand-in scene. */
export function thingsOn(page: StoryPage): string[] {
  const named = tokens(page.text).flatMap((token) => (token.word && token.word in STAND_INS ? token.word : []))
  return [...new Set(named)]
}
