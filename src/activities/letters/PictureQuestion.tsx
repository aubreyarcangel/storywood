import { useEffect, useState } from 'react'
import { line } from '../../content/lines'
import { type LetterLesson, letterLines } from '../../content/letters'
import type { Word } from '../../content/types'
import { HearButton } from '../../ui/HearButton'
import { Letters } from '../../ui/Letters'
import { usePrompt } from '../../ui/usePrompt'
import { useReady } from '../../ui/useReady'
import { soundsOf, useSoundOut } from '../../ui/useSoundOut'
import { sayLine, sayWord } from '../../voice/speech'
import { say } from '../../voice/voice'
import { pieceNamed } from '../pieces/pieces'
import { sayYes } from '../questions/sayYes'
import type { QuestionProps } from '../questions/types'

type Props = LetterLesson['read'][number] & Pick<QuestionProps, 'onAnswer' | 'onDone'>

/** Every picture is named before there is a word to read, so that a child who would call the mat a rug can still find it. */
export function PictureQuestion(props: Props) {
  const [naming, setNaming] = useState(0)
  const { pictures } = props
  if (naming < pictures.length) return <NamePicture key={naming} pictures={pictures} at={naming} onNamed={() => setNaming(naming + 1)} />
  return <ReadAndChoose {...props} />
}

function NamePicture({ pictures, at, onNamed }: { pictures: readonly Word[]; at: number; onNamed: () => void }) {
  const { heard, unheard, ask } = usePrompt([sayWord(pictures[at]!)])
  useEffect(() => {
    if (heard) onNamed()
    // Once, when it has been said. `onNamed` is new each time this renders.
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [heard])
  return (
    <div className="question naming">
      <HearButton onHear={ask} unheard={unheard} />
      <div className="letter-choices" data-count={pictures.length}>
        {pictures.map(({ text }, i) => (
          <div key={text} className="word-card picture-card" data-hinted={i === at || undefined}>
            <img src={pieceNamed(text)?.file} alt={text} />
          </div>
        ))}
      </div>
    </div>
  )
}

/** Read a word that the voice does not say, and tap its picture. */
function ReadAndChoose({ word, pictures, onAnswer, onDone }: Props) {
  const [wrong, setWrong] = useState<readonly string[]>([])
  const [found, setFound] = useState(false)
  const { sounding, soundOut, settle } = useSoundOut()
  const { heard, unheard, ask, retry } = usePrompt([sayLine(letterLines.read)], found)
  useReady([sayLine(line('yes', word)), ...pictures.filter(({ text }) => text !== word.text).map((other) => sayLine(line('pairMiss', other))), ...soundsOf(word)])
  // The right picture lights up only when its word comes, and not while the wrong one is named.
  const [shown, setShown] = useState(false)

  async function choose(choice: Word, card: Element) {
    if (retry) return retry()
    if (!heard || found) return
    const right = choice.text === word.text
    if (wrong.length === 0) onAnswer?.(right ? 'right' : 'missed')
    if (!right) {
      setWrong([...wrong, choice.text])
      settle()
      if ((await say(sayLine(line('pairMiss', choice)))) === 'cut') return
      setShown(true)
      await soundOut(word)
      return
    }
    setFound(true)
    settle()
    if ((await sayYes(word, card, 'sparkles')) !== 'cut') onDone()
  }

  function hearAgain() {
    setShown(wrong.length > 0)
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
            data-hinted={(shown && !found && choice.text === word.text) || undefined}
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
