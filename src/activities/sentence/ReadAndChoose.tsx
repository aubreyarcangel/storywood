import { useState } from 'react'
import type { Sentence } from '../../content/types'
import { celebrate } from '../../ui/celebrate'
import { NextButton } from '../../ui/NextButton'
import { SoundedWord } from '../../ui/SoundedWord'
import { TrickyWordCard } from '../../ui/TrickyWordCard'
import { useAskAgain } from '../../ui/useAskAgain'
import { useSettled } from '../../ui/useSettled'
import { sayLine } from '../../voice/speech'
import { say } from '../../voice/voice'
import { sentenceLines as lines } from '../../content/lines'
import { StepButton } from './StepButton'
import { helpFor, type Round, type RoundAction } from './round'
import { isMade, ScenePicture } from './ScenePicture'

interface Props {
  round: Round
  onPlay(action: RoundAction): void
  onNext(): void
  onSilly(): void
}

export function ReadAndChoose({ round, onPlay, onNext, onSilly }: Props) {
  const { phase, sentence } = round
  const help = helpFor(round)

  if (phase === 'tricky-words') {
    const tricky = round.toTeach[0]!
    return <TrickyWordCard key={tricky.word.text} tricky={tricky} onNext={(heard) => onPlay({ type: 'taught', heard })} />
  }

  return (
    <div className={`read-and-choose is-${phase}`}>
      {!round.ready && phase === 'reading' && <p className="ask">{lines.readTogether}</p>}
      <SentenceLine sentence={sentence} glowing={help?.word} onHeard={(word) => onPlay({ type: 'heard', word })} />

      {phase !== 'reading' && <Pictures round={round} onPlay={onPlay} />}

      <div className="steps">
        {phase === 'reading' && (
          <>
            <StepButton onClick={() => onPlay({ type: 'read' })}>
              {lines.readIt}
            </StepButton>
            <button type="button" className="quiet-button" onClick={onSilly}>
              {lines.makeSilly}
            </button>
          </>
        )}
        {phase === 'done' && <NextButton onNext={onNext} />}
      </div>
    </div>
  )
}

function Pictures({ round, onPlay }: Pick<Props, 'round' | 'onPlay'>) {
  // They appear where "I read it!" was, so its second tap must not pick one.
  const settled = useSettled()
  const { phase, choices, faded } = round
  useAskAgain(() => say(sayLine(lines.whichPicture)), phase === 'done')
  const help = helpFor(round)
  const [failed, setFailed] = useState(false)
  // One picture in another style would stand out, so all four are pictures or none is.
  const allMade = !failed && choices.every(({ picture }) => isMade(picture))
  return (
    <div className="pictures" onErrorCapture={() => setFailed(true)}>
      {choices.map((choice, i) => {
        const isRight = choice.misread === undefined
        const classes = [
          'picture',
          faded.includes(i) || (phase === 'done' && !isRight) ? 'is-faded' : '',
          phase === 'done' && isRight ? 'is-right' : '',
          help?.showAnswer && isRight ? 'is-glowing' : '',
        ]
        return (
          <button
            type="button"
            key={choice.meaning}
            className={classes.filter(Boolean).join(' ')}
            aria-label={choice.meaning}
            disabled={!settled || faded.includes(i) || phase === 'done'}
            onClick={({ currentTarget }) => {
              if (isRight) celebrate(currentTarget, 'picture')
              onPlay({ type: 'pick', choice: i })
            }}
          >
            <ScenePicture picture={choice.picture} standIn={!allMade} />
          </button>
        )
      })}
    </div>
  )
}

interface SentenceLineProps {
  sentence: Sentence
  glowing: string | undefined
  onHeard(word: string): void
}

function SentenceLine({ sentence, glowing, onHeard }: SentenceLineProps) {
  const shown = sentence.text.split(' ')
  return (
    <p className="sentence-line">
      {sentence.words.map((word, i) => (
        <span key={i} className={word.text === glowing ? 'is-glowing' : undefined}>
          <SoundedWord word={word} shown={shown[i]} onHelped={() => onHeard(word.text)} />
        </span>
      ))}
    </p>
  )
}
