import { useEffect, useRef, useState } from 'react'
import { buildLines } from '../../content/building'
import { sentenceLines } from '../../content/lines'
import { patternsIn } from '../../content/spellings'
import type { Sentence } from '../../content/types'
import { NextButton } from '../../ui/NextButton'
import { Tile } from '../../ui/Tile'
import { usePrompt } from '../../ui/usePrompt'
import { useSettled } from '../../ui/useSettled'
import { soundsOf } from '../../ui/useSoundOut'
import { sayLine } from '../../voice/speech'
import { say } from '../../voice/voice'
import { answerOfBuild, playBuild, rightSoFar, shownTile, startBuild, type BuildAction, type ExtraWord } from './build'
import { SentenceLine } from './ReadAndChoose'
import type { SentenceAnswered } from './round'
import { ScenePicture } from './ScenePicture'

/** Long enough to see which words wobble before they go back. */
const WRONG_SHOWS_MS = 1100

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
  // The tiles appear where Next was, so its second tap must not pick one.
  const settled = useSettled()
  const { phase, board, tiles } = build
  usePrompt([sayLine(buildLines.makeIt)], phase === 'done')

  function play(action: BuildAction) {
    const before = latest.current
    const after = playBuild(before, action)
    if (after === before) return
    latest.current = after
    setBuild(after)

    const answer = !before.firstAnswer && answerOfBuild(after, (word) => patternsIn(word, sentence.pattern))
    if (answer) onAnswer(answer)
    if (after.phase === 'done') void say(sayLine(sentence.text))
    if (after.phase !== 'wrong') return
    const nextWord = sentence.words[rightSoFar(after)]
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
    <div className={`build-sentence is-${phase}`}>
      <div className="picture build-picture" onErrorCapture={() => setFailed(true)}>
        <ScenePicture picture={sentence.picture} standIn={failed} />
      </div>

      {phase === 'done' ? (
        <>
          <SentenceLine sentence={sentence} />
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
                gone={board.includes(tile)}
                hinted={tile === hinted}
                onChoose={() => settled && play({ type: 'place', tile })}
              />
            ))}
          </div>
          <button type="button" className="quiet-button" onClick={onSilly}>
            {sentenceLines.makeSilly}
          </button>
        </>
      )}
    </div>
  )
}
