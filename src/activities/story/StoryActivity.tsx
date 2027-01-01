import { useEffect, useRef, useState } from 'react'
import { trickyWord } from '../../content/spellings'
import { lines } from '../../content/stories'
import type { Story, StoryPage } from '../../content/story'
import type { ReadingMark, RecordEvent, TrickyWordBack } from '../../record'
import { BackToWood } from '../../ui/BackToWood'
import { BookIcon, HearIcon } from '../../ui/icons'
import { TrickyWordCard } from '../../ui/TrickyWordCard'
import { usePrompt } from '../../ui/usePrompt'
import { sayLine } from '../../voice/speech'
import { hush, say } from '../../voice/voice'
import { ComeBack } from '../questions/ComeBack'
import { MadePicture } from './MadePicture'
import { pictureOf, pictureOfPage, standIn, thingsOn } from './pictures'
import { advance, type Asked, newSession, resumed, questionsOf, type StoryEvent, type StorySession } from './session'
import { StoryText } from './StoryText'
import { TrueMark } from './TrueMark'
import './story.css'

interface Props {
  story: Story
  /** True for a story on the shelf, unless it is time to read one again. */
  opensAtPictures: boolean
  /** False when the story has a pattern the child has not met. It can still be read. */
  ready: boolean
  /** Tricky words the child has already been taught. */
  taught: readonly string[]
  /** A reading left partway through, to pick up again. */
  saved: unknown
  /** Called after every step before the end, so that stopping loses nothing. */
  onPause: (session: StorySession) => void
  onWordTaught: (word: string) => void
  /** A tricky word from an earlier day, for before a new reading. None when the story has new ones to learn. */
  back: TrickyWordBack | undefined
  report: (event: RecordEvent) => void
  /** Called once, when the story is finished and goes on the shelf. */
  onFinish: (session: StorySession) => void
  /** Called when someone says how the reading went, after the story is finished. */
  onMark: (mark: ReadingMark, session: StorySession) => void
  onTreehouse: () => void
  onLeave: () => void
}

/** One story, from the invitation to the shelf. */
export function StoryActivity(props: Props) {
  const { story, opensAtPictures, ready, taught, saved, onPause, onWordTaught, back, report, onFinish, onMark, onTreehouse, onLeave } = props
  const [session, setSession] = useState(() => resumed(story, saved) ?? newSession(story, taught))
  const latest = useRef(session)
  // Kept from when the book was opened, because finishing a story puts it on the shelf. A reading that has come to its pictures goes on there.
  const [looking, setLooking] = useState(opensAtPictures && session.stage !== 'pictures')
  // Kept from when the story was opened, because answering changes what is due.
  const [comingBack, setComingBack] = useState(session.stage === 'invitation' ? back : undefined)

  // Books stand far down in the treehouse, so on a small screen this one would open as far down as it stood there.
  useEffect(() => void scrollTo(0, 0), [])

  const send = (event: StoryEvent) => {
    const before = latest.current
    const after = advance(story, before, event)
    if (after === before) return
    latest.current = after
    setSession(after)
    if (after.stage !== 'done') onPause(after)
    else if (before.stage !== 'done') onFinish(after)
  }

  const soundOut = (word: string) => send({ type: 'sound-out', word })
  const teaching = session.toTeach[0]

  if (looking) {
    return (
      <main className="story">
        <BackToWood onLeave={onLeave} />
        <button type="button" className="story-button is-small story-without-pictures" onClick={() => setLooking(false)}>
          <BookIcon /> {lines.withoutPictures}
        </button>
        <LookAgain story={story} onTreehouse={onTreehouse} />
      </main>
    )
  }

  // Before the invitation, so that whoever the child fetches is not kept waiting and cannot help.
  if (comingBack) {
    return (
      <main className="story">
        <BackToWood onLeave={onLeave} />
        <ComeBack back={comingBack} report={report} onDone={() => setComingBack(undefined)} />
      </main>
    )
  }

  return (
    <main className="story" data-stage={session.stage}>
      <BackToWood onLeave={onLeave} />
      {session.stage === 'invitation' && <Invitation story={story} ready={ready} send={send} />}
      {session.stage === 'tricky-words' && teaching && (
        <TrickyWordCard
          key={teaching}
          tricky={trickyWord(teaching)}
          onNext={(heard) => {
            if (heard) onWordTaught(teaching)
            send({ type: 'word-taught' })
          }}
        />
      )}
      {(session.stage === 'reading' || session.stage === 'pictures') && (
        <Book
          story={story}
          at={session.page}
          withPictures={session.stage === 'pictures'}
          nextOnLast={session.stage === 'pictures' ? lines.next : lines.finishedReading}
          onSoundOut={soundOut}
          onTurn={(by) => send({ type: 'turn', by })}
        />
      )}
      {session.stage === 'questions' && (
        <Question key={session.question} story={story} session={session} onSoundOut={soundOut} send={send} />
      )}
      {session.stage === 'done' && (
        <Done
          story={story}
          session={session}
          onTreehouse={onTreehouse}
          onMark={(mark) => {
            send({ type: 'mark', mark })
            onMark(mark, session)
          }}
        />
      )}
    </main>
  )
}

