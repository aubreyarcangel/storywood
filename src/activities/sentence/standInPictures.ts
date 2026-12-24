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
  bee: '🐝', crow: '🐦‍⬛', doe: '🦌', goat: '🐐', he: '👨', queen: '👸', seal: '🦭', sheep: '🐑', she: '👩', snail: '🐌', toad: '🐊', we: '👯', whale: '🐋',
  // Things
  bone: '🦴', cake: '🎂', can: '🥫', cane: '🦯', cap: '🧢', cape: '🦸', crown: '👑', dish: '🥣', fan: '🪭', gown: '👗',
  grape: '🍇', ham: '🍖', jam: '🍓', map: '🗺️', note: '📝', pan: '🍳', pen: '🖊️', pin: '📌', rake: '🧹', robe: '🥋',
  rope: '🪢', rose: '🌹', shell: '🐚', tape: '📼', yam: '🍠',
  block: '🧱', chip: '🍟', clock: '🕰️', cube: '🧊', flute: '🪈', kite: '🪁', lime: '🍋‍🟩', lock: '🔒', ring: '💍', rock: '🗿',
  sock: '🧦', stick: '🥢', tube: '🧴',
  bell: '🔔', belt: '➰', doll: '🪆', dress: '👚', drum: '🥁', flag: '🚩', gift: '🎁', lamp: '💡', milk: '🥛', plant: '🪴', plum: '🟣',
  quill: '🪶', quilt: '🟪',
  ball: '⚽', boat: '⛵', bowl: '🥣', brush: '🖌️', coat: '🧥', leaf: '🍃', loaf: '🍞', pail: '🪣', peach: '🍑', seed: '🌱', soap: '🧼', whisk: '🍴', wheel: '🛞',
  // Places
  bag: '👜', bed: '🛏️', box: '📦', bus: '🚌', cave: '⛰️', cloud: '☁️', couch: '🛋️', cup: '🥤', gate: '⛩️', hat: '🎩',
  hole: '🕳️', house: '🏠', hut: '🛖', lake: '🏞️', log: '🪵', mat: '🟩', mud: '🟤', net: '🥅', plane: '✈️', plate: '🍽️',
  pole: '💈', pot: '🍲', rug: '🧶', shed: '🏚️', ship: '🚢', shop: '🏪', stone: '🪨', sun: '☀️', tub: '🛁', van: '🚐',
  web: '🕸️',
  bath: '🚿', bench: '💺', bike: '🚲', chest: '🧰', hive: '🐝', path: '🛤️', slide: '🛝', swing: '🎠', truck: '🚚',
  bunk: '🛌', desk: '🗄️', glass: '🥃', grass: '🌿', hill: '🌄', nest: '🪺', pond: '🪷', raft: '🚣', sand: '🏖️', sink: '🚰', sled: '🛷',
  tank: '🐠', tent: '⛺', trunk: '🧳',
  beach: '⛱️', rain: '🌧️', road: '🛣️', seat: '🪑', snow: '❄️', train: '🚂', tray: '🧇', tree: '🌳', wall: '🧱',
  // What they are like, and what they do
  brown: '🟫', red: '🟥', wet: '💧',
  black: '⬛', cute: '🥰', long: '📏', thick: '🟰', thin: '〰️',
  ate: '😋', dash: '💨', dig: '⛏️', found: '🔍', hid: '🫥', made: '🧑‍🍳', nap: '💤', run: '🏃', sat: '🪑',
  down: '⬇️', go: '🏁', hide: '🙈', lick: '👅', like: '❤️', lunch: '🥪', make: '🧑‍🍳', munch: '😋', pick: '🫳', ran: '🏃', ride: '🏇',
  sang: '🎶', eating: '🍴', drinking: '🧋', fishing: '🎣', jumping: '🤸', kicking: '🦵', playing: '🎲', raining: '🌧️', singing: '🎤', sleeping: '💤', smelling: '👃', snowing: '❄️', throwing: '🤾',
  dream: '💭', eat: '🍴', feed: '🥣', filled: '🫗', float: '🛟', gray: '🩶', green: '🟩', hi: '👋', hop: '🐇', kick: '🦵', licked: '👅', mix: '🥣', painted: '🎨', planted: '🌱', play: '🎲', sit: '🪑',
  sleep: '💤', small: '🔹', tall: '🔺', throw: '🤾', toast: '🍞', two: '2️⃣', three: '3️⃣', wait: '⌚', white: '⬜', clap: '👏', drink: '🧋', hug: '🤗', jump: '🤸', kiss: '😘', pink: '🩷', quack: '🗯️', quick: '⚡', smell: '👃', swim: '🏊', wink: '😉', sing: '🎤', tune: '🎵', up: '⬆️',
  string: '➿', stream: '💦', street: '🚏', splash: '🌊', scrub: '🫧', light: '🔦', night: '🌃', bright: '🌟', fly: '🪰', sky: '🌌', dry: '♨️', drag: '🪝', child: '👦', gold: '🟨', hold: '🤲', find: '🔎', behind: '🔙',
  car: '🚗', star: '⭐', jar: '🫙', barn: '🛖', cart: '🛒', shark: '🦈', scarf: '🧣', yarn: '🧵', bark: '💬', park: '🅿️', farm: '🚜', corn: '🌽', horn: '📯', fork: '🍽️', horse: '🐎', stork: '🦩', fort: '🏰', porch: '🏡', sort: '🗂️',
  oar: '🛶', board: '🏄', store: '🏬', shore: '🐚', snore: '😴', roar: '📣', bird: '🐦', girl: '👧', shirt: '👕', skirt: '🩳', nurse: '🧑‍⚕️', purse: '👛', fern: '🌾', twirl: '💃', surf: '🏄',
  candy: '🍬', jelly: '🍇', key: '🔑', donkey: '🫏', turkey: '🦃', hockey: '🏒', card: '🃏', silly: '🤪', party: '🎉', cupcake: '🧁', starfish: '🌟', pancake: '🥞', popcorn: '🍿', raincoat: '🧥', snowman: '⛄', backpack: '🎒', sandbox: '⏳', bathtub: '🛀', snowball: '⚪', sunset: '🌇', rainbow: '🌈',
  moon: '🌙', spoon: '🥄', boot: '👢', broom: '🧹', goose: '🪿', moose: '🫎', roof: '🛕', pool: '🏊', stool: '🪑', sweep: '🧽', room: '🚪', book: '📕', football: '🏈', wood: '🪵', wool: '🐑', cook: '🧑‍🍳', look: '👀', took: '🫴', cookbook: '📖',
  boy: '👦', cowboy: '🤠', coin: '🪙', toy: '🧸', soil: '🟫', point: '👉', join: '🤝',
  fawn: '🦌', hawk: '🦅', lawn: '🌱', straw: '🥤', shawl: '🧣', yawn: '🥱', draw: '✏️',
  salt: '🧂', walnut: '🌰', chalk: '🖍️', sidewalk: '🚸', beanstalk: '🌿', walk: '🚶', talk: '💬',
  newt: '🦎', bluebird: '🐦', blue: '🟦', fruit: '🍎', glue: '🧴', suit: '🤵', threw: '🤾', chew: '😋',
  pie: '🥧', cookie: '🍪', tie: '👔', magpie: '🐦‍⬛', field: '🌾', bake: '🧑‍🍳',
  patch: '🔲', kitchen: '🍽️', hutch: '🏠', catch: '🧤', stretch: '🙆',
  badge: '🎖️', badger: '🦡', hedgehog: '🦔', fudge: '🍫', bridge: '🌉', fridge: '🧊', lodge: '🏕️', nudge: '🫸',
  mice: '🐭🐭', prince: '🤴', princess: '👸', rice: '🍚', juice: '🧃', pencil: '✏️', fence: '🚧', ice: '🧊', dance: '💃', race: '🏁',
  giraffe: '🦒', gerbil: '🐹', gem: '💎', orange: '🍊', stage: '🎭', large: '🔶',
  rabbit: '🐰', bunny: '🐇', kitten: '🐱', puppy: '🐶', puppet: '🧦', mitten: '🧤', muffin: '🧁', magnet: '🧲', helmet: '⛑️', basket: '🧺', napkin: '⬜', picnic: '🧺', tennis: '🎾',
  tiger: '🐯', robot: '🤖', camel: '🐫', lady: '👩', lemon: '🍋', melon: '🍈', wagon: '🛒', cabin: '🛖', river: '🏞️', tiny: '🔸', music: '🎵', pilot: '🧑‍✈️', baby: '👶', wave: '👋',
  lamb: '🐏', comb: '🪮', whistle: '😗', crumbs: '🟤', thistle: '🌸', climb: '🧗',
  phone: '📱', elephant: '🐘', dolphin: '🐬', trophy: '🏆', photo: '🖼️', laugh: '😄',
  anchor: '⚓', orchid: '🌸', chameleon: '🦎', school: '🏫', mechanic: '🧑‍🔧', chorus: '🎼',
  sleigh: '🎿', eight: '8️⃣', neigh: '💬', weigh: '⚖️',
  bought: '🛍️', taught: '🧑‍🏫', tickled: '🪶', brought: '🫴', daughter: '👧', thought: '💭',
  unzipped: '👐', zipped: '🤐', unlocked: '🔓', locked: '🔒', unwrapped: '🎊', unfolded: '⬜', folded: '🔽', unplugged: '📴', plugged: '🔌', unrolled: '📜', rolled: '🌀', peeled: '🍌', unpack: '📤', disappear: '✨',
  reuse: '♻️', heat: '♨️',
  colorful: '🌈', spotted: '🔴', playful: '🎲', sleeveless: '🎽', striped: '🦓', cloudless: '☀️', cloudy: '☁️', cheerful: '😀', joyful: '😀', sleepy: '😴',
  loudly: '🔊', softly: '🔉', quickly: '⚡',
  fitness: '🏋️', fluffy: '☁️', feel: '✋', soft: '🪶', showed: '🎁', kindness: '💗', see: '👀', dark: '⬛',
  asleep: '💤', awake: '👀', around: '🔄', across: '↔️', under: '⬇️',
  apple: '🍎', bottle: '🍼', candle: '🕯️', pickle: '🥒', turtle: '🐢', beetle: '🪲', table: '🔲', puddle: '💧', paddle: '🛶', paint: '🎨', juggle: '🤹', purple: '🟪',
  hopping: '🐇', napping: '💤', mopping: '🧽', painting: '🎨', skating: '⛸️', waving: '👋', winking: '😉', diving: '🤿', sliding: '🛝', running: '🏃', biking: '🚲', hiking: '🥾', racing: '🏁', making: '🧑‍🍳', hiding: '🙈',
  taller: '🔺', tallest: '🔺', smaller: '🔹', smallest: '🔹', bigger: '🔶', biggest: '🔶', higher: '⬆️', lower: '⬇️', slower: '🦥', faster: '⚡', egg: '🥚',
  pony: '🎠', ponies: '🎠🎠', puppies: '🐶🐶', bunnies: '🐇🐇', ladies: '👩👩', candies: '🍬🍬',
  letter: '✉️', dollar: '💵', collar: '⭕', hammer: '🔨', ladder: '🪜', doctor: '🧑‍⚕️', sailor: '⚓', tractor: '🚜', silver: '⬜', dinner: '🍝',
  teacher: '🧑‍🏫', farmer: '🧑‍🌾', painter: '🧑‍🎨', baker: '👩‍🍳', swimmer: '🏊',
  hare: '🐇', fairy: '🧚', square: '🟧', chair: '🪑', stairs: '🪜', airplane: '✈️', share: '🤝', hair: '💇',
  deer: '🦌', earmuffs: '🎧', beard: '🧔', ears: '👂', hear: '👂', cheer: '🎉', swan: '🦢', worm: '🪱', watch: '⌚', wand: '🪄', waffle: '🧇', wallet: '👝', wash: '🧼',
  knight: '🛡️', gnome: '🧙', gnat: '🦟', sign: '🪧', knit: '🧶', knock: '✊', wren: '🐦', wrench: '🔧', wreath: '🎄', wrap: '🎀', write: '✍️',
}

/** More than one of something is shown twice. */
function emojiOf(word: string): string[] {
  if (EMOJI[word]) return [EMOJI[word]]
  const each = EMOJI[word.replace(/s$/, '')] ?? EMOJI[word.replace(/es$/, '')]
  return each ? [each + each] : []
}

/** The emoji for a name such as *cat*, *wet-cat* or *dog-can-dig-in-mud*, in order. */
export function standInFor(name: string): string[] {
  const words = name.split('-')
  // In *dog-can-dig-in-sun* it is not the can on a shelf, which only ever ends a name.
  return words.flatMap((word, i) => (word === 'can' && i < words.length - 1 ? [] : emojiOf(word)))
}

/** Two pictures with the same key look the same. */
export function standInKey(picture: Picture): string {
  if (picture.kind === 'drawn') return standInFor(picture.id).join(' ')
  return [...standInFor(picture.who), picture.relation, ...standInFor(picture.place)].join(' ')
}
