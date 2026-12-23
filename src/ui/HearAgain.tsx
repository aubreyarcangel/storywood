/** Says the question again. */
export function HearAgain({ onHear }: { onHear: () => void }) {
  return (
    <button type="button" className="hear-again" aria-label="Hear it again" onClick={onHear}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11" />
      </svg>
    </button>
  )
}
