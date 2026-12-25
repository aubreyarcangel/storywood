import lines from '../../content/garden-lines.json'
import { findLetterLesson, letterLessons, showsLetterLines } from './letters'
import { isShown } from './optional'

/** Two letters in the letter garden, and the lesson on them once there is one. */
export interface LetterNest {
  /** The same as its lesson's. */
  id: string
  letters: readonly [string, string]
  /** What is on its tile, such as "s t". */
  label: string
  /** What a screen reader says. */
  name: string
  hasLesson: boolean
}

/** The live site has no letter garden until the owner has approved its words, and a lesson to find in it. */
export const showsGardenLines = isShown('garden-lines.json')
export const showsGarden = showsGardenLines && showsLetterLines && letterLessons.length > 0

export const letterNests: readonly LetterNest[] = lines.nests.map((label) => {
  const [first = '', second = ''] = label.split(' ')
  const id = `${first}-${second}`
  return { id, letters: [first, second], label, name: lines.nest.replace('{first}', first).replace('{second}', second), hasLesson: findLetterLesson(id) !== undefined }
})

export const gardenLines = { button: lines.button, sign: lines.sign, name: lines.name, letters: lines.letters, back: lines.back }
