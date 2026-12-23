import type { ReactNode } from 'react'
import { useSettled } from '../../ui/useSettled'

/** The one main thing to do next. */
export function StepButton({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  const settled = useSettled()
  return (
    <button type="button" className="step-button" disabled={!settled} onClick={onClick}>
      {children}
    </button>
  )
}
