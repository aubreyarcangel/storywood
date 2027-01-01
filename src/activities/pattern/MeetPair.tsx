import { useState } from 'react'
import { line } from '../../content/lines'
import type { Pattern, SoundAlike, SoundAlikePair } from '../../content/types'
import { HearButton } from '../../ui/HearButton'
import { Letters } from '../../ui/Letters'
import { NextButton } from '../../ui/NextButton'
import { usePrompt } from '../../ui/usePrompt'
import { useReady } from '../../ui/useReady'
import { sayLine, sayWord } from '../../voice/speech'
import { say } from '../../voice/voice'
import '../questions/soundAlikes.css'
import { pictureOfWord } from './soundAlikePictures'

interface Props {
  pair: SoundAlikePair
  lit: Pattern
  /** What the voice teaches first, where this is the first pair. */
  lines: readonly string[]
  onDone: () => void
}

/** Two words that sound the same, each with its picture. The child taps both to hear what they mean. Nothing is scored. */
export function MeetPair({ pair, lit, lines, onDone }: Props) {
  const [tapped, setTapped] = useState<ReadonlySet<string>>(new Set())
  const all = tapped.size === pair.length
  const { heard, unheard, ask } = usePrompt([...lines, line('lessonTap')].map(sayLine), all)
  useReady(pair.flatMap(({ word, means }) => [sayWord(word), sayLine(means)]))

  async function tap({ word, means }: SoundAlike) {
    // The first pair comes with what the lesson teaches, so a tap does not cut it short.
    if (!heard && !unheard) return
    if ((await say(sayWord(word), sayLine(means))) === 'heard') setTapped((before) => new Set(before).add(word.text))
  }

  return (
    <div className="question">
      <HearButton onHear={ask} unheard={unheard} />
      <div className="pair sound-alikes">
        {pair.map((one) => (
          <button type="button" key={one.word.text} className="word-card" aria-label={one.word.text} data-found={tapped.has(one.word.text) || undefined} aria-disabled={!heard && !unheard} onClick={() => void tap(one)}>
            <img src={pictureOfWord(one.word.text)} alt="" draggable={false} />
            <Letters word={one.word} lit={lit} sounding={null} />
          </button>
        ))}
      </div>
      <div className="next-place">{all && <NextButton onNext={onDone} />}</div>
    </div>
  )
}
