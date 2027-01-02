/** Reads `content/patterns/*.json`, and refuses to start the app on a word or sound that does not exist. */
import byBeats from '../../content/spelling-by-beats.json'
import { patternFiles } from './pattern-files'
import { SOUNDS, VOWEL_SOUNDS, type SoundId } from './sounds'
import { beatsOf, halvesOf } from './split'
import { CLEARINGS, GRADES, type Approval, type Pattern, type Picture, type Make, type Sentence, type SoundAlike, type SoundAlikes, type SqueezedWord, type Squeezing, type Teaching, type TwoTries, type Word } from './types'
import { oddPlaces, spelled, spelledInSentence, trickyWord } from './spellings'
import { SPLIT_KINDS } from './uses'

interface WrittenPattern {
  id: string
  approval: string
  waitsFor?: string
  partOf?: string
  order: number
  grade: string
  clearing: string
  label: string
  spokenName: string
  example: string
  signPicture?: string
  graphemes: string[]
  /** For a pattern that is only ever at one end of a word, such as the fr of *frog*. */
  where?: string
  /** For the pattern that joins two words, as in *sunset*. */
  joinsWords?: boolean
  splitsWords?: string
  sounds: string[]
  lesson: { lines: string[]; words: string[] }
  words: string[]
  pairs: { word: string; other: string }[]
  closeWords?: { approval: string; sets: { word: string; others: string[] }[] }
  otherSound: { line: string; words: string[] } | null
  teaching?: WrittenTeaching
  /** Words that come apart, with one hint for all in a group. */
  splitting?: { approval: string; groups: { hint: string; words: string[] }[] }
  /** Words made in two moves, each with the word before it and what stands on the board in between, or the letter it does not need. */
  twoMoves?: { approval: string; first: string; stays?: string; takes?: boolean; whyEnding?: Record<string, string>; makes?: { from: string; word: string; put: string }[]; shown?: { from: string; word: string; put: string }; endings: string[]; words: Record<string, { from: string; between?: string; spare?: string; first?: string; endings?: string[] }> }
  /** `words` has each word with the two it is squeezed from, and `asks` what to drag out of each second word. */
  squeezing?: { approval: string; asks: Record<string, string>; hint: string; lesson: string[]; words: Record<string, string> }
  /** Each pair is two words that sound the same, each with what the voice says of it and a sentence that only it fits. */
  soundAlikes?: { begin: string; hint: string; pairs: { word: string; means: string; sentence: string }[][] }
  chains: { start: string; steps: { word: string; decoy: string | null }[] }[]
  spelling: { word: string; tiles: string[] }[]
  sentences: { id: string; approval?: string; text: string; needs: string[]; trickyWords: string[]; patternWords: string[]; picture: WrittenPicture; wrong: WrittenWrong[] }[]
}

interface WrittenTeaching {
  approval: string
  makes: { from?: string; word: string; letters?: string; put: string; away?: string }[]
  hint: string
  why: Record<string, string>
  breakers: { line: string; words: Record<string, string[]> } | null
}

type WrittenPicture = { kind: string; id?: string; who?: string; relation?: string; place?: string }
type WrittenWrong = { from: string; to: string; picture: WrittenPicture }

const written: readonly WrittenPattern[] = patternFiles

function oneOf<T extends string>(allowed: readonly T[], value: string): T {
  const found = allowed.find((one) => one === value)
  if (!found) throw new Error(`"${value}" should be one of: ${allowed.join(', ')}`)
  return found
}
function pictureOf({ kind, id, who, relation, place }: WrittenPicture): Picture {
  if (kind === 'drawn' && id) return { kind, id }
  if (kind === 'scene' && who && relation && place) return { kind, who, relation: oneOf(['in', 'on', 'has'], relation), place }
  throw new Error(`A picture is missing something: ${JSON.stringify({ kind, id, who, relation, place })}`)
}
/** The first try puts the pattern's own sound where the word's vowel is. */
function twoTries(word: Word, usual: SoundId): TwoTries {
  if (word.parts.filter(({ sound }) => VOWEL_SOUNDS.has(sound)).length !== 1) throw new Error(`"${word.text}" needs one vowel sound to try twice`)
  return { word, firstTry: word.parts.map(({ sound }) => (VOWEL_SOUNDS.has(sound) ? usual : sound)) }
}

