import { useEffect, useState, type CSSProperties } from 'react'
import { line } from '../../content/lines'
import type { Pattern, Word } from '../../content/types'
import { HearButton } from '../../ui/HearButton'
import { Letters } from '../../ui/Letters'
import { NextButton } from '../../ui/NextButton'
import { usePrompt } from '../../ui/usePrompt'
import { useReady } from '../../ui/useReady'
import { soundsOf, useSoundOut } from '../../ui/useSoundOut'
import { sayLine, sayWord } from '../../voice/speech'
import { say } from '../../voice/voice'

/** Long enough to try the word before checking it, and how long the outline takes to go around. A tap before this only wobbles the letters. */
const TRY_FIRST_MS = 1500

interface Props {
  words: readonly Word[]
  /** The letters of this pattern light once a word is read. */
  lit?: Pattern
  /** Checking a word sounds it out before saying it, for a child who is only starting to join sounds. */
  slowly?: boolean
  onDone: () => void
}

/** The child reads each word out loud while a golden outline goes around it. Once it is all the way around, they tap the word to
 *  check. The app cannot hear them, so nothing is scored. */
export function ReadStep({ words, lit, slowly = false, onDone }: Props) {
  const [read, setRead] = useState(0)
  const { heard, unheard, ask } = usePrompt([sayLine(line('readAsk'))], read === words.length)
  useReady(words.flatMap((word) => (slowly ? soundsOf(word) : [sayWord(word)])))
  const { sounding, soundOut } = useSoundOut()
  const [checked, setChecked] = useState<number>()
  // Which word may be checked, so that the next one never starts out ready.
  const [readyAt, setReadyAt] = useState<number>()
  const ready = readyAt === read
  const [early, setEarly] = useState(0)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    if (!heard) return
    const wait = setTimeout(() => setReadyAt(read), TRY_FIRST_MS)
    return () => clearTimeout(wait)
  }, [heard, read])

  async function check(word: Word, place: number) {
    if (place > read || !heard) return
    if (place === read && !ready) return setEarly(early + 1)
    setChecked(place)
    const result = slowly ? await soundOut(word) : await say(sayWord(word))
    setFailed(result === 'unheard')
    if (result !== 'heard' || place !== read) return
    setRead((before) => Math.max(before, place + 1))
    setEarly(0)
  }

  return (
    <div className="question">
      <HearButton onHear={ask} unheard={unheard || failed} />
      <ol className="read-words" data-slowly={slowly || undefined}>
        {words.map((word, place) => (
          <li key={word.text}>
            <button
              type="button"
              className="read-word"
              aria-label={word.text}
              aria-current={place === read || undefined}
              data-ready={(place === read && ready) || undefined}
              data-read={place < read || undefined}
              disabled={place > read}
              onClick={() => void check(word, place)}
            >
              {/* A new key plays the wobble again. Only the letters have it, so the outline is not started over. */}
              <span className="read-letters" key={place === read ? early : 0} data-early={(place === read && early > 0 && !ready) || undefined}>
                <Letters word={word} lit={place < read ? lit : undefined} sounding={place === checked ? sounding : null} />
              </span>
              {place === read && heard && <Outline />}
            </button>
          </li>
        ))}
      </ol>
      <div className="next-place">{read === words.length && <NextButton onNext={onDone} />}</div>
    </div>
  )
}

/** Measured, because older Safari may not take a `pathLength` on a rectangle. It sets off only then, because older Safari does not
 *  notice a length that changes once the outline is moving. */
function measure(rect: SVGRectElement | null) {
  if (!rect) return
  rect.style.setProperty('--around', `${rect.getTotalLength()}px`)
  rect.dataset.measured = ''
}

/** Draws itself around the word it is in. */
function Outline() {
  return (
    <svg className="read-outline" aria-hidden="true" style={{ '--try-first': `${TRY_FIRST_MS}ms` } as CSSProperties}>
      <rect ref={measure} />
    </svg>
  )
}
