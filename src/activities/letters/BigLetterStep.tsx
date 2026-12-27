import { aloudLines } from '../../content/letter-aloud'
import { soundOfLetter } from '../../content/letters'
import { HearButton } from '../../ui/HearButton'
import { NextButton } from '../../ui/NextButton'
import { usePrompt } from '../../ui/usePrompt'
import { sayLine, saySound } from '../../voice/speech'
import { say } from '../../voice/voice'

/** The small letter beside its capital, once, so that a child who meets one in a book or a name knows it. Questions use small letters only.
 *  A letter whose tail needs room is lifted, and its capital with it, so that both stand on one line. */
export function BigLetterStep({ letter, onDone }: { letter: string; onDone: () => void }) {
  const sound = saySound(soundOfLetter(letter))
  const { heard, unheard, ask } = usePrompt([sayLine(aloudLines.big), sound])
  return (
    <div className="question">
      <HearButton onHear={ask} unheard={unheard} />
      <div className="meet-letter big-letter">
        {[letter, letter.toUpperCase()].map((one) => (
          <button key={one} type="button" className="word-card letter-card reading" data-low={/[gjpy]/i.test(one) || undefined} data-wide={/[mw]/i.test(one) || undefined} aria-disabled={!heard} onClick={() => heard && void say(sound)}>
            {one}
          </button>
        ))}
      </div>
      <div className="next-place">{(heard || unheard) && <NextButton onNext={onDone} />}</div>
    </div>
  )
}
