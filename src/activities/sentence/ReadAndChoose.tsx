import { trickyWord } from '../../content/spellings'
import type { Sentence } from '../../content/types'
import { SoundedWord } from '../../ui/SoundedWord'
import { TrickyWordCard } from '../../ui/TrickyWordCard'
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
    return (
      <TrickyWordCard
        key={round.toTeach[0]!.text}
        tricky={trickyWord(round.toTeach[0]!.text)}
        hearAgain={lines.hear}
        next={lines.next}
        onNext={() => onPlay({ type: 'taught' })}
      />
    )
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
    <p className="sentence-line">
      {sentence.words.map((word, i) => (
        <span key={i} className={word.text === glowing ? 'is-glowing' : undefined}>
          <SoundedWord word={word} shown={shown[i]} onSounded={() => onHeard(word.text)} />
        </span>
      ))}
    </p>
  )
}
