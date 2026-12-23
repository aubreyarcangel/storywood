export type PatternId = string

/** What a picture piece is, which decides where it may be shown. */
export type Kind = 'person' | 'animal' | 'thing'
export type Relation = 'in' | 'on'

/** Someone or something that can be put in a scene. */
export interface Who {
  id: string
  word: string
  kind: Kind
  pattern: PatternId
}

/** Somewhere a `Who` can be. Anything not listed under `in` or `on` is not allowed there. */
export interface Place {
  id: string
  word: string
  in: readonly Kind[]
  on: readonly Kind[]
  pattern: PatternId
}

export interface Pieces {
  who: readonly Who[]
  places: readonly Place[]
}

/** A picture drawn whole, or one put together from pieces. `who` and `place` are piece ids. */
export type Picture =
  | { kind: 'drawn'; id: string }
  | { kind: 'scene'; who: string; relation: Relation; place: string }

/** What the sentence would mean if one word, `from`, were misread as `to`. */
export interface WrongPicture {
  from: string
  to: string
  picture: Picture
}

export interface Sentence {
  id: string
  text: string
  pattern: PatternId
  /** The words in the sentence that use `pattern`. */
  patternWords: readonly string[]
  /** Every pattern the child must have met for this to be ready, `pattern` included. */
  needs: readonly PatternId[]
  /** Words taught by themselves before the sentence is read. */
  trickyWords: readonly string[]
  picture: Picture
  wrong: readonly WrongPicture[]
}

/** The words of a sentence in order, without punctuation, in lower case. */
export function wordsOf(text: string): string[] {
  return text.toLowerCase().match(/[a-z]+(?:'[a-z]+)*/g) ?? []
}
