import { useEffect, useState } from 'react'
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
import { Outline } from './Outline'

/** Long enough to try the word before checking it, and how long the outline takes to go around. A tap before this only wobbles the letters. */
const TRY_FIRST_MS = 1500
/** Joining sounds for the first time takes longer. */
const TRY_SLOWLY_MS = 2500

interface Props {
  words: readonly Word[]
  /** The letters of this pattern light once a word is read. */
  lit?: Pattern
  /** Checking a word sounds it out before saying it, for a child who is only starting to join sounds. */
  slowly?: boolean
  /** What the child is told to do. */
  instruction?: string
  onDone: () => void
}

/** The child reads each word out loud while a golden outline goes around it. Once it is all the way around, they tap the word to
 *  check. The app cannot hear them, so nothing is scored. */
export function ReadStep({ words, lit, slowly = false, instruction = line('readAsk'), onDone }: Props) {
  const tryFirst = slowly ? TRY_SLOWLY_MS : TRY_FIRST_MS
  const [read, setRead] = useState(0)
  const { heard, unheard, ask, retry } = usePrompt([sayLine(instruction)], read === words.length)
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
    const wait = setTimeout(() => setReadyAt(read), tryFirst)
    return () => clearTimeout(wait)
  }, [heard, read, tryFirst])

  async function check(word: Word, place: number) {
    if (retry) return retry()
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
              {place === read && heard && <Outline ms={tryFirst} />}
            </button>
          </li>
        ))}
      </ol>
      {/* A child who is only starting is never stopped by having no sound. */}
      <div className="next-place">{(read === words.length || (slowly && (unheard || failed))) && <NextButton onNext={onDone} />}</div>
    </div>
  )
}
