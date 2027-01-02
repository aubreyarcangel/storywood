/**
 * The shape of everything a child can read, see or hear.
 *
 * Content is fixed data that a person can read in one sitting. The app never makes up a word, a wrong answer or a
 * sentence while it runs.
 */
import type { SoundId } from './sounds'
import type { TrickyWord } from './spellings'
import type { Spellings } from './uses'

/** Only approved content reaches the site children use. The owner approves it by reading it. */
export type Approval = 'draft' | 'approved'

/** One spelling and the sound it makes. `at` holds its letters' places in the word: magic e in *hope* is [1, 3]. */
export interface WordPart {
  sound: SoundId
  at: readonly number[]
  /** It is an ending added to a whole word, such as the s of *cats*. */
  ending?: true
}

export interface Word {
  text: string
  parts: readonly WordPart[]
  /** For two words in one, such as *sunset*: the place in `parts` where the second begins. */
  secondWordAt?: number
  /** The places in `parts` where a new beat begins, such as the second b of *rabbit*. A bar is not one of them. */
  beatsAt?: readonly number[]
}

export type PatternId = string
export type SentenceId = string
export type StoryId = string

/** A family of patterns shares a clearing in the wood. */
export const CLEARINGS = ['short-vowels', 'two-letters-one-sound', 'magic-e', 'gliding-vowels', 'long-vowels', 'vowels-with-r', 'word-endings', 'long-words', 'word-parts'] as const
export type ClearingId = (typeof CLEARINGS)[number]

/** About when schools teach a pattern: kindergarten, first grade or second grade. */
export const GRADES = ['K', '1', '2'] as const
export type Grade = (typeof GRADES)[number]

export interface Pattern {
  id: PatternId
  approval: Approval
  /** What an approved pattern still needs before children see it on the live site: its pictures, or the owner's yes to going live. */
  waitsFor?: 'pictures' | 'owner'
  /** The later pattern that mixes this one with others: *short-i* is part of *short-vowels*. */
  partOf?: PatternId
  clearing: ClearingId
  grade: Grade
  /** What a child sees on the way in, such as "a" or "sh". */
  label: string
  /** What the voice calls it, when its nest is tapped. The example word is said after it. */
  spokenName: string
  /** The word that stands for the pattern, such as *cat*. */
  example: Word
  /** The cut-out of the example on its nest's sign, for a child who cannot read the letters yet. Missing where no picture shows a word of it clearly. */
  signPicture?: string
  /** The spellings and the sounds that belong to this pattern. Letters that are both light up. */
  spellings: Spellings
  sounds: readonly SoundId[]
  lesson: Lesson
  /** All its words, for a printed reading sheet. */
  words: readonly Word[]
  /** Two words that differ only by the pattern. The voice asks for either. */
  pairs: readonly Pair[]
  /** For the starting check. It uses the pairs where there are not enough of these. */
  closeWords: CloseWords
  chains: readonly Chain[]
  /** For a pattern whose letters have a second sound: words where the first one does not make a word. */
  otherSound: OtherSound | undefined
  /** What the child makes in the lesson, the reasons after a miss, and the words that break the rule. Missing where the owner has not approved it yet. */
  teaching?: Teaching | undefined
  /** Long words to take apart. Missing in a pattern that has none, or where the owner has not approved it yet. */
  splitting?: Splitting | undefined
  /** The words of `splitting` are spelled one beat at a time, but for those in `whole`. `saysRule` when the lesson's rule still helps there after a miss. */
  spellsByBeats?: { whole: readonly string[]; saysRule: boolean } | undefined
  /** Words made in two moves. Missing in a pattern that has none, or where the owner has not approved it yet. */
  twoMoves?: TwoMoves | undefined
  /** Words made by squeezing two into one. Missing in a pattern that has none, or where the owner has not approved it yet. */
  squeezing?: Squeezing | undefined
  /** Words that sound the same, for the pattern that is about them. Its questions ask with a sentence, in place of pairs and chains. */
  soundAlikes?: SoundAlikes | undefined
  /** Words to spell, with their tiles in the order they are laid out. */
  spelling: readonly SpellingWord[]
  /** The sentence that ends the activity. */
  sentence: SentenceId
}

