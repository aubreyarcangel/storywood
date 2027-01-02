import { everySillyHalf } from '../activities/sentence/silly'
import { buildLines, rightOrders } from '../content/building'
import { letterCheckQuestions, letterStartLines } from '../content/letter-start'
import { allLetterLessons, firstLetterLine, letterLines, type LetterLesson, lettersLive, soundOfLetter } from '../content/letters'
import { beatLines, checkLines, lessonLines, line, mixLines, sentenceLines, splittingLines } from '../content/lines'
import { type Content, onLiveSite } from '../content/live'
import { canGoLive } from '../content/ready'
import { explained, wordsToShow } from '../content/meanings'
import { allChapterBooks, answersInWords, type ChapterBook, wordsOfBook, youReadLine } from '../content/chapter-books'
import { allPatterns, allSentences } from '../content/patterns'
import { allPieces } from '../content/pieces'
import { SOUNDS, type SoundId } from '../content/sounds'
import { allTrickyWords, everyWord, spelled, trickyWord } from '../content/spellings'
import { halvesToSpell, partsSaid } from '../content/split'
import { allAloud, aloudLines } from '../content/letter-aloud'
import { isLive } from '../content/optional'
import { readToLines, wordsToReadTo } from '../content/read-to-someone'
import { allStories, lines as storyLines } from '../content/stories'
import { storiesFor, type MeaningQuestion, type WhyQuestion, wordsIn } from '../content/story'
import { allTrickyWordPractice } from '../content/tricky-word-practice'
import type { Pattern, Sentence, Word } from '../content/types'
import { writingSays } from '../content/writing'
import { clipKey, sayBeat, sayLine, saySmooth, saySound, sayWord, type Speech } from './speech'

/** Everything a child can hear in one pattern: the list to record from, each thing once. */
export function scriptFor(pattern: Pattern, sentence: Sentence | undefined): Speech[] {
  const about = (name: Parameters<typeof line>[0]) => (word: Word) => sayLine(line(name, word))
  const pairs = pattern.pairs.flatMap((pair) => [pair.word, pair.other])
  const made = pattern.chains.flatMap((chain) => chain.steps.map((step) => step.word))
  const spelled = pattern.spelling.map((spelling) => spelling.word)
  const { teaching, splitting, twoMoves, squeezing, soundAlikes } = pattern
  const split = splitting?.words.map(({ word }) => word) ?? []
  const words = [
    pattern.example,
    ...pattern.lesson.words,
    ...(teaching?.makes.flatMap(({ word, from }) => (from ? [from, word] : [word])) ?? []),
    ...(squeezing?.words.flatMap(({ word, from }) => [...from, word]) ?? []),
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
    ...(wordsToReadTo(pattern.id).length > 0 ? [sayLine(readToLines.ask)] : []),
    ...(soundAlikes
      ? [
          ...[soundAlikes.begin, soundAlikes.hint].map(sayLine),
          ...soundAlikes.pairs.flat().flatMap(({ word, means, sentence }) => [sayWord(word), sayLine(means), sayLine(sentence), about('yes')(word)]),
        ]
      : []),
    ...(squeezing ? [...squeezing.words.map(({ ask }) => ask), squeezing.hint].map(sayLine) : []),
    ...(splitting
      ? [
          ...[...Object.values(splittingLines), ...splitting.words.map(({ hint }) => hint)].map(sayLine),
          ...splitting.words.flatMap(({ sides }) => sides).map(({ word, sounds }) => (word ? sayWord(word) : sayBeat(sounds))),
        ]
      : []),
    ...spelled.flatMap((word) => {
      const halves = halvesToSpell(word, pattern)
      return halves ? [sayLine(beatLines.first), sayLine(beatLines.next), ...halves.filter(({ sounds }) => sounds.length > 1).map(({ sounds }) => saySmooth(sounds))] : []
    }),
    ...(twoMoves
      ? [
          ...[...twoMoves.words.map(({ first }) => first), ...twoMoves.words.flatMap(({ whyEnding }) => whyEnding ?? []), ...(twoMoves.stays ? [twoMoves.stays] : []), ...(twoMoves.shown ? [twoMoves.shown.put] : []), ...(twoMoves.makes ?? []).map(({ put }) => put)].map(sayLine),
          ...twoMoves.words.flatMap(({ word }) => [about('chainAsk')(word), about('yes')(word)]),
          ...twoMoves.words.flatMap(({ from, word }) => [from, word]).flatMap(wordAndSounds),
        ]
      : []),
    ...words.map(smoothly),
    ...(pattern.otherSound?.words.map(({ firstTry }) => saySmooth(firstTry)) ?? []),
    ...words.flatMap((word) => word.parts.map((part) => saySound(part.sound))),
    ...pattern.sounds.map(saySound),
  ]
  return onceEach(speech)
}

