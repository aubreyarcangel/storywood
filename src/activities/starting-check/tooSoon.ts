import type { StartingCheckAnswer } from '../../record'

/** How many words at the start may show that a child does not read yet, and how many of them they miss. */
const FIRST_WORDS = 3
const MISSED = 2

/**
 * Whether the first words show that the child does not read yet. With two missed out of three, a child who only guesses is seen
 * eight times in ten, and with the first two only five in ten. A child who reads is taken for one who does not about twice in a hundred.
 */
export const wordsAreTooSoon = (answers: readonly StartingCheckAnswer[]): boolean =>
  answers.length <= FIRST_WORDS && answers.filter(({ answer }) => answer === 'missed').length >= MISSED
