import type { Pattern } from '../../content/types'
import { BackToWood } from '../../ui/BackToWood'
import { SoundedWord } from '../../ui/SoundedWord'
import type { ActivityProps } from '../types'

interface Props extends ActivityProps {
  pattern: Pattern
}

/** The seven steps are being built next. */
export function PatternActivity({ pattern, onLeave }: Props) {
  return (
    <main className="placeholder">
      <BackToWood onLeave={onLeave} />
      <h1 style={{ fontSize: '5rem' }}>
        <SoundedWord word={pattern.example} lit={pattern.sounds} />
      </h1>
    </main>
  )
}
