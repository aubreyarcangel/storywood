import { lessonLines, line, splittingLines } from '../content/lines'
import { halvesOf, partsSaid } from '../content/split'
import { wordsToShow } from '../content/meanings'
import type { Pattern, Sentence, Word } from '../content/types'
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
    ...words.map((word) => saySmooth(partsSaid(word).map((index) => word.parts[index]!.sound))),
    ...(pattern.otherSound?.words.map(({ firstTry }) => saySmooth(firstTry)) ?? []),
    ...words.flatMap((word) => word.parts.map((part) => saySound(part.sound))),
    ...pattern.sounds.map(saySound),
  ]
  return [...new Map(speech.map((one) => [clipKey(one), one])).values()]
}
