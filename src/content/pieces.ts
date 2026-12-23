import written from '../../content/pieces.json'
import type { Kind, Pieces } from './types'
import { findWord } from './words'

const kinds = (allowed: readonly string[]) => allowed as readonly Kind[]
const isSilly = (piece: { silly?: boolean }) => piece.silly !== false

/** What pictures and silly sentences are made of. */
export const allPieces: Pieces = {
  who: written.who.map((who) => ({ ...who, word: findWord(who.word), kind: who.kind as Kind, silly: isSilly(who) })),
  places: written.places.map((place) => ({
    ...place,
    word: findWord(place.word),
    in: kinds(place.in),
    on: kinds(place.on),
    silly: isSilly(place),
  })),
}

export const piecesApproved = written.approval === 'approved'
