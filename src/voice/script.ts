import { lessonLines, line } from '../content/lines'
import { wordsToShow } from '../content/meanings'
import type { Pattern, Sentence, Word } from '../content/types'
import { clipKey, sayLine, saySmooth, saySound, sayWord, type Speech } from './speech'

/** Everything a child can hear in one pattern: the list to record from, each thing once. */
export function scriptFor(pattern: Pattern, sentence: Sentence | undefined): Speech[] {
  const about = (name: Parameters<typeof line>[0]) => (word: Word) => sayLine(line(name, word))
  const pairs = pattern.pairs.flatMap((pair) => [pair.word, pair.other])
  const made = pattern.chains.flatMap((chain) => chain.steps.map((step) => step.word))
  const spelled = pattern.spelling.map((spelling) => spelling.word)
  const { teaching } = pattern
  const words = [
    pattern.example,
    ...pattern.lesson.words,
    ...(teaching?.makes.flatMap(({ word, from }) => (from ? [from, word] : [word])) ?? []),
    ...pairs,
    ...pattern.chains.map((chain) => chain.start),
    ...made,
    ...spelled,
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
    ...[...pairs, ...made, ...spelled].map(about('yes')),
    ...(sentence ? [sayLine(sentence.text), ...wordsToShow(sentence).map((tricky) => sayLine(tricky.line))] : []),
    ...words.map(sayWord),
    ...(teaching
      ? [
          ...[...Object.values(lessonLines), teaching.hint, ...Object.values(teaching.why)].map(sayLine),
          ...teaching.makes.flatMap(({ word, from, put, away }) => [put, ...(from ? [] : [line('chainAsk', word)]), ...(away ? [away] : [])]).map(sayLine),
          ...(teaching.breakers ? [sayLine(teaching.breakers.line), ...teaching.breakers.words.map(sayWord)] : []),
        ]
      : []),
    ...words.map((word) => saySmooth(word.parts.map((part) => part.sound))),
    ...(pattern.otherSound?.words.map(({ firstTry }) => saySmooth(firstTry)) ?? []),
    ...words.flatMap((word) => word.parts.map((part) => saySound(part.sound))),
    ...pattern.sounds.map(saySound),
  ]
  return [...new Map(speech.map((one) => [clipKey(one), one])).values()]
}
