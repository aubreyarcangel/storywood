import type { TrickyWord } from '../content/spellings'
import { sayLine, sayWord } from '../voice/speech'
import { HearButton } from './HearButton'
import { NextButton } from './NextButton'
import { usePrompt } from './usePrompt'

interface Props {
  tricky: TrickyWord
  /** The child goes on. It counts as taught only if they heard it, but having no sound never stops them reading. */
  onNext: (heard: boolean) => void
}

/** Teaches one tricky word by itself: the word, what its odd letters say, and the word again. Give each word a `key`. */
export function TrickyWordCard({ tricky: { word, line, oddAt }, onNext }: Props) {
  const { heard, unheard, ask } = usePrompt([sayWord(word), sayLine(line), sayWord(word)])
  return (
    <section className="question">
      <HearButton onHear={ask} unheard={unheard} />
      <h1 className="tricky-word reading" aria-label={word.text}>
        {[...word.text].map((letter, place) => (
          <span key={place} data-odd={oddAt.includes(place) || undefined}>
            {letter}
          </span>
        ))}
      </h1>
      <div className="next-place">{(heard || unheard) && <NextButton onNext={() => onNext(heard)} />}</div>
    </section>
  )
}
