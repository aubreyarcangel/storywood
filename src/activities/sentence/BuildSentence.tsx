import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { buildLines, rightOrders } from '../../content/building'
import { patternsIn } from '../../content/spellings'
import type { Sentence } from '../../content/types'
import { NextButton } from '../../ui/NextButton'
import { Tile } from '../../ui/Tile'
import { usePrompt } from '../../ui/usePrompt'
import { useReady } from '../../ui/useReady'
import { soundsOf } from '../../ui/useSoundOut'
import { sayLine } from '../../voice/speech'
import { say } from '../../voice/voice'
import { answerOfBuild, playBuild, rightSoFar, shownTile, startBuild, type BuildAction, type ExtraWord } from './build'
import { SentenceLine } from './ReadAndChoose'
import type { SentenceAnswered } from './round'
import { ScenePicture } from './ScenePicture'
import { SillyButton } from './SillyButton'

/** Long enough to see which words wobble before they go back. */
const WRONG_SHOWS_MS = 1100

/** About how wide the board is with every word on it, in widths of its letters' size: as `sentence.css` draws a place, the gap after it and the edges.
 *  The extra word may lie in the place of any other, so it counts in place of the narrowest. */
function boardWidth({ text }: Sentence, { to }: ExtraWord) {
  const place = (word: string) => Math.max(2.6, word.length * 0.58 + 0.6)
  const places = text.slice(0, -1).split(' ').map(place)
  const narrowest = Math.min(...places)
  return places.reduce((wide, one) => wide + one + 0.25, 1.4) + Math.max(0, place(to) - narrowest)
}

interface Props {
  sentence: Sentence
  extra: ExtraWord
  onAnswer(answer: SentenceAnswered): void
  onNext(): void
  onSilly(): void
}

/** The picture first, and its words mixed up. The child puts them in order. No word is said on a tap, so each has to be read. */
export function BuildSentence({ sentence, extra, onAnswer, onNext, onSilly }: Props) {
  const [build, setBuild] = useState(() => startBuild(sentence, extra, Math.random))
  const latest = useRef(build)
  const [failed, setFailed] = useState(false)
  const { phase, board, tiles } = build
  usePrompt([sayLine(buildLines.makeIt)], phase === 'done')
  useReady([...rightOrders(sentence).map(({ text }) => text), buildLines.lookAtPicture].map(sayLine))

  function play(action: BuildAction) {
    const before = latest.current
    const after = playBuild(before, action)
    if (after === before) return
    latest.current = after
    setBuild(after)

    const answer = !before.firstAnswer && answerOfBuild(after, (word) => patternsIn(word, sentence.pattern))
    if (answer) onAnswer(answer)
    if (after.phase === 'done') void say(sayLine(after.order.text))
    if (after.phase !== 'wrong') return
    const nextWord = after.order.words[rightSoFar(after)]
    void say(...(after.misses > 1 && nextWord ? soundsOf(nextWord) : [sayLine(buildLines.lookAtPicture)]))
  }

  useEffect(() => {
    if (phase !== 'wrong') return
    const timer = setTimeout(() => play({ type: 'put back' }), WRONG_SHOWS_MS)
    return () => clearTimeout(timer)
  }, [phase])

  const hinted = shownTile(build)
  const right = rightSoFar(build)
  return (
    <div className={`build-sentence is-${phase}`} style={{ '--board-width': boardWidth(sentence, extra) } as CSSProperties}>
      <div className="picture build-picture" onErrorCapture={() => setFailed(true)}>
        <ScenePicture picture={sentence.picture} standIn={failed} />
      </div>

      {phase === 'done' ? (
        <>
          <SentenceLine sentence={build.order} />
          <NextButton onNext={onNext} />
        </>
      ) : (
        <>
          <div className="word-board" data-drop>
            {board.map((tile, place) =>
              tile === undefined ? (
                <span key={place} className="word-slot" data-next={place === board.indexOf(undefined) || undefined} />
              ) : (
                <button
                  type="button"
                  key={place}
                  className="placed-word reading"
                  data-wrong={(phase === 'wrong' && place >= right) || undefined}
                  onClick={() => play({ type: 'take', place })}
                >
                  {tiles[tile]}
                </button>
              ),
            )}
            <span className="full-stop reading">{sentence.text.at(-1)}</span>
          </div>
          <div className="word-tray">
            {tiles.map((word, tile) => (
              <Tile
                key={tile}
                letters={word}
                // Its words are read, not heard, so the child need not wait for the voice.
                ready
                retry={undefined}
                gone={board.includes(tile)}
                hinted={tile === hinted}
                onChoose={() => play({ type: 'place', tile })}
              />
            ))}
          </div>
          <SillyButton onSilly={onSilly} />
        </>
      )}
    </div>
  )
}
