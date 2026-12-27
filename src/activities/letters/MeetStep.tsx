import { useEffect, useState } from 'react'
import { aloudLines } from '../../content/letter-aloud'
import { type LetterLesson, soundOfLetter } from '../../content/letters'
import { HearButton } from '../../ui/HearButton'
import { NextButton } from '../../ui/NextButton'
import { usePrompt } from '../../ui/usePrompt'
import { useReady } from '../../ui/useReady'
import { sayLine, saySound } from '../../voice/speech'
import { Outline } from '../questions/Outline'
import { hasTail } from './hasTail'
import { LetterCard } from './LetterCard'

const pictures = import.meta.glob<string>('./pictures/*.webp', { eager: true, query: '?url', import: 'default' })

/** How long the child has to say the sound before the way on shows. */
const YOUR_TURN_MS = 2000

/** A new letter, beside a picture in its shape. `aloud` asks the child to say its sound too. The child can tap the letter to hear its sound as often as they like. */
export function MeetStep({ letter: { letter, picture, line }, aloud, onDone }: { letter: LetterLesson['letters'][number]; aloud: boolean; onDone: () => void }) {
  // By the picture and not the letter: the i has a dot, and the umbrella stands above its u.
  const tall = /[bdfhikltu]/.test(letter) || undefined
  const { heard, hearings, unheard, ask } = usePrompt([sayLine(line), ...(aloud ? [sayLine(aloudLines.yourTurn), saySound(soundOfLetter(letter))] : [])])
  useReady([saySound(soundOfLetter(letter))])
  const [hadTurn, setHadTurn] = useState(!aloud)
  // How often they had heard it when they asked again before their turn was over. The turn starts over once they have heard it once more.
  const [askedAgainAfter, setAskedAgainAfter] = useState(0)
  const theirTurn = !hadTurn && hearings > askedAgainAfter
  useEffect(() => {
    if (!theirTurn) return
    const wait = setTimeout(() => setHadTurn(true), YOUR_TURN_MS)
    return () => clearTimeout(wait)
  }, [theirTurn])

  function hear() {
    setAskedAgainAfter(hearings)
    ask()
  }

  /** A tap on the card says the sound and cuts the voice short, so it would never be heard to its end. Their turn comes now instead. */
  const tapCard = () => setAskedAgainAfter(0)

  return (
    <div className="question">
      <HearButton onHear={hear} unheard={unheard} />
      <div className="meet-letter">
        <div className="word-card">
          <img src={pictures[`./pictures/${picture}.webp`]} alt="" data-tall={tall} data-low={hasTail(letter) || undefined} />
        </div>
        <LetterCard letter={letter} lowTail={hasTail(letter)} heard={heard} onTap={tapCard}>
          {theirTurn && <Outline ms={YOUR_TURN_MS} />}
        </LetterCard>
      </div>
      {/* Nothing is asked here, so having no sound must not stop the child. */}
      <div className="next-place">{((heard && hadTurn) || unheard) && <NextButton onNext={onDone} />}</div>
    </div>
  )
}
