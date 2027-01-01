import { findPattern } from '../../content'
import { readToMeLines as lines, type ReadToMeCheck, wordsOnPage } from '../../content/read-to-me'
import { own, type ReadingRecord } from '../../record'
import './read-to-me.css'

/** What a grown-up heard the last time, in words. A child may look too, so it gives no score. */
export function Heard({ check, record }: { check: ReadToMeCheck; record: ReadingRecord }) {
  const last = own(record.readToMe ?? {}, check.id)
  if (!last) return null
  const hard = new Set(last.hard)
  const read = [...(last.heard === 'nothing' ? [] : check.words), ...(last.heard === 'all' ? wordsOnPage(check.page.text) : [])]
  const alone = [...new Set(read)].filter((word) => check.newWords.includes(word) && !hard.has(word))
  const wholePage = last.heard === 'all' && wordsOnPage(check.page.text).every((word) => !hard.has(word))
  const day = new Date(`${last.on}T12:00:00`).toLocaleDateString('en-US', { month: 'long', day: 'numeric' })
  return (
    <div className="heard">
      <p>{lines.heardOn.replace('{day}', day)}</p>
      {wholePage && <p>{lines.wholePage.replace('{title}', check.page.title)}</p>}
      {alone.length > 0 && (
        <section>
          <h3>{lines.alone}</h3>
          <p className="heard-alone">{alone.join(', ')}</p>
        </section>
      )}
      {last.hard.length > 0 && (
        <section>
          <h3>{lines.hard}</h3>
          <ul className="heard-hard">
            {last.hard.map((word) => {
              const lesson = findPattern(check.lessonFor.get(word) ?? '')
              return (
                <li key={word}>
                  {word}
                  {lesson && (
                    <span className="heard-lesson">
                      {lines.lesson} <span className="lesson-tile">{lesson.label}</span>
                    </span>
                  )}
                </li>
              )
            })}
          </ul>
          {last.hard.some((word) => check.lessonFor.has(word)) && <p>{lines.practice}</p>}
        </section>
      )}
    </div>
  )
}
