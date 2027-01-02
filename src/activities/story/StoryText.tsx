import { Fragment } from 'react'
import { spelled } from '../../content/spellings'
import { tokens } from '../../content/story'
import { SoundedWord } from '../../ui/SoundedWord'

/** The words of a page, each of which a child can tap to hear sounded out. `marked` is the word a question is about. */
export function StoryText({ text, marked, onSoundOut }: { text: string; marked?: string; onSoundOut: (word: string) => void }) {
  return (
    <p className="story-text">
      {text.split(' ').map((chunk, i) => (
        <Fragment key={i}>
          {i > 0 && ' '}
          {/* A word keeps its quote marks and full stop when the line wraps. */}
          <span className={`story-chunk${marked !== undefined && tokens(chunk).some(({ word }) => word === marked) ? ' is-marked' : ''}`}>
            {tokens(chunk).map(({ text: shown, word }, j) =>
              word ? (
                <SoundedWord key={j} word={spelled(word)} shown={shown} onHelped={() => onSoundOut(word)} />
              ) : (
                <span key={j}>{shown}</span>
              ),
            )}
          </span>
        </Fragment>
      ))}
    </p>
  )
}
