import { useState } from 'react'
import { buttons, line } from '../../content/lines'
import type { SoundAlike, SoundAlikeContent, SoundAlikePair } from '../../content/sound-alikes'
import { NextButton } from '../../ui/NextButton'
import { StepsScreen } from '../../ui/StepsScreen'
import { usePrompt } from '../../ui/usePrompt'
import { sayLine } from '../../voice/speech'
import { EachQuestion } from '../questions/inTurn'
import { shuffle } from '../shuffle'
import { GapQuestion } from './GapQuestion'
import { MeetPair } from './MeetPair'

/** Each pair is met, and then a sentence asks for each word. */
export function SoundAlikes({ content, onLeave }: { content: SoundAlikeContent; onLeave: () => void }) {
  const [turn, setTurn] = useState(0)
  return <Turn key={turn} content={content} onLeave={onLeave} onAgain={() => setTurn(turn + 1)} />
}

interface TurnProps {
  content: SoundAlikeContent
  onLeave: () => void
  onAgain: () => void
}

interface Asked {
  pair: SoundAlikePair
  asked: SoundAlike
}

function Turn({ content, onLeave, onAgain }: TurnProps) {
  const { pairs } = content
  const [at, setAt] = useState(0)
  const [questions] = useState(() => shuffle(pairs.flatMap((pair) => pair.words.map((asked): Asked => ({ pair, asked })))))
  const [asking, setAsking] = useState(false)
  const pair = pairs[at]
  const next = () => setAt(at + 1)
  return (
    <StepsScreen clearing="long-words" done={at} of={pairs.length + 1} name="steps" onLeave={onLeave}>
      {pair ? (
        <MeetPair key={at} pair={pair} rule={content.rule} onDone={next} />
      ) : at === pairs.length ? (
        <EachQuestion items={questions} onDone={next}>
          {({ pair, asked }, { onAnswer, onDone }) => (
            <GapQuestion pair={pair} asked={asked} hint={content.hint}
              opening={asking ? undefined : content.begin}
              onAnswer={onAnswer}
              onDone={() => {
                setAsking(true)
                onDone()
              }}
            />
          )}
        </EachQuestion>
      ) : (
        <Done onAgain={onAgain} onLeave={onLeave} />
      )}
    </StepsScreen>
  )
}

function Done({ onAgain, onLeave }: Pick<TurnProps, 'onAgain' | 'onLeave'>) {
  usePrompt([sayLine(line('done'))])
  return (
    <div className="question">
      <h1 className="sign done">{line('done')}</h1>
      <button type="button" className="big-button quiet" onClick={onAgain}>
        {buttons.again}
      </button>
      <NextButton onNext={onLeave} />
    </div>
  )
}
