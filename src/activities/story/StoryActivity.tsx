import { type ReactNode, useEffect, useRef, useState } from 'react'
import { trickyWord } from '../../content/spellings'
import { skipLines } from '../../content/lines'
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
import { type AfterChapter, ChapterDone, ChapterPictures, ChapterText, ChapterTitle } from './ChapterPages'
import { MadePicture } from './MadePicture'
import { answerPictureOf, isNumber, pictureOfPage, standIn, thingsOn } from './pictures'
import { advance, type Asked, newSession, picturePages, resumed, questionsOf, type StoryEvent, type StorySession, hasWordsToSkip } from './session'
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
  /** Called after every step before the end, so that stopping loses nothing, and with undefined when a chapter's last picture was seen. */
  onPause: (session: StorySession | undefined) => void
  onWordTaught: (word: string) => void
  /** A tricky word from an earlier day, for before a new reading. None when the story has new ones to learn. */
  back: TrickyWordBack | undefined
  report: (event: RecordEvent) => void
  /** For a chapter of a book. */
  inBook?: InBook
  /** Called once, when the story is finished and goes on the shelf. A chapter is finished once its questions are, before its pictures. */
  onFinish: (session: StorySession) => void
  /** Called when someone says how the reading went, after the story is finished. */
  onMark: (mark: ReadingMark, session: StorySession) => void
  onTreehouse: () => void
  onLeave: () => void
}

export interface InBook {
  /** Who the child reads to, from the chapter before. Then it is not asked again. */
  readingTo: StorySession['readingTo']
  onBegin: (readingTo: 'someone' | 'nobody') => void
  /** True when the child has read this chapter before. */
  isRead: boolean
  after: (again: boolean) => AfterChapter
  /** Back to the list of chapters. */
  onChapters: () => void
}

