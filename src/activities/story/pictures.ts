import { tokens, type StoryPage } from '../../content/story'

/* Stand-ins until the owner makes the art. They exist so the activity can be played, and are never final. */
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
