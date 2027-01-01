import type { TrickyWord } from '../content/spellings'
import { sayLine, sayWord } from '../voice/speech'
import { HearButton } from './HearButton'
import { NextButton } from './NextButton'
import { OddLetters } from './OddLetters'
import { usePrompt } from './usePrompt'

interface Props {
  tricky: TrickyWord
  /** The address of a picture of what the word means, for one whose meaning is explained. */
  picture?: string | undefined
  /** The child goes on. It counts as taught only if they heard it, but having no sound never stops them reading. */
  onNext: (heard: boolean) => void
}

/** Teaches one tricky word by itself: the word, what its odd letters say, and the word again. Give each word a `key`. */
export function TrickyWordCard({ tricky: { word, line, oddAt }, picture, onNext }: Props) {
  const { heard, unheard, ask } = usePrompt([sayWord(word), sayLine(line), sayWord(word)])
  return (
    <section className="question" data-pictured={picture !== undefined || undefined}>
      <HearButton onHear={ask} unheard={unheard} />
      {picture && <img className="word-picture" src={picture} alt="" />}
      <h1 className="tricky-word" aria-label={word.text}>
        <OddLetters text={word.text} oddAt={oddAt} />
      </h1>
      <div className="next-place">{(heard || unheard) && <NextButton onNext={() => onNext(heard)} />}</div>
    </section>
  )
}
