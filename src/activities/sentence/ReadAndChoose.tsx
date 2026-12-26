import { useState } from 'react'
import type { Sentence } from '../../content/types'
import { NextButton } from '../../ui/NextButton'
import { SoundedWord } from '../../ui/SoundedWord'
import { TrickyWordCard } from '../../ui/TrickyWordCard'
import { useAskAgain } from '../../ui/useAskAgain'
import { useReady } from '../../ui/useReady'
import { soundsOf } from '../../ui/useSoundOut'
import { sayLine } from '../../voice/speech'
import { say } from '../../voice/voice'
import { sentenceLines as lines } from '../../content/lines'
import { pictureOf } from '../pieces/pieces'
import { StepButton } from './StepButton'
import { helpFor, type Round, type RoundAction } from './round'
import { isMade, ScenePicture } from './ScenePicture'
import { SillyButton } from './SillyButton'

interface Props {
  round: Round
  onPlay(action: RoundAction): void
  onNext(): void
  onSilly(): void
}

export function ReadAndChoose({ round, onPlay, onNext, onSilly }: Props) {
  const { phase, sentence } = round
  const help = helpFor(round)
  useReady([lines.whichPicture, sentence.text, lines.lookAgain].map(sayLine))

  if (phase === 'tricky-words') {
    const tricky = round.toTeach[0]!
    return <TrickyWordCard key={tricky.word.text} tricky={tricky} picture={pictureOf(tricky)} onNext={(heard) => onPlay({ type: 'taught', heard })} />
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
            <SillyButton onSilly={onSilly} />
          </>
        )}
        {phase === 'done' && <NextButton onNext={onNext} />}
      </div>
    </div>
  )
}

function Pictures({ round, onPlay }: Pick<Props, 'round' | 'onPlay'>) {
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
            disabled={faded.includes(i) || phase === 'done'}
            onClick={() => onPlay({ type: 'pick', choice: i })}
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
  glowing?: string | undefined
  onHeard?(word: string): void
}

export function SentenceLine({ sentence, glowing, onHeard }: SentenceLineProps) {
  const shown = sentence.text.split(' ')
  useReady(sentence.words.flatMap(soundsOf))
  return (
    <p className="sentence-line">
      {sentence.words.map((word, i) => (
        <span key={i} className={word.text === glowing ? 'is-glowing' : undefined}>
          <SoundedWord word={word} shown={shown[i]} onHelped={() => onHeard?.(word.text)} />
        </span>
      ))}
    </p>
  )
}