/** A make is written with the word before it, or with the letters that fill the gap. */
function makeOf({ from, word, letters, put, away }: WrittenTeaching['makes'][number]): Make {
  const made = spelled(word)
  if (from) {
    const more = word.length - from.length
    // From the end, so that the second e of *feed* is the new one: "in, after the e".
    // A part in front stays whole: *mis* and *match*, which starts with an m too, are not *m*, *ism* and *atch*.
    let place = word.endsWith(from) ? 0 : from.length
    while (place >= 0 && word.slice(0, place) + word.slice(place + more) !== from) place--
    if (more < 1 || place < 0) throw new Error(`"${from}" does not turn into "${word}" by putting letters in`)
    return { word: made, from: spelled(from), letters: word.slice(place, place + more), at: place, put, away }
  }
  const at = letters ? word.indexOf(letters) : -1
  if (!letters || at < 0 || away) throw new Error(`"${word}" needs the letters that fill its gap, and nothing to take away`)
  return { word: made, letters, at, put }
}

/** Its letters are the ending, after what stands on the board once the word has changed. */
function madeInTwo({ from, word, put }: { from: string; word: string; put: string }, written: { between?: string } | undefined): Make {
  if (!written) throw new Error(`"${word}" is made in the lesson, but is not one of the words made in two moves`)
  const { between = from } = written
  return { word: spelled(word), from: spelled(from), letters: word.slice(between.length), at: between.length, put }
}

const teachingOf = ({ approval: own, makes, hint, why, breakers }: WrittenTeaching): Teaching => ({
  approval: approval(own),
  makes: makes.map(makeOf),
  hint,
  why,
  breakers: breakers
    ? { line: breakers.line, words: Object.entries(breakers.words).map(([text, odd]) => ({ text, oddAt: oddPlaces(text, odd) })) }
    : undefined,
})

/** The little mark stands exactly where the letters were. */
function squeezedFrom(text: string, twoWords: string, asks: Record<string, string>): SqueezedWord {
  const [first = '', second = '', ...more] = twoWords.split(' ')
  const together = first + second
  const outAt = text.indexOf("'")
  const out = together.slice(outAt, outAt + together.length - text.length + 1)
  if (more.length > 0 || outAt < first.length || out === '' || together.slice(0, outAt) + "'" + together.slice(outAt + out.length) !== text) {
    throw new Error(`"${twoWords}" does not turn into "${text}" when letters of its second word come out`)
  }
  const ask = asks[second]
  if (!ask) throw new Error(`Nothing asks for the letters to be dragged out of "${second}"`)
  return { word: spelled(text), from: [spelled(first), spelled(second)], out, outAt, ask }
}

function squeezingOf({ approval: own, asks, hint, lesson, words }: NonNullable<WrittenPattern['squeezing']>): Squeezing {
  const all = Object.entries(words).map(([text, from]) => squeezedFrom(text, from, asks))
  if (lesson.length === 0) throw new Error('Nothing is squeezed in the lesson')
  const inLesson = lesson.map((text) => {
    const found = all.find(({ word }) => word.text === text)
    if (!found) throw new Error(`"${text}" is squeezed in the lesson, but the two words behind it are missing`)
    return found
  })
  return { approval: approval(own), hint, lesson: inLesson, words: all }
}

function soundAlike({ word, means, sentence }: { word: string; means: string; sentence: string }): SoundAlike {
  const [before, after, ...more] = sentence.split(new RegExp(`\\b${word}\\b`))
  if (before === undefined || after === undefined || more.length > 0) throw new Error(`"${sentence}" needs "${word}" once`)
  return { word: spelled(word), means, sentence, before, after }
}

/** Words that sound the same and are spelled differently, such as *flower* and *flour*. */
export const soundsTheSame = (a: string, b: string): boolean =>
  allPatterns.some(({ soundAlikes }) => soundAlikes?.pairs.some((pair) => pair.every(({ word }) => word.text === a || word.text === b)))

function soundAlikesOf({ begin, hint, pairs }: NonNullable<WrittenPattern['soundAlikes']>): SoundAlikes {
  return {
    begin,
    hint,
    pairs: pairs.map((pair) => {
      const [one, other, ...more] = pair.map(soundAlike)
      if (!one || !other || more.length > 0) throw new Error(`${pair.map(({ word }) => word).join(', ')}: two words that sound the same make a pair`)
      return [one, other]
    }),
  }
}

const approval = (value: string) => oneOf<Approval>(['draft', 'approved'], value)

