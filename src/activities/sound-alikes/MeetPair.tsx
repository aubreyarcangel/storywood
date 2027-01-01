import { useState } from 'react'
import { line } from '../../content/lines'
import type { SoundAlikePair } from '../../content/sound-alikes'
import { HearButton } from '../../ui/HearButton'
import { Letters } from '../../ui/Letters'
import { NextButton } from '../../ui/NextButton'
import { usePrompt } from '../../ui/usePrompt'
import { useReady } from '../../ui/useReady'
import { sayLine, sayWord } from '../../voice/speech'
import { say } from '../../voice/voice'
import { pictureFor } from './pictures'
import './sound-alikes.css'

interface Props {
  pair: SoundAlikePair
  rule: string
  onDone: () => void
}

/** Two words that sound the same, each with its picture. The child taps both to hear what they mean. Nothing is scored. */
export function MeetPair({ pair: { meets, words }, rule, onDone }: Props) {
  const [tapped, setTapped] = useState<ReadonlySet<string>>(new Set())
  const all = tapped.size === words.length
  const { unheard, ask } = usePrompt([...(meets ? [meets, rule] : []), line('lessonTap')].map(sayLine), all)
  useReady(words.flatMap(({ word, means }) => [sayWord(word), sayLine(means)]))

  async function tap({ word, means }: SoundAlikePair['words'][number]) {
    if ((await say(sayWord(word), sayLine(means))) === 'heard') setTapped((before) => new Set(before).add(word.text))
  }

  return (
    <div className="question">
      <HearButton onHear={ask} unheard={unheard} />
      <div className="pair sound-alikes">
        {words.map((one) => (
          <button type="button" key={one.word.text} className="word-card" aria-label={one.word.text} data-found={tapped.has(one.word.text) || undefined} onClick={() => void tap(one)}>
            <img src={pictureFor(one.picture)} alt="" draggable={false} />
            <Letters word={one.word} sounding={null} />
          </button>
        ))}
      </div>
      <div className="next-place">{all && <NextButton onNext={onDone} />}</div>
    </div>
  )
}
