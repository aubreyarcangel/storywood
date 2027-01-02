import { useRef, useState } from 'react'
import { findPattern, patterns, pieces, sentences } from '../../content'
import { canBuild } from '../../content/building'
import { patternsIn } from '../../content/spellings'
import type { ClearingId, PatternId, Sentence } from '../../content/types'
import { dayOf, hasMet, SENTENCES_IN_A_SET, type PondView, type ReadingRecord } from '../../record'
import { BackToWood } from '../../ui/BackToWood'
import { Trail } from '../../ui/Trail'
import { soundsOf } from '../../ui/useSoundOut'
import { useTop } from '../../ui/useTop'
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
import { SetEnd } from './SetEnd'
import { SillySentence } from './SillySentence'
import './sentence.css'

interface Props extends ActivityProps {
  /** Where the child came from. Without it, the pattern they worked on last. */
  pattern?: PatternId
  pondIn(clearing: ClearingId): PondView
}

/** Sentences to read and build, a set at a time. A set ends with a silly sentence, and then the child chooses whether to go on. */
export function SentenceActivity({ record, report, onLeave, pattern, pondIn }: Props) {
  // Fixed at the start, so that the whole visit is at one pond.
  const [pond] = useState(() => (pattern && findPattern(pattern)?.id) ?? workedOnLast(record) ?? patterns[0]?.id ?? '')
  const clearing = findPattern(pond)?.clearing
  const { lilies, readInSet } = clearing ? pondIn(clearing) : { lilies: 0, readInSet: 0 }
  const [liliesBefore, setLiliesBefore] = useState(lilies)
  // A child who left partway through a set goes on from there.
  const [inSet, setInSet] = useState(readInSet)
  const [ending, setEnding] = useState<'silly' | 'done'>()
  // What this visit has read, whatever day it is by now.
  const [readNow, setReadNow] = useState<readonly string[]>([])
  const [round, setRound] = useState(() => begin(record, pond, []))
  const latest = useRef(round)
  const [back, setBack] = useState(() => backBefore(round, record))
  const [turn, setTurn] = useState(0)
  const answeredTurn = useRef<number>(undefined)
  const [silly, setSilly] = useState(false)
  // Reading and building take turns, and reading is first. A sentence that cannot be built is read, and building waits for the next.
  const [extra, setExtra] = useState<ExtraWord>()
  // Not when a picture is right, because the child is looking at it.
  const showing = round?.phase === 'done' ? 'choosing' : round?.phase
  useTop(turn, ending, silly, back !== undefined, showing, round?.toTeach[0]?.word.text)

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
    answeredTurn.current = turn
    report({ ...answer, pond })
    setInSet(inSet + 1)
    setReadNow([...readNow, answer.sentence])
  }

  function next() {
    if (inSet < SENTENCES_IN_A_SET) return goOn()
    hush()
    setEnding('silly')
  }

  function playAgain() {
    setInSet(0)
    setLiliesBefore(lilies)
    setEnding(undefined)
    goOn()
  }

  function goOn() {
    hush()
    const upNext = begin(record, pond, readNow)
    show(upNext)
    setBack(backBefore(upNext, record))
    setExtra(extra || !upNext ? undefined : extraFor(upNext, record))
    setTurn(turn + 1)
  }

  function makeSilly() {
    hush()
    setSilly(true)
  }

  return (
    <main className="sentence-activity">
      <BackToWood onLeave={onLeave} />
      <header>
        <Trail done={inSet} of={SENTENCES_IN_A_SET} name="questions" />
      </header>
      {ending === 'done' ? (
        <SetEnd lilies={lilies} before={liliesBefore} onAgain={playAgain} onLeave={onLeave} />
      ) : ending === 'silly' ? (
        <SillySentence pieces={pieces} record={record} first={patterns[0]?.id} endsSet onDone={() => setEnding('done')} />
      ) : silly ? (
        <SillySentence pieces={pieces} record={record} first={patterns[0]?.id} onDone={() => setSilly(false)} />
      ) : back ? (
        <ComeBack key={turn} back={back} report={report} onDone={() => setBack(undefined)} />
      ) : extra && round.phase !== 'tricky-words' ? (
        <BuildSentence
          key={turn}
          sentence={round.sentence}
          extra={extra}
          // A child who made a silly sentence halfway starts this one over, but their first answer still stands.
          onAnswer={(answer) => answeredTurn.current !== turn && answered(answer)}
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

function begin(record: ReadingRecord, pattern: PatternId, readNow: readonly string[]): Round | undefined {
  // The record keeps days, and the order within a day.
  const lastRead = new Map(Object.entries(record.sentences).map(([id, { lastReadOn }], order) => [id, Date.parse(lastReadOn) + order]))
  // Later than any day, which in some time zones starts later than now.
  readNow.forEach((id, order) => lastRead.set(id, Number.MAX_SAFE_INTEGER - readNow.length + order))

  const today = dayOf(new Date())
  const toRetry = new Set(
    Object.entries(record.sentences).flatMap(([id, read]) => (!read.rightOn && read.lastReadOn < today && !readNow.includes(id) ? [id] : [])),
  )

  const next = nextSentence({
    sentences,
    pattern,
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
