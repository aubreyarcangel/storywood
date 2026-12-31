import { useState } from 'react'
import { lessonLines, line } from '../../content/lines'
import { firstLetterLine, letterLines, type LetterChoice, soundOfLetter } from '../../content/letters'
import type { Word } from '../../content/types'
import { celebrate } from '../../ui/celebrate'
import { HearButton } from '../../ui/HearButton'
import { usePrompt } from '../../ui/usePrompt'
import { useReady } from '../../ui/useReady'
import { sayLine, saySound, sayWord, type Speech } from '../../voice/speech'
import { say } from '../../voice/voice'
import { pieceNamed } from '../pieces/pieces'
import type { QuestionProps } from '../questions/types'

interface Props extends LetterChoice, QuestionProps {
  ask: readonly Speech[]
  /** Said once it is right. */
  yes: readonly Speech[]
  /** What a miss ends with, after the right letter's sound. */
  after?: readonly Speech[]
  /** The address of a picture of what is asked about. */
  picture?: string | undefined
}

/** Hear something, and tap its letter. */
export function LetterQuestion({ letter, choices, ask, yes, after = [], picture, onAnswer, onSolved, onDone }: Props) {
  const [wrong, setWrong] = useState<readonly string[]>([])
  const [found, setFound] = useState(false)
  const { heard, unheard, ask: askAgain, retry } = usePrompt(ask, found)
  useReady([...yes, ...choices.map((choice) => saySound(soundOfLetter(choice))), sayLine(lessonLines.thatSays), sayLine(line('listen')), ...after])
  // The right letter lights up only when its own sound comes, or a child could take the sound of the wrong one for it.
  const [shown, setShown] = useState(false)

  async function choose(choice: string, card: Element) {
    if (retry) return retry()
    if (!heard || found) return
    const right = choice === letter
    if (wrong.length === 0) onAnswer?.(right ? 'right' : 'missed')
    if (!right) {
      setWrong([...wrong, choice])
      if ((await say(sayLine(lessonLines.thatSays), saySound(soundOfLetter(choice)))) === 'cut') return
      setShown(true)
      await say(sayLine(line('listen')), saySound(soundOfLetter(letter)), ...after)
      return
    }
    setFound(true)
    onSolved?.()
    const end = celebrate(card)
    const said = await say(...yes)
    end()
    if (said !== 'cut') onDone()
  }

  function hearAgain() {
    // The question names the right letter's sound too.
    setShown(wrong.length > 0)
    askAgain()
  }

  return (
    <div className="question">
      <HearButton onHear={hearAgain} unheard={unheard} disabled={found} />
      {picture && <img className="word-picture" src={picture} alt="" />}
      <div className="letter-choices" data-count={choices.length}>
        {choices.map((choice) => (
          <button
            type="button"
            key={choice}
            className="word-card letter-card reading"
            data-found={(found && choice === letter) || undefined}
            data-wrong={wrong.includes(choice) || undefined}
            data-hinted={(shown && !found && choice === letter) || undefined}
            aria-disabled={!heard}
            onClick={({ currentTarget }) => void choose(choice, currentTarget)}
          >
            {choice}
          </button>
        ))}
      </div>
    </div>
  )
}

/** Hear a word and see its picture, and tap the letter it starts with. */
export function FirstLetterQuestion({ word, ...question }: LetterChoice & QuestionProps & { word: Word }) {
  return (
    <LetterQuestion
      {...question}
      picture={pieceNamed(word.text)?.file}
      ask={[sayLine(firstLetterLine(word))]}
      yes={[sayLine(letterLines.yes), saySound(soundOfLetter(question.letter)), sayWord(word)]}
      after={[sayWord(word)]}
    />
  )
}
