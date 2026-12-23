/** Turns the words, sentences and pieces in `content/`, written for a person to read, into the shapes in `types.ts`. */
import ae from '../../content/patterns/a_e.json'
import oe from '../../content/patterns/o_e.json'
import ou from '../../content/patterns/ou.json'
import sh from '../../content/patterns/sh.json'
import shortA from '../../content/patterns/short-a.json'
import shortVowels from '../../content/patterns/short-vowels.json'
import pieceFile from '../../content/pieces.json'
import trickyFile from '../../content/tricky-words.json'
import wordFile from '../../content/words.json'
import type { Approval, Kind, Picture, Pieces, Sentence, TrickyWord, Word } from './types'
import { word } from './word'

const patternFiles = [shortA, shortVowels, sh, ae, oe, ou].sort((a, b) => a.order - b.order)
const spellings: Readonly<Record<string, string>> = wordFile

/** The words of a sentence in order, in lower case and without punctuation. */
export const wordsIn = (text: string): string[] => text.toLowerCase().match(/[a-z']+/g) ?? []

/**
 * A word from `content/`. One with no spellings written down is a tricky word: it has no parts, because it cannot be
 * sounded out, and tapping it says it whole.
 */
export function findWord(text: string): Word {
  const written = Object.hasOwn(spellings, text) ? spellings[text] : undefined
  if (written) return word(written)
  if (tricky(text)) return { text, parts: [] }
  throw new Error(`"${text}" is in neither words.json nor tricky-words.json`)
}

function tricky(text: string): TrickyWord | undefined {
  const found = trickyFile.words.find((one) => one.word.toLowerCase() === text.toLowerCase())
  return found && { text: found.word, odd: found.odd, line: found.line }
}

export const writtenSentences: readonly Sentence[] = patternFiles.flatMap((pattern) =>
  pattern.sentences.map((sentence) => ({
    id: sentence.id,
    // It teaches tricky words and shows pieces, so it waits for those to be approved too.
    approval: allApproved(pattern.approval, trickyFile.approval, pieceFile.approval),
    pattern: pattern.id,
    needs: sentence.needs.filter((other) => other !== pattern.id),
    text: sentence.text,
    words: wordsIn(sentence.text).map(findWord),
    trickyWords: sentence.trickyWords.map((text) => {
      const found = tricky(text)
      if (!found) throw new Error(`${sentence.id}: "${text}" is not in tricky-words.json`)
      return found
    }),
    patternWords: sentence.patternWords,
    picture: sentence.picture as Picture,
    wrong: sentence.wrong.map(({ from, to, picture }) => ({ from, to, picture: picture as Picture })),
  })),
)

export const piecesApproval = allApproved(pieceFile.approval)
export const writtenPieces: Pieces = {
  who: pieceFile.who.map((who) => ({ ...who, kind: who.kind as Kind, word: findWord(who.word) })),
  places: pieceFile.places.map((place) => ({
    ...place,
    word: findWord(place.word),
    in: place.in as Kind[],
    on: place.on as Kind[],
  })),
}

function allApproved(...approvals: string[]): Approval {
  return approvals.every((approval) => approval === 'approved') ? 'approved' : 'draft'
}