/** One story, or one chapter of a book, from the invitation to the shelf. */
export function StoryActivity(props: Props) {
  const { story, opensAtPictures, ready, taught, saved, onPause, onWordTaught, back, report, onFinish, onMark, onTreehouse, onLeave, inBook } = props
  const { chapter } = story
  const [before] = useState(() => {
    const left = resumed(story, saved)
    // A chapter opened to be read again starts at its words, also when its pictures were left partway the last time.
    return inBook?.isRead && !opensAtPictures && left?.stage === 'pictures' ? null : left
  })
  const [session, setSession] = useState(() => {
    // The question is asked when a child comes back to it, and not over the words they were looking back at. A page with a clue says so itself.
    if (before) return before.lookingBack && !opensAPage(story, before) ? { ...before, lookingBack: false } : before
    const fresh = { ...newSession(story, taught), ...(inBook?.isRead && { again: true }) }
    return inBook?.readingTo ? advance(story, fresh, { type: 'begin', readingTo: inBook.readingTo }) : fresh
  })
  const latest = useRef(session)
  // The place of the button to skip the cards stays when the button goes, or the last cards would move down.
  const [couldSkip] = useState(() => hasWordsToSkip(session))
  // Kept from when the book was opened, because finishing a story puts it on the shelf. A reading that has come to its pictures goes on there.
  const [looking, setLooking] = useState(opensAtPictures && session.stage !== 'pictures')
  // Kept from when the story was opened, because answering changes what is due.
  const [comingBack, setComingBack] = useState(!before || before.stage === 'invitation' ? back : undefined)

  // Books stand far down in the treehouse, so on a small screen this one would open as far down as it stood there.
  useEffect(() => void scrollTo(0, 0), [])

  const send = (event: StoryEvent) => {
    const before = latest.current
    const after = advance(story, before, event)
    if (after === before) return
    latest.current = after
    setSession(after)
    if (event.type === 'begin') inBook?.onBegin(event.readingTo)
    const isFinished = ({ stage }: StorySession) => stage === 'done' || (chapter !== undefined && stage === 'pictures')
    if (isFinished(after) && !isFinished(before)) onFinish(after)
    // A chapter's pictures come after it is finished, and have a place to keep too.
    if (after.stage !== 'done') onPause(after)
    else if (chapter && before.stage !== 'done') onPause(undefined)
  }

  const soundOut = (word: string) => send({ type: 'sound-out', word })
  const teaching = session.toTeach[0]
  const wayOut = <BackToWood name={chapter?.bookTitle} onLeave={inBook?.onChapters ?? onLeave} />

  if (looking) {
    return (
      <main className="story">
        {wayOut}
        <button type="button" className="story-button is-small story-without-pictures" onClick={() => setLooking(false)}>
          <BookIcon /> {lines.withoutPictures}
        </button>
        <LookAgain story={story} onEnd={onTreehouse} />
      </main>
    )
  }

  // Before the invitation, so that whoever the child fetches is not kept waiting and cannot help.
  if (comingBack) {
    return (
      <main className="story">
        {wayOut}
        <ComeBack back={comingBack} report={report} onDone={() => setComingBack(undefined)} />
      </main>
    )
  }

  return (
    <main className="story" data-stage={session.stage}>
      {wayOut}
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
      {session.stage === 'tricky-words' && skipLines && couldSkip && (
        <div className="skip-words">
          {hasWordsToSkip(session) && (
            <button type="button" className="quiet-button" onClick={() => send({ type: 'skip-words' })}>
              {skipLines.toStory}
            </button>
          )}
        </div>
      )}
      {session.stage === 'reading' && chapter && (
        <ChapterText story={story} chapter={chapter} at={session.page} onSoundOut={soundOut} onReadFrom={(page) => send({ type: 'read-from', page })} />
      )}
      {session.stage === 'pictures' && chapter && (
        <ChapterPictures story={story} chapter={chapter} at={session.page} nextOnLast={lines.next} onSoundOut={soundOut} onTurn={(by) => send({ type: 'turn', by })} />
      )}
      {(session.stage === 'reading' || session.stage === 'pictures') && !chapter && (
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
          after={inBook?.after(session.again ?? false)}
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

/** True for the questions that open one page after a miss: the page with the clue. */
const opensAPage = (story: Story, { question }: StorySession): boolean => questionsOf(story)[question]?.page !== undefined

function Invitation({ story, ready, send }: { story: Story; ready: boolean; send: Send }) {
  const line = ready ? lines.invitation : lines.invitationNotReady
  useSaid(...(story.trueLine ? [story.trueLine] : []), line)
  return (
    <section className="story-invitation">
      <TrueMark story={story} />
      <h1 className="story-title">{story.chapter ? <ChapterTitle title={story.title} chapter={story.chapter} /> : story.title}</h1>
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
function LookAgain({ story, onEnd }: { story: Story; onEnd: () => void }) {
  const [at, setAt] = useState(0)
  const turn = (by: 1 | -1) => (at + by < picturePages(story) ? setAt(at + by) : onEnd())
  if (story.chapter) return <ChapterPictures story={story} chapter={story.chapter} at={at} nextOnLast={lines.leave} onSoundOut={() => {}} onTurn={turn} />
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
  // On a phone Next is below the page, and the page after it would open as far down, with its first line out of sight.
  useEffect(() => void scrollTo(0, 0), [at, withPictures])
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
  const { meaning } = story
  const hasLines = question !== undefined && question.kind !== 'pictures'
  const hasClue = opensAPage(story, session)
  const isMeaning = question?.kind === 'meaning'
  const cluePage = question?.page === undefined ? undefined : story.pages[question.page - 1]
  const because = session.settled && (isMeaning || session.missedWhy) ? question?.because : undefined
  const missed = session.misses.length > 0 && !session.settled
  const [failed, setFailed] = useState(false)
  // Said after a miss made here. A child who comes back to a question already missed hears the question, which this would cut off.
  const [missesBefore] = useState(session.misses.length)
  const latestSend = useRef(send)
  latestSend.current = send

  // The question is remounted for each one. A child looking back is reading, so it is not asked over that.
  const { heard, ask } = usePrompt(question ? [sayLine(question.ask)] : [], session.settled || session.lookingBack)
  useEffect(() => {
    if (heard) latestSend.current({ type: 'heard' })
  }, [heard])
  // The line about the page goes with the page. Said when a child comes back to the question, it would cut the question off.
  const pageOpen = session.lookingBack && hasClue
  const help = pageOpen ? lines.readPageAgain : missed && !hasClue && session.misses.length > missesBefore ? lines.tryAgain : undefined
  useEffect(() => {
    if (help) void say(sayLine(help))
  }, [help])
  // The screen before may have been scrolled, on a small phone or one held sideways, and the way out scrolls with it.
  useEffect(() => void scrollTo(0, 0), [session.lookingBack])
  useEffect(() => {
    if (because) void say(sayLine(because))
  }, [because])

  if (!question) return null

  if (pageOpen && cluePage) {
    return (
      // Its own key, or React keeps the words of the sentence above for the page, and the second tap of a double tap sounds one out.
      <section key="page" className="story-look-back is-one-page">
        <p className="story-line">{lines.readPageAgain}</p>
        <div className="story-look-back-pages">
          <StoryText text={cluePage.text} onSoundOut={onSoundOut} />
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
      <section className={`story-look-back${story.chapter ? ' is-long' : ''}`}>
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
  const allMade = !failed && choices.every((name) => answerPictureOf(name, story))

  return (
    <section className={`story-question${hasLines ? ' has-lines' : ''}`}>
      <div className="story-ask">
        <button type="button" className="story-hear" onClick={ask} aria-label={lines.hearAgain}>
          <HearIcon />
        </button>
        <h1>{question.ask}</h1>
      </div>
      {isMeaning && meaning && (
        <div className="story-around">
          <StoryText text={meaning.line} marked={meaning.word} onSoundOut={onSoundOut} />
        </div>
      )}
      {hasLines ? (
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
                {allMade ? <img src={answerPictureOf(name, story)} alt="" onError={() => setFailed(true)} /> : <span aria-hidden="true" className={isNumber(name) ? 'story-number' : undefined}>{standIn(name)}</span>}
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
            {!hasClue && <p className="story-line">{lines.tryAgain}</p>}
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
  after,
  onMark,
  onTreehouse,
}: {
  story: Story
  session: StorySession
  after: AfterChapter | undefined
  onMark: (mark: ReadingMark) => void
  onTreehouse: () => void
}) {
  const marks = session.readingTo === 'someone' && (
    <fieldset className="story-marks">
      <legend>{lines.listenerAsk}</legend>
      {MARKS.map(({ mark, label }) => (
        <button key={mark} type="button" className="story-button is-small" aria-pressed={session.mark === mark} onClick={() => onMark(mark)}>
          {label}
        </button>
      ))}
    </fieldset>
  )
  if (story.chapter && after) {
    return (
      <ChapterDone chapter={story.chapter} after={after} onTreehouse={onTreehouse}>
        {marks}
      </ChapterDone>
    )
  }
  return <OnTheShelf story={story} marks={marks} onTreehouse={onTreehouse} />
}

function OnTheShelf({ story, marks, onTreehouse }: { story: Story; marks: ReactNode; onTreehouse: () => void }) {
  useSaid(lines.onTheShelf)
  return (
    <section className="story-done">
      <h1 className="story-title">{story.title}</h1>
      <p className="story-line">{lines.onTheShelf}</p>
      {marks}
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
