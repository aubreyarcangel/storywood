import { useEffect } from 'react'
import type { TrickyWord } from '../content/spellings'
import { sayLine, sayWord } from '../voice/speech'
import { hush, say } from '../voice/voice'
import { useSettled } from './useSettled'
import './tricky-word-card.css'

interface Props {
  tricky: TrickyWord
  hearAgain: string
  next: string
  onNext: () => void
}

/** Teaches one tricky word by itself: the word, what its odd letters say, and the word again. Give it the word as its key. */
export function TrickyWordCard({ tricky, hearAgain, next, onNext }: Props) {
  const { word, line, oddAt } = tricky
  const settled = useSettled()
  const teach = () => void say(sayWord(word), sayLine(line), sayWord(word))

  // Said once for each word.
  useEffect(() => {
    void say(sayWord(word), sayLine(line), sayWord(word))
    return hush
  }, [word, line])

  return (
    <section className="tricky-card">
      <h1 className="reading" aria-label={word.text}>
        {[...word.text].map((letter, place) => (
          <span key={place} className={oddAt.includes(place) ? 'is-odd' : undefined}>
            {letter}
          </span>
        ))}
      </h1>
      <div className="tricky-card-actions">
        <button type="button" onClick={teach}>
          <span aria-hidden="true">🔊</span> {hearAgain}
        </button>
        <button type="button" className="is-main" disabled={!settled} onClick={onNext}>
          {next}
        </button>
      </div>
    </section>
  )
}