type Send = (event: StoryEvent) => void

function Invitation({ story, ready, send }: { story: Story; ready: boolean; send: Send }) {
  const line = ready ? lines.invitation : lines.invitationNotReady
  useSaid(...(story.trueLine ? [story.trueLine] : []), line)
  return (
    <section className="story-invitation">
      <TrueMark story={story} />
      <h1 className="story-title">{story.title}</h1>
      {story.trueLine && <p className="story-line">{story.trueLine}</p>}
      <p className="story-line">{line}</p>
      <div className="story-actions">
        <button type="button" className="story-button is-main" onClick={() => send({ type: 'begin', readingTo: 'someone' })}>
          <span aria-hidden="true">🦉🐥</span> {lines.foundSomeone}
        </button>
        <button type="button" className="story-button" onClick={() => send({ type: 'begin', readingTo: 'nobody' })}>
          <span aria-hidden="true">🙂</span> {lines.readAlone}
        </button>
      </div>
    </section>
  )
}

/** The pages of a story on the shelf, with their pictures. It is not a reading, so nothing here is kept or reported. */
function LookAgain({ story, onTreehouse }: { story: Story; onTreehouse: () => void }) {
  const [at, setAt] = useState(0)
  const turn = (by: 1 | -1) => (at + by < story.pages.length ? setAt(at + by) : onTreehouse())
  return <Book story={story} at={at} withPictures nextOnLast={lines.leave} onSoundOut={() => {}} onTurn={turn} />
}

function Book({
  story,
  at,
  withPictures,
  nextOnLast,
  onSoundOut,
  onTurn,
}: {
  story: Story
  /** The page that is open, counting from 0. */
  at: number
  withPictures: boolean
  /** What the button that turns the page says on the last one. */
  nextOnLast: string
  onSoundOut: (word: string) => void
  onTurn: (by: 1 | -1) => void
}) {
  const page = story.pages[at]
  // Turning the page stops the voice, so it never reads one page over another.
  useEffect(() => hush, [at, withPictures])
  // The next picture is fetched early, so that turning the page shows it at once.
  const upNext = pictureOfPage(story, withPictures ? at + 1 : 0)
  useEffect(() => {
    if (upNext) new Image().src = upNext
  }, [upNext])
  // These buttons stay, and Hear moves with the length of the page, so the second tap of a double tap must not turn another page or read it out.
  const showing = `${withPictures ? 'pictures' : 'reading'} ${at}`
  if (!page) return null
  const last = at === story.pages.length - 1
  return (
    <section className={`story-book${withPictures ? ' shows-pictures' : ''}`} aria-label={story.title}>
      <div className="story-leaf is-picture">
        {withPictures ? (
          <Scene key={at} page={page} picture={pictureOfPage(story, at)} />
        ) : (
          <div className="story-frame is-empty">
            <p>{lines.picturesLater}</p>
          </div>
        )}
      </div>
      <div className="story-leaf is-words">
        <StoryText key={page.text} text={page.text} onSoundOut={onSoundOut} />
        {withPictures && (
          <button type="button" className="story-button is-small" data-showing={showing} onClick={() => void say(sayLine(page.text))}>
            <HearIcon /> {lines.hearPage}
          </button>
        )}
      </div>
      <nav className="story-turn">
        <button type="button" className="story-button" disabled={at === 0} data-showing={showing} onClick={() => onTurn(-1)}>
          {lines.back}
        </button>
        <span className="story-place">
          {lines.pageOf.replace('{page}', String(at + 1)).replace('{pages}', String(story.pages.length))}
        </span>
        <button type="button" className="story-button is-main" data-showing={showing} onClick={() => onTurn(1)}>
          {last ? nextOnLast : lines.next}
        </button>
      </nav>
    </section>
  )
}

