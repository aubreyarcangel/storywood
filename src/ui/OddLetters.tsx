interface Props {
  text: string
  /** The places of the letters that do not say what they usually say. They have their own color. */
  oddAt: readonly number[]
}

export function OddLetters({ text, oddAt }: Props) {
  return (
    <span className="letters reading">
      {[...text].map((letter, place) => (
        <span key={place} data-odd={oddAt.includes(place) || undefined}>
          {letter}
        </span>
      ))}
    </span>
  )
}
