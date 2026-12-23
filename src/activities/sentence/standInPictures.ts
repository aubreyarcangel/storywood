import type { Picture } from '../../content/types'

/**
 * STAND-IN pictures until the art is made. An emoji for each piece, and for each word in the name of a picture that will
 * be drawn whole. Only `ScenePicture` reads this, so the art replaces both.
 */
const EMOJI: Readonly<Record<string, string>> = {
  // Who
  bat: '🦇', bug: '🐞', cat: '🐈', clown: '🤡', cow: '🐄', dog: '🐕', fish: '🐟', fox: '🦊', hen: '🐔', kid: '🧒',
  man: '👨', mouse: '🐭', owl: '🦉', pig: '🐖', rat: '🐀', snake: '🐍',
  // Things
  bone: '🦴', cake: '🎂', can: '🥫', cane: '🦯', cap: '🧢', cape: '🦸', crown: '👑', dish: '🥣', fan: '🪭', gown: '👗',
  grape: '🍇', ham: '🍖', jam: '🍓', map: '🗺️', note: '📝', pan: '🍳', pen: '🖊️', pin: '📌', rake: '🧹', robe: '🥋',
  rope: '🪢', rose: '🌹', shell: '🐚', tape: '📼', yam: '🍠',
  // Places
  bag: '👜', bed: '🛏️', box: '📦', bus: '🚌', cave: '⛰️', cloud: '☁️', couch: '🛋️', cup: '🥤', gate: '⛩️', hat: '🎩',
  hole: '🕳️', house: '🏠', hut: '🛖', lake: '🏞️', log: '🪵', mat: '🟩', mud: '🟤', net: '🥅', plane: '✈️', plate: '🍽️',
  pole: '💈', pot: '🍲', rug: '🧶', shed: '🏚️', ship: '🚢', shop: '🏪', stone: '🪨', sun: '☀️', tub: '🛁', van: '🚐',
  web: '🕸️',
  // What they are like, and what they do
  brown: '🟫', red: '🟥', wet: '💧',
  ate: '😋', dash: '💨', dig: '⛏️', found: '🔍', hid: '🫥', made: '🧑‍🍳', nap: '💤', run: '🏃', sat: '🪑',
}

/** The emoji for a name such as *cat*, *wet-cat* or *dog-can-dig-in-mud*, in order. */
export function standInFor(name: string): string[] {
  return name.split('-').flatMap((word) => EMOJI[word] ?? [])
}

/** Two pictures with the same key look the same. */
export function standInKey(picture: Picture): string {
  if (picture.kind === 'drawn') return standInFor(picture.id).join(' ')
  return [...standInFor(picture.who), picture.relation, ...standInFor(picture.place)].join(' ')
}
