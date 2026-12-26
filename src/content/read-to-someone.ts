import written from '../../content/read-to-someone.json'
import { isShown } from './optional'
import { spelled } from './spellings'
import type { PatternId, Word } from './types'

/** What the button and the screen after it say. */
export const readToLines = { button: written.button, ask: written.ask }

const lessons = new Map(Object.entries(written.lessons).map(([id, words]) => [id, words.map(spelled)]))

/** The words a child can read to someone at the end of this lesson, if it has any here. */
export const wordsToReadTo = (id: PatternId): readonly Word[] => (isShown('read-to-someone.json') ? (lessons.get(id) ?? []) : [])
