import { line } from '../../content/lines'
import type { Word } from '../../content/types'
import { celebrate } from '../../ui/celebrate'
import { sayLine } from '../../voice/speech'
import { say, type Heard } from '../../voice/voice'

/** `quiet` only says it, `sparkles` celebrates around the word, and `cheer` shows a short word as well. */
type How = 'quiet' | 'sparkles' | 'cheer'

/** The child got it right. Whatever shows around the word they found or made is gone when the voice has said it, or sooner. */
export async function sayYes(word: Word, around: Element | null, how: How): Promise<Heard> {
  const end = how === 'quiet' ? undefined : celebrate(around, { cheer: how === 'cheer' })
  const heard = await say(sayLine(line('yes', word)))
  end?.()
  return heard
}
