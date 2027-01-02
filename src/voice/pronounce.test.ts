import { expect, test } from 'vitest'
import pronounce from '../../tools/voice/pronounce.json'
import clips from './clips.json'
import { clipKey, sayLine } from './speech'

// Each has two ways to say it, and the voice picks one by itself. "Now you read" once came out as "Now you red".
const TWO_WAYS = new Set(
  (
    'bass bow bows close content desert does dove excuse invite lead live lives minute object perfect permit polish present ' +
    'project read record refuse row separate sow tear tears use uses wind winds wound'
  ).split(' '),
)
const written = new Map(Object.entries(pronounce.lines).map(([text, says]) => [clipKey(sayLine(text)), says]))

/** The words in `key`, such as "line/i-read-it", that have two ways and none chosen in pronounce.json. */
function notChosen(key: string, says: string | undefined): string[] {
  const [kind = '', name = ''] = key.split('/')
  if (kind === 'word') return TWO_WAYS.has(name) && !(name in pronounce.words) ? [name] : []
  if (kind !== 'line') return []
  // A chosen way is written [read](/ɹˈid/). Each time the word comes needs its own.
  const left = name.split('-').filter((word) => TWO_WAYS.has(word))
  for (const [, word = ''] of (says ?? '').matchAll(/\[(\w+)\]\(\//g)) {
    const at = left.indexOf(word.toLowerCase())
    if (at >= 0) left.splice(at, 1)
  }
  return left
}

test('a word with two ways to say it has one chosen, wherever the voice says it', () => {
  const missing = Object.keys(clips).flatMap((key) => notChosen(key, written.get(key)).map((word) => `${key}: ${word}`))
  expect(missing).toEqual([])
})

test('a word with two ways is found, once for each time it comes', () => {
  expect(notChosen('line/i-read-it', undefined)).toEqual(['read'])
  expect(notChosen('line/read-it-or-read-this', '[Read](/ɹˈid/) it or read this')).toEqual(['read'])
  expect(notChosen('line/i-read-it', 'I [read](/ɹˈɛd/) it')).toEqual([])
  expect(notChosen('word/tear', undefined)).toEqual(['tear'])
})

// Right after these words the plain letter name was heard as a rude word. A comma before it, or "ˈɛss", keeps it a letter.
test('the letter s does not run into the word before it', () => {
  const runsOn = Object.entries(pronounce.lines).filter(([, says]) => /\b(has|with) \[s\]\(\/ˈɛs\/\)/.test(says))
  expect(runsOn).toEqual([])
})

test('the small words that came out as something else are written out', () => {
  // "am" was said as the letters A.M.
  expect(pronounce.words).toMatchObject({ am: 'ˈæm', a: 'ˈʌ' })
})

// Said by the voice itself, a short e alone comes out as the a of "cat" or as "ah". The recorded {e} and {eh} do not.
test('a short e on its own is the recorded one', () => {
  const said = Object.entries(pronounce.lines).filter(([, says]) => says.includes('](/ˈɛ/)'))
  expect(said).toEqual([])
})

// "cook" and "took" were once sounded out with the oo of "moon", which the owner heard at once.
test('no word with the oo of book is sounded out with the oo of moon', () => {
  const long = Object.entries(pronounce.smooth).filter(([sounds, take]) => sounds.includes('uu') && 'vowel' in take && take.vowel === 'u')
  expect(long).toEqual([])
})

// "And they say zher" was heard as "and they seizure", and "at the end says cher" as "at the ancestor".
test('a sound that is no word has a pause before it', () => {
  const runsOn = Object.entries(pronounce.lines).filter(([, says]) => /\b(say|says|no) \[(ul|cher|zher|zhun|iv|ij)\]/.test(says))
  expect(runsOn).toEqual([])
})

// "This is s." was heard as a rude word until its s was held.
test('the letter s right after "is" is said with a long s', () => {
  const short = Object.entries(pronounce.lines).filter(([, says]) => /\bis,? \[s\]\(\/ˈɛs\/\)/i.test(says))
  expect(short).toEqual([])
})

// The short i of this voice drifts to a short e before an m, and the owner heard "gyms" as "gems". It was mended in single words first, and
// nine lines such as "The puppies run in the gym." kept the weak vowel, so every line that says *gym* counts.
// Lines that say *gymnast* were measured and are left out: most are as clear as a good *gym*, and there it cannot be heard as "gem".
test('gym is said with the vowel borrowed from another word, where its own was too near to gem', () => {
  const said = Object.keys(clips).filter((key) => /^(word|line)\/(.+-)?gyms?(-|$)|^smooth\/j-i-m(-|$)|^word\/gymnasts?$/.test(key))
  expect(said.length).toBeGreaterThan(0)
  const takes = new Map<string, unknown>([
    ...Object.entries(pronounce.takes).map(([text, take]) => [text.includes(' ') ? clipKey(sayLine(text)) : `word/${text}`, take] as const),
    ...Object.entries(pronounce.smooth).map(([sounds, take]) => [`smooth/${sounds}`, take] as const),
  ])
  expect(said.filter((key) => !JSON.stringify(takes.get(key) ?? '').includes('vowel_of'))).toEqual([])
})

// *Speck*, sounded out, "sounds weird" to the owner. Cut from the end of a slow sentence with another vowel written in, its e was an eighth of a
// second long, jumped up in pitch and leaned toward "ay". Recognizers heard nothing wrong. Seven more words were made the same way.
test('a sounded-out word with a short e and another vowel written in is held, not cut from a sentence', () => {
  const cut = Object.entries(pronounce.smooth).filter(([sounds, take]) => sounds.split('-').includes('e') && 'vowel' in take && 'after' in take)
  expect(cut).toEqual([])
})

// Recognizers wrote rude or frightening words for the first takes of these.
test('the recordings that turned into bad words keep the take that mended them', () => {
  expect(pronounce.smooth).toMatchObject({ 'u-n-d-er-s-igh-d': { slow: 0.65 } })
  expect(pronounce.words).toMatchObject({ 'beat/uh-s': 'ˈʌs' })
  expect(pronounce.takes).toMatchObject({ 'beat/uh-s': 'after yes', 'Make precook.': 0.8, 'The pig can precook the beans.': 'after yes' })
  expect(pronounce.lines).toMatchObject({ 'Make precook.': 'Make... [precook](/pɹˈikˌʊk/).' })
})
