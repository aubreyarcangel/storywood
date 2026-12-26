import { useState, type ComponentProps, type CSSProperties } from 'react'
import { line, splittingLines } from '../../content/lines'
import { halvesOf, placesToTry, type Half } from '../../content/split'
import type { SplitWord } from '../../content/types'
import { HearButton } from '../../ui/HearButton'
import { usePrompt } from '../../ui/usePrompt'
import { useReady } from '../../ui/useReady'
import { useWobble } from '../../ui/useWobble'
import { sayBeat, sayLine, saySound, sayWord, type Speech } from '../../voice/speech'
import { canSay, say, type Heard } from '../../voice/voice'
import type { QuestionProps } from './types'

interface Props extends QuestionProps {
  split: SplitWord
  /** The first one, where the child is told that words come apart and shown the place. */
  shown?: boolean
}

/** Hear a long word, and tap the place where it comes apart. */
export function SplitQuestion({ split: { word, hint }, shown = false, onAnswer, onDone }: Props) {
  const halves = halvesOf(word)
  const apartAt = halves[1].from
  const [misses, setMisses] = useState(0)
  const [justMissed, setJustMissed] = useState<number | null>(null)
  const [apart, setApart] = useState(false)
  const [sounding, setSounding] = useState<Half | null>(null)
  const { heard, unheard, ask } = usePrompt([...(shown ? [sayLine(splittingLines.first)] : []), sayWord(word), sayLine(splittingLines.ask)], apart)
  useReady([...halves.flatMap(speechOf), sayLine(line('yes', word)), sayLine(hint)])

  /** Lights each side as it is said. */
  async function sayHalves(): Promise<Heard> {
    for (const half of halves) {
      setSounding(half)
      const result = await say(...speechOf(half))
      if (result === 'cut') return result
    }
    setSounding(null)
    return 'heard'
  }

  async function choose(place: number) {
    if (!heard || apart) return
    // Whatever was lit belongs to help that this tap cuts short.
    setSounding(null)
    if (place !== apartAt) {
      setJustMissed(place)
      setMisses(misses + 1)
      if (misses === 0) onAnswer?.('missed')
      if ((await say(sayLine(hint), sayLine(line('listen')))) === 'cut') return
      if ((await sayHalves()) !== 'cut') await say(sayWord(word))
      return
    }
    setApart(true)
    if (misses === 0) onAnswer?.('right')
    if ((await sayHalves()) === 'cut') return
    if ((await say(sayLine(line('yes', word)))) !== 'cut') onDone()
  }

  function hearAgain() {
    // Asking again stops the halves partway, with letters still lit.
    setSounding(null)
    ask()
  }

  const places = placesToTry(word)
  return (
    <div className="question">
      <HearButton onHear={hearAgain} unheard={unheard} disabled={apart} />
      <div
        className="board comes-apart reading"
        data-made={apart || undefined}
        role="group"
        aria-label={word.text}
        // One more than its letters, for the room it needs once it is apart.
        style={{ '--count': word.text.length + 1 } as CSSProperties}
      >
        {[...word.text].map((letter, at) => (
          <span
            className="board-letter"
            key={at}
            data-second={at === apartAt || undefined}
            data-sounding={(sounding && at >= sounding.from && at < sounding.to) || undefined}
          >
            {letter}
            {!apart && places.includes(at) && (
              <SplitPlace
                bounced={at === justMissed ? misses : 0}
                aria-label={`${word.text.slice(0, at)} ${word.text.slice(at)}`}
                data-hinted={(at === apartAt && heard && (shown || misses > 0)) || undefined}
                onClick={() => void choose(at)}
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

/** A side that is a word is said as that word. A beat with no recording is sounded out. */
function speechOf({ word, sounds }: Half): Speech[] {
  if (word) return [sayWord(word)]
  const beat = sayBeat(sounds)
  return canSay(beat) ? [beat] : sounds.map(saySound).filter(canSay)
}
