import type { Picture } from '../../content/types'
import { standInFor } from './standInPictures'

/** One picture of a sentence. STAND-IN: emoji, until the pieces are painted. */
export function ScenePicture({ picture }: { picture: Picture }) {
  if (picture.kind === 'drawn') {
    return (
      <span className="scene is-drawn" aria-hidden="true">
        {standInFor(picture.id).map((emoji, i) => (
          <span key={i}>{emoji}</span>
        ))}
      </span>
    )
  }
  return (
    <span className={`scene is-${picture.relation}`} aria-hidden="true">
      <Piece name={picture.place} role="place" />
      <Piece name={picture.who} role="who" />
    </span>
  )
}

/** Someone alone, while a silly sentence is still being made. */
export function LonePicture({ who }: { who: string }) {
  return (
    <span className="scene is-alone" aria-hidden="true">
      <Piece name={who} role="who" />
    </span>
  )
}

function Piece({ name, role }: { name: string; role: 'who' | 'place' }) {
  const emoji = standInFor(name)
  return (
    <span className={`piece ${role}`}>
      {emoji.at(-1)}
      {emoji.length > 1 && <span className="variant">{emoji[0]}</span>}
    </span>
  )
}
