import { useState } from 'react'
import { line } from '../../content/lines'
import { type LetterLesson, letterLines } from '../../content/letters'
import type { Word } from '../../content/types'
import { HearButton } from '../../ui/HearButton'
import { Letters } from '../../ui/Letters'
import { usePrompt } from '../../ui/usePrompt'
import { useSoundOut } from '../../ui/useSoundOut'
import { sayLine } from '../../voice/speech'
import { pieceNamed } from '../pieces/pieces'
import { sayYes } from '../questions/sayYes'
import type { QuestionProps } from '../questions/types'

/** Read a word that the voice does not say, and tap its picture. */
export function PictureQuestion({ word, pictures, onAnswer, onSolved, onDone }: LetterLesson['read'][number] & QuestionProps) {
  const [wrong, setWrong] = useState<readonly string[]>([])
  const [found, setFound] = useState(false)
  const { sounding, soundOut, settle } = useSoundOut()
  const { heard, unheard, ask } = usePrompt([sayLine(letterLines.read)], found)
  const missed = wrong.length > 0

  async function choose(choice: Word, card: Element) {
    if (!heard || found) return
    const right = choice.text === word.text
    if (!missed) onAnswer?.(right ? 'right' : 'missed')
    if (!right) {
      setWrong([...wrong, choice.text])
      await soundOut(word, [sayLine(line('pairMiss', choice))])
      return
    }
    setFound(true)
    onSolved?.()
    settle()
    if ((await sayYes(word, card, 'sparkles')) !== 'cut') onDone()
  }

  function hearAgain() {
    settle()
    ask()
  }

  return (
    <div className="question">
      <HearButton onHear={hearAgain} unheard={unheard} disabled={found} />
      <p className="end-word">
        <Letters word={word} sounding={sounding} />
      </p>
      <div className="letter-choices" data-count={pictures.length}>
        {pictures.map((choice) => (
          <button
            type="button"
            key={choice.text}
            className="word-card picture-card"
            aria-label={choice.text}
            data-found={(found && choice.text === word.text) || undefined}
            data-wrong={wrong.includes(choice.text) || undefined}
            data-hinted={(missed && !found && choice.text === word.text) || undefined}
            aria-disabled={!heard}
            onClick={({ currentTarget }) => void choose(choice, currentTarget)}
          >
            <img src={pieceNamed(choice.text)?.file} alt="" />
          </button>
        ))}
      </div>
    </div>
  )
}
