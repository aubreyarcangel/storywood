import type { PatternId, Picture, Sentence } from './types'

/** One of the four pictures. `misread` is absent on the right one. */
export interface Choice {
  picture: Picture
  misread?: string
}

/** One sentence, from its tricky words to the right picture. */
export interface Round {
  sentence: Sentence
  withGrownUp: boolean
  phase: 'tricky-words' | 'reading' | 'choosing' | 'done'
  /** Tricky words still to be taught, first one showing. */
  toTeach: readonly string[]
  choices: readonly Choice[]
  /** Indexes into `choices` that were picked and are wrong. */
  faded: readonly number[]
  /** Words sounded out for the child before their first answer. */
  heard: readonly string[]
  firstAnswer?: { correct: boolean; misread?: string }
}

export type RoundAction =
  | { type: 'taught' }
  | { type: 'heard'; word: string }
  | { type: 'read' }
  | { type: 'pick'; choice: number }

export interface StartRound {
  sentence: Sentence
  /** Tricky words this child has already been taught. */
  taught: ReadonlySet<string>
  withGrownUp?: boolean
  /** Returns a number from 0 up to 1, like Math.random. */
  random: () => number
}

export function startRound({ sentence, taught, withGrownUp = false, random }: StartRound): Round {
  const toTeach = sentence.trickyWords.filter((word) => !taught.has(word))
  const choices: Choice[] = [
    { picture: sentence.picture },
    ...sentence.wrong.map(({ from, picture }) => ({ picture, misread: from })),
  ]
  return {
    sentence,
    withGrownUp,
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
    case 'heard': {
      const word = action.word.toLowerCase()
      if (round.firstAnswer || round.phase === 'tricky-words' || round.heard.includes(word)) return round
      return { ...round, heard: [...round.heard, word] }
    }
    case 'read':
      return round.phase === 'reading' ? { ...round, phase: 'choosing' } : round
    case 'pick': {
      const choice = round.choices[action.choice]
      if (round.phase !== 'choosing' || !choice || round.faded.includes(action.choice)) return round
      const correct = choice.misread === undefined
      const firstAnswer = round.firstAnswer ?? { correct, misread: choice.misread }
      if (correct) return { ...round, firstAnswer, phase: 'done' }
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

/** What the reading record is told about a sentence. It decides what each fact is worth. */
export interface SentenceAnswer {
  sentence: string
  pattern: PatternId
  patternWords: readonly string[]
  needs: readonly PatternId[]
  correct: boolean
  /** The word a wrong first answer misread. */
  misread?: string
  /** Words sounded out for the child before they answered. */
  heard: readonly string[]
  withGrownUp: boolean
}

/** The report, available from the first answer on, so leaving before the end loses nothing. */
export function answerOf(round: Round): SentenceAnswer | undefined {
  if (!round.firstAnswer) return undefined
  const { id, pattern, patternWords, needs } = round.sentence
  return {
    sentence: id,
    pattern,
    patternWords,
    needs,
    ...round.firstAnswer,
    heard: round.heard,
    withGrownUp: round.withGrownUp,
  }
}

function shuffle<T>(items: readonly T[], random: () => number): T[] {
  const left = [...items]
  const out: T[] = []
  while (left.length > 0) out.push(...left.splice(Math.floor(random() * left.length), 1))
  return out
}
