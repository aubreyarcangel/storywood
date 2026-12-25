import lines from '../../content/letter-lines.json'
import am from '../../content/letters/a-m.json'
import st from '../../content/letters/s-t.json'
import pi from '../../content/letters/p-i.json'
import nf from '../../content/letters/n-f.json'
import oh from '../../content/letters/o-h.json'
import du from '../../content/letters/d-u.json'
import cr from '../../content/letters/c-r.json'
import gl from '../../content/letters/g-l.json'
import be from '../../content/letters/b-e.json'
import jw from '../../content/letters/j-w.json'
import kv from '../../content/letters/k-v.json'
import yz from '../../content/letters/y-z.json'
import { isLive } from './optional'
import { canGoLive, LETTER_LINES } from './ready'
import { USUAL_SOUND, type SoundId } from './sounds'
import { spelled } from './spellings'
import type { Word } from './types'

/** A letter to find among a few. The choices show in this order. */
export interface LetterChoice {
  letter: string
  choices: readonly string[]
}

/** A lesson on two letters, for a child who does not read yet. The files are in `content/letters/`. */
export interface LetterLesson {
  id: string
  /** The two letters. `picture` is an animal or a thing in the shape of the letter. */
  letters: readonly { letter: string; picture: string; line: string }[]
  /** Letters from the lesson before. */
  lookBack: readonly LetterChoice[]
  find: readonly LetterChoice[]
  /** The letter that a word starts with. */
  firsts: readonly (LetterChoice & { word: Word })[]
  /** A word with one letter to put in, at this place. */
  makes: readonly { word: Word; at: number; line: string }[]
  /** A word to read, and pictures to choose from, by the word each shows. */
  read: readonly { word: Word; pictures: readonly Word[] }[]
}

/** The files, in the order they are taught. */
const files = [am, st, pi, nf, oh, du, cr, gl, be, jw, kv, yz] as const

const lesson = ({ id, letters, lookBack, find, firsts, makes, read }: (typeof files)[number]): LetterLesson => ({
  id,
  letters,
  lookBack,
  find,
  firsts: firsts.map(({ word, choices }) => ({ word: spelled(word), letter: word[0]!, choices })),
  makes: makes.map(({ word, at, line }) => ({ word: spelled(word), at, line })),
  read: read.map(({ word, pictures }) => ({ word: spelled(word), pictures: pictures.map(spelled) })),
})

/** Every letter lesson, drafts too. */
export const allLetterLessons: readonly LetterLesson[] = files.map(lesson)

/** Whether the live site has the letters, by the rule in `ready.ts`. */
export const lettersLive = LETTER_LINES.every(isLive) && files.every(canGoLive)
/** Whether a child can learn letters here. Every screen and button for it asks this. */
export const showsLetters = __SHOW_DRAFTS__ || lettersLive

/** The lessons this site has. */
export const letterLessons: readonly LetterLesson[] = showsLetters ? allLetterLessons : []
/** The same lessons, as the reading record's rules know them. */
export const letterCatalog = letterLessons.map(({ id, letters }) => ({ id, letters: letters.map(({ letter }) => letter) }))

/** The lesson with this id, unless this site leaves it out. */
export const findLetterLesson = (id: string): LetterLesson | undefined => letterLessons.find((one) => one.id === id)

export const letterLines = { tap: lines.tap, yes: lines.yes, read: lines.read }
export const firstLetterLine = (word: Word): string => lines.first.replace('{word}', word.text)

/** The one sound a letter is taught with. */
export function soundOfLetter(letter: string): SoundId {
  const sound = USUAL_SOUND[letter]
  if (!sound) throw new Error(`"${letter}" has no usual sound`)
  return sound
}
