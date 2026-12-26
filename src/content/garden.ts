import lines from '../../content/garden-lines.json'

/** Two letters in the letter garden, and the lesson on them. */
export interface LetterNest {
  /** The same as its lesson's. */
  id: string
  letters: readonly [string, string]
  /** What is on its tile, such as "s t". */
  label: string
  /** What a screen reader says. */
  name: string
}

export const letterNests: readonly LetterNest[] = lines.nests.map((label) => {
  const [first = '', second = ''] = label.split(' ')
  const id = `${first}-${second}`
  return { id, letters: [first, second], label, name: lines.nest.replace('{first}', first).replace('{second}', second) }
})

export const gardenLines = { button: lines.button, sign: lines.sign, name: lines.name, letters: lines.letters, back: lines.back }
