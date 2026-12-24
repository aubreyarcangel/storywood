/** Cut-outs that stories and sentences share, made by `npm run pictures`. */
import sizes from './pictures/sizes.json'

export interface Piece {
  file: string
  /** Width and height, in the same unit for every piece. */
  width: number
  height: number
}

const files = import.meta.glob<string>('./pictures/*.webp', { eager: true, query: '?url', import: 'default' })
const measured: Readonly<Record<string, { width: number; height: number }>> = sizes

/** The cut-out with this name. Undefined until it has been made. */
export function pieceNamed(name: string): Piece | undefined {
  const file = files[`./pictures/${name}.webp`]
  const size = measured[name]
  return file && size ? { file, ...size } : undefined
}

/** The address of the picture for a word whose meaning is explained. */
export const pictureOf = ({ picture }: { picture?: string }): string | undefined => (picture ? pieceNamed(picture)?.file : undefined)
