import { useState } from 'react'
import { line } from '../../content/lines'
import type { TrickyWord } from '../../content/types'
import { HearButton } from '../../ui/HearButton'
import { NextButton } from '../../ui/NextButton'
import { usePrompt } from '../../ui/usePrompt'
import { sayLine } from '../../voice/speech'
import { say } from '../../voice/voice'

interface Props {
  tricky: TrickyWord
  onTaught: () => void
  onDone: () => void
}

/** Teaches one common word that cannot be sounded out yet, before a sentence uses it. */
export function TrickyStep({ tricky, onTaught, onDone }: Props) {
  const { unheard, ask } = usePrompt(sayLine(line('trickyTap')))
  const [taught, setTaught] = useState(false)
  const [failed, setFailed] = useState(false)
  const odd = placesOf(tricky)

  async function hear() {
    const word = { kind: 'word', text: tricky.text } as const
    const result = await say(word, sayLine(tricky.line), word)
    setFailed(result === 'unheard')
    if (result !== 'heard' || taught) return
    setTaught(true)
    onTaught()
  }

  return (
    <div className="question">
      <HearButton onHear={ask} unheard={unheard || failed} />
      <button type="button" className="tricky-word reading" aria-label={tricky.text} onClick={() => void hear()}>
        {[...tricky.text].map((letter, place) => (
          <span key={place} data-odd={odd.has(place) || undefined}>
            {letter}
          </span>
        ))}
      </button>
      <div className="next-place">{taught && <NextButton onNext={onDone} />}</div>
    </div>
  )
}

/** Where the odd letters stand in the word, read from left to right. */
function placesOf({ text, odd }: TrickyWord): Set<number> {
  const places = new Set<number>()
  let from = 0
  for (const letters of odd) {
    const at = text.indexOf(letters, from)
    if (at < 0) continue
    for (let i = 0; i < letters.length; i++) places.add(at + i)
    from = at + letters.length
  }
  return places
}
