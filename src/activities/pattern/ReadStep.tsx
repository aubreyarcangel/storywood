import { useEffect, useState } from 'react'
import { line } from '../../content/lines'
import type { SoundId } from '../../content/sounds'
import type { Word } from '../../content/types'
import { HearButton } from '../../ui/HearButton'
import { Letters } from '../../ui/Letters'
import { NextButton } from '../../ui/NextButton'
import { usePrompt } from '../../ui/usePrompt'
import { sayLine, sayWord } from '../../voice/speech'
import { say } from '../../voice/voice'

/** Long enough to try the word before checking it. A tap before this does nothing but wobble. */
const TRY_FIRST_MS = 1500

interface Props {
  words: readonly Word[]
  lit: readonly SoundId[]
  onDone: () => void
}

/** The child reads each word out loud, then taps it to check. The app cannot hear them, so nothing is scored. */
export function ReadStep({ words, lit, onDone }: Props) {
  const [read, setRead] = useState(0)
  const { heard, unheard, ask } = usePrompt([sayLine(line('readAsk'))], read === words.length)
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
    const result = await say(sayWord(word))
    setFailed(result === 'unheard')
    if (result !== 'heard' || place !== read) return
    setRead((before) => Math.max(before, place + 1))
    setEarly(0)
  }

  return (
    <div className="question">
      <HearButton onHear={ask} unheard={unheard || failed} />
      <ol className="read-words">
        {words.map((word, place) => (
          <li key={word.text}>
            <button
              type="button"
              // A new key plays the wobble again.
              key={place === read ? early : 0}
              className="read-word"
              aria-label={word.text}
              aria-current={place === read || undefined}
              data-early={(place === read && early > 0 && !ready) || undefined}
              data-ready={(place === read && ready) || undefined}
              data-read={place < read || undefined}
              disabled={place > read}
              onClick={() => void check(word, place)}
            >
              <Letters word={word} lit={place < read ? lit : []} />
            </button>
          </li>
        ))}
      </ol>
      <div className="next-place">{read === words.length && <NextButton onNext={onDone} />}</div>
    </div>
  )
}
