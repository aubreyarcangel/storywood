import type { Kind, PatternId, Picture, Pieces, Place, Who } from '../../content/types'

export type SillyRelation = 'in' | 'on'

/** A silly sentence as it is made: "The {who} is {relation} the {place}." Never scored. */
export interface Silly {
  who?: Who
  relation?: SillyRelation
  place?: Place
}

export type Blank = 'who' | 'relation' | 'place'

const RELATIONS: readonly SillyRelation[] = ['in', 'on']

/** Only the words the child can read. A child who has met nothing gets the first pattern's words to sound out. */
export function readablePieces(pieces: Pieces, met: ReadonlySet<PatternId>, first: PatternId): Pieces {
  const readable = (patterns: ReadonlySet<PatternId>): Pieces => {
    const can = ({ pattern, silly }: { pattern: PatternId; silly: boolean }) => silly && patterns.has(pattern)
    return { who: pieces.who.filter(can), places: pieces.places.filter(can) }
  }
  const own = readable(met)
  return whoChoices(own).length > 0 ? own : readable(new Set([...met, first]))
}

/** The blank being asked for, or undefined when the sentence is finished. */
export function nextBlank(silly: Silly): Blank | undefined {
  if (!silly.who) return 'who'
  if (!silly.relation) return 'relation'
  if (!silly.place) return 'place'
  return undefined
}

function places(pieces: Pieces, who: Who, relation: SillyRelation): Place[] {
  return pieces.places.filter((place) => place.id !== who.id && place[relation].includes(who.kind))
}

export function relationChoices(pieces: Pieces, who: Who): SillyRelation[] {
  return RELATIONS.filter((relation) => places(pieces, who, relation).length > 0)
}

/** Anyone who can go somewhere. A child can never pick someone and find no way to finish. */
export function whoChoices(pieces: Pieces): Who[] {
  return pieces.who.filter((who) => relationChoices(pieces, who).length > 0)
}

export function placeChoices(pieces: Pieces, { who, relation }: Silly): Place[] {
  return who && relation ? places(pieces, who, relation) : []
}

/** Fill or change one blank. Later words that no longer fit are dropped, and a blank with one choice fills itself. */
export function fill(pieces: Pieces, silly: Silly, change: Silly): Silly {
  const { who, relation, place } = { ...silly, ...change }
  if (!who) return {}

  const relations = relationChoices(pieces, who)
  const next: Silly = { who, relation: relation && relations.includes(relation) ? relation : undefined }
  if (relations.length === 1) next.relation = relations[0]

  const fitting = placeChoices(pieces, next)
  next.place = place && fitting.includes(place) ? place : undefined
  if (fitting.length === 1) next.place = fitting[0]
  return next
}

export const isFinished = (silly: Silly): silly is Required<Silly> => nextBlank(silly) === undefined

/** As much of the sentence as has been made. */
export function sillyText({ who, relation, place }: Silly): string {
  if (!who) return ''
  if (!relation || !place) return `The ${who.word.text}`
  return sillyHalves({ who, relation, place }).join(' ')
}

/** A finished sentence as the voice says it. It is recorded in two halves, because whole there would be 1,600 of them. */
export const sillyHalves = ({ who, relation, place }: Required<Silly>): [string, string] => [
  `The ${who.word.text} is ${relation}`,
  `the ${place.word.text}.`,
]

/** Every half of every silly sentence there can be. */
export function everySillyHalf(pieces: Pieces): string[] {
  const usable = { who: pieces.who.filter(({ silly }) => silly), places: pieces.places.filter(({ silly }) => silly) }
  const halves = whoChoices(usable).flatMap((who) =>
    relationChoices(usable, who).flatMap((relation) => placeChoices(usable, { who, relation }).flatMap((place) => sillyHalves({ who, relation, place }))),
  )
  return [...new Set(halves)]
}

/** The picture of a finished sentence. */
export const sillyPicture = ({ who, relation, place }: Required<Silly>): Picture => ({
  kind: 'scene',
  who: who.id,
  relation,
  place: place.id,
})

const KINDS: readonly { kind: Kind; name: string }[] = [
  { kind: 'animal', name: 'Animals' },
  { kind: 'thing', name: 'Things' },
]

/** Every silly sentence there can be, for the owner to read before a child makes any. */
export function everySillySentence(pieces: Pieces): string {
  const all = readablePieces(pieces, new Set([...pieces.who, ...pieces.places].map(({ pattern }) => pattern)), '')
  const kinds = KINDS.map(({ kind, name }) => {
    const words = all.who.filter((who) => who.kind === kind).map(({ word }) => word.text)
    return `- **${name}:** ${words.join(', ')}`
  })
  const rows = all.places.map((place) => {
    const allowed = (relation: SillyRelation) =>
      KINDS.filter(({ kind }) => place[relation].includes(kind))
        .map(({ name }) => name.toLowerCase())
        .join(', ') || 'nothing'
    return `| ${place.word.text} | ${allowed('in')} | ${allowed('on')} |`
  })
  return `# Every silly sentence

The tests write this file from \`pieces.json\`. Each sentence is *The ___ is in the ___.* or *The ___ is on the ___.* Nothing goes in or on itself.

${kinds.join('\n')}

| Place | In it | On it |
|---|---|---|
${rows.join('\n')}
`
}
