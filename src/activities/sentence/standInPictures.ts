import type { Picture } from '../../content/types'

/**
 * STAND-IN pictures, for when a picture is not made yet or does not load. An emoji for each piece, and for each word in the
 * name of a picture that is drawn whole.
 */
const EMOJI: Readonly<Record<string, string>> = {
  // Who
  bat: '🦇', bug: '🐞', cat: '🐈', cow: '🐄', dog: '🐕', fish: '🐟', fox: '🦊', hen: '🐔', kid: '🐐',
  mouse: '🐭', owl: '🦉', pig: '🐖', rat: '🐀', snake: '🐍',
  chick: '🐥', chimp: '🐒', duck: '🦆', moth: '🦋', mule: '🫏',
  ant: '🐜', frog: '🐸', crab: '🦀', cub: '🐻', skunk: '🦨', squid: '🦑',
  bee: '🐝', crow: '🐦‍⬛', doe: '🦌', goat: '🐐', he: '🐈', seal: '🦭', sheep: '🐑', she: '🐕', snail: '🐌', toad: '🐊', we: '🐈🐕', whale: '🐋',
  magician: '🎩', musician: '🎼', dancer: '🩰', chef: '🥄',
  // Things
  bone: '🦴', cake: '🎂', can: '🥫', cane: '🦯', cap: '🧢', cape: '🧣', dish: '🥣', fan: '🪭', gown: '👗',
  grape: '🍇', jam: '🍓', map: '🗺️', note: '📝', pan: '🍳', pen: '🖊️', pin: '📌', rake: '🧹', robe: '🥋',
  rope: '🪢', rose: '🌹', shell: '🐚', tape: '📼', yam: '🍠',
  block: '🧱', chip: '🍟', clock: '🕰️', cube: '🧊', flute: '🪈', kite: '🪁', lime: '🍋‍🟩', lock: '🔒', ring: '💍', rock: '🗿',
  sock: '🧦', stick: '🥢', tube: '🧴',
  pudding: '🍮', pulled: '⬅️', pushed: '➡️',
  bell: '🔔', belt: '➰', dress: '👚', drum: '🥁', flag: '🚩', gift: '🎁', lamp: '💡', milk: '🥛', plant: '🪴', plum: '🟣',
  quill: '🪶', quilt: '🟪',
  ball: '⚽', boat: '⛵', bowl: '🥣', brush: '🖌️', coat: '🧥', leaf: '🍃', loaf: '🍞', pail: '🪣', peach: '🍑', seed: '🌱', soap: '🧼', whisk: '🍴', wheel: '🛞',
  // Places
  bag: '👜', bed: '🛏️', box: '📦', bus: '🚌', cave: '⛰️', cloud: '☁️', couch: '🛋️', cup: '🥤', gate: '🔓', hat: '🎩',
  hole: '🕳️', house: '🏠', hut: '🛖', lake: '🏞️', log: '🪵', mat: '🟩', mud: '🟤', net: '🥅', plane: '✈️', plate: '🍽️',
  pole: '💈', pot: '🍲', rug: '🧶', shed: '🏚️', ship: '🚢', shop: '🏪', stone: '🪨', sun: '☀️', tub: '🛁', van: '🚐',
  web: '🕸️',
  bath: '🚿', bench: '💺', bike: '🚲', chest: '🧰', hive: '🐝', path: '🛤️', slide: '🛝', swing: '🎠', truck: '🚚',
  bunk: '🛌', desk: '🗄️', glass: '🥃', grass: '🌿', hill: '🌄', nest: '🪺', pond: '🪷', raft: '🛶', sand: '🏖️', sink: '🚰', sled: '🛷',
  tank: '🐠', tent: '⛺', trunk: '🧳',
  beach: '⛱️', rain: '🌧️', road: '🛣️', seat: '🪑', snow: '❄️', train: '🚂', tray: '🧇', tree: '🌳', wall: '🧱',
  // What they are like, and what they do
  brown: '🟫', red: '🟥', wet: '💧',
  black: '⬛', cute: '🥰', long: '📏', thick: '🟰', thin: '〰️',
  ate: '😋', dash: '💨', dig: '⛏️', found: '🔍', hid: '🫥', made: '🥣', nap: '💤', run: '💨', sat: '🪑',
  down: '⬇️', go: '🏁', hide: '🙈', lick: '👅', like: '❤️', lunch: '🥪', make: '🥣', munch: '😋', pack: '🧳', pick: '🫳', ran: '💨', ride: '🚲',
  sang: '🎶', eating: '🍴', drinking: '🧋', jumping: '🐇', kicking: '🦵', playing: '🎲', raining: '🌧️', singing: '🎤', sleeping: '💤', smelling: '👃', snowing: '❄️', throwing: '🎯',
  dream: '💭', eat: '🍴', feed: '🥣', filled: '🫗', float: '🛟', gray: '🩶', green: '🟩', hi: '👋', hop: '🐇', kick: '🦵', licked: '👅', mix: '🥣', painted: '🎨', planted: '🌱', play: '🎲', sit: '🪑',
  sleep: '💤', small: '🔹', tall: '🔺', throw: '🎯', toast: '🍞', two: '2️⃣', three: '3️⃣', wait: '⌚', white: '⬜', clap: '👏', drink: '🧋', hug: '🤗', jump: '🐇', kiss: '😘', pink: '🩷', quack: '🗯️', quick: '⚡', smell: '👃', swim: '🫧', wink: '😉', sing: '🎤', tune: '🎵', up: '⬆️',
  string: '➿', stream: '💦', street: '🚏', splash: '🌊', scrub: '🫧', light: '🔦', night: '🌃', bright: '🌟', fly: '🪰', sky: '🌌', dry: '♨️', drag: '🪝', gold: '🟨', hold: '🤲', find: '🔎', behind: '🔙',
  car: '🚗', star: '⭐', jar: '🫙', barn: '🛖', cart: '🛒', shark: '🦈', scarf: '🧣', yarn: '🧵', bark: '💬', park: '🅿️', farm: '🚜', corn: '🌽', horn: '📯', fork: '🍽️', horse: '🐎', stork: '🦩', fort: '🏛️', porch: '🏡', sort: '🗂️',
  oar: '🛶', board: '🛹', store: '🏬', shore: '🐚', snore: '😴', roar: '📣', bird: '🐦', shirt: '👕', skirt: '🩳', purse: '👛', fern: '🌾', twirl: '🌀', surf: '🌊', turn: '🛞', paint: '🖌️', curl: '➰',
  candy: '🍬', jelly: '🍇', key: '🔑', donkey: '🫏', turkey: '🦃', hockey: '🏒', card: '🃏', silly: '🤪', party: '🎉', cupcake: '🧁', starfish: '🌟', pancake: '🥞', popcorn: '🍿', raincoat: '🧥', backpack: '🎒', sandbox: '⏳', bathtub: '🧼', snowball: '⚪', sunset: '🌇', rainbow: '🌈',
  moon: '🌙', spoon: '🥄', boot: '👢', broom: '🧹', goose: '🪿', moose: '🫎', roof: '🏘️', pool: '💦', stool: '🪑', sweep: '🧽', room: '🚪', book: '📕', football: '🏈', wood: '🪵', wool: '🐑', cook: '🐷', look: '👀', took: '🫴', cookbook: '📖',
  coin: '🪙', toybox: '🗃️', toy: '🧸', soil: '🟫', point: '👉', join: '🤝',
  fawn: '🦌', hawk: '🦅', lawn: '🌱', straw: '🥤', shawl: '🧣', yawn: '🥱', draw: '✏️',
  salt: '🧂', walnut: '🌰', chalk: '🖍️', sidewalk: '◻️', beanstalk: '🌿', walk: '🐾', talk: '💬',
  newt: '🦎', bluebird: '🐦', blue: '🟦', fruit: '🍎', glue: '🧴', suit: '🥼', threw: '🎯', chew: '😋',
  pie: '🥧', cookie: '🍪', tie: '👔', magpie: '🐦‍⬛', field: '🌾', bake: '🥧',
  patch: '🔲', kitchen: '🍽️', hutch: '🏠', catch: '🧤', stretch: '↕️',
  badge: '🎖️', badger: '🦡', hedgehog: '🦔', fudge: '🍫', bridge: '🌉', fridge: '🧊', lodge: '🏕️', nudge: '🫸',
  mice: '🐭🐭', rice: '🍚', juice: '🧃', pencil: '✏️', fence: '🚧', ice: '🧊', dance: '🪩', race: '🏁',
  giraffe: '🦒', gerbil: '🐹', gem: '💎', orange: '🍊', stage: '🎭', large: '🔶',
  rabbit: '🐰', bunny: '🐇', kitten: '🐱', puppy: '🐶', puppet: '🧦', mitten: '🧤', muffin: '🧁', magnet: '🧲', helmet: '⛑️', basket: '🧺', napkin: '⬜', picnic: '🧺', tennis: '🎾',
  tiger: '🐯', robot: '🤖', camel: '🐫', lemon: '🍋', melon: '🍈', wagon: '🛒', cabin: '🛖', river: '🏞️', tiny: '🔸', music: '🎵', pilot: '🐦‍⬛', baby: '🍼', wave: '👋',
  lamb: '🐏', comb: '🪮', whistle: '🎶', crumbs: '🟤', thistle: '🌸', climb: '🪜',
  phone: '📱', elephant: '🐘', dolphin: '🐬', trophy: '🏆', photo: '🖼️', laugh: '🤣',
  anchor: '⚓', orchid: '🌸', chameleon: '🦎', school: '🏫', mechanic: '🦡', chorus: '🎼',
  sleigh: '🎿', eight: '8️⃣', neigh: '💬', weigh: '⚖️',
  bought: '🛍️', taught: '🦉', tickled: '🪶', brought: '🫴', thought: '💭',
  unzipped: '👐', zipped: '🤐', unlocked: '🔓', locked: '🔒', unwrapped: '🎊', unfolded: '⬜', folded: '🔽', unplugged: '📴', plugged: '🔌', unrolled: '📜', rolled: '🌀', peeled: '🍌', unpack: '📤', disappear: '✨',
  reuse: '♻️', heat: '♨️',
  colorful: '🌈', spotted: '🔴', playful: '🎲', sleeveless: '🎽', striped: '🦓', cloudless: '☀️', cloudy: '☁️', cheerful: '😀', joyful: '😀', sleepy: '😴',
  station: '🚉', lotion: '🧴', invention: '⚙️', celebration: '🎊', vacation: '🏝️', collection: '🗃️',
  on: '🔛', in: '📥', most: '🌕', some: '🌗', back: '🔚', ear: '👂', nose: '👃', head: '🎩', foot: '🐾', fix: '🔧', bread: '🥖', feather: '🪶', sweater: '🧥', breakfast: '🥣', lift: '🆙', heavy: '⚓', spread: '🧈', meadow: '🌼', thread: '🧵',
  monkey: '🐵', honey: '🍯', oven: '♨️', shovel: '⛏️', front: '⏩', touch: '👉', brother: '🧢', mother: '💗', sponge: '🧽', mop: '🧹', young: '🍼', big: '🔶', cover: '🛏️',
  package: '📦', cabbage: '🥬', luggage: '🧳', cottage: '🏡', glove: '🥊', give: '🎁', live: '🏡', dove: '🕊️', twelve: '🕛', seven: '7️⃣', above: '⬆️', sleeve: '👕', curve: '〰️',
  door: '🚪', floor: '🟫', four: '4️⃣', fourteen: '🔢', pour: '🫗', warm: '☀️', doorbell: '🛎️', court: '🏟️', rang: '🔔',
  colt: '🐴', roll: '🌀', paper: '📄', poster: '🪧', stroll: '🌳', skate: '⛸️', bolt: '🔩', postcard: '🏞️', mailbox: '📬', post: '🪵',
  banana: '🍌', butterfly: '🦋', caterpillar: '🐛', alligator: '🐊', octopus: '🐙', helicopter: '🚁', kangaroo: '🦘', basketball: '🏀', hippo: '🦛', potato: '🥔', tomato: '🍅', umbrella: '☂️', ladybug: '🐞', strawberry: '🍓', telescope: '🔭', flashlight: '🔦',
  won: '🏆', rode: '🚲', flour: '🥡', flower: '🌼', fixed: '🔧', sea: '🌊', watched: '👀',
  lion: '🦁', piano: '🎹', violin: '🎻', radio: '📻', shelf: '🗄️', giant: '🔺', dandelion: '🌻', idea: '💡', koala: '🐨', video: '🎥', duet: '🎼', walrus: '🦭', game: '🎲', poem: '📜',
  tunnel: '🚇', squirrel: '🐿️', nut: '🌰', bagel: '🥯', towel: '🧻', petal: '🌸', sandal: '👡', pretzel: '🥨', six: '6️⃣', animal: '🐾', label: '🏷️', lid: '🎩', picture: '🖼️', pasture: '🌾', stir: '🥄', mixture: '🥣', sculpture: '🗿', little: '🔹', creature: '👾', adventure: '🧭', furniture: '🛋️',
  treasure: '💎', television: '📺', measure: '📏', measured: '📏', weather: '🌦️', hugged: '🤗',
  loudly: '🔊', softly: '🔉', quickly: '⚡',
  fitness: '💪', fluffy: '☁️', feel: '✋', soft: '🪶', showed: '🎁', kindness: '💗', see: '👀', dark: '⬛',
  asleep: '💤', awake: '👀', around: '🔄', across: '↔️', under: '⬇️',
  apple: '🍎', bottle: '🍼', candle: '🕯️', pickle: '🥒', turtle: '🐢', beetle: '🪲', table: '🔲', puddle: '💧', paddle: '🛶', juggle: '🎪', purple: '🟪',
  hopping: '🐇', napping: '💤', mopping: '🧽', painting: '🎨', skating: '⛸️', waving: '👋', winking: '😉', diving: '🤿', sliding: '🛝', running: '💨', biking: '🚲', hiking: '🥾', racing: '🏁', making: '🥣', hiding: '🙈',
  taller: '🔺', tallest: '🔺', smaller: '🔹', smallest: '🔹', bigger: '🔶', biggest: '🔶', higher: '⬆️', lower: '⬇️', slower: '🦥', faster: '⚡', egg: '🥚',
  pony: '🎠', ponies: '🎠🎠', puppies: '🐶🐶', bunnies: '🐇🐇', candies: '🍬🍬',
  letter: '✉️', dollar: '💵', collar: '⭕', hammer: '🔨', ladder: '🪜', doctor: '🪿', sailor: '⚓', tractor: '🚜', silver: '⬜', dinner: '🍝',
  teacher: '🦉', farmer: '🐐', painter: '🦊', baker: '🐖', swimmer: '🦦',
  golden: '🏆', wooden: '🪵', woolen: '🧶', sharpen: '✏️', tighten: '🔧', sweeten: '🍯', brighten: '🔦', flatten: '🫓', drop: '⬇️',
  hare: '🐇', square: '🟧', chair: '🪑', stairs: '🪜', airplane: '✈️', share: '🤝', hair: '🪮',
  bear: '🐻', panda: '🐼', polar: '❄️', deer: '🦌', earmuffs: '🎧', beard: '🐐', ears: '👂', hear: '👂', cheer: '🎉', swan: '🦢', worm: '🪱', watch: '⌚', wand: '🪄', waffle: '🧇', wallet: '👝', wash: '🧼',
  presoak: '🫧', prewash: '🧼', fold: '🔽', mismatched: '🎨', matching: '☑️', yellow: '🟨', misread: '❓', underground: '🕳️', underwater: '🫧', undersea: '🌊', overhead: '🌤️', outside: '🌳', inside: '🏠', overflow: '🌋', push: '➡️', underline: '➖', circle: '⭕', overlap: '🔗', match: '☑️',
  nonstop: '🔁', nonskid: '🛑', round: '⭕', equipment: '🧰', hay: '🌾', jumped: '🐇', danced: '🪩', cyclist: '🚲', inventor: '⚙️', actor: '🎭', guitarist: '🎸', artist: '🎨', inspector: '🔎', florist: '💐',
  flexible: '〰️', short: '🔹', arms: '💪', legs: '🦿', bendable: '↪️', fixable: '🔧', new: '✨', stretchable: '↔️', incomplete: '🧩', invisible: '🫥', inactive: '💤', active: '⚡', unicycle: '1️⃣', bicycle: '🚲', tricycle: '3️⃣', triangle: '🔺',
  fantastic: '🎆', plain: '⬜', artistic: '🎨', athletic: '🏅', humorous: '🤪', mountainous: '⛰️', flat: '➖', marvelous: '🎆',
  gnat: '🦟', sign: '🪧', knit: '🧶', knock: '✊', wren: '🐦', wrench: '🔧', wreath: '💐', wrap: '🎀', write: '✍️',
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
