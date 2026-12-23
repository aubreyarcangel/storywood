import type { Pieces, Place, Relation, Who } from './types'

/** Whether it is all right to show this piece in or on this place. */
export function mayBe(who: Who, relation: Relation, place: Place): boolean {
  return who.id !== place.id && place[relation].includes(who.kind)
}

export function findWho(pieces: Pieces, id: string): Who | undefined {
  return pieces.who.find((who) => who.id === id)
}

export function findPlace(pieces: Pieces, id: string): Place | undefined {
  return pieces.places.find((place) => place.id === id)
}
