import written from '../../content/letter-start-lines.json'
import { letterLessons, type LetterChoice, showsLetterLines } from './letters'
import { isLive, isShown } from './optional'

/** What the question to a grown-up, its answers and the letter check say. */
export const letterStartLines = { notYet: written.notYet, yes: written.yes, notSure: written.notSure, begin: written.begin, start: written.start, stop: written.stop }

/** The letters that the letter check asks for, in order. */
export const letterCheckQuestions: readonly LetterChoice[] = written.questions

export const letterStartLive = isLive('letter-start-lines.json')

export const showsLetterStartLines = isShown('letter-start-lines.json')

/** Whether this site has a way to the letters. Until then a new child has the Start button, and nobody is asked. */
export const showsLetterStart = showsLetterStartLines && showsLetterLines && letterLessons.length > 0

/** The question for a grown-up, in pieces. Every second piece is one of the words, to show in bold. */
export function canTheyRead(name: string): string[] {
  const [before = '', after = ''] = name ? written.ask.split('{name}') : ['', written.askWithoutName]
  const [first = '', ...rest] = after.split('*')
  // The name is put in last, so that a star in it is only a star.
  return [before + (name || '') + first, ...rest]
}
