import { useState, type ComponentProps, type CSSProperties } from 'react'
import { line, splittingLines } from '../../content/lines'
import { placesToTry } from '../../content/split'
import type { Half, SplitWord } from '../../content/types'
import { HearButton } from '../../ui/HearButton'
import { usePrompt } from '../../ui/usePrompt'
import { useReady } from '../../ui/useReady'
import { isSameMiss, useWobble } from '../../ui/useWobble'
import { sayLine, sayWord } from '../../voice/speech'
import { say, type Heard } from '../../voice/voice'
import { sayHalf } from './half'
import type { QuestionProps } from './types'

interface Props extends QuestionProps {
  split: SplitWord
  /** The first one, where the child is told that words come apart and shown the place. */
  shown?: boolean
}

/** Hear a long word, and tap the place where it comes apart. *Banana* has two places, found in any order. */
export function SplitQuestion({ split: { word, sides, hint }, shown = false, onAnswer, onDone }: Props) {
  const places = sides.slice(1).map(({ from }) => from)
  const [found, setFound] = useState<readonly number[]>([])
  const [misses, setMisses] = useState(0)
  // Since the last place was found, so that help for one place is gone at the next.
  const [missedHere, setMissedHere] = useState(false)
  const [justMissed, setJustMissed] = useState<number | null>(null)
  const apart = found.length === places.length
  const [sounding, setSounding] = useState<Half | null>(null)
  const { heard, unheard, ask, retry } = usePrompt([...(shown ? [sayLine(splittingLines.first)] : []), sayWord(word), sayLine(splittingLines.ask)], apart)
  useReady([...sides.flatMap(sayHalf), sayLine(line('yes', word)), sayLine(hint)])

  /** Lights each side as it is said. */
  async function saySides(): Promise<Heard> {
    for (const half of sides) {
      setSounding(half)
      const result = await say(...sayHalf(half))
      if (result === 'cut') return result
    }
    setSounding(null)
    return 'heard'
  }

  async function choose(place: number) {
    if (retry) return retry()
    if (!heard || apart) return
    // Whatever was lit belongs to help that this tap cuts short.
    setSounding(null)
    if (!places.includes(place)) {
      setJustMissed(place)
      setMisses(misses + 1)
      setMissedHere(true)
      if (misses === 0) onAnswer?.('missed')
      if ((await say(sayLine(hint), sayLine(line('listen')))) === 'cut') return
      if ((await saySides()) !== 'cut') await say(sayWord(word))
      return
    }
    setJustMissed(null)
    setMissedHere(false)
    setFound([...found, place])
    if (found.length + 1 < places.length) {
      await say(sayLine(splittingLines.ask))
      return
    }
    if (misses === 0) onAnswer?.('right')
    if ((await saySides()) === 'cut') return
    if ((await say(sayLine(line('yes', word)))) !== 'cut') onDone()
  }

  function hearAgain() {
    // Asking again stops the halves partway, with letters still lit.
    setSounding(null)
    ask()
  }

  const toTry = placesToTry(word).filter((place) => !found.includes(place))
  const next = places.find((place) => !found.includes(place))
  return (
    <div className="question">
      <HearButton onHear={hearAgain} unheard={unheard} disabled={apart} />
      <div
        className="board comes-apart reading"
        data-made={apart || undefined}
        role="group"
        aria-label={word.text}
        // The first is more than its letters, for the room it needs once it is apart.
        style={{ '--count': word.text.length + places.length, '--letters': word.text.length, '--open': found.length } as CSSProperties}
      >
        {[...word.text].map((letter, at) => (
          <span
            className="board-letter"
            key={at}
            data-second={found.includes(at) || undefined}
            data-sounding={(sounding && at >= sounding.from && at < sounding.to) || undefined}
          >
            {letter}
            {!apart && toTry.includes(at) && (
              <SplitPlace
                bounced={at === justMissed ? misses : 0}
                aria-label={`${word.text.slice(0, at)} ${word.text.slice(at)}`}
                data-hinted={(at === next && heard && (shown || missedHere)) || undefined}
                onClick={({ currentTarget }) => !isSameMiss(currentTarget) && void choose(at)}
              />
            )}
          </span>
        ))}
      </div>
    </div>
  )
}

/** Between two letters. `bounced` is the number of the miss, when it was the last one tried. */
function SplitPlace({ bounced, ...button }: ComponentProps<'button'> & { bounced: number }) {
  return <button {...button} ref={useWobble(bounced)} type="button" className="split-place" data-bounced={bounced > 0 || undefined} />
}
