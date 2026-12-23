import { tokens } from './story'

/** Words a child can tap to hear sounded out. */
export function StoryText({ text, onWord }: { text: string; onWord: (word: string) => void }) {
  return (
    <p className="story-text">
      {tokens(text).map((token, i) =>
        token.word ? (
          <button key={i} type="button" className="story-word" onClick={() => onWord(token.word!)}>
            {token.text}
          </button>
        ) : (
          <span key={i}>{token.text}</span>
        ),
      )}
    </p>
  )
}
