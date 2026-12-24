import { line } from '../../content/lines'
import type { Word } from '../../content/types'
import { celebrate } from '../../ui/celebrate'
import { sayLine } from '../../voice/speech'
import { say, type Heard } from '../../voice/voice'

/** The child got it right. Celebrates around the word they found or made, while the voice says it. */
export function sayYes(word: Word, around: Element | null): Promise<Heard> {
  celebrate(around)
  return say(sayLine(line('yes', word)))
}
