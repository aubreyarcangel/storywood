import { useRef, useState } from 'react'
import { ScenePicture } from '../activities/sentence/ScenePicture'
import { sentences } from '../content'
import { sentenceLines } from '../content/lines'
import type { homepage } from '../content/homepage'

/** A sentence to read before its pictures come, as a child reads it. It stays quiet, because the grown-up does the reading. */
export function ReadIt({ words }: { words: NonNullable<typeof homepage>['read'] }) {
  const [hasRead, setHasRead] = useState(false)
  const [tried, setTried] = useState<readonly number[]>([])
  const said = useRef<HTMLParagraphElement>(null)
  const sentence = sentences.find(({ id }) => id === words.sentence)
  if (!sentence) return null

  // The match comes last, so that nobody finds it by tapping the first.
  const choices = [
    ...sentence.wrong.map(({ from, to, picture }) => ({ picture, meaning: sentence.text.replace(from, to) })).reverse(),
    { picture: sentence.picture, meaning: sentence.text },
  ]
  const match = choices.length - 1
  const isFound = tried.includes(match)
  const line = isFound ? words.right : tried.length > 0 ? words.again : hasRead ? words.after : words.before
  const showPictures = () => {
    setHasRead(true)
    // The button goes, so the keyboard and a screen reader go on from the line under it.
    said.current?.focus({ preventScroll: true })
  }

  return (
    <div className="home-read-it">
      <p className="home-sentence">{sentence.text}</p>
      <div className="home-cards">
        {choices.map(({ picture, meaning }, i) =>
          hasRead ? (
            <button
              type="button"
              key={meaning}
              className={tried.includes(i) ? (i === match ? 'is-match' : 'is-faded') : undefined}
              aria-label={meaning}
              disabled={isFound || tried.includes(i)}
              onClick={() => setTried([...tried, i])}
            >
              <ScenePicture picture={picture} />
            </button>
          ) : (
            <span key={meaning} aria-hidden="true" />
          ),
        )}
        {!hasRead && (
          <button type="button" className="home-i-read-it" onClick={showPictures}>
            {sentenceLines.readIt}
          </button>
        )}
      </div>
      <p ref={said} tabIndex={-1} aria-live="polite">
        {line}
      </p>
    </div>
  )
}
