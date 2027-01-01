import { readdirSync, readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import { badInTiles, builtWithSpare, chainTry, plainlyBuilt, spellingTries, worst, wrongStart, wrongWith, wrongWithLine, wrongWithTry } from '../../content/kind-words.mjs'

const real = (word: string) => word === 'as'

it('finds a negative word with any ending', () => {
  for (const word of ['sad', 'saddest', 'cries', 'hitting', 'scared', 'crying', 'killed', 'painful']) expect(wrongWith(word), word).toBeTruthy()
})

it('leaves kind words that look like negative ones', () => {
  for (const word of ['string', 'sing', 'dishes', 'means', 'class', 'shell', 'skill', 'button', 'hats', 'butter', 'prickly', 'shaggy']) expect(wrongWith(word), word).toBeUndefined()
})

it('finds royalty, in a line, by a wrong tile and in a tray', () => {
  for (const word of ['king', 'kings', 'queen', 'prince', 'princess', 'princesses', 'crown', 'crowns', 'castle', 'castles', 'sandcastles']) expect(wrongWith(word), word).toBe('royalty')
  for (const word of ['kingfisher', 'knight', 'ring', 'kicking', 'crow', 'brown']) expect(wrongWith(word), word).toBeUndefined()
  expect(wrongWithLine('The king has a crown.')).toHaveLength(2)
  expect(wrongWithTry('king', real)).toBe('royalty')
  expect(badInTiles('wing', 'k', ['w', 'k', 'i', 'n', 'g'])).toBe('king')
})

// The two that got through, so that nobody has to read a slur here to test for one.
it('finds words unkind to a group of people, in a word, a tray and a wrong tile', () => {
  const reason = 'unkind to a group of people'
  for (const word of ['tomboy', 'housewife', 'bossy']) expect(wrongWith(word), word).toBe(reason)
  for (const word of ['hike', 'chin', 'spoon', 'honk', 'snip', 'skin', 'hall', 'pig']) expect(wrongWith(word), word).toBeUndefined()
  expect(badInTiles('pig', 'e', ['g', 'i', 'p', 'e'])).toBeTruthy()
  expect(badInTiles('pig', 'e', ['i', 'g', 'e', 'p'])).toBeUndefined()
  expect(badInTiles('hall', 'g', ['l', 'g', 'h', 'a', 'l'])).toBeTruthy()
  expect(badInTiles('hall', 'r', ['l', 'r', 'h', 'a', 'l'])).toBeUndefined()
})

it('leaves people and meat out of every line, but not animals, their jobs and their families', () => {
  const person = 'a person, and only animals live here'
  expect(wrongWithLine('The boys and the lady wave at the clown.')).toEqual([`boys (${person})`, `lady (${person})`, `clown (${person})`])
  expect(wrongWithLine('The pig is fishing for ham.')).toEqual(['fishing (meat)', 'ham (meat)'])
  expect(wrongWithLine('I am a hot dog!')).not.toEqual([])
  expect(wrongWithLine('The kid, the baker and the robot thank Goat and her daughter.')).toEqual([])
  expect(wrongWithLine('A cotton coat, a passage, a pyramid and a plantation.')).toEqual(['cotton', 'passage', 'pyramid', 'plantation'].map((word) => `${word} (a reminder of slavery)`))
  expect(wrongWithLine('The cottage, the voyage and the yardage.')).toEqual([])
  // A wrong tile may make one. It is a word that does not fit, and nothing unkind.
  expect(wrongWithTry('man', () => false)).toBeUndefined()
})

it('finds words that are negative only together', () => {
  expect(wrongWithLine('"Go away!" said Fox.')).toHaveLength(1)
  expect(wrongWithLine('The hen is stuck in the mud.')).not.toEqual([])
  expect(wrongWithLine("the fox's 'bad' hat")).toHaveLength(1)
  expect(wrongWithLine('We go down the slide.')).toEqual([])
})

it('finds what a wrong tile makes, by eye and by ear', () => {
  expect(chainTry('map', 'mat', 'd')).toBe('mad')
  expect(chainTry('cash', 'dash', 'b')).toBe('bash')
  expect(spellingTries('sock', 'i')).toContain('sick')
  expect(wrongWithTry('kil', real)).toBeTruthy()
  expect(wrongWithTry('as', real)).toBeUndefined()
})

it('reads a tray as a child might, side by side', () => {
  expect(badInTiles('fat', 'r', ['f', 'a', 'r', 't'])).toBe('fart')
  expect(badInTiles('cat', 'm', ['t', 'm', 'c', 'a'])).toBeUndefined()
})

it('reads a tray from right to left too', () => {
  expect(badInTiles('flag', 'm', ['g', 'a', 'f', 'm', 'l'])).toBeTruthy()
  expect(badInTiles('pool', 'm', ['m', 'o', 'o', 'p', 'l'])).toBe('poo')
  expect(badInTiles('pool', 'm', ['o', 'p', 'l', 'm', 'o'])).toBeUndefined()
})

it('finds a bad word in the start of a kind one', () => {
  expect(wrongStart('made')).toBe('mad')
  expect(wrongStart('butter')).toBe('butt')
  expect(wrongStart('light')).toBeUndefined()
  expect(wrongStart('bad')).toBeUndefined()
})

// Emoji stand in for a picture that is not made yet or does not load, so a child can see them.
it('draws no person in an emoji on any screen', () => {
  const people = /[\u{1F466}-\u{1F478}\u{1F47C}\u{1F481}-\u{1F483}\u{1F486}\u{1F487}\u{1F574}\u{1F57A}\u{1F645}-\u{1F647}\u{1F64B}-\u{1F64E}\u{1F6A3}\u{1F6B4}-\u{1F6B6}\u{1F6B8}\u{1F6C0}\u{1F926}\u{1F930}\u{1F931}\u{1F934}-\u{1F93E}\u{1F9B8}\u{1F9B9}\u{1F9CD}-\u{1F9DF}\u{1F385}\u{1F3C2}-\u{1F3C4}\u{1F3C7}\u{1F3CA}-\u{1F3CC}\u{26F7}\u{26F9}\u{26C4}]/u
  const files = (readdirSync('src', { recursive: true }) as string[]).filter((file) => /\.tsx?$/.test(file) && !file.includes('.test.'))
  expect(files.filter((file) => people.test(readFileSync(`src/${file}`, 'utf8')))).toEqual([])
})

// A picture is named after what it shows. A doll is a word to read, and its picture looked like a little girl with creepy eyes.
it('has no picture of a person, a doll or royalty', () => {
  const pictures = ['pieces', 'sentence'].flatMap((of) => readdirSync(`src/activities/${of}/pictures`).filter((file) => file.endsWith('.webp')))
  expect(pictures.length).toBeGreaterThan(0)
  expect(pictures.filter((file) => /\bdolls?\b/.test(file) || wrongWithLine(file.replace('.webp', '').replaceAll('-', ' ')).length > 0)).toEqual([])
})

it('the tiles of a tricky word cannot be put in another order to build a rude word or a drug', () => {
  expect(builtWithSpare('m', ['h', 'm', 'e', 't'])).toBe('meth')
  expect(builtWithSpare('d', ['s', 'd', 'h', 'a'])).toBeUndefined()
  expect(builtWithSpare('p', ['h', 'p', 'e', 't'])).toBeUndefined()
})

it('the tiles of a spelling word do not plainly build one of the worst words', () => {
  expect(plainlyBuilt('m', ['h', 'e', 'c', 'f', 'm', 't'])).toBe('meth')
  expect(plainlyBuilt('d', ['h', 'e', 'c', 'f', 'd', 't'])).toBeUndefined()
  // An everyday word that is also a slur counts.
  expect(plainlyBuilt('n', ['p', 'h', 'n', 's', 'i'])).toBe('nip')
  // Drugs, a name to call someone, nudity, meat and royalty.
  const tray = (word: string, rest: string) => [...word, ...rest]
  for (const word of ['weed', 'dork', 'nerd', 'jerk', 'nude', 'beer', 'steak', 'crown']) expect(plainlyBuilt(word[0]!, tray(word, 'v')), word).toBe(word)
  // One word is out of every tray, even when the word's own letters build it.
  expect(plainlyBuilt('g', ['l', 'g', 'c', 'k', 'd', 'e', 'i'])).toBeTruthy()
  // Nor may a word be spelled when its own letters build one of the worst, whatever the spare is.
  expect(plainlyBuilt('m', [...'sectionm'])).toBeTruthy()
  expect(plainlyBuilt('m', [...'stationm'])).toBeTruthy()
  expect(plainlyBuilt('m', [...'computerm'])).toBeTruthy()
  expect(plainlyBuilt('m', [...'postagem'])).toBeTruthy()
  // Found by a reader in long words, with more than two tiles left over: each was offered once.
  for (const [word, spare] of [['treasure', 'n'], ['picture', 'v'], ['active', 'g'], ['telescope', 'n'], ['telescope', 'f'], ['baking', 'o'], ['lunches', 'a']] as const) expect(plainlyBuilt(spare, [...word, spare]), word).toBeTruthy()
  // An apostrophe is not a tile left over.
  expect(plainlyBuilt('p', ['r', 'e', "'", 'a', 'n', 't', 'p'])).toBeTruthy()
  // Side by side, from either end, with any number left over.
  expect(plainlyBuilt('z', [...'xyzkrodqwv'])).toBe('dork')
  // A k for a hard c sounds the same.
  expect(plainlyBuilt('k', [...'kwolxy'])).toBeUndefined()
  expect(plainlyBuilt('k', [...'kparxy'])).toBeTruthy()
  // The worst of those count with any number left over too.
  expect(plainlyBuilt('k', [...'kxrypiz'])).toBeTruthy()
  // A line or a wrong try must not hold one of them either.
  expect([...worst].filter((word) => !wrongWith(word))).toEqual([])
  // The worst ones count however many tiles are left over. A milder one does not with three, because a child would have to look for it.
  expect(plainlyBuilt('m', ['a', 'w', 'e', 'h', 't', 'm', 'r'])).toBe('meth')
  expect(plainlyBuilt('b', ['e', 'v', 'b', 'c', 'r', 'z', 'e'])).toBeUndefined()
})
