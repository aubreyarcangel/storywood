import { mayBe } from './places'
import type { PatternId, Pieces, Place, Relation, Who } from './types'

/** A silly sentence as it is made: "The {who} is {relation} the {place}." Never scored. */
export interface Silly {
  who?: Who
  relation?: Relation
  place?: Place
}

export type Blank = 'who' | 'relation' | 'place'

const RELATIONS: readonly Relation[] = ['in', 'on']

/** Only the pieces whose patterns the child has met. */
export function metPieces(pieces: Pieces, met: ReadonlySet<PatternId>): Pieces {
  return {
    who: pieces.who.filter((who) => met.has(who.pattern)),
    places: pieces.places.filter((place) => met.has(place.pattern)),
  }
}

/** The blank being asked for, or undefined when the sentence is finished. */
export function nextBlank(silly: Silly): Blank | undefined {
  if (!silly.who) return 'who'
  if (!silly.relation) return 'relation'
  if (!silly.place) return 'place'
  return undefined
}

function places(pieces: Pieces, who: Who, relation: Relation): Place[] {
  return pieces.places.filter((place) => mayBe(who, relation, place))
}

export function relationChoices(pieces: Pieces, who: Who): Relation[] {
  return RELATIONS.filter((relation) => places(pieces, who, relation).length > 0)
}

/** Anyone who can go somewhere. A child can never pick someone and find no way to finish. */
export function whoChoices(pieces: Pieces): Who[] {
  return pieces.who.filter((who) => relationChoices(pieces, who).length > 0)
}

export function placeChoices(pieces: Pieces, silly: Silly): Place[] {
  return silly.who && silly.relation ? places(pieces, silly.who, silly.relation) : []
}

/** Fill or change one blank. Later words that no longer fit are dropped, and a blank with one choice fills itself. */
export function fill(pieces: Pieces, silly: Silly, change: Silly): Silly {
  const next: Silly = { ...silly, ...change }
  if (!next.who) return {}

  const relations = relationChoices(pieces, next.who)
  if (next.relation && !relations.includes(next.relation)) next.relation = undefined
  if (!next.relation && relations.length === 1) next.relation = relations[0]

  const fitting = placeChoices(pieces, next)
  if (next.place && !fitting.includes(next.place)) next.place = undefined
  if (!next.place && fitting.length === 1) next.place = fitting[0]
  return next
}

export function sillyText({ who, relation, place }: Required<Silly>): string {
  return `The ${who.word} is ${relation} the ${place.word}.`
}

/** Every sentence a child could make, for the owner to read before any child can. */
export function everySillySentence(pieces: Pieces): string[] {
  return pieces.who.flatMap((who) =>
    RELATIONS.flatMap((relation) =>
      places(pieces, who, relation).map((place) => sillyText({ who, relation, place })),
    ),
  )
}
