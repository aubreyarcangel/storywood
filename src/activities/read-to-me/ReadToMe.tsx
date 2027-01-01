import { Fragment, useEffect, useRef, useState, type MouseEvent } from 'react'
import { readToMeLines as lines, type ReadToMeCheck } from '../../content/read-to-me'
import { tokens } from '../../content/story'
import type { PatternId, RecordEvent } from '../../record'
import { BackToWood } from '../../ui/BackToWood'
import './read-to-me.css'

interface Props {
  check: ReadToMeCheck
  /** Who is reading, where a grown-up gave a name. */
  name: string | undefined
  /** The patterns whose nests show. */
  showing: readonly PatternId[]
  report: (event: RecordEvent) => void
  onLeave: () => void
}

/** A second tap this soon after the first is the end of a double tap, and not a change of mind. */
const DOUBLE_TAP_MS = 500

/**
 * A child reads to a grown-up, who taps each word that was hard. Nothing here is ever said by the voice, because what matters is what the child can
 * read without it. Nothing is saved until they finish or stop, so leaving by the arrow leaves no mark.
 */
export function ReadToMe({ check, name, showing, report, onLeave }: Props) {
  const [at, setAt] = useState<'before' | 'words' | 'page' | 'after'>('before')
  const [hard, setHard] = useState<ReadonlySet<string>>(new Set())
  const lastTap = useRef({ word: '', at: -DOUBLE_TAP_MS })

  // Each screen opens at its top, however far down the last one was.
  useEffect(() => {
    scrollTo(0, 0)
  }, [at])

  function mark(word: string, { timeStamp }: MouseEvent) {
    const again = lastTap.current.word === word && timeStamp - lastTap.current.at < DOUBLE_TAP_MS
    lastTap.current = { word, at: timeStamp }
    if (again) return
    setHard((before) => {
      const after = new Set(before)
      if (!after.delete(word)) after.add(word)
      return after
    })
  }

  function finish(heard: 'nothing' | 'words' | 'all') {
    // Stopped before anything was read or marked, so there is nothing to keep.
    if (heard === 'nothing' && hard.size === 0) return onLeave()
    const words = [...hard]
    report({ type: 'read to me', check: check.id, heard, hard: words, patterns: words.flatMap((word) => check.lessonFor.get(word) ?? []), showing })
    setAt('after')
  }

  const listening = { hard, onMark: mark }
  return (
    <main className="screen read-to-me" data-at={at}>
      <BackToWood onLeave={onLeave} name={lines.back} />
      {at === 'before' && (
        <>
          <h1>{lines.title}</h1>
          {name && <p className="read-to-me-name">{name}</p>}
          <ol className="read-to-me-how">
            {lines.before.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
          <div className="read-to-me-ways">
            <button type="button" className="big-button quiet" onClick={onLeave}>
              {lines.notNow}
            </button>
            <button type="button" className="big-button" onClick={() => setAt('words')}>
              {lines.start}
            </button>
          </div>
        </>
      )}
      {at === 'words' && (
        <>
          <h1>{lines.words}</h1>
          <div className="read-to-me-words">
            {check.words.map((word) => (
              <span key={word} className="lesson-word">
                <HeardWord word={word} shown={word} {...listening} />
              </span>
            ))}
          </div>
          <Ways key="words" onStop={() => finish('nothing')} go={lines.next} onGo={() => setAt('page')} />
        </>
      )}
      {at === 'page' && (
        <>
          <h1>{check.page.title}</h1>
          <PageText text={check.page.text} {...listening} />
          <Ways key="page" onStop={() => finish('words')} go={lines.done} onGo={() => finish('all')} />
        </>
      )}
      {at === 'after' && (
        <>
          <h1>{lines.thanks}</h1>
          {/* The child is looking too, so the hard words wait for the page for grown-ups. */}
          <p className="read-to-me-tap">{lines.kept}</p>
          <button type="button" className="big-button" onClick={onLeave}>
            {lines.back}
          </button>
        </>
      )}
    </main>
  )
}

interface Listening {
  hard: ReadonlySet<string>
  onMark: (word: string, event: MouseEvent) => void
}

/** A word to read. A tap marks it as hard, and another takes the mark away. It never says the word. */
function HeardWord({ word, shown, hard, onMark }: Listening & { word: string; shown: string }) {
  return (
    <button type="button" className="heard-word" aria-pressed={hard.has(word)} onClick={(event) => onMark(word, event)}>
      {shown}
    </button>
  )
}

function PageText({ text, ...listening }: Listening & { text: string }) {
  return (
    <p className="read-to-me-page">
      {text.split(' ').map((chunk, i) => (
        <Fragment key={i}>
          {i > 0 && ' '}
          {/* A word keeps its full stop when the line wraps. */}
          <span className="read-to-me-chunk">
            {tokens(chunk).map(({ text: shown, word }, j) => (word ? <HeardWord key={j} word={word} shown={shown} {...listening} /> : <span key={j}>{shown}</span>))}
          </span>
        </Fragment>
      ))}
    </p>
  )
}

function Ways({ onStop, go, onGo }: { onStop: () => void; go: string; onGo: () => void }) {
  return (
    <>
      <p className="read-to-me-tap">{lines.tap}</p>
      <div className="read-to-me-ways">
        <button type="button" className="big-button quiet" onClick={onStop}>
          {lines.stop}
        </button>
        <button type="button" className="big-button" onClick={onGo}>
          {go}
        </button>
      </div>
    </>
  )
}