export interface Lesson {
  /** What the voice teaches. */
  lines: readonly string[]
  /** Words that show the pattern, for the child to tap and hear. */
  words: readonly Word[]
}

/** Approved apart from the pattern, because they can be written long after it. */
export interface CloseWords {
  approval: Approval
  sets: readonly CloseSet[]
}

/** Words that sound so alike that only the pattern tells them apart: *cat*, not *cut* or *cot*. */
export interface CloseSet {
  word: Word
  others: readonly Word[]
}

/** Approved apart from the pattern, because it was written after it. */
export interface Teaching {
  approval: Approval
  /** Words the child makes in the lesson, before the rule is said. */
  makes: readonly Make[]
  /** The rule in a few words, for a child who missed the pattern's own letters. */
  hint: string
  /** For each word of the pairs: what its letters do. A child who tapped it by mistake hears this. */
  why: Readonly<Record<string, string>>
  breakers: RuleBreakers | undefined
}

/** One word made by putting in one tile: the e that turns *hop* into *hope*, or the ck of *duck*. */
export interface Make {
  word: Word
  /** The word before it, or nothing when the letters leave a gap that is not a word. */
  from?: Word | undefined
  /** The letters on the tile, and the place in `word` where they go. */
  letters: string
  at: number
  /** What the voice asks for. */
  put: string
  /** Asks for the letters to be taken off again, to hear the difference. Then they go back. */
  away?: string | undefined
}

/** Approved apart from the pattern, because it was written after it. */
export interface Splitting {
  approval: Approval
  words: readonly SplitWord[]
}

/** One side of a long word that has come apart, such as the "rab" of *rabbit*, or one beat of *banana*. */
export interface Half {
  /** Its letters' places in the word: from the first up to, and not with, the last. */
  from: number
  to: number
  sounds: readonly SoundId[]
  /** The side as a word of its own, where it is one that sounds the same: the *sun* of *sunset*, not the "ten" of *kitten*. */
  word: Word | undefined
}

/** A long word that comes apart. The child finds every place where it does. */
export interface SplitWord {
  word: Word
  /** Its two halves, or every beat in the lesson on words like *banana*. */
  sides: readonly Half[]
  /** Where it comes apart, for a child who tapped another place. */
  hint: string
}

/** Approved apart from the pattern, because it was written after it. Until then each of its words is made in one move. */
export interface TwoMoves {
  approval: Approval
  /** Why nothing changes, for a child who puts the letter on a word that takes its ending as it is. */
  stays?: string | undefined
  /** One more word made in the lesson, after the others: the kind they leave out, one that does not change or one that does. */
  shown?: Make | undefined
  /** The change is a letter taken off, as in *hope, hop, hoping*. Every letter of the word can then come off, so that the child has to find which. Other words of the lesson may take a letter in, as in *run, runn, runner*. */
  takes?: boolean | undefined
  /** What the lesson makes in two moves, in place of the same words in `teaching.makes`, where a line there tells of only one move. */
  makes?: readonly Make[] | undefined
  words: readonly TwoMoveWord[]
}

/** A word that changes before its ending goes on: *hop*, *hopp*, *hopping*. Or one that does not, so that the child has to decide: *jump*, *jumping*. */
export interface TwoMoveWord {
  from: Word
  /** False for a word that takes its ending as it is. */
  changes: boolean
  /** What to do first, for a child who reaches for an ending before the word is ready for it. */
  first: string
  /** The endings on offer. */
  endings: readonly string[]
  /** Why it is this ending, for a child who tries the other. Only where the two sound the same, as in *toys* and *puppies*, so that listening does not help. */
  whyEnding?: string | undefined
  /** For a word that takes no letter in, in a lesson where others do: the one offered beside the endings all the same. */
  spare?: string | undefined
  /** What stands on the board between the two moves: the same as `from` in a word that does not change. The voice never says it. */
  between: string
  word: Word
}

/** Approved apart from the pattern, because it was written after it. */
export interface Squeezing {
  approval: Approval
  /** The rule, after a first miss. The letters are still there, so it says nothing about where the mark is now. */
  hint: string
  /** The words made in the lesson. The first one is what the lesson's rule is said about. */
  lesson: readonly SqueezedWord[]
  /** Every word that is squeezed wherever a chain asks for it, those of the lesson too. */
  words: readonly SqueezedWord[]
}

