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
}

/** Sits over the wood: a wooden tile for each grade, on or off. The last one on wobbles and stays on. */
export function GradeButtons({ patterns, chosen, onChoose }: GradeButtonsProps) {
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
