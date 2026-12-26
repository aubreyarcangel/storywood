import { useEffect, useState } from 'react'
import { patterns } from '../../content'
import type { PatternId, Pieces, Word } from '../../content/types'
import { spelledInSentence } from '../../content/spellings'
import { hasMet, type ReadingRecord } from '../../record'
import { NextButton } from '../../ui/NextButton'
import { SoundedWord } from '../../ui/SoundedWord'
import { useAskAgain } from '../../ui/useAskAgain'
import { useReady } from '../../ui/useReady'
import { sayLine, sayWord, type Speech } from '../../voice/speech'
import { say } from '../../voice/voice'
import { sentenceLines as lines } from '../../content/lines'
import { StepButton } from './StepButton'
import { shuffle } from '../shuffle'
import { LonePicture, ScenePicture } from './ScenePicture'
import {
  fill,
  isFinished,
  nextBlank,
  placeChoices,
  readablePieces,
  relationChoices,
  sillyHalves,
  sillyPicture,
  whoChoices,
  type Blank,
  type Silly,
} from './silly'

/** Enough to choose from without a wall of words to read. */
const OFFERED = 6

interface Props {
  pieces: Pieces
  record: ReadingRecord
  /** The first pattern taught, for a child who has met none. */
  first: PatternId | undefined
  /** It is the last thing in a set, so the way on is not back to reading. */
  endsSet?: boolean
  onDone(): void
}

interface Option {
  word: Word
  change: Silly
}

export function SillySentence({ pieces, record, first = '', endsSet = false, onDone }: Props) {
  const [readable] = useState(() =>
    readablePieces(pieces, new Set(patterns.map(({ id }) => id).filter((id) => hasMet(record, id))), first),
  )
  const [silly, setSilly] = useState<Silly>({})
  const [asking, setAsking] = useState<Blank | undefined>('who')
  const [options, setOptions] = useState(() => optionsFor(readable, {}, 'who'))
  // The way out moves when the words to choose from change, and can come under the finger that chose one.
  const showing = asking ?? 'finished'
  useEffect(() => void say(sayLine(lines.who)), [])
  useAskAgain(() => say(sayLine(questionFor(asking ?? 'who', silly))), asking === undefined)

  useReady(asking ? options.map(({ word }) => sayWord(word)) : [])

  function ask(blank: Blank, from: Silly, ...before: readonly Speech[]) {
    setAsking(blank)
    setOptions(optionsFor(readable, from, blank))
    void say(...before, sayLine(questionFor(blank, from)))
  }

  function choose({ word, change }: Option) {
    const after = fill(readable, silly, change)
    setSilly(after)
    const blank = nextBlank(after)
    if (blank) return ask(blank, after, sayWord(word))
    setAsking(undefined)
    if (isFinished(after)) void say(...sillyHalves(after).map(sayLine))
  }

  function startAgain() {
    setSilly({})
    ask('who', {})
  }

  const blanks: readonly { blank: Blank; word: Word | undefined; before: string }[] = [
    { blank: 'who', word: silly.who?.word, before: 'The' },
    { blank: 'relation', word: silly.relation && spelledInSentence(silly.relation), before: 'is' },
    { blank: 'place', word: silly.place?.word, before: 'the' },
  ]

  return (
    <div className={`silly-sentence ${asking ? 'is-asking' : ''}`}>
      <div className="silly-picture">
        {isFinished(silly) ? <ScenePicture picture={sillyPicture(silly)} /> : silly.who && <LonePicture who={silly.who.id} />}
      </div>

      <div className="sentence-line">
        {blanks.map(({ blank, word, before }) => (
          // The words move when "Change" comes and goes, so they wait like the way out.
          <span key={`${blank} ${showing}`} className="silly-part">
            <SoundedWord word={spelledInSentence(before)} shown={before} />
            <span className={`blank ${asking === blank ? 'is-asked' : ''}`}>
              {word ? (
                <>
                  <SoundedWord word={word} shown={blank === 'place' ? `${word.text}.` : word.text} />
                  {asking !== blank && (
                    <button
                      type="button"
                      className="change-button"
                      aria-label={`${lines.change} ${word.text}`}
                      onClick={() => ask(blank, silly)}
                    >
                      {lines.change}
                    </button>
                  )}
                </>
              ) : (
                <span aria-hidden="true">?</span>
              )}
            </span>
          </span>
        ))}
      </div>

      {asking ? (
        <>
          <p className="ask">{questionFor(asking, silly)}</p>
          <WordTiles key={asking} options={options} onChoose={choose} />
        </>
      ) : (
        <StepButton onClick={startAgain}>
          {lines.another}
        </StepButton>
      )}
      {endsSet ? (
        <NextButton key={showing} onNext={onDone} />
      ) : (
        <button type="button" key={showing} className="quiet-button" data-way-out onClick={onDone}>
          {lines.backToReading}
        </button>
      )}
    </div>
  )
}

function WordTiles({ options, onChoose }: { options: readonly Option[]; onChoose: (option: Option) => void }) {
  return (
    <div className="word-tiles">
      {options.map((option) => (
        <button
          type="button"
          key={option.word.text}
          className="word-tile reading"
          onClick={() => onChoose(option)}
        >
          {option.word.text}
        </button>
      ))}
    </div>
  )
}

function questionFor(blank: Blank, { relation }: Silly): string {
  if (blank === 'who') return lines.who
  if (blank === 'relation') return lines.inOrOn
  return relation === 'on' ? lines.onWhat : lines.inWhat
}

function optionsFor(pieces: Pieces, silly: Silly, blank: Blank): Option[] {
  if (blank === 'relation') {
    return relationChoices(pieces, silly.who!).map((relation) => ({ word: spelledInSentence(relation), change: { relation } }))
  }
  const all: Option[] =
    blank === 'who'
      ? whoChoices(pieces).map((who) => ({ word: who.word, change: { who } }))
      : placeChoices(pieces, silly).map((place) => ({ word: place.word, change: { place } }))
  return shuffle(all, Math.random).slice(0, OFFERED)
}