export interface Script {
  /** Everything the voice says anywhere in the app, drafts too, each thing once. */
  all: readonly Speech[]
  /** The names of recordings that may still be missing, because only content that the live site leaves out needs them. */
  mayWait: ReadonlySet<string>
}

const everything: Content = { patterns: allPatterns, sentences: allSentences, stories: allStories, pieces: allPieces }

/** The one list of what the voice says. The recorder, the test browsers' voice and the check that nothing is missing all use it. */
export function fullScript(content = everything): Script {
  const letters = allLetterLessons.flatMap(saidInLetters)
  const aloud = saidAloud()
  const start = saidInLetterCheck()
  const books = allChapterBooks.flatMap(saidInBook)
  const byContent = [...saidIn(content), ...letters, ...start, ...aloud, ...books]
  const live = onLiveSite(content)
  const liveBooks = storiesFor(allChapterBooks.filter(canGoLive), live.patterns)
  const mustHave = new Set([...saidIn(live), ...liveBooks.flatMap(saidInBook), ...(lettersLive ? [...letters, ...start, ...(isLive('letter-aloud.json') ? aloud : [])] : []), ...shared()].map(clipKey))
  return {
    all: onceEach([...byContent, ...shared(), ...writtenOut()]),
    mayWait: new Set(byContent.map(clipKey).filter((key) => !mustHave.has(key))),
  }
}

function saidIn({ patterns, sentences, stories, pieces }: Content): Speech[] {
  const isHere = (piece: { pattern: string }) => patterns.some(({ id }) => id === piece.pattern)
  const silly = { who: pieces.who.filter(isHere), places: pieces.places.filter(isHere) }
  return [
    ...patterns.flatMap((pattern) => [
      ...scriptFor(pattern, sentences.find(({ id }) => id === pattern.sentence)),
      ...[...pattern.words, ...pattern.closeWords.sets.flatMap(({ word, others }) => [word, ...others])].flatMap(wordAndSounds),
    ]),
    ...sentences.flatMap((sentence) => [
      ...rightOrders(sentence).map(({ text }) => sayLine(text)),
      ...sentence.words.flatMap(wordAndSounds),
      ...wordsToShow(sentence).map(({ line }) => sayLine(line)),
      ...sentence.trickyWords.flatMap(({ word }) => trickyAgain(word.text)),
    ]),
    ...stories.flatMap((story) => [
      ...[story.title, ...(story.trueLine ? [story.trueLine] : []), ...story.pages.map(({ text }) => text), ...story.questions.map(({ ask }) => ask), ...(story.why ? saidInWhy(story.why) : []), ...(story.meaning ? saidInMeaning(story.meaning) : [])].map(sayLine),
      ...wordsIn(story).flatMap((text) => wordAndSounds(spelled(text))),
      ...story.trickyWords.flatMap((text) => [sayLine(trickyWord(text).line), ...trickyAgain(text)]),
    ]),
    ...everySillyHalf(silly).map(sayLine),
    // A child can tap each word of a silly sentence.
    ...[...silly.who, ...silly.places].flatMap(({ word }) => wordAndSounds(word)),
  ]
}