export const allPatterns: readonly Pattern[] = written.map((pattern) => ({
  id: pattern.id,
  approval: approval(pattern.approval),
  ...(pattern.waitsFor && { waitsFor: oneOf(['pictures', 'owner'], pattern.waitsFor) }),
  ...(pattern.partOf && { partOf: pattern.partOf }),
  clearing: oneOf(CLEARINGS, pattern.clearing),
  grade: oneOf(GRADES, pattern.grade),
  label: pattern.label,
  spokenName: pattern.spokenName,
  example: spelled(pattern.example),
  ...(pattern.signPicture && { signPicture: pattern.signPicture }),
  spellings: { graphemes: pattern.graphemes, ...(pattern.where && { where: oneOf(['start', 'end'], pattern.where) }), ...(pattern.joinsWords && { joinsWords: true }), ...(pattern.splitsWords && { splitsWords: oneOf(SPLIT_KINDS, pattern.splitsWords) }) },
  sounds: pattern.sounds.map((sound) => oneOf(Object.keys(SOUNDS) as SoundId[], sound)),
  lesson: { lines: pattern.lesson.lines, words: pattern.lesson.words.map(spelled) },
  words: pattern.words.map(spelled),
  pairs: pattern.pairs.map(({ word, other }) => ({ word: spelled(word), other: spelled(other) })),
  closeWords: {
    approval: approval(pattern.closeWords?.approval ?? 'draft'),
    sets: (pattern.closeWords?.sets ?? []).map(({ word, others }) => ({ word: spelled(word), others: others.map(spelled) })),
  },
  otherSound: pattern.otherSound
    ? { line: pattern.otherSound.line, words: pattern.otherSound.words.map((text) => twoTries(spelled(text), pattern.sounds[0] as SoundId)) }
    : undefined,
  teaching: pattern.teaching && teachingOf(pattern.teaching),
  ...(pattern.splitting && {
    splitting: {
      approval: approval(pattern.splitting.approval),
      words: pattern.splitting.groups.flatMap(({ hint, words }) => words.map((text) => ({ word: spelled(text), sides: (pattern.splitsWords === 'banana' ? beatsOf : halvesOf)(spelled(text)), hint }))),
    },
  }),
  ...(byBeats.lessons.includes(pattern.id) && { spellsByBeats: { whole: byBeats.whole, saysRule: !byBeats.ruleUnsaid.includes(pattern.id) } }),
  ...(pattern.twoMoves && {
    twoMoves: {
      approval: approval(pattern.twoMoves.approval),
      stays: pattern.twoMoves.stays,
      shown: pattern.twoMoves.shown && madeInTwo(pattern.twoMoves.shown, pattern.twoMoves.words[pattern.twoMoves.shown.word]),
      takes: pattern.twoMoves.takes,
      makes: pattern.twoMoves.makes?.map((make) => madeInTwo(make, pattern.twoMoves!.words[make.word])),
      words: Object.entries(pattern.twoMoves.words).map(([text, { from, between = from, spare, first = pattern.twoMoves!.first, endings = pattern.twoMoves!.endings }]) => ({ from: spelled(from), changes: between !== from, first, endings, whyEnding: pattern.twoMoves!.whyEnding?.[text.slice(between.length)], between, spare, word: spelled(text) })),
    },
  }),
  ...(pattern.squeezing && { squeezing: squeezingOf(pattern.squeezing) }),
  ...(pattern.soundAlikes && { soundAlikes: soundAlikesOf(pattern.soundAlikes) }),
  chains: pattern.chains.map(({ start, steps }) => ({
    start: spelled(start),
    steps: steps.map(({ word, decoy }) => ({ word: spelled(word), decoy })),
  })),
  spelling: pattern.spelling.map(({ word, tiles }) => {
    const sentence = pattern.soundAlikes?.pairs.flat().find((one) => one.word === word)?.sentence
    return { word: spelled(word), tiles, ...(sentence && { sentence }) }
  }),
  sentence: pattern.sentences[0]!.id,
}))

export const allSentences: readonly Sentence[] = written.flatMap((pattern) =>
  pattern.sentences.map(({ id, approval: sentenceApproval = 'draft', text, needs, trickyWords, patternWords, picture, wrong }) => ({
    id,
    approval: approval(sentenceApproval),
    pattern: pattern.id,
    needs,
    text,
    words: text.replace(/[^A-Za-z' ]/g, '').split(' ').map(spelledInSentence),
    trickyWords: trickyWords.map(trickyWord),
    patternWords,
    picture: pictureOf(picture),
    wrong: wrong.map((one) => ({ ...one, picture: pictureOf(one.picture) })),
  })),
)
