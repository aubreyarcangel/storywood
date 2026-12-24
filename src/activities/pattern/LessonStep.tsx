import { useState, type ReactNode } from 'react'
import { line } from '../../content/lines'
import type { SoundId } from '../../content/sounds'
import type { OtherSound, Pattern, Word } from '../../content/types'
import { HearButton } from '../../ui/HearButton'
import { NextButton } from '../../ui/NextButton'
import { SoundedWord } from '../../ui/SoundedWord'
import { usePrompt } from '../../ui/usePrompt'
import type { FirstTry } from '../../ui/useSoundOut'
import { sayLine } from '../../voice/speech'

interface Props {
  pattern: Pattern
  onDone: () => void
}

/** Teaches the pattern outright, then the child hears it in every word before going on. */
export function LessonStep({ pattern, onDone }: Props) {
  const words = pattern.lesson.words.map((word) => ({ word }))
  return (
    <HearEveryWord says={[...pattern.lesson.lines, line('lessonTap')]} words={words} lit={pattern.sounds} onDone={onDone}>
      <p className="pattern-letters reading">{pattern.label.replace('_', '\u2009_\u2009')}</p>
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
  lit?: readonly SoundId[]
  onDone: () => void
  children?: ReactNode
}

function HearEveryWord({ says, words, lit, onDone, children }: HearEveryWordProps) {
  const [tapped, setTapped] = useState<ReadonlySet<string>>(new Set())
  const { unheard, ask } = usePrompt(says.map(sayLine), tapped.size === words.length)

  return (
    <div className="question">
      <HearButton onHear={ask} unheard={unheard} />
      {children}
      <div className="lesson-words">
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
