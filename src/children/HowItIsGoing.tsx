import { catalog } from '../app/saving'
import { findPattern } from '../content'
import { letterCatalog } from '../content/letters'
import type { PatternId } from '../content/types'
import { hasFinishedLetters, isHard, progressOf, type Child } from '../record'

/** What a child knows and what to practice, in words for a grown-up. A child may look too, so it only ever says kind things. */
export function HowItIsGoing({ child }: { child: Child }) {
  const { hard, practice, known, learning, notMet, storiesFinished, sentencesRead } = progressOf(child.record, catalog)
  const nothingYet = hard.length + practice.length + known.length + learning.length === 0
  const lettersDone = letterCatalog.filter((lesson) => hasFinishedLetters(child.record, lesson)).length
  const { asked = {}, reading } = child.record.letters ?? {}
  // The letter lessons say nothing new about a child who has moved on to words and remembers some.
  const readsWords = Object.values(child.record.patterns).some(({ steps }) => steps > 0)
  const hardLetters = readsWords ? [] : Object.keys(asked).filter((letter) => isHard(asked[letter]))
  return (
    <div className="going">
      {lettersDone > 0 && (
        <p>
          Letter lessons done: {lettersDone} of {letterCatalog.length}.
        </p>
      )}
      {hardLetters.length > 0 && (
        <p>
          The {hardLetters.length === 1 ? 'sound' : 'sounds'} of {listed(hardLetters)} {hardLetters.length === 1 ? 'is' : 'are'} still new. To help, look for {hardLetters.length === 1 ? 'that letter' : 'those letters'} on signs and boxes, and say the sound together.
        </p>
      )}
      {!readsWords && isHard(reading) && (
        <p>
          Joining sounds into words is still new. It often comes later than knowing the letters, and that is normal. To help, say a short word slowly, like “sss, uh, nnn,” and see if they can tell you the word.
        </p>
      )}
      {nothingYet && lettersDone === 0 && <p>Lessons will show here once they begin.</p>}
      <Lessons
        title="Taking our time with"
        about="These have been hard a few times, and that is okay. Storywood plays easier things in between, such as letter sounds or an earlier lesson. To help, say a word from the lesson slowly, part by part, and let them put it together."
        ids={hard}
      />
      <Lessons title="Good to practice" about="A little more practice will help here. Tap the lesson in the wood to play it again." ids={practice} />
      <Lessons title="Knows well" about="Remembered on at least three later days." ids={known} />
      <Lessons title="Still learning" about="Storywood asks about these again on later days, to help them stick." ids={learning} />
      {storiesFinished + sentencesRead > 0 && (
        <p>
          Read so far: {count(storiesFinished, 'story', 'stories')} and {count(sentencesRead, 'sentence')}.
        </p>
      )}
      {!nothingYet && notMet.length > 0 && <p>{count(notMet.length, 'more lesson')} to come.</p>}
    </div>
  )
}

function Lessons({ title, about, ids }: { title: string; about: string; ids: readonly PatternId[] }) {
  if (ids.length === 0) return null
  return (
    <section>
      <h4>{title}</h4>
      <p>{about}</p>
      <ul className="lessons">
        {ids.map((id) => {
          const pattern = findPattern(id)
          return (
            pattern && (
              <li key={id}>
                <span className="lesson-tile">{pattern.label}</span> {pattern.example.text}
              </li>
            )
          )
        })}
      </ul>
    </section>
  )
}

const listed = (letters: readonly string[]) => new Intl.ListFormat('en-US').format(letters.map((letter) => `“${letter}”`))

const count = (n: number, one: string, many = `${one}s`): string => `${n} ${n === 1 ? one : many}`
