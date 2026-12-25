import { useEffect, useRef, useState } from 'react'
import { trickyWord } from '../../content/spellings'
import { lines } from '../../content/stories'
import type { Story, StoryPage } from '../../content/story'
import type { ReadingMark, RecordEvent, TrickyWordBack } from '../../record'
import { Arriving } from '../../ui/Arriving'
import { BackToWood } from '../../ui/BackToWood'
import { HearIcon } from '../../ui/icons'
import { TrickyWordCard } from '../../ui/TrickyWordCard'
import { usePrompt } from '../../ui/usePrompt'
import { useSettled } from '../../ui/useSettled'
import { sayLine } from '../../voice/speech'
import { hush, say } from '../../voice/voice'
import { ComeBack } from '../questions/ComeBack'
import { MadePicture } from './MadePicture'
import { pictureOf, pictureOfPage, standIn, thingsOn } from './pictures'
import { advance, newSession, resumed, type StoryEvent, type StorySession } from './session'
import { StoryText } from './StoryText'
import './story.css'

interface Props {
  story: Story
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
  const { story, ready, taught, saved, onPause, onWordTaught, back, report, onFinish, onMark, onTreehouse, onLeave } = props
  const [session, setSession] = useState(() => resumed(story, saved) ?? newSession(story, taught))
  const latest = useRef(session)
  // Kept from when the story was opened, because answering changes what is due.
  const [comingBack, setComingBack] = useState(session.stage === 'invitation' ? back : undefined)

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
      {/* For each screen of the story, and for the Next that comes with a right answer. Turning a page is guarded in the book. */}
      <Arriving key={`${session.stage} ${session.question} ${session.settled} ${session.lookingBack}`} />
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
        <Book story={story} session={session} onSoundOut={soundOut} send={send} />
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
  useSaid(line)
  return (
    <section className="story-invitation">
      <h1 className="story-title">{story.title}</h1>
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

function Book({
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
  const page = story.pages[session.page]
  // Turning the page stops the voice, so it never reads one page over another.
  useEffect(() => hush, [session.page, session.stage])
  // The next picture is fetched early, so that turning the page shows it at once.
  const upNext = pictureOfPage(story, session.stage === 'pictures' ? session.page + 1 : 0)
  useEffect(() => {
    if (upNext) new Image().src = upNext
  }, [upNext])
  // Both buttons stay where they are, so the second tap of a double tap must not turn another page.
  const settled = useSettled(`${session.stage} ${session.page}`)
  const turn = (by: 1 | -1) => settled && send({ type: 'turn', by })
  if (!page) return null
  const withPictures = session.stage === 'pictures'
  const last = session.page === story.pages.length - 1
  return (
    <section className={`story-book${withPictures ? ' shows-pictures' : ''}`} aria-label={story.title}>
      <div className="story-leaf is-picture">
        {withPictures ? (
          <Scene key={session.page} page={page} picture={pictureOfPage(story, session.page)} />
        ) : (
          <div className="story-frame is-empty">
            <p>{lines.picturesLater}</p>
          </div>
        )}
      </div>
      <div className="story-leaf is-words">
        <StoryText key={page.text} text={page.text} onSoundOut={onSoundOut} />
        {withPictures && (
          <button type="button" className="story-button is-small" onClick={() => void say(sayLine(page.text))}>
            <HearIcon /> {lines.hearPage}
          </button>
        )}
      </div>
      <nav className="story-turn">
        <button type="button" className="story-button" disabled={session.page === 0} aria-disabled={!settled} onClick={() => turn(-1)}>
          {lines.back}
        </button>
        <span className="story-place">
          {lines.pageOf.replace('{page}', String(session.page + 1)).replace('{pages}', String(story.pages.length))}
        </span>
        <button type="button" className="story-button is-main" aria-disabled={!settled} onClick={() => turn(1)}>
          {last && !withPictures ? lines.finishedReading : lines.next}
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
  const question = story.questions[session.question]
  const missed = session.misses.length > 0 && !session.settled
  const [failed, setFailed] = useState(false)
  const latestSend = useRef(send)
  latestSend.current = send

  // The question is remounted for each one. A child looking back is reading, so it is not asked over that.
  const { heard, ask } = usePrompt(question ? [sayLine(question.ask)] : [], session.settled || session.lookingBack)
  useEffect(() => {
    if (heard) latestSend.current({ type: 'heard' })
  }, [heard])
  useEffect(() => {
    if (missed) void say(sayLine(lines.tryAgain))
  }, [missed])

  if (!question) return null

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
    <section className="story-question">
      <div className="story-ask">
        <button type="button" className="story-hear" onClick={ask} aria-label={lines.hearAgain}>
          <HearIcon />
        </button>
        <h1>{question.ask}</h1>
      </div>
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
              onClick={() => send({ type: 'pick', picture: name })}
            >
              {allMade ? <img src={pictureOf(name)} alt="" onError={() => setFailed(true)} /> : <span aria-hidden="true">{standIn(name)}</span>}
            </button>
          )
        })}
      </div>
      <div className="story-actions" aria-live="polite">
        {missed && (
          <>
            <p className="story-line">{lines.tryAgain}</p>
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

/** Says a line when the screen opens, and stops when it closes. */
function useSaid(line: string) {
  useEffect(() => {
    void say(sayLine(line))
    return hush
  }, [line])
}
