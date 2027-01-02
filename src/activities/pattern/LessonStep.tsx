import { useState, type CSSProperties, type ReactNode } from 'react'
import { MakeStep } from './MakeStep'
import { makesIn } from './makeTurns'
import { SqueezeStep } from './SqueezeStep'
import { line } from '../../content/lines'
import type { OtherSound, Pattern, Word } from '../../content/types'
import { HearButton } from '../../ui/HearButton'
import { NextButton } from '../../ui/NextButton'
import { SoundedWord } from '../../ui/SoundedWord'
import { usePrompt } from '../../ui/usePrompt'
import { useReady } from '../../ui/useReady'
import { soundsOf, type FirstTry } from '../../ui/useSoundOut'
import { useTop } from '../../ui/useTop'
import { sayLine } from '../../voice/speech'

interface Props {
  pattern: Pattern
  onMade: (word: Word) => void
  onDone: () => void
}

/** The child makes the pattern in a word and is told its rule, then hears it in every word before going on. */
export function LessonStep({ pattern, onMade, onDone }: Props) {
  const { squeezing } = pattern
  const makes = makesIn(pattern)
  const [made, setMade] = useState(makes.length === 0 && !squeezing)
  useTop(made)
  if (!made && squeezing) return <SqueezeStep pattern={pattern} squeezing={squeezing} onMade={onMade} onDone={() => setMade(true)} />
  if (!made) return <MakeStep pattern={pattern} makes={makes} onMade={onMade} onDone={() => setMade(true)} />
  const words = pattern.lesson.words.map((word) => ({ word }))
  return (
    <HearEveryWord says={[...(makes.length === 0 && !squeezing ? pattern.lesson.lines : []), line('lessonTap')]} words={words} lit={pattern} onDone={onDone}>
      <p className="pattern-letters reading" style={{ '--letters': pattern.label.length } as CSSProperties}>
        {pattern.label.replace('_', '\u2009_\u2009')}
      </p>
    </HearEveryWord>
  )
}

/** Shows what to do when sounding out does not make a word: each word is tried with the usual sound, then with its other one. */
export function OtherSoundStep({ other, onDone }: { other: OtherSound; onDone: () => void }) {
  const words = other.words.map(({ word, firstTry }) => ({ word, firstTry: { sounds: firstTry, line: other.line } }))
  return <HearEveryWord says={[line('lessonTap')]} words={words} onDone={onDone} />
}

interface HearEveryWordProps {
  says: readonly string[]
  words: readonly { word: Word; firstTry?: FirstTry }[]
  lit?: Pattern | undefined
  onDone: () => void
  children?: ReactNode
}

function HearEveryWord({ says, words, lit, onDone, children }: HearEveryWordProps) {
  const [tapped, setTapped] = useState<ReadonlySet<string>>(new Set())
  const { unheard, ask } = usePrompt(says.map(sayLine), tapped.size === words.length)
  useReady(
    words.flatMap(({ word, firstTry }) => [
      ...(firstTry ? [...soundsOf({ ...word, parts: word.parts.map((part, i) => ({ ...part, sound: firstTry.sounds[i]! })) }), sayLine(firstTry.line)] : []),
      ...soundsOf(word),
    ]),
  )
  const letters = words.reduce((sum, { word }) => sum + word.text.length, 0)

  return (
    <div className="question">
      <HearButton onHear={ask} unheard={unheard} />
      {children}
      <div className="lesson-words" style={{ '--letters': letters } as CSSProperties}>
        {words.map(({ word, firstTry }) => (
          <div className="lesson-word" key={word.text} data-tapped={tapped.has(word.text) || undefined}>
            <SoundedWord
              word={word}
              lit={lit}
              firstTry={firstTry}
              onSounded={() => setTapped((before) => new Set(before).add(word.text))}
            />
          </div>
        ))}
      </div>
      <div className="next-place">{tapped.size === words.length && <NextButton onNext={onDone} />}</div>
    </div>
  )
}