/** *Isn't*, from *is* and *not*. Letters of the second word come out, and the little mark takes their place. */
export interface SqueezedWord {
  word: Word
  from: readonly [Word, Word]
  /** The letters that come out, such as the o of *not* or the wi of *will*. They come out together. */
  out: string
  /** The place of the first of them in the two words written together, which is also the place of the mark in `word`. */
  outAt: number
  /** Tells the child which letters come out. */
  ask: string
}

/** Words that break the pattern's rule, such as *come* for magic e, or *ran* for -ed. The child taps each to hear it. */
export interface RuleBreakers {
  line: string
  words: readonly RuleBreaker[]
}

/** It is said whole, because its letters do not say what they should. `oddAt` holds the places of those letters. */
export interface RuleBreaker {
  text: string
  oddAt: readonly number[]
}

export interface OtherSound {
  /** What the voice says when the usual sound has not made a word. */
  line: string
  words: readonly TwoTries[]
}

/** A word to try twice: *snow* with the sound in *cow*, then with its own. */
export interface TwoTries {
  word: Word
  /** The sounds of the first try, one for each part of the word. */
  firstTry: readonly SoundId[]
}

/** *Sea* and *see*. They cannot be told apart by ear, so only what they mean says which to choose. */
export interface SoundAlikes {
  /** Said before the first sentence with a gap. */
  begin: string
  /** Said after a second miss. */
  hint: string
  pairs: readonly SoundAlikePair[]
}

export type SoundAlikePair = readonly [SoundAlike, SoundAlike]

export interface SoundAlike {
  word: Word
  /** Said after the word as it is met, and after it was tapped for the other. */
  means: string
  /** What the voice reads. The child sees a gap between `before` and `after`. */
  sentence: string
  before: string
  after: string
}

export interface Pair {
  word: Word
  other: Word
}

/** Words that change by one spelling at a time: *hop, hope, rope*. */
export interface Chain {
  start: Word
  steps: readonly ChainStep[]
}

export interface ChainStep {
  word: Word
  /** The wrong tile offered beside the right one, or null when a letter is taken away. */
  decoy: string | null
}

export interface SpellingWord {
  word: Word
  /** Every letter of the word and at least one more, in a fixed order, so no tray spells something unwanted. */
  tiles: readonly string[]
  /** Said after the word, where another word sounds the same. */
  sentence?: string | undefined
}

/** The sentence activity may add to this. `words` is what the child reads, in order, without punctuation. */
export interface Sentence {
  id: SentenceId
  approval: Approval
  /** The pattern this sentence practices. */
  pattern: PatternId
  /** Every pattern a child must have met before it is ready. */
  needs: readonly PatternId[]
  text: string
  words: readonly Word[]
  /** The common words in it that a child cannot sound out yet. */
  trickyWords: readonly TrickyWord[]
  /** The words in it that use the pattern. */
  patternWords: readonly string[]
  picture: Picture
  /** Three pictures, each of what the sentence would mean with one word misread. */
  wrong: readonly WrongPicture[]
}

/** What the sentence would mean if its word `from` were misread as `to`. */
export interface WrongPicture {
  from: string
  to: string
  picture: Picture
}

export type Relation = 'in' | 'on' | 'has'

/**
 * A picture drawn whole, or one put together from pieces. With "has", `place` may name any piece. A piece can be a
 * variant, such as *wet-cat*.
 */
export type Picture =
  | { kind: 'drawn'; id: string }
  | { kind: 'scene'; who: string; relation: Relation; place: string }

/** What a piece is, which decides where it may be shown. */
export type Kind = 'animal' | 'thing'

/** Someone or something that can be put in a picture. */
export interface Who {
  id: string
  word: Word
  kind: Kind
  pattern: PatternId
  /** False when it is only for written sentences, not for silly ones. */
  silly: boolean
}

/** Somewhere a piece can be. Anything not listed under `in` or `on` may not be shown there. */
export interface Place {
  id: string
  word: Word
  in: readonly Kind[]
  on: readonly Kind[]
  pattern: PatternId
  silly: boolean
}

export interface Pieces {
  who: readonly Who[]
  places: readonly Place[]
}
