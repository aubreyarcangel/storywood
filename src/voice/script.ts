import { withoutDraftParts } from '../content'
import { buildLines } from '../content/building'
import { checkLines, lessonLines, line, mixLines, sentenceLines, splittingLines } from '../content/lines'
import { wordsToShow } from '../content/meanings'
import { allPatterns, allSentences } from '../content/patterns'
import { allPieces, piecesApproved } from '../content/pieces'
import { isReady, patternsShown } from '../content/ready'
import { SOUNDS, type SoundId } from '../content/sounds'
import { spelled, trickyWord } from '../content/spellings'
import { halvesOf, partsSaid } from '../content/split'
import { allStories, lines as storyLines } from '../content/stories'
import { storiesFor, wordsIn, type Story } from '../content/story'
import { allTrickyWordPractice } from '../content/tricky-word-practice'
import type { Pattern, Pieces, Sentence, Word } from '../content/types'
import { placeChoices, relationChoices, sillyHalves, whoChoices } from '../activities/sentence/silly'
import plainWords from '../../content/words.json'
import trickyFile from '../../content/tricky-words.json'
import meanings from '../../content/word-meanings.json'
import { clipKey, sayBeat, sayLine, saySmooth, saySound, sayWord, type Speech } from './speech'

/** Everything a child can hear in one pattern: the list to record from, each thing once. */
export function scriptFor(pattern: Pattern, sentence: Sentence | undefined): Speech[] {
  const about = (name: Parameters<typeof line>[0]) => (word: Word) => sayLine(line(name, word))
  const pairs = pattern.pairs.flatMap((pair) => [pair.word, pair.other])
  const made = pattern.chains.flatMap((chain) => chain.steps.map((step) => step.word))
  const spelled = pattern.spelling.map((spelling) => spelling.word)
  const { teaching, splitting } = pattern
  const split = splitting?.words.map(({ word }) => word) ?? []
  const words = [
    pattern.example,
    ...pattern.lesson.words,
    ...(teaching?.makes.flatMap(({ word, from }) => (from ? [from, word] : [word])) ?? []),
    ...pairs,
    ...pattern.chains.map((chain) => chain.start),
    ...made,
    ...spelled,
    ...split,
    ...(pattern.otherSound?.words.map(({ word }) => word) ?? []),
    ...(sentence?.words ?? []),
  ]
  const speech = [
    ...(['lessonTap', 'readAsk', 'sentenceAsk', 'listen', 'done'] as const).map((name) =>
      sayLine(line(name)),
    ),
    sayLine(pattern.spokenName),
    ...pattern.lesson.lines.map(sayLine),
    ...(pattern.otherSound ? [sayLine(pattern.otherSound.line)] : []),
    ...pairs.flatMap((word) => [about('pairAsk')(word), about('pairMiss')(word)]),
    ...pattern.closeWords.sets.map(({ word }) => about('pairAsk')(word)),
    ...made.map(about('chainAsk')),
    ...spelled.map(about('spellAsk')),
    ...[...pairs, ...made, ...spelled, ...split].map(about('yes')),
    ...(sentence ? [sayLine(sentence.text), ...wordsToShow(sentence).map((tricky) => sayLine(tricky.line))] : []),
    ...words.map(sayWord),
    ...(teaching
      ? [
          ...[...Object.values(lessonLines), teaching.hint, ...Object.values(teaching.why)].map(sayLine),
          ...teaching.makes.flatMap(({ word, from, put, away }) => [put, ...(from ? [] : [line('chainAsk', word)]), ...(away ? [away] : [])]).map(sayLine),
          ...(teaching.breakers ? [sayLine(teaching.breakers.line), ...teaching.breakers.words.map(sayWord)] : []),
        ]
      : []),
    ...(splitting
      ? [
          ...[...Object.values(splittingLines), ...splitting.words.map(({ hint }) => hint)].map(sayLine),
          ...split.flatMap(halvesOf).map(({ word, sounds }) => (word ? sayWord(word) : sayBeat(sounds))),
        ]
      : []),
    ...words.map(smoothly),
    ...(pattern.otherSound?.words.map(({ firstTry }) => saySmooth(firstTry)) ?? []),
    ...words.flatMap((word) => word.parts.map((part) => saySound(part.sound))),
    ...pattern.sounds.map(saySound),
  ]
  return onceEach(speech)
}

/** What a child can be given. The words, sounds and buttons they all share are not part of it. */
export interface Written {
  patterns: readonly Pattern[]
  sentences: readonly Sentence[]
  stories: readonly Story[]
}

const everything: Written = { patterns: allPatterns, sentences: allSentences, stories: allStories }

export interface Script {
  /** Everything the voice says anywhere in the app, drafts too, each thing once. */
  all: readonly Speech[]
  /** The names of recordings that may still be missing, because only drafts and content that waits need them. The live site leaves those out. */
  mayWait: ReadonlySet<string>
}

