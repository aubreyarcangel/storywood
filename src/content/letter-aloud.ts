import written from '../../content/letter-aloud.json'
import { isShown } from './optional'
import { spelled } from './spellings'
import type { Word } from './types'

/** What a child says out loud in a letter lesson. */
export interface Aloud {
  /** Sounded out with the voice. */
  together: Word
  /** Read alone, each one tapped to check it. */
  alone: readonly Word[]
}

export const aloudLines = { yourTurn: written.yourTurn, big: written.big, sayWithMe: written.sayWithMe, readAlone: written.readAlone }

/** Every lesson's, drafts too. */
export const allAloud: ReadonlyMap<string, Aloud> = new Map(
  Object.entries(written.lessons).map(([id, { together, alone }]) => [id, { together: spelled(together), alone: alone.map(spelled) }]),
)

/** What the child says out loud in this lesson, if it asks for anything here. */
export const aloudIn = (lesson: string): Aloud | undefined => (isShown('letter-aloud.json') ? allAloud.get(lesson) : undefined)