function Scene({ page, picture }: { page: StoryPage; picture: string | undefined }) {
  return (
    <MadePicture className="story-scene" src={picture} alt={page.picture}>
      <div className="story-frame" role="img" aria-label={page.picture}>
        {thingsOn(page).map((name) => (
          <span key={name} className="story-thing">
            {standIn(name)}
          </span>
        ))}
      </div>
    </MadePicture>
  )
}

function Question({
  story,
  session,
  onSoundOut,
  send,
}: {
  story: Story
  session: StorySession
  onSoundOut: (word: string) => void
  send: Send
}) {
  const question = questionsOf(story)[session.question]
  const { why } = story
  const isWhy = question !== undefined && question.kind !== 'pictures'
  const because = why && question?.kind === 'clue' && session.settled && session.missedWhy ? why.because : undefined
  const missed = session.misses.length > 0 && !session.settled
  const [failed, setFailed] = useState(false)
  const latestSend = useRef(send)
  latestSend.current = send

  // The question is remounted for each one. A child looking back is reading, so it is not asked over that.
  const { heard, ask } = usePrompt(question ? [sayLine(question.ask)] : [], session.settled || session.lookingBack)
  useEffect(() => {
    if (heard) latestSend.current({ type: 'heard' })
  }, [heard])
  // The line about the page goes with the page. Said when a child comes back to the question, it would cut the question off.
  const pageOpen = session.lookingBack && isWhy
  const help = pageOpen ? lines.readPageAgain : missed && !isWhy ? lines.tryAgain : undefined
  useEffect(() => {
    if (help) void say(sayLine(help))
  }, [help])
  // The screen before may have been scrolled, on a phone held sideways.
  useEffect(() => {
    if (isWhy) scrollTo(0, 0)
  }, [isWhy, pageOpen])
  useEffect(() => {
    if (because) void say(sayLine(because))
  }, [because])

  if (!question) return null

  if (pageOpen && why) {
    return (
      <section className="story-look-back is-one-page">
        <p className="story-line">{lines.readPageAgain}</p>
        <div className="story-look-back-pages">
          <StoryText text={story.pages[why.clue.page - 1]!.text} onSoundOut={onSoundOut} />
        </div>
        <button
          type="button"
          className="story-button is-main"
          onClick={() => {
            hush()
            send({ type: 'look-back', open: false })
          }}
        >
          {lines.back}
        </button>
      </section>
    )
  }

  if (session.lookingBack) {
    return (
      <section className="story-look-back">
        <div className="story-look-back-pages">
          {story.pages.map((page, i) => (
            <StoryText key={i} text={page.text} onSoundOut={onSoundOut} />
          ))}
        </div>
        <button type="button" className="story-button is-main" onClick={() => send({ type: 'look-back', open: false })}>
          {lines.closeLookBack}
        </button>
      </section>
    )
  }

  const choices = session.choices[session.question] ?? []
  // A made picture among stand-ins would stand out, so a question shows one kind or the other. One that does not load counts as not made.
  const allMade = !failed && choices.every(pictureOf)

  return (
    <section className={`story-question${isWhy ? ' has-lines' : ''}`}>
      <div className="story-ask">
        <button type="button" className="story-hear" onClick={ask} aria-label={lines.hearAgain}>
          <HearIcon />
        </button>
        <h1>{question.ask}</h1>
      </div>
      {isWhy ? (
        <LineChoices question={question} choices={choices} session={session} send={send} />
      ) : (
        <div className="story-choices">
          {choices.map((name) => {
            const isAnswer = session.settled && name === question.answer
            const isMiss = session.misses.includes(name)
            return (
              <button
                key={name}
                type="button"
                className={`story-choice${isAnswer ? ' is-answer' : ''}${isMiss ? ' is-miss' : ''}`}
                disabled={isMiss || (session.settled && !isAnswer)}
                aria-label={name}
                onClick={() => send({ type: 'pick', choice: name })}
              >
                {allMade ? <img src={pictureOf(name)} alt="" onError={() => setFailed(true)} /> : <span aria-hidden="true">{standIn(name)}</span>}
              </button>
            )
          })}
        </div>
      )}
      {because && (
        <div className="story-because">
          <button type="button" className="story-hear" aria-label={`${lines.hearAgain}: ${because}`} onClick={() => void say(sayLine(because))}>
            <HearIcon />
          </button>
          <p className="story-line">{because}</p>
        </div>
      )}
      <div className="story-actions" aria-live="polite">
        {missed && (
          <>
            {!isWhy && <p className="story-line">{lines.tryAgain}</p>}
            <button type="button" className="story-button" onClick={() => send({ type: 'look-back', open: true })}>
              <span aria-hidden="true">📖</span> {lines.lookBack}
            </button>
          </>
        )}
        {session.settled && (
          <button type="button" className="story-button is-main" onClick={() => send({ type: 'next-question' })}>
            {lines.next}
          </button>
        )}
      </div>
    </section>
  )
}

