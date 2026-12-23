import { useRef, useState } from 'react'
import { patterns, patternsOf, pieces, sentences } from '../../content'
import type { PatternId, Sentence } from '../../content/types'
import { hasMet, type ReadingRecord } from '../../record'
import { BackToWood } from '../../ui/BackToWood'
import { sayLine, saySound, sayWord } from '../../voice/speech'
import { hush, say } from '../../voice/voice'
import type { ActivityProps } from '../types'
import { lines } from './lines'
import { nextSentence } from './nextSentence'
import { ReadAndChoose } from './ReadAndChoose'
import { answerOf, helpFor, playRound, startRound, type Round, type RoundAction } from './round'
import { SETTLE_MS } from './StepButton'
import { SillySentence } from './SillySentence'
import './sentence.css'

/** A silly sentence is offered each time this many sentences have been read. */
const READ_BEFORE_SILLY = 5

interface Props extends ActivityProps {
  /** Where the child came from. Without it, the pattern they worked on last. */
  pattern?: PatternId
}

export function SentenceActivity({ record, report, onLeave, pattern }: Props) {
  // The record keeps days. This keeps the order within a day.
  const [readNow, setReadNow] = useState<readonly string[]>([])
  const [round, setRound] = useState(() => begin(record, pattern, []))
  const [silly, setSilly] = useState(false)

  // The next tricky word's button is in the same place, so a double tap would skip a word.
  const lastTaught = useRef(-Infinity)

  if (!round) {
    return (
      <main className="sentence-activity">
        <BackToWood onLeave={onLeave} />
        <p className="ask">{lines.notYet}</p>
      </main>
    )
  }

  function play(before: Round, action: RoundAction) {
    if (action.type === 'taught') {
      if (performance.now() - lastTaught.current < SETTLE_MS) return
      lastTaught.current = performance.now()
    }
    const after = playRound(before, action)
    if (after === before) return
    setRound(after)

    if (action.type === 'taught') report({ type: 'tricky word taught', word: before.toTeach[0]!.text })
    if (action.type === 'read') void say(sayLine(lines.whichPicture))
    if (action.type !== 'pick') return

    const answer = !before.firstAnswer && answerOf(after, patternsIn(after.sentence))
    if (answer) {
      report(answer)
      setReadNow([...readNow, after.sentence.id])
    }
    const help = helpFor(after)
    if (after.phase === 'done') void say(sayLine(after.sentence.text))
    else if (help?.showAnswer) void soundOut(after.sentence, help.word)
    else void say(sayLine(lines.lookAgain))
  }

  function next() {
    hush()
    setRound(begin(record, pattern, readNow))
    setSilly(readNow.length % READ_BEFORE_SILLY === 0)
  }

  return (
    <main className="sentence-activity">
      <BackToWood onLeave={onLeave} />
      {silly ? (
        <SillySentence pieces={pieces} record={record} first={patterns[0]?.id} onDone={() => setSilly(false)} />
      ) : (
        <ReadAndChoose
          // A new sentence starts from a clean screen.
          key={readNow.length}
          round={round}
          onPlay={(action) => play(round, action)}
          onNext={next}
          onSilly={() => {
            hush()
            setSilly(true)
          }}
        />
      )}
    </main>
  )
}

function begin(record: ReadingRecord, pattern: PatternId | undefined, readNow: readonly string[]): Round | undefined {
  const lastRead = new Map(Object.entries(record.sentences).map(([id, { lastReadOn }]) => [id, Date.parse(lastReadOn)]))
  readNow.forEach((id, order) => lastRead.set(id, Date.now() + order))

  const next = nextSentence({
    sentences,
    pattern: pattern ?? workedOnLast(record) ?? patterns[0]?.id ?? '',
    met: new Set(patterns.filter(({ id }) => hasMet(record, id)).map(({ id }) => id)),
    lastRead,
  })
  return next && startRound({ ...next, taught: new Set(Object.keys(record.trickyWords)), random: Math.random })
}

function workedOnLast(record: ReadingRecord): PatternId | undefined {
  const day = (id: PatternId) => record.patterns[id]?.practicedOn ?? ''
  // The later pattern wins a tie, because it is the newer one.
  return patterns.filter(({ id }) => hasMet(record, id)).reduce<PatternId | undefined>(
    (last, { id }) => (last === undefined || day(id) >= day(last) ? id : last),
    undefined,
  )
}

const patternsIn = (sentence: Sentence) => (text: string) => patternsOf(sentence.words.filter((word) => word.text === text))

async function soundOut(sentence: Sentence, text: string) {
  const word = sentence.words.find((one) => one.text === text)
  if (!word) return
  const heard = await say(...word.parts.map(({ sound }) => saySound(sound)), sayWord(word))
  // Without its recordings the word can still be said whole.
  if (heard === 'unheard') await say(sayWord(word))
}
