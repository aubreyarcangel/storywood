import { useState } from 'react'
import { pieceNamed } from '../activities/pieces/pieces'
import { findPattern } from '../content'
import type { homepage } from '../content/homepage'
import { sayLine, sayWord } from '../voice/speech'
import { say } from '../voice/voice'

/** An h goes in, and sip turns into ship. The one thing to try on the homepage. Nothing plays until it is tapped. */
export function TryIt({ words }: { words: NonNullable<typeof homepage>['try'] }) {
  const [tapped, setTapped] = useState(0)
  const isIn = tapped % 2 === 1
  const { word, button } = isIn ? words.after : words.before
  const hint = tapped === 0 ? words.before.hint : isIn ? words.after.hint : words.again
  const [first, second, ...rest] = words.after.word

  const tap = () => {
    setTapped(tapped + 1)
    // The lesson's own words: what the two letters say together, and then the word.
    const rule = isIn ? undefined : findPattern(words.pattern)?.lesson.lines[0]
    // With the sound off, the letters still show what happened.
    void say(rule ? sayLine(rule) : sayWord({ text: isIn ? words.before.word : words.after.word }))
  }

  return (
    <div className="home-try" data-in={isIn || undefined}>
      <img src={pieceNamed(words.after.word)?.file} alt="" />
      <div className="home-board" role="img" aria-label={word}>
        <i>{first}</i>
        <i>{isIn && second}</i>
        {rest.map((letter) => (
          <i key={letter}>{letter}</i>
        ))}
      </div>
      <button type="button" aria-label={isIn ? undefined : button} onClick={tap}>
        {isIn ? button : second}
      </button>
      <p aria-live="polite">{hint}</p>
    </div>
  )
}
