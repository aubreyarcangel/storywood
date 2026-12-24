import type { Picture } from '../../content/types'

/**
 * STAND-IN pictures, for when a picture is not made yet or does not load. An emoji for each piece, and for each word in the
 * name of a picture that is drawn whole.
 */
const EMOJI: Readonly<Record<string, string>> = {
  // Who
  bat: '🦇', bug: '🐞', cat: '🐈', clown: '🤡', cow: '🐄', dog: '🐕', fish: '🐟', fox: '🦊', hen: '🐔', kid: '🧒',
  man: '👨', mouse: '🐭', owl: '🦉', pig: '🐖', rat: '🐀', snake: '🐍',
  chick: '🐥', chimp: '🐒', duck: '🦆', king: '🤴', moth: '🦋', mule: '🫏',
  ant: '🐜', frog: '🐸', crab: '🦀', cub: '🐻', skunk: '🦨', squid: '🦑',
  // Things
  bone: '🦴', cake: '🎂', can: '🥫', cane: '🦯', cap: '🧢', cape: '🦸', crown: '👑', dish: '🥣', fan: '🪭', gown: '👗',
  grape: '🍇', ham: '🍖', jam: '🍓', map: '🗺️', note: '📝', pan: '🍳', pen: '🖊️', pin: '📌', rake: '🧹', robe: '🥋',
  rope: '🪢', rose: '🌹', shell: '🐚', tape: '📼', yam: '🍠',
  block: '🧱', chip: '🍟', clock: '🕰️', cube: '🧊', flute: '🪈', kite: '🪁', lime: '🍋‍🟩', lock: '🔒', ring: '💍', rock: '🗿',
  sock: '🧦', stick: '🥢', tube: '🧴',
  bell: '🔔', belt: '➰', doll: '🪆', dress: '👚', drum: '🥁', flag: '🚩', gift: '🎁', lamp: '💡', milk: '🥛', plant: '🪴', plum: '🟣',
  quill: '🪶', quilt: '🟪',
  // Places
  bag: '👜', bed: '🛏️', box: '📦', bus: '🚌', cave: '⛰️', cloud: '☁️', couch: '🛋️', cup: '🥤', gate: '⛩️', hat: '🎩',
  hole: '🕳️', house: '🏠', hut: '🛖', lake: '🏞️', log: '🪵', mat: '🟩', mud: '🟤', net: '🥅', plane: '✈️', plate: '🍽️',
  pole: '💈', pot: '🍲', rug: '🧶', shed: '🏚️', ship: '🚢', shop: '🏪', stone: '🪨', sun: '☀️', tub: '🛁', van: '🚐',
  web: '🕸️',
  bath: '🚿', bench: '💺', bike: '🚲', chest: '🧰', hive: '🐝', path: '🛤️', slide: '🛝', swing: '🎠', truck: '🚚',
  bunk: '🛌', desk: '🗄️', glass: '🥃', grass: '🌿', hill: '🌄', nest: '🪺', pond: '🪷', raft: '🚣', sand: '🏖️', sink: '🚰', sled: '🛷',
  tank: '🐠', tent: '⛺', trunk: '🧳',
  // What they are like, and what they do
  brown: '🟫', red: '🟥', wet: '💧',
  black: '⬛', cute: '🥰', long: '📏', thick: '🟰', thin: '〰️',
  ate: '😋', dash: '💨', dig: '⛏️', found: '🔍', hid: '🫥', made: '🧑‍🍳', nap: '💤', run: '🏃', sat: '🪑',
  down: '⬇️', go: '🏁', hide: '🙈', lick: '👅', like: '❤️', lunch: '🥪', make: '🧑‍🍳', munch: '😋', pick: '🫳', ran: '🏃', ride: '🏇',
  sang: '🎶', clap: '👏', drink: '🧋', hug: '🤗', jump: '🤸', kiss: '😘', pink: '🩷', quack: '🗯️', quick: '⚡', smell: '👃', swim: '🏊', wink: '😉', sing: '🎤', tune: '🎵', up: '⬆️',
}

/** The emoji for a name such as *cat*, *wet-cat* or *dog-can-dig-in-mud*, in order. */
export function standInFor(name: string): string[] {
  const words = name.split('-')
  // In *dog-can-dig-in-sun* it is not the can on a shelf, which only ever ends a name.
  return words.flatMap((word, i) => (word === 'can' && i < words.length - 1 ? [] : (EMOJI[word] ?? [])))
}

/** Two pictures with the same key look the same. */
export function standInKey(picture: Picture): string {
  if (picture.kind === 'drawn') return standInFor(picture.id).join(' ')
  return [...standInFor(picture.who), picture.relation, ...standInFor(picture.place)].join(' ')
}
