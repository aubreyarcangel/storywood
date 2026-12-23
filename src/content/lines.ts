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

/** What the starting check and the later checks say. A child hears each, and reads it too. */
export const checkLines = written.checks
