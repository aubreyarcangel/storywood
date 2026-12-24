import { line } from '../../content/lines'
import type { Word } from '../../content/types'
import { celebrate } from '../../ui/celebrate'
import { sayLine } from '../../voice/speech'
import { say, type Heard } from '../../voice/voice'

/** The child got it right. Celebrates around the word they found or made for as long as the voice says it, and no longer. */
export async function sayYes(word: Word, around: Element | null, options?: { cheer: boolean }): Promise<Heard> {
  const end = celebrate(around, options)
  const heard = await say(sayLine(line('yes', word)))
  end()
  return heard
}
