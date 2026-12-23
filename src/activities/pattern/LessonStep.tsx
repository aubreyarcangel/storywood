import { useState } from 'react'
import { line } from '../../content/lines'
import type { Pattern } from '../../content/types'
import { HearButton } from '../../ui/HearButton'
import { NextButton } from '../../ui/NextButton'
import { SoundedWord } from '../../ui/SoundedWord'
import { usePrompt } from '../../ui/usePrompt'
import { sayLine } from '../../voice/speech'

interface Props {
  pattern: Pattern
  onDone: () => void
}

/** Teaches the pattern outright, then the child hears it in every word before going on. */
export function LessonStep({ pattern, onDone }: Props) {
  const { unheard, ask } = usePrompt(...pattern.lesson.lines.map(sayLine), sayLine(line('lessonTap')))
  const [tapped, setTapped] = useState<ReadonlySet<string>>(new Set())
  const { words } = pattern.lesson

  return (
    <div className="question">
      <HearButton onHear={ask} unheard={unheard} />
      <p className="pattern-letters reading">{pattern.label.replace('_', '\u2009_\u2009')}</p>
      <div className="lesson-words">
        {words.map((word) => (
          <div className="lesson-word" key={word.text} data-tapped={tapped.has(word.text) || undefined}>
            <SoundedWord
              word={word}
              lit={pattern.sounds}
              onSounded={() => setTapped((before) => new Set(before).add(word.text))}
            />
          </div>
        ))}
      </div>
      <div className="next-place">{tapped.size === words.length && <NextButton onNext={onDone} />}</div>
    </div>
  )
}
