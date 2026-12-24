import { useRef, useState } from 'react'
import { patterns, pieces, sentences } from '../../content'
import { canBuild } from '../../content/building'
import { patternsIn } from '../../content/spellings'
import type { PatternId, Sentence } from '../../content/types'
import { dayOf, hasMet, type ReadingRecord } from '../../record'
import { BackToWood } from '../../ui/BackToWood'
import { soundsOf } from '../../ui/useSoundOut'
import { sayLine } from '../../voice/speech'
import { hush, say } from '../../voice/voice'
import { ComeBack, wordComingBack } from '../questions/ComeBack'
import type { ActivityProps } from '../types'
import { shuffle } from '../shuffle'
import { sentenceLines as lines } from '../../content/lines'
import { nextSentence } from './nextSentence'
import { ReadAndChoose } from './ReadAndChoose'
import { BuildSentence } from './BuildSentence'
import { extraWords, type ExtraWord } from './build'
import { answerOf, helpFor, playRound, startRound, type Round, type RoundAction, type SentenceAnswered } from './round'
import { isMade } from './ScenePicture'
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
  const latest = useRef(round)
  const [back, setBack] = useState(() => backBefore(round, record))
  const [turn, setTurn] = useState(0)
  const [silly, setSilly] = useState(false)
  // Reading and building take turns, and reading is first. A sentence that cannot be built is read, and building waits for the next.
  const [extra, setExtra] = useState<ExtraWord>()

  if (!round) {
    return (
      <main className="sentence-activity">
        <BackToWood onLeave={onLeave} />
        <p className="ask">{lines.notYet}</p>
      </main>
    )
  }

  function show(next: Round | undefined) {
    latest.current = next
    setRound(next)
  }

  function play(action: RoundAction) {
    // A word that was cut short reports late, from before the tap that cut it, so the round is not taken from the screen.
    const before = latest.current
    if (!before) return
    const after = playRound(before, action)
    if (after === before) return
    show(after)

    if (action.type === 'taught' && action.heard) report({ type: 'tricky word taught', word: before.toTeach[0]!.word.text })
    if (action.type === 'read') void say(sayLine(lines.whichPicture))
    if (action.type !== 'pick') return

    const answer = !before.firstAnswer && answerOf(after, (word) => patternsIn(word, after.sentence.pattern))
    if (answer) answered(answer)
    const help = helpFor(after)
    if (after.phase === 'done') void say(sayLine(after.sentence.text))
    else if (help?.showAnswer) void soundOut(after.sentence, help.word)
    else void say(sayLine(lines.lookAgain))
  }

  function answered(answer: SentenceAnswered) {
    report(answer)
    setReadNow([...readNow, answer.sentence])
  }

  function next() {
    hush()
    const upNext = begin(record, pattern, readNow)
    show(upNext)
    setBack(backBefore(upNext, record))
    setExtra(extra || !upNext ? undefined : extraFor(upNext, record))
    setTurn(turn + 1)
    setSilly(readNow.length % READ_BEFORE_SILLY === 0)
  }

  function makeSilly() {
    hush()
    setSilly(true)
  }

  return (
    <main className="sentence-activity">
      <BackToWood onLeave={onLeave} />
      {silly ? (
        <SillySentence pieces={pieces} record={record} first={patterns[0]?.id} onDone={() => setSilly(false)} />
      ) : back ? (
        <ComeBack key={turn} back={back} report={report} onDone={() => setBack(undefined)} />
      ) : extra && round.phase !== 'tricky-words' ? (
        <BuildSentence
          key={turn}
          sentence={round.sentence}
          extra={extra}
          // A child who made a silly sentence halfway starts this one over, but their first answer still stands.
          onAnswer={(answer) => readNow.at(-1) !== answer.sentence && answered(answer)}
          onNext={next}
          onSilly={makeSilly}
        />
      ) : (
        <ReadAndChoose
          // A new sentence starts from a clean screen. An answer does not, or it would hush what the voice says back.
          key={turn}
          round={round}
          // A late report about a word in the last sentence is not about this one.
          onPlay={(action) => latest.current?.sentence === round.sentence && play(action)}
          onNext={next}
          onSilly={makeSilly}
        />
      )}
    </main>
  )
}

/** No word comes back when the sentence brings new ones to learn, or is one to read with a grown-up, who may help. */
const backBefore = (round: Round | undefined, record: ReadingRecord) =>
  round?.ready && round.toTeach.length === 0 ? wordComingBack(record) : undefined

function begin(record: ReadingRecord, pattern: PatternId | undefined, readNow: readonly string[]): Round | undefined {
  const lastRead = new Map(Object.entries(record.sentences).map(([id, { lastReadOn }]) => [id, Date.parse(lastReadOn)]))
  readNow.forEach((id, order) => lastRead.set(id, Date.now() + order))

  const today = dayOf(new Date())
  const toRetry = new Set(
    Object.entries(record.sentences).flatMap(([id, read]) => (!read.rightOn && read.lastReadOn < today && !readNow.includes(id) ? [id] : [])),
  )

  const next = nextSentence({
    sentences,
    pattern: pattern ?? workedOnLast(record) ?? patterns[0]?.id ?? '',
    met: new Set(patterns.filter(({ id }) => hasMet(record, id)).map(({ id }) => id)),
    lastRead,
    toRetry,
  })
  return next && startRound({ ...next, taught: new Set(Object.keys(record.trickyWords)), random: Math.random })
}

/** The extra word to build this sentence with, or undefined when it is one to read. */
function extraFor({ sentence, ready }: Round, record: ReadingRecord): ExtraWord | undefined {
  if (!canBuild || !ready || !isMade(sentence.picture)) return undefined
  const canRead = (word: string) => {
    const needed = patternsIn(word, sentence.pattern)
    return Object.hasOwn(record.trickyWords, word) || (needed.length > 0 && needed.every((id) => hasMet(record, id)))
  }
  return shuffle(extraWords(sentence).filter(({ to }) => canRead(to)))[0]
}

function workedOnLast(record: ReadingRecord): PatternId | undefined {
  const day = (id: PatternId) => record.patterns[id]?.practicedOn ?? ''
  // The later pattern wins a tie, because it is the newer one.
  return patterns.filter(({ id }) => hasMet(record, id)).reduce<PatternId | undefined>(
    (last, { id }) => (last === undefined || day(id) >= day(last) ? id : last),
    undefined,
  )
}

async function soundOut(sentence: Sentence, text: string) {
  const word = sentence.words.find((one) => one.text === text)
  if (word) await say(...soundsOf(word))
}
