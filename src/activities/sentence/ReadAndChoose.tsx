import { useEffect } from 'react'
import type { Sentence, TrickyWord } from '../../content/types'
import { SoundedWord } from '../../ui/SoundedWord'
import { sayLine, sayWord } from '../../voice/speech'
import { say } from '../../voice/voice'
import { lines } from './lines'
import { StepButton } from './StepButton'
import { helpFor, type Round, type RoundAction } from './round'
import { ScenePicture } from './ScenePicture'

interface Props {
  round: Round
  onPlay(action: RoundAction): void
  onNext(): void
  onSilly(): void
}

export function ReadAndChoose({ round, onPlay, onNext, onSilly }: Props) {
  const { phase, sentence, choices, faded } = round
  const help = helpFor(round)

  if (phase === 'tricky-words') {
    const tricky = round.toTeach[0]!
    return <TrickyWordCard key={tricky.text} tricky={tricky} onNext={() => onPlay({ type: 'taught' })} />
  }

  return (
    <div className={`read-and-choose is-${phase}`}>
      {!round.ready && phase === 'reading' && <p className="ask">{lines.readTogether}</p>}
      <SentenceLine sentence={sentence} glowing={help?.word} onHeard={(word) => onPlay({ type: 'heard', word })} />

      {phase !== 'reading' && (
        <div className="pictures">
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
                <ScenePicture picture={choice.picture} />
              </button>
            )
          })}
        </div>
      )}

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
        {phase === 'done' && (
          <StepButton onClick={onNext}>
            {lines.next}
          </StepButton>
        )}
      </div>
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
    <p className="sentence">
      {sentence.words.map((word, i) => (
        <span key={i} className={word.text === glowing ? 'is-glowing' : undefined}>
          <SoundedWord word={word} shown={shown[i]} onSounded={() => onHeard(word.text)} />
        </span>
      ))}
    </p>
  )
}

/** A word that cannot be sounded out yet is shown by itself and said, with its odd letters in color. */
function TrickyWordCard({ tricky, onNext }: { tricky: TrickyWord; onNext: () => void }) {
  const teach = () => say(sayLine(lines.newWord), sayWord({ text: tricky.text, parts: [] }), sayLine(tricky.line))
  useEffect(() => void teach(), [tricky])

  const odd = new Set(tricky.odd.flatMap((letters) => placesOf(tricky.text, letters)))
  return (
    <div className="tricky-word">
      <p className="ask">{lines.newWord}</p>
      <button type="button" className="big-word reading" aria-label={tricky.text} onClick={() => void teach()}>
        {[...tricky.text].map((letter, i) => (
          <span key={i} className={odd.has(i) ? 'is-odd' : undefined}>
            {letter}
          </span>
        ))}
      </button>
      <StepButton onClick={onNext}>
        {lines.next}
      </StepButton>
    </div>
  )
}

function placesOf(word: string, letters: string): number[] {
  const start = word.indexOf(letters)
  return start < 0 ? [] : [...letters].map((_, i) => start + i)
}