/** Everything a child can hear in a book in chapters. Its paragraphs are not read out: only one line beside each picture is. */
const saidInBook = (book: ChapterBook): Speech[] => [
  sayLine(book.title),
  ...book.chapters.map((_, i) => sayLine(youReadLine(i + 1))),
  ...book.chapters.flatMap(({ title, pictures, questions }) => [title, ...pictures.map(({ line }) => line), ...questions.map(({ ask }) => ask), ...answersInWords(questions)]).map(sayLine),
  ...wordsOfBook(book).flatMap((text) => wordAndSounds(spelled(text))),
]

const saidInWhy = ({ ask, answer, wrong, clue, because }: WhyQuestion): string[] => [ask, answer, ...wrong, clue.line, ...clue.wrong, because]

const saidInMeaning = ({ ask, answer, wrong, because }: MeaningQuestion): string[] => [ask, answer, ...wrong, because]

/** Everything a child can hear in a lesson on two letters. */
function saidInLetters({ letters, lookBack, find, firsts, makes, read }: LetterLesson): Speech[] {
  const readings = read.flatMap(({ word, pictures }) => [word, ...pictures])
  return [
    ...[...Object.values(letterLines), ...letters.map(({ line }) => line), ...makes.map(({ line }) => line), ...firsts.map(({ word }) => firstLetterLine(word))].map(sayLine),
    ...[lessonLines.thatSays, line('listen'), line('done')].map(sayLine),
    ...[...lookBack, ...find, ...firsts].flatMap(({ choices }) => choices).map((letter) => saySound(soundOfLetter(letter))),
    ...firsts.map(({ word }) => sayWord(word)),
    ...[...makes.map(({ word }) => word), ...readings].flatMap(wordAndSounds),
    ...readings.flatMap((word) => [sayLine(line('yes', word)), sayLine(line('pairMiss', word))]),
  ]
}

/** Everything more in the letter lessons where the child says something out loud. */
const saidAloud = (): Speech[] => [
  ...Object.values(aloudLines).map(sayLine),
  ...[...allAloud.values()].flatMap(({ together, alone }) => [together, ...alone]).flatMap(wordAndSounds),
]

/** Everything a child can hear in the letter check, besides the lines that every check has. */
const saidInLetterCheck = (): Speech[] => [sayLine(letterStartLines.begin), sayLine(letterLines.tap), ...letterCheckQuestions.map(({ letter }) => saySound(soundOfLetter(letter)))]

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

/**
 * What is said whatever content there is: the lines that screens need, the small words of every silly sentence, and every
 * letter sound, because a wrong tile says its own.
 */
const shared = (): Speech[] => [
  ...[
    ...Object.values(checkLines),
    ...(mixLines ? [mixLines.begin] : []),
    // Nothing reads out the button "Read without pictures" or the label "True book", so they have no recording.
    ...Object.entries(storyLines).filter(([name, text]) => !['approval', 'withoutPictures', 'trueBook'].includes(name) && !text.includes('{')).map(([, text]) => text),
    ...Object.values(sentenceLines),
    ...writingSays,
    ...Object.values(buildLines),
  ].map(sayLine),
  ...['the', 'is', 'in', 'on'].flatMap((text) => wordAndSounds(spelled(text))),
  ...(Object.keys(SOUNDS) as SoundId[]).map(saySound),
]

/** Every word that is written out with its spellings, whether or not anything uses it yet. */
const writtenOut = (): Speech[] => [
  ...everyWord.flatMap(wordAndSounds),
  ...allTrickyWords.flatMap(({ word, line }) => [sayLine(line), ...trickyAgain(word.text)]),
  ...explained.map(({ line }) => sayLine(line)),
]

/** A word sounded out in one stretch. */
const smoothly = (word: Word): Speech => saySmooth(partsSaid(word).map((index) => word.parts[index]!.sound))
const wordAndSounds = (word: Word): Speech[] => [sayWord(word), smoothly(word)]

const onceEach = (speech: readonly Speech[]): Speech[] => [...new Map(speech.map((one) => [clipKey(one), one])).values()]
