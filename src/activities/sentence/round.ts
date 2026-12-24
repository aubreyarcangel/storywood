import type { PatternId, Picture, Sentence } from '../../content/types'
import type { TrickyWord } from '../../content/spellings'
import type { RecordEvent } from '../../record'

type SentenceAnswered = Extract<RecordEvent, { type: 'sentence answered' }>

/** One of the four pictures. */
export interface Choice {
  picture: Picture
  /** What it shows, in words. The right one shows the sentence itself. */
  meaning: string
  /** The word a child misread to pick this. Absent on the right one. */
  misread?: string
}

/** One sentence, from its tricky words to the right picture. */
export interface Round {
  sentence: Sentence
  /** False when it was offered for reading with a grown-up. */
  ready: boolean
  phase: 'tricky-words' | 'reading' | 'choosing' | 'done'
  /** Tricky words still to be taught, first one showing. */
  toTeach: readonly TrickyWord[]
  choices: readonly Choice[]
  /** Indexes into `choices` that were picked and are wrong. */
  faded: readonly number[]
  /** Words sounded out for the child before their first answer. */
  heard: readonly string[]
  firstAnswer?: Choice
}

export type RoundAction =
  | { type: 'taught'; heard: boolean }
  | { type: 'heard'; word: string }
  | { type: 'read' }
  | { type: 'pick'; choice: number }

export interface StartRound {
  sentence: Sentence
  ready: boolean
  /** Tricky words this child has already been taught. */
  taught: ReadonlySet<string>
  /** Returns a number from 0 up to 1, like Math.random. */
  random: () => number
}

export function startRound({ sentence, ready, taught, random }: StartRound): Round {
  const toTeach = sentence.trickyWords.filter(({ word }) => !taught.has(word.text))
  const choices: Choice[] = [
    { picture: sentence.picture, meaning: sentence.text },
    ...sentence.wrong.map(({ from, to, picture }) => ({
      picture,
      meaning: sentence.text.replace(new RegExp(`\\b${from}\\b`, 'i'), to),
      misread: from,
    })),
  ]
  return {
    sentence,
    ready,
    phase: toTeach.length > 0 ? 'tricky-words' : 'reading',
    toTeach,
    choices: shuffle(choices, random),
    faded: [],
    heard: [],
  }
}

/** Taps that make no sense in the current phase change nothing, so a double tap is harmless. */
export function playRound(round: Round, action: RoundAction): Round {
  switch (action.type) {
    case 'taught': {
      if (round.phase !== 'tricky-words') return round
      const toTeach = round.toTeach.slice(1)
      return { ...round, toTeach, phase: toTeach.length > 0 ? 'tricky-words' : 'reading' }
    }
    case 'heard':
      if (round.firstAnswer || round.heard.includes(action.word)) return round
      return { ...round, heard: [...round.heard, action.word] }
    case 'read':
      return round.phase === 'reading' ? { ...round, phase: 'choosing' } : round
    case 'pick': {
      const choice = round.choices[action.choice]
      if (round.phase !== 'choosing' || !choice || round.faded.includes(action.choice)) return round
      const firstAnswer = round.firstAnswer ?? choice
      if (choice.misread === undefined) return { ...round, firstAnswer, phase: 'done' }
      return { ...round, firstAnswer, faded: [...round.faded, action.choice] }
    }
  }
}

export interface Help {
  /** The word to look at again. */
  word: string
  /** On the second miss the word is sounded out and the right picture glows. */
  showAnswer: boolean
}

/** What to point at after a wrong answer, or undefined when there is nothing to help with. */
export function helpFor(round: Round): Help | undefined {
  const last = round.faded.at(-1)
  const word = last === undefined ? undefined : round.choices[last]?.misread
  if (round.phase !== 'choosing' || word === undefined) return undefined
  return { word, showAnswer: round.faded.length > 1 }
}

/** What the reading record is told, from the first answer on. */
export function answerOf(round: Round, patternsIn: (word: string) => PatternId[]): SentenceAnswered | undefined {
  const { sentence, firstAnswer, heard, ready } = round
  if (!firstAnswer) return undefined
  return {
    type: 'sentence answered',
    sentence: sentence.id,
    // The question is on the screen, not in the voice, so there is always a right or wrong to report.
    answer: firstAnswer.misread === undefined ? 'right' : 'missed',
    misread: firstAnswer.misread === undefined ? [] : patternsIn(firstAnswer.misread),
    helped: [...new Set(heard.flatMap(patternsIn))],
    withGrownUp: !ready,
  }
}

export function shuffle<T>(items: readonly T[], random: () => number): T[] {
  const left = [...items]
  const out: T[] = []
  while (left.length > 0) out.push(...left.splice(Math.floor(random() * left.length), 1))
  return out
}
