import { useEffect, useState, type ReactNode } from 'react'

/** Long enough that the second tap of a double tap does not land on what has just appeared. */
export const SETTLE_MS = 500

export function useSettled(): boolean {
  const [settled, setSettled] = useState(false)
  useEffect(() => {
    const timer = setTimeout(() => setSettled(true), SETTLE_MS)
    return () => clearTimeout(timer)
  }, [])
  return settled
}

/** The one main thing to do next. */
export function StepButton({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  const settled = useSettled()
  return (
    <button type="button" className="step-button" disabled={!settled} onClick={onClick}>
      {children}
    </button>
  )
}