/** The one list of what the voice says. The recorder, the test browsers' voice and the check that nothing is missing all use it. */
export function fullScript(written: Written = everything): Script {
  const byContent = saidIn(written, allPieces)
  const live = onLiveSite(written)
  const livePieces = { who: allPieces.who.filter(live.reaches), places: allPieces.places.filter(live.reaches) }
  const mustHave = new Set([...saidIn(live, piecesApproved ? livePieces : { who: [], places: [] }), ...sharedLines()].map(clipKey))
  return {
    all: onceEach([...byContent, ...sharedLines(), ...sharedWords()]),
    mayWait: new Set(byContent.map(clipKey).filter((key) => !mustHave.has(key))),
  }
}

function onLiveSite({ patterns, sentences, stories }: Written): Written & { reaches: (one: { pattern: string }) => boolean } {
  const shown = patternsShown(patterns, false).map(withoutDraftParts)
  const reaches = ({ pattern }: { pattern: string }) => shown.some(({ id }) => id === pattern)
  return { patterns: shown, sentences: sentences.filter((one) => one.approval === 'approved' && reaches(one)), stories: storiesFor(stories.filter(isReady), shown), reaches }
}

function saidIn({ patterns, sentences, stories }: Written, pieces: Pieces): Speech[] {
  return [
    ...patterns.flatMap((pattern) => [
      ...scriptFor(pattern, sentences.find(({ id }) => id === pattern.sentence)),
      ...[...pattern.words, ...pattern.closeWords.sets.flatMap(({ word, others }) => [word, ...others])].flatMap(wordAndSounds),
    ]),
    ...sentences.flatMap((sentence) => [
      sayLine(sentence.text),
      ...sentence.words.flatMap(wordAndSounds),
      ...wordsToShow(sentence).map(({ line }) => sayLine(line)),
      ...sentence.trickyWords.flatMap(({ word }) => trickyAgain(word.text)),
    ]),
    ...stories.flatMap((story) => [
      ...[story.title, ...story.pages.map(({ text }) => text), ...story.questions.map(({ ask }) => ask)].map(sayLine),
      ...wordsIn(story).flatMap((text) => wordAndSounds(spelled(text))),
      ...story.trickyWords.flatMap((text) => [sayLine(trickyWord(text).line), ...trickyAgain(text)]),
    ]),
    ...sillySentences(pieces),
  ]
}

/** What is said when a tricky word comes back on a later day. */
function trickyAgain(text: string): Speech[] {
  const practice = allTrickyWordPractice.find(({ tricky }) => tricky.word.text === text)
  if (!practice) return []
  const { tricky: { word }, others, spelling } = practice
  return [
    ...(['pairAsk', 'yes', ...(spelling ? (['spellAsk'] as const) : [])] as const).map((name) => sayLine(line(name, word))),
    ...others.flatMap((other) => [sayLine(line('pairMiss', other)), ...wordAndSounds(other)]),
  ]
}

function sillySentences({ who, places }: Pieces): Speech[] {
  const usable = { who: who.filter(({ silly }) => silly), places: places.filter(({ silly }) => silly) }
  return whoChoices(usable).flatMap((who) =>
    relationChoices(usable, who).flatMap((relation) =>
      placeChoices(usable, { who, relation }).flatMap((place) => sillyHalves({ who, relation, place }).map(sayLine)),
    ),
  )
}

/** Lines that the screens need, whatever content there is. */
const sharedLines = (): Speech[] =>
  [
    ...Object.values(checkLines),
    ...(mixLines ? [mixLines.begin] : []),
    ...Object.entries(storyLines).filter(([name, text]) => name !== 'approval' && !text.includes('{')).map(([, text]) => text),
    ...Object.values(sentenceLines),
    ...Object.values(buildLines),
  ].map(sayLine)

/** Every sound, and every word that is written out with its spellings, whether or not anything uses it yet. */
const sharedWords = (): Speech[] => [
  ...(Object.keys(SOUNDS) as SoundId[]).map(saySound),
  ...[...Object.keys(plainWords), ...trickyFile.words.map(({ word }) => word)].flatMap((text) => wordAndSounds(spelled(text))),
  ...trickyFile.words.flatMap(({ word, line }) => [sayLine(line), ...trickyAgain(word)]),
  ...meanings.words.map(({ line }) => sayLine(line)),
]

/** A word sounded out in one stretch. */
const smoothly = (word: Word): Speech => saySmooth(partsSaid(word).map((index) => word.parts[index]!.sound))
const wordAndSounds = (word: Word): Speech[] => [sayWord(word), smoothly(word)]

const onceEach = (speech: readonly Speech[]): Speech[] => [...new Map(speech.map((one) => [clipKey(one), one])).values()]
