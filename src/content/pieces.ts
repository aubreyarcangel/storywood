import written from '../../content/pieces.json'
import type { Kind, Pieces } from './types'
import { spelled } from './spellings'

const kinds = (allowed: readonly string[]) => allowed as readonly Kind[]
const isSilly = (piece: { silly?: boolean }) => piece.silly !== false

/** What pictures and silly sentences are made of. */
export const allPieces: Pieces = {
  who: written.who.map((who) => ({ ...who, word: spelled(who.word), kind: who.kind as Kind, silly: isSilly(who) })),
  places: written.places.map((place) => ({
    ...place,
    word: spelled(place.word),
    in: kinds(place.in),
    on: kinds(place.on),
    silly: isSilly(place),
  })),
}

export const piecesApproved = written.approval === 'approved'