/** Answers that are lines to read. Each has its own button to hear it, because a tap on the line itself answers. */
function LineChoices({ question, choices, session, send }: { question: Asked; choices: readonly string[]; session: StorySession; send: Send }) {
  return (
    <ul className="story-lines">
      {choices.map((text) => {
        const isAnswer = session.settled && text === question.answer
        const isMiss = session.misses.includes(text)
        return (
          <li key={text}>
            <button type="button" className="story-hear" aria-label={`${lines.hearAgain}: ${text}`} onClick={() => void say(sayLine(text))}>
              <HearIcon />
            </button>
            <button
              type="button"
              className={`story-line-choice${isAnswer ? ' is-answer' : ''}${isMiss ? ' is-miss' : ''}`}
              disabled={isMiss || (session.settled && !isAnswer)}
              onClick={() => send({ type: 'pick', choice: text })}
            >
              {text}
            </button>
          </li>
        )
      })}
    </ul>
  )
}

function Done({
  story,
  session,
  onMark,
  onTreehouse,
}: {
  story: Story
  session: StorySession
  onMark: (mark: ReadingMark) => void
  onTreehouse: () => void
}) {
  useSaid(lines.onTheShelf)
  return (
    <section className="story-done">
      <h1 className="story-title">{story.title}</h1>
      <p className="story-line">{lines.onTheShelf}</p>
      {session.readingTo === 'someone' && (
        <fieldset className="story-marks">
          <legend>{lines.listenerAsk}</legend>
          {MARKS.map(({ mark, label }) => (
            <button
              key={mark}
              type="button"
              className="story-button is-small"
              aria-pressed={session.mark === mark}
              onClick={() => onMark(mark)}
            >
              {label}
            </button>
          ))}
        </fieldset>
      )}
      <button type="button" className="story-button is-main" onClick={onTreehouse}>
        {lines.leave}
      </button>
    </section>
  )
}

const MARKS: readonly { mark: ReadingMark; label: string }[] = [
  { mark: 'smooth', label: lines.markSmooth },
  { mark: 'some-help', label: lines.markSomeHelp },
  { mark: 'lots-of-help', label: lines.markLotsOfHelp },
]

/** Says these lines when the screen opens, and stops when it closes. */
function useSaid(...said: readonly string[]) {
  // One text, because a new list each time would start the voice again.
  const all = said.join('\n')
  useEffect(() => {
    void say(...all.split('\n').map(sayLine))
    return hush
  }, [all])
}
