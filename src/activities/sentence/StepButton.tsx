import type { ReactNode } from 'react'

/** The one main thing to do next. */
export function StepButton({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" className="step-button" onClick={onClick}>
      {children}
    </button>
  )
}
