import { useState } from 'react'
import { pieceNamed } from '../activities/pieces/pieces'
import { findPattern } from '../content'
import type { homepage } from '../content/homepage'
import { sayLine, sayWord } from '../voice/speech'
import { say } from '../voice/voice'
import { useReady } from '../ui/useReady'

/** An h goes in, and sip turns into ship. The one thing to try on the homepage. Nothing plays until it is tapped. */
export function TryIt({ words }: { words: NonNullable<typeof homepage>['try'] }) {
  const [tapped, setTapped] = useState(0)
  const isIn = tapped % 2 === 1
  const { word, button } = isIn ? words.after : words.before
  const hint = tapped === 0 ? words.before.hint : isIn ? words.after.hint : words.again
  const [first, second, ...rest] = words.after.word

  // The lesson's own line, which says what the two letters do together and ends with the word.
  const rule = findPattern(words.pattern)?.lesson.lines[0]
  const putIn = rule ? sayLine(rule) : sayWord({ text: words.after.word })
  const takenOut = sayWord({ text: words.before.word })
  useReady([putIn, takenOut])

  const tap = () => {
    setTapped(tapped + 1)
    // With the sound off, the letters still show what happened.
    void say(isIn ? takenOut : putIn)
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
      {/* It stays, but undoes what it did, so it waits as a new button does. */}
      <button type="button" data-showing={word} aria-label={isIn ? undefined : button} onClick={tap}>
        {isIn ? button : second}
      </button>
      <p aria-live="polite">{hint}</p>
    </div>
  )
}
