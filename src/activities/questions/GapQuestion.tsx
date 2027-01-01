import { useRef, useState } from 'react'
import { line } from '../../content/lines'
import type { Pattern, SoundAlike, SoundAlikePair } from '../../content/types'
import { celebrate } from '../../ui/celebrate'
import { HearButton } from '../../ui/HearButton'
import { Letters } from '../../ui/Letters'
import { NextButton } from '../../ui/NextButton'
import { usePrompt } from '../../ui/usePrompt'
import { useReady } from '../../ui/useReady'
import { sayLine } from '../../voice/speech'
import { say } from '../../voice/voice'
import './soundAlikes.css'
import type { QuestionProps } from './types'

interface Props extends QuestionProps {
  pair: SoundAlikePair
  /** The pattern being taught. Its letters light up once the child has answered. */
  lit: Pattern
  asked: SoundAlike
  /** Said after a second miss. */
  hint: string
  /** Said before the first question. */
  opening?: string | undefined
}

/** The voice reads a sentence, and the child taps the spelling that fits its gap. The words sound the same, so only the meaning tells. */
export function GapQuestion({ pair, lit, asked, hint, opening, onAnswer, onDone, onSkip }: Props) {
  const [misses, setMisses] = useState(0)
  const missed = misses > 0
  /** The word whose meaning the voice is telling after a miss. A double tap on it is one miss, not two. */
  const explaining = useRef<SoundAlike>(undefined)
  const [found, setFound] = useState(false)
  const { heard, unheard, ask, retry } = usePrompt([sayLine(asked.sentence)], found, opening === undefined ? undefined : sayLine(opening))
  const yes = [sayLine(line('yes', asked.word)), sayLine(asked.means)]
  useReady([...yes, sayLine(hint), ...pair.map(({ means }) => sayLine(means))])

  async function choose(one: SoundAlike, card: Element) {
    if (retry) return retry()
    if (!heard || found) return
    if (one === explaining.current) return
    const right = one === asked
    if (!missed) onAnswer?.(right ? 'right' : 'missed')
    if (!right) {
      setMisses(misses + 1)
      explaining.current = one
      const told = await say(sayLine(one.means), ...(missed ? [sayLine(hint)] : []))
      explaining.current = undefined
      if (told === 'heard') void say(sayLine(asked.sentence))
      return
    }
    setFound(true)
    const end = celebrate(card, { cheer: true })
    const said = await say(...yes)
    end()
    if (said !== 'cut') onDone()
  }

  return (
    <div className="question">
      <HearButton onHear={ask} unheard={unheard} disabled={found} />
      <p className="sentence with-gap">
        <span>
          {asked.before}
          <span className="gap" data-filled={found || undefined}>
            {found ? asked.word.text : ''}
          </span>
          {asked.after}
        </span>
      </p>
      <div className="pair">
        {pair.map((one) => (
          <button
            type="button"
            key={one.word.text}
            className="word-card"
            aria-label={one.word.text}
            data-found={(one === asked && found) || undefined}
            data-wrong={(one !== asked && missed) || undefined}
            data-hinted={(one === asked && missed && !found) || undefined}
            aria-disabled={!heard}
            onClick={({ currentTarget }) => void choose(one, currentTarget)}
          >
            <Letters word={one.word} lit={missed || found ? lit : undefined} sounding={null} />
          </button>
        ))}
      </div>
      {unheard && onSkip && <NextButton onNext={onSkip} />}
    </div>
  )
}
