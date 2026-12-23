import { useEffect, useRef, useState } from 'react'
import { lines } from './lines'
import { standIn, thingsOn } from './pictures'
import { advance, newSession, resultOf, type ReadingMark, type StoryEvent, type StoryResult, type StorySession } from './session'
import type { Story, StoryPage } from './story'
import { StoryText } from './StoryText'
import './story.css'

interface Props {
  story: Story
  /** False when the story has a pattern the child has not met. It can still be read. */
  ready: boolean
  /** A reading left partway through, to pick up again. */
  saved?: StorySession
  /** Says the text aloud. Resolves to false when it could not be heard. */
  say: (text: string) => Promise<boolean>
  /** Sounds a word out, letter group by letter group. */
  soundOut: (word: string) => void
  /** Called after every step, so that stopping loses nothing. */
  onChange: (session: StorySession) => void
  /** Called once, when the story is finished and goes on the shelf. */
  onFinish: (result: StoryResult) => void
  /** Called when someone says how the reading went, after the story is finished. */
  onMark: (mark: ReadingMark) => void
  onLeave: () => void
}

export function StoryActivity({ story, ready, saved, say, soundOut, onChange, onFinish, onMark, onLeave }: Props) {
  const [session, setSession] = useState(() => (saved?.storyId === story.id ? saved : newSession(story)))
  const latest = useRef(session)

  const send = (event: StoryEvent) => {
    const before = latest.current
    const after = advance(story, before, event)
    if (after === before) return
    latest.current = after
    setSession(after)
    onChange(after)
    if (before.stage !== 'done' && after.stage === 'done') onFinish(resultOf(story, after)!)
  }

  const tapWord = (word: string) => {
    soundOut(word)
    send({ type: 'sound-out', word })
  }

  return (
    <main className="story" data-stage={session.stage}>
      <button type="button" className="story-leave" onClick={onLeave} aria-label={lines.leave}>
        <span aria-hidden="true">✕</span>
      </button>
      {session.stage === 'invitation' && <Invitation story={story} ready={ready} say={say} send={send} />}
      {(session.stage === 'reading' || session.stage === 'pictures') && (
        <Book story={story} session={session} say={say} onWord={tapWord} send={send} />
      )}
      {session.stage === 'questions' && (
        <Question key={session.question} story={story} session={session} say={say} onWord={tapWord} send={send} />
      )}
      {session.stage === 'done' && (
        <Done
          story={story}
          session={session}
          onMark={(mark) => {
            send({ type: 'mark', mark })
            onMark(mark)
          }}
          onLeave={onLeave}
        />
      )}
    </main>
  )
}

type Say = Props['say']
type Send = (event: StoryEvent) => void

function Invitation({ story, ready, say, send }: { story: Story; ready: boolean; say: Say; send: Send }) {
  const line = ready ? lines.invitation : lines.invitationNotReady
  useEffect(() => void say(line), [say, line])
  return (
    <section className="story-invitation">
      <h1 className="story-title">{story.title}</h1>
      <p className="story-line">{line}</p>
      <div className="story-actions">
        <button type="button" className="story-button is-main" onClick={() => send({ type: 'begin', readingTo: 'someone' })}>
          {lines.foundSomeone}
        </button>
        <button type="button" className="story-button" onClick={() => send({ type: 'begin', readingTo: 'nobody' })}>
          {lines.readAlone}
        </button>
      </div>
    </section>
  )
}

function Book({
  story,
  session,
  say,
  onWord,
  send,
}: {
  story: Story
  session: StorySession
  say: Say
  onWord: (word: string) => void
  send: Send
}) {
  const page = story.pages[session.page]
  const withPictures = session.stage === 'pictures'
  const last = session.page === story.pages.length - 1
  return (
    <section className="story-book" aria-label={story.title}>
      <div className="story-leaf is-picture">
        {withPictures ? (
          <StandInScene key={session.page} page={page} />
        ) : (
          <div className="story-frame is-empty">
            <p>{lines.picturesLater}</p>
          </div>
        )}
      </div>
      <div className="story-leaf is-words">
        <StoryText text={page.text} onWord={onWord} />
        {withPictures && (
          <button type="button" className="story-button is-small" onClick={() => void say(page.text)}>
            <span aria-hidden="true">🔊</span> {lines.hearPage}
          </button>
        )}
      </div>
      <nav className="story-turn">
        <button type="button" className="story-button" disabled={session.page === 0} onClick={() => send({ type: 'turn', by: -1 })}>
          {lines.back}
        </button>
        <span className="story-place">
          {session.page + 1} of {story.pages.length}
        </span>
        <button type="button" className="story-button is-main" onClick={() => send({ type: 'turn', by: 1 })}>
          {last && !withPictures ? lines.finishedReading : lines.next}
        </button>
      </nav>
    </section>
  )
}

function StandInScene({ page }: { page: StoryPage }) {
  return (
    <div className="story-frame" role="img" aria-label={page.picture}>
      {thingsOn(page).map((name) => (
        <span key={name} className="story-thing">
          {standIn(name)}
        </span>
      ))}
    </div>
  )
}

function Question({
  story,
  session,
  say,
  onWord,
  send,
}: {
  story: Story
  session: StorySession
  say: Say
  onWord: (word: string) => void
  send: Send
}) {
  const question = story.questions[session.question]
  const ask = () =>
    void say(question.ask).then((heard) => {
      if (!heard) send({ type: 'unheard' })
    })
  // Asked once when it comes up. The question component is remounted for each question.
  useEffect(ask, [])

  if (session.lookingBack) {
    return (
      <section className="story-look-back">
        <div className="story-look-back-pages">
          {story.pages.map((page, i) => (
            <StoryText key={i} text={page.text} onWord={onWord} />
          ))}
        </div>
        <button type="button" className="story-button is-main" onClick={() => send({ type: 'look-back', open: false })}>
          {lines.closeLookBack}
        </button>
      </section>
    )
  }

  const missed = session.misses.length > 0 && !session.settled
  return (
    <section className="story-question">
      <div className="story-ask">
        <button type="button" className="story-hear" onClick={ask} aria-label={lines.hearQuestion}>
          <span aria-hidden="true">🔊</span>
        </button>
        <h1>{question.ask}</h1>
      </div>
      <div className="story-choices">
        {session.choices[session.question].map((name) => {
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
              <span aria-hidden="true">{standIn(name)}</span>
            </button>
          )
        })}
      </div>
      <div className="story-actions" aria-live="polite">
        {missed && (
          <>
            <p className="story-line">{lines.tryAgain}</p>
            <button type="button" className="story-button" onClick={() => send({ type: 'look-back', open: true })}>
              {lines.lookBack}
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
  onLeave,
}: {
  story: Story
  session: StorySession
  onMark: (mark: ReadingMark) => void
  onLeave: () => void
}) {
  return (
    <section className="story-done">
      <h1 className="story-title">{story.title}</h1>
      <p className="story-line">{lines.onTheShelf}</p>
      {session.readingTo === 'someone' && (
        <fieldset className="story-marks">
          <legend>{lines.listenerAsk}</legend>
          {(Object.keys(lines.marks) as ReadingMark[]).map((mark) => (
            <button
              key={mark}
              type="button"
              className="story-button is-small"
              aria-pressed={session.mark === mark}
              onClick={() => onMark(mark)}
            >
              {lines.marks[mark]}
            </button>
          ))}
        </fieldset>
      )}
      <button type="button" className="story-button is-main" onClick={onLeave}>
        {lines.leave}
      </button>
    </section>
  )
}
