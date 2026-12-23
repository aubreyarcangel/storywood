/** The way out of every activity, always in the same corner. */
export function BackToWood({ onLeave }: { onLeave: () => void }) {
  return (
    <button type="button" className="back-to-wood" aria-label="Back to the wood" onClick={onLeave}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M14.5 5 7.5 12l7 7" />
      </svg>
    </button>
  )
}
