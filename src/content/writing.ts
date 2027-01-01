import written from '../../content/writing.json'
import { isShown } from './optional'

/** What writing a page says and shows. */
export const writingLines = { ...written.says, ...written.buttons, ...written.sheet }
/** Those of them that are spoken. */
export const writingSays: readonly string[] = Object.values(written.says)

/** Which pages there can be: the animals, each place with its one right word, and the animals a place is not for. */
export const writable: {
  animals: readonly string[]
  places: readonly { place: string; relation: string }[]
  notTogether: Readonly<Record<string, readonly string[]>>
} = written

/** Whether a child can write. */
export const showsWriting = isShown('writing.json')
