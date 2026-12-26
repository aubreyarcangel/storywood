import { useState } from 'react'
import { gradeLines } from '../content/lines'
import type { Grade, Pattern } from '../content/types'
import { gradesIn, gradesOn, tapGrade } from './grades'
import './wood.css'

interface GradeButtonsProps {
  /** Every pattern there is, showing or not. */
  patterns: readonly Pattern[]
  chosen: readonly Grade[] | undefined
  onChoose: (grades: readonly Grade[] | undefined) => void
  /** The button for the letter garden, which is on for a child who learns letters. */
  letters?: { button: string; name: string; on: boolean; onTap: () => void } | undefined
}

/** Sits over the wood, and above the list of reading sheets: a wooden tile for each grade, on or off. The last one on wobbles and stays on. */
export function GradeButtons({ patterns, chosen, onChoose, letters }: GradeButtonsProps) {
  const [wobbling, setWobbling] = useState<Grade>()
  const grades = gradesIn(patterns)
  if (grades.length < 2) return null
  const on = gradesOn(patterns, chosen)

  function tap(grade: Grade) {
    const next = tapGrade(patterns, chosen, grade)
    if (next === 'last one') setWobbling(grade)
    else onChoose(next)
  }

  return (
    <div className="grade-buttons" role="group" aria-label={gradeLines.choose}>
      {letters && (
        // The second tap of a double tap would turn it off again.
        <button type="button" aria-label={letters.name} aria-pressed={letters.on} data-showing={letters.on} onClick={letters.onTap}>
          {letters.button}
        </button>
      )}
      {grades.map((grade) => (
        <button
          type="button"
          key={grade}
          aria-label={gradeLines[grade].name}
          aria-pressed={on.includes(grade)}
          className={wobbling === grade ? 'wobble' : undefined}
          onAnimationEnd={() => setWobbling(undefined)}
          onClick={() => tap(grade)}
        >
          {gradeLines[grade].button}
        </button>
      ))}
    </div>
  )
}
