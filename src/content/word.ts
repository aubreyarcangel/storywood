import { SOUNDS, USUAL_SOUND, type SoundId } from './sounds'
import type { Word, WordPart } from './types'

/**
 * Writes a word as its spellings, with a space between each: `word('c a t')`, `word('sh i p')`.
 * Magic e is one spelling split in two: `word('h o_e p')` is *hope*.
 * An ending added to a word has a plus: `word('c a t +s')`. That tells the s of *cats* from the s of *bus*.
 * Two words in one have a bar between them: `word('s u n | s e t')`.
 * The beats of a long word have a slash between them: `word('r a b / b i t')`.
 * Add the sound where a spelling does not make its usual one: `word('s n ow:oh')`.
 */
export function word(spellings: string): Word {
  const letters: string[] = []
  const parts: WordPart[] = []
  let secondWordAt: number | undefined
  const beatsAt: number[] = []
  let waiting: { letter: string; at: number[] } | null = null

  for (const spelling of spellings.split(' ')) {
    if (spelling === '|') {
      if (waiting || parts.length === 0 || secondWordAt !== undefined) throw new Error(`The bar in "${spellings}" is not between two words`)
      secondWordAt = parts.length
      continue
    }
    if (spelling === '/') {
      if (waiting || parts.length === 0 || parts.length === (beatsAt.at(-1) ?? secondWordAt)) throw new Error(`The slash in "${spellings}" is not between two beats`)
      beatsAt.push(parts.length)
      continue
    }
    const [marked = '', named] = spelling.split(':')
    const ending = marked.startsWith('+')
    const written = ending ? marked.slice(1) : marked
    const sound = named ?? USUAL_SOUND[written]
    if (!written || !isSound(sound)) throw new Error(`No sound for "${spelling}" in "${spellings}"`)

    const [front = '', back] = written.split('_')
    const at: number[] = []
    for (const letter of front) at.push(letters.push(letter) - 1)
    parts.push(ending ? { sound, at, ending } : { sound, at })

    // The quiet e lands after the next spelling, but belongs to the vowel before it.
    if (waiting) {
      waiting.at.push(letters.push(waiting.letter) - 1)
      waiting = null
    }
    if (back) waiting = { letter: back, at }
  }
  if (waiting) throw new Error(`"${spellings}" ends before its quiet letter lands`)
  if (secondWordAt === parts.length) throw new Error(`"${spellings}" has nothing after its bar`)
  if (beatsAt.at(-1) === parts.length) throw new Error(`"${spellings}" has nothing after its slash`)
  return { text: letters.join(''), parts, ...(secondWordAt !== undefined && { secondWordAt }), ...(beatsAt.length > 0 && { beatsAt }) }
}

function isSound(name: string | undefined): name is SoundId {
  return name !== undefined && Object.hasOwn(SOUNDS, name)
}

/** The letters of one part, such as "sh". Magic e gives both of its letters. */
export function lettersOf(word: Word, part: WordPart): string {
  return part.at.map((place) => word.text[place]).join('')
}

/** The word's spellings as they are written in `content/`, with magic e as "a_e" and an added ending as "+s". */
export function graphemesOf(word: Word): string[] {
  return word.parts.map((part) => {
    const letters = lettersOf(word, part)
    const split = part.at.length === 2 && part.at[1]! - part.at[0]! > 1
    if (part.ending) return `+${letters}`
    return split ? [...letters].join('_') : letters
  })
}
