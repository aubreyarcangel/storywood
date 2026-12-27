import { aloudLines } from '../../content/letter-aloud'
import { soundOfLetter } from '../../content/letters'
import { HearButton } from '../../ui/HearButton'
import { NextButton } from '../../ui/NextButton'
import { usePrompt } from '../../ui/usePrompt'
import { sayLine, saySound } from '../../voice/speech'
import { LetterCard } from './LetterCard'
import { hasTail } from './hasTail'

/** The small letter beside its capital, once, so that a child who meets one in a book or a name knows it. Questions use small letters only. */
export function BigLetterStep({ letter, onDone }: { letter: string; onDone: () => void }) {
  const { heard, unheard, ask } = usePrompt([sayLine(aloudLines.big), saySound(soundOfLetter(letter))])
  return (
    <div className="question">
      <HearButton onHear={ask} unheard={unheard} />
      <div className="meet-letter big-letter">
        {/* A letter whose tail needs room is lifted, and its capital with it, so that both stand on one line. */}
        {[letter, letter.toUpperCase()].map((one) => (
          <LetterCard key={one} letter={one} lowTail={hasTail(letter)} heard={heard} />
        ))}
      </div>
      {/* Nothing is asked here, so having no sound must not stop the child. */}
      <div className="next-place">{(heard || unheard) && <NextButton onNext={onDone} />}</div>
    </div>
  )
}
