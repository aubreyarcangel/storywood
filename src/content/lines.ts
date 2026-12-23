import written from '../../content/lines.json'
import type { Word } from './types'

export type LineName = keyof typeof written.pattern

/** One line for the voice, with its word filled in. The lines themselves are in `content/lines.json`. */
export function line(name: LineName, word?: Word): string {
  const text = written.pattern[name]
  if (text.includes('{word}') !== (word !== undefined)) throw new Error(`The line "${name}" and its word do not match`)
  return text.replace('{word}', word?.text ?? '')
}

/** The words on buttons. */
export const buttons = written.buttons

/** What the voice says in the starting check and the later checks. DRAFT until the owner has read every line. */
export const lines = {
  startingCheck: 'Tap the word you hear.',
  startingCheckEnd: 'Thank you! Now I know where we can start.',
  check: 'Show me what you remember!',
  checkPassed: 'You remembered!',
  checkMissed: 'Nearly! Let us practice, and try again another day.',
} as const
